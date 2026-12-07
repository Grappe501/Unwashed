// A transport audit, never a legal/scientific verification result.
import fs from 'node:fs';
import {classifyResponse} from './source-destination.mjs';
import path from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
const inventory=JSON.parse(fs.readFileSync('audit-output/release-inventory.json','utf8'));
const graph=JSON.parse(fs.readFileSync('dist/downloads/research-graph.json','utf8'));
const sources=[...new Set(inventory.external)].sort();
const evidenceUses=new Map();
for(const n of graph.nodes)for(const raw of n.urls){let url;try{url=new URL(raw).href}catch{continue;}if(!evidenceUses.has(url))evidenceUses.set(url,[]);evidenceUses.get(url).push({id:n.id,type:n.type,title:n.title,route:n.route});}
const paperUses=JSON.parse(fs.readFileSync('website/public-resources.json','utf8')).papers;
const sourceUse=url=>({routes:inventory.externalUses[url]||[],records:evidenceUses.get(url)||[],papers:paperUses.filter(p=>p.sources.some(s=>new URL(s[1]).href===url)).map(p=>p.id)});
const priority=(url,use)=>use.records.some(n=>['statute','regulation'].includes(n.type))?'legal_crosswalk':use.papers.length?'paper_reference':use.records.length?'research_record':'other_public_reference';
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
   result:classifyResponse({url,finalUrl:r.url,status:r.status,ok:r.ok,redirected:r.redirected})};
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
for(const r of results){const use=sourceUse(r.url);r.uses=use;r.priority=priority(r.url,use);r.substantiveVerification='not_assessed_by_transport';if(r.redirected){r.redirectHostChanged=new URL(r.url).hostname!==new URL(r.finalUrl).hostname;r.redirectDowngraded=new URL(r.finalUrl).protocol!=='https:';}}
const reviewQueue=results.filter(r=>r.result!=='reachable').map(r=>({url:r.url,result:r.result,status:r.status,finalUrl:r.finalUrl||null,priority:r.priority,uses:r.uses,requiredAction:r.result==='access_block_destination'?'Access-block response is not the regulatory document; seek lawful authoritative alternative.':r.result==='destination_mismatch'?'Destination is not the cited document; retain provenance and seek replacement.':r.result==='redirect_reachable'?'Verify final document identity and scope; do not automatically replace original.':r.result==='not_found'?'Locate authoritative replacement; preserve previous source and provenance.':'Manually verify access or equivalent authoritative record; retain unresolved status if necessary.'})).sort((a,b)=>['legal_crosswalk','paper_reference','research_record','other_public_reference'].indexOf(a.priority)-['legal_crosswalk','paper_reference','research_record','other_public_reference'].indexOf(b.priority)||a.url.localeCompare(b.url));
const graphOnly=[...evidenceUses.keys()].filter(u=>!sources.includes(u)).sort().map(url=>({url,records:evidenceUses.get(url),status:'not_in_generated_html_inventory'}));
const totals={};
for(const r of results)totals[r.result]=(totals[r.result]||0)+1;
const reviewRegister=JSON.parse(fs.readFileSync('research/data/source-review-register.json','utf8'));
const reviewByUrl=new Map(reviewRegister.items.map(x=>[new URL(x.url).href,x]));
for(const item of reviewQueue){const prior=reviewByUrl.get(item.url);item.priorDisposition=prior?{id:prior.id,disposition:prior.disposition,asOf:reviewRegister.asOf}:null;}
const report={commit:process.env.GITHUB_SHA||'local',checkedAt:new Date().toISOString(),scope:'Unique external hrefs from generated HTML; anonymous GET transport only. Successful HTTP responses may be challenge pages or soft 404s. Access limits, redirects and network errors require manual review. No claim verification, license approval or source substitution is inferred.',total:results.length,totals,results,reviewQueue,graphOnly};
fs.mkdirSync('audit-output',{recursive:true});
fs.writeFileSync('audit-output/external-source-audit.json',JSON.stringify(report,null,2)+'\n');
fs.writeFileSync('audit-output/source-review-queue.json',JSON.stringify({commit:report.commit,checkedAt:report.checkedAt,scope:report.scope,reviewQueue,graphOnly},null,2)+'\n');
console.log(JSON.stringify({commit:report.commit,total:report.total,totals,reviewQueueCount:reviewQueue.length,graphOnlyCount:graphOnly.length,needsReview:results.filter(r=>!['reachable','redirect_reachable'].includes(r.result)).map(({url,status,result,error})=>({url,status,result,error}))},null,2));
if(results.length!==sources.length)throw Error('Incomplete audit inventory');
