> The default station scenario now uses selected source-reported WBPCB 2025 coordinates with unknown status. See [research integration](research/RESEARCH_REVIEW.md) and [current results](LAB_WBPCB_RESULTS.md). Earlier legacy results remain available separately.

# AIRTRACE skeptical judging review

## Verdict

**Hackathon demonstration readiness 5/10. Operational scientific readiness 1/10.** These are reviewer judgments. The demonstration score gives 2/3 for calculation checks, 2/2 for reproducibility, 1/2 for locally tested deployment behavior and 0/3 for verified environmental evidence. The operational score reflects the absence of verified inputs, field validation and siting review. A polished interface earns no evidence points.

The defensible contribution is a reproducible, budget-constrained comparison of geometric monitoring-network scenarios. The current data cannot establish the locations or current status of actual stations, population exposure or the value of a proposed field site. Present the application as an illustrative planning prototype.

## Evidence and scope

Reviewed the local working tree, especially data.js, metadata.js, validation.js, analysis.js, network-engine.js, comparison-lab.js, planning-ui.js, workspace-map.js, app.js and the reports in docs. Existing audit snapshots describe older revisions. The current engine and generated LAB_RESULTS.md take precedence.

The documented research leads in SOURCES.md and RESEARCH_QUEUE.md provide context. Their full study methods, source coordinates and current station records were not independently established here. No external environmental data was imported. The live Pages URL could not be retrieved by the web tool. Local subdirectory checks do not establish that the published site serves this working tree.

## Issue register

Severity describes impact on the claimed use. Scientific blockers remain open even when the software handles the uncertainty.

| Severity | Issue and evidence | Disposition |
|---|---|---|
| Critical for operational use | No verified station inventory, operating history or observed pollution data. data.js labels all four inventory records unverified. | Block operational or regulatory recommendations until authoritative records are obtained. No critical software failure was confirmed in the executed checks. |
| High | Six population proxies have no dated boundaries or source. They can overlap in reality even though IDs are counted once. | Label as proxies. Obtain disjoint population units before claiming people covered. |
| High | Candidates double as demand points. Selecting a site automatically covers its own point. | Open research gap. Replace with independently defined demand units when available. |
| High | Assumed radius ignores dispersion, time, terrain and siting constraints. | Keep geometric wording and field checks visible. Require field validation for representation claims. |
| High | Comparison results could diverge from the map's prior manual plan. | Fixed in planning-ui.js. Compare now applies the feasible greedy plan and browser test checks chip and result IDs. |
| High | An older evaluation printed holdout distances for unverified inventory. | Fixed in scripts/evaluate.mjs. Both reports now gate holdout on documented operational status. |
| High | Initial HTML described unsupported photographs, current monitors and live wind before localization. | Corrected initial copy in index.html. Runtime labels remain subject to language review. |
| Medium | Offline basemaps disappear when tile requests fail. | Added a local coordinate reference grid beneath tiles. Markers and planning remain available. No offline street or imagery basemap is supplied. |
| Medium | Static weights, ordinal proxies and the 6 km distance cap are judgment calls. | Expose controls and sensitivity. No calibration evidence exists. |
| Medium | Greedy can miss the best set on other inputs. | Document heuristic scope and compare baselines. Enumeration is limited to this small scenario. |
| Medium | Full live deployment, external tiles, geocoder and weather availability remain unverified. | Local blocked-network and subdirectory checks passed. Verify deployed Pages separately. |
| Medium | Bengali terminology was checked for key presence and exercised in browser. Native-language scientific review and assistive-technology testing remain outstanding. | Seek independent review before public use. |
| Low | Historical audit files described obsolete architecture. | Marked snapshots historical and linked this review. |
| Low | Some unused legacy translation strings retain older wording before overrides. | Runtime copy overrides relevant labels. Remove obsolete strings during a dedicated copy cleanup. |

## What actually works

Verified locally through Node tests and headless Edge. The engine calculates spherical distances in metres, unions demand IDs, handles missing population, enforces candidate constraints and uses deterministic ties. The comparison laboratory runs four methods and seeded random trials. Browser checks cover planner controls, map visibility classes, recommendation inspection, scenario comparison, language switching, search fallback, routes, offline weather and mobile layout.

Partially verified. The grid and markers are available without remote tiles after the local files load. Browser checks did not establish visual accessibility with screen readers, translation quality, live service reliability or field suitability. The local Pages-style server serves relative assets successfully.

Unverified. Station identity and operation, population counts, land-use labels, actual pollutant levels, environmental exposure, site permissions and environmental benefit remain unverified.

