# Limitations

- The default station coordinates are transcribed from WBPCB Table 3.1. Exact locations, study-boundary membership and current operation remain unverified. The source table contains outliers and duplicate descriptions.
- Six candidate points are not a complete spatial partition of Haldia. Their population proxies may overlap or be inaccurate.
- Radius coverage is geometric. Terrain, emissions, atmospheric mixing and temporal variation are not represented.
- The objective excludes siting costs and physical feasibility. A candidate needs field review.
- Wind is modelled weather context. If unavailable, a labelled assumed fallback is displayed. It does not affect scoring.
- There is no measured pollution layer, verified boundary, population raster or validated land-use dataset.
- Offline use requires the site files to be available locally. External map tiles and geocoding need a connection. The schematic artwork is not a geographic map or photograph.
- Greedy selection can be suboptimal. Distance-only selection matches its coverage in the default scenario, as shown in RESULTS.md.

Future work includes verified station inventories, disjoint population units, accessible candidate-site constraints, field observations and consultation with planners.

The 2022 ward estimates transcribed from Table 2.1 are reference-only. No verified polygons or crosswalk are available. The planner still uses six unverified point proxies. Report reuse terms remain unestablished. See [research review](research/RESEARCH_REVIEW.md).
# Legacy prototype limitations

The six-point limitations below apply to the retained illustrative benchmark. Current spatial-model limitations are in [MODEL_LIMITATIONS.md](MODEL_LIMITATIONS.md).
