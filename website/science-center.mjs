import {scienceDashboard} from './premium-dashboards.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
export function scienceCenter({page,h,link,cards,esc,sci}){
 const d=JSON.parse(fs.readFileSync('website/science-topics.json','utf8'));
 const back=(u,t)=>'<div class="breadcrumbs">'+link(u,'← '+t)+'</div>';
 const get=id=>{const e=sci.evidence.find(e=>e.id===id);assert.ok(e,'Missing scientific record '+id);return e};
 const evidenceCards=ids=>cards(ids.map(id=>{const e=get(id);return ['/research/studies/'+id.toLowerCase()+'/',id+' · '+e.year,e.title,e.type.replaceAll('_',' ')];}));
 const sources=ids=>'<ul class="sources">'+ids.map(id=>'<li>'+link(get(id).url,id+' · '+get(id).title)+'</li>').join('')+'</ul>';
 page('/safety/science/','Scientific intelligence','15,000 FT / SCIENTIFIC INTELLIGENCE',back('/safety/','Safety')+scienceDashboard(sci));
 page('/safety/science/topics/','Scientific topics','5,000 FT / TOPIC INDEX',back('/safety/science/','Scientific intelligence')+h('Research by topic','Choose a scientific question.')+cards(d.topics.map(t=>['/safety/science/topics/'+t.id+'/',t.evidence.length+' RECORDS',t.title,t.summary])));
 for(const t of d.topics){
  const u='/safety/science/topics/'+t.id+'/';
  const chunks=Array.from({length:Math.ceil(t.evidence.length/4)},(_,i)=>t.evidence.slice(i*4,i*4+4));
  const route=i=>u+(i?'page-'+(i+1)+'/':'');
  chunks.forEach((chunk,i)=>page(route(i),t.title,'500 FT / SCIENTIFIC TOPIC',back('/safety/science/topics/','Topics')+h(t.title,t.summary)+(t.id==='anatomy'&&i===0?'<figure class="shell-diagram"><svg viewBox="0 0 330 130" role="img" aria-label="Simplified shell cross section showing cuticle, mineral shell and membranes"><rect x="15" y="20" width="145" height="8" rx="3" fill="#71865f"/><rect x="15" y="30" width="145" height="50" fill="#d6b68b"/><rect x="15" y="82" width="145" height="8" fill="#c8b9a1"/><rect x="15" y="92" width="145" height="10" fill="#e9ded0"/><g stroke="#344f38" fill="none"><path d="M160 24H181"/><path d="M160 55H181"/><path d="M160 88H181"/></g><g fill="#263d32" font-size="12"><text x="185" y="28">Cuticle</text><text x="185" y="59">Mineral shell</text><text x="185" y="92">Membranes</text></g></svg><figcaption>Conceptual layers; not to scale.</figcaption></figure>':'')+evidenceCards(chunk)+'<div class="actions">'+(i?link(route(i-1),'Previous','secondary'):'')+(i+1<chunks.length?link(route(i+1),'Next records','primary'):'')+'</div>'));
 }
 const groups=[['bloom','washing','quality','spoilage','salmonella'],['temperature','backyard','commercial','international','research']];
 const faqRoute=i=>'/safety/science/faq/'+(i?'page-2/':'');
 groups.forEach((ids,i)=>page(faqRoute(i),'Scientific FAQ','5,000 FT / QUESTIONS',back('/safety/science/','Scientific intelligence')+h('Evidence-based FAQ','Questions '+(i*5+1)+'–'+(i*5+5)+' of 10')+cards(ids.map(id=>{const f=d.faq.find(f=>f.id===id);return ['/safety/science/faq/'+id+'/','QUESTION',f.q,'Read the answer and evidence.']}))+'<div class="actions">'+link(faqRoute(1-i),i?'Previous questions':'More questions','secondary')+'</div>'));
 for(const f of d.faq)page('/safety/science/faq/'+f.id+'/',f.q,'5 FT / QUESTION AND EVIDENCE',back('/safety/science/faq/','FAQ')+h(f.q,f.a)+'<h2>Source records</h2>'+sources(f.evidence)+evidenceCards(f.evidence));
 page('/safety/science/method/','Reading scientific evidence','500 FT / RESEARCH METHOD',back('/safety/science/','Scientific intelligence')+h('Different endpoints, different conclusions','Rapid evidence scan; not a systematic review or an independent risk assessment.')+'<div class="pair"><article><h2>Physical quality</h2><p>Albumen quality, yolk characteristics, shell strength and weight change do not measure pathogen absence.</p></article><article><h2>Microbial measurements</h2><p>Adherence, penetration, surface counts and spoilage are not the same as illness incidence.</p></article><article><h2>Review status</h2><p>'+sci.evidence.filter(e=>e.fullTextVerified).length+' records have selected full-text methods and results reviewed; no independent expert reviews are recorded.</p></article><article><h2>Consumer guidance</h2><p>Follow official safety guidance; laboratory storage durations are not household recommendations.</p></article></div>'+link('/research/studies/','Evidence records','primary'));
}
