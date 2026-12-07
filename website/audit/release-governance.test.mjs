import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {assess} from './release-governance.mjs';
const candidate=JSON.parse(fs.readFileSync(new URL('./UE-047_CANDIDATE.json',import.meta.url)));
const policy=JSON.parse(fs.readFileSync(new URL('./UE-048_GOVERNANCE.json',import.meta.url)));
test('frozen candidate has recorded engineering evidence but remains held',()=>{const r=assess(candidate,policy);assert.equal(r.engineeringEvidenceRecorded,true);assert.equal(r.productionAuthorized,false);assert.equal(r.outstanding.length,8);assert.equal(r.sourceTransportExact,false);});
test('mismatched candidate revision rejected',()=>{const p=structuredClone(policy);p.candidateRevision='0'.repeat(40);assert.throws(()=>assess(candidate,p));});
test('duplicate or omitted gate rejected',()=>{const p=structuredClone(policy);p.gates[0]=p.gates[1];assert.throws(()=>assess(candidate,p));});
test('authorization cannot be injected',()=>{const p=structuredClone(policy);p.productionAuthorized=true;assert.throws(()=>assess(candidate,p));});
test('false rehearsal rejected',()=>{const p=structuredClone(policy);p.rollbackRehearsal.status='passed';assert.throws(()=>assess(candidate,p));});
test('wrong live revision cannot pass engineering evidence',()=>{const c=structuredClone(candidate);c.live.revision='0'.repeat(40);assert.equal(assess(c,policy).engineeringEvidenceRecorded,false);});
test('missing publication rejected',()=>{const c=structuredClone(candidate);c.publication.documents.pop();assert.throws(()=>assess(c,policy));});
test('production and candidate cannot be same deploy',()=>{const p=structuredClone(policy);p.observedProduction.deployId=candidate.deployId;assert.throws(()=>assess(candidate,p));});
console.log(JSON.stringify(assess(candidate,policy),null,2));

const next=JSON.parse(fs.readFileSync(new URL('./UE-056_CANDIDATE.json',import.meta.url)));
const nextPolicy=JSON.parse(fs.readFileSync(new URL('./UE-056_GOVERNANCE.json',import.meta.url)));
test('UE-056 candidate has exact live and source evidence but remains held',()=>{const q=assess(next,nextPolicy);assert.equal(q.engineeringEvidenceRecorded,true);assert.equal(q.sourceTransportExact,true);assert.equal(q.productionAuthorized,false);assert.equal(q.outstanding.length,8);});
test('prior 35-check live result cannot satisfy new 43-check expectation',()=>{const c=structuredClone(next);c.live={status:'passed',revision:c.revision,checksPassed:35,checksTotal:35,publicationHashesMatched:7,externalRequests:0,nonReadRequests:0,runtimeErrors:0};assert.equal(assess(c,nextPolicy).engineeringEvidenceRecorded,false);});
test('new revision cannot reuse historical governance policy',()=>assert.throws(()=>assess(next,policy)));

test('missing current live evidence cannot pass engineering acceptance',()=>{const c=structuredClone(next);c.live={status:'pending_exact_candidate',revision:c.revision};assert.equal(assess(c,nextPolicy).engineeringEvidenceRecorded,false);});

const edition16=JSON.parse(fs.readFileSync(new URL('./UE-059_CANDIDATE.json',import.meta.url)));
const edition16Policy=JSON.parse(fs.readFileSync(new URL('./UE-059_GOVERNANCE.json',import.meta.url)));
test('Edition 1.6 baseline has completed exact engineering evidence',()=>{const r=assess(edition16,edition16Policy);assert.equal(r.sourceTransportExact,true);assert.equal(r.engineeringEvidenceRecorded,true);assert.equal(r.productionAuthorized,false);});

const finalCandidate=JSON.parse(fs.readFileSync(new URL('./UE-060_CANDIDATE.json',import.meta.url)));
const finalPolicy=JSON.parse(fs.readFileSync(new URL('./UE-060_GOVERNANCE.json',import.meta.url)));
test('citation-corrected candidate cannot inherit prior live proof',()=>{const r=assess(finalCandidate,finalPolicy);assert.equal(r.sourceTransportExact,true);assert.equal(r.engineeringEvidenceRecorded,false);assert.equal(r.productionAuthorized,false);});
