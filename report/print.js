(function(root,factory){
if(typeof module==='object'&&module.exports)module.exports=factory(require('./core.js'));
else root.STPReportPrint=factory(root.STPReport);
})(typeof self!=='undefined'?self:this,function(R){
'use strict';
var e=function(s){return R.xml(String(s==null?'':s));};
var LIGHT={green:'#1F9D55',yellow:'#E0A800',red:'#D93025'};
var dot=function(l){return l?'<span class="pr-dot" style="color:'+LIGHT[l]+'">●</span> ':'';};
function html(model,assets){
assets=assets||{};
var t=model.text,h=[];
h.push('<header class="pr-kop"><div>'+(assets.logoUrl?'<img class="pr-logo" src="'+e(assets.logoUrl)+'" alt="'+e(model.kop[0]||'STP')+'">':'<b>'+e(model.kop[0]||'')+'</b>')+'</div>'+
'<div class="pr-kr">'+model.kop.map(function(k,i){return i?'<div>'+e(k)+'</div>':'<div><b>'+e(k)+'</b></div>';}).join('')+'</div></header>');
h.push('<h1>'+e(model.title)+'</h1>');
h.push('<table class="pr-meta">'+model.meta.map(function(m){return'<tr><th scope="row">'+e(m[0])+'</th><td>'+e(m[1])+'</td></tr>';}).join('')+'</table>');
model.sections.forEach(function(sec){
h.push('<section class="pr-sec" data-sec="'+e(sec.id)+'"><h2>'+e(sec.title)+'</h2>');
if(sec.kind==='kv'){
h.push('<table class="pr-kv">'+sec.rows.map(function(rw){
return'<tr><th scope="row">'+dot(rw.light)+e(rw.label)+'</th><td><b>'+e(rw.cells.map(function(c){return c.t;}).join('   ·   '))+'</b>'+
(rw.note?' <small>('+e(rw.note)+')</small>':'')+'</td></tr>';
}).join('')+'</table>');
}else if(sec.kind==='table'){
h.push('<table class="pr-t"><thead><tr>'+sec.head.map(function(x,j){return'<th scope="col"'+(j?' class="n"':'')+'>'+e(x)+'</th>';}).join('')+'</tr></thead><tbody>'+
sec.rows.map(function(rw){
return'<tr><th scope="row">'+e(rw.label)+'</th>'+rw.cells.map(function(c){return'<td class="n">'+dot(c.light)+e(c.t)+'</td>';}).join('')+'</tr>';
}).join('')+'</tbody></table>');
}else{
h.push('<ul>'+sec.paras.map(function(p){return'<li>'+e(p)+'</li>';}).join('')+'</ul>');
if(sec.link){
if(model.qr)h.push('<img class="pr-qr" alt="QR" src="data:image/png;base64,'+b64(R.qrPng(model.qr,4,4))+'">');
h.push('<p><a href="'+e(sec.link.url)+'"><b>'+e(sec.link.label)+'</b></a>'+(sec.link.scan?'<br><small>'+e(sec.link.scan)+'</small>':'')+'</p>');
}
}
h.push('</section>');
});
var N=model.notes;
h.push('<section class="pr-sec" data-sec="notes"><h2>'+e(N.title)+'</h2><h3>'+e(N.analysis.title)+'</h3><p lang="en">'+e(N.analysis.en)+'</p>'+
(N.analysis.local?'<h3 class="g">'+e(N.analysis.localTitle)+'</h3><p>'+e(N.analysis.local)+'</p>':'')+
'<h3>'+e(N.legal.title)+'</h3><p lang="en">'+e(N.legal.text)+'</p></section>');
var F=model.footer;
h.push('<footer class="pr-foot"><div class="pr-tag">'+e(F.tagline)+'</div><div lang="en">'+e(F.short)+'</div>'+(F.shortLocal?'<div>'+e(F.shortLocal)+'</div>':'')+
'<div>'+e((model.kop[0]||'')+(F.cin?'  ·  '+F.cin:''))+'</div></footer>');
return h.join('');
}
function b64(bytes){var s='';for(var i=0;i<bytes.length;i++)s+=String.fromCharCode(bytes[i]);return typeof btoa==='function'?btoa(s):Buffer.from(s,'binary').toString('base64');}
var CSS='#prBack{position:fixed;inset:0;z-index:120;background:#e9edf4;overflow:auto;-webkit-overflow-scrolling:touch}'+
'.pr-bar{position:sticky;top:0;display:flex;gap:8px;padding:10px 12px;background:#183777;z-index:1}.pr-bar button{font:inherit;font-weight:800;min-height:48px;padding:8px 16px;border-radius:12px;border:2px solid #fff}'+
'.pr-bar .go{background:#fff;color:#183777;flex:1 1 auto}.pr-bar .x{background:none;color:#fff}'+
'.pr-page{background:#fff;max-width:210mm;margin:12px auto;padding:15mm;box-sizing:border-box;color:#1F2433;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",Arial,"Nirmala UI","Noto Sans Devanagari","Noto Sans Telugu","Kohinoor Devanagari","Kohinoor Telugu",sans-serif;overflow-wrap:anywhere}'+
'.pr-page:lang(hi),.pr-page:lang(te){line-height:1.6}'+
'.pr-kop{display:flex;justify-content:space-between;gap:12px;align-items:center;border-bottom:3px solid #183777;padding-bottom:8px}.pr-logo{height:48px;width:auto}.pr-kr{text-align:right;font-size:12px;color:#5C6679}.pr-kr b{color:#183777;font-size:14px}'+
'.pr-page h1{color:#183777;font-size:24px;margin:14px 0 8px}.pr-page h2{color:#183777;font-size:17px;margin:18px 0 6px;padding-bottom:3px;border-bottom:2px solid #EE6602;break-after:avoid}'+
'.pr-page h3{font-size:14px;margin:10px 0 2px}.pr-page h3.g{color:#5C6679}.pr-page table{width:100%;border-collapse:collapse;font-size:13px}.pr-page th,.pr-page td{border:1px solid #D0D6E2;padding:4px 6px;text-align:left;vertical-align:top}'+
'.pr-page thead th{background:#183777;color:#fff}.pr-page tbody tr:nth-child(even){background:#F3F5FA}.pr-page .n{text-align:right;white-space:nowrap}.pr-page tr{break-inside:avoid}'+
'.pr-meta th,.pr-kv th{font-weight:400;color:#5C6679;width:45%}.pr-page small{color:#5C6679}.pr-page ul{margin:4px 0;padding-left:20px}.pr-qr{width:5.6cm;height:5.6cm;image-rendering:pixelated;display:block;margin:8px 0}'+
'.pr-foot{margin-top:18px;border-top:2px solid #EE6602;padding-top:6px;font-size:11px;color:#5C6679}.pr-tag{color:#EE6602;font-weight:800}'+
'@media print{@page{size:A4;margin:15mm}html,body{background:#fff!important}body>*:not(#prBack){display:none!important}#prBack{position:static;overflow:visible;background:#fff}'+
'.pr-bar{display:none!important}.pr-page{margin:0;padding:0;max-width:none;box-shadow:none}.pr-page thead{display:table-header-group}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
function open(model,assets){
close();
if(!document.getElementById('prCss')){var st=document.createElement('style');st.id='prCss';st.textContent=CSS;document.head.appendChild(st);}
var t=model.text,back=document.createElement('div'),keep=document.title,prev=document.activeElement;
back.id='prBack';back.setAttribute('role','dialog');back.setAttribute('aria-modal','true');back.setAttribute('aria-label',model.title);
back.innerHTML='<div class="pr-bar"><button type="button" class="go" id="prGo">'+e(t.prPrint)+'</button><button type="button" class="x" id="prX">'+e(t.prClose)+'</button></div>'+
'<article class="pr-page" lang="'+e(model.lang)+'">'+html(model,assets)+'</article>';
document.body.appendChild(back);
document.title=model.fileBase;
open.keep=keep;open.prev=prev;
document.getElementById('prGo').onclick=function(){window.print();};
document.getElementById('prX').onclick=close;
document.addEventListener('keydown',onKey);
document.getElementById('prGo').focus();
}
function onKey(ev){if(ev.key==='Escape')close();}
function close(){
var b=document.getElementById('prBack');if(!b)return;
b.remove();document.removeEventListener('keydown',onKey);
if(open.keep!==undefined)document.title=open.keep;
if(open.prev&&open.prev.focus)open.prev.focus();
}
return{open:open,close:close,html:html};
});
