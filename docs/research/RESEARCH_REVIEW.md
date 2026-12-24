# External research integration review

## Scope and provenance

The original supplied report is archived as [supplied-unverified.txt](supplied-unverified.txt). [supplied-claims.json](supplied-claims.json) extracts its lines, formulas and machine-readable blocks with conservative initial classifications. Recreate it with `python -X utf8 scripts/extract-research.py`. The extraction labels are triage labels. The reviewed decisions below take precedence. The input contains 11 station records with null coordinates and 26 ward rows.

The primary WBPCB-sponsored study has a station coordinate table. Its source-reported coordinates are not a survey or proof of present operation. The table contains conspicuous outliers and duplicated Haldia–WBPCB coordinates. No authoritative boundary polygon was obtained.

## Research-to-implementation matrix

| Research finding | Evidence | Verification status | Code/data affected | Implemented change | Remaining limitation |
|---|---|---|---|---|---|
| Historical monitoring gaps, five additional sites | Yadav publisher abstract | Primary abstract verified | Research narrative | Retained qualified historical context | Full methods, campaign dates and calibration unverified |
| Four legacy manual names | WBPCB Table 3.1 | Primary report verified | station-inventory.js | Preserved reported names and coordinates | No current status evidence |
| Supplied Priyambada CAAQMS active in Dec 2026 | NITI generic page and WBPCB portal | Unverified | Station registry | No active designation or inferred coordinates | Obtain dated official station metadata |
| Supermarket coordinate | Table 3.1 | Primary report transcription | station-inventory.js | Included as status-unknown | Ground location and identity require confirmation |
| Haldia–WBPCB coordinate | Table 3.1 lists same point twice with differing type descriptions | Primary report transcription | station-inventory.js | Merged duplicate coordinate as one reported location | Identity and monitoring technology need confirmation |
| College and police coordinates | Table 3.1 | Primary report transcription | station-inventory.js | Included as status-unknown sensor-labelled locations | No current observations or calibration evidence |
| Bhabanipur, Bhunia Raichak, WBIIDC | Table 3.1 | Primary report transcription with suspect geography | station-inventory.js | Retained as excluded source rows | Coordinates appear far from Haldia. Verify original metadata |
| Paranchak | Table 3.1 and supplied exclusion claim | Source coordinate verified in report, jurisdiction unverified | station-inventory.js | Excluded pending boundary check | May matter for a buffered domain |
| Sagar Mahavidyalaya and other feed IDs | Supplied report and dynamic portal | Unverified | Research queue | No location or current status imported | Obtain dated official records and boundary |
| Port, HPL, IOCL, HEL compliance sites | HPL and IOCL report covers checked | Primary period verified, exact sites unverified | Source registry | Recorded as leads only | Different purposes and periods. No coordinates used |
| 29 wards and 2011/2022 figures | WBPCB Fig. 2.1 and Table 2.1 | Primary report transcription | data/reference | Archived 29 report-labelled 2022 estimates, sum 264,088 | No verified polygons, no crosswalk, reuse terms unknown |
| Supplied 26-row Census CSV | Supplied values, secondary census table | Secondary evidence | supplied-claims.json | Archived without joining | Same total 200,827 but ward numbering differs from WBPCB table. No verified crosswalk |
| Area 109–109.65 vs 102 km² | Supplied report, municipal page and WBPCB study | Mixed primary and secondary | Documentation | No boundary area used in calculations | Different domains and dates need reconciliation |
| HDA planning area and expansions | Supplied report, HDA link inaccessible | Unverified | Research queue | No geometry imported | Obtain dated authoritative vectors |
| WorldPop 2020 constrained 100 m | Publisher portal | Primary portal verified | Research queue | No raster substitution | Exact India product, version, units and licence need checking |
| GHSL 2020/2025 | Supplied product lead | Unverified | Research queue | No raster substitution | Obtain tile, metadata and licence |
| WorldCover 2021 10 m | ESA portal | Primary portal verified | Research queue | No land-cover classes imported | Land cover does not establish residential function |
| OSM facilities, roads and land use | OSM copyright page | Primary licence policy verified | Research queue | No extract imported | Coverage, attribution and ODbL obligations need review |
| CPCB scale ranges and 2 km radius | Supplied guideline citation | Unverified guideline details, planning assumption | Existing radius control | Kept adjustable and explicitly assumed | No empirical representativeness radius |
| Wind and TROPOMI columns | Supplied methodology | Inference and proposed method | Existing scoring | Continued exclusion from objective | No plume or surface concentration estimation |
| Weighted union coverage | Mathematical proposal | Assumption and mathematical method | network-engine.js | Existing union objective retained | Facility and residential-area weights lack data |
| 70/20/10 weights | Proposed assumptions | Assumption | Planner | Not adopted as calibrated weights | Obtain facility and land-use datasets first |
| Greedy versus exact MCLP | Proposed method | Mathematical inference | scripts/judge-check.mjs | Existing exhaustive small-scenario check retained | No MILP or global guarantee claimed |
| Radius and weight sensitivity | Proposed method | Assumption | comparison-lab.js, planning-ui.js | Added five-radius sweep, ±25% one-at-a-time weights and Jaccard stability | Sensitivity cannot validate physical coverage |
| Holdout and cross-station divergence | Proposed method | Assumption | comparison-lab.js | Holdout remains disabled | No verified operational records or aligned time series |
| Statewide 309-site study and calibration | Supplied preprint DOI and secondary index | Unverified DOI and specific calibration | Source registry | No calibration applied | Verify original paper and instrument-specific evidence |
| Better than random or uniform placement | Supplied presentation claim | Inference | LAB_WBPCB_RESULTS.md | Report computed baseline comparisons | No universal superiority or uniform-grid experiment |
| Full MCLP over 100 m grids and sensitive facilities | Supplied proposal | Assumption | No production raster or facility layer | Retained point-based scenario | Boundary and licensed datasets missing |

