// A transport audit, never a legal/scientific verification result.
import fs from 'node:fs';
import path from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
const inventory=JSON.parse(fs.readFileSync('audit-output/release-inventory.json','utf8'));
const sources=[...new Set(inventory.external)].sort();
const byHost=new Map(),results=[];
for(const value of sources){
 const u=new URL(value);
 if(u.protocol!=='https:'){results.push({url:value,result:'not_https_or_non_web',status:null});continue;}
 if(!byHost.has(u.hostname))byHost.set(u.hostname,[]);
 byHost.get(u.hostname).push(u.href);
}
const groups=[...byHost.values()];
async function check(url){
 const start=Date.now();
 try{
  const r=await fetch(url,{redirect:'follow',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'ArkansasUnwashedEggs-source-audit/1.0 (public references only)','Accept':'text/html,application/pdf,application/json,*/*;q=0.5'}});
  const record={url,finalUrl:r.url,status:r.status,redirected:r.redirected,contentType:r.headers.get('content-type'),elapsedMs:Date.now()-start,
   result:r.ok?(r.redirected?'redirect_reachable':'reachable'):r.status===404||r.status===410?'not_found':r.status===401||r.status===403||r.status===429?'access_limited':'http_error'};
  if(r.body)await r.body.cancel().catch(()=>{});
  return record;
 }catch(e){return {url,status:null,result:'network_unverified',error:e.cause?.code||e.name,elapsedMs:Date.now()-start};}
}
// One request at a time per origin, limited concurrent hosts. No cookies,
// credentials, submissions, or retries against rate-limited services.
await Promise.all(Array.from({length:Math.min(12,groups.length)},async()=>{
 while(groups.length){
  const group=groups.shift();
  for(const url of group){results.push(await check(url));await delay(250);}
 }
}));
results.sort((a,b)=>a.url.localeCompare(b.url));
const totals={};
for(const r of results)totals[r.result]=(totals[r.result]||0)+1;
const report={commit:process.env.GITHUB_SHA||'local',checkedAt:new Date().toISOString(),scope:'Unique external hrefs from generated HTML; anonymous GET transport only. Successful HTTP responses may be challenge pages or soft 404s. Access limits, redirects and network errors require manual review. No claim verification, license approval or source substitution is inferred.',total:results.length,totals,results};
fs.mkdirSync('audit-output',{recursive:true});
fs.writeFileSync('audit-output/external-source-audit.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({commit:report.commit,total:report.total,totals,needsReview:results.filter(r=>!['reachable','redirect_reachable'].includes(r.result)).map(({url,status,result,error})=>({url,status,result,error}))},null,2));
if(results.length!==sources.length)throw Error('Incomplete audit inventory');
