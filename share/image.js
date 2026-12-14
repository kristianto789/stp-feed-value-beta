(function(){
'use strict';
var C={navy:'#183777',orange:'#EE6602',blue:'#1E4489',ink:'#2b3142',soft:'#f3f6fb',
green:['#e2f4e9','#125a30','#1f9d55'],yellow:['#fff3c9','#5c4300','#f2b705'],red:['#fde3e0','#8f1a12','#d93025']};
var FONT='system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", Arial, "Nirmala UI", "Noto Sans Devanagari", "Noto Sans Telugu", "Kohinoor Devanagari", "Kohinoor Telugu", sans-serif';
function rr(g,x,y,w,h,r){
g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
}
function lines(g,text,w){
var words=String(text).split(' '),out=[],line='';
for(var i=0;i<words.length;i++){
var test=line?line+' '+words[i]:words[i];
if(g.measureText(test).width>w&&line){out.push(line);line=words[i];}else line=test;
}
if(line)out.push(line);
return out;
}
function font(g,size,weight){g.font=(weight||700)+' '+size+'px '+FONT;}
function draw(m,done,noLogo){
var W=1080,cv=document.createElement('canvas');cv.width=W;cv.height=1350;
var g=cv.getContext('2d'),col=C[m.light]||C.green,H=lay(0,1350,690,240,0);
H=lay(0,1350,H[1],H[2],0);
if(H[0]!==1350)cv.height=H[0];
lay(1,H[0],H[1],H[2],H[3]);
function lay(paint,H,panel,tile,extra){
var wrap=function(text,x,y,w,px){
var lh=/[\u0900-\u0DFF]/.test(String(text))?Math.round(px*1.18):px;
lines(g,text,w).forEach(function(l){if(paint)g.fillText(l,x,y);y+=lh;});
return y;
},box=function(x,y,w,h,r,c){if(paint){rr(g,x,y,w,h,r);g.fillStyle=c;g.fill();}},
one=function(text,x,y,w,px,weight){
text=String(text);
var min=Math.ceil(px*0.55),s=px,wide=function(t){return g.measureText(t).width>w;},parts=[text];
var size=function(list){
font(g,s=px,weight);
var wd=Math.max.apply(null,list.map(function(t){return g.measureText(t).width;}));
if(wd>w){font(g,s=Math.max(min,Math.floor(px*w/wd)),weight);while(s>min&&list.some(wide))font(g,--s,weight);}
return!list.some(wide);
};
if(!size(parts)){
var cut=text.indexOf('\u2013');
parts=cut>0&&cut<text.length-1?[text.slice(0,cut+1),text.slice(cut+1)]:[text];
if(!size(parts)){font(g,s=min,weight);parts=[].concat.apply([],parts.map(function(t){return lines(g,t,w);}));}
}
var lh=/[\u0900-\u0DFF]/.test(text)?Math.round(s*1.18):s;
if(paint)parts.forEach(function(t,i){g.fillText(t,x,y+i*lh);});
return(parts.length-1)*lh;
};
if(paint){
g.fillStyle='#fff';g.fillRect(0,0,W,H);
g.lineWidth=8;g.strokeStyle=C.navy;g.beginPath();g.moveTo(0,188);g.bezierCurveTo(300,188,380,160,540,160);g.bezierCurveTo(700,160,780,188,1080,188);g.stroke();
g.lineWidth=6;g.strokeStyle=C.orange;g.beginPath();g.moveTo(0,172);g.bezierCurveTo(260,172,400,146,560,146);g.bezierCurveTo(720,146,820,172,1080,172);g.stroke();
g.fillStyle=C.navy;g.textAlign='right';var hd=one(m.app,W-60,92,W-320,40,800);
g.fillStyle=C.ink;one(m.date,W-60,134+hd,W-320,28,600);g.textAlign='left';
}
box(50,220,W-100,panel-220,36,col[0]);
font(g,40,800);g.fillStyle=C.navy;var y=wrap(m.question,90,290,W-180,50);
if(paint){g.beginPath();g.arc(112,y+22,24,0,Math.PI*2);g.fillStyle=col[2];g.fill();}
g.fillStyle=col[1];y+=one(m.lightName,154,y+38,W-244,44,800);
y+=one(m.pct,84,y+210,W-174,170,900);
font(g,36,600);var P=Math.max(690,wrap(m.say,90,y+270,W-180,46)-12),T=240;
for(var i=0;i<2;i++){
var t=m.tiles[i],x=50+i*500,ty=panel+30;
box(x,ty,480,tile,28,C.soft);
font(g,30,700);g.fillStyle=C.ink;var a=wrap(t[0],x+30,ty+50,420,36)-36;
g.fillStyle=C.navy;a+=one(t[1],x+30,a+110,420,64,900);
font(g,26,600);g.fillStyle=C.ink;T=Math.max(T,wrap(t[2],x+30,a+148,420,30)+12-ty);
}
font(g,30,700);g.fillStyle=C.ink;y=panel+30+tile+50;
m.lines.forEach(function(l){y=wrap(l,60,y,W-120,42)+8;});
if(paint){g.fillStyle=C.orange;g.fillRect(60,H-172-extra,16,16);}
g.fillStyle=C.ink;var se=one(m.sample,88,H-156-extra,W-148,28,700);
font(g,21,600);var E=Math.max(0,wrap(m.foot,60,H-116-extra+se,W-120,26)-(H-116-extra)-104);
return[Math.max(1350,y+190+E),P,T,E];
}
if(noLogo)return finish();
var img=new Image();
img.onload=function(){g.drawImage(img,50,40,190,115);finish();};
img.onerror=finish;
img.src=m.logo;
function finish(){
try{cv.toBlob(function(b){done(b,cv);},'image/png');}catch(e){if(noLogo)done(null,cv);else draw(m,done,true);}
}
}
function saveImage(m,name,done){
draw(m,function(blob){
if(!blob)return done&&done(false);
var file=null;
try{file=new File([blob],name,{type:'image/png'});}catch(e){file=null;}
if(file&&navigator.canShare&&navigator.canShare({files:[file]})&&/Android|iPhone|iPad/i.test(navigator.userAgent)){
navigator.share({files:[file],title:m.app}).then(function(){done&&done(true);},function(){download();});
}else download();
function download(){
var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
document.body.appendChild(a);a.click();a.remove();
setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
if(done)done(true);
}
});
}
function model(a){
var t=a.text(),c=a.calcOrEx(),v=c.v,x=a.compute(v),s=x.r.stp;
return{
app:t.estimate,date:a.dmy(c.date),light:s.light,lightName:t.light[s.light],question:t.resH,pct:a.moneyBig(s.opCropFarm),
say:a.fill(t.resSub,{n:v.ponds,p:a.pct(s.opPct)})+'. '+a.sayText(x.r),
tiles:[[t.share.rangeH,a.moneyRange(a.lowFarm(x),s.opCropFarm),t.share.rangeNote],
[t.rows.crops,a.num(s.crops,0)+' / '+v.months,a.yearText(x,v)]],
lines:[a.holdsText(x.r),a.pondsTxt(v),a.priceTxt(v)].concat(a.opHigh(s)||[]),
sample:a.exMarked(c)?t.share.ex:t.estimate,foot:a.fill(t.share.date,{d:a.dmy(c.date)})+' '+t.disclaimer,logo:'assets/logo-stp.svg'
};
}
var api={draw:draw,saveImage:saveImage,model:model};
if(typeof module==='object'&&module.exports)module.exports=api;else window.STPShareImage=api;
})();
