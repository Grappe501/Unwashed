import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve('dist'),out=path.resolve('audit-output');
fs.mkdirSync(out,{recursive:true});
const {routes}=JSON.parse(fs.readFileSync(path.join(root,'route-manifest.json'),'utf8'));
const unique=new Set(routes),html=new Map(),graph=new Map(),external=new Set(),errors=[],observations=[];
const externalUses=new Map();
const counts={routes:routes.length,links:0,assets:0,fragments:0,externalLinks:0};
const bytes={html:0,maxHtml:0,css:fs.statSync(path.join(root,'style.css')).size,searchIndex:fs.statSync(path.join(root,'search-index.json')).size};
const decode=s=>s.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"');
const issue=(route,reason)=>errors.push({route,reason});
assert.equal(unique.size,routes.length);
for(const route of routes){
 const p=path.join(root,route.slice(1),'index.html');
 if(!fs.existsSync(p)){issue(route,'Missing generated file');continue;}
 const body=fs.readFileSync(p,'utf8'),size=Buffer.byteLength(body);html.set(route,body);graph.set(route,new Set());bytes.html+=size;bytes.maxHtml=Math.max(bytes.maxHtml,size);
 if((body.match(/<h1(?:\s|>)/g)||[]).length!==1)issue(route,'Expected exactly one h1');
 if(!body.includes('id="main" tabindex="-1"')||!body.includes('name="robots" content="noindex,nofollow"'))issue(route,'Missing main or review indexing lock');
 if(/data-netlify\s*=|<form[^>]+name="bill-support"|<form[^>]+method="POST"/i.test(body))issue(route,'Unexpected live submission markup');
 if(/<script[^>]+src="https?:\/\//i.test(body))issue(route,'External script');
 if(/<input\b[^>]*(?:autocomplete="(?:name|email|postal-code)"|type="email"|name="(?:email|zip|consent|adult)")/i.test(body))issue(route,'Unexpected personal-information intake control');
 if(/(?:href="\/citizens\/(?:support|privacy)\/|class="[^"]*support-form|Register (?:my )?support)/i.test(body))issue(route,'Retired signup interface referenced');
 if(/(?:registration-lab|offline-registry\.mjs|\/\.netlify\/functions\/[^"\s]*support)/i.test(body))issue(route,'Unexpected registration prototype or endpoint in generated HTML');
 const shareRoute=/^\/citizens\/share\/post-(?:[1-9]|1[0-2])\/$/.test(route);
 if(/data-published="true"/.test(body)&&!shareRoute)issue(route,'Unexpected sharing activation outside approved routes');
 if(shareRoute){
  if(!body.includes('class="primary share-post" data-published="true"')||!body.includes('class="secondary copy-post" data-published="true"')||(body.match(/data-platform="/g)||[]).length!==6||!body.includes('property="og:image"')||!body.includes('name="twitter:card"')||!body.includes('class="secondary share-image"')||!body.includes('-square.png'))issue(route,'Incomplete sharing resource');
  if(!body.includes('data-url="https://unwashed-eggs.netlify.app'+route+'"'))issue(route,'Unexpected share destination');
 }

}
for(const [route,body] of html){
 for(const [,attribute,raw] of body.matchAll(/\b(href|src)="([^"]*)"/g)){
  const value=decode(raw);if(!value)continue;
  counts[attribute==='href'?'links':'assets']++;
  let u;try{u=new URL(value,'https://audit.invalid'+route)}catch{issue(route,'Malformed URL '+value);continue;}
  if(!['https:','http:','mailto:'].includes(u.protocol)){issue(route,'Unexpected URL scheme '+u.protocol);continue;}
  if(u.origin!=='https://audit.invalid'){
   if(attribute==='href'){external.add(u.href);counts.externalLinks++;if(!externalUses.has(u.href))externalUses.set(u.href,new Set());externalUses.get(u.href).add(route);}else issue(route,'External asset prohibited: '+u.href);
   continue;
  }
  const p=decodeURIComponent(u.pathname),target=unique.has(p)?p:unique.has(p+'/')?p+'/':null;
  if(target){
   if(attribute==='href')graph.get(route).add(target);
   if(u.hash){counts.fragments++;const id=decodeURIComponent(u.hash.slice(1));if(id&&!html.get(target)?.includes('id="'+id+'"'))issue(route,'Missing fragment '+value);}
  }else{
   const file=path.resolve(root,'.'+p);
   if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())issue(route,'Missing local target '+value);
  }
 }
}
for(const forbidden of ['registration-lab','offline-registry.mjs','support-governance.mjs'])if(fs.existsSync(path.join(root,forbidden)))issue('/','Unpublished registration prototype distributed: '+forbidden);
for(const route of ['/citizens/support/','/citizens/support/thanks/','/citizens/privacy/','/legislators/review/assignment/privacy/'])if(unique.has(route)||fs.existsSync(path.join(root,route.slice(1),'index.html')))issue(route,'Retired route generated');
const reachable=new Set(['/']),queue=['/'];while(queue.length){for(const n of graph.get(queue.shift())||[])if(!reachable.has(n)){reachable.add(n);queue.push(n);}}
const unreachable=routes.filter(r=>!reachable.has(r));if(unreachable.length)observations.push({reason:'Not reachable by static links from home (may be intentionally direct-only)',routes:unreachable});
const index=JSON.parse(fs.readFileSync(path.join(root,'search-index.json'),'utf8'));const excluded=new Set(['/search/']);
if(index.length!==routes.filter(r=>!excluded.has(r)).length||index.some(r=>!unique.has(r.route)||excluded.has(r.route))||new Set(index.map(r=>r.route)).size!==index.length)issue('/search/','Index coverage or excluded routes incorrect');
const budgets={maxHtml:200000,css:100000,searchIndex:5000000};
for(const [k,max] of Object.entries(budgets))if(bytes[k]>max)issue('/','Static uncompressed size budget exceeded: '+k);
const report={commit:process.env.GITHUB_SHA||'local',scope:'All generated HTML files, local targets, fragment existence, static link reachability and search inventory. External URLs inventoried, not fetched. Size budgets are not network performance metrics.',counts:{...counts,reachable:reachable.size,searchRecords:index.length,uniqueExternal:external.size},bytes,budgets,errors,observations,external:[...external].sort(),externalUses:Object.fromEntries([...externalUses].sort(([a],[b])=>a.localeCompare(b)).map(([url,uses])=>[url,[...uses].sort()]))};
fs.writeFileSync(path.join(out,'release-inventory.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,external:undefined,externalUses:undefined},null,2));
if(errors.length)process.exitCode=1;
