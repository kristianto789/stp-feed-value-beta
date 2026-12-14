(function(){
'use strict';
var F=window.STPFarm,A=window.STPApp;
var $=function(id){return document.getElementById(id);};
var T=function(){return A.text();},esc=function(s){return A.esc(s);},fill=function(s,v){return A.fill(s,v);};
var num=function(v,dp){return A.num(v,dp);},money=function(v,dp){return A.money(v,dp);},big=function(v){return A.moneyBig(v);},pct=function(v){return A.pct(v);};
var termBtn=function(k,s){return A.termBtn(k,s);};
var CK='<svg aria-hidden="true"><use href="#i-check"/></svg>',ACRE_HA=F.acreToHa(1),lastS=null;
var defs=document.querySelector('svg defs');
if(defs&&!document.getElementById('i-check'))defs.insertAdjacentHTML('beforeend','<symbol id="i-check" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="currentColor"/><path d="M6 10.5l2.6 2.6L14.2 7.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>');
function draw(x,v){
if(!$('score'))return;
var r=x.r,s=r.stp,c=r.cmp;
lastS=s;
ceiling(s,c);
side(r,s,c,v,x.e);
stress(s);
growth(s,c,v);
}
function ceiling(s,c){
var t=T();
gauge(s,c);
$('ceilGreen').textContent=s.ceil20>0?fill(t.ceilGreen,{p:money(s.ceil20,2)}):t.ceilNone;
$('ceilYellow').textContent=s.ceil12>0?fill(t.ceilYellow,{p:money(s.ceil12,2)}):'';
$('fcrMaxLine').textContent=fill(t.fcrMaxLine,{p:money(s.effPrice,2),a:num(Math.max(0,s.fcrMax20),2),b:num(Math.max(0,s.fcrMax12),2)});
$('fcrValue').textContent=fill(t.fcrValue,{v:money(s.fcrValue20,2)});
var lv=s.levers;
$('levers').hidden=s.light==='green';
if(s.light!=='green'){
var none=t.leverNone;
$('levers').innerHTML='<b>'+esc(t.levers)+'</b><ul>'+
'<li>'+esc(fill(t.leverFcr,{v:lv.fcrMax>0?num(lv.fcrMax,2):none}))+'</li>'+
'<li>'+esc(fill(t.leverPrice,{v:lv.priceMax>0?money(lv.priceMax,2):none}))+'</li>'+
'<li>'+esc(fill(t.leverSr,{v:lv.srMin?num(lv.srMin,1)+'%':none}))+'</li>'+
'<li>'+esc(fill(t.leverAbw,{v:lv.abwMin?num(lv.abwMin,1):none}))+'</li></ul>';
}
}
function gauge(s,c){
var t=T(),W=340,x0=10,x1=330;
var hi=Math.max(s.ceil12,s.effPrice,c.effPrice,1)*1.15;
var X=function(v){return x0+Math.max(0,Math.min(1,v/hi))*(x1-x0);};
var g20=Math.max(0,s.ceil20),g12=Math.max(0,s.ceil12),h='';
h+='<rect x="'+x0+'" y="38" width="'+(X(g20)-x0)+'" height="18" fill="#1f9d55" rx="3"/>';
h+='<rect x="'+X(g20)+'" y="38" width="'+(X(g12)-X(g20))+'" height="18" fill="#f2b705"/>';
h+='<rect x="'+X(g12)+'" y="38" width="'+(x1-X(g12))+'" height="18" fill="#d93025" rx="3"/>';
function mark(v,up,text,color){
var x=X(v),anchor=x<70?'start':x>W-70?'end':'middle';
return up
?'<path d="M'+(x-8)+' 26h16l-8 11z" fill="'+color+'"/><text class="gl" x="'+x+'" y="20" text-anchor="'+anchor+'">'+esc(text)+'</text>'
:'<path d="M'+(x-8)+' 68h16l-8-11z" fill="'+color+'"/><text x="'+x+'" y="86" text-anchor="'+anchor+'">'+esc(text)+'</text>';
}
h+=mark(s.effPrice,true,t.you+' '+money(s.effPrice,2),'#183777');
h+=mark(c.effPrice,false,t.today+' '+money(c.effPrice,2),'#1E4489');
var g=$('gauge');g.innerHTML=h;
g.setAttribute('aria-label',t.ceilTitle+' '+money(s.ceil20,2)+' / '+money(s.ceil12,2));
}
function row(label,a,b,diff){
var win=!isFinite(diff)||Math.abs(diff)<1e-9?0:diff>0?1:-1;
return'<div class="rw"><div class="lb">'+label+'</div><div class="x a'+(win>0?' win':'')+'">'+(win>0?CK:'')+esc(a)+'</div>'+
'<div class="x b'+(win<0?' win':'')+'">'+(win<0?CK:'')+esc(b)+'</div></div>';
}
function hd(){var t=T();return'<div class="hd"><div class="a">'+esc(t.colStp)+'</div><div class="v">'+esc(t.vs)+'</div><div class="b">'+esc(t.colCmp)+'</div></div>';}
function one(label,a,cls){return'<div class="rw one'+(cls?' '+cls:'')+'"><div class="lb">'+label+'</div><div class="x">'+esc(a)+'</div></div>';}
function side(r,s,c,v,e){
var t=T(),R=t.rows,n=v.ponds,tempo=e.stp.tempoDays>0||e.cmp.tempoDays>0;
var sz=function(x,f){return fill(t.sizeVal,{c:Math.round(1000/x.abw),g:num(x.abw,1),d:f.doc});};
$('score').innerHTML='<p class="note">'+esc(fill(t.sideNote,{n:n}))+'</p>'+hd()+
row(termBtn('count',R.size),sz(s,e.stp),sz(c,e.cmp),0)+
row(termBtn('fcr',R.fcr),num(s.fcr,2),num(c.fcr,2),c.fcr-s.fcr)+
row(esc(R.price),money(e.stp.price,2),money(e.cmp.price,2),e.cmp.price-e.stp.price)+
(tempo?row(termBtn('eff',R.eff),money(s.effPrice,2),money(c.effPrice,2),c.effPrice-s.effPrice):'')+
(Math.abs(s.shrimpPriceKg-c.shrimpPriceKg)>1e-6?row(esc(R.shrimp),money(s.shrimpPriceKg,0),money(c.shrimpPriceKg,0),s.shrimpPriceKg-c.shrimpPriceKg)
:one(esc(R.shrimp),money(s.shrimpPriceKg,0)))+
row(esc(R.feedKg),money(s.feedPerKgShrimp,2),money(c.feedPerKgShrimp,2),c.feedPerKgShrimp-s.feedPerKgShrimp)+
row(esc(R.feedUsed),num(s.feedKg*n,0)+' kg',num(c.feedKg*n,0)+' kg',c.feedKg-s.feedKg)+
row(esc(R.harvest),num(s.bio*n,0)+' kg',num(c.bio*n,0)+' kg',s.bio-c.bio)+
row(termBtn('op',R.op),big(s.opCropFarm),big(c.opCropFarm),s.op-c.op)+
row(esc(R.opPct),pct(s.opPct),pct(c.opPct),s.opPct-c.opPct)+
row(esc(R.crops),num(s.crops,0),num(c.crops,0),s.crops-c.crops)+
one(esc(R.diff),(r.diffOpCropFarm>0?'+':'')+big(r.diffOpCropFarm),'tot');
var items=[],ahead=r.diffOpCropFarm>0;
if(ahead){
if(s.fcr<c.fcr)items.push(fill(t.whyFcr,{v:num((c.feedKg-s.feedKg)*n,0)+' kg',a:num(s.fcr,2),b:num(c.fcr,2)}));
if(s.feedPerKgShrimp<c.feedPerKgShrimp)items.push(e.stp.price>e.cmp.price
?fill(t.whyFeedKg,{v:money(c.feedPerKgShrimp-s.feedPerKgShrimp,2),d:money(e.stp.price-e.cmp.price,2)})
:fill(t.whyFeedKg2,{v:money(c.feedPerKgShrimp-s.feedPerKgShrimp,2)}));
if(e.stp.tempoDays>e.cmp.tempoDays)items.push(fill(t.whyTempo,{d:num(e.stp.tempoDays-e.cmp.tempoDays,0),v:money(s.tempoValue-F.tempoValue(e.stp.price,v.rate,e.cmp.tempoDays),2)}));
if(s.bio>c.bio+0.5)items.push(fill(t.whyHarvest,{v:num((s.bio-c.bio)*n,0)}));
items.push(fill(t.whyProfit,{v:big(r.diffOpCropFarm)}));
}else if(c.feedPerKgShrimp<s.feedPerKgShrimp)items.push(fill(t.whyLose,{v:money(s.feedPerKgShrimp-c.feedPerKgShrimp,2)}));
$('whyH').textContent=ahead?t.whyTitle:t.whyNot;
$('why').innerHTML='<ul>'+items.map(function(i){return'<li>'+CK+'<span>'+esc(i)+'</span></li>';}).join('')+'</ul>';
$('wafH').textContent=fill(t.waffleTitle,{v:'₹100'});
$('wafHow').textContent=t.waffleHow;
var extra=Math.max(0,Math.round(s.opPct-c.opPct));
$('grids').innerHTML=waffle(s,t.colStp,extra)+waffle(c,t.colCmp,0);
$('legend').innerHTML='<span><i style="background:var(--orange)"></i>'+esc(t.wFeed)+'</span><span><i style="background:var(--other)"></i>'+esc(t.wOther)+
'</span><span><i style="background:var(--g)"></i>'+esc(t.wProfit)+'</span>'+(extra?'<span><i style="background:var(--gold)"></i>'+esc(t.wExtra)+'</span>':'');
}
function waffle(x,name,extra){
var t=T(),cells='',f=x.feedCost/x.rev*100,o=x.running/x.rev*100;
if(!(x.rev>0)){f=0;o=0;}
var loss=f+o>100,fN,oN,pN;
if(loss){fN=Math.round(f/(f+o)*100);oN=100-fN;pN=0;}
else{fN=Math.round(f);oN=Math.round(o);pN=Math.max(0,100-fN-oN);}
extra=Math.min(extra,pN);
for(var i=0;i<100;i++)cells+='<i class="'+(i<fN?'f':i<fN+oN?'o':i>=100-extra?'x':'p')+'"></i>';
return'<div><b>'+esc(name)+'</b><div class="grid" role="img" aria-label="'+esc(t.wFeed+' '+fN+'%, '+t.wOther+' '+oN+'%, '+t.wProfit+' '+pN+'%')+'">'+cells+'</div>'+
'<small>'+(loss?esc(t.wLoss):esc(t.wProfit+' '+pN+'%'))+'</small></div>';
}
function stress(s){
var t=T(),S=A.state(),x=s.stress[S.stress],out=$('stressOut');
out.className='stress-out is-'+x.light;
out.innerHTML='<i class="dot is-'+x.light+'"></i><b>'+pct(x.opPct)+'</b><span>'+esc(fill(x.ok?t.stressOk:t.stressBad,{p:pct(x.opPct)}))+
'<br>'+esc(fill(t.stressNow,{p:pct(s.opPct)}))+'</span>';
Array.prototype.forEach.call($('stressSeg').children,function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-s')===S.stress));});
}
function growth(s,c,v){
var t=T(),B=t.bands,ha=v.acres*ACRE_HA;
var chip=function(b,kind){return B[kind][b]?' · '+B[kind][b]:'';};
var tha=function(x){return fill(t.tHaVal,{v:num(x.bio*v.ponds/ha/1000,1)});};
$('kpiScore').innerHTML=hd()+
row(termBtn('adg',t.adg),num(s.adgDay,3)+chip(s.adgBand,'adg'),num(c.adgDay,3)+chip(c.adgBand,'adg'),s.adgDay-c.adgDay)+
row(esc(t.tHa),tha(s),tha(c),s.bio-c.bio)+
row(esc(t.opYearAcre),s.crops>0?big(s.opYearFarm/v.acres):'—',c.crops>0?big(c.opYearFarm/v.acres):'—',s.opYearFarm-c.opYearFarm);
}
document.addEventListener('click',function(e){
var b=e.target.closest?e.target.closest('[data-s]'):null;if(!b||!lastS)return;
A.state().stress=b.getAttribute('data-s');A.save();stress(lastS);
});
window.STPDetails={draw:draw};
if(A)A.render();
})();
