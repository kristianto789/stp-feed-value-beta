(function(root,factory){
if(typeof module==='object'&&module.exports)module.exports=factory();
else root.STPFeedPlan=factory();
})(typeof self!=='undefined'?self:this,function(){
'use strict';
var LAKH=100000,DAY=86400000;
function interp(t,x){
if(x<=t[0][0])return t[0][1];
if(x>=t[t.length-1][0])return t[t.length-1][1];
for(var i=1;i<t.length;i++)if(x<=t[i][0]){var a=t[i-1],b=t[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}
return t[t.length-1][1];
}
function blindDays(list){
var out=[];
(list||[]).forEach(function(s){var m=/^(.+)x(\d+)$/.exec(s);var c=m[1].split('+');for(var i=0;i<+m[2];i++)out.push(c);});
return out;
}
function band(abw,bands){
for(var i=0;i<bands.length;i++)if(bands[i][0]===null||abw<bands[i][0])return bands[i][1];
return bands[bands.length-1][1];
}
function abwAt(L,doc){return doc<=30?NaN:interp(L.docAbw,doc);}
function srAt(o,doc){
if(doc<=30)return NaN;
if(o.srMode==='constant'||o.srMode==='konstan')return o.srEnd;
return doc>=o.docFinal?o.srEnd:1-(1-o.srEnd)*(doc-30)/(o.docFinal-30);
}
function isoOf(stock,doc){
var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(String(stock||''));
if(!m)return'';
return new Date(Date.UTC(+m[1],+m[2]-1,+m[3])+(doc-1)*DAY).toISOString().slice(0,10);
}
function opts(o){
o=o||{};
var r={lakh:o.lakh>0?o.lakh:1,stockDate:o.stockDate||'',srEnd:o.srEnd>0&&o.srEnd<=1?o.srEnd:0.85,
docPartial:Math.round(o.docPartial||70),docFinal:Math.round(o.docFinal||100),srMode:o.srMode==='constant'||o.srMode==='konstan'?'constant':'linear',
targetFcr:o.targetFcr>0?o.targetFcr:1.2};
r.docFinal=Math.max(31,Math.min(120,r.docFinal));
r.docPartial=Math.max(1,Math.min(r.docFinal,r.docPartial));
r.until=Math.max(r.docFinal,Math.min(120,Math.round(o.until||0)));
return r;
}
function days(L,o){
var blind=blindDays(L.blindCodes),rows=[],base=[];
for(var d=1;d<=o.until;d++){
var abw=abwAt(L,d),sr=srAt(o,d),kg,codes;
if(d<=30){kg=L.blindPerLakh[d-1]*o.lakh;codes=(blind[d-1]||blind[blind.length-1]).slice();}
else{kg=interp(L.tdfByAbw,abw)*o.lakh*sr;codes=[band(abw,L.labelBands)];}
rows.push({doc:d,date:isoOf(o.stockDate,d),abw:abw,sr:sr,kg:kg,codes:codes});
base.push(codes[codes.length-1]);
}
for(var i=30;i<rows.length;i++){
if(base[i]!==base[i-1]){
for(var j=i-2;j<=i+1;j++)if(j>=30&&j<rows.length)rows[j].codes=[base[i-1],base[i]];
}
}
rows.forEach(function(r){r.byCode={};r.codes.forEach(function(c){r.byCode[c]=(r.byCode[c]||0)+r.kg/r.codes.length;});});
return rows;
}
function sumBy(rows){
var kg=0,by={},order=[];
rows.forEach(function(r){kg+=r.kg;Object.keys(r.byCode).forEach(function(c){if(!(c in by)){by[c]=0;order.push(c);}by[c]+=r.byCode[c];});});
return{kg:kg,byCode:by,codes:order};
}
function bags(kg,bagKg){return bagKg>0?Math.ceil(kg/bagKg-1e-9):NaN;}
function plan(L,input){
var o=opts(input),all=days(L,o),rows=all.slice(0,o.docFinal),bagKg=L.bagKg||25;
var weeks=[],cum=0,bought=0;
for(var s=0;s<rows.length;s+=7){
var w=rows.slice(s,s+7),t=sumBy(w),nb;
cum+=t.kg;nb=bags(cum,bagKg)-bought;bought+=nb;
weeks.push({week:weeks.length+1,from:w[0].doc,to:w[w.length-1].doc,date:w[0].date,kg:t.kg,bags:nb,cumKg:cum,cumBags:bought,byCode:t.byCode,codes:t.codes});
}
var stones=[14,28,o.docPartial,o.docFinal].filter(function(d,i,a){return d<=o.docFinal&&a.indexOf(d)===i;}).sort(function(a,b){return a-b;});
var milestones=stones.map(function(d){
var t=sumBy(rows.slice(0,d));
return{doc:d,date:rows[d-1].date,kg:t.kg,bags:bags(t.kg,bagKg),byCode:t.byCode,codes:t.codes};
});
var seen={},switches=[];
rows.forEach(function(r){r.codes.forEach(function(c){if(!seen[c]){seen[c]=1;switches.push({code:c,doc:r.doc,date:r.date});}});});
var total=sumBy(rows),abwEnd=abwAt(L,o.docFinal),bio=o.lakh*LAKH*o.srEnd*abwEnd/1000;
var targetKg=bio*o.targetFcr,diffPct=targetKg>0?(total.kg-targetKg)/targetKg*100:NaN;
return{
opts:o,bagKg:bagKg,days:rows,extra:all.slice(o.docFinal),weeks:weeks,milestones:milestones,switches:switches,
total:{kg:total.kg,bags:bags(total.kg,bagKg),byCode:total.byCode,codes:total.codes},
cross:{abwEnd:abwEnd,sr:o.srEnd,biomass:bio,fcr:bio>0?total.kg/bio:NaN,targetFcr:o.targetFcr,targetKg:targetKg,leafletKg:total.kg,
diffPct:diffPct,warn:diffPct>15?'high':diffPct<-15?'low':''},
cumAt:function(d){return sumBy(rows.slice(0,Math.max(0,Math.min(rows.length,d)))).kg;}
};
}
return{LAKH:LAKH,interp:interp,blindDays:blindDays,band:band,abwAt:abwAt,isoOf:isoOf,bags:bags,plan:plan};
});
