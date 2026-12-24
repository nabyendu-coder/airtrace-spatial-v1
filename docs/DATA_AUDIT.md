> Historical audit snapshot. The current implementation and verification are covered in JUDGING_REVIEW.md. Some filenames and calculations below describe earlier revisions.

# Data and calculation audit

Scope is the local working tree, including the previous upgrade. The published GitHub Pages deployment was not checked. Code inspection and executable tests establish software behavior only. No source coordinates, population counts or current station statuses have been independently verified.

## Claim register

| Displayed claim | Current source | Calculation | Verification status | Risk | Recommended correction |
|---|---|---|---|---|---|
| Four inventory locations on home and planner | `data.js` EXISTING_STATIONS, inherited from commit 29de2b1 | Array length, or included count plus simulated sites in planner | Hardcoded without adequate provenance | Count may be mistaken for active stations | Call these inventory locations; verify identities, coordinates and status with CPCB/WBPCB |
| Station names and coordinates on map and atlas | `data.js` and `i18n.js` station labels | Direct latitude/longitude markers | Hardcoded without adequate provenance | Unverified points may be mistaken for regulatory sites | Keep unverified status visible; obtain authoritative station IDs and dated coordinates |
| Continuous / manual WBPCB types in source | `data.js` type fields and original translations | No status inference or observation feed; current UI overrides station types in `copy.js` | Hardcoded without adequate provenance | Historical type could imply current operation | Do not display as verified or active; obtain dated evidence |
| Station status today | `data.js` assigns unverified; `copy.js` supplies display label | No live station status checks | Unknown | Previous wording said active today | Use inventory wording; verify each station's reporting period |
| Six candidate profiles, names, land use and landmarks | `data.js` and `i18n.js` zones | Six records, localized labels | Hardcoded without adequate provenance | Labels may imply verified boundaries and demographics | Label profiles and landmarks illustrative; verify locations and land use |
| Neighbourhood population values | `data.js` estimatedPopulation | Direct value per candidate | Approximate proxy | No census, year, boundary or derivation documented | Display as unverified proxy; obtain disjoint dated population units |
| Story total 95,400 | `app.js` updateCoverage, `A.metrics` popTotal | Sum of the six proxies | Approximate proxy | May be mistaken for Haldia population; real areas may overlap | Label scenario proxy sum, never city population |
| Default home and story coverage 32% / 68% outside | `app.js` updateCoverage, `analysis.js` metrics | 30,900 / 95,400 = 32.3899%, rounded to 32%; complement of rounded value is 68% | Approximate proxy | Geometric point coverage can imply actual monitoring | Label default 2 km scenario and unverified proxies |
| Planner coverage and bars | `analysis.js` metrics, `app.js` updateCoverage | Sum each covered unit once / total proxy; nearest included or simulated site within selected radius | Simulated | Coverage is geometric, not measured exposure or representativeness | Keep planning-radius label and show unavailable when population is missing |
| Before/after delta | `app.js` updateCoverage | Difference of unrounded percentages, in percentage points | Simulated | Previously rounded values or percent signs could imply incorrect change | Show percentage points; preserve unavailable values |
| Nearest site distance | `analysis.js` distance and nearest | Haversine with R = 6,371,008.8 m, minimum valid site distance, divide by 1,000 for km | Hardcoded without adequate provenance; derived from unverified inputs | Apparent precision exceeds coordinate evidence | Label as distance to included scenario site; verify coordinates |
| Candidate priority score | `analysis.js` candidateScore and score, `app.js` scoreDetails | Weighted mean of min(distance / 6000 m, 1) and three ordinal scores / 10; defaults 35, 25, 20, 20; rounded to 0–100 | Hardcoded but documented planning formula, with unverified proxy inputs | Score can be mistaken for pollution risk | Label illustrative planning priority; document assumptions and missing indicators |
| Priority tiers and ranks | `app.js` tierFor, renderPriorityList | High ≥70, moderate ≥45, otherwise lower; descending rounded score | Hardcoded but documented | Thresholds have no scientific validation; ties can share scores | Explain thresholds and distinguish from risk |
| Industrial activity score | `data.js` industrialActivityScore, legacy internal weight key `wind` | Ordinal / 10 | Hardcoded without adequate provenance | Internal key may suggest weather affects priority | UI labels industrial proxy; document legacy key and verify proxy |
| Weather speed and direction | Open-Meteo current model endpoint in `app.js` | Rounded km/h and meteorological from degrees; timestamp in unixtime | Unknown until response is verified | Previously no age check or visible time | Mark modelled, stale after two hours, or assumed; show timestamp in contextual detail |
| Offline weather | `app.js` WIND_FALLBACK | Fixed 14 km/h, 215° | Simulated | Could be mistaken for observed wind | Label assumed everywhere it is shown; exclude from scores |
| Wind bearing and alignment | `analysis.js` windRelation, `data.js` INDUSTRIAL_CORE | Toward = (from + 180) mod 360; great-circle initial bearing from reference point; alignment = 1 − angular difference / 180 | Simulated when fallback, otherwise derived from modelled weather and unverified coordinates | Bearing comparison is not dispersion or exposure | Label illustrative reference bearing; do not claim actual downwind pollution |
| Wind relation category | `app.js` inspector, search and modal | Alignment ≥0.65 called aligned, otherwise other direction; coincident origin has no bearing | Hardcoded but documented | Threshold is arbitrary | Describe as direction relative to reference, not measured downwind |
| Simulated site rings and map outlines | `app.js`, `planning-ui.js` radius | Default 2 km; selectable 1–3 km. Union uses minimum distance per point | Simulated | Rings may imply a physical monitoring reach | Label planning assumption; no claim of real representativeness |
| Greedy site gain and recommendations | `analysis.js` optimize | Difference in weighted demand and proxy coverage after each addition; recompute per step | Simulated | Candidate sites also serve as demand points, making gains optimistic | Describe as scenario gains; verify with independent demand units |
| Objective and comparison values | `analysis.js` objective, `planning-ui.js` | Geographic G; balanced 0.5G + 0.5P; population-first 0.25G + 0.75P; custom bounded share. Random 100 seeded trials | Simulated | Objective weights may be mistaken for validated coefficients | Label planning settings and compare with simpler methods |
| Distance, population and score in atlas cards and modal | `app.js` renderPlacesGallery and openPlaceModal | Current nearest included site, raw proxy, baseline priority score; wind relation separately | Approximate proxy / simulated | Values change with plan while story uses default baseline | Label current included network and unverified proxy; explain default story snapshot |
| Map coordinates and map imagery | `data.js` MAP_CENTER, station and candidate points, external Esri / OSM tiles | Leaflet latitude then longitude in degrees | Hardcoded without adequate provenance for local points | Basemap does not validate a station | Verify coordinates against authoritative records; retain external attribution |
| Land-use labels and landmark lists | `i18n.js` zones, `data.js` landUse | Direct text, unique labels among covered points for representation count | Hardcoded without adequate provenance | Labels may imply a surveyed classification | Label unverified; verify against dated spatial data |
| Planning controls, defaults and scenario counts | `planning-ui.js`, `app.js` weights | Budget defaults 3, 2 km, balanced; weight sliders 35/25/20/20; score distance cap 6 km | Hardcoded but documented | Hidden assumptions change output | Expose defaults and separate static scores from greedy objective |
| Narrative and descriptions on home, story and atlas | `i18n.js`, overridden by `copy.js` | Static prose, no measurements | Unknown | Previous text asserted active stations, dense populations and local protection | Use scenario wording; verify local factual claims before publication |
| Source and illustration credits | `copy.js`, `assets/atlas.svg`, about page | Original missing photos replaced by schematic; external map attribution via Leaflet | Hardcoded but documented | Illustration may be read as a photograph | Label schematic; do not claim photo evidence |

