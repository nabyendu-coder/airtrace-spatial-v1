// Rebuild the evidence layer from the preserved v2 transcription.
const fs=require('node:fs');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n');
const old=read('data/archive/station-registry-v2.json');
const boundary=read('data/boundary/haldia-amrut-ulb.geojson');
const boundaryURL='https://yashveeeeeeer.github.io/india-geodata/datasets/urban-wards/';
const niti='https://www.niti.gov.in/node/1508';
function ringContains(r,x,y){
 let inside=false;
 for(let i=0,j=r.length-1;i<r.length;j=i++){
  const [a,b]=r[i],[c,d]=r[j];
  if((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) inside=!inside;
 }
 return inside;
}
function contains(x,y){
 const g=boundary.geometry;
 return (g.type==='Polygon'?[g.coordinates]:g.coordinates).some(p=>
   ringContains(p[0],x,y)&&!p.slice(1).some(r=>ringContains(r,x,y)));
}
const records=old.records.map(r=>{
 const campaign=r.id.startsWith('study23_'), manual=r.classification==='historical-manual';
 const boundaryMembership=Number.isFinite(r.lat)?(contains(r.lng,r.lat)?'inside-alternative':'outside-alternative'):'unresolved';
 return {...r,canonicalName:r.originalName,aliases:[],latitude:r.lat,longitude:r.lng,
  coordinateSource:Number.isFinite(r.lat)?old.sourceUrl:null,coordinatePrecision:r.coordinateVerification,
  monitoringTier:campaign?'temporary-study':manual?'manual':r.monitoringType==='CAAQMS'?'report-listed-continuous':'report-described-sensor-or-automatic',
  instrumentType:r.monitoringType,pollutantCapabilities:[],
  historicalPeriod:campaign?'2022–23':null,
  operationalStatus:campaign||manual?'historical':'report-listed-status-unknown',
  operationalEvidenceDate:null,boundaryMembership,boundarySource:Number.isFinite(r.lat)?boundaryURL:null,
  evidenceStatus:campaign||manual?'historical-only':r.lat===null?'unresolved':'verified-primary',
  sourceURLs:[old.sourceUrl],sourcePages:[r.sourceTable+' / printed p. '+r.sourcePage],
  inclusionScenarios:[],exclusionReason:r.decisionReason,
  confidence:'Report transcription; field location and current status unverified',
  notes:r.decisionReason};
});
const leads=[
 ['priyambada','Priyambada Housing Estate, Haldia',null,'regulatory-continuous',niti,'Annexure B1, B1-9','verified-primary'],
 ['dxaqms115','Haldia PCB Office','dxaqms-115','particulate-sensor-lead',null,null,'unresolved'],
 ['dxaqms111','Durgachawk Police Station','dxaqms-111','particulate-sensor-lead',null,null,'unresolved'],
 ['dxaqms112','Haldia Police Station','dxaqms-112','particulate-sensor-lead',null,null,'unresolved'],
 ['dxaqms107','Haldia Government College','dxaqms-107','particulate-sensor-lead',null,null,'unresolved'],
 ['sagar','Sagar Mahavidyalaya',null,'unresolved',null,null,'unresolved']
];
for(const [id,name,alias,tier,url,page,evidence] of leads) records.push({
 id,canonicalName:name,originalName:name,aliases:alias?[alias]:[],latitude:null,longitude:null,lat:null,lng:null,
 coordinateSource:null,coordinatePrecision:'unavailable',monitoringTier:tier,instrumentType:'unverified',
 pollutantCapabilities:[],historicalPeriod:null,operationalStatus:url?'report-listed-status-unknown':'unknown',
 operationalEvidenceDate:null,boundaryMembership:'unresolved',boundarySource:null,evidenceStatus:evidence,
 sourceURLs:url?[url,'https://www.wbpcb.gov.in/']:[],sourcePages:page?[page]:[],
 duplicateOf:null,inclusionScenarios:[],exclusionReason:'No independently verified station coordinates.',
 confidence:'Name lead only',notes:alias?'User-supplied ID; official ID-to-coordinate crosswalk unverified.':'No coordinate or current operation verified.'
});
const scenarios={
 strict:{stationIds:[],status:'unavailable',tier:'regulatory-continuous',note:'Priyambada name documented; no verified coordinates.'},
 expanded:{stationIds:[],status:'unavailable',tier:'particulate-sensor-lead',note:'Sensor ID crosswalk and exact coordinates unverified.'},
 provisional:{stationIds:['wbpcb25_wbpcb','wbpcb25_college','wbpcb25_police'],status:'provisional',tier:'mixed report-listed',note:'Table 3.1 locations; instruments differ and operation is unknown.'},
 uncertainty:{stationIds:['wbpcb25_wbpcb','wbpcb25_college','wbpcb25_police','wbpcb25_paranchak'],status:'uncertainty-only',tier:'mixed report-listed',note:'Paranchak report coordinate is inside alternative polygon; legal membership unresolved.'},
 historical:{stationIds:['study23_chakdwipa','study23_riverside','study23_hospital','study23_aegis','study23_global'],status:'historical',tier:'temporary-study',note:'Seasonal study locations, rounded coordinates; not permanent.'},
 legacy:{stationIds:['wbpcb25_supermarket','wbpcb25_wbpcb','wbpcb25_college','wbpcb25_police'],status:'reproducibility-only',tier:'mixed',note:'Mixed manual and report-listed legacy baseline.'}
};
scenarios.previous={...scenarios.legacy,aliasFor:'legacy'};
scenarios.official={stationIds:[],status:'unavailable',tier:'regulatory-continuous',
 note:'No dated official operational evidence and coordinates verified for a geographic baseline.'};
const descriptions={
 strict:['Regulatory continuous','Not verified','2024 name listing','No coordinates','Unknown','Unresolved',['priyambada']],
 expanded:['Particulate sensor leads','PM scope unverified','User-supplied leads','No verified coordinates','Unknown','Unresolved',
  ['dxaqms115','dxaqms111','dxaqms112','dxaqms107']],
 provisional:['Mixed report-listed instruments','Capabilities not independently verified','2025 report','Report coordinates, not surveyed',
  'Unknown','Alternative polygon only',['wbpcb25_paranchak','priyambada']],
 uncertainty:['Mixed report-listed instruments','Capabilities not independently verified','2025 report','Report coordinates, not surveyed',
  'Unknown','Paranchak legal membership unresolved',[]],
 historical:['Temporary study','Campaign sampling','2022–23 study','Rounded to 0.01 degrees','Historical','Alternative polygon only',[]],
 legacy:['Mixed manual and report-listed','Capabilities not independently verified','2025 report','Report coordinates, not surveyed',
  'Unknown','Alternative polygon only',[]]
};
for(const [id,[tier,pollutantScope,sourceVintage,coordinateConfidence,operationalConfidence,boundaryStatus,excludedOrUnresolved]] of Object.entries(descriptions)){
 Object.assign(scenarios[id],{tier,pollutantScope,sourceVintage,coordinateConfidence,operationalConfidence,
  boundaryStatus,excludedOrUnresolved,includedCount:scenarios[id].stationIds.length});
}
for(const r of records) r.inclusionScenarios=Object.keys(scenarios).filter(k=>scenarios[k].stationIds.includes(r.id));
write('data/station-registry.json',{version:'evidence-v3',sourceUrl:old.sourceUrl,records});
write('data/spatial-scenarios.json',scenarios);
write('data/network-scenarios.json',scenarios);
const browserRecords=records.map(r=>({...r,name:r.canonicalName,status:'status-unknown',
 dataset:'wbpcb2025',includeProvisional:scenarios.provisional.stationIds.includes(r.id)}));
const js='/* Generated by scripts/build-evidence-registry.cjs. */\n'+
 '(function(root,factory){const d=factory();if(typeof module==="object"&&module.exports)module.exports=d;else root.AirtraceInventory=d;})(globalThis,function(){\n'+
 'const registry='+JSON.stringify({version:'evidence-v3',sourceUrl:old.sourceUrl,records:browserRecords})+';\n'+
 'const scenarios='+JSON.stringify(scenarios)+';\n'+
 'const records=registry.records;\n'+
 'function scenarioStations(id){return (scenarios[id]?.stationIds||[]).map(id=>records.find(r=>r.id===id)).filter(r=>r&&Number.isFinite(r.lat)&&Number.isFinite(r.lng));}\n'+
 'return {sourceUrl:registry.sourceUrl,version:registry.version,records,scenarios,scenarioStations,planningStations:scenarioStations("provisional")};\n});\n';
fs.writeFileSync('station-inventory.js',js);
