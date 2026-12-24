# Recommendation explainability

For every greedy-selected investigation zone, the planner reads the selection step returned by `spatial-engine.js` and shows:

- Selection order and candidate ID.
- Marginal objective gain for the selected objective.
- Newly covered known modelled population weight and unique demand-cell IDs.
- Cumulative known modelled population weight after that step, against the model denominator.
- Demand cells already covered when selected (overlap).
- Distance to the nearest available baseline station under the selected station scenario.
- Candidate generation method and `field-verification-required` status.
- An explicit warning that this is not an installation-ready location.

The engine step stores `gain`, `newWeight`, `newIds` and `overlap`. UI cumulative weight is the baseline covered weight plus the sum of selected marginal weights up to that step. Because demand cells are union-counted, marginal weights do not double count overlap. Missing raster weights remain unknown and are not represented as zero.

The UI also lists the strongest unselected next alternative when inspecting a selected site. That is a conditional next-choice comparison, not a site feasibility or pollution-risk score.

## Sensitivity explanation

The sensitivity view uses 50 budget-3 plans. It reports each candidate's count and percentage of those configurations, plus first-selection count and percentage. Pairwise Jaccard summaries compare configurations changing radius only, objective only, scenario only, within each scenario and across scenarios. It reports raw metrics without a robustness label.

At the default population objective, replacement analysis fixes two selected zones and replaces the third with each unselected candidate in turn. It reports the best one-for-one alternative and lost objective weight. It is a local substitution check, not global sensitivity or field robustness.
