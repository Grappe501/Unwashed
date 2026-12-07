// UE-006: incremental annual economics, illustrative assumptions only.
export const defaults = Object.freeze({hens:100,eggsPerHen:220,soldShare:0.85,unwashedShare:0.5,netMinutesSavedPerDozen:1,hourlyLaborValue:15,avoidedWashCashPerDozen:0.10,extraUnwashedCashPerDozen:0.05,priceDifferencePerDozen:0,annualTransitionCost:0});
export function calculate(input={}) {
 const x={...defaults,...input};
 for(const k of Object.keys(defaults)) if(typeof x[k]!=="number"||!Number.isFinite(x[k])) throw new RangeError(k);
 if(!Number.isInteger(x.hens)||x.hens<0||x.hens>699||x.eggsPerHen<0||x.eggsPerHen>366||x.soldShare<0||x.soldShare>1||x.unwashedShare<0||x.unwashedShare>1||x.hourlyLaborValue<0||x.avoidedWashCashPerDozen<0||x.extraUnwashedCashPerDozen<0||x.annualTransitionCost<0) throw new RangeError("invalid input");
 const soldDozens=x.hens*x.eggsPerHen*x.soldShare/12;
 const shiftedDozens=soldDozens*x.unwashedShare;
 const laborHours=shiftedDozens*x.netMinutesSavedPerDozen/60;
 const netCash=shiftedDozens*(x.avoidedWashCashPerDozen-x.extraUnwashedCashPerDozen+x.priceDifferencePerDozen)-x.annualTransitionCost;
 return {soldDozens,shiftedDozens,laborHours,netCash,laborValue:laborHours*x.hourlyLaborValue,combinedValue:netCash+laborHours*x.hourlyLaborValue};
}
// No assumed sales expansion, shelf-life improvement or removal of cold chain.
// Negative net labor minutes and price difference permitted. Sold share excludes rejects, household use and unsold eggs.
// This is incremental value, not farm profit. Owner labor value is not automatically cash savings.
