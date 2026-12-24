# Model limitations

- The alternative AMRUT ULB polygon has no verified source vintage and is not confirmed as a current legal municipal boundary.
- WorldPop input is modelled 2020 population at approximately 1 km, not current enumerated population or exposure.
- Fractional pixel allocation assumes uniform population within source pixels. Water and land-use masking are absent.
- Demand-cell representative points and 2 km circles are geometric planning assumptions. Results change with the coverage definition.
- Grid candidate zones are generated computationally. Their centroid is not a proposed installation coordinate. Field access, ownership, power, security, airflow and permissions are unknown.
- The provisional station inventory has three report-listed coordinates with unknown operating status and mixed instrument labels. It is not a confirmed current regulatory baseline.
- Priyambada and dxaqms records have names but lack verified location coordinates in the supplied sources. They are not included in spatial baselines.
- Paranchak is excluded from the default baseline pending a defensible boundary and station-ID resolution. It is retained as a sensitivity scenario.
- No measured local pollutant series is used. The application does not predict AQI, concentrations, emissions, health outcomes or aerodynamic representativeness.
- The greedy result is heuristic. The offline exact result is optimal only within the finite model and stated objective.
- The map requires external basemap tiles for imagery. Offline coordinate grid and vector layers remain available.
