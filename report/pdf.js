(function(root,factory){
if(typeof module==='object'&&module.exports)module.exports=factory(require('./core.js'));
else root.STPReport.writers.pdf=factory(root.STPReport);
})(typeof self!=='undefined'?self:this,function(R){
'use strict';
var PW=595.28,PH=841.89,M=40,CW=PW-2*M,FOOT=64;
var NAVY=[0.094,0.216,0.467],ORANGE=[0.933,0.4,0.008],INK=[0.12,0.14,0.2],GREY=[0.36,0.4,0.48],LINE=[0.82,0.85,0.9],ZEBRA=[0.955,0.965,0.985];
var LIGHT={green:[0.12,0.62,0.33],yellow:[0.9,0.66,0.02],red:[0.85,0.19,0.15]};
function ttf(bytes,name){
var dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),T={};
for(var i=0,n=dv.getUint16(4);i<n;i++){
var o=12+16*i;T[String.fromCharCode(bytes[o],bytes[o+1],bytes[o+2],bytes[o+3])]=dv.getUint32(o+8);
}
var u16=function(o){return dv.getUint16(o);},i16=function(o){return dv.getInt16(o);};
var upm=u16(T.head+18),k=1000/upm,nhm=u16(T.hhea+34),map={};
var cm=T.cmap,best=null;
for(var j=0,nt=u16(cm+2);j<nt;j++){
var pid=u16(cm+4+8*j),eid=u16(cm+6+8*j),off=cm+dv.getUint32(cm+8+8*j),fmt=u16(off);
if(pid===3&&eid===10&&fmt===12)best=off;else if(!best&&pid===3&&eid===1&&fmt===4)best=off;
}
if(u16(best)===12){
for(var g=0,ng=dv.getUint32(best+12);g<ng;g++){
var q=best+16+12*g,c0=dv.getUint32(q),c1=dv.getUint32(q+4),g0=dv.getUint32(q+8);
for(var c=c0;c<=c1;c++)map[c]=g0+c-c0;
}
}else{
var seg=u16(best+6),ends=best+14,starts=ends+seg+2,deltas=starts+seg,ros=deltas+seg;
for(var s2=0;s2<seg;s2+=2){
var st=u16(starts+s2),en=u16(ends+s2),de=i16(deltas+s2),ro=u16(ros+s2);
for(var cc=st;cc<=en&&cc!==0xFFFF;cc++){
var gid=ro?u16(ros+s2+ro+2*(cc-st)):cc;
if(ro&&gid)gid=(gid+de)&0xFFFF;else if(!ro)gid=(cc+de)&0xFFFF;
if(gid)map[cc]=gid;
}
}
}
return{
name:name,bytes:bytes,map:map,used:{},
adv:function(gid){return Math.round(u16(T.hmtx+4*Math.min(gid,nhm-1))*k);},
bbox:[i16(T.head+36),i16(T.head+38),i16(T.head+40),i16(T.head+42)].map(function(v){return Math.round(v*k);}),
asc:Math.round(i16(T.hhea+4)*k),desc:Math.round(i16(T.hhea+6)*k),
cap:T['OS/2']&&u16(T['OS/2'])>=2?Math.round(i16(T['OS/2']+88)*k):714
};
}
var FONT=[];
var SUBST={'→':'->','←':'<-','≥':'>=','≤':'<=','≈':'~','…':'...','‘':"'",'’':"'",'“':'"','”':'"'};
function subst(s){return String(s).replace(/[→←≥≤≈…‘’“”]/g,function(c){return FONT[0]&&FONT[0].map[c.codePointAt(0)]?c:SUBST[c];});}
function glyphs(s,bold){
var f=FONT[bold?1:0],out=[];
Array.from(subst(s)).forEach(function(ch){var cp=ch.codePointAt(0),g=f.map[cp];if(!g){cp=63;g=f.map[63];}out.push([g,cp]);});
return out;
}
function width(s,size,bold){
var f=FONT[bold?1:0];
return glyphs(s,bold).reduce(function(a,g){return a+f.adv(g[0]);},0)*size/1000;
}
function pdfStr(s){return'('+String(s).replace(/[^\x20-\x7E]/g,'').replace(/[()\\]/g,'\\$&')+')';}
function utf16(s){
var h='FEFF';
for(var i=0;i<s.length;i++)h+=('000'+s.charCodeAt(i).toString(16).toUpperCase()).slice(-4);
return'<'+h+'>';
}
var n2=function(v){return(Math.round(v*100)/100).toString();};
var rgb=function(c,stroke){return n2(c[0])+' '+n2(c[1])+' '+n2(c[2])+(stroke?' RG':' rg');};
function svgPath(d){
var i=0,out=[],cx=0,cy=0,sx=0,sy=0,lc=null,cmd='',prev='';
var ws=function(){while(i<d.length&&/[\s,]/.test(d[i]))i++;};
var num=function(){ws();var m=/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/.exec(d.slice(i));if(!m)throw new Error('svg');i+=m[0].length;return parseFloat(m[0]);};
var flag=function(){ws();var f=d[i++];if(f!=='0'&&f!=='1')throw new Error('svg flag');return f==='1';};
var more=function(){ws();return i<d.length&&/[-+.\d]/.test(d[i]);};
var C=function(x1,y1,x2,y2,x,y){out.push(n2(x1)+' '+n2(y1)+' '+n2(x2)+' '+n2(y2)+' '+n2(x)+' '+n2(y)+' c');lc=[x2,y2];cx=x;cy=y;};
while(true){
ws();if(i>=d.length)break;
if(/[a-zA-Z]/.test(d[i]))cmd=d[i++];else if(!cmd)throw new Error('svg');
var rel=cmd===cmd.toLowerCase(),U=cmd.toUpperCase(),ox=rel?cx:0,oy=rel?cy:0;
if(U==='Z'){out.push('h');cx=sx;cy=sy;lc=null;prev='Z';continue;}
do{
ox=rel?cx:0;oy=rel?cy:0;
if(U==='M'){cx=num()+ox;cy=num()+oy;sx=cx;sy=cy;out.push(n2(cx)+' '+n2(cy)+' m');lc=null;U='L';cmd=rel?'l':'L';}
else if(U==='L'){cx=num()+ox;cy=num()+oy;out.push(n2(cx)+' '+n2(cy)+' l');lc=null;}
else if(U==='H'){cx=num()+ox;out.push(n2(cx)+' '+n2(cy)+' l');lc=null;}
else if(U==='V'){cy=num()+oy;out.push(n2(cx)+' '+n2(cy)+' l');lc=null;}
else if(U==='C'){var a1=num()+ox,b1=num()+oy,a2=num()+ox,b2=num()+oy;C(a1,b1,a2,b2,num()+ox,num()+oy);}
else if(U==='S'){
var r1=lc&&/[CS]/i.test(prev)?[2*cx-lc[0],2*cy-lc[1]]:[cx,cy];
var s2x=num()+ox,s2y=num()+oy;C(r1[0],r1[1],s2x,s2y,num()+ox,num()+oy);
}
else if(U==='Q'||U==='T'){
var qx,qy;
if(U==='Q'){qx=num()+ox;qy=num()+oy;}else{qx=lc&&/[QT]/i.test(prev)?2*cx-lc[0]:cx;qy=lc&&/[QT]/i.test(prev)?2*cy-lc[1]:cy;}
var ex=num()+ox,ey=num()+oy,x0=cx,y0=cy;
C(x0+2/3*(qx-x0),y0+2/3*(qy-y0),ex+2/3*(qx-ex),ey+2/3*(qy-ey),ex,ey);lc=[qx,qy];
}
else if(U==='A'){var rx=num(),ry=num(),ph=num(),fa=flag(),fs=flag(),ax=num()+ox,ay=num()+oy;arc(cx,cy,rx,ry,ph,fa,fs,ax,ay,C);cx=ax;cy=ay;lc=null;}
else throw new Error('svg cmd '+cmd);
prev=U;
}while(more());
}
return out.join('\n');
}
function arc(x1,y1,rx,ry,phi,fa,fs,x2,y2,C){
if(rx===0||ry===0){C(x1,y1,x2,y2,x2,y2);return;}
rx=Math.abs(rx);ry=Math.abs(ry);
var p=phi*Math.PI/180,cp=Math.cos(p),sp=Math.sin(p);
var dx=(x1-x2)/2,dy=(y1-y2)/2,x1p=cp*dx+sp*dy,y1p=-sp*dx+cp*dy;
var lam=x1p*x1p/(rx*rx)+y1p*y1p/(ry*ry);if(lam>1){rx*=Math.sqrt(lam);ry*=Math.sqrt(lam);}
var num=rx*rx*ry*ry-rx*rx*y1p*y1p-ry*ry*x1p*x1p,den=rx*rx*y1p*y1p+ry*ry*x1p*x1p;
var co=(fa===fs?-1:1)*Math.sqrt(Math.max(0,num/den));
var cxp=co*rx*y1p/ry,cyp=-co*ry*x1p/rx,ccx=cp*cxp-sp*cyp+(x1+x2)/2,ccy=sp*cxp+cp*cyp+(y1+y2)/2;
var ang=function(ux,uy,vx,vy){var a=Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy);return a;};
var t1=ang(1,0,(x1p-cxp)/rx,(y1p-cyp)/ry),dt=ang((x1p-cxp)/rx,(y1p-cyp)/ry,(-x1p-cxp)/rx,(-y1p-cyp)/ry);
if(!fs&&dt>0)dt-=2*Math.PI;else if(fs&&dt<0)dt+=2*Math.PI;
var n=Math.ceil(Math.abs(dt)/(Math.PI/2)),step=dt/n,k=4/3*Math.tan(step/4);
var pt=function(t){return[ccx+rx*Math.cos(t)*cp-ry*Math.sin(t)*sp,ccy+rx*Math.cos(t)*sp+ry*Math.sin(t)*cp];};
var dv=function(t){return[-rx*Math.sin(t)*cp-ry*Math.cos(t)*sp,-rx*Math.sin(t)*sp+ry*Math.cos(t)*cp];};
for(var j=0;j<n;j++){
var a=t1+j*step,b=a+step,P0=pt(a),P3=pt(b),D0=dv(a),D3=dv(b);
C(P0[0]+k*D0[0],P0[1]+k*D0[1],P3[0]-k*D3[0],P3[1]-k*D3[1],P3[0],P3[1]);
}
}
function svgLogo(svg,x,yTop,w){
var vb=(/viewBox="([^"]+)"/.exec(svg)||[0,'0 0 100 100'])[1].split(/[\s,]+/).map(Number),s=w/vb[2],o=['q',n2(s)+' 0 0 '+n2(-s)+' '+n2(x-vb[0]*s)+' '+n2(yTop+vb[1]*s)+' cm'];
svg.replace(/<path\b([^>]*)>/g,function(m,at){
var dd=(/\sd="([^"]+)"/.exec(at)||[])[1],fill=(/fill="(#[0-9a-fA-F]{6})"/.exec(at)||[0,'#183777'])[1],eo=/fill-rule="evenodd"/.test(at);
if(!dd)return m;
var c=[1,3,5].map(function(k){return parseInt(fill.slice(k,k+2),16)/255;});
o.push(rgb(c),svgPath(dd),eo?'f*':'f');
return m;
});
o.push('Q');
return{ops:o.join('\n'),h:vb[3]*s};
}
function Doc(){this.pages=[];this.page=null;}
Doc.prototype.add=function(){this.page={ops:[],annots:[]};this.pages.push(this.page);return this.page;};
Doc.prototype.op=function(s){this.page.ops.push(s);};
Doc.prototype.rect=function(x,y,w,h,fill,stroke){
this.op((fill?rgb(fill)+' ':'')+(stroke?rgb(stroke,true)+' 0.6 w ':'')+n2(x)+' '+n2(y)+' '+n2(w)+' '+n2(h)+' re '+(fill&&stroke?'B':fill?'f':'S'));
};
Doc.prototype.line=function(x1,y1,x2,y2,col,lw){this.op(rgb(col,true)+' '+n2(lw||0.6)+' w '+n2(x1)+' '+n2(y1)+' m '+n2(x2)+' '+n2(y2)+' l S');};
Doc.prototype.dot=function(x,y,r,col){
var k=0.5523*r;
this.op(rgb(col)+' '+[n2(x+r),n2(y),'m',n2(x+r),n2(y+k),n2(x+k),n2(y+r),n2(x),n2(y+r),'c',n2(x-k),n2(y+r),n2(x-r),n2(y+k),n2(x-r),n2(y),'c',
n2(x-r),n2(y-k),n2(x-k),n2(y-r),n2(x),n2(y-r),'c',n2(x+k),n2(y-r),n2(x+r),n2(y-k),n2(x+r),n2(y),'c','f'].join(' '));
};
Doc.prototype.text=function(x,y,s,size,bold,col){
if(!s)return;
var f=FONT[bold?1:0],hex=glyphs(s,bold).map(function(g){f.used[g[0]]=g[1];return('000'+g[0].toString(16).toUpperCase()).slice(-4);}).join('');
this.op('BT /'+(bold?'F2':'F1')+' '+n2(size)+' Tf '+rgb(col||INK)+' '+n2(x)+' '+n2(y)+' Td <'+hex+'> Tj ET');
};
Doc.prototype.image=function(x,y,w,h){this.op('q '+rgb(INK)+' '+n2(w)+' 0 0 '+n2(h)+' '+n2(x)+' '+n2(y)+' cm /Im1 Do Q');this.page.qr=true;};
Doc.prototype.link=function(x,y,w,h,url){this.page.annots.push({rect:[x,y,x+w,y+h],url:url});};
function wrap(s,size,bold,maxW){
var out=[];
String(s).split('\n').forEach(function(para){
var words=para.split(/ +/),line='';
words.forEach(function(w){
while(width(w,size,bold)>maxW){
var k=w.length;while(k>1&&width((line?line+' ':'')+w.slice(0,k),size,bold)>maxW)k--;
if(k<=1&&line){out.push(line);line='';continue;}
out.push((line?line+' ':'')+w.slice(0,k));line='';w=w.slice(k);
}
var test=line?line+' '+w:w;
if(width(test,size,bold)<=maxW)line=test;else{if(line)out.push(line);line=w;}
});
out.push(line);
});
return out;
}
function write(model,assets){
if(!assets||!assets.fonts)throw new Error('report fonts missing');
FONT=[ttf(assets.fonts.regular,'STPRPA+NotoSans-Regular'),ttf(assets.fonts.bold,'STPRPB+NotoSans-Bold')];
var doc=new Doc(),y=0,t=model.text,top=PH-M;
var newPage=function(){doc.add();y=top;if(doc.pages.length>1){doc.text(M,y-9,model.title,9,true,NAVY);doc.line(M,y-14,PW-M,y-14,LINE);y-=26;}};
var need=function(h){if(y-h<M+FOOT)newPage();};
var para=function(s,size,bold,col,x,w,lead){
lead=lead||size*1.32;x=x||M;w=w||CW;
wrap(s,size,bold,w).forEach(function(ln){need(lead);doc.text(x,y-size,ln,size,bold,col);y-=lead;});
};
var heading=function(s){need(40);y-=10;doc.text(M,y-13,s,13,true,NAVY);doc.rect(M,y-19,34,2.2,ORANGE);y-=27;};
newPage();
var logoH=0;
if(assets&&assets.logoSvg){var L=svgLogo(assets.logoSvg,M,top,118);doc.op(L.ops);logoH=L.h;}
var ky=top;
model.kop.forEach(function(k,i){var sz=i===0?10.5:8.2,b=i===0;doc.text(PW-M-width(k,sz,b),ky-sz,k,sz,b,i===0?NAVY:GREY);ky-=sz+3.5;});
y=Math.min(top-logoH,ky)-10;
doc.rect(M,y,CW,1.6,NAVY);doc.rect(M,y-3,CW,1,ORANGE);y-=16;
doc.text(M,y-20,model.title,20,true,NAVY);y-=32;
var colW=CW/2;
model.meta.forEach(function(m,i){
var x=M+(i%2)*colW;if(i%2===0)need(30);
doc.text(x,y-8,m[0],8,false,GREY);doc.text(x,y-21,m[1],11,true,INK);
if(i%2===1||i===model.meta.length-1)y-=30;
});
model.sections.forEach(function(sec){
if(sec.kind==='table'&&sec.rows.length<=6)need(46+18+sec.rows.length*19);
heading(sec.title);
if(sec.kind==='kv')kv(sec);else if(sec.kind==='table')table(sec);else text(sec);
});
var N=model.notes;heading(N.title);
doc.text(M,y-10,N.analysis.title,10,true,INK);y-=15;para(N.analysis.en,9.5,false,INK);
if(N.analysis.local){y-=3;doc.text(M,y-9,N.analysis.localTitle,9,true,GREY);y-=13;para(N.analysis.local,9.5,false,INK);}
y-=6;need(15+wrap(N.legal.text,9,false,CW).length*9*1.32);doc.text(M,y-10,N.legal.title,10,true,INK);y-=15;para(N.legal.text,9,false,INK);
function kv(sec){
sec.rows.forEach(function(rw,i){
var lw=CW*0.52,vx=M+lw+8,vw=CW-lw-8;
var vals=rw.cells.map(function(c){return c.t;}).join('   ·   ')+(rw.note?'  ('+rw.note+')':'');
var L1=wrap(rw.label,9.5,false,lw-22),L2=wrap(vals,10,true,vw),h=Math.max(L1.length*12.5,L2.length*13)+8;
need(h);if(i%2===0)doc.rect(M,y-h,CW,h,ZEBRA);
if(rw.light)doc.dot(M+9,y-10.5,4.2,LIGHT[rw.light]);
L1.forEach(function(ln,k){doc.text(M+(rw.light?20:6),y-12-k*12.5,ln,9.5,false,INK);});
L2.forEach(function(ln,k){doc.text(vx,y-12.5-k*13,ln,10,true,INK);});
y-=h;
});
}
function table(sec){
var nc=sec.head.length,w0=sec.w0||(nc===4?0.37:0.44),ws=[w0*CW],rest=(CW-ws[0])/(nc-1);
for(var k=1;k<nc;k++)ws.push(rest);
var drawHead=function(){
need(22);doc.rect(M,y-18,CW,18,NAVY);var x=M;
sec.head.forEach(function(h,j){var tx=j===0?x+6:x+ws[j]-6-width(h,8.6,true);doc.text(tx,y-12.5,h,8.6,true,[1,1,1]);x+=ws[j];});
y-=18;
};
drawHead();
sec.rows.forEach(function(rw,i){
var cells=[rw.label].concat(rw.cells.map(function(c){return c.t;})),lines=cells.map(function(s,j){return wrap(s,9,j>0,ws[j]-12);});
var h=Math.max.apply(null,lines.map(function(l){return l.length;}))*11.5+7;
if(y-h<M+FOOT){newPage();drawHead();}
if(i%2===1)doc.rect(M,y-h,CW,h,ZEBRA);
var x=M;
lines.forEach(function(ls,j){
var cellObj=j>0?rw.cells[j-1]:null,col=INK;
if(cellObj&&cellObj.light)doc.dot(x+9,y-9.5,3.4,LIGHT[cellObj.light]);
ls.forEach(function(ln,q){
var tx=j===0?x+6:x+ws[j]-6-width(ln,9,true);
doc.text(tx,y-11-q*11.5,ln,9,j>0,col);
});
x+=ws[j];
});
doc.line(M,y-h,PW-M,y-h,LINE,0.4);
y-=h;
});
}
function text(sec){
sec.paras.forEach(function(p){para('• '+p,9.5,false,INK);y-=2;});
if(sec.link){
var Q=160,lab=sec.link.label;
need(Q+14);y-=8;
if(model.qr)doc.image(M,y-Q,Q,Q);
var tx=model.qr?M+Q+14:M,lw=width(lab,10.5,true),o=model.qr?70:14;
doc.text(tx,y-o,lab,10.5,true,NAVY);
doc.line(tx,y-o-2.5,tx+lw,y-o-2.5,NAVY,0.6);
doc.link(tx,y-o-6,lw,16,sec.link.url);
if(model.qr&&sec.link.scan)doc.text(tx,y-o-18,sec.link.scan,8.5,false,GREY);
y-=model.qr?Q+6:30;
}
}
var n=doc.pages.length;
doc.pages.forEach(function(pg,i){
doc.page=pg;var fy=M+FOOT-14;
doc.line(M,fy+8,PW-M,fy+8,ORANGE,0.8);
doc.text(M,fy-2,model.footer.tagline,8.5,true,ORANGE);
var pl=model.text.page.replace('{a}',i+1).replace('{b}',n);
doc.text(PW-M-width(pl,8,false),fy-2,pl,8,false,GREY);
var yy=fy-13;
wrap(model.footer.short,6.8,false,CW).forEach(function(ln){doc.text(M,yy,ln,6.8,false,GREY);yy-=8.4;});
doc.text(M,yy,(model.kop[0]||'')+(model.footer.cin?'  ·  '+model.footer.cin:''),6.2,false,GREY);
});
return serialize(doc,model);
}
function bin(bytes){var o='';for(var i=0;i<bytes.length;i+=8192)o+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));return o;}
function serialize(doc,model){
var objs=[],add=function(s){objs.push(s);return objs.length;};
var catalog=add(''),pages=add('');
var fonts=FONT.map(function(f){
var ff=add('<< /Length '+f.bytes.length+' /Length1 '+f.bytes.length+' >>\nstream\n'+bin(f.bytes)+'\nendstream');
var fd=add('<< /Type /FontDescriptor /FontName /'+f.name+' /Flags 32 /FontBBox ['+f.bbox.join(' ')+'] /ItalicAngle 0 /Ascent '+f.asc+
' /Descent '+f.desc+' /CapHeight '+f.cap+' /StemV 80 /FontFile2 '+ff+' 0 R >>');
var gids=Object.keys(f.used).map(Number).sort(function(a,b){return a-b;});
var w=gids.map(function(g){return g+' ['+f.adv(g)+']';}).join(' ');
var cid=add('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /'+f.name+' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor '+
fd+' 0 R /DW 1000 /W ['+w+'] /CIDToGIDMap /Identity >>');
var hx=function(n){return('000'+n.toString(16).toUpperCase()).slice(-4);},blocks=[];
for(var i=0;i<gids.length;i+=100){
var part=gids.slice(i,i+100);
blocks.push(part.length+' beginbfchar\n'+part.map(function(g){
var cp=f.used[g],u=cp>0xFFFF?hx(0xD800+((cp-0x10000)>>10))+hx(0xDC00+((cp-0x10000)&0x3FF)):hx(cp);
return'<'+hx(g)+'> <'+u+'>';
}).join('\n')+'\nendbfchar');
}
var cmap='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n'+
'/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n'+blocks.join('\n')+
'\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';
var tu=add('<< /Length '+cmap.length+' >>\nstream\n'+cmap+'\nendstream');
return add('<< /Type /Font /Subtype /Type0 /BaseFont /'+f.name+' /Encoding /Identity-H /DescendantFonts ['+cid+' 0 R] /ToUnicode '+tu+' 0 R >>');
});
var im=null;
if(model.qr){
var n=model.qr.size,rowB=Math.ceil(n/8),px=new Uint8Array(rowB*n);
for(var yy=0;yy<n;yy++)for(var xx=0;xx<n;xx++)if(model.qr.dark(xx,yy))px[yy*rowB+(xx>>3)]|=0x80>>(xx&7);
im=add('<< /Type /XObject /Subtype /Image /Width '+n+' /Height '+n+' /ImageMask true /BitsPerComponent 1 /Decode [1 0] /Interpolate false /Length '+px.length+
' >>\nstream\n'+bin(px)+'\nendstream');
}
var info=add('<< /Title '+utf16(model.title+' - '+model.iso)+' /Producer (STP Feed Value) /Creator (STP Feed Value) >>');
var kids=[];
doc.pages.forEach(function(pg){
var content=pg.ops.join('\n'),cid=add('<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream');
var annots=pg.annots.map(function(a){return add('<< /Type /Annot /Subtype /Link /Rect ['+a.rect.map(n2).join(' ')+'] /Border [0 0 0] /A << /S /URI /URI '+pdfStr(a.url)+' >> >>');});
kids.push(add('<< /Type /Page /Parent '+pages+' 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /Font << /F1 '+fonts[0]+' 0 R /F2 '+fonts[1]+' 0 R >>'+
(pg.qr&&im?' /XObject << /Im1 '+im+' 0 R >>':'')+' >> /Contents '+cid+' 0 R'+
(annots.length?' /Annots ['+annots.map(function(k){return k+' 0 R';}).join(' ')+']':'')+' >>'));
});
objs[catalog-1]='<< /Type /Catalog /Pages '+pages+' 0 R /Lang '+pdfStr(model.lang)+' >>';
objs[pages-1]='<< /Type /Pages /Kids ['+kids.map(function(k){return k+' 0 R';}).join(' ')+'] /Count '+kids.length+' >>';
var out='%PDF-1.4\n%\u00E2\u00E3\u00CF\u00D3\n',offs=[];
objs.forEach(function(o,i){offs.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n';});
var xref=out.length;
out+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'+offs.map(function(o){return('0000000000'+o).slice(-10)+' 00000 n \n';}).join('');
out+='trailer\n<< /Size '+(objs.length+1)+' /Root '+catalog+' 0 R /Info '+info+' 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
var b=new Uint8Array(out.length);for(var i=0;i<out.length;i++)b[i]=out.charCodeAt(i)&0xFF;
return b;
}
write.svgPath=svgPath;write.width=width;write.ttf=ttf;write.SUBST=SUBST;
return write;
});
