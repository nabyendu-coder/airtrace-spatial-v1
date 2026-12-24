# Review handoff

## Implemented

The audit preceded changes. The static planner now supports budget-aware greedy selection, configurable planning radius and objective, inventory availability, candidate locks and exclusions, manual placement, layer controls, comparisons and explanations. The original navigation, story, language switch, theme, search, weather context and help remain.

The legacy data is explicitly illustrative. Missing photos were replaced by original schematic artwork. Leaflet is bundled locally with its license. No measured pollution data was added.

## Evidence

See METHODOLOGY.md for formulas, RESULTS.md for generated comparisons and VALIDATION.md for executed checks. The headless browser used blocked external HTTPS to exercise fallback behavior. Live services and field performance remain unverified.

## Decisions and approval

- Retain the six legacy candidate points as illustrative demand units. Replacing these with verified spatial demand requires research.
- Use geometric coverage and a greedy heuristic with adjustable population weighting. Planning weights and radius are assumptions.
- Keep the site static and retain the existing visual identity.
- No push, merge, publication or deployment was performed.

## Deferred

- Verified station status, coordinates, boundary, population and land-use data.
- Field access, regulatory siting review and cost constraints.
- External field validation and measured pollution comparisons.
- Offline basemap tiles and live-service verification.
- More exhaustive accessibility testing with assistive technology.

## Research questions

Which stations report valid observations today? What disjoint population units and land-use data are available under suitable terms? Which candidate areas can host equipment? How should planners value spatial and temporal representativeness?

## Suggested commits

- `Document legacy data provenance and scientific limits`
- `Add deterministic coverage engine and budget-aware planning`
- `Add scenario comparison, bilingual controls and verification tests`
