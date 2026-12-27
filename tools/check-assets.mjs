import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
const m=JSON.parse(readFileSync(resolve(root,'design/ASSET_MANIFEST.json'),'utf8'));
const stage=process.argv[2]||'mvp';
const stages=m.stage_order;
if (!stages.includes(stage) && stage!=='all') {
  console.error('Usage: node tools/check-assets.mjs [mvp|boss|polish|expansion|all]');
  process.exit(2);
}
const included=stage==='all'?stages:stages.slice(0,stages.indexOf(stage)+1);
let missing=0, invalid=0, found=0;
for (const a of m.assets.filter(x=>included.includes(x.stage))) {
  const f=resolve(root,a.path);
  if (!existsSync(f)) {console.log('MISSING ',a.path,a.width?(`${a.width}x${a.height}`):'');missing++;continue}
  if (a.width && a.height) {
    try {
      const b=readFileSync(f);
      const signature='89504e470d0a1a0a';
      if (b.length<33||b.subarray(0,8).toString('hex')!==signature||b.toString('ascii',12,16)!=='IHDR') throw Error('Invalid PNG');
      const w=b.readUInt32BE(16),h=b.readUInt32BE(20),color=b.readUInt8(25);
      if (w!==a.width||h!==a.height) throw Error(`size ${w}x${h}; expected ${a.width}x${a.height}`);
      if (a.alpha && color!==6 && color!==4 && !b.includes(Buffer.from('tRNS'))) throw Error('No apparent alpha channel');
    } catch(e){console.log('INVALID ',a.path,e.message);invalid++;continue}
  }
  found++;console.log('FOUND   ',a.path);
}
console.log(`\nStage: ${stage} | Found: ${found} | Missing: ${missing} | Invalid: ${invalid}`);
console.log('PNG header check only. Visual inspection, frame registration, alpha quality and licensing still required.');
process.exitCode=(missing||invalid)?1:0;
