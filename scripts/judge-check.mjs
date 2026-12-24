import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
const require=createRequire(import.meta.url);
const N=require('../network-engine.js');
const {EXISTING_STATIONS:stations,CANDIDATE_ZONES:candidates}=require('../data.js');
// Independent spherical cosine law, with clamping for floating-point roundoff.
function distance(a,b) {
  if (a.lat===b.lat && a.lng===b.lng) return 0;
  const r=Math.PI/180, x=a.lat*r,y=b.lat*r;
  return 6371008.8*Math.acos(Math.max(-1,Math.min(1,
    Math.sin(x)*Math.sin(y)+Math.cos(x)*Math.cos(y)*Math.cos((a.lng-b.lng)*r))));
}
function subsets(xs,k) {
  if (!k) return [[]];
  return xs.flatMap((x,i)=>subsets(xs.slice(i+1),k-1).map(rest=>[x,...rest]));
}
function objective(sites,radius,strategy) {
  const covered=candidates.filter(u=>sites.some(s=>distance(u,s)<=radius));
  const g=covered.length/candidates.length;
  const p=covered.reduce((n,u)=>n+u.estimatedPopulation,0)/candidates.reduce((n,u)=>n+u.estimatedPopulation,0);
  return strategy==='geographic'?g:strategy==='population'?.25*g+.75*p:.5*g+.5*p;
}
const rows=[];
for(const radius of [1000,2000,3000]) for(const strategy of ['geographic','balanced','population']) {
  const plan=N.greedy({stations,candidates,units:candidates,radius,budget:3,strategy});
  // Budget is an upper bound, so include all subset sizes up to three.
  const best=Math.max(...[0,1,2,3].flatMap(k=>subsets(candidates,k))
    .map(xs=>objective([...stations,...xs],radius,strategy)));
  const independentlyScored=objective([...stations,...plan.selected.map(s=>s.candidate)],radius,strategy);
  if (Math.abs(independentlyScored-plan.finalObj)>1e-9) throw Error('Independent objective mismatch');
  rows.push({radius,strategy,greedy:plan.finalObj,enumeratedBest:best,gap:Math.max(0,best-plan.finalObj),
    selected:plan.selected.map(s=>s.id)});
}
const report={dataset:'wbpcb2025-selected-v1',budget:3,method:'spherical cosine law and exhaustive subsets of size 0–3',
  note:'Internal arithmetic check on unverified points only. Enumeration is feasible only for this small scenario.',rows};
await fs.writeFile(new URL('../docs/JUDGE_CHECK_RESULTS.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.table(rows.map(({radius,strategy,greedy,enumeratedBest,gap})=>({radius,strategy,greedy,enumeratedBest,gap})));
