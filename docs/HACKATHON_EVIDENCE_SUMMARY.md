# Hackathon evidence summary

**Problem.** A Haldia peer-reviewed historical study reports a sparse legacy government network concentrated in the industrial belt and adds five urban campaign locations. It supports a historical network-representation question. It does not show the present network is empty in residential areas.

**Evidence and data.** The original WBPCB/CSIR-NEERI PDF is available and was inspected. A 2024 NITI Aayog report lists Priyambada Housing Estate, Haldia. Current operation and coordinates remain unverified. The verified WorldPop 2020 India count raster is 1 km, not the report's proposed India 100 m product. The AMRUT polygon is a documented alternative boundary with uncertain vintage.

**Method.** 147 disjoint 1 km demand cells; 146 independent computational investigation zones; great-circle distance; 2 km adjustable radius; unique-cell population-weighted maximum coverage. Greedy is compared with static, distance-only, 100 seeded random trials and an offline exhaustive finite reference.

**Default result.** For three additions and the provisional 2025 report-coordinate scenario, baseline covers 30/147 cells and 31.2% of allocated modelled population weight. Greedy covers 70/147 and 75.5%, adding 67,421 modelled population weight. It leaves 77 cells uncovered. The exhaustive search evaluated 518,812 subsets and matched greedy's objective. This is an exact finite-model result, not real-world site validation.

**Uncertainty.** Mean pairwise Jaccard was 0.137 across 50 equal-budget configurations (two station scenarios, five radii and five population/geographic objective mixes). The 100 seeded random trials averaged 47.1% weighted coverage. These results are configuration sensitivity in one proxy model, not confidence in actual installation sites.

**Next evidence.** Acquire authoritative current municipal geometry, official station coordinates and dated operation evidence, verify the particulate ID crosswalk, then compare finer licensed population and land-cover products. Field host and siting checks are required before installation.
