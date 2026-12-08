// Shared generated analytical inventory contract. No route-count reduction or silent skipping.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
export function loadAnalyticalInventory(root){
 const dir=path.join(root,'downloads');
 const files=fs.readdirSync(dir).filter(f=>f.endsWith('-analysis-inventory.json')).sort();
 const articles=files.flatMap(file=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8')).articles.map(a=>({...a,inventory:file})));
 assert.ok(articles.length>=162,'Missing prepared analytical articles');
 assert.equal(new Set(articles.map(a=>a.route)).size,articles.length,'Duplicate analytical route');
 return articles.map(a=>({...a,selector:a.route.endsWith('/comparison/')?'.comparison-reading':'.provision-reading',minimumWords:a.inventory.startsWith('county-')?250:a.inventory==='implementation-analysis-inventory.json'?550:500,requiredLink:a.inventory.startsWith('county-')?a.route+'bands/':['legal-analysis-inventory.json','scientific-analysis-inventory.json','safety-appraisal-analysis-inventory.json','economic-method-analysis-inventory.json','discovery-analysis-inventory.json','review-paper-analysis-inventory.json','public-learning-analysis-inventory.json'].includes(a.inventory)?null:a.route.startsWith('/bill/redline/')?'/bill/redline/direct/':'/bill/'+a.route.split('/')[2]+'/text/'}));
}
export function checkpoint(file,report,state){
 const temp=file+'.tmp';fs.writeFileSync(temp,JSON.stringify({...report,checkpoint:state,complete:false},null,2)+'\n');fs.renameSync(temp,file);
}
