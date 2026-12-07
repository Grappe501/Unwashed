// Static integrity gate independent of browser availability.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const expected={'research-paper-legal.pdf':'fb2202db3c023bac8fe2a02b6db7a61ab3ec906cfc7e43956b23f694a7e7ca6a','research-paper-science.pdf':'65d1c49d28e5f16fe50b8d024c4a690a3b55af588b7f219b95eec2e6d2aecd70','research-paper-economics.pdf':'0c050c606b09efd88c7edde6263e11168a9f199dffe7fa1ab15774e57d64c076','research-paper-precedents.pdf':'82e431ac3cf8a84f24688bc5634b5cb2cc12f692de59cb7f053adf8fdd8b4305','research-paper-implementation.pdf':'2f6c5eaf289ae404c45402000aa0a7a907b9c76fbf2b16d8b5c37ee07f18945c','legislative-research-packet.pdf':'062b349a9c9923297e6c6e3bc983bdc78483b3872946c9bfa1ba2d439233880d','public-fact-sheet.pdf':'a59dc8cb3ed1f8c25b46d9d17c22b2d912efef2e4e78b85b9da8298db3da17de'};
const root=path.resolve('dist'),out='audit-output';
const checks=Object.entries(expected).map(([file,sha256])=>{const actual=createHash('sha256').update(fs.readFileSync(path.join(root,'downloads',file))).digest('hex');return {file,sha256,actual,pass:actual===sha256};});
const data=JSON.parse(fs.readFileSync('website/bill-explorer.json','utf8'));
const draft=fs.readFileSync(data.draftPath,'utf8');
const law=draft.slice(draft.indexOf('SECTION 1.'),draft.indexOf('## Alternative A'));
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const provisions=data.sections.map(s=>{const start=law.indexOf(s.from),end=s.to==='## Alternative A'?law.length:law.indexOf(s.to,start+s.from.length);assert.ok(start>=0&&end>start,s.id);const html=fs.readFileSync(path.join(root,'bill',s.id,'text','index.html'),'utf8');return {id:s.id,pass:html.includes('>'+escape(law.slice(start,end).trim())+'</pre>')};});
fs.mkdirSync(out,{recursive:true});const report={commit:process.env.GITHUB_SHA||'local',checks,provisions,pass:checks.every(x=>x.pass)&&provisions.every(x=>x.pass)};fs.writeFileSync(path.join(out,'frozen-integrity.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));assert.ok(report.pass,'Frozen publication or exact provision mismatch');
