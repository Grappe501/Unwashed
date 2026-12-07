// Read-only CI evidence aggregation. Never grants permission to publish.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const input=path.resolve('readiness-input'),out=path.resolve('audit-output');
const find=(dir,name)=>{const matches=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())matches.push(...find(p,name));else if(e.isFile()&&e.name===name)matches.push(p);}return matches;};
function load(group,name){const matches=find(path.join(input,group),name);assert.equal(matches.length,1,group+'/'+name+' must have one evidence file');return JSON.parse(fs.readFileSync(matches[0],'utf8'));}
const inventory=load('static','release-inventory.json');
const browser=load('browser','report.json');
const pdf=load('publications','report.json');
const manifest=load('publications','publication-manifest.json');
const revision=process.env.GITHUB_SHA;
assert.ok(revision&&/^[0-9a-f]{40}$/.test(revision),'CI revision required');
assert.equal(inventory.commit,revision,'Static evidence must match revision');
assert.equal(browser.commit,revision,'Browser evidence must match revision');
assert.equal(pdf.commit,revision,'PDF evidence must match revision');
assert.equal(pdf.documents.length,manifest.documents.length,'PDF manifest count mismatch');
for(const d of pdf.documents){const m=manifest.documents.find(x=>x.file===d.file);assert.ok(m&&m.sha256===d.sha256,'Publication hash mismatch: '+d.file);}
const science=JSON.parse(fs.readFileSync('research/data/scientific-evidence.json','utf8'));
const states=JSON.parse(fs.readFileSync('research/data/state-egg-regulations.json','utf8'));
const check=(id,pass,detail)=>({id,pass:Boolean(pass),detail});
const checks=[
 check('static_inventory',inventory.errors.length===0,inventory.counts),
 check('route_reachability',inventory.counts.reachable===inventory.counts.routes,'All generated pages reachable'),
 check('search_coverage',inventory.counts.searchRecords===inventory.counts.routes-1,'Search page excluded'),
 check('browser_critical',browser.critical.length===0,browser.critical),
 check('browser_interactions',browser.checks.length>0&&browser.checks.every(c=>c.pass),{passed:browser.checks.filter(c=>c.pass).length,total:browser.checks.length}),
 check('no_intake',browser.checks.filter(c=>c.name.startsWith('Removed route unavailable:')||c.name.startsWith('No signup link or form:')).length===7&&browser.checks.filter(c=>c.name.startsWith('Removed route unavailable:')||c.name.startsWith('No signup link or form:')).every(c=>c.pass),'Four retired routes and three navigation surfaces tested'),
 check('publication_inventory',pdf.documents.length===7,'Seven publications, extraction and hash validation'),
 check('keyboard_and_strict_csp',browser.checks.filter(c=>c.name.startsWith('UE-045 ')).length===7&&browser.checks.filter(c=>c.name.startsWith('UE-045 ')).every(c=>c.pass),'Seven local keyboard, no-JS and strict-CSP checks'),
 check('expanded_accessibility',browser.checks.filter(c=>c.name.startsWith('UE-051 ')).length===12&&browser.checks.filter(c=>c.name.startsWith('UE-051 ')).every(c=>c.pass),'Five reflow proxies, two keyboard navigation checks, five HTML alternatives'),
 check('editorial_dashboard_acceptance',browser.checks.filter(c=>c.name.startsWith('UE-053 ')).length===10&&browser.checks.filter(c=>c.name.startsWith('UE-053 ')).every(c=>c.pass),'Ten editorial navigation and tall/compact mobile checks; existing screen-fit gates retained'),
 check('publication_compilation_metadata',pdf.asOf===manifest.asOf&&pdf.edition===manifest.edition&&manifest.edition==='1.6'&&manifest.documentLanguage==='en-US'&&pdf.documents.every(d=>d.accessibilityStructure?.documentLanguage==='en-US'),'Exact publication date, edition and PDF language; no accessibility certification'),
 check('publication_html_alternatives',browser.checks.filter(c=>c.name.startsWith('UE-057 ')).length===4&&browser.checks.filter(c=>c.name.startsWith('UE-057 ')).every(c=>c.pass),'Four compilation metadata and HTML alternative checks'),
 check('pdf_accessibility_observed',pdf.documents.every(d=>d.accessibilityStructure?.hasExtractableText===true&&d.accessibilityStructure?.certifiedAccessible===false),'Structural diagnostics, not accessibility certification')
];
const outstanding=[
 {id:'independent_legal',status:'outstanding',owner:'Qualified counsel',evidence:'Written disposition on applicable statutes, permits, draft language and federal overlap'},
 {id:'independent_safety',status:'outstanding',owner:'Food-safety specialist',evidence:'Independent appraisal of proposed safeguards and research limitations'},
 {id:'publication_visual',status:'outstanding',owner:'Publication editor',evidence:'Rendered page, navigation, source register and accessibility inspection'},
 {id:'human_accessibility',status:'outstanding',owner:'Human accessibility reviewer',evidence:'Keyboard, screen reader, zoom/reflow and PDF review'},
 {id:'source_verification',status:'outstanding',owner:'Research reviewer',evidence:'Current transport and substantive source-scope review'},
 {id:'live_preview',status:'outstanding',owner:'Release operator',evidence:'Exact deploy revision, response headers, network and device smoke tests'},
 {id:'release_governance',status:'outstanding',owner:'Repository owner',evidence:'Branch controls, rollback exercise and explicit publication approval'}
];
const report={revision,scope:'Generated CI evidence only; not live deployment, expert or human visual approval.',engineeringChecks:checks,engineeringPassed:checks.every(c=>c.pass),productionAuthorized:false,decision:'HOLD',outstanding,research:{evidence:science.evidence.length,fullText:science.evidence.filter(x=>x.fullTextVerified).length,claims:science.claims.length,stateClassifications:states.stats.classified,statesUnresolved:states.stats.states-states.stats.classified},browser:{assessments:browser.pages.length,observations:browser.observations.length},publication:{edition:manifest.edition,documents:pdf.documents.map(d=>({file:d.file,pages:d.pages,sparsePagesForVisualReview:d.sparsePagesForVisualReview}))}};
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'release-readiness.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
if(!report.engineeringPassed)process.exitCode=1;
