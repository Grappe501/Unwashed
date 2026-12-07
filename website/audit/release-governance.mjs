// Read-only evidence validation. Deliberately incapable of authorizing production.
import assert from 'node:assert/strict';
export const gateIds=Object.freeze(['independent_legal','independent_safety','human_accessibility','substantive_sources','full_publication_visual','branch_governance','authorized_staging_rollback','owner_release']);
export function assess(candidate,policy){
 const sha=s=>typeof s==='string'&&/^[0-9a-f]{40}$/.test(s);
 const deploy=s=>typeof s==='string'&&/^[0-9a-f]{24}$/.test(s);
 assert.ok(sha(candidate.revision)&&deploy(candidate.deployId),'candidate identity');
 assert.equal(candidate.immutableUrl,'https://'+candidate.deployId+'--unwashed-eggs.netlify.app');
 assert.equal(policy.candidateRevision,candidate.revision);
 assert.equal(policy.candidateDeployId,candidate.deployId);
 assert.ok(sha(policy.observedProduction.revision)&&deploy(policy.observedProduction.deployId));
 assert.notEqual(policy.observedProduction.deployId,candidate.deployId);
 assert.equal(policy.observedProduction.immutableUrl,'https://'+policy.observedProduction.deployId+'--unwashed-eggs.netlify.app');
 assert.equal(candidate.productionAuthorized,false);assert.equal(policy.productionAuthorized,false);
 assert.equal(candidate.decision,'HOLD');assert.equal(policy.decision,'HOLD');
 assert.deepEqual(policy.gates.map(g=>g.id).sort(),gateIds.slice().sort());
 assert.deepEqual(candidate.outstanding.slice().sort(),gateIds.slice().sort());
 for(const g of policy.gates){assert.equal(g.status,'outstanding');assert.ok(g.requiredEvidence.length>20);}
 assert.equal(policy.rollbackRehearsal.status,'not_performed');
 assert.equal(policy.rollbackRehearsal.productionMutations,0);
 assert.equal(policy.rollbackRehearsal.stagingTarget,null);
 assert.equal(policy.repositoryObservation.permissionChangesPerformed,false);
 const docs=candidate.publication.documents;
 const expected=['research-paper-legal.pdf','research-paper-science.pdf','research-paper-economics.pdf','research-paper-precedents.pdf','research-paper-implementation.pdf','legislative-research-packet.pdf','public-fact-sheet.pdf'];
 assert.deepEqual(docs.map(d=>d.file).sort(),expected.sort());
 assert.ok(docs.every(d=>/^[0-9a-f]{64}$/.test(d.sha256)&&Number.isSafeInteger(d.bytes)&&d.bytes>0));
 const expectedLiveChecks=candidate.schemaVersion==='1.1'?43:35;
 const engineeringPassed=['validate','browser','readiness'].every(k=>candidate.ci[k]==='success')&&candidate.ci.critical===0&&candidate.publication.sparseFlags===0&&candidate.live.status==='passed'&&candidate.live.revision===candidate.revision&&candidate.live.checksPassed===expectedLiveChecks&&candidate.live.checksTotal===expectedLiveChecks&&candidate.live.publicationHashesMatched===7&&['externalRequests','nonReadRequests','runtimeErrors'].every(k=>candidate.live[k]===0);
 return {candidateRevision:candidate.revision,engineeringEvidenceRecorded:engineeringPassed,sourceTransportExact:candidate.sourceTransport.revision===candidate.revision,outstanding:policy.gates.map(g=>g.id),decision:'HOLD',productionAuthorized:false,scope:'Validates recorded evidence structure and identity; does not independently fetch approvals, mutate permissions or publish.'};
}
