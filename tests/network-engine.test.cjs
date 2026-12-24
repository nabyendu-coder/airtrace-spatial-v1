const test=require('node:test');
const assert=require('node:assert/strict');
const N=require('../network-engine.js');
const F=require('./fixtures/network.synthetic.cjs');
const ids=r=>r.selected.map(s=>s.id);
test('synthetic static top three cluster; marginal selection covers complementary units',()=>{
  const before=N.staticRanking(F), after=N.greedy(F);
  assert.deepEqual(ids(before),['a1','a2','a3']);
  assert.deepEqual(ids(after),['a1','b','c']);
  assert.equal(before.final.covered,3); assert.equal(after.final.covered,6);
  assert.deepEqual(after.selected.map(s=>s.newUnits),[3,2,1]);
  assert.deepEqual(after.selected.map(s=>s.newPopulation),[30,20,10]);
  assert.equal(before.selected[1].overlapUnits,3);
  assert.ok(after.selected.every(s=>s.explanation && s.indicators && s.coverageAfter));
});
test('zero budget and oversize budget',()=>{
  assert.deepEqual(ids(N.greedy({...F,budget:0})),[]);
  assert.equal(N.greedy({...F,budget:100}).selected.length,3);
  assert.equal(N.staticRanking({...F,budget:100}).selected.length,5);
});
test('no existing stations and unavailable inventory',()=>{
  const a=N.greedy({...F,stations:[]});
  const b=N.greedy({...F,stations:[...F.stations,{id:'near',lat:0,lng:.0005}],unavailable:['near']});
  assert.equal(a.initial.covered,0); assert.deepEqual(ids(a),ids(b));
  assert.equal(N.coverage(F.units,[{id:'off',lat:0,lng:0,available:false}],500).covered,0);
});
test('duplicate, invalid, reserved and excluded candidates are rejected',()=>{
  const candidates=[...F.candidates,{...F.candidates[0]},{id:'bad',lat:91,lng:0},
    {...F.stations[0],id:'coincident'}, {...F.stations[0],id:'s'}];
  const r=N.staticRanking({...F,candidates,budget:99,excluded:['b'],unavailable:['s']});
  assert.ok(!ids(r).some(id=>['a1','bad','coincident','s','b'].includes(id)));
  assert.ok(r.warnings.some(w=>w.includes('duplicate ID')));
});
test('missing population is unavailable and objective renormalizes explicitly',()=>{
  const units=F.units.map((u,i)=>i?u:{...u,estimatedPopulation:null});
  const r=N.greedy({...F,units});
  assert.equal(r.final.popFraction,null);
  assert.equal(r.selected[0].newPopulation,null);
  assert.ok(r.warnings.some(w=>w.includes('Population proxy unavailable')));
  assert.ok(r.warnings.some(w=>w.includes('renormalized')));
  assert.equal(N.greedy({...F,units,objectiveWeights:{population:1}}).feasible,false);
});
test('equal scores and reordered inputs have deterministic ties',()=>{
  const input={...F,candidates:F.candidates.map(c=>({...c,populationDensityScore:5}))};
  assert.deepEqual(ids(N.staticRanking(input)),['a1','a2','a3']);
  assert.deepEqual(ids(N.greedy(input)),ids(N.greedy({...input,candidates:[...input.candidates].reverse()})));
});
test('multiple radii and sensitivity use the same units',()=>{
  const r=N.sensitivity(F,[100,500,5000],[{geographic:1},{population:1}]);
  assert.equal(r.radii.length,3); assert.equal(r.weights.length,2);
  assert.ok(r.radii.every(x=>x.result.final.covered>=x.result.initial.covered));
  assert.ok(N.coverage(F.units,[F.candidates[0]],100).covered <
    N.coverage(F.units,[F.candidates[0]],500).covered);
});
test('locks are mandatory, exclusions win and infeasible conflicts are explicit',()=>{
  const r=N.greedy({...F,locked:['c'],excluded:['a2']});
  assert.equal(r.selected[0].id,'c'); assert.equal(r.selected[0].locked,true);
  assert.equal(N.greedy({...F,locked:['c'],excluded:['c']}).feasible,false);
  assert.equal(N.greedy({...F,budget:1,locked:['a1','c']}).feasible,false);
  assert.deepEqual(ids(N.greedy({...F,locked:['missing']})),[]);
});
test('coverage union, unique demand IDs and monotonicity',()=>{
  const a=N.coverage(F.units,[F.candidates[0]],500);
  const b=N.coverage(F.units,[F.candidates[0],F.candidates[1],F.candidates[0]],500);
  assert.equal(a.popCovered,30); assert.equal(b.popCovered,30);
  assert.equal(N.coverage([...F.units,F.units[0]],[F.candidates[0]],500).popTotal,50);
  const r=N.greedy(F);
  assert.ok(r.selected.every(s=>s.coverageAfter.covered>=s.coverageBefore.covered && s.gain>=0));
});
test('land representation, objective contributions and seeded comparison',()=>{
  const m=N.coverage(F.units,[F.candidates[0]],500);
  assert.equal(m.landFraction,1/3);
  assert.equal(N.objective(m,{landUse:1}).value,1/3);
  const union=N.uniqueDemandCoverage(F.units,[F.candidates[0],F.candidates[1]],500);
  assert.deepEqual(union.coveredIds,['u1','u2','u3']);
  assert.equal(N.populationCoverage(F.units,[...union.coveredIds,...union.coveredIds]).popCovered,30);
  assert.equal(N.landUseRepresentation(F.units,union.coveredIds).landFraction,1/3);
  assert.equal(N.distance(F.units[0],F.units[0]),0);
  const a=N.randomSelection({...F,seed:42}), b=N.randomSelection({...F,seed:42});
  assert.deepEqual(ids(a),ids(b));
  assert.deepEqual(Object.keys(N.compare(F)),['greedy','static','distance','random']);
});
test('marginal contributions sum to gain and inputs remain unchanged',()=>{
  const snapshot=JSON.stringify(F), r=N.greedy(F);
  for(const s of r.selected) {
    const sum=Object.values(s.marginalContributions).reduce((a,b)=>a+b,0);
    assert.ok(Math.abs(sum-s.gain)<1e-12);
  }
  assert.equal(JSON.stringify(F),snapshot);
});
test('optional land objective and incomplete land labels',()=>{
  const r=N.greedy({...F,objectiveWeights:{landUse:1}});
  assert.equal(r.final.landFraction,1);
  const units=F.units.map((u,i)=>i?u:{...u,landUse:null});
  assert.equal(N.greedy({...F,units,objectiveWeights:{landUse:1}}).feasible,false);
  assert.throws(()=>N.greedy({...F,objectiveWeights:{population:-1}}),RangeError);
  assert.throws(()=>N.greedy({...F,strategy:'unknown'}),RangeError);
});