## Exact local scenario inputs

All coordinates below are unverified, in latitude / longitude order. The original station types are source-code labels only.

| Inventory ID | Latitude | Longitude | Original type |
|---|---:|---:|---|
| durgachak | 22.0712 | 88.1381 | Continuous |
| dock | 22.045 | 88.110 | Manual |
| bhawanipur | 22.083 | 88.115 | Manual |
| raichak | 22.055 | 88.065 | Manual |

| Candidate | Latitude | Longitude | Population proxy | Density / industry / sensitivity | Nearest baseline | Distance m | Score |
|---|---:|---:|---:|---|---|---:|---:|
| township | 22.0365 | 88.0785 | 18,500 | 8 / 5 / 8 | raichak | 2483.5 | 60 |
| hatiberia | 22.051 | 88.073 | 14,200 | 7 / 4 / 7 | raichak | 936.8 | 45 |
| ranichak | 22.0645 | 88.0965 | 21,300 | 8 / 6 / 6 | dock | 2576.3 | 59 |
| balughata | 22.0315 | 88.0935 | 11,900 | 6 / 8 / 8 | dock | 2268.4 | 60 |
| debhog | 22.068 | 88.118 | 16,700 | 7 / 6 / 7 | bhawanipur | 1696.3 | 53 |
| joynagar | 22.0865 | 88.092 | 12,800 | 6 / 3 / 8 | bhawanipur | 2401.6 | 51 |

