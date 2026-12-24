/* Pure network planning. Coordinates are {lat,lng}; distances and radii are metres. */
(function(root,factory) {
  if (typeof module==='object' && module.exports) module.exports=factory(require('./analysis.js'));
  else root.AirtraceNetwork=factory(root.AirtraceAnalysis);
})(globalThis,function(geo) {
  'use strict';
  const cmp=(a,b)=>a<b?-1:a>b?1:0;
  const idOf=x=>typeof x?.id==='string' && x.id.length ? x.id : null;
  const coordKey=x=>x.lat+','+x.lng;
  const usable=x=>!!idOf(x) && geo.valid(x);
  const finitePop=x=>Number.isFinite(x) && x>=0;
  const ordinal=x=>Number.isFinite(x) && x>=0 && x<=10 ? x/10 : null;
  const defaults={geographic:.5,population:.5,landUse:0};
  const priorityDefaults={distance:35,population:25,activity:20,sensitivity:20};

  // Ambiguous IDs are rejected in full. Identical coordinates with different IDs
  // retain the lexically first candidate. Demand units are identified by ID.
  function records(input, label, warnings) {
    const counts=new Map();
    for (const x of input) if (idOf(x)) counts.set(x.id,(counts.get(x.id)||0)+1);
    const out=[];
    for (const x of input) {
      if (!usable(x)) { warnings.push(label+': invalid ID or coordinates'); continue; }
      if (counts.get(x.id)>1) { warnings.push(label+': duplicate ID '+x.id); continue; }
      out.push(x);
    }
    return out.sort((a,b)=>cmp(a.id,b.id));
  }
  function prepare({stations=[],candidates=[],units=[],unavailable=[],excluded=[]}={}) {
    const warnings=['Verify coordinate and indicator provenance before field use'];
    const inventory=records(stations,'Station',warnings);
    const reservedIds=new Set(stations.map(idOf).filter(Boolean));
    const reservedCoords=new Set(stations.filter(geo.valid).map(coordKey));
    const network=inventory.filter(s=>s.available!==false && !unavailable.includes(s.id));
    const usedCoords=new Set(reservedCoords), blocked=new Set(excluded);
    const eligible=[];
    for (const c of records(candidates,'Candidate',warnings)) {
      if (reservedIds.has(c.id) || usedCoords.has(coordKey(c)) || blocked.has(c.id) || c.eligible===false) {
        warnings.push('Candidate excluded or reserved: '+c.id); continue;
      }
      usedCoords.add(coordKey(c)); eligible.push(c);
    }
    const demand=records(units,'Demand',warnings);
    const populationAvailable=demand.length>0 && demand.every(u=>finitePop(u.estimatedPopulation)) &&
      demand.reduce((n,u)=>n+u.estimatedPopulation,0)>0;
    const landAvailable=demand.length>0 && demand.every(u=>typeof u.landUse==='string' && u.landUse.trim());
    if (!populationAvailable) warnings.push('Population proxy unavailable or incomplete');
    if (!landAvailable) warnings.push('Land-use labels unavailable or incomplete');
    if (populationAvailable) warnings.push('Population values are neighbourhood proxies; spatial overlap is unverified');
    return {network,eligible,demand,populationAvailable,landAvailable,warnings:[...new Set(warnings)].sort(cmp)};
  }
  function uniqueDemandCoverage(demand, network, radius) {
    if (!Number.isFinite(radius) || radius<0) throw new RangeError('Radius must be non-negative metres');
    const warnings=[], units=records(demand,'Demand',warnings);
    const sites=network.filter(s=>usable(s) && s.available!==false);
    const distances=units.map(u=>({id:u.id,metres:geo.nearest(u,sites).distance}));
    const coveredIds=distances.filter(d=>d.metres<=radius).map(d=>d.id);
    return {units,distances,coveredIds,warnings};
  }
  function populationCoverage(demand,coveredIds) {
    const units=records(demand,'Demand',[]), ids=new Set(coveredIds);
    const popAvailable=units.length>0 && units.every(u=>finitePop(u.estimatedPopulation));
    const popTotal=popAvailable?units.reduce((s,u)=>s+u.estimatedPopulation,0):null;
    const popCovered=popAvailable?units.filter(u=>ids.has(u.id)).reduce((s,u)=>s+u.estimatedPopulation,0):null;
    return {popTotal,popCovered,popFraction:popTotal?popCovered/popTotal:null};
  }
  function landUseRepresentation(demand,coveredIds) {
    const units=records(demand,'Demand',[]), ids=new Set(coveredIds);
    const available=units.length>0 && units.every(u=>typeof u.landUse==='string' && u.landUse.trim());
    const all=available?[...new Set(units.map(u=>u.landUse))]:[];
    const landUses=available?[...new Set(units.filter(u=>ids.has(u.id)).map(u=>u.landUse))].sort(cmp):[];
    return {landUses,landFraction:all.length?landUses.length/all.length:null};
  }
  function coverage(demand, network, radius) {
    const {units,distances,coveredIds,warnings}=uniqueDemandCoverage(demand,network,radius);
    const covered=coveredIds;
    const ds=distances.map(d=>d.metres).sort((a,b)=>a-b), finite=ds.length>0 && ds.every(Number.isFinite);
    const mid=Math.floor(ds.length/2);
    return {total:units.length,covered:covered.length,coveredIds,distances,
      fraction:units.length?covered.length/units.length:null,...populationCoverage(units,coveredIds),
      ...landUseRepresentation(units,coveredIds),
      meanDistance:finite?ds.reduce((a,b)=>a+b,0)/ds.length:null,
      medianDistance:finite?(ds.length%2?ds[mid]:(ds[mid-1]+ds[mid])/2):null,warnings};
  }
  function objective(metrics, weights=defaults) {
    if (!weights || Object.keys(weights).some(k=>!(k in defaults) || !Number.isFinite(weights[k]) || weights[k]<0))
      throw new RangeError('Objective weights must be finite non-negative geographic, population or landUse values');
    const values={geographic:metrics.fraction,population:metrics.popFraction,landUse:metrics.landFraction};
    const requested=Object.keys(defaults).filter(k=>Number.isFinite(weights[k]) && weights[k]>0);
    const available=requested.filter(k=>Number.isFinite(values[k]));
    const total=available.reduce((n,k)=>n+weights[k],0);
    const missing=requested.filter(k=>!available.includes(k));
    const contributions=Object.fromEntries(available.map(k=>[k,values[k]*weights[k]/total]));
    return {value:total?Object.values(contributions).reduce((a,b)=>a+b,0):null,contributions,missing};
  }
  function strategyWeights(strategy='balanced',populationWeight=.5) {
    if (!['balanced','geographic','population','custom'].includes(strategy)) throw new RangeError('Unknown strategy');
    const p=Math.max(0,Math.min(1,Number.isFinite(populationWeight)?populationWeight:.5));
    if (strategy==='geographic') return {geographic:1,population:0,landUse:0};
    if (strategy==='population') return {geographic:.25,population:.75,landUse:0};
    if (strategy==='custom') return {geographic:1-p,population:p,landUse:0};
    return {...defaults};
  }
  function scoreCandidate(candidate,network,weights=priorityDefaults) {
    const d=geo.nearest(candidate,network.filter(s=>s.available!==false)).distance;
    return geo.score({distance:Number.isFinite(d)?Math.min(1,d/6000):null,
      population:ordinal(candidate.populationDensityScore),activity:ordinal(candidate.industrialActivityScore),
      sensitivity:ordinal(candidate.vulnerabilityScore)},
      {distance:weights.distance,population:weights.population,activity:weights.activity ?? weights.wind,
        sensitivity:weights.sensitivity ?? weights.vulnerability});
  }
  function marginal(candidate,network,units,radius,weights=defaults) {
    const before=coverage(units,network,radius), after=coverage(units,[...network,candidate],radius);
    const a=objective(before,weights), b=objective(after,weights);
    const previous=new Set(before.coveredIds), added=after.coveredIds.filter(id=>!previous.has(id));
    const touched=units.filter(u=>usable(u) && geo.distance(u,candidate)<=radius);
    const overlap=new Set(touched.filter(u=>previous.has(u.id)).map(u=>u.id)).size;
    return {before,after,objectiveBefore:a,objectiveAfter:b,gain:a.value===null || b.value===null?null:b.value-a.value,
      newIds:added,newPopulation:before.popCovered===null?null:after.popCovered-before.popCovered,
      overlapUnits:overlap,newLandUses:after.landUses.filter(x=>!before.landUses.includes(x))};
  }
  function plan(input={},method='greedy') {
    const p=prepare(input), warnings=[...p.warnings];
    const radius=input.radius ?? 2000, budget=input.budget ?? 3;
    if (!Number.isInteger(budget) || budget<0) throw new RangeError('Budget must be a non-negative integer');
    const weights=input.objectiveWeights || strategyWeights(input.strategy,input.populationWeight);
    const initial=coverage(p.demand,p.network,radius), initialObj=objective(initial,weights);
    const locks=[...new Set(input.locked || [])].sort(cmp);
    const missingLocks=locks.filter(id=>!p.eligible.some(c=>c.id===id));
    const feasible=!missingLocks.length && locks.length<=budget && initialObj.value!==null;
    if (missingLocks.length) warnings.push('Unavailable locked IDs: '+missingLocks.join(', '));
    if (locks.length>budget) warnings.push('Locked candidates exceed budget');
    if (initialObj.value===null) warnings.push('No usable objective indicators');
    if (initialObj.missing.length) warnings.push('Objective weights renormalized without: '+initialObj.missing.join(', '));
    const priority=Object.fromEntries(p.eligible.map(c=>[c.id,scoreCandidate(c,p.network,input.priorityWeights)]));
    const originalDistance=c=>geo.nearest(c,p.network).distance;
    const staticValue=c=>priority[c.id].value===null?-Infinity:Math.round(100*priority[c.id].value);
    const randomRanks=Object.fromEntries(geo.randomOrder(p.eligible,input.seed ?? 1).map((c,i)=>[c.id,i]));
    const order=[...p.eligible].sort((a,b)=>{
      if (method==='random') return randomRanks[a.id]-randomRanks[b.id];
      const av=method==='distance'?originalDistance(a):staticValue(a);
      const bv=method==='distance'?originalDistance(b):staticValue(b);
      return av===bv?cmp(a.id,b.id):av>bv?-1:1;
    });
    const network=[...p.network], remaining=[...p.eligible], selected=[];
    let current=initial, currentObj=initialObj;
    while (feasible && selected.length<budget && remaining.length) {
      const pool=locks.some(id=>remaining.some(c=>c.id===id))?remaining.filter(c=>locks.includes(c.id)):remaining;
      const options=pool.map(c=>({c,m:marginal(c,network,p.demand,radius,weights)}));
      options.sort((a,b)=>method==='greedy' ?
        (b.m.gain ?? -Infinity)-(a.m.gain ?? -Infinity) || cmp(a.c.id,b.c.id) :
        order.findIndex(c=>c.id===a.c.id)-order.findIndex(c=>c.id===b.c.id));
      const {c,m}=options[0], locked=locks.includes(c.id);
      if (method==='greedy' && !locked && (m.gain===null || m.gain<=1e-12)) break;
      const near=geo.nearest(c,network);
      const contributionKeys=new Set([...Object.keys(m.objectiveBefore.contributions),...Object.keys(m.objectiveAfter.contributions)]);
      const marginalContributions=Object.fromEntries([...contributionKeys].map(k=>[k,
        (m.objectiveAfter.contributions[k] || 0)-(m.objectiveBefore.contributions[k] || 0)]));
      selected.push({id:c.id,candidate:c,order:selected.length+1,before:currentObj.value,after:m.objectiveAfter.value,
        gain:m.gain,coverageBefore:current,coverageAfter:m.after,newUnits:m.newIds.length,newIds:m.newIds,
        newPopulation:m.newPopulation,overlapUnits:m.overlapUnits,newLandUses:m.newLandUses,
        nearestDistance:Number.isFinite(near.distance)?near.distance:null,
        objectiveContributionsBefore:m.objectiveBefore.contributions,objectiveContributionsAfter:m.objectiveAfter.contributions,
        marginalContributions,indicators:priority[c.id].contributions,missingIndicators:priority[c.id].missing,
        priorityScore:priority[c.id].value,locked,eligible:true,
        explanation:locked?'Locked by the planner.':method==='greedy'?'Highest remaining marginal objective gain.':
          'Selected by '+method+' ordering of the original network.',
        warnings:[...warnings]});
      network.push(c); current=m.after; currentObj=m.objectiveAfter;
      remaining.splice(remaining.findIndex(x=>x.id===c.id),1);
    }
    return {method,feasible,selected,initial,final:current,initialObj:initialObj.value,finalObj:currentObj.value,
      objectiveWeights:weights,warnings:[...new Set(warnings)].sort(cmp)};
  }
  const greedy=input=>plan(input,'greedy');
  const staticRanking=input=>plan(input,'static');
  const distanceOnly=input=>plan(input,'distance');
  const randomSelection=input=>plan(input,'random');
  function compare(input) {
    return {greedy:greedy(input),static:staticRanking(input),distance:distanceOnly(input),random:randomSelection(input)};
  }
  function sensitivity(input,radii=[],weights=[]) {
    return {radii:radii.map(radius=>({radius,result:greedy({...input,radius})})),
      weights:weights.map(objectiveWeights=>({objectiveWeights,result:greedy({...input,objectiveWeights})}))};
  }
  return {distance:geo.distance,prepare,uniqueDemandCoverage,populationCoverage,landUseRepresentation,
    coverage,objective,strategyWeights,scoreCandidate,marginal,
    greedy,staticRanking,distanceOnly,randomSelection,compare,sensitivity};
});
