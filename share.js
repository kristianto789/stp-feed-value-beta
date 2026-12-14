(function(){
'use strict';
function whatsapp(text,to){
var url='https://wa.me/'+(/^\d{8,15}$/.test(to||'')?to:'')+'?text='+encodeURIComponent(text);
var w=window.open(url,'_blank');
if(w)w.opener=null;else location.href=url;
}
function publicBase(u){
var m=/^https?:\/\/([a-z0-9.-]+)(:\d+)?(\/[^?#\s]*)?/i.exec(String(u||'').trim());
if(!m)return'';
var h=m[1].toLowerCase();
if(!/\./.test(h)||/^(localhost|0\.0\.0\.0)$|\.local$|\.localhost$|^127\.|^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(h))return'';
var path=(m[3]||'/').replace(/[^/]*\.[^/]*$/,'');
return m[0].slice(0,m[0].indexOf('//')+2)+h+(m[2]||'')+(/\/$/.test(path)?path:path+'/');
}
function linkBase(href,publicUrl){
var own=publicBase(href);
if(own)return own;
var pu=String(publicUrl||'');
return/^https:\/\//i.test(pu)?publicBase(pu):'';
}
var api={whatsapp:whatsapp,linkBase:linkBase};
if(typeof module==='object'&&module.exports)module.exports=api;else window.STPShare=api;
})();
