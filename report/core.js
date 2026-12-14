(function(root,factory){
if(typeof module==='object'&&module.exports)module.exports=factory(require('../../engine/farm.js'));
else root.STPReport=factory(root.STPFarm);
})(typeof self!=='undefined'?self:this,function(F){
'use strict';
var TEXT={
en:{
title:'STP Feed Value: Estimate',date:'Date',farmer:'Farmer / farm',village:'Village',prepared:'Prepared by',phone:'Phone',
months:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
colStp:'STP feed',colCmp:'Your feed today',colDiff:'Difference',colItem:'Item',colValue:'Value',colShown:'As shown',colMark:'Marked',
secSummary:'Summary',secSay:'What the numbers say',secInputs:'Your numbers',secAbout:'About these numbers',secFeeds:'The two feeds',secCompare:'All {n} ponds, one crop',
secKpi:'Growth and harvest',secStress:'If the crop goes wrong (profit share of sales)',secMethod:'How the numbers are calculated',secNotes:'Important notes',
light:{green:'Healthy profit',yellow:'Thin profit',red:'Risky profit'},
band:{adg:{low:'slow',mid:'normal',high:'fast',na:''}},
sumRange:'Profit with STP per crop, all ponds',rangeNote:'lower figure if survival is 15% lower',
sumOp:'Profit share of sales with STP (OP)',sumYear:'Profit with STP a year, all ponds',yearNote:'{cs} crops in {m} months · your feed today: {cc} crops',
sumDiff:'STP vs your feed today, per crop, all ponds',sumFeedKg:'Feed cost per kg of shrimp: STP vs today',
sumFcr:'STP stays ahead while its FCR is at most',sumSr:'STP stays ahead while survival is at least',
acres:'Total pond area (acres)',ponds:'Number of ponds',pondType:'Pond type',monthsIn:'Months of culture a year',dens:'Stocking (PL per m²)',
count:'Harvest size (count)',sr:'Survival at harvest (%)',doc:'Days of culture',prep:'Preparation days between crops',run:'Daily cost per acre',
shrimpAt:'Shrimp price at count {c} (per kg)',seed:'Seed price (per 1,000 PL)',rate:'Credit cost (% per 30 days)',
mark:{yours:'yours',example:'example',auto:'auto'},
pricesOn:'Prices entered on {d}. Shrimp and feed prices change often: check them again after 7 days.',
smooth:'Crops a year assume a smooth culture, without disease or weather breaks.',
exNote:'Numbers marked (example) are not yet checked.',
fPrice:'Feed price on the bill (per kg)',fFcr:'FCR',fTerms:'Delivery and payment',
cEff:'Price after credit value (per kg)',cFeedKg:'Feed cost per kg of shrimp',cFeedUsed:'Feed used (kg)',cShrimpPrice:'Shrimp price you get (per kg)',
cHarvest:'Harvest (kg)',cSales:'Sales',cRunning:'Seed and running cost',cFeedCost:'Feed cost',cProfit:'Profit',cProfitPct:'Profit share of sales',
cCrops:'Crops a year',cProfitYear:'Profit a year',
kAdg:'Growth per day (ADG, g)',kTon:'Harvest per hectare per crop (tonnes)',kYearAcre:'Profit per acre per year',
sSr:'Survival 15% lower',sPrice:'Shrimp price 10% lower',sBoth:'Both together',sNow:'As entered',
method:[
'Harvest = PL stocked × survival × harvest size. Feed used = harvest × FCR. Sales = harvest × shrimp price at that count.',
'Profit = sales − seed and running cost − feed cost. Profit share = profit ÷ sales: 20% or more is healthy, 12–20% thin, under 12% risky.',
'Crops a year = the whole crops that fit in the months of culture, each crop being its days of culture plus the preparation days.',
'Break-even FCR and survival: the STP value at which profit per crop, all ponds, equals your feed today. Shown rounded on the safe side.',
'Price after credit value = bill price − bill price × credit cost × credit days ÷ 30.'
],
link:'Open this scenario in the calculator',scan:'Or scan this QR with the phone camera.',colNote:'Note',colStatus:'status',analysisTitle:'Analysis note',translation:'Translation',legalTitle:'Disclaimer',
page:'Page {a} of {b}',sheetSummary:'Summary',sheetInputs:'Inputs',sheetComparison:'Comparison',notesTitle:'Notes',
lakh:'lakh',crore:'crore',defaultName:'Farmer',
dlgTitle:'Report for the customer',dlgName:'Farmer or farm name',dlgVillage:'Village (optional)',dlgPrepared:'Prepared by (optional)',dlgPhone:'Phone (optional)',
dlgLang:'Report language',dlgFormat:'Format',fmtPdf:'PDF',fmtDocx:'Word (.docx)',fmtXlsx:'Excel (.xlsx)',fmtPrint:'Print / Save as PDF',
dlgNoPdf:'Hindi and Telugu: Word, or "Print / Save as PDF" from the print page.',
prPrint:'Print / Save as PDF',prClose:'Close',
dlgCreate:'Create report',dlgClose:'Close',dlgMaking:'Creating the report…',dlgReady:'Ready: {f}',dlgShare:'Share (WhatsApp)',dlgDownload:'Download',dlgOrDownload:'or download the file',
dlgErr:'Could not create the report: {m}. Please tell the STP team.',
dlgErrFile:'Could not create the report: the file {f} is missing from the app folder. Copy the whole app folder again (all its folders, not only index.html), then try again.',
dlgErrNet:'Could not create the report: the file {f} could not be downloaded. Check the connection, then try again (after the first report it also works offline).',dlgPrivacy:'Names and numbers stay on this device. Nothing is sent to a server.',
asmTitle:'Not yet counted',asm:'Not yet counted: transport of feed to the farm when the price is ex-factory, GST on feed, seed and harvest services, the farmer\'s own credit cost, and income from a partial harvest.'
}
};
function fill(s,v){return String(s).replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined?v[k]:m;});}
var LANGS=['en','hi','te'];
function langOf(l){return LANGS.indexOf(l)>=0?l:'en';}
function merge(a,b){
var o={};Object.keys(a).forEach(function(k){o[k]=b&&k in b?(a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k])?merge(a[k],b[k]):b[k]):a[k];});
return o;
}
var G=typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:{};
function text(lang){
lang=langOf(lang);
var x=G.STPText&&G.STPText[lang]&&G.STPText[lang].report;
if(lang!=='en'&&x&&(!TEXT[lang]||TEXT[lang].src!==x)){TEXT[lang]=merge(TEXT.en,x);TEXT[lang].src=x;}
return TEXT[lang]||TEXT.en;
}
function Fmt(lang){
var t=text(lang),sym='₹';
var num=function(v,dp){return isFinite(v)?F.formatNumber(v,dp||0,'in'):'—';};
var mnum=function(v,dp){return F.formatNumber(v,dp||0,'in');};
var money=function(v,dp){if(!isFinite(v))return'—';var s=mnum(v,dp);return s.charAt(0)==='−'?'−'+sym+s.slice(1):sym+s;};
var big=function(v){
var a=Math.abs(v),sg=v<0?'−':'';
if(!isFinite(v))return'—';
if(a>=1e7)return sg+sym+mnum(a/1e7,2)+' '+t.crore;
if(a>=1e5)return sg+sym+mnum(a/1e5,2)+' '+t.lakh;
return money(v,0);
};
var f={
num:num,money:money,big:big,pdp:2,sym:sym,
pct:function(v){return isFinite(v)?num(v,1)+'%':'—';},
signed:function(s,v){return v>0&&s.charAt(0)!=='+'?'+'+s:s;}
};
f.cell=function(v,k){
switch(k){
case'money':return big(v);
case'money0':return money(v,0);
case'price':return money(v,2);
case'pct':return f.pct(v*100);
case'pt':return num(v,1)+' pt';
case'num0':return num(v,0);
case'num1':return num(v,1);
case'num2':return num(v,2);
case'num3':return num(v,3);
default:return String(v);
}
};
return f;
}
function cell(fm,v,k,extra){return{v:v,k:k,t:fm.cell(v,k)+(extra?' '+extra:'')};}
function diffCell(fm,v,k){var c=cell(fm,v,k);c.diff=true;c.t=Math.abs(v)<1e-9?'0':fm.signed(c.t,v);return c;}
function dmy(iso){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(iso||'');return m?m[3]+'-'+m[2]+'-'+m[1]:'—';}
function dateParts(d){
var p=function(n){return(n<10?'0':'')+n;};
return{iso:d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),d:d.getDate(),m:d.getMonth(),y:d.getFullYear()};
}
function fileName(name,iso,ext,fallback,prefix){
var n=String(name||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9 ._-]/g,'').replace(/\s+/g,' ').replace(/^[ .]+|[ .]+$/g,'').slice(0,60);
return(prefix||'STP-Feed-Value')+'_'+(n||fallback||'Farmer')+'_'+iso+'.'+ext;
}
function facts(A,lang){
return A.inLang(lang,function(){
var c=A.calcOrEx(),v=c.v,x=A.compute(v),tags={},low=A.lowFarm(x);
Object.keys(A.fields).concat(['type']).forEach(function(k){tags[k]=A.tagOf(k,v,c.tag);});
return{r:x.r,e:x.e,v:v,w:A.shared(v),tags:tags,date:c.date,say:A.sayText(x.r),holds:A.holdsText(x.r),note:A.noteText(x),
low:low,range:A.moneyRange(low,x.r.stp.opCropFarm),year:A.yearText(x,v),typeName:A.typeName(v),
termsStp:A.termsTxt(v,'stp'),termsCmp:A.termsTxt(v,'cmp'),terms:A.termsDiffer(v)?A.fill(A.text().notFair,{a:A.termsTxt(v,'stp'),b:A.termsTxt(v,'cmp')}):'',
ex:A.exMarked(c),price:A.hook(x.r,v),opHigh:A.opHigh(x.r.stp)};
});
}
function build(inp){
var lang=langOf(inp.lang),t=text(lang),fm=Fmt(lang),f=inp.f,r=f.r,s=r.stp,c=r.cmp,v=f.v,w=f.w,n=v.ponds;
var meta=inp.meta||{},dp=dateParts(inp.date||new Date()),tempo=f.e.stp.tempoDays>0||f.e.cmp.tempoDays>0;
var row=function(label,cells,note){return{label:label,cells:cells,note:note||''};};
var two=function(label,a,b,k,dk){return row(label,[cell(fm,a,k),cell(fm,b,k),diffCell(fm,a-b,dk||k)]);};
var lightCell=function(x){var cc=cell(fm,x.opPct/100,'pct');cc.tag=t.light[x.light];cc.t=fm.pct(x.opPct)+' · '+cc.tag;cc.light=x.light;return cc;};
var pctCell=function(x){var cc=cell(fm,x/100,'pct');cc.t=fm.pct(x);return cc;};
var txt=function(x){return{v:null,k:'text',t:String(x)};};
var nk=function(x){return Math.round(x)===x?'num0':'num1';};
var fx=F.showFcrEven(r.fcrEven),sx=F.showSrEven(r.srEven),even=fx>0&&isFinite(fx)&&sx>0&&sx<=100;
var range=cell(fm,s.opCropFarm,'money');range.t=f.range;
var summary=[
row(t.sumRange,[range],t.rangeNote),
row(t.sumOp,[lightCell(s)]),
row(t.sumYear,[s.crops>0?cell(fm,s.opYearFarm,'money'):txt('—')],fill(t.yearNote,{cs:s.crops,m:v.months,cc:c.crops})),
row(t.sumDiff,[diffCell(fm,r.diffOpCropFarm,'money')]),
row(t.sumFeedKg,[cell(fm,s.feedPerKgShrimp,'price'),cell(fm,c.feedPerKgShrimp,'price')])
];
if(even)summary.push(row(t.sumFcr,[cell(fm,fx,'num2')]),row(t.sumSr,[pctCell(sx)]));
if(f.price&&isFinite(f.price.v))summary.push(row(f.price.label,[cell(fm,f.price.v,'price')]));
summary.forEach(function(x){x.light=x.cells[0].light;});
var say=[f.say].concat(f.note?[f.note]:[],f.terms?[f.terms]:[]);
var mk=function(k){return txt(t.mark[f.tags[k]]||t.mark.yours);};
var inRow=function(label,cc,k){return row(label,[cc,mk(k)]);};
var inputs=[
inRow(t.acres,cell(fm,v.acres,Math.round(v.acres)===v.acres?'num0':'num2'),'acres'),
inRow(t.ponds,cell(fm,v.ponds,'num0'),'ponds'),
inRow(t.pondType,txt(f.typeName),'type'),
inRow(t.monthsIn,cell(fm,v.months,'num0'),'months'),
inRow(t.dens,cell(fm,v.dens,nk(v.dens)),'dens'),
inRow(t.count,cell(fm,v.count,'num0'),'count'),
inRow(t.sr,cell(fm,v.sr,nk(v.sr)),'sr'),
inRow(t.doc,cell(fm,w.doc,'num0'),'doc'),
inRow(t.prep,cell(fm,w.prep,'num0'),'prep'),
inRow(t.run,cell(fm,w.run,'money0'),'run'),
inRow(fill(t.shrimpAt,{c:v.count}),cell(fm,v.shrimp,'money0'),'shrimp')
].concat(w.stpCount!==v.count?[inRow(fill(t.shrimpAt,{c:w.stpCount}),cell(fm,w.shrimp2,'money0'),'shrimp2')]:[],[
inRow(t.seed,cell(fm,v.seed,'price'),'seed'),
inRow(t.rate,cell(fm,v.rate,'num2'),'rate')
]);
var asmParas=[fill(t.pricesOn,{d:dmy(f.date)}),t.smooth].concat(f.ex?[t.exNote]:[],f.opHigh?[f.opHigh]:[]);
var feed=function(label,a,b,k){return row(label,[cell(fm,a,k),cell(fm,b,k)]);};
var feedRows=[
feed(t.fPrice,f.e.stp.price,f.e.cmp.price,'price'),feed(t.fFcr,f.e.stp.fcr,f.e.cmp.fcr,'num2'),
feed(t.count,w.stpCount,v.count,'num0'),feed(t.doc,f.e.stp.doc,f.e.cmp.doc,'num0'),feed(t.sr,f.e.stp.sr,f.e.cmp.sr,'num1'),
row(t.fTerms,[txt(f.termsStp),txt(f.termsCmp)])
];
var cmpRows=[
two(t.fPrice,f.e.stp.price,f.e.cmp.price,'price'),
tempo?two(t.cEff,s.effPrice,c.effPrice,'price'):null,
two(t.fFcr,s.fcr,c.fcr,'num2'),
two(t.cFeedKg,s.feedPerKgShrimp,c.feedPerKgShrimp,'price'),
two(t.cFeedUsed,s.feedKg*n,c.feedKg*n,'num0'),
two(t.doc,s.doc,c.doc,'num0'),
two(t.cShrimpPrice,s.shrimpPriceKg,c.shrimpPriceKg,'money0'),
two(t.cHarvest,s.bio*n,c.bio*n,'num0'),
two(t.cSales,s.rev*n,c.rev*n,'money0'),
two(t.cRunning,s.running*n,c.running*n,'money0'),
two(t.cFeedCost,s.feedCost*n,c.feedCost*n,'money0'),
two(t.cProfit,s.opCropFarm,c.opCropFarm,'money0'),
row(t.cProfitPct,[pctCell(s.opPct),pctCell(c.opPct),diffCell(fm,s.opPct-c.opPct,'pt')]),
two(t.cCrops,s.crops,c.crops,'num0'),
two(t.cProfitYear,s.opYearFarm,c.opYearFarm,'money')
].filter(Boolean);
var bandCell=function(x,k,b){var cc=cell(fm,x,k);if(t.band.adg[b]){cc.tag=t.band.adg[b];cc.t+=' · '+cc.tag;}return cc;};
var ha=f.e.farm.areaHa;
var kpiRows=[
row(t.kAdg,[bandCell(s.adgDay,'num3',s.adgBand),bandCell(c.adgDay,'num3',c.adgBand),diffCell(fm,s.adgDay-c.adgDay,'num3')]),
two(t.kTon,s.bio/ha/1000,c.bio/ha/1000,'num1'),
two(t.kYearAcre,s.opYearHa*F.HA_PER_ACRE,c.opYearHa*F.HA_PER_ACRE,'money')
];
var stressRows=[
row(t.sNow,[lightCell(s),lightCell(c)]),
row(t.sSr,[lightCell(s.stress.sr),lightCell(c.stress.sr)]),
row(t.sPrice,[lightCell(s.stress.price),lightCell(c.stress.price)]),
row(t.sBoth,[lightCell(s.stress.both),lightCell(c.stress.both)])
];
var B=inp.brand||{};
var base=appUrl(B.appUrl),link=base&&inp.hash&&/^#s=[A-Za-z0-9_-]+$/.test(inp.hash)?base+inp.hash:'',qr=null;
if(link&&inp.qr){
var Q=inp.qr.QrCode.encodeText(link,inp.qr.QrCode.Ecc.LOW);
qr={size:Q.size,dark:function(x,y){return Q.getModule(x,y);}};
}
var metaRows=[[t.date,dmy(dp.iso)],[t.farmer,meta.farmer||'—']];
if(meta.village)metaRows.push([t.village,meta.village]);
if(meta.salesName||meta.salesPhone)metaRows.push([t.prepared,[meta.salesName,meta.salesPhone].filter(Boolean).join(' · ')]);
var head2=[t.colItem,t.colStp,t.colCmp],head3=head2.concat([t.colDiff]),fr=frame(B,lang);
return{
lang:lang,text:t,fmt:fm,title:t.title,iso:dp.iso,brand:B,link:link,qr:qr,
fileBase:fileName(meta.farmer,dp.iso,'x',TEXT.en.defaultName).slice(0,-2)+'_'+lang.toUpperCase(),
meta:metaRows,
sections:[
{id:'summary',sheet:'summary',title:t.secSummary,kind:'kv',rows:summary},
{id:'say',sheet:'comparison',title:t.secSay,kind:'text',paras:say},
{id:'inputs',sheet:'inputs',title:t.secInputs,kind:'table',head:[t.colItem,t.colValue,t.colMark],rows:inputs},
{id:'asm2',sheet:'inputs',title:t.secAbout,kind:'text',paras:asmParas},
{id:'feeds',sheet:'inputs',title:t.secFeeds,kind:'table',head:head2,rows:feedRows},
{id:'compare',sheet:'comparison',title:fill(t.secCompare,{n:n}),kind:'table',head:head3,rows:cmpRows},
{id:'kpi',sheet:'comparison',title:t.secKpi,kind:'table',head:head3,rows:kpiRows},
{id:'stress',sheet:'comparison',title:t.secStress,kind:'table',head:head2,rows:stressRows},
{id:'asm',sheet:'comparison',title:t.asmTitle,kind:'text',paras:[t.asm]},
{id:'method',sheet:'comparison',title:t.secMethod,kind:'text',paras:t.method,link:link?{label:t.link,url:link,scan:qr?t.scan:''}:null}
].concat(harvestSections(inp.harvest,fm,t)),
notes:fr.notes,footer:fr.footer,kop:fr.kop
};
}
function frame(B,lang){
B=B||{};lang=langOf(lang);
var t=text(lang),AN=B.analysisNote||{},LG=B.legal||{},L=lang==='en'?'':lang.charAt(0).toUpperCase()+lang.slice(1);
return{
notes:{
title:t.secNotes,
analysis:{title:t.analysisTitle,en:AN.en||'',local:L?AN[lang]||'':'',localTitle:t.translation},
legal:{title:t.legalTitle,text:LG.en||''}
},
footer:{
tagline:B.tagline||'',cin:B.cin?'CIN: '+B.cin:'',
short:[TEXT.en.title+'.',AN.shortEn,LG.shortEn].filter(Boolean).join(' '),
shortLocal:L?AN['short'+L]||'':'',
page:t.page
},
kop:[B.company,B.address,[B.email,B.phone].filter(Boolean).join(' · '),B.website].filter(Boolean)
};
}
function harvestSections(hv,fm,t){
if(!hv||!hv.rows)return[];
return[
{id:'harvest',sheet:'comparison',title:hv.title,kind:'table',head:[t.colItem,t.colValue],
rows:hv.rows.map(function(x){return{label:x.label,cells:[x.k==='text'?{v:null,k:'text',t:String(x.v)}:cell(fm,x.v,x.k)],note:''};})},
{id:'harvestNote',sheet:'comparison',title:hv.noteTitle,kind:'text',paras:[hv.note],link:null}
];
}
function appUrl(u){
var m=/^https:\/\/([a-z0-9.-]+)(:\d+)?(\/[A-Za-z0-9._~\/-]*)?$/i.exec(String(u||'').trim());
if(!m)return'';
var h=m[1].toLowerCase();
if(!/\./.test(h)||/^(localhost|0\.0\.0\.0)$|\.local$|\.localhost$|^127\.|^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(h))return'';
return'https://'+h+(m[2]||'')+(m[3]||'/').replace(/\/?$/,'/');
}
function adler(b){var a=1,c=0;for(var i=0;i<b.length;i++){a=(a+b[i])%65521;c=(c+a)%65521;}return((c<<16)|a)>>>0;}
function qrPng(qr,scale,quiet){
scale=scale||4;quiet=quiet===undefined?4:quiet;
var n=(qr.size+2*quiet)*scale,rowB=Math.ceil(n/8),raw=new Uint8Array((rowB+1)*n);
for(var y=0;y<n;y++){
raw[y*(rowB+1)]=0;
for(var x=0;x<n;x++){
var mx=Math.floor(x/scale)-quiet,my=Math.floor(y/scale)-quiet,dark=mx>=0&&my>=0&&mx<qr.size&&my<qr.size&&qr.dark(mx,my);
if(!dark)raw[y*(rowB+1)+1+(x>>3)]|=0x80>>(x&7);
}
}
var blocks=[Uint8Array.from([0x78,0x01])];
for(var o=0;o<raw.length;o+=65535){
var len=Math.min(65535,raw.length-o);
blocks.push(Uint8Array.from([o+len>=raw.length?1:0,len&255,len>>8,~len&255,(~len>>8)&255]),raw.subarray(o,o+len));
}
var ad=adler(raw);blocks.push(Uint8Array.from([ad>>>24,(ad>>>16)&255,(ad>>>8)&255,ad&255]));
var chunk=function(type,data){
var td=concat([utf8(type),data]),l=data.length,c=crc32(td);
return concat([Uint8Array.from([l>>>24,(l>>>16)&255,(l>>>8)&255,l&255]),td,Uint8Array.from([c>>>24,(c>>>16)&255,(c>>>8)&255,c&255])]);
};
var ihdr=Uint8Array.from([n>>>24,(n>>>16)&255,(n>>>8)&255,n&255,n>>>24,(n>>>16)&255,(n>>>8)&255,n&255,1,0,0,0,0]);
return concat([Uint8Array.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',concat(blocks)),chunk('IEND',new Uint8Array(0))]);
}
var CRC=(function(){var tb=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;tb[n]=c>>>0;}return tb;})();
function crc32(b){var c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=CRC[(c^b[i])&0xFF]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
function utf8(s){
if(typeof TextEncoder!=='undefined')return new TextEncoder().encode(s);
return Uint8Array.from(Buffer.from(s,'utf8'));
}
function zip(entries){
var parts=[],central=[],off=0,now=new Date();
var dosT=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1),dosD=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
var u16=function(a,v){a.push(v&0xFF,(v>>>8)&0xFF);},u32=function(a,v){a.push(v&0xFF,(v>>>8)&0xFF,(v>>>16)&0xFF,(v>>>24)&0xFF);};
entries.forEach(function(e){
var name=utf8(e.name),data=typeof e.data==='string'?utf8(e.data):e.data,crc=crc32(data),h=[];
u32(h,0x04034b50);u16(h,20);u16(h,0x0800);u16(h,0);u16(h,dosT);u16(h,dosD);u32(h,crc);u32(h,data.length);u32(h,data.length);u16(h,name.length);u16(h,0);
var cd=[];
u32(cd,0x02014b50);u16(cd,20);u16(cd,20);u16(cd,0x0800);u16(cd,0);u16(cd,dosT);u16(cd,dosD);u32(cd,crc);u32(cd,data.length);u32(cd,data.length);
u16(cd,name.length);u16(cd,0);u16(cd,0);u16(cd,0);u16(cd,0);u32(cd,0);u32(cd,off);
parts.push(Uint8Array.from(h),name,data);central.push(Uint8Array.from(cd),name);
off+=h.length+name.length+data.length;
});
var cdLen=central.reduce(function(a,b){return a+b.length;},0),end=[];
u32(end,0x06054b50);u16(end,0);u16(end,0);u16(end,entries.length);u16(end,entries.length);u32(end,cdLen);u32(end,off);u16(end,0);
return concat(parts.concat(central,[Uint8Array.from(end)]));
}
function concat(list){
var n=list.reduce(function(a,b){return a+b.length;},0),out=new Uint8Array(n),p=0;
list.forEach(function(b){out.set(b,p);p+=b.length;});
return out;
}
function xml(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');}
function pngSize(b){return b&&b.length>24?{w:(b[16]<<24|b[17]<<16|b[18]<<8|b[19])>>>0,h:(b[20]<<24|b[21]<<16|b[22]<<8|b[23])>>>0}:null;}
var MIME={pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
function repLang(saved,S){return langOf(S&&S.lang);}
function formatsFor(lang,offered){
var f=(offered||['pdf','docx']).filter(function(x){return lang==='en'||x==='docx';});
return f.concat(['print']);
}
function errText(t,e){
if(e&&e.kind==='missing')return t.dlgErrFile.replace('{f}',e.file);
if(e&&e.kind==='net')return t.dlgErrNet.replace('{f}',e.file);
return t.dlgErr.replace('{m}',String(e&&e.message||e||'?'));
}
var api={errText:errText,TEXT:TEXT,text:text,langOf:langOf,LANGS:LANGS,formatsFor:formatsFor,Fmt:Fmt,repLang:repLang,facts:facts,build:build,frame:frame,dateParts:dateParts,dmy:dmy,appUrl:appUrl,qrPng:qrPng,fileName:fileName,zip:zip,crc32:crc32,utf8:utf8,concat:concat,xml:xml,pngSize:pngSize,MIME:MIME,writers:{}};
if(typeof document!=='undefined'){
var KEY='stp-fv-sales-v1',BASE=(document.currentScript&&document.currentScript.src)?document.currentScript.src.replace(/report\/core\.js.*$/,''):'';
var isFile=location.protocol==='file:';
var fail=function(kind,file){var e=new Error(kind+' '+file);e.kind=kind;e.file=file;return e;};
var load=function(src){
return new Promise(function(ok,no){var s=document.createElement('script');s.src=BASE+src;s.onload=ok;s.onerror=function(){s.remove();no(fail(isFile?'missing':'net',src));};document.head.appendChild(s);});
};
var local=function(rel){
return(window.STPReportFiles?Promise.resolve():load('report/files.js')).then(function(){
var v=window.STPReportFiles[rel];if(v===undefined)throw fail('missing',rel);
return v.slice(0,4)==='b64:'?Uint8Array.from(atob(v.slice(4)),function(c){return c.charCodeAt(0);}):v;
});
};
var get=function(rel){return fetch(BASE+rel).then(function(x){if(!x.ok)throw fail('net',rel);return x;},function(){throw fail('net',rel);});};
var getBytes=function(rel){return isFile?local(rel):get(rel).then(function(x){return x.arrayBuffer();}).then(function(b){return new Uint8Array(b);});};
var getText=function(rel){return isFile?local(rel):get(rel).then(function(x){return x.text();});};
var brandP=null;
api.brand=function(){return brandP||(brandP=getText('report/brand.json').then(JSON.parse));};
var FILE_JS={pdf:'report/pdf.js',docx:'report/docx.js',xlsx:'report/xlsx.js',print:'report/print.js'};
var langFiles=function(l){
if(l==='en')return Promise.resolve();
var T=window.STPText||{};
return(T[l]?Promise.resolve():load('i18n/'+l+'.js')).then(function(){return window.STPText[l].more?null:load('i18n/'+l+'-more.js');});
};
api.make=function(app,o){
var t0=performance.now(),brand,qrOn;
o.lang=langOf(o.lang);
if(o.format==='xlsx')o.lang='en';
if(o.format==='pdf'&&o.lang!=='en')return Promise.reject(new Error('PDF: English only (Hindi and Telugu: Word or the print page)'));
var ready=o.format==='print'?window.STPReportPrint:api.writers[o.format];
return Promise.all([api.brand(),ready?null:load(FILE_JS[o.format]),langFiles(o.lang)]).then(function(res){
brand=res[0];
qrOn=!!appUrl(brand.appUrl)&&o.format!=='xlsx';
return qrOn&&typeof qrcodegen==='undefined'?load('report/vendor/qrcodegen.js'):null;
}).then(function(){
if(o.format==='print')return{logoUrl:BASE+(brand.logo||'assets/logo-stp.svg')};
return o.format==='pdf'
?Promise.all([getText(brand.logo||'assets/logo-stp.svg'),getBytes('report/fonts/NotoSans-Regular-report.ttf'),getBytes('report/fonts/NotoSans-Bold-report.ttf')])
.then(function(v){return{logoSvg:v[0],fonts:{regular:v[1],bold:v[2]}};})
:getBytes(brand.logoPng||'assets/logo-stp.png').then(function(png){return{logoPng:png};});
}).then(function(assets){
var full=app.shareLink(),hash=full.slice(full.indexOf('#'));
var model=o.build?o.build({lang:o.lang,meta:o.meta,date:o.date||new Date(),brand:brand}):build({f:facts(app,o.lang),lang:o.lang,meta:o.meta,date:o.date||new Date(),hash:hash,brand:brand,
harvest:window.STPHarvest&&window.STPHarvest.reportPart?window.STPHarvest.reportPart(o.lang):null,
qr:qrOn&&typeof qrcodegen!=='undefined'?qrcodegen:null});
if(o.format==='print'){window.STPReportPrint.open(model,assets);return{name:model.fileBase+'.pdf',print:true,ms:performance.now()-t0,model:model};}
var bytes=api.writers[o.format](model,assets),name=model.fileBase+'.'+o.format;
return{name:name,blob:new Blob([bytes],{type:MIME[o.format]}),ms:performance.now()-t0,model:model};
});
};
api.deliver=function(f,how){
var file=typeof File!=='undefined'?new File([f.blob],f.name,{type:f.blob.type}):null;
if(how==='share'&&file&&navigator.canShare&&navigator.canShare({files:[file]})){
return navigator.share({files:[file],title:f.name}).catch(function(e){if(!e||e.name!=='AbortError')throw e;});
}
var url=URL.createObjectURL(f.blob),a=document.createElement('a');
a.href=url;a.download=f.name;document.body.appendChild(a);a.click();a.remove();
setTimeout(function(){URL.revokeObjectURL(url);},4000);
return Promise.resolve();
};
var CSS='.rp-back{position:fixed;inset:0;background:rgba(10,20,40,.55);z-index:90;display:flex;align-items:flex-end;justify-content:center}'+
'.rp{background:#fff;width:100%;max-width:520px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 16px calc(16px + env(safe-area-inset-bottom));box-sizing:border-box}'+
'@media(min-width:700px){.rp-back{align-items:center}.rp{border-radius:18px}}'+
'.rp h2{margin:0 0 10px;color:#183777;font-size:1.25rem}.rp label{display:block;font-weight:700;margin:10px 0 4px;color:#183777}'+
'.rp input[type=text],.rp input[type=tel]{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;padding:10px 12px;border:2px solid #c9d3e6;border-radius:10px;min-height:48px}'+
'.rp fieldset{border:0;padding:0;margin:10px 0 0}.rp legend{font-weight:700;color:#183777;padding:0;margin-bottom:4px}'+
'.rp .seg{display:flex;gap:6px;flex-wrap:wrap}.rp .seg label{margin:0;font-weight:700;border:2px solid #c9d3e6;border-radius:10px;padding:10px 12px;min-height:48px;box-sizing:border-box;display:flex;align-items:center;gap:6px;flex:1 1 auto;justify-content:center;cursor:pointer}'+
'.rp .seg input{width:20px;height:20px;margin:0}.rp .seg label:has(input:checked){border-color:#183777;background:#eef2fa}'+
'.rp .row{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}.rp .row .btn{flex:1 1 140px}.rp .note{font-size:.85rem;color:#4a5670;margin:10px 0 0}'+
'.rp .st{margin-top:10px;font-weight:700;color:#183777;overflow-wrap:anywhere}.rp .st.err{color:#a3261b}'+
'.rp .lnk{background:none;border:0;color:#1e4489;text-decoration:underline;font:inherit;min-height:44px;flex:1 1 100%;cursor:pointer}'+
'.rp .btn.go{background:#183777;color:#fff}.rp .btn.wa{background:#e7f6ec;border-color:#1c7a45;color:#0f4d2a}.rp .btn:disabled{opacity:.6}';
api.open=function(app,x){
if(document.getElementById('rpBack'))return;
var offered=x&&x.formats||['pdf','docx'];x=x&&x.build?x:null;
var S=app.state(),t=text(S.lang),saved={};
try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){saved={};}
if(!document.getElementById('rpCss')){var st=document.createElement('style');st.id='rpCss';st.textContent=CSS;document.head.appendChild(st);}
var e=function(s){return xml(s);},prev=document.activeElement;
var radio=function(name,v,label,on){return'<label><input type="radio" name="'+name+'" value="'+v+'"'+(on?' checked':'')+'>'+e(label)+'</label>';};
var back=document.createElement('div');back.className='rp-back';back.id='rpBack';
var lang0=repLang(saved,S),fmtLabel={pdf:'fmtPdf',docx:'fmtDocx',xlsx:'fmtXlsx',print:'fmtPrint'};
var fmtRadios=function(lang,want){
var fmts=formatsFor(lang,offered),f0=fmts.indexOf(want)>=0?want:fmts[0];
return fmts.map(function(f){return radio('rpFmt',f,t[fmtLabel[f]],f0===f);}).join('');
};
var LANG_NAMES=[['en','English'],['hi','हिन्दी'],['te','తెలుగు']];
back.innerHTML='<div class="rp" role="dialog" aria-modal="true" aria-labelledby="rpH"><h2 id="rpH">'+e(x?x.title:t.dlgTitle)+'</h2>'+
'<label for="rpName">'+e(t.dlgName)+'</label><input type="text" id="rpName" autocomplete="off" maxlength="80">'+
(x?'':'<label for="rpVillage">'+e(t.dlgVillage)+'</label><input type="text" id="rpVillage" autocomplete="off" maxlength="80">'+
'<label for="rpSales">'+e(t.dlgPrepared)+'</label><input type="text" id="rpSales" autocomplete="name" maxlength="60" value="'+e(saved.name||'')+'">'+
'<label for="rpPhone">'+e(t.dlgPhone)+'</label><input type="tel" id="rpPhone" autocomplete="tel" maxlength="30" value="'+e(saved.phone||'')+'">')+
'<fieldset><legend>'+e(t.dlgLang)+'</legend><div class="seg">'+LANG_NAMES.map(function(l){return radio('rpLang',l[0],l[1],lang0===l[0]).replace('<label>','<label lang="'+l[0]+'">');}).join('')+'</div></fieldset>'+
'<fieldset><legend>'+e(t.dlgFormat)+'</legend><div class="seg" id="rpFmts">'+fmtRadios(lang0,saved.format)+'</div></fieldset>'+
'<p class="note" id="rpFmtNote"'+(lang0==='en'?' hidden':'')+'>'+e(t.dlgNoPdf)+'</p>'+
'<div class="row"><button type="button" class="btn go" id="rpMake">'+e(t.dlgCreate)+'</button><button type="button" class="btn" id="rpClose">'+e(t.dlgClose)+'</button></div>'+
'<div class="st" id="rpSt" role="status" aria-live="polite"></div><div class="row" id="rpOut" hidden></div>'+
'<p class="note">'+e(t.dlgPrivacy)+'</p></div>';
document.body.appendChild(back);
var $=function(id){return document.getElementById(id);},val=function(n){var x=back.querySelector('input[name='+n+']:checked');return x?x.value:null;};
var close=function(){back.remove();document.removeEventListener('keydown',onKey);if(prev&&prev.focus)prev.focus();};
var onKey=function(ev){if(ev.key==='Escape')close();};
document.addEventListener('keydown',onKey);
back.addEventListener('click',function(ev){if(ev.target===back)close();});
$('rpClose').onclick=close;
back.addEventListener('change',function(ev){
if(ev.target.name!=='rpLang')return;
$('rpFmts').innerHTML=fmtRadios(ev.target.value,val('rpFmt'));$('rpFmtNote').hidden=ev.target.value==='en';
});
$('rpName').focus();
var mobile=window.matchMedia&&window.matchMedia('(pointer: coarse)').matches;
$('rpMake').onclick=function(){
var v=function(id){return $(id)?$(id).value.trim():'';};
var o={lang:val('rpLang'),format:val('rpFmt'),build:x?x.build:null,meta:{farmer:v('rpName'),village:v('rpVillage'),salesName:x?saved.name||'':v('rpSales'),salesPhone:x?saved.phone||'':v('rpPhone')}};
try{var keep={};try{keep=JSON.parse(localStorage.getItem(KEY))||{};}catch(e2){keep={};}
localStorage.setItem(KEY,JSON.stringify(Object.assign(keep,{name:o.meta.salesName,phone:o.meta.salesPhone,lang:o.lang,format:o.format})));}catch(err){}
$('rpSt').className='st';$('rpSt').textContent=t.dlgMaking;$('rpMake').disabled=true;$('rpOut').hidden=true;
api.make(app,o).then(function(f){
api.last=f;
if(f.print){$('rpSt').textContent='';return;}
$('rpSt').textContent=fill(t.dlgReady,{f:f.name});
var canShare=mobile&&navigator.canShare&&typeof File!=='undefined'&&navigator.canShare({files:[new File([f.blob],f.name,{type:f.blob.type})]});
$('rpOut').innerHTML=canShare
?'<button type="button" class="btn wa" id="rpShare">'+e(t.dlgShare)+'</button><button type="button" class="lnk" id="rpDl">'+e(t.dlgOrDownload)+'</button>'
:'<button type="button" class="btn go" id="rpDl">'+e(t.dlgDownload)+'</button>';
$('rpOut').hidden=false;
if($('rpShare'))$('rpShare').onclick=function(){api.deliver(f,'share').catch(function(){api.deliver(f,'download');});};
$('rpDl').onclick=function(){api.deliver(f,'download');};
($('rpShare')||$('rpDl')).focus();
if(!canShare)api.deliver(f,'download');
}).catch(function(e){$('rpSt').className='st err';$('rpSt').textContent=api.errText(t,e);if(window.console)console.error('report',e);})
.then(function(){$('rpMake').disabled=false;});
};
};
}
return api;
});
