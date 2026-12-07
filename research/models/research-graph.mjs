import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
export function createResearchGraph(){
 const science=read('research/data/scientific-evidence.json'),legal=read('research/data/legal-intelligence.json'),states=read('research/data/state-egg-regulations.json'),county=read('research/data/arkansas-county-poultry.json'),draft=read('website/bill-explorer.json'),papers=read('website/public-resources.json');
 const nodes=[],edges=[],ids=new Set(),edgeKeys=new Set();
 function node(id,type,title,route,status,summary,urls=[]){assert.ok(!ids.has(id),id);ids.add(id);nodes.push({id,type,title,route,status,summary,urls:[...new Set(urls.filter(Boolean))]});return id;}
 function edge(from,to,kind,note){assert.ok(ids.has(from)&&ids.has(to),from+' / '+to);const key=[from,to,kind].join('|');if(!edgeKeys.has(key)){edgeKeys.add(key);edges.push({from,to,kind,note});}}
 for(const e of science.evidence)node(e.id,'study',e.title,'/research/studies/'+e.id.toLowerCase()+'/',e.reviewLevel,e.finding,[e.url,...(e.additionalSources||[])]);
 for(const c of science.claims)node(c.id,'claim',c.claim,'/research/claims/'+c.id.toLowerCase()+'/',c.status,c.publicUse);
 for(const s of legal.state)node('AR-'+s.id,'statute',s.citation+' · '+s.title,'/legislators/legal/state/'+s.id+'/',s.verification,s.proposal,[s.url]);
 for(const s of legal.federal)node('FED-'+s.id,'regulation',s.citation+' · '+s.title,'/legislators/legal/federal/'+s.id+'/',s.verification,s.limit,[s.url]);
 node('AR-RULE','regulation','Arkansas Egg Marketing Rule','/legislators/legal/rule/','Official rule; review outstanding',legal.rule.limits,[legal.rule.url,legal.rule.pdfUrl]);
 for(const s of states.states)node('STATE-'+s.code,'state',s.name,'/research/states/'+s.code.toLowerCase()+'/',s.washingModel,s.notes,s.sources);
 for(const c of county.counties)node('COUNTY-'+c.id,'county',c.name+' County','/arkansas/counties/'+c.id+'/','USDA 2022 inventory',c.smallFlockFarms+' farms with 1–399 layers; not confirmed sellers.',[county.source]);
 for(const s of draft.sections)node('BILL-'+s.id,'draft',s.title,'/bill/'+s.id+'/','Discussion draft only',s.summary);
 for(const p of papers.papers){
  node('PAPER-'+p.id,'paper',p.title,'/legislators/papers/'+p.id+'/','Working paper v'+p.version+'; review outstanding',p.subtitle,p.sources.map(s=>s[1]));
  for(const [i,s] of p.sections.entries())node('PAPER-'+p.id+'-'+(i+1),'section',s[0],'/legislators/papers/'+p.id+'/section-'+(i+1)+'/','Working paper section; review outstanding',p.title,s[2].map(n=>p.sources[n-1][1]));
 }
 for(const [id,title,route,status,summary] of [
 ['DATA-atlas','Arkansas agricultural atlas','/arkansas/atlas/','USDA 2022','County inventory and statewide comparisons'],
 ['DATA-history','Historical agricultural comparison','/arkansas/atlas/history/','2017 and 2022 snapshots','Statewide only; no county historical series'],
 ['DATA-distribution','Flock-size distribution','/arkansas/atlas/distribution/','USDA 2022','Farm counts and layer counts are distinct'],
 ['MODEL-economics','Economic scenario calculator','/economics/calculator/','Illustrative model','Not measured profit or statewide impact'],
 ['MODEL-scenarios','Economic scenarios','/economics/intelligence/scenarios/','Illustrative model','Adverse and favorable assumptions'],
 ['DATA-threshold','Census inventory threshold bounds','/economics/intelligence/evidence/threshold/','Derived from USDA 2022 aggregates','Anonymous inventory range, not eligible sellers'],
 ['DATA-markets','Historical direct food sales','/economics/intelligence/evidence/markets/','USDA 2017 and 2022','Nominal all-food sales, not egg demand'],
 ['MODEL-budget','Regional mobile laying hen budget','/economics/intelligence/evidence/budget/','Missouri Extension illustrative budget','Combined cleaning and grading, not marginal washing costs'],
 ['STATUS-draft','Legislative status','/bill/status/','Dated title-level screening','No official bill number or confirmed sponsor'],
 ['REVIEW','Independent review questions','/legislators/review/','Outstanding','Counsel and specialist review required']
 ])node(id,id.startsWith('DATA')?'dataset':id.startsWith('MODEL')?'model':'review',title,route,status,summary);
 for(const c of science.claims)for(const id of c.evidence)edge(c.id,id,'claim_reference','Existing claim register cites this record; may support, qualify or contradict the claim.');
 for(const p of papers.papers)for(const [i,s] of p.sections.entries())edge('PAPER-'+p.id,'PAPER-'+p.id+'-'+(i+1),'contains','Canonical working paper section.');
 // Exact URL identity is provenance, not proof a particular finding supports a claim.
 const targets=nodes.filter(n=>['study','statute','regulation','state'].includes(n.type));
 for(const s of nodes.filter(n=>n.type==='section'))for(const t of targets)if(s.urls.some(u=>t.urls.includes(u)))edge(s.id,t.id,'shared_source','At least one exact source URL is shared; inspect the section and source for meaning.');
 for(const c of county.counties)edge('DATA-atlas','COUNTY-'+c.id,'contains','County inventory from the canonical 2022 dataset.');
 const topics=[
 {id:'law',title:'Eligibility and legal scope',question:'What would change, and which sales are excluded?',records:['BILL-eligibility','BILL-definitions','BILL-limits','AR-203','AR-202','AR-RULE','FED-118-1','PAPER-legal','STATUS-draft']},
 {id:'science',title:'Washing, cuticle and microbial risk',question:'What does the scientific record establish and what remains uncertain?',records:['CL-01','CL-02','CL-05','CL-06','CL-09','CL-11','CL-13','BILL-safety','PAPER-science','REVIEW']},
 {id:'storage',title:'Refrigeration and shelf life',question:'How do storage quality, spoilage and safety differ?',records:['CL-03','CL-04','CL-07','CL-12','SCI-012','BILL-refrigeration','AR-210','FED-115-50','FED-590-50','PAPER-science']},
 {id:'farms',title:'Arkansas farms and economics',question:'What do farm inventories and illustrative scenarios measure?',records:['DATA-atlas','DATA-history','DATA-distribution','MODEL-economics','MODEL-scenarios','DATA-threshold','DATA-markets','MODEL-budget','CL-10','BILL-eligibility','PAPER-economics']},
 {id:'precedents',title:'Regulatory pathways and precedents',question:'Which specific sales pathways have been examined?',records:['STATE-AZ','STATE-AR','STATE-WI','STATE-WA','STATE-MN','STATE-OR','STATE-PA','STATE-TN','CL-08','PAPER-precedents','BILL-limits']},
 {id:'oversight',title:'Implementation and safeguards',question:'What controls and independent decisions remain?',records:['BILL-packaging','BILL-records','BILL-grading','BILL-rules','BILL-implementation','BILL-effective-date','AR-209','AR-214','FED-101-17','PAPER-implementation','REVIEW']}
 ];
 for(const t of topics){node('TOPIC-'+t.id,'topic',t.title,'/research/discovery/topics/'+t.id+'/', 'Editorial research pathway',t.question);for(const id of t.records)edge('TOPIC-'+t.id,id,'related_topic','Editorial navigation only; not a finding of evidentiary support.');}
 const gaps=[
 {id:'legal',title:'Independent Arkansas legal review',scope:'Verify consolidated statutes, applicable permits, scope and federal compatibility.',records:['PAPER-legal','AR-203','AR-RULE','REVIEW']},
 {id:'safety',title:'Independent food-safety appraisal',scope:'Comparative Arkansas illness risk and draft safeguards remain unreviewed.',records:['CL-06','PAPER-science','REVIEW']},
 {id:'states',title:'Unresolved state washing classifications',scope:states.states.filter(s=>s.washingModel==='unresolved').length+' of 50 states remain unresolved; scope is transaction-specific.',records:states.states.filter(s=>s.washingModel==='unresolved').map(s=>'STATE-'+s.code)},
 {id:'demand',title:'Producer costs and consumer demand',scope:'No observed Arkansas-specific incremental costs, demand or fiscal estimate.',records:['CL-10','MODEL-economics','PAPER-economics']},
 {id:'history',title:'Historical county data and geography',scope:'No verified 2017 county inventory or verified county boundary data in this build.',records:['DATA-atlas','DATA-history']},
 {id:'sources',title:'Substantive source verification',scope:'URL transport checks do not establish source applicability or claim accuracy.',records:['PAPER-legal','PAPER-science','PAPER-precedents','REVIEW']}
 ];
 for(const g of gaps){node('GAP-'+g.id,'gap',g.title,'/research/discovery/gaps/','Outstanding',g.scope);for(const id of g.records)edge('GAP-'+g.id,id,'review_dependency','Research task linked to affected record; not a resolved finding.');}
 assert.equal(nodes.length,ids.size);assert.ok(edges.every(e=>ids.has(e.from)&&ids.has(e.to)));
 return {version:'1.0.0',asOf:science.asOf,scope:'Existing dated research only. No new primary-source verification. Links describe recorded citations, exact shared URLs, containment or editorial navigation; none imply automatic proof or endorsement.',nodes,edges,topics,gaps};
}