Distances and scores above are derived from local inputs with default weights and all four inventory sites included. Only Hatiberia and Debhog fall within the default radius. The underlying population source and year are unknown.

## Confirmed errors and corrections

- Weather responses previously lacked a timestamp check. The app now requests epoch seconds, rejects invalid or implausibly future timestamps, labels values over two hours old stale and shows the source and time. Two hours and 15 minutes of future clock tolerance are display assumptions.
- Missing population denominators previously became zero through a fallback. Unavailable population metrics now display a dash. Delta calculations use unrounded percentages.
- Missing indicators could be coerced to zero, and a missing distance could be treated as maximum distance. Invalid ordinal values and absent distances are now omitted and remaining weights renormalized. Equal weights are used when their total is zero and this is disclosed.
- Wind bearing logic now handles coincident points and invalid directions. Weather is labelled assumed during fallback, including in inspector and search details.
- Unsupported narrative, active-status, landmark and population wording was softened or explicitly labelled. The original profile claims were unverified.

## Checks and remaining uncertainty

Coverage uses a union of demand IDs. Overlapping station circles do not count the same ID twice. Distinct IDs may still refer to overlapping real populations, which cannot be checked without boundaries. Duplicate station records do not increase coverage. The original six points are not a population grid.

The code consistently uses latitude then longitude and metres internally. All listed coordinates pass numeric range checks. A swapped pair here could also pass global ranges, so the actual locations require independent verification. No authoritative coordinate comparison was possible.

The local default coverage is 32.4% before rounding, not a percentage of Haldia residents. The story and home deliberately use the default scenario; the planner uses current controls. Atlas distances can include simulated sites while the static score uses the included baseline. The planner score sliders do not control the greedy objective.

## Research requirements

Obtain dated station IDs, coordinates, monitoring type and valid reporting evidence from the responsible authority. Obtain a licensed, disjoint population dataset and verified study boundary with reference year. Verify land use and landmarks independently. Record sources and spatial resolution before replacing any legacy value. Verify physical siting and compare real measurements in a field study.

## Claims prohibited in the hackathon until verified

- Four stations are active today or these are the complete Haldia network.
- Haldia has 95,400 residents or 32.4% of residents are monitored.
- A 2 km circle measures pollution exposure or guarantees representativeness.
- A high priority score means high pollution or health risk.
- The wind comparison predicts a plume or identifies exposed neighbourhoods.
- The proposed sites are validated, optimal in the global sense, or proven to improve real-world monitoring.

## Verification

Run `node --test tests/*.test.cjs` and `node scripts/browser-test.mjs`. The added tests cover legacy totals, duplicate IDs and station overlap, distances, scores, missing values, bearings and weather age. Browser checks include offline fallback and a controlled stale-weather response. Live external services and the published deployment remain unverified.

The final run passed 14 of 14 Node tests, the headless Edge desktop/mobile smoke test, evaluation regeneration and `git diff --check`. Five tests were added for this audit. No field measurements were tested.

## Files changed in this audit

- `analysis.js`
- `app.js`
- `copy.js`
- `index.html`
- `scripts/browser-test.mjs`
- `scripts/evaluate.mjs`
- `tests/data-audit.test.cjs` (new)
- `docs/DATA_AUDIT.md` (new)

These are incremental changes on top of the previous uncommitted upgrade.
