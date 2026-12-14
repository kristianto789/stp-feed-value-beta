(function(root,factory){
if(typeof module==='object'&&module.exports)module.exports=factory();
else root.STPFarm=factory();
})(typeof self!=='undefined'?self:this,function(){
'use strict';
var HA_PER_ACRE=0.4047;
var M2_PER_HA=10000;
var INITIAL_ABW=1;
var ADG_RANGE=[0.15,0.45];
var FEED_SHARE_RANGE=[55,65];
function acreToHa(a){return a*HA_PER_ACRE;}
function haToAcre(h){return h/HA_PER_ACRE;}
function countFromAbw(abw){return abw>0?1000/abw:NaN;}
function abwFromCount(c){return c>0?1000/c:NaN;}
function biomassKg(nShrimp,abw){return nShrimp*abw/1000;}
function densityPerM2(totalPL,areaM2){return areaM2>0?totalPL/areaM2:NaN;}
function adgDay(abw,doc){return doc>0?abw/doc:NaN;}
function adg(finalAbw,doc,initialAbw){
if(initialAbw===undefined)initialAbw=INITIAL_ABW;
return doc>0?(finalAbw-initialAbw)/doc:NaN;
}
function cropsPerYear(months,doc,prep){
var m=Math.round(months),cyc=Math.round(doc)+Math.round(prep);
return m>0&&cyc>0?Math.floor(m*304/(cyc*10)):0;
}
function cropNote(months,doc,prep){
var m=Math.round(months),cyc=Math.round(doc)+Math.round(prep),c=cropsPerYear(m,doc,prep);
var up=Math.floor(m*304/(10*(c+1)));
if(cyc-up>0&&cyc-up<=5)return{kind:'shorter',days:cyc-up,crops:c};
if(c>=1){var slack=Math.floor(m*304/(10*c))-cyc;if(slack<5)return{kind:'careful',days:slack+1,crops:c};}
return null;
}
var POND_TYPES={earthen:{doc:120,prep:28},hdpe:{doc:90,prep:14}};
var REF_COUNT=40;
function pondType(t){return POND_TYPES[t]?t:'earthen';}
function docAuto(type,count){return count>0?Math.round(POND_TYPES[pondType(type)].doc*REF_COUNT/count):NaN;}
function countStep(count,dir){var c=Math.round(count);return dir>0?(Math.floor(c/5)+1)*5:(Math.ceil(c/5)-1)*5;}
var M2_PER_ACRE=4047;
function runAcreDayAuto(type,dens,cmpPrice,cmpFcr,plPrice){
var kgPerPl=0.8*(1000/REF_COUNT)/1000;
return Math.max(0,dens*M2_PER_ACRE*(kgPerPl*cmpPrice*cmpFcr-plPrice/1000)/POND_TYPES[pondType(type)].doc);
}
function pond(farm,feed){
var pl=feed.dens*farm.areaHa*M2_PER_HA;
var shrimp=pl*feed.sr/100;
var bio=biomassKg(shrimp,feed.abw);
var count=countFromAbw(feed.abw);
var avgPrice=isFinite(feed.shrimpPrice)&&feed.shrimpPrice>0?feed.shrimpPrice:farm.shrimpPrice;
var revenue=bio*avgPrice;
var feedKg=bio*feed.fcr;
var feedCost=feedKg*feed.price;
var seedCost=pl/1000*farm.plPrice;
var running=farm.areaHa*feed.doc*farm.runHa;
var items=costItemsTotal(farm.costItems);
if(items.total>0){if(items.seed>0)seedCost=items.seed;running=items.total-items.seed;}
var totalCost=feedCost+seedCost+running;
var margin=revenue-totalCost;
var months=farm.months===undefined?12:farm.months;
var crops=cropsPerYear(months,feed.doc,farm.dry);
var perKg=function(v){return bio>0?v/bio:0;};
return{
pl:pl,shrimp:shrimp,bio:bio,count:count,
avgPrice:avgPrice,revenue:revenue,feedKg:feedKg,feedCost:feedCost,seedCost:seedCost,running:running,
totalCost:totalCost,margin:margin,crops:crops,months:months,cycle:Math.round(feed.doc)+Math.round(farm.dry),
cropNote:cropNote(months,feed.doc,farm.dry),
costKg:perKg(totalCost),feedCostKg:perKg(feedCost),otherCostKg:perKg(seedCost+running),marginKg:perKg(margin),
feedShare:totalCost>0?feedCost/totalCost*100:0,
roi:totalCost>0?margin/totalCost*100:0,
bioPerHa:farm.areaHa>0?bio/farm.areaHa:0,
marginYearPond:margin*crops,
marginYearHa:farm.areaHa>0?margin*crops/farm.areaHa:0,
marginCropFarm:margin*farm.ponds,
marginYearFarm:margin*crops*farm.ponds,
adg:adgDay(feed.abw,feed.doc)
};
}
function breakEven(x,xFeed,y){
var room=x.revenue-x.seedCost-x.running-y.margin;
return{
price:x.feedKg>0?room/x.feedKg:NaN,
fcr:x.bio*xFeed.price>0?room/(x.bio*xFeed.price):NaN
};
}
function compare(farm,stpFeed,cmpFeed){
var s=pond(farm,stpFeed),c=pond(farm,cmpFeed);
var beS=breakEven(s,stpFeed,c),beC=breakEven(c,cmpFeed,s);
return{
stp:s,cmp:c,
diffCropPond:s.margin-c.margin,
diffCropFarm:s.marginCropFarm-c.marginCropFarm,
diffYearPond:s.marginYearPond-c.marginYearPond,
diffYearFarm:s.marginYearFarm-c.marginYearFarm,
beStpPrice:beS.price,beStpFcr:beS.fcr,
beCmpPrice:beC.price,beCmpFcr:beC.fcr
};
}
var ADG_BAND=[0.18,0.25],PROD_BAND=[45,60];
function band(v,b){return!isFinite(v)?'na':v<b[0]?'low':v<=b[1]?'mid':'high';}
var COST_ITEMS=['seed','power','labour','probiotic','lease','interest','harvest','depreciation','tax','bonus'];
function costItemsTotal(it){
var total=0,seed=0;
if(it)COST_ITEMS.forEach(function(k){var v=+it[k];if(isFinite(v)&&v>0){total+=v;if(k==='seed')seed=v;}});
return{total:total,seed:seed};
}
var OP_GREEN=20,OP_YELLOW=12;
var OP_RARE=40;
function opOf(rev,running,feedKg,price){
var feedCost=feedKg*price,op=rev-running-feedCost;
return{feedCost:feedCost,op:op,opPct:rev>0?op/rev*100:NaN};
}
function light(opPct){return!isFinite(opPct)?'red':opPct>=OP_GREEN?'green':opPct>=OP_YELLOW?'yellow':'red';}
function priceCeiling(rev,running,feedKg,tPct){return feedKg>0?(rev*(1-tPct/100)-running)/feedKg:NaN;}
function fcrMax(rev,running,bio,price,tPct){return bio*price>0?(rev*(1-tPct/100)-running)/(bio*price):NaN;}
function fcrValue(rev,running,bio,fcr,tPct,step){
step=step||0.1;
return priceCeiling(rev,running,bio*(fcr-step),tPct)-priceCeiling(rev,running,bio*fcr,tPct);
}
function tempoValue(price,ratePer30,days){return price*(ratePer30/100)*Math.max(0,days)/30;}
function effectivePrice(price,ratePer30,days){return price-tempoValue(price,ratePer30,days);}
function shock(t,srFactor,priceFactor){
var rev=t.rev*srFactor*priceFactor,feedKg=t.feedKg*srFactor;
var o=opOf(rev,t.running,feedKg,t.price);
return{rev:rev,feedKg:feedKg,op:o.op,opPct:o.opPct,light:light(o.opPct),ok:o.opPct>=OP_YELLOW};
}
function solveUp(fn,lo,hi){
if(fn(hi)<0)return null;
if(fn(lo)>=0)return lo;
for(var i=0;i<60;i++){var mid=(lo+hi)/2;if(fn(mid)>=0)hi=mid;else lo=mid;}
return hi;
}
function farmLens(farm,feed){
var tv=tempoValue(feed.price,farm.ratePct||0,feed.tempoDays||0),eff=feed.price-tv;
var r=pond(farm,{dens:feed.dens,price:eff,fcr:feed.fcr,abw:feed.abw,doc:feed.doc,sr:feed.sr,shrimpPrice:feed.shrimpPrice});
var running=r.seedCost+r.running,t={rev:r.revenue,running:running,feedKg:r.feedKg,price:eff};
var opPct=r.revenue>0?r.margin/r.revenue*100:NaN;
function gap(mod){
var q=pond(farm,{dens:feed.dens,price:eff,fcr:feed.fcr,abw:mod.abw||feed.abw,doc:feed.doc,sr:mod.sr||feed.sr,shrimpPrice:feed.shrimpPrice});
return q.revenue>0?q.margin/q.revenue*100-OP_GREEN:-1;
}
var srMin=solveUp(function(v){return gap({sr:v});},1,100);
var abwMin=solveUp(function(v){return gap({abw:v});},1,100);
return{
pond:r,price:feed.price,tempoValue:tv,effPrice:eff,fcr:feed.fcr,
rev:r.revenue,running:running,bio:r.bio,feedKg:r.feedKg,feedCost:r.feedCost,
feedPerKgShrimp:eff*feed.fcr,costPerKgShrimp:r.costKg,
op:r.margin,opPct:opPct,light:light(opPct),crops:r.crops,months:r.months,cycle:r.cycle,cropNote:r.cropNote,sr:feed.sr,
abw:feed.abw,doc:feed.doc,adgDay:adgDay(feed.abw,feed.doc),kgHaDay:farm.areaHa>0?r.bio/farm.areaHa/feed.doc:NaN,
opYearHa:r.marginYearHa,shrimpPriceKg:r.avgPrice,
adgBand:band(adgDay(feed.abw,feed.doc),ADG_BAND),prodBand:band(farm.areaHa>0?r.bio/farm.areaHa/feed.doc:NaN,PROD_BAND),
opYearPond:r.marginYearPond,opYearFarm:r.marginYearFarm,opCropFarm:r.marginCropFarm,
ceil20:priceCeiling(r.revenue,running,r.feedKg,OP_GREEN),ceil12:priceCeiling(r.revenue,running,r.feedKg,OP_YELLOW),
fcrMax20:fcrMax(r.revenue,running,r.bio,eff,OP_GREEN),fcrMax12:fcrMax(r.revenue,running,r.bio,eff,OP_YELLOW),
fcrValue20:fcrValue(r.revenue,running,r.bio,feed.fcr,OP_GREEN),
stress:{sr:shock(t,0.85,1),price:shock(t,1,0.9),both:shock(t,0.85,0.9)},
levers:{srMin:srMin,abwMin:abwMin,fcrMax:fcrMax(r.revenue,running,r.bio,eff,OP_GREEN),priceMax:priceCeiling(r.revenue,running,r.feedKg,OP_GREEN)}
};
}
function compareFarm(farm,stpFeed,cmpFeed){
var s=farmLens(farm,stpFeed),c=farmLens(farm,cmpFeed),extraFeed=s.feedCost-c.feedCost;
var room=s.rev-s.running-c.op;
var margin=s.rev-s.feedCost;
var out={
stp:s,cmp:c,
diffOpCrop:s.op-c.op,diffOpCropFarm:s.opCropFarm-c.opCropFarm,diffOpYearFarm:s.opYearFarm-c.opYearFarm,
diffFeedPerKg:s.feedPerKgShrimp-c.feedPerKgShrimp,
fcrEven:s.bio*s.effPrice>0?room/(s.bio*s.effPrice):NaN,
srEven:margin>0?s.sr*(c.op+s.running)/margin:NaN,
evenPrice:s.feedKg>0?room/s.feedKg:NaN,
costEvenPrice:s.feedKg>0?(c.costPerKgShrimp*s.bio-s.running)/s.feedKg:NaN,
returnPerExtraRupee:extraFeed>0?1+(s.op-c.op)/extraFeed:null
};
out.priceEven=out.evenPrice;
var k=1-(farm.ratePct||0)/100*Math.max(0,stpFeed.tempoDays||0)/30;
out.k=k;out.evenBill=out.evenPrice/k;out.priceEvenBill=out.evenBill;out.costEvenBill=out.costEvenPrice/k;
out.cmpBill=c.effPrice/k;
return out;
}
var EPS=1e-9;
function floorTo(v,dp){var f=Math.pow(10,dp);return isFinite(v)?Math.floor(v*f+EPS)/f:v;}
function ceilTo(v,dp){var f=Math.pow(10,dp);return isFinite(v)?Math.ceil(v*f-EPS)/f:v;}
function showFcrEven(v){return floorTo(v,2);}
function showSrEven(v){return ceilTo(v,1);}
function showPriceEven(v){return floorTo(v,2);}
function pattern(farm,feed){
var x=farmLens(farm,feed),m=x.rev-x.feedCost;
return{lens:x,opCrop:x.opCropFarm,crops:x.crops,opYear:x.opYearFarm,cropNote:x.cropNote,
srMin:m>0?feed.sr*x.running/m:NaN,count:countFromAbw(feed.abw),doc:feed.doc};
}
function groupInt(s,style){
if(style==='in'&&s.length>3){
var last3=s.slice(-3),rest=s.slice(0,-3);
return rest.replace(/\B(?=(\d{2})+(?!\d))/g,',')+','+last3;
}
return s.replace(/\B(?=(\d{3})+(?!\d))/g,',');
}
function formatNumber(v,dp,style){
if(!isFinite(v))return'n/a';
var neg=v<0,fixed=Math.abs(v).toFixed(dp||0);
if(Number(fixed)===0)neg=false;
var parts=fixed.split('.');
return(neg?'−':'')+groupInt(parts[0],style)+(parts[1]?'.'+parts[1]:'');
}
return{
HA_PER_ACRE:HA_PER_ACRE,INITIAL_ABW:INITIAL_ABW,ADG_RANGE:ADG_RANGE,FEED_SHARE_RANGE:FEED_SHARE_RANGE,
acreToHa:acreToHa,haToAcre:haToAcre,countFromAbw:countFromAbw,abwFromCount:abwFromCount,
biomassKg:biomassKg,densityPerM2:densityPerM2,adg:adg,adgDay:adgDay,
cropsPerYear:cropsPerYear,cropNote:cropNote,POND_TYPES:POND_TYPES,REF_COUNT:REF_COUNT,pondType:pondType,docAuto:docAuto,
countStep:countStep,runAcreDayAuto:runAcreDayAuto,M2_PER_ACRE:M2_PER_ACRE,
pond:pond,breakEven:breakEven,compare:compare,formatNumber:formatNumber,
showFcrEven:showFcrEven,showSrEven:showSrEven,showPriceEven:showPriceEven,floorTo:floorTo,ceilTo:ceilTo,pattern:pattern,
OP_GREEN:OP_GREEN,OP_YELLOW:OP_YELLOW,OP_RARE:OP_RARE,opOf:opOf,light:light,priceCeiling:priceCeiling,fcrMax:fcrMax,
fcrValue:fcrValue,tempoValue:tempoValue,effectivePrice:effectivePrice,shock:shock,solveUp:solveUp,
farmLens:farmLens,compareFarm:compareFarm,COST_ITEMS:COST_ITEMS,costItemsTotal:costItemsTotal,
ADG_BAND:ADG_BAND,PROD_BAND:PROD_BAND,band:band
};
});
