// pix_ui.js — piksel arayüz: Pixelify Sans (SIL OFL 1.1, fonts/OFL-PixelifySans.txt), basamaklı köşeli çerçeveli paneller,
// piksel düğmeler, piksel saat göstergesi, mini harita çerçevesi. Yalnızca piksel görünümde (PX.isOn) devreye girer.
(function(){
var G=window, PX=G.PX;
var FAM="'Pixelify Sans'";
G.PXFONT=null;
try{ if(G.FontFace&&document.fonts){ var ff=new FontFace('Pixelify Sans','url(fonts/PixelifySans.woff2) format("woff2")',{weight:'400 700',unicodeRange:'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212,U+FEFF,U+FFFD'}); ff.load().then(function(f){ document.fonts.add(f); G.PXFONT=FAM; }).catch(function(){}); var ff2=new FontFace('Pixelify Sans','url(fonts/PixelifySans-ext.woff2) format("woff2")',{weight:'400 700',unicodeRange:'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+20A0-20C0,U+A720-A7FF'}); ff2.load().then(function(f){ document.fonts.add(f); }).catch(function(){}); } }catch(e){}
var UI=PX.UI={ink:'#1b1424', panel:'#2a2035', panel2:'#3a2d48', cream:'#f3e6c8', gold:'#f4b03e', red:'#e8434f', green:'#7ad66a', blue:'#5ab4e8'};
// --- yazı ailesi: arayüzde piksel yazı ---
var P=CanvasRenderingContext2D.prototype, fd=Object.getOwnPropertyDescriptor(P,'font');
if(fd&&fd.set&&!P._pxf){ P._pxf=1; Object.defineProperty(P,'font',{configurable:true,get:function(){ return fd.get.call(this); },set:function(v){
  if(G.PXFONT&&PX.isOn&&!G._worldR&&typeof v==='string'&&v.indexOf('Pixelify')<0){ var m=v.match(/^(.*?)(\d+(?:\.\d+)?)px\s*(.*)$/); if(m){ var sz=Math.max(8,Math.round(parseFloat(m[2])*1.08)); v=m[1].replace(/\b(800|900)\b/,'700')+sz+'px '+FAM+',system-ui,sans-serif'; } }
  fd.set.call(this,v); }}); }
// --- basamaklı köşe (piksel çerçeve) ---
var _rr=G.rr;
G.rr=function(c,x,y,w,h,r){ if(!PX.isOn||G._worldR||w<6||h<6) return _rr(c,x,y,w,h,r); var s=Math.max(2,Math.min(6,Math.round(Math.min(r||4,w/3,h/3)/2))), s2=s*2;
  x=Math.round(x); y=Math.round(y); w=Math.round(w); h=Math.round(h);
  c.beginPath(); c.moveTo(x+s2,y); c.lineTo(x+w-s2,y); c.lineTo(x+w-s2,y+s); c.lineTo(x+w-s,y+s); c.lineTo(x+w-s,y+s2); c.lineTo(x+w,y+s2); c.lineTo(x+w,y+h-s2); c.lineTo(x+w-s,y+h-s2); c.lineTo(x+w-s,y+h-s); c.lineTo(x+w-s2,y+h-s); c.lineTo(x+w-s2,y+h);
  c.lineTo(x+s2,y+h); c.lineTo(x+s2,y+h-s); c.lineTo(x+s,y+h-s); c.lineTo(x+s,y+h-s2); c.lineTo(x,y+h-s2); c.lineTo(x,y+s2); c.lineTo(x+s,y+s2); c.lineTo(x+s,y+s); c.lineTo(x+s2,y+s); c.closePath(); };
// çerçeveli panel: koyu dolgu + krem iç kenar + koyu dış kenar + alt gölge
PX.panel=function(x,y,w,h,fill,edge){ var c=ctx; c.save(); c.fillStyle='rgba(0,0,0,.35)'; rr(c,x+2,y+3,w,h,8); c.fill(); c.fillStyle=UI.ink; rr(c,x-2,y-2,w+4,h+4,9); c.fill(); c.fillStyle=edge||UI.cream; rr(c,x,y,w,h,8); c.fill(); c.fillStyle=fill||UI.panel; rr(c,x+2,y+2,w-4,h-4,6); c.fill(); c.fillStyle='rgba(255,255,255,.07)'; c.fillRect(Math.round(x+6),Math.round(y+3),Math.round(w-12),2); c.restore(); };
/* el çizimi arayüz seti (gorsel/ui.png): ahşap + pirinç köşeli çerçeve 9 dilimle; içi koyu kalır (yazılar okunur) */
var UIM=null, UII=null; try{ fetch('gorsel/ui.json').then(function(r){ return r.json(); }).then(function(m){ var i=new Image(); i.onload=function(){ UIM=m; UII=i; }; i.src='gorsel/ui.png'; }).catch(function(){}); }catch(e){}
PX.ui=function(n){ return UII&&UIM&&UIM[n]?{i:UII,r:UIM[n]}:null; };
PX.uiDraw=function(c,n,x,y,w,h){ var u=PX.ui(n); if(!u) return false; var r=u.r; if(h==null) h=w*r[3]/r[2]; c.drawImage(u.i,r[0],r[1],r[2],r[3],Math.round(x),Math.round(y),Math.round(w),Math.round(h)); return true; };
var _panel0=PX.panel;
PX.panel=function(x,y,w,h,fill,edge){ var u=PX.ui('kare'); if(!u||w<30||h<24) return _panel0.apply(this,arguments);
  var c=ctx, r=u.r, I=u.i, sb=21, db=Math.max(7,Math.min(13,Math.round(Math.min(w,h)/4))), sx=r[0], sy=r[1], sw=r[2], sh2=r[3]; x=Math.round(x); y=Math.round(y); w=Math.round(w); h=Math.round(h);
  c.save(); c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(x+2,y+3,w,h); var ins=Math.round(db*0.62); c.fillStyle=fill||'#2b1e1a'; c.fillRect(x+ins,y+ins,w-ins*2,h-ins*2);
  c.fillStyle='rgba(255,255,255,.06)'; c.fillRect(x+ins,y+ins,w-ins*2,2); c.imageSmoothingEnabled=true;
  var mw=sw-sb*2, mh=sh2-sb*2, dw=w-db*2, dh=h-db*2;
  c.drawImage(I,sx,sy,sb,sb,x,y,db,db); c.drawImage(I,sx+sw-sb,sy,sb,sb,x+w-db,y,db,db); c.drawImage(I,sx,sy+sh2-sb,sb,sb,x,y+h-db,db,db); c.drawImage(I,sx+sw-sb,sy+sh2-sb,sb,sb,x+w-db,y+h-db,db,db);
  if(dw>0){ c.drawImage(I,sx+sb,sy,mw,sb,x+db,y,dw,db); c.drawImage(I,sx+sb,sy+sh2-sb,mw,sb,x+db,y+h-db,dw,db); }
  if(dh>0){ c.drawImage(I,sx,sy+sb,sb,mh,x,y+db,db,dh); c.drawImage(I,sx+sw-sb,sy+sb,sb,mh,x+w-db,y+db,db,dh); }
  if(edge&&edge!==UI.cream){ c.strokeStyle=edge; c.lineWidth=2; c.strokeRect(x+ins+1,y+ins+1,w-ins*2-2,h-ins*2-2); }
  c.restore(); };
// piksel daire (düğme): basamaklı daire
function pxDisc(c,cx,cy,r){ var st=Math.max(2,Math.round(r/7)); c.beginPath(); var first=true; for(var a=0;a<=32;a++){ var an=a/32*Math.PI*2, x=Math.round((cx+Math.cos(an)*r)/st)*st, y=Math.round((cy+Math.sin(an)*r)/st)*st; if(first){ c.moveTo(x,y); first=false; } else { c.lineTo(x,y); } } c.closePath(); }
PX.pxDisc=pxDisc;
var _btn=G.drawBtn;
// buton simgeleri (9x9 piksel): etiket anahtar kelimesine göre
var BIC={kos:['....##...','....##...','..####...','.#.##.#..','...##..#.','..#..#...','.#....#..','#......#.','.........'],
 bin:['.........','..#####..','.#.....#.','#########','#.##.##.#','#########','.##...##.','.........','.........'],
 vur:['.........','.##.##...','#########','#########','#########','.#######.','..#####..','..#####..','.........'],
 ates:['....#....','..#####..','.#..#..#.','.#.###.#.','####.####','.#.###.#.','.#..#..#.','..#####..','....#....'],
 korna:['.........','#........','##...#...','###.#.#..','####...#.','###.#.#..','##...#...','#........','.........'],
 fren:['..#####..','.#.....#.','#..###..#','#.#...#.#','#.#...#.#','#..###..#','.#.....#.','..#####..','.........'],
 in:['.........','.###.....','.#.#..#..','.#.#...#.','.#.######','.#.#...#.','.#.#..#..','.###.....','.........'],
 cik:['.........','.....###.','..#..#.#.','.#...#.#.','######.#.','.#...#.#.','..#..#.#.','.....###.','.........'],
 el:['...#.#...','..##.##..','..##.##.#','.###.####','.#######.','.#######.','..######.','...####..','.........']};
var BICC={}; function bicon(k,u,col){ var key=k+u+col; if(BICC[key]) return BICC[key]; var P=BIC[k]; if(!P) return null; var cv=document.createElement('canvas'); cv.width=11*u; cv.height=11*u; var g=cv.getContext('2d');
  g.fillStyle=UI.ink; for(var j=0;j<9;j++) for(var i=0;i<9;i++) if(P[j][i]==='#'){ g.fillRect(i*u,j*u,u*3,u*3); }
  g.fillStyle=col; for(j=0;j<9;j++) for(i=0;i<9;i++) if(P[j][i]==='#') g.fillRect((i+1)*u,(j+1)*u,u,u); BICC[key]=cv; return cv; }
function bkey(l){ l=(l||'').toLocaleLowerCase('tr'); if(/^koş/.test(l)) return 'kos'; if(/^bin/.test(l)) return 'bin'; if(/^vur/.test(l)) return 'vur'; if(/^ateş/.test(l)) return 'ates'; if(/korna/.test(l)) return 'korna'; if(/fren/.test(l)) return 'fren'; if(/^in$/.test(l)) return 'in'; if(/^çık/.test(l)) return 'cik'; return null; }
G.__actRect=null;
G.drawBtn=function(b,label,sub,pressed,col){ if(!PX.isOn) return _btn.apply(this,arguments); var c=ctx; c.save();
  if(col==='#7CFC7C'&&b===G.btn.act){ /* bağlam eylemi: tam etiketli hap düğme */ var t=(label||'')+(sub?' '+sub:''); c.font='bold 13px '+FAM+',system-ui'; if(c.measureText(t).width>230){ while(c.measureText(t+'…').width>230&&t.length>4) t=t.slice(0,-1); t+='…'; }
    var tw=c.measureText(t).width, w=Math.max(b.r*2,tw+44), h=Math.round(b.r*1.25), x=Math.round(Math.min(b.x+b.r,W-(G.insR||0)-8)-w), y=Math.round(b.y-h/2); G.__actRect={x:x,y:y,w:w,h:h};
    var pulse=0.5+0.5*Math.sin((G.time||0)*5); c.fillStyle='rgba(0,0,0,.4)'; c.fillRect(x+2,y+3,w,h); c.fillStyle=UI.ink; c.fillRect(x-2,y,w+4,h); c.fillRect(x,y-2,w,h+4); c.fillStyle=pressed?'#fff7e0':'#7ad66a'; c.fillRect(x,y,w,h); c.fillStyle=pressed?'#fff7e0':UI.panel; c.fillRect(x+3,y+3,w-6,h-6);
    c.fillStyle='rgba(122,214,106,'+(0.15+0.15*pulse)+')'; c.fillRect(x+3,y+3,w-6,h-6); c.fillStyle='#7ad66a'; c.fillRect(x+8,y+h/2-8,16,16); var ic=bicon('el',1.5,'#ffffff'); if(ic) c.drawImage(ic,x+8,y+h/2-8);
    c.fillStyle=pressed?UI.ink:'#fff'; c.textAlign='left'; c.textBaseline='middle'; c.fillText(t,x+32,y+h/2+1); c.restore(); return; }
  var bk=bkey(label);
  c.globalAlpha=0.92; c.fillStyle='rgba(0,0,0,.35)'; pxDisc(c,b.x+2,b.y+3,b.r); c.fill();
  c.fillStyle=UI.ink; pxDisc(c,b.x,b.y,b.r+2); c.fill(); c.fillStyle=col; pxDisc(c,b.x,b.y,b.r); c.fill();
  c.fillStyle=pressed?'#fff7e0':UI.panel; pxDisc(c,b.x,b.y,b.r-4); c.fill(); c.globalAlpha=pressed?1:0.9;
  c.fillStyle='rgba(255,255,255,.10)'; c.fillRect(Math.round(b.x-b.r*0.5),Math.round(b.y-b.r*0.62),Math.round(b.r),3);
  c.globalAlpha=1; c.textAlign='center'; c.textBaseline='middle';
  var u=Math.max(1,Math.round(b.r/16)), icv=bk?bicon(bk,u,pressed?UI.ink:col):null;
  if(icv&&!sub){ c.imageSmoothingEnabled=false; c.drawImage(icv,Math.round(b.x-icv.width/2+u),Math.round(b.y-b.r*0.52)); c.font='bold '+Math.floor(b.r*0.3)+'px '+FAM+',system-ui'; c.fillStyle=pressed?UI.ink:'#fff'; c.fillText(label,b.x,b.y+b.r*0.42); c.restore(); return; }
  c.font='bold '+Math.floor(b.r*0.42)+'px '+FAM+',system-ui';
  c.fillStyle=pressed?UI.ink:'#fff'; c.fillText(label,b.x,b.y+(sub?-b.r*0.12:0));
  if(sub){ c.font=Math.floor(b.r*0.27)+'px system-ui'; c.fillStyle=pressed?'#333':col; c.fillText(sub,b.x,b.y+b.r*0.34); } c.restore(); };
// piksel yıldız
var STAR=['....#....','...###...','#########','.#######.','..#####..','.###.###.','.##...##.'];
var _star=G.star;
var STC={}; G.star=function(cx,cy,r,fill,stroke){ if(!PX.isOn) return _star.apply(this,arguments); var s=Math.max(2,Math.round(r/4)), on=fill.indexOf('rgba(0,0,0')!==0, sc=1; try{ sc=Math.max(1,Math.round(ctx.getTransform().a*2)/2); }catch(e){} var k=s+'|'+sc+'|'+(on?fill:'off'), c=STC[k];
  if(!c){ c=document.createElement('canvas'); c.width=Math.ceil(10*s*sc); c.height=Math.ceil(8*s*sc); var q=c.getContext('2d'), i, j, o=s*0.5; q.scale(sc,sc); q.fillStyle=on?UI.ink:'rgba(20,14,30,.35)';
    for(j=0;j<7;j++) for(i=0;i<9;i++) if(STAR[j][i]==='#') q.fillRect(o+i*s-s*0.5,o+j*s-s*0.5,s*2,s*2);
    q.fillStyle=on?fill:'rgba(243,230,200,.25)'; for(j=0;j<7;j++) for(i=0;i<9;i++) if(STAR[j][i]==='#') q.fillRect(o+i*s,o+j*s,s,s); STC[k]=c; }
  var ism=ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled=false; ctx.drawImage(c,Math.round(cx-4.5*s)-s*0.5,Math.round(cy-3.5*s)-s*0.5,c.width/sc,c.height/sc); ctx.imageSmoothingEnabled=ism; };
// mini harita çerçevesi
var _mm=G.drawMinimap;
G.drawMinimap=function(){ if(!PX.isOn) return _mm.apply(this,arguments); var ms=mmSize(), x=10+insL, y=MMY(); PX.panel(x-4,y-4,ms+8,ms+8); var r=_mm.apply(this,arguments); return r; };
// piksel saat göstergesi (sol alt / mini haritanın altı): HH:MM, hava simgesi, gün
var WICON={'Açık':'☀','Bulutlu':'☁','Yağmurlu':'☂','Sağanak':'☂','Sisli':'≡','Karlı':'❄'};
PX.clockWidget=function(x,y){ var t=clockStr(), wl=G.weatherLabel?weatherLabel():'', w=118, h=40; PX.panel(x,y,w,h);
  var c=ctx; c.save(); c.textBaseline='middle'; c.textAlign='left'; c.font='bold 20px system-ui'; c.fillStyle=UI.cream; c.fillText(t,x+10,y+16);
  c.font='11px system-ui'; c.fillStyle=UI.gold; c.fillText(wl+' • Gün '+dayCount,x+10,y+31);
  // küçük gök simgesi: güneş/ay
  var nk=G.nightK||0, ix=x+w-18, iy=y+14; c.fillStyle=nk>0.5?'#e6e2c8':'#f4c23e'; c.fillRect(ix-4,iy-4,8,8); c.fillRect(ix-5,iy-2,10,4); c.fillRect(ix-2,iy-5,4,10); if(nk>0.5){ c.fillStyle=UI.panel; c.fillRect(ix,iy-4,4,6); }
  if(wl==='Yağmurlu'||wl==='Sağanak'){ c.fillStyle=UI.blue; for(var k=0;k<3;k++) c.fillRect(ix-5+k*4,iy+6+(k%2)*2,1,3); }
  c.restore(); return h; };
})();

