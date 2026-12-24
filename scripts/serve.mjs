import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
export function serve(port=8080) {
  const server=http.createServer((req,res)=>{
    let url;
    try { url=decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
    if (!url.startsWith('/airtrace/')) { res.writeHead(404).end(); return; }
    const file=path.resolve(root,url.slice('/airtrace/'.length)||'index.html');
    if (!file.startsWith(root+path.sep)) { res.writeHead(404).end(); return; }
    fs.readFile(file,(err,data)=>{
      if(err) { res.writeHead(404).end(); return; }
      res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
    });
  });
  return server.listen(port,'127.0.0.1');
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const port=Number(process.env.PORT)||8080;
  serve(port); console.log('http://127.0.0.1:'+port+'/airtrace/#/planner');
}
