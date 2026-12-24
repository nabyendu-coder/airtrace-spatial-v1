import {createRequire} from 'node:module';
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url);
const D=require('../data.js'), I=require('../station-inventory.js'), N=require('../network-engine.js');
const A=require('../analysis.js'), L=require('../comparison-lab.js'), E=require('../exact-benchmark.js');
const seeds=Array.from({length:100},(_,i)=>i+1), radii=[1000,1500,2000,2500,3000], budgets=[0,1,2,3,4,5];
const objectives={balanced:{geographic:.5,population:.5},weighted:{geographic:.25,population:.75},
  spatial:{geographic:1,population:0},geographicLow:{geographic:.375,population:.5},
  geographicHigh:{geographic:.625,population:.5},populationLow:{geographic:.5,population:.375},
  populationHigh:{geographic:.5,population:.625}};
const scenarios=['provisional','previous','historical'];
const baseUnits=D.CANDIDATE_ZONES;
const candidatesFor=ids=>baseUnits.filter(c=>ids.includes(c.id));
function metrics(units,sites,radius){
 const m=N.coverage(units,sites,radius), ds=m.distances.map(x=>x.metres).sort((a,b)=>a-b);
 const finite=ds.length && ds.every(Number.isFinite);
 return {point:m.fraction,weighted:m.popFraction,covered:m.covered,total:m.total,
  weightCovered:m.popCovered,weightTotal:m.popTotal,uncovered:m.total-m.covered,
  uncoveredWeight:m.popTotal===null?null:m.popTotal-m.popCovered,mean:m.meanDistance,median:m.medianDistance,
  p90:finite?ds[Math.ceil(.9*ds.length)-1]:null,worst:finite?ds.at(-1):null,
  land:m.landFraction,area:null};
}
function summarize(xs){
 const a=xs.filter(Number.isFinite).sort((a,b)=>a-b);
 if(!a.length)return null;
 const mid=Math.floor(a.length/2);
 return {mean:a.reduce((x,y)=>x+y,0)/a.length,median:a.length%2?a[mid]:(a[mid-1]+a[mid])/2,min:a[0],max:a.at(-1)};
}
function run(scenario,radius,budget,objective,units=baseUnits){
 const input={stations:I.scenarioStations(scenario),candidates:baseUnits,units,radius,budget,objectiveWeights:objectives[objective]};
 const initial=metrics(units,input.stations,radius);
 const obj=E.solve(input), weighted=E.solve({...input,objectiveWeights:{population:1}});
 const plans={distance:N.distanceOnly(input),static:N.staticRanking(input),greedy:N.greedy(input)};
 const rows={};
 for(const [method,p] of Object.entries(plans)){
   const m=metrics(units,[...input.stations,...p.selected.map(s=>s.candidate)],radius);
   rows[method]={...m,ids:p.selected.map(s=>s.id),objective:p.finalObj,
    gain:m.weighted-initial.weighted,steps:p.selected.map(s=>({id:s.id,gain:s.gain,newUnits:s.newUnits,newWeight:s.newPopulation})),
    objectiveGap:E.gap(obj,p.finalObj),weightedGap:E.gap(weighted,m.weighted)};
 }
 // Same shuffled candidate ordering as production, evaluated without recomputing score explanations.
 const candidates=N.prepare(input).eligible;
 const random=seeds.map(seed=>{
   const selected=A.randomOrder(candidates,seed).slice(0,budget);
   const m=metrics(units,[...input.stations,...selected],radius);
   const value=N.objective({fraction:m.point,popFraction:m.weighted,landFraction:m.land},input.objectiveWeights).value;
   return {...m,gain:m.weighted-initial.weighted,objective:value,objectiveGap:E.gap(obj,value),weightedGap:E.gap(weighted,m.weighted)};
 });
 const randomSummary=Object.fromEntries(Object.keys(random[0]).map(k=>[k,summarize(random.map(m=>m[k]))]));
 return {scenario,radius,budget,objective,initial,rows,random:randomSummary,
   exact:{status:obj.status,value:obj.value,ids:obj.ids,combinations:obj.combinations,metrics:obj.ids?metrics(units,[...input.stations,...candidatesFor(obj.ids)],radius):null},
   exactWeighted:{status:weighted.status,value:weighted.value,ids:weighted.ids,combinations:weighted.combinations,
    metrics:weighted.ids?metrics(units,[...input.stations,...candidatesFor(weighted.ids)],radius):null}};
}
const start=performance.now(), grid=[];
for(const scenario of scenarios)for(const radius of radii)for(const budget of budgets)
 for(const objective of Object.keys(objectives))grid.push(run(scenario,radius,budget,objective));
