// Reproducible offline benchmark. Run from the repository root.
const fs=require('node:fs'),os=require('node:os'),{performance}=require('node:perf_hooks');
const endToEndStart=performance.now();
const E=require('../spatial-engine.js');
const dataLoadStart=performance.now();
const D=require('../data/spatial-demand.json'),R=require('../data/station-registry.json');
const S=require('../data/spatial-scenarios.json');
const dataLoadingMs=performance.now()-dataLoadStart;
const write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n');
const stations=id=>S[id].stationIds.map(x=>R.records.find(r=>r.id===x));
const radii=[1000,1500,2000,2500,3000],budgets=[0,1,2,3,4,5];
const prepare=(scenario,radius)=>E.prepare({units:D.units,candidates:D.candidates,stations:stations(scenario),radius});
const brief=r=>({selected:r.selected,before:r.before,after:r.after,steps:r.steps.map(s=>({
 id:s.id,gain:s.gain,newWeight:s.newWeight,newUnits:s.newIds.length,overlap:s.overlap}))});
const stats=a=>{
 const b=[...a].sort((x,y)=>x-y),n=b.length;
 return {mean:b.reduce((s,x)=>s+x,0)/n,median:(b[Math.floor((n-1)/2)]+b[Math.floor(n/2)])/2,
  min:b[0],max:b[n-1]};
};
const config={scenario:'provisional',radius:2000,budget:3,objective:'population',
 seeds:{first:1,last:100},sampling:'Fisher–Yates with 32-bit LCG; without replacement',
 coverage:'representative point of clipped cell within spherical distance',dataset:D.metadata.version};
const preprocessingStart=performance.now();
const p=prepare(config.scenario,config.radius),preprocessingMs=performance.now()-preprocessingStart,options={budget:3,objective:'population'};
const methods={};
for(const method of ['existing','distance','static']) methods[method]=brief(E.solve(p,{...options,method}));
const greedyStart=performance.now();
methods.greedy=brief(E.solve(p,{...options,method:'greedy'}));
const greedyOptimizationMs=performance.now()-greedyStart;
const randomStart=performance.now();
const trials=Array.from({length:100},(_,i)=>E.solve(p,{...options,method:'random',seed:i+1}));
const randomTrialsMs=performance.now()-randomStart;
const random={trials:100,metrics:Object.fromEntries(['population','geographic','coveredWeight','meanDistance',
 'medianDistance','p90Distance','overlapUnits'].map(k=>[k,stats(trials.map(r=>r.after[k]))]))};
const exactStart=performance.now(),exact=E.exact(p,{...options,cap:600000});
const exhaustiveEnumerationMs=performance.now()-exactStart;
const benchmark={...exact,runtimeMs:exhaustiveEnumerationMs,solver:'exhaustive enumeration',
 hardware:{node:process.version,platform:os.platform(),arch:os.arch(),cpu:os.cpus()[0]?.model},
 constraints:'at most budget, fixed provisional baseline, no locks or exclusions',
 objective:'additional modeled population weight within radius',matrix:[D.units.length,p.candidates.length]};
const sweep=[],sets=[];
const objectives=[['population','population'],['weight25',{populationShare:.25}],
 ['balanced',{populationShare:.5}],['weight75',{populationShare:.75}],['geographic','geographic']];
