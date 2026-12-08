import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
import {implementationAnalyses} from './implementation-analyses.mjs';
import {legalAnalyses} from './legal-analyses.mjs';
import {safeguardAnalyses} from './safeguard-analyses.mjs';
import {transactionAnalyses} from './transaction-analyses.mjs';
import {resourceSubjectStories} from './resource-subjects.mjs';
import {agricultureSubjectStories} from './agriculture-subjects.mjs';
import {economicsSubjectStories} from './economics-subjects.mjs';
import {evidenceSubjectStories} from './evidence-subjects.mjs';
import {createReviewRegister} from '../research/models/review-register.mjs';
import {scienceSubjectStories} from './science-subjects.mjs';
import {legislativeSubjectStories} from './legislative-subjects.mjs';
import {createBillVisuals} from './bill-visuals.mjs';
import {createReading,homeStory,overviewStory,billStory,topicStories,sectionContext,hubStories} from './reading-narratives.mjs';
import {reviewCenter} from './review-center.mjs';
import {discovery} from './discovery.mjs';
import {discoveryAnalyses} from './discovery-analyses.mjs';
import {publicResources} from './public-resources.mjs';
import {reviewPaperAnalyses} from './review-paper-analyses.mjs';
import {publicLearningAnalyses} from './public-learning-analyses.mjs';
import {legalIntelligence} from './legal-intelligence.mjs';
import {scienceCenter} from './science-center.mjs';
import {scientificAnalyses} from './scientific-analyses.mjs';
import {safetyAppraisalAnalyses} from './safety-appraisal-analyses.mjs';
import {geography} from './geography.mjs';
import {economicsCenter} from './economics-center.mjs';
import {economicMethodAnalyses} from './economic-method-analyses.mjs';
import {countyAnalyses01} from './county-analyses-01.mjs';
import {countyAnalyses02} from './county-analyses-02.mjs';
import {countyAnalyses03} from './county-analyses-03.mjs';
import {countyAnalyses04} from './county-analyses-04.mjs';
import {countyAnalyses05} from './county-analyses-05.mjs';
import {mediaCenter} from './media-center.mjs';
import {researchDashboard,agricultureDashboard,economicDashboard} from './premium-dashboards.mjs';
const data=JSON.parse(fs.readFileSync('website/bill-explorer.json','utf8'));
const sci=JSON.parse(fs.readFileSync('research/data/scientific-evidence.json','utf8'));
const states=JSON.parse(fs.readFileSync('research/data/state-egg-regulations.json','utf8'));
const econ=JSON.parse(fs.readFileSync('research/data/agricultural-economics.json','utf8'));
const draft=fs.readFileSync(data.draftPath,'utf8');
const law=draft.slice(draft.indexOf('SECTION 1.'),draft.indexOf('## Alternative A'));
const out='dist';fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const routes=new Map();
const searchRecords=[];
const navigationGraph=JSON.parse(fs.readFileSync('website/architecture/narrative-map.json','utf8'));
const graphByRoute=new Map(navigationGraph.nodes.map(n=>[n.route,n]));
const graphById=new Map(navigationGraph.nodes.map(n=>[n.id,n]));
const elevationLabels={30000:'Big picture',15000:'Research center',5000:'Subject overview',500:'Advanced analysis',5:'Source detail'};
const routeLevel=(route,level)=>graphByRoute.get(route)?.level||Number((level.match(/^([\d,]+) FT/)||[])[1]?.replaceAll(',',''))||null;
const photoManifest=JSON.parse(fs.readFileSync('website/photo-assets.json','utf8'));
const photos=Object.fromEntries(photoManifest.assets.map(p=>[p.id,p]));
assert.equal(Object.keys(photos).length,photoManifest.assets.length);
for(const id of ['eggs','capitol','books','hen','river'])assert.ok(photos[id],'Required photo missing: '+id);
fs.mkdirSync(path.join(out,'photos'),{recursive:true});
// UE-021D: immutable local licensed JPEGs, no external image fetch or fallback.
const photoBundle=JSON.parse(fs.readFileSync('website/photo-bundle.json','utf8'));
assert.equal(photoBundle.assets.length,photoManifest.assets.length);
assert.equal(new Set(photoBundle.assets.map(p=>p.id)).size,photoManifest.assets.length);
for(const p of photoManifest.assets){
 const asset=photoBundle.assets.find(a=>a.id===p.id);
 assert.ok(asset,'Missing local photo: '+p.id);
 const bytes=Buffer.from(asset.base64,'base64');
 assert.equal(bytes.length,asset.bytes,'Photo length mismatch: '+p.id);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256,'Photo checksum mismatch: '+p.id);
 assert.ok(bytes[0]===255&&bytes[1]===216&&bytes.at(-2)===255&&bytes.at(-1)===217,'Invalid JPEG: '+p.id);
 fs.writeFileSync(path.join(out,'photos',p.id+'.jpg'),bytes);
 p.src='/photos/'+p.id+'.jpg';
}
// UE-066 owner photos: originals stay outside the publish directory.
execFileSync('python3',['website/prepare-owner-photos.py',out],{stdio:'inherit'});
const ownerPhotos=JSON.parse(fs.readFileSync(path.join(out,'photos','owner-manifest.json'),'utf8')).published;
for(const p of ownerPhotos)photos[p.id]={...p,src:'/photos/'+p.id+'.jpg'};
photos.eggs=photos['owner-bowl'];photos.hen=photos['owner-pasture'];photos.capitol=photos['owner-capitol'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,label,cls='')=>'<a class="'+cls+'" href="'+esc(url)+'">'+esc(label)+'</a>';
const photo=(id,cls='',decorative=false)=>{const p=photos[id];return '<img class="'+cls+'" src="'+esc(p.src)+'" alt="'+(decorative?'':esc(p.alt))+'" '+(id==='eggs'?'fetchpriority="high"':'loading="lazy"')+' decoding="async">';};
const {article:reading,para:readingParagraph}=createReading({esc,link});
execFileSync('python3',['website/render-bill-visuals.py',out],{stdio:'inherit'});
const billVisuals=createBillVisuals({esc,link,manifest:JSON.parse(fs.readFileSync(path.join(out,'downloads','bill-visuals','manifest.json'),'utf8'))});
const nav=[['/','Home'],['/bill/','The Bill'],['/research/','Research'],['/safety/','Safety'],['/economics/','Economics'],['/arkansas/','Arkansas'],['/legislators/','Legislators'],['/citizens/','Citizens']];
function page(route,title,level,body,shareMeta=null){
 assert.ok(!routes.has(route),'Duplicate page '+route);
 if(publicLearningAnalyses[route]) body+=reading(publicLearningAnalyses[route],'provision-reading');
 if(hubStories[route]&&!scienceSubjectStories[route]){
  const headerEnd=body.match(/<div class="(?:premium-heading|section-hero)[\s\S]*?<div class="section-photo">[\s\S]*?<\/div><\/div>/);
  if(!headerEnd)throw Error('Narrative hub missing photographic header: '+route);
  const end=headerEnd.index+headerEnd[0].length;
  body=route==='/research/'?body.slice(0,end)+researchEntry('research')+body.slice(end)+reading(hubStories[route],'hub-reading'):body.slice(0,end)+reading(hubStories[route],'hub-reading')+body.slice(end);
 }
 // UE-071: preserve the existing navigation/header architecture and use the
 // owner photograph for selected legislative/editorial entry pages.
 const capitolHeaders=new Set(['/bill/topics/access/','/bill/topics/standards/','/bill/topics/implementation/','/bill/options/','/bill/history/','/legislators/legal/','/legislators/legal/state/','/legislators/papers/','/legislators/packet/','/research/legal/','/bill/status/']);
 if(capitolHeaders.has(route)){
  const heading=body.match(/<h1>[\s\S]*?<\/h1><p class="lede">[\s\S]*?<\/p>/);
  assert.ok(heading,'Missing Capitol header insertion point '+route);
  body=body.replace(heading[0],'<div class="section-hero nav-photo-heading" data-header-photo="capitol"><div>'+heading[0]+'</div><div class="section-photo"><img src="/photos/owner-capitol.jpg" alt="" decoding="async"></div></div>');
 }
 // UE-076.1: explanatory prose precedes supplementary comparisons and records.
 if(legislativeSubjectStories[route]){
  const header=body.match(/<div class="section-hero nav-photo-heading"[\s\S]*?<div class="section-photo">[\s\S]*?<\/div><\/div>/);
  assert.ok(header,'Missing legislative subject heading '+route);
  const end=header.index+header[0].length;
  const diagrams={
   '/bill/topics/access/':['Which sales would the new subsection cover?',[['Producer','Own Arkansas chicken flock; fewer than 700 hens'],['Direct sale','Producer or authorized employee; in Arkansas'],['Household','Personal or household consumption']],'All proposed conditions must be met. No resale, food service, interstate sales or other producers’ eggs.'],
   '/bill/topics/standards/':['Proposed safeguards across the sale',[['Screen','Clean, intact shells; reject defects'],['Pack and disclose','Suitable carton, washing status, identity and dates'],['Keep cold and record','45°F ambient ceiling through transfer; batch records']],'Illustrates the working draft only. Independent safety review is outstanding.'],
   '/bill/topics/implementation/':['Proposed sequence before a new route is operative',[['Legislative action','No filing or enactment confirmed'],['Rules and guidance','Agency coordination; legal and safety questions'],['Operative date','January 1, 2028 is provisional']],'This is a conditional implementation model, not an official schedule.']
  };
  const diagram=diagrams[route];
  const visual=diagram?'<figure class="subject-flow"><figcaption><strong>'+esc(diagram[0])+'</strong></figcaption><ol>'+diagram[1].map(([t,d])=>'<li><strong>'+esc(t)+'</strong><span>'+esc(d)+'</span></li>').join('')+'</ol><p>'+esc(diagram[2])+'</p></figure>':'';
  body=body.slice(0,end)+reading(legislativeSubjectStories[route],'legislative-subject-reading'+(route.startsWith('/bill/topics/')?' topic-reading':''))+visual+body.slice(end);
 }
 // UE-076.2 — integrate the article first, then existing evidence records.
 if(scienceSubjectStories[route]){
  const photoIds={'/safety/bloom/':'owner-washed-close','/safety/storage/':'owner-carton','/safety/handling/':'owner-gathered','/research/studies/':'owner-bowl','/safety/appraisal/':'owner-trays'};
  if(photoIds[route]){
   const heading=body.match(/<h1>[\s\S]*?<\/h1><p class="lede">[\s\S]*?<\/p>/);
   assert.ok(heading,'Missing science subject heading '+route);
   body=body.replace(heading[0],'<div class="section-hero nav-photo-heading" data-header-photo="'+esc(photoIds[route])+'"><div>'+heading[0]+'</div><div class="section-photo">'+photo(photoIds[route],'',true)+'</div></div>');
  }
  const header=body.match(/<div class="(?:section-hero nav-photo-heading|premium-heading)[\s\S]*?<div class="section-photo">[\s\S]*?<\/div><\/div>/);
  assert.ok(header,'Missing science subject photo header '+route);
  const end=header.index+header[0].length;
  const diagrams={
   '/safety/bloom/':'<figure class="science-subject-figure"><figcaption><strong>Eggshell barriers — conceptual cross section</strong></figcaption><svg viewBox="0 0 330 157" role="img" aria-label="Conceptual cross section: cuticle outside mineral shell, membranes beneath shell. Pores are not completely sealed."><rect x="12" y="22" width="140" height="10" rx="3" fill="#71865f"/><rect x="12" y="34" width="140" height="58" fill="#d6b68b"/><path d="M54 34 C44 50 67 66 52 92 M104 34 C114 51 89 69 106 92" stroke="#fff8ea" stroke-width="7" fill="none"/><rect x="12" y="94" width="140" height="8" fill="#b9ab9b"/><rect x="12" y="104" width="140" height="9" fill="#e9ded0"/><g stroke="#344f38" fill="none"><path d="M152 27H172"/><path d="M152 62H172"/><path d="M152 104H172"/></g><g fill="#263d32" font-size="12"><text x="179" y="31">Cuticle / bloom</text><text x="179" y="59">Mineral shell</text><text x="179" y="74">with pores</text><text x="179" y="108">Membranes</text></g></svg><p>Not to scale. The cuticle is a contributor to the barrier, not a perfect seal. '+link('/research/studies/sci-001/','Source: SCI-001')+'</p></figure>',
   '/safety/storage/':'<figure class="science-subject-figure"><figcaption><strong>Two temperatures, two contexts</strong></figcaption><div class="science-temperature"><div><strong>45°F</strong><span>Proposed ambient ceiling from packing through transfer, subject to applicable law.</span></div><div><strong>40°F</strong><span>FDA household refrigerator maximum.</span></div></div><p>Neither temperature makes an egg sterile. Experimental storage durations are not household safety advice. '+link('/bill/refrigeration/','Draft condition')+' · '+link('/research/studies/sci-012/','FDA guidance')+'</p></figure>',
   '/safety/handling/':'<figure class="science-subject-figure"><figcaption><strong>Safety is a chain of controls</strong></figcaption><ol class="science-process"><li><strong>Collect and screen</strong><span>Clean nests, frequent collection; reject cracked eggs.</span></li><li><strong>Pack and keep cold</strong><span>Suitable containers, disclosure and applicable cold-chain controls.</span></li><li><strong>Prepare safely</strong><span>Wash hands and surfaces; cook thoroughly.</span></li></ol><p>Conceptual summary of guidance and proposed conditions, not an approved commercial protocol. '+link('/research/studies/sci-013/','CDC guidance')+' · '+link('/research/studies/sci-012/','FDA guidance')+'</p></figure>',
   '/safety/science/':'<figure class="science-subject-figure"><figcaption><strong>Different endpoints answer different questions</strong></figcaption><div class="science-endpoints"><div><strong>Physical quality</strong><span>Weight, shell and albumen characteristics.</span></div><div><strong>Microbial findings</strong><span>Surface recovery, viable organisms and penetration.</span></div><div><strong>Spoilage</strong><span>Observable deterioration and spoilage organisms.</span></div><div><strong>Human illness</strong><span>Clinical cases and exposure context.</span></div></div><p>These measures are not interchangeable. '+link('/research/claims/cl-06/','Comparative illness risk remains unresolved')+'.</p></figure>',
   '/research/studies/':'<figure class="science-subject-figure"><figcaption><strong>Read each study in context</strong></figcaption><ol class="science-process"><li><strong>Design</strong><span>What was measured, in which eggs and conditions?</span></li><li><strong>Finding</strong><span>What did the study actually observe?</span></li><li><strong>Limits</strong><span>What cannot be inferred from that result?</span></li></ol><p>Research method, not a ranking of study quality. '+link('/research/claims/','Read claim assessments')+'</p></figure>',
   '/safety/appraisal/':'<figure class="science-subject-figure"><figcaption><strong>Eight unresolved control areas</strong></figcaption><div class="science-endpoints">'+[['Flock','flock'],['Collection','collection'],['Washing','washing'],['Packaging','packaging'],['Temperature','temperature'],['Household use','consumer'],['Traceability','traceability'],['Validation','verification']].map(([t,id])=>'<div><strong>'+esc(t)+'</strong><span>Independent review outstanding</span></div>').join('')+'</div><p>Research worklist only; not a validated hazard-control plan.</p></figure>'
  };
  body=body.slice(0,end)+reading(scienceSubjectStories[route],'science-subject-reading')+diagrams[route]+body.slice(end);
 }
 // UE-076.3: research articles before supporting indexes, original sources and tools.
 if(evidenceSubjectStories[route]){
  const photoIds={'/research/claims/':'owner-washed-close','/research/states/':'owner-carton','/research/legal/':'owner-capitol','/research/discovery/':'owner-bowl','/legislators/review/':'owner-capitol'};
  if(route!=='/research/legal/'){
   const heading=body.match(/<h1>[\s\S]*?<\/h1><p class="lede">[\s\S]*?<\/p>/);
   assert.ok(heading,'Missing evidence subject heading '+route);
   body=body.replace(heading[0],'<div class="section-hero nav-photo-heading" data-header-photo="'+esc(photoIds[route])+'"><div>'+heading[0]+'</div><div class="section-photo">'+photo(photoIds[route],'',true)+'</div></div>');
  }
  const header=body.match(/<div class="section-hero nav-photo-heading"[\s\S]*?<div class="section-photo">[\s\S]*?<\/div><\/div>/);
  assert.ok(header,'Missing evidence subject photo header '+route);
  const end=header.index+header[0].length;
  const tally=(records,key,labels)=>Object.entries(labels).map(([value,label])=>[label,records.filter(x=>x[key]===value).length]);
  const bars=(title,rows,total,note)=>'<figure class="evidence-subject-figure"><figcaption><strong>'+esc(title)+'</strong></figcaption><ul class="evidence-bars">'+rows.map(([label,count])=>'<li><div><strong>'+esc(label)+'</strong><span>'+count+' / '+total+'</span></div><progress value="'+count+'" max="'+total+'" aria-label="'+esc(label)+'"></progress></li>').join('')+'</ul><p>'+esc(note)+'</p></figure>';
  const flow=(title,items,note)=>'<figure class="evidence-subject-figure"><figcaption><strong>'+esc(title)+'</strong></figcaption><ol class="science-process">'+items.map(([t,d])=>'<li><strong>'+esc(t)+'</strong><span>'+esc(d)+'</span></li>').join('')+'</ol><p>'+esc(note)+'</p></figure>';
  let visual='';
  if(route==='/research/claims/')visual=bars('Project claim assessments',tally(sci.claims,'status',{supported:'Supported',supported_with_qualification:'Supported with qualification',not_supported:'Not supported as written',unresolved:'Unresolved'}),sci.claims.length,'Dated project classifications; not independent expert findings or a vote count.');
  if(route==='/research/states/')visual=bars('Scoped washing classifications',tally(states.states,'washingModel',{explicit_unwashed:'Explicit unwashed',mandatory_wash:'Mandatory wash',dry_cleaning_recognized:'Dry cleaning recognized',cleanliness_standard:'Cleanliness standard',unresolved:'Unresolved'}),states.states.length,'Specific reviewed pathways, not blanket state permissions. No completed independent state legal review.');
  if(route==='/research/legal/')visual=flow('Identify the kind of legal source',[['Enacted text','Official acts and authoritative consolidated statutes'],['Administrative requirements','Rules, effective dates and applicable federal obligations'],['Interpretation and proposal','Guidance, crosswalk, draft language and open counsel questions']],'Source authority and applicability must be examined separately; a draft is not law.');
  if(route==='/research/discovery/')visual=flow('Trace a question through the evidence',[['Claim or question','Identify the exact proposition and its scope'],['Recorded relationships','Citation, containment, shared URL or editorial link'],['Original evidence and review','Inspect results, limitations and open dependencies']],'A relationship does not establish agreement or independent replication.');
  if(route==='/legislators/review/'){
   const register=createReviewRegister();
   visual=bars('Prepared independent review assignments',register.groups.map(g=>[g.title,register.counts[g.id]]),register.items.length,'All assignments are unassigned; zero completed independent reviews. Counts are workload, not acceptance.');
  }
  body=body.slice(0,end)+reading(evidenceSubjectStories[route],'evidence-subject-reading')+visual+body.slice(end);
 }
 // UE-076.4: substantial economics articles before optional models and records.
 if(economicsSubjectStories[route]){
  const photoIds={'/economics/hand-washing/':'owner-washed','/economics/costs/':'owner-harvest','/economics/demand/':'owner-carton','/economics/intelligence/':'owner-trays'};
  const heading=body.match(/<h1>[\s\S]*?<\/h1><p class="lede">[\s\S]*?<\/p>/);
  assert.ok(heading,'Missing economics subject heading '+route);
  body=body.replace(heading[0],'<div class="section-hero nav-photo-heading" data-header-photo="'+esc(photoIds[route])+'"><div>'+heading[0]+'</div><div class="section-photo">'+photo(photoIds[route],'',true)+'</div></div>');
  const header=body.match(/<div class="section-hero nav-photo-heading"[\s\S]*?<div class="section-photo">[\s\S]*?<\/div><\/div>/);
  assert.ok(header,'Missing economics subject photo header '+route);
  const end=header.index+header[0].length;
  const figure=(title,html,note)=>'<figure class="economics-subject-figure"><figcaption><strong>'+esc(title)+'</strong></figcaption>'+html+'<p>'+esc(note)+'</p></figure>';
  const flow=items=>'<ol class="science-process">'+items.map(([t,d])=>'<li><strong>'+esc(t)+'</strong><span>'+esc(d)+'</span></li>').join('')+'</ol>';
  const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
  let visual='';
  if(route==='/economics/hand-washing/')visual=figure('Gross washing time at 200 eggs per day','<ul class="evidence-bars">'+[30,45,60].map(s=>'<li><div><strong>'+s+' seconds per egg</strong><span>'+200*s/60+' min/day</span></div><progress value="'+200*s/60+'" max="200" aria-label="'+s+' seconds per egg"></progress></li>').join('')+'</ul>','Illustrative arithmetic from one producer’s reported range. Not measured net savings.');
  if(route==='/economics/costs/'){
   const rows=econ.mobileEnterpriseBudget.reported;
   visual=figure('Published mobile laying-hen planning budget: cost per dozen','<ul class="evidence-bars">'+rows.map(r=>'<li><div><strong>'+r.hens+' hens · total cost</strong><span>'+money(r.totalCostPerDozen)+'</span></div><progress value="'+r.totalCostPerDozen+'" max="12" aria-label="'+r.hens+' hens total cost per dozen"></progress><div><strong>Labor component (included above)</strong><span>'+money(r.laborCostPerDozen)+'</span></div><progress value="'+r.laborCostPerDozen+'" max="12" aria-label="'+r.hens+' hens labor cost per dozen"></progress></li>').join('')+'</ul>','Missouri Extension G741, September 2025. Planning assumptions, not observed Arkansas costs. Labor is included in total; do not add again.');
  }
  if(route==='/economics/demand/')visual=figure('From preference to evidence',flow([['Observe current purchases','Frequency, source and quantity'],['Test neutral choices','Equal price and varied hypothetical prices'],['Evaluate the sample','Denominator, bias, missing responses and uncertainty']]),'Proposed research design only. Zero collected responses; no representative demand estimate.');
  if(route==='/economics/intelligence/')visual=figure('Keep the three economic evidence types separate',flow([['Published data','Dated inventory and production statistics'],['Planning budgets','Published assumptions for example enterprises'],['Incremental models','User-defined comparisons; positive or negative outcomes']]),'None establishes the statewide economic effect of this draft. Fiscal costs remain unmeasured.');
  body=body.slice(0,end)+reading(economicsSubjectStories[route],'economics-subject-reading')+visual+body.slice(end);
 }
 // UE-076.5: agricultural subject prose, figures and direct county access.
 if(agricultureSubjectStories[route]){
  const photoIds={'/arkansas/flocks/':'owner-flock','/arkansas/markets/':'owner-carton','/arkansas/production/':'owner-trays','/arkansas/atlas/':'owner-pasture','/arkansas/counties/':'owner-harvest'};
  const heading=body.match(/<h1>[\s\S]*?<\/h1><p class="lede">[\s\S]*?<\/p>/);
  assert.ok(heading,'Missing agriculture subject heading '+route);
  body=body.replace(heading[0],()=>'<div class="section-hero nav-photo-heading" data-header-photo="'+esc(photoIds[route])+'"><div>'+heading[0]+'</div><div class="section-photo">'+photo(photoIds[route],'',true)+'</div></div>');
  const header=body.match(/<div class="section-hero nav-photo-heading"[\s\S]*?<div class="section-photo">[\s\S]*?<\/div><\/div>/);
  assert.ok(header,'Missing agriculture subject photo header '+route);
  const end=header.index+header[0].length;
  const inv=econ.inventory.year2022,small=inv.bands.slice(0,3),sf=small.reduce((s,x)=>s+x.farms,0),sl=small.reduce((s,x)=>s+x.layers,0);
  const counties=JSON.parse(fs.readFileSync('research/data/arkansas-county-poultry.json','utf8')).counties;
  const number=n=>n.toLocaleString('en-US');
  const pct=(n,d)=>(100*n/d).toFixed(2)+'%';
  const dollars=n=>String.fromCharCode(36)+(n/1e6).toFixed(3)+'m';
  const figure=(title,html,note)=>'<figure class="agriculture-subject-figure"><figcaption><strong>'+esc(title)+'</strong></figcaption>'+html+'<p>'+esc(note)+'</p></figure>';
  const bars=(rows,max)=>'<ul class="evidence-bars">'+rows.map(([label,value,display])=>'<li><div><strong>'+esc(label)+'</strong><span>'+esc(display)+'</span></div><progress value="'+value+'" max="'+max+'" aria-label="'+esc(label)+'"></progress></li>').join('')+'</ul>';
  let visual='';
  if(route==='/arkansas/flocks/')visual=figure('Small-flock farms and small-flock layer inventory: two denominators',bars([['Share of all layer farms',100*sf/inv.farms,pct(sf,inv.farms)],['Share of all reported layers',100*sl/inv.layers,pct(sl,inv.layers)]],100),'USDA Table 30, 2022. The three smallest bands contain '+number(sf)+' farms and '+number(sl)+' layers. Shares do not measure egg sales or eligibility.');
  if(route==='/arkansas/markets/'){
   const a=econ.directFoodSales.year2017,z=econ.directFoodSales.year2022,rows=[['Direct consumer food sales · 2017',a.consumerSalesUSD],['Direct consumer food sales · 2022',z.consumerSalesUSD],['Retail markets/institutions/hubs · 2017',a.localRetailInstitutionHubSalesUSD],['Retail markets/institutions/hubs · 2022',z.localRetailInstitutionHubSalesUSD]];
   visual=figure('Historical local food sales — nominal dollars',bars(rows.map(([t,n])=>[t,n,dollars(n)]),Math.max(...rows.map(x=>x[1]))),'USDA Table 2. All qualifying food products; not egg-specific. Farm counts may overlap.');
  }
  if(route==='/arkansas/production/'){
   const rows=econ.productionValue.arkansas;
   visual=figure('Arkansas annual production and value, 2024–2025','<h3>Physical production (billion eggs)</h3>'+bars(rows.map(x=>[String(x.year),x.eggs,(x.eggs/1e9).toFixed(4)+'bn']),Math.max(...rows.map(x=>x.eggs)))+'<h3>Nominal production value (million dollars)</h3>'+bars(rows.map(x=>[String(x.year),x.valueUSD,dollars(x.valueUSD)]),Math.max(...rows.map(x=>x.valueUSD))),'USDA April 30, 2026, all eggs including hatching and table eggs. Separate scales; not retail sales or profit.');
  }
  if(route==='/arkansas/atlas/'){
   const ranked=[...counties].sort((a,b)=>b.smallFlockFarms-a.smallFlockFarms||a.name.localeCompare(b.name)).slice(0,5);
   visual=figure('Five largest county counts in the 1–399 layer bands',bars(ranked.map(c=>[c.name,c.smallFlockFarms,number(c.smallFlockFarms)+' farms']),ranked[0].smallFlockFarms),'USDA Table 19, 2022. Ranking counts farms, not market potential or population.');
  }
  if(route==='/arkansas/counties/'){
   const selected=['washington','benton','white','faulkner'].map(id=>counties.find(c=>c.id===id));
   visual=figure('Compare four county inventory compositions',bars(selected.map(c=>[c.name,100*c.smallFlockFarms/c.farmsWithLayers,number(c.smallFlockFarms)+' / '+number(c.farmsWithLayers)+' ('+pct(c.smallFlockFarms,c.farmsWithLayers)+')']),100),'Share of layer farms, not share of households. White County total layer inventory is withheld; no value is estimated.');
   visual+='<section class="county-direct-directory" aria-labelledby="county-directory-title"><h2 id="county-directory-title">Open any of the 75 county records</h2><p>Alphabetical directory · 2022 farm inventory · not seller counts.</p><ul>'+counties.map(c=>'<li>'+link('/arkansas/counties/'+c.id+'/',c.name+' County')+'<span>'+number(c.smallFlockFarms)+' farms with 1–399 layers</span></li>').join('')+'</ul></section>';
  }
  body=body.slice(0,end)+reading(agricultureSubjectStories[route],'agriculture-subject-reading')+visual+body.slice(end);
 }
 // UE-076.6: six resource subjects; leave canonical papers and artwork intact.
 if(resourceSubjectStories[route]){
  const photoIds={'/legislators/papers/':'owner-capitol','/legislators/packet/':'owner-capitol','/citizens/learn/':'owner-carton','/citizens/facts/':'owner-bowl','/citizens/participation/':'owner-capitol','/citizens/media/':'owner-harvest'};
  if(!capitolHeaders.has(route)){
   const heading=body.match(/<h1>[\s\S]*?<\/h1><p class="lede">[\s\S]*?<\/p>/);
   assert.ok(heading,'Missing resource subject heading '+route);
   body=body.replace(heading[0],()=>'<div class="section-hero nav-photo-heading" data-header-photo="'+esc(photoIds[route])+'"><div>'+heading[0]+'</div><div class="section-photo">'+photo(photoIds[route],'',true)+'</div></div>');
  }
  const header=body.match(/<div class="section-hero nav-photo-heading"[\s\S]*?<div class="section-photo">[\s\S]*?<\/div><\/div>/);
  assert.ok(header,'Missing resource subject photo header '+route);
  const end=header.index+header[0].length;
  const pub=JSON.parse(fs.readFileSync('website/public-resources.json','utf8'));
  const words=p=>p.sections.reduce((n,s)=>n+s[1].trim().split(/\s+/).length,0);
  const figure=(title,html,note)=>'<figure class="resource-subject-figure"><figcaption><strong>'+esc(title)+'</strong></figcaption>'+html+'<p>'+esc(note)+'</p></figure>';
  const flow=items=>'<ol class="science-process">'+items.map(([t,d])=>'<li><strong>'+esc(t)+'</strong><span>'+esc(d)+'</span></li>').join('')+'</ol>';
  const stats=items=>'<div class="resource-stats">'+items.map(([n,t])=>'<div><strong>'+esc(n)+'</strong><span>'+esc(t)+'</span></div>').join('')+'</div>';
  let visual='';
  if(route==='/legislators/papers/')visual=figure('Working-paper depth by discipline','<ul class="evidence-bars">'+pub.papers.map(p=>'<li><div><strong>'+link('/legislators/papers/'+p.id+'/read/',p.title)+'</strong><span>'+words(p).toLocaleString('en-US')+' words</span></div><progress value="'+words(p)+'" max="'+Math.max(...pub.papers.map(words))+'" aria-label="'+esc(p.title)+'"></progress></li>').join('')+'</ul>','Counts from the frozen working-paper text. Length measures content volume, not research quality or independent approval.');
  if(route==='/legislators/packet/')visual=figure('Choose a reading format',flow([['Full HTML','All sections, references and section jumps'],['PDF collection','Printable edition 1.6; bookmarks and linked contents'],['Markdown','Plain-text paper collection and source links']]),'Same research content; different formats. PDF accessibility is not certified.');
  if(route==='/citizens/learn/')visual=figure('Six subjects, no required sequence',stats([['6','Independent lessons'],['6','Local-only self-checks'],['0','Required registrations']]),'Read any lesson directly. No answers are submitted or stored.');
  if(route==='/citizens/facts/')visual=figure('Keep the qualification with the number',flow([['Statement','4,092 farms with 1–399 layers'],['Source and date','2022 USDA agricultural census'],['Limit','Not a count of sellers or eligible producers']]),'Example of a properly scoped factual statement.');
  if(route==='/citizens/participation/')visual=figure('Different document statuses',flow([['Discussion draft','Current project status; unofficial text'],['Official bill','Requires verified filing identity and actions'],['Enacted law','Requires verified enactment and applicable effective date']]),'Conceptual distinction, not a prediction or official schedule.');
  if(route==='/citizens/media/'){
   const posts=[...pub.citizen.posts,...JSON.parse(fs.readFileSync('website/owner-social-posts.json','utf8'))];
   visual=figure('Available media resources',stats([['4','Factual graphics'],[String(posts.length),'Social resources'],['1','Printable fact sheet']]),'Dated educational material; examine accompanying sources and limitations.');
   visual+='<section class="resource-direct-library"><h2>Open any prepared social resource</h2><ul>'+posts.map((p,i)=>'<li>'+link('/citizens/share/post-'+(i+1)+'/',p.title)+'</li>').join('')+'</ul><p>Original artwork and source-linked captions remain unchanged; nothing posts automatically.</p></section>';
  }
  body=body.slice(0,end)+reading(resourceSubjectStories[route],'resource-subject-reading')+visual+body.slice(end);
 }
 // UE-077.1: preserve verbatim text and allow keyboard scrolling in every legal preformatted region.
 body=body.replace(/<pre class="legal">/g,'<pre class="legal" tabindex="0" role="region" aria-label="Verbatim legal text; scroll to read the full text">');
 const plain=s=>String(s).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&(?:amp|lt|gt|quot|#39);/g,m=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"}[m])).replace(/\s+/g,' ').trim();
 const category=route.split('/')[1]||'home';
 if(!['/search/'].includes(route))searchRecords.push({route,title,level,category,summary:plain(body.match(/<p class="lede">([\s\S]*?)<\/p>/)?.[1]||body).slice(0,230),text:plain(body),elevation:routeLevel(route,level),editorialStatus:graphByRoute.get(route)?.editorialStatus||null});
 const premium=['/research/','/arkansas/','/safety/science/','/legislators/','/citizens/'].includes(route);
 const dashboard=['/citizens/','/legislators/','/research/','/safety/science/','/arkansas/','/research/states/map/','/citizens/media/','/arkansas/counties/','/economics/intelligence/scenarios/','/economics/intelligence/sensitivity/','/bill/status/'].includes(route);
 const n=nav.map(([u,t])=>'<a href="'+u+'"'+((u==='/'?route===u:route.startsWith(u))?' aria-current="page"':'')+'>'+t+'</a>').join('');
 const socialHead=shareMeta?'<meta property="og:type" content="website"><meta property="og:site_name" content="Arkansas Unwashed Eggs"><meta property="og:title" content="'+esc(title)+' | Arkansas Unwashed Eggs"><meta property="og:description" content="'+esc(shareMeta.description)+'"><meta property="og:url" content="'+esc(shareMeta.canonical)+'"><meta property="og:image" content="https://unwashed-eggs.netlify.app'+esc(shareMeta.image)+'"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="'+esc(title)+' — discussion-draft research"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(shareMeta.description)+'"><meta name="twitter:image" content="https://unwashed-eggs.netlify.app'+esc(shareMeta.image)+'">':'';
 routes.set(route,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+' | Arkansas Unwashed Eggs</title><link rel="stylesheet" href="/style.css">'+socialHead+'</head><body><a class="skip" href="#main">Skip to content</a><header><a class="brand" href="/"><span class="mark" aria-hidden="true"><svg viewBox="0 0 45 48" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M22 3C15 3 5 20 5 30a17 17 0 0 0 34 0C39 20 29 3 22 3Z"/><path d="M9 31c0 7 5 12 12 13M14 21l2-4M29 15l2 4"/></svg></span><span>ARKANSAS<br><strong>UNWASHED EGGS</strong><small>CONSUMER CHOICE ACT</small></span></a><nav class="desktop-nav" aria-label="Primary">'+n+'</nav><details class="mobile-navigation"><summary>Menu</summary><nav aria-label="Mobile navigation">'+n+link("/search/","Search")+'</nav></details><span class="edition">RESEARCH EDITION · 2027</span></header><div class="notice">Discussion draft v'+esc(data.draftVersion)+' · Not filed or enacted · Current law remains in effect</div><main id="main" tabindex="-1" class="'+(route==='/'?'home':'interior'+(dashboard?' dashboard':'')+(premium?' premium-dashboard':'')+(route==='/research/discovery/'?' discovery-hub':'')+(hubStories[route]||legislativeSubjectStories[route]||scienceSubjectStories[route]||evidenceSubjectStories[route]||economicsSubjectStories[route]||agricultureSubjectStories[route]||resourceSubjectStories[route]?' narrative-hub':'') )+'"><div class="eyebrow">'+esc(level)+'</div>'+body+'</main><footer>Independent legislative research · '+esc(data.asOf)+' · Not legal advice · '+link('/research/','Sources & limitations')+' · '+link('/photo-credits/','Photo credits')+' · '+link('/search/','Search the library')+'</footer></body></html>');
}
// UE-080.1: accessible, local-only research entry points; no intake or new factual claims.
const researchEntry=(kind)=>'<section class="command-entry" aria-label="Research command center"><div class="command-intro"><span class="command-kicker">RESEARCH COMMAND CENTER</span><h2>'+ (kind==='home'?'Find your starting point':'Explore the evidence') +'</h2><p>Follow a research pathway or search the source-linked library.</p></div><a class="command-search" href="/search/"><span aria-hidden="true">⌕</span><strong>Search the research library</strong><span aria-hidden="true">→</span></a><nav class="command-pathways" aria-label="Research pathways">'+[
 ['/bill/','01','Legislation','Draft text and policy options'],
 ['/safety/science/','02','Science & safety','Studies, claims and safeguards'],
 ['/arkansas/','03','Arkansas agriculture','County data and farm inventories'],
 ['/economics/','04','Economics','Costs, models and assumptions'],
 ['/research/states/','05','State comparisons','Regulatory scope and limitations'],
 ['/legislators/papers/','06','Working papers','Five research disciplines']
].map(([url,n,title,desc])=>'<a href="'+url+'"><span class="command-number" aria-hidden="true">'+n+'</span><span><strong>'+esc(title)+'</strong><small>'+esc(desc)+'</small></span><span class="command-arrow" aria-hidden="true">→</span></a>').join('')+'</nav><div class="command-audience">'+link('/legislators/','Legislator resources')+link('/citizens/','Citizen learning')+link('/research/discovery/','Research discovery')+'</div></section>';
const back=(u,t)=>'<div class="breadcrumbs">'+link(u,'← '+t)+'</div>';
const h=(title,desc)=>'<h1>'+esc(title)+'</h1><p class="lede">'+esc(desc)+'</p>';
const cards=(items)=>'<div class="cards">'+items.map(([url,ref,title,desc])=>'<a class="tile" data-compact="'+(url.startsWith('/')?'true':'false')+'" href="'+esc(url)+'"><span class="kicker">'+esc(ref)+'</span><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p><span class="arrow">Explore →</span></a>').join('')+'</div>';
page('/','Home','30,000 FT / THE BIG PICTURE',
 '<div class="hero editorial-hero" data-header-photo="owner-golden"><div class="hero-copy"><span class="hero-tag">ARKANSAS POLICY RESEARCH · 2027</span>'+h('A carton of eggs. A choice for Arkansas.','What a new way to sell eggs could mean for local farms and your family.')+'</div><figure class="hero-photo">'+photo('owner-golden','hero-eggs')+'<figcaption>Original farm photography · '+link('/photo-credits/','Image credits')+'</figcaption></figure></div>'+
 researchEntry('home')+
 '<section class="home-audiences narrative-audiences" aria-label="Additional research resources"><a class="audience-card audience-legislative" href="/legislators/"><div><span class="audience-label">LEGISLATIVE RESEARCH</span><h2>For legislators</h2><p>Working papers, statutory analysis, draft text and independent review.</p></div><span class="audience-arrow" aria-hidden="true">→</span></a><a class="audience-card audience-public" href="/citizens/"><div><span class="audience-label">PUBLIC EDUCATION</span><h2>For citizens</h2><p>Read the issue, examine factual resources and find official information.</p></div><span class="audience-arrow" aria-hidden="true">→</span></a></section>'+
 '<section class="home-evidence narrative-evidence" aria-label="Research snapshot"><div class="home-evidence-heading"><h2>Research in numbers</h2><span>DATED RESEARCH INVENTORY · NOT INDEPENDENTLY REVIEWED</span></div><div class="home-evidence-grid">'+[['4,092','Farms with 1–399 layers','USDA 2022 · not seller count','/arkansas/flocks/'],[String(states.stats.classified)+' / '+String(states.stats.states),'Scoped state classifications','Not a list of permissive states','/research/states/map/'],[String(sci.evidence.length),'Scientific evidence records','Selected study and agency records','/research/studies/'],[String(sci.claims.length),'Claim assessments','Supported, qualified or unresolved','/research/claims/']].map(([v,t,d,u])=>'<a href="'+u+'"><strong>'+esc(v)+'</strong><b>'+esc(t)+'</b><span>'+esc(d)+'</span></a>').join('')+'</div></section>'+
 reading(homeStory,'home-reading')+
 '<p class="narrative-utilities">'+link('/overview/','Read the research overview')+' · '+link('/search/','Search the library')+'</p>');
page('/overview/','Research overview','30,000 FT / ORIENTATION',h('From the farm to your table','How a proposed change in Arkansas egg law could affect farms, families and food safety.')+reading(overviewStory,'overview-reading'));
page('/photo-credits/','Photo credits','SOURCE RECORDS / PHOTOGRAPHY',h('Photography and credits','Original owner photography is authorized for this project; copyright is retained. Photos illustrate farm activity, not safety or legal eligibility. Washing and collection context is attributed to the photographer.')+'<h2>Original farm and Capitol photography</h2><div class="photo-credits">'+ownerPhotos.map(p=>'<article><div class="credit-photo">'+photo(p.id,'',true)+'</div><h3>'+esc(p.title)+'</h3><p>'+esc(p.credit)+' · '+esc(p.rights)+'</p></article>').join('')+'</div><h2>Other licensed photography</h2><div class="photo-credits">'+photoManifest.assets.filter(p=>!['eggs','hen','capitol'].includes(p.id)).map(p=>'<article><div class="credit-photo">'+photo(p.id,'',true)+'</div><h3>'+esc(p.title)+'</h3><p>'+esc(p.credit)+' · '+link(p.licenseUrl,p.license)+'</p>'+link(p.source,'Original image record','secondary')+'</article>').join('')+'</div>');
const sectionHeader=(id,title,description)=>'<div class="section-hero nav-photo-heading" data-header-photo="'+esc(id)+'"><div>'+h(title,description)+'</div><div class="section-photo">'+photo(id,'',true)+'</div></div>';
const ownerEditorial=(id,title,description)=>'<div class="owner-editorial"><div class="owner-editorial-image">'+photo(id)+'</div><div><span class="kicker">FROM THE FARM · ORIGINAL PHOTOGRAPHY</span><h2>'+esc(title)+'</h2><p>'+esc(description)+'</p></div></div>';

const billGroups=[['access','Who can sell?','Eligibility, definitions and excluded sales channels.','hen',['eligibility','definitions','limits']],['standards','What safeguards apply?','Cleanliness, disclosure, refrigeration, grading and traceability.','owner-trays',['safety','packaging','refrigeration','records','grading']],['implementation','How would it take effect?','Rulemaking, implementation and effective date.','capitol',['rules','implementation','effective-date']]];
page('/bill/','The Bill','15,000 FT / THE PROPOSED LAW',
 sectionHeader('capitol','What would the proposed law do?','A plain-language explanation of the preferred working draft, why its provisions are there and what they would mean in practice.')+
 reading(billStory,'bill-reading')+billVisuals.preview('b')+
 '<p class="narrative-utilities">'+link('/bill/full-text/','Read exact draft language')+' · '+link('/bill/options/','Compare policy alternatives')+' · '+link('/bill/status/','Check filing status')+'</p>');
for(const [id,t,d,p,ids] of billGroups){
 const subset=ids.map(id=>data.sections.find(s=>s.id===id));assert.ok(subset.every(Boolean));assert.ok(topicStories[id]);
 page('/bill/topics/'+id+'/',t,'5,000 FT / TOPIC EXPLANATION',back('/bill/','Bill narrative')+h(t,d) +
 '<p class="narrative-utilities">'+link('/bill/full-text/','Read the complete draft')+' · '+link('/bill/','Return to the bill narrative')+'</p>');
}
for(const s of data.sections){
 const route='/bill/'+s.id+'/';const a=law.indexOf(s.from),b=s.to==='## Alternative A'?law.length:law.indexOf(s.to,a+s.from.length);
 assert.ok(a>=0&&b>a,'draft anchor '+s.id);
 const exact=law.slice(a,b).trim();
 const prev=data.sections[data.sections.indexOf(s)-1],next=data.sections[data.sections.indexOf(s)+1];
 const group=billGroups.find(g=>g[4].includes(s.id));const sub='<div class="breadcrumbs">'+link('/bill/','Bill narrative')+' / '+link('/bill/topics/'+group[0]+'/',group[1])+'</div>';
 const related=(prev?' For related context, read ['+prev.title+'](/bill/'+prev.id+'/).':'')+(next?' The next provision addresses ['+next.title+'](/bill/'+next.id+'/).':'');
 const ctx=sectionContext[s.id];assert.ok(ctx,'Missing narrative context '+s.id);
 const sources='<h2>Read the original sources</h2><ul class="sources">'+s.sources.map(id=>'<li>'+link(data.sourceUrls[id],id.startsWith('AR')&&/^AR\d+$/.test(id)?'Arkansas Code § 20-58-'+id.slice(2)+' (secondary reproduction)':({ARrule:'Official Arkansas Egg Marketing Rule',ACT703:'Act 703 of 2025',FDA:'FDA consumer egg safety guidance',FEDLABEL:'21 CFR 101.17 — labeling',FEDCOLD:'21 CFR 115.50 — refrigeration',SESSION:'Official 2027 legislative session'}[id]||id))+'</li>').join('')+'</ul>';
 const sectionStory=[
  ['What does this provision do?',s.change],
  ['Why is the change being proposed?',s.current+' The [comparison of existing law and the proposed provision]('+route+'comparison/) explains the distinction.'],
  ctx,
  ['What would this look like in everyday life?',s.example+' This is an illustration of the draft, not permission to act under a new law today.'],
  ['What still needs to be resolved?',s.open+' Independent legal and food-safety review remains outstanding.'+related],
  ['Read the actual language','The relevant provision is '+s.reference+'. You can [read the exact proposed statutory text]('+route+'text/) directly, or examine the [complete working draft](/bill/full-text/).']
 ];
 page(route,s.title,'500 FT / PROVISION EXPLANATION',sub+h(s.title,s.summary)+reading(transactionAnalyses[route]||safeguardAnalyses[route]||implementationAnalyses[route]||sectionStory,'provision-reading')+(implementationAnalyses[route]?'<p class="narrative-utilities">'+link(route+'comparison/','Compare current law and the proposed provision','reading-link')+'</p>':'')+'<section class="narrative-reading source-reading">'+sources+'</section>');
 page(route+'comparison/',s.title+' — comparison','500 FT / LEGAL COMPARISON',sub+h(s.title,'How the existing framework differs from the proposed provision.')+reading(transactionAnalyses[route+'comparison/']||safeguardAnalyses[route+'comparison/']||implementationAnalyses[route+'comparison/']||[
  ['The existing framework',s.current],
  ['What the proposed text would change',s.change],
  ctx,
  ['Practical consequences and limitations',s.example+' '+s.open],
  ['Check the language yourself','Read the [exact wording of '+s.reference+']('+route+'text/) or return to the [plain-language explanation]('+route+'). This is a research interpretation, not legal advice; current law remains in effect.']
 ],'comparison-reading')+'<section class="narrative-reading source-reading">'+sources+'</section>');
 page(route+'text/',s.title+' — legal text','5 FT / EXACT LEGAL LANGUAGE',sub+h(s.title,s.reference+' · Verbatim excerpt from working draft v'+data.draftVersion)+reading([
  ['What you are reading',s.summary+' '+s.change+' For the practical context, read the [provision explanation]('+route+') and the [current-law comparison]('+route+'comparison/). This text is proposed, not enacted.']
 ],'legal-intro')+'<pre class="legal">'+esc(exact)+'</pre><section class="narrative-reading source-reading">'+sources+readingParagraph('The source links support research and do not certify the draft. Read the [complete discussion draft](/bill/full-text/) for the rest of the proposed language and alternative approaches.')+'</section>');
}
page('/bill/full-text/','Full discussion draft','5 FT / COMPLETE DRAFT',back('/bill/','Bill narrative')+h('Complete working draft','Version '+data.draftVersion+' · Includes alternative approaches and unresolved decisions.')+reading([
 ['How to read the draft','The preferred working option adds a distinct direct-household pathway rather than replacing the entire egg marketing framework. For the meaning of the proposed sections, begin with [who could sell](/bill/topics/access/), [what safeguards would apply](/bill/topics/standards/) or [how implementation would work](/bill/topics/implementation/). The [alternative approaches](/bill/options/) are separate, not cumulative.']
 ],'legal-intro')+'<section class="bill-document-collection" aria-label="Formatted draft and alternative previews"><h2>See the proposal in legislative document format</h2><div class="bill-document-grid">'+['b','a','c'].map(id=>billVisuals.thumbnail(id)).join('')+'</div></section>'+link('/downloads/working-bill.md','Download source Markdown','secondary')+'<pre class="legal">'+esc(draft)+'</pre>');
// UE-068: plain-language comparison, not a choice ballot or a set of enacted laws.
const policyOptions=[
 {id:'b',label:'B · PREFERRED WORKING DRAFT',title:'Sell directly to households',summary:'Create a separate route for qualifying small farms to sell their own eggs, washed or unwashed, straight to consumers.',buyer:'Household customers at the farm, farm stand, farmers’ market or through direct delivery within Arkansas.',change:'Keep the existing retailer-purchase pathway; add a new direct-sales subsection for producers owning fewer than 700 hens.',limit:'No resale, restaurants, institutional food service, interstate sales or eggs from another producer under the new route.',status:'Full working bill text exists. Counsel and food-safety review remain outstanding.',url:'/bill/redline/direct/'},
 {id:'a',label:'A · ALTERNATIVE DRAFT',title:'Change the existing washing condition',summary:'Make a smaller amendment to the existing egg marketing provision rather than create a separate household-sales route.',buyer:'The existing retailer-purchase pathway would be affected; the alternative is not limited to household sales.',change:'Replace the washed-and-clean condition with clean eggs, allowing washed or unwashed eggs with disclosure and shell requirements.',limit:'Other provisions must be reconciled, including own-flock sales, grading and the Grade B resale requirement.',status:'Short alternative draft exists; distribution and legal questions remain unresolved.',url:'/bill/redline/minimum/'},
 {id:'c',label:'C · FUTURE POLICY CONCEPT',title:'Extend sales to independent retailers',summary:'Consider allowing producers to sell labeled unwashed eggs to retailers for resale in original containers.',buyer:'Retailers purchasing from producers for subsequent sale to consumers.',change:'Would require a separate amendment covering producer-to-retailer sales and related retail obligations.',limit:'Grading, invoices, labeling, permitted channels, batch records and recall rules must be resolved first.',status:'Concept only. No filing-ready bill language exists.',url:'/bill/redline/retail/'}
];
page('/bill/options/','Compare proposed egg laws','5,000 FT / POLICY COMPARISON',back('/bill/','Bill overview')+h('Three ways to change the egg law','These are separate proposals, not three steps in one bill. None has been filed or enacted.')+'<section class="policy-intro"><h2>What is the difference?</h2><p>Option B focuses on sales straight from a qualifying farm to a household. Option A changes the existing washing condition, with potentially broader distribution. Option C considers a future retail extension.</p><p>The existing discussion draft develops Option B most fully; A is an alternative amendment and C is only a concept. Current law remains in effect.</p></section><div class="policy-compare">'+policyOptions.map(o=>'<article class="policy-option'+(o.id==='b'?' working-option':'')+'"><span class="kicker">'+esc(o.label)+'</span><h2>'+esc(o.title)+'</h2><p class="policy-summary">'+esc(o.summary)+'</p>'+billVisuals.thumbnail(o.id)+'<dl><dt>Who could buy?</dt><dd>'+esc(o.buyer)+'</dd><dt>What would change?</dt><dd>'+esc(o.change)+'</dd><dt>Limits and open questions</dt><dd>'+esc(o.limit)+'</dd></dl><p class="policy-status">'+esc(o.status)+'</p>'+link(o.url,'Read Option '+o.id.toUpperCase()+' →',o.id==='b'?'primary':'secondary')+'</article>').join('')+'</div><div class="actions">'+link('/bill/redline/','Compare the statutory changes','secondary')+link('/bill/full-text/','Read the complete discussion draft','secondary')+'</div>');

const base='https://github.com/Grappe501/Unwashed/blob/research/arkansas-egg-marketing/research';

const countyStats=JSON.parse(fs.readFileSync('research/data/arkansas-county-poultry.json','utf8')).totals;
const dataStrip=(items)=>'<div class="intel-strip">'+items.map(([v,t,u])=>'<a href="'+esc(u)+'"><strong>'+esc(v)+'</strong><span>'+esc(t)+'</span></a>').join('')+'</div>';
const pct=(n,d)=>(100*n/d).toFixed(1)+'%';
const researchStrip=dataStrip([[states.stats.screened,'States initially screened','/research/states/map/'],[states.stats.classified,'Scoped washing classifications','/research/states/map/'],[sci.evidence.length,'Scientific evidence records','/research/studies/'],[sci.claims.length,'Claim assessments','/research/claims/']]);
const countyStrip=dataStrip([[countyStats.farmsWithLayers.toLocaleString('en-US'),'Farms with layers · 2022','/arkansas/flocks/'],[countyStats.smallFlockFarms.toLocaleString('en-US'),'Farms with 1–399 layers','/arkansas/counties/'],[pct(countyStats.smallFlockFarms,countyStats.farmsWithLayers),'Share of farms with layers','/arkansas/counties/method/']]);
const countyChart='<section class="intel-chart"><h2>Small-flock size bands</h2><p>USDA 2022 · farms, not hens or sellers</p>'+countyStats.bands.map((v,i)=>'<div class="intel-bar"><span>'+['1–49','50–99','100–399'][i]+' layers</span><div class="intel-track" aria-hidden="true"><i style="width:'+pct(v,countyStats.smallFlockFarms)+'"></i></div><b>'+v.toLocaleString('en-US')+'</b></div>').join('')+'</section>';

const box=(title,body)=>'<article><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p></article>';

const sciCard=e=>['/research/studies/'+e.id.toLowerCase()+'/',e.id+' · '+e.year,e.title,e.finding];
const stateLabel=s=>s.washingModel==='unresolved'?'Unresolved':s.washingModel.replaceAll('_',' ');
page('/research/','Research library','15,000 FT / EVIDENCE',researchDashboard(states,sci));
page('/research/legal/','Legal sources','5,000 FT / LEGAL RESEARCH',back('/research/','Research')+h('Legal source library','Preliminary research, not legal advice.')+cards([['/legislators/legal/','CROSSWALK','Legal intelligence','16 statutory records, federal law and history.'],[base+'/UE-004_BORDER_STATE_COMPARISON.md','REGIONAL','Border-state comparison','Six neighboring states.'],[base+'/legislation/UE-007_EXPLANATORY_MEMORANDUM.md','DRAFT','Explanatory memorandum','Implementation and review gates.'],['/bill/full-text/','PROPOSAL','Working draft','Exact proposed text and alternatives.']]));
const stateGroups=[['northeast','Northeast','CT ME MA NH RI VT NJ NY PA'],['midwest','Midwest','IL IN MI OH WI IA KS MN MO NE ND SD'],['south','South','DE FL GA MD NC SC VA WV AL KY MS TN AR LA OK TX'],['west','West','AZ CO ID MT NV NM UT WY AK CA HI OR WA']];
page('/research/states/','State comparison','5,000 FT / NATIONAL REGULATIONS',back('/research/','Research')+h('Compare all 50 states',''+states.stats.screened+' screened; '+states.stats.classified+' scoped washing classifications; '+states.stats.complete+' complete legal reviews. Unknown does not mean prohibited or allowed.')+link('/research/states/map/','Explore national tile map','primary')+cards(stateGroups.map(([id,t,codes])=>['/research/states/'+id+'/',codes.split(' ').length+' STATES',t,'Open the regional state index.'])));
for(const [id,t,codes] of stateGroups){
 const rows=states.states.filter(s=>codes.split(' ').includes(s.code)).map(s=>['/research/states/'+s.code.toLowerCase()+'/',s.code+' · '+stateLabel(s),s.name,s.researchStatus==='not_started'?'Not yet screened.':'Preliminary, channel-specific research.']);
 const chunks=Array.from({length:Math.ceil(rows.length/6)},(_,i)=>rows.slice(i*6,i*6+6));
 const u=i=>'/research/states/'+id+'/'+(i?'page-'+(i+1)+'/':'');
 chunks.forEach((chunk,i)=>page(u(i),t,'500 FT / STATE INDEX',back('/research/states/','State comparison')+h(t,'Page '+(i+1)+' of '+chunks.length+' · Select a state to see its source record.')+cards(chunk)+'<div class="actions">'+(i?link(u(i-1),'← Previous','secondary'):'')+(i+1<chunks.length?link(u(i+1),'Next states →','primary'):'')+'</div>'));
}
for(const s of states.states)page('/research/states/'+s.code.toLowerCase()+'/',s.name,'5 FT / STATE RECORD',back('/research/states/','State comparison')+h(s.name,stateLabel(s)+' · '+s.researchStatus.replaceAll('_',' '))+'<div class="pair">'+box('Eligibility',s.threshold||'Not established')+box('Sales channels',s.channelScope||'Not established')+box('Refrigeration',s.refrigeration||'Not established')+box('Labeling',s.labeling||'Not established')+'</div>'+box('Limitations',s.notes)+'<ul class="sources">'+s.sources.map(u=>'<li>'+link(u,'Open source record')+'</li>').join('')+'</ul>');
const studyGroups=[['quality','Cuticle and egg quality',sci.evidence.filter(e=>['mechanism','conditional_support','mixed','temperature'].includes(e.direction))],['counter','Contrary findings',sci.evidence.filter(e=>e.direction==='counterevidence')],['guidance','Safety and regulatory guidance',sci.evidence.filter(e=>['safety','policy_context'].includes(e.direction))]];
page('/research/studies/','Scientific evidence','5,000 FT / STUDIES',back('/research/','Research')+h('Scientific evidence','Rapid evidence scan, not systematic review or an expert risk assessment.')+link('/safety/science/','Scientific intelligence center','secondary')+cards(studyGroups.map(([id,t,arr])=>['/research/studies/group/'+id+'/',arr.length+' RECORDS',t,'View study design, findings and limitations.'])));
for(const [id,t,arr] of studyGroups){const chunks=Array.from({length:Math.max(1,Math.ceil(arr.length/5))},(_,i)=>arr.slice(i*5,i*5+5));const route=i=>'/research/studies/group/'+id+'/'+(i?'page-'+(i+1)+'/':'');chunks.forEach((chunk,i)=>page(route(i),t,'500 FT / EVIDENCE INDEX',back('/research/studies/','Scientific evidence')+h(t,'Page '+(i+1)+' of '+chunks.length+' · Select a record.')+cards(chunk.map(sciCard))+'<div class="actions">'+(i?link(route(i-1),'Previous records','secondary'):'')+(i+1<chunks.length?link(route(i+1),'Next records','primary'):'')+'</div>'));}
const metricMarkup=e=>(e.metrics||[]).map(m=>'<article><h2>'+esc(m.endpoint)+'</h2><div class="science-metrics">'+m.groups.map(g=>'<div><strong>'+esc(g.value)+' '+esc(m.unit)+'</strong><span>'+esc(g.label)+'</span></div>').join('')+'</div><p>'+esc(m.note)+'</p></article>').join('');
for(const e of sci.evidence)page('/research/studies/'+e.id.toLowerCase()+'/',e.title,'5 FT / EVIDENCE RECORD',back('/research/studies/','Scientific evidence')+h(e.title,e.id+' · '+e.year+' · '+e.reviewLevel.replaceAll('_',' '))+'<div class="pair">'+box('Study design',e.design)+box('Finding',e.finding)+'</div>'+box('Limitations',e.limitation)+metricMarkup(e)+box('Review status',(e.fullTextVerified?'Selected full-text methods and results reviewed.':'Full-text appraisal outstanding or not applicable.')+' Independent expert review not recorded.')+'<div class="actions">'+link(e.url,'Original source →','primary')+e.additionalSources.map(u=>link(u,'Related source','secondary')).join('')+'</div>'+link('/research/discovery/explore/?record='+e.id,'Explore related research','secondary'));
const claimChunks=Array.from({length:Math.ceil(sci.claims.length/5)},(_,i)=>sci.claims.slice(i*5,i*5+5));
const claimUrl=i=>'/research/claims/'+(i?'page-'+(i+1)+'/':'');
claimChunks.forEach((chunk,i)=>page(claimUrl(i),'Claim verification',i?'500 FT / CLAIM REGISTER':'5,000 FT / CLAIM VERIFICATION',back('/research/','Research')+h('What the evidence supports',(i?'Page '+(i+1)+' of '+claimChunks.length+'. ':'All '+sci.claims.length+' claims. ')+'A claim is not approved for public use merely because it favors the proposal.')+cards((i?chunk:sci.claims).map(cl=>['/research/claims/'+cl.id.toLowerCase()+'/',cl.status.replaceAll('_',' '),cl.claim,cl.publicUse]))+'<div class="actions">'+(i?link(claimUrl(i-1),'← Previous','secondary'):'')+(i+1<claimChunks.length?link(claimUrl(i+1),'Next claims →','primary'):'')+'</div>'));
for(const cl of sci.claims)page('/research/claims/'+cl.id.toLowerCase()+'/',cl.id,'5 FT / CLAIM RECORD',back('/research/claims/','Claim verification')+h(cl.claim,cl.status.replaceAll('_',' '))+box('Interpretation',cl.publicUse)+cards(cl.evidence.map(id=>sciCard(sci.evidence.find(e=>e.id===id))))+link('/research/discovery/explore/?record='+cl.id,'Explore related research','secondary'));
page('/safety/','Food safety','15,000 FT / FOOD SAFETY',sectionHeader('owner-washed-close','Quality is not the same as safety.','Clean, intact eggs can still contain Salmonella. The proposal does not remove applicable refrigeration or safe-handling requirements.')+cards([['/safety/bloom/','BIOLOGY','The natural bloom','What the cuticle can and cannot do.'],['/safety/storage/','TEMPERATURE','Refrigeration','Retail rules and home storage guidance.'],['/safety/handling/','PUBLIC HEALTH','Safe handling','Applicable safeguards and open questions.'],['/research/claims/','EVIDENCE','Scientific claims','Review supported and unsupported claims.'],['/safety/science/','SCIENCE CENTER','Scientific intelligence','Research topics, methods and FAQ.'],['/safety/appraisal/','SPECIALIST WORKLIST','Safeguard appraisal','Proposed controls, residual risks and independent review.']]));
page('/safety/bloom/','The natural bloom','5,000 FT / CUTICLE',back('/safety/','Safety')+h('The natural cuticle','The cuticle contributes to the shell barrier, but the effect of washing depends on the process and the egg.')+ownerEditorial('owner-washed-close','Hand-washed eggs','Photographer describes these as hand-washed. Their appearance cannot determine cuticle integrity or pathogen risk.')+cards(sci.evidence.filter(e=>['SCI-001','SCI-002','SCI-006','SCI-007'].includes(e.id)).map(sciCard)));
page('/safety/storage/','Refrigeration','5,000 FT / TEMPERATURE',back('/safety/','Safety')+h('Keep the cold chain','Applicable retail refrigeration and home storage guidance are different contexts.')+'<div class="pair">'+box('Retail','The draft retains applicable 45°F ambient maximum.')+box('At home','FDA recommends refrigeration at 40°F or below and use within three weeks for best quality.')+'</div>'+cards([['/bill/refrigeration/','PROPOSAL','Draft refrigeration provision','See the exact proposed wording.'],['/research/studies/sci-003/','RESEARCH','Storage experiment','Controlled quality findings are not household storage advice.'],['/research/studies/sci-012/','FDA','Consumer guidance','Original source and limitations.']]));
page('/safety/handling/','Safe handling','5,000 FT / PROTECTION',back('/safety/','Safety')+h('Food-safety protections','The draft is not enacted and has not been reviewed by an independent specialist.')+ownerEditorial('owner-gathered','Fresh from the nest','The photographer describes these eggs as freshly gathered. Collection is the start of a handling process; appearance does not establish microbial safety.')+cards([['/bill/safety/','DRAFT','Clean, intact eggs','Proposed inspection and reject criteria.'],['/bill/packaging/','DRAFT','Clear labeling','Safe-handling and producer identification.'],['/research/studies/sci-012/','FDA','Consumer guidance','Refrigeration and thorough cooking.'],['/research/studies/sci-013/','CDC','Backyard poultry','Official hygiene and collection guidance.']]));
page('/economics/','Farm economics','15,000 FT / SMALL-FARM ECONOMICS',sectionHeader('owner-harvest','Understand the costs.','From collection to packaging, each egg represents work. Explore gross washing labor separately from any possible net change. No statewide savings or consumer demand estimates have been established.')+cards([['/economics/intelligence/','ECONOMIC INTELLIGENCE','Advanced research tools','Compare scenarios, batch costs and fiscal questions.'],['/economics/calculator/','INTERACTIVE','Farm calculator','Explore incremental cash and time differences.'],['/economics/hand-washing/','FIRSTHAND FARM EXAMPLE','Hand-washing labor','Estimate hours per day and annual labor value from your own assumptions.'],['/economics/costs/','VARIABLES','Production costs','Washing, sorting, labeling and transition expenses.'],['/economics/demand/','RESEARCH DESIGN','Consumer demand','Neutral survey protocol; no collected responses.'],['/arkansas/flocks/','USDA','Small-flock data','See the agricultural census baseline.']])+economicDashboard(JSON.parse(fs.readFileSync('research/data/agricultural-economics.json','utf8'))));
const calcFields=[['hens','Laying hens',100,0,699,1],['eggsPerHen','Eggs per hen / year',220,0,366,1],['soldShare','Share sold (0–1)',0.85,0,1,.01],['unwashedShare','Share shifted (0–1)',.5,0,1,.01],['netMinutesSavedPerDozen','Net minutes saved / dozen',1,-60,60,.1],['hourlyLaborValue','Labor value / hour ($)',15,0,1000,.01],['avoidedWashCashPerDozen','Avoided cash / dozen ($)',.1,0,100,.01],['extraUnwashedCashPerDozen','Added cash / dozen ($)',.05,0,100,.01],['priceDifferencePerDozen','Price difference / dozen ($)',0,-100,100,.01],['annualTransitionCost','Annual transition cost ($)',0,0,100000,.01]];
const calcGroup=(title,fields)=>'<details class="calc-group"><summary>'+title+'</summary><div class="inputs">'+fields.map(([id,label,v,min,max,step])=>'<label>'+label+'<input name="'+id+'" type="number" value="'+v+'" min="'+min+'" max="'+max+'" step="'+step+'" required></label>').join('')+'</div></details>';
page('/economics/calculator/','Farm calculator','5,000 FT / INTERACTIVE MODEL',back('/economics/','Economics')+h('Farm economics calculator','Illustrative annual scenario. Expand an input group to change assumptions.')+'<form id="calc" class="calc"><div id="results" class="calc-results" aria-live="polite">Loading calculator…</div><details class="calc-settings"><summary>Adjust assumptions</summary><div class="calc-groups">'+calcGroup('1 · Flock and sales',calcFields.slice(0,4))+calcGroup('2 · Labor and time',calcFields.slice(4,6))+calcGroup('3 · Cash and transition costs',calcFields.slice(6))+'</div></details><div class="actions"><button type="reset" class="secondary">Reset</button>'+link('/economics/costs/','Methodology','secondary')+'</div></form><p class="muted">Incremental value is not profit. Owner time is not cash savings. No increased sales or safety benefit assumed.</p><script type="module" src="/calculator.mjs"></script>');
page('/economics/costs/','Production costs','5,000 FT / COST VARIABLES',back('/economics/','Economics')+h('What might change?','Actual operational costs vary; no observed Arkansas washing cost has been established.')+'<div class="pair">'+box('Potential reductions','Washing labor, water, cleaning supplies, heating and equipment.')+box('Potential added costs','Sorting, rejected eggs, labels, traceability, clean nests and transition.')+'</div>'+link('/economics/hand-washing/','Explore hand-washing labor','primary')+link(base+'/UE-006_ECONOMICS_AND_SURVEY_PROTOCOL.md','Full economic research protocol','secondary'));
page('/economics/hand-washing/','The hidden labor of hand-washing eggs','5,000 FT / FIRSTHAND FARM EXAMPLE',back('/economics/','Economics')+h('One egg at a time.','A producer reports spending 30–60 seconds per egg when washing by hand. This is firsthand testimony, not an independently measured statewide rate.')+ownerEditorial('owner-washed','The work behind a carton','These eggs were hand-washed at a small farm, according to the photographer. The producer notes that some farms cannot afford washing machinery.')+'<section class="labor-model" aria-labelledby="labor-title"><h2 id="labor-title">How much time does it take?</h2><div class="labor-inputs"><label>Eggs washed per day<input id="labor-eggs" type="number" min="0" max="10000" step="1" value="200"></label><label>Seconds per egg<input id="labor-seconds" type="number" min="1" max="600" step="1" value="45"></label><label>Washing days per year<input id="labor-days" type="number" min="0" max="366" step="1" value="365"></label><label>Labor value ($/hour)<input id="labor-wage" type="number" min="0" max="1000" step="0.5" value="15"></label></div><div id="labor-results" class="labor-results" aria-live="polite"><div><span>Daily washing</span><strong>2.50 hours</strong></div><div><span>Annual hours</span><strong>912.50</strong></div><div><span>Annual labor value</span><strong>$13,687.50</strong></div></div><section class="labor-range" aria-labelledby="labor-range-title"><h3 id="labor-range-title">Compare the reported 30–60-second range</h3><p>Uses your daily volume, annual workdays and hourly value. The range stays fixed at the producer’s reported times, independent of your selected seconds.</p><div id="labor-range-results" aria-live="polite"><div><span>Daily washing range</span><strong>1.67–3.33 hours</strong></div><div><span>Annual hours range</span><strong>608.33–1,216.67</strong></div><div><span>Annual labor value range</span><strong>$9,125.00–$18,250.00</strong></div></div></section><p class="muted">Gross washing labor only. Owner time is not automatically cash savings. Sorting, inspection, labeling and other handling still require time. No statewide savings or official fiscal estimate is inferred.</p></section><h2>Examples at 30–60 seconds per egg</h2><div class="table-wrap" role="region" aria-label="Daily hand-washing examples" tabindex="0"><table><thead><tr><th scope="col">Eggs/day</th><th scope="col">Minutes/day</th><th scope="col">Annual hours (365 days)</th></tr></thead><tbody>'+[40,100,200,300,500].map(n=>'<tr><th scope="row">'+n+'</th><td>'+n/2+'–'+n+'</td><td>'+Math.round(n*365/120).toLocaleString()+'–'+Math.round(n*365/60).toLocaleString()+'</td></tr>').join('')+'</tbody></table></div>'+ownerEditorial('owner-washed-close','A close-up of hand-washed eggs','The photograph records appearance only, not measured safety or cuticle damage.')+'<div class="actions">'+link('/economics/calculator/','Full farm economics model','primary')+link('/citizens/share/post-7/','Share this scenario','secondary')+'</div><script type="module" src="/hand-washing.mjs"></script>');
page('/economics/demand/','Consumer demand','5,000 FT / SURVEY PROTOCOL',back('/economics/','Economics')+h('Measure demand, do not assume it.','Surveys are proposed and not collecting data. A convenience sample will not represent all Arkansas households.')+'<div class="pair">'+box('Producer questions','Current practices, washing labor, inquiries and additional costs.')+box('Consumer questions','Purchasing patterns, preferences, hypothetical prices and concerns.')+'</div>'+link(base+'/UE-006_ECONOMICS_AND_SURVEY_PROTOCOL.md','View neutral survey design','secondary'));
page('/arkansas/','Arkansas agriculture','15,000 FT / LOCAL DATA',agricultureDashboard(countyStats));
const fmt=n=>n.toLocaleString('en-US');
const small=econ.inventory.year2022.bands.slice(0,3);
page('/arkansas/flocks/','Laying flocks','5,000 FT / USDA CENSUS',back('/arkansas/','Arkansas')+h('Small-flock farms','2022 Census of Agriculture, Table 30. The 400–3,199 band crosses the existing 700-hen threshold.')+'<div class="chart">'+small.map(s=>'<div class="chart-row"><b>'+s.min+'–'+s.max+' layers</b><span style="--w:'+(s.farms/small[0].farms*100)+'%"></span><strong>'+fmt(s.farms)+'</strong></div>').join('')+'</div>'+box('Interpretation','4,092 farms with 1–399 layers, not necessarily commercial egg sellers. Some backyard flocks may not be represented.')+link(econ.sources[0].url,'Original USDA table','secondary')+link('/research/legal/','Arkansas law and draft','secondary'));
const m=econ.directFoodSales.year2022;
page('/arkansas/markets/','Local markets','5,000 FT / USDA DIRECT FOOD SALES',back('/arkansas/','Arkansas')+h('Direct food sales','2022 agricultural census; all qualifying food products, not eggs alone.')+ownerEditorial('owner-carton','Local food, local farms','A real farm carton provides a visual introduction to direct food sales; the census below covers all qualifying food products.')+'<div class="pair">'+box('Direct to consumers',fmt(m.consumerFarms)+' farms · $'+fmt(m.consumerSalesUSD))+box('Local retailers and institutions',fmt(m.localRetailInstitutionHubFarms)+' farms · $'+fmt(m.localRetailInstitutionHubSalesUSD))+'</div>'+link(econ.sources[1].url,'Original USDA table','secondary'));
page('/arkansas/production/','Egg production','5,000 FT / USDA ANNUAL REPORT',back('/arkansas/','Arkansas')+h('Statewide egg production','2025 total includes hatching and table eggs.')+ownerEditorial('owner-trays','Eggs in production trays','Photograph cropped for composition; not a representative measure of statewide production.')+box('Total production',fmt(econ.annualProduction.year2025.totalEggs)+' eggs')+link(econ.sources[2].url,'USDA annual report','secondary')+link('/economics/intelligence/evidence/production-value/','Compare annual production value','primary'));
publicResources({page,h,link,cards,esc,out,reading,reviewPaperAnalyses});
execFileSync('python3',['website/share-graphics.py',out],{stdio:'inherit'});
legalIntelligence({page,h,link,cards,esc,out,billVisuals,reading,implementationAnalyses,legalAnalyses});
scienceCenter({page,h,link,cards,esc,sci,out,reading,scientificAnalyses,safetyAppraisalAnalyses});
geography({page,h,link,cards,esc,states,out,reading,economicMethodAnalyses,discoveryAnalyses,countyAnalyses01:{...countyAnalyses01,...countyAnalyses02,...countyAnalyses03,...countyAnalyses04,...countyAnalyses05}});
economicsCenter({page,h,link,cards,esc,out,reading,economicMethodAnalyses});
mediaCenter({page,h,link,cards,esc,out,sci,states});
discovery({page,h,link,esc,out,reading,discoveryAnalyses});
reviewCenter({page,h,link,cards,esc,out,reading,reviewPaperAnalyses});
execFileSync('python3',['website/publish-pdfs.py',out],{stdio:'inherit'});
page('/search/','Search the library','RESEARCH / SEARCH',h('Find the evidence','Search bill text, working papers and source-linked research. Filter by discipline or research depth.')+'<form id="library-search" role="search" class="library-search"><label>Search terms<input name="q" type="search" placeholder="e.g. refrigeration, Arizona, cuticle"></label><label>Category<select name="category"><option value="all">All public pages</option>'+[['bill','Legislation'],['research','Research'],['safety','Food safety'],['economics','Economics'],['arkansas','Arkansas'],['legislators','Legislative papers'],['citizens','Citizen resources']].map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label><label>Research depth<select name="elevation"><option value="all">All levels</option>'+Object.entries(elevationLabels).sort((a,b)=>Number(b[0])-Number(a[0])).map(([v,t])=>'<option value="'+v+'">'+Number(v).toLocaleString('en-US')+' ft · '+esc(t)+'</option>').join('')+'</select></label><button type="submit" class="primary">Search</button></form><p id="search-status" role="status" aria-live="polite">Loading the research index…</p><ol id="search-results" class="search-results"></ol><div class="actions search-pager"><button id="search-prev" class="secondary" type="button" disabled>← Previous</button><button id="search-next" class="secondary" type="button" disabled>Next →</button></div><noscript>JavaScript is required for search. Use the primary navigation to browse the library.</noscript><script type="module" src="/search.mjs"></script>');
fs.writeFileSync(path.join(out,'search-index.json'),JSON.stringify(searchRecords));
fs.writeFileSync(path.join(out,'robots.txt'),'# Review edition: HTML and HTTP headers carry noindex. Not an access-control mechanism.\nUser-agent: *\nAllow: /\n');
fs.writeFileSync(path.join(out,'route-manifest.json'),JSON.stringify({routes:[...routes.keys()],draftVersion:data.draftVersion,asOf:data.asOf,revision:[process.env.COMMIT_REF,process.env.GITHUB_SHA].find(v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v))||null}));
fs.mkdirSync(path.join(out,'downloads'),{recursive:true});
fs.writeFileSync(path.join(out,'downloads','working-bill.md'),draft);
// UE-080.3: add graph-backed orientation after all routes exist, without altering authored prose.
const routeTitles=new Map(searchRecords.map(r=>[r.route,r.title]));
routeTitles.set('/search/','Search the library');
for(const [route,html] of routes){
 if(route==='/'||route==='/search/')continue;
 const node=graphByRoute.get(route),record=searchRecords.find(r=>r.route===route);
 const elevation=record?.elevation;
 const parts=route.split('/').filter(Boolean);
 const ancestors=['/',...parts.slice(0,-1).map((_,i)=>'/'+parts.slice(0,i+1).join('/')+'/')].filter(u=>routes.has(u));
 const trail='<nav class="research-trail" aria-label="Research breadcrumb"><ol>'+ancestors.map(u=>'<li>'+link(u,u==='/'?'Home':routeTitles.get(u)||u)+'</li>').join('')+'<li aria-current="page">'+esc(routeTitles.get(route)||route)+'</li></ol></nav>';
 const targets=node?navigationGraph.edges.filter(e=>e.from===node.id).map(e=>({edge:e,node:graphById.get(e.to)})).filter(x=>x.node&&routes.has(x.node.route)&&x.node.route!==route):[];
 const unique=[...new Map(targets.map(x=>[x.node.route,x])).values()].slice(0,8);
 const orientation='<aside class="research-orientation" aria-label="Research depth and related evidence"><div class="research-levels">'+Object.entries(elevationLabels).sort((a,b)=>Number(b[0])-Number(a[0])).map(([n,label])=>'<span'+(Number(n)===elevation?' aria-current="step"':'')+'>'+esc(Number(n).toLocaleString('en-US'))+' ft · '+esc(label)+'</span>').join('')+'</div><div class="research-orientation-links">'+link('/search/','Search all research')+' · '+link('/research/discovery/','Explore research relationships')+'</div>'+(unique.length?'<details class="related-evidence"><summary>Contextual research destinations ('+unique.length+')</summary><ul>'+unique.map(x=>'<li>'+link(x.node.route,x.node.title)+' <small>'+esc(x.edge.phrase)+'</small></li>').join('')+'</ul></details>':'')+'</aside>';
 // Keep original heading, article and legal text untouched. Navigation sits before the content, evidence panel after it.
 routes.set(route,html.replace(/(<div class="eyebrow">[^<]*<\/div>)/,'$1'+trail).replace('</main>',orientation+'</main>'));
}
for(const [route,html] of routes){const dir=path.join(out,route.slice(1));fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),html);}
fs.copyFileSync('website/style.css',path.join(out,'style.css'));
fs.copyFileSync('website/calculator.mjs',path.join(out,'calculator.mjs'));
fs.copyFileSync('website/share.mjs',path.join(out,'share.mjs'));
fs.copyFileSync('website/hand-washing.mjs',path.join(out,'hand-washing.mjs'));
fs.copyFileSync('website/search.mjs',path.join(out,'search.mjs'));
fs.copyFileSync('research/models/egg-economics.mjs',path.join(out,'egg-economics.mjs'));
fs.copyFileSync('research/models/advanced-economics.mjs',path.join(out,'advanced-economics.mjs'));
fs.copyFileSync('website/advanced-calculator.mjs',path.join(out,'advanced-calculator.mjs'));
fs.copyFileSync('website/media-export.mjs',path.join(out,'media-export.mjs'));

for(const [route,html] of routes) for(const [,href] of html.matchAll(/href="(\/[^"]*)"/g)){const target=href.split(/[?#]/)[0];assert.ok(routes.has(target)||(target.startsWith('/downloads/')&&fs.existsSync(path.join(out,target.slice(1))))||['/style.css','/downloads/working-bill.md'].includes(target),route+' broken link '+href);}
for(const [route,html] of routes) for(const [,src] of html.matchAll(/\bsrc="(\/[^"?]*)"/g)){assert.ok(fs.existsSync(path.join(out,src.slice(1))),route+' missing local asset '+src);}
assert.equal(new Set(searchRecords.map(r=>r.route)).size,searchRecords.length);
assert.ok(searchRecords.every(r=>routes.has(r.route)));
assert.equal(new Set(data.sections.map(s=>s.id)).size,data.sections.length);
assert.ok(routes.size>=190);assert.ok(routes.has('/legislators/')&&routes.has('/citizens/participation/')&&!routes.has('/citizens/support/'));assert.ok(billGroups.flatMap(g=>g[4]).length===data.sections.length);assert.equal(new Set(billGroups.flatMap(g=>g[4])).size,data.sections.length);
// UE-076.6: prove that all 33 subject routes have one authored article and graph links.
const narrativeGraph=JSON.parse(fs.readFileSync('website/architecture/narrative-map.json','utf8'));
const subjectMaps=[legislativeSubjectStories,scienceSubjectStories,evidenceSubjectStories,economicsSubjectStories,agricultureSubjectStories,resourceSubjectStories];
const subjects=subjectMaps.flatMap(m=>Object.entries(m));
assert.equal(subjects.length,33);
assert.equal(new Set(subjects.map(([route])=>route)).size,33);
const subjectNodes=narrativeGraph.nodes.filter(n=>n.level===5000);
assert.equal(subjectNodes.length,33);
const subjectAudit=subjects.map(([route,story])=>{
 const node=subjectNodes.find(n=>n.route===route);assert.ok(node,'Missing graph subject '+route);
 const html=routes.get(route);assert.ok(html,'Missing built subject '+route);
 assert.equal((html.match(/class="narrative-reading [^"]*subject-reading/g)||[]).length,1,'Expected exactly one subject article '+route);
 const prose=story.flatMap(s=>s.slice(1)).join(' ');
 const contextual=[...prose.matchAll(/\[([^\]]+)\]\((\/[^)]+)\)/g)];
 for(const [,phrase,target] of contextual){
  const dest=narrativeGraph.nodes.find(n=>n.route===target);assert.ok(dest&&routes.has(target),'Unmapped subject destination '+route+' → '+target);
  assert.ok(narrativeGraph.edges.some(e=>e.from===node.id&&e.to===dest.id&&e.phrase===phrase),'Missing authored graph edge '+route+' → '+target);
 }
 return {route,words:prose.replace(/\[([^\]]+)\]\([^)]+\)/g,(_,label)=>label).trim().split(/\s+/).length,sections:story.length,contextualLinks:contextual.length,editorialStatus:node.editorialStatus};
});
fs.writeFileSync(path.join(out,'downloads','subject-narrative-inventory.json'),JSON.stringify({scope:'Build-time subject route and graph reconciliation; not human readability, scientific or browser acceptance.',subjects:subjectAudit},null,2)+'\n');
// UE-077: audit rendered prose, actual inline links and the entire graph route inventory.
const completeNarratives=[
 ['/',homeStory,'home-reading'],['/overview/',overviewStory,'overview-reading'],['/bill/',billStory,'bill-reading'],
 ...Object.entries(hubStories).filter(([r])=>r!=='/safety/science/').map(([r,s])=>[r,s,'hub-reading']),
 ...subjects.map(([r,s])=>[r,s,'subject-reading'])
];
assert.equal(completeNarratives.length,42);
assert.equal(new Set(completeNarratives.map(x=>x[0])).size,42);
const graphIds=new Set(narrativeGraph.nodes.map(n=>n.id));
assert.equal(graphIds.size,narrativeGraph.nodes.length);
assert.equal(new Set(narrativeGraph.nodes.map(n=>n.route)).size,narrativeGraph.nodes.length);
assert.ok(narrativeGraph.edges.every(e=>graphIds.has(e.from)&&graphIds.has(e.to)));
const proseMetrics=prose=>{
 const plain=prose.replace(/\[([^\]]+)\]\([^)]+\)/g,(_,label)=>label);
 const words=plain.match(/\b[A-Za-z]+(?:['’–-][A-Za-z]+)*\b/g)||[];
 const sentences=plain.split(/(?<=[.!?])\s+(?=[A-Z“])/).length;
 const syllables=words.reduce((a,w)=>{w=w.toLowerCase().replace(/[^a-z]/g,'');if(w.length<=3)return a+1;w=w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').replace(/^y/,'');return a+Math.max(1,(w.match(/[aeiouy]{1,2}/g)||[]).length)},0);
 return {words:words.length,sentences,estimatedGrade:Math.round((.39*words.length/sentences+11.8*syllables/words.length-15.59)*10)/10};
};
const narrativeAudit=completeNarratives.map(([route,story,cls])=>{
 const node=narrativeGraph.nodes.find(n=>n.route===route);
 assert.ok(node&&routes.has(route),'Missing narrative node/route '+route);
 const html=routes.get(route);
 const articles=[...html.matchAll(/<article class="narrative-reading ([^"]*)"[^>]*>([\s\S]*?)<\/article>/g)].filter(m=>m[1].includes(cls));
 assert.equal(articles.length,1,'Expected one main narrative article '+route);
 const prose=story.flatMap(s=>s.slice(1)).join(' ');
 const expected=[...prose.matchAll(/\[([^\]]+)\]\((\/[^)]+)\)/g)].map(m=>({phrase:m[1],target:m[2]}));
 const rendered=[...articles[0][2].matchAll(/<a class="reading-link" href="([^"]+)">([^<]*)<\/a>/g)].map(m=>({target:m[1],phrase:m[2]}));
 assert.deepEqual(rendered,expected.map(e=>({target:esc(e.target),phrase:esc(e.phrase)})),'Rendered narrative link mismatch '+route);
 const missingGraph=expected.filter(e=>!narrativeGraph.edges.some(x=>x.from===node.id&&narrativeGraph.nodes.find(n=>n.id===x.to)?.route===e.target&&x.phrase===e.phrase));
 assert.equal(missingGraph.length,0,'Missing graph links '+route);
 assert.ok(expected.every(e=>routes.has(e.target)),'Missing narrative destination '+route);
 return {route,level:node.level,sections:story.length,links:expected.length,...proseMetrics(prose),review:'human and specialist review outstanding'};
});
const mappedRoutes=new Set(narrativeGraph.nodes.map(n=>n.route));
const unmappedRoutes=[...routes.keys()].filter(r=>!mappedRoutes.has(r));
const missingMappedRoutes=narrativeGraph.nodes.filter(n=>!routes.has(n.route)).map(n=>({id:n.id,route:n.route,level:n.level}));
const classify=r=>/\/page-\d+\/$/.test(r)?'pagination_alias':r.includes('/assignment/')?'review_record':r.includes('/faq/')?'technical_question':r.includes('/sources/')?'source_record':r.includes('/map/')||r.includes('/compare/')?'utility': 'requires_editorial_classification';
const plan500=JSON.parse(fs.readFileSync('website/architecture/500FT_WORK_QUEUE.json','utf8'));
const queueIds=plan500.passes.flatMap(p=>p.nodes.map(n=>n.id));
assert.equal(queueIds.length,162);
assert.equal(new Set(queueIds).size,162);
assert.deepEqual([...queueIds].sort(),narrativeGraph.nodes.filter(n=>n.level===500).map(n=>n.id).sort());
fs.writeFileSync(path.join(out,'downloads','narrative-acceptance-inventory.json'),JSON.stringify({scope:'Static generated article and graph reconciliation. Estimated grade uses heuristic syllable counts, not certified reading levels. Browser and specialist acceptance are separate.',narratives:narrativeAudit,mappedNodes:narrativeGraph.nodes.length,graphEdges:narrativeGraph.edges.length,generatedRoutes:routes.size,missingMappedRoutes,unmappedRoutes:unmappedRoutes.map(route=>({route,category:classify(route)})),planned500FootSubjects:queueIds.length},null,2)+'\n');
// UE-078.01: verify the six prepared analytical articles and their original source connections.
const verifyDeepAnalyses=analyses=>Object.entries(analyses).map(([route,story])=>{
 const node=narrativeGraph.nodes.find(n=>n.route===route&&n.level===500);
 assert.ok(node&&routes.has(route),'Missing analytical node '+route);
 const prose=story.flatMap(s=>s.slice(1)).join(' ');
 const expected=[...prose.matchAll(/\[([^\]]+)\]\((\/[^)]+)\)/g)];
 const html=routes.get(route),cls=route.endsWith('/comparison/')?'comparison-reading':'provision-reading';
 const article=[...html.matchAll(/<article class="narrative-reading ([^"]*)"[^>]*>([\s\S]*?)<\/article>/g)].filter(m=>m[1].includes(cls));
 assert.equal(article.length,1,'Missing unique analytical article '+route);
 const rendered=[...article[0][2].matchAll(/<a class="reading-link" href="([^"]+)">([^<]*)<\/a>/g)].map(m=>[m[1],m[2]]);
 assert.deepEqual(rendered,expected.map(m=>[esc(m[2]),esc(m[1])]));
 for(const [,phrase,target] of expected){
  const dest=narrativeGraph.nodes.find(n=>n.route===target);
  assert.ok(dest&&routes.has(target)&&narrativeGraph.edges.some(e=>e.from===node.id&&e.to===dest.id&&e.phrase===phrase),'Missing analysis edge '+route+' '+target);
 }
 const provision=route.split('/')[2],s=data.sections.find(s=>s.id===provision);
 if(s){
 const start=law.indexOf(s.from),end=s.to==='## Alternative A'?law.length:law.indexOf(s.to,start+s.from.length);
 assert.ok(start>=0&&end>start);
 const exactPage=routes.get('/bill/'+provision+'/text/');
 assert.ok(exactPage.includes('>'+esc(law.slice(start,end).trim())+'</pre>'),'Exact provision changed '+provision);
 } else { assert.ok(route==='/bill/redline/'||route==='/bill/redline/retail/'||Object.hasOwn(legalAnalyses,route)||Object.hasOwn(scientificAnalyses,route)||Object.hasOwn(safetyAppraisalAnalyses,route)||Object.hasOwn(economicMethodAnalyses,route)||Object.hasOwn(countyAnalyses01,route)||Object.hasOwn(countyAnalyses02,route)||Object.hasOwn(countyAnalyses03,route)||Object.hasOwn(countyAnalyses04,route)||Object.hasOwn(countyAnalyses05,route)||Object.hasOwn(discoveryAnalyses,route)||Object.hasOwn(reviewPaperAnalyses,route)||Object.hasOwn(publicLearningAnalyses,route),'Unclassified analytical route '+route); }
 return {route,sections:story.length,words:prose.replace(/\[([^\]]+)\]\([^)]+\)/g,(_,label)=>label).trim().split(/\s+/).length,links:expected.length};
});
const publicLearningAudit=verifyDeepAnalyses(publicLearningAnalyses);
assert.deepEqual(publicLearningAudit.map(x=>x.route).sort(),plan500.passes[14].nodes.map(n=>n.route).sort());
assert.ok(publicLearningAudit.every(x=>x.words>=500));
fs.writeFileSync(path.join(out,'downloads','public-learning-analysis-inventory.json'),JSON.stringify({scope:'UE-078.15 prepared; independent review and runtime acceptance pending.',articles:publicLearningAudit},null,2)+'\n');
const reviewPaperAudit=verifyDeepAnalyses(reviewPaperAnalyses);
assert.deepEqual(reviewPaperAudit.map(x=>x.route).sort(),plan500.passes[13].nodes.map(n=>n.route).sort());
assert.ok(reviewPaperAudit.every(x=>x.words>=500));
fs.writeFileSync(path.join(out,'downloads','review-paper-analysis-inventory.json'),JSON.stringify({scope:'UE-078.14 supplementary analyses; canonical publications unchanged; independent review and browser acceptance pending.',articles:reviewPaperAudit},null,2)+'\n');
const discoveryAudit=verifyDeepAnalyses(discoveryAnalyses);
assert.deepEqual(discoveryAudit.map(x=>x.route).sort(),plan500.passes[12].nodes.map(n=>n.route).sort());
assert.ok(discoveryAudit.every(x=>x.words>=500));
fs.writeFileSync(path.join(out,'downloads','discovery-analysis-inventory.json'),JSON.stringify({scope:'UE-078.13A prepared; independent review and browser acceptance pending.',articles:discoveryAudit},null,2)+'\n');
const countyAudit05=verifyDeepAnalyses(countyAnalyses05);
assert.deepEqual(countyAudit05.map(x=>x.route).sort(),plan500.passes[11].nodes.map(n=>n.route).sort());
assert.ok(countyAudit05.every(x=>x.words>=250&&x.words<=450));
fs.writeFileSync(path.join(out,'downloads','county-05-analysis-inventory.json'),JSON.stringify({scope:'UE-078.12 prepared; county inventory only; browser acceptance pending.',articles:countyAudit05},null,2)+'\n');
const allCountyAnalyses={...countyAnalyses01,...countyAnalyses02,...countyAnalyses03,...countyAnalyses04,...countyAnalyses05};
const countySource=JSON.parse(fs.readFileSync('research/data/arkansas-county-poultry.json','utf8'));
assert.equal(Object.keys(allCountyAnalyses).length,75);
assert.deepEqual(Object.keys(allCountyAnalyses).sort(),countySource.counties.map(c=>'/arkansas/counties/'+c.id+'/').sort());
assert.equal(countySource.counties.reduce((s,c)=>s+c.farmsWithLayers,0),4525);
assert.equal(countySource.counties.reduce((s,c)=>s+c.smallFlockFarms,0),4092);
assert.deepEqual(['oneTo49','fiftyTo99','hundredTo399'].map(k=>countySource.counties.reduce((s,c)=>s+c.bands[k],0)),[3734,265,93]);
assert.equal(countySource.counties.filter(c=>c.layers===null).length,8);
assert.equal(countySource.counties.filter(c=>c.farmsWithLayers===0).length,2);
const countyAudit04=verifyDeepAnalyses(countyAnalyses04);
assert.deepEqual(countyAudit04.map(x=>x.route).sort(),plan500.passes[10].nodes.map(n=>n.route).sort());
assert.ok(countyAudit04.every(x=>x.words>=250&&x.words<=450));
fs.writeFileSync(path.join(out,'downloads','county-04-analysis-inventory.json'),JSON.stringify({scope:'UE-078.11 prepared; county inventory only; browser acceptance pending.',articles:countyAudit04},null,2)+'\n');
const countyAudit03=verifyDeepAnalyses(countyAnalyses03);
assert.deepEqual(countyAudit03.map(x=>x.route).sort(),plan500.passes[9].nodes.map(n=>n.route).sort());
assert.ok(countyAudit03.every(x=>x.words>=250&&x.words<=450));
fs.writeFileSync(path.join(out,'downloads','county-03-analysis-inventory.json'),JSON.stringify({scope:'UE-078.10 prepared; county inventory only; browser acceptance pending.',articles:countyAudit03},null,2)+'\n');
const countyAudit02=verifyDeepAnalyses(countyAnalyses02);
assert.deepEqual(countyAudit02.map(x=>x.route).sort(),plan500.passes[8].nodes.map(n=>n.route).sort());
assert.ok(countyAudit02.every(x=>x.words>=250&&x.words<=450));
fs.writeFileSync(path.join(out,'downloads','county-02-analysis-inventory.json'),JSON.stringify({scope:'UE-078.09 prepared; county inventory only; browser acceptance pending.',articles:countyAudit02},null,2)+'\n');
const countyAudit01=verifyDeepAnalyses(countyAnalyses01);
assert.deepEqual(countyAudit01.map(x=>x.route).sort(),plan500.passes[7].nodes.map(n=>n.route).sort());
assert.ok(countyAudit01.every(x=>x.words>=250&&x.words<=450));
fs.writeFileSync(path.join(out,'downloads','county-01-analysis-inventory.json'),JSON.stringify({scope:'UE-078.08 prepared; county inventory only; browser acceptance pending.',articles:countyAudit01},null,2)+'\n');
const economicMethodAudit=verifyDeepAnalyses(economicMethodAnalyses);
assert.deepEqual(economicMethodAudit.map(x=>x.route).sort(),plan500.passes[6].nodes.map(n=>n.route).sort());
assert.ok(economicMethodAudit.every(x=>x.words>=500));
fs.writeFileSync(path.join(out,'downloads','economic-method-analysis-inventory.json'),JSON.stringify({scope:'UE-078.07 prepared; independent review and browser acceptance pending.',articles:economicMethodAudit},null,2)+'\n');
const safetyAppraisalAudit=verifyDeepAnalyses(safetyAppraisalAnalyses);
assert.deepEqual(safetyAppraisalAudit.map(x=>x.route).sort(),plan500.passes[5].nodes.map(n=>n.route).sort());
assert.ok(safetyAppraisalAudit.every(x=>x.words>=500));
fs.writeFileSync(path.join(out,'downloads','safety-appraisal-analysis-inventory.json'),JSON.stringify({scope:'UE-078.06 prepared; independent review and comparative illness risk unresolved; browser acceptance pending.',articles:safetyAppraisalAudit},null,2)+'\n');
const scientificAudit=verifyDeepAnalyses(scientificAnalyses);
assert.deepEqual(scientificAudit.map(x=>x.route).sort(),plan500.passes[4].nodes.map(n=>n.route).sort());
assert.ok(scientificAudit.every(x=>x.words>=500));
fs.writeFileSync(path.join(out,'downloads','scientific-analysis-inventory.json'),JSON.stringify({scope:'UE-078.05 prepared; independent scientific and browser acceptance pending.',articles:scientificAudit},null,2)+'\n');
const legalAudit=verifyDeepAnalyses(legalAnalyses);
assert.deepEqual(legalAudit.map(x=>x.route).sort(),plan500.passes[3].nodes.map(n=>n.route).sort());
assert.ok(legalAudit.every(x=>x.words>=500));
fs.writeFileSync(path.join(out,'downloads','legal-analysis-inventory.json'),JSON.stringify({scope:'UE-078.04 prepared; independent counsel and browser acceptance pending.',articles:legalAudit},null,2)+'\n');
const implementationAudit=verifyDeepAnalyses(implementationAnalyses);
assert.deepEqual(implementationAudit.map(x=>x.route).sort(),plan500.passes[2].nodes.map(n=>n.route).sort());
assert.ok(implementationAudit.every(x=>x.words>=550));
fs.writeFileSync(path.join(out,'downloads','implementation-analysis-inventory.json'),JSON.stringify({scope:'UE-078.03 prepared; acceptance pending.',articles:implementationAudit},null,2)+'\n');
const transactionAudit=verifyDeepAnalyses(transactionAnalyses);
const safeguardAudit=verifyDeepAnalyses(safeguardAnalyses);
assert.equal(safeguardAudit.length,10);
assert.deepEqual(safeguardAudit.map(x=>x.route).sort(),plan500.passes[1].nodes.map(n=>n.route).sort());
assert.ok(safeguardAudit.every(x=>x.words>=500));
fs.writeFileSync(path.join(out,'downloads','safeguard-analysis-inventory.json'),JSON.stringify({scope:'Prepared UE-078.02 analyses; legal, scientific and browser acceptance remain outstanding.',articles:safeguardAudit},null,2)+'\n');
console.log('UE-078.02 reconciled '+safeguardAudit.length+' safeguard articles and exact provisions.');
assert.equal(transactionAudit.length,6);
assert.deepEqual(transactionAudit.map(x=>x.route).sort(),plan500.passes[0].nodes.map(n=>n.route).sort());
fs.writeFileSync(path.join(out,'downloads','transaction-analysis-inventory.json'),JSON.stringify({scope:'Prepared UE-078.01 articles; independent legal review and browser acceptance remain outstanding.',articles:transactionAudit},null,2)+'\n');
console.log('UE-078.01 reconciled '+transactionAudit.length+' analytical articles and exact provisions.');
console.log('UE-077 reconciled '+narrativeAudit.length+' rendered narratives; '+missingMappedRoutes.length+' mapped route mismatches; '+unmappedRoutes.length+' generated routes outside graph.');
console.log('UE-076.6 reconciled '+subjectAudit.length+' subject narratives.');
console.log('Built and validated '+routes.size+' pages and '+data.sections.length+' provision anchors.');
