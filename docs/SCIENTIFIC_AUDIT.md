# Scientific audit

## Evidence examined
The WBPCB-hosted CSIR-NEERI Haldia report, section 3.2 and Table 3.1 (printed p. 17), Table 4.1 (pp. 23–24), section 4.2 and Table 4.2 (pp. 25–26) were reopened through the web index on 24 December 2026. The PDF text extraction has fragmented rows. Direct download from the workspace failed DNS resolution. No independent field survey, current official station feed or boundary verification was obtained. Source: https://www.wbpcb.gov.in/files/We-07-2025-07-48-23SA_EI_CC_Haldia_WBPCB_2025.pdf

## Findings
Section 3.2 describes four continuous locations, two automatic names and four manual locations. Table 3.1 contains nine rows, including two identical WBPCB coordinates with different acquisition descriptions. The link between PCB Office in the prose and the WBPCB row is provisional. The automatic names have no unambiguous coordinate link in that section. Four report-listed locations are used in the provisional scenario, with status unknown. Some coordinates appear remote relative to the core; they were retained in the registry without correction.

Table 4.1 identifies five seasonal study sites, with coordinates rounded to 0.01 degree. Section 4.2 describes roughly four weeks of sampling per season; Table 4.2 gives winter 30 November–31 December 2022 and summer 5 May–16 June 2023. These are historical campaign locations, not permanent installations. The report describes site selection and measurement methods, but these locations alone cannot validate pollutant representativeness. No raw, timestamp-linked concentration series or independent validation protocol was established here. Seek station-level observations, sampling schedules, QA flags and a spatially independent holdout design before testing concentration predictions.

## Demand model audit
The planner uses six hand-entered coordinates as both candidate sites and demand points. Their administrative membership, selection method, weights, land-use labels and ordinal scores lack independent provenance. Treat coordinates as illustrative points, not centroids or raster samples. Each ID is counted once, but distinct IDs may describe overlapping real populations. There are no polygons or population grid to establish disjoint populations, complete geographic coverage or area. The same point set supplies candidates and evaluation units, creating evaluation leakage. A selected site covers its own demand point at any nonnegative radius.

| Point | Latitude | Longitude | Weight | Label |
|---|---:|---:|---:|---|
| township | 22.0365 | 88.0785 | 18500 | Residential / port colony |
| hatiberia | 22.051 | 88.073 | 14200 | Education / student housing |
| ranichak | 22.0645 | 88.0965 | 21300 | Mixed use / transit |
| balughata | 22.0315 | 88.0935 | 11900 | Riverfront / dock edge |
| debhog | 22.068 | 88.118 | 16700 | Residential / commercial |
| joynagar | 22.0865 | 88.092 | 12800 | Suburban residential |

At 2 km, provisional baseline covers Hatiberia and Ranichak, 2/6 points and 35,500/95,400 weight. Greedy adds Balughata (Balughata and Township), Debhog (Debhog), then Joynagar (Joynagar), reaching 6/6 and 95,400/95,400. These denominators represent only the prototype. They are not the population or area of Haldia.

## Corrections and limits
The previous mixed baseline included manual Supermarket and omitted report-described continuous Paranchak. Both remain available under their respective scenarios. Current operation is unverified. The planner distinguishes point coverage and weighted demand coverage. Area coverage and measured exposure remain unavailable. See NETWORK_SCENARIOS.md and MODEL_LIMITATIONS.md.
