(function(){
'use strict';
var FLAG='stp-fv-team-v1',SALES='stp-fv-sales-v1',PRESETS='stp-fv-presets-v1';
var TX={
en:{
chip:'STP team',title:'STP team mode',on:'Team mode on this device',onNote:'A display switch for STP sales and technical staff. It holds no company figures.',
prof:'Your details (for reports)',name:'Name',role:'Role',roles:{'':'—',sales:'Sales',tech:'Technical Support'},phone:'Phone',area:'Area',saved:'Saved on this device.',
pre:'Area presets',preNote:'Your own sample numbers for an area (prices, density, pond size…), saved from the calculator as it is now. They are examples typed by the team, not STP data.',
preName:'Preset name',preSave:'Save current numbers as preset',preApply:'Use',preDel:'Delete',preNone:'No presets yet.',preExp:'Export presets (file)',preImp:'Import presets (file)',
preImported:'{n} preset(s) imported.',preBad:'This file is not an STP preset file.',preAsk:'Replace the calculator numbers with preset "{p}"?',
guide:'Discussion guide',ask:'Ask the farmer',qs:['Pond size and number of ponds; stocking density (PL per m²).','Feed today: brand, price on the bill, credit days, FCR of the last crops.',
'Survival and harvest size (count) of the last crops; days of culture.','Shrimp price received at that size; who buys and how it is graded.','Other costs per crop: seed, power, labour, treatments.',
'What went wrong in a bad crop (disease, weather, water)?'],
say:'Current comparison in words',sayNote:'From the numbers in the calculator now. Check them with the farmer first.',close:'Close',off:'Switch team mode off'
}
};
var app=null;
function T(){return TX.en;}
function esc(s){return String(s===undefined||s===null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function get(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v===null?d:v;}catch(e){return d;}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function $(id){return document.getElementById(id);}
function b64u(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function css(){
if($('tmCss'))return;
var st=document.createElement('style');st.id='tmCss';
st.textContent='.tmchip{position:fixed;right:12px;bottom:84px;z-index:40;border:2px solid var(--navy,#183777);background:#fff;color:var(--navy,#183777);font-weight:800;border-radius:20px;min-height:44px;padding:0 14px;box-shadow:0 2px 8px rgba(0,0,0,.15)}'+
'.tmb{position:fixed;inset:0;background:rgba(10,20,40,.45);z-index:60;overflow:auto;padding:12px}.tm{background:#fff;max-width:640px;margin:0 auto;border-radius:16px;padding:16px}'+
'.tm h2{margin:0 0 6px}.tm h3{margin:16px 0 6px;color:var(--navy,#183777)}.tm label{display:block;font-weight:700;margin:8px 0 4px}.tm input[type=text],.tm input[type=tel],.tm select{width:100%;min-height:48px;border:2px solid var(--line,#d5dbe6);border-radius:12px;padding:0 10px;font-size:1.05rem;box-sizing:border-box}'+
'.tm .on{display:flex;gap:10px;align-items:center;min-height:48px}.tm .on input{width:22px;height:22px}.tm ul.pl{list-style:none;padding:0;margin:6px 0}.tm ul.pl li{display:flex;gap:8px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line,#d5dbe6);padding:6px 0}'+
'.tm .say{background:var(--soft,#f2f5fa);border-radius:12px;padding:10px 12px;white-space:pre-wrap}.tm .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tm .st{min-height:1.2em;color:#14532d;font-weight:700}';
document.head.appendChild(st);
}
function chip(show){
var c=$('tmChip');
if(!show){if(c)c.remove();return;}
if(!c){c=document.createElement('button');c.type='button';c.id='tmChip';c.className='tmchip';c.addEventListener('click',function(){open(app);});document.body.appendChild(c);}
c.textContent=T().chip;
}
function presets(){var p=get(PRESETS,[]);return Array.isArray(p)?p:[];}
function presetList(){
var t=T(),p=presets();
return p.length?'<ul class="pl">'+p.map(function(x,i){return'<li><span>'+esc(x.name)+'</span><span><button type="button" class="btn" data-tmuse="'+i+'">'+esc(t.preApply)+'</button> <button type="button" class="lnk" data-tmdel="'+i+'">'+esc(t.preDel)+'</button></span></li>';}).join('')+'</ul>':'<p class="note">'+esc(t.preNone)+'</p>';
}
function open(a){
app=a||app||window.STPApp;css();
var t=T(),s=get(SALES,{}),b=$('tmBack'),I=window.STPInfo?window.STPInfo.text():null;
if(b)b.remove();
b=document.createElement('div');b.className='tmb';b.id='tmBack';
b.innerHTML='<div class="tm" role="dialog" aria-modal="true" aria-labelledby="tmH"><h2 id="tmH" tabindex="-1">'+esc(t.title)+'</h2>'+
'<label class="on"><input type="checkbox" id="tmOn"'+(get(FLAG,false)?' checked':'')+'> '+esc(t.on)+'</label><p class="note">'+esc(t.onNote)+'</p>'+
'<h3>'+esc(t.prof)+'</h3><label for="tmName">'+esc(t.name)+'</label><input type="text" id="tmName" maxlength="60" autocomplete="name" value="'+esc(s.name||'')+'">'+
'<label for="tmRole">'+esc(t.role)+'</label><select id="tmRole">'+['','sales','tech'].map(function(k){return'<option value="'+k+'"'+((s.role||'')===k?' selected':'')+'>'+esc(t.roles[k])+'</option>';}).join('')+'</select>'+
'<label for="tmPhone">'+esc(t.phone)+'</label><input type="tel" id="tmPhone" maxlength="30" autocomplete="tel" value="'+esc(s.phone||'')+'">'+
'<label for="tmArea">'+esc(t.area)+'</label><input type="text" id="tmArea" maxlength="60" value="'+esc(s.area||'')+'"><p class="st" id="tmSt" role="status" aria-live="polite"></p>'+
'<h3>'+esc(t.pre)+'</h3><p class="note">'+esc(t.preNote)+'</p><div id="tmList">'+presetList()+'</div>'+
'<label for="tmPreName">'+esc(t.preName)+'</label><input type="text" id="tmPreName" maxlength="60" value="'+esc(s.area||'')+'">'+
'<div class="row"><button type="button" class="btn go" id="tmPreSave">'+esc(t.preSave)+'</button><button type="button" class="btn" id="tmExp">'+esc(t.preExp)+'</button>'+
'<label class="btn" style="margin:0">'+esc(t.preImp)+'<input type="file" id="tmImp" accept=".json,application/json" hidden></label></div>'+
'<h3>'+esc(t.guide)+'</h3><p><b>'+esc(t.ask)+'</b></p><ol>'+t.qs.map(function(q){return'<li>'+esc(q)+'</li>';}).join('')+'</ol>'+
'<p><b>'+esc(t.say)+'</b></p><div class="say">'+esc(app.shareText?app.shareText():'')+'</div><p class="note">'+esc(t.sayNote)+'</p>'+
(I?'<h3>'+esc(I.wipe)+'</h3><p class="note">'+esc(I.privacy)+'</p>':'')+
'<div class="row">'+(I?'<button type="button" class="btn" id="tmWipe">'+esc(I.wipe)+'</button>':'')+'<button type="button" class="btn" id="tmClose">'+esc(t.close)+'</button></div></div>';
document.body.appendChild(b);
b.addEventListener('click',click);b.addEventListener('change',change);
b.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
$('tmH').focus();
}
function close(){var b=$('tmBack');if(b)b.remove();var c=$('tmChip');if(c)c.focus();}
function status(m){var s=$('tmSt');if(s)s.textContent=m;}
function change(e){
var el=e.target,t=T();
if(el.id==='tmOn'){put(FLAG,el.checked);chip(el.checked);return;}
if(el.id==='tmName'||el.id==='tmRole'||el.id==='tmPhone'||el.id==='tmArea'){
var s=get(SALES,{});s.name=$('tmName').value.trim();s.role=$('tmRole').value;s.phone=$('tmPhone').value.trim();s.area=$('tmArea').value.trim();put(SALES,s);status(t.saved);return;
}
if(el.id==='tmImp'&&el.files.length){
el.files[0].text().then(function(txt){
var o=JSON.parse(txt);if(!o||o.kind!=='stp-fv-presets'||!Array.isArray(o.presets))throw new Error('bad');
var list=presets();o.presets.forEach(function(x){if(x&&typeof x.name==='string'&&x.d){list=list.filter(function(y){return y.name!==x.name;});list.push({name:x.name.slice(0,60),lang:x.lang,d:x.d});}});
put(PRESETS,list);$('tmList').innerHTML=presetList();status(t.preImported.replace('{n}',o.presets.length));
}).catch(function(){status(t.preBad);});
el.value='';
}
}
function click(e){
var el=e.target.closest?e.target.closest('button'):null,t=T();if(!el)return;
if(el.id==='tmClose'){close();return;}
if(el.id==='tmWipe'){window.STPInfo.wipe();return;}
if(el.id==='tmPreSave'){
var S=app.state(),nm=$('tmPreName').value.trim()||$('tmArea').value.trim()||'Preset';
var list=presets().filter(function(x){return x.name!==nm;});
list.push({name:nm,lang:S.lang,d:JSON.parse(JSON.stringify(S.d))});put(PRESETS,list);$('tmList').innerHTML=presetList();status(t.saved);return;
}
if(el.id==='tmExp'){
var a=document.createElement('a'),blob=new Blob([JSON.stringify({kind:'stp-fv-presets',version:1,presets:presets()},null,1)],{type:'application/json'});
a.href=URL.createObjectURL(blob);a.download='stp-feed-value-presets.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);return;
}
if(el.hasAttribute('data-tmdel')){var l=presets();l.splice(+el.getAttribute('data-tmdel'),1);put(PRESETS,l);$('tmList').innerHTML=presetList();return;}
if(el.hasAttribute('data-tmuse')){
var p=presets()[+el.getAttribute('data-tmuse')];if(!p||!window.confirm(t.preAsk.replace('{p}',p.name)))return;
location.hash='s='+b64u(JSON.stringify({lang:p.lang,d:p.d}));
location.reload();
}
}
window.STPTeam={open:open,chip:chip,TEXT:TX};
if(get(FLAG,false)){app=window.STPApp;css();chip(true);}
})();
