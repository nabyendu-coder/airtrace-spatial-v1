const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const vm=require('node:vm');
const report=require('../docs/SPATIAL_BENCHMARK_RESULTS.json');
const data=require('../data/spatial-demand.json');

test('release benchmark methods share the declared finite-model setup',()=>{
  assert.equal(report.config.scenario,'provisional');
  assert.equal(report.config.radius,2000);
  assert.equal(report.config.budget,3);
  assert.equal(report.counts.units,data.units.length);
  assert.equal(report.counts.candidates,data.candidates.length);
  assert.equal(report.benchmark.matrix[0],data.units.length);
  assert.equal(report.benchmark.matrix[1],data.candidates.length);
  assert.equal(report.benchmark.status,'exact');
  const m=data.candidates.length,b=report.config.budget;
  const choose=(n,k)=>{let x=1;for(let i=1;i<=k;i++)x=x*(n-i+1)/i;return Math.round(x);};
  assert.equal(report.benchmark.combinations,Array.from({length:b+1},(_,k)=>choose(m,k)).reduce((a,x)=>a+x,0));
  assert.deepEqual([...report.methods.greedy.selected].sort(),[...report.benchmark.selected].sort());
  assert.ok(Math.abs(report.methods.greedy.after.coveredWeight-report.benchmark.after.coveredWeight)<1e-7);
});

test('release timing is separated and nonnegative',()=>{
  const t=report.timing;
  for(const k of ['dataLoadingMs','coverageMaskPreprocessingMs','greedyOptimizationMs','randomTrialsMs','exhaustiveEnumerationMs','totalEndToEndMs'])
    assert.ok(Number.isFinite(t[k])&&t[k]>=0,k);
  assert.equal(t.randomTrialCount,100);
  assert.ok(t.totalEndToEndMs>=t.benchmarkCoreMs);
});

test('sensitivity report has equal-budget factor groups and all candidate frequencies',()=>{
  const s=report.stability;
  assert.equal(s.configurations,50);assert.equal(s.pairs,1225);
  assert.equal(s.byFactor.radiusOnly.pairs,100);
  assert.equal(s.byFactor.objectiveOnly.pairs,100);
  assert.equal(s.byFactor.scenarioOnly.pairs,25);
  assert.equal(s.byFactor.withinScenario.provisional.pairs,300);
  assert.equal(s.byFactor.withinScenario.uncertainty.pairs,300);
  assert.equal(s.byFactor.crossScenario.pairs,625);
  assert.equal(Object.keys(s.frequency).length,data.candidates.length);
  assert.ok(Object.values(s.frequency).every(f=>f.selectedPercent>=0&&f.selectedPercent<=100&&f.firstPercent<=100));
  assert.equal(s.replacementAnalysis.length,report.config.budget);
});

test('static release assets and bilingual presentation controls are present',()=>{
  const html=fs.readFileSync('index.html','utf8'),ui=fs.readFileSync('spatial-ui.js','utf8'),browser=fs.readFileSync('scripts/browser-test.mjs','utf8');
  assert.match(html,/spatial-ui\.js/);
  assert.match(ui,/slide1:'The planning problem'/);
  assert.match(ui,/slide1:'পরিকল্পনার প্রশ্ন'/);
  assert.match(browser,/presentation mode opens/);
});

test('browser bundle exposes computed benchmark and sensitivity results',()=>{
  const context={window:{}};
  vm.runInNewContext(fs.readFileSync('spatial-data.js','utf8'),context);
  const bundled=context.window.AirtraceSpatialData;
  assert.ok(bundled.benchmark&&bundled.sensitivity);
  assert.equal(bundled.benchmark.exact.combinations,report.benchmark.combinations);
  assert.equal(bundled.benchmark.methods.greedy.after.coveredWeight,report.methods.greedy.after.coveredWeight);
  assert.equal(bundled.sensitivity.configurations,report.stability.configurations);
  assert.equal(bundled.sensitivity.frequency['zone45_615_2440'].selectedPercent,
    report.stability.frequency['zone45_615_2440'].selectedPercent);
});

test('release manifest text checksums survive platform line-ending conversion',()=>{
  const manifest=JSON.parse(fs.readFileSync('release-manifest.json','utf8'));
  for(const entry of [...manifest.publicStaticFiles,...manifest.generatedSpatialArtifacts.files]){
    const bytes=fs.readFileSync(entry.path),text=/\.(?:html|css|svg|js|json|md|txt|mjs|cjs|py)$/i.test(entry.path);
    const digest=crypto.createHash('sha256').update(text?bytes.toString('utf8').replace(/\r\n/g,'\n'):bytes).digest('hex');
    assert.equal(digest,entry.sha256,entry.path);
  }
});
