# Release checklist

## Scientific and data boundary

- [x] Station scenarios separate provisional, historical, unresolved and unavailable evidence.
- [x] Current station operation is not inferred from a report listing.
- [x] Population weight is labelled modelled WorldPop 2020, not census or exposure.
- [x] Coverage uses representative-point geometric distance and a configurable planning radius.
- [x] Alternative study boundary is not presented as a verified current legal boundary.
- [x] Candidate grid zones are investigation zones requiring field verification.
- [x] Greedy is described as a heuristic; exactness is restricted to a finite stated setup.
- [ ] Obtain current official station coordinates and dated operating evidence.
- [ ] Verify current legal municipal boundary and vintage.
- [ ] Verify host permissions and conduct field siting/instrument validation.

## Release verification

- [x] Run all Node tests: 58 passed, 0 failed.
- [x] Run pinned Python preprocessing tests: 2 passed in the existing environment.
- [x] Rebuild spatial output from the checksum-verified raster and boundary; 147 units and 146 candidate objects match.
- [x] Reproduce seeded evaluation twice; model results match apart from timing.
- [x] Build and check line-ending-stable release manifest.
- [x] Check `/airtrace/` paths and MIME types.
- [x] Run desktop, laptop, mobile and narrow-mobile browser smoke; no console errors.
- [x] Generate nine actual screenshots and inspect desktop/mobile output.
- [x] Check keyboard focus, reduced-motion preference and bilingual controls in browser smoke.
- [x] Stage intended source, generated artifacts, tests, screenshots and documentation for review.
- [ ] Fresh Python dependency installation in a clean environment; blocked by package-index DNS/network access.

## Public deployment

GitHub Pages is enabled for the public repository `nabyendu-coder/airtrace-spatial-v1`, deploying `main` from `/(root)`. The public site is https://nabyendu-coder.github.io/airtrace-spatial-v1/ and the planner is https://nabyendu-coder.github.io/airtrace-spatial-v1/#/planner. The Pages build and deploy jobs succeeded for release commit `29ef36e21bd6604ad13df67d66fb76317796e893`; the public home page and planner route were opened and inspected. The planner displayed the spatial-v1 results and map coordinate grid. Map tiles and some contextual services remain network-dependent. To roll back, redeploy the previous known-good commit from Pages settings or revert the release commit; preserve the historical spatial-v1 artifacts and source hashes.

## Release boundary

The release does not clear claims about current station status, pollution, health outcomes, current population, installation readiness, legal boundary membership or real-world representativeness. Public deployment and scientific field validation remain separate verification states.
