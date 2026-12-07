import test from 'node:test';
import assert from 'node:assert/strict';
import {policy,registrationGate,validateSupport,syntheticRegistry} from './support-governance.mjs';
const sample={name:'Synthetic QA',email:'synthetic@example.invalid',zip:'00000',adult:true,consent:true,consentVersion:policy.consentVersion,draftVersion:policy.draftVersion,'bot-field':''};
test('all environments fail closed, including fully flagged production',()=>{
 for(const env of [{},{CONTEXT:'deploy-preview',SUPPORT_SIGNUP_ENABLED:'true'},{CONTEXT:'production',SUPPORT_SIGNUP_ENABLED:'true',SUPPORT_PRIVACY_CONTACT:'privacy@example.invalid'}])assert.equal(registrationGate(env).active,false);
});
test('valid synthetic shape and canonical email',()=>{const r=validateSupport({...sample,email:' SYNTHETIC@example.invalid '});assert.equal(r.ok,true);assert.equal(r.record.email,sample.email);assert.equal(r.record.zip,'00000');assert.equal('bot-field' in r.record,false);});
test('reject malformed inputs and extra fields',()=>{for(const x of [null,[],{...sample,name:''},{...sample,name:'a'.repeat(121)},{...sample,email:'bad'},{...sample,zip:'1234'},{...sample,zip:12345},{...sample,phone:'123'}])assert.equal(validateSupport(x).ok,false);});
test('reject missing or stale consent, age and draft version',()=>{for(const x of [{...sample,adult:false},{...sample,consent:false},{...sample,consentVersion:'old'},{...sample,draftVersion:'old'}])assert.equal(validateSupport(x).code,'consent_required');});
test('reject honeypot',()=>assert.equal(validateSupport({...sample,'bot-field':'bot'}).code,'spam'));
test('synthetic duplicate, deletion and clearing',()=>{const r=syntheticRegistry();assert.equal(r.insert(sample).status,'accepted');assert.equal(r.insert({...sample,email:'SYNTHETIC@example.invalid'}).status,'duplicate');assert.equal(r.count(),1);assert.equal(r.removeSynthetic(sample.email),true);assert.equal(r.count(),0);r.insert(sample);r.clear();assert.equal(r.count(),0);});