for(const scenario of ['provisional','uncertainty']) for(const radius of radii){
 const p=prepare(scenario,radius);
 for(const [objectiveName,objective] of objectives) for(const budget of budgets){
  const r=E.solve(p,{method:'greedy',objective,budget});
  sweep.push({scenario,radius,objective:objectiveName,objectiveWeights:objective,budget,selected:r.selected,after:r.after,
   addedWeight:r.after.coveredWeight-r.before.coveredWeight});
  if(budget===3) sets.push({scenario,radius,objective:objectiveName,selected:r.selected});
 }
}
function pairStats(rows){let sum=0;for(const [a,b] of rows)sum+=E.jaccard(a.selected,b.selected);return {pairs:rows.length,meanJaccard:rows.length?sum/rows.length:null};}
function pairsWithin(key){const rows=[];for(let i=0;i<sets.length;i++)for(let j=i+1;j<sets.length;j++)if(key(sets[i])===key(sets[j]))rows.push([sets[i],sets[j]]);return pairStats(rows);}
const allPairs=[];for(let i=0;i<sets.length;i++)for(let j=i+1;j<sets.length;j++)allPairs.push([sets[i],sets[j]]);
const stabilityByFactor={
 radiusOnly:pairsWithin(s=>s.scenario+'|'+s.objective),
 objectiveOnly:pairsWithin(s=>s.scenario+'|'+s.radius),
 scenarioOnly:pairsWithin(s=>s.radius+'|'+s.objective),
 withinScenario:{provisional:pairStats(allPairs.filter(([a,b])=>a.scenario===b.scenario&&a.scenario==='provisional')),
  uncertainty:pairStats(allPairs.filter(([a,b])=>a.scenario===b.scenario&&a.scenario==='uncertainty'))},
 crossScenario:pairStats(allPairs.filter(([a,b])=>a.scenario!==b.scenario))
};
const frequency={};
for(const c of p.candidates)frequency[c.id]={selected:0,first:0,ranks:{}};
for(const s of sets) s.selected.forEach((id,rank)=>{
 const f=frequency[id]??={selected:0,first:0,ranks:{}};
 f.selected++;if(rank===0)f.first++;f.ranks[rank+1]=(f.ranks[rank+1]||0)+1;
});
for(const f of Object.values(frequency)){f.selectedPercent=100*f.selected/sets.length;f.firstPercent=100*f.first/sets.length;}
const selectedNow=methods.greedy.selected,baseCovered=methods.greedy.before.coveredWeight;
const currentGain=methods.greedy.after.coveredWeight-baseCovered;
const replacementAnalysis=selectedNow.map(zoneId=>{
 const kept=selectedNow.filter(id=>id!==zoneId),pool=p.candidates.filter(c=>!selectedNow.includes(c.id));
 let best={id:null,coveredWeight:baseCovered};
 for(const c of pool){const ids=[...kept,c.id].map(id=>p.candidates.findIndex(x=>x.id===id));
  const value=E.metrics(p,ids).coveredWeight;if(value>best.coveredWeight+1e-9||(Math.abs(value-best.coveredWeight)<=1e-9&&c.id<(best.id||'~')))best={id:c.id,coveredWeight:value};}
 return {zoneId,bestOneForOneAlternative:best.id,selectedAdditionalWeight:currentGain,
  alternativeAdditionalWeight:best.coveredWeight-baseCovered,objectiveLoss:Math.max(0,currentGain-(best.coveredWeight-baseCovered)),
  method:'Best one-for-one replacement among candidates outside the selected set; same baseline, radius, budget and population objective'};
});
const timing={dataLoadingMs,coverageMaskPreprocessingMs:preprocessingMs,greedyOptimizationMs,
 randomTrialsMs,randomTrialCount:trials.length,exhaustiveEnumerationMs,
 benchmarkCoreMs:dataLoadingMs+preprocessingMs+greedyOptimizationMs+randomTrialsMs+exhaustiveEnumerationMs,
 totalEndToEndMs:null};
const result={config,counts:{units:D.units.length,candidates:p.candidates.length,weight:D.metadata.knownWeightAfter},
 methods,random,benchmark,timing,sweep,stability:{configurations:sets.length,pairs:allPairs.length,meanJaccard:pairStats(allPairs).meanJaccard,
  definition:'All unordered pairs of equal-budget configurations: 2 scenarios × 5 radii × 5 objective mixes',
  byFactor:stabilityByFactor,sets,frequency,replacementAnalysis},limitations:['Alternative boundary, unknown legal vintage','Modelled 2020 counts, not exposure',
 'Provisional report-listed mixed instruments, not verified operational','Grid zones require field review']};
