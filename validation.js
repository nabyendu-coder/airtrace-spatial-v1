(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports=factory();
  else root.AirtraceValidation=factory();
})(globalThis,function() {
  const statuses=['operational-verified','status-unknown','historical','manual','temporary','candidate','unverified'];
  const metadataKeys=['id','name','sourceUrl','publisher','acquired','referencePeriod','units','crs',
    'resolution','license','processing','limitations','verification','version'];
  function validate(records, datasets) {
    const errors=[], warnings=[], ids=new Set();
    for (const [key,d] of Object.entries(datasets)) {
      for (const field of metadataKeys) if (!(field in d)) errors.push(key+': missing '+field);
      for (const field of ['sourceUrl','publisher','referencePeriod']) if (!d[field]) warnings.push(key+': unknown '+field);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d.acquired || '') || !Number.isFinite(Date.parse(d.acquired))) errors.push(key+': invalid acquisition date');
    }
    for (const r of records) {
      if (!r.id || ids.has(r.id)) errors.push('Missing or duplicate ID: '+r.id);
      ids.add(r.id);
      if (!Number.isFinite(r.lat) || !Number.isFinite(r.lng) || Math.abs(r.lat)>90 || Math.abs(r.lng)>180)
        errors.push(r.id+': invalid latitude/longitude');
      if (!datasets[r.dataset]) errors.push(r.id+': missing dataset');
      if (!statuses.includes(r.status)) errors.push(r.id+': invalid status');
      if (r.status==='operational-verified' && !r.statusEvidence) errors.push(r.id+': missing status evidence');
      if (r.estimatedPopulation != null && (!Number.isFinite(r.estimatedPopulation) || r.estimatedPopulation<0))
        errors.push(r.id+': invalid population');
      if (r.timestamp && !Number.isFinite(Date.parse(r.timestamp))) errors.push(r.id+': invalid timestamp');
      if (r.unit && !['persons','m','km','ug/m3','degrees'].includes(r.unit)) errors.push(r.id+': invalid unit');
    }
    return {errors,warnings};
  }
  return {validate,statuses};
});
