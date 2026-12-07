const form=document.querySelector('#library-search');
const list=document.querySelector('#search-results'), status=document.querySelector('#search-status');
const previous=document.querySelector('#search-prev'),next=document.querySelector('#search-next');
let index=[],matches=[],page=0;const narrow=matchMedia('(max-width:680px)');const tiny=matchMedia('(max-height:650px)');const size=()=>narrow.matches?(tiny.matches?2:3):4;
const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
const params=new URLSearchParams(location.search);
form.elements.q.value=params.get('q')||'';
function render(){
 const total=matches.length, pages=Math.max(1,Math.ceil(total/size()));
 page=Math.min(page,pages-1);list.replaceChildren();
 for(const r of matches.slice(page*size(),(page+1)*size())){
  const li=document.createElement('li'), a=document.createElement('a'), tag=document.createElement('span'), p=document.createElement('p');
  a.href=r.route;a.textContent=r.title;tag.className='kicker';tag.textContent=r.category+' · '+r.level;p.textContent=r.summary;
  li.append(tag,a,p);list.append(li);
 }
 status.textContent=total?total+' results · page '+(page+1)+' of '+pages:'No matching pages. Try a different keyword or category.';
 previous.disabled=page===0;next.disabled=page>=pages-1;
}
function filter(){
 const terms=norm(form.elements.q.value).trim().split(/\s+/).filter(Boolean);
 const category=form.elements.category.value;
 matches=index.filter(r=>(category==='all'||r.category===category)&&terms.every(t=>norm(r.title+' '+r.summary+' '+r.text+' '+r.route).includes(t))).map(r=>({...r,score:terms.reduce((n,t)=>n+(norm(r.title).includes(t)?5:0)+(norm(r.summary).includes(t)?2:0),0)})).sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title));
 page=0;render();
}
form.addEventListener('submit',e=>{e.preventDefault();filter();});
form.elements.category.addEventListener('change',filter);
previous.addEventListener('click',()=>{page=Math.max(0,page-1);render();});
next.addEventListener('click',()=>{page++;render();});
for(const mq of [narrow,tiny])mq.addEventListener('change',()=>{page=0;render();});
try{
 const response=await fetch('/search-index.json');if(!response.ok)throw Error('index unavailable');
 index=await response.json();filter();
}catch{status.textContent='Search index unavailable. Use the navigation links to browse the library.';}