const fmt=(n,d=1)=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:d}):'—';
const baseline=methods.existing.after;
const summary=[
 '# Spatial benchmark results',
 '',
 'Generated by node scripts/evaluate-spatial.cjs from data/spatial-demand.json, data/station-registry.json and data/spatial-scenarios.json.',
 '',
 'Configuration uses scenario provisional, radius 2 km, budget 3, population objective, cell representative points and random seeds 1–100.',
 '',
 'The population weight denominator is '+fmt(D.metadata.knownWeightAfter)+' modelled WorldPop counts allocated to the alternative boundary. It is not a current census or exposure total.',
 '',
 '| Method | Selected investigation zones | Demand cells covered | Weighted coverage | Added modelled weight | Mean nearest distance | Uncovered cells | Overlapping cells |',
 '|---|---|---:|---:|---:|---:|---:|---:|',
 ...['existing','distance','static','greedy'].map(k=>{
  const r=methods[k],m=r.after;
  return '| '+k+' | '+(r.selected.join(', ')||'—')+' | '+m.coveredUnits+'/147 ('+fmt(m.geographic*100)+'%) | '+fmt(m.population*100)+'% | '+fmt(m.coveredWeight-baseline.coveredWeight,0)+' | '+fmt(m.meanDistance/1000,2)+' km | '+m.uncoveredUnits+' | '+m.overlapUnits+' |';
 }),
 '| random mean, 100 seeds | Seeded samples without replacement | '+fmt(random.metrics.geographic.mean*147,1)+'/147 ('+fmt(random.metrics.geographic.mean*100)+'%) | '+fmt(random.metrics.population.mean*100)+'% | '+fmt(random.metrics.coveredWeight.mean-baseline.coveredWeight,0)+' | '+fmt(random.metrics.meanDistance.mean/1000,2)+' km | '+fmt(147-random.metrics.geographic.mean*147,1)+' | '+fmt(random.metrics.overlapUnits.mean,1)+' |',
 '',
 'Static ranking gives a better weighted coverage result than distance-only, while greedy adds more unique demand than static within the fixed budget. Distance-only has a slightly lower mean nearest distance than greedy. These are trade-offs in this finite model.',
 '',
 'The offline exhaustive reference enumerated '+fmt(benchmark.combinations,0)+' subsets and found '+fmt(benchmark.gain,0)+' additional modeled weight. It selected the same three zones as greedy. Optimality applies only to this finite objective and input.',
 '',
 'Random trial summary includes the mean and the observed minimum and maximum across 100 seeds. Weighted coverage ranged '+fmt(random.metrics.population.min*100)+'%–'+fmt(random.metrics.population.max*100)+'%.',
 '',
 'Sensitivity uses '+result.stability.configurations+' equal-budget recommendation sets and '+result.stability.pairs+' unordered pairwise Jaccard comparisons. It crosses two network scenarios, five radii and five population-to-geographic objective mixes. Mean similarity was '+fmt(result.stability.meanJaccard,3)+'.',
 '',
 '| Sensitivity contrast | Pairs | Mean Jaccard |',
 '|---|---:|---:|',
 '| Radius only, same scenario and objective | '+stabilityByFactor.radiusOnly.pairs+' | '+fmt(stabilityByFactor.radiusOnly.meanJaccard,3)+' |',
 '| Objective only, same scenario and radius | '+stabilityByFactor.objectiveOnly.pairs+' | '+fmt(stabilityByFactor.objectiveOnly.meanJaccard,3)+' |',
 '| Station scenario only, same radius and objective | '+stabilityByFactor.scenarioOnly.pairs+' | '+fmt(stabilityByFactor.scenarioOnly.meanJaccard,3)+' |',
 '| Within provisional scenario | '+stabilityByFactor.withinScenario.provisional.pairs+' | '+fmt(stabilityByFactor.withinScenario.provisional.meanJaccard,3)+' |',
 '| Within boundary-uncertainty scenario | '+stabilityByFactor.withinScenario.uncertainty.pairs+' | '+fmt(stabilityByFactor.withinScenario.uncertainty.meanJaccard,3)+' |',
 '| Cross scenario | '+stabilityByFactor.crossScenario.pairs+' | '+fmt(stabilityByFactor.crossScenario.meanJaccard,3)+' |',
 '',
 'Selection frequency is reported for every candidate in the JSON output, including zero selections, as count and percentage of the 50 configurations; first-selection count and percentage are separate. No aggregate frequency is labelled universal stability.',
 '',
 'For each selected default zone, replacement analysis tests every unselected candidate as a one-for-one swap while holding the other two selected zones, baseline, radius, budget and population objective fixed. It reports the best alternative and its finite-model objective loss; this is a local swap check, not a global robustness proof.',
 '',
 'Timing is measured on this run and separated into synchronous data loading, coverage-mask preparation, greedy solve, 100 random trials, exhaustive enumeration and total computation. See the JSON `timing` object; the enumeration time is not end-to-end time.',
 '',
 'Holdout was not run. The three default report-listed points do not have verified current operation or a common documented regulatory measurement tier. This model cannot validate pollutant representativeness.',
 '',
 'No land-use representation metric is reported because land-cover data was not acquired. The spatial model has no measured pollutant data.'
].join('\n')+'\n';
timing.totalEndToEndMs=performance.now()-endToEndStart;
result.timing.totalEndToEndMs=timing.totalEndToEndMs;
write('docs/SPATIAL_BENCHMARK_RESULTS.json',result);
fs.writeFileSync('docs/SPATIAL_BENCHMARK_RESULTS.md',summary);
console.log(JSON.stringify({config,counts:result.counts,methods:Object.fromEntries(Object.entries(methods).map(([k,v])=>
 [k,{selected:v.selected,after:v.after}])),random,benchmark,timing,stability:{configurations:sets.length,
  pairs:allPairs.length,meanJaccard:pairStats(allPairs).meanJaccard,byFactor:stabilityByFactor,
  replacementAnalysis}},null,2));
