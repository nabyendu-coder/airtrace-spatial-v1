import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';

const manifest=JSON.parse(await fs.readFile('release-manifest.json','utf8'));
for(const {path} of manifest.supportingReproducibilityFiles) await fs.access(path);
for(const path of manifest.generatedBenchmarkOutputs) await fs.access(path);
const files=[...manifest.publicStaticFiles,...manifest.generatedSpatialArtifacts.files];
for(const entry of files){
  if(entry.path.includes('\\')||entry.path.startsWith('/')||/^[A-Za-z]:/.test(entry.path))throw Error('Manifest path must be repository-relative: '+entry.path);
  const bytes=await fs.readFile(entry.path);
  const text=/\.(?:html|css|svg|js|json|md|txt|mjs|cjs|py)$/i.test(entry.path);
  const digest=crypto.createHash('sha256').update(text?bytes.toString('utf8').replace(/\r\n/g,'\n'):bytes).digest('hex');
  if(digest!==entry.sha256)throw Error('Release checksum mismatch: '+entry.path);
}
if(files.some(x=>x.path.startsWith('data/raw/')||x.path.startsWith('.venv/')||x.path.startsWith('.uv-cache/')||x.path.startsWith('tmp/')))
  throw Error('Local-only or temporary file appears in public artifact manifest');
const tracked=spawnSync('git',['ls-files','--','data/raw'],{encoding:'utf8'});
if(tracked.status===0&&tracked.stdout.trim())throw Error('Raw source data must stay untracked and out of the public artifact');
console.log('PASS release manifest: '+manifest.publicStaticFiles.length+' static files, '+manifest.generatedSpatialArtifacts.files.length+' checksummed spatial outputs, no raw raster tracked.');
