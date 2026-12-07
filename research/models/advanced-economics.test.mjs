import assert from 'node:assert/strict';
import {compare,sensitivity,batchCost,thresholdBandBounds,inventoryThresholdBounds} from './advanced-economics.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7);
const s=compare();assert.equal(s.length,3);near(s[1].combinedValue,233.75);assert.ok(s[0].combinedValue<0);assert.ok(s[2].combinedValue>s[1].combinedValue);
const v=sensitivity();near(v.priceBreakEven,-.05);assert.equal(v.rows.length,5);near(v.rows[2].values[1].combined,194.7916666666667);assert.equal(sensitivity({unwashedShare:0}).priceBreakEven,null);
const b=batchCost({dozens:10,minutes:20,waterGallons:5,waterPerGallon:.01,energyKwh:1,energyPerKwh:.15,supplies:.8,annualAvoidableEquipment:50,annualBatches:100});near(b.cashPerDozen,.15);near(b.minutesPerDozen,2);
assert.throws(()=>batchCost({dozens:0,minutes:20,waterGallons:5,waterPerGallon:.01,energyKwh:1,energyPerKwh:.15,supplies:.8,annualAvoidableEquipment:50,annualBatches:100}),RangeError);
console.log('UE-018 scenario, sensitivity, break-even and batch cost checks passed');

const bound=thresholdBandBounds({farms:8,layers:6800,min:400,max:3199},700);
assert.deepEqual(bound,{minimum:0,maximum:7,feasible:[0,1,2,3,4,5,6,7]});
assert.deepEqual(thresholdBandBounds({farms:2,layers:800,min:400,max:3199},700),{minimum:2,maximum:2,feasible:[2]});
assert.deepEqual(thresholdBandBounds({farms:2,layers:6398,min:400,max:3199},700),{minimum:0,maximum:0,feasible:[0]});
assert.throws(()=>thresholdBandBounds({farms:2,layers:799,min:400,max:3199},700),RangeError);
assert.deepEqual(inventoryThresholdBounds({bands:[{farms:4092,layers:93745,min:1,max:399},{farms:8,layers:6800,min:400,max:3199},{farms:31,layers:239833,min:3200,max:9999}]},700),{minimum:4092,maximum:4099});
console.log('UE-044 anonymous aggregate threshold bounds passed');
