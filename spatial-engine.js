/* Finite point-coverage model. No DOM, map or external services. */
(function(root,factory){
 if(typeof module==='object'&&module.exports) module.exports=factory(require('./analysis.js'));
 else root.AirtraceSpatial=factory(root.AirtraceAnalysis);
})(globalThis,function(geo){
 'use strict';
 const cmp=(a,b)=>a<b?-1:a>b?1:0;
 function checked(items,label){
  const ids=new Set();
  for(const x of items){
   if(!x||typeof x.id!=='string'||!x.id||!geo.valid(x)||ids.has(x.id))
    throw Error('Invalid or duplicate '+label);
   ids.add(x.id);
  }
  return [...items].sort((a,b)=>cmp(a.id,b.id));
 }
 function prepare({units=[],candidates=[],stations=[],radius=2000,excluded=[],unavailable=[]}={}){
  if(!Number.isFinite(radius)||radius<0) throw Error('Invalid radius');
  units=checked(units,'demand unit');
  stations=checked(stations,'station');
  const all=checked(candidates,'candidate'), used=new Set(stations.map(s=>s.id));
  const coords=new Set(stations.map(s=>s.lat+','+s.lng));
  const eligible=all.filter(c=>{
   const key=c.lat+','+c.lng;
   if(used.has(c.id)||coords.has(key)||excluded.includes(c.id)) return false;
   coords.add(key);return true;
  });
  const active=stations.filter(s=>!unavailable.includes(s.id));
  const baseDistances=units.map(u=>Math.min(Infinity,...active.map(s=>geo.distance(u,s))));
  const distances=eligible.map(c=>units.map(u=>geo.distance(u,c)));
  const covers=distances.map(ds=>ds.flatMap((d,i)=>d<=radius?[i]:[]));
  const initial=baseDistances.map(d=>d<=radius?1:0);
  const weights=units.map(u=>Number.isFinite(u.estimatedPopulation)&&u.estimatedPopulation>=0?u.estimatedPopulation:null);
  const total=weights.reduce((s,w)=>s+(w??0),0);
  return {units,candidates:eligible,stations:active,radius,baseDistances,distances,covers,initial,weights,total,
   warnings:weights.some(w=>w===null)?['Unknown population weights excluded from weighted denominator']:[]};
 }
 function gain(p,covered,index,objective='population'){
  const share=objective&&typeof objective==='object'?objective.populationShare:null;
  if(share!==null){
   if(!Number.isFinite(share)||share<0||share>1)throw Error('Invalid population share');
   if(share>0&&!p.total)throw Error('No known population weight');
   const ids=p.covers[index].filter(i=>!covered[i]);
   const population=ids.reduce((s,i)=>s+(p.weights[i]??0),0);
   return (share?(share*population/p.total):0)+((1-share)*ids.length/(p.units.length||1));
  }
  if(!['population','geographic'].includes(objective)) throw Error('Invalid objective');
  if(objective==='population'&&!p.total) throw Error('No known population weight');
  return p.covers[index].reduce((s,i)=>s+(covered[i]?0:objective==='population'?(p.weights[i]??0):1),0);
 }
 function add(p,covered,index){ for(const i of p.covers[index]) covered[i]=1; }
 function metrics(p,indices){
  const covered=[...p.initial], ds=[...p.baseDistances], counts=p.initial.map(()=>0);
  for(const s of p.stations) for(let i=0;i<p.units.length;i++)
   if(geo.distance(s,p.units[i])<=p.radius) counts[i]++;
  for(const index of indices){
   add(p,covered,index);
   p.distances[index].forEach((d,i)=>{ds[i]=Math.min(ds[i],d);if(d<=p.radius) counts[i]++;});
  }
  const population=covered.reduce((s,c,i)=>s+(c?(p.weights[i]??0):0),0);
  const n=covered.reduce((a,b)=>a+b,0), sorted=[...ds].sort((a,b)=>a-b);
  const finite=sorted.filter(Number.isFinite), m=finite.length;
  const mean=m?finite.reduce((a,b)=>a+b,0)/m:null;
  const median=m?(finite[Math.floor((m-1)/2)]+finite[Math.floor(m/2)])/2:null;
  return {coveredUnits:n,geographic:p.units.length?n/p.units.length:null,
   population:p.total?population/p.total:null,coveredWeight:population,
   uncoveredUnits:p.units.length-n,uncoveredWeight:p.total?p.total-population:null,
   meanDistance:mean,medianDistance:median,p90Distance:m?finite[Math.ceil(.9*m)-1]:null,
   maxDistance:m?finite[m-1]:null,overlapUnits:counts.filter(c=>c>1).length,
   distanceCompleteness:m,landUse:null};
 }
 function seeded(seed){
  let s=seed>>>0;
  return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};
 }
 function randomOrder(n,seed){
  const a=Array.from({length:n},(_,i)=>i),rand=seeded(seed);
  for(let i=n-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
 }
 function solve(p,{budget=3,objective='population',method='greedy',seed=1,locked=[]}={}){
  if(!Number.isInteger(budget)||budget<0) throw Error('Invalid budget');
  if(!['greedy','static','distance','random','existing'].includes(method)) throw Error('Invalid method');
  const locks=[...new Set(locked)].sort(cmp).map(id=>p.candidates.findIndex(c=>c.id===id));
  if(locks.includes(-1)||locks.length>budget||method==='existing'&&locks.length) throw Error('Invalid locks');
  const covered=[...p.initial], selected=[],steps=[];
  const original=metrics(p,[]);
  function choose(i){
   const g=gain(p,covered,i,objective);
   const newIds=p.covers[i].filter(j=>!covered[j]).map(j=>p.units[j].id);
   const newWeight=p.covers[i].reduce((s,j)=>s+(!covered[j]?(p.weights[j]??0):0),0);
   const overlap=p.covers[i].length-newIds.length;
   selected.push(i);add(p,covered,i);
   steps.push({id:p.candidates[i].id,gain:g,newIds,newWeight:p.total?newWeight:null,overlap});
  }
  locks.forEach(choose);
  const staticOrder=method==='static'?p.candidates.map((c,i)=>i).sort((a,b)=>gain(p,p.initial,b,objective)-gain(p,p.initial,a,objective)||a-b):[];
  const random=randomOrder(p.candidates.length,seed);
  while(method!=='existing'&&selected.length<Math.min(budget,p.candidates.length)){
   const remaining=p.candidates.map((_,i)=>i).filter(i=>!selected.includes(i));
   let best;
   if(method==='static') best=staticOrder.find(i=>remaining.includes(i));
   else if(method==='random') best=random.find(i=>remaining.includes(i));
   else if(method==='distance'){
    // Farthest from the nearest current station. Empty network uses lexical first.
    const network=[...p.stations,...selected.map(i=>p.candidates[i])];
    const nearest=i=>network.length?Math.min(...network.map(s=>geo.distance(s,p.candidates[i]))):Infinity;
    best=remaining.reduce((a,b)=>nearest(b)>nearest(a)?b:a);
   } else best=remaining.reduce((a,b)=>gain(p,covered,b,objective)>gain(p,covered,a,objective)?b:a);
   choose(best);
  }
  return {method,selected:selected.map(i=>p.candidates[i].id),steps,before:original,
   after:metrics(p,selected),warnings:[...p.warnings]};
 }
 function exact(p,{budget=3,objective='population',cap=10000}={}){
  if(!Number.isInteger(budget)||budget<0) throw Error('Invalid budget');
  const max=Math.min(budget,p.candidates.length);
  let count=1,term=1;
  for(let k=1;k<=max;k++){term=term*(p.candidates.length-k+1)/k;count+=term;if(count>cap)return {status:'skipped',reason:'combination cap'};}
  let best=-1,ids=[],seen=0;
  function visit(start,chosen,covered,value){
   seen++;
   if(value>best+1e-9){best=value;ids=[...chosen];}
   if(chosen.length===max)return;
   for(let i=start;i<p.candidates.length;i++){
    const g=gain(p,covered,i,objective),next=[...covered];add(p,next,i);
    visit(i+1,[...chosen,i],next,value+g);
   }
  }
  visit(0,[],[...p.initial],0);
  return {status:'exact',combinations:seen,gain:best,selected:ids.map(i=>p.candidates[i].id),after:metrics(p,ids)};
 }
 function jaccard(a,b){
  const x=new Set(a),y=new Set(b),n=[...x].filter(v=>y.has(v)).length;
  return x.size+y.size-n?n/(x.size+y.size-n):1;
 }
 return {prepare,gain,metrics,solve,exact,jaccard,randomOrder};
});
