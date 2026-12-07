import {calculate} from './egg-economics.mjs';
const form=document.querySelector('#calc'), output=document.querySelector('#results');
const num=n=>n.toLocaleString('en-US',{maximumFractionDigits:1});
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
function render(){
 if(!form.checkValidity()){output.textContent='Enter values within the displayed ranges.';return;}
 try{
 const x=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,Number(v)]));
 const r=calculate(x);
 const rows=[['Annual dozens sold',num(r.soldDozens)],['Dozens shifted',num(r.shiftedDozens)],['Net labor hours',num(r.laborHours)],['Net cash difference',money(r.netCash)],['Imputed labor value',money(r.laborValue)],['Combined difference',money(r.combinedValue)]];
 output.replaceChildren(...rows.map(([label,value])=>{const div=document.createElement('div');const b=document.createElement('strong');b.textContent=value;const s=document.createElement('span');s.textContent=label;div.append(b,s);return div;}));
 }catch(e){output.textContent='Check the scenario inputs.';}
}
form.addEventListener('input',render);form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',e=>{e.preventDefault();for(const input of form.querySelectorAll('input[type=number]'))input.value=input.defaultValue;render();});
for(const group of form.querySelectorAll('.calc-group'))group.addEventListener('toggle',()=>{if(group.open)for(const other of form.querySelectorAll('.calc-group[open]'))if(other!==group)other.open=false;});
render();
