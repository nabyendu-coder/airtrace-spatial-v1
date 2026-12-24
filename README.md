# AIRTRACE

AIRTRACE is an evidence-graded, static spatial decision-support prototype for comparing additional air-quality monitoring investigation zones under explicit assumptions. It is built for Haldia and runs on GitHub Pages without a backend.

The default `spatial-v1` model uses an alternative AMRUT urban-boundary polygon, a WorldPop 2020 modelled population-count raster aggregated to 147 mutually exclusive 1 km demand cells, a provisional report-listed station scenario, and 146 separately generated investigation zones. Coverage means a cell's representative point lies within a configurable great-circle distance of a documented baseline station or selected zone. The default budget is three zones and radius is 2 km.

AIRTRACE does not measure or predict pollution, establish health exposure, confirm current station operation, validate a legal municipal boundary, establish site feasibility, or show that people inside a cell are physically within the radius. Zones are computational investigation areas and require field siting verification. Population values are modelled weight, not current population or measured exposure.

## Run and verify

Install Node.js 22 or newer. From the repository root:

```powershell
node scripts/serve.mjs
```

Open `http://127.0.0.1:8080/airtrace/#/planner`. The static app has no package manager or build step. Its browser files are the production artifact. To reproduce the spatial benchmark and validate release artifacts:

```powershell
node scripts/evaluate-spatial.cjs
node scripts/build-spatial-browser.cjs
node scripts/build-release-manifest.mjs
node scripts/check-release-manifest.mjs
node --test tests/*.test.cjs
node scripts/check-pages.mjs
node scripts/browser-test.mjs
```

GIS preprocessing requires Python 3.12 and the pinned packages in `requirements-gis.txt`. Setup and source acquisition details are in [reproducibility](docs/REPRODUCIBILITY.md); the source, product, boundary, assumptions and limitations are in [spatial provenance](docs/SPATIAL_DATA_PROVENANCE.md). Raw WorldPop data is not redistributed. After acquiring and checking the raster SHA-256, rebuild using the documented command.

## Planner and presentation

The planner compares existing-network coverage with distance-only, static weighted, seeded random and greedy marginal selection using the same inputs and budget. Greedy recomputes marginal coverage after each selection. A finite exhaustive reference checks the configured population-weight objective for the default candidate set, station scenario, budget and radius; this is not a global or scientific optimum. Use the bilingual presentation stepper for the guided demo. Values are read from the computed benchmark bundle rather than typed into presentation copy.

The six-point legacy prototype and its historical results remain separate from spatial-v1. Do not interpret its illustrative weights as population data.

## Connectivity and release

Leaflet and its assets are bundled locally. Map tiles, remote geocoding, Google Fonts and Open-Meteo context require connectivity; known-place search, the coordinate grid and vector planning data remain usable after the static page loads. This is degraded-network behavior, not full offline support.

`release-manifest.json` lists required public static files and generated spatial artifacts with SHA-256 checksums. Run the manifest builder after rebuilding browser artifacts, then run its checker. The public GitHub Pages site is [AIRTRACE Spatial v1](https://nabyendu-coder.github.io/airtrace-spatial-v1/); open the [planner](https://nabyendu-coder.github.io/airtrace-spatial-v1/#/planner) directly. It is published from `main` at the repository root. Deployment and scientific field validation are separate verification states. Rollback instructions are in the [release checklist](docs/RELEASE_CHECKLIST.md).

## Key documentation

- [Evidence-graded station scenarios](docs/NETWORK_SCENARIOS.md)
- [Optimization methodology](docs/OPTIMIZATION_METHODOLOGY.md)
- [Computed benchmark results](docs/SPATIAL_BENCHMARK_RESULTS.md)
- [Recommendation explainability](docs/RECOMMENDATION_EXPLAINABILITY.md)
- [Sensitivity analysis](docs/STABILITY_ANALYSIS.md)
- [Model limitations](docs/MODEL_LIMITATIONS.md)
- [Hackathon demo script](docs/DEMO_SCRIPT.md)
