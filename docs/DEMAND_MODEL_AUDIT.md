# Demand model audit

The six records in data.js, CANDIDATE_ZONES, are the entire demand domain. Coordinates are hand-entered prototype values. No geographic source, point-selection protocol, ward crosswalk, polygon or raster was established. Named neighbourhoods do not establish administrative membership. Weights are illustrative numbers inherited from the prototype. They have no verified population units. Land labels and ordinal scores are also unverified.

| ID | Latitude | Longitude | Weight | Administrative area / point type |
|---|---:|---:|---:|---|
| township | 22.0365 | 88.0785 | 18500 | Unknown / illustrative point |
| hatiberia | 22.0510 | 88.0730 | 14200 | Unknown / illustrative point |
| ranichak | 22.0645 | 88.0965 | 21300 | Unknown / illustrative point |
| balughata | 22.0315 | 88.0935 | 11900 | Unknown / illustrative point |
| debhog | 22.0680 | 88.1180 | 16700 | Unknown / illustrative point |
| joynagar | 22.0865 | 88.0920 | 12800 | Unknown / illustrative point |

The source is the inherited prototype for every row. No observed, census-derived or raster-derived weights were established. All six IDs and coordinate pairs are distinct. Different IDs do not prove distinct real populations. The domain is sparse and incomplete for Haldia. A candidate is located at each demand point, so selecting it covers that point at every nonnegative radius. This is evaluation leakage.

At 2 km in the provisional scenario, Hatiberia and Ranichak contribute 35,500/95,400 and 2/6. Balughata covers itself and Township, adding 30,400. Debhog adds 16,700 and Joynagar adds 12,800. The final 95,400/95,400 and 6/6 mean coverage of this prototype only. No geographic area or actual population coverage follows. Replace this model only after obtaining licensed, dated, non-overlapping spatial demand units and an independently defined candidate set.

# Historical prototype audit

This document records the six-point illustrative model before its replacement as the default spatial planning mode. Its values are not current AIRTRACE spatial-model outputs. See [SPATIAL_DATA_PROVENANCE.md](SPATIAL_DATA_PROVENANCE.md) and [SPATIAL_BENCHMARK_RESULTS.md](SPATIAL_BENCHMARK_RESULTS.md).
