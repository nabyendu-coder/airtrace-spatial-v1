const test=require('node:test');
const assert=require('node:assert/strict');
const I=require('../station-inventory.js');
const D=require('../data.js');
const V=require('../validation.js');
const M=require('../metadata.js');
const L=require('../comparison-lab.js');
const wards=require('../data/reference/wbpcb-2025-table-2-1-2022.json');
test('report-listed coordinates retain provenance and unknown status',()=>{
  assert.equal(I.records.length,22);
  assert.equal(D.EXISTING_STATIONS.length,3);
  assert.ok(D.EXISTING_STATIONS.every(s=>s.status==='status-unknown' && s.sourceUrl===I.sourceUrl && s.includeProvisional));
  assert.ok(I.records.filter(s=>!s.includeProvisional).every(s=>!D.EXISTING_STATIONS.some(t=>t.id===s.id)));
  assert.deepEqual(V.validate([...D.EXISTING_STATIONS,...D.CANDIDATE_ZONES],M).errors,[]);
  assert.equal(I.records.find(s=>s.id==='wbpcb25_supermarket').lat,22.0721);
  assert.equal(L.holdout(D.EXISTING_STATIONS,2000).enabled,false);
});
test('reference ward estimates sum to the reported total and are not planner demand',()=>{
  assert.equal(wards.wards.length,29);
  assert.equal(wards.wards.reduce((n,w)=>n+w.estimatedPopulation,0),wards.reportedTotal);
  assert.equal(wards.reportedTotal,264088);
  assert.ok(D.CANDIDATE_ZONES.every(z=>!('wardLabel' in z)));
});
test('Jaccard and one-at-a-time weight perturbations are deterministic',()=>{
  assert.equal(L.jaccard([],[]),1);
  assert.equal(L.jaccard(['a','b'],['b','c']),1/3);
  assert.deepEqual(L.weightPerturbations({geographic:.5,population:.5,landUse:0})[0],
    {geographic:.375,population:.5,landUse:0});
});
