const fmt=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const read=(id,max)=>{const n=Number(document.getElementById(id).value);return Number.isFinite(n)?Math.max(0,Math.min(max,n)):0;};
function render(){
 const hours=read('labor-eggs',10000)*Math.max(1,read('labor-seconds',600))/3600;
 const annual=hours*read('labor-days',366);
 const values=document.querySelectorAll('#labor-results strong');
 values[0].textContent=fmt.format(hours)+' hours';values[1].textContent=fmt.format(annual);values[2].textContent=usd.format(annual*read('labor-wage',1000));
 const lo=read('labor-eggs',10000)*30/3600,hi=read('labor-eggs',10000)*60/3600;
 const days=read('labor-days',366),wage=read('labor-wage',1000);
 const range=document.querySelectorAll('#labor-range-results strong');
 range[0].textContent=fmt.format(lo)+'–'+fmt.format(hi)+' hours';
 range[1].textContent=fmt.format(lo*days)+'–'+fmt.format(hi*days);
 range[2].textContent=usd.format(lo*days*wage)+'–'+usd.format(hi*days*wage);
}
document.querySelectorAll('.labor-inputs input').forEach(el=>el.addEventListener('input',render));render();
