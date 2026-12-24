/* Pure comparison laboratory. Metrics describe outcomes independently of selection. */
(function(root,factory) {
  if (typeof module==='object' && module.exports) module.exports=factory(require('./network-engine.js'));
  else root.AirtraceLab=factory(root.AirtraceNetwork);
})(globalThis,function(N) {
  'use strict';
  const methods=['random','distance','static','greedy'];
  const metricKeys=['selectedSites','geographicCoverage','populationCoverage','newPopulation','meanDistance','medianDistance',
    'landUseCount','landUseFraction','overlapUnits','redundancyFraction'];
  function evaluate(plan) {
    if (!plan.feasible) return {feasible:false,metrics:null,selectionObjective:null,steps:[],warnings:plan.warnings};
    const {initial,final,selected}=plan;
    const overlapUnits=selected.reduce((n,s)=>n+s.overlapUnits,0);
    const touched=selected.reduce((n,s)=>n+s.newUnits+s.overlapUnits,0);
    return {feasible:true,ids:selected.map(s=>s.id),metrics:{
      selectedSites:selected.length,geographicCoverage:final.fraction,populationCoverage:final.popFraction,
      newPopulation:initial.popCovered===null || final.popCovered===null?null:final.popCovered-initial.popCovered,
      meanDistance:final.meanDistance,medianDistance:final.medianDistance,
      landUseCount:final.landFraction===null?null:final.landUses.length,landUseFraction:final.landFraction,
      overlapUnits,redundancyFraction:touched?overlapUnits/touched:null
    },selectionObjective:{before:plan.initialObj,after:plan.finalObj},
    steps:selected.map(s=>({id:s.id,order:s.order,gain:s.gain,newUnits:s.newUnits,
      newPopulation:s.newPopulation,overlapUnits:s.overlapUnits})),warnings:plan.warnings};
  }
  function stats(values) {
    const xs=values.filter(Number.isFinite);
    return xs.length?{n:xs.length,mean:xs.reduce((a,b)=>a+b,0)/xs.length,min:Math.min(...xs),max:Math.max(...xs)}:
      {n:0,mean:null,min:null,max:null};
  }
  function seedsFor(seeds) {
    if (!Array.isArray(seeds) || !seeds.length || seeds.some(s=>!Number.isInteger(s) || s<0 || s>4294967295) ||
        new Set(seeds).size!==seeds.length) throw new RangeError('Provide distinct integer seeds');
    return [...seeds];
  }
  function experiment(input,seeds=Array.from({length:100},(_,i)=>i+1)) {
    const usedSeeds=seedsFor(seeds);
    const deterministic={distance:evaluate(N.distanceOnly(input)),static:evaluate(N.staticRanking(input)),
      greedy:evaluate(N.greedy(input))};
    const trials=usedSeeds.map(seed=>({seed,...evaluate(N.randomSelection({...input,seed}))}));
    const summary=Object.fromEntries(metricKeys.map(k=>[k,stats(trials.map(t=>t.metrics?.[k]))]));
    const maxSteps=Math.max(0,...trials.map(t=>t.steps.length));
    const steps=Array.from({length:maxSteps},(_,i)=>({order:i+1,
      gain:stats(trials.map(t=>t.steps[i]?.gain)),newPopulation:stats(trials.map(t=>t.steps[i]?.newPopulation)),
      newUnits:stats(trials.map(t=>t.steps[i]?.newUnits)),overlapUnits:stats(trials.map(t=>t.steps[i]?.overlapUnits))}));
    return {deterministic,random:{seeds:usedSeeds,trials,summary,steps,
      objectiveAfter:stats(trials.map(t=>t.selectionObjective?.after))}};
  }
  function holdout(stations,radius) {
    const documented=stations.filter(s=>s && typeof s.id==='string' && Number.isFinite(N.distance(s,s)) &&
      s.status==='operational-verified' && typeof s.statusEvidence==='string' && s.statusEvidence.length && s.available!==false);
    const unique=[...new Map(documented.map(s=>[s.id,s])).values()];
    if (unique.length<5) return {enabled:false,count:unique.length,reason:'At least five documented operational stations are required.'};
    return {enabled:true,count:unique.length,rows:unique.map(s=>{
      const d=Math.min(...unique.filter(t=>t.id!==s.id).map(t=>N.distance(s,t)));
      return {id:s.id,nearestRemaining:d,withinRadius:d<=radius};
    })};
  }
  function jaccard(a,b) {
    const x=new Set(a), y=new Set(b), union=new Set([...x,...y]);
    return union.size ? [...x].filter(id=>y.has(id)).length/union.size : 1;
  }
  function weightPerturbations(weights) {
    return Object.entries(weights).filter(([,v])=>Number.isFinite(v) && v>0)
      .flatMap(([key,value])=>[.75,1.25].map(f=>({...weights,[key]:value*f})));
  }
  function runLab(input,{seeds=Array.from({length:100},(_,i)=>i+1),radii=[1000,2000,3000],
    objectives=null,
    priorities=[{distance:35,population:25,activity:20,sensitivity:20},
      {distance:70,population:10,activity:10,sensitivity:10},
      {distance:10,population:70,activity:10,sensitivity:10}]}={}) {
    const baseWeights=input.objectiveWeights || N.strategyWeights(input.strategy,input.populationWeight);
    const objectiveSettings=objectives || [{geographic:1},{geographic:.5,population:.5},{population:1},
      ...weightPerturbations(baseWeights)];
    const config={seeds:seedsFor(seeds),radii:[...radii],objectives:objectiveSettings.map(w=>({...w})),
      priorities:priorities.map(w=>({...w}))};
    const run=extra=>experiment({...input,...extra},config.seeds);
    const base=run({});
    const compare=extra=>{
      const result=run(extra), stability={};
      for (const method of ['distance','static','greedy']) {
        const a=base.deterministic[method], b=result.deterministic[method];
        stability[method]=a.feasible && b.feasible?jaccard(a.ids,b.ids):null;
      }
      return {result,stability};
    };
    return {config,base,sensitivity:{
      radius:config.radii.map(radius=>({radius,...compare({radius})})),
      objective:config.objectives.map(objectiveWeights=>({objectiveWeights,...compare({objectiveWeights})})),
      priority:config.priorities.map(priorityWeights=>({priorityWeights,...compare({priorityWeights})}))
    },holdout:holdout(input.stations||[],input.radius ?? 2000)};
  }
  return {methods,metricKeys,evaluate,stats,experiment,holdout,jaccard,weightPerturbations,runLab};
});
