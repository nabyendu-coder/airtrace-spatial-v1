# Spatial data provenance

## Population

AIRTRACE uses WorldPop India 2020 UN-adjusted population counts, product metadata ID 36811, file ind_ppp_2020_1km_Aggregated_UNadj.tif. The raster is WGS84, 30 arc seconds, with units of estimated people per pixel. This is a modelled 2020 count distribution. It is not a current census count, density surface, daytime-worker estimate or measured exposure. The source metadata states CC BY 4.0. The exact downloaded raster SHA-256 and product citation are in data/source-registry.json.

Suggested ID 49674 in the supplied Gemini report resolves to Angola 100 m. It was rejected for India. No 100 m raster was used.

Raster counts were apportioned by intersected projected pixel area to a mutually exclusive 1 km grid. This assumes uniform population within each source pixel. NoData area is left unknown. The output has 147 cells, four partial cells and zero cells with no known raster area. The known allocated weight before aggregation was 152,049.04899861934 and after aggregation 152,049.04899862022. The difference is floating-point rounding under 1e-8 relative tolerance.

## Study boundary

The domain is the India Geodata distribution of the AMRUT West Bengal ULB boundary, feature Haldia, ULB_Code 250234, MUN_ID 250234_0000001. It is WGS84 and labelled “Municipal Boundary.” The catalog says source reference dates are unverified. This is an alternative working polygon. It has not been confirmed as the current legal Haldia Municipality boundary. Its source feature reports 104.6003 km². No ward attributes are joined.

The official Haldia Municipality KML endpoints could not be retrieved in this run. The boundary source, extraction script, checksum and limitations are documented. The polygon is bundled for reproducibility. The 18 MB WorldPop raster is currently present as local `data/raw/ind_ppp_2020_1km_Aggregated_UNadj.tif`, but `data/raw/` is Git-ignored and the raster is not in the static website. Its SHA-256 is checked by the preprocessing pipeline metadata; another checkout must reacquire it from the listed WorldPop link.

## Processing and exclusions

The boundary was projected to EPSG:32645 for raster intersections and grid construction. Input raster is EPSG:4326 with 0.0083333333-degree pixels. The browser uses cell representative points and spherical great-circle distances in metres. Grid cells are mutually exclusive. Candidates are separate, approximately 1 km offset-grid investigation zones clipped to the polygon. Their representative points are computational anchors only. The pipeline does not assert site access, ownership, security, power or engineering suitability. Water is not masked because a verified land-cover source was not integrated.

Run python scripts/build-spatial-demand.py with the boundary, raster, provenance JSON and --cell-metres 1000, then run node scripts/build-spatial-browser.cjs.
