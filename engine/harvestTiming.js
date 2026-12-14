(function(root,factory){
if(typeof module==='object'&&module.exports)module.exports=factory();
else root.STPHarvestTiming=factory();
})(typeof self!=='undefined'?self:this,function(){
'use strict';
function count(abw){return abw>0?1000/abw:NaN;}
function evaluate(o){
var n=o.n,srNow=o.srNow/100;
var abwEnd=o.endBy==='adg'?o.abwNow+o.adg*o.days:o.abwEnd;
var srEnd=(o.srEnd==null?o.srNow:o.srEnd)/100;
var now=n*srNow*o.abwNow/1000*o.priceNow;
var perSr=n*abwEnd/1000*o.priceEnd;
var later=perSr*srEnd;
var feedKg=o.feedMode==='fcrm'?o.fcrm*n*srNow*(abwEnd-o.abwNow)/1000:o.feedKg;
var feedCost=feedKg*o.feedPrice,dayCost=o.days*(o.dailyCost||0),extraCost=feedCost+dayCost;
var gain=later-now-extraCost;
var srMin=perSr>0?(now+extraCost)/perSr*100:NaN;
return{
abwEnd:abwEnd,countNow:count(o.abwNow),countEnd:count(abwEnd),priceNow:o.priceNow,priceEnd:o.priceEnd,
valueNow:now,valueLater:later,
feedKg:feedKg,feedCost:feedCost,dayCost:dayCost,extraCost:extraCost,gain:gain,
srMin:srMin,srRoom:o.srNow-srMin,wait:gain>0,
gainAt:function(srPct){return perSr*srPct/100-now-extraCost;}
};
}
function sensitivity(F,farm,feed,d){
var base=F.farmLens(farm,feed).opCropFarm;
var run=function(key,mod){var x=F.farmLens(farm,Object.assign({},feed,mod)).opCropFarm;return{key:key,op:x,change:x-base};};
return{
base:base,
rows:[
run('sr',{sr:Math.max(1,feed.sr-d.sr)}),
run('fcr',{fcr:feed.fcr+d.fcr}),
run('price',{price:feed.price+d.price})
].sort(function(a,b){return Math.abs(b.change)-Math.abs(a.change);})
};
}
return{evaluate:evaluate,sensitivity:sensitivity};
});
