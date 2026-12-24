> Historical audit snapshot. The current implementation and verification are covered in JUDGING_REVIEW.md. Some filenames and calculations below describe earlier revisions.

# AIRTRACE repository audit

## Scope and evidence
Cloned main at 29de2b1. Working tree initially clean. Inspected all five application files and tracked file list. Classifications below describe source inspection unless explicitly marked tested. Browser behavior and external services have not yet been verified.

## Architecture
Static index.html loads Leaflet 1.9.4 from unpkg, data.js, i18n.js and app.js in order. CSS and Google Fonts supply the civic atlas identity. A closure owns map, selected zone, simulated IDs, weight sliders, wind and search state. Hash routes cover cover, story, places, planner and about. Language and theme persist in localStorage. Leaflet requests Esri or OSM tiles; Open-Meteo supplies current wind; Nominatim handles submitted searches. GitHub Pages needs no build and uses relative assets.

## Feature inventory
| Feature | Classification | Evidence |
|---|---|---|
| Cover, story and navigation | UNVERIFIED | Hash routing and view toggles in navigate |
| English/Bengali | WORKING WITH LIMITATIONS | I18N dictionaries and data-i18n; some claims and labels remain unsupported |
| Neighbourhood gallery and modal | BROKEN | Referenced assets/ images absent from tracked files |
| Station markers | HARDCODED | Four coordinates and types in data.js; no source records or current status |
| Map and basemaps | UNVERIFIED | Leaflet CDN and external tile services required |
| Priority weights | WORKING WITH LIMITATIONS | Slider values normalize by total; zero weights return zero |
| Wind | SIMULATED | Open-Meteo fetch with fixed 14 km/h, 215-degree fallback used in scoring |
| Search | UNVERIFIED | Local matching followed by submitted Nominatim query |
| Blind-spot ranking | WORKING WITH LIMITATIONS | Scores use nearest distance, assumed population, wind and vulnerability |
| Sensor placement | SIMULATED | Manual Set of candidate IDs, no budget or marginal optimizer |
| Coverage and comparison | WORKING WITH LIMITATIONS | Six candidate points counted once each at 2 km, weighted by unsourced population values |
| Zone inspector | WORKING WITH LIMITATIONS | Score components shown; photo files absent |
| Data credits | BROKEN | Credit images absent; source claims do not establish station status |
| Help desk | UNVERIFIED | Local FAQ matching and action handlers |
| Deployment | WORKING WITH LIMITATIONS | Relative scripts and hash routes; missing assets and CDN dependency |
| Automated tests | MISSING | No test files or runner |

## Calculation trace
Leaflet map.distance measures spherical distance in metres. Coverage sums estimatedPopulation once per candidate whose nearest station is within 2 km. This avoids repeated counting of the same point but assumes each neighbourhood is represented by its centroid and that populations are disjoint. The six values total 95,400 and have no documented provenance. Station circles use individual 1.8–2.2 km radii, inconsistent with the fixed 2 km metric. Candidate score uses min(distance/6000,1), populationDensityScore/10, wind bearing alignment and the mean of industrialActivityScore and vulnerabilityScore/10, weighted by sliders. Virtual sites affect subsequent scores. Recommend highlights the highest current score without selecting a budget. Wind alignment uses a single assumed industrial core and cannot establish dispersion. The displayed delta subtracts rounded percentages and labels the result percent.

## Provenance and scientific weaknesses
No source, acquisition date or verification accompanies the station coordinates, candidate coordinates, population estimates or ordinal scores. Operational and unmonitored claims are unsupported. A documented location is not proof of current operation. Coverage is geometric planning coverage, not measured exposure or scientific representativeness. The repository contains no observations or boundary dataset. Photo files are missing. Source claims and image credits need verification.

## Bugs, edge cases and accessibility
Missing images break visual content. Offline CDN failure prevents Leaflet initialization. Weather fallback influences rankings without an explicit scenario choice. Zero total weights produce an uninformative score. Search and map depend on external services. Inspect keyboard access to map markers, modal focus, responsive layout and status announcements in a browser. No browser results are claimed here.

## Deployment risks and priorities
1. Label inventory, assumptions and unverified data; remove unsupported live-status wording.
2. Centralize deterministic distance, coverage and marginal selection; preserve manual simulation.
3. Add tests, baseline evaluation and dataset metadata.
4. Restore missing imagery only with verified licensing or use text placeholders.
5. Verify desktop/mobile, offline fallbacks and Pages subdirectory deployment.
# Historical audit notice

This document describes the six-point prototype before the spatial-model upgrade. Current data provenance and calculations are documented in [SPATIAL_DATA_PROVENANCE.md](SPATIAL_DATA_PROVENANCE.md), [OPTIMIZATION_METHODOLOGY.md](OPTIMIZATION_METHODOLOGY.md), and [SPATIAL_BENCHMARK_RESULTS.md](SPATIAL_BENCHMARK_RESULTS.md). Preserve this audit as the pre-upgrade record.
