// UE-020: fail closed. This module is not a submission endpoint.
export const policy=Object.freeze({version:'0.1',consentVersion:'2026-12-06-v0.1',draftVersion:'0.1',retentionMonths:12});
export function registrationGate(env={}){
 const missing=[];
 if(env.CONTEXT!=='production')missing.push('production_context');
 if(env.SUPPORT_SIGNUP_ENABLED!=='true')missing.push('operator_enablement');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.SUPPORT_PRIVACY_CONTACT||''))missing.push('privacy_contact');
 // These are code-level blockers, not bypassable environment switches.
 missing.push('verified_private_server_intake','approved_privacy_policy','verified_access_and_deletion','release_approval');
 return {active:false,missing};
}
export function validateSupport(input){
 if(!input||typeof input!=='object'||Array.isArray(input))return {ok:false,code:'invalid_payload'};
 const allowed=['name','email','zip','adult','consent','consentVersion','draftVersion','bot-field'];
 if(Object.keys(input).some(k=>!allowed.includes(k)))return {ok:false,code:'unexpected_field'};
 if(input['bot-field'])return {ok:false,code:'spam'};
 if(input.adult!==true||input.consent!==true||input.consentVersion!==policy.consentVersion||input.draftVersion!==policy.draftVersion)return {ok:false,code:'consent_required'};
 if(['name','email','zip'].some(k=>typeof input[k]!=='string'))return {ok:false,code:'invalid_field'};
 const name=input.name.normalize('NFC').trim(),email=input.email.trim().toLowerCase(),zip=input.zip.trim();
 if(!name||name.length>120||/[\u0000-\u001f\u007f]/.test(name)||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!/^[0-9]{5}$/.test(zip))return {ok:false,code:'invalid_field'};
 return {ok:true,record:{name,email,zip,adult:true,consent:true,consentVersion:policy.consentVersion,draftVersion:policy.draftVersion}};
}
// Reference-only in-memory implementation for synthetic QA. Never use as live storage.
// A production adapter must enforce uniqueness atomically and verify deletion authority.
export function syntheticRegistry(){
 const records=new Map();
 return {
  insert(input){const v=validateSupport(input);if(!v.ok)return {status:v.code};const key=v.record.email;if(records.has(key))return {status:'duplicate'};records.set(key,v.record);return {status:'accepted'};},
  count(){return records.size;},
  removeSynthetic(email){return records.delete(email.trim().toLowerCase());},
  clear(){records.clear();}
 };
}
