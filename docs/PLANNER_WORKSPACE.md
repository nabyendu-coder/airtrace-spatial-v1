# Planner workspace

The map displays documented inventory locations, candidate points and assumed planning-radius circles. Use Map layers to toggle baseline and proposed circles, uncovered and newly covered demand points, and optional population-proxy and land-use labels. The overlays represent point-based planning geometry. Legacy station status, population and coordinates remain unverified.

Choose budget, radius, objective and constraints before running the greedy heuristic. Static ranking weights are separate from the network objective. Open a selected site in the plan explanation to inspect its marginal contribution and field checks. Manual placement is available in the zone inspector.

Compare scenarios shows budget and strategy variants, one-station-unavailable cases, and manual versus greedy placement at the manual plan's site count. Compare methods runs all four baselines using the same current constraints and displays seeded random summaries. Results can be infeasible when locks exceed a scenario budget.

The planner uses the existing static architecture and relative assets. See [methodology](LAB_METHODOLOGY.md), [limitations](LAB_LIMITATIONS.md), and [browser verification](BROWSER_VERIFICATION.md).
