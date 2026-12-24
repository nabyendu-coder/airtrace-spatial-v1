import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from './serve.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const html=await fs.readFile(path.join(root,'index.html'),'utf8');
const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1])
  .filter(x=>!x.startsWith('#') && !x.includes('://') && !x.startsWith('data:'));
refs.push('assets/atlas.svg','offline-grid.js','workspace-map.js','exact-benchmark.js',
  'data/station-registry.json','data/network-scenarios.json');
for(const css of ['style.css','vendor/leaflet/leaflet.css']) {
  const text=await fs.readFile(path.join(root,css),'utf8');
  for(const m of text.matchAll(/url\(["']?([^)"']+)["']?\)/g)) {
    if (/^(data:|https?:|#)/.test(m[1])) continue;
    refs.push(path.posix.normalize(path.posix.join(path.posix.dirname(css),m[1])));
  }
}
const server=serve(0);
await new Promise(r=>server.once('listening',r));
try {
  const base='http://127.0.0.1:'+server.address().port+'/airtrace/';
  for(const ref of ['',...new Set(refs)]) {
    const res=await fetch(new URL(ref,base));
    if(!res.ok) throw Error(ref+' returned '+res.status);
    const type=res.headers.get('content-type')||'';
    if (/\.js(?:\?|$)/.test(ref) && !type.includes('javascript')) throw Error('Wrong MIME: '+ref);
  }
  console.log('PASS local Pages-style /airtrace/ paths: '+new Set(refs).size+' assets and index');
} finally { server.closeAllConnections(); server.close(); }
