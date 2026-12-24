> The default station scenario now uses selected source-reported WBPCB 2025 coordinates with unknown status. See [research integration](research/RESEARCH_REVIEW.md) and [current results](LAB_WBPCB_RESULTS.md). Earlier legacy results remain available separately.

# Planning methodology

## Geometry

Coordinates are latitude then longitude in decimal degrees. Distance uses the haversine great-circle formula with mean Earth radius 6,371,008.8 m. A demand point is covered when its nearest included station is at most the selected radius away. The radius is a planning assumption, not a demonstrated pollution-representation distance.

Each unique demand ID contributes once. Coverage fraction is covered points divided by valid unique points. Proxy population coverage divides the sum of covered point proxies by the sum of all point proxies. A missing or negative population makes the population metric unavailable. These are unverified legacy values, not measured population counts. Overlap is the number of demand points already covered within a candidate's radius.

## Candidate priority

Static ranking uses four indicators. Distance is capped at 6 km and divided by 6 km. Population density, industrial activity and sensitivity are legacy ordinal values divided by 10. Each indicator is clipped to [0,1]. The score is 100 times their weighted mean. Default weights are 35, 25, 20 and 20 respectively. Missing indicators are omitted and remaining weights renormalized. All-zero weights use equal weights. These settings are planning assumptions.

The original internal key `wind` now denotes the industrial activity proxy for compatibility. Weather is context only. A single wind bearing cannot establish pollutant dispersion.

## Network objective

Let G be the covered demand fraction and P the covered proxy population fraction. Geographic planning uses G. Balanced uses 0.5G + 0.5P. Population-first uses 0.25G + 0.75P. Custom uses (1 − w)G + wP, with w bounded to [0,1]. When P is unavailable, the objective uses G.

The greedy heuristic adds the eligible candidate with the largest change in objective, recomputes gains and repeats until the budget is reached or no positive gain remains. Locked candidates are selected first, subject to budget and eligibility. Ties use ascending ID. Excluded, invalid, duplicate and coincident locations are ineligible. A locked candidate may have zero gain. This procedure has no claim of global optimality.

The comparison also ranks by distance to the original network and by the static weighted score. These rankings remain fixed during selection. Random trials use seeded Fisher–Yates shuffles with a linear congruential generator. The report includes 100 seeds. Percentage-point changes equal 100 times the difference in fractions.

## Interpretation

Mean and median nearest distance are independent descriptive metrics. Land-use labels are legacy categories of covered points. Neither metric establishes actual pollution differences. The same points serve as candidates and demand, making coverage gains optimistic. Field checks are required for access, power, permission and regulatory siting.
# Historical six-point method

This document describes the retained illustrative benchmark only. The spatial mode's current definitions are in [OPTIMIZATION_METHODOLOGY.md](OPTIMIZATION_METHODOLOGY.md).
