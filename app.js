(function(){
'use strict';
var F=window.STPFarm,TX=window.STPText,SH=window.STPShare;
var KEY='stp-fv-public-v3';
var $=function(id){return document.getElementById(id);};
var clone=function(o){return JSON.parse(JSON.stringify(o));};
var BUILD={"v":"1.2.6","date":"2026-12-14"};
var FEEDBACK={"to":"917719356838","target":"public"};
var EXAMPLE={
acres:2,ponds:2,type:'earthen',months:12,
dens:25,count:40,sr:80,run:null,doc:null,prep:null,
shrimp:480,
stpPrice:115,stpFcr:1.3,cmpPrice:110,cmpFcr:1.4,
same:true,stpDel:'F',stpPay:0,cmpDel:'F',cmpPay:0,
stpCount:null,stpDoc:null,stpSr:null,shrimp2:null,
seed:560,rate:1.5,stpDens:null,cmpDens:null,items:{}
};
var P0={INR:{stp:{fcr:EXAMPLE.stpFcr}}};
var HOOK=window.STPPresetHook?window.STPPresetHook(P0)||{}:{};
function fresh(){var v=clone(EXAMPLE);v.shrimp=null;v.stpFcr=P0.INR.stp.fcr;return v;}
var FIELDS={
acres:{lim:[0.1,5000],step:0.5,dp:2,s:1},
ponds:{lim:[1,500],step:1,dp:0,int:1,s:1},
months:{lim:[6,12],step:1,dp:0,int:1,s:1},
dens:{lim:[1,500],step:1,dp:1,s:2},
count:{lim:[15,120],step:5,dp:0,int:1,s:2,cnt:1,term:'count'},
sr:{lim:[10,100],step:1,dp:1,s:2,term:'sr'},
run:{lim:[0,200000],step:50,dp:0,money:1,auto:1,s:2,term:'run'},
doc:{lim:[30,250],step:1,dp:0,int:1,auto:1,s:2,term:'doc'},
prep:{lim:[0,180],step:1,dp:0,int:1,auto:1,s:2},
shrimp:{lim:[50,2000],step:5,dp:0,money:1,s:3},
stpPrice:{lim:[20,400],step:1,dp:2,money:1,s:4},
stpFcr:{lim:[0.6,3],step:0.05,dp:2,s:4,term:'fcr'},
cmpPrice:{lim:[20,400],step:1,dp:2,money:1,s:4},
cmpFcr:{lim:[0.6,3],step:0.05,dp:2,s:4,term:'fcr'},
stpCount:{lim:[15,120],step:5,dp:0,int:1,auto:1,s:4,cnt:1},
stpDoc:{lim:[30,250],step:1,dp:0,int:1,auto:1,s:4},
stpSr:{lim:[10,100],step:1,dp:1,auto:1,s:4},
shrimp2:{lim:[50,2000],step:5,dp:0,money:1,auto:1,s:4},
seed:{lim:[50,3000],step:10,dp:2,money:1,s:4},
rate:{lim:[0,10],step:0.1,dp:2,s:4},
stpDens:{lim:[1,500],step:1,dp:1,auto:1,s:4},
cmpDens:{lim:[1,500],step:1,dp:1,auto:1,s:4}
};
var PAYS=[0,30,60,90];
var EX_KEYS=['acres','ponds','dens','count','sr','stpPrice','stpFcr','cmpPrice','cmpFcr'];
var S={lang:'en',aa:0,stress:'sr',v:fresh(),tag:{},calc:null};
var view='intro',step=1,bad={},last=null;
var ACRE_HA=F.acreToHa(1);
function shared(v){
var type=F.pondType(v.type),pt=F.POND_TYPES[type];
var doc=v.doc!=null?v.doc:F.docAuto(type,v.count),prep=v.prep!=null?v.prep:pt.prep;
var run=v.run!=null?v.run:F.runAcreDayAuto(type,v.dens,v.cmpPrice,v.cmpFcr,v.seed);
var sc=v.stpCount!=null?v.stpCount:v.count;
var sdoc=v.stpDoc!=null?v.stpDoc:sc===v.count?doc:v.doc!=null?Math.round(v.doc*v.count/sc):F.docAuto(type,sc);
return{type:type,doc:doc,prep:prep,run:run,stpCount:sc,stpDoc:sdoc,stpSr:v.stpSr!=null?v.stpSr:v.sr,
shrimp2:sc!==v.count&&v.shrimp2!=null?v.shrimp2:v.shrimp};
}
function val(v,k){
if(v[k]!=null)return v[k];
var w=shared(v);
return{run:w.run,doc:w.doc,prep:w.prep,stpCount:w.stpCount,stpDoc:w.stpDoc,stpSr:w.stpSr,shrimp2:w.shrimp2,stpDens:v.dens,cmpDens:v.dens}[k];
}
function tagOf(k,v,tag){
v=v||S.v;tag=tag||S.tag;
if(tag[k]==='yours')return'yours';
return FIELDS[k]&&FIELDS[k].auto&&v[k]==null?'auto':'example';
}
function engine(v){
var w=shared(v),tS=v.same?0:v.stpPay,tC=v.same?0:v.cmpPay;
var farm={areaHa:v.acres/v.ponds*ACRE_HA,ponds:v.ponds,plPrice:v.seed,runHa:w.run/ACRE_HA,dry:w.prep,months:v.months,
shrimpPrice:v.shrimp,ratePct:v.rate,costItems:v.items||{}};
var stp={dens:v.stpDens!=null?v.stpDens:v.dens,abw:1000/w.stpCount,doc:w.stpDoc,sr:w.stpSr,price:v.stpPrice,fcr:v.stpFcr,tempoDays:tS,shrimpPrice:w.shrimp2};
var cmp={dens:v.cmpDens!=null?v.cmpDens:v.dens,abw:1000/v.count,doc:w.doc,sr:v.sr,price:v.cmpPrice,fcr:v.cmpFcr,tempoDays:tC};
return{farm:farm,stp:stp,cmp:cmp,
d:{areaHa:farm.areaHa,ponds:v.ponds,plPrice:v.seed,runHa:farm.runHa,dry:w.prep,months:v.months,shrimpPrice:v.shrimp,ratePct:v.rate,items:farm.costItems,
pondType:w.type,acres:v.acres,stp:stp,cmp:cmp}};
}
function compute(v){var e=engine(v);return{e:e,r:F.compareFarm(e.farm,e.stp,e.cmp)};}
function syncD(){S.d=engine(S.calc?S.calc.v:EXAMPLE).d;}
var TXC={};
var LANGS=['en','hi','te'];
function langOf(l){return LANGS.indexOf(l)>=0?l:'en';}
function merge(en,o){
if(!o)return en;
var r={};Object.keys(en).forEach(function(k){var a=en[k],b=o[k];r[k]=a&&typeof a==='object'&&!Array.isArray(a)?merge(a,b):b!==undefined?b:a;});
return r;
}
function T(){var l=S.lang;if(!TXC[l]||TXC[l].src!==TX[l])TXC[l]={src:TX[l],t:l==='en'||!TX[l]?TX.en:merge(TX.en,TX[l])};return TXC[l].t;}
function fill(s,v){return String(s).replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined?v[k]:m;});}
function num(v,dp){return F.formatNumber(v,dp||0,'in');}
function money(v,dp){if(!isFinite(v))return'—';var s=num(v,dp);return s.charAt(0)==='−'?'−₹'+s.slice(1):'₹'+s;}
function moneyBig(v){
var t=T(),a=Math.abs(v),sg=v<0?'−':'';
if(!isFinite(v))return'—';
if(a>=1e7)return sg+'₹'+num(a/1e7,2)+' '+t.crore;
if(a>=1e5)return sg+'₹'+num(a/1e5,2)+' '+t.lakh;
return money(v,0);
}
function moneyRange(lo,hi){
var a=moneyBig(lo),b=moneyBig(hi),u=function(s){var m=/ \D+$/.exec(s);return m?m[0]:'';};
return lo>=0&&u(a)&&u(a)===u(b)?a.slice(0,-u(a).length)+'–'+b.slice(1):a+' to '+b;
}
function dmy(iso){var p=String(iso).split(/\D/);return p[2]+'-'+p[1]+'-'+p[0];}
function today(){var d=new Date(),z=function(n){return(n<10?'0':'')+n;};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());}
function pct(v){return isFinite(v)?num(v,1)+'%':'—';}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function inputStr(v,dp){return String(Number(Number(v).toFixed(dp)));}
function parseNum(raw){
var s=String(raw).replace(/[\s₹]/g,'').replace(/,/g,'');
if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s))return NaN;
return parseFloat(s);
}
function termBtn(k,text){return'<button type="button" class="term" data-k="'+k+'">'+esc(text)+'<svg aria-hidden="true"><use href="#i-info"/></svg></button>';}
function gOf(c){return num(1000/c,1).replace(/[.,]0$/,'');}
function acresTxt(a){return num(a,2).replace(/[.,]00$/,'');}
function typeName(v){return T().type[F.pondType(v.type)];}
function payName(d){return d?fill(T().days,{d:d}):T().cash;}
function lbl(k){
var t=T(),w=shared(S.v);
if(k==='shrimp')return fill(t.shrimpAt,{c:S.v.count});
if(k==='shrimp2')return fill(t.shrimpAt,{c:w.stpCount});
if(k==='stpPrice'||k==='cmpPrice')return t.fPrice;
if(k==='stpFcr'||k==='cmpFcr')return t.fFcr;
if(k==='stpDens'||k==='cmpDens')return(k==='stpDens'?t.colStp:t.colCmp)+': '+t.dens;
return t[k];
}
function sub(k){
var t=T(),v=S.v,w=shared(v),tg=t.tag[tagOf(k)],a=[];
if(k==='acres')a.push(fill(t.perPond,{v:num(v.acres/v.ponds,2)}));
if(k==='count')a.push(fill(t.countG,{g:gOf(v.count)}));
if(k==='stpCount')a.push(fill(t.countG,{g:gOf(w.stpCount)}));
if(k==='shrimp')a.push(t.shrimpHelp);
if(tg&&!(k==='shrimp'&&v.shrimp==null))a.push(tg);
return a.join(' · ');
}
function okNum(v,l){return typeof v==='number'&&isFinite(v)&&v>=l[0]&&v<=l[1];}
function cleanV(src,base){
var v=clone(base);
if(!src||typeof src!=='object')return v;
Object.keys(FIELDS).forEach(function(k){
var f=FIELDS[k],x=src[k];
if(x===null&&(f.auto||k==='shrimp'))v[k]=null;
else if(okNum(x,f.lim))v[k]=f.int?Math.round(x):x;
});
if(F.POND_TYPES[src.type])v.type=src.type;
if(typeof src.same==='boolean')v.same=src.same;
['stpDel','cmpDel'].forEach(function(k){if(src[k]==='F'||src[k]==='L')v[k]=src[k];});
['stpPay','cmpPay'].forEach(function(k){if(okNum(src[k],[0,180]))v[k]=Math.round(src[k]);});
v.items={};
if(src.items&&typeof src.items==='object')F.COST_ITEMS.forEach(function(k){var x=src.items[k];if(okNum(x,[0,1e10])&&x>0)v.items[k]=x;});
return v;
}
var TAGGED=Object.keys(FIELDS).concat(['type','same','stpDel','stpPay','cmpDel','cmpPay','items']);
function cleanTag(o){var r={};if(o&&typeof o==='object')TAGGED.forEach(function(k){if(o[k]==='yours')r[k]='yours';});return r;}
function sanitize(o){
var out={lang:'en',aa:0,stress:'sr',v:fresh(),tag:{},calc:null};
if(!o||typeof o!=='object')return out;
out.lang=langOf(o.lang);
if(o.aa===1||o.aa===2)out.aa=o.aa;
if(o.stress==='price'||o.stress==='both')out.stress=o.stress;
out.v=cleanV(o.v,fresh());out.tag=cleanTag(o.tag);
if(o.calc&&o.calc.v&&/^\d{4}-\d\d-\d\d$/.test(o.calc.date)){
var cv=cleanV(o.calc.v,fresh());
if(cv.shrimp!=null)out.calc={v:cv,tag:cleanTag(o.calc.tag),date:o.calc.date};
}
return out;
}
var V2='stp-fv-public-v2';
function fromV2(o){
var d=o&&o.d;if(!d||typeof d!=='object'||!d.stp||!d.cmp)return null;
var out={lang:o.lang,aa:o.aa},s=d.stp,c=d.cmp;
if(o.cur&&o.cur!=='INR')return out;
var n=Math.round(d.ponds)||1,cnt=function(abw){return abw>0?Math.round(1000/abw):null;},v={};
v.ponds=n;if(d.areaHa>0)v.acres=Math.round(d.areaHa*n/ACRE_HA*100)/100;
v.count=cnt(c.abw);if(cnt(s.abw)!==v.count)v.stpCount=cnt(s.abw);
v.doc=c.doc;if(s.doc!==c.doc)v.stpDoc=s.doc;
v.prep=d.dry;if(d.runHa>0)v.run=Math.round(d.runHa*ACRE_HA);
v.shrimp=d.shrimpPrice;v.dens=c.dens;if(s.dens!==c.dens)v.stpDens=s.dens;
v.sr=c.sr;if(s.sr!==c.sr)v.stpSr=s.sr;
v.stpPrice=s.price;v.stpFcr=s.fcr;v.cmpPrice=c.price;v.cmpFcr=c.fcr;v.seed=d.plPrice;v.rate=d.ratePct;v.items=d.items;
var tS=Math.round(s.tempoDays||0),tC=Math.round(c.tempoDays||0);
if(tS||tC){v.same=false;v.stpPay=tS;v.cmpPay=tC;}
out.v=v;
return out;
}
function mapV2(m){
var v=cleanV(m.v,fresh()),tag={};
Object.keys(m.v||{}).forEach(function(k){
var x=m.v[k];
if(k==='items'){if(Object.keys(v.items).length)tag.items='yours';}
else if(FIELDS[k]?okNum(x,FIELDS[k].lim):x!==undefined)tag[k]='yours';
});
return{lang:m.lang,aa:m.aa,v:v,tag:tag};
}
function save(){try{localStorage.setItem(KEY,JSON.stringify({lang:S.lang,aa:S.aa,stress:S.stress,v:S.v,tag:S.tag,calc:S.calc}));}catch(e){}}
function b64u(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function unb64u(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return decodeURIComponent(escape(atob(s)));}
var PUBLIC_URL="https://kristianto789.github.io/stp-feed-value-beta/";
function linkBase(){return SH.linkBase(location.href,PUBLIC_URL.indexOf('__')===0?'':PUBLIC_URL);}
function linkData(){var c=S.calc||{v:S.v,tag:S.tag};return{lang:S.lang,v:c.v,tag:c.tag};}
function shareLink(){return linkBase()+'#s='+b64u(JSON.stringify(linkData()));}
function load(){
var m=/#s=([\w-]+)/.exec(location.hash),o=null,link=null;
if(m){try{link=JSON.parse(unb64u(m[1]));}catch(e){link=null;}history.replaceState(null,'',location.pathname+location.search);}
try{o=JSON.parse(localStorage.getItem(KEY));}catch(e){o=null;}
var old=null,mapped=false;
if(!o){try{old=JSON.parse(localStorage.getItem(V2));}catch(e){old=null;}}
var m2=fromV2(old);
if(m2){o=m2.v?mapV2(m2):{lang:m2.lang,aa:m2.aa};mapped=!!m2.v;}
S=sanitize(o);
if(old!==null){save();try{localStorage.removeItem(V2);}catch(e){}}
var lm=link&&!link.v?fromV2(link):null;
if(lm)link=lm.v?mapV2(lm):null;
if(link&&link.v){var L=sanitize(link);S.v=L.v;S.tag=L.tag;if(link.lang)S.lang=L.lang;S.calc=null;step=1;view='flow';}
else view=S.calc?'result':mapped?'flow':'intro';
if(mapped&&view==='flow')step=1;
}
function box(k){
var f=FIELDS[k];
return'<span class="inp'+(f.money?' m':'')+'">'+(f.money?'<i class="cur" aria-hidden="true">₹</i>':'')+
'<input id="f-'+k+'" data-k="'+k+'" inputmode="decimal" autocomplete="off" aria-describedby="u-'+k+'"></span>';
}
function stepper(k){
var f=FIELDS[k],t=T(),name=lbl(k);
return'<div class="st" id="w-'+k+'"><label for="f-'+k+'">'+(f.term?termBtn(f.term,name):esc(name))+'</label>'+
'<div class="row"><button type="button" class="pm" data-k="'+k+'" data-d="-1" aria-label="'+esc(fill(t.minus,{f:name}))+'">−</button>'+box(k)+
'<button type="button" class="pm" data-k="'+k+'" data-d="1" aria-label="'+esc(fill(t.plus,{f:name}))+'">+</button></div><small id="u-'+k+'"></small></div>';
}
function plain(k){return'<div class="st-plain" id="w-'+k+'"><label for="f-'+k+'">'+esc(lbl(k))+'</label>'+box(k)+'<small id="u-'+k+'"></small></div>';}
function seg(name,opts,cur){
return'<div class="seg2" role="group">'+opts.map(function(o){
return'<button type="button" data-o="'+name+'" data-val="'+o[0]+'" aria-pressed="'+(String(o[0])===String(cur))+'">'+esc(o[1])+'</button>';
}).join('')+'</div>';
}
function vsHead(){var t=T();return'<div class="vsh"><span class="a">'+esc(t.colStp)+'</span><b class="vsb">'+esc(t.vs)+'</b><span class="b">'+esc(t.colCmp)+'</span></div>';}
function terms(side){
var t=T(),v=S.v,pay=v[side+'Pay'],ps=PAYS.indexOf(pay)<0?PAYS.concat([pay]):PAYS;
return'<span class="tl">'+esc(t.deliv)+'</span>'+seg(side+'Del',[['F',t.franco],['L',t.loco]],v[side+'Del'])+
'<span class="tl">'+esc(t.pay)+'</span>'+seg(side+'Pay',ps.map(function(d){return[d,payName(d)];}),pay);
}
function two(a,b,cls){
var t=T();
return'<div class="two'+(cls?' '+cls:'')+'"><div class="blk a"><h3>'+esc(t.colStp)+'</h3>'+a+'</div><b class="vsb vsmid" aria-hidden="true">'+esc(t.vs)+'</b>'+
'<div class="blk b"><h3>'+esc(t.colCmp)+'</h3>'+b+'</div></div>';
}
function buildSteps(){
var t=T(),v=S.v,ic=['i-pond','i-shrimp','i-tag','i-bag'];
[1,2,3,4].forEach(function(n){$('s'+n+'H').innerHTML='<svg aria-hidden="true"><use href="#'+ic[n-1]+'"/></svg><span><small>'+esc(fill(t.stepOf,{n:n}))+'</small>'+esc(t.steps[n-1])+'</span>';});
$('s1').innerHTML=stepper('acres')+stepper('ponds')+
'<div class="st"><span class="lb">'+esc(t.pondType)+'</span>'+seg('type',[['earthen',t.type.earthen],['hdpe',t.type.hdpe]],v.type)+'</div>'+stepper('months')+'<div id="landBox"></div>';
$('s2').innerHTML=stepper('dens')+stepper('count')+stepper('sr')+stepper('run')+
'<details class="auto" id="docBox"'+(v.doc!=null||v.prep!=null?' open':'')+'><summary><span id="basedOn"></span> <u>'+esc(t.change)+'</u></summary>'+stepper('doc')+stepper('prep')+'</details>';
$('s3').innerHTML=stepper('shrimp')+'<p class="note" id="sh2Line" hidden></p>';
var grow=v.stpCount!=null||v.stpDoc!=null||v.stpSr!=null||v.shrimp2!=null;
$('s4').innerHTML='<div class="vsw">'+vsHead()+two(stepper('stpPrice')+stepper('stpFcr'),stepper('cmpPrice')+stepper('cmpFcr'))+'</div>'+
'<div class="st"><span class="lb">'+esc(t.same)+'</span>'+seg('same',[['1',t.yes],['0',t.no]],v.same?'1':'0')+'</div>'+
'<div id="termsBox"'+(v.same?' hidden':'')+'>'+two(terms('stp'),terms('cmp'),'terms2')+'</div>'+
'<details class="opt" id="growBox"'+(grow?' open':'')+'><summary>'+esc(t.grow)+'</summary>'+stepper('stpCount')+stepper('stpDoc')+stepper('stpSr')+'<div id="w2">'+stepper('shrimp2')+'</div></details>'+
'<details class="opt" id="otherBox"><summary>'+esc(t.other)+'</summary><div class="fg">'+plain('seed')+plain('rate')+'</div>'+
'<div class="vsw"><h3>'+esc(t.perFeed)+'</h3>'+vsHead()+'<div class="pair fg">'+plain('stpDens')+plain('cmpDens')+'</div></div>'+
'<details class="items"><summary>'+esc(t.itemsTitle)+'</summary><p class="note">'+esc(t.itemsHelp)+'</p><div class="fg items-g">'+
F.COST_ITEMS.map(function(k){
return'<div class="st-plain"><label for="i-'+k+'">'+esc(t.items[k])+'</label><span class="inp m"><i class="cur" aria-hidden="true">₹</i><input id="i-'+k+'" data-i="'+k+'" inputmode="decimal" autocomplete="off" placeholder="0" value="'+(v.items[k]?inputStr(v.items[k],2,{money:1}):'')+'"></span></div>';
}).join('')+'</div><p class="pill" id="itemsTotal"></p></details></details>';
if(HOOK.fcrNote&&HOOK.fcrNote[S.lang])$('u-stpFcr').setAttribute('data-note',HOOK.fcrNote[S.lang]);
if(window.STPStepsHook)window.STPStepsHook(window.STPApp);
Object.keys(bad).forEach(function(k){setBad(k,bad[k]);});
fillInputs();
}
function fillInputs(){
var t=T(),v=S.v,w=shared(v);
Object.keys(FIELDS).forEach(function(k){
var el=$('f-'+k);if(!el)return;
if(el!==document.activeElement&&!bad[k]){var x=val(v,k);el.value=x==null?'':inputStr(x,FIELDS[k].dp,FIELDS[k]);}
var u=$('u-'+k);if(u)u.textContent=sub(k)+(u.getAttribute('data-note')?' · '+u.getAttribute('data-note'):'');
});
['shrimp','shrimp2'].forEach(function(k){var lb=document.querySelector('label[for="f-'+k+'"]');if(lb)lb.textContent=lbl(k);});
if($('basedOn'))$('basedOn').textContent=fill(t.basedOn,{type:typeName(v),c:v.count,d:w.doc,p:w.prep});
if($('w2'))$('w2').hidden=w.stpCount===v.count;
var l2=$('sh2Line');
if(l2){l2.hidden=w.stpCount===v.count;l2.textContent=fill(t.shrimp2Line,{c:w.stpCount,p:w.shrimp2!=null?money(w.shrimp2,0):'—'});}
var it=F.costItemsTotal(v.items),runEl=$('f-run');
if(runEl){runEl.disabled=it.total>0;if(it.total>0)runEl.value='—';}
if($('itemsTotal'))$('itemsTotal').textContent=it.total>0?fill(t.itemsOn,{v:money(it.total,0)}):t.itemsOff;
}
function setBad(k,msg){
if(msg)bad[k]=msg;else delete bad[k];
var w=$('w-'+k);if(!w)return;
w.classList.toggle('bad',!!msg);
var e=w.querySelector('.err');
if(!e&&msg){e=document.createElement('small');e.className='err';e.setAttribute('role','alert');w.appendChild(e);}
if(e){e.hidden=!msg;e.textContent=msg||'';}
}
function setAa(){var c=document.documentElement.classList;c.remove('aa1','aa2');if(S.aa)c.add('aa'+S.aa);fitLang();}
function fitLang(){
var b=$('langBtn'),top=b&&b.parentNode,m=$('mini'),steps=[[b,'short'],[m,'tight'],[m,'off']],i;
if(!top||!b.classList)return;
steps.forEach(function(x){if(x[0])x[0].classList.remove(x[1]);});
for(i=0;i<3&&top.scrollWidth>top.clientWidth;i++)if(steps[i][0])steps[i][0].classList.add(steps[i][1]);
}
function buildStatic(){
var t=T();
document.documentElement.lang=t.locale;
setAa();
$('langBtn').innerHTML=langBtnHtml(S.lang);$('langBtn').setAttribute('aria-label',langLabel(S.lang,t));$('langBtn').title=t.langBtn;fitLang();
$('aaBtn').setAttribute('aria-label',t.aa);$('aaBtn').title=t.aa;
$('exFlag').textContent=t.exFlag;$('exH').textContent=t.exTitle;$('startBtn').textContent=t.start;
$('ceilH').textContent=t.ceilTitle;$('edu').textContent=t.edu;
$('cmpH').textContent=t.sideH;$('kpiH').textContent=t.growthH;$('stressH').textContent=t.stressTitle;
$('stressSeg').innerHTML=[['sr',t.stressSr],['price',t.stressPrice],['both',t.stressBoth]].map(function(x){
return'<button type="button" data-s="'+x[0]+'" aria-pressed="'+(S.stress===x[0])+'">'+esc(x[1])+'</button>';
}).join('');
$('methodH').textContent=t.methodTitle;$('teamBtn').textContent=t.teamBtn;$('miniL').textContent=t.miniLbl;
$('disc').textContent=t.disclaimer;
$('tipX').textContent=t.close;$('busyTxt').textContent=t.busy;$('staleTxt').textContent=t.stale;$('recalcBtn').textContent=t.calc;
$('warnH').textContent=t.warnH;$('warnChange').textContent=t.warnChange;$('warnGo').textContent=t.warnGo;
$('toolsH').textContent=t.toolsH;
$('toolList').innerHTML=TOOLS.map(function(k){return'<button type="button" class="btn tool" data-tool="'+k+'">'+esc(t.tools[k])+'</button>';}).join('');
[['waBtn','waFull'],['imgBtn','imgFull'],['pdfBtn','pdfFull'],['docBtn','docFull'],['editBtn'],['toolsBtn']].forEach(function(x){
var b=$(x[0]);b.lastChild.textContent=t[x[0]];if(x[1]){b.setAttribute('aria-label',t[x[0]]+' · '+t[x[1]]);b.title=t[x[1]];}
});
buildSteps();
}
function show(vw,n){
view=vw;if(n)step=n;
$('vIntro').hidden=vw!=='intro';$('vFlow').hidden=vw!=='flow';$('vResult').hidden=vw!=='result';
$('bar').hidden=vw!=='flow';
document.body.setAttribute('data-view',vw);
if(vw==='flow')flowNav();
if(vw==='intro')drawIntro();
if(vw==='result')drawResult();
if(window.STPAfterRender)window.STPAfterRender(last,S);
if(window.STPInfo)window.STPInfo.draw();
}
function flowNav(){
var t=T();
[1,2,3,4].forEach(function(n){$('step'+n).hidden=n!==step;});
$('chips').innerHTML=[1,2,3,4].map(function(n){
return'<button type="button" class="chip" data-step="'+n+'"'+(n===step?' aria-current="step"':' aria-label="'+esc(n+' '+t.steps[n-1])+'"')+'><b>'+n+'</b>'+(n===step?' '+esc(t.steps[n-1]):'')+'</button>';
}).join('')+(S.calc?'<button type="button" class="chip res" data-go="result">'+esc(t.toResult)+'</button>':'');
$('backBtn').lastChild.textContent=t.back;
$('nextBtn').lastChild.textContent=step<4?t.next:t.calc;
}
function go(n,focusId){
show('flow',n);
window.scrollTo(0,0);
var el=focusId?$(focusId):$('s'+n+'H');
if(!el)return;
if(!focusId)el.setAttribute('tabindex','-1');
var dt=el.closest&&el.closest('details');if(dt){dt.open=true;dt=dt.parentNode.closest&&dt.parentNode.closest('details');if(dt)dt.open=true;}
el.focus();
}
function drawIntro(){
var t=T(),x=compute(EXAMPLE),s=x.r.stp,v=EXAMPLE;
$('exCard').className='card hero ex is-'+s.light;
$('exLight').textContent=t.light[s.light];
bigNum($('exBig'),s.opCropFarm);
$('exSub').textContent=fill(t.resSub,{n:v.ponds,p:pct(s.opPct)});
$('exSay').textContent=sayText(x.r);
$('exLines').innerHTML=lines(x,v).map(function(l){return'<li>'+esc(l)+'</li>';}).join('');
$('exAsm').textContent=fill(t.exLine,{a:acresTxt(v.acres),n:v.ponds,type:typeName(v),c:v.count,p:money(v.shrimp,0),sp:money(v.stpPrice,0),sf:num(v.stpFcr,2),cp:money(v.cmpPrice,0),cf:num(v.cmpFcr,2)});
$('doesBox').innerHTML='<h2>'+esc(t.doesH)+'</h2><ul>'+t.does.map(function(d,i){
return'<li><svg aria-hidden="true"><use href="#'+['i-bag','i-shrimp','i-tag'][i]+'"/></svg>'+esc(d)+'</li>';}).join('')+'</ul>';
}
function bigNum(el,v){var m=/^(.*\d)( \D+)$/.exec(moneyBig(v));el.innerHTML=m?esc(m[1])+'<small>'+esc(m[2])+'</small>':esc(moneyBig(v));}
var SAME=1000;
function sayText(r){
var t=T(),d=r.diffOpCropFarm,x=F.showFcrEven(r.fcrEven),none=!(x>0&&isFinite(x));
var b=none?t.evenNone:fill(d<0&&Math.abs(d)>=SAME?t.evenLose:t.evenWin,{x:num(x,2)});
var h=!none&&window.STPPriceHook?window.STPPriceHook(r):null;
if(h&&h.tail)b=b.replace(/\.$/,'')+h.tail+'.';
var s=Math.abs(d)<SAME?t.cmpSame+' '+b:fill(d>0?t.cmpWin:t.cmpLose,{d:moneyBig(Math.abs(d))})+' '+b;
return h&&h.say?s+' '+h.say:s;
}
function yearText(x,v){var s=x.r.stp;return fill(T().year,{v:s.crops>0?moneyBig(s.opYearFarm):'—',cs:s.crops,m:v.months,cc:x.r.cmp.crops});}
function noteText(x){var n=x.r.stp.cropNote;return n?fill(T().note[n.kind],{d:n.days}):'';}
function lowFarm(x){var e=x.e;return F.farmLens(e.farm,Object.assign({},e.stp,{sr:e.stp.sr*0.85})).opCropFarm;}
function holdsText(r){
var t=T(),fx=F.showFcrEven(r.fcrEven),sx=F.showSrEven(r.srEven);
if(!(fx>0&&isFinite(fx)&&sx>0&&sx<=100))return t.holdsNone;
return fill(r.diffOpCropFarm>-SAME?t.holds:t.holdsLose,{x:num(fx,2),y:num(sx,1)});
}
function lines(x,v){
var n=noteText(x);
return[yearText(x,v)].concat(n?[n]:[],[fill(T().low,{v:moneyBig(lowFarm(x))}),holdsText(x.r)]);
}
function termsDiffer(v){return!v.same&&(v.stpDel!==v.cmpDel||v.stpPay!==v.cmpPay);}
function termsTxt(v,side){var t=T();return(v[side+'Del']==='L'?t.loco:t.franco)+' · '+payName(v[side+'Pay']);}
function stale(){return!!S.calc&&JSON.stringify(S.calc.v)!==JSON.stringify(S.v);}
function drawResult(){
if(!S.calc){show('intro');return;}
var t=T(),v=S.calc.v,x=compute(v),r=x.r,s=r.stp,c=r.cmp,st=stale();
last=r;
$('hero').className='card hero is-'+s.light+(st?' is-stale':'');
$('staleBar').hidden=!st;
$('resH').textContent=t.resH;
$('resWhen').textContent=fill(t.calcOn,{d:dmy(S.calc.date)});
$('lightName').textContent=t.light[s.light];
bigNum($('bigPct'),s.opCropFarm);
$('resSub').textContent=fill(t.resSub,{n:v.ponds,p:pct(s.opPct)});
$('say').textContent=sayText(r);
$('opHigh').textContent=opHigh(s);$('opHigh').hidden=!opHigh(s);
var tn=$('termsNote');tn.hidden=!termsDiffer(v);
tn.textContent=termsDiffer(v)?fill(t.notFair,{a:termsTxt(v,'stp'),b:termsTxt(v,'cmp')}):'';
var n=noteText(x);
$('resLines').innerHTML=lines(x,v).map(function(l,i){return'<li'+(i===1&&n?' class="cn"':'')+'>'+esc(l)+'</li>';}).join('');
$('holdLine').textContent=t.hold;
$('mini').className='mini is-'+s.light+($('mini').classList.contains('show')?' show':'');
$('miniPct').textContent=moneyBig(s.opCropFarm);fitLang();
if(window.STPDetails)window.STPDetails.draw(x,v);
if(window.STPFeedCash&&$('fcCard'))window.STPFeedCash.draw();
if(window.STPHarvest&&window.STPHarvest.draw)window.STPHarvest.draw();
}
var ORDER=['acres','ponds','months','dens','count','sr','run','doc','prep','shrimp','stpPrice','stpFcr','cmpPrice','cmpFcr','stpCount','stpDoc','stpSr','shrimp2','seed','rate','stpDens','cmpDens'];
function areaMsg(v){var p=v.acres/v.ponds;return p<0.02||p>100?fill(T().areaBad,{v:num(p,2)}):'';}
function firstBad(){
if(areaMsg(S.v))setBad('acres',areaMsg(S.v));
if(S.v.shrimp==null)setBad('shrimp',T().need);
if(window.STPCheckHook){var h=window.STPCheckHook(S.v);if(h)return h;}
for(var i=0;i<ORDER.length;i++)if(bad[ORDER[i]])return ORDER[i];
return null;
}
function warnings(v,tag){
var t=T(),out=[],ex=EX_KEYS.filter(function(k){return tagOf(k,v,tag)==='example';}),w=shared(v),x=compute(v);
if(ex.length)out.push([fill(t.warnEx,{l:ex.map(function(k){return t.exNames[k];}).join(', ')}),ex[0]]);
if(w.stpCount!==v.count&&w.shrimp2===v.shrimp)out.push([fill(t.warnSize,{a:w.stpCount,b:v.count,p:money(v.shrimp,0)}),'shrimp2']);
var fit=[x.r.stp,x.r.cmp].filter(function(s){return s.crops===0;})[0];
if(fit)out.push([fill(t.warnFit,{c:fit.cycle,m:v.months}),fit===x.r.stp&&w.stpDoc!==w.doc?'stpDoc':'doc']);
var au=F.runAcreDayAuto(w.type,v.dens,v.cmpPrice,v.cmpFcr,v.seed);
if(v.run!=null&&(v.run<au/2||v.run>au*2))out.push([fill(t.warnRun,{v:num(v.run),d:num(v.dens,v.dens%1?1:0),a:num(Math.round(au/100)*100)}),'run']);
return out;
}
var warnTo=null;
function calculate(){
var k=firstBad();
if(k){go(FIELDS[k]?FIELDS[k].s:1,'f-'+k);return;}
var ws=warnings(S.v,S.tag);
if(ws.length){
warnTo=ws[0][1];
$('warnList').innerHTML=ws.map(function(w){return'<li>'+esc(w[0])+'</li>';}).join('');
$('warn').hidden=false;$('warnGo').focus();
return;
}
run();
}
function run(){
$('warn').hidden=true;$('busy').hidden=false;
setTimeout(function(){
S.calc={v:clone(S.v),tag:clone(S.tag),date:today()};
syncD();save();
$('busy').hidden=true;
show('result');window.scrollTo(0,0);$('resH').focus();
},window.STP_TEST_FAST?0:2000);
}
function mark(k){S.tag[k]='yours';}
function changed(){save();fillInputs();if(view==='result')drawResult();}
function setField(k,v){
var f=FIELDS[k];
if(!okNum(v,f.lim)){setBad(k,fill(T().bad,{a:num(f.lim[0],f.dp),b:num(f.lim[1],f.dp)}));return false;}
S.v[k]=f.int?Math.round(v):v;mark(k);setBad(k,false);
if(k==='acres'||k==='ponds')setBad('acres',areaMsg(S.v));
changed();return true;
}
function bump(k,dir){
var f=FIELDS[k],cur=val(S.v,k),v;
if(cur==null)v=EXAMPLE[k]!=null?EXAMPLE[k]:f.lim[0];
else v=f.cnt?F.countStep(cur,dir):Number((cur+dir*f.step).toFixed(4));
v=Math.min(f.lim[1],Math.max(f.lim[0],v));
setBad(k,false);S.v[k]=v;mark(k);
var el=$('f-'+k);if(el)el.value=inputStr(v,f.dp,f);
if(k==='acres'||k==='ponds')setBad('acres',areaMsg(S.v));
changed();
}
function onInput(e){
var el=e.target,k=el.getAttribute('data-k');
if(k&&FIELDS[k]){
if(String(el.value).trim()===''&&(FIELDS[k].auto||k==='shrimp')){S.v[k]=null;delete S.tag[k];setBad(k,false);changed();return;}
setField(k,parseNum(el.value,FIELDS[k]));return;
}
var ik=el.getAttribute('data-i');
if(ik){
var iv=el.value.trim()===''?0:parseNum(el.value,{money:1}),iok=okNum(iv,[0,1e10]);
el.classList.toggle('bad-in',!iok);
if(iok){if(iv>0)S.v.items[ik]=iv;else delete S.v.items[ik];mark('items');changed();}
}
}
function onChange(e){
var el=e.target,k=el.getAttribute('data-k');
if(k&&FIELDS[k]&&!bad[k]){var x=val(S.v,k);el.value=x==null?'':inputStr(x,FIELDS[k].dp,FIELDS[k]);}
}
var holdT=null,holdI=null,held=false;
function stopHold(){clearTimeout(holdT);clearInterval(holdI);holdT=holdI=null;}
function onDown(e){
var b=e.target.closest&&e.target.closest('.pm');if(!b)return;
held=false;stopHold();
holdT=setTimeout(function(){held=true;holdI=setInterval(function(){bump(b.getAttribute('data-k'),+b.getAttribute('data-d'));},110);},450);
}
function option(name,value){
var v=S.v;
if(name==='type'){if(v.type===value)return;v.type=value;v.doc=v.prep=v.stpDoc=null;['doc','prep','stpDoc'].forEach(function(k){delete S.tag[k];});}
else if(name==='same'){v.same=value==='1';$('termsBox').hidden=v.same;}
else if(/Del$/.test(name))v[name]=value==='L'?'L':'F';
else if(/Pay$/.test(name))v[name]=+value;
mark(name);
Array.prototype.forEach.call(document.querySelectorAll('[data-o="'+name+'"]'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-val')===String(value)));});
changed();
}
function onClick(e){
var el=e.target.closest?e.target.closest('button'):null;if(!el)return;
if(el.classList.contains('pm')){stopHold();if(!held)bump(el.getAttribute('data-k'),+el.getAttribute('data-d'));held=false;return;}
if(el.classList.contains('term')){e.preventDefault();showTip(el.getAttribute('data-k'));return;}
if(el.hasAttribute('data-o')){option(el.getAttribute('data-o'),el.getAttribute('data-val'));return;}
if(el.hasAttribute('data-step')){go(+el.getAttribute('data-step'));return;}
if(el.hasAttribute('data-go')){show('result');window.scrollTo(0,0);return;}
if(el.hasAttribute('data-tool')){tool(el.getAttribute('data-tool'));return;}
switch(el.id){
case'startBtn':case'editBtn':go(1);return;
case'nextBtn':if(step<4)go(step+1);else calculate();return;
case'backBtn':if(step>1)go(step-1);else{show(S.calc?'result':'intro');window.scrollTo(0,0);}return;
case'recalcBtn':calculate();return;
case'warnGo':run();return;
case'warnChange':$('warn').hidden=true;go(FIELDS[warnTo].s,'f-'+warnTo);return;
case'toolsBtn':var tb=$('tools');tb.hidden=!tb.hidden;el.setAttribute('aria-expanded',String(!tb.hidden));if(!tb.hidden&&tb.scrollIntoView)tb.scrollIntoView({behavior:'smooth',block:'start'});return;
case'langBtn':lazy(['info/ui.js'],'STPInfo');return;
case'aaBtn':S.aa=(S.aa+1)%3;setAa();save();return;
case'tipX':$('tip').hidden=true;return;
case'waBtn':SH.whatsapp(shareText());return;
case'pdfBtn':case'docBtn':report(el.id==='pdfBtn'?'pdf':'docx');return;
case'teamBtn':lazy(['team/ui.js'],'STPTeam');return;
case'imgBtn':image();return;
}
}
function imageModel(){return window.STPShareImage.model(window.STPApp);}
function image(){
var make=function(){window.STPShareImage.saveImage(imageModel(),'stp-feed-value-estimate.png',function(ok){if(ok)toast(T().imgDone);});};
if(window.STPShareImage){make();return;}
$('busy').hidden=false;
script('share/image.js',function(){$('busy').hidden=true;make();},function(){$('busy').hidden=true;toast(loadErr('share/image.js',T().netErr));});
}
function report(fmt){
var fm=window.STPReportFormats||['pdf','docx'];
lazy(['report/core.js'],'STPReport',0,function(){window.STPReport.open(window.STPApp,{format:fmt,formats:fm});});
}
var TOOLS=['fc','hv'];
var TOOL_FILES={fc:[['engine/feedPlan.js','engine/cashPlan.js','engine/feed-leaflet.js','feedcash/ui.js'],'STPFeedCash','fcCard'],
hv:[['engine/harvestTiming.js','harvest/ui.js'],'STPHarvest','hvCard']};
function tool(k){
var x=TOOL_FILES[k];if(!x)return;
lazy(x[0],x[1],0,function(){
window[x[1]].open(window.STPApp);
Object.keys(TOOL_FILES).forEach(function(q){var el=$(TOOL_FILES[q][2]);if(el)el.hidden=q!==k;});
});
}
function loadErr(file,netText){return location.protocol==='file:'?T().repErrFile.replace('{f}',file):netText;}
function lazy(files,g,quiet,then){
var done=function(){if(then)then();else if(!quiet)window[g].open(window.STPApp);};
withMore(S.lang,function(){withCss(function(){
if(window[g]){done();return;}
(function next(i){
script(files[i],function(){if(i+1<files.length)next(i+1);else done();},function(){if(!quiet)toast(loadErr(files[i],files[i].indexOf('report/')===0?T().repErr:T().netErr));});
})(0);
});});
}
var CSSQ=document.querySelector('link[href="more.css"]')?1:0;
function withCss(then){
if(CSSQ===1){then();return;}
if(CSSQ){CSSQ.push(then);return;}
CSSQ=[then];
var l=document.createElement('link'),end=function(ok){var q=CSSQ;CSSQ=ok?1:0;if(!ok)l.remove();q.forEach(function(f){f();});};
l.rel='stylesheet';l.href='more.css';l.onload=function(){end(1);};l.onerror=function(){end(0);};
document.head.appendChild(l);
}
function script(src,ok,bad){
var sc=document.createElement('script');sc.src=src;
sc.onload=ok;sc.onerror=function(){sc.remove();if(bad)bad();};
document.head.appendChild(sc);
}
var MORE={};
function withMore(l,then){
if(l==='en'||MORE[l]||(TX[l]&&TX[l].more)){then();return;}
MORE[l]=1;script('i18n/'+l+'-more.js',then,then);
}
function showTip(k){
var x=T().terms[k];if(!x)return;
$('tipH').textContent=x[0];$('tipP').textContent=x[1];$('tip').hidden=false;$('tipX').focus();
}
var toastT;
var LANG_SHORT=[['en','EN'],['hi','हि'],['te','తె']];
function langLabel(lang,t){return LANG_SHORT.map(function(x){return x[1];}).join(' · ')+' · '+t.langBtn;}
function langBtnHtml(lang){
return LANG_SHORT.map(function(x){return'<span lang="'+x[0]+'"'+(x[0]===lang?' class="on"':'')+'>'+x[1]+'</span>';}).join('<i aria-hidden="true"> · </i>');
}
function toast(msg){var el=$('toast');el.textContent=msg;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){el.hidden=true;},2200);}
function rebuild(){save();buildStatic();show(view);}
function setLang(l){
l=langOf(l);
if(l==='en'||TX[l]){withMore(l,function(){S.lang=l;rebuild();});return;}
script('i18n/'+l+'.js',function(){setLang(l);},function(){toast(loadErr('i18n/'+l+'.js',T().netErr));});
}
function calcOrEx(){return S.calc||{v:EXAMPLE,tag:{},date:today()};}
function opHigh(s){return s.opPct>F.OP_RARE?T().opHigh:'';}
function exMarked(c){return EX_KEYS.some(function(k){return tagOf(k,c.v,c.tag)==='example';});}
function priceTxt(v){
var L=T().share,w=shared(v);
return fill(L.price,{p:money(v.shrimp,0),c:v.count})+(w.stpCount!==v.count?' · STP: '+fill(L.price,{p:money(w.shrimp2,0),c:w.stpCount}):'');
}
function pondsTxt(v){return fill(T().share.ponds,{a:acresTxt(v.acres),n:v.ponds,type:typeName(v),m:v.months});}
function rangeTxt(x){return fill(T().share.range,{r:moneyRange(lowFarm(x),x.r.stp.opCropFarm)});}
function shareText(){
var t=T(),c=calcOrEx(),v=c.v,x=compute(v),L2=t.share;
return[t.estimate,pondsTxt(v),rangeTxt(x),sayText(x.r),holdsText(x.r),yearText(x,v),priceTxt(v),
fill(L2.feeds,{sp:money(v.stpPrice,2),sf:num(v.stpFcr,2),cp:money(v.cmpPrice,2),cf:num(v.cmpFcr,2)})]
.concat(exMarked(c)?[L2.ex]:[],[fill(L2.date,{d:dmy(c.date)})],linkBase()?[L2.open+' '+shareLink()]:[]).join('\n');
}
function start(){
load();syncD();
var go0=function(){
buildStatic();show(view);
lazy(['info/ui.js'],'STPInfo',1);
lazy(['result/details.js'],'STPDetails',1);
try{if(JSON.parse(localStorage.getItem('stp-fv-team-v1')))withCss(function(){var tm=document.createElement('script');tm.src='team/ui.js';document.head.appendChild(tm);});}catch(e){}
document.documentElement.classList.add('ready');
document.addEventListener('input',onInput);
document.addEventListener('change',onChange);
document.addEventListener('click',onClick);
document.addEventListener('pointerdown',onDown);
['pointerup','pointerleave','pointercancel'].forEach(function(ev){document.addEventListener(ev,function(){if(holdI||holdT)stopHold();});});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){$('tip').hidden=true;$('warn').hidden=true;}});
window.addEventListener('resize',fitLang);
if('IntersectionObserver'in window){
new IntersectionObserver(function(en){$('mini').classList.toggle('show',view==='result'&&!en[0].isIntersecting);fitLang();}).observe($('bigPct'));
}
};
if(S.lang!=='en'&&!TX[S.lang])script('i18n/'+S.lang+'.js',go0,function(){S.lang='en';go0();});
else go0();
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){
window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
navigator.serviceWorker.addEventListener('controllerchange',function(){
[].forEach.call(document.scripts,function(s){var u=s.src;if(u&&!u.indexOf(location.origin))caches.match(u).then(function(h){if(!h)fetch(u).catch(function(){});});});
});
}
}
window.STPApp={
rebuild:rebuild,state:function(){return S;},result:function(){return last||compute(S.calc?S.calc.v:EXAMPLE).r;},
farm:function(){return engine(S.calc?S.calc.v:EXAMPLE).farm;},calcOrEx:calcOrEx,inputs:function(){return S.v;},calculated:function(){return S.calc;},
engine:engine,compute:compute,shared:shared,tagOf:tagOf,example:function(){return clone(EXAMPLE);},exMarked:exMarked,
shareLink:shareLink,shareText:shareText,imageModel:imageModel,opHigh:opHigh,
inLang:function(l,f){var k=S.lang;if(l==='en'||TX[l])S.lang=l;try{return f();}finally{S.lang=k;}},
noteText:noteText,hook:function(r,v){return window.STPPriceHook?window.STPPriceHook(r,v):null;},sayText:sayText,holdsText:holdsText,lowFarm:lowFarm,yearText:yearText,
priceTxt:priceTxt,pondsTxt:pondsTxt,rangeTxt:rangeTxt,termsDiffer:termsDiffer,termsTxt:termsTxt,save:save,esc:esc,fill:fill,termBtn:termBtn,
money:money,moneyBig:moneyBig,moneyRange:moneyRange,num:num,pct:pct,text:T,render:function(){syncD();show(view);},build:BUILD,
feedback:typeof FEEDBACK==='object'?FEEDBACK:{to:'',target:'public'},
setLang:setLang,dmy:dmy,today:today,toast:toast,parseNum:parseNum,inputStr:inputStr,fields:FIELDS,langLabel:langLabel,
calculate:calculate,show:show,view:function(){return view;},typeName:typeName,payName:payName,
setInput:function(k,x){S.v[k]=x;mark(k);changed();}
};
start();
})();
