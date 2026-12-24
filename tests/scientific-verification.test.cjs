const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../exact-benchmark.js'),N=require('../network-engine.js');
const I=require('../station-inventory.js'),D=require('../data.js');
const F=require('./fixtures/network.synthetic.cjs');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,a+' vs '+b);
test('independent spherical reference agrees at known distances',()=>{
 near(E.distance({lat:0,lng:0},{lat:0,lng:90}),Math.PI*6371008.8/2);
 for(const a of [...F.units,...D.CANDIDATE_ZONES]) for(const b of [...F.candidates,...I.planningStations])
  assert.ok(Math.abs(E.distance(a,b)-N.distance(a,b))<1e-6);
});
test('manually computed overlap and marginal weight',()=>{
 const u=[{id:'a',lat:0,lng:0,estimatedPopulation:10,landUse:'r'},
 {id:'b',lat:0,lng:.01,estimatedPopulation:30,landUse:'i'},
 {id:'c',lat:0,lng:.03,estimatedPopulation:60,landUse:'i'}];
 const s=[{id:'s',lat:0,lng:0}], c={id:'x',lat:0,lng:.01};
 const before=E.evaluate(u,s,1200,{population:1}),after=E.evaluate(u,[...s,c],1200,{population:1});
 assert.deepEqual(before.ids,['a','b']);near(before.value,.4);
 assert.deepEqual(after.ids,['a','b']);near(after.value-before.value,0);
 const third=E.evaluate(u,[...s,c,u[2]],1200,{population:1});near(third.value-after.value,.6);
});
test('exhaustive reference handles constraints, limits and zero denominator',()=>{
 const a=E.solve({...F,budget:3,objectiveWeights:{population:1}});
 assert.equal(a.status,'exact');near(a.value,1);
 assert.equal(E.solve({...F,locked:['c'],excluded:['c']}).status,'infeasible');
 assert.equal(E.solve({...F,budget:0}).combinations,1);
 assert.equal(E.solve({...F,budget:99},2).status,'skipped');
 const z=E.solve({...F,stations:[],units:[{id:'z',lat:80,lng:0,estimatedPopulation:1}],budget:0});
 assert.equal(z.value,0);assert.equal(E.gap(z,0),null);
 assert.equal(E.solve({...F,units:[]}).status,'unavailable');
});
test('all prototype subsets independently agree with production objective',()=>{
 const input={stations:I.planningStations,candidates:D.CANDIDATE_ZONES,units:D.CANDIDATE_ZONES,radius:2000};
 for(let mask=0;mask<64;mask++){
  const sites=[...input.stations,...input.candidates.filter((_,i)=>mask&(1<<i))];
  near(E.evaluate(input.units,sites,2000,{geographic:.5,population:.5}).value,
   N.objective(N.coverage(input.units,sites,2000),{geographic:.5,population:.5}).value);
 }
 const greedy=N.greedy({...input,budget:3}),exact=E.solve({...input,budget:3});
 near(exact.value,1);near(E.gap(exact,greedy.finalObj),0);assert.equal(exact.combinations,42);
});
test('registry scenarios preserve duplicate, historical and unknown status',()=>{
 assert.deepEqual(I.scenarios.official.stationIds,[]);
 assert.equal(I.scenarioStations('historical').length,5);
 assert.equal(I.scenarioStations('previous').length,4);
 assert.ok(I.planningStations.every(s=>s.operationalStatus==='report-listed-status-unknown'));
 assert.equal(I.records.find(r=>r.id==='wbpcb25_wbpcb-sensor').duplicateOf,'wbpcb25_wbpcb');
 assert.deepEqual(require('../data/network-scenarios.json'),I.scenarios);
 const raw=require('../data/station-registry.json');
 assert.deepEqual(raw.records.map(r=>r.id),I.records.map(r=>r.id));
});
test('coverage is monotone over budgets and radii and deterministic',()=>{
 const input={stations:I.planningStations,candidates:D.CANDIDATE_ZONES,units:D.CANDIDATE_ZONES};
 let prev=0;
 for(let budget=0;budget<=6;budget++){
  const p=N.greedy({...input,budget});
  assert.ok(p.final.fraction>=prev);prev=p.final.fraction;
 }
 for(const radius of [1000,1500,2000,2500,3000]){
  const p=N.greedy({...input,radius});near(p.finalObj,N.greedy({...input,radius}).finalObj);
 }
});
