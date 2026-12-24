"""Build a static demand model from a supplied count raster and boundary GeoJSON.

Requires rasterio, shapely >= 2 and pyproj. No network access or inferred boundary.
Raster counts are apportioned by projected pixel intersection area.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path

import rasterio
from rasterio.windows import from_bounds
from pyproj import Transformer
from shapely import transform as transform_geometry
from shapely.geometry import shape, mapping, box, Polygon

CRS = "EPSG:32645"
SIZE = 500
SITE_SIZE = 1000


def digest(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def allocate(pixel, count, domain, cells, size=SIZE):
    """Return known count shares, including fractional municipal edge pixels."""
    if pixel.is_empty or pixel.area <= 0 or count < 0 or not math.isfinite(count):
        raise ValueError("Invalid pixel or count")
    clipped = pixel.intersection(domain)
    if clipped.is_empty or clipped.area == 0:
        return 0.0
    x0, y0, x1, y1 = clipped.bounds
    for ix in range(math.floor(x0 / size), math.ceil(x1 / size)):
        for iy in range(math.floor(y0 / size), math.ceil(y1 / size)):
            key = (ix, iy)
            if key not in cells:
                continue
            area = clipped.intersection(cells[key]["geometry"]).area
            cells[key]["weight"] += count * area / pixel.area
    return count * clipped.area / pixel.area


def build(boundary_path, raster_path, output, provenance):
    raw = json.loads(Path(boundary_path).read_text(encoding="utf-8"))
    features = raw["features"] if raw["type"] == "FeatureCollection" else [raw]
    if len(features) != 1:
        raise ValueError("Supply exactly one documented municipal boundary feature")
    f = features[0]
    geom = shape(f["geometry"] if f["type"] == "Feature" else f)
    if geom.geom_type not in ("Polygon", "MultiPolygon") or not geom.is_valid or geom.is_empty:
        raise ValueError("Boundary must be a valid nonempty WGS84 polygon")
    if not (-180 <= geom.bounds[0] < geom.bounds[2] <= 180 and -90 <= geom.bounds[1] < geom.bounds[3] <= 90):
        raise ValueError("Boundary must use longitude/latitude")
    forward = Transformer.from_crs("EPSG:4326", CRS, always_xy=True).transform
    inverse = Transformer.from_crs(CRS, "EPSG:4326", always_xy=True).transform
    domain = transform_geometry(geom, forward, interleaved=False)
    if not domain.is_valid or domain.area <= 0:
        raise ValueError("Invalid projected boundary")
    x0, y0, x1, y1 = domain.bounds
    cells = {}
    for ix in range(math.floor(x0 / SIZE), math.ceil(x1 / SIZE)):
        for iy in range(math.floor(y0 / SIZE), math.ceil(y1 / SIZE)):
            g = box(ix*SIZE, iy*SIZE, (ix+1)*SIZE, (iy+1)*SIZE).intersection(domain)
            if g.area > 0:
                cells[ix, iy] = {"geometry": g, "weight": 0.0, "knownArea": 0.0}
    known_total = 0.0
    nodata_pixels = 0
    with rasterio.open(raster_path) as src:
        if not src.crs or src.transform.b or src.transform.d:
            raise ValueError("A georeferenced north-up count raster is required")
        to_raster = Transformer.from_crs(CRS, src.crs, always_xy=True)
        from_raster = Transformer.from_crs(src.crs, CRS, always_xy=True).transform
        from rasterio.warp import transform_bounds
        bounds = transform_bounds(CRS, src.crs, x0, y0, x1, y1, densify_pts=21)
        win = from_bounds(*bounds, transform=src.transform).round_offsets().round_lengths()
        # Expand one pixel to include all edge intersections.
        from rasterio.windows import Window
        win = Window(max(0, int(win.col_off)-1), max(0, int(win.row_off)-1),
                     int(win.width)+3, int(win.height)+3).intersection(Window(0, 0, src.width, src.height))
        values = src.read(1, window=win, masked=True)
        affine = src.window_transform(win)
        raster_info = {"crs": str(src.crs), "nodata": src.nodata, "pixelSize": list(src.res)}
        for row in range(values.shape[0]):
            for col in range(values.shape[1]):
                corners = [affine @ (col+dx, row+dy) for dx, dy in ((0,0),(1,0),(1,1),(0,1))]
                pixel = transform_geometry(Polygon(corners), from_raster, interleaved=False)
                clipped = pixel.intersection(domain)
                if clipped.area <= 0:
                    continue
                if bool(getattr(values.mask, "shape", ()) and values.mask[row, col]):
                    nodata_pixels += 1
                    continue
                value = float(values[row, col])
                if not math.isfinite(value) or value < 0:
                    raise ValueError("Negative or non-finite unmasked raster count")
                known_total += allocate(pixel, value, domain, cells, SIZE)
                a,b,c,d = clipped.bounds
                for ix in range(math.floor(a/SIZE), math.ceil(c/SIZE)):
                    for iy in range(math.floor(b/SIZE), math.ceil(d/SIZE)):
                        if (ix, iy) in cells:
                            cells[ix, iy]["knownArea"] += clipped.intersection(cells[ix, iy]["geometry"]).area
    units, features = [], []
    for (ix, iy), cell in sorted(cells.items()):
        g = cell["geometry"]
        p = transform_geometry(g.representative_point(), inverse, interleaved=False)
        ident = f"utm45_{ix}_{iy}"
        weight = cell["weight"] if cell["knownArea"] > 0 else None
        unit = {"id": ident, "lat": p.y, "lng": p.x, "estimatedPopulation": weight,
                "knownAreaFraction": min(1, cell["knownArea"]/g.area)}
        units.append(unit)
        features.append({"type": "Feature", "geometry": mapping(transform_geometry(g, inverse, interleaved=False)),
                         "properties": unit})
    after = sum(u["estimatedPopulation"] or 0 for u in units)
    if not math.isclose(known_total, after, rel_tol=1e-8, abs_tol=1e-6):
        raise ValueError(f"Population conservation failed: {known_total} vs {after}")
    candidates = []
    offset = SITE_SIZE / 2
    for ix in range(math.floor((x0-offset)/SITE_SIZE), math.ceil((x1-offset)/SITE_SIZE)):
        for iy in range(math.floor((y0-offset)/SITE_SIZE), math.ceil((y1-offset)/SITE_SIZE)):
            x, y = ix*SITE_SIZE+offset, iy*SITE_SIZE+offset
            g = box(x, y, x+SITE_SIZE, y+SITE_SIZE).intersection(domain)
            if g.area <= 0:
                continue
            p = transform_geometry(g.representative_point(), inverse, interleaved=False)
            candidates.append({"id": f"zone45_{ix}_{iy}", "lat": p.y, "lng": p.x,
                               "geometry": mapping(transform_geometry(g, inverse, interleaved=False)),
                               "generation": "offset grid clipped to alternative boundary",
                               "feasibility": "field-verification-required"})
    meta = {"version": "spatial-v1", "projectedCRS": CRS, "cellMetres": SIZE,
            "candidateGridMetres": SITE_SIZE, "coverage": "cell representative point within radius",
            "boundarySha256": digest(boundary_path), "rasterSha256": digest(raster_path),
            "raster": raster_info, "provenance": provenance,
            "knownWeightBefore": known_total, "knownWeightAfter": after,
            "nodataPixelsIntersecting": nodata_pixels,
            "unknownCells": sum(u["estimatedPopulation"] is None for u in units),
            "partialCells": sum(u["knownAreaFraction"] < 0.999999 for u in units),
            "weightMeaning": "known raster count portions only; NoData is unknown"}
    out = Path(output)
    out.mkdir(parents=True, exist_ok=True)
    def write(name, obj):
        (out/name).write_text(json.dumps(obj, separators=(",", ":"), allow_nan=False), encoding="utf-8")
    write("spatial-demand.geojson", {"type": "FeatureCollection", "features": features})
    write("spatial-demand.json", {"metadata": meta, "units": units, "candidates": candidates})
    print(json.dumps(meta, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--boundary", required=True)
    parser.add_argument("--raster", required=True)
    parser.add_argument("--provenance", required=True, help="JSON file with source URLs, terms and dates")
    parser.add_argument("--output", default="data")
    parser.add_argument("--cell-metres", type=int, default=500,
                        help="Demand grid size; avoid implying precision finer than the input raster")
    args = parser.parse_args()
    if args.cell_metres <= 0:
        parser.error("--cell-metres must be positive")
    globals()["SIZE"] = args.cell_metres
    build(args.boundary, args.raster, args.output, json.loads(Path(args.provenance).read_text(encoding="utf-8")))
