# Validation

## Executed checks

- `node --test tests/analysis.test.cjs` passed nine tests covering distance, radius boundaries, union, population, weights, missing values, locks, exclusions, ties, budgets, invalid coordinates, monotonicity, baselines, seeded randomness and metadata.
- `node scripts/browser-test.mjs` passed in headless Microsoft Edge at 1440 × 900 and 390 × 844. It exercised planner startup, optimization, comparison, inspector, radius, station availability, language, reset, local search, offline search fallback, mobile navigation and horizontal overflow. External HTTPS was blocked for the test. No uncaught JavaScript exceptions occurred.
- `node scripts/evaluate.mjs` generated the [results](RESULTS.md).

## Evidence boundaries

Unit tests verify software behavior using controlled fixtures. Scenario comparisons evaluate geometric coverage on the inherited unverified points. The evaluation removes each inventory point and reports its distance to remaining points. That diagnostic does not validate pollution representativeness.

No field campaign, sensor calibration, independent spatial validation, live station feed verification or exposure study was performed. Browser tests do not verify live map tiles, live weather or external geocoding.
