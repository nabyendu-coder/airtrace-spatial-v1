# Recommendation stability

The reproducible experiment uses budget 3, five objective mixes (100%, 75%, 50%, 25% and 0% population-weighted demand), five radii (1, 1.5, 2, 2.5 and 3 km), and two documented-coordinate scenarios (provisional and boundary uncertainty). That produces 50 recommendation sets and 1,225 unordered, equal-budget pair comparisons. Mean pairwise Jaccard is 0.137. The full configuration list and per-candidate selection and first-site counts are in `docs/SPATIAL_BENCHMARK_RESULTS.json`.

This is configuration sensitivity within one alternative boundary and one 2020 modelled population raster. It is not confidence in operational or field siting. Raw counts are shown without qualitative stability labels. Pairwise means are: radius-only 0.053 (100 pairs), objective-only 0.623 (100), scenario-only 0.676 (25), within provisional 0.111 (300), within boundary-uncertainty 0.175 (300), and cross-scenario 0.131 (625). First-site agreement is configuration-specific; it must not be interpreted as field validation.

The full JSON reports each candidate including zero selection frequency, selected and first-selection percentages, and rank distributions. At the default 2 km / budget-3 / population objective, one-for-one swap analysis found these best alternatives and objective losses:

| Selected zone | Best one-for-one replacement | Lost modelled population weight |
|---|---|---:|
| zone45_615_2440 | zone45_616_2440 | 7,514 |
| zone45_618_2442 | zone45_618_2441 | 1,309 |
| zone45_609_2436 | zone45_608_2436 | 1,212 |

Each swap holds the other two selections, the baseline, budget, radius and population objective fixed. These are local alternatives, not proof that one zone is robust in the field.
