> The default station scenario now uses selected source-reported WBPCB 2025 coordinates with unknown status. See [research integration](research/RESEARCH_REVIEW.md) and [current results](LAB_WBPCB_RESULTS.md). Earlier legacy results remain available separately.

# Data dictionary

| Field | Meaning |
|---|---|
| id | Unique scenario record identifier |
| lat, lng | Decimal degrees, EPSG:4326, latitude first |
| dataset | Key in metadata.js |
| status | Station or candidate status |
| estimatedPopulation | Unverified legacy population proxy |
| populationDensityScore | Unverified 0–10 ordinal proxy |
| industrialActivityScore | Unverified 0–10 ordinal proxy |
| vulnerabilityScore | Unverified 0–10 ordinal proxy |
| landUse | Unverified descriptive category |
| radius | Original legacy display radius in metres, superseded by planning radius |

Supported statuses are operational-verified, status-unknown, historical, manual, temporary, candidate and unverified. Verified operational status requires evidence. All inherited stations currently have unverified status. Candidate coordinates are illustrative.

`metadata.js` records dataset identity, source, publisher, acquisition date, reference period, units, CRS, resolution, reuse conditions, processing, limitations, verification and version. Null source fields mean unknown. Acquisition refers to the repository snapshot, not a field observation.

Validation checks IDs, coordinate ranges, statuses, dataset references, metadata presence, dates, population and units. Range checks cannot reliably detect swapped coordinates within valid ranges. Confirm location order against authoritative records before use.
