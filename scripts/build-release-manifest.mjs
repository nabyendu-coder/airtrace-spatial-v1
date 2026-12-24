import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';

const publicPaths=[
  'index.html','style.css','assets/atlas.svg',
  'app.js','data.js','i18n.js','station-inventory.js','analysis.js','spatial-engine.js','spatial-data.js','spatial-ui.js',
  'network-engine.js','comparison-lab.js','exact-benchmark.js','metadata.js','validation.js','planning-ui.js','copy.js','offline-grid.js','workspace-map.js',
  'vendor/leaflet/leaflet.css','vendor/leaflet/leaflet.js','vendor/leaflet/LICENSE',
  'vendor/leaflet/images/layers-2x.png','vendor/leaflet/images/layers.png','vendor/leaflet/images/marker-icon-2x.png',
  'vendor/leaflet/images/marker-icon.png','vendor/leaflet/images/marker-shadow.png'
];
const generatedPaths=['data/spatial-demand.json','data/spatial-demand.geojson','spatial-data.js'];
const supportPaths=[
  'README.md','requirements-gis.txt','release-manifest.json',
  'scripts/build-spatial-demand.py','scripts/build-spatial-browser.cjs','scripts/build-release-manifest.mjs','scripts/check-release-manifest.mjs',
  'scripts/evaluate-spatial.cjs','scripts/check-pages.mjs','scripts/browser-test.mjs','scripts/serve.mjs',
  'tests/spatial-engine.test.cjs','tests/release-hardening.test.cjs','tests/test_spatial_preprocessing.py',
  'data/spatial-provenance.json','data/source-registry.json','data/station-registry.json','data/spatial-scenarios.json','data/network-scenarios.json',
  'data/boundary/haldia-amrut-ulb.geojson','data/archive/station-registry-v2.json','data/archive/network-scenarios-v2.json',
  'docs/NETWORK_SCENARIOS.md','docs/SPATIAL_DATA_PROVENANCE.md','docs/OPTIMIZATION_METHODOLOGY.md','docs/SPATIAL_BENCHMARK_RESULTS.md',
  'docs/BENCHMARK_TIMING.md','docs/RECOMMENDATION_EXPLAINABILITY.md','docs/REPRODUCIBILITY.md','docs/RELEASE_CHECKLIST.md',
  'docs/DEMO_SCRIPT.md','docs/MODEL_LIMITATIONS.md','docs/BROWSER_VERIFICATION.md','docs/screenshots/phase5/README.md',
  'docs/research/EVIDENCE_RECONCILIATION.md','docs/FINITE_MODEL_VERIFICATION.md','docs/STABILITY_ANALYSIS.md'
];
const sha256=async p=>{
  const bytes=await fs.readFile(p);
  const text=/\.(?:html|css|svg|js|json|md|txt|mjs|cjs|py)$/i.test(p);
  return crypto.createHash('sha256').update(text?bytes.toString('utf8').replace(/\r\n/g,'\n'):bytes).digest('hex');
};
const files=async paths=>Promise.all(paths.map(async path=>({path,sha256:await sha256(path)})));
const baseCommit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const manifest={
  designation:'AIRTRACE Spatial v1.0 RC',
  status:'source release candidate; GitHub Pages deployment not performed',
  baseCommit,
  datasetVersion:'spatial-v1',
  publicStaticFiles:await files(publicPaths),
  generatedSpatialArtifacts:{generator:'node scripts/build-spatial-browser.cjs',files:await files(generatedPaths)},
  supportingReproducibilityFiles:supportPaths.map(path=>({path})),
  generatedBenchmarkOutputs:['docs/SPATIAL_BENCHMARK_RESULTS.json','docs/SPATIAL_BENCHMARK_RESULTS.md'],
  historicalAndResearchArtifacts:{
    preserved:['data/archive/**','data/reference/**','docs/BENCHMARK_RESULTS.md','docs/SCIENTIFIC_BENCHMARK.json','docs/SCIENTIFIC_BENCHMARK.csv','docs/LAB_*','docs/SCIENTIFIC_AUDIT.md','docs/FINITE_MODEL_VERIFICATION.md'],
    note:'Historical/legacy prototype outputs are not spatial-v1 results.'
  },
  localOnlyInputs:['data/raw/**','data/raw/ind_ppp_2020_1km_Aggregated_UNadj.tif'],
  ignoredEnvironmentAndTemporaryFiles:['.venv/**','.uv-cache/**','tmp/**'],
  runtimeExternalServices:['Google Fonts (optional)','external map tiles','remote geocoding','Open-Meteo wind context'],
  scientificBoundary:'Static planner proposes computational investigation zones under explicit assumptions. It does not measure pollution, validate exposure or establish site feasibility.'
};
await fs.writeFile('release-manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log('Wrote release-manifest.json with '+publicPaths.length+' public static files and '+generatedPaths.length+' generated spatial artifacts.');
