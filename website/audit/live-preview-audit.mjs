// Read-only smoke test for an immutable Netlify preview; no production requests or writes.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const origin=String(process.env.LIVE_AUDIT_URL||'').replace(/\/$/,'');
const revision=process.env.LIVE_AUDIT_REVISION||'';
const baseline=process.env.LIVE_AUDIT_BASELINE==='true';
const knownBaseline='https://6b164671e2231115c3d7cdae--unwashed-eggs.netlify.app';
if(!/^https:\/\/[a-f0-9]{24}--unwashed-eggs\.netlify\.app$/.test(origin)||! /^[a-f0-9]{40}$/.test(revision))throw Error('Immutable preview URL and exact SHA required');
if(baseline&&(origin!==knownBaseline||revision!=='50ca75b0b99588dab47f9f6c5e9cd3cc53b6377d'))throw Error('Unrecognized pre-manifest baseline');
const report={origin,expectedRevision:revision,ciRevision:process.env.GITHUB_SHA||null,scope:'Read-only Chromium smoke, single navigation per route in shared browser context; not field Core Web Vitals, security certification or human accessibility.',revisionBinding:baseline?'Pinned baseline verified separately by Netlify deploy metadata':'Generated route manifest exact SHA required',checks:[],pages:[],externalRequests:[],nonReadRequests:[],runtimeErrors:[],requestFailures:[],consoleSecurityErrors:[]};
const check=(name,pass,detail)=>report.checks.push({name,pass:Boolean(pass),detail});
let browser;
try{
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const manifestResponse=await context.request.get(origin+'/route-manifest.json',{maxRedirects:0,timeout:15000});
 const manifest=await manifestResponse.json();
 check('Revision binding',manifestResponse.ok()&&(baseline?manifest.routes.length===668:manifest.revision===revision),{actualRevision:manifest.revision||null,routes:manifest.routes.length});
 // Exact CI reference for the frozen candidate; other revisions only verify their own manifest.
 const candidates=['UE-060_CANDIDATE.json','UE-059_CANDIDATE.json','UE-056_CANDIDATE.json','UE-047_CANDIDATE.json'].map(file=>JSON.parse(fs.readFileSync('website/audit/'+file,'utf8')));
 const candidate=candidates.find(c=>c.revision===revision)||candidates[0];
 if(revision===candidate.revision&&origin!==candidate.immutableUrl)throw Error('Frozen candidate immutable URL mismatch');
 const expectedFiles=['research-paper-legal.pdf','research-paper-science.pdf','research-paper-economics.pdf','research-paper-precedents.pdf','research-paper-implementation.pdf','legislative-research-packet.pdf','public-fact-sheet.pdf'];
 const pr=await context.request.get(origin+'/downloads/publication-manifest.json',{maxRedirects:0,timeout:15000});
 if(!pr.ok())throw Error('Publication manifest HTTP '+pr.status());
 const pm=await pr.json();
 const files=Array.isArray(pm.documents)?pm.documents:[];
 check('Publication manifest inventory',files.length===expectedFiles.length&&new Set(files.map(d=>d.file)).size===expectedFiles.length&&expectedFiles.every(f=>files.some(d=>d.file===f)),{edition:pm.edition,files:files.map(d=>d.file)});
 report.publicationComparison=revision===candidate.revision?'CI manifest plus live byte checks':'Live manifest and byte checks only; separate CI comparison required';
 if(revision===candidate.revision){
  check('Candidate publication edition',pm.edition===candidate.publication.edition,pm.edition);
  check('Candidate publication manifest matches CI',files.length===expectedFiles.length&&candidate.publication.documents.every(d=>files.some(f=>f.file===d.file&&f.sha256===d.sha256&&f.bytes===d.bytes)),{ciArtifact:candidate.publication.artifactId});
 }
 for(const file of expectedFiles){
  const d=files.find(x=>x.file===file);
  const res=await context.request.get(origin+'/downloads/'+file,{maxRedirects:0,timeout:15000});
  const bytes=await res.body(),hash=createHash('sha256').update(bytes).digest('hex');
  check('Deployed PDF '+file,res.ok()&&res.headers()['content-type']?.toLowerCase().includes('application/pdf')&&bytes.subarray(0,5).toString()==='%PDF-'&&d?.sha256===hash&&d?.bytes===bytes.length,{status:res.status(),bytes:bytes.length,sha256:hash});
 }
 const routes=['/','/research/','/safety/science/','/legislators/','/citizens/','/search/?q=refrigeration','/economics/calculator/','/research/discovery/explore/?record=CL-06','/economics/intelligence/evidence/budget/'];
 if(revision===candidate.revision&&candidate.schemaVersion==='1.1')routes.push('/legislators/legal/findings/repackaging/','/safety/appraisal/washing/','/research/discovery/sources/','/economics/intelligence/evidence/production-value/');
 const policy={"default-src":["'self'"],"script-src":["'self'"],"connect-src":["'self'"],"font-src":["'self'"],"object-src":["'none'"],"base-uri":["'none'"],"frame-ancestors":["'none'"],"form-action":["'none'"],"img-src":["'self'","data:","blob:"],"style-src":["'self'","'unsafe-inline'"]};
 for(const route of routes){
  const p=await context.newPage();const requests=[];const started=Date.now();
  p.on('request',q=>{const u=q.url();if(!u.startsWith(origin+'/')&&!u.startsWith('data:')&&!u.startsWith('blob:'))report.externalRequests.push({route,url:u});if(!['GET','HEAD'].includes(q.method()))report.nonReadRequests.push({route,method:q.method(),url:u});requests.push(q.resourceType());});
  p.on('pageerror',e=>report.runtimeErrors.push({route,error:e.message}));
  p.on('requestfailed',q=>report.requestFailures.push({route,url:q.url(),reason:q.failure()?.errorText}));
  p.on('console',m=>{if(m.type()==='error'&&/content security policy|refused to (?:load|connect|execute)/i.test(m.text()))report.consoleSecurityErrors.push({route,message:m.text()});});
  try{
   const res=await p.goto(origin+route,{waitUntil:'load',timeout:30000});
   const h=res.headers(),csp=Object.fromEntries((h['content-security-policy']||'').split(';').map(x=>x.trim().split(/\s+/)).filter(x=>x[0]).map(([k,...v])=>[k,v.sort()]));
   check('Headers '+route,res.ok()&&new URL(res.url()).origin===origin&&h['x-content-type-options']==='nosniff'&&h['x-frame-options']==='DENY'&&h['referrer-policy']==='strict-origin-when-cross-origin'&&/noindex/i.test(h['x-robots-tag']||'')&&/nofollow/i.test(h['x-robots-tag']||'')&&['camera','microphone','geolocation','payment'].every(k=>h['permissions-policy']?.includes(k+'=()'))&&Object.entries(policy).every(([k,v])=>JSON.stringify(csp[k])===JSON.stringify(v.slice().sort())),{status:res.status(),headers:Object.fromEntries(['content-security-policy','x-content-type-options','x-frame-options','referrer-policy','x-robots-tag','permissions-policy','strict-transport-security'].map(k=>[k,h[k]||null]))});
   if(route.startsWith('/search/'))await p.locator('#search-results li').first().waitFor({timeout:10000});
   if(route==='/economics/calculator/')await p.locator('#results strong').first().waitFor({timeout:10000});
   if(route.startsWith('/research/discovery/explore/'))await p.locator('#discovery-related li').first().waitFor({timeout:10000});
   const m=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0],r=performance.getEntriesByType('resource');return {domContentLoadedMs:Math.round(n.domContentLoadedEventEnd),loadMs:Math.round(n.loadEventEnd),documentTransferBytes:n.transferSize,resourceTransferBytes:r.reduce((s,e)=>s+e.transferSize,0),resourceCount:r.length,horizontalOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),heading:document.querySelector('h1')?.textContent||null};});
   report.pages.push({route,...m,wallMs:Date.now()-started,requests:requests.length});
   check('Rendered page '+route,!!m.heading&&m.horizontalOverflow<=2,m);
  }catch(e){check('Rendered page '+route,false,String(e));}
  finally{await p.close();}
 }
 for(const route of ['/citizens/support/','/citizens/support/thanks/','/citizens/privacy/','/legislators/review/assignment/privacy/']){
  const response=await context.request.get(origin+route,{maxRedirects:0,timeout:15000});
  check('Retired route '+route,response.status()===404,response.status());
 }
 check('No external requests or non-read methods',report.externalRequests.length===0&&report.nonReadRequests.length===0,{external:report.externalRequests.length,nonRead:report.nonReadRequests.length});
 check('No runtime, request or CSP failures',report.runtimeErrors.length===0&&report.requestFailures.length===0&&report.consoleSecurityErrors.length===0,{runtime:report.runtimeErrors.length,requests:report.requestFailures.length,security:report.consoleSecurityErrors.length});
 await context.close();
}catch(e){check('Audit execution',false,String(e));}
finally{if(browser)await browser.close();report.passed=report.checks.length>0&&report.checks.every(c=>c.pass);fs.mkdirSync('audit-output',{recursive:true});fs.writeFileSync('audit-output/live-preview-audit.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;}
