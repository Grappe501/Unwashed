// UE-035: offline synthetic lifecycle simulation. Never import into a web handler.
// All identities must be deliberately fake, with .invalid email addresses and ZIP 00000.
// No I/O, server, database, network, authentication provider or real record access.
import {randomUUID} from 'node:crypto';
import {policy,validateSupport} from '../website/support-governance.mjs';
const DAY=86400000;
const response=()=>({status:202,code:'request_received'});
const reject=()=>({status:400,code:'invalid_request'});
const allowedRoles=new Set(['steward','retention_worker']);
const syntheticEmail=/^qa-[a-z0-9-]+@example\.invalid$/;
const syntheticName=/^Synthetic QA [a-z0-9-]+$/i;
const syntheticSession=/^qa-session-[a-z0-9-]{1,64}$/;
const validNow=n=>Number.isSafeInteger(n)&&n>=Date.UTC(2020,0,1)&&n<Date.UTC(2100,0,1);
function expiry(received){
 const d=new Date(received),day=d.getUTCDate();
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+policy.retentionMonths);
 const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
 d.setUTCDate(Math.min(day,last));return d.getTime();
}
export function createOfflineRegistry({clock=()=>Date.now()}={}){
 const records=new Map(),sessions=new Map(),events=[];
 const MAX_BODY=2048,WINDOW=60000,MAX_ATTEMPTS=3,MAX_SESSIONS=1000,MAX_RECORDS=1000,MAX_EVENTS=2000;
 function now(){const n=clock();if(!validNow(n))throw Error('Invalid synthetic clock');return n;}
 // An event records only operation, outcome and timestamp. No record IDs or contact values.
 function event(action,outcome,t){if(events.length===MAX_EVENTS)events.shift();events.push({action,outcome,at:t});}
 function expired(t){let count=0;for(const [k,r] of records)if(r.expiresAt<=t){records.delete(k);count++;}return count;}
 function submit(raw,session){
  const t=now();
  if(typeof session!=='string'||!syntheticSession.test(session))return reject();
  for(const [key,v] of sessions)if(t-v.start>=WINDOW)sessions.delete(key);
  if(!sessions.has(session)&&sessions.size>=MAX_SESSIONS)return {status:429,code:'try_later'};
  const bucket=sessions.get(session)||{start:t,n:0};
  if(bucket.n>=MAX_ATTEMPTS)return {status:429,code:'try_later'};
  bucket.n++;sessions.set(session,bucket);
  if(typeof raw!=='string'||Buffer.byteLength(raw,'utf8')>MAX_BODY)return reject();
  let body;try{body=JSON.parse(raw);}catch{return reject();}
  const v=validateSupport(body);
  if(!v.ok)return reject();
  const x=v.record;
  if(!syntheticEmail.test(x.email)||!syntheticName.test(x.name)||x.zip!=='00000')return reject();
  expired(t);
  // Synchronous Map check/insert is atomic only in this one-process model.
  // A future durable adapter must enforce uniqueness at database transaction level.
  if(records.has(x.email)){event('submit','processed',t);return response();}
  if(records.size>=MAX_RECORDS)return {status:503,code:'try_later'};
  records.set(x.email,{...x,id:randomUUID(),receivedAt:t,expiresAt:expiry(t)});
  event('submit','processed',t);return response();
 }
 // Roles are synthetic fixtures, never authentication or real authorization.
 function authorize(actor,role){return actor&&actor.fixture===true&&allowedRoles.has(actor.role)&&actor.role===role;}
 function deleteVerified(actor,request){
  const t=now();if(!authorize(actor,'steward'))return {status:403,code:'denied'};
  if(!request||request.verified!==true||typeof request.email!=='string'||!syntheticEmail.test(request.email))return {status:400,code:'verification_required'};
  records.delete(request.email);event('delete','processed',t);return response();
 }
 function purge(actor){
  const t=now();if(!authorize(actor,'retention_worker'))return {status:403,code:'denied'};
  const count=expired(t);event('retention','processed',t);return {status:200,removed:count};
 }
 function audit(actor){if(!authorize(actor,'steward'))return {status:403,code:'denied'};return {status:200,events:events.map(e=>({...e}))};}
 function inspectFixture(actor){if(!authorize(actor,'steward'))return {status:403,code:'denied'};return {status:200,records:[...records.values()].map(r=>({id:r.id,receivedAt:r.receivedAt,expiresAt:r.expiresAt,consentVersion:r.consentVersion,draftVersion:r.draftVersion}))};}
 return Object.freeze({submit,deleteVerified,purge,audit,inspectFixture});
}
