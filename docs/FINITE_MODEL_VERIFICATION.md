# Finite model verification

The old benchmark remains in the versioned data/archive/station-registry-v2.json, the existing six candidate records in data.js, and the previous benchmark artifacts. At a 2 km radius and budget 3, the old greedy, exact and distance-oriented output was perfect over those six illustrative points. Its weight sum was 95,400. This says nothing about municipal population or measured representativeness.

The prototype had six feasible candidate points and allowed at most three additions. Its exhaustive reference enumerated all subsets of sizes 0 through 3:

    C(6,0) + C(6,1) + C(6,2) + C(6,3) = 1 + 6 + 15 + 20 = 42.

The exact routine evaluates the documented network coverage objective. It breaks equal objective ties by fewer selected sites, then lexical IDs. Mean distance is reported after selection. It is not optimized by that exact objective. The separate distance-oriented heuristic orders candidates by distance from the original network.

The current spatial fixture uses 147 demand cells and 146 feasible candidate investigation zones. For budget 3 the exhaustive reference evaluates 518,812 subsets, equal to sum(C(146,k), k=0..3). It runs offline and is not used by the browser. The browser uses the deterministic greedy heuristic.

Current spatial benchmark configuration is recorded in SPATIAL_BENCHMARK_RESULTS.json. Exactness is only relative to that finite candidate and demand model, source data, baseline and radius.
