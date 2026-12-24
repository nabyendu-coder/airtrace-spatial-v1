/* Independent exhaustive reference. Unit-vector angular distance, metres. */
(function(root,factory){
  if(typeof module==='object' && module.exports) module.exports=factory(require('./network-engine.js'));
  else root.AirtraceExact=factory(root.AirtraceNetwork);
})(globalThis,function(N){
  const radians=Math.PI/180;
  function distance(a,b){
    const vector=p=>[Math.cos(p.lat*radians)*Math.cos(p.lng*radians),
      Math.cos(p.lat*radians)*Math.sin(p.lng*radians),Math.sin(p.lat*radians)];
    const u=vector(a),v=vector(b);
    const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    return 6371008.8*Math.atan2(Math.hypot(...cross),u.reduce((n,x,i)=>n+x*v[i],0));
  }
  function evaluate(units,sites,radius,weights){
    const covered=units.filter(u=>sites.some(s=>distance(u,s)<=radius));
    const total=units.reduce((n,u)=>n+(u.estimatedPopulation ?? 0),0);
    const popOK=units.length>0 && units.every(u=>Number.isFinite(u.estimatedPopulation)&&u.estimatedPopulation>=0)&&total>0;
    const landOK=units.length>0 && units.every(u=>typeof u.landUse==='string'&&u.landUse.trim());
    const lands=new Set(units.map(u=>u.landUse));
    const values={geographic:units.length?covered.length/units.length:null,
      population:popOK?covered.reduce((n,u)=>n+u.estimatedPopulation,0)/total:null,
      landUse:landOK?new Set(covered.map(u=>u.landUse)).size/lands.size:null};
    const keys=Object.keys(values).filter(k=>Number.isFinite(values[k]) && weights[k]>0);
    const sum=keys.reduce((n,k)=>n+weights[k],0);
    return {value:sum?keys.reduce((n,k)=>n+values[k]*weights[k]/sum,0):null,ids:covered.map(u=>u.id).sort()};
  }
  function solve(input={},cap=10000){
    const start=Date.now(), p=N.prepare(input), budget=input.budget??3,radius=input.radius??2000;
    if(!Number.isInteger(budget)||budget<0||!Number.isFinite(radius)||radius<0) throw RangeError('Invalid budget or radius');
    const weights=input.objectiveWeights||N.strategyWeights(input.strategy,input.populationWeight);
    N.objective(N.coverage(p.demand,p.network,radius),weights); // validate weights
    const locks=[...new Set(input.locked||[])].sort();
    if(locks.length>budget || locks.some(id=>!p.eligible.some(c=>c.id===id)))
      return {status:'infeasible',combinations:0};
    const fixed=p.eligible.filter(c=>locks.includes(c.id)), rest=p.eligible.filter(c=>!locks.includes(c.id));
    const max=Math.min(budget-fixed.length,rest.length);
    let count=1,term=1;
    for(let k=1;k<=max;k++){term=term*(rest.length-k+1)/k;count+=term;if(count>cap) return {status:'skipped',reason:'combination limit',combinations:null};}
    if(count>cap) return {status:'skipped',reason:'combination limit',combinations:null};
    let best=null,seen=0;
    function visit(chosen,next){
      const sites=[...fixed,...chosen], ids=sites.map(c=>c.id).sort();
      const result=evaluate(p.demand,[...p.network,...sites],radius,weights);seen++;
      const key=ids.join('\u0000');
      if(result.value!==null && (!best || result.value>best.value+1e-12 ||
        (Math.abs(result.value-best.value)<=1e-12 && (ids.length<best.ids.length ||
        (ids.length===best.ids.length && key<best.key))))) best={...result,ids,key};
      if(chosen.length<max) for(let i=next;i<rest.length;i++) visit([...chosen,rest[i]],i+1);
    }
    visit([],0);
    if(!best) return {status:'unavailable',combinations:seen};
    const {key,...result}=best;
    return {status:'exact',...result,combinations:seen,runtimeMs:Date.now()-start};
  }
  function gap(optimum,greedy){
    if(optimum?.status!=='exact'||!Number.isFinite(greedy)) return null;
    return optimum.value===0?null:100*(optimum.value-greedy)/optimum.value;
  }
  return {distance,evaluate,solve,gap};
});
