import fs from 'node:fs';
import assert from 'node:assert/strict';
import {agriculturalAtlas} from './agricultural-atlas.mjs';
export function geography({page,h,link,cards,esc,states,out,reading,economicMethodAnalyses,discoveryAnalyses,countyAnalyses01}){
 const d=JSON.parse(fs.readFileSync('research/data/arkansas-county-poultry.json','utf8'));
 const back=(u,t)=>'<div class="breadcrumbs">'+link(u,'← '+t)+'</div>';
 const fmt=n=>n===null?'Withheld (D)':n.toLocaleString('en-US');
 const box=(t,b)=>'<article><h2>'+esc(t)+'</h2><p>'+esc(b)+'</p></article>';
 const sum=f=>d.counties.reduce((a,c)=>a+f(c),0);
 assert.equal(d.counties.length,75);assert.equal(new Set(d.counties.map(c=>c.id)).size,75);
 assert.equal(sum(c=>c.farmsWithLayers),4525);assert.equal(sum(c=>c.smallFlockFarms),4092);
 for(const [k,v] of Object.entries({oneTo49:3734,fiftyTo99:265,hundredTo399:93}))assert.equal(sum(c=>c.bands[k]),v);
 assert.equal(states.states.length,50);assert.equal(states.stats.screened,states.states.filter(s=>s.researchStatus==='screened').length);assert.equal(states.stats.classified,states.states.filter(s=>s.washingModel!=='unresolved').length);
 const label={explicit_unwashed:'Explicit unwashed category',cleanliness_standard:'Cleanliness standard',dry_cleaning_recognized:'Dry cleaning recognized',mandatory_wash:'Washing required in scoped route',unresolved:'Unresolved'};
 const tiles=[
 ['','','','','','','','','','','','ME'],
 ['','','','','','','','','','','VT','NH'],
 ['WA','ID','MT','ND','MN','','WI','MI','','NY','MA',''],
 ['OR','NV','WY','SD','IA','IL','IN','OH','PA','NJ','CT','RI'],
 ['CA','UT','CO','NE','MO','KY','WV','VA','MD','DE','',''],
 ['','AZ','NM','KS','AR','TN','NC','SC','','','',''],
 ['','','','OK','LA','MS','AL','GA','','','',''],
 ['AK','HI','','TX','','','','FL','','','','']
 ];
 assert.equal(new Set(tiles.flat().filter(Boolean)).size,50);
 const map=tiles.flat().map(code=>{if(!code)return '<span aria-hidden="true"></span>';const s=states.states.find(s=>s.code===code);assert.ok(s);return '<a class="state-tile '+esc(s.washingModel)+'" href="/research/states/'+code.toLowerCase()+'/" aria-label="'+esc(s.name+' — '+label[s.washingModel])+'">'+code+'</a>';}).join('');
 const legend=Object.entries(label).map(([k,t])=>'<span><i class="state-tile '+k+'" aria-hidden="true"></i>'+t+'</span>').join('');
 page('/research/states/map/','National comparison dashboard','5,000 FT / NATIONAL RESEARCH',back('/research/states/','State comparison')+h('50-state regulatory explorer',states.stats.screened+' screened · '+states.stats.classified+' classified · '+(states.stats.screened-states.stats.classified)+' unresolved · '+states.stats.complete+' complete legal reviews.')+'<div class="state-map" aria-label="Schematic tile map of the 50 states">'+map+'</div><details class="map-key"><summary>Map legend & interpretation</summary><div class="state-legend">'+legend+'</div><p class="muted">Schematic map. Classifications apply only to scoped sales routes; unresolved does not mean permitted or prohibited.</p></details>'+link('/research/states/','Browse regional indexes','secondary')+link('/research/states/pathways/','Compare sales pathways','secondary'));
 page('/research/states/pathways/','Sales pathway comparison','500 FT / REGULATORY SCOPE',back('/research/states/map/','National map')+h('Compare the pathway, not just the state','Selected scoped records. Wisconsin is a processor route, not direct household permission. Licensing and washing requirements are distinct.')+reading(discoveryAnalyses['/research/states/pathways/'],'provision-reading')+cards([['/research/states/pa/','AGENCY GUIDANCE','Pennsylvania','Small-flock route; washing conditional.'],['/research/states/or/','RULE + EXTENSION','Oregon','Farm-direct route; visibly clean eggs may need no cleaning.'],['/research/states/wa/','CURRENT RULE','Washington','Dry cleaning recognized; channel crosswalk pending.'],['/research/states/wi/','PROCESSOR ROUTE','Wisconsin','Unwashed nest-run eggs to licensed handlers, not direct household permission.']])+link('/research/states/md/','Maryland: dry cleaning guidance','secondary')+link('/research/states/il/','Illinois: virtual retail washing requirement','secondary')+link('/research/states/mi/','Michigan: licensed processor cleanliness standard','secondary')+link('/research/states/ak/','Alaska: unresolved direct-sale washing scope','secondary')+link('/research/states/ut/','Utah: unresolved rule version','secondary'));
 const chunks=Array.from({length:Math.ceil(d.counties.length/5)},(_,i)=>d.counties.slice(i*5,i*5+5));
 const index=i=>'/arkansas/counties/'+(i?'page-'+(i+1)+'/':'');
 chunks.forEach((chunk,i)=>page(index(i),'Arkansas county explorer','5,000 FT / COUNTY INDEX',back('/arkansas/','Arkansas')+h('75 county records',i===0?'Complete direct directory and retained alphabetical index · USDA 2022':'Alphabetical index · page '+(i+1)+' of '+chunks.length+' · USDA 2022')+(i===0?'<div class="actions">'+link('/arkansas/atlas/','Agricultural atlas','primary')+link('/arkansas/counties/method/','Data and limitations','secondary')+link('/search/?q=county','Search counties','secondary')+'</div>':'')+cards(chunk.map(c=>['/arkansas/counties/'+c.id+'/','COUNTY · '+fmt(c.smallFlockFarms)+' SMALL-FLOCK FARMS',c.name,'2022 farms with 1–399 layers.']))+'<div class="actions">'+(i?link(index(i-1),'← Previous','secondary'):'')+(i+1<chunks.length?link(index(i+1),'Next counties →','primary'):'')+'</div>'));
 for(const c of d.counties){
 const u='/arkansas/counties/'+c.id+'/';
 page(u,c.name+' County','500 FT / COUNTY INVENTORY',back('/arkansas/counties/','County explorer')+h(c.name+' County','2022 Census of Agriculture · poultry inventory')+'<div class="science-metrics">'+[['Farms with layers',fmt(c.farmsWithLayers)],['Farms with 1–399 layers',fmt(c.smallFlockFarms)],['Reported layers',fmt(c.layers)]].map(([t,v])=>'<div><strong>'+esc(v)+'</strong><span>'+esc(t)+'</span></div>').join('')+'</div>'+ (countyAnalyses01[u]?reading(countyAnalyses01[u],'provision-reading'):'')+box('Scope','Farm inventory counts, not numbers of egg sellers, qualifying producers or supporters.')+'<div class="actions">'+link(u+'bands/','Flock size detail','primary')+link('/arkansas/atlas/compare/','Compare counties','secondary')+link(d.source+'#page='+(c.printedPage-415),'USDA source · p. '+c.printedPage,'secondary')+'</div>');
 page(u+'bands/',c.name+' County flock sizes','5 FT / USDA TABLE 19',back(u,c.name+' County')+h('Small-flock inventory',c.name+' County · 2022 · printed page '+c.printedPage)+'<div class="chart">'+[['1–49 layers',c.bands.oneTo49],['50–99 layers',c.bands.fiftyTo99],['100–399 layers',c.bands.hundredTo399]].map(([t,v])=>'<div class="chart-row"><b>'+t+'</b><span style="--w:'+(100*v/Math.max(1,c.smallFlockFarms))+'%"></span><strong>'+v+'</strong></div>').join('')+'</div><p class="muted">The 400–3,199 band crosses the 700-hen threshold. These counts do not establish eligibility.</p>'+link(d.source+'#page='+(c.printedPage-415),'Original table','primary'));
 }
 page('/arkansas/counties/method/','County methodology','5 FT / SOURCE AND VALIDATION',back('/arkansas/counties/','County explorer')+h('County data methodology','USDA 2022 Table 19, printed pp. 416–426.')+box('Reconciliation','75 county rows reconcile to 4,525 farms with layers and 4,092 farms in the three small-flock bands.')+box('Missing values','Eight layer inventory values are withheld (D). They are not estimated or treated as zero. Published dashes are transcribed as zero.')+box('Scope',d.method)+'<div class="actions">'+link(d.source,'Original USDA table','primary')+link(d.profiles,'Official county profiles','secondary')+link('/downloads/arkansas-county-poultry.json','Download county data','secondary')+'</div>');
 agriculturalAtlas({page,h,link,cards,esc,out,d,reading,economicMethodAnalyses});
 fs.writeFileSync(out+'/downloads/arkansas-county-poultry.json',JSON.stringify(d,null,2)+'\n');
}
