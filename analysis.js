/* Static, deterministic planning calculations. Coordinates are [latitude, longitude]. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AirtraceAnalysis = factory();
})(globalThis, function () {
  'use strict';
  const R = 6371008.8;
  const valid = p => !!p && Number.isFinite(p.lat) && Number.isFinite(p.lng) &&
    Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;
  function distance(a, b) {
    if (!valid(a) || !valid(b)) return Infinity;
    const rad = x => x * Math.PI / 180;
    const h = Math.sin(rad(b.lat-a.lat)/2)**2 +
      Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lng-a.lng)/2)**2;
    return 2 * R * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
  }
  function nearest(p, stations) {
    let station = null, metres = Infinity;
    for (const s of stations) {
      const d = distance(p, s);
      if (d < metres || (d === metres && station && String(s.id) < String(station.id))) {
        station = s; metres = d;
      }
    }
    return { station, distance: metres };
  }
  function weights(input, keys) {
    const values = Object.fromEntries(keys.map(k => [k, Number.isFinite(input[k]) ? Math.max(0, input[k]) : 0]));
    const total = Object.values(values).reduce((a,b) => a+b, 0);
    return Object.fromEntries(keys.map(k => [k, total ? values[k]/total : 1/keys.length]));
  }
  // Missing indicators are excluded and the remaining weights renormalized.
  function score(indicators, inputWeights) {
    const keys = Object.keys(inputWeights);
    const available = keys.filter(k => Number.isFinite(indicators[k]));
    if (!available.length) return { value: null, contributions: {}, missing: keys };
    const w = weights(inputWeights, available);
    const contributions = Object.fromEntries(available.map(k => [k, Math.min(1, Math.max(0, indicators[k])) * w[k]]));
    return { value: Object.values(contributions).reduce((a,b) => a+b, 0), contributions,
      missing: keys.filter(k => !available.includes(k)) };
  }
  function candidateScore(zone, stations, inputWeights) {
    const d=nearest(zone,stations).distance;
    const ordinal=x=>Number.isFinite(x) && x>=0 && x<=10 ? x/10 : null;
    return score({distance:Number.isFinite(d)?Math.min(1,d/6000):null,
      population:ordinal(zone.populationDensityScore),wind:ordinal(zone.industrialActivityScore),
      vulnerability:ordinal(zone.vulnerabilityScore)},inputWeights);
  }
  function uniqueUnits(units) {
    const seen=new Set();
    return units.filter(u=>valid(u) && u.id && !seen.has(u.id) && seen.add(u.id));
  }
  function metrics(units, stations, radius) {
    if (!Number.isFinite(radius) || radius<0) throw new RangeError('Radius must be non-negative metres');
    const rows = uniqueUnits(units).map(u => ({ unit: u, distance: nearest(u, stations).distance }));
    const covered = rows.filter(r => r.distance <= radius);
    const populations = rows.every(r => Number.isFinite(r.unit.estimatedPopulation) && r.unit.estimatedPopulation >= 0);
    const popTotal = populations ? rows.reduce((a,r) => a+r.unit.estimatedPopulation, 0) : null;
    const popCovered = populations ? covered.reduce((a,r) => a+r.unit.estimatedPopulation, 0) : null;
    const ds = rows.map(r => r.distance).sort((a,b) => a-b);
    const finite = ds.length > 0 && ds.every(Number.isFinite);
    const middle = Math.floor(ds.length/2);
    return { total: rows.length, covered: covered.length, fraction: rows.length ? covered.length/rows.length : 0,
      popTotal, popCovered, popFraction: popTotal ? popCovered/popTotal : null,
      meanDistance: finite ? ds.reduce((a,b) => a+b, 0)/ds.length : null,
      medianDistance: finite ? (ds.length%2 ? ds[middle] : (ds[middle-1]+ds[middle])/2) : null,
      landUses: [...new Set(covered.map(r => r.unit.landUse).filter(Boolean))].sort() };
  }
  function objective(m, strategy, populationWeight = .5) {
    if (strategy === 'custom' && m.popFraction !== null) {
      const p=Math.max(0,Math.min(1,Number.isFinite(populationWeight)?populationWeight:.5));
      return (1-p)*m.fraction+p*m.popFraction;
    }
    if (strategy === 'population' && m.popFraction !== null) return .25*m.fraction + .75*m.popFraction;
    if (strategy === 'geographic' || m.popFraction === null) return m.fraction;
    return .5*m.fraction + .5*m.popFraction;
  }
  function eligible(candidates, stations, excluded = []) {
    const ids = new Set(stations.map(s => s.id));
    const coords = new Set(stations.filter(valid).map(s => s.lat+','+s.lng));
    return [...candidates].sort((a,b) => String(a.id).localeCompare(String(b.id), 'en')).filter(c => {
      if (!c.id || !valid(c) || ids.has(c.id) || excluded.includes(c.id)) return false;
      const key = c.lat+','+c.lng;
      if (coords.has(key)) return false;
      ids.add(c.id); coords.add(key); return true;
    });
  }
  function optimize({ stations = [], candidates = [], units = [], radius = 2000, budget = 3,
    strategy = 'balanced', populationWeight = .5, locked = [], excluded = [], reservedStations = stations,
    method = 'marginal', priority = {}, evidence = {} }) {
    const obj = m => objective(m,strategy,populationWeight);
    const available = eligible(candidates, reservedStations, excluded);
    const network = [...stations.filter(valid)], selected = [];
    const limit = Math.max(0, Math.min(available.length, Math.floor(Number(budget) || 0)));
    const initial = metrics(units, network, radius);
    const initialObj = obj(initial);
    const staticOrder = [...available].sort((a,b) => {
      const value = c => method === 'distance' ? nearest(c, network).distance : (priority[c.id] || 0);
      return value(b)-value(a) || String(a.id).localeCompare(String(b.id), 'en');
    });
    let current = initial;
    const remaining = [...available];
    while (selected.length < limit && remaining.length) {
      const before = obj(current);
      const options = remaining.map(c => {
        const after = metrics(units, [...network, c], radius);
        return { c, after, gain: obj(after)-before };
      });
      const lockedOptions = options.filter(o => locked.includes(o.c.id));
      const pool = lockedOptions.length ? lockedOptions : options;
      pool.sort((a,b) => method === 'marginal'
        ? b.gain-a.gain || String(a.c.id).localeCompare(String(b.c.id), 'en')
        : staticOrder.findIndex(c => c.id === a.c.id)-staticOrder.findIndex(c => c.id === b.c.id));
      const best = pool[0];
      if (method === 'marginal' && best.gain <= 1e-12 && !lockedOptions.length) break;
      const near = nearest(best.c, network);
      const touched = uniqueUnits(units).filter(u => distance(u,best.c) <= radius);
      const overlap = touched.filter(u => nearest(u,network).distance <= radius).length;
      const nearby = network.filter(s => distance(s,best.c)<=radius).length;
      selected.push({ id: best.c.id, order: selected.length+1, before, after: obj(best.after),
        gain: best.gain, newUnits: best.after.covered-current.covered,
        newPopulation: current.popCovered === null ? null : best.after.popCovered-current.popCovered,
        nearestDistance: near.distance, overlapUnits: overlap,
        nearbyStations:nearby, eligible:true, priorityScore:priority[best.c.id] ?? null,
        indicators:evidence[best.c.id]?.indicators || null,
        confidence:evidence[best.c.id]?.confidence || 'unverified',
        limitations:evidence[best.c.id]?.limitations || ['Geometric planning radius','Field verification required'],
        reason:lockedOptions.length ? 'locked by planner' : method==='marginal' ? 'highest remaining marginal objective gain' : 'selected by '+method+' ranking',
        newLandUses: best.after.landUses.filter(x => !current.landUses.includes(x)) });
      network.push(best.c); current = best.after;
      remaining.splice(remaining.findIndex(c => c.id === best.c.id), 1);
    }
    return { initial, final: current, initialObj, finalObj: obj(current), selected };
  }
  function randomOrder(items, seed) {
    let state = seed >>> 0;
    const out = [...items];
    for (let i=out.length-1; i>0; i--) {
      state = (Math.imul(1664525,state)+1013904223) >>> 0;
      const j = Math.floor(state/4294967296*(i+1));
      [out[i],out[j]] = [out[j],out[i]];
    }
    return out;
  }
  const percentagePoints = (before, after) => (after-before)*100;
  function bearing(from, to) {
    if (!Array.isArray(from) || !Array.isArray(to) || !valid({lat:from[0],lng:from[1]}) ||
        !valid({lat:to[0],lng:to[1]}) || (from[0]===to[0] && from[1]===to[1])) return null;
    const r=Math.PI/180, a=from[0]*r, b=to[0]*r, dl=(to[1]-from[1])*r;
    return (Math.atan2(Math.sin(dl)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(dl))/r+360)%360;
  }
  const angleDifference=(a,b)=>Number.isFinite(a) && Number.isFinite(b) ?
    Math.abs(((a-b+540)%360)-180) : null;
  function windRelation(from, to, directionFrom) {
    if (!Number.isFinite(directionFrom) || directionFrom<0 || directionFrom>360) return {toward:null, alignment:null};
    const toward=(directionFrom+180)%360, difference=angleDifference(bearing(from,to),toward);
    return {toward, alignment:difference===null?null:1-difference/180};
  }
  // Open-Meteo unixtime is seconds since epoch. Two hours is a display policy.
  function weatherStatus(current, now=Date.now()) {
    if (!current || !Number.isFinite(current.time) || !Number.isFinite(current.wind_speed_10m) ||
        !Number.isFinite(current.wind_direction_10m) || current.wind_speed_10m<0 ||
        current.wind_direction_10m<0 || current.wind_direction_10m>360) return {status:'unavailable'};
    const at=current.time*1000;
    if (at<=0 || at>now+15*60*1000) return {status:'unavailable'};
    return {status:now-at>2*60*60*1000?'stale':'modelled', at,
      speed:Math.round(current.wind_speed_10m), direction:Math.round(current.wind_direction_10m)%360};
  }
  return { valid, distance, nearest, weights, score, metrics, objective, eligible, optimize, randomOrder, percentagePoints,
    bearing, angleDifference, windRelation, weatherStatus, candidateScore };
});
