const test=require('node:test');
const assert=require('node:assert/strict');
const A=require('../analysis.js');
const V=require('../validation.js');
const datasets=require('../metadata.js');
const {EXISTING_STATIONS,CANDIDATE_ZONES}=require('../data.js');
const p=(id,lng,pop=10)=>({id,lat:0,lng,estimatedPopulation:pop,landUse:'residential'});
const units=[p('a',0),p('b',.01),p('c',.02)];
const opts={stations:[p('s',0)],candidates:[p('x',.01),p('y',.011),p('z',.02)],units,radius:1200,budget:2};
test('great-circle reference and invalid coordinates',()=>{
  assert.equal(A.distance(p('a',0),p('b',0)),0);
  assert.ok(Math.abs(A.distance(p('a',0),p('b',1))-111195.08)<1);
  assert.equal(A.distance({lat:91,lng:0},p('b',0)),Infinity);
});
test('inclusive radius and union prevents duplicate population',()=>{
  const d=A.distance(units[0],units[1]);
  assert.equal(A.metrics(units,[units[0]],d).covered,2);
  const m=A.metrics([...units,units[0]],[units[0],units[1]],1200);
  assert.equal(m.total,3); assert.equal(m.popTotal,30); assert.equal(m.popCovered,30);
});
test('weights, missing and constant indicators',()=>{
  assert.deepEqual(A.weights({a:0,b:0},['a','b']),{a:.5,b:.5});
  assert.equal(A.score({a:1,b:null},{a:2,b:8}).value,1);
  assert.equal(A.score({a:null},{a:1}).value,null);
  assert.equal(A.score({a:.4,b:.4},{a:3,b:4}).value,.4);
});
test('greedy respects exclusions, locks and deterministic ties',()=>{
  const r=A.optimize({...opts,locked:['z'],excluded:['y']});
  assert.equal(r.selected[0].id,'z'); assert.ok(!r.selected.some(s=>s.id==='y'));
  const tied=A.optimize({...opts,candidates:[p('b1',.01),p('a1',.01)],budget:1});
  assert.equal(tied.selected[0].id,'a1');
});
test('budget, no stations, duplicates and invalid candidates',()=>{
  assert.equal(A.optimize({...opts,budget:0}).selected.length,0);
  const r=A.optimize({...opts,stations:[],budget:99,candidates:[p('x',0),p('x',.01),{id:'bad',lat:100,lng:0}]});
  assert.equal(r.selected.length,1); assert.equal(r.initial.covered,0);
  assert.equal(A.metrics([],[],100).popFraction,null);
  assert.throws(()=>A.metrics(units,[],-1),RangeError);
});
test('marginal gains are nonnegative and coverage monotonic',()=>{
  const r=A.optimize(opts);
  assert.ok(r.selected.every(s=>s.gain>=0 && s.after>=s.before));
  assert.ok(r.final.covered>=r.initial.covered);
  assert.equal(A.percentagePoints(.4,.7).toFixed(1),'30.0');
});
test('static ranking can differ from marginal selection',()=>{
  const candidates=[p('x',.01),p('y',.011),p('z',.03)];
  const demand=[p('a',.01),p('b',.011),p('c',.03)];
  const input={stations:[],candidates,units:demand,radius:500,budget:2,priority:{x:3,y:2,z:1}};
  const greedy=A.optimize(input), staticPlan=A.optimize({...input,method:'static'});
  assert.equal(greedy.final.covered,3); assert.equal(staticPlan.final.covered,2);
});
test('seeded baseline repeats and custom objective is bounded',()=>{
  assert.deepEqual(A.randomOrder(units,42),A.randomOrder(units,42));
  const m={fraction:.2,popFraction:.8};
  assert.equal(A.objective(m,'custom',2),.8);
});
test('legacy data validates with explicit provenance warnings',()=>{
  const r=V.validate([...EXISTING_STATIONS,...CANDIDATE_ZONES],datasets);
  assert.deepEqual(r.errors,[]); assert.ok(r.warnings.length>0);
  assert.ok(V.validate([{id:'x',lat:91,lng:0,status:'operational-verified',dataset:'legacy'}],datasets).errors.length>=2);
  assert.ok(V.validate([{id:'x',lat:0,lng:0,status:'candidate',dataset:'legacy',estimatedPopulation:-1}],datasets).errors.length);
});
