# Budget-aware network engine

## API and inputs

`network-engine.js` is a pure module for Node and the browser. It uses the geodesic and scalar-score primitives in `analysis.js`. It has no DOM, map, network or storage access. The previous optimizer in `analysis.js` remains for comparison only.

Pass `stations`, `candidates`, `units`, `radius` in metres, integer `budget`, and optional `unavailable`, `excluded`, `locked` ID arrays. Each record needs a string ID and numeric `lat` and `lng` in decimal degrees. Optional fields include `available` for stations, `eligible` for candidates, and `estimatedPopulation` and `landUse` for demand units. In this repository the population field is an unverified neighbourhood proxy. Units are points and have no verified boundaries.

Use `greedy`, `staticRanking`, `distanceOnly`, `randomSelection`, `compare` and `sensitivity` for plans. Random selection accepts a seed and shuffles the ID-sorted eligible candidates. `coverage`, `objective`, `scoreCandidate` and `marginal` expose intermediate calculations.

## Objective

For demand units U, network S and radius r, define C(S) as the IDs of units whose minimum great-circle distance to a site in S is at most r. The geographic fraction G is |C(S)| / |U|. The population proxy fraction P is the sum of proxy values in C(S) divided by the sum across U. Each unique ID contributes at most once. These values do not establish real population exposure.

The optional land-use fraction L is the number of distinct covered labels divided by the number of distinct labels in U. It measures category presence only. The objective is the weighted mean of available G, P and L. Set `objectiveWeights` to non-negative finite weights keyed by `geographic`, `population` and `landUse`. Missing requested indicators are omitted and remaining weights renormalized with a warning. No usable weighted indicator makes the plan infeasible.

Balanced uses 0.5G + 0.5P, geographic uses G, population-first uses 0.25G + 0.75P, and custom uses (1 − p)G + pP. These are planning assumptions. Population is unavailable if any valid demand unit lacks a non-negative proxy or the total is zero. Land use is unavailable if any valid unit lacks a label.

Static candidate scoring uses distance capped at 6 km, plus ordinal population density, industrial activity and sensitivity scores on a 0–10 scale. The default weights are 35, 25, 20 and 20. Missing factors are omitted. Zero total factor weight uses equal weights. Static ranking rounds to a 0–100 score for compatibility with the previous planner. The greedy objective is independent of these static scores.

## Selection and constraints

At each step evaluate J(S ∪ {c}) − J(S) for each remaining eligible candidate c, choose the largest gain and update S. Stop at the budget or when no positive gain remains. Equal gains use ascending string ID. Locked candidates are selected first even when their gain is zero. Invalid, excluded or reserved locks and locks exceeding the budget make the plan infeasible. A candidate cannot reuse an inventory ID or coordinate, including an unavailable inventory site. Duplicate IDs are rejected in full. Duplicate candidate coordinates retain the first ID in sorted order.

The result contains feasibility, initial and final metrics, objective values, warnings and ordered selections. Each selection includes covered IDs, new IDs, proxy gain, overlap, land-use additions, objective contributions, static factor contributions, missing indicators and an explanation. Overlap counts previously covered demand IDs inside the candidate radius.

This is a greedy heuristic. It does not guarantee a globally optimal network. It does not model costs, emissions, atmospheric dispersion, site accessibility or regulatory siting requirements. Point coverage and land labels are planning proxies. Distinct neighbourhood IDs can still represent overlapping real populations.

## Complexity

For n candidates, u demand units, s baseline stations and k additions, this straightforward implementation recomputes distances at each evaluation. Its dominant time is O(k n [u(s + k) + u log u + n log n]) plus preparation and static scoring. Stored per-candidate evaluations use O(nu) space during a step. Larger datasets would benefit from cached distances and coverage bitsets.

## Reproduction

Run `node --test tests/*.test.cjs`, `node scripts/evaluate.mjs` and, on Windows with Edge, `node scripts/browser-test.mjs`. The synthetic fixture in `tests/fixtures/network.synthetic.cjs` is exclusively for tests. It has no geographic connection to Haldia.

The generated [comparison](NETWORK_COMPARISON.md) includes the previous static ranking and previous marginal implementation. [Results](RESULTS.md) includes radius sensitivity and seeded random trials. The existing scenario remains unverified.
