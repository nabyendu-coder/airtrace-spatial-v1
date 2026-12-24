# Reproducibility

## Software environment

- Static site and Node verification: Node.js 22 or newer. No bundler or app-server dependency is needed; the local test server serves source files under `/airtrace/`.
- GIS preprocessing: Python 3.12 with pinned direct dependencies in `requirements-gis.txt`: NumPy 2.5.5, pyproj 3.8.0, rasterio 1.5.2 and Shapely 2.2.0.
- Browser smoke: Microsoft Edge on Windows. The script blocks external HTTPS and checks degraded basemap, geocoding and weather behavior.

PowerShell setup:

```powershell
$env:UV_CACHE_DIR = Join-Path (Get-Location) '.uv-cache'
uv venv --python 3.12 .venv
uv pip install --python .venv\Scripts\python.exe -r requirements-gis.txt
```

## Input datasets

Population source: WorldPop India 2020 UN-adjusted 1 km population-count raster, metadata [product 36811](https://hub.worldpop.org/geodata/summary?id=36811), file `ind_ppp_2020_1km_Aggregated_UNadj.tif`. The documented acquisition URL and CC BY 4.0 license are recorded in `data/spatial-provenance.json` and `data/source-registry.json`. Download the raster from the exact `downloadUrl` in that record into ignored `data/raw/`; verify SHA-256 `27d08e3eabf59f63a2147901c25c046d584c3295f9ceb4c4cf08a902a5bec911` before running the pipeline.

Boundary source: India Geodata distribution of the AMRUT West Bengal ULB file. The bundled extracted feature is Haldia `ULB_Code 250234`, `MUN_ID 250234_0000001`; see catalog and archive URL in `data/spatial-provenance.json`. The boundary feature checksum is `1f2881931508b1fb63ddf3a867e428eff375769a4318de1c1e535ad70cc9d20f`. It is an alternative working polygon, not proven current legal municipal geography. Original AMRUT geometry terms still require confirmation. No official municipal boundary was obtained.

The original raster is not committed or deployed. A clean checkout must acquire it separately, verify the checksum and keep it in ignored `data/raw/`. The raster license permits attribution; this repository does not redistribute the raw file.

## Rebuild spatial outputs

```powershell
.venv\Scripts\python.exe scripts/build-spatial-demand.py `
  --boundary data/boundary/haldia-amrut-ulb.geojson `
  --raster data/raw/ind_ppp_2020_1km_Aggregated_UNadj.tif `
  --provenance data/spatial-provenance.json `
  --output data `
  --cell-metres 1000
node scripts/build-spatial-browser.cjs
node scripts/build-release-manifest.mjs
node scripts/check-release-manifest.mjs
```

The input raster is EPSG:4326 with approximately 1 km pixels; intersections and grid construction use EPSG:32645. Raster counts are allocated by projected intersection area, assuming uniform distribution inside each source pixel. NoData remains unknown. Cells are mutually exclusive; known weights sum before and after aggregation to `152049.04899861934` and `152049.04899862022` (floating-point difference below 1e-8 relative). The resulting 147 demand cells and separate 146 candidate zones are not equivalent datasets. Candidate zones are generated from a shifted grid and are not installation-ready points.

The browser coverage rule uses the demand-cell representative point and a spherical great-circle distance in metres. It does not use cell-buffer intersection or population sub-cell locations.

## Verification commands

```powershell
node scripts/evaluate-spatial.cjs
node scripts/build-spatial-browser.cjs
node scripts/build-release-manifest.mjs
node scripts/check-release-manifest.mjs
node --test tests/*.test.cjs
.venv\Scripts\python.exe -m unittest tests/test_spatial_preprocessing.py
node scripts/check-pages.mjs
node scripts/browser-test.mjs
```

Evaluation uses seeds 1–100 for random sampling and a 50-configuration sensitivity grid (two coordinate-supported scenarios, five radii, five population/geographic objective mixes, budget three). The default exhaustive reference has a 600,000-subset cap. `release-manifest.json` records checksums for public browser files and generated spatial artifacts. It is generated from the current source tree; update it after any listed artifact changes.

The local Pages-style server verifies `/airtrace/` paths and MIME types. Browser checks are local headless Edge checks with external HTTPS blocked; they are not a GitHub Pages deployment test.

## Clean release-candidate verification

A clean source snapshot was exported from the staged Git index into a separate directory. In that snapshot, all 58 Node tests, both Python preprocessing tests, the Pages-path check, browser smoke check, release checksum check and benchmark evaluation passed. The evaluation was run twice; all reported model metrics and selections matched after excluding timing fields. A full spatial rebuild using the copied, checksum-verified WorldPop raster and bundled boundary reproduced all 147 demand-unit objects and 146 candidate-zone objects.

A new isolated Python 3.12 environment was created in the clean snapshot, but installing GIS packages could not complete because package-index DNS/network access failed (`pypi.org` was unreachable). Python tests and the preprocessing rebuild therefore used the existing repository-local environment with the same direct dependency versions pinned in `requirements-gis.txt`. The code/data reproduction passed, but a fresh dependency install from the index remains unverified in this network environment. Reproducibility of processing does not validate WorldPop as ground truth, the boundary as legal geography, station status, or model assumptions.
