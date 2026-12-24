"""Compare spatial coverage definitions for the saved default benchmark.

Requires shapely and pyproj. Fractional coverage assumes uniform weight inside
each demand cell and is a sensitivity proxy, not raster-level population.
"""
import json
from pathlib import Path
from pyproj import Transformer
from shapely.geometry import shape, Point
from shapely.ops import transform, unary_union

def read(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))

data = read("data/spatial-demand.geojson")["features"]
registry = {r["id"]:r for r in read("data/station-registry.json")["records"]}
scenarios = read("data/spatial-scenarios.json")
model = read("data/spatial-demand.json")
candidates = {c["id"]:c for c in model["candidates"]}
benchmark = read("docs/SPATIAL_BENCHMARK_RESULTS.json")
selected = [candidates[i] for i in benchmark["methods"]["greedy"]["selected"]]
stations = [registry[i] for i in scenarios["provisional"]["stationIds"]]
project = Transformer.from_crs("EPSG:4326","EPSG:32645",always_xy=True).transform
cells = [(transform(project, shape(f["geometry"])),f["properties"]) for f in data]
total = sum(p["estimatedPopulation"] or 0 for _,p in cells)
out = {}
for label, sites in [("baseline",stations),("proposed",stations+selected)]:
    points = [transform(project,Point(s["lng"],s["lat"])) for s in sites]
    radius = benchmark["config"]["radius"]
    union = unary_union([p.buffer(radius,quad_segs=64) for p in points])
    rows = {k:{"units":0,"weight":0.0} for k in ["representative","any_intersection","full_containment","fractional_area"]}
    for g,p in cells:
        weight = p["estimatedPopulation"] or 0
        representative = transform(project,Point(p["lng"],p["lat"]))
        fractions = {"representative":int(union.covers(representative)),
            "any_intersection":int(union.intersection(g).area>0),
            "full_containment":int(union.covers(g)),
            "fractional_area":min(1,union.intersection(g).area/g.area)}
        for key,f in fractions.items():
            rows[key]["units"] += f
            rows[key]["weight"] += f*weight
    for row in rows.values():
        row["unitFraction"]=row["units"]/len(cells)
        row["weightFraction"]=row["weight"]/total if total else None
    out[label]=rows
result={"crs":"EPSG:32645","radiusMetres":radius,"bufferQuadrantSegments":64,
    "note":"Projected planar sensitivity; fractional area assumes uniform within-cell weight. Main model uses spherical distances.",
    "results":out}
Path("docs/coverage-definition-sensitivity.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
print(json.dumps(result,indent=2))
