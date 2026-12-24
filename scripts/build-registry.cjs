const fs=require('node:fs');
const url='https://www.wbpcb.gov.in/files/We-07-2025-07-48-23SA_EI_CC_Haldia_WBPCB_2025.pdf';
const rows=[
['bhabanipur','Bhabanipur',22.1823,87.8965,'Manual','residential',false,'Remote relative to core; coordinate needs field confirmation.'],
['bhunia','BhuniaRaichak',22.2187,88.1218,'Manual','residential',false,'Manual site; not a continuous baseline.'],
['supermarket','Supermarket',22.0721,88.1384,'Manual','residential-industrial-commercial',false,'Manual site; not a continuous baseline.'],
['wbiidc','WBIIDC',22.5477,88.3532,'Manual','industrial',false,'Remote relative to core; coordinate needs field confirmation.'],
['wbpcb','Haldia - WBPCB',22.0603,88.0465,'CAAQMS','residential-industrial',true,'Provisional match to PCB Office in section 3.2; co-located sensor row retained.'],
['wbpcb-sensor','Haldia – WBPCB',22.0603,88.0465,'CAAQMS (sensor-based)','residential-industrial',false,'Same coordinates as wbpcb; conflicting acquisition description.'],
['college','Haldia Govt. College',22.0572,88.0841,'CAAQMS (sensor-based)','industrial',true,'Named continuous in section 3.2; acquisition label differs.'],
['police','Haldia Police Station',22.0532,88.0940,'CAAQMS (sensor-based)','residential-industrial',true,'Named continuous in section 3.2; acquisition label differs.'],
['paranchak','Paranchak Sikshaniketan',22.1060,88.1276,'CAAQMS (sensor-based)','residential-commercial',true,'Named continuous in section 3.2; boundary unverified.']
];
const campaign=[
['chakdwipa','Chakdwipa High School Building',22.08,88.03,'Residential and Traffic'],
['riverside','Haldia Riverside Estates Ltd. Admin. Building',22.04,88.04,'Residential'],
['hospital','Haldia Port Hospital Terrace',22.02,88.06,'Mixed (Residential & Commercial)'],
['aegis','Hindustan Aegis Ltd. Admin. Building',22.06,88.13,'Industrial'],
['global','Global Group of Institutions Building',22.10,88.13,'Mixed (Residential & Commercial) (Upwind Station)']
];
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const records=rows.map(([key,name,lat,lng,type,zone,continuous,reason])=>({
 id:'wbpcb25_'+key,originalName:name,normalizedName:normalize(name),lat,lng,monitoringType:type,
 sourceTable:'3.1',sourcePage:'17',sourceWording:type,zone,classification:continuous?'report-described-continuous':'historical-manual-or-unresolved',
 operationalEvidence:null,operationalStatus:'unknown',coordinateVerification:'source-reported-not-surveyed',
 duplicateOf:key==='wbpcb-sensor'?'wbpcb25_wbpcb':null,boundaryMembership:'unverified',
 includeProvisional:continuous,decisionReason:reason,confidence:'source-transcribed; field status unverified',sourceUrl:url
}));
for(const r of records.slice(0,4)) r.classification='historical-manual';
for(const [i,[key,name,lat,lng,zone]] of campaign.entries()) records.push({
 id:'study23_'+key,originalName:name,normalizedName:normalize(name),lat,lng,monitoringType:'seasonal campaign',
 sourceTable:'4.1',sourcePage:i<3?'23':'24',sourceWording:zone,zone,classification:'temporary-study',
 operationalEvidence:null,operationalStatus:'unknown',coordinateVerification:'source-reported-rounded-to-0.01-degree',
 duplicateOf:null,boundaryMembership:'report-described-within-municipality',includeProvisional:false,
 decisionReason:'Seasonal campaign reference only; no permanent operation established.',
 confidence:'approximate source coordinates',sourceUrl:url
});
for(const [id,name] of [['haldia','Automatic Station at Haldia'],['mccpta','Automatic Station at MCCPTA']]) records.push({
 id:'wbpcb25_auto_'+id,originalName:name,normalizedName:normalize(name),lat:null,lng:null,
 monitoringType:'automatic',sourceTable:'section 3.2',sourcePage:'17',sourceWording:'automatic station',
 classification:'report-described-automatic',operationalEvidence:null,operationalStatus:'unknown',
 coordinateVerification:'no-unambiguous-coordinate-link',duplicateOf:null,boundaryMembership:'unverified',
 includeProvisional:false,decisionReason:'No unambiguous coordinate link in section 3.2.',confidence:'name only',sourceUrl:url
});
const scenarios={
 provisional:{id:'provisional',label:'Report-listed provisional continuous',stationIds:rows.filter(r=>r[6]).map(r=>'wbpcb25_'+r[0]),status:'provisional',note:'Section 3.2 continuous names linked to Table 3.1; no current operation verified.'},
 official:{id:'official',label:'Officially verified operational',stationIds:[],status:'unavailable',note:'No dated independent official operational evidence.'},
 historical:{id:'historical',label:'Historical research reference',stationIds:campaign.map(r=>'study23_'+r[0]),status:'historical',note:'Temporary 2022–23 study sites; not permanent stations.'},
 previous:{id:'previous',label:'Previous prototype',stationIds:['wbpcb25_supermarket','wbpcb25_wbpcb','wbpcb25_college','wbpcb25_police'],status:'reproducibility-only',note:'Previous mixed-type baseline includes manual Supermarket.'}
};
const data={version:'wbpcb-registry-v2',sourceUrl:url,records};
fs.writeFileSync('data/archive/station-registry-v2.json',JSON.stringify(data,null,2)+'\n');
fs.writeFileSync('data/network-scenarios.json',JSON.stringify(scenarios,null,2)+'\n');
const js='/* Generated by scripts/build-registry.cjs. */\n(function(root,factory){const d=factory();if(typeof module==="object" && module.exports) module.exports=d;else root.AirtraceInventory=d;})(globalThis,function(){\nconst registry='+JSON.stringify(data)+';\nconst scenarios='+JSON.stringify(scenarios)+';\nconst records=registry.records.map(r=>({...r,name:r.originalName,status:"status-unknown",dataset:"wbpcb2025"}));\nfunction scenarioStations(id){return (scenarios[id]?.stationIds || []).map(id=>records.find(r=>r.id===id)).filter(Boolean);}\nreturn {sourceUrl:registry.sourceUrl,version:registry.version,records,scenarios,scenarioStations,planningStations:scenarioStations("provisional")};\n});\n';
fs.writeFileSync('station-inventory.js',js);
