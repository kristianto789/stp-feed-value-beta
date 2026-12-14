(function(root,factory){
if(typeof module==='object'&&module.exports)module.exports=factory(require('./core.js'));
else root.STPReport.writers.docx=factory(root.STPReport);
})(typeof self!=='undefined'?self:this,function(R){
'use strict';
var X=R.xml,NAVY='183777',ORANGE='EE6602',GREY='5C6679',ZEBRA='F3F5FA';
var LIGHT={green:'1F9D55',yellow:'E0A800',red:'D93025'};
var W_NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '+
'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '+
'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
function run(text,o){
o=o||{};
var pr=(o.b?'<w:b/>':'')+(o.color?'<w:color w:val="'+o.color+'"/>':'')+(o.sz?'<w:sz w:val="'+o.sz+'"/><w:szCs w:val="'+o.sz+'"/>':'')+(o.u?'<w:u w:val="single"/>':'');
return String(text).split('\n').map(function(ln,i){
return(i?'<w:r><w:br/></w:r>':'')+'<w:r>'+(pr?'<w:rPr>'+pr+'</w:rPr>':'')+'<w:t xml:space="preserve">'+X(ln)+'</w:t></w:r>';
}).join('');
}
function para(inner,o){
o=o||{};
var pr=(o.style?'<w:pStyle w:val="'+o.style+'"/>':'')+(o.keep?'<w:keepNext/>':'')+
(o.border?'<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="'+o.border+'"/></w:pBdr>':'')+
'<w:spacing w:before="'+(o.before||0)+'" w:after="'+(o.after===undefined?80:o.after)+'"/>'+(o.jc?'<w:jc w:val="'+o.jc+'"/>':'');
return'<w:p><w:pPr>'+pr+'</w:pPr>'+inner+'</w:p>';
}
function tc(inner,w,o){
o=o||{};
return'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(o.fill?'<w:shd w:val="clear" w:color="auto" w:fill="'+o.fill+'"/>':'')+'<w:vAlign w:val="center"/></w:tcPr>'+
para(inner,{jc:o.jc,after:0})+'</w:tc>';
}
function table(head,rows,ws){
var grid='<w:tblGrid>'+ws.map(function(w){return'<w:gridCol w:w="'+w+'"/>';}).join('')+'</w:tblGrid>';
var b=function(n){return'<w:'+n+' w:val="single" w:sz="4" w:space="0" w:color="D0D6E2"/>';};
var pr='<w:tblPr><w:tblW w:w="'+ws.reduce(function(a,c){return a+c;},0)+'" w:type="dxa"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(b).join('')+
'</w:tblBorders><w:tblCellMar><w:top w:w="50" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr>';
var h=head?'<w:tr><w:trPr><w:tblHeader/></w:trPr>'+head.map(function(x,j){return tc(run(x,{b:true,color:'FFFFFF',sz:18}),ws[j],{fill:NAVY,jc:j?'right':'left'});}).join('')+'</w:tr>':'';
return'<w:tbl>'+pr+grid+h+rows.map(function(cells,i){
return'<w:tr><w:trPr><w:cantSplit/></w:trPr>'+cells.map(function(c,j){return tc(c.inner,ws[j],{fill:i%2?ZEBRA:null,jc:c.jc});}).join('')+'</w:tr>';
}).join('')+'</w:tbl>';
}
var BIDI={hi:'hi-IN',te:'te-IN'};
var dot=function(light){return light?run('● ',{color:LIGHT[light],sz:20}):'';};
function write(model,assets){
var t=model.text,body=[],CW=10466,qrFile=null;
var logo=assets&&assets.logoPng,size=R.pngSize(logo),rels=[];
var rel=function(type,target,ext){var id='rId'+(rels.length+1);rels.push('<Relationship Id="'+id+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/'+type+'" Target="'+X(target)+'"'+(ext?' TargetMode="External"':'')+'/>');return id;};
rel('styles','styles.xml');var footId=rel('footer','footer1.xml');
var logoRun='';
if(size){
var imgId=rel('image','media/logo.png'),cx=1600000,cy=Math.round(cx*size.h/size.w);
logoRun='<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="1" name="STP logo"/>'+
'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr>'+
'<pic:blipFill><a:blip r:embed="'+imgId+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm>'+
'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
}
var kopRight=model.kop.map(function(k,i){return para(run(k,i===0?{b:true,color:NAVY,sz:21}:{color:GREY,sz:16}),{jc:'right',after:0});}).join('');
body.push('<w:tbl><w:tblPr><w:tblW w:w="'+CW+'" w:type="dxa"/><w:tblBorders><w:bottom w:val="single" w:sz="18" w:space="0" w:color="'+NAVY+'"/></w:tblBorders></w:tblPr>'+
'<w:tblGrid><w:gridCol w:w="3400"/><w:gridCol w:w="'+(CW-3400)+'"/></w:tblGrid><w:tr>'+
'<w:tc><w:tcPr><w:tcW w:w="3400" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'+para(logoRun||run(model.kop[0]||'',{b:true,color:NAVY}),{after:80})+'</w:tc>'+
'<w:tc><w:tcPr><w:tcW w:w="'+(CW-3400)+'" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'+kopRight+para('',{after:60})+'</w:tc></w:tr></w:tbl>');
body.push(para(run(model.title,{b:true,color:NAVY,sz:40}),{before:240,after:120}));
body.push(table(null,model.meta.map(function(m){return[{inner:run(m[0],{color:GREY,sz:18})},{inner:run(m[1],{b:true,sz:21})}];}),[3000,CW-3000]));
model.sections.forEach(function(sec){
body.push(para(run(sec.title,{b:true,color:NAVY,sz:26}),{before:300,after:100,keep:true,border:ORANGE}));
if(sec.kind==='kv'){
body.push(table(null,sec.rows.map(function(rw){
return[{inner:dot(rw.light)+run(rw.label,{sz:19})},
{inner:run(rw.cells.map(function(c){return c.t;}).join('   ·   '),{b:true,sz:20})+(rw.note?run('  ('+rw.note+')',{color:GREY,sz:16}):'')}];
}),[5600,CW-5600]));
}else if(sec.kind==='table'){
var nc=sec.head.length,w0=sec.w0?Math.round(sec.w0*CW):nc===4?3800:4600,ws=[w0];
for(var k=1;k<nc;k++)ws.push(Math.floor((CW-w0)/(nc-1)));
body.push(table(sec.head,sec.rows.map(function(rw){
return[{inner:run(rw.label,{sz:18})}].concat(rw.cells.map(function(c){return{inner:dot(c.light)+run(c.t,{b:true,sz:18}),jc:'right'};}));
}),ws));
}else{
sec.paras.forEach(function(p){body.push(para(run('• '+p,{sz:19}),{after:60}));});
if(sec.link){
var lid=rel('hyperlink',sec.link.url,true),qrRun='';
if(model.qr){
var qid=rel('image','media/qr.png'),qcx=2016000;
qrFile=R.qrPng(model.qr,4,4);
qrRun='<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+qcx+'" cy="'+qcx+'"/><wp:docPr id="2" name="Scenario QR"/>'+
'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="qr.png"/><pic:cNvPicPr/></pic:nvPicPr>'+
'<pic:blipFill><a:blip r:embed="'+qid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+qcx+'" cy="'+qcx+'"/></a:xfrm>'+
'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
body.push(para(qrRun,{before:120,after:40,keep:true}));
}
body.push(para('<w:hyperlink r:id="'+lid+'">'+run(sec.link.label,{b:true,color:'1E4489',u:true,sz:21})+'</w:hyperlink>',{before:model.qr?0:120,after:20}));
if(sec.link.scan)body.push(para(run(sec.link.scan,{color:GREY,sz:17})));
}
}
});
var N=model.notes;
body.push(para(run(N.title,{b:true,color:NAVY,sz:26}),{before:300,after:100,keep:true,border:ORANGE}));
body.push(para(run(N.analysis.title,{b:true,sz:20}),{after:40,keep:true}));
body.push(para(run(N.analysis.en,{sz:19})));
if(N.analysis.local){body.push(para(run(N.analysis.localTitle,{b:true,color:GREY,sz:18}),{after:20,keep:true}));body.push(para(run(N.analysis.local,{sz:19})));}
body.push(para(run(N.legal.title,{b:true,sz:20}),{before:120,after:40,keep:true}));
body.push(para(run(N.legal.text,{sz:18})));
var sect='<w:sectPr><w:footerReference w:type="default" r:id="'+footId+'"/><w:pgSz w:w="11906" w:h="16838"/>'+
'<w:pgMar w:top="720" w:right="720" w:bottom="1300" w:left="720" w:header="400" w:footer="360" w:gutter="0"/></w:sectPr>';
var doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document '+W_NS+'><w:body>'+body.join('')+sect+'</w:body></w:document>';
var F=model.footer,pageTpl=model.text.page.split(/\{a\}|\{b\}/);
var field=function(name){return'<w:r><w:rPr><w:color w:val="'+GREY+'"/><w:sz w:val="14"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:color w:val="'+GREY+'"/><w:sz w:val="14"/></w:rPr><w:instrText xml:space="preserve"> '+name+' </w:instrText></w:r><w:r><w:rPr><w:color w:val="'+GREY+'"/><w:sz w:val="14"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:color w:val="'+GREY+'"/><w:sz w:val="14"/></w:rPr><w:t>1</w:t></w:r><w:r><w:rPr><w:color w:val="'+GREY+'"/><w:sz w:val="14"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>';};
var footer='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:ftr '+W_NS+'>'+
'<w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="8" w:space="4" w:color="'+ORANGE+'"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="'+CW+'"/></w:tabs><w:spacing w:after="20"/></w:pPr>'+
run(F.tagline,{b:true,color:ORANGE,sz:17})+'<w:r><w:tab/></w:r>'+run(pageTpl[0],{color:GREY,sz:14})+field('PAGE')+run(pageTpl[1]||'',{color:GREY,sz:14})+field('NUMPAGES')+run(pageTpl[2]||'',{color:GREY,sz:14})+'</w:p>'+
para(run(F.short,{color:GREY,sz:13}),{after:0})+(F.shortLocal?para(run(F.shortLocal,{color:GREY,sz:13}),{after:0}):'')+para(run((model.kop[0]||'')+(F.cin?'  ·  '+F.cin:''),{color:GREY,sz:12}),{after:0})+'</w:ftr>';
var styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
'<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Nirmala UI" w:eastAsia="Arial"/><w:color w:val="1F2433"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="en-IN"'+(BIDI[model.lang]?' w:bidi="'+BIDI[model.lang]+'"':'')+'/></w:rPr></w:rPrDefault>'+
'<w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+
'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>'+
'<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:left w:w="108" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>';
var files=[
{name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'+
'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'+
'<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'+
'<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'+
'<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'},
{name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'+
'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'},
{name:'docProps/core.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'+
'<dc:title>'+X(model.title)+'</dc:title><dc:creator>STP Feed Value</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">'+model.iso+'T00:00:00Z</dcterms:created></cp:coreProperties>'},
{name:'word/document.xml',data:doc},
{name:'word/styles.xml',data:styles},
{name:'word/footer1.xml',data:footer},
{name:'word/_rels/document.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rels.join('')+'</Relationships>'}
];
if(size)files.push({name:'word/media/logo.png',data:logo});
if(qrFile)files.push({name:'word/media/qr.png',data:qrFile});
return R.zip(files);
}
return write;
});
