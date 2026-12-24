# Spatial optimization methodology

For demand cell i, let w_i be known WorldPop count allocated to that cell. Let d_i(S) be the nearest great-circle distance in metres from its representative point to any baseline or selected site. A cell is geometrically covered when d_i(S) <= R.

The weighted coverage objective is the sum of weights of the unique covered cells. The geographic evaluation metric is the fraction of all 147 demand cells covered. Both use a union, so a cell and its population weight are counted once even when multiple planning circles overlap. Unknown cell weights are excluded from the weighted denominator and remain explicit warnings. The current fixture has no wholly unknown cells.

The browser greedy routine fixes the baseline, then repeatedly chooses the eligible candidate that adds the most previously uncovered known population weight. Ties use stable candidate ID ordering. It stops at the budget or when no candidate adds weight. This is a deterministic greedy heuristic. It does not guarantee a global optimum. Static ranking orders candidates by their initial marginal weighted gain and does not recompute after selection. Distance-only repeatedly chooses the candidate farthest from the current nearest network site. Seeded random samples without replacement. An offline exhaustive reference enumerates subsets up to a cap.

Complexities for n cells, m candidates and budget B are approximately O(nm) distance precomputation plus O(Bmn) greedy marginal evaluation. Exact enumeration is O(n * sum(C(m,k), k=0..B)) in this implementation and is intentionally capped.

The 2 km radius is a configurable geometric planning assumption. A cell representative-point definition differs from intersecting, containing or fractionally covering a cell. docs/coverage-definition-sensitivity.json reports all four definitions at the default 2 km setup. No option establishes pollutant transport, concentration or exposure.

No land-use data entered the objective. No activity, vulnerability, road or facility scores entered the spatial model. These inputs are unavailable or unsupported in the current evidence layer.