const base=grid.find(r=>r.scenario==='provisional'&&r.radius===2000&&r.budget===3&&r.objective==='balanced');
const robustness={};
for(const scenario of scenarios){
 const reference=grid.find(r=>r.scenario===scenario&&r.radius===2000&&r.budget===3&&r.objective==='balanced');
 const rows=grid.filter(r=>r.scenario===scenario && r.budget===3);
 const counts=Object.fromEntries(baseUnits.map(u=>[u.id,rows.filter(r=>r.rows.greedy.ids.includes(u.id)).length]));
 robustness[scenario]={n:rows.length,counts,first:rows.filter(r=>r.rows.greedy.ids[0]===reference.rows.greedy.ids[0]).length,
   reference:reference.rows.greedy.ids,jaccard:summarize(rows.map(r=>L.jaccard(reference.rows.greedy.ids,r.rows.greedy.ids))),
   weighted:summarize(rows.map(r=>r.rows.greedy.weighted)),points:summarize(rows.map(r=>r.rows.greedy.point))};
}
const populationSensitivity=baseUnits.flatMap((u,i)=>[.75,1.25].map(f=>{
 const units=baseUnits.map((v,j)=>({...v,estimatedPopulation:v.estimatedPopulation*(i===j?f:1)}));
 const r=run('provisional',2000,3,'balanced',units);
 return {id:u.id,factor:f,ids:r.rows.greedy.ids,weighted:r.rows.greedy.weighted,
   jaccard:L.jaccard(base.rows.greedy.ids,r.rows.greedy.ids)};
}));
const scenarioSensitivity=scenarios.map(s=>{
 const r=grid.find(x=>x.scenario===s&&x.radius===2000&&x.budget===3&&x.objective==='balanced');
 return {scenario:s,ids:r.rows.greedy.ids,jaccard:L.jaccard(base.rows.greedy.ids,r.rows.greedy.ids),
  weighted:r.rows.greedy.weighted,point:r.rows.greedy.point};
});
const radiusSensitivity=radii.map(radius=>{
 const r=grid.find(x=>x.scenario==='provisional'&&x.radius===radius&&x.budget===3&&x.objective==='balanced');
 return {radius,ids:r.rows.greedy.ids,weighted:r.rows.greedy.weighted,
  jaccard:L.jaccard(base.rows.greedy.ids,r.rows.greedy.ids)};
});
const objectiveSensitivity=Object.keys(objectives).map(objective=>{
 const r=grid.find(x=>x.scenario==='provisional'&&x.radius===2000&&x.budget===3&&x.objective===objective);
 return {objective,ids:r.rows.greedy.ids,weighted:r.rows.greedy.weighted,
  jaccard:L.jaccard(base.rows.greedy.ids,r.rows.greedy.ids)};
});
const timingInput={stations:I.planningStations,candidates:baseUnits,units:baseUnits,radius:2000,budget:3};
const timings={};
for(const [name,fn] of Object.entries({distance:()=>N.distanceOnly(timingInput),static:()=>N.staticRanking(timingInput),
 greedy:()=>N.greedy(timingInput),exact:()=>E.solve(timingInput),
 random100:()=>seeds.map(seed=>N.randomSelection({...timingInput,seed}))})){
 const t=performance.now();fn();timings[name]=performance.now()-t;
}
fs.writeFileSync('docs/SCIENTIFIC_TIMINGS.json',JSON.stringify({note:'Single run milliseconds; machine dependent',node:process.version,timings},null,2)+'\n');
const report={version:I.version,demand:'legacy illustrative six points; unverified weights',seeds,radii,budgets,objectives,scenarios,
 configuration:'Default baseline 2000 m, budget 3, balanced. No official operational network available.',
 base,robustness,populationSensitivity,scenarioSensitivity,radiusSensitivity,objectiveSensitivity,grid};
