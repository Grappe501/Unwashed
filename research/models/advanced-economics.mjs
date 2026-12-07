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

// USDA estimates from the same publication vintage; ratio is not a quoted price.
export function productionValueComparison(rows){
 if(!Array.isArray(rows)||rows.length!==2||rows.some(x=>!Number.isSafeInteger(x.year)||!Number.isSafeInteger(x.eggs)||x.eggs<=0||!Number.isSafeInteger(x.dozens)||x.dozens<=0||!Number.isSafeInteger(x.valueUSD)||x.valueUSD<0)||rows[0].year>=rows[1].year||rows[0].valueUSD===0)throw new RangeError('Invalid production observations');
 const [a,b]=rows;
 return {rows:rows.map(x=>({...x,valuePerDozen:x.valueUSD/x.dozens})),volumeChangePct:100*(b.eggs/a.eggs-1),valueChangePct:100*(b.valueUSD/a.valueUSD-1),ratioChangePct:100*((b.valueUSD/b.dozens)/(a.valueUSD/a.dozens)-1)};
}
// Unknown inputs stay null. Only verified inputs may contribute to a complete estimate.
// Separate one-time and annual periods; no automated statewide projection.
export function fiscalCompleteness(tasks){
 if(!Array.isArray(tasks)||!tasks.length||new Set(tasks.map(t=>t.id)).size!==tasks.length)throw new RangeError('Invalid fiscal worklist');
 const periods={one_time:{items:0,complete:0,netUSD:null},annual:{items:0,complete:0,netUSD:null}},sums={one_time:0,annual:0};
 for(const t of tasks){
  if(!Object.hasOwn(periods,t.period))throw new RangeError('Invalid fiscal period');
  const values=[t.incrementalHours,t.loadedHourlyCostUSD,t.otherCostUSD,t.verifiedOffsetsUSD];
  if(values.some(v=>v!==null&&(!Number.isFinite(v)||v<0)))throw new RangeError('Invalid fiscal input');
  const p=periods[t.period];p.items++;
  if(values.every(v=>v!==null)&&typeof t.source==='string'&&t.source.trim()&&t.status==='verified_inputs'){
   const net=values[0]*values[1]+values[2]-values[3];if(!Number.isFinite(net))throw new RangeError('Invalid cost total');
   p.complete++;sums[t.period]+=net;
  }
 }
 for(const [k,p] of Object.entries(periods))if(p.items>0&&p.complete===p.items)p.netUSD=sums[k];
 return periods;
}
