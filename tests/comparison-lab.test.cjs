const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../comparison-lab.js');
const N=require('../network-engine.js');
const F=require('./fixtures/network.synthetic.cjs');
test('all four methods share budget and evaluation definitions',()=>{
  const r=L.experiment(F,[1,2,3]);
  assert.equal(r.deterministic.greedy.metrics.geographicCoverage,1);
  assert.equal(r.deterministic.static.metrics.geographicCoverage,.5);
  assert.equal(r.deterministic.static.metrics.overlapUnits,6);
  assert.equal(r.deterministic.greedy.metrics.newPopulation,60);
  assert.ok(r.random.trials.every(t=>t.metrics.selectedSites===3));
  assert.equal(r.random.summary.geographicCoverage.n,3);
  assert.equal(r.random.steps[0].gain.n,3);
});
test('seeds reproduce aggregate statistics without cherry-picking',()=>{
  const a=L.experiment(F,[10,20,30]), b=L.experiment(F,[10,20,30]);
  assert.deepEqual(a,b);
  assert.equal(a.random.summary.geographicCoverage.mean,
    a.random.trials.reduce((n,t)=>n+t.metrics.geographicCoverage,0)/3);
  assert.throws(()=>L.experiment(F,[1,1]),RangeError);
  assert.throws(()=>L.experiment(F,[4294967296]),RangeError);
});
test('unavailable metrics remain null and are excluded from summaries',()=>{
  const units=F.units.map(u=>({...u,estimatedPopulation:null}));
  const r=L.experiment({...F,units},[1,2]);
  assert.equal(r.deterministic.greedy.metrics.populationCoverage,null);
  assert.deepEqual(r.random.summary.newPopulation,{n:0,mean:null,min:null,max:null});
  assert.equal(L.stats([null,0,1]).mean,.5);
});
test('sensitivity runs every method for each configuration',()=>{
  const r=L.runLab(F,{seeds:[4,5],radii:[100,500],objectives:[{geographic:1}],
    priorities:[F.priorityWeights]});
  for(const item of [...r.sensitivity.radius,...r.sensitivity.objective,...r.sensitivity.priority]) {
    assert.ok(item.result.deterministic.distance && item.result.deterministic.static && item.result.deterministic.greedy);
    assert.equal(item.result.random.trials.length,2);
  }
});
test('holdout requires documented stations and only reports geometry',()=>{
  assert.equal(L.holdout(F.stations,500).enabled,false);
  const stations=F.units.map(u=>({...u,status:'operational-verified',statusEvidence:'synthetic fixture'}));
  const h=L.holdout(stations,500);
  assert.equal(h.enabled,true); assert.equal(h.rows.length,6);
  assert.ok(h.rows.every(r=>Number.isFinite(r.nearestRemaining)));
});
test('evaluation is independent of the selected objective and handles infeasible plans',()=>{
  const p=N.staticRanking(F);
  assert.deepEqual(L.evaluate(p).metrics,L.evaluate({...p,initialObj:0,finalObj:1}).metrics);
  assert.equal(L.evaluate(N.greedy({...F,locked:['missing']})).metrics,null);
});
