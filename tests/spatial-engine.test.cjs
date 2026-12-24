const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../spatial-engine.js'),G=require('../analysis.js');
const D=require('../data/spatial-demand.json'),R=require('../data/station-registry.json');
const S=require('../data/spatial-scenarios.json');
const unit=(id,lng,w)=>({id,lat:0,lng,estimatedPopulation:w});
const fixture={units:[unit('a',0,10),unit('b',.01,20),unit('c',.03,30)],
 candidates:[unit('x',0,0),unit('y',.01,0),unit('z',.03,0)],stations:[],radius:100};
test('registry distinguishes evidence, status, tiers and unresolved coordinates',()=>{
 const ids=new Set(R.records.map(r=>r.id));assert.equal(ids.size,R.records.length);
 for(const r of R.records){
  for(const k of ['canonicalName','aliases','latitude','longitude','coordinateSource','coordinatePrecision',
   'monitoringTier','instrumentType','pollutantCapabilities','historicalPeriod','operationalStatus',
   'operationalEvidenceDate','boundaryMembership','boundarySource','evidenceStatus','sourceURLs',
   'sourcePages','duplicateOf','inclusionScenarios','exclusionReason','confidence','notes']) assert.ok(k in r,k);
  if(r.operationalStatus==='confirmed-operational')assert.ok(r.operationalEvidenceDate);
  if(r.latitude!==null)assert.ok(G.valid(r));
 }
 for(const s of Object.values(S))for(const id of s.stationIds)assert.ok(ids.has(id));
 assert.deepEqual(S.strict.stationIds,[]);assert.deepEqual(S.expanded.stationIds,[]);
 assert.ok(!S.provisional.stationIds.includes('wbpcb25_paranchak'));
 assert.ok(S.uncertainty.stationIds.includes('wbpcb25_paranchak'));
 assert.equal(R.records.find(r=>r.id==='priyambada').latitude,null);
 assert.equal(R.records.find(r=>r.id==='wbpcb25_wbpcb-sensor').duplicateOf,'wbpcb25_wbpcb');
 assert.ok(S.historical.stationIds.every(id=>R.records.find(r=>r.id===id).operationalStatus==='historical'));
});
test('spatial IDs, geometry, weights and conservation',()=>{
 assert.equal(D.units.length,new Set(D.units.map(u=>u.id)).size);
 assert.equal(D.candidates.length,new Set(D.candidates.map(u=>u.id)).size);
 assert.ok([...D.units,...D.candidates].every(G.valid));
 assert.ok(D.units.every(u=>u.knownAreaFraction>=0&&u.knownAreaFraction<=1));
 assert.ok(Math.abs(D.metadata.knownWeightBefore-D.metadata.knownWeightAfter)<1e-5);
 assert.ok(Math.abs(D.units.reduce((n,u)=>n+(u.estimatedPopulation??0),0)-D.metadata.knownWeightAfter)<1e-5);
 assert.equal(JSON.parse(require('node:fs').readFileSync('data/spatial-demand.geojson','utf8')).features.length,D.units.length);
});
test('union counts each unit once and overlap is separate',()=>{
 const p=E.prepare({...fixture,stations:[unit('s',0,0)],radius:1200});
 const m=E.metrics(p,[p.candidates.findIndex(c=>c.id==='y')]);assert.equal(m.coveredWeight,30);
 assert.equal(m.coveredUnits,2);assert.equal(m.overlapUnits,2);
});
test('missing, zero and invalid weights remain explicit',()=>{
 const p=E.prepare({...fixture,units:[unit('a',0,null),unit('b',.01,0)]});
 assert.equal(p.total,0);assert.ok(p.warnings.length);
 assert.throws(()=>E.solve(p,{budget:1}),/No known population/);
 assert.equal(E.solve(p,{budget:1,objective:'geographic'}).after.population,null);
 assert.throws(()=>E.prepare({...fixture,candidates:[unit('x',0,1),unit('x',1,1)]}),/duplicate/);
 assert.throws(()=>E.prepare({...fixture,units:[{id:'bad',lat:99,lng:0}]}),/Invalid/);
});
test('constraints, ties, seed, empty network and oversized budgets',()=>{
 const p=E.prepare(fixture);
 assert.deepEqual(E.solve(p,{budget:0}).selected,[]);
 assert.equal(E.solve(p,{budget:99}).selected.length,3);
 assert.deepEqual(E.solve(p,{budget:2,locked:['x']}).selected[0],'x');
 assert.throws(()=>E.solve(p,{budget:0,locked:['x']}));
 const q=E.prepare({...fixture,excluded:['x']});
 assert.ok(!E.solve(q,{budget:3}).selected.includes('x'));
 assert.throws(()=>E.solve(q,{budget:1,locked:['x']}));
 assert.deepEqual(E.solve(p,{method:'random',seed:21}),E.solve(p,{method:'random',seed:21}));
 const tie=E.prepare({...fixture,units:[unit('a',0,1)],candidates:[unit('z',.01,0),unit('b',-.01,0)],radius:1200});
 assert.equal(E.solve(tie,{budget:1}).selected[0],'b');
});
test('radius and exact budget monotonicity; exhaustive fixture and cap',()=>{
 let previous=0;
 for(const radius of [0,100,1200,4000]){
  const p=E.prepare({...fixture,radius});
  const value=E.metrics(p,[]).coveredUnits;assert.ok(value>=previous);previous=value;
 }
 const p=E.prepare(fixture);let best=0;
 for(let budget=0;budget<=3;budget++){
  const exact=E.exact(p,{budget}),greedy=E.solve(p,{budget});
  assert.equal(exact.status,'exact');assert.ok(exact.gain>=best);best=exact.gain;
  assert.ok(greedy.after.coveredWeight-greedy.before.coveredWeight<=exact.gain+1e-8);
 }
 assert.equal(E.exact(p,{budget:3}).combinations,8);
 assert.equal(E.exact(p,{budget:3,cap:2}).status,'skipped');
});
test('weighted objective shares combine normalized population and cell gains',()=>{
 const p=E.prepare(fixture);
 const full=E.gain(p,p.initial,0,{populationShare:.5});
 assert.ok(Math.abs(full-(.5*10/60+.5/3))<1e-12);
 assert.throws(()=>E.gain(p,p.initial,0,{populationShare:1.1}),/share/);
 assert.equal(E.solve(p,{budget:1,objective:{populationShare:0}}).selected.length,1);
});
test('real model benchmark agrees with independent union calculation',()=>{
 const stations=S.provisional.stationIds.map(id=>R.records.find(r=>r.id===id));
 const p=E.prepare({units:D.units,candidates:D.candidates,stations,radius:2000});
 const result=E.solve(p,{budget:3}),selected=D.candidates.filter(c=>result.selected.includes(c.id));
 const known=D.units.filter(u=>[...stations,...selected].some(s=>G.distance(u,s)<=2000))
  .reduce((n,u)=>n+(u.estimatedPopulation??0),0);
 assert.ok(Math.abs(known-result.after.coveredWeight)<1e-6);
 assert.ok(result.steps.every(s=>s.gain>=0));
});
