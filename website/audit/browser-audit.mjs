import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
const require=createRequire(import.meta.url);
const root=path.resolve('dist'),out=path.resolve('audit-output');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(p!==root&&!p.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  const file=fs.existsSync(p)&&fs.statSync(p).isDirectory()?path.join(p,'index.html'):p;
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end('Not found');}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"});fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(400);res.end('Bad request');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const report={commit:process.env.GITHUB_SHA||'local',date:new Date().toISOString(),scope:'Generated static site in Chromium; not a live production or human usability test',pages:[],checks:[],critical:[],observations:[]};
let browser;
try{
 browser=await chromium.launch({headless:true});
 const viewports=[{width:1440,height:900},{width:1366,height:768},{width:390,height:844},{width:320,height:568}];
 const routes=['/','/bill/','/bill/topics/standards/','/research/','/research/states/','/legislators/','/legislators/papers/legal/','/citizens/','/citizens/share/','/citizens/support/','/economics/calculator/','/search/','/bill/status/','/bill/redline/','/legislators/legal/','/legislators/legal/state/203/','/safety/','/safety/science/','/safety/science/faq/spoilage/','/research/studies/sci-007/','/research/states/map/','/arkansas/','/arkansas/counties/','/arkansas/counties/white/','/economics/intelligence/','/economics/intelligence/scenarios/','/economics/intelligence/sensitivity/','/citizens/media/','/citizens/media/farms/','/citizens/privacy/'];
 for(const viewport of viewports){
  const context=await browser.newContext({viewport,deviceScaleFactor:1,bypassCSP:true});
  const page=await context.newPage();
  for(const route of routes){
   const errors=[];const onError=e=>errors.push(e.message);page.on('pageerror',onError);
   try{
    const response=await page.goto(origin+route,{waitUntil:'domcontentloaded',timeout:15000});
    if(!response||!response.ok())throw Error('HTTP '+response?.status());
    if(route==='/search/')await page.waitForFunction(()=>document.querySelector('#search-status')?.textContent.includes('results'));
    if(route==='/economics/calculator/')await page.waitForFunction(()=>document.querySelectorAll('#results strong').length===6);
    if(route.startsWith('/economics/intelligence/')&&['scenarios','sensitivity'].some(x=>route.includes(x)))await page.waitForFunction(()=>document.querySelector('#advanced-results')?.children.length>0);
    await page.evaluate(async()=>{await Promise.race([Promise.all([...document.images].map(img=>img.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2200))]);});
    const geometry=await page.evaluate(()=>({documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,documentHeight:document.documentElement.scrollHeight,viewportHeight:innerHeight,images:[...document.images].map(i=>({src:i.getAttribute('src'),status:i.naturalWidth>0?'loaded':i.complete?'failed':'pending'})),heading:document.querySelector('h1')?.textContent||null}));
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const violations=await page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length,description:v.description}));});
    const timing=await page.evaluate(()=>{const t=performance.getEntriesByType('navigation')[0];return {domContentLoadedMs:Math.round(t?.domContentLoadedEventEnd||0),transferBytes:t?.transferSize||0};});
    const layout=await page.evaluate(()=>({main:[...document.querySelectorAll('main')].map(e=>({height:Math.round(e.getBoundingClientRect().height),display:getComputedStyle(e).display,flex:getComputedStyle(e).flex})),children:[...document.querySelectorAll('main > *')].map(e=>({tag:e.tagName,cls:e.className,top:Math.round(e.getBoundingClientRect().top),height:Math.round(e.getBoundingClientRect().height),display:getComputedStyle(e).display,gridRows:getComputedStyle(e).gridTemplateRows})),largest:[...document.querySelectorAll('main *')].map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className:'svg',height:Math.round(e.getBoundingClientRect().height),bottom:Math.round(e.getBoundingClientRect().bottom)})).sort((a,b)=>b.height-a.height).slice(0,6)}));
    const record={route,viewport,timing,layout,...geometry,horizontalOverflow:Math.max(0,geometry.documentWidth-viewport.width),verticalOverflow:Math.max(0,geometry.documentHeight-viewport.height),violations,errors};
    report.pages.push(record);
    if(!geometry.heading||errors.length||record.horizontalOverflow>2||violations.some(v=>v.impact==='critical'||v.impact==='serious'))report.critical.push({route,viewport,reason:'Missing heading, runtime error, horizontal overflow or serious automated accessibility finding',errors,overflow:record.horizontalOverflow});
    if((route==='/'||(['/research/','/safety/science/','/arkansas/','/legislators/'].includes(route)))&&record.verticalOverflow>12)report.critical.push({route,viewport,reason:'Priority dashboard screen-fit regression',overflow:record.verticalOverflow});
    if(record.verticalOverflow>12||violations.length||geometry.images.some(i=>i.status!=='loaded'))report.observations.push({route,viewport,verticalOverflow:record.verticalOverflow,violations,images:geometry.images.filter(i=>i.status!=='loaded')});
    if(record.verticalOverflow>12||['/research/','/safety/science/','/arkansas/','/research/states/map/','/citizens/media/','/economics/intelligence/scenarios/','/economics/intelligence/sensitivity/','/','/bill/','/bill/topics/standards/','/legislators/','/legislators/papers/legal/','/citizens/','/citizens/support/','/economics/calculator/','/search/'].includes(route))await page.screenshot({path:path.join(out,viewport.width+'x'+viewport.height+'-'+(route==='/'?'home':route.replaceAll('/','-').replace(/^-|-$/g,''))+'.png'),timeout:10000});
   }catch(e){report.critical.push({route,viewport,reason:e.message});}
   finally{page.off('pageerror',onError);}
  }
  await context.close();
 }
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 await page.goto(origin+'/search/?q=refrigeration');
 await page.waitForFunction(()=>document.querySelectorAll('#search-results li').length>0);
 const results=await page.locator('#search-results li').count();
 report.checks.push({name:'Search returns bounded results',pass:results>0&&results<=8,results});
 await page.locator('select[name=category]').selectOption('bill');
 await page.waitForFunction(()=>[...document.querySelectorAll('#search-results a')].every(a=>a.pathname.startsWith('/bill/'))&&document.querySelectorAll('#search-results a').length>0);
 report.checks.push({name:'Search category filter',pass:true});
 await page.locator('input[name=q]').fill('zzzz-no-such-egg-research-zzzz');
 await page.locator('#library-search button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('#search-status').textContent.includes('No matching'));
 report.checks.push({name:'Search empty state',pass:true});
 await page.goto(origin+'/citizens/support/');
 report.checks.push({name:'Support collection disabled in QA build',pass:await page.locator('form[name=bill-support]').count()===0&&await page.locator('.support-form button:disabled').count()===1});
 await page.goto(origin+'/economics/calculator/');
 await page.waitForFunction(()=>document.querySelectorAll('#results strong').length===6);
 const initial=await page.locator('#results').innerText();
 await page.locator('.calc-settings > summary').click();
 await page.locator('.calc-group summary').first().click();
 await page.locator('input[name=hens]').fill('200');
 await page.waitForFunction(before=>document.querySelector('#results').innerText!==before,initial);
 report.checks.push({name:'Calculator changes results after input',pass:true});
 await page.locator('button[type=reset]').click();
 await page.waitForFunction(before=>document.querySelector('#results').innerText===before&&document.querySelector('input[name=hens]').value==='100',initial,{timeout:8000});
 report.checks.push({name:'Calculator reset restores original result',pass:true});
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/');
 await page.locator('.mobile-navigation summary').click();
 await page.locator('.mobile-navigation a[href="/bill/"]').click();
 report.checks.push({name:'Mobile navigation reaches bill',pass:new URL(page.url()).pathname==='/bill/'});
 await page.goto(origin+'/citizens/share/post-1/');
 report.checks.push({name:'Preview external sharing disabled',pass:await page.locator('.share-post:disabled').count()===1});
 await page.goto(origin+'/bill/status/');
 report.checks.push({name:'Status distinguishes draft from official filing',pass:(await page.locator('main').innerText()).includes('No official bill number or sponsor confirmed')&&(await page.locator('main').innerText()).includes('Manual snapshot')});
 await page.goto(origin+'/legislators/legal/state/203/');
 report.checks.push({name:'Legal record opens with source link',pass:await page.locator('main a[href*="section-20-58-203"]').count()===1});
 await page.goto(origin+'/bill/redline/minimum/');
 report.checks.push({name:'Exact alternative remains tied to draft',pass:(await page.locator('.legal').innerText()).includes('Amend §20-58-203(1)')});
 await page.goto(origin+'/safety/science/faq/spoilage/');
 report.checks.push({name:'Science FAQ links evidence and distinguishes spoilage from safety',pass:(await page.locator('main').innerText()).includes('different outcomes')&&await page.locator('main a[href="/research/studies/sci-005/"]').count()===1});
 await page.goto(origin+'/research/studies/sci-007/');
 report.checks.push({name:'Study record retains assay-specific correction',pass:(await page.locator('main').innerText()).includes('culture-based counts')&&(await page.locator('main').innerText()).includes('Selected full-text methods and results reviewed')});
 await page.goto(origin+'/research/states/map/');
 report.checks.push({name:'National tile map includes all 50 state links',pass:await page.locator('.state-map a.state-tile').count()===50});
 await page.goto(origin+'/arkansas/counties/white/');
 report.checks.push({name:'County inventory preserves withheld value and published small-flock count',pass:(await page.locator('main').innerText()).includes('Withheld (D)')&&(await page.locator('main').innerText()).includes('200')});
 await page.goto(origin+'/arkansas/counties/pulaski/bands/');
 report.checks.push({name:'County band detail links original USDA table',pass:await page.locator('main a[href*="st05_2_019_019.pdf"]').count()===1&&(await page.locator('main').innerText()).includes('77')});
 await page.goto(origin+'/economics/intelligence/scenarios/');
 await page.waitForFunction(()=>document.querySelectorAll('.scenario-grid article').length===3);
 report.checks.push({name:'Economics scenario comparison includes adverse and reference outcomes',pass:(await page.locator('#advanced-results').innerText()).includes('-$322.71')&&(await page.locator('#advanced-results').innerText()).includes('$233.75')});
 await page.goto(origin+'/economics/intelligence/sensitivity/');
 await page.waitForFunction(()=>document.querySelectorAll('.sensitivity tbody td').length===15);
 report.checks.push({name:'Sensitivity matrix contains 15 cells',pass:await page.locator('.sensitivity tbody td').count()===15});
 await page.goto(origin+'/economics/intelligence/batch/');
 await page.waitForFunction(()=>document.querySelector('#advanced-results').innerText.includes('$0.15'));
 await page.locator('.calc-settings summary').click();
 await page.locator('input[name=dozens]').fill('20');
 await page.waitForFunction(()=>document.querySelector('#advanced-results').innerText.includes('$0.08'));
 await page.locator('button[type=reset]').click();
 await page.waitForFunction(()=>document.querySelector('#advanced-results').innerText.includes('$0.15'));
 report.checks.push({name:'Batch worksheet recalculates and resets',pass:true});
 await page.goto(origin+'/economics/intelligence/measurement/consumer/');
 report.checks.push({name:'Consumer research does not collect responses',pass:await page.locator('main form').count()===0});
 await page.goto(origin+'/citizens/media/');
 report.checks.push({name:'Media index links four graphics',pass:await page.locator('.media-index a.media-tile').count()===4});
 await page.goto(origin+'/citizens/media/farms/');
 await page.waitForFunction(()=>document.querySelector('.fact-graphic')?.naturalWidth===1080);
 const downloadPromise=page.waitForEvent('download',{timeout:10000});
 await page.locator('.png-export').click();
 const download=await downloadPromise;
 const png=fs.readFileSync(await download.path());
 report.checks.push({name:'Factual graphic exports valid 1080-square PNG',pass:download.suggestedFilename()==='arkansas-fact-farms.png'&&png.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&png.readUInt32BE(16)===1080&&png.readUInt32BE(20)===1080});
 await page.goto(origin+'/citizens/media/fact-sheet/');
 report.checks.push({name:'Printable fact sheet has four sections and USDA source',pass:await page.locator('.reading-room article').count()===4&&await page.locator('main a[href*="st05_2_019_019.pdf"]').count()===1});
 await page.goto(origin+'/citizens/share/page-2/');
 report.checks.push({name:'Second page contains new factual resource links',pass:await page.locator('main a[href="/citizens/share/post-6/"]').count()===1});
 await page.goto(origin+'/citizens/share/post-6/');
 report.checks.push({name:'New factual resource retains preview sharing gate',pass:await page.locator('.share-post:disabled').count()===1});
 await page.goto(origin+'/citizens/support/');
 report.checks.push({name:'Support preview has no submission form and all personal inputs are disabled',pass:await page.locator('main form').count()===0&&await page.locator('.support-form input:not(:disabled)').count()===0&&await page.locator('.support-form input').count()===5});
 await page.goto(origin+'/citizens/privacy/');
 report.checks.push({name:'Privacy proposal discloses disabled collection and unapproved status',pass:(await page.locator('main').innerText()).includes('No collection in any environment')&&(await page.locator('main').innerText()).includes('not yet approved')});
 await page.goto(origin+'/citizens/support/thanks/');
 report.checks.push({name:'Disabled registration confirmation does not imply receipt',pass:(await page.locator('main').innerText()).includes('No submission has been recorded')});
 await page.setViewportSize({width:1366,height:768});
 await page.goto(origin+'/');
 await page.keyboard.press('Tab');
 report.checks.push({name:'Keyboard reaches skip navigation',pass:await page.locator('.skip').evaluate(e=>e===document.activeElement)});
 await page.keyboard.press('Enter');
 report.checks.push({name:'Skip link targets main',pass:new URL(page.url()).hash==='#main'});
 for(const id of ['law','farms','safety','states']){
  await page.goto(origin+'/citizens/media/'+id+'/');
  await page.waitForFunction(()=>document.querySelector('.fact-graphic')?.naturalWidth===1080);
  const dimensions=await page.evaluate(async()=>{
   const s=await fetch(document.querySelector('.fact-graphic').src).then(r=>r.text());
   const doc=new DOMParser().parseFromString(s,'image/svg+xml');
   const svg=document.importNode(doc.documentElement,true);svg.style.position='absolute';svg.style.left='-20000px';document.body.append(svg);
   const bounds=[...svg.querySelectorAll('text')].map(t=>{const b=t.getBBox();return b.x>=0&&b.x+b.width<=1080&&b.y>=0&&b.y+b.height<=1080;});svg.remove();return bounds.every(Boolean);
  });
  report.checks.push({name:'Media graphic text within canvas: '+id,pass:dimensions});
 }
 await page.goto(origin+'/arkansas/');
 report.checks.push({name:'Agriculture dashboard shows reconciled counts and three flock bands',pass:(await page.locator('.intel-strip').innerText()).includes('4,092')&&(await page.locator('.intel-strip').innerText()).includes('4,525')&&await page.locator('.intel-bar').count()===3});
 await page.goto(origin+'/research/');
 report.checks.push({name:'Research dashboard metrics match current evidence inventory',pass:(await page.locator('.intel-strip').innerText()).includes('21')&&(await page.locator('.intel-strip').innerText()).includes('13')});
 await page.goto(origin+'/bill/status/method/');
 report.checks.push({name:'Filing methodology remains accessible',pass:(await page.locator('main').innerText()).includes('Title-level screening')});
 await page.goto(origin+'/economics/intelligence/scenarios/');
 await page.waitForFunction(()=>document.querySelectorAll('.scenario-assumptions').length===3);
 await page.locator('.scenario-assumptions summary').first().click();
 report.checks.push({name:'Scenario assumptions accessible on demand',pass:await page.locator('.scenario-assumptions[open]').count()===1&&(await page.locator('.scenario-assumptions[open]').innerText()).includes('annual transition')});
 await page.goto(origin+'/');
 const photoRecords=await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));return [...document.images].map(i=>({path:new URL(i.src).pathname,sameOrigin:new URL(i.src).origin===location.origin,loaded:i.naturalWidth>0}));});
 report.checks.push({name:'Homepage photographs loaded entirely from local repository assets under CSP',pass:photoRecords.length>0&&photoRecords.every(i=>i.sameOrigin&&i.loaded&&i.path.startsWith('/photos/'))});
 await page.goto(origin+'/economics/calculator/');
 await page.waitForFunction(()=>document.querySelectorAll('#results strong').length===6);
 report.checks.push({name:'Same-origin content security policy preserves calculator',pass:true});
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/');
 await page.keyboard.press('Tab');
 await page.keyboard.press('Tab');
 await page.keyboard.press('Tab');
 const menu=page.locator('.mobile-navigation summary');
 report.checks.push({name:'Mobile menu reachable in natural keyboard tab order',pass:await menu.evaluate(e=>e===document.activeElement)});
 await page.keyboard.press('Enter');
 report.checks.push({name:'Mobile menu opens by keyboard',pass:await page.locator('.mobile-navigation[open]').count()===1});
 await page.keyboard.press('Tab');
 report.checks.push({name:'Keyboard enters expanded mobile navigation',pass:await page.locator('.mobile-navigation nav').evaluate(e=>e.contains(document.activeElement))});
 await page.goto(origin+'/research/states/map/');
 await page.locator('.map-key summary').focus();
 await page.keyboard.press('Space');
 report.checks.push({name:'Map interpretation accessible by keyboard',pass:await page.locator('.map-key[open]').count()===1});
 await page.goto(origin+'/legislators/legal/rule/');
 report.checks.push({name:'Official alternate rule PDF available',pass:await page.locator('main a[href*="2CARpt157.pdf"]').count()===1});
 for(const [route,expected] of [['/research/',5],['/arkansas/',4],['/safety/science/',4],['/legislators/',5]]){
  await page.goto(origin+route);
  report.checks.push({name:'Premium dashboard destinations and heading: '+route,pass:await page.locator('main.premium-dashboard h1').count()===1&&await page.locator('.premium-index a.premium-destination').count()===expected});
 }
 await page.goto(origin+'/safety/science/');
 report.checks.push({name:'Expanded science dashboard reflects 21 records, 13 claims, four selected full-text reviews',pass:await page.locator('.premium-metrics strong').allTextContents().then(a=>a.join(',')==='21,13,4,0')});
 await page.goto(origin+'/research/studies/sci-003/');
 report.checks.push({name:'Storage quality record includes all four weight loss measurements',pass:await page.locator('main').innerText().then(t=>['1.51','0.33','1.59','15.72'].every(n=>t.includes(n)))});
 await page.goto(origin+'/research/studies/sci-008/');
 report.checks.push({name:'Culture and PCR measurements distinguished with viability caveat',pass:await page.locator('main').innerText().then(t=>['18','16','74','36','nonviable'].every(n=>t.includes(n)))});
 await page.goto(origin+'/research/states/map/');
 report.checks.push({name:'State map derives 12 classifications and 38 unresolved records',pass:(await page.locator('.state-map a:not(.unresolved)').count())===12&&await page.locator('.state-map a.unresolved').count()===38});
 await page.goto(origin+'/research/states/pathways/');
 report.checks.push({name:'Pathway comparison distinguishes processor-only scope',pass:await page.locator('main a[href="/research/states/wi/"]').count()===1&&(await page.locator('main').innerText()).includes('not direct household permission')});
 await page.goto(origin+'/research/states/wi/');
 report.checks.push({name:'Wisconsin record explicitly preserves unresolved consumer washing status',pass:(await page.locator('main').innerText()).includes('direct consumer washing status unresolved')});
 await page.close();
}catch(e){report.critical.push({reason:'Browser or interaction test: '+e.message});}
finally{
 if(browser)await browser.close();
 await new Promise(resolve=>server.close(resolve));
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({pages:report.pages.length,checks:report.checks,critical:report.critical,observations:report.observations.length,layoutSummary:report.pages.filter(p=>p.verticalOverflow>12).map(p=>({route:p.route,viewport:p.viewport,overflow:p.verticalOverflow,largest:p.layout.largest.slice(0,2)}))},null,2));
 if(report.critical.length||report.checks.some(x=>!x.pass))process.exitCode=1;
}
