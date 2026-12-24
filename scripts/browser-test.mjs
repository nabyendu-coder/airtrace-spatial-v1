import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {serve} from './serve.mjs';
const edge=process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const dir=await fs.mkdtemp(path.join(os.tmpdir(),'airtrace-browser-'));
const server=serve(0);
await new Promise(r=>server.once('listening',r));
const url='http://127.0.0.1:'+server.address().port+'/airtrace/#/planner';
const proc=spawn(edge,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',
  '--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws, id=0;
const pending=new Map(), exceptions=[], consoleErrors=[];
const screenshotDir=process.env.AIRTRACE_SCREENSHOT_DIR;
if(screenshotDir) await fs.mkdir(screenshotDir,{recursive:true});
try {
  let port;
  for(let i=0;i<100;i++) {
    try { port=Number((await fs.readFile(path.join(dir,'DevToolsActivePort'),'utf8')).split('\n')[0]); if(port) break; } catch {}
    await sleep(100);
  }
  if(!port) throw Error('Edge did not start');
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  ws.onmessage=e=>{
    const m=JSON.parse(e.data);
    if(m.id && pending.has(m.id)) { const {resolve,reject}=pending.get(m.id); pending.delete(m.id); m.error?reject(Error(m.error.message)):resolve(m.result); }
    if(m.method==='Runtime.consoleAPICalled' && m.params.type==='error')
      consoleErrors.push(m.params.args.map(a=>a.value || a.description).join(' '));
    if(m.method==='Runtime.exceptionThrown') exceptions.push(m.params.exceptionDetails.text+': '+(m.params.exceptionDetails.exception?.description||''));
  };
  const send=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;pending.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));});
  const evaluate=async expression=>{
    const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails) throw Error(r.exceptionDetails.text);
    return r.result.value;
  };
  const capture=async name=>{
    if(!screenshotDir)return;
    const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await fs.writeFile(path.join(screenshotDir,name+'.png'),Buffer.from(shot.data,'base64'));
  };
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
  await send('Network.setBlockedURLs',{urls:['https://*']});
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url});
  for(let i=0;i<100;i++) { if(await evaluate("!!document.getElementById('plan-run')")) break; await sleep(100); }
  assert.equal(await evaluate("!!document.getElementById('plan-run')"),true,'planner initialized');
  assert.equal(await evaluate("document.getElementById('view-planner').hidden"),false);
  assert.equal(await evaluate("document.querySelector('#view-planner').classList.contains('spatial-active')"),true);
  assert.equal(await evaluate("document.querySelectorAll('.spatial-site').length"),3);
  assert.equal(await evaluate("document.getElementById('spatial-detail').innerText.includes('Selection order') && document.getElementById('spatial-detail').innerText.includes('Candidate generation source') && document.getElementById('spatial-detail').innerText.includes('Cumulative modelled weight')"),true,'selection inspector explains order, source and cumulative weight');
  assert.equal(await evaluate("document.documentElement.getAttribute('data-theme')"),'dark','dark default theme');
  assert.equal(await evaluate("document.getElementById('help-toggle').innerText.includes('Help desk')"),true,'help is labelled as a built-in FAQ, not AI');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  assert.equal(await evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"),true,'reduced motion preference reaches page');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  assert.equal(await evaluate("document.activeElement !== document.body"),true,'keyboard focus enters interactive page');
  await capture('01-desktop-planner');
  await capture('09-degraded-basemap');
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
  assert.equal(await evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),true,'laptop no horizontal overflow');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await evaluate("{let e=document.getElementById('spatial-budget');e.value='0';e.dispatchEvent(new Event('change',{bubbles:true}))}");
  await capture('02-existing-network-baseline');
  await evaluate("{let e=document.getElementById('spatial-budget');e.value='3';e.dispatchEvent(new Event('change',{bubbles:true}))}");
  await capture('03-optimized-coverage');
  await evaluate("document.querySelector('.spatial-site').click();document.getElementById('spatial-detail').scrollIntoView({block:'center'})");
  assert.equal(await evaluate("document.getElementById('spatial-detail').innerText.includes('Marginal objective gain') && document.getElementById('spatial-detail').innerText.includes('Nearest baseline')"),true,'selected zone inspector details');
  await capture('04-selected-zone-explanation');
  await evaluate("document.querySelector('#spatial-comparison')?.scrollIntoView({block:'start'})");
  await evaluate("document.getElementById('spatial-present').click()");
  assert.equal(await evaluate("document.getElementById('spatial-presentation').open"),true,
    'presentation mode opens: '+JSON.stringify({exceptions,consoleErrors,title:await evaluate("document.getElementById('spatial-presentation-title')?.textContent"),button:await evaluate("!!document.getElementById('spatial-present')")}));
  assert.equal(await evaluate("document.getElementById('spatial-presentation-title').textContent"),'The planning problem');
  for(let i=0;i<4;i++) await evaluate("document.getElementById('spatial-present-next').click()");
  assert.equal(await evaluate("document.getElementById('spatial-presentation-title').textContent"),'Greedy marginal selection');
  await capture('07-presentation-mode');
  await evaluate("document.getElementById('spatial-present-prev').click()");
  assert.equal(await evaluate("document.getElementById('spatial-presentation-title').textContent"),'Existing-network baseline','presentation back navigation');
  await evaluate("document.getElementById('spatial-present-next').click();document.getElementById('spatial-present-next').click();document.getElementById('spatial-present-next').click()");
  assert.equal(await evaluate("document.getElementById('spatial-presentation-title').textContent"),'Exhaustive finite reference');
  assert.equal(await evaluate("document.getElementById('spatial-presentation-body').innerText.replaceAll(',','').includes('518812')"),true,
    'presentation uses computed exhaustive subset count');
  await evaluate("document.getElementById('spatial-present-next').click();document.getElementById('spatial-present-next').click()");
  assert.equal(await evaluate("document.getElementById('spatial-presentation-title').textContent"),'Limitations and field-validation roadmap');
  await evaluate("document.getElementById('spatial-present-prev').click();document.getElementById('spatial-present-reset').click()");
  assert.equal(await evaluate("document.getElementById('spatial-presentation-count').textContent"),'1 / 9','demo reset restarts stepper');
  assert.equal(await evaluate("document.getElementById('spatial-budget').value"),'3','demo reset restores budget');
  await evaluate("document.getElementById('spatial-present-close').click()");
  assert.equal(await evaluate("document.getElementById('spatial-presentation').open"),false,'presentation mode closes');
  await evaluate("{let e=document.getElementById('spatial-budget');e.value='1';e.dispatchEvent(new Event('change',{bubbles:true}))}");
  assert.equal(await evaluate("document.querySelectorAll('.spatial-site').length"),1);
  await evaluate("{let e=document.getElementById('spatial-objective');e.value='balanced';e.dispatchEvent(new Event('change',{bubbles:true}))}");
  assert.equal(await evaluate("!!document.getElementById('spatial-population-share')"),true,'custom objective weight');
  await evaluate("{let e=document.getElementById('spatial-population-share');e.value='75';e.dispatchEvent(new Event('change',{bubbles:true}))}");
  await evaluate("window.__lockedSite=document.querySelector('.spatial-site').dataset.inspect");
  await evaluate("document.querySelector('[data-action=lock]').click()");
  assert.equal(await evaluate("document.querySelector('.spatial-site')?.dataset.inspect === window.__lockedSite"),true,'manual site lock');
  await evaluate("document.querySelector('[data-action=exclude]').click()");
  assert.equal(await evaluate("![...document.querySelectorAll('.spatial-site')].some(e=>e.dataset.inspect===window.__lockedSite)"),true,'excluded locked site');
  await evaluate("{let e=document.querySelector('[data-kind=station]');e.checked=false;e.dispatchEvent(new Event('change',{bubbles:true}))}");
  await evaluate("{let e=document.querySelector('[data-kind=station]');e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}))}");
  await evaluate("{let e=document.getElementById('spatial-scenario');e.value='legacy';e.dispatchEvent(new Event('change',{bubbles:true}))}");
  await evaluate("document.getElementById('spatial-reset').click();document.getElementById('spatial-compare').click()");
  assert.equal(await evaluate("!!document.querySelector('#spatial-comparison dl')"),true);
  await capture('05-method-comparison');
  await evaluate("document.getElementById('spatial-stability').click()");
  assert.equal(await evaluate("!!document.querySelector('#spatial-stability-result ul')"),true);
  assert.equal(await evaluate("document.getElementById('spatial-stability-result').innerText.includes('Radius only') && document.getElementById('spatial-stability-result').innerText.includes('Across scenarios') && document.getElementById('spatial-stability-result').innerText.includes('% selected')"),true,'factor stability, scenario comparison and frequency percentages');
  await capture('06-sensitivity-analysis');
  await evaluate("document.getElementById('lang-toggle').click()");
  assert.equal(await evaluate("document.querySelector('#spatial-workspace h2').textContent"),'স্থানিক নেটওয়ার্ক পরিকল্পনা');
  assert.equal(await evaluate("document.getElementById('help-toggle').innerText.trim()"),'সহায়তা','bilingual help desk label');
  assert.equal(await evaluate("document.getElementById('spatial-detail').innerText.includes('নির্বাচনের ক্রম') && document.getElementById('spatial-detail').innerText.includes('মাঠপর্যায়ে যাচাই প্রয়োজন')"),true,'Bengali recommendation explanation and field caveat');
  await evaluate("document.getElementById('lang-toggle').click()");
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
  await capture('08-mobile-planner');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await evaluate("{let e=document.getElementById('spatial-mode');e.value='legacy';e.dispatchEvent(new Event('change',{bubbles:true}))}");
  await evaluate("{let e=document.getElementById('plan-network');e.value='historical';e.dispatchEvent(new Event('change'))}");
  assert.equal(await evaluate("document.querySelectorAll('[data-station]').length"),5,'historical reference sites');
  await evaluate("{let e=document.getElementById('plan-network');e.value='previous';e.dispatchEvent(new Event('change'))}");
  assert.equal(await evaluate("document.querySelectorAll('[data-station]').length"),4,'previous prototype sites');
  await evaluate("{let e=document.getElementById('plan-network');e.value='provisional';e.dispatchEvent(new Event('change'))}");
  await sleep(300);
  assert.equal(await evaluate("document.querySelector('.wind-badge').classList.contains('is-fallback')"),true,'weather fallback');
  await evaluate("{let e=document.querySelector('[data-layer=stations]');e.checked=false;e.dispatchEvent(new Event('change'))}");
  assert.equal(await evaluate("document.getElementById('map').classList.contains('hide-stations')"),true);
  await evaluate("{let e=document.querySelector('[data-layer=stations]');e.checked=true;e.dispatchEvent(new Event('change'))}");
  for (const key of ['existing','proposed','gaps','newly','population','landUse']) {
    await evaluate(`{let e=document.querySelector('[data-layer=${key}]');e.checked=!e.checked;e.dispatchEvent(new Event('change'))}`);
    assert.equal(await evaluate(`document.getElementById('map').classList.contains('hide-${key}')`),
      ['existing','proposed','gaps','newly'].includes(key));
  }
  await evaluate("{let e=document.querySelector('[data-priority=distance]');e.value='60';e.dispatchEvent(new Event('change'))}");
  assert.equal(await evaluate("document.getElementById('w-distance').value"),'60');
  await evaluate("document.getElementById('scenario-run').click()");
  assert.ok(await evaluate("document.querySelectorAll('#scenario-results tbody tr').length")>=8);
  await evaluate("document.getElementById('plan-clear').click()");
  assert.equal(await evaluate("document.getElementById('w-distance').value"),'35');
  await evaluate("{let e=document.getElementById('plan-strategy');e.value='custom';e.dispatchEvent(new Event('change'))}");
  assert.equal(await evaluate("!!document.getElementById('plan-share')"),true);
  await evaluate("{let e=document.querySelector('[data-lock]');e.checked=true;e.dispatchEvent(new Event('change'))}");
  await evaluate("document.getElementById('plan-run').click()");
  assert.equal(await evaluate("document.querySelectorAll('#plan-results [data-inspect]').length")>0,true);
  await evaluate("document.querySelector('#plan-results [data-inspect]').click()");
  assert.equal(await evaluate("!!document.querySelector('.recommendation-detail')"),true);
  assert.equal(await evaluate("!document.getElementById('inspector-content').hidden"),true);
  await evaluate("document.getElementById('plan-compare').click()");
  for(let i=0;i<100;i++) { if(await evaluate("!!document.querySelector('.lab-results')")) break; await sleep(100); }
  assert.equal(await evaluate("document.querySelectorAll('#plan-results h3').length")>=2,true);
  assert.equal(await evaluate("document.querySelectorAll('.lab-bar').length"),4);
  assert.equal(await evaluate("JSON.stringify([...document.querySelectorAll('#plan-results [data-inspect]')].map(e=>e.dataset.inspect)) === JSON.stringify([...document.querySelectorAll('[data-chip-zone]')].map(e=>e.dataset.chipZone))"),true,'comparison map matches plan');
  assert.equal(await evaluate("!!document.querySelector('.leaflet-referenceGrid-pane')"),true,'offline coordinate grid');
  assert.ok(await evaluate("document.querySelectorAll('.lab-table').length")>=12);
  await evaluate("document.getElementById('lang-toggle').click()");
  assert.equal(await evaluate("document.querySelector('.lab-results h3').textContent"),'পদ্ধতি তুলনা');
  await evaluate("document.getElementById('lang-toggle').click()");
  await evaluate("{let e=document.getElementById('plan-radius');e.value='1000';e.dispatchEvent(new Event('change'))}");
  assert.equal(await evaluate("document.getElementById('plan-radius').value"),'1000');
  await evaluate("{let e=document.querySelector('[data-station]');e.checked=false;e.dispatchEvent(new Event('change'))}");
  await evaluate("document.getElementById('plan-run').click()");
  await evaluate("document.getElementById('lang-toggle').click()");
  assert.equal(await evaluate("document.documentElement.lang"),'bn');
  await evaluate("document.getElementById('lang-toggle').click();document.getElementById('reset-btn').click()");
  await evaluate("{let e=document.getElementById('location-search-input');e.value='Hatiberia';document.getElementById('location-search-form').requestSubmit()}");
  assert.equal(await evaluate("!document.getElementById('inspector-content').hidden"),true);
  await evaluate("{let e=document.getElementById('location-search-input');e.value='unknown location';document.getElementById('location-search-form').requestSubmit()}");
  await sleep(500);
  assert.equal(await evaluate("!document.getElementById('search-verdict').hidden"),true);
  for (const route of ['story','places','planner']) {
    await evaluate(`location.hash='#/${route}'`); await sleep(150);
    assert.equal(await evaluate(`document.getElementById('view-${route}').hidden`),false,'route '+route);
  }
  const paths=await evaluate("[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>e.src || e.href).filter(u=>u.startsWith(location.origin))");
  assert.ok(paths.every(p=>p.includes('/airtrace/')),'subdirectory asset paths');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
  await sleep(200);
  assert.equal(await evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),true,'mobile horizontal overflow');
  await evaluate("document.getElementById('plan-run').click()");
  assert.ok(await evaluate("document.querySelectorAll('#plan-results [data-inspect]').length")>0);
  await evaluate("document.getElementById('scenario-run').click()");
  assert.ok(await evaluate("document.querySelectorAll('#scenario-results tbody tr').length")>=8);
  assert.equal(await evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),true);
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:false});
  assert.equal(await evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"),true,'narrow mobile horizontal overflow');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
  await evaluate("document.getElementById('mobile-menu-btn').click()");
  assert.equal(await evaluate("!document.getElementById('mobile-nav').hidden"),true);
  // Controlled stale model fixture, independent of external services.
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    const originalFetch=window.fetch.bind(window);
    window.fetch=(url,...args)=>String(url).includes('api.open-meteo.com')?
      Promise.resolve(new Response(JSON.stringify({current:{time:Math.floor(Date.now()/1000)-10800,
        wind_speed_10m:12,wind_direction_10m:215}}),{headers:{'Content-Type':'application/json'}})):
      originalFetch(url,...args);
  `});
  await send('Page.reload');
  for(let i=0;i<100;i++) {
    if(await evaluate("document.querySelector('.wind-label')?.textContent.includes('Stale modelled wind')")) break;
    await sleep(100);
  }
  assert.equal(await evaluate("document.querySelector('.wind-label').textContent.includes('Stale modelled wind')"),true,'stale weather labelled');
  assert.deepEqual(exceptions,[]);
  assert.deepEqual(consoleErrors,[]);
  console.log('PASS 1440×900, 1280×720, 390×844 and 320×568: spatial explainability, presentation navigation/reset, sensitivity factors, layers, comparisons, scenarios, bilingual terminology, routes, Pages subpath, offline fallbacks and stale weather; no console errors');
} finally {
  if(ws) ws.close();
  proc.kill(); server.closeAllConnections(); server.close();
  await sleep(500);
  await fs.rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});
}
process.exit(0);
