# Planner browser verification

The headless Edge smoke test serves the actual static files under `/airtrace/` and blocks external HTTPS. It tests the app in degraded basemap and optional-service conditions.

## Viewports and checks

- Desktop 1440 × 900, laptop 1280 × 720, mobile 390 × 844, narrow mobile 320 × 568; horizontal overflow is checked at each size.
- Spatial scenario, radius, budget, custom weights, station availability, candidate lock/exclusion, map layers, comparisons and reset.
- Selected-zone order, source, marginal and cumulative contribution, overlap, baseline distance, scenario selection frequency and replacement loss.
- Nine-step English presentation navigation, back/next/reset and live computed exhaustive subset count.
- Factor-specific sensitivity, Bengali/English switching, legacy routes, search fallback, stale weather label and `/airtrace/` asset paths.
- Keyboard focus entry, browser exceptions and console errors.

Run `node scripts/browser-test.mjs`; set `EDGE_PATH` if Edge is elsewhere. Set `AIRTRACE_SCREENSHOT_DIR` to capture the nine named states in the script. The actual Phase 5 captures and descriptions are in [the screenshot folder](screenshots/phase5/README.md); regenerate them after UI or benchmark changes.

This is a functional smoke check, not a full accessibility audit, screen-reader audit or public deployment test. External tiles and services are blocked; vector planning data and the coordinate grid must remain usable. GitHub Pages was not deployed.
