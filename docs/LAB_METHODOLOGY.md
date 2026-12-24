> The default station scenario now uses selected source-reported WBPCB 2025 coordinates with unknown status. See [research integration](research/RESEARCH_REVIEW.md) and [current results](LAB_WBPCB_RESULTS.md). Earlier legacy results remain available separately.

# Comparison laboratory methodology

## Inputs and scope

All methods receive the same station inventory, candidate set, demand points, availability and exclusion rules, locked sites, budget, radius and scoring settings. The budget is an upper bound. Greedy stops when no positive gain remains, while the other methods can fill the budget with zero-gain sites. Locked sites are selected first. Invalid or duplicate IDs and coordinates are rejected according to the shared engine rules. Ties use ascending ID.

The legacy scenario uses the same six unverified neighbourhood points as candidates and demand. Its population values are unverified neighbourhood proxies, assigned to points. This creates optimistic geometric coverage and does not measure actual people reached. The synthetic fixture under tests/fixtures is only for software testing.

## Selection

Random selection shuffles eligible candidates with a seeded Fisher–Yates shuffle using a 32-bit linear congruential generator. The default report uses distinct seeds 1 through 100 and reports mean, minimum, maximum and sample count. Distance-only ranks candidates by distance to the original network. Static ranking uses a weighted mean of distance, population-density, industrial-activity and vulnerability indicators. Distance is capped at 6 km and the three ordinal indicators are divided by 10. Missing indicators are omitted and remaining weights renormalized. The default priority weights are 35, 25, 20 and 20. These are planning assumptions.

Greedy recomputes each remaining candidate's marginal gain after every selection. Let G be the fraction of unique demand IDs within radius R of any included station, P the fraction of the total proxy population at those IDs, and L the fraction of distinct land-use labels represented. The objective is the weighted average of available G, P and L with positive weights. Missing objective terms are omitted and remaining weights renormalized. Balanced uses equal G and P weights, geographic uses G, and population-first uses 0.25 G + 0.75 P when both are available. Custom weights are exposed in the planner. Gain is the objective after adding a candidate minus the objective before. This heuristic has no global optimality guarantee.

## Evaluation

Evaluation reports unique covered demand divided by all demand, covered proxy divided by total proxy when all values are present, newly covered proxy relative to the original network, unweighted mean and median nearest-station distance across demand points, and the count and fraction of represented land-use labels. Mean and median distance are descriptive evaluation metrics outside the default objective. Distances use haversine metres on a sphere of radius 6,371,008.8 m. A point on the radius boundary counts as covered.

Overlap units sum, for each added site, demand points in its radius already covered before that site was added. Redundancy divides this sum by the total demand-point visits within each added site's radius. A point may contribute to overlap on multiple steps. Newly covered population and demand are counted once per plan. Marginal gains are reported in selection order.

Radius sensitivity uses 0.5, 0.75, 1, 1.25 and 1.5 times the chosen radius. Objective sensitivity uses geographic, balanced and population-first weights. Static-score sensitivity uses default, distance-heavy (70/10/10/10) and population-heavy (10/70/10/10) weights. Each setting reruns all methods with the same seeds. Objective weights affect greedy selection, while priority weights affect static selection. Radius and weighting choices are assumptions.

The optional holdout requires at least five records marked operational-verified with a status evidence reference. It reports each held-out station's distance to the nearest remaining documented station and whether it is within R. This is a geometry diagnostic only. The evidence reference is a data prerequisite, not an independent verification by the software.

## Reproduce

From the repository root, run `node scripts/lab.mjs` for legacy results and `node scripts/lab.mjs --dataset synthetic` for the separate synthetic report. Reports and machine-readable JSON are written to docs/LAB_RESULTS.* and docs/LAB_SYNTHETIC_RESULTS.*. Each report records a SHA-256 of the serialized input data. Override settings with `--budget 3 --radius 2000 --strategy balanced --seeds 100 --seed-start 1`. The synthetic default radius is 500 m. Run `node --test tests/*.test.cjs` for automated tests.

Objective sensitivity also perturbs each positive base weight by ±25% one at a time, with normalization in the objective. Jaccard stability is the size of the intersection of selected IDs divided by the size of their union relative to the base plan. Two empty sets have stability 1. Infeasible comparisons are unavailable. Stability is a scenario diagnostic.
