(function(){
'use strict';
var TEXT={
en:{
method:[
'Harvest (kg) = PL stocked × survival × harvest size. Sales = harvest × shrimp price.',
'Running cost = seed + running cost per area per day × area × days of culture.',
'Profit (OP) = sales − running cost − feed cost. Profit share = profit ÷ sales.',
'Feed price ceiling = (sales × (1 − target) − running cost) ÷ feed kg, for 20% and 12%.',
'Growth per day (ADG) = harvest size ÷ days of culture. Shrimp per hectare per day = harvest ÷ area ÷ days of culture.',
'Credit value = price × interest per 30 days × credit days ÷ 30. Comparisons use the price after credit value.'
],
asm:'Not yet counted: transport of feed to the farm when the price is ex-factory, GST on feed, seed and harvest services, the farmer\'s own credit cost, and income from a partial harvest.',
glossH:'Terms used here',
gloss:[
['SR','Survival rate: shrimp alive at harvest ÷ PL stocked, in %. 80% = 80 of every 100 PL are harvested.'],
['DOC','Days of culture, counted from stocking: DOC 1 = the day the PL go into the pond.'],
['ABW · count','ABW = average body weight of one shrimp in grams. Count = shrimp per kg = 1000 ÷ ABW, so 25 g = 40 count.'],
['FCR','Feed conversion ratio = kg feed used ÷ kg shrimp harvested. Lower is better.'],
['lakh','1 lakh = 1,00,000 (one hundred thousand); 100 lakh = 1 crore. ₹1 lakh = ₹1,00,000.']
],
privacy:'Your numbers are kept only on this device and never sent to a server. On a shared or lost phone, delete them here.',
wipe:'Delete all data on this device',
wipeAsk:'Delete all numbers saved on this device? The page then starts again with the sample numbers.',
ver:'STP Feed Value v{v} · build {d} ({a})',buildOld:'ask for the latest version',
today:'today',day1:'1 day ago',days:'{n} days ago',
priceAge:'Price list: {a}',priceOld:'check today\'s prices',
langH:'Language · भाषा · భాష',close:'Close',
fb:{
title:'Feedback (beta)',useful:'Was this useful?',yes:'Yes',no:'No',missing:'What is missing?',
chips:{lang:'More languages',region:'My region\'s numbers',easy:'Easier screens',other:'Other'},
note:'Anything else? (optional)',max:'At most {n} characters.',nums:'Include my numbers',
numsHelp:'Adds your ponds and the profit range. Never your name or phone number.',send:'Send by WhatsApp'
}
}
};
var BETA='Beta';
var FB_MAX=500,FB={useful:'',missing:[],note:'',nums:false,open:false};
function fbMessage(o,a){
var B=a.build||{},E=TEXT.en.fb,fb=a.feedback||{};
var head=['STP Feed Value feedback (beta)','v'+B.v,'build '+(a.dmy?a.dmy(B.date):B.date),fb.target||'public','lang '+String(a.state().lang).toUpperCase(),
'Useful: '+(o.useful==='yes'?'Yes':o.useful==='no'?'No':'-'),
'Missing: '+(o.missing.length?o.missing.map(function(k){return E.chips[k];}).join(', '):'-'),
'Note: '+(String(o.note||'').trim().slice(0,FB_MAX)||'-'),fbContext(a)].join(' · ');
return o.nums?head+'\n'+numbersLine(a):head;
}
function fbContext(a,ua,app1){
var n=window.navigator||{},u=String(ua===undefined?n.userAgent||'':ua);
if(app1===undefined)app1=!!((window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||n.standalone);
var os=/Android/.test(u)?'Android':/iPhone/.test(u)?'iPhone':/iPad/.test(u)?'iPad':/Windows/.test(u)?'Windows':/Macintosh|Mac OS X/.test(u)?'Mac':'other';
var br=/SamsungBrowser/.test(u)?'Samsung':/Edg(A|iOS)?\//.test(u)?'Edge':/Firefox|FxiOS/.test(u)?'Firefox':/CriOS|Chrome\//.test(u)?'Chrome':/Safari/.test(u)?'Safari':'other';
return'Screen: '+a.view()+' · Device: '+os+' '+br+' · Mode: '+(app1?'app':'browser');
}
function numbersLine(a){
var S=a.state(),keep=S.lang;S.lang='en';
try{var c=a.calcOrEx();return a.pondsTxt(c.v)+' · '+a.rangeTxt(a.compute(c.v));}finally{S.lang=keep;}
}
function drawFb(t){
var el=$('fbBox'),on=!!(app.feedback&&app.feedback.to)&&['intro','result'].indexOf(app.view())>=0;
if(!el&&on){el=document.createElement('details');el.id='fbBox';el.className='card fb';$('foot').parentNode.insertBefore(el,$('foot'));}
drawFbGo(t);
if(!el)return;
el.hidden=!on;if(!on){el.innerHTML='';return;}
var f=t.fb,chip=function(k){return'<button type="button" data-fbm="'+k+'" aria-pressed="'+(FB.missing.indexOf(k)>=0)+'">'+esc(f.chips[k])+'</button>';};
el.open=FB.open;
el.innerHTML='<summary>'+esc(f.title)+'</summary>'+
'<p class="fb-q" id="fbU">'+esc(f.useful)+'</p><div class="fb-yn" role="group" aria-labelledby="fbU">'+
'<button type="button" data-fbu="yes" aria-pressed="'+(FB.useful==='yes')+'">'+esc(f.yes)+'</button>'+
'<button type="button" data-fbu="no" aria-pressed="'+(FB.useful==='no')+'">'+esc(f.no)+'</button></div>'+
'<p class="fb-q" id="fbM">'+esc(f.missing)+'</p><div class="fb-chips" role="group" aria-labelledby="fbM">'+['lang','region','easy','other'].map(chip).join('')+'</div>'+
'<label for="fbNote">'+esc(f.note)+'</label><textarea id="fbNote" maxlength="'+FB_MAX+'" rows="3" aria-describedby="fbMax">'+esc(FB.note)+'</textarea>'+
'<p class="note" id="fbMax">'+esc(fill(f.max,{n:FB_MAX}))+'</p>'+
'<label class="fb-ck"><input type="checkbox" id="fbNums"'+(FB.nums?' checked':'')+'> '+esc(f.nums)+'</label><p class="note">'+esc(f.numsHelp)+'</p>'+
'<button type="button" class="btn go fb-send" id="fbSend">'+esc(f.send)+'</button>';
}
function drawFbGo(t){
var b=$('fbGo'),row=document.querySelector('#vResult .acts2'),on=!!(app.feedback&&app.feedback.to)&&app.view()==='result';
if(!b&&on&&row){b=document.createElement('button');b.type='button';b.className='btn fb-go';b.id='fbGo';row.parentNode.insertBefore(b,row.nextSibling);}
if(!b)return;
b.hidden=!on;b.textContent=t.fb.title;
}
function goFb(){
var el=$('fbBox');if(!el)return;
FB.open=el.open=true;
var top=document.querySelector('.top');
window.scrollTo({top:el.getBoundingClientRect().top+(window.scrollY||0)-(top?top.offsetHeight:0)-8,behavior:'smooth'});
var s=el.querySelector('summary');if(s)s.focus({preventScroll:true});
}
var LANGS=[['en','English'],['hi','हिन्दी (Hindi)'],['te','తెలుగు (Telugu)']];
var DRAFT={
hi:'हिन्दी: अनुवाद अभी draft है, जाँच चल रही है। (Hindi: draft translation, being checked.)',
te:'తెలుగు: అనువాదం ఇంకా draft, తనిఖీ జరుగుతోంది. (Telugu: draft translation, being checked.)'
};
var OLD={price:14,build:30};
var app=null;
var $=function(id){return document.getElementById(id);};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fill(s,v){return String(s).replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined?v[k]:m;});}
function lang(){return app?app.state().lang:'en';}
function T(l){
l=l||lang();
var o={},k,ext=window.STPText&&window.STPText[l]&&window.STPText[l].info,base=TEXT[l]||TEXT.en;
for(k in TEXT.en)o[k]=TEXT.en[k];
if(base!==TEXT.en)for(k in base)o[k]=base[k];
if(ext)for(k in ext)o[k]=ext[k];
return o;
}
function dayNo(iso){var p=String(iso).split(/\D/);return Date.UTC(+p[0],+p[1]-1,+p[2])/864e5;}
function age(iso,limit,todayIso,l){
var t=T(l),now=todayIso||(app?app.today():new Date().toISOString().slice(0,10)),n=Math.round(dayNo(now)-dayNo(iso));
return{days:n,old:n>(limit||OLD.price),text:n<=0?t.today:n===1?t.day1:fill(t.days,{n:n})};
}
function wipe(ask){
if(ask!==false&&!window.confirm(T().wipeAsk))return false;
var ks=[],i,k;
try{for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(k&&k.indexOf('stp-fv-')===0)ks.push(k);}}catch(e){}
ks.forEach(function(x){try{localStorage.removeItem(x);}catch(e){}});
var done=function(){if(done.ran)return;done.ran=1;location.replace(location.pathname+location.search);};
if(window.STPStore&&window.STPStore.drop){window.STPStore.drop().then(done,done);setTimeout(done,2000);}else done();
return true;
}
function open(a){
app=a||app;
var t=T(),cur=lang(),el=$('lgSheet');
if(!el){el=document.createElement('div');el.id='lgSheet';el.className='lg-sheet';document.body.appendChild(el);}
el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','lgH');
el.innerHTML='<div class="lg-in"><h2 id="lgH">'+esc(TEXT.en.langH)+'</h2>'+LANGS.map(function(x){
return'<button type="button" data-lang="'+x[0]+'" lang="'+x[0]+'" aria-pressed="'+(x[0]===cur)+'"'+(DRAFT[x[0]]?' aria-describedby="lgN-'+x[0]+'"':'')+'>'+esc(x[1])+'</button>'+
(DRAFT[x[0]]?'<p class="lg-note" id="lgN-'+x[0]+'" lang="'+x[0]+'">'+esc(DRAFT[x[0]])+'</p>':'');
}).join('')+'<button type="button" class="lg-x" data-lgx="1">'+esc(t.close)+'</button></div>';
el.hidden=false;
var b=el.querySelector('[aria-pressed="true"]');if(b)b.focus();
}
function close(){var el=$('lgSheet');if(el)el.hidden=true;var b=$('langBtn');if(b)b.focus();}
function css(){
if($('infoCss'))return;
var st=document.createElement('style');st.id='infoCss';
st.textContent='.lg-sheet{position:fixed;inset:0;z-index:60;background:rgba(17,24,39,.5);display:flex;align-items:flex-end;justify-content:center}'+
'.lg-sheet[hidden]{display:none}.lg-in{background:#fff;width:100%;max-width:480px;border-radius:18px 18px 0 0;padding:18px 16px calc(20px + env(safe-area-inset-bottom));display:grid;gap:10px}'+
'.lg-in h2{margin:0 0 4px;font-size:1.05rem;color:var(--navy)}.lg-in [data-lang]{font:inherit;font-size:1.15rem;font-weight:700;min-height:54px;padding:10px 16px;text-align:left;border:2px solid var(--navy);border-radius:14px;background:#fff;color:var(--navy)}'+
'.lg-in [aria-pressed="true"]{background:var(--navy);color:#fff}.lg-note{margin:2px 0;font-size:.9rem;color:var(--ink)}'+
'.lg-x{font:inherit;font-weight:700;min-height:48px;border:0;background:none;color:var(--navy);text-decoration:underline}'+
'.asm{border-left:6px solid var(--y);font-size:.95rem;margin:12px 0}.asm p{margin:0}.gl{margin:12px 0}.gl summary{font-weight:800;color:var(--navy);cursor:pointer;min-height:48px;padding:12px 0;box-sizing:border-box}'+
'.gl dl{margin:8px 0 0}.gl dt{font-weight:800;color:var(--navy);margin-top:8px}.gl dd{margin:2px 0 0;font-size:.95rem}'+
'.foot{margin:6px 4px 24px;font-size:.9rem;color:var(--ink)}.foot p{margin:6px 0}.foot .wipe{font:inherit;font-weight:700;min-height:48px;padding:8px 14px;border:2px solid #b3261e;border-radius:14px;background:#fff;color:#b3261e}'+
'.old{color:#b3261e!important;font-weight:700}.age{margin-top:2px}.beta{display:inline-block;margin-left:6px;padding:0 6px;border-radius:6px;background:#fff3c9;color:#5c4300;font-weight:800;font-size:.8rem}'+
'.fb summary{font-weight:800;color:var(--navy);cursor:pointer;min-height:48px;padding:12px 0;box-sizing:border-box}.fb-q{font-weight:700;margin:10px 0 6px}'+
'.fb-yn,.fb-chips{display:flex;flex-wrap:wrap;gap:8px}.fb-yn button,.fb-chips button{font:inherit;font-weight:700;min-height:48px;padding:8px 14px;border:2px solid var(--navy);border-radius:14px;background:#fff;color:var(--navy)}'+
'.fb-yn button{flex:1 1 40%;font-size:1.1rem}.fb [aria-pressed="true"]{background:var(--navy);color:#fff}.fb label{display:block;font-weight:700;margin:12px 0 4px}'+
'.fb textarea{width:100%;box-sizing:border-box;font:inherit;padding:10px;border:2px solid #c9d3e6;border-radius:10px}.fb .fb-ck{display:flex;gap:8px;align-items:center;min-height:48px}'+
'.fb .fb-ck input{width:24px;height:24px}.fb-go{width:100%;min-height:56px;margin-top:8px}.fb-send{width:100%;margin-top:8px}';
document.head.appendChild(st);
}
function draw(){
if(!app||!$('foot'))return;
var t=T(),S=app.state(),B=app.build,G=app.grid||{};
css();
if($('methodList'))$('methodList').innerHTML=t.method.map(function(m){return'<li>'+esc(m)+'</li>';}).join('');
$('infoBox').innerHTML='<section class="card asm" id="asmBox"><p>'+esc(t.asm)+'</p></section>'+
'<details class="card gl" id="glossBox"'+($('glossBox')&&$('glossBox').open?' open':'')+'><summary>'+esc(t.glossH)+'</summary><dl>'+
t.gloss.map(function(g){return'<dt>'+esc(g[0])+'</dt><dd>'+esc(g[1])+'</dd>';}).join('')+'</dl></details>';
var src=$('srcNote'),ag=$('srcAge');
if(src&&!ag){ag=document.createElement('p');ag.id='srcAge';ag.className='note age';src.parentNode.insertBefore(ag,src.nextSibling);}
if(ag){
var pa=G.asOf?age(G.asOf,OLD.price):null;
ag.hidden=!pa||!src.textContent;
ag.className='note age'+(pa&&pa.old?' old':'');
ag.textContent=pa?fill(t.priceAge,{a:pa.text})+(pa.old?' · '+t.priceOld:''):'';
}
var h='<p>'+esc(t.privacy)+'</p><p><button type="button" class="wipe" data-wipe="1">'+esc(t.wipe)+'</button></p>';
if(B&&typeof B==='object'&&B.date){
var ba=age(B.date,OLD.build);
h+='<p class="ver'+(ba.old?' old':'')+'" id="verLine">'+esc(fill(t.ver,{v:B.v,d:app.dmy(B.date),a:ba.text})+(ba.old?' · '+t.buildOld:''))+' · <span class="beta">'+BETA+'</span></p>';
}
var L=window.STPText&&window.STPText[S.lang];
if(L&&L.draft&&DRAFT[S.lang])h+='<p class="lg-note" lang="'+S.lang+'">'+esc(DRAFT[S.lang])+'</p>';
$('foot').innerHTML=h;
drawFb(t);
}
function onClick(e){
var el=e.target.closest?e.target.closest('button'):null;if(!el)return;
if(el.hasAttribute('data-wipe')){wipe();return;}
if(el.hasAttribute('data-fbu')){var u=el.getAttribute('data-fbu');FB.useful=FB.useful===u?'':u;drawFb(T());return;}
if(el.hasAttribute('data-fbm')){var m=el.getAttribute('data-fbm'),i=FB.missing.indexOf(m);if(i>=0)FB.missing.splice(i,1);else FB.missing.push(m);drawFb(T());return;}
if(el.id==='fbGo'){goFb();return;}
if(el.id==='fbSend'){window.STPShare.whatsapp(fbMessage(FB,app),app.feedback.to);return;}
if(el.hasAttribute('data-lang')){var l=el.getAttribute('data-lang');close();if(l!==lang())app.setLang(l);return;}
if(el.hasAttribute('data-lgx'))close();
}
function onKey(e){var el=$('lgSheet');if(e.key==='Escape'&&el&&!el.hidden)close();}
function onSheet(e){if(e.target&&e.target.id==='lgSheet')close();}
function onFbInput(e){
if(!e.target)return;
if(e.target.id==='fbNote')FB.note=String(e.target.value).slice(0,FB_MAX);
else if(e.target.id==='fbNums')FB.nums=!!e.target.checked;
}
function onFbToggle(e){if(e.target&&e.target.id==='fbBox')FB.open=e.target.open;}
app=window.STPApp||null;
document.addEventListener('input',onFbInput);
document.addEventListener('change',onFbInput);
document.addEventListener('toggle',onFbToggle,true);
document.addEventListener('click',onClick);
document.addEventListener('click',onSheet);
document.addEventListener('keydown',onKey);
window.STPInfo={open:open,draw:draw,wipe:wipe,age:age,TEXT:TEXT,text:T,OLD:OLD,LANGS:LANGS,DRAFT:DRAFT,fbMessage:fbMessage,fbContext:fbContext,FB:FB,FB_MAX:FB_MAX,BETA:BETA};
if(app)app.render();
})();
