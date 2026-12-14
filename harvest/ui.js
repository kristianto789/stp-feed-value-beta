(function(){
'use strict';
var app=window.STPApp,F=window.STPFarm,H=window.STPHarvestTiming;
if(!app||!F||!H)return;
var KEY='stp-fv-harvest-v2',ACRE_M2=4046.8564224;
var TEXT={
en:{
hvH:'Harvest now or wait?',hvIntro:'Compare harvesting today with waiting a few days for a bigger shrimp.',
n:'PL stocked',abwNow:'Body weight now (g)',srNow:'Survival now (%)',days:'Wait how many days',abwEnd:'Target body weight (g)',
srEnd:'Survival at harvest (%)',feedBy:'Extra feed',byKg:'Kilograms',byFcrm:'Marginal FCR',feedKg:'Extra feed (kg)',fcrm:'Marginal FCR',
feedPrice:'Feed price (₹ per kg)',daily:'Daily cost (₹ per day)',
priceNow:'Shrimp price now (count {a}), ₹ per kg',priceEnd:'Shrimp price at target (count {b}), ₹ per kg',
samePrice:'Same shrimp price used for both. In the market, bigger shrimp usually sell higher.',
srMin:'Lowest survival at harvest that still pays',room:'You can lose at most {d} survival points from {n} now.',noRoom:'Even with no loss in survival, waiting does not pay.',
wait:'Waiting pays, as long as survival at harvest stays at or above {s}.',now:'Harvest now is better at these numbers.',
vNow:'Value now (count {c}, {p} per kg)',vLater:'Value at harvest (count {c}, {p} per kg)',cFeed:'Extra feed ({k} kg)',cDays:'Daily cost ({d} days)',gain:'Extra profit from waiting',
note:'This estimate excludes disease and water-quality risk. Late-stage overfeeding mainly hurts through lower survival, not feed cost.',
noteTitle:'Risk not included',
pH:'Pattern A vs B',pIntro:'Two harvest sizes on your farm: area, ponds, stocking, pond type, months, preparation, daily cost, seed and STP feed price.',
pA:'Pattern A',pB:'Pattern B',vs:'vs',count:'Harvest size (count)',doc:'Days of culture',fcr:'FCR',sr:'Survival (%)',price:'Shrimp price (₹ per kg)',
op:'Profit per crop, all ponds',crops:'Crops a year',cropsVal:'{n} in {m} months',year:'Profit a year, all ponds',srMinP:'Lowest survival that still pays',
better:'Pattern {x} leaves more a year: {d}.',even:'Both patterns leave about the same a year.',
shorter:'Pattern {x}: 1 more crop if each crop is {d} days shorter.',careful:'Pattern {x}: careful, {d} days longer and one crop fewer.',
auto:'auto',reset:'Back to the farm numbers',
rTitle:'Harvest now or wait? · Pattern A vs B',rStock:'PL stocked',rAbwNow:'Body weight now (g)',rSrNow:'Survival now',rDays:'Days of waiting',rAbwEnd:'Body weight at harvest (g)',
rSrEnd:'Survival at harvest',rFeedKg:'Extra feed (kg)',rPriceNow:'Shrimp price now (count {c}, per kg)',rPriceEnd:'Shrimp price at target (count {c}, per kg)',
rNow:'Value now',rLater:'Value at harvest',rCost:'Extra cost',rGain:'Extra profit from waiting',rSrMin:'Lowest survival at harvest that still pays',rDecision:'Result',
rPat:'{p}: count {c}, DOC {d}, ₹{s} per kg',rPatOp:'{p}: profit per crop, all ponds',rPatCrops:'{p}: crops a year',rPatYear:'{p}: profit a year',rPatSr:'{p}: lowest survival that still pays'
}
};
function merge(a,b){var o={};Object.keys(a).forEach(function(k){o[k]=b&&k in b?b[k]:a[k];});return o;}
function T(lang){
var l=lang||app.state().lang,x=window.STPText&&window.STPText[l];
if(!TEXT[l]&&x&&x.harvest)TEXT[l]=merge(TEXT.en,x.harvest);
return TEXT[l]||TEXT.en;
}
var fill=app.fill,esc=app.esc,$=function(id){return document.getElementById(id);};
function farmV(){var c=app.calculated();return c?c.v:app.example();}
function base(){
var v=farmV(),w=app.shared(v);
return{n:Math.round(v.dens*v.acres*ACRE_M2),abwNow:17,srNow:85,days:18,abwEnd:22,srEnd:null,feedMode:'kg',feedKg:952.2,fcrm:2.24,
feedPrice:v.stpPrice,daily:Math.round(w.run*v.acres),priceNow:v.shrimp,priceEnd:v.shrimp,
A:{count:50,doc:null,fcr:v.stpFcr,sr:w.stpSr,price:v.shrimp},B:{count:30,doc:null,fcr:v.stpFcr,sr:w.stpSr,price:v.shrimp}};
}
var HV={};
try{HV=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){HV={};}
function inputs(){
var b=base(),o={};
Object.keys(b).forEach(function(k){
if(k==='A'||k==='B'){o[k]={};Object.keys(b[k]).forEach(function(q){var x=HV[k]&&HV[k][q];o[k][q]=x!=null&&isFinite(x)?x:b[k][q];});}
else o[k]=HV[k]!=null&&(k==='feedMode'||isFinite(HV[k]))?HV[k]:b[k];
});
if(o.srEnd==null)o.srEnd=o.srNow;
return o;
}
function wait(i){
return H.evaluate({n:i.n,abwNow:i.abwNow,srNow:i.srNow,days:i.days,abwEnd:i.abwEnd,srEnd:i.srEnd,feedMode:i.feedMode,feedKg:i.feedKg,fcrm:i.fcrm,
feedPrice:i.feedPrice,dailyCost:i.daily,priceNow:i.priceNow,priceEnd:i.priceEnd});
}
function pattern(v,p){
var e=app.engine(v),type=F.pondType(v.type),doc=p.doc!=null?p.doc:F.docAuto(type,p.count);
var x=F.pattern(Object.assign({},e.farm,{shrimpPrice:p.price}),Object.assign({},e.stp,{abw:1000/p.count,doc:doc,sr:p.sr,fcr:p.fcr,shrimpPrice:p.price}));
return{count:p.count,doc:doc,docAuto:p.doc==null,op:x.opCrop,crops:x.crops,year:x.opYear,cropNote:x.cropNote,srMin:x.srMin,months:v.months};
}
function patterns(v,A,B){return{A:pattern(v,A),B:pattern(v,B)};}
var CSS='.hv-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.hv label{display:block;font-weight:700;font-size:.9rem;margin:8px 0 4px;color:var(--navy,#183777)}'+
'.hv .inp{display:block;position:relative}.hv input{width:100%;box-sizing:border-box;font:inherit;padding:8px 10px;min-height:48px;border:1.5px solid #b9c3d6;border-radius:10px;background:#fff;color:#111}'+
'.hv .seg2{display:flex;gap:6px}.hv .seg2 button{flex:1;min-height:48px;border:2px solid #c9d3e6;border-radius:10px;background:#fff;font:inherit;font-weight:700;color:var(--navy,#183777)}'+
'.hv .seg2 button[aria-pressed=true]{border-color:var(--navy,#183777);background:#eef2fa}.hv h3{margin:18px 0 6px}.hv .out{margin-top:12px;background:#eef2f8;border-radius:12px;padding:10px 12px}'+
'.hv .out p{margin:4px 0}.hv .hv-big{font-size:1.4rem;font-weight:800;color:var(--navy,#183777)}.hv .pt{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}'+
'.hv .pt .lb{grid-column:1/-1;font-weight:700;font-size:.85rem;color:#2b3142;margin-top:6px}.hv .pt .x{font-weight:800;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}'+
'.hv .help{background:#fff3c9;color:#5c4300;border-radius:10px;padding:8px 10px;font-size:.9rem}.hv .rs{border:0;background:none;color:#1e4489;text-decoration:underline;font:inherit;font-weight:700;min-height:44px;cursor:pointer}';
function install(){
if($('hvCard'))return;
var box=document.createElement('section');box.className='card hv';box.id='hvCard';
box.innerHTML='<h2 id="hvH"></h2><p class="note" id="hvIntro"></p><div id="hvForm"></div><div id="hvOut" class="out" aria-live="polite"></div>'+
'<h2 id="pH"></h2><p class="note" id="pIntro"></p><div id="pForm"></div><div id="pOut" class="out" aria-live="polite"></div><p class="note"><button type="button" class="rs" id="hvReset"></button></p>';
($('toolPane')||document.querySelector('main')).appendChild(box);
var css=document.createElement('style');css.textContent=CSS;document.head.appendChild(css);
box.addEventListener('input',onInput);box.addEventListener('click',onClick);
}
function box(id,label,val,dp){
var m=/price|daily/i.test(id),inp='<input id="'+id+'" inputmode="decimal" autocomplete="off" value="'+esc(app.inputStr(val,dp,{money:m?1:0}))+'">';
return'<div><label for="'+id+'">'+esc(label)+'</label>'+(m?'<span class="inp m"><i class="cur" aria-hidden="true">₹</i>'+inp+'</span>':inp)+'</div>';
}
function drawForm(){
var t=T(),i=inputs(),cNow=Math.round(1000/i.abwNow),cEnd=Math.round(1000/i.abwEnd);
$('hvForm').innerHTML='<div class="hv-g">'+box('hv-n',t.n,i.n,0)+box('hv-abwNow',t.abwNow,i.abwNow,1)+box('hv-srNow',t.srNow,i.srNow,1)+
box('hv-days',t.days,i.days,0)+box('hv-abwEnd',t.abwEnd,i.abwEnd,1)+box('hv-srEnd',t.srEnd,i.srEnd,1)+'</div>'+
'<label>'+esc(t.feedBy)+'</label><div class="seg2"><button type="button" data-fm="kg" aria-pressed="'+(i.feedMode==='kg')+'">'+esc(t.byKg)+'</button>'+
'<button type="button" data-fm="fcrm" aria-pressed="'+(i.feedMode==='fcrm')+'">'+esc(t.byFcrm)+'</button></div>'+
'<div class="hv-g">'+(i.feedMode==='kg'?box('hv-feedKg',t.feedKg,i.feedKg,1):box('hv-fcrm',t.fcrm,i.fcrm,2))+box('hv-feedPrice',t.feedPrice,i.feedPrice,2)+box('hv-daily',t.daily,i.daily,0)+
box('hv-priceNow',fill(t.priceNow,{a:cNow}),i.priceNow,0)+box('hv-priceEnd',fill(t.priceEnd,{b:cEnd}),i.priceEnd,0)+'</div>'+
'<p class="help" id="hvSame"'+(i.priceNow===i.priceEnd?'':' hidden')+'>'+esc(t.samePrice)+'</p>';
var col=function(k){
var p=i[k];
return'<div>'+box('p'+k+'-count',t.count,p.count,0)+box('p'+k+'-doc',t.doc,p.doc!=null?p.doc:F.docAuto(F.pondType(farmV().type),p.count),0)+
box('p'+k+'-fcr',t.fcr,p.fcr,2)+box('p'+k+'-sr',t.sr,p.sr,1)+box('p'+k+'-price',t.price,p.price,0)+'</div>';
};
$('pForm').innerHTML='<div class="vsh"><span class="a">'+esc(t.pA)+'</span><b class="vsb">'+esc(t.vs)+'</b><span class="b">'+esc(t.pB)+'</span></div>'+
'<div class="hv-g" style="grid-template-columns:1fr 1fr">'+col('A')+col('B')+'</div>';
}
function drawOut(){
var t=T(),i=inputs(),h=wait(i),money=app.money,pct=function(x){return app.num(x,1)+'%';};
$('hvSame').hidden=i.priceNow!==i.priceEnd;
var verdict=h.wait?fill(t.wait,{s:pct(h.srMin)}):t.now;
$('hvOut').innerHTML='<p class="hv-big">'+esc(t.gain)+': '+esc(app.moneyBig(h.gain))+'</p><p>'+esc(verdict)+'</p>'+
'<p>'+esc(t.srMin)+': <b>'+esc(pct(h.srMin))+'</b>. '+esc(h.srRoom>0?fill(t.room,{d:app.num(h.srRoom,1),n:pct(i.srNow)}):t.noRoom)+'</p>'+
'<p>'+esc(fill(t.vNow,{c:Math.round(h.countNow),p:money(i.priceNow,0)}))+': '+esc(app.moneyBig(h.valueNow))+'<br>'+
esc(fill(t.vLater,{c:Math.round(h.countEnd),p:money(i.priceEnd,0)}))+': '+esc(app.moneyBig(h.valueLater))+'<br>'+
esc(fill(t.cFeed,{k:app.num(h.feedKg,0)}))+': '+esc(money(h.feedCost,0))+' · '+esc(fill(t.cDays,{d:i.days}))+': '+esc(money(h.dayCost,0))+'</p>'+
'<p class="note"><b>'+esc(t.noteTitle)+':</b> '+esc(t.note)+'</p>';
var P=patterns(farmV(),i.A,i.B),cell=function(lb,a,b){return'<div class="lb">'+esc(lb)+'</div><div class="x">'+esc(a)+'</div><div class="x">'+esc(b)+'</div>';};
var notes=['A','B'].map(function(k){var n=P[k].cropNote;return n?fill(t[n.kind],{x:k,d:n.days}):'';}).filter(Boolean);
var d=P.A.year-P.B.year;
$('pOut').innerHTML='<div class="pt">'+cell(t.op,app.moneyBig(P.A.op),app.moneyBig(P.B.op))+
cell(t.crops,fill(t.cropsVal,{n:P.A.crops,m:P.A.months}),fill(t.cropsVal,{n:P.B.crops,m:P.B.months}))+
cell(t.year,P.A.crops>0?app.moneyBig(P.A.year):'—',P.B.crops>0?app.moneyBig(P.B.year):'—')+
cell(t.srMinP,pct(P.A.srMin),pct(P.B.srMin))+'</div>'+
'<p><b>'+esc(Math.abs(d)<1000?t.even:fill(t.better,{x:d>0?'A':'B',d:app.moneyBig(Math.abs(d))}))+'</b></p>'+
notes.map(function(x){return'<p class="note">'+esc(x)+'</p>';}).join('');
}
function draw(){
if(!$('hvCard'))return;
var t=T();
$('hvH').textContent=t.hvH;$('hvIntro').textContent=t.hvIntro;$('pH').textContent=t.pH;$('pIntro').textContent=t.pIntro;$('hvReset').textContent=t.reset;
drawForm();drawOut();
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(HV));}catch(e){}}
function onInput(e){
var id=e.target.id||'',m=/^(hv|pA|pB)-(\w+)$/.exec(id);if(!m)return;
var x=app.parseNum(e.target.value,{money:/price|daily/i.test(m[2])?1:0});
if(!(x>=0)||!isFinite(x))return;
if(m[1]==='hv')HV[m[2]]=x;else{var k=m[1].slice(1);HV[k]=HV[k]||{};HV[k][m[2]]=x;if(m[2]==='count'&&HV[k].doc!=null&&!e.target.dataset.keep)delete HV[k].doc;}
HV.used=true;save();
if(/abwNow|abwEnd|count/.test(m[2])){var at=id,pos=e.target.selectionStart;drawForm();var el=$(at);if(el){el.focus();try{el.setSelectionRange(pos,pos);}catch(er){}}}
drawOut();
}
function onClick(e){
var b=e.target.closest&&e.target.closest('button');if(!b)return;
if(b.hasAttribute('data-fm')){HV.feedMode=b.getAttribute('data-fm');HV.used=true;save();draw();}
else if(b.id==='hvReset'){HV={};save();draw();}
}
function reportPart(lang){
if(!HV.used)return null;
var t=T(lang),i=inputs(),h=wait(i),P=patterns(farmV(),i.A,i.B);
var rows=[
{label:t.rStock,v:i.n,k:'num0'},{label:t.rAbwNow,v:i.abwNow,k:'num1'},{label:t.rSrNow,v:i.srNow/100,k:'pct'},
{label:t.rDays,v:i.days,k:'num0'},{label:t.rAbwEnd,v:h.abwEnd,k:'num1'},{label:t.rSrEnd,v:i.srEnd/100,k:'pct'},
{label:t.rFeedKg,v:h.feedKg,k:'num0'},
{label:fill(t.rPriceNow,{c:Math.round(h.countNow)}),v:i.priceNow,k:'money0'},{label:fill(t.rPriceEnd,{c:Math.round(h.countEnd)}),v:i.priceEnd,k:'money0'},
{label:t.rNow,v:h.valueNow,k:'money0'},{label:t.rLater,v:h.valueLater,k:'money0'},{label:t.rCost,v:h.extraCost,k:'money0'},
{label:t.rGain,v:h.gain,k:'money0'},{label:t.rSrMin,v:h.srMin/100,k:'pct'},{label:t.rDecision,v:h.wait?fill(t.wait,{s:app.num(h.srMin,1)+'%'}):t.now,k:'text'}
];
['A','B'].forEach(function(k){
var p=P[k],name=t['p'+k],q=i[k];
rows.push({label:t.rPat.replace('{p}',name).replace('{c}',p.count).replace('{d}',p.doc).replace('{s}',app.num(q.price,0)),v:'',k:'text'});
rows.push({label:fill(t.rPatOp,{p:name}),v:p.op,k:'money0'},{label:fill(t.rPatCrops,{p:name}),v:p.crops,k:'num0'},
{label:fill(t.rPatYear,{p:name}),v:p.year,k:'money0'},{label:fill(t.rPatSr,{p:name}),v:p.srMin/100,k:'pct'});
});
return{title:t.rTitle,rows:rows,noteTitle:t.noteTitle,note:t.note};
}
window.STPHarvest={draw:draw,open:function(){install();draw();$('hvCard').scrollIntoView({behavior:'smooth'});},reportPart:reportPart,
patterns:patterns,pattern:pattern,inputs:inputs,wait:wait,TEXT:TEXT,state:function(){return HV;}};
})();
