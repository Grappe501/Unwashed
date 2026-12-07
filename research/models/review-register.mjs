import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createResearchGraph} from './research-graph.mjs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
export const dispositions=['confirmed_within_scope','qualified_or_revised','contradicted','insufficient_evidence','not_applicable_with_reason'];
export function createReviewRegister(){
 const graph=createResearchGraph(),known=new Set(graph.nodes.map(n=>n.id));
 const legal=read('research/data/legal-intelligence.json'),science=read('research/data/scientific-evidence.json'),states=read('research/data/state-egg-regulations.json'),papers=read('website/public-resources.json');
 const groups=[
 ['legal','Arkansas and federal legal review','Arkansas legislative counsel and food-law counsel'],
 ['science','Scientific and food-safety appraisal','Independent poultry science, microbiology and food-safety specialists'],
 ['states','State regulatory verification','Food-law researcher or qualified counsel in the relevant jurisdiction'],
 ['economics','Economic and fiscal measurement','Agricultural economist, survey methodologist or fiscal analyst'],
 ['data','Agricultural data and geography','Agricultural statistician or GIS specialist'],
 ['implementation','Operational safeguards and governance','Regulatory, public-health and privacy specialists as applicable'],
 ['publication','Publication and source verification','Independent subject specialist and research editor']
 ].map(([id,title,expertise])=>({id,title,expertise}));
 const items=[];
 function add(id,group,title,question,records,acceptance,priority='research',expertise=null){
  assert.ok(groups.some(g=>g.id===group));assert.ok(records.length&&records.every(x=>known.has(x)),id+' unknown evidence record');
  items.push({id,group,title,question,records:[...new Set(records)],requiredExpertise:expertise||groups.find(g=>g.id===group).expertise,priority,status:'unassigned',disposition:null,reviewedOn:null,reviewer:null,findings:null,acceptance});
 }
 for(const s of legal.state)add('ar-'+s.id,'legal',s.citation+' · '+s.title,s.question,['AR-'+s.id,'PAPER-legal','STATUS-draft'],['Obtain and date authoritative consolidated text and amendments.','Identify applicable transactions and exact draft interaction.','Record required changes, contrary interpretations and unresolved issues.'],'release_gate');
 for(const s of legal.federal)add('fed-'+s.id,'legal',s.citation+' · '+s.title,s.limit,['FED-'+s.id,'PAPER-legal'],['Verify current official federal text, definitions and exemptions.','Document application to the precise own-flock household route and any overlapping rules.','Provide qualified legal disposition with citations.'],'release_gate');
 add('ar-rule','legal','Arkansas Egg Marketing Rule','Confirm current Part 157 and compatibility of proposed rulemaking.',['AR-RULE','AR-203','BILL-rules'],['Verify current online rule and effective dates.','Identify conforming changes and any remaining requirements.','Obtain documented agency or counsel interpretation.'],'release_gate');
 for(const c of science.claims.filter(x=>x.id!=='CL-10'))add(c.id.toLowerCase(),'science',c.claim,'Independently assess current project classification '+c.status.replaceAll('_',' ')+'. '+c.publicUse,[c.id,...c.evidence,'PAPER-science'],['Evaluate study methods, endpoints, controls and limitations; include contrary evidence.','Distinguish biological mechanism, quality, microbial measurement and actual illness risk.','Record disposition and precise public wording or identify additional evidence needed.'],'release_gate');
 for(const s of states.states)add('state-'+s.code.toLowerCase(),'states',s.name+' washing-pathway verification',s.notes,['STATE-'+s.code,'PAPER-precedents'],['Locate current controlling law, rule and official guidance; record effective date.','Identify eligible producer, product, channel, cleaning, grading, refrigeration and labeling obligations.','Classify only the verified pathway; retain unresolved if source or scope is uncertain.'],'research');
 add('cl-10','economics','Consumer demand and price premium','Assess the unresolved demand hypothesis.',['CL-10','PAPER-economics'],['Use a neutral sampling and question design with appropriate consent.','Report response denominator, selection bias and uncertainty.','Do not treat convenience samples as statewide demand.']);
 add('producer-costs','economics','Observed producer costs','Measure actual incremental handling and transition costs.',['MODEL-economics','MODEL-scenarios','PAPER-economics'],['Separate observed data from assumptions, cash from imputed time.','Document sorting, loss, packaging, cooling and transition costs.','Report sample coverage and uncertainty.']);
 add('fiscal','economics','Public implementation costs','Estimate administrative, inspection and rulemaking costs only from documented inputs.',['PAPER-economics','PAPER-implementation','AR-215'],['Identify agency responsibilities and baseline costs.','State workload assumptions, ranges and missing data.','Distinguish project analysis from an official fiscal note.']);
 add('model','economics','Scenario-model appraisal','Review model assumptions, calculations and sensitivity ranges.',['MODEL-economics','MODEL-scenarios','PAPER-economics'],['Reproduce calculations and test adverse scenarios.','Confirm separation of incremental cost and revenue effects.','Reject unsupported statewide extrapolation.']);
 add('county-history','data','Historical county inventories','Verify comparable county-level 2017 inventory data.',['DATA-atlas','DATA-history'],['Record original USDA table, year and definitions.','Preserve suppressed values and reconcile totals.','Do not infer county trends from statewide totals.']);
 add('county-geometry','data','County geographic boundaries','Acquire authoritative county geometry for an accurate geographic atlas.',['DATA-atlas'],['Record source, version, coordinate reference system and county identifiers.','Validate all 75 joins and topology.','Provide accessible tabular alternatives.']);
 add('safeguards','implementation','Food-safety and operational safeguards','Review screening, cold-chain timing, records and response to contamination.',['BILL-safety','BILL-refrigeration','BILL-records','PAPER-implementation'],['Identify hazards and controls for the precise proposed route.','Document feasible inspection and incident response responsibilities.','Specify gaps, corrective actions and any requirements for additional evidence.'],'release_gate');
 add('rulemaking','implementation','Rulemaking and operative date','Evaluate agency authority and feasible implementation timeline.',['BILL-rules','BILL-implementation','BILL-effective-date','PAPER-implementation'],['Verify agency authority and legal effective-date mechanism.','Identify dependencies, responsible roles and realistic sequencing.','Retain provisional date until qualified review.'],'release_gate');
 for(const p of papers.papers)add('paper-'+p.id,'publication',p.title,'Substantive source and claim review of working paper v'+p.version+'.',['PAPER-'+p.id,...p.sections.map((s,i)=>'PAPER-'+p.id+'-'+(i+1))],['Check each section claim against the cited original source and exact scope.','Document errors, counterevidence, omissions and revisions.','Record reviewed paper version and independent disposition.'],'release_gate');
 add('publication-quality','publication','Publication acceptance','Verify layout, navigation, accessible text and source links in current PDF and website edition.',['REVIEW','PAPER-legal','PAPER-science','PAPER-economics','PAPER-precedents','PAPER-implementation'],['Inspect actual rendered pages and sparse-page flags.','Check navigation, citations, mobile layout and accessibility.','Record defects and retest corrected revision.'],'release_gate','Publication editor and accessibility specialist');
 assert.equal(new Set(items.map(x=>x.id)).size,items.length);
 assert.ok(items.every(x=>x.status==='unassigned'&&x.disposition===null&&x.reviewer===null));
 const counts=Object.fromEntries(groups.map(g=>[g.id,items.filter(x=>x.group===g.id).length]));
 return {version:'1.0.0',asOf:graph.asOf,scope:'Prepared review assignments only. No independent reviews, reviewers, outreach or approvals recorded. Release gates are proposed project acceptance controls, not legal determinations.',dispositions,groups,counts,items};
}
