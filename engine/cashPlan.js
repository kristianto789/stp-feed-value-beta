(function(root,factory){
if(typeof module==='object'&&module.exports)module.exports=factory();
else root.STPCashPlan=factory();
})(typeof self!=='undefined'?self:this,function(){
'use strict';
function purchases(fp,price,credit){
var bagKg=fp.bagKg||25;
return fp.weeks.map(function(w){return{week:w.week,doc:w.from,kg:w.kg,bags:w.bags,money:w.bags*bagKg*price,due:w.from+Math.max(0,credit||0)};});
}
function plan(fp,o){
o=o||{};
var P=fp.opts.docPartial,price=o.price>0?o.price:0,seed=(o.seedPerLakh>0?o.seedPerLakh:0)*fp.opts.lakh,daily=o.daily>0?o.daily:0;
var buys=purchases(fp,price,o.credit),cashBuys=purchases(fp,price,0),fixed=seed+daily*P;
var sum=function(list,f){return list.filter(f).reduce(function(a,b){return a+b.money;},0);};
var used=fp.cumAt(P)*price;
var bought=sum(cashBuys,function(b){return b.doc<=P;});
var bagsBought=cashBuys.filter(function(b){return b.doc<=P;}).reduce(function(a,b){return a+b.bags;},0);
var stone=(fp.milestones||[]).filter(function(m){return m.doc===P;})[0];
var bagsNeeded=stone?stone.bags:Math.ceil(fp.cumAt(P)/(fp.bagKg||25)-1e-9);
var paid=sum(buys,function(b){return b.due<=P;});
var dueAfter=sum(buys,function(b){return b.due>P;});
var series=[];
for(var d=1;d<=P;d++){
series.push({doc:d,used:fp.cumAt(d)*price,cash:sum(cashBuys,function(b){return b.doc<=d;})+seed+daily*d,
out:sum(buys,function(b){return b.due<=d;})+seed+daily*d});
}
return{docPartial:P,docFinal:fp.opts.docFinal,price:price,credit:Math.max(0,o.credit||0),seed:seed,daily:daily,dailyTotal:daily*P,
used:used,bagsBought:bagsBought,bagsNeeded:bagsNeeded,stock:Math.max(0,bagsBought-bagsNeeded),cash:bought+fixed,withCredit:paid+fixed,feedCash:bought,feedPaid:paid,fixed:fixed,dueAfter:dueAfter,
missing:{seed:!(seed>0),daily:!(daily>0)},purchases:buys,series:series};
}
return{plan:plan,purchases:purchases};
});
