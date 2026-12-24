const test=require('node:test');
const assert=require('node:assert/strict');
const A=require('../analysis.js');
const {LEGACY_STATIONS:S,CANDIDATE_ZONES:Z}=require('../data.js');
const weights={distance:35,population:25,wind:20,vulnerability:20};
test('legacy scenario totals and geometric union are reproducible',()=>{
  const m=A.metrics(Z,S,2000);
  assert.equal(m.popTotal,95400);
  assert.equal(m.popCovered,30900);
  assert.equal(m.covered,2);
  assert.ok(Math.abs(m.popFraction-30900/95400)<1e-12);
  assert.equal(A.metrics(Z,[...S,...S],2000).popCovered,30900);
  assert.equal(A.metrics([...Z,Z[0]],S,2000).popTotal,95400);
});
test('legacy distances and priority scores use metres and no wind input',()=>{
  const expected=[60,45,59,60,53,51];
  assert.deepEqual(Z.map(z=>Math.round(100*A.candidateScore(z,S,weights).value)),expected);
  assert.equal(A.nearest(Z[0],S).station.id,'raichak');
  assert.ok(Math.abs(A.nearest(Z[0],S).distance-2483.5)<1);
  const missing=A.candidateScore({lat:0,lng:0,populationDensityScore:null,
    industrialActivityScore:null,vulnerabilityScore:null},[],weights);
  assert.equal(missing.value,null);
  assert.equal(A.candidateScore({...Z[0],populationDensityScore:null},S,weights).missing.includes('population'),true);
});
test('bearing, meteorological from direction and undefined origin bearing',()=>{
  assert.equal(A.bearing([0,0],[1,0]),0);
  assert.equal(A.bearing([0,0],[0,1]),90);
  assert.equal(A.angleDifference(359,1),2);
  assert.deepEqual(A.windRelation([0,0],[1,0],180),{toward:0,alignment:1});
  assert.deepEqual(A.windRelation([0,0],[0,1],270),{toward:90,alignment:1});
  assert.equal(A.windRelation([0,0],[0,0],180).alignment,null);
  assert.equal(A.windRelation([0,0],[1,0],null).toward,null);
});
test('weather freshness, invalid times and fallback inputs',()=>{
  const now=1700000000000;
  const sample={time:now/1000,wind_speed_10m:12.3,wind_direction_10m:215};
  assert.equal(A.weatherStatus(sample,now).status,'modelled');
  assert.equal(A.weatherStatus({...sample,time:(now-7200001)/1000},now).status,'stale');
  assert.equal(A.weatherStatus({...sample,time:(now+900001)/1000},now).status,'unavailable');
  for(const bad of [null,{...sample,time:null},{...sample,wind_direction_10m:361},
    {...sample,wind_speed_10m:-1}]) assert.equal(A.weatherStatus(bad,now).status,'unavailable');
});
test('unknown population stays unavailable and percentage points use unrounded fractions',()=>{
  const m=A.metrics([{id:'u',lat:0,lng:0,estimatedPopulation:null}],S,2000);
  assert.equal(m.popFraction,null);
  assert.equal(m.popTotal,null);
  assert.ok(Math.abs(A.percentagePoints(30900/95400,1)-67.610062893)<1e-8);
});
