# AIRTRACE demo script

## 60-second pitch

“AIRTRACE helps planners ask where to investigate additional air-quality monitoring sites when documented stations may not represent demand evenly. It combines an evidence-graded station scenario with a modelled population grid, applies an explicit geometric planning radius, and compares greedy marginal selection with static, distance-only and seeded-random methods. For the default spatial model, three zones increase modelled weighted demand coverage from 31.16% to 75.50%, while 77 of 147 cells remain uncovered. Those are results inside a model, not measured pollution or confirmed exposure. AIRTRACE proposes investigation zones for field review; it does not identify pollution hotspots or installation-ready locations.”

## Three-minute technical demonstration

Default configuration: `spatial-v1`, provisional report-listed baseline, population objective, three additional investigation zones, 2 km planning radius. The radius is a configurable geometric assumption. “Coverage” uses the cell representative point within great-circle distance.

1. **Question and limits (20 sec):** Open `#/planner`. Point out the persistent notice: zones need field verification and geometric coverage is not pollution or exposure. Explain AIRTRACE evaluates monitoring-network representation.
2. **Evidence scenarios (25 sec):** Show the provisional report-listed station scenario and unknown operational status. Explain the station locations reflect the report-era evidence and the network is not a homogeneous set of verified active multi-pollutant stations. Strict and particulate scenarios are unavailable where coordinates/status do not support a spatial calculation.
3. **Demand (25 sec):** Point to WorldPop 2020 modelled population weight across 147 1 km cells and the AMRUT alternative ULB study polygon. Candidate zones are a separate 146-zone shifted grid. They do not prove hosting feasibility.
4. **Baseline (20 sec):** Set budget to zero or show the baseline metric: 30/147 demand cells and 31.16% of known modelled weight covered at the default 2 km radius. There are 117 cells outside that geometric coverage.
5. **Greedy plan (30 sec):** Set budget three, radius 2 km and run. The default selections are `zone45_615_2440`, `zone45_618_2442`, and `zone45_609_2436`. The model covers 70/147 cells and 75.50% of known modelled weight, +44.34 percentage points and +67,421.08 modelled weight; 77 cells remain uncovered. Open a selected zone to show marginal gain, new cell count, overlap and selection frequency.
6. **Compare (25 sec):** Compare under identical inputs. Static reaches 63.52% weighted coverage, distance-only 41.73%, greedy 75.50%. The 100 seeded random trials have mean 47.14% (range 32.59%–67.84%). Mean nearest-station distance is 2.44 km for distance-only and 2.43 km for greedy. Describe these as model comparisons, not field performance.
7. **Exact reference and sensitivity (20 sec):** The offline exhaustive reference enumerates 518,812 feasible subsets for this finite candidate pool and matches the greedy population objective and selected set. Sensitivity reports mean pairwise Jaccard 0.137 across 50 equal-budget configurations, so recommendations vary substantially with scenario assumptions.
8. **Close (15 sec):** State the validation roadmap: official boundary, dated station coordinates and status, candidate-host access, and field measurements are still needed.

## Click sequence

Planner → verify evidence scenario → budget `0` → budget `3` → inspect a selected zone → compare methods → run sensitivity → open presentation mode. Use back/next and reset demo to return to slide 1 and documented defaults.

## Common judge questions

- **Where is the AI?** The release does not claim to use AI. It uses transparent GIS preprocessing, deterministic coverage calculations and a greedy heuristic, with finite exhaustive comparison for the stated default setup.
- **Are these real pollution hotspots?** No. They are candidate investigation zones selected to improve modelled geometric demand coverage.
- **How do you know the sites are better?** We can compare computed coverage under identical assumptions; we do not know whether any site is better in real pollution measurement terms without field validation.
- **Why should a regulator use this?** As a reproducible screening tool to narrow field-investigation priorities, after validating station inventory, boundary, candidate access and monitoring objectives.

## Network recovery

If tiles fail, keep the vector layers and coordinate grid visible and continue using the local static data. Search and weather can degrade; remote geocoding, basemap tiles and Open-Meteo need connectivity. This is not full offline functionality. Reloading `/airtrace/#/planner` should restore the static app after it is served; the hash route does not require a backend fallback.
