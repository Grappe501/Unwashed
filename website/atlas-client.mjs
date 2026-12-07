const byId=id=>document.getElementById(id);
const fmt=n=>n===null||n===undefined?'Withheld (D)':n.toLocaleString('en-US');
const tbody=byId('atlas-rows');
if(tbody){
 const rows=[...tbody.rows],filter=byId('atlas-filter'),sort=byId('atlas-sort'),prev=byId('atlas-prev'),next=byId('atlas-next');
 let page=0;const size=10;
 function render(){
  const q=filter.value.trim().toLowerCase(),key=sort.value;
  const matches=rows.filter(r=>r.cells[0].textContent.toLowerCase().includes(q));
  matches.sort((a,b)=>{if(key==='name')return a.cells[0].textContent.localeCompare(b.cells[0].textContent);const av=a.dataset[key],bv=b.dataset[key];if(av==='')return bv===''?0:1;if(bv==='')return -1;return Number(bv)-Number(av)||a.cells[0].textContent.localeCompare(b.cells[0].textContent);});
  page=Math.min(page,Math.max(0,Math.ceil(matches.length/size)-1));
  for(const r of rows)r.hidden=true;
  matches.forEach((r,i)=>{tbody.append(r);r.hidden=i<page*size||i>=(page+1)*size;});
  byId('atlas-count').textContent=matches.length?('Showing '+(page*size+1)+'–'+Math.min(matches.length,(page+1)*size)+' of '+matches.length+' counties'):'No matching counties';
  prev.disabled=page===0;next.disabled=(page+1)*size>=matches.length;
 }
 filter.addEventListener('input',()=>{page=0;render()});sort.addEventListener('change',()=>{page=0;render()});prev.addEventListener('click',()=>{page--;render()});next.addEventListener('click',()=>{page++;render()});
 byId('atlas-ranking-controls').hidden=false;byId('atlas-pagination').hidden=false;render();
}
const compare=byId('atlas-compare');
if(compare){
 const status=byId('atlas-compare-status');
 try{
  const response=await fetch('/downloads/arkansas-county-poultry.json');
  if(!response.ok)throw Error('Data unavailable');
  const data=await response.json(),lookup=new Map(data.counties.map(c=>[c.id,c]));
  const a=byId('atlas-a'),b=byId('atlas-b');
  const ranked=[...data.counties].sort((x,y)=>y.smallFlockFarms-x.smallFlockFarms||x.name.localeCompare(y.name));a.value=ranked[0].id;b.value=ranked[1].id;
  const value=(c,k)=>k==='share'?(c.farmsWithLayers?(100*c.smallFlockFarms/c.farmsWithLayers).toFixed(1)+'%':'Not applicable'):fmt(c[k]??c.bands[k]??null);
  function render(){const A=lookup.get(a.value),B=lookup.get(b.value);if(!A||!B)return;
   byId('atlas-name-a').textContent=A.name;byId('atlas-name-b').textContent=B.name;
   for(const row of compare.tBodies[0].rows){row.cells[1].textContent=value(A,row.dataset.metric);row.cells[2].textContent=value(B,row.dataset.metric);}
   for(const [id,c] of [['atlas-link-a',A],['atlas-link-b',B]]){const el=byId(id);el.href='/arkansas/counties/'+c.id+'/';el.textContent='Open '+c.name+' County';}
   status.textContent='Comparing '+A.name+' and '+B.name+' counties.';
  }
  a.addEventListener('change',render);b.addEventListener('change',render);byId('atlas-compare-controls').hidden=false;render();
 }catch{status.textContent='Interactive data unavailable. The original comparison remains visible.';}
}
