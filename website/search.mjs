const form=document.querySelector('#library-search');
const list=document.querySelector('#search-results'), status=document.querySelector('#search-status');
const previous=document.querySelector('#search-prev'),next=document.querySelector('#search-next');
let index=[],matches=[],page=0;const narrow=matchMedia('(max-width:680px)');const tiny=matchMedia('(max-height:650px)');const size=()=>narrow.matches?(tiny.matches?2:3):4;
const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
const params=new URLSearchParams(location.search);
form.elements.q.value=params.get('q')||'';
for(const name of ['category','elevation']){const control=form.elements[name];const value=params.get(name);if(control&&[...control.options].some(o=>o.value===value))control.value=value;}
const categories={home:'Orientation',bill:'Legislation',research:'Research',safety:'Food safety',economics:'Economics',arkansas:'Arkansas agriculture',legislators:'Legislative resources',citizens:'Citizen resources'};
const excerpt=(r,terms)=>{const text=r.text||r.summary||'';const pos=terms.map(t=>norm(text).indexOf(t)).filter(i=>i>=0).sort((a,b)=>a-b)[0];if(pos===undefined)return r.summary;const start=Math.max(0,pos-65);return (start?'…':'')+text.slice(start,start+240)+(start+240<text.length?'…':'');};
let activeTerms=[];
function render(){
 const total=matches.length, pages=Math.max(1,Math.ceil(total/size()));
 page=Math.min(page,pages-1);list.replaceChildren();
 for(const r of matches.slice(page*size(),(page+1)*size())){
  const li=document.createElement('li'), a=document.createElement('a'), tag=document.createElement('span'), p=document.createElement('p');
  a.href=r.route;a.textContent=r.title;tag.className='kicker';tag.textContent=(categories[r.category]||r.category)+' · '+r.level;p.textContent=excerpt(r,activeTerms);const meta=document.createElement('small');meta.className='search-result-status';meta.textContent=r.editorialStatus?r.editorialStatus.replaceAll('_',' '):'Review scope: inspect source page';
  li.append(tag,a,p,meta);list.append(li);
 }
 status.textContent=total?total+' results · page '+(page+1)+' of '+pages:'No matching pages. Try a different keyword or category.';
 previous.disabled=page===0;next.disabled=page>=pages-1;
}
function filter(){
 const terms=norm(form.elements.q.value).trim().split(/\s+/).filter(Boolean);
 const category=form.elements.category.value,elevation=form.elements.elevation.value;activeTerms=terms;
 const url=new URL(location.href);for(const [k,v] of [['q',form.elements.q.value.trim()],['category',category],['elevation',elevation]]){if(v&&v!=='all')url.searchParams.set(k,v);else url.searchParams.delete(k);}history.replaceState(null,'',url);
 matches=index.filter(r=>(category==='all'||r.category===category)&&(elevation==='all'||String(r.elevation)===elevation)&&terms.every(t=>norm(r.title+' '+r.summary+' '+r.text+' '+r.route).includes(t))).map(r=>({...r,score:terms.reduce((n,t)=>n+(norm(r.title).includes(t)?5:0)+(norm(r.summary).includes(t)?2:0),0)})).sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title));
 page=0;render();
}
form.addEventListener('submit',e=>{e.preventDefault();filter();});
form.elements.category.addEventListener('change',filter);
form.elements.elevation.addEventListener('change',filter);
previous.addEventListener('click',()=>{page=Math.max(0,page-1);render();});
next.addEventListener('click',()=>{page++;render();});
for(const mq of [narrow,tiny])mq.addEventListener('change',()=>{page=0;render();});
try{
 const response=await fetch('/search-index.json');if(!response.ok)throw Error('index unavailable');
 index=await response.json();filter();
}catch{status.textContent='Search index unavailable. Use the navigation links to browse the library.';}
