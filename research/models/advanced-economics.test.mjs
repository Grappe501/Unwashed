import assert from 'node:assert/strict';
import {compare,sensitivity,batchCost} from './advanced-economics.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7);
const s=compare();assert.equal(s.length,3);near(s[1].combinedValue,233.75);assert.ok(s[0].combinedValue<0);assert.ok(s[2].combinedValue>s[1].combinedValue);
const v=sensitivity();near(v.priceBreakEven,-.05);assert.equal(v.rows.length,5);near(v.rows[2].values[1].combined,194.7916666666667);assert.equal(sensitivity({unwashedShare:0}).priceBreakEven,null);
const b=batchCost({dozens:10,minutes:20,waterGallons:5,waterPerGallon:.01,energyKwh:1,energyPerKwh:.15,supplies:.8,annualAvoidableEquipment:50,annualBatches:100});near(b.cashPerDozen,.15);near(b.minutesPerDozen,2);
assert.throws(()=>batchCost({dozens:0,minutes:20,waterGallons:5,waterPerGallon:.01,energyKwh:1,energyPerKwh:.15,supplies:.8,annualAvoidableEquipment:50,annualBatches:100}),RangeError);
console.log('UE-018 scenario, sensitivity, break-even and batch cost checks passed');
