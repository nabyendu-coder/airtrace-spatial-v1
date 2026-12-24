const test=require('node:test');
const assert=require('node:assert/strict');
const N=require('../network-engine.js');
const {LEGACY_STATIONS:stations,CANDIDATE_ZONES:units}=require('../data.js');
function cosine(a,b) {
  if(a.lat===b.lat && a.lng===b.lng) return 0;
  const r=Math.PI/180, x=a.lat*r,y=b.lat*r;
  return 6371008.8*Math.acos(Math.max(-1,Math.min(1,Math.sin(x)*Math.sin(y)+Math.cos(x)*Math.cos(y)*Math.cos((a.lng-b.lng)*r))));
}
test('independent spherical cosine distances agree with haversine on inventory',()=>{
  for(const a of [...stations,...units]) for(const b of [...stations,...units])
    assert.ok(Math.abs(N.distance(a,b)-cosine(a,b))<1, a.id+' / '+b.id);
});
test('independent coverage union agrees for every legacy candidate subset',()=>{
  for(let mask=0;mask<1<<units.length;mask++) for(const radius of [1000,2000,3000]) {
    const sites=[...stations,...units.filter((_,i)=>mask & (1<<i))];
    const expected=units.filter(u=>sites.some(s=>cosine(u,s)<=radius));
    const actual=N.coverage(units,sites,radius);
    assert.equal(actual.covered,expected.length);
    assert.equal(actual.popCovered,expected.reduce((sum,u)=>sum+u.estimatedPopulation,0));
  }
});
test('legacy inventory never implies operational verification',()=>{
  assert.ok(stations.every(s=>s.status==='unverified'));
});
