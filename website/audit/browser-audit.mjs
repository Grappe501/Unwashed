import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {loadAnalyticalInventory,checkpoint} from './analytical-inventory.mjs';
const stateInventory=JSON.parse(fs.readFileSync('research/data/state-egg-regulations.json','utf8'));
const stateClassified=stateInventory.states.filter(s=>s.washingModel!=='unresolved').length;
const stateUnresolved=stateInventory.states.length-stateClassified;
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
// UE-070: these formerly compact destinations are editorial reading pages; scrolling is intentional.
const priorityRoutes=new Set([]);
const report={commit:process.env.GITHUB_SHA||'local',date:new Date().toISOString(),scope:'Generated static site in Chromium; not a live production or human usability test',pages:[],checks:[],critical:[],observations:[]};
const shard=process.env.UE_BROWSER_SHARD||'all';
const chunkSize=24;
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const geometryShard=/^geometry-(1440|1366|390|320)-(\d+)$/.exec(shard);
const analysisShard=/^analysis-(1440|390|320)-(\d+)$/.exec(shard);
if(shard!=='all'&&!geometryShard&&!analysisShard&&!['interaction-keyboard','interaction-headers','interaction-sharing','interaction-documents','interaction-primary','interaction-science','interaction-evidence','interaction-economics','interaction-agriculture','interaction-resources','interaction-b','strict','reflow','mobile','metadata','manifest'].includes(shard))throw Error('Unknown shard '+shard);
report.buildHash=process.env.UE_BROWSER_BUILD_HASH||null;
if(shard!=='all'&&shard!=='manifest'&&!/^[0-9a-f]{64}$/.test(report.buildHash||''))throw Error('Missing verified build hash');
report.shard=shard;report.completedTaskIds=[];report.attemptedTaskIds=[];
let browser;
try{
 if(shard!=='manifest')browser=await chromium.launch({headless:true});
 const viewports=[{width:1440,height:900},{width:1366,height:768},{width:390,height:844},{width:320,height:568}];
 const analyticalInventory=loadAnalyticalInventory(root);
 const narrativeInventory=JSON.parse(fs.readFileSync(path.join(root,'downloads','narrative-acceptance-inventory.json'),'utf8'));
 const routes=['/','/overview/','/bill/','/bill/topics/access/','/bill/topics/standards/','/bill/topics/implementation/','/bill/eligibility/','/bill/eligibility/comparison/','/bill/eligibility/text/','/research/','/research/discovery/','/research/discovery/explore/','/research/discovery/gaps/','/research/discovery/method/','/research/discovery/topics/science/','/research/discovery/topics/science/page-4/','/research/states/','/legislators/','/legislators/review/','/legislators/review/legal/','/legislators/review/states/','/legislators/review/assignment/ar-203/','/legislators/review/assignment/cl-06/','/legislators/review/method/','/legislators/papers/legal/','/citizens/','/citizens/learn/','/citizens/learn/law/','/citizens/learn/science/','/citizens/learn/handling/','/citizens/learn/farms/','/citizens/learn/economics/','/citizens/learn/evidence/','/citizens/participation/','/citizens/share/','/economics/','/economics/calculator/','/search/','/bill/status/','/bill/options/','/bill/redline/','/bill/redline/direct/','/bill/redline/retail/','/legislators/legal/','/legislators/legal/state/203/','/legislators/legal/findings/','/legislators/legal/findings/repackaging/','/legislators/legal/federal/590-50/','/safety/appraisal/','/safety/appraisal/washing/','/safety/appraisal/temperature/','/legislators/papers/science/read/','/legislators/packet/','/safety/','/safety/science/','/safety/science/faq/spoilage/','/research/studies/sci-007/','/research/states/map/','/arkansas/','/arkansas/counties/','/arkansas/counties/white/','/arkansas/atlas/','/arkansas/atlas/rankings/','/arkansas/atlas/compare/','/arkansas/atlas/history/','/arkansas/atlas/distribution/','/economics/intelligence/','/economics/intelligence/evidence/threshold/','/economics/intelligence/evidence/budget/','/economics/intelligence/evidence/markets/','/economics/intelligence/scenarios/','/economics/intelligence/sensitivity/','/citizens/media/','/citizens/media/farms/'];
 for(const r of [...narrativeInventory.narratives,...analyticalInventory])if(!routes.includes(r.route))routes.push(r.route);
 const manifest=[...viewports.flatMap(v=>routes.map((route,i)=>({id:`geometry:${v.width}:${route}`,shard:`geometry-${v.width}-${Math.floor(i/chunkSize)}`}))),...[1440,390,320].flatMap(w=>analyticalInventory.map((entry,i)=>({id:`analysis:${w}:${entry.route}`,shard:`analysis-${w}-${Math.floor(i/chunkSize)}`}))),...['interaction-keyboard','interaction-headers','interaction-sharing','interaction-documents','interaction-primary','interaction-science','interaction-evidence','interaction-economics','interaction-agriculture','interaction-resources','interaction-b','strict','reflow','mobile','metadata'].map(x=>({id:x,shard:x}))];
 report.manifestHash=digest(manifest);report.expectedTaskIds=manifest.filter(t=>shard==='all'||t.shard===shard).map(t=>t.id);
 if(shard==='manifest'){fs.writeFileSync(path.join(out,'task-manifest.json'),JSON.stringify({commit:report.commit,hash:report.manifestHash,tasks:manifest,shards:[...new Set(manifest.map(t=>t.shard))]},null,2));}
 const run=async(id,fn)=>{report.attemptedTaskIds.push(id);try{await fn();report.completedTaskIds.push(id);}catch(e){report.critical.push({task:id,reason:e.message});}finally{checkpoint(path.join(out,'checkpoint.json'),report,id);}};
 if(shard==='all'||geometryShard)for(const viewport of viewports){
  if(geometryShard&&viewport.width!==Number(geometryShard[1]))continue;
  const context=await browser.newContext({viewport,deviceScaleFactor:1,bypassCSP:true});
  const page=await context.newPage();page.setDefaultTimeout(10000);page.setDefaultNavigationTimeout(15000);
  for(const route of (geometryShard?routes.slice(Number(geometryShard[2])*chunkSize,(Number(geometryShard[2])+1)*chunkSize):routes)){
   const taskId=`geometry:${viewport.width}:${route}`;report.attemptedTaskIds.push(taskId);
   const errors=[];const onError=e=>errors.push(e.message);page.on('pageerror',onError);
   try{
    const response=await page.goto(origin+route,{waitUntil:'domcontentloaded',timeout:15000});
    if(!response||!response.ok())throw Error('HTTP '+response?.status());
    if(route==='/search/')await page.waitForFunction(()=>document.querySelector('#search-status')?.textContent.includes('results'));
    if(route==='/economics/calculator/')await page.waitForFunction(()=>document.querySelectorAll('#results strong').length===6);
    if(route.startsWith('/economics/intelligence/')&&['scenarios','sensitivity'].some(x=>route.includes(x)))await page.waitForFunction(()=>document.querySelector('#advanced-results')?.children.length>0);
    await page.evaluate(async()=>{await Promise.race([Promise.all([...document.images].map(img=>img.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2200))]);});
    const geometry=await page.evaluate(()=>({documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,overflowingElements:[...document.querySelectorAll('body *')].map(el=>({tag:el.tagName,cls:typeof el.className==='string'?el.className:'svg',right:Math.round(el.getBoundingClientRect().right),left:Math.round(el.getBoundingClientRect().left)})).filter(el=>el.right>innerWidth+2||el.left<-2).slice(0,30),documentHeight:document.documentElement.scrollHeight,viewportHeight:innerHeight,images:[...document.images].map(i=>({src:i.getAttribute('src'),status:i.naturalWidth>0?'loaded':i.complete?'failed':'pending'})),heading:document.querySelector('h1')?.textContent||null}));
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const violations=await page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length,description:v.description}));});
    const timing=await page.evaluate(()=>{const t=performance.getEntriesByType('navigation')[0];return {domContentLoadedMs:Math.round(t?.domContentLoadedEventEnd||0),transferBytes:t?.transferSize||0};});
    const layout=await page.evaluate(()=>({main:[...document.querySelectorAll('main')].map(e=>({height:Math.round(e.getBoundingClientRect().height),display:getComputedStyle(e).display,flex:getComputedStyle(e).flex})),children:[...document.querySelectorAll('main > *')].map(e=>({tag:e.tagName,cls:e.className,top:Math.round(e.getBoundingClientRect().top),height:Math.round(e.getBoundingClientRect().height),display:getComputedStyle(e).display,gridRows:getComputedStyle(e).gridTemplateRows})),largest:[...document.querySelectorAll('main *')].map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className:'svg',height:Math.round(e.getBoundingClientRect().height),bottom:Math.round(e.getBoundingClientRect().bottom)})).sort((a,b)=>b.height-a.height).slice(0,6)}));
    const record={route,viewport,timing,layout,...geometry,horizontalOverflow:Math.max(0,geometry.documentWidth-viewport.width),verticalOverflow:Math.max(0,geometry.documentHeight-viewport.height),violations,errors};
    report.pages.push(record);
    if(!geometry.heading||errors.length||record.horizontalOverflow>2||violations.some(v=>v.impact==='critical'||v.impact==='serious'))report.critical.push({route,viewport,reason:'Missing heading, runtime error, horizontal overflow or serious automated accessibility finding',errors,overflow:record.horizontalOverflow});
    if(priorityRoutes.has(route)&&record.verticalOverflow>12)report.critical.push({route,viewport,reason:'Priority dashboard screen-fit regression',overflow:record.verticalOverflow});
    const categories=[];
    if(record.verticalOverflow>12)categories.push(priorityRoutes.has(route)?'priority_screen_fit':'detail_vertical_scroll');
    if(violations.length)categories.push('automated_accessibility');
    if(geometry.images.some(i=>i.status!=='loaded'))categories.push('image_loading');
    if(categories.length)report.observations.push({route,viewport,categories,verticalOverflow:record.verticalOverflow,violations,images:geometry.images.filter(i=>i.status!=='loaded')});
    if(record.horizontalOverflow>2||['/research/','/safety/science/','/arkansas/','/research/states/map/','/citizens/media/','/economics/intelligence/scenarios/','/economics/intelligence/sensitivity/','/','/bill/','/bill/topics/standards/','/legislators/','/legislators/papers/legal/','/citizens/','/economics/calculator/','/search/'].includes(route))await page.screenshot({path:path.join(out,viewport.width+'x'+viewport.height+'-'+(route==='/'?'home':route.replaceAll('/','-').replace(/^-|-$/g,''))+'.png'),timeout:10000});
   report.completedTaskIds.push(taskId);
   }catch(e){report.critical.push({route,viewport,reason:e.message});}
   finally{page.off('pageerror',onError);checkpoint(path.join(out,'checkpoint.json'),report,taskId);}
  }
  await context.close();
 }
 if(shard==='all')report.checks.push({name:'UE-077 all 42 narratives covered by full browser geometry and accessibility scan at four widths',pass:narrativeInventory.narratives.length===42&&narrativeInventory.narratives.every(n=>viewports.every(v=>report.pages.some(p=>p.route===n.route&&p.viewport.width===v.width&&p.viewport.height===v.height)))});
 if(shard==='all'||shard==='interaction-keyboard')report.checks.push({name:'UE-077 no unresolved mapped route mismatches',pass:narrativeInventory.missingMappedRoutes.length===0,details:narrativeInventory.missingMappedRoutes});
 // Poll via Playwright evaluate from Node; do not use page-side eval under strict CSP.
 const poll=async(p,fn,arg,opts={})=>{const deadline=Date.now()+(opts.timeout||10000);while(Date.now()<deadline){if(await p.evaluate(fn,arg))return;await new Promise(r=>setTimeout(r,100));}throw Error('Timed out waiting for browser condition');};
 const page=browser?await browser.newPage({viewport:{width:1366,height:768}}):null;page?.setDefaultTimeout(10000);page?.setDefaultNavigationTimeout(15000);
 if(shard==='all'||shard==='interaction-keyboard')await run('interaction-keyboard',async()=>{
  await page.setViewportSize({width:1366,height:768});
 // UE-077.1: all legal-text regions must accept keyboard focus, and a scrollable draft must scroll with keys.
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:width===1440?900:568});
  for(const route of ['/bill/redline/direct/','/bill/redline/minimum/','/bill/redline/retail/','/bill/full-text/','/bill/eligibility/text/']){
   await page.goto(origin+route);
   const legal=page.locator('pre.legal');const count=await legal.count();
   const regions=await legal.evaluateAll(es=>es.map(el=>({focusable:el.tabIndex===0,role:el.getAttribute('role'),label:el.getAttribute('aria-label'),scrollable:el.scrollHeight>el.clientHeight+2})));
   let keyboard=true;for(let i=0;i<count;i++){
    const region=legal.nth(i);await region.focus();keyboard=keyboard&&await region.evaluate(el=>document.activeElement===el);
    if(regions[i].scrollable){await region.evaluate(el=>{el.scrollTop=0;});await region.press('ArrowDown');await poll(page,el=>el.scrollTop>0,await region.elementHandle(),{timeout:3000}).catch(()=>{keyboard=false;});}
   }
   report.checks.push({name:'UE-077.1 keyboard-accessible exact text '+route+' '+width,pass:count>0&&keyboard&&regions.every(r=>r.focusable&&r.role==='region'&&r.label?.length>0),regions});
  }
 }
 await page.setViewportSize({width:1366,height:768});

 await page.goto(origin+'/search/?q=refrigeration');
 await poll(page,()=>document.querySelectorAll('#search-results li').length>0);
 const results=await page.locator('#search-results li').count();
 report.checks.push({name:'Search returns bounded results',pass:results>0&&results<=8,results});
 await page.locator('select[name=category]').selectOption('bill');
 await poll(page,()=>[...document.querySelectorAll('#search-results a')].every(a=>a.pathname.startsWith('/bill/'))&&document.querySelectorAll('#search-results a').length>0);
 report.checks.push({name:'Search category filter',pass:true});
 await page.locator('input[name=q]').fill('zzzz-no-such-egg-research-zzzz');
 await page.locator('#library-search button[type=submit]').click();
 await poll(page,()=>document.querySelector('#search-status').textContent.includes('No matching'));
 report.checks.push({name:'Search empty state',pass:true});
 });
 if(shard==='all'||shard==='interaction-headers')await run('interaction-headers',async()=>{
  await page.setViewportSize({width:1366,height:768});
 // UE-071: the old stock path is an alias of the original owner image.
 await page.goto(origin+'/');
  const ownerCapitolAudit=await page.evaluate(async()=>{
  const manifest=await (await fetch('/photos/owner-manifest.json')).json();
  const p=manifest.published.find(x=>x.id==='owner-capitol');
  const [original,alias]=await Promise.all(['/photos/owner-capitol.jpg','/photos/capitol.jpg'].map(async u=>new Uint8Array(await (await fetch(u)).arrayBuffer())));
  return {count:manifest.published.length,valid:!!p&&p.width>p.height&&p.crop===null&&original.length===p.bytes&&original.length===alias.length&&original.every((v,i)=>v===alias[i])};
 });
 report.checks.push({name:'UE-071 original Capitol replaces legacy stock bytes',pass:ownerCapitolAudit.count===14&&ownerCapitolAudit.valid});
 for(const route of ['/bill/','/legislators/','/bill/history/','/legislators/legal/','/legislators/legal/state/','/legislators/papers/','/legislators/packet/','/research/legal/','/bill/status/']){
  await page.goto(origin+route);
  const img=page.locator('[data-header-photo="capitol"] img').first();
  report.checks.push({name:'UE-071 full composition '+route,pass:await img.count()===1&&await img.evaluate(async i=>{await i.decode();return i.naturalWidth>i.naturalHeight&&getComputedStyle(i).objectFit==='contain';})});
 }
 const headerTargets=[['/','owner-golden'],['/bill/','capitol'],['/research/','owner-bowl'],['/safety/','owner-washed-close'],['/economics/','owner-harvest'],['/arkansas/','owner-flock'],['/legislators/','capitol'],['/citizens/','owner-carton']];
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
  await page.setViewportSize(viewport);
  for(const [route,id] of headerTargets){
   await page.goto(origin+route);
   const image=page.locator('[data-header-photo="'+id+'"] img').first();
   const visible=await image.count()===1&&await image.isVisible()&&await image.evaluate(async im=>{await im.decode();const r=im.getBoundingClientRect();return im.naturalWidth>0&&r.width>20&&r.height>20;});
   report.checks.push({name:'UE-069 visible photographic header '+route+' '+viewport.width,pass:visible&&await page.locator('main h1').count()===1&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)});
  }
 }
 });
 if(shard==='all'||shard==='interaction-sharing')await run('interaction-sharing',async()=>{
  await page.setViewportSize({width:1366,height:768});
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/economics/calculator/');
 await poll(page,()=>document.querySelectorAll('#results strong').length===6);
 const initial=await page.locator('#results').innerText();
 await page.locator('.calc-settings > summary').click();
 await page.locator('.calc-group summary').first().click();
 await page.locator('input[name=hens]').fill('200');
 await poll(page,before=>document.querySelector('#results').innerText!==before,initial);
 report.checks.push({name:'Calculator changes results after input',pass:true});
 await page.locator('button[type=reset]').click();
 await poll(page,before=>document.querySelector('#results').innerText===before&&document.querySelector('input[name=hens]').value==='100',initial,{timeout:8000});
 report.checks.push({name:'Calculator reset restores original result',pass:true});
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/');
 await page.locator('.mobile-navigation summary').click();
 await page.locator('.mobile-navigation a[href="/bill/"]').click();
 report.checks.push({name:'Mobile navigation reaches bill',pass:new URL(page.url()).pathname==='/bill/'});
 await page.goto(origin+'/citizens/share/post-1/');
 report.checks.push({name:'UE-065 sharing controls enabled',pass:await page.locator('.share-post:enabled').count()===1&&await page.locator('.social-platform').count()===6});
 const sharing=await browser.newContext({viewport:{width:390,height:844}});
 await sharing.addInitScript(()=>{window.shareCalls=[];window.open=(...args)=>{window.shareCalls.push({kind:'open',args});return null;};Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.shareCalls.push({kind:'copy',text})}});Object.defineProperty(navigator,'share',{configurable:true,value:async data=>window.shareCalls.push({kind:'native',data})});});
 const sharePage=await sharing.newPage(),shareRequests=[];
 sharePage.on('request',q=>{if(!q.url().startsWith(origin+'/')&&!/^(data:|blob:)/.test(q.url()))shareRequests.push(q.url());});
 for(let i=1;i<=12;i++){
  await sharePage.goto(origin+'/citizens/share/post-'+i+'/');
  const expected='https://unwashed-eggs.netlify.app/citizens/share/post-'+i+'/';
  await sharePage.locator('.copy-post').click();await sharePage.locator('.copy-link').click();await sharePage.locator('.share-post').click();
  for(const platform of ['facebook','x','linkedin','bluesky','whatsapp'])await sharePage.locator('[data-platform="'+platform+'"]').click();
  const calls=await sharePage.evaluate(()=>window.shareCalls);
  const opened=calls.filter(x=>x.kind==='open').map(x=>new URL(x.args[0]));
  const hostnames=['www.facebook.com','x.com','www.linkedin.com','bsky.app','wa.me'];
  const image=sharePage.locator('.social-preview');
  await image.waitFor({state:'visible'});
  const img=await image.evaluate(async el=>{await el.decode();return [el.naturalWidth,el.naturalHeight]});
  const wide=await sharePage.request.get(origin+'/downloads/share-post-'+i+'.png');
  const wideBytes=await wide.body();
  report.checks.push({name:'UE-065 artwork dimensions '+i,pass:wide.ok()&&wideBytes.length>24&&wideBytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&wideBytes.readUInt32BE(16)===1200&&wideBytes.readUInt32BE(20)===630});
  await sharePage.screenshot({path:'audit-output/ue-065-share-post-'+i+'.png',fullPage:true});
  report.checks.push({name:'UE-065 post '+i+' copy, native, platform destinations and metadata',pass:calls.filter(x=>x.kind==='copy').length===2&&calls.some(x=>x.kind==='copy'&&x.text===expected)&&calls.some(x=>x.kind==='copy'&&x.text.includes('Research: https://unwashed-eggs.netlify.app/')&&x.text.includes(expected))&&calls.some(x=>x.kind==='native'&&x.data.url===expected)&&opened.length===5&&opened.every((u,j)=>u.hostname===hostnames[j]&&[...u.searchParams.values()].some(v=>v.includes(expected)))&&await sharePage.locator('[data-platform="email"]').count()===1&&await sharePage.locator('meta[property="og:url"]').getAttribute('content')===expected&&img[0]===1080&&img[1]===1080&&await sharePage.locator('.share-image').count()===1&&await sharePage.locator('a[download][href="/downloads/share-post-'+i+'-square.png"]').count()===1&&await sharePage.locator('a[download][href="/downloads/share-post-'+i+'.png"]').count()===1&&await sharePage.locator('meta[name="robots"]').getAttribute('content')==='noindex,nofollow'});
 }
 report.checks.push({name:'UE-065 no background social network requests',pass:shareRequests.length===0,shareRequests});
 await sharing.close();
 });
 if(shard==='all'||shard==='interaction-documents')await run('interaction-documents',async()=>{
  await page.setViewportSize({width:1366,height:768});
 await page.goto(origin+'/bill/status/');
 report.checks.push({name:'Status distinguishes draft from official filing',pass:(await page.locator('main').innerText()).includes('No official bill number or sponsor confirmed')&&(await page.locator('main').innerText()).includes('Manual snapshot')});
 await page.goto(origin+'/legislators/legal/state/203/');
 report.checks.push({name:'Legal record opens with source link',pass:await page.locator('main a[href*="section-20-58-203"]').count()===1});
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/bill/');
 await page.locator('a[href="/bill/options/"]').first().click();
 const options=page.locator('.policy-option');
 report.checks.push({name:'UE-068 three understandable mobile alternatives',pass:await options.count()===3&&await options.locator('dd').count()===9&&await options.locator('dd').evaluateAll(es=>es.every(e=>getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0))&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)});
 for(const [route,expected] of [['direct','fewer than seven hundred'],['minimum','Amend §20-58-203(1)'],['retail','not drafted for filing']]){
  await page.locator('.policy-option a[href="/bill/redline/'+route+'/"]').click();
  report.checks.push({name:'UE-068 distinct alternative '+route,pass:new URL(page.url()).pathname==='/bill/redline/'+route+'/'&&(await page.locator('.legal').innerText()).includes(expected)});
  await page.locator('a[href="/bill/options/"]').first().click();
 }
 // UE-073: every draft visual has distinct, readable source-derived pages.
 const documentManifest=await (await page.request.get(origin+'/downloads/bill-visuals/manifest.json')).json();
 report.checks.push({name:'UE-073 three distinct draft visual documents',pass:documentManifest.documents.length===3&&documentManifest.documents.find(d=>d.id==='b').pages.length>1&&documentManifest.documents.find(d=>d.id==='c').textKind==='policy_concept'});
 for(const d of documentManifest.documents)for(const p of d.pages){
  const response=await page.request.get(origin+p.path);
  report.checks.push({name:'UE-073 exact visual bytes '+p.path,pass:response.ok()&&(await response.body()).length>1000});
 }
 await page.goto(origin+'/bill/options/');
 report.checks.push({name:'UE-073 visual alongside each policy explanation',pass:await page.locator('.policy-option .bill-thumbnail img').count()===3&&await page.locator('.policy-option .bill-thumbnail img').evaluateAll(async imgs=>{await Promise.all(imgs.map(async i=>{i.loading='eager';await Promise.race([i.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Image decode deadline: '+i.src)),10000))]);}));return imgs.every(i=>i.naturalWidth>0&&i.naturalHeight>i.naturalWidth);})});
 for(const [id,route] of [['b','direct'],['a','minimum'],['c','retail']]){
  await page.goto(origin+'/bill/redline/'+route+'/');
  report.checks.push({name:'UE-073 preserves source text beside formatted '+id,pass:await page.locator('[data-bill-preview="'+id+'"] img').count()===1&&(await page.locator('.legal').innerText()).trim().length>100});
 }
 await page.goto(origin+'/bill/full-text/');
 report.checks.push({name:'UE-073 full text and download preserved',pass:await page.locator('.bill-document-grid img').count()===3&&await page.locator('a[href="/downloads/working-bill.md"]').count()>=1&&(await page.locator('.legal').innerText()).includes('BE IT ENACTED')});
 });
 if(shard==='all'||shard==='interaction-primary')await run('interaction-primary',async()=>{
  await page.setViewportSize({width:1366,height:768});
 // UE-074: the 30,000 ft checkpoint must be readable without navigation.
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
  await page.setViewportSize(viewport);
  for(const [route,cls] of [['/','home-reading'],['/overview/','overview-reading']]){
   await page.goto(origin+route);
   const article=page.locator('.'+cls);
   const prose=(await article.innerText()).trim();
   const links=await article.locator('p a.reading-link').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
   const required=['/bill/','/research/','/safety/','/economics/','/arkansas/','/legislators/','/citizens/','/bill/full-text/'];
   const metrics=await article.evaluate(el=>({visible:[...el.querySelectorAll('p')].every(p=>p.getBoundingClientRect().height>0&&getComputedStyle(p).display!=='none'),overflow:document.documentElement.scrollWidth>innerWidth+2}));
   report.checks.push({name:'UE-074 complete Grade 8 narrative checkpoint '+route+' '+viewport.width,pass:prose.split(/\s+/).length>=350&&required.every(u=>links.includes(u))&&prose.includes('Current law')&&metrics.visible&&!metrics.overflow});
  }
 }
 // UE-075: primary narratives provide a full explanation before optional indexes.
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
  await page.setViewportSize(viewport);
  for(const route of ['/bill/','/research/','/safety/','/economics/','/arkansas/','/legislators/','/citizens/']){
   await page.goto(origin+route);
   const story=page.locator(route==='/bill/'?'.bill-reading':'.hub-reading');
   const prose=(await story.innerText()).trim();
   const links=await story.locator('p a.reading-link').count();
   const visible=await story.locator('p').evaluateAll(ps=>ps.every(p=>p.getBoundingClientRect().height>0&&getComputedStyle(p).display!=='none'));
   report.checks.push({name:'UE-075 primary narrative '+route+' '+viewport.width,pass:prose.split(/\s+/).length>=300&&links>=5&&visible&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)});
  }
 }
 // UE-076.1: seven subject articles; verify mobile readability and contextual targets.
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
  await page.setViewportSize(viewport);
  for(const route of ['/bill/topics/access/','/bill/topics/standards/','/bill/topics/implementation/','/bill/options/','/bill/status/','/legislators/legal/','/bill/history/']){
   await page.goto(origin+route);
   const article=page.locator('.legislative-subject-reading');
   const metrics=await article.evaluate(el=>({words:el.innerText.trim().split(/\s+/).length,links:[...el.querySelectorAll('p a.reading-link')].map(a=>a.getAttribute('href')),visible:[...el.querySelectorAll('p')].every(p=>p.getBoundingClientRect().height>0),overflow:document.documentElement.scrollWidth>innerWidth+2}));
   report.checks.push({name:'UE-076.1 legislative narrative '+route+' '+viewport.width,pass:metrics.words>=350&&metrics.links.length>=5&&metrics.visible&&!metrics.overflow});
  }
 }
 await page.goto(origin+'/bill/history/');
 report.checks.push({name:'UE-076.1 six historical source records',pass:await page.locator('.subject-history li').count()===6});
 });
 if(shard==='all'||shard==='interaction-science')await run('interaction-science',async()=>{
  await page.setViewportSize({width:1366,height:768});
 // UE-076.2: six self-contained science narratives with original photography and visual explanations.
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
  await page.setViewportSize(viewport);
  for(const route of ['/safety/bloom/','/safety/storage/','/safety/handling/','/safety/science/','/research/studies/','/safety/appraisal/']){
   await page.goto(origin+route);
   const article=page.locator('.science-subject-reading');
   const metrics=await article.evaluate(el=>({words:el.innerText.trim().split(/\s+/).length,links:el.querySelectorAll('p a.reading-link').length,visible:[...el.querySelectorAll('p')].every(p=>p.getBoundingClientRect().height>0),overflow:document.documentElement.scrollWidth>innerWidth+2}));
   const visual=page.locator('.science-subject-figure');
   const header=page.locator('[data-header-photo] img').first();
   report.checks.push({name:'UE-076.2 science narrative '+route+' '+viewport.width,pass:metrics.words>=350&&metrics.links>=6&&metrics.visible&&!metrics.overflow&&await visual.isVisible()&&await header.evaluate(async im=>{await im.decode();return im.naturalWidth>0&&im.getBoundingClientRect().height>20;})});
  }
 }
 await page.goto(origin+'/safety/storage/');
 report.checks.push({name:'UE-076.2 distinct proposed and household temperatures',pass:(await page.locator('.science-temperature').innerText()).includes('45°F')&&(await page.locator('.science-temperature').innerText()).includes('40°F')&&(await page.locator('.science-subject-reading').innerText()).includes('not safe consumption periods')});
 });
 if(shard==='all'||shard==='interaction-evidence')await run('interaction-evidence',async()=>{
  await page.setViewportSize({width:1366,height:768});
 // UE-076.3 — article, local photo, evidence visual and contextual destinations.
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
  await page.setViewportSize(viewport);
  for(const route of ['/research/claims/','/research/states/','/research/legal/','/research/discovery/','/legislators/review/']){
   await page.goto(origin+route);
   const article=page.locator('.evidence-subject-reading');
   const metrics=await article.evaluate(el=>({words:el.innerText.trim().split(/\s+/).length,links:[...el.querySelectorAll('p a.reading-link')].map(a=>a.getAttribute('href')),visible:[...el.querySelectorAll('p')].every(p=>p.getBoundingClientRect().height>0),overflow:document.documentElement.scrollWidth>innerWidth+2}));
   const header=page.locator('[data-header-photo] img').first();
   report.checks.push({name:'UE-076.3 evidence narrative '+route+' '+viewport.width,pass:metrics.words>=350&&metrics.links.length>=8&&metrics.visible&&!metrics.overflow&&await page.locator('.evidence-subject-figure').isVisible()&&await header.evaluate(async im=>{await im.decode();return im.naturalWidth>0&&im.getBoundingClientRect().height>20;})});
   if(viewport.width===1440)for(const href of new Set(metrics.links)){const response=await page.request.get(origin+href);report.checks.push({name:'UE-076.3 contextual link '+route+' → '+href,pass:response.ok()});}
  }
 }
 for(const [route,total] of [['/research/claims/',13],['/research/states/',50],['/legislators/review/',98]]){
  await page.goto(origin+route);
  const tally=await page.locator('.evidence-bars progress').evaluateAll(es=>({sum:es.reduce((s,e)=>s+e.value,0),max:es.every(e=>e.max===Number(es[0].max))?Number(es[0].max):0}));
  report.checks.push({name:'UE-076.3 evidence count reconciliation '+route,pass:tally.sum===total&&tally.max===total});
 }
 });
 if(shard==='all'||shard==='interaction-economics')await run('interaction-economics',async()=>{
  await page.setViewportSize({width:1366,height:768});
 // UE-076.4 — articles, original photos, cost figures and contextual destinations.
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
  await page.setViewportSize(viewport);
  for(const route of ['/economics/hand-washing/','/economics/costs/','/economics/demand/','/economics/intelligence/']){
   await page.goto(origin+route);
   const article=page.locator('.economics-subject-reading');
   const metrics=await article.evaluate(el=>({words:el.innerText.trim().split(/\s+/).length,links:[...el.querySelectorAll('p a.reading-link')].map(a=>a.getAttribute('href')),visible:[...el.querySelectorAll('p')].every(p=>p.getBoundingClientRect().height>0),overflow:document.documentElement.scrollWidth>innerWidth+2}));
   const header=page.locator('[data-header-photo] img').first();
   report.checks.push({name:'UE-076.4 economics narrative '+route+' '+viewport.width,pass:metrics.words>=350&&metrics.links.length>=6&&metrics.visible&&!metrics.overflow&&await page.locator('.economics-subject-figure').isVisible()&&await header.evaluate(async im=>{await im.decode();return im.naturalWidth>0&&im.getBoundingClientRect().height>20;})});
   if(viewport.width===1440)for(const href of new Set(metrics.links)){const response=await page.request.get(origin+href);report.checks.push({name:'UE-076.4 contextual link '+route+' → '+href,pass:response.ok()});}
  }
 }
 await page.goto(origin+'/economics/hand-washing/');
 report.checks.push({name:'UE-076.4 default gross range arithmetic',pass:(await page.locator('#labor-range-results').innerText()).includes('$9,125.00–$18,250.00')});
 await page.locator('#labor-eggs').fill('100');await page.locator('#labor-days').fill('300');await page.locator('#labor-wage').fill('15');
 report.checks.push({name:'UE-076.4 updated gross range arithmetic',pass:(await page.locator('#labor-range-results').innerText()).includes('$3,750.00–$7,500.00')});
 await page.locator('#labor-seconds').fill('120');
 report.checks.push({name:'UE-076.4 testimony range independent of selected seconds',pass:(await page.locator('#labor-results').innerText()).includes('3.33 hours')&&(await page.locator('#labor-range-results').innerText()).includes('$3,750.00–$7,500.00')});
 await page.locator('#labor-days').fill('0');
 report.checks.push({name:'UE-076.4 zero annual days yields zero annual gross value',pass:(await page.locator('#labor-range-results').innerText()).includes('$0.00–$0.00')});
 });
 if(shard==='all'||shard==='interaction-agriculture')await run('interaction-agriculture',async()=>{
  await page.setViewportSize({width:1366,height:768});
 // UE-076.5 — five agricultural narratives, figures, photographs and direct source-record access.
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
  await page.setViewportSize(viewport);
  for(const route of ['/arkansas/flocks/','/arkansas/markets/','/arkansas/production/','/arkansas/atlas/','/arkansas/counties/']){
   await page.goto(origin+route);
   const article=page.locator('.agriculture-subject-reading');
   const metrics=await article.evaluate(el=>({words:el.innerText.trim().split(/\s+/).length,links:[...el.querySelectorAll('p a.reading-link')].map(a=>a.getAttribute('href')),visible:[...el.querySelectorAll('p')].every(p=>p.getBoundingClientRect().height>0),overflow:document.documentElement.scrollWidth>innerWidth+2}));
   const header=page.locator('[data-header-photo] img').first();
   report.checks.push({name:'UE-076.5 agriculture narrative '+route+' '+viewport.width,pass:metrics.words>=350&&metrics.links.length>=6&&metrics.visible&&!metrics.overflow&&await page.locator('.agriculture-subject-figure').isVisible()&&await header.evaluate(async im=>{await im.decode();return im.naturalWidth>0&&im.getBoundingClientRect().height>20;})});
   if(viewport.width===1440)for(const href of new Set(metrics.links)){const response=await page.request.get(origin+href);report.checks.push({name:'UE-076.5 contextual link '+route+' → '+href,pass:response.ok()});}
  }
 }
 await page.goto(origin+'/arkansas/counties/');
 const countyDirectory=await page.locator('.county-direct-directory li a').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
 report.checks.push({name:'UE-076.5 75 unique county directory links',pass:countyDirectory.length===75&&new Set(countyDirectory).size===75});
 for(const href of countyDirectory){const response=await page.request.get(origin+href);report.checks.push({name:'UE-076.5 county direct access '+href,pass:response.ok()});}
 await page.goto(origin+'/arkansas/flocks/');
 report.checks.push({name:'UE-076.5 separate farm and layer denominators',pass:(await page.locator('.agriculture-subject-figure').innerText()).includes('90.43%')&&(await page.locator('.agriculture-subject-figure').innerText()).includes('0.65%')});
 });
 if(shard==='all'||shard==='interaction-resources')await run('interaction-resources',async()=>{
  await page.setViewportSize({width:1366,height:768});
 // UE-076.6: final resource subjects and direct access to complete records.
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
  await page.setViewportSize(viewport);
  for(const route of ['/legislators/papers/','/legislators/packet/','/citizens/learn/','/citizens/facts/','/citizens/participation/','/citizens/media/']){
   await page.goto(origin+route);
   const article=page.locator('.resource-subject-reading');
   const metrics=await article.evaluate(el=>({words:el.innerText.trim().split(/\s+/).length,links:[...el.querySelectorAll('p a.reading-link')].map(a=>a.getAttribute('href')),visible:[...el.querySelectorAll('p')].every(p=>p.getBoundingClientRect().height>0),overflow:document.documentElement.scrollWidth>innerWidth+2}));
   const header=page.locator('[data-header-photo] img').first();
   report.checks.push({name:'UE-076.6 resource narrative '+route+' '+viewport.width,pass:metrics.words>=350&&metrics.links.length>=6&&metrics.visible&&!metrics.overflow&&await page.locator('.resource-subject-figure').isVisible()&&await header.evaluate(async im=>{await im.decode();return im.naturalWidth>0&&im.getBoundingClientRect().height>20;})});
   if(viewport.width===1440)for(const href of new Set(metrics.links)){const response=await page.request.get(origin+href);report.checks.push({name:'UE-076.6 contextual link '+route+' → '+href,pass:response.ok()});}
  }
 }
 for(const id of ['legal','science','economics','precedents','implementation']){
  await page.goto(origin+'/legislators/papers/'+id+'/');
  report.checks.push({name:'UE-076.6 complete paper at primary route '+id,pass:await page.locator('.reading-room article').count()===9&&await page.locator('.reading-room .section-citations').count()===9&&await page.locator('#paper-references').count()===1&&await page.locator('.paper-contents').count()===1});
 }
 await page.goto(origin+'/citizens/media/');
 report.checks.push({name:'UE-076.6 all prepared social resources directly reachable',pass:await page.locator('.resource-direct-library li a').count()===12});
 const subjectInventory=await (await page.request.get(origin+'/downloads/subject-narrative-inventory.json')).json();
 report.checks.push({name:'UE-076.6 reconciled 33 distinct authored subjects',pass:subjectInventory.subjects.length===33&&new Set(subjectInventory.subjects.map(s=>s.route)).size===33});
 });
 // UE-078.01: every analytical article readable, linked and scrollable across narrow and desktop widths.
 if(shard==='all'||analysisShard)for(const width of [1440,390,320]){
  if(analysisShard&&width!==Number(analysisShard[1]))continue;
  await page.setViewportSize({width,height:width===1440?900:844});
  for(const entry of (analysisShard?analyticalInventory.slice(Number(analysisShard[2])*chunkSize,(Number(analysisShard[2])+1)*chunkSize):analyticalInventory))await run(`analysis:${width}:${entry.route}`,async()=>{
   const route=entry.route;await page.goto(origin+route);
   const article=page.locator(entry.selector);
   const metrics=await article.evaluate(el=>({words:el.innerText.trim().split(/\s+/).length,links:[...el.querySelectorAll('p a.reading-link')].map(a=>a.getAttribute('href')),visible:[...el.querySelectorAll('p')].every(p=>p.getBoundingClientRect().height>0),overflow:document.documentElement.scrollWidth>innerWidth+2}));
   report.checks.push({name:'UE-078 analytical narrative '+route+' '+width,pass:metrics.words>=entry.minimumWords&&metrics.visible&&!metrics.overflow&&(!entry.requiredLink||metrics.links.includes(entry.requiredLink))&&metrics.links.length===entry.links&&(entry.inventory==='implementation-analysis-inventory.json'||entry.inventory==='legal-analysis-inventory.json'||entry.inventory==='scientific-analysis-inventory.json'||entry.inventory==='safety-appraisal-analysis-inventory.json'||entry.inventory==='economic-method-analysis-inventory.json'||entry.inventory.startsWith('county-')||entry.inventory==='discovery-analysis-inventory.json'||entry.inventory==='review-paper-analysis-inventory.json'||entry.inventory==='public-learning-analysis-inventory.json'||metrics.links.length>=7)});
   if(width===1440)for(const href of new Set(metrics.links)){const response=await page.request.get(origin+href,{timeout:10000});report.checks.push({name:'UE-078 analytical contextual link '+route+' → '+href,pass:response.ok()});}
  });
 }
 if(shard==='all'||shard==='interaction-b')await run('interaction-b',async()=>{
 // UE-070: every layer has substantive reading and contextual links.
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
  await page.setViewportSize(viewport);
  for(const route of ['/','/overview/','/bill/','/bill/topics/access/','/bill/topics/standards/','/bill/topics/implementation/','/citizens/learn/']){
   await page.goto(origin+route);
   const story=page.locator('.narrative-reading').first();
   const words=(await story.innerText()).trim().split(/\s+/).length;
   const links=story.locator('p a.reading-link');
   report.checks.push({name:'UE-070 narrative depth '+route+' '+viewport.width,pass:words>=140&&await links.count()>=3&&await links.evaluateAll(es=>es.every(e=>e.getBoundingClientRect().height>0&&getComputedStyle(e).display!=='none'))&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)});
  }
 }
 await page.setViewportSize({width:390,height:844});
 for(const id of ['eligibility','definitions','safety','packaging','refrigeration','records','grading','limits','rules','implementation','effective-date']){
  await page.goto(origin+'/bill/'+id+'/');
  const story=page.locator('.provision-reading');
  const exactLink=story.locator('a[href="/bill/'+id+'/text/"]:visible').first();
  const comparison=page.locator('main a[href="/bill/'+id+'/comparison/"]:visible').first();
  const provisionWords=(await story.innerText()).trim().split(/\s+/).length;
  const visibleExact=await exactLink.isVisible(),visibleComparison=await comparison.isVisible();const ok=provisionWords>=100&&visibleExact&&visibleComparison;
  await exactLink.click();
  report.checks.push({name:'UE-070 one-click exact text from '+id,pass:ok&&new URL(page.url()).pathname==='/bill/'+id+'/text/'&&(await page.locator('.legal').innerText()).trim().length>20,details:{provisionWords,visibleExact,visibleComparison,destination:new URL(page.url()).pathname,exactTextLength:(await page.locator('.legal').innerText()).trim().length}});
 }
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
 await poll(page,()=>document.querySelectorAll('.scenario-grid article').length===3);
 report.checks.push({name:'Economics scenario comparison includes adverse and reference outcomes',pass:(await page.locator('#advanced-results').innerText()).includes('-$322.71')&&(await page.locator('#advanced-results').innerText()).includes('$233.75')});
 await page.goto(origin+'/economics/intelligence/sensitivity/');
 await poll(page,()=>document.querySelectorAll('.sensitivity tbody td').length===15);
 report.checks.push({name:'Sensitivity matrix contains 15 cells',pass:await page.locator('.sensitivity tbody td').count()===15});
 await page.goto(origin+'/economics/intelligence/batch/');
 await poll(page,()=>document.querySelector('#advanced-results').innerText.includes('$0.15'));
 await page.locator('.calc-settings summary').click();
 await page.locator('input[name=dozens]').fill('20');
 await poll(page,()=>document.querySelector('#advanced-results').innerText.includes('$0.08'));
 await page.locator('button[type=reset]').click();
 await poll(page,()=>document.querySelector('#advanced-results').innerText.includes('$0.15'));
 report.checks.push({name:'Batch worksheet recalculates and resets',pass:true});
 await page.goto(origin+'/economics/intelligence/measurement/consumer/');
 report.checks.push({name:'Consumer research does not collect responses',pass:await page.locator('main form').count()===0});
 await page.goto(origin+'/citizens/media/');
 report.checks.push({name:'Media index links four graphics',pass:await page.locator('.media-index a.media-tile').count()===4});
 await page.goto(origin+'/citizens/media/farms/');
 await poll(page,()=>document.querySelector('.fact-graphic')?.naturalWidth===1080);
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
 report.checks.push({name:'UE-065 second-page factual resource sharing enabled',pass:await page.locator('.share-post:enabled').count()===1});
 await page.setViewportSize({width:1366,height:768});
 await page.goto(origin+'/');
 await page.keyboard.press('Tab');
 report.checks.push({name:'Keyboard reaches skip navigation',pass:await page.locator('.skip').evaluate(e=>e===document.activeElement)});
 await page.keyboard.press('Enter');
 report.checks.push({name:'Skip link targets main',pass:new URL(page.url()).hash==='#main'});
 for(const id of ['law','farms','safety','states']){
  await page.goto(origin+'/citizens/media/'+id+'/');
  await poll(page,()=>document.querySelector('.fact-graphic')?.naturalWidth===1080);
  const dimensions=await page.evaluate(async()=>{
   const s=await fetch(document.querySelector('.fact-graphic').src).then(r=>r.text());
   const doc=new DOMParser().parseFromString(s,'image/svg+xml');
   const svg=document.importNode(doc.documentElement,true);svg.style.position='absolute';svg.style.left='-20000px';document.body.append(svg);
   const bounds=[...svg.querySelectorAll('text')].map(t=>{const b=t.getBBox();return b.x>=0&&b.x+b.width<=1080&&b.y>=0&&b.y+b.height<=1080;});svg.remove();return bounds.every(Boolean);
  });
  report.checks.push({name:'Media graphic text within canvas: '+id,pass:dimensions});
 }
 await page.goto(origin+'/arkansas/');
 report.checks.push({name:'Agriculture dashboard shows reconciled counts and three flock bands',pass:(await page.locator('.intel-strip').innerText()).includes('4,092')&&(await page.locator('.intel-strip').innerText()).includes('4,525')&&await page.locator('.premium-feature .intel-bar').count()===3&&await page.locator('.discipline-agriculture .intel-bar').count()===2});
 await page.goto(origin+'/research/');
 report.checks.push({name:'Research dashboard metrics match current evidence inventory',pass:(await page.locator('.intel-strip').innerText()).includes('24')&&(await page.locator('.intel-strip').innerText()).includes('13')});
 await page.goto(origin+'/bill/status/method/');
 report.checks.push({name:'Filing methodology remains accessible',pass:(await page.locator('main').innerText()).includes('Title-level screening')});
 await page.goto(origin+'/economics/intelligence/scenarios/');
 await poll(page,()=>document.querySelectorAll('.scenario-assumptions').length===3);
 await page.locator('.scenario-assumptions summary').first().click();
 report.checks.push({name:'Scenario assumptions accessible on demand',pass:await page.locator('.scenario-assumptions[open]').count()===1&&(await page.locator('.scenario-assumptions[open]').innerText()).includes('annual transition')});
 await page.goto(origin+'/');
 await page.goto(origin+'/safety/handling/');
 const gatheredPhoto=page.locator('img[src="/photos/owner-gathered.jpg"]');
 report.checks.push({name:'UE-066 owner-approved gathered egg photo',pass:await (await gatheredPhoto.count())>=1&&await gatheredPhoto.evaluateAll(async ims=>{await Promise.all(ims.map(async im=>{im.loading='eager';await Promise.race([im.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Image decode deadline: '+im.src)),10000))]);}));return ims.every(im=>im.naturalWidth>0);})});
 await page.goto(origin+'/economics/hand-washing/');
 await page.locator('#labor-eggs').fill('100');
 await page.locator('#labor-seconds').fill('60');
 await page.locator('#labor-days').fill('300');
 await page.locator('#labor-wage').fill('15');
 report.checks.push({name:'UE-066 hand-washing labor calculator',pass:(await page.locator('#labor-results').innerText()).includes('1.67 hours')&&(await page.locator('#labor-results').innerText()).includes('500.00')&&(await page.locator('#labor-results').innerText()).includes('$7,500.00')});
 await page.goto(origin+'/');
 const photoRecords=await page.evaluate(async()=>{await Promise.all([...document.images].map(async i=>{i.loading='eager';await Promise.race([i.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Image decode deadline: '+i.src)),10000))]).catch(()=>{});}));return [...document.images].map(i=>({path:new URL(i.src).pathname,sameOrigin:new URL(i.src).origin===location.origin,loaded:i.naturalWidth>0}));});
 report.checks.push({name:'Homepage photographs loaded entirely from local repository assets under CSP',pass:photoRecords.length>0&&photoRecords.every(i=>i.sameOrigin&&i.loaded&&i.path.startsWith('/photos/'))});
 await page.goto(origin+'/economics/calculator/');
 await poll(page,()=>document.querySelectorAll('#results strong').length===6);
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
 for(const [route,expected] of [['/research/',5],['/arkansas/',4],['/safety/science/',5],['/legislators/',5],['/citizens/',5]]){
  await page.goto(origin+route);
  report.checks.push({name:'Premium dashboard destinations and heading: '+route,pass:await page.locator('main.premium-dashboard h1').count()===1&&await page.locator('.premium-index a.premium-destination').count()===expected});
 }
 await page.goto(origin+'/safety/science/');
 report.checks.push({name:'Expanded science dashboard reflects 24 records, 13 claims, seven selected full-text reviews',pass:await page.locator('.premium-metrics strong').allTextContents().then(a=>a.join(',')==='24,13,7,0')});
 await page.goto(origin+'/research/studies/sci-003/');
 report.checks.push({name:'Storage quality record includes all four weight loss measurements',pass:await page.locator('main').innerText().then(t=>['1.51','0.33','1.59','15.72'].every(n=>t.includes(n)))});
 await page.goto(origin+'/research/studies/sci-008/');
 report.checks.push({name:'Culture and PCR measurements distinguished with viability caveat',pass:await page.locator('main').innerText().then(t=>['18','16','74','36','nonviable'].every(n=>t.includes(n)))});
 await page.goto(origin+'/research/states/map/');
 report.checks.push({name:'State map derives classifications and unresolved records from canonical inventory',pass:stateInventory.states.length===50&&new Set(stateInventory.states.map(s=>s.code)).size===50&&stateClassified===stateInventory.stats.classified&&(await page.locator('.state-map a:not(.unresolved)').count())===stateClassified&&await page.locator('.state-map a.unresolved').count()===stateUnresolved});
 await page.goto(origin+'/research/states/pathways/');
 report.checks.push({name:'Pathway comparison distinguishes processor-only scope',pass:await page.locator('main a[href="/research/states/wi/"]').count()>=1&&(await page.locator('main').innerText()).includes('not direct household permission')});
 await page.goto(origin+'/research/states/wi/');
 report.checks.push({name:'Wisconsin record explicitly preserves unresolved consumer washing status',pass:(await page.locator('main').innerText()).includes('direct consumer washing status unresolved')});
 await page.goto(origin+'/legislators/papers/legal/');
 report.checks.push({name:'Expanded paper index offers second section page',pass:await page.locator('main a[href="/legislators/papers/legal/page-2/"]').count()===1});
 await page.goto(origin+'/legislators/papers/legal/page-2/');
 report.checks.push({name:'New legal sections are reachable and bounded',pass:await page.locator('.brief-sections a.tile').count()===4&&await page.locator('main a[href="/legislators/papers/legal/section-9/"]').count()===1});
 await page.goto(origin+'/legislators/papers/economics/section-8/');
 report.checks.push({name:'Expanded economics paper distinguishes illustrative cash and time',pass:(await page.locator('main').innerText()).includes('$233.75')&&(await page.locator('main').innerText()).includes('not additional cash profit')});
 await page.goto(origin+'/arkansas/atlas/rankings/');
 await page.locator('#atlas-filter').waitFor({state:'visible'});
 report.checks.push({name:'Atlas ranking has 75 rows and 10 visible initial results',pass:await page.locator('#atlas-rows tr').count()===75&&await page.locator('#atlas-rows tr:not([hidden])').count()===10});
 await page.locator('#atlas-filter').fill('White');
 report.checks.push({name:'County search preserves withheld inventory',pass:await page.locator('#atlas-rows tr:not([hidden])').count()===1&&(await page.locator('#atlas-rows tr:not([hidden])').innerText()).includes('Withheld (D)')});
 await page.locator('#atlas-filter').fill('');
 await page.locator('#atlas-next').click();
 report.checks.push({name:'Atlas pagination advances',pass:(await page.locator('#atlas-count').innerText()).includes('11–20')});
 await page.locator('#atlas-sort').selectOption('layers');
 report.checks.push({name:'Layer sort keeps unknown values outside first results',pass:!(await page.locator('#atlas-rows tr:not([hidden])').allTextContents()).some(t=>t.includes('Withheld (D)'))});
 await page.goto(origin+'/arkansas/atlas/compare/');
 await page.locator('#atlas-a').waitFor({state:'visible'});
 await page.locator('#atlas-a').selectOption('white');
 await page.locator('#atlas-b').selectOption('benton');
 report.checks.push({name:'County comparison updates both selections and preserves withheld data',pass:(await page.locator('#atlas-compare').innerText()).includes('White')&&(await page.locator('#atlas-compare').innerText()).includes('Benton')&&(await page.locator('#atlas-compare').innerText()).includes('Withheld (D)')});
 await page.goto(origin+'/arkansas/atlas/history/');
 report.checks.push({name:'Historical atlas preserves statewide scope and 2017 baseline',pass:(await page.locator('main').innerText()).includes('3,879')&&(await page.locator('main').innerText()).includes('4,092')&&(await page.locator('main').innerText()).includes('No county-level 2017 dataset')});
 await page.goto(origin+'/arkansas/atlas/distribution/');
 report.checks.push({name:'Distribution shows nine published bands and threshold caveat',pass:await page.locator('.atlas-table tbody tr').count()===9&&(await page.locator('main').innerText()).includes('cannot be split at 700')});
 await page.goto(origin+'/citizens/learn/');
 report.checks.push({name:'Public learning index links all six modules',pass:await page.locator('.learning-grid a').count()===6});
 for(const id of ['law','science','handling','farms','economics','evidence']){
  await page.goto(origin+'/citizens/learn/'+id+'/');
  report.checks.push({name:'Public module has three source-linked concepts and a local-only self-check: '+id,pass:await page.locator('.learning-reading h2').count()===3&&await page.locator('.learning-reading p a.reading-link').count()===3&&await page.locator('.lesson-check details').count()===1&&await page.locator('main form').count()===0});
 }
 await page.goto(origin+'/citizens/learn/science/');
 await page.locator('.lesson-check summary').focus();
 await page.keyboard.press('Enter');
 report.checks.push({name:'Self-check opens by keyboard and preserves Salmonella caveat',pass:await page.locator('.lesson-check details[open]').count()===1&&(await page.locator('.lesson-check details').innerText()).includes('not proof of pathogen absence')});
 await page.goto(origin+'/citizens/participation/');
 report.checks.push({name:'Civic information has no personal-information intake',pass:await page.locator('main form').count()===0&&await page.locator('main a[href^="/citizens/support/"]').count()===0&&(await page.locator('main').innerText()).includes('no signup')});
 await page.goto(origin+'/research/discovery/');
 report.checks.push({name:'Research discovery provides six source-linked pathways',pass:await page.locator('.learning-grid a').count()===6});
 await page.goto(origin+'/research/discovery/explore/?record=CL-06');
 await page.locator('#discovery-record').waitFor({state:'visible'});
 report.checks.push({name:'Graph explorer preserves unresolved claim and typed relationships',pass:(await page.locator('#discovery-selected').innerText()).includes('unresolved')&&(await page.locator('#discovery-related').innerText()).includes('Claim register reference')});
 await page.locator('#discovery-type').selectOption('county');
 await page.locator('#discovery-filter').fill('White County');
 report.checks.push({name:'Graph search finds county and incoming dataset relationship',pass:await page.locator('#discovery-record option').count()===1&&(await page.locator('#discovery-related').innerText()).includes('Incoming')});
 await page.goto(origin+'/research/discovery/gaps/');
 report.checks.push({name:'Research gap register preserves unresolved states',pass:await page.locator('.discovery-gap').count()===6&&(await page.locator('main').innerText()).includes(stateUnresolved+' of 50')});
 await page.goto(origin+'/research/studies/sci-007/');
 report.checks.push({name:'Study record links back to graph',pass:await page.locator('main a[href="/research/discovery/explore/?record=SCI-007"]').count()===1});
 await page.goto(origin+'/legislators/review/');
 report.checks.push({name:'Independent review register has seven workstreams and zero completed reviews',pass:await page.locator('.learning-grid a').count()===7&&(await page.locator('.intel-strip').innerText()).includes('Independent reviews completed')&&(await page.locator('main').innerText()).includes('No specialist has been assigned')});
 await page.goto(origin+'/legislators/review/assignment/cl-06/');
 report.checks.push({name:'Scientific review assignment retains unresolved claim, acceptance criteria and no submission',pass:await page.locator('.review-sources a[href="/research/claims/cl-06/"]').count()===1&&await page.locator('.review-criteria ol li').count()===3&&await page.locator('main form').count()===0&&(await page.locator('main').innerText()).includes('No reviewer')});
 await page.goto(origin+'/legislators/review/states/page-7/');
 report.checks.push({name:'All fifty state review tasks are paginated to last two entries',pass:await page.locator('.review-list a').count()===2});
 await page.goto(origin+'/legislators/review/method/');
 report.checks.push({name:'Review protocol permits contradiction and excludes personal-information intake',pass:(await page.locator('main').innerText()).includes('contradicted')&&(await page.locator('main').innerText()).includes('no supporter signup')});
 const register=await page.request.get(origin+'/downloads/independent-review-register.json');
 const reviewData=await register.json();
 report.checks.push({name:'Review register has 98 unique unassigned tasks without reviewer or disposition',pass:reviewData.items.length===98&&new Set(reviewData.items.map(x=>x.id)).size===98&&reviewData.items.every(x=>x.status==='unassigned'&&x.reviewer===null&&x.disposition===null)});
 await page.goto(origin+'/legislators/review/assignment/cl-06/');
 await page.locator('.review-sources summary').focus();
 await page.keyboard.press('Enter');
 report.checks.push({name:'Review evidence disclosure opens with keyboard',pass:await page.locator('.review-sources[open]').count()===1&&await page.locator('.review-sources a[href="/research/claims/cl-06/"]').isVisible()});
 await page.setViewportSize({width:320,height:568});
 await page.goto(origin+'/research/discovery/explore/?record=CL-06');
 await page.locator('#discovery-record').waitFor({state:'visible'});
 report.checks.push({name:'Small mobile graph pagination limits to two relationships',pass:await page.locator('#discovery-related li').count()===2});
 await page.locator('#discovery-next').click();
 report.checks.push({name:'Small mobile graph pagination retains next relationships',pass:(await page.locator('#discovery-status').innerText()).includes('showing 3–4')});
 await page.setViewportSize({width:390,height:844});
 await page.locator('#discovery-related li').nth(2).waitFor({state:'visible'});
 report.checks.push({name:'Standard mobile graph pagination shows three relationships',pass:await page.locator('#discovery-related li').count()===3});
 await page.setViewportSize({width:1366,height:768});
 await page.locator('#discovery-related li').nth(7).waitFor({state:'visible'});
 report.checks.push({name:'Desktop graph pagination preserves eight relationships',pass:await page.locator('#discovery-related li').count()===8});
 for(const [code,phrase] of [['md','sanded eggs not be washed'],['il','virtual-platform eggs'],['mi','not an affirmative wet-washing exemption'],['ak','Keep unresolved']]){
  await page.goto(origin+'/research/states/'+code+'/');
  report.checks.push({name:'UE-033 state scope retained: '+code,pass:(await page.locator('main').innerText()).includes(phrase)});
 }
 await page.goto(origin+'/research/studies/sci-016/');
 report.checks.push({name:'2025 study keeps surface count reductions separate from pathogen risk',pass:await page.locator('main').innerText().then(t=>['600','1.23','1.48','not pathogen-specific','Selected full-text methods and results reviewed'].every(x=>t.includes(x)))});
 await page.goto(origin+'/research/studies/sci-023/');
 report.checks.push({name:'Processing evidence preserves sampling-overlap and illness-risk caveats',pass:await page.locator('main').innerText().then(t=>t.includes('sampling overlap')&&t.includes('does not establish comparative illness rates'))});
 for(const route of ['/citizens/support/','/citizens/support/thanks/','/citizens/privacy/','/legislators/review/assignment/privacy/']){
  const response=await page.request.get(origin+route);
  report.checks.push({name:'Removed route unavailable: '+route,pass:response.status()===404});
 }
 for(const route of ['/','/citizens/','/citizens/participation/']){
  await page.goto(origin+route);
  report.checks.push({name:'No signup link or form: '+route,pass:await page.locator('a[href^="/citizens/support/"],a[href="/citizens/privacy/"],.support-form,form[name=bill-support]').count()===0});
 }
 await page.setViewportSize({width:1366,height:768});
 await page.goto(origin+'/');
 report.checks.push({name:'Editorial homepage prioritizes two visible audience pathways',pass:await page.locator('.home-audiences a:visible').count()===2&&await page.locator('.home-audiences a[href="/legislators/"]').isVisible()&&await page.locator('.home-audiences a[href="/citizens/"]').isVisible()});
 report.checks.push({name:'Homepage research snapshot matches canonical inventories',pass:(await page.locator('.home-evidence-grid strong').allTextContents()).join(',')===('4,092,'+stateClassified+' / 50,24,13')});
 await page.setViewportSize({width:320,height:568});
 await page.goto(origin+'/');
 report.checks.push({name:'UE-070 compact homepage begins with readable linked narrative',pass:await page.locator('.home-reading p').count()>=5&&await page.locator('.home-reading a[href="/bill/"]').isVisible()&&await page.locator('.home-reading a[href="/bill/full-text/"]').isVisible()&&await page.locator('.home-depth').count()===0});
 await page.goto(origin+'/research/discovery/topics/science/');
 report.checks.push({name:'Scientific pathway presents three records and all four page links',pass:await page.locator('.discovery-list li').count()===3&&await page.locator('.research-pager').first().locator('a.page-number').count()===4&&(await page.locator('.pathway-count').innerText()).includes('1–3 of 10')});
 const scienceLinks=[];
 for(let i=0;i<4;i++){
  await page.goto(origin+'/research/discovery/topics/science/'+(i?'page-'+(i+1)+'/':''));
  const items=page.locator('.discovery-list li>a:first-of-type');
  for(let n=0;n<await items.count();n++)scienceLinks.push(await items.nth(n).getAttribute('href'));
 }
 report.checks.push({name:'Static pagination retains all ten unique scientific pathway records',pass:scienceLinks.length===10&&new Set(scienceLinks).size===10&&scienceLinks.includes('/research/claims/cl-06/')});
 await page.goto(origin+'/legislators/review/assignment/cl-06/');
 report.checks.push({name:'Review criteria and disposition are initially collapsed',pass:await page.locator('.review-criteria[open],.review-disposition[open]').count()===0&&await page.locator('.review-status').isVisible()});
 await page.locator('.review-criteria summary').focus();await page.keyboard.press('Enter');
 report.checks.push({name:'All acceptance criteria are keyboard accessible',pass:await page.locator('.review-criteria[open] ol li:visible').count()===3});
 for(const [code,phrase] of [['co','Class I dealers'],['mi','act-level conditional exclusion'],['sd','not resolved'],['mt','750 dozen'],['fl','2025-11-11']]){
  await page.goto(origin+'/research/states/'+code+'/');
  report.checks.push({name:'UE-042 scoped state evidence: '+code,pass:(await page.locator('main').innerText()).includes(phrase)});
 }
 await page.goto(origin+'/research/studies/sci-004/');
 report.checks.push({name:'Extended quality study records first-trial failure and limits',pass:(await page.locator('main').innerText()).includes('equipment failure')&&(await page.locator('main').innerText()).includes('not food-safety tests')});
 await page.goto(origin+'/research/studies/sci-024/');
 report.checks.push({name:'New 2026 quality study distinguishes temperature experiments from safety and washing',pass:(await page.locator('main').innerText()).includes('1,500')&&(await page.locator('main').innerText()).includes('no controlled washed-versus-unwashed comparison')&&(await page.locator('main').innerText()).includes('not storage advice')});
 await page.goto(origin+'/economics/intelligence/evidence/threshold/');
 report.checks.push({name:'Inventory threshold bound distinguishes farm counts from eligible sellers',pass:(await page.locator('main').innerText()).includes('4,092–4,099')&&(await page.locator('main').innerText()).includes('5,592')&&(await page.locator('main').innerText()).includes('No eligible seller count')});
 await page.goto(origin+'/economics/intelligence/evidence/budget/');
 report.checks.push({name:'Regional budget preserves illustrative scope and combined cleaning grading limitation',pass:(await page.locator('main').innerText()).includes('$11.50')&&(await page.locator('main').innerText()).includes('$5.69')&&(await page.locator('main').innerText()).includes('not measured Arkansas costs')&&(await page.locator('main').innerText()).includes('washing-only marginal time')});
 await page.goto(origin+'/economics/intelligence/evidence/markets/');
 report.checks.push({name:'Historical nominal markets retain non-egg scope',pass:(await page.locator('main').innerText()).includes('-7.4%')&&(await page.locator('main').innerText()).includes('91.4%')&&(await page.locator('main').innerText()).includes('not inflation-adjusted or egg-specific')});
 await page.goto(origin+'/legislators/legal/findings/repackaging/');
 report.checks.push({name:'UE-049 apparent statute-rule discrepancy remains unresolved',pass:(await page.locator('main').innerText()).includes('Apparent statute-rule discrepancy')&&(await page.locator('main').innerText()).includes('independent counsel review outstanding')});
 await page.goto(origin+'/legislators/legal/federal/590-50/');
 report.checks.push({name:'UE-049 USDA exemption preserves FDA labeling',pass:(await page.locator('main').innerText()).includes('FDA §101.17(h) labeling remains expressly required')&&await page.locator('main a[href*="govinfo.gov"]').count()===1});
 await page.goto(origin+'/safety/appraisal/');
 report.checks.push({name:'UE-050 eight safeguard review routes remain outstanding',pass:await page.locator('main .cards a[href^="/safety/appraisal/"]').count()===8&&(await page.locator('main').innerText()).includes('Not HACCP certification')});
 await page.goto(origin+'/safety/appraisal/traceability/');
 report.checks.push({name:'UE-050 traceability appraisal does not claim completed recall or comparative risk',pass:(await page.locator('main').innerText()).includes('no real recall exercise performed')&&await page.locator('main a[href*="outbreak-investigation-salmonella-eggs-july-2026"]').count()===1});
 await page.goto(origin+'/research/studies/sci-018/');
 report.checks.push({name:'UE-050 final FDA outbreak record and comparative limits',pass:(await page.locator('main').innerText()).includes('134 cases')&&(await page.locator('main').innerText()).includes('No washing-status comparison')});
 await page.goto(origin+'/research/discovery/sources/');
 report.checks.push({name:'UE-052 historical queue and independent review status',pass:(await page.locator('main').innerText()).includes('39 exception and redirect records')&&(await page.locator('main').innerText()).includes('No independent review')});
 await page.goto(origin+'/research/discovery/sources/access_block_destination/');
 report.checks.push({name:'UE-052 blocked federal destinations are not source verification',pass:await page.locator('main article').count()===3&&(await page.locator('main').innerText()).includes('access-block page')});
 await page.goto(origin+'/research/states/ks/');
 report.checks.push({name:'UE-054 Kansas washing classification retains tier and threshold discrepancy',pass:(await page.locator('main').innerText()).includes('51–249')&&(await page.locator('main').innerText()).includes('exactly 250 hens')});
 await page.goto(origin+'/research/states/va/');
 report.checks.push({name:'UE-054 Virginia dry cleaning recognized as older guidance only',pass:(await page.locator('main').innerText()).includes('not binding permission')&&(await page.locator('main').innerText()).includes('light sanding')});
 await page.goto(origin+'/research/states/ut/');
 report.checks.push({name:'UE-054 Utah remains unresolved despite newer reproduction',pass:(await page.locator('main').innerText()).includes('Retain unresolved pending official text')});
 await page.goto(origin+'/economics/intelligence/evidence/production-value/');
 report.checks.push({name:'UE-055 production value is aggregate, not retail price',pass:(await page.locator('main').innerText()).includes('25.9%')&&(await page.locator('main').innerText()).includes('$3.17')&&(await page.locator('main').innerText()).includes('Not retail prices')});
 await page.goto(origin+'/economics/intelligence/fiscal/');
 report.checks.push({name:'UE-055 fiscal costs remain unknown',pass:(await page.locator('main').innerText()).includes('0 of 3')&&(await page.locator('main').innerText()).includes('0 of 5')&&(await page.locator('main').innerText()).includes('No official agency estimate obtained')});
 await page.goto(origin+'/economics/intelligence/fiscal/worklist/');
 report.checks.push({name:'UE-055 eight unmeasured fiscal tasks and no collection',pass:await page.locator('main article').count()===8&&await page.locator('main form').count()===0});
 });
 await page?.close();
 if(shard==='all'||shard==='strict')await run('strict',async()=>{
 // Separate strict-CSP contexts; no axe injection or external navigation.
 const secure=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'});
 const sp=await secure.newPage(),network=[],runtime=[];
 sp.on('request',q=>{if(!q.url().startsWith(origin+'/')&&!q.url().startsWith('data:')&&!q.url().startsWith('blob:'))network.push(q.url());if(!['GET','HEAD'].includes(q.method()))network.push(q.method()+' '+q.url());});
 sp.on('pageerror',e=>runtime.push(e.message));
 await sp.goto(origin+'/');
 await sp.keyboard.press('Tab');
 report.checks.push({name:'UE-045 keyboard skip link is first focus',pass:await sp.locator('a.skip:focus').count()===1});
 await sp.keyboard.press('Enter');
 report.checks.push({name:'UE-045 skip link moves focus to main',pass:await sp.locator('main:focus').count()===1});
 await sp.locator('.mobile-navigation summary').focus();await sp.keyboard.press('Enter');
 report.checks.push({name:'UE-045 mobile menu opens by keyboard',pass:await sp.locator('.mobile-navigation[open]').count()===1});
 await sp.locator('.mobile-navigation a[href="/research/"]').focus();
 await Promise.all([sp.waitForURL(origin+'/research/',{timeout:10000}),sp.keyboard.press('Enter')]);
 report.checks.push({name:'UE-045 mobile keyboard reaches research',pass:new URL(sp.url()).pathname==='/research/'});
 await sp.goto(origin+'/economics/intelligence/evidence/budget/');
 await sp.locator('.table-wrap').focus();
 report.checks.push({name:'UE-045 economic table scroll region keyboard focus',pass:await sp.locator('.table-wrap:focus[role=region]').count()===1&&await sp.locator('.table-wrap th[scope=col]').count()===3});
 await sp.goto(origin+'/search/?q=refrigeration');await sp.locator('#search-results li').first().waitFor({state:'visible'});
 await sp.goto(origin+'/economics/calculator/');await sp.locator('#results strong').first().waitFor({state:'visible'});
 report.checks.push({name:'UE-045 strict CSP network and runtime smoke',pass:network.length===0&&runtime.length===0,network,runtime});
 await secure.close();
 const offline=await browser.newContext({viewport:{width:320,height:568},javaScriptEnabled:false});
 const op=await offline.newPage();
 await op.goto(origin+'/research/discovery/topics/science/');
 await op.locator('.research-pager').first().getByRole('link',{name:'Page 2',exact:true}).click();
 report.checks.push({name:'UE-045 static pathway works without JavaScript',pass:new URL(op.url()).pathname==='/research/discovery/topics/science/page-2/'&&(await op.locator('.pathway-count').innerText()).includes('4–6 of 10')});
 await offline.close();
 });
 // Reflow proxy: 320 CSS pixels equals a 1280px viewport at 400% browser zoom.
 // Browser zoom and text spacing still require human confirmation.
 if(shard==='all'||shard==='reflow')await run('reflow',async()=>{
 const reflow=await browser.newContext({viewport:{width:320,height:800},bypassCSP:true});
 const rp=await reflow.newPage();
 const reflowRoutes=['/research/discovery/','/legislators/legal/findings/repackaging/','/safety/appraisal/washing/','/legislators/papers/science/read/','/economics/intelligence/evidence/budget/'];
 for(const route of reflowRoutes){
  await rp.goto(origin+route);
  await rp.addStyleTag({content:'main p,main li,main a,main h1,main h2,main summary,main td,main th{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}main p{margin-bottom:2em!important}'});
  const detail=await rp.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,heading:!!document.querySelector('h1'),overflows:[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+2&&!e.closest('.table-wrap')}).slice(0,8).map(e=>({tag:e.tagName,cls:String(e.className).slice(0,100)}))}));
  report.checks.push({name:'UE-051 320px spacing/reflow proxy '+route,pass:detail.heading&&detail.documentWidth<=detail.width+2,detail});
 }
 await rp.goto(origin+'/legislators/papers/science/read/');
 await rp.locator('.paper-contents summary').focus();await rp.keyboard.press('Enter');
 report.checks.push({name:'UE-051 reading-room section index opens by keyboard',pass:await rp.locator('.paper-contents[open] a').count()===10});
 await rp.locator('.paper-contents a[href="#paper-section-9"]').focus();await rp.keyboard.press('Enter');
 report.checks.push({name:'UE-051 reading-room section jump resolves and focuses heading',pass:new URL(rp.url()).hash==='#paper-section-9'&&await rp.locator('#paper-section-9:focus').count()===1});
 for(const id of ['legal','science','economics','precedents','implementation']){
  await rp.goto(origin+'/legislators/papers/'+id+'/read/');
  report.checks.push({name:'UE-051 complete HTML reading alternative '+id,pass:await rp.locator('.reading-room article').count()===9&&await rp.locator('.reading-room .section-citations').count()===9&&await rp.locator('#paper-references').count()===1});
 }
 await reflow.close();
 });
 if(shard==='all'||shard==='mobile')await run('mobile',async()=>{
 const mobile=await browser.newContext({viewport:{width:390,height:844}});
 const mp=await mobile.newPage();
 const dashboardRoutes=['/research/','/legislators/','/safety/science/','/arkansas/','/citizens/'];
 for(const route of dashboardRoutes){
  await mp.goto(origin+route);
  report.checks.push({name:'UE-053 tall mobile editorial note and numbered navigation '+route,pass:await mp.locator('.mobile-research-brief').isVisible()&&await mp.locator('.premium-index img').count()===0&&await mp.locator('.premium-index .premium-number').count()===await mp.locator('.premium-index a').count()});
 }
 await mp.goto(origin+'/');
 report.checks.push({name:'UE-053 tall mobile homepage evidence snapshot',pass:await mp.locator('.home-evidence').isVisible()&&await mp.locator('.home-evidence-grid a:visible').count()===4});
 await mp.goto(origin+'/legislators/');
 report.checks.push({name:'UE-053 direct counsel worklist and research packet access',pass:await mp.locator('.premium-index a[href="/legislators/legal/findings/"]').count()===1&&await mp.locator('.premium-metrics a[href="/legislators/packet/"]').count()===1});
 await mp.goto(origin+'/safety/science/');
 report.checks.push({name:'UE-053 direct safeguard appraisal access',pass:await mp.locator('.premium-index a[href="/safety/appraisal/"]').count()===1});
 await mp.setViewportSize({width:320,height:568});
 await mp.goto(origin+'/');
 report.checks.push({name:'UE-053 compact homepage keeps evidence readable below narrative',pass:await mp.locator('.home-evidence').isVisible()&&await mp.locator('.home-reading').isVisible()});
 await mp.goto(origin+'/legislators/');
 report.checks.push({name:'UE-053 compact dashboard keeps takeaway hidden and destinations visible',pass:!(await mp.locator('.mobile-research-brief').isVisible())&&await mp.locator('.premium-index a:visible').count()===5});
 await mobile.close();
 });
 if(shard==='all'||shard==='metadata')await run('metadata',async()=>{
 const meta=await browser.newContext({viewport:{width:390,height:844}});
 const pp=await meta.newPage();
 const canonical=JSON.parse(fs.readFileSync('website/public-resources.json','utf8'));
 const pm=await (await meta.request.get(origin+'/downloads/publication-manifest.json')).json();
 report.checks.push({name:'UE-057 publication manifest matches compilation date and language',pass:pm.asOf===canonical.asOf&&pm.edition==='1.6'&&pm.documentLanguage==='en-US'&&pm.documents.length===7});
 await pp.goto(origin+'/legislators/packet/');
 report.checks.push({name:'UE-057 collection shows compilation date and retains HTML alternatives',pass:(await pp.locator('.publication-snapshot').innerText()).includes(canonical.asOf)&&await pp.locator('main a[href^="/legislators/papers/"][href$="/read/"]').evaluateAll(es=>new Set(es.map(e=>e.getAttribute('href'))).size)===5});
 await pp.goto(origin+'/citizens/media/fact-sheet/');
 const mm=await (await meta.request.get(origin+'/downloads/media-manifest.json')).json();
 report.checks.push({name:'UE-057 fact sheet and media compilation dates align, original census year preserved',pass:mm.asOf===canonical.asOf&&(await pp.locator('main').innerText()).includes('Research snapshot '+canonical.asOf)&&(await pp.locator('main').innerText()).includes('2022')});
 report.checks.push({name:'UE-057 full fact sheet HTML alternative matches four canonical media records',pass:await pp.locator('.reading-room article').count()===4&&await pp.locator('.reading-room article .sources').count()===4&&mm.records.length===4&&mm.records.every(x=>x.title)&&(await pp.locator('main').innerText()).includes('Full HTML alternative to the PDF')});
 // UE-080.2: source-backed visual panels and immediate discovery, across four viewports.
 for(const width of [1440,1366,390,320]){
  await pp.setViewportSize({width,height:width>=1366?900:844});
  for(const [route,selector,count] of [['/','.command-pathways a',6],['/research/','.command-pathways a',6],['/legislators/','.discipline-law .discipline-paper-grid a',5],['/safety/science/','.discipline-science .intel-bar',4],['/arkansas/','.discipline-agriculture .intel-bar',2],['/economics/','.discipline-economics .intel-bar',2]]){
   await pp.goto(origin+route,{waitUntil:'domcontentloaded'});
   const items=pp.locator(selector);
   const pass=await items.count()===count&&await items.evaluateAll(es=>es.every(e=>e.getBoundingClientRect().height>0))&&await pp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2);
   report.checks.push({name:'UE-080.2 visual inventory '+route+' '+width,pass});
   await pp.screenshot({path:path.join(out,'ue-080-2-'+width+'-'+(route==='/'?'home':route.replaceAll('/','-').replace(/^-|-$/g,''))+'.png'),fullPage:true,timeout:15000});
  }
 }
 // UE-080.3: depth-aware search and graph navigation, no external requests.
 await pp.setViewportSize({width:390,height:844});
 await pp.goto(origin+'/search/?q=refrigeration&category=bill&elevation=500');
 await poll(pp,()=>document.querySelector('#search-status').textContent.includes('results'));
 const searchItems=pp.locator('#search-results li');
 report.checks.push({name:'UE-080.3 depth and discipline filters',pass:await searchItems.count()>0&&await searchItems.evaluateAll(es=>es.every(e=>e.querySelector('a').pathname.startsWith('/bill/')&&e.querySelector('.search-result-status')?.textContent))});
 await pp.screenshot({path:path.join(out,'ue-080-3-search-mobile.png'),fullPage:true});
 await pp.goto(origin+'/bill/eligibility/');
 report.checks.push({name:'UE-080.3 graph orientation and contextual links',pass:await pp.locator('.research-trail [aria-current=page]').count()===1&&await pp.locator('.research-levels [aria-current=step]').count()===1&&await pp.locator('.related-evidence li a').count()>0});
 await pp.locator('.related-evidence summary').click();
 await pp.screenshot({path:path.join(out,'ue-080-3-reading-mobile.png'),fullPage:true});
 await meta.close();
 });
}catch(e){report.critical.push({reason:'Browser or interaction test: '+e.message});}
finally{
 if(browser)await browser.close();
 server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
 report.complete=report.expectedTaskIds?.length===report.completedTaskIds.length&&report.expectedTaskIds.every(id=>report.completedTaskIds.includes(id));
 if(!report.complete)report.critical.push({reason:'Incomplete shard task coverage'});
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 const categoryCounts={};for(const o of report.observations)for(const c of o.categories||[])categoryCounts[c]=(categoryCounts[c]||0)+1;
 const observationSummary=report.observations.map(({route,viewport,categories,verticalOverflow,violations,images})=>({route,viewport,categories,verticalOverflow,violations,images}));
 fs.writeFileSync(path.join(out,'observation-summary.json'),JSON.stringify({commit:report.commit,categoryCounts,observationSummary},null,2)+'\n');
 console.log(JSON.stringify({pages:report.pages.length,checks:report.checks,critical:report.critical,observations:report.observations.length,categoryCounts,nonLayoutObservations:observationSummary.filter(o=>o.categories.some(c=>c!=='detail_vertical_scroll')),layoutSummary:report.pages.filter(p=>p.verticalOverflow>12).map(p=>({route:p.route,viewport:p.viewport,overflow:p.verticalOverflow,largest:p.layout.largest.slice(0,2)}))},null,2));
 if(report.critical.length||report.checks.some(x=>!x.pass))process.exitCode=1;
}