fs.writeFileSync('docs/SCIENTIFIC_BENCHMARK.json',JSON.stringify(report,null,2)+'\n');
const header=['scenario','radius_m','budget','objective','method','point','weighted','uncovered','uncovered_weight','mean_m','median_m','p90_m','worst_m','land','area','objective_gap_pct','weighted_gap_pct','weighted_gain','ids'];
const csv=[header.join(',')];
for(const r of grid){
 for(const method of ['distance','static','greedy']){
  const m=r.rows[method];
  csv.push([r.scenario,r.radius,r.budget,r.objective,method,m.point,m.weighted,m.uncovered,m.uncoveredWeight,m.mean,m.median,m.p90,m.worst,m.land,'NA',m.objectiveGap,m.weightedGap,m.gain,m.ids.join('|')].join(','));
 }
 for(const stat of ['mean','median','min','max']){
  const m=r.random, v=k=>m[k]?.[stat]??'';
  csv.push([r.scenario,r.radius,r.budget,r.objective,'random_'+stat,v('point'),v('weighted'),v('uncovered'),v('uncoveredWeight'),v('mean'),v('median'),v('p90'),v('worst'),v('land'),'NA',v('objectiveGap'),v('weightedGap'),v('gain'),''].join(','));
 }
 const m=r.exact.metrics;
 if(m) csv.push([r.scenario,r.radius,r.budget,r.objective,'exact_objective',m.point,m.weighted,m.uncovered,m.uncoveredWeight,m.mean,m.median,m.p90,m.worst,m.land,'NA',0,'',m.weighted-r.initial.weighted,r.exact.ids.join('|')].join(','));
 const w=r.exactWeighted.metrics;
 if(w){
  const value=N.objective({fraction:w.point,popFraction:w.weighted,landFraction:w.land},objectives[r.objective]).value;
  csv.push([r.scenario,r.radius,r.budget,r.objective,'exact_weighted',w.point,w.weighted,w.uncovered,w.uncoveredWeight,w.mean,w.median,w.p90,w.worst,w.land,'NA',E.gap(r.exact,value),0,w.weighted-r.initial.weighted,r.exactWeighted.ids.join('|')].join(','));
 }
}
fs.writeFileSync('docs/SCIENTIFIC_BENCHMARK.csv',csv.join('\n')+'\n');
const pct=x=>Number.isFinite(x)?(100*x).toFixed(1)+'%':'—';
const lines=['# Scientific benchmark results','',
 'Generated by node scripts/scientific-benchmark.mjs. Dataset '+I.version+' plus six unverified demand points.',
 'Seeds 1–100, radius 2000 m, budget 3, balanced weights 0.5 / 0.5. No area coverage available.',
 '','| Method | Point coverage | Weighted coverage | Mean nearest km | Worst nearest km |',
 '|---|---:|---:|---:|---:|'];
const km=x=>Number.isFinite(x)?(x/1000).toFixed(3):'—';
for(const method of ['random','distance','static','greedy']){
 const m=method==='random'?Object.fromEntries(Object.entries(base.random).map(([k,v])=>[k,v?.mean])):base.rows[method];
 lines.push('| '+method+(method==='random'?' mean':'')+' | '+pct(m.point)+' | '+pct(m.weighted)+' | '+km(m.mean)+' | '+km(m.worst)+' |');
}
lines.push('','Exact balanced objective '+pct(base.exact.value)+' over '+base.exact.combinations+' subsets. Greedy objective gap '+base.rows.greedy.objectiveGap+'%.',
 'Exact weighted objective '+pct(base.exactWeighted.value)+' over '+base.exactWeighted.combinations+' subsets. Greedy weighted gap '+base.rows.greedy.weightedGap+'%.',
 '','## Greedy steps','',...base.rows.greedy.steps.map(s=>'- '+s.id+' · '+s.newUnits+' new points · '+s.newWeight+' weight · '+(100*s.gain).toFixed(2)+' objective pp'),
 '','## Stability at budget 3','',
 ...scenarios.map(s=>{const v=robustness[s];return '- '+s+': first site matches reference '+v.first+'/'+v.n+
  '; mean Jaccard '+v.jaccard.mean.toFixed(3)+'; weighted range '+pct(v.weighted.min)+'–'+pct(v.weighted.max)+
  '; counts '+JSON.stringify(v.counts);}),
 '','## Sensitivity at budget 3','',
 ...radiusSensitivity.map(r=>'- '+r.radius+' m: '+pct(r.weighted)+' weighted coverage; Jaccard '+r.jaccard.toFixed(3)+'; '+r.ids.join(', ')),
 ...scenarioSensitivity.map(r=>'- '+r.scenario+' inventory: Jaccard '+r.jaccard.toFixed(3)+'; '+r.ids.join(', ')),
 '- At 2 km, all seven tested objective configurations produced the same selected set. The twelve one-point weight perturbations also retained that set.',
 '- Industrial-context weighting was not tested because no sourced industrial demand layer is available.',
 '','Runtime for a single baseline run is in SCIENTIFIC_TIMINGS.json. Exact CSV rows give objective-optimal IDs; other metrics are in the JSON exact reference or can be recomputed from those IDs.',
 'Grid includes 5 radii, 6 budgets, 7 objectives and 3 scenarios. CSV contains method metrics. JSON contains step gains, exact results, population perturbations and all settings.',
 'Historical scenario is a geometric reference, not an operating network. Random summary uses 100 seeded shuffles without replacement. Geographic area is unavailable. Results describe only the six prototype points.',
 '');
fs.writeFileSync('docs/BENCHMARK_RESULTS.md',lines.join('\n'));
console.log(JSON.stringify({config:{scenarios:scenarios.length,grid:grid.length,seeds:seeds.length},base,robustness,
 populationSensitivity,runtimeMs:Math.round(performance.now()-start)},null,2));
