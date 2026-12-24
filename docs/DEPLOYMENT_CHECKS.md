# Verification and deployment

Run from the repository root

    node scripts/build-registry.cjs
    node --test tests/*.test.cjs
    node scripts/scientific-benchmark.mjs
    node scripts/lab.mjs
    node scripts/check-pages.mjs
    node scripts/browser-test.mjs

The benchmark writes the generated report, CSV, JSON and machine-dependent timing file under docs. Seeds are 1–100. Browser checks require Edge and may use EDGE_PATH. The local Pages check serves assets under /airtrace/. The browser test blocks external HTTPS to exercise degraded operation and uses a controlled stale-weather fixture. Live deployment and external station availability are not verified by these checks.

For deployment, review and commit the files, push to the intended branch, and select that branch and /(root) in GitHub Settings → Pages. Check /airtrace/#/planner after publication. No push or deployment was performed.