## Computed benchmark

Source: [LAB_RESULTS.md](LAB_RESULTS.md), legacy-v1, budget 3, radius 2,000 m, balanced objective, priority weights 35/25/20/20, seeds 1–100. Baseline demand coverage 33.3% and population proxy coverage 32.4%.

| Method | Demand | Proxy | Mean distance | Redundancy |
|---|---:|---:|---:|---:|
| Random mean | 85.2% | 84.4% | 0.90 km | 39.1% |
| Distance only | 100% | 100% | 0.71 km | 20% |
| Static score | 83.3% | 86.6% | 0.84 km | 50% |
| Greedy | 100% | 100% | 0.71 km | 0% |

Distance-only ties greedy on coverage and mean distance. Greedy has less overlap in this scenario. Random demand coverage ranged from 66.7% to 100%. These are point-proxy calculations. They do not measure environmental performance.

The [synthetic fixture](LAB_SYNTHETIC_RESULTS.md) is a separate software demonstration. Static coverage is 50% and greedy coverage is 100% at its 500 m radius. It does not represent Haldia.

The [independent check](JUDGE_CHECK_RESULTS.json) uses the spherical cosine law and enumerates subsets of size 0–3. Greedy matched the best objective in nine combinations of 1, 2 and 3 km radii with geographic, balanced and population-first strategies. This is a limited arithmetic check. It does not prove general optimality or field validity.

## Executed checks

- `node --test tests/*.test.cjs` passed 35 tests.
- `node scripts/evaluate.mjs` regenerated the legacy comparison.
- `node scripts/lab.mjs` and `node scripts/lab.mjs --dataset synthetic` regenerated separate reports.
- `node scripts/judge-check.mjs` checked independent objectives and exhaustive subsets.
- `node scripts/check-pages.mjs` served 21 local asset paths and index under /airtrace/.
- `node scripts/browser-test.mjs` passed 1440×900 and 390×844 with external HTTPS blocked and no captured console errors or runtime exceptions.
- `git diff --check` passed.

## Hostile judging questions

1. **Is this problem established in Haldia today?** The research queue cites a historical study and a WBPCB lead. Current network gaps remain unverified. See SOURCES.md.
2. **Are these four actual stations?** data.js contains four inherited locations. Their status is unverified and their source URLs are missing.
3. **Are all four running?** No evidence establishes current operation. No live station feed is integrated.
4. **Is the inventory complete?** Unknown. The repository does not establish a study boundary or authoritative station list.
5. **Where did 95,400 people come from?** It is the sum of six inherited point proxies. There is no documented census year or boundary.
6. **Could populations overlap?** Yes. Unique IDs prevent duplicate counting of the same record, while real geographic overlap is unknown.
7. **Why use latitude and longitude?** analysis.js uses haversine great-circle distance in metres. Independent cosine-law tests agree within 1 m on the inventory.
8. **Could coordinates be swapped?** Numeric range validation cannot catch every swap. Authoritative location checks remain necessary.
9. **Do overlapping circles inflate coverage?** The engine covers each unique demand ID once. Tests check every legacy candidate subset at three radii.
10. **Why is 2 km meaningful?** It is a configurable planning assumption. No dispersion evidence establishes that radius.
11. **Does a gap mean pollution is high?** No pollution observations are included. A gap means a point lies outside the assumed radius.
12. **Does priority mean health risk?** The static score combines distance and unverified ordinal proxies. It has no health calibration.
13. **Who chose the weights?** They are planning defaults. Sensitivity results show changes under alternate weights.
14. **What if data is missing?** Population coverage is unavailable when values are incomplete. Available objective terms are renormalized and warnings are returned.
15. **Is greedy globally optimal?** No guarantee is established. Exhaustive checks match it only on nine small legacy scenarios.
16. **Does it improve the existing network?** Under the default geometry, demand coverage rises from 33.3% to 100%. This follows partly from using candidate points as demand.
17. **Is that independent evidence?** No. A new site covers its own demand point. Mean nearest distance is an additional descriptive metric, still on the same points.
18. **Does a simple baseline win?** Distance-only ties greedy on demand and proxy coverage and mean distance. Its reported redundancy is higher in this scenario.
19. **Was random selection cherry-picked?** The lab reports 100 seeds with mean and range. The seed list and data hash are recorded in the JSON report.
20. **Can you reproduce it?** Run the commands above with the same repository inputs. The reports include configuration and SHA-256 fingerprints.
21. **Does station holdout validate pollution?** No. The current inventory fails the documented-operational threshold. A future holdout measures geometric proximity only.
22. **Where is the AI?** No trained model or AI inference is implemented. The core is deterministic greedy optimization and weighted scoring.
23. **Is this just GIS?** It uses GIS-style distance and coverage calculations. Its contribution is the repeatable budget and scenario comparison workflow.
24. **Does wind drive the recommendations?** No. Weather is modelled context or a labelled fallback. Static industrial activity is a separate proxy.
25. **Does the Bengali version say the same thing?** Browser tests exercise switching and key controls. Semantic equivalence needs native scientific review.
26. **Will it run without internet?** Locally available files support planning and known-place search. Remote basemaps and geocoding require connectivity. A coordinate grid remains available.
27. **Does GitHub Pages work?** Local /airtrace/ asset and hash-route checks passed. The live deployment and current published revision were not verified.
28. **Can WBPCB place a station at a recommended point?** The tool proposes areas for investigation. Permissions, power, access, safety and regulatory siting need field checks.
29. **Why should a planner use it?** It makes assumptions and trade-offs inspectable. Adoption requires verified inputs, stakeholder review and independent validation.
30. **What would falsify your recommendation?** Independent demand units, actual siting constraints or field observations could change the ranking or show little additional information.

