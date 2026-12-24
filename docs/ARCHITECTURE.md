# Architecture

The app remains a static HTML, CSS and JavaScript site. `index.html` loads local Leaflet, the scenario, metadata, validation, analysis, planning controls, translations and app code in dependency order. No server is required in production.

`analysis.js` exports pure calculations to the browser and Node. `planning-ui.js` owns budget, radius, strategy, constraints and layer visibility. `app.js` retains map rendering, manual placement, navigation, search, weather, theme and help. `copy.js` adds corrected scientific language to the existing bilingual dictionary. `validation.js` checks scenario records against `metadata.js`.

The legacy planner retains its six-point dataset as an explicitly illustrative benchmark. The spatial mode loads a separately generated static demand grid and investigation-zone candidates from `spatial-data.js`, backed by `data/spatial-demand.json` and `docs/spatial-demand.geojson`. `spatial-engine.js` contains pure scenario calculations; `spatial-ui.js` owns spatial controls and comparison rendering. Station evidence is sourced from `data/station-registry.json` and the generated `station-inventory.js`.

The spatial engine reports modeled demand coverage under a selected geometric radius. It does not estimate pollution or actual exposure. The demand grid has 147 mutually exclusive 1 km cells; the 146 candidate anchors are a separately shifted computational grid, not installation-ready locations. The spatial UI derives selection order, marginal and cumulative contribution from engine result steps. Its presentation stepper uses the current scenario and plan. Runtime remains static and does not call a custom backend.

The local server serves the site under `/airtrace/` to reproduce Pages paths. The browser test uses a temporary headless Edge profile and blocks external HTTPS requests to exercise fallback behavior.
