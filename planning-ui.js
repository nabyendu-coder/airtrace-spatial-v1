// Bilingual planning controls. The app supplies its existing map and simulation hooks.
window.AirtracePlanningUI = function (hooks) {
  const A = window.AirtraceAnalysis;
  const N = window.AirtraceNetwork;
  const Lab = window.AirtraceLab;
  const $ = id => document.getElementById(id);
  const copy = {
    en: {
      title:'Network planning', budget:'Additional sites', radius:'Planning radius (km)',
      strategy:'Objective', balanced:'Balanced', population:'Weighted demand first', geographic:'Demand points first',
      run:'Run greedy plan', compare:'Compare methods', inventory:'Station availability',
      candidates:'Candidate constraints', exclude:'Exclude', lock:'Lock', available:'Include in baseline',
      notice:'2025 WBPCB study locations. Coordinates are report-listed and current operation is unknown. Population and ordinal scores remain unverified. Radius is a planning assumption.',
      result:'Plan explanation', method:'Method', units:'Demand coverage', pop:'Weighted demand coverage',
      gain:'Marginal gain', added:'New demand points', overlap:'Overlapping points', noPlan:'Run a plan or add a site to inspect its contribution.',
      disclaimer:'This recommendation identifies a candidate area for additional monitoring. It does not establish local pollution levels or health exposure.',
      checklist:'Field review: confirm access, permissions, power, safety and siting standards.',
      random:'Random (100 seeded trials)', distance:'Distance only', static:'Static score', marginal:'Greedy marginal',
      mean:'Mean distance', pp:'percentage points', confidence:'Data confidence: unverified', none:'No additional useful sites.',
      quality:'Data quality', qualityText:'WBPCB report, Tables 3.1 and 4.1 · Status unknown · No measured pollution data in AIRTRACE · Six illustrative demand points with unverified weights.',
      reset:'Reset constraints', sensitivity:'Radius sensitivity', locked:'Locked', excluded:'Excluded',
      factors:'Priority contributions', nearest:'Nearest baseline distance', proxy:'New proxy population', land:'New land-use labels',
      custom:'Custom', share:'Weighted demand objective share (%)', layers:'Map layers', stations:'Inventory sites',
      points:'Candidate points', rings:'Planning rings', proposals:'Proposed sites', manual:'Current manual plan',
      scenarios:'Budget scenarios', weightSensitivity:'Objective sensitivity', errors:'errors', warnings:'warnings',
      verified:'Last verified: unknown', period:'Reference period: unknown', missing:'Missing: measured observations, population grid and verified boundary.',
      meanDistance:'Mean nearest distance', medianDistance:'Median nearest distance', landLabels:'Covered land-use labels', improvement:'Demand improvement',
      mapKey:'Candidate outline: dashed = outside radius, solid = inside. Double outline = newly covered.',
      infeasible:'Plan unavailable. Check locked sites, budget and available objective data.',
      lab:'Strategy comparison', chart:'Demand coverage', sites:'Sites', newPop:'New demand weight',
      median:'Median distance', landCount:'Land labels', redundancy:'Redundancy', overlap:'Overlap points',
      objective:'Selection objective', steps:'Marginal gains by step', randomRange:'Random ranges',
      radiusTest:'Radius sensitivity', priorityTest:'Static scoring weights', objectiveTest:'Objective weights',
      seeds:'Random trials use seeds 1–100. Values shown are means.', holdout:'Station holdout',
      holdoutOff:'Disabled. At least five documented operational stations are required. Inventory status may be unverified.',
      holdoutNote:'Geometric distance to remaining stations only. This does not validate pollution representativeness.',
      range:'Range', method:'Method', setting:'Setting', geo:'Geographic', popWeight:'Population',
      activity:'Activity', sensitivity:'Sensitivity', landWeight:'Land use', landFraction:'Land labels covered'
    },
    bn: {
      title:'নেটওয়ার্ক পরিকল্পনা', budget:'অতিরিক্ত স্থান', radius:'পরিকল্পনার ব্যাসার্ধ (কিমি)',
      strategy:'লক্ষ্য', balanced:'ভারসাম্যপূর্ণ', population:'ওজনযুক্ত চাহিদা অগ্রাধিকার', geographic:'চাহিদা পয়েন্ট অগ্রাধিকার',
      run:'গ্রিডি পরিকল্পনা চালান', compare:'পদ্ধতি তুলনা', inventory:'স্টেশনের প্রাপ্যতা',
      candidates:'সম্ভাব্য স্থানের শর্ত', exclude:'বাদ দিন', lock:'লক', available:'মূল তালিকায় রাখুন',
      notice:'WBPCB ২০২৫ প্রতিবেদনের স্থান। স্থানাঙ্ক প্রতিবেদনে দেওয়া, বর্তমান কার্যক্রম অজানা। জনসংখ্যার প্রক্সি ও স্কোর যাচাইহীন। ব্যাসার্ধ একটি অনুমান।',
      result:'পরিকল্পনার ব্যাখ্যা', method:'পদ্ধতি', units:'চাহিদা পয়েন্ট কভারেজ', pop:'ওজনযুক্ত চাহিদার কভারেজ',
      gain:'অতিরিক্ত লাভ', added:'নতুন পয়েন্ট', overlap:'ওভারল্যাপ পয়েন্ট', noPlan:'অবদান দেখতে পরিকল্পনা চালান বা একটি স্থান যোগ করুন।',
      disclaimer:'এই সুপারিশ অতিরিক্ত পর্যবেক্ষণের সম্ভাব্য এলাকা চিহ্নিত করে। এটি স্থানীয় দূষণ বা স্বাস্থ্যগত এক্সপোজার নির্ধারণ করে না।',
      checklist:'মাঠপর্যায়ে প্রবেশাধিকার, অনুমতি, বিদ্যুৎ, নিরাপত্তা ও স্থাপন মান যাচাই করুন।',
      random:'র‌্যান্ডম (১০০ নির্দিষ্ট ট্রায়াল)', distance:'শুধু দূরত্ব', static:'স্থির স্কোর', marginal:'গ্রিডি মার্জিনাল',
      mean:'গড় দূরত্ব', pp:'শতাংশ পয়েন্ট', confidence:'তথ্যের নির্ভরযোগ্যতা যাচাই করা হয়নি', none:'আর কার্যকর স্থান নেই।',
      quality:'তথ্যের মান', qualityText:'WBPCB প্রতিবেদন, সারণি ৩.১ ও ৪.১ · বর্তমান অবস্থা অজানা · AIRTRACE-এ দূষণের মাপ নেই · ছয়টি উদাহরণ পয়েন্টে যাচাইহীন ওজন।',
      reset:'শর্ত রিসেট', sensitivity:'ব্যাসার্ধ সংবেদনশীলতা', locked:'লক করা', excluded:'বাদ দেওয়া',
      factors:'অগ্রাধিকার স্কোরে অবদান', nearest:'মূল তালিকার নিকটতম দূরত্ব', proxy:'নতুন জনসংখ্যার প্রক্সি', land:'নতুন ভূমি ব্যবহারের ধরন',
      custom:'নিজস্ব', share:'ওজনযুক্ত চাহিদা লক্ষ্যের ভাগ (%)', layers:'মানচিত্রের স্তর', stations:'তালিকাভুক্ত স্থান',
      points:'সম্ভাব্য পয়েন্ট', rings:'পরিকল্পনার বৃত্ত', proposals:'প্রস্তাবিত স্থান', manual:'বর্তমান হাতে বাছা পরিকল্পনা',
      scenarios:'বাজেট পরিস্থিতি', weightSensitivity:'লক্ষ্যের সংবেদনশীলতা', errors:'ত্রুটি', warnings:'সতর্কতা',
      verified:'শেষ যাচাই অজানা', period:'তথ্যের সময়কাল অজানা', missing:'অনুপস্থিত: পর্যবেক্ষণ, জনসংখ্যার গ্রিড ও যাচাই করা সীমানা।',
      meanDistance:'নিকটতম স্থানের গড় দূরত্ব', medianDistance:'নিকটতম স্থানের মধ্যক দূরত্ব', landLabels:'আওতাভুক্ত ভূমি ব্যবহারের ধরন', improvement:'চাহিদা কভারেজের বৃদ্ধি',
      mapKey:'সম্ভাব্য পয়েন্টের ভাঙা রেখা ব্যাসার্ধের বাইরে, টানা রেখা ভিতরে। দ্বিগুণ রেখা নতুন কভারেজ বোঝায়।',
      infeasible:'পরিকল্পনা সম্ভব নয়। লক করা স্থান, বাজেট ও লক্ষ্যের তথ্য যাচাই করুন।',
      lab:'পদ্ধতি তুলনা', chart:'চাহিদা কভারেজ', sites:'স্থান', newPop:'নতুন চাহিদার ওজন',
      median:'মধ্যক দূরত্ব', landCount:'ভূমি ব্যবহারের ধরন', redundancy:'পুনরাবৃত্তি', overlap:'ওভারল্যাপ পয়েন্ট',
      objective:'নির্বাচনের লক্ষ্য', steps:'ধাপ অনুযায়ী অতিরিক্ত লাভ', randomRange:'র‌্যান্ডম ফলের পরিসর',
      radiusTest:'ব্যাসার্ধ সংবেদনশীলতা', priorityTest:'স্থির স্কোরের ওজন', objectiveTest:'লক্ষ্যের ওজন',
      seeds:'র‌্যান্ডম ট্রায়ালে ১–১০০ সিড ব্যবহৃত হয়। গড় দেখানো হয়েছে।', holdout:'স্টেশন হোল্ডআউট',
      holdoutOff:'বন্ধ রয়েছে। অন্তত পাঁচটি নথিভুক্ত চালু স্টেশন প্রয়োজন। তালিকার অবস্থা যাচাই করা নাও হতে পারে।',
      holdoutNote:'শুধু অবশিষ্ট স্টেশনের জ্যামিতিক দূরত্ব। এটি দূষণের প্রতিনিধিত্ব যাচাই করে না।',
      range:'পরিসর', method:'পদ্ধতি', setting:'সেটিং', geo:'ভৌগোলিক', popWeight:'জনসংখ্যা',
      activity:'কার্যকলাপ', sensitivity:'সংবেদনশীলতা', landWeight:'ভূমি ব্যবহার', landFraction:'আওতাভুক্ত ভূমি ব্যবহারের ভাগ'
    }
  };
  const extra={
    en:{existing:'Existing planning coverage',proposed:'Proposed planning coverage',gaps:'Uncovered demand points',
      newly:'Newly covered demand points',population:'Population proxy points',landUse:'Land-use labels',
      weights:'Static ranking weights',activity:'Industrial activity',sensitivity:'Sensitivity',scenario:'Scenario comparison',
      scenarioRun:'Compare scenarios',budgetLabel:'Budget',unavailable:'Unavailable station',manual:'Manual placement',
      optimized:'Greedy placement',reason:'Selection reason',areas:'Newly covered areas',baselineDistance:'Distance to baseline',
      contributions:'Objective contributions',confidence:'Confidence: unverified legacy inputs',
      limitations:'Limitations: point proxies and assumed radius. Field checks required.',
      noAreas:'No new demand points',weightNote:'Weights affect static ranking only. Greedy uses the objective above.',
      mapSymbols:'◇ Dashed diamond marker: outside radius. + Newly covered point. P: population proxy. L: land-use label.',
      source:'Source: WBPCB / CSIR-NEERI, Table 3.1',acquired:'Report period',unknown:'Observation period unknown',
      status:'Station status unverified',field:'Verify access, permission, power, safety and siting standards.',
      loading:'Calculating comparison…',error:'Comparison unavailable. Check constraints and data.'},
    bn:{existing:'বিদ্যমান পরিকল্পনার কভারেজ',proposed:'প্রস্তাবিত পরিকল্পনার কভারেজ',gaps:'অন্তর্ভুক্ত নয় এমন পয়েন্ট',
      newly:'নতুন আওতাভুক্ত পয়েন্ট',population:'জনসংখ্যার প্রক্সি পয়েন্ট',landUse:'ভূমি ব্যবহারের লেবেল',
      weights:'স্থির স্কোরের ওজন',activity:'শিল্প কার্যকলাপ',sensitivity:'সংবেদনশীলতা',scenario:'পরিস্থিতি তুলনা',
      scenarioRun:'পরিস্থিতি তুলনা করুন',budgetLabel:'বাজেট',unavailable:'অনুপলব্ধ স্টেশন',manual:'হাতে নির্বাচন',
      optimized:'গ্রিডি নির্বাচন',reason:'নির্বাচনের কারণ',areas:'নতুন আওতাভুক্ত এলাকা',baselineDistance:'মূল তালিকা থেকে দূরত্ব',
      contributions:'লক্ষ্যের অবদান',confidence:'নির্ভরযোগ্যতা যাচাইহীন',limitations:'পয়েন্ট প্রক্সি ও অনুমিত ব্যাসার্ধ। মাঠপর্যায়ে যাচাই প্রয়োজন।',
      noAreas:'নতুন পয়েন্ট নেই',weightNote:'ওজন শুধু স্থির স্কোরে প্রযোজ্য। গ্রিডি পদ্ধতি উপরের লক্ষ্য ব্যবহার করে।',
      mapSymbols:'◇ ভাঙা রেখা: ব্যাসার্ধের বাইরে। + নতুন আওতাভুক্ত পয়েন্ট। P: জনসংখ্যার প্রক্সি। L: ভূমি ব্যবহারের লেবেল।',
      source:'উৎস: WBPCB / CSIR-NEERI, সারণি ৩.১',acquired:'প্রতিবেদনের সময়কাল',unknown:'পর্যবেক্ষণের সময়কাল অজানা',
      status:'স্টেশনের অবস্থা যাচাইহীন',field:'প্রবেশাধিকার, অনুমতি, বিদ্যুৎ, নিরাপত্তা ও স্থাপন মান যাচাই করুন।',
      loading:'তুলনা গণনা হচ্ছে…',error:'তুলনা অনুপলব্ধ। শর্ত ও তথ্য যাচাই করুন।'}
  };
  const state = { scenario:'provisional', budget:3, radius:2000, strategy:'balanced', populationWeight:.5, unavailable:new Set(), excluded:new Set(), locked:new Set() };
  const layers={stations:true,points:true,rings:true,proposals:true,existing:true,proposed:true,gaps:true,newly:true,population:false,landUse:false};
  let lang = 'en', last = null, comparison = false, labResult=null, scenarioRows=null, comparisonJob=0;
  const words = () => copy[lang];
  const inventorySites = () => AirtraceInventory.scenarioStations(state.scenario);
  const stations = () => inventorySites().filter(s => !state.unavailable.has(s.id));
  function inputs() {
    return {stations:inventorySites(),unavailable:[...state.unavailable],candidates:CANDIDATE_ZONES,units:CANDIDATE_ZONES,
      radius:state.radius,budget:state.budget,strategy:state.strategy,populationWeight:state.populationWeight,
      locked:[...state.locked],excluded:[...state.excluded],priorityWeights:hooks.priorityWeights()};
  }
  function run(method='marginal') {
    const methods={marginal:N.greedy,static:N.staticRanking,distance:N.distanceOnly};
    return methods[method](inputs());
  }
  function refresh() {
    const w = words(), e=extra[lang];
    const openDetails=[...$('planning-controls').querySelectorAll('details')].map(d=>d.open);
    $('planning-controls').innerHTML = `
      <h2>${w.title}</h2><p class="honesty-pill">${w.notice}</p>
      <label>${lang==='en'?'Network scenario':'নেটওয়ার্ক পরিস্থিতি'} <select id="plan-network">${['provisional','historical','previous','official'].map(s=>`<option value="${s}" ${state.scenario===s?'selected':''} ${s==='official'?'disabled':''}>${({en:{provisional:'Report-listed provisional continuous',historical:'Historical campaign reference',previous:'Previous prototype (mixed types)',official:'Official operational — unavailable'},bn:{provisional:'প্রতিবেদনের সম্ভাব্য ধারাবাহিক তালিকা',historical:'ঐতিহাসিক সমীক্ষা রেফারেন্স',previous:'আগের প্রোটোটাইপ (মিশ্র ধরন)',official:'সরকারি চালু তালিকা — অনুপলব্ধ'}})[lang][s]}</option>`).join('')}</select></label>
      <p>${inventorySites().length} ${lang==='en'?'baseline locations':'মূল তালিকার স্থান'} · ${CANDIDATE_ZONES.length} ${lang==='en'?'candidates':'সম্ভাব্য স্থান'}</p>
      <label>${w.budget} <select id="plan-budget">${Array.from({length:Math.min(10,CANDIDATE_ZONES.length)},(_,i)=>`<option value="${i+1}" ${state.budget===i+1?'selected':''}>${i+1}</option>`).join('')}</select></label>
      <label>${w.radius} <select id="plan-radius">${[1000,1500,2000,2500,3000].map(r=>`<option value="${r}" ${state.radius===r?'selected':''}>${r/1000}</option>`).join('')}</select></label>
      <label>${w.strategy} <select id="plan-strategy">${['balanced','population','geographic','custom'].map(s=>`<option value="${s}" ${state.strategy===s?'selected':''}>${w[s]}</option>`).join('')}</select></label>
      ${state.strategy==='custom'?`<label>${w.share} <input id="plan-share" type="range" min="0" max="100" value="${state.populationWeight*100}"> <output id="share-value">${Math.round(state.populationWeight*100)}</output></label>`:''}
      <details><summary>${e.weights}</summary><p>${e.weightNote}</p>
      ${Object.entries(hooks.priorityWeights()).map(([k,v])=>`<label>${({distance:I18N[lang].planner.wDistance,population:w.popWeight,activity:e.activity,sensitivity:e.sensitivity})[k]}
        <input type="range" min="0" max="100" data-priority="${k}" value="${v}"><output>${v}</output></label>`).join('')}</details>
      <details><summary>${w.inventory}</summary>${inventorySites().map(s=>`<label><input type="checkbox" data-station="${s.id}" ${state.unavailable.has(s.id)?'':'checked'}> ${I18N[lang].stations[s.id].name} · ${s.status==='operational-verified' && s.statusEvidence?s.statusEvidence:e.status}</label>`).join('')}</details>
      <details><summary>${w.candidates}</summary>${CANDIDATE_ZONES.map(c=>`<div><strong>${I18N[lang].zones[c.id].short}</strong>
      <label><input type="checkbox" data-exclude="${c.id}" ${state.excluded.has(c.id)?'checked':''}> ${w.exclude}</label>
      <label><input type="checkbox" data-lock="${c.id}" ${state.locked.has(c.id)?'checked':''} ${state.excluded.has(c.id)?'disabled':''}> ${w.lock}</label></div>`).join('')}</details>
      <details><summary>${w.layers}</summary>${Object.keys(layers).map(k=>`<label><input type="checkbox" data-layer="${k}" ${layers[k]?'checked':''}> ${e[k] || w[k]}</label>`).join('')}<p>${w.mapKey}</p><p>${e.mapSymbols}</p></details>
      <div class="planning-actions"><button id="plan-run" class="recommend-btn" type="button">${w.run}</button>
      <button id="plan-compare" type="button">${w.compare}</button><button id="plan-clear" type="button">${w.reset}</button></div>
      <div id="plan-results" aria-live="polite"></div>
      <details><summary>${e.scenario}</summary><button id="scenario-run" type="button">${e.scenarioRun}</button>
      <div id="scenario-results" aria-live="polite"></div></details>
      <details><summary>${w.quality}</summary><p>${w.qualityText}</p>
      <p><a href="${AirtraceInventory.sourceUrl}" target="_blank" rel="noopener">${e.source}</a> · ${e.acquired}: ${DATASETS.wbpcb2025.referencePeriod}</p>
      <p>${e.unknown} · ${w.verified}</p><p>${w.missing}</p>
      <p>${hooks.quality.errors.length} ${w.errors} · ${hooks.quality.warnings.length} ${w.warnings}</p></details>`;
    $('planning-controls').querySelectorAll('details').forEach((d,i)=>{d.open=!!openDetails[i];});
    $('planning-controls').querySelectorAll('[data-layer]').forEach(el=>el.onchange=()=>{
      layers[el.dataset.layer]=el.checked; hooks.layers(layers);
    });
    $('planning-controls').querySelectorAll('[data-priority]').forEach(el=>{
      el.onchange=()=>{hooks.setPriority(el.dataset.priority,Number(el.value)); invalidate();};
      el.oninput=()=>{el.nextElementSibling.textContent=el.value;};
    });
    $('scenario-run').onclick=()=>{scenarioRows=buildScenarios(); renderScenarios();};
    renderScenarios();
    $('plan-network').onchange=e=>{state.scenario=e.target.value; state.unavailable.clear(); invalidate();};
    $('plan-budget').onchange = e => { state.budget=Number(e.target.value); invalidate(); };
    $('plan-radius').onchange = e => { state.radius=Number(e.target.value); invalidate(); };
    $('plan-strategy').onchange = e => { state.strategy=e.target.value; invalidate(); };
    if ($('plan-share')) {
      $('plan-share').oninput=e=>{ $('share-value').textContent=e.target.value; };
      $('plan-share').onchange=e=>{ state.populationWeight=Number(e.target.value)/100; invalidate(); };
    }
    $('planning-controls').querySelectorAll('[data-station],[data-exclude],[data-lock]').forEach(el => {
      el.onchange = () => {
        const key = el.dataset.station ? 'station' : el.dataset.exclude ? 'exclude' : 'lock';
        const id = el.dataset[key];
        const set = key==='station'?state.unavailable:key==='exclude'?state.excluded:state.locked;
        const add = key==='station'?!el.checked:el.checked;
        add ? set.add(id) : set.delete(id);
        if (key==='exclude' && add) state.locked.delete(id);
        invalidate();
      };
    });
    $('plan-run').onclick = () => { comparisonJob++; comparison=false; const result=run();
      if (result.feasible) hooks.apply(result.selected.map(s=>s.id)); last=result; refresh(); hooks.refreshInspector(); };
    $('plan-compare').onclick = () => {
      const job=++comparisonJob, input=inputs(), p=input.priorityWeights;
      comparison=false; last=null;
      $('plan-results').textContent=e.loading;
      $('plan-compare').disabled=true;
      setTimeout(()=>{
        if (job!==comparisonJob) return;
        try {
          const plan=N.greedy(input);
          const result=Lab.runLab(input,{radii:[state.radius*.5,state.radius*.75,state.radius,state.radius*1.25,state.radius*1.5],
            objectives:[N.strategyWeights('geographic'),N.strategyWeights('balanced'),N.strategyWeights('population'),
              ...Lab.weightPerturbations(N.strategyWeights(state.strategy,state.populationWeight))],
            priorities:[p,{distance:70,population:10,activity:10,sensitivity:10},
              {distance:10,population:70,activity:10,sensitivity:10}]});
          if (plan.feasible) hooks.apply(plan.selected.map(s=>s.id));
          last=plan; labResult=result; comparison=true; refresh(); hooks.refreshInspector();
        } catch (error) {
          $('plan-results').textContent=e.error;
          $('plan-compare').disabled=false;
          console.error('AIRTRACE comparison failed',error);
        }
      },30);
    };
    $('plan-clear').onclick = () => { state.unavailable.clear(); state.excluded.clear(); state.locked.clear();
      state.scenario='provisional'; state.budget=3; state.radius=2000; state.strategy='balanced'; state.populationWeight=.5;
      hooks.resetPriority(); invalidate(); };
    renderResults();
  }
  function invalidate() { comparisonJob++; last=null; comparison=false; labResult=null; scenarioRows=null; hooks.changed(); refresh(); }
  function renderResults() {
    const w=words(), el=$('plan-results');
    if (!last) { el.innerHTML=`<p>${w.noPlan}</p>`; return; }
    if (!last.feasible) { el.innerHTML=`<p>${w.infeasible}</p>`; return; }
    const pct = x => x===null?'—':(100*x).toFixed(1)+'%';
    const e=extra[lang];
    const entries = last.selected.map(s=>{
      const labels=I18N[lang].planner;
      const names={distance:labels.wDistance,population:labels.wPopulation,activity:e.activity,sensitivity:e.sensitivity};
      const nearestBase=A.nearest(s.candidate,stations()).distance;
      const areaNames=s.newIds.map(id=>I18N[lang].zones[id]?.short || id).join(', ') || e.noAreas;
      const objectiveNames={geographic:w.geo,population:w.popWeight,landUse:w.landWeight};
      return `<li><button type="button" data-inspect="${s.id}">${I18N[lang].zones[s.id].short}</button>
      · ${w.gain} ${(100*s.gain).toFixed(1)} ${w.pp} · ${w.overlap} ${s.overlapUnits}
      <details><summary>${e.reason} · ${w.factors}</summary>
      <p>${s.locked?e.manual:(lang==='bn'?'অবশিষ্ট স্থানগুলির মধ্যে সর্বোচ্চ অতিরিক্ত লাভ।':'Highest marginal gain among remaining eligible sites.')}</p>
      <p>${e.areas} · ${areaNames}</p>
      <p>${e.baselineDistance} · ${Number.isFinite(nearestBase)?(nearestBase/1000).toFixed(2)+' km':'—'}</p>
      <p>${w.proxy} · ${s.newPopulation===null?'—':s.newPopulation} · ${w.land} ${s.newLandUses.length}</p>
      <p>${e.contributions}</p><ul>${Object.entries(s.marginalContributions).map(([k,v])=>`<li>${objectiveNames[k]} · ${(v*100).toFixed(1)} pp</li>`).join('')}</ul>
      <p>${w.factors} · ${w.static}</p><ul>${Object.entries(s.indicators).map(([k,v])=>`<li>${names[k]}: ${(v*100).toFixed(1)}</li>`).join('')}</ul>
      <p>${e.confidence} · ${e.limitations}</p><p>${e.field}</p></details></li>`;
    }).join('');
    const km=x=>x===null?'—':(x/1000).toFixed(2)+' km';
    el.innerHTML=`<h3>${w.result}</h3><p>${w.units} ${pct(last.initial.fraction)} → ${pct(last.final.fraction)}<br>
      ${w.improvement} +${A.percentagePoints(last.initial.fraction,last.final.fraction).toFixed(1)} ${w.pp}<br>
      ${w.pop} ${pct(last.initial.popFraction)} → ${pct(last.final.popFraction)}<br>
      ${w.meanDistance} ${km(last.initial.meanDistance)} → ${km(last.final.meanDistance)}<br>
      ${w.medianDistance} ${km(last.initial.medianDistance)} → ${km(last.final.medianDistance)}<br>
      ${w.landLabels} ${last.initial.landUses.length} → ${last.final.landUses.length}</p>
      <ol>${entries}</ol><p>${w.confidence}</p><p>${w.disclaimer}</p><p>${w.checklist}</p>`;
    if (!entries) el.innerHTML+=`<p>${w.none}</p>`;
    el.querySelectorAll('[data-inspect]').forEach(b=>b.onclick=()=>hooks.inspect(b.dataset.inspect));
    if (comparison && labResult) el.insertAdjacentHTML('beforeend',renderLab(labResult));
  }
  function recommendationHTML(id) {
    const s=last?.selected.find(x=>x.id===id);
    if (!s || !last.feasible) return '';
    const w=words(), e=extra[lang], p=I18N[lang].planner;
    const nearest=A.nearest(s.candidate,stations()).distance;
    const names={distance:p.wDistance,population:p.wPopulation,activity:e.activity,sensitivity:e.sensitivity};
    const areas=s.newIds.map(key=>I18N[lang].zones[key]?.short || key).join(', ') || e.noAreas;
    const objectiveNames={geographic:w.geo,population:w.popWeight,landUse:w.landWeight};
    return `<section class="detail-section recommendation-detail"><h3>${w.result} · ${s.order}</h3>
      <p><strong>${e.reason}</strong> · ${s.locked?e.manual:(lang==='bn'?'সর্বোচ্চ অতিরিক্ত লাভ।':'Highest remaining marginal gain.')}</p>
      <p>${w.gain} · ${(s.gain*100).toFixed(1)} ${w.pp}</p>
      <p>${e.areas} · ${areas}</p>
      <p>${e.baselineDistance} · ${Number.isFinite(nearest)?(nearest/1000).toFixed(2)+' km':'—'}</p>
      <p>${w.overlap} · ${s.overlapUnits}</p>
      <p>${e.contributions}</p><ul>${Object.entries(s.marginalContributions).map(([k,v])=>`<li>${objectiveNames[k]} · ${(v*100).toFixed(1)} pp</li>`).join('')}</ul>
      <p>${w.factors}</p><ul>${Object.entries(s.indicators).map(([k,v])=>`<li>${names[k]} · ${(v*100).toFixed(1)}</li>`).join('')}</ul>
      <p>${e.confidence} · ${e.limitations}</p><p>${e.field}</p><p>${w.disclaimer}</p></section>`;
  }
  function buildScenarios() {
    const input=inputs(), e=extra[lang], rows=[];
    const add=(label,config,manual=false)=>{
      const result=N.greedy(config);
      rows.push({label,feasible:result.feasible,coverage:result.final.fraction,
        pop:result.final.popFraction,sites:result.selected.length});
    };
    for (const budget of [...new Set([1,3,5].map(b=>Math.min(b,CANDIDATE_ZONES.length)))])
      add(e.budgetLabel+' '+budget,{...input,budget});
    for (const strategy of ['geographic','balanced','population'])
      add(words()[strategy],{...input,strategy,objectiveWeights:undefined});
    for (const station of stations())
      add(e.unavailable+' · '+I18N[lang].stations[station.id].name,{...input,unavailable:[...input.unavailable,station.id]});
    const manual=hooks.selected();
    add(e.manual,{...input,locked:manual,excluded:[...input.excluded,...input.candidates.filter(c=>!manual.includes(c.id)).map(c=>c.id)],budget:manual.length},true);
    add(e.optimized+' · '+e.budgetLabel+' '+manual.length,{...input,locked:[],budget:manual.length});
    return rows;
  }
  function renderScenarios() {
    const el=$('scenario-results');
    if (!el || !scenarioRows) return;
    const w=words(), e=extra[lang], pct=x=>Number.isFinite(x)?(100*x).toFixed(1)+'%':'—';
    el.innerHTML=`<div class="lab-scroll"><table class="lab-table"><thead><tr><th>${w.setting}</th><th>${w.sites}</th>
      <th>${w.units}</th><th>${w.pop}</th></tr></thead><tbody>${scenarioRows.map(r=>`<tr><th>${r.label}</th>
      <td>${r.feasible?r.sites:'—'}</td><td>${r.feasible?pct(r.coverage):'—'}</td><td>${r.feasible?pct(r.pop):'—'}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function renderLab(lab) {
    const w=words(), names={random:w.random,distance:w.distance,static:w.static,greedy:w.marginal};
    const pct=x=>Number.isFinite(x)?(100*x).toFixed(1)+'%':'—';
    const number=(x,scale=1)=>Number.isFinite(x)?(x*scale).toFixed(1):'—';
    const get=(e,m,k)=>m==='random'?e.random.summary[k].mean:e.deterministic[m].metrics?.[k];
    const cols=[['selectedSites',w.sites,1],['geographicCoverage',w.chart,100],
      ['populationCoverage',w.pop,100],['newPopulation',w.newPop,1],['meanDistance',w.mean,.001],
      ['medianDistance',w.median,.001],['landUseCount',w.landCount,1],['landUseFraction',w.landFraction,100],
      ['overlapUnits',w.overlap,1],['redundancyFraction',w.redundancy,100]];
    const table=(e)=>`<div class="lab-scroll"><table class="lab-table"><thead><tr><th>${w.method}</th>
      ${cols.map(([,label])=>`<th>${label}</th>`).join('')}</tr></thead><tbody>
      ${Lab.methods.map(m=>`<tr><th>${names[m]}</th>${cols.map(([k,,scale])=>`<td>${number(get(e,m,k),scale)}${scale===100?'%':scale===.001?' km':''}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>`;
    const bars=Lab.methods.map(m=>{
      const v=get(lab.base,m,'geographicCoverage');
      return `<div class="lab-bar"><span>${names[m]}</span>${Number.isFinite(v)?`<meter min="0" max="1" value="${v}" aria-label="${names[m]}"></meter>`:''}<b>${pct(v)}</b></div>`;
    }).join('');
    const steps=Lab.methods.map(m=>{
      const data=m==='random'?lab.base.random.steps:lab.base.deterministic[m].steps;
      const objective=m==='random'?lab.base.random.objectiveAfter.mean:lab.base.deterministic[m].selectionObjective?.after;
      return `<p><strong>${names[m]}</strong> · ${w.objective} ${pct(objective)}<br>
        ${data.map((s,i)=>`${i+1}. ${m==='random'?number(s.gain.mean,100):number(s.gain,100)} ${w.pp}`).join(' · ')}</p>`;
    }).join('');
    const ranges=cols.map(([k,label,scale])=>{
      const s=lab.base.random.summary[k];
      return `<li>${label} · ${number(s.min,scale)}–${number(s.max,scale)} (n=${s.n})</li>`;
    }).join('');
    const sensitivities=[['radius',w.radiusTest],['priority',w.priorityTest],['objective',w.objectiveTest]].map(([key,label])=>
      `<details><summary>${label}</summary>${lab.sensitivity[key].map(({result,stability,...setting})=>
        `<p><strong>${setting.radius!==undefined?setting.radius+' m':Object.entries(Object.values(setting)[0])
          .map(([k,v])=>`${({distance:wDistance(),population:w.popWeight,activity:w.activity,sensitivity:w.sensitivity,geographic:w.geo,landUse:w.landWeight})[k] || k} ${v}`).join(' · ')}</strong></p>`+
        `<p>Jaccard · ${names.greedy}: ${number(stability.greedy)} · ${names.static}: ${number(stability.static)}</p>`+table(result)).join('')}</details>`).join('');
    function wDistance() { return I18N[lang].planner.wDistance; }
    const h=lab.holdout;
    const exact=AirtraceExact.solve(inputs(),5000), greedy=lab.base.deterministic.greedy;
    const gap=AirtraceExact.gap(exact,greedy.selectionObjective?.after);
    const stability=[1000,1500,2000,2500,3000].map(radius=>N.greedy({...inputs(),radius}).selected.map(s=>s.id));
    const variants=[...stability,...Lab.weightPerturbations(N.strategyWeights(state.strategy,state.populationWeight))
      .map(objectiveWeights=>N.greedy({...inputs(),objectiveWeights}).selected.map(s=>s.id))];
    const similarity=variants.reduce((n,ids)=>n+Lab.jaccard(greedy.ids || [],ids),0)/variants.length;
    const firstMatches=variants.filter(ids=>ids[0]===greedy.ids?.[0]).length;
    const audit=lang==='en'?'Area coverage unavailable. Percentages count six illustrative demand points or their unverified weights. Geometric coverage does not establish pollutant representativeness.':'এলাকার কভারেজ অনুপলব্ধ। শতাংশ ছয়টি উদাহরণ পয়েন্ট বা তাদের যাচাইহীন ওজনের উপর ভিত্তি করে। জ্যামিতিক কভারেজ দূষণের প্রতিনিধিত্ব প্রমাণ করে না।';
    const benchmark=exact.status==='exact'?`<p>${lang==='en'?'Exact objective / greedy gap':'সঠিক লক্ষ্য / গ্রিডি ব্যবধান'} · ${pct(exact.value)} / ${gap===null?'—':number(gap)+'%'}</p>`:`<p>${lang==='en'?'Exact benchmark unavailable':'সঠিক তুলনা অনুপলব্ধ'}</p>`;
    return `<section class="lab-results"><h3>${w.lab}</h3><p>${w.seeds}</p>
      <p>${audit}</p><p>${lang==='en'?'Demand points':'চাহিদা পয়েন্ট'}: ${last.final.covered}/${last.final.total} · ${lang==='en'?'Weight':'ওজন'}: ${last.final.popCovered}/${last.final.popTotal} · ${lang==='en'?'Uncovered':'অনাবৃত'}: ${last.final.total-last.final.covered}</p>
      ${benchmark}<details><summary>${lang==='en'?'Sensitivity and source':'সংবেদনশীলতা ও উৎস'}</summary><p>Jaccard: ${similarity.toFixed(2)} · ${lang==='en'?'First site matches':'প্রথম স্থান মেলে'} ${firstMatches}/${variants.length}</p><a href="${AirtraceInventory.sourceUrl}" target="_blank" rel="noopener">WBPCB PDF</a></details>
      <h4>${w.chart}</h4>${bars}${table(lab.base)}
      <details><summary>${w.randomRange}</summary><ul>${ranges}</ul></details>
      <details><summary>${w.steps}</summary>${steps}</details>
      ${sensitivities}<details><summary>${w.holdout}</summary><p>${h.enabled?w.holdoutNote:w.holdoutOff}</p>
      ${h.enabled?`<ul>${h.rows.map(r=>`<li>${r.id} · ${number(r.nearestRemaining,.001)} km</li>`).join('')}</ul>`:''}</details></section>`;
  }
  hooks.layers(layers);
  return { state, stations, inventory:inventorySites, refresh, recommendationHTML, reset() { $('plan-clear').click(); }, clearResult() {
    comparisonJob++; scenarioRows=null;
    const scenario=$('scenario-results'); if (scenario) scenario.innerHTML='';
    if (last || comparison || labResult) { last=null; comparison=false; labResult=null;
      const el=$('plan-results'); if(el) el.innerHTML=''; }
    const btn=$('plan-compare'); if (btn) btn.disabled=false;
  },
    setLanguage(l) { lang=l; if (scenarioRows) scenarioRows=buildScenarios(); refresh(); } };
};
