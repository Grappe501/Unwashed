import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const manifest=read('shard-input/task-manifest.json');
assert.equal(manifest.commit,process.env.GITHUB_SHA);
assert.equal(manifest.hash,digest(manifest.tasks));
const expected=manifest.tasks.map(t=>t.id);
const buildHash=fs.readFileSync('browser-dist.sha256','utf8').trim().split(/\s+/)[0];
assert.match(buildHash,/^[0-9a-f]{64}$/);
assert.deepEqual([...new Set(manifest.tasks.map(t=>t.shard))].sort(),[...manifest.shards].sort());
assert.equal(new Set(expected).size,expected.length);
const actual=[],pages=[],checks=[],critical=[],observations=[];
const dirs=fs.readdirSync('shard-input',{withFileTypes:true}).filter(d=>d.isDirectory());
assert.deepEqual(dirs.map(d=>d.name).sort(),manifest.shards.map(s=>'browser-'+s).sort());
for(const dir of dirs){
 const report=read(path.join('shard-input',dir.name,'report.json'));
 const shard=dir.name.slice(8);
 const ids=manifest.tasks.filter(t=>t.shard===shard).map(t=>t.id).sort();
 assert.equal(report.buildHash,buildHash,'Build identity '+shard);
 assert.equal(report.commit,manifest.commit);assert.equal(report.manifestHash,manifest.hash);assert.equal(report.shard,shard);assert.equal(report.complete,true);
 for(const key of ['expectedTaskIds','attemptedTaskIds','completedTaskIds'])assert.deepEqual([...report[key]].sort(),ids,key+' '+shard);
 actual.push(...report.completedTaskIds);pages.push(...report.pages);checks.push(...report.checks);critical.push(...report.critical);observations.push(...report.observations);
}
assert.deepEqual(actual.sort(),expected.sort());
assert.deepEqual(pages.map(p=>'geometry:'+p.viewport.width+':'+p.route).sort(),expected.filter(id=>id.startsWith('geometry:')).sort());
const inv=read('dist/downloads/narrative-acceptance-inventory.json');
checks.push({name:'UE-077 all 42 narratives covered by full browser geometry and accessibility scan at four widths',pass:inv.narratives.length===42&&inv.narratives.every(n=>[1440,1366,390,320].every(w=>pages.some(p=>p.route===n.route&&p.viewport.width===w)))});
for(const id of expected.filter(x=>x.startsWith('analysis:'))){const [,width,route]=id.split(':');const name='UE-078 analytical narrative '+route+' '+width;assert.equal(checks.filter(c=>c.name===name).length,1,'Missing or duplicate analytical assertion '+id);}
assert.ok(checks.length>0);assert.ok(checks.every(c=>c.pass),'Failed browser checks');assert.equal(critical.length,0);
fs.mkdirSync('audit-output',{recursive:true});
fs.writeFileSync('audit-output/report.json',JSON.stringify({commit:manifest.commit,complete:true,manifestHash:manifest.hash,buildHash,pages,checks,critical,observations,completedTaskIds:actual},null,2));
console.log('Accepted '+actual.length+' tasks and '+checks.length+' checks');