## Internal inconsistencies

The supplied claim that official tables lack coordinates conflicts with WBPCB Table 3.1. That table itself lists Bhabanipur, Bhunia Raichak and WBIIDC at locations inconsistent with the local study vicinity. No corrected coordinates were guessed. Its duplicate Haldia–WBPCB point carries two type descriptions. The report also describes a wider set of stations than the supplied five-site public scenario.

The supplied CSV uses 26 ward labels and totals 200,827. The WBPCB table has 29 labels and differs in several 2011 row assignments, including ward 4. Neither establishes a spatial crosswalk. Its 2022 column sums to the printed 264,088, a municipal estimate reported in 2025. No current census claim is made.

The supplied report calls the 2026 sensor feeds verified while providing null coordinates and no archived dated observations. A live portal landing page cannot establish operation. The alleged NITI page and preprint DOI were not verified as evidence for the claimed station or calibration.

The proposed objective includes facilities and residential share. Neither is available as verified spatial data. Normalizing missing terms as zero would change the objective. The implemented model continues to use only explicitly labelled legacy point proxies.

## Data and licensing gates

The report provides no reusable boundary polygons, population raster, facility extract or complete station metadata feed. The report's copyright and redistribution terms were not established. Only a small attributed set of factual station coordinates and ward counts is transcribed for research use. Confirm reuse terms before public redistribution. Ward estimates are reference-only and never joined to candidate points.

The selected station scenario is a provisional geometric inventory. It mixes source-described manual and sensor locations. It cannot compare pollutant-specific regulatory coverage or establish active status. The report-listed point subset was selected for plausible proximity and excludes boundary-uncertain or conspicuous outlier rows. No official boundary inclusion was verified.

## Reproduction

Run `node scripts/lab.mjs` for the new selected scenario, `node scripts/lab.mjs --dataset legacy` for the previous scenario, and `node scripts/lab.mjs --dataset synthetic` for the test fixture. Run `node --test tests/*.test.cjs` and `node scripts/browser-test.mjs`. Compare [new results](../LAB_WBPCB_RESULTS.md) with [legacy results](../LAB_RESULTS.md). All numerical changes follow the station input change and the same point-demand model.
# Superseded review note

This was the pre-reconciliation research queue. Verified findings and dispositions are in [EVIDENCE_RECONCILIATION.md](EVIDENCE_RECONCILIATION.md); do not treat its earlier unresolved labels as current status.
