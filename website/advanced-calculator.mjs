import {compare,sensitivity,batchCost} from './advanced-economics.mjs';
const form=document.querySelector('#advanced-model'),output=document.querySelector('#advanced-results');
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
function render(){
 if(!form.checkValidity()){output.textContent='Enter values within the displayed ranges.';return;}
 const x=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,Number(v)]));
 try{
 if(form.dataset.model==='scenarios'){
 output.innerHTML='<div class="scenario-grid">'+compare(x).map(s=>'<article><h2>'+s.label+'</h2><dl><dt>Net cash</dt><dd>'+money(s.netCash)+'</dd><dt>Owner time value</dt><dd>'+money(s.laborValue)+'</dd><dt>Combined value</dt><dd>'+money(s.combinedValue)+'</dd></dl><details class="scenario-assumptions"><summary>Cost and time assumptions</summary><p class="muted">'+s.assumptions.netMinutesSavedPerDozen+' net min/dozen · '+money(s.assumptions.avoidedWashCashPerDozen-s.assumptions.extraUnwashedCashPerDozen)+' net cash/dozen · '+money(s.assumptions.annualTransitionCost)+' annual transition</p></details></article>').join('')+'</div>';
 }else if(form.dataset.model==='sensitivity'){
 const s=sensitivity(x);output.innerHTML='<div class="sensitivity-wrap"><table class="sensitivity"><caption>Combined annual value · minutes saved and net cash/dozen before transition</caption><thead><tr><th scope="col">Minutes</th><th scope="col">−$0.10</th><th scope="col">$0</th><th scope="col">+$0.10</th></tr></thead><tbody>'+s.rows.map(r=>'<tr><th scope="row">'+r.minutes+'</th>'+r.values.map(v=>'<td class="'+(v.combined<0?'negative':'positive')+'">'+money(v.combined)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p>Cash break-even price difference (reference $0.05/dozen before transition): '+(s.priceBreakEven===null?'Not applicable (no shifted dozens)':money(s.priceBreakEven)+' per dozen')+'.</p>';
 }else{
 const b=batchCost(x);output.innerHTML='<div class="science-metrics"><div><strong>'+money(b.cashPerDozen)+'</strong><span>Cash per dozen</span></div><div><strong>'+b.minutesPerDozen.toFixed(2)+'</strong><span>Minutes per dozen</span></div></div>';
 }
 }catch{output.textContent='Check the scenario inputs.';}
}
form.addEventListener('input',render);form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',e=>{e.preventDefault();for(const i of form.querySelectorAll('input'))i.value=i.defaultValue;render();});render();
