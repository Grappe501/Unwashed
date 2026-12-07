const get=id=>document.getElementById(id),type=get('discovery-type'),filter=get('discovery-filter'),select=get('discovery-record'),status=get('discovery-status'),selected=get('discovery-selected'),related=get('discovery-related'),prev=get('discovery-prev'),next=get('discovery-next');
const labels={claim_reference:'Claim register reference',contains:'Contains record',shared_source:'Exact shared source URL',related_topic:'Related topic (editorial)',review_dependency:'Review dependency'};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const anchor=(route,text)=>{const a=el('a',text);a.href=route;return a;};
try{
 const response=await fetch('/downloads/research-graph.json');if(!response.ok)throw Error('Graph unavailable');
 const graph=await response.json(),map=new Map(graph.nodes.map(n=>[n.id,n]));let page=0,links=[],current=null;
 const mobile=matchMedia('(max-width:680px)'),small=matchMedia('(max-height:650px)');const pageSize=()=>mobile.matches?(small.matches?2:3):8;
 function renderLinks(){related.replaceChildren();const size=pageSize();page=Math.min(page,Math.max(0,Math.ceil(links.length/size)-1));
 for(const e of links.slice(page*size,(page+1)*size)){const outgoing=e.from===current.id,n=map.get(outgoing?e.to:e.from),li=el('li');li.append(el('span',(outgoing?'Outgoing · ':'Incoming · ')+labels[e.kind],'kicker'),anchor(n.route,n.title),el('p',e.note),el('p',n.status,'muted'));const b=el('button','Explore this record');b.type='button';b.className='secondary';b.addEventListener('click',()=>{type.value='all';filter.value='';populate(n.id);select.focus();});li.append(b);related.append(li);}
 status.textContent=current?current.id+' · '+links.length+' relationships'+(links.length?' · showing '+(page*size+1)+'–'+Math.min(links.length,(page+1)*size):''):'No matching records';
 prev.disabled=page===0;next.disabled=(page+1)*size>=links.length;get('discovery-pages').hidden=!links.length;
 }
 function choose(){current=map.get(select.value)||null;selected.replaceChildren();page=0;links=[];if(current){selected.append(el('h2',current.title),el('p',current.status,'kicker'),el('p',current.summary),anchor(current.route,'Open original research record'));links=graph.edges.filter(e=>e.from===current.id||e.to===current.id);}renderLinks();}
 function populate(preferred){const q=filter.value.trim().toLowerCase();const matches=graph.nodes.filter(n=>(type.value==='all'||type.value===n.type)&&[n.id,n.title,n.summary,n.status].join(' ').toLowerCase().includes(q));select.replaceChildren();for(const n of matches){const o=el('option',n.id+' · '+n.title);o.value=n.id;select.append(o);}if(matches.some(n=>n.id===preferred))select.value=preferred;select.disabled=!matches.length;choose();}
 type.addEventListener('change',()=>populate(select.value));filter.addEventListener('input',()=>populate(select.value));select.addEventListener('change',choose);prev.addEventListener('click',()=>{page--;renderLinks()});next.addEventListener('click',()=>{page++;renderLinks()});
 for(const mq of [mobile,small])mq.addEventListener('change',()=>{page=0;renderLinks()});
 get('discovery-controls').hidden=false;populate(new URLSearchParams(location.search).get('record')||'CL-06');
}catch{status.textContent='Relationship index unavailable. Use the static research pathways.';}
