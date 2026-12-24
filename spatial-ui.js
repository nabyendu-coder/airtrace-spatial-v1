/* Progressive spatial planning workspace. The legacy planner remains available. */
window.AirtraceSpatialUI=function(map){
 const D=window.AirtraceSpatialData,E=window.AirtraceSpatial;
 if(!D||!E) return {setLanguage(){}};
 const words={
 en:{mode:'Model',spatial:'Spatial model',legacy:'Illustrative benchmark',title:'Spatial network planner',
  notice:'Priority investigation zones require field siting verification. Geometric coverage does not establish pollution or exposure.',
  scenario:'Network evidence',provisional:'Provisional report network',uncertainty:'Including unresolved Paranchak',historical:'Historical study sites',legacyNet:'Legacy mixed inventory',strict:'Strict regulatory — unavailable',expanded:'Particulate — unavailable',
  budget:'Additional zones',radius:'Planning radius (km)',objective:'Objective',population:'Modelled population weight',geographic:'Demand-cell count',balanced:'Custom population and cell mix',populationShare:'Population weight',
  availability:'Baseline availability',layers:'Map layers',cells:'Demand cells',weight:'Population weight shading',candidates:'Candidate zones',selected:'Selected zones',stations:'Documented sites',
  gaps:'Uncovered cells',newly:'Newly covered cells',base:'Baseline-covered cells',count:'Included sites',vintage:'Source period',first:'First selection',
  verified:'Primary source listed',historicalEvidence:'Historical only',unresolved:'Unresolved',provisionalEvidence:'Provisional',unknownStatus:'Status unknown',
  run:'Run plan',reset:'Reset spatial plan',results:'Spatial plan results',before:'Baseline',after:'Proposed',delta:'Percentage-point change',newWeight:'Added modelled weight',
  mean:'Mean nearest distance',uncovered:'Uncovered cells',overlap:'Cells with overlapping coverage',steps:'Selected zones',inspect:'Inspect zone',lock:'Lock zone',exclude:'Exclude zone',unlock:'Unlock zone',include:'Include zone',
  gain:'Marginal weight',newCells:'New cells',distance:'Nearest baseline',limitations:'Limitations',field:'Check access, permission, power, safety and siting standards in the field.',
  order:'Selection order',cumulative:'Cumulative modelled weight',objectiveGain:'Marginal objective gain',candidateType:'Candidate type',candidateSource:'Candidate generation source',investigateOnly:'Priority investigation zone · field verification required',coverageRule:'Coverage rule: cell representative point within radius.',unknownRaster:'Unknown source pixels intersecting boundary',selectedFrequency:'Selection frequency in tested scenarios',bestReplacement:'Best tested replacement loss',replacementNA:'Not part of the default three-zone replacement check.',frequencyContext:'Frequency: 50 budget-3 configurations, not field-success probability. Replacement losses use the default 2 km population objective.',
  radiusStability:'Radius only',objectiveStability:'Objective only',scenarioStability:'Scenario only',withinProvisional:'Within provisional scenario',withinUncertainty:'Within boundary-uncertainty scenario',crossScenario:'Across scenarios',objectiveLoss:'Best one-for-one alternative',loss:'Objective loss from replacement',selectedPct:'selected',firstPct:'first selection',present:'Presentation mode',previous:'Previous',nextStep:'Next',close:'Close',restartDemo:'Reset demo',slide1:'The planning problem',slide2:'Evidence-graded station scenarios',slide3:'Spatial demand and candidate zones',slide4:'Existing-network baseline',slide5:'Greedy marginal selection',slide6:'Method comparison',slide7:'Exhaustive finite reference',slide8:'Sensitivity and replacement trade-offs',slide9:'Limitations and field-validation roadmap',problem:'AIRTRACE asks where additional monitoring investigation may improve spatial representation under explicit assumptions. It does not detect pollution.',benchmarkAgreement:'Exhaustive reference agreement (documented default)',methodDetails:'Method details',methodDetailsBody:'Each demand cell is covered once when its representative point is within the configured radius. Greedy recalculates marginal coverage after every selection. The exhaustive reference is exact only for its stated finite dataset, scenario, radius, budget and objective.',
  noLand:'Land-cover data not integrated. Candidate grid zones have no verified installation suitability.',
  evidence:'Evidence and assumptions',source:'WorldPop India 2020, 1 km UN-adjusted counts; modelled, not census counts.',
  boundary:'AMRUT alternative ULB polygon; legal boundary vintage unverified.',
  status:'Station operation is unknown. Report-listed instruments differ; the provisional scenario is not a uniform regulatory network.',
  compare:'Compare methods',method:'Method',baseline:'Baseline only',random:'Random mean (100 seeds)',distanceMethod:'Distance only',static:'Static weighted',greedy:'Greedy marginal',
  stability:'Explore stability',stabilityNote:'Equal-budget sets across two scenarios, five radii and five population to geographic weight mixes.',
  frequency:'Selection frequency',jaccard:'Mean pairwise Jaccard',unknown:'Unknown',warning:'Source pixels are apportioned by area; partial NoData cells contain known weight only.',
  legend:'Cell outlines: dashed outside radius · dotted newly covered · solid baseline. Squares: report sites · diamonds: selected zones.',
  available:'Available',empty:'No sites selected.',locked:'Locked',excluded:'Excluded',next:'Next alternative',error:'Plan cannot run. Check locks and budget.',
  fieldNote:'This zone is not an installation-ready coordinate.',sourceConfidence:'Grid-generated zone. Host-site evidence and installation feasibility are unknown.',reason:'Selected for the highest remaining marginal gain at this step.'},
 bn:{mode:'মডেল',spatial:'স্থানিক মডেল',legacy:'উদাহরণ বেঞ্চমার্ক',title:'স্থানিক নেটওয়ার্ক পরিকল্পনা',
  notice:'অগ্রাধিকারপ্রাপ্ত অনুসন্ধান এলাকায় মাঠপর্যায়ে স্থান যাচাই প্রয়োজন। জ্যামিতিক কভারেজ দূষণ বা এক্সপোজার নির্ধারণ করে না।',
  scenario:'নেটওয়ার্কের প্রমাণ',provisional:'প্রাথমিক প্রতিবেদনভিত্তিক নেটওয়ার্ক',uncertainty:'অনিশ্চিত পারাঞ্চকসহ',historical:'ঐতিহাসিক গবেষণা স্থান',legacyNet:'পুরোনো মিশ্র তালিকা',strict:'নিয়ন্ত্রক নেটওয়ার্ক — অনুপলব্ধ',expanded:'কণা সেন্সর — অনুপলব্ধ',
  budget:'অতিরিক্ত এলাকা',radius:'পরিকল্পনার ব্যাসার্ধ (কিমি)',objective:'লক্ষ্য',population:'মডেলভিত্তিক জনসংখ্যার ওজন',geographic:'চাহিদা সেলের সংখ্যা',balanced:'জনসংখ্যা ও সেলের নিজস্ব ওজন',populationShare:'জনসংখ্যার ওজন',
  availability:'মূল তালিকার প্রাপ্যতা',layers:'মানচিত্রের স্তর',cells:'চাহিদা সেল',weight:'জনসংখ্যার ওজনের রং',candidates:'সম্ভাব্য এলাকা',selected:'নির্বাচিত এলাকা',stations:'নথিভুক্ত স্থান',
  gaps:'আওতার বাইরের সেল',newly:'নতুন আওতাভুক্ত সেল',base:'মূল আওতাভুক্ত সেল',count:'অন্তর্ভুক্ত স্থান',vintage:'তথ্যের সময়কাল',first:'প্রথম নির্বাচন',
  verified:'প্রাথমিক উৎসে তালিকাভুক্ত',historicalEvidence:'শুধু ঐতিহাসিক',unresolved:'অমীমাংসিত',provisionalEvidence:'প্রাথমিক',unknownStatus:'কার্যক্রম অজানা',
  run:'পরিকল্পনা চালান',reset:'স্থানিক পরিকল্পনা রিসেট',results:'স্থানিক পরিকল্পনার ফল',before:'মূল তালিকা',after:'প্রস্তাবিত',delta:'শতাংশ পয়েন্ট পরিবর্তন',newWeight:'যোগ হওয়া মডেলভিত্তিক ওজন',
  mean:'নিকটতম স্থানের গড় দূরত্ব',uncovered:'আওতার বাইরের সেল',overlap:'একাধিক স্থানের আওতায় সেল',steps:'নির্বাচিত এলাকা',inspect:'এলাকা দেখুন',lock:'এলাকা লক',exclude:'এলাকা বাদ দিন',unlock:'লক খুলুন',include:'এলাকা যুক্ত করুন',
  gain:'অতিরিক্ত ওজন',newCells:'নতুন সেল',distance:'মূল স্থানের নিকটতম দূরত্ব',limitations:'সীমাবদ্ধতা',field:'মাঠে প্রবেশাধিকার, অনুমতি, বিদ্যুৎ, নিরাপত্তা ও স্থাপন মান যাচাই করুন।',
  order:'নির্বাচনের ক্রম',cumulative:'মোট মডেলভিত্তিক ওজন',objectiveGain:'লক্ষ্যের অতিরিক্ত লাভ',candidateType:'সম্ভাব্য এলাকার ধরন',candidateSource:'এলাকা তৈরির উৎস',investigateOnly:'অগ্রাধিকার অনুসন্ধান এলাকা · মাঠপর্যায়ে যাচাই প্রয়োজন',coverageRule:'কভারেজের নিয়ম: সেলের প্রতিনিধিত্বকারী বিন্দু ব্যাসার্ধের মধ্যে।',unknownRaster:'সীমানায় ছেদ করা অজানা উৎস পিক্সেল',selectedFrequency:'পরীক্ষিত পরিস্থিতিতে নির্বাচনের হার',bestReplacement:'পরীক্ষিত সেরা বিকল্পের ক্ষতি',replacementNA:'ডিফল্ট তিন-এলাকার বিকল্প পরীক্ষায় নেই।',frequencyContext:'নির্বাচনের হার ৫০টি বাজেট-৩ পরিস্থিতিতে; মাঠে সফলতার সম্ভাবনা নয়। বিকল্প ক্ষতি ডিফল্ট ২ কিমি জনসংখ্যা লক্ষ্যের।',
  radiusStability:'শুধু ব্যাসার্ধ',objectiveStability:'শুধু লক্ষ্য',scenarioStability:'শুধু পরিস্থিতি',withinProvisional:'প্রাথমিক পরিস্থিতির মধ্যে',withinUncertainty:'সীমানা-অনিশ্চয়তা পরিস্থিতির মধ্যে',crossScenario:'পরিস্থিতির মধ্যে',objectiveLoss:'একটির বদলে সেরা বিকল্প',loss:'বদলালে লক্ষ্যের ক্ষতি',selectedPct:'নির্বাচিত',firstPct:'প্রথম নির্বাচন',present:'উপস্থাপনা মোড',previous:'আগের',nextStep:'পরের',close:'বন্ধ',restartDemo:'ডেমো রিসেট',slide1:'পরিকল্পনার প্রশ্ন',slide2:'প্রমাণভিত্তিক স্টেশন পরিস্থিতি',slide3:'স্থানিক চাহিদা ও সম্ভাব্য এলাকা',slide4:'বর্তমান নেটওয়ার্কের ভিত্তি',slide5:'গ্রিডি অতিরিক্ত কভারেজ নির্বাচন',slide6:'পদ্ধতির তুলনা',slide7:'সসীম মডেলের পূর্ণ অনুসন্ধান',slide8:'সংবেদনশীলতা ও বিকল্প স্থান',slide9:'সীমাবদ্ধতা ও মাঠ যাচাইয়ের পথ',problem:'স্পষ্ট অনুমানের অধীনে কোথায় অতিরিক্ত পর্যবেক্ষণ অনুসন্ধান করলে স্থানিক প্রতিনিধিত্ব বাড়তে পারে—AIRTRACE সেই প্রশ্ন দেখে। এটি দূষণ শনাক্ত করে না।',benchmarkAgreement:'নথিভুক্ত ডিফল্টে পূর্ণ অনুসন্ধানের মিল',methodDetails:'পদ্ধতির বিবরণ',methodDetailsBody:'সেলের প্রতিনিধিত্বকারী বিন্দু নির্ধারিত ব্যাসার্ধের মধ্যে থাকলে প্রতিটি চাহিদা সেল একবার গণনা হয়। প্রতিটি নির্বাচনের পরে গ্রিডি পদ্ধতি অতিরিক্ত কভারেজ আবার গণনা করে। পূর্ণ অনুসন্ধান কেবল ঘোষিত সসীম ডেটা, পরিস্থিতি, ব্যাসার্ধ, বাজেট ও লক্ষ্যের জন্য সঠিক।',
  noLand:'ভূমি আচ্ছাদনের তথ্য যুক্ত হয়নি। গ্রিড এলাকার স্থাপনযোগ্যতা যাচাই হয়নি।',
  evidence:'প্রমাণ ও অনুমান',source:'WorldPop ভারত ২০২০, ১ কিমি জাতিসংঘ-সমন্বিত গণনা; মডেলভিত্তিক, জনগণনার ফল নয়।',
  boundary:'AMRUT বিকল্প নগর সীমানা; আইনি সীমানার সময়কাল যাচাই হয়নি।',
  status:'স্টেশনের কার্যক্রম অজানা। প্রতিবেদনের যন্ত্রগুলি ভিন্ন; এটি অভিন্ন নিয়ন্ত্রক নেটওয়ার্ক নয়।',
  compare:'পদ্ধতি তুলনা',method:'পদ্ধতি',baseline:'শুধু মূল তালিকা',random:'র‌্যান্ডম গড় (১০০ সিড)',distanceMethod:'শুধু দূরত্ব',static:'স্থির ওজন',greedy:'গ্রিডি অতিরিক্ত লাভ',
  stability:'স্থিতিশীলতা দেখুন',stabilityNote:'দুই পরিস্থিতি, পাঁচ ব্যাসার্ধ ও জনসংখ্যা-ভৌগোলিক পাঁচ ওজন মিশ্রণে সমান বাজেটের সেট।',
  frequency:'নির্বাচনের হার',jaccard:'গড় জ্যাকার্ড',unknown:'অজানা',warning:'উৎস পিক্সেল ক্ষেত্রফল অনুযায়ী ভাগ করা হয়েছে; আংশিক NoData সেলে শুধু জানা ওজন আছে।',
  legend:'ভাঙা রেখা আওতার বাইরে · বিন্দু রেখা নতুন আওতা · টানা রেখা মূল আওতা। বর্গ নথিভুক্ত স্থান · ডায়মন্ড নির্বাচিত এলাকা।',
  available:'উপলব্ধ',empty:'কোনো স্থান নির্বাচিত হয়নি।',locked:'লক করা',excluded:'বাদ দেওয়া',next:'পরবর্তী বিকল্প',error:'পরিকল্পনা সম্ভব নয়। লক ও বাজেট যাচাই করুন।',
  fieldNote:'এটি সরাসরি স্থাপনের জন্য যাচাই করা স্থান নয়।',sourceConfidence:'গ্রিড থেকে তৈরি এলাকা। আতিথ্যস্থল ও স্থাপনযোগ্যতার প্রমাণ অজানা।',reason:'এই ধাপে সর্বোচ্চ অবশিষ্ট অতিরিক্ত লাভের জন্য নির্বাচিত।'}
 };
 const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let lang='en',enabled=true,scenario='provisional',budget=3,radius=2000,objective='population',populationShare=.5;
 let excluded=new Set(),locked=new Set(),unavailable=new Set(),layers={cells:true,base:true,newly:true,gaps:true,weight:false,candidates:false,selected:true,stations:true};
 let plan=null,prepared=null,inspected=null,comparison=null,stability=null,fit=false;
 const left=document.createElement('section');left.id='spatial-workspace';left.className='planning-controls spatial-controls';
 $('planning-controls').before(left);
 const right=document.createElement('section');right.id='spatial-inspector';right.className='spatial-inspector';$('inspector-panel').prepend(right);
 const legend=document.createElement('p');legend.id='spatial-legend';legend.className='spatial-legend';document.querySelector('.map-legend').after(legend);
 const pane=map.createPane('spatialPane');pane.style.zIndex=430;
 const group=L.layerGroup().addTo(map);
 const w=()=>words[lang], fmt=(n,d=1)=>Number.isFinite(n)?n.toLocaleString(lang==='bn'?'bn-IN':'en-IN',{maximumFractionDigits:d}):'—';
 const pct=n=>Number.isFinite(n)?fmt(n*100)+'%':'—';
 const stationList=()=>D.scenarios[scenario].stationIds.map(id=>D.registry.records.find(r=>r.id===id));
 const evidenceLabel=s=>s.evidenceStatus==='historical-only'?w().historicalEvidence:
  s.evidenceStatus==='verified-primary'?w().verified:s.evidenceStatus==='unresolved'?w().unresolved:w().provisionalEvidence;
 const candidate=id=>D.candidates.find(c=>c.id===id);
 const input=()=>({units:D.units,candidates:D.candidates,stations:stationList(),radius,
  excluded:[...excluded],unavailable:[...unavailable]});
 function calculate(){
  try{
   prepared=E.prepare(input());
   plan=E.solve(prepared,{budget,objective:objective==='balanced'?{populationShare}:objective,locked:[...locked]});
   if(!inspected||!candidate(inspected)) inspected=plan.selected[0]||D.candidates[0]?.id;
  }catch(e){plan=null;prepared=null;}
  comparison=null;stability=null;
 }
 const option=(v,label,selected,disabled=false)=>'<option value="'+esc(v)+'" '+(v===selected?'selected ':'')+(disabled?'disabled':'')+'>'+esc(label)+'</option>';
 const check=(kind,id,label,checked)=>'<label class="spatial-check"><input type="checkbox" data-kind="'+kind+'" data-id="'+esc(id)+'" '+(checked?'checked':'')+'> '+esc(label)+'</label>';
 function controls(){
  const t=w();
  left.innerHTML='<label>'+t.mode+' <select id="spatial-mode">'+option('spatial',t.spatial,enabled?'spatial':'legacy')+option('legacy',t.legacy,enabled?'spatial':'legacy')+'</select></label>'+
  (enabled?'<h2>'+t.title+'</h2><p class="panel-note">'+t.notice+'</p>'+
   '<label>'+t.scenario+' <select id="spatial-scenario">'+
   ['strict','expanded','provisional','uncertainty','historical','legacyNet'].map(k=>option(k==='legacyNet'?'legacy':k,t[k],scenario,k==='strict'||k==='expanded')).join('')+'</select></label>'+
   '<p class="panel-note">'+t.count+' · '+stationList().length+' · '+t.vintage+' · '+
   (scenario==='historical'?'2022–23':'2025')+'</p>'+
   '<label>'+t.budget+' <select id="spatial-budget">'+Array.from({length:11},(_,i)=>option(String(i),fmt(i,0),String(budget))).join('')+'</select></label>'+
   '<label>'+t.radius+' <select id="spatial-radius">'+[1000,1500,2000,2500,3000].map(n=>option(String(n),fmt(n/1000),String(radius))).join('')+'</select></label>'+
   '<label>'+t.objective+' <select id="spatial-objective">'+['population','balanced','geographic'].map(k=>option(k,t[k],objective)).join('')+'</select></label>'+
   (objective==='balanced'?'<label>'+t.populationShare+' <select id="spatial-population-share">'+[0,.25,.5,.75,1].map(n=>option(String(n*100),fmt(n*100,0)+'%',String(populationShare*100))).join('')+'</select></label>':'')+
   '<details><summary>'+t.availability+'</summary>'+stationList().map(s=>check('station',s.id,s.canonicalName,!unavailable.has(s.id))).join('')+'</details>'+
   '<details><summary>'+t.layers+'</summary>'+Object.keys(layers).map(k=>check('layer',k,t[k],layers[k])).join('')+'</details>'+
   '<div class="spatial-actions"><button type="button" id="spatial-run">'+t.run+'</button><button type="button" id="spatial-reset">'+t.reset+'</button><button type="button" id="spatial-present">'+t.present+'</button></div>'+
   '<details><summary>'+t.evidence+'</summary><p>'+t.source+'</p><p>'+t.boundary+'</p><p>'+t.status+'</p><p>'+t.warning+'</p><p>'+t.noLand+'</p>'+
   '<a href="https://hub.worldpop.org/geodata/summary?id=36811" target="_blank" rel="noopener">WorldPop</a> · '+
   '<a href="'+esc(D.registry.sourceUrl)+'" target="_blank" rel="noopener">WBPCB</a> · '+
   '<a href="'+esc(D.metadata.provenance.boundary.catalogUrl)+'" target="_blank" rel="noopener">AMRUT</a>'+
   '<details><summary>'+t.stations+'</summary>'+D.registry.records.map(s=>'<p><b>'+esc(s.canonicalName)+'</b> · '+evidenceLabel(s)+' · '+t.unknownStatus+'</p>').join('')+'</details></details>':'');
 }
 function results(){
  const t=w();
  if(!enabled){right.innerHTML='';return;}
  if(!plan){right.innerHTML='<p role="alert">'+t.error+'</p>';return;}
  const b=plan.before,a=plan.after;
  const rows=[[t.before,pct(b.population)],[t.after,pct(a.population)],[t.delta,fmt((a.population-b.population)*100)+' pp'],
   [t.cells,pct(a.geographic)],
   [t.newWeight,fmt(a.coveredWeight-b.coveredWeight,0)],[t.mean,fmt(a.meanDistance/1000,2)+' km'],
   [t.uncovered,fmt(a.uncoveredUnits,0)],[t.overlap,fmt(a.overlapUnits,0)]];
  right.innerHTML='<h2>'+t.results+'</h2><dl>'+rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'+
   '<p class="panel-note">'+t.population+' · '+t.coverageRule+' '+t.warning+' '+t.unknownRaster+': '+fmt(D.metadata.nodataPixelsIntersecting,0)+'</p><h3>'+t.steps+'</h3>'+
   (plan.steps.length?plan.steps.map((s,i)=>{const f=D.sensitivity?.frequency?.[s.id],alt=D.sensitivity?.replacementAnalysis?.find(x=>x.zoneId===s.id);
    return '<article class="spatial-recommendation"><button class="spatial-site" data-inspect="'+esc(s.id)+'">'+fmt(i+1,0)+'. '+esc(s.id)+' · +'+fmt(s.newWeight,0)+'</button><p>'+t.selectedFrequency+' · '+(f?fmt(f.selectedPercent,0)+'% ('+f.selected+'/'+D.sensitivity.configurations+') · '+fmt(f.firstPercent,0)+'% '+t.firstPct:t.unknown)+'</p><p>'+t.bestReplacement+' · '+(alt?fmt(alt.objectiveLoss,0)+' '+t.loss:t.replacementNA)+'</p></article>';}).join(''):'<p>'+t.empty+'</p>')+
   '<p class="panel-note">'+t.frequencyContext+'</p>'+
   '<label>'+t.inspect+' <select id="spatial-inspect">'+D.candidates.map(c=>option(c.id,c.id,inspected)).join('')+'</select></label>'+
   '<div id="spatial-detail"></div><div class="spatial-actions"><button id="spatial-compare">'+t.compare+'</button><button id="spatial-stability">'+t.stability+'</button></div>'+
   '<div id="spatial-comparison"></div><div id="spatial-stability-result"></div><dialog id="spatial-presentation" aria-modal="true" aria-labelledby="spatial-presentation-title"><h2 id="spatial-presentation-title"></h2><p id="spatial-presentation-count"></p><div id="spatial-presentation-body" aria-live="polite"></div><details><summary>'+t.methodDetails+'</summary><p>'+t.methodDetailsBody+'</p></details><div class="spatial-actions"><button type="button" id="spatial-present-prev">'+t.previous+'</button><button type="button" id="spatial-present-next">'+t.nextStep+'</button><button type="button" id="spatial-present-reset">'+t.restartDemo+'</button><button type="button" id="spatial-present-close">'+t.close+'</button></div></dialog>';
  detail();compareView();
 }
 function detail(){
  const t=w(),el=$('spatial-detail');if(!el||!prepared)return;
  const c=candidate(inspected);if(!c){el.innerHTML='';return;}
  const step=plan.steps.find(s=>s.id===c.id),stepIndex=plan.steps.findIndex(s=>s.id===c.id),dist=AirtraceAnalysis.nearest(c,prepared.stations).distance;
  const cumulative=stepIndex<0?null:plan.before.coveredWeight+plan.steps.slice(0,stepIndex+1).reduce((a,s)=>a+(s.newWeight??0),0);
  let alternative=null;
  if(step){
   const covered=[...prepared.initial],earlier=new Set();
   for(const id of plan.selected){if(id===c.id)break;
    const i=prepared.candidates.findIndex(x=>x.id===id);earlier.add(id);
    for(const j of prepared.covers[i])covered[j]=1;
   }
   for(let i=0;i<prepared.candidates.length;i++){
    const id=prepared.candidates[i].id;if(id===c.id||earlier.has(id))continue;
    const gain=E.gain(prepared,covered,i,objective==='balanced'?{populationShare}:objective);
    if(!alternative||gain>alternative.gain)alternative={id,gain};
   }
  }
  el.innerHTML='<h3>'+esc(c.id)+'</h3><p>'+t.investigateOnly+'</p><p>'+t.distance+' · '+(Number.isFinite(dist)?fmt(dist/1000,2)+' km':t.unknown)+'</p>'+
   '<p>'+t.candidateType+' · '+esc(c.feasibility||'field-verification-required')+'</p><p>'+t.candidateSource+' · '+esc(c.generation||'grid-generated investigation zone')+'</p>'+
   (step?'<p>'+t.order+' · '+fmt(stepIndex+1,0)+'</p><p>'+t.objectiveGain+' · '+fmt(step.gain,2)+' ('+esc(String(objective==='balanced'?t.balanced:objective))+(objective==='balanced'?' · '+fmt(populationShare*100,0)+'% population share':'')+')</p><p>'+t.gain+' · '+fmt(step.newWeight,0)+' · '+t.newCells+' '+fmt(step.newIds.length,0)+'</p><p>'+t.cumulative+' · '+fmt(cumulative,0)+' ('+pct(prepared.total?cumulative/prepared.total:null)+')</p><p>'+t.overlap+' · '+fmt(step.overlap,0)+'</p><p>'+esc(step.newIds.join(', '))+'</p>'+
    '<p>'+(locked.has(c.id)?t.locked:t.reason)+'</p>'+
    (alternative?'<p>'+t.next+' · '+esc(alternative.id)+'</p>':''):'')+
   '<button data-action="lock">'+(locked.has(c.id)?t.unlock:t.lock)+'</button> '+
   '<button data-action="exclude">'+(excluded.has(c.id)?t.include:t.exclude)+'</button>'+
   '<p class="panel-note">'+t.fieldNote+' '+t.field+'</p>';
 }
 function compareView(){
  const t=w(),el=$('spatial-comparison');if(!el)return;
  if(comparison){
   el.innerHTML='<h3>'+t.compare+'</h3><p>'+t.population+'</p><dl>'+Object.entries(comparison).map(([k,v])=>
    '<div><dt>'+t[k]+'</dt><dd>'+pct(v)+'</dd></div>').join('')+'</dl>';
  }
  const se=$('spatial-stability-result');
  if(se&&stability){const labels={radiusOnly:t.radiusStability,objectiveOnly:t.objectiveStability,scenarioOnly:t.scenarioStability,withinProvisional:t.withinProvisional,withinUncertainty:t.withinUncertainty,crossScenario:t.crossScenario};
   se.innerHTML='<h3>'+t.stability+'</h3><p>'+t.stabilityNote+'</p><p>'+t.jaccard+' · '+fmt(stability.mean,3)+'</p>'+
   '<ul>'+Object.entries(stability.byFactor).map(([k,v])=>'<li>'+labels[k]+' · '+v.pairs+' pairs · '+fmt(v.meanJaccard,3)+'</li>').join('')+'</ul>'+
   '<p>'+t.frequency+' · '+t.first+'</p><ul>'+Object.entries(stability.freq).filter(([,n])=>n[0]>0).sort((a,b)=>b[1][0]-a[1][0]||a[0].localeCompare(b[0])).map(([id,n])=>'<li>'+esc(id)+' · '+n[0]+'/'+stability.configurations+' ('+fmt(n[0]/stability.configurations*100,1)+'% '+t.selectedPct+') · '+n[1]+'/'+stability.configurations+' ('+fmt(n[1]/stability.configurations*100,1)+'% '+t.firstPct+')</li>').join('')+'</ul>'+
   '<h4>'+t.objectiveLoss+'</h4><ul>'+stability.replacements.map(x=>'<li>'+esc(x.zoneId)+' → '+esc(x.alternativeId)+' · '+t.loss+' '+fmt(x.loss,0)+'</li>').join('')+'</ul>';}
 }
 function mapView(){
  group.clearLayers();if(!enabled||!plan)return;
  const baseline=new Set(),final=new Set();
  const selected=plan.selected.map(candidate);
  for(const u of D.units){
   if(AirtraceAnalysis.nearest(u,prepared.stations).distance<=radius) baseline.add(u.id);
   if(AirtraceAnalysis.nearest(u,[...prepared.stations,...selected]).distance<=radius) final.add(u.id);
  }
  if(layers.cells) for(const f of D.features){
   const u=f.properties,base=baseline.has(u.id),covered=final.has(u.id);
   if(!(base?layers.base:covered?layers.newly:layers.gaps))continue;
   const color=base?'#147f79':covered?'#277dcb':'#9b6818';
   const opacity=layers.weight&&Number.isFinite(u.estimatedPopulation)?Math.min(.8,.12+u.estimatedPopulation/12000):.35;
   L.geoJSON(f,{pane:'spatialPane',style:{color,weight:1.3,fillOpacity:opacity,dashArray:base?null:covered?'2 3':'6 4'}})
    .bindTooltip(esc(u.id)+' · '+fmt(u.estimatedPopulation,0)).addTo(group);
  }
  const marker=(p,symbol,color,click)=>{
   const el=document.createElement('span');el.textContent=symbol;el.style.color=color;
   const icon=L.divIcon({className:'spatial-map-symbol',html:el.outerHTML,iconSize:[24,24],iconAnchor:[12,12]});
   const m=L.marker([p.lat,p.lng],{pane:'spatialPane',icon,title:p.id}).bindTooltip(esc(p.id)).addTo(group);
   if(click)m.on('click',click);
  };
  if(layers.candidates) for(const c of prepared.candidates) if(!plan.selected.includes(c.id)) marker(c,'◇','#fff',()=>inspect(c.id));
  if(layers.selected) for(const c of selected){
   L.geoJSON(c.geometry,{pane:'spatialPane',style:{color:'#83d7ff',weight:2,fillOpacity:.08,dashArray:'3 3'}}).addTo(group);
   marker(c,'◆','#83d7ff',()=>inspect(c.id));
  }
  if(layers.stations) for(const s of prepared.stations) marker(s,'■','#ffe39a');
  if(!fit&&D.features.length){map.fitBounds(L.geoJSON({type:'FeatureCollection',features:D.features}).getBounds(),{padding:[12,12],animate:false});fit=true;}
 }
 function inspect(id){inspected=id;const select=$('spatial-inspect');if(select)select.value=id;detail();}
 function render(){
  $('view-planner').classList.toggle('spatial-active',enabled);
  legend.textContent=w().legend;controls();results();mapView();
 }
 function rerun(){calculate();render();}
 function reset(){scenario='provisional';budget=3;radius=2000;objective='population';excluded.clear();locked.clear();unavailable.clear();inspected=null;rerun();}
 function sensitivityAnalysis(){
  const radii=[1000,1500,2000,2500,3000],objectives=[['population','population'],['weight25',{populationShare:.25}],['balanced',{populationShare:.5}],['weight75',{populationShare:.75}],['geographic','geographic']],sets=[];
  for(const sc of ['provisional','uncertainty'])for(const r of radii)for(const [name,target] of objectives){
   const p=E.prepare({...input(),stations:D.scenarios[sc].stationIds.map(id=>D.registry.records.find(x=>x.id===id)),radius:r,unavailable:[]});
   sets.push({scenario:sc,radius:r,objective:name,selected:E.solve(p,{budget,objective:target,locked:[...locked]}).selected});
  }
  const mean=rows=>({pairs:rows.length,meanJaccard:rows.length?rows.reduce((a,[x,y])=>a+E.jaccard(x.selected,y.selected),0)/rows.length:null});
  const within=key=>{const rows=[];for(let i=0;i<sets.length;i++)for(let j=i+1;j<sets.length;j++)if(key(sets[i])===key(sets[j]))rows.push([sets[i],sets[j]]);return mean(rows);};
  const all=[];for(let i=0;i<sets.length;i++)for(let j=i+1;j<sets.length;j++)all.push([sets[i],sets[j]]);
  const factor={radiusOnly:within(s=>s.scenario+'|'+s.objective),objectiveOnly:within(s=>s.scenario+'|'+s.radius),scenarioOnly:within(s=>s.radius+'|'+s.objective),
   withinProvisional:mean(all.filter(([a,b])=>a.scenario===b.scenario&&a.scenario==='provisional')),
   withinUncertainty:mean(all.filter(([a,b])=>a.scenario===b.scenario&&a.scenario==='uncertainty')),
   crossScenario:mean(all.filter(([a,b])=>a.scenario!==b.scenario))};
  const freq=Object.fromEntries(D.candidates.map(c=>[c.id,[0,0]]));
  for(const s of sets)s.selected.forEach((id,i)=>{freq[id][0]++;if(i===0)freq[id][1]++;});
  function score(p,ids,target){const metric=E.metrics(p,ids.map(id=>p.candidates.findIndex(c=>c.id===id)));
   if(target==='population')return metric.coveredWeight;if(target==='geographic')return metric.coveredUnits;
   return target.populationShare*(p.total?metric.coveredWeight/p.total:0)+(1-target.populationShare)*(metric.geographic||0);}
  const target=objective==='balanced'?{populationShare}:objective,selectedNow=plan.selected,current=score(prepared,selectedNow,target);
  const replacements=selectedNow.map(id=>{let best={alternativeId:null,score:current};for(const c of prepared.candidates){if(selectedNow.includes(c.id))continue;
    const value=score(prepared,[...selectedNow.filter(x=>x!==id),c.id],target);
    if(value>best.score+1e-12||(Math.abs(value-best.score)<=1e-12&&c.id<(best.alternativeId||'~')))best={alternativeId:c.id,score:value};}
   return {zoneId:id,alternativeId:best.alternativeId,loss:Math.max(0,current-best.score)};});
  return {mean:mean(all).meanJaccard,configurations:sets.length,byFactor:factor,freq,replacements};
 }
 function presentationContent(){
  const t=w(),scenarioRecord=D.scenarios[scenario],titles=Array.from({length:9},(_,i)=>t['slide'+(i+1)]);
  const baseline=plan.before,selected=plan.steps,benchmark=D.benchmark;
  const comparisonMethods=[['existing',t.baseline],['random',t.random],['distance',t.distanceMethod],['static',t.static],['greedy',t.greedy]];
  const randomPlans=Array.from({length:100},(_,i)=>E.solve(prepared,{budget,objective:objective==='balanced'?{populationShare}:objective,method:'random',seed:i+1,locked:[...locked]}));
  const comparisonRows=comparisonMethods.map(([method,label])=>{let population,geographic;
   if(method==='existing'){population=plan.before.population;geographic=plan.before.geographic;}
   else if(method==='random'){population=randomPlans.reduce((a,r)=>a+(r.after.population||0),0)/100;geographic=randomPlans.reduce((a,r)=>a+(r.after.geographic||0),0)/100;}
   else{const r=method==='greedy'?plan:E.solve(prepared,{budget,objective:objective==='balanced'?{populationShare}:objective,method,locked:[...locked]});population=r.after.population;geographic=r.after.geographic;}
   return '<li>'+esc(label)+' · '+pct(population)+' population weight · '+pct(geographic)+' demand cells</li>';}).join('');
  if(!stability)stability=sensitivityAnalysis();
  const bodies=[
   '<p>'+esc(t.problem)+'</p><p>'+esc(t.scenario)+': '+esc(t[scenario==='uncertainty'?'uncertainty':scenario==='historical'?'historical':scenario==='legacy'?'legacyNet':'provisional'])+'; current operation is not established by the report listing.</p>',
   '<p>'+scenarioRecord.stationIds.length+' locations in this scenario. '+esc(t.status)+' Strict continuous and particulate scenarios remain unavailable until coordinates and evidence can support them.</p>',
   '<p>'+D.units.length+' disjoint 1 km demand cells and '+prepared.candidates.length+' separate grid-generated candidate investigation zones. '+fmt(D.metadata.knownWeightAfter,0)+' modelled WorldPop 2020 weight over the alternative study boundary; '+fmt(D.metadata.nodataPixelsIntersecting,0)+' intersecting source pixels contain NoData.</p>',
   '<p>'+fmt(baseline.coveredUnits,0)+'/'+D.units.length+' demand cells inside '+fmt(radius/1000,1)+' km of the included baseline locations ('+pct(baseline.geographic)+'); '+pct(baseline.population)+' modelled population weight. '+esc(t.coverageRule)+'</p>',
   '<ol>'+selected.map((s,i)=>'<li>'+esc(s.id)+' · '+t.order.toLowerCase()+' '+(i+1)+' · +'+fmt(s.newWeight,0)+' modelled weight · '+s.newIds.length+' new cells · '+s.overlap+' overlap cells</li>').join('')+'</ol><p>'+esc(t.investigateOnly)+'</p>',
   '<p>'+esc(t.method)+': '+esc(objective==='balanced'?t.balanced:t[objective])+'; budget '+budget+', radius '+fmt(radius/1000,1)+' km. Methods use the same baseline, candidate pool and coverage rule.</p><ul>'+comparisonRows+'</ul>',
   '<p>'+t.benchmarkAgreement+' '+esc(benchmark.config.scenario)+' · '+fmt(benchmark.config.radius/1000,1)+' km · budget '+benchmark.config.budget+' · '+esc(benchmark.config.objective)+' · '+esc(benchmark.config.dataset)+'. Exhaustive status: '+esc(benchmark.exact.status)+'; '+fmt(benchmark.exact.combinations,0)+' subsets. Greedy and exhaustive selected the same three IDs and objective gain '+fmt(benchmark.exact.gain,0)+' in that finite setup. This is not global or field optimality.</p>',
   '<p>'+t.stabilityNote+' '+(stability?esc(t.jaccard)+' · '+fmt(stability.mean,3):'')+'. '+esc(t.frequencyContext)+'</p><ul>'+selected.map(s=>{const f=stability?.freq[s.id]||[0,0],alt=stability?.replacements.find(x=>x.zoneId===s.id);return '<li>'+esc(s.id)+' · '+fmt(f[0]/stability.configurations*100,0)+'% ('+f[0]+'/'+stability.configurations+') · '+(alt?t.loss+' '+fmt(alt.loss,0):t.replacementNA)+'</li>';}).join('')+'</ul>',
   '<p>'+esc(t.boundary)+' '+esc(t.status)+' '+esc(t.fieldNote)+' '+esc(t.field)+' '+esc(t.notice)+'</p>'
  ];
  const dlg=$('spatial-presentation');if(!dlg)return;
  $('spatial-presentation-title').textContent=titles[presentationIndex];$('spatial-presentation-count').textContent=(presentationIndex+1)+' / 9';$('spatial-presentation-body').innerHTML=bodies[presentationIndex];
  $('spatial-present-prev').disabled=presentationIndex===0;$('spatial-present-next').textContent=presentationIndex===8?t.close:t.nextStep;
 }
 document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='spatial-mode'){enabled=el.value==='spatial';if(enabled)calculate();render();return;}
  if(!enabled)return;
  if(el.id==='spatial-scenario'){scenario=el.value;unavailable.clear();locked.clear();excluded.clear();rerun();}
  else if(el.id==='spatial-budget'){budget=+el.value;if(locked.size>budget)locked.clear();rerun();}
  else if(el.id==='spatial-radius'){radius=+el.value;rerun();}
  else if(el.id==='spatial-objective'){objective=el.value;rerun();}
  else if(el.id==='spatial-population-share'){populationShare=+el.value/100;rerun();}
  else if(el.id==='spatial-inspect'){inspect(el.value);}
  else if(el.dataset.kind==='station'){el.checked?unavailable.delete(el.dataset.id):unavailable.add(el.dataset.id);rerun();}
  else if(el.dataset.kind==='layer'){layers[el.dataset.id]=el.checked;mapView();}
 });
 document.addEventListener('click',e=>{
  if(!enabled)return;
  const el=e.target.closest('button');if(!el)return;
  if(el.id==='spatial-run')rerun();
  else if(el.id==='spatial-reset')reset();
  else if(el.dataset.inspect)inspect(el.dataset.inspect);
  else if(el.dataset.action&&inspected){
   if(el.dataset.action==='lock'){
    if(locked.has(inspected))locked.delete(inspected);
    else if(!excluded.has(inspected)&&locked.size<budget)locked.add(inspected);
   }else if(excluded.has(inspected))excluded.delete(inspected);
   else{excluded.add(inspected);locked.delete(inspected);}
   rerun();
  }else if(el.id==='spatial-compare'){
   comparison={baseline:plan.before.population};
   const target=objective==='balanced'?{populationShare}:objective;
   for(const m of ['distance','static','greedy']) comparison[m==='distance'?'distanceMethod':m]=E.solve(prepared,{budget,objective:target,method:m,locked:[...locked]}).after.population;
   comparison.random=Array.from({length:100},(_,i)=>E.solve(prepared,{budget,objective:target,method:'random',seed:i+1,locked:[...locked]}).after.population).reduce((a,b)=>a+b,0)/100;
   compareView();
  }else if(el.id==='spatial-stability'){
   stability=sensitivityAnalysis();compareView();
  }else if(el.id==='spatial-present'){
   presentationIndex=0;presentationContent();const dlg=$('spatial-presentation');if(dlg?.showModal)dlg.showModal();else if(dlg)dlg.setAttribute('open','');
  }else if(el.id==='spatial-present-prev'){
   presentationIndex=Math.max(0,presentationIndex-1);presentationContent();
  }else if(el.id==='spatial-present-next'){
   if(presentationIndex===8){const dlg=$('spatial-presentation');if(dlg?.close)dlg.close();else dlg?.removeAttribute('open');}
   else{presentationIndex++;presentationContent();}
  }else if(el.id==='spatial-present-reset'){
   reset();presentationIndex=0;presentationContent();const dlg=$('spatial-presentation');if(dlg?.showModal)dlg.showModal();else dlg?.setAttribute('open','');
  }else if(el.id==='spatial-present-close'){
   const dlg=$('spatial-presentation');if(dlg?.close)dlg.close();else dlg?.removeAttribute('open');
  }
 });
 function setLanguage(l){lang=l==='bn'?'bn':'en';render();}
 calculate();render();
 return {setLanguage,onShow(){fit=false;mapView();}};
};
