import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {chromium} from 'playwright';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const out='audit-output/focused',root=path.resolve('dist');fs.mkdirSync(out,{recursive:true});
const report={commit:process.env.GITHUB_SHA||'local',scope:'Focused visual closeout only; not full matrix acceptance',checks:[],screenshots:[]};
const check=(name,pass,detail)=>report.checks.push({name,pass:!!pass,detail});
const mime={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.pdf':'application/pdf'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(p!==root&&!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}const f=fs.statSync(p).isDirectory()?path.join(p,'index.html'):p;res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);}catch{res.writeHead(404).end();}});
let browser;
try{
const start=performance.now(),raw=fs.readFileSync('dist/search-index.json','utf8'),index=JSON.parse(raw);
const normalized=index.map(x=>String(x.title+' '+x.summary+' '+x.text+' '+x.route).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,''));
const parseMs=performance.now()-start,queryStart=performance.now();for(let i=0;i<20;i++)normalized.filter(x=>x.includes('refrigeration'));report.search={bytes:Buffer.byteLength(raw),records:index.length,parseAndNormalizeMs:parseMs,meanQueryMs:(performance.now()-queryStart)/20};
check('Search index budget and coverage',report.search.bytes<=5000000&&index.length===706,report.search);
check('CSS budget',fs.statSync('dist/style.css').size<=100000);
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
browser=await chromium.launch({headless:true});const page=await browser.newPage();
const routes=[['/','.command-pathways a',6],['/research/','.command-pathways a',6],['/legislators/','.discipline-law .discipline-paper-grid a',5],['/safety/science/','.discipline-science .intel-bar',4],['/arkansas/','.discipline-agriculture .intel-bar',2],['/economics/','.discipline-economics .intel-bar',2],['/search/','#library-search',1],['/legislators/review/assignment/ar-203/','h1',1]];
for(const width of [1440,1366,390,320]){await page.setViewportSize({width,height:width>=1366?900:844});for(const [route,selector,count] of routes){
const errors=[];const handler=e=>errors.push(e.message);page.on('pageerror',handler);
try{const res=await page.goto(origin+route,{waitUntil:'domcontentloaded',timeout:15000});if(route==='/search/')await page.waitForFunction(()=>!document.querySelector('#search-status').textContent.includes('Loading'));
const items=page.locator(selector);const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const axe=await page.evaluate(async()=>{const r=await window.axe.run();return r.violations.filter(v=>['critical','serious'].includes(v.impact)).map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}));});
check(route+' '+width,res?.ok()&&await items.count()===count&&await items.evaluateAll(es=>es.every(e=>e.getBoundingClientRect().height>0))&&overflow<=2&&!errors.length&&!axe.length,{overflow,errors,axe});
const file=width+'-'+(route==='/'?'home':route.replaceAll('/','-').replace(/^-|-$/g,''))+'.png';await page.screenshot({path:path.join(out,file),fullPage:true,timeout:15000});report.screenshots.push(file);
}catch(e){check(route+' '+width,false,e.message);}finally{page.off('pageerror',handler);}
}}
await page.goto(origin+'/search/?q=refrigeration&category=bill&elevation=500');await page.waitForFunction(()=>!document.querySelector('#search-status').textContent.includes('Loading'));
const expected=index.filter(r=>r.category==='bill'&&r.elevation===500&&String(r.title+' '+r.summary+' '+r.text+' '+r.route).toLowerCase().includes('refrigeration'));
const actual=await page.locator('#search-results li a').evaluateAll(es=>es.map(e=>e.pathname));check('Search depth and category filter',expected.length>0&&actual.length>0&&actual.every(r=>expected.some(e=>e.route===r)),{expected:expected.length,visible:actual});
}catch(e){check('Focused runner',false,e.stack);}finally{if(browser)await browser.close();server.closeAllConnections();server.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(report.checks.some(c=>!c.pass))process.exitCode=1;}
