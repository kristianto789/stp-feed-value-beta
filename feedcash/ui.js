(function(){
'use strict';
var app=window.STPApp,FP=window.STPFeedPlan,CP=window.STPCashPlan,L=window.STPFeedLeaflet;
var KEY='stp-fv-feedcash-v3',SALES='stp-fv-sales-v1',CREDITS=[0,30,60,90];
var TEXT={
en:{
h:'Feed & cash plan',title:'Feed need and cash plan',
src:'Feed estimate for cash planning (tends to be an upper limit) — official STP leaflet',
size:'Feed amounts follow the official feed chart\'s growth: about {g} g at DOC {d}. Your harvest size: count {c} ({w} g).',
upper:'The leaflet is the upper limit for feeding; actual feed is adjusted to feed trays and sampling, so it is usually lower.',
intro:'How much STP feed to buy, which codes and when, and how much money goes out before the partial harvest.',
stock:'Stocking date',lakh:'PL stocked (lakh)',lakhHint:'1 lakh = 100,000 PL. From the farm above: {v} lakh.',sr:'Survival at harvest (%)',fromFarm:'From the farm above: {v}',
ownHint:'Changed here · farm above: {v}',reset:'Use the farm above',dateHint:'Day-month-year, e.g. 15-12-2026',creditFarm:'{v} · from the farm above',
bagsBought:'Bags bought up to DOC {d} (weekly purchases)',
stockNote:'Needs {x} bags up to DOC {d}; buying weekly: {y} bags ({s} bags left as stock).',
price:'Feed price ({c}/kg)',credit:'Dealer credit',days:'{d} days',cashWord:'cash',more:'More settings',
seed:'Seed cost ({c} per lakh)',daily:'Daily cost ({c} per day)',partial:'Partial harvest (DOC)',final:'Final harvest (DOC)',
mode:'Survival',linear:'falls evenly to harvest',constant:'same all crop',bad:'Check this number.',
t2:'2 weeks',t4:'4 weeks',tP:'Until partial harvest',upTo:'DOC 1–{d} · to {date}',bags:'{n} bags of {k} kg',codes:'Codes',
cashH:'Money out until the partial harvest (DOC {d})',used:'Feed eaten',payCash:'Cash (feed only)',payCredit:'{d} days dealer credit (feed only)',
split:'{h}: feed {f} + seed & daily costs {o} = {t}',hCash:'cash',hCredit:'{d} days credit',
dueAfter:'Feed bills due after DOC {d}',buyAfter:'Feed bought after DOC {d}',cashHelp:'Before the partial harvest there is no income yet. Feed bills on credit pile up around harvest time.',
miss:{both:'NOT yet including seed and daily costs',seed:'NOT yet including seed',daily:'NOT yet including daily costs'},rNote:'Note',
chartH:'Money out so far',chartCash:'cash',chartCredit:'{d} days credit',
weekH:'Week by week',wk:'Week',start:'Starts',kg:'kg',bagsCol:'Bags',total:'Total',
swH:'When to change feed code',swRow:'{c}: from DOC {d} ({date})',swNote:'On change days feed half old, half new code.',
fullH:'Full crop to DOC {d}',fullLine:'{kg} kg · {b} bags · {m}',crossH:'Cross-check',
cross:'At the same harvest size (ABW {abw} g, survival {sr}, DOC {d}): leaflet {kg} kg feed; at FCR {f} from the farm above {tk} kg ({diff}).',
crossWarn:{high:'More than 15% apart: normal for an upper limit. Set daily feed by feed trays and sampling.',
low:'The leaflet is more than 15% below the FCR of the farm above: check the FCR and survival entered.'},
wa:'WhatsApp',rep:'Report (PDF / Word)',by:'Prepared by',roles:{sales:'Sales',tech:'Technical Support'},
waHead:'*Feed & cash plan* — STP',waStock:'Stocking {date} · {l} lakh PL · survival {sr}',waPart:'{h} (DOC {d}): {kg} kg · {b} bags · {m}',
waFull:'Full crop (DOC {d}): {kg} kg · {b} bags',waCodes:'Codes: {list}',waCash:'Money out to DOC {d}:',waAfter:'{l}: {x}',
rDate:'Date',rFarmer:'Farmer / farm',secIn:'Farmer data and assumptions',secMs:'Feed estimate for cash planning (cumulative, tends to be an upper limit)',secWk:'Week by week (buy at the start of each week)',
secSw:'Feed code changes',secCash:'Money out until the partial harvest (DOC {d})',secFull:'Full crop and cross-check',secSrc:'Source',
rBag:'Bag size',rPartFin:'Partial / final harvest',rMode:'Survival model',rCredit:'Dealer credit',rFeedCost:'Feed cost',
msUpTo:'To DOC {d} ({date})',upToCol:'Up to',rTotal:'Total, {h}',msCodes:'Codes (kg)',fileName:'Farmer',
srcText:'Official JAPFA STP leaflets 2025-26 (C: DOC 1–30, blind feeding per lakh stocked; D: DOC 31–120, feed by average body weight) and the feed codes on the 25 kg bag label. '+
'DOC 1 is the stocking day. Bags are whole 25 kg bags (rounded up). Money is rounded to thousands.'
}
};
var FULL=null;
var DEF={stock:'',lakh:null,sr:null,price:null,credit:null,seed:null,daily:null,partial:70,final:null,mode:'linear'};
var FC=(function(){try{return Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY))||{});}catch(e){return Object.assign({},DEF);}})();
function save(){try{localStorage.setItem(KEY,JSON.stringify(FC));}catch(e){}}
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fill(s,v){return String(s).replace(/\{(\w+)\}/g,function(m,k){return v[k]!==undefined?v[k]:m;});}
function S(){return app.state();}
function merge(a,b){var o={};Object.keys(a).forEach(function(k){o[k]=b&&k in b?(a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k])?merge(a[k],b[k]):b[k]):a[k];});return o;}
function T(lang){
var l=lang||S().lang,x=window.STPText&&window.STPText[l];
if(!TEXT[l]&&x&&x.feedcash)TEXT[l]=merge(TEXT.en,x.feedcash);
return TEXT[l]||TEXT.en;
}
function today(){var d=new Date(),p=function(n){return(n<10?'0':'')+n;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function farmLakh(){var d=S().d;return d.areaHa*10000*d.ponds*d.stp.dens/1e5;}
function lens(){
var d=S().d,s=d.stp,lakh=farmLakh(),it=window.STPFarm?window.STPFarm.costItemsTotal(d.items):{total:0,seed:0};
var seed=it.seed>0?it.seed*d.ponds:lakh*1e5/1000*d.plPrice;
var run=it.total>0?(it.total-it.seed)*d.ponds:d.areaHa*s.doc*d.runHa*d.ponds;
return{lakh:lakh,sr:s.sr,final:Math.max(31,Math.min(120,Math.round(s.doc))),fcr:s.fcr,seed:lakh>0?seed/lakh:0,daily:s.doc>0?run/s.doc:0,
price:s.price,credit:Math.max(0,Math.round(s.tempoDays||0))};
}
function own(v){return v!==null&&v!==undefined&&v!==''&&isFinite(v);}
function inputs(){
var f=lens();
return{stock:FC.stock||today(),lakh:FC.lakh>0?FC.lakh:Math.round(f.lakh*100)/100,sr:FC.sr>0?FC.sr:f.sr,price:FC.price>0?FC.price:S().d.stp.price,
credit:own(FC.credit)?FC.credit:f.credit,seed:own(FC.seed)?FC.seed:f.seed,daily:own(FC.daily)?FC.daily:f.daily,partial:FC.partial,final:FC.final>0?FC.final:f.final,
mode:FC.mode,fcr:f.fcr,lens:f};
}
function sizeTxt(t,i){
var abw=S().d.stp.abw;
return fill(t.size||TEXT.en.size,{g:app.num(FP.abwAt(L,i.final),1),d:i.final,c:app.num(Math.round(1000/abw),0),w:app.num(abw,1)});
}
function compute(){
var i=inputs();
var fp=FP.plan(L,{lakh:i.lakh,stockDate:i.stock,srEnd:i.sr/100,docPartial:i.partial,docFinal:i.final,srMode:i.mode,targetFcr:i.fcr});
var cp=CP.plan(fp,{price:i.price,seedPerLakh:i.seed,daily:i.daily,credit:i.credit});
return{i:i,fp:fp,cp:cp};
}
function kgTxt(v){return app.num(v,Math.abs(v)<100?1:0);}
function k1000(v){return Math.round(v/1000)*1000;}
function mTxt(v){return app.money(k1000(v),0);}
function dTxt(iso){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(iso||'');return m?m[3]+'-'+m[2]+'-'+m[1]:'—';}
function parseDmy(s){
var m=/^\s*(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})\s*$/.exec(String(s||''));if(!m)return'';
var d=+m[1],mo=+m[2],y=+m[3],t=new Date(Date.UTC(y,mo-1,d));
if(t.getUTCFullYear()!==y||t.getUTCMonth()!==mo-1||t.getUTCDate()!==d)return'';
return t.toISOString().slice(0,10);
}
function missTxt(t,cp){var m=cp.missing;return m.seed&&m.daily?t.miss.both:m.seed?t.miss.seed:m.daily?t.miss.daily:'';}
function tot(cp,credit){return k1000(credit?cp.feedPaid:cp.feedCash)+k1000(cp.fixed);}
function splitTxt(t,cp,credit,money){
return fill(t.split,{h:credit?fill(t.hCredit,{d:cp.credit}):t.hCash,f:money(credit?cp.feedPaid:cp.feedCash),o:money(cp.fixed),t:money(tot(cp,credit))});
}
function afterLbl(t,cp,P){return fill(cp.credit?t.dueAfter:t.buyAfter,{d:P});}
function crossTxt(t,x,i,f){
var d=x.diffPct,diff=isFinite(d)?(d<0?'−':'+')+f.num(Math.abs(d),0)+'%':'—';
return fill(t.cross,{abw:f.num(x.abwEnd,1),sr:f.pct(i.sr),d:i.final,kg:f.kg(x.leafletKg),f:f.num(x.targetFcr,2),tk:f.kg(x.targetKg),diff:diff});
}
function codesTxt(by,codes,num){return codes.map(function(c){return c+' '+num(by[c]);}).join(' · ');}
function advisor(lang){
var p={};try{p=JSON.parse(localStorage.getItem(SALES))||{};}catch(e){p={};}
var role=T(lang).roles[p.role]||'';
var parts=[p.name,role,p.phone,p.area].map(function(x){return String(x||'').trim();}).filter(Boolean);
return p.name||p.phone?parts.join(' · '):'';
}
function install(){
if($('fcCard'))return;
var box=document.createElement('section');box.className='card fc';box.id='fcCard';
box.innerHTML='<h2 id="fcH"></h2><p class="fc-src" id="fcSrc"></p><p class="note" id="fcSize"></p><p class="note" id="fcUpper"></p><p class="note" id="fcIntro"></p><div id="fcForm" class="fc-f"></div><div id="fcOut" aria-live="polite"></div>';
var col=$('toolPane')||document.querySelector('main');col.appendChild(box);
var css=document.createElement('style');css.textContent=CSS;document.head.appendChild(css);
box.addEventListener('input',onInput);box.addEventListener('change',onInput);box.addEventListener('click',onClick);
if(window.addEventListener)window.addEventListener('resize',function(){if(Math.abs(cardW()-chartW)>24)drawOut(T());});
}
var formKey=null;
function draw(){
install();
var t=T(),key=S().lang;
$('fcH').textContent=t.h;$('fcSrc').textContent=t.src;$('fcSize').textContent=sizeTxt(t,inputs());$('fcUpper').textContent=t.upper;$('fcIntro').textContent=t.intro;
if(formKey!==key){formKey=key;drawForm(t);}
$('fcLakhHint').textContent=fill(t.lakhHint,{v:app.num(farmLakh(),2)});
syncFarm(t);
drawOut(t);
}
var FOLLOW={fcLakh:'lakh',fcSr:'sr',fcPrice:'price',fcSeed:'seed',fcDaily:'daily',fcFinal:'final'};
function farmVals(){
var f=lens();
return{fcLakh:[Math.round(f.lakh*100)/100,app.num(f.lakh,2)+' lakh'],fcSr:[f.sr,app.num(f.sr,0)+'%'],fcPrice:[f.price,app.money(f.price,2)],
fcFinal:[f.final,'DOC '+f.final],fcSeed:[Math.round(f.seed),app.money(f.seed,0)],fcDaily:[Math.round(f.daily),app.money(f.daily,0)]};
}
function syncFarm(t){
var fv=farmVals();
Object.keys(FOLLOW).forEach(function(id){
var el=$(id),h=$(id+'Hint'),k=FOLLOW[id],mine=own(FC[k])&&(k==='seed'||k==='daily'||FC[k]>0);
if(el&&!mine&&el!==document.activeElement){el.value=String(fv[id][0]);el.classList.remove('bad');}
if(h&&mine)h.innerHTML=esc(fill(t.ownHint,{v:fv[id][1]}))+' <button type="button" class="fc-rs" data-reset="'+k+'">'+esc(t.reset)+'</button>';
else if(h)h.textContent=fill(t.fromFarm,{v:fv[id][1]});
});
var ch=$('fcCreditHint'),cr=lens().credit,cv=cr?fill(t.days,{d:cr}):t.cashWord;
if($('fcSeg'))$('fcSeg').innerHTML=creditBtns(t,inputs());
if(ch&&own(FC.credit))ch.innerHTML=esc(fill(t.ownHint,{v:cv}))+' <button type="button" class="fc-rs" data-reset="credit">'+esc(t.reset)+'</button>';
else if(ch)ch.textContent=fill(t.fromFarm,{v:cv});
}
var MONEY=['fcPrice','fcSeed','fcDaily'];
function field(id,label,value,attrs,hint){
var inp='<input id="'+id+'" '+attrs+' value="'+esc(value)+'">';
if(MONEY.indexOf(id)>=0)inp='<span class="inp m"><i class="cur" aria-hidden="true">₹</i>'+inp+'</span>';
return'<div><label for="'+id+'">'+esc(label)+'</label>'+inp+(hint?'<small id="'+id+'Hint">'+esc(hint)+'</small>':'')+'</div>';
}
function creditBtns(t,i){
var list=CREDITS.slice(),cr=lens().credit;
if(list.indexOf(cr)<0)list.push(cr);
return list.sort(function(a,b){return a-b;}).map(function(d){
var name=d?fill(t.days,{d:d}):t.cashWord;
return'<button type="button" class="fc-b" data-credit="'+d+'" aria-pressed="'+(i.credit===d)+'">'+esc(CREDITS.indexOf(d)<0?fill(t.creditFarm,{v:name}):name)+'</button>';
}).join('');
}
function drawForm(t){
var i=inputs(),c='₹';
$('fcForm').innerHTML='<div class="fc-g">'+
field('fcStock',t.stock,dTxt(i.stock),'type="text" inputmode="numeric" autocomplete="off" maxlength="10"',t.dateHint)+
field('fcLakh',t.lakh,i.lakh,'type="number" inputmode="decimal" min="0.1" max="1000" step="0.1"',' ')+
field('fcSr',t.sr,i.sr,'type="number" inputmode="decimal" min="40" max="100" step="1"',' ')+
field('fcPrice',fill(t.price,{c:c}),i.price,'type="number" inputmode="decimal" min="1" step="any"',' ')+'</div>'+
'<div class="fc-cr"><span>'+esc(t.credit)+'</span><div class="fc-seg" id="fcSeg" role="group" aria-label="'+esc(t.credit)+'">'+creditBtns(t,i)+'</div><small id="fcCreditHint"></small></div>'+
'<details class="fc-more"><summary>'+esc(t.more)+'</summary><div class="fc-g">'+
field('fcSeed',fill(t.seed,{c:c}),Math.round(i.seed),'type="number" inputmode="decimal" min="0" step="any"',' ')+
field('fcDaily',fill(t.daily,{c:c}),Math.round(i.daily),'type="number" inputmode="decimal" min="0" step="any"',' ')+
field('fcPartial',t.partial,i.partial,'type="number" inputmode="numeric" min="31" max="120" step="1"')+
field('fcFinal',t.final,i.final,'type="number" inputmode="numeric" min="60" max="120" step="1"',' ')+
'<div><label for="fcMode">'+esc(t.mode)+'</label><select id="fcMode"><option value="linear"'+(i.mode==='linear'?' selected':'')+'>'+esc(t.linear)+
'</option><option value="constant"'+(i.mode==='constant'?' selected':'')+'>'+esc(t.constant)+'</option></select></div></div></details>';
}
function bagMoney(bags,price){return bags*(L.bagKg||25)*price;}
function tile(t,label,m,price){
return'<div class="fc-t"><span>'+esc(label)+'</span><b>'+esc(kgTxt(m.kg))+' kg</b><em>'+esc(fill(t.bags,{n:app.num(m.bags,0),k:25}))+' · '+esc(mTxt(bagMoney(m.bags,price)))+'</em>'+
'<small>'+esc(fill(t.upTo,{d:m.doc,date:dTxt(m.date)}))+'</small><small>'+esc(codesTxt(m.byCode,m.codes,kgTxt))+' kg</small></div>';
}
function ms(fp,d){return fp.milestones.filter(function(m){return m.doc===d;})[0];}
function stockTxt(t,cp){
return cp.stock>0?fill(t.stockNote,{x:app.num(cp.bagsNeeded,0),d:cp.docPartial,y:app.num(cp.bagsBought,0),s:app.num(cp.stock,0)}):'';
}
function drawOut(t){
var R=compute(),i=R.i,fp=R.fp,cp=R.cp,P=fp.opts.docPartial;
var html='<div class="fc-tiles">'+tile(t,t.t2,ms(fp,14),i.price)+tile(t,t.t4,ms(fp,28),i.price)+tile(t,t.tP+' (DOC '+P+')',ms(fp,P),i.price)+'</div>';
var miss=missTxt(t,cp);
html+='<h3>'+esc(fill(t.cashH,{d:P}))+'</h3>'+(miss?'<p class="fc-miss" id="fcMiss">'+esc(miss)+'</p>':'')+'<table class="fc-sum"><tbody>'+
'<tr><td>'+esc(t.used)+'</td><td>'+esc(mTxt(cp.used))+'</td></tr>'+
'<tr><td>'+esc(fill(t.bagsBought,{d:P}))+'</td><td id="fcBought">'+esc(fill(t.bags,{n:app.num(cp.bagsBought,0),k:25}))+'</td></tr>'+
(cp.stock>0?'<tr class="stk"><td colspan="2" id="fcLeft">'+esc(stockTxt(t,cp))+'</td></tr>':'')+
'<tr><td>'+esc(t.payCash)+'</td><td>'+esc(mTxt(cp.feedCash))+'</td></tr>'+
'<tr class="tl"><td colspan="2"><b>'+esc(splitTxt(t,cp,false,mTxt))+'</b></td></tr>'+
(cp.credit?'<tr><td>'+esc(fill(t.payCredit,{d:cp.credit}))+'</td><td>'+esc(mTxt(cp.feedPaid))+'</td></tr>'+
'<tr class="tl"><td colspan="2"><b>'+esc(splitTxt(t,cp,true,mTxt))+'</b></td></tr>':'')+
'<tr class="due"><td>'+esc(afterLbl(t,cp,P))+'</td><td><b>'+esc(mTxt(cp.dueAfter))+'</b></td></tr>'+
'</tbody></table><p class="fc-help">'+esc(t.cashHelp)+'</p>'+chart(t,cp);
var td=function(l,v){return'<td data-l="'+esc(l)+'">'+esc(v)+'</td>';};
html+='<details class="fc-d" id="fcWeeks"><summary>'+esc(t.weekH)+'</summary><div class="fc-scroll"><table class="fc-tb"><thead><tr><th>'+esc(t.wk)+'</th><th>'+esc(t.start)+'</th><th>DOC</th><th>'+esc(t.kg)+
'</th><th>'+esc(t.bagsCol)+'</th><th>'+esc(t.codes)+'</th></tr></thead><tbody>'+fp.weeks.map(function(w){
return'<tr'+(w.from<=P&&w.to>=P?' class="p"':'')+'>'+td(t.wk,w.week)+'<td data-l="'+esc(t.start)+'"><span class="nw">'+esc(dTxt(w.date))+'</span></td>'+td('DOC',w.from+'–'+w.to)+td(t.kg,kgTxt(w.kg))+td(t.bagsCol,w.bags)+td(t.codes,w.codes.join(' + '))+'</tr>';
}).join('')+'<tr class="tot"><td colspan="3" data-l="">'+esc(t.total)+'</td>'+td(t.kg,kgTxt(fp.total.kg))+td(t.bagsCol,fp.total.bags)+'<td data-l=""></td></tr></tbody></table></div></details>';
html+='<details class="fc-d" id="fcSw"><summary>'+esc(t.swH)+'</summary><ul class="fc-sw">'+fp.switches.map(function(s){
return'<li>'+esc(fill(t.swRow,{c:s.code,d:s.doc,date:dTxt(s.date)}))+'</li>';}).join('')+'</ul><p class="note">'+esc(t.swNote)+'</p></details>';
var x=fp.cross;
html+='<details class="fc-d" id="fcFull"><summary>'+esc(fill(t.fullH,{d:fp.opts.docFinal}))+'</summary><p><b>'+esc(fill(t.fullLine,{kg:kgTxt(fp.total.kg),b:app.num(fp.total.bags,0),m:mTxt(bagMoney(fp.total.bags,i.price))}))+'</b></p>'+
'<p class="note">'+esc(codesTxt(fp.total.byCode,fp.total.codes,kgTxt))+' kg</p><h3>'+esc(t.crossH)+'</h3><p class="note" id="fcCross">'+
esc(crossTxt(t,x,i,{num:app.num,pct:app.pct,kg:kgTxt}))+'</p>'+
(x.warn?'<p class="fc-warn">'+esc(t.crossWarn[x.warn])+'</p>':'')+'<p class="note">'+esc(t.upper)+'</p>'+
(FULL?'<p class="note fc-int" id="fcFcr">'+esc(fill(FULL.en,{fcr:app.num(x.fcr,2),bio:kgTxt(x.biomass)}))+'</p>':'')+'</details>';
var by=advisor();
html+='<div class="fc-btns"><button type="button" class="btn wa" id="fcWa">'+esc(t.wa)+'</button><button type="button" class="btn" id="fcRep">'+esc(t.rep)+'</button></div>'+
(by?'<p class="note fc-by">'+esc(t.by)+': '+esc(by)+'</p>':'');
var open={};['fcWeeks','fcSw','fcFull'].forEach(function(id){open[id]=$(id)&&$(id).open;});
$('fcOut').innerHTML=html;
Object.keys(open).forEach(function(id){if(open[id])$(id).open=true;});
}
var chartW=340;
function cardW(){var el=$('fcOut'),w=el&&el.clientWidth;return w>0?Math.max(280,Math.min(720,Math.round(w))):340;}
function chart(t,cp){
var s=cp.series,W=chartW=cardW(),H=200,l=8,r=124,top=14,b=28,max=s.length?s[s.length-1].cash:0;
if(!(max>0))return'';
var X=function(d){return l+(d-1)/Math.max(1,s.length-1)*(W-l-r);},Y=function(v){return top+(1-v/max)*(H-top-b);};
var line=function(k){return s.map(function(p,j){return(j?'L':'M')+X(p.doc).toFixed(1)+' '+Y(p[k]).toFixed(1);}).join('');};
var end=s[s.length-1],ticks=[s.length];
[56,28,1].forEach(function(d){if(d<s.length&&X(ticks[0])-X(d)>=(ticks[0]===s.length?84:72))ticks.unshift(d);});
var yc=Y(end.cash),yo=Y(end.out);if(cp.credit&&Math.abs(yc-yo)<34){yo=Math.min(H-b-2,yc+34);}
return'<figure class="fc-fig"><figcaption>'+esc(t.chartH)+'</figcaption><svg class="fc-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(t.chartH)+'">'+
'<line class="ax" x1="'+l+'" y1="'+(H-b)+'" x2="'+(W-r)+'" y2="'+(H-b)+'"/>'+
ticks.map(function(d){return'<text x="'+X(d).toFixed(1)+'" y="'+(H-7)+'" text-anchor="'+(d===1?'start':d===s.length?'end':'middle')+'">DOC '+d+'</text>';}).join('')+
'<path class="c" d="'+line('cash')+'"><title>'+esc(t.chartCash+': '+mTxt(tot(cp,false)))+'</title></path>'+
(cp.credit?'<path class="o" d="'+line('out')+'"><title>'+esc(fill(t.chartCredit,{d:cp.credit})+': '+mTxt(tot(cp,true)))+'</title></path>':'')+
'<circle class="c" cx="'+X(end.doc).toFixed(1)+'" cy="'+Y(end.cash).toFixed(1)+'" r="4"/>'+
'<text class="lb" x="'+(W-r+8)+'" y="'+(yc-3).toFixed(1)+'">'+esc(t.chartCash)+'</text><text class="v" x="'+(W-r+8)+'" y="'+(yc+14).toFixed(1)+'">'+esc(mTxt(tot(cp,false)))+'</text>'+
(cp.credit?'<circle class="o" cx="'+X(end.doc).toFixed(1)+'" cy="'+Y(end.out).toFixed(1)+'" r="4"/>'+
'<text class="lb" x="'+(W-r+8)+'" y="'+(yo-3).toFixed(1)+'">'+esc(fill(t.chartCredit,{d:cp.credit}))+'</text><text class="v" x="'+(W-r+8)+'" y="'+(yo+14).toFixed(1)+'">'+esc(mTxt(tot(cp,true)))+'</text>':'')+
'</svg></figure>';
}
var NUM={fcLakh:['lakh',0.1,1000,true],fcSr:['sr',40,100,true],fcPrice:['price',0.01,1e7,true],fcSeed:['seed',0,1e9,true],fcDaily:['daily',0,1e9,true],
fcPartial:['partial',31,120],fcFinal:['final',60,120,true]};
function set(k,v){if(FC[k]===v)return;FC[k]=v;save();drawOut(T());if(/^(lakh|sr|price|seed|daily|final|credit)$/.test(k))syncFarm(T());}
function bad(el,isBad){el.classList.toggle('bad',isBad);el.setAttribute('aria-invalid',String(isBad));el.title=isBad?T().bad:'';}
function onInput(e){
var el=e.target,n=NUM[el.id];
if(el.id==='fcStock'){var iso=parseDmy(el.value);bad(el,!iso&&(e.type==='change'||el.value.length>=8));if(iso)set('stock',iso);return;}
if(el.id==='fcMode'){set('mode',el.value==='constant'?'constant':'linear');return;}
if(!n)return;
var raw=String(el.value).replace(',','.').trim(),v=Number(raw);
if(raw===''&&n[3]){bad(el,false);set(n[0],null);if(e.type==='change'&&farmVals()[el.id])el.value=String(farmVals()[el.id][0]);return;}
var ok=raw!==''&&isFinite(v)&&v>=n[1]&&v<=n[2];
if(ok&&el.id==='fcPartial')ok=Math.round(v)<=inputs().final;
if(ok&&el.id==='fcFinal')ok=Math.round(v)>=FC.partial;
bad(el,!ok);
if(!ok)return;
set(n[0],/partial|final/.test(n[0])?Math.round(v):v);
}
function onClick(e){
var b=e.target.closest&&e.target.closest('button');if(!b)return;
if(b.hasAttribute('data-credit')){
Array.prototype.forEach.call(document.querySelectorAll('#fcCard [data-credit]'),function(x){x.setAttribute('aria-pressed',String(x===b));});
set('credit',+b.getAttribute('data-credit'));return;
}
if(b.hasAttribute('data-reset')){set(b.getAttribute('data-reset'),null);return;}
if(b.id==='fcWa'){window.STPShare.whatsapp(shareText(S().lang));return;}
if(b.id==='fcRep')openReport();
}
function shareText(lang){
var t=T(lang),R=compute(),i=R.i,fp=R.fp,cp=R.cp,P=fp.opts.docPartial,by=advisor(lang);
var line=function(h,m){return fill(t.waPart,{h:h,d:m.doc,kg:kgTxt(m.kg),b:app.num(m.bags,0),m:mTxt(bagMoney(m.bags,i.price))});};
var miss=missTxt(t,cp);
return[t.waHead,t.src,sizeTxt(t,i),
fill(t.waStock,{date:dTxt(i.stock),l:app.num(i.lakh,2),sr:app.pct(i.sr)}),
line(t.t2,ms(fp,14)),line(t.t4,ms(fp,28)),line(t.tP,ms(fp,P)),
fill(t.waFull,{d:fp.opts.docFinal,kg:kgTxt(fp.total.kg),b:app.num(fp.total.bags,0)}),
fill(t.waCodes,{list:fp.switches.map(function(s){return s.code+' '+dTxt(s.date);}).join(' · ')}),
fill(t.waCash,{d:P}),fill(t.bagsBought,{d:P})+': '+fill(t.bags,{n:app.num(cp.bagsBought,0),k:25})].concat(cp.stock>0?[stockTxt(t,cp)]:[],[splitTxt(t,cp,false,mTxt)]).concat(cp.credit?[splitTxt(t,cp,true,mTxt)]:[],
[fill(t.waAfter,{l:afterLbl(t,cp,P),x:mTxt(cp.dueAfter)})],miss?['*'+miss+'*']:[],[t.upper],by?[t.by+': '+by]:[]).join('\n');
}
function openReport(){
var go=function(){window.STPReport.open(app,{title:T().title,formats:['pdf','docx'],build:reportModel});};
if(window.STPReport)return go();
var sc=document.createElement('script');sc.src='report/core.js';sc.onload=go;
sc.onerror=function(){sc.remove();app.toast(location.protocol==='file:'?app.text().repErrFile.replace('{f}','report/core.js'):app.text().repErr);};
document.head.appendChild(sc);
}
function reportModel(inp){
var RC=window.STPReport,lang=RC.langOf(inp.lang),t=T(lang),tc=RC.text(lang),fm=RC.Fmt(lang);
var R=compute(),i=R.i,fp=R.fp,cp=R.cp,P=fp.opts.docPartial,dp=RC.dateParts(inp.date||new Date());
var kgK=function(v){return Math.abs(v)<100?'num1':'num0';};
var c=function(v,k){return{v:v,k:k,t:fm.cell(v,k)};},cm=function(v){return{v:v,k:'money0',t:fm.money(k1000(v),0)};},ct=function(s){return{v:s,k:'text',t:String(s)};};
var dt=dTxt;
var kgs=function(by,codes){return codes.map(function(k){return k+' '+fm.cell(by[k],kgK(by[k]));}).join(' · ');};
var kv=function(label,cell,note){return{label:label,cells:[cell],note:note};};
var meta=[[tc.date,dTxt(dp.iso)],[t.rFarmer,inp.meta&&inp.meta.farmer||'—']],by=advisor(lang);
if(by)meta.push([t.by,by]);
var frame=RC.frame(inp.brand,lang),x=fp.cross,miss=missTxt(t,cp),mR=function(v){return fm.money(k1000(v),0);};
var sections=[
{id:'fcIn',sheet:'plan',title:t.secIn,kind:'kv',rows:[
kv(t.stock,ct(dt(i.stock))),kv(t.lakh,c(i.lakh,'num2')),kv(t.sr,c(i.sr/100,'pct')),
kv(t.rPartFin,ct('DOC '+P+' / DOC '+fp.opts.docFinal)),kv(t.rMode,ct(i.mode==='constant'?t.constant:t.linear)),
kv(fill(t.price,{c:fm.sym.trim()}),c(i.price,'price')),kv(t.rCredit,ct(i.credit?fill(t.days,{d:i.credit}):t.cashWord)),
kv(fill(t.seed,{c:fm.sym.trim()}),cm(i.seed)),kv(fill(t.daily,{c:fm.sym.trim()}),cm(i.daily)),kv(t.rBag,ct(fp.bagKg+' kg'))]},
{id:'fcMs',sheet:'plan',title:t.secMs,kind:'table',w0:0.24,head:[t.upToCol,t.kg,t.bagsCol,t.rFeedCost,t.msCodes],
rows:fp.milestones.map(function(m){
return{label:fill(t.msUpTo,{d:m.doc,date:dt(m.date)}),cells:[c(m.kg,kgK(m.kg)),c(m.bags,'num0'),cm(bagMoney(m.bags,i.price)),ct(kgs(m.byCode,m.codes))]};
})},
{id:'fcWk',sheet:'plan',title:t.secWk,kind:'table',w0:0.1,head:[t.wk,t.start,'DOC',t.kg,t.bagsCol,t.codes],
rows:fp.weeks.map(function(w){return{label:String(w.week),cells:[ct(dt(w.date)),ct(w.from+'–'+w.to),c(w.kg,kgK(w.kg)),c(w.bags,'num0'),ct(w.codes.join(' + '))]};})
.concat([{label:t.total,cells:[ct(''),ct('1–'+fp.opts.docFinal),c(fp.total.kg,'num0'),c(fp.total.bags,'num0'),ct('')]}])},
{id:'fcSw',sheet:'plan',title:t.secSw,kind:'table',head:[t.codes,'DOC',t.start],
rows:fp.switches.map(function(s){return{label:s.code,cells:[c(s.doc,'num0'),ct(dt(s.date))]};})},
{id:'fcCash',sheet:'plan',title:fill(t.secCash,{d:P}),kind:'kv',rows:(miss?[kv(t.rNote,ct(miss))]:[]).concat([
kv(t.used,cm(cp.used)),kv(fill(t.bagsBought,{d:P}),c(cp.bagsBought,'num0'))].concat(cp.stock>0?[kv(t.rNote,ct(stockTxt(t,cp)))]:[],[kv(t.payCash,cm(cp.feedCash)),kv(fill(t.rTotal,{h:t.hCash}),cm(tot(cp,false)),splitTxt(t,cp,false,mR))],
cp.credit?[kv(fill(t.payCredit,{d:cp.credit}),cm(cp.feedPaid)),kv(fill(t.rTotal,{h:fill(t.hCredit,{d:cp.credit})}),cm(tot(cp,true)),splitTxt(t,cp,true,mR))]:[],
[kv(afterLbl(t,cp,P),cm(cp.dueAfter))]))},
{id:'fcFull',sheet:'plan',title:t.secFull,kind:'text',paras:[
fill(t.fullH,{d:fp.opts.docFinal})+': '+fill(t.fullLine,{kg:fm.cell(fp.total.kg,'num0'),b:fm.num(fp.total.bags,0),m:fm.money(k1000(bagMoney(fp.total.bags,i.price)),0)})+'. '+kgs(fp.total.byCode,fp.total.codes)+' kg.',
t.crossH+': '+crossTxt(t,x,i,{num:fm.num,pct:fm.pct,kg:function(v){return fm.cell(v,'num0');}})
].concat(x.warn?[t.crossWarn[x.warn]]:[]).concat([t.upper,t.cashHelp])},
{id:'fcAsm',sheet:'plan',title:tc.asmTitle,kind:'text',paras:[tc.asm]},
{id:'fcSrc',sheet:'plan',title:t.secSrc,kind:'text',paras:[t.src+'.',sizeTxt(t,i),t.upper,t.srcText,t.swNote]}
];
var base=RC.fileName(inp.meta&&inp.meta.farmer,dp.iso,'x',TEXT.en.fileName,'STP-Feed-Cash').slice(0,-2)+'_'+lang.toUpperCase();
return{lang:lang,text:tc,fmt:fm,title:t.title,iso:dp.iso,brand:inp.brand||{},link:'',qr:null,fileBase:base,
meta:meta,sections:sections,notes:frame.notes,footer:frame.footer,kop:frame.kop};
}
var CSS='.fc-src{display:inline-block;background:#fff3c9;color:#5c4300;border-radius:8px;padding:4px 8px;font-weight:700;font-size:.85rem;margin:0 0 6px}'+
'.fc-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.fc-f label{display:block;font-weight:700;font-size:.9rem;margin:8px 0 4px;color:var(--navy,#183777)}'+
'.fc-f input,.fc-f select{width:100%;box-sizing:border-box;font:inherit;padding:8px 10px;min-height:44px;border:1.5px solid #b9c3d6;border-radius:8px;background:#fff}.fc-f input.bad{border-color:#d93025}'+
'.fc-f small{display:block;color:#2b3142;font-size:.8rem;margin-top:3px}.fc-f input{color:#111}.fc-rs{border:0;background:none;color:#1e4489;text-decoration:underline;font:inherit;font-weight:700;min-height:32px;padding:0 2px;cursor:pointer}.fc-cr{margin-top:10px}.fc-cr>span{display:block;font-weight:700;font-size:.9rem;color:var(--navy,#183777);margin-bottom:4px}'+
'.fc-seg{display:flex;flex-wrap:wrap;gap:6px}.fc-b{flex:1 1 60px;min-height:44px;border:2px solid #c9d3e6;border-radius:10px;background:#fff;font:inherit;font-weight:700;color:var(--navy,#183777);cursor:pointer}'+
'.fc-b[aria-pressed=true]{border-color:var(--navy,#183777);background:#eef2fa}.fc-more{margin-top:10px}.fc-more summary,.fc-d summary{font-weight:800;color:var(--navy,#183777);cursor:pointer;min-height:40px;display:flex;align-items:center}'+
'.fc-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0}.fc-t{background:#eef2f8;border-radius:12px;padding:10px 12px;display:grid;gap:2px;min-width:0}'+
'.fc-t span{font-weight:800;color:var(--navy,#183777)}.fc-t b{font-size:1.6rem;color:var(--navy,#183777);font-variant-numeric:tabular-nums;white-space:nowrap}.fc-t em{font-style:normal;font-weight:700}'+
'.fc-t small{color:#2b3142;font-size:.8rem;overflow-wrap:anywhere}.fc h3{font-size:1rem;margin:14px 0 4px}.fc-sum{width:100%;border-collapse:collapse}.fc-sum td{padding:6px 4px;border-bottom:1px solid #e3e8f2}'+
'.fc-sum td+td{text-align:right;font-variant-numeric:tabular-nums}.fc-sum tr.due td{background:#fff6e0}.fc-help{background:#fff3c9;color:#5c4300;border-radius:10px;padding:8px 10px;font-size:.9rem}'+
'.fc-fig{margin:10px 0}.fc-fig figcaption{font-weight:700;color:var(--navy,#183777);font-size:.9rem}.fc-chart{width:100%;height:auto;font-size:15px}.fc-chart text{fill:#2b3142}.fc-chart .ax{stroke:#c9d3e6}'+
'.fc-chart path{fill:none;stroke-width:2}.fc-chart path.c{stroke:#183777}.fc-chart path.o{stroke:#EE6602;stroke-dasharray:5 3}.fc-chart circle.c{fill:#183777;stroke:#fff;stroke-width:2}.fc-chart circle.o{fill:#EE6602;stroke:#fff;stroke-width:2}'+
'.fc-chart .lb{font-weight:700}.fc-chart .v{font-weight:800;fill:#183777}.fc-d{margin-top:8px;border-top:1px solid #e3e8f2;padding-top:4px}.fc-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}'+
'.fc-tb{border-collapse:collapse;width:100%;font-size:.85rem;color:#2b3142}.fc-tb th,.fc-tb td{padding:5px 6px;border-bottom:1px solid #e3e8f2;text-align:right;white-space:nowrap}.fc-tb th{color:var(--navy,#183777);font-size:.8rem}'+
'.fc-tb td:last-child,.fc-tb th:last-child{text-align:left}.fc-tb tr.p td{background:#fff6e0}.fc-tb tr.tot td{font-weight:800}.fc-sw{margin:6px 0;padding-left:20px}.fc-sw li{margin:3px 0}'+
'.fc-miss{background:#fde3e0;color:#8f1a12;border-radius:10px;padding:8px 10px;font-weight:800;margin:4px 0}.fc-sum tr.tl td{padding-top:0;font-size:.88rem;color:#183777;white-space:normal;text-align:left}.fc-sum tr.stk td{padding-top:0;font-size:.88rem;color:#2b3142;text-align:left}'+
'.fc-int{border-left:3px solid #EE6602;padding-left:8px}'+
'.fc-warn{background:#fde3e0;color:#8f1a12;border-radius:10px;padding:8px 10px}.fc-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.fc-btns .btn{flex:1 1 140px}'+
'.fc-btns .wa{background:#e7f6ec;border-color:#1c7a45;color:#0f4d2a}.fc-by{margin-top:6px}.fc,.fc *{box-sizing:border-box}.fc{min-width:0;max-width:100%}'+
'.fc-tb .nw{white-space:nowrap;margin-left:auto}'+
'@media (max-width:420px){.fc-scroll{overflow:visible}.fc-tb thead{display:none}.fc-tb,.fc-tb tbody{display:block}'+
'.fc-tb tr{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:2px 10px;border:1px solid #e3e8f2;border-radius:10px;padding:8px 10px;margin:0 0 8px}'+
'.fc-tb td{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 6px;border:0;padding:1px 0;white-space:normal;text-align:right;font-size:.85rem}'+
'.fc-tb td::before{content:attr(data-l);font-weight:700;color:#183777;text-align:left}.fc-tb td:last-child{grid-column:1/-1}.fc-tb tr.tot td[colspan]{grid-column:1/-1}.fc-tb td:empty{display:none}}';
window.STPFeedCash={draw:draw,open:function(){draw();$('fcCard').scrollIntoView({behavior:'smooth'});},shareText:shareText,reportModel:reportModel,compute:compute,dTxt:dTxt,parseDmy:parseDmy,TEXT:TEXT,MONEY:MONEY};
draw();
})();
