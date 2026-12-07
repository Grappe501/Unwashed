import {calculate,defaults} from './egg-economics.mjs';
// Illustrative scenarios, not measured costs or forecasts. Fixed sales volume.
export const scenarios=Object.freeze([
 {id:'added-cost',label:'Added-cost case',overrides:{netMinutesSavedPerDozen:-1,avoidedWashCashPerDozen:.05,extraUnwashedCashPerDozen:.15,annualTransitionCost:50}},
 {id:'reference',label:'Reference case',overrides:{}},
 {id:'time-saving',label:'Time-saving case',overrides:{netMinutesSavedPerDozen:2,avoidedWashCashPerDozen:.15,extraUnwashedCashPerDozen:.05,annualTransitionCost:25}}
]);
export function compare(input={}){
 return scenarios.map(s=>({id:s.id,label:s.label,assumptions:{...defaults,...input,...s.overrides},...calculate({...input,...s.overrides})}));
}
export function sensitivity(input={}){
 const x={...defaults,...input}, base=calculate(x);
 const priceBreakEven=base.shiftedDozens===0?null:x.annualTransitionCost/base.shiftedDozens-x.avoidedWashCashPerDozen+x.extraUnwashedCashPerDozen;
 return {base,priceBreakEven,rows:[-1,0,1,2,3].map(minutes=>({minutes,values:[-.10,0,.10].map(net=>{const r=calculate({...x,netMinutesSavedPerDozen:minutes,avoidedWashCashPerDozen:Math.max(net,0),extraUnwashedCashPerDozen:Math.max(-net,0)});return {net,cash:r.netCash,combined:r.combinedValue};})}))};
}
// Allocate no assumed reduction to refrigeration, feed or existing sunk capital.
export function batchCost({dozens,minutes,waterGallons,waterPerGallon,energyKwh,energyPerKwh,supplies,annualAvoidableEquipment,annualBatches}){
 const values=[dozens,minutes,waterGallons,waterPerGallon,energyKwh,energyPerKwh,supplies,annualAvoidableEquipment,annualBatches];
 if(values.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0)||dozens<=0||annualBatches<=0)throw new RangeError('Invalid batch assumptions');
 const water=waterGallons*waterPerGallon,energy=energyKwh*energyPerKwh,equipment=annualAvoidableEquipment/annualBatches;
 return {cashPerDozen:(water+energy+supplies+equipment)/dozens,minutesPerDozen:minutes/dozens,water,energy,supplies,equipment};
}

// Exact feasible number below a cutoff in a published inventory band, given its total.
// This is integer arithmetic on anonymous aggregates; no individual farm inference.
export function thresholdBandBounds({farms,layers,min,max},cutoff){
 if(![farms,layers,min,max,cutoff].every(Number.isSafeInteger)||farms<0||min<0||max<min||cutoff<=min||cutoff>max||layers<farms*min||layers>farms*max||farms>1000000||!Number.isSafeInteger(farms*max))throw new RangeError('Invalid inventory band');
 const feasible=[];
 for(let k=0;k<=farms;k++){
  const lower=k*min+(farms-k)*cutoff;
  const upper=k*(cutoff-1)+(farms-k)*max;
  if(layers>=lower&&layers<=upper)feasible.push(k);
 }
 if(!feasible.length)throw new RangeError('Inconsistent inventory totals');
 return {minimum:feasible[0],maximum:feasible.at(-1),feasible};
}
export function inventoryThresholdBounds(inventory,cutoff){
 if(!Number.isSafeInteger(cutoff)||cutoff<1)throw new RangeError('Invalid cutoff');
 let minimum=0,maximum=0;
 for(const b of inventory.bands){
  if(b.max!==null&&b.max<cutoff){minimum+=b.farms;maximum+=b.farms;}
  else if(b.min<cutoff){
   const range=thresholdBandBounds(b,cutoff);
   minimum+=range.minimum;maximum+=range.maximum;
  }
 }
 return {minimum,maximum};
}