## Research priorities

Obtain dated official station IDs, coordinates and valid reporting periods. Verify the study boundary, disjoint population units, land use and reuse terms. Define an information-gain criterion with monitoring practitioners. Check candidate access and permissions. Design time-matched field measurements and independent spatial validation. See RESEARCH_QUEUE.md for source leads.

## Deployment and demo risks

The site is static and uses relative assets and hash routes. Confirm the intended commit is published on Pages and test the public URL from the judging network. External imagery, weather and geocoding can fail. Prepare locally served files and demonstrate with the coordinate grid if necessary.

Do not demonstrate operational status, measured AQI, population exposure, live pollution detection, a validated siting decision or a trained AI model as completed features. Do not call the heuristic an exact optimizer.

## 30-second pitch

AIRTRACE helps planners ask where an air-quality monitoring network could add spatial coverage. It compares a fixed budget of proposed sites using transparent geometric assumptions and shows how each site changes the combined network. The Haldia scenario uses unverified proxies. The next step is to replace those inputs with authoritative records and test recommendations in the field.

## Two-minute demonstration

1. **0:00–0:20** Open the planner and identify the illustrative inventory and assumptions.
2. **0:20–0:45** Show baseline coverage and uncovered demand points. Explain the radius.
3. **0:45–1:10** Set three sites and run the greedy plan. Inspect one site's marginal gain and new points.
4. **1:10–1:35** Compare methods. Show distance-only tying coverage and the redundancy difference.
5. **1:35–1:50** Change radius or budget and explain sensitivity.
6. **1:50–2:00** State the data and field-validation limitations.

## Architecture and algorithm

The static HTML, CSS and JavaScript site loads local Leaflet and uses hash routes. data.js holds the scenario and metadata.js records provenance. analysis.js supplies geodesic calculations. network-engine.js prepares candidates, computes coverage and selects sites. comparison-lab.js evaluates baselines. planning-ui.js and app.js connect controls, maps and explanations.

For each candidate, count the demand points and proxy population within the assumed radius of any included site. Compute the weighted change in coverage if that candidate is added. Choose the largest remaining gain, update the network and repeat until the budget is reached or no positive gain remains. Locked sites are handled first. This is a greedy heuristic.

## Direct answers for the panel

- **Why is this not a pollution detector?** There are no measured pollutant concentrations or dispersion model. The map shows geometric planning coverage.
- **Where is the AI?** There is no machine learning model. The current implementation is transparent algorithmic decision support.
- **How do you know the sites are better?** They improve the chosen scenario objective where positive gain exists. Actual field information value remains unknown.
- **Why should WBPCB use this?** It can support discussion of assumptions and candidate trade-offs after authoritative data and siting constraints are supplied. It cannot authorize placement.
- **How is this different from GIS?** The application uses GIS methods and packages a reproducible budget-aware comparison with explanations. Comparable workflows can be built in GIS software.

### Claims to use

The scenario is reproducible. Coverage counts unique demand IDs. The software compares four selection methods. The default greedy result matches distance-only coverage with lower reported redundancy. Local tests passed.

### Claims to qualify or avoid

Qualify all locations, population proxies, land-use labels, scores and radii. Avoid claims about current station operation, real population exposure, pollution levels, proven health benefit, universal superiority, global optimality or field-validated recommendations.
