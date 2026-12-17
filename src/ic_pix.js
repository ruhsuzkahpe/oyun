// ic_pix.js — iç mekânların piksel yan-görünüm (2.5D) çizici motoru. Tüm iç mekânlar (interiors.js DEFS) aynı motoru paylaşır:
// oda mantığı (solids/npcs/acts) üstten koordinatta kalır; burada x→yatay, y→derinlik (zemin) olarak yansıtılır.
// Arka duvar + parlak zemin yansıması + tavan floresanları + neon tabelalar + derinlik sıralı mobilya/karakter + emisif gece katmanı.
(function(){ var G=window;
var SX=0.42, SY=0.23, WH=74;
var A=document.createElement('canvas'), ax=A.getContext('2d'), E=document.createElement('canvas'), ex=E.getContext('2d');
var aw=0, ah=0, K=2, camX=0, camY=0, T=0;
function X(x){ return Math.round(x*SX); } function Y(y){ return Math.round(WH+y*SY); }
var _cc={};
function hx(c){ var e=_cc[c]; if(e) return e; var s=c.replace('#',''); if(s.length===3) s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2]; e=[parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16)]; _cc[c]=e; return e; }
var _sc={};
function sh(c,f){ var k=c+f, r=_sc[k]; if(r) return r; var v=hx(c), o=f<0?v.map(function(q){ return Math.round(q*(1+f)); }):v.map(function(q){ return Math.round(q+(255-q)*f); }); r='rgb('+o[0]+','+o[1]+','+o[2]+')'; _sc[k]=r; return r; }
function R(c,x,y,w,h,col){ if(w<=0||h<=0) return; c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
var INK='#120c18';
function txt(c,s,x,y,col,k){ k=k||1; c.fillStyle=col; PX.microText(s,function(a,b){ c.fillRect(x+a*k,y+b*k,k,k); }); }
function tw(s,k){ return s.length*4*(k||1)-(k||1); }
var _gl={};
function glowSpr(col){ var g=_gl[col]; if(g) return g; g=document.createElement('canvas'); g.width=g.height=64; var c=g.getContext('2d'), gr=c.createRadialGradient(32,32,0,32,32,32), v=hx(col);
  gr.addColorStop(0,'rgba('+v+',1)'); gr.addColorStop(0.35,'rgba('+v+',.45)'); gr.addColorStop(1,'rgba('+v+',0)'); c.fillStyle=gr; c.fillRect(0,0,64,64); _gl[col]=g; return g; }
function glow(c,x,y,r,col,a){ c.globalAlpha=Math.max(0,Math.min(1,a)); c.drawImage(glowSpr(col),x-r,y-r,r*2,r*2); c.globalAlpha=1; }
function neonTxt(c,e,s,x,y,col,k,on){ var w=tw(s,k); x=Math.round(x-w/2); txt(c,s,x+1,y+1,sh(col,-0.75),k); txt(c,s,x,y,on===false?sh(col,-0.5):sh(col,0.55),k); if(on!==false){ txt(e,s,x,y,sh(col,0.4),k); glow(e,x+w/2,y+k*2,w*0.7+10,col,0.45); } }
// ---- kutu (oblik): ön yüz + üst yüz ----
function box3(c,x,y,w,d,h,top,front,o){ var x0=X(x), x1=X(x+w), yt=Y(y), yb=Y(y+d); o=o||{};
  if(!o.noShadow) R(c,x0+1,yb,x1-x0+1,2,'rgba(0,0,0,.35)');
  R(c,x0-1,yt-h-1,x1-x0+2,yb-yt+h+2,INK); R(c,x0,yb-h,x1-x0,h,front); R(c,x0,yt-h,x1-x0,yb-yt,top); R(c,x0,yb-h,x1-x0,1,sh(top,0.25)); R(c,x0,yt-h,x1-x0,1,sh(top,0.15));
  return {x0:x0,x1:x1,yt:yt-h,yb:yb,yf:yb-h}; }
function chair(c,x,y,col,back){ var u=X(x), v=Y(y); R(c,u-4,v-6,9,3,INK); R(c,u-3,v-6,7,2,col); R(c,u-3,v-4,1,4,INK); R(c,u+3,v-4,1,4,INK); if(back){ R(c,u-4,v-13,9,8,INK); R(c,u-3,v-12,7,6,sh(col,-0.15)); } }
// ---- odaların piksel temaları ----
var TH={};
G.ICP={TH:TH, X:X, Y:Y, R:R, sh:sh, txt:txt, glow:glow, box3:box3, chair:chair, neonTxt:neonTxt, SX:SX, SY:SY, WH:WH, IK:null};
// duvar desenleri
/* oda başına el çizimi duvar (w) / zemin (f) dokusu — gorsel/icdoku.png */
var ODA={kumar:{w:'d_kadife',f:'z_hali'},kulup:{w:'d_tugla',f:'z_dama'},kahve:{w:'d_lambri',f:'z_balik2'},berber:{w:'d_cizgili',f:'z_dama'},hastane:{w:'d_fayans',f:'z_fayans'},
  karakol:{w:'d_siva',f:'z_beton2'},kebap:{w:'d_lambri',f:'z_dama'},pastane:{w:'d_cizgili',f:'z_dama'},netcafe:{w:'d_siva',f:'z_beton2'},plakci:{w:'d_lambri',f:'z_balik2'},
  tamirci:{w:'d_beton',f:'z_beton2'},siginak:{w:'d_beton',f:'z_beton2'},balikci:{w:'d_fayans',f:'z_fayans'},spor:{w:'d_siva',f:'z_beton2'},cami:{w:'d_siva'}};
function wallPat(c,S,th,RW){ var w=th.wall||'#2a2035', w2=th.wall2||sh(w,-0.25), p=th.pat||'panel', i, j;
  var od=ODA[G.__intId||'']||{}, wn=od.w||{wood:'d_lambri',concrete:'d_beton',damask:'d_cizgili',brick:'d_tugla',tile:'d_fayans',panel:'d_siva'}[p]; if(G.icDokuDoldur&&icDokuDoldur(c,wn,0,0,RW,WH,WH,/^d_(beton|kagit|ahsap|klasik)$/.test(wn||'')?th.wall:null)) return;
  R(c,0,0,RW,WH,w);
  if(p==='brick'){ for(j=0;j<WH;j+=5){ R(c,0,j,RW,1,sh(w,-0.3)); for(i=(j/5%2)*6;i<RW;i+=12) R(c,i,j,1,5,sh(w,-0.3)); for(i=(j/5%2)*6+2;i<RW;i+=24) R(c,i,j+1,5,1,sh(w,0.08)); } }
  else if(p==='tile'){ for(j=0;j<WH;j+=6) R(c,0,j,RW,1,sh(w,-0.12)); for(i=0;i<RW;i+=6) R(c,i,0,1,WH,sh(w,-0.12)); }
  else if(p==='damask'){ for(j=4;j<WH;j+=10) for(i=(j/10%2)*7;i<RW;i+=14){ R(c,i,j,1,3,sh(w,0.12)); R(c,i-1,j+1,3,1,sh(w,0.12)); } }
  else if(p==='concrete'){ for(i=0;i<RW;i+=3) for(j=0;j<WH;j+=3){ var q=Math.sin(i*12.9+j*78.2)*43758.5; q-=Math.floor(q); if(q<0.12) R(c,i,j,1,1,sh(w,-0.15)); else if(q>0.94) R(c,i,j,1,1,sh(w,0.08)); } for(i=0;i<RW;i+=40) R(c,i,0,1,WH,sh(w,-0.2)); }
  else if(p==='wood'){ for(i=0;i<RW;i+=7){ R(c,i,0,1,WH,sh(w,-0.3)); } }
  // alt lambri
  var lh=th.wains===0?0:(th.wains||20); if(lh){ R(c,0,WH-lh,RW,lh,w2); R(c,0,WH-lh,RW,1,sh(w2,0.3)); R(c,0,WH-lh+1,RW,1,INK); if(th.wainsPanel!==false) for(i=4;i<RW;i+=18){ R(c,i,WH-lh+4,13,lh-8,sh(w2,-0.12)); R(c,i,WH-lh+4,13,1,sh(w2,-0.35)); } }
  R(c,0,0,RW,3,sh(w,-0.5)); R(c,0,WH-1,RW,1,INK); R(c,0,WH-2,RW,1,sh(w2,-0.4)); }
function ambAc(c){ var m=/^#([0-9a-f]{6})$/i.exec(c||''); if(!m) return c; var n=parseInt(m[1],16), f=function(v){ return Math.round(v+(255-v)*0.42); }; return 'rgb('+f(n>>16&255)+','+f(n>>8&255)+','+f(n&255)+')'; }
function floorPat(c,S,th,RW,RH){ var f=th.floor||'#2b2533', p=th.fpat||'tile', i, j, y0=WH, fh=RH-WH;
  var od=ODA[G.__intId||'']||{}, fn=od.f||{wood:'z_balik2',concrete:'z_beton2',tile:'z_fayans',checker:'z_dama',carpet:'z_hali'}[p]; if(G.icDokuDoldur&&icDokuDoldur(c,fn,0,y0,RW,fh,/^z_(hali|cuha|beton2)$/.test(fn||'')?64:fn==='z_dama'?30:46,/^z_(beton|parke|balik|mermer)$/.test(fn||'')?th.floor:null)){ for(j=0;j<6;j++) R(c,0,y0+j,RW,1,'rgba(0,0,0,'+(0.3-j*0.05)+')'); return; }
  R(c,0,y0,RW,fh,f);
  if(p==='tile'||p==='checker'){ var s=p==='checker'?14:18; for(j=0;j*s*SY<fh;j++) for(i=0;i*s*SX*1.6<RW;i++){ var u=i*s*SX*1.6, v=y0+j*s*SY; if(p==='checker'&&(i+j)%2) R(c,u,v,s*SX*1.6,s*SY,th.floor2||sh(f,0.5)); R(c,u,v,s*SX*1.6,1,sh(f,-0.25)); R(c,u,v,1,s*SY,sh(f,-0.25)); } }
  else if(p==='wood'){ for(j=0;j<fh;j+=4){ R(c,0,y0+j,RW,1,sh(f,-0.3)); var off=(j*7)%23; for(i=off;i<RW;i+=46) R(c,i,y0+j,1,4,sh(f,-0.3)); for(i=off+9;i<RW;i+=31) R(c,i,y0+j+2,7,1,sh(f,0.07)); } }
  else if(p==='carpet'){ for(j=0;j<fh;j+=6) for(i=(j/6%2)*6;i<RW;i+=12){ R(c,i,y0+j+2,2,1,th.floor2||sh(f,0.25)); R(c,i+1,y0+j+1,1,3,th.floor2||sh(f,0.25)); } R(c,0,y0,RW,2,sh(f,-0.4)); }
  else if(p==='concrete'){ for(i=0;i<RW;i+=2) for(j=0;j<fh;j+=2){ var q=Math.sin(i*12.9+j*78.2)*43758.5; q-=Math.floor(q); if(q<0.08) R(c,i,y0+j,1,1,sh(f,-0.18)); } for(i=0;i<RW;i+=60) R(c,i,y0,1,fh,sh(f,-0.15)); for(j=0;j<fh;j+=36) R(c,0,y0+j,RW,1,sh(f,-0.15));
    (th.oil||[]).forEach(function(o){ R(c,X(o[0])-6,Y(o[1])-1,13,3,'rgba(10,8,14,.55)'); R(c,X(o[0])-4,Y(o[1])-2,8,5,'rgba(10,8,14,.45)'); R(c,X(o[0])-2,Y(o[1]),3,1,'rgba(120,140,200,.25)'); }); }
  // derinlik gölgesi (duvar dibi)
  for(j=0;j<6;j++) R(c,0,y0+j,RW,1,'rgba(0,0,0,'+(0.3-j*0.05)+')'); }
function wallDeco(c,e,d,th){ var k=d.k, x=X(d.x), y=d.y||14, w=d.w||20, h=d.h||14, col=d.col||'#e8434f', i, j;
  if(G.icDuvar&&/^(clock|frame|window|shelf|ayna|atki|neonf)$/.test(k)&&icDuvar(c,d,x,y,w,h)){ if(k==='window') R(e,x+2,y+2,w-4,h-4,'rgba(255,220,150,.18)'); return; }
  if(k==='neon'){ if(d.plate){ var pw=tw(d.t,d.s||2)+10, ph=5*(d.s||2)+8, pxx=Math.round(x-pw/2); R(c,pxx-1,y-5,pw+2,ph+2,INK); R(c,pxx,y-4,pw,ph,d.plate); R(c,pxx,y-4,pw,1,sh(d.plate,0.3)); R(c,pxx+2,y+ph-3,2,2,'#9aa3ad'); R(c,pxx+pw-4,y+ph-3,2,2,'#9aa3ad'); } neonTxt(c,e,d.t,x,y,col,d.s||2); return; }
  if(k==='poster'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,col); R(c,x+2,y+2,w-4,Math.round(h*0.55),d.col2||sh(col,0.35)); if(d.t) txt(c,d.t,x+2,y+h-6,d.tc||'#f3e6c8',1); R(c,x+w,y+1,1,h,'rgba(0,0,0,.3)'); return; }
  if(k==='frame'){ R(c,x-2,y-2,w+4,h+4,'#c9a34a'); R(c,x-1,y-1,w+2,h+2,'#7a5a20'); R(c,x,y,w,h,d.bg||'#d8d0c0'); if(d.face){ R(c,x+w/2-3,y+3,6,6,'#d8b48c'); R(c,x+w/2-3,y+2,6,2,'#4a4a4a'); R(c,x+w/2-5,y+9,10,h-9,'#2a2a2a'); R(c,x+w/2-1,y+9,2,3,'#f3f3f3'); } return; }
  if(k==='window'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,'#0d1830'); for(i=0;i<w;i+=3){ var q=Math.sin(i*7.1)*43758.5; q-=Math.floor(q); var bh=4+Math.floor(q*(h-4)); R(c,x+i,y+h-bh,3,bh,'#131f3c'); if(q>0.4) R(e,x+i+1,y+h-bh+2,1,1,'#ffd27a'); } R(c,x+w/2,y,1,h,INK); R(c,x,y+h/2,w,1,INK); R(e,x,y,w,1,'rgba(120,160,255,.25)'); return; }
  if(k==='shelf'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,'#3a2616'); var rows=Math.max(1,Math.floor(h/8)); for(j=0;j<rows;j++){ var yy=y+j*8; R(c,x,yy+7,w,1,'#6a4a2a'); for(i=1;i<w-1;i+=2){ var q2=Math.sin((i+j*31+d.x)*9.7)*43758.5; q2-=Math.floor(q2); var it=d.fill||'bottle';
      if(it==='bottle'){ var bc=['#2f8a4a','#7a3a1a','#c9a34a','#5ab4e8','#e8e0d0','#8a1a2a'][Math.floor(q2*6)]; R(c,x+i,yy+2,1,5,bc); R(c,x+i,yy+1,1,1,'#222'); if(q2>0.6) R(e,x+i,yy+3,1,1,'rgba(255,220,160,.35)'); }
      else if(it==='record'){ R(c,x+i,yy+1,2,6,['#e8434f','#f4b03e','#5ab4e8','#7ad66a','#f3e6c8','#9b59b6','#222'][Math.floor(q2*7)]); i++; }
      else if(it==='file'){ R(c,x+i,yy+2,2,5,['#c9a34a','#8a8a7a','#5a7a9a','#b33'][Math.floor(q2*4)]); i++; }
      else if(it==='tool'){ if(q2>0.4) R(c,x+i,yy+2,1,5,['#9aa3ad','#e8434f','#f4b03e'][Math.floor(q2*3)]); }
      else if(it==='jar'){ R(c,x+i,yy+3,2,4,['#e8b04a','#c94a3a','#f3e6c8','#7ad66a'][Math.floor(q2*4)]); i++; }
      else if(it==='box'){ R(c,x+i,yy+2,3,5,['#c9a36a','#8a6a3a','#e8e0d0'][Math.floor(q2*3)]); i+=2; } } } return; }
  if(k==='tv'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,'#1a1a22'); R(c,x+1,y+1,w-2,h-2,d.scr||'#2a8a3a'); R(e,x+1,y+1,w-2,h-2,'rgba(120,220,140,.35)'); for(i=0;i<3;i++) R(c,x+3+((i*7+Math.floor(T*2))%(w-6)),y+h/2-1+(i%2)*3,1,1,'#fff'); R(c,x+w/2-1,y+1,1,h-2,'rgba(255,255,255,.4)'); glow(e,x+w/2,y+h/2,w,'#7ad6ff',0.18); return; }
  if(k==='clock'){ R(c,x-3,y-3,7,7,INK); R(c,x-2,y-2,5,5,'#f3e6c8'); R(c,x,y-2,1,3,INK); R(c,x,y,2,1,INK); return; }
  if(k==='flag'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,col); R(c,x,y+h/2,w,Math.ceil(h/2),d.col2||'#f3e6c8'); if(d.t) txt(c,d.t,x+2,y+2,'#fff',1); return; }
  if(k==='tr'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,'#e30a17'); R(c,x+4,y+3,4,5,'#fff'); R(c,x+5,y+4,3,3,'#e30a17'); R(c,x+9,y+5,2,1,'#fff'); return; }
  if(k==='menu'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,'#1c1c1c'); (d.lines||[]).forEach(function(l,ii){ txt(c,l,x+2,y+2+ii*7,ii===0?'#f4b03e':'#e8e0d0',1); }); return; }
  if(k==='mirror'){ R(c,x-1,y-1,w+2,h+2,'#c9c9c9'); R(c,x,y,w,h,'#6a8aa8'); R(c,x+2,y+2,2,h-4,'rgba(255,255,255,.5)'); R(e,x,y,w,h,'rgba(140,180,220,.12)'); return; }
  if(k==='cross'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,'#f3f6f8'); R(c,x+w/2-2,y+2,4,h-4,'#d6283a'); R(c,x+2,y+h/2-2,w-4,4,'#d6283a'); R(e,x+w/2-2,y+2,4,h-4,'rgba(255,60,80,.6)'); R(e,x+2,y+h/2-2,w-4,4,'rgba(255,60,80,.6)'); glow(e,x+w/2,y+h/2,22,'#ff4050',0.35); return; }
  if(k==='door'){ R(c,x-1,y-1,w+2,WH-y+1,INK); R(c,x,y,w,WH-y,d.col||'#4a3424'); R(c,x+2,y+2,w-4,Math.round((WH-y)*0.4),sh(d.col||'#4a3424',0.15)); R(c,x+w-4,y+(WH-y)/2,2,2,'#c9a34a'); if(d.t) neonTxt(c,e,d.t,x+w/2,y-8,d.tc||'#7ad66a',1); return; }
  if(k==='board'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,'#8a6a3a'); for(i=0;i<(d.n||6);i++){ var q3=Math.sin(i*5.3+d.x)*43758.5; q3-=Math.floor(q3); R(c,x+2+Math.floor(q3*(w-9)),y+2+Math.floor(((q3*7)%1)*(h-8)),6,6,['#f3e6c8','#e8e0b0','#d8d0c0'][i%3]); R(c,x+4+Math.floor(q3*(w-9)),y+3+Math.floor(((q3*7)%1)*(h-8)),1,1,'#e8434f'); } if(d.t) txt(c,d.t,x+2,y-6,'#f3e6c8',1); return; }
  if(k==='tools'){ R(c,x,y,w,h,'#2a2a30'); for(i=0;i<w;i+=2) for(j=0;j<h;j+=2) R(c,x+i,y+j,1,1,'#34343c'); for(i=3;i<w-3;i+=5){ var q4=Math.sin(i*3.7)*43758.5; q4-=Math.floor(q4); R(c,x+i,y+3,1,q4>0.5?9:6,'#9aa3ad'); R(c,x+i-1,y+3,3,2,q4>0.5?'#e8434f':'#9aa3ad'); } return; }
  if(k==='rolldoor'){ R(c,x-1,y-1,w+2,WH-y+1,INK); R(c,x,y,w,WH-y,'#5a6270'); for(j=y;j<WH;j+=3) R(c,x,j,w,1,'#3a4250'); R(c,x,WH-4,w,4,'#2a2a30'); return; }
  if(k==='curtain'){ for(i=0;i<w;i+=3) R(c,x+i,y,3,WH-y-6,i%6?(d.col||'#7aa8c8'):sh(d.col||'#7aa8c8',-0.2)); R(c,x,y,w,1,'#9aa3ad'); return; }
  if(k==='net'){ for(i=0;i<w;i+=3) for(j=0;j<h;j+=3){ R(c,x+i,y+j,1,1,'#b8a888'); } for(i=0;i<w;i+=3) R(c,x+i,y,1,h,'rgba(184,168,136,.6)'); R(c,x+w/3,y+h/2,3,3,'#e8434f'); return; }
  if(k==='fishsign'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,'#1e4a6a'); R(c,x+4,y+h/2-2,w-10,4,'#9ac8e0'); R(c,x+w-7,y+h/2-3,3,6,'#9ac8e0'); R(c,x+6,y+h/2-1,1,1,INK); return; }
  if(k==='ac'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,'#e8e8e8'); R(c,x+2,y+h-3,w-4,1,'#9aa3ad'); return; }
  if(k==='speakerw'){ R(c,x-1,y-1,w+2,h+2,INK); R(c,x,y,w,h,'#1a1a1e'); R(c,x+w/2-2,y+3,4,4,'#3a3a40'); R(c,x+w/2-3,y+h-8,6,6,'#3a3a40'); return; }
}
// ---- mobilya / eşya çizicileri ----
var IK={};
G.ICP.IK=IK;
IK.box=function(c,e,o){ box3(c,o.x,o.y,o.w,o.d,o.h||12,o.top||'#6a4a2a',o.front||sh(o.top||'#6a4a2a',-0.3)); };
IK.bar=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,o.h||16,o.top||'#8a5a34',o.front||'#4a2a16'); var i;
  for(i=b.x0+2;i<b.x1-3;i+=7) R(c,i,b.yf+3,5,(o.h||16)-6,sh(o.front||'#4a2a16',-0.2)); R(c,b.x0,b.yb-3,b.x1-b.x0,1,'#c9a34a');
  if(o.led){ R(c,b.x0,b.yf+1,b.x1-b.x0,1,o.led); R(e,b.x0,b.yf+1,b.x1-b.x0,1,o.led); glow(e,(b.x0+b.x1)/2,b.yf+2,(b.x1-b.x0)*0.6,o.led,0.25); }
  (o.items||[]).forEach(function(it){ var u=X(it[0]), v=Y(it[1])-(o.h||16); if(it[2]==='cay'){ R(c,u,v-3,2,3,'#c9472a'); R(c,u,v-4,2,1,'rgba(255,255,255,.6)'); } else if(it[2]==='semaver'){ R(c,u-3,v-12,7,12,INK); R(c,u-2,v-11,5,10,'#c9c9c9'); R(c,u-1,v-11,1,10,'#f3f3f3'); R(c,u-3,v-14,7,2,'#9aa3ad'); var s=Math.floor(T*3)%3; R(c,u-1+s%2,v-17-s,1,2,'rgba(255,255,255,.5)'); }
    else if(it[2]==='kasa'){ R(c,u-4,v-6,9,6,INK); R(c,u-3,v-5,7,4,'#3a3a40'); R(c,u-2,v-4,5,1,'#7ad66a'); R(e,u-2,v-4,5,1,'#7ad66a'); } else if(it[2]==='bottle'){ R(c,u,v-6,2,6,'#2f8a4a'); R(c,u,v-7,2,1,'#222'); } else if(it[2]==='cake'){ R(c,u-3,v-5,7,5,INK); R(c,u-2,v-4,5,4,'#f3d6c8'); R(c,u-2,v-4,5,1,'#e8434f'); } else if(it[2]==='kahve'){ R(c,u-4,v-9,9,9,INK); R(c,u-3,v-8,7,7,'#2a2a30'); R(c,u-1,v-6,3,2,'#e8434f'); R(e,u-1,v-6,3,2,'#e8434f'); } }); };
IK.stool=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u,v-7,1,7,INK); R(c,u-3,v-9,7,2,INK); R(c,u-2,v-9,5,1,o.col||'#c9472a'); R(c,u-2,v-1,5,1,INK); };
IK.table=function(c,e,o){ var w=o.w||40, d=o.d||40, b=box3(c,o.x-w/2,o.y-d/2,w,d,o.h||8,o.top||'#7a5232',o.front||'#4a2e18'), cx=(b.x0+b.x1)/2, i;
  if(o.cloth){ R(c,b.x0,b.yt,b.x1-b.x0,b.yb-b.yt-(o.h||8)+3,o.cloth); for(i=b.x0;i<b.x1;i+=4) R(c,i,b.yt+1,2,1,sh(o.cloth,0.3)); R(c,b.x0,b.yf,b.x1-b.x0,3,sh(o.cloth,-0.2)); }
  var yy=b.yt+1;
  if(o.on==='okey'){ for(i=0;i<5;i++){ R(c,b.x0+2+i*3,yy+1,2,2,'#f3e6c8'); R(c,b.x1-3-i*3,yy+3,2,2,'#f3e6c8'); } R(c,cx-1,yy+2,1,1,'#e8434f'); }
  else if(o.on==='tavla'){ R(c,cx-6,yy,12,5,INK); R(c,cx-5,yy+1,10,3,'#d9b77e'); R(c,cx,yy+1,1,3,'#7a4a24'); }
  else if(o.on==='cay'){ R(c,cx-3,yy+1,1,2,'#c9472a'); R(c,cx+2,yy+2,1,2,'#c9472a'); }
  else if(o.on==='kebap'){ R(c,cx-5,yy,10,3,'#e8e0d0'); R(c,cx-4,yy+1,8,1,'#a0401a'); R(c,cx-2,yy,3,1,'#5aa83a'); R(c,cx+5,yy,1,3,'#f3f3f3'); }
  else if(o.on==='pasta'){ R(c,cx-3,yy,6,3,'#f3d6c8'); R(c,cx-3,yy,6,1,'#7a3a1a'); R(c,cx+4,yy+1,2,2,'#f3f3f3'); }
  else if(o.on==='kart'){ for(i=0;i<4;i++) R(c,cx-6+i*3,yy+1,2,3,'#f3f3f3'); R(c,cx+5,yy+1,3,2,'#e8434f'); }
  else if(o.on==='bottle'){ R(c,cx-1,yy-6,2,6,'#2f8a4a'); R(c,cx-1,yy-7,2,1,'#c9a34a'); R(c,cx+3,yy-2,2,2,'rgba(220,240,255,.7)'); if(o.ice){ R(c,cx-6,yy-3,4,3,'#c9c9c9'); } }
  if(o.lamp){ R(e,cx-1,yy-1,3,2,'#ffd27a'); glow(e,cx,yy,20,'#ffc060',0.35); } };
IK.sofa=function(c,e,o){ var col=o.col||'#6a1e2e', b=box3(c,o.x,o.y,o.w,o.d,o.h||10,sh(col,0.1),col); R(c,b.x0-1,b.yt-6,b.x1-b.x0+2,7,INK); R(c,b.x0,b.yt-5,b.x1-b.x0,5,sh(col,-0.15)); for(var i=b.x0+3;i<b.x1-2;i+=6) R(c,i,b.yt-4,1,3,sh(col,-0.35)); };
IK.slot=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,28,'#3a1a4a','#5b1a6e'), u=b.x0+2, v=b.yf+4, w=b.x1-b.x0-4, i;
  R(c,u,v,w,9,INK); for(i=0;i<3;i++){ var col=['#ffd23f','#ff5fc8','#00d2d3','#7ad66a'][(i+Math.floor(T*3+o.x))%4]; R(c,u+1+i*Math.floor(w/3),v+1,Math.floor(w/3)-1,7,'#f3f3f3'); R(c,u+2+i*Math.floor(w/3),v+3,Math.floor(w/3)-3,3,col); }
  R(e,u,v,w,9,'rgba(255,200,255,.45)'); var bl=(Math.floor(T*4+o.x)%2)?'#ffd23f':'#ff3d3d'; R(c,(b.x0+b.x1)/2-1,b.yt-3,3,3,bl); R(e,(b.x0+b.x1)/2-1,b.yt-3,3,3,bl); glow(e,(b.x0+b.x1)/2,v+4,18,'#d060ff',0.35+0.1*Math.sin(T*3+o.x));
  R(c,b.x1-1,v+2,2,1,'#c9c9c9'); R(c,b.x1,v-2,1,4,'#c9c9c9'); R(c,b.x1,v-3,2,2,'#e8434f'); };
IK.bj=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,9,'#0f6b3a','#4a2a14'), cx=(b.x0+b.x1)/2, i; R(c,b.x0,b.yt,b.x1-b.x0,2,'#4a2a14'); R(c,b.x0,b.yb-9-2,b.x1-b.x0,2,'#6a3a1a');
  for(i=0;i<5;i++){ var u=b.x0+5+i*((b.x1-b.x0-10)/4); R(c,u-2,b.yb-15,4,2,'rgba(255,230,150,.5)'); }
  for(i=0;i<3;i++){ R(c,cx-5+i*4,b.yt+3,3,4,INK); R(c,cx-5+i*4,b.yt+3,3,3,'#fdfaf2'); R(c,cx-4+i*4,b.yt+4,1,1,i===1?'#c0182b':'#111'); }
  R(c,b.x1-8,b.yt+3,5,2,'#c0182b'); R(c,b.x1-8,b.yt+5,5,1,'#ffd23f'); glow(e,cx,b.yt+4,(b.x1-b.x0)*0.7,'#ffd890',0.28); if(o.t) txt(c,o.t,cx-tw(o.t)/2,b.yt+7,'rgba(255,230,150,.6)',1); };
IK.rulet=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,9,'#0f6b3a','#4a2a14'), wx=b.x0+12, wy=Math.round((b.yt+b.yb-9)/2), i, a=T*1.6;
  R(c,wx-9,wy-5,19,11,INK); R(c,wx-8,wy-4,17,9,'#4a2a14'); for(i=0;i<12;i++){ var an=a+i*Math.PI/6; R(c,Math.round(wx+Math.cos(an)*6),Math.round(wy+Math.sin(an)*3),1,1,i%2?'#b3121f':'#111'); } R(c,wx,wy,1,1,'#c9a34a'); R(c,Math.round(wx+Math.cos(-a*1.7)*5),Math.round(wy+Math.sin(-a*1.7)*2.5),1,1,'#fff');
  for(i=0;i<12;i++) R(c,b.x0+24+(i%6)*5,b.yt+2+Math.floor(i/6)*5,4,4,[1,3,5,7,9,12].indexOf(i+1)>=0?'#b3121f':'#111'); glow(e,(b.x0+b.x1)/2,b.yt+5,(b.x1-b.x0)*0.7,'#ffd890',0.28); };
IK.poker=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,9,'#1a5a8a','#3a1a0a'), cx=(b.x0+b.x1)/2, i; R(c,b.x0,b.yt,b.x1-b.x0,2,'#3a1a0a'); R(c,b.x0+3,b.yt+2,b.x1-b.x0-6,1,'#2a7aaa');
  for(i=0;i<5;i++){ R(c,cx-10+i*4,b.yt+4,3,4,INK); R(c,cx-10+i*4,b.yt+4,3,3,'#fdfaf2'); } for(i=0;i<4;i++){ R(c,b.x0+4+i*2,b.yt+3-i,3,1,['#c0182b','#111','#ffd23f','#2ecc71'][i]); } glow(e,cx,b.yt+4,(b.x1-b.x0)*0.7,'#9ad0ff',0.25); txt(c,'POKER',cx-9,b.yb-8,'rgba(255,255,255,.35)',1); };
IK.kasa=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,14,'#3a3a3a','#2b2b2b'), i; for(i=b.x0+2;i<b.x1;i+=4) R(c,i,b.yt-16,1,16,'#9a9a9a'); R(c,b.x0,b.yt-17,b.x1-b.x0,1,'#9a9a9a'); txt(c,'KASA',(b.x0+b.x1)/2-7,b.yf+4,'#ffd166',1); R(e,b.x0,b.yt-8,b.x1-b.x0,6,'rgba(255,210,120,.18)'); };
IK.tavlaT=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,8,'#5a3b20','#3a2410'), cx=(b.x0+b.x1)/2; R(c,b.x0+2,b.yt+1,b.x1-b.x0-4,b.yb-b.yt-10,'#d9b77e'); R(c,cx,b.yt+1,1,b.yb-b.yt-10,'#7a4a24'); for(var i=0;i<6;i++){ R(c,b.x0+4+i*3,b.yt+2,1,3,i%2?'#7a2a14':'#f3e6c8'); } R(c,cx+3,b.yt+3,2,2,'#fff'); R(c,cx+6,b.yt+4,2,2,'#fff'); };
IK.dj=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,16,'#1a1a22','#101016'), i, cx=(b.x0+b.x1)/2;
  for(i=0;i<2;i++){ var u=b.x0+6+i*(b.x1-b.x0-20); R(c,u,b.yt+2,9,5,'#2a2a30'); R(c,u+3,b.yt+3,3,3,'#555'); R(c,u+4+Math.round(Math.cos(T*8)),b.yt+4,1,1,'#fff'); }
  for(i=b.x0+2;i<b.x1-2;i+=2){ var on=(Math.floor(T*6)+i)%5<2; var col=['#ff3df0','#3dd6ff','#ffd23f'][(i>>1)%3]; R(c,i,b.yf+3,1,1,on?col:'#222'); if(on) R(e,i,b.yf+3,1,1,col); }
  R(c,b.x0+2,b.yf+7,b.x1-b.x0-4,5,'#16161c'); txt(c,'DJ',cx-3,b.yf+8,'#ff3df0',1); R(e,cx-3,b.yf+8,7,5,'rgba(255,61,240,.5)'); glow(e,cx,b.yt,40,'#ff3df0',0.3); };
IK.speaker=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,o.h||36,'#1a1a1e','#141418'), cx=(b.x0+b.x1)/2, pu=Math.round(Math.max(0,Math.sin(T*Math.PI*4.2))*1);
  R(c,cx-4-pu,b.yf+4-pu,8+pu*2,8+pu*2,'#2a2a30'); R(c,cx-2,b.yf+6,4,4,'#444'); R(c,cx-6-pu,b.yf+16-pu,12+pu*2,12+pu*2,'#2a2a30'); R(c,cx-3,b.yf+19,6,6,'#444'); R(c,cx-1,b.yf+21,2,2,'#666'); };
IK.podium=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,8,'#2a1a3a','#1a0e24'), i; for(i=b.x0+1;i<b.x1-1;i+=3){ var col=['#ff3df0','#3dd6ff'][(i+Math.floor(T*4))%2]; R(c,i,b.yf+3,2,1,col); R(e,i,b.yf+3,2,1,col); } R(c,(b.x0+b.x1)/2,b.yt-40,1,40,'#c9c9c9'); R(e,(b.x0+b.x1)/2,b.yt-40,1,40,'rgba(255,255,255,.25)'); glow(e,(b.x0+b.x1)/2,b.yt-16,30,o.col||'#ff3df0',0.35); };
IK.rope=function(c,e,o){ var u0=X(o.x), u1=X(o.x+o.w), v=Y(o.y); R(c,u0,v-9,2,9,'#c9a34a'); R(c,u1-2,v-9,2,9,'#c9a34a'); for(var u=u0+2;u<u1-2;u++){ R(c,u,v-7+Math.round(Math.sin((u-u0)/(u1-u0)*Math.PI)*2),1,1,'#b3121f'); } };
IK.glass=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,o.h||18,'rgba(160,200,230,.35)','rgba(120,160,200,.25)',{noShadow:true}); R(c,b.x0+1,b.yf+2,1,(o.h||18)-4,'rgba(255,255,255,.35)'); };
IK.grill=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,15,'#5a4a40','#8a3a24'), i;
  for(i=b.x0+2;i<b.x1-2;i+=4) R(c,i,b.yf+3,2,10,'#a84a2a'); R(c,b.x0,b.yf+2,b.x1-b.x0,1,'#3a2a20');
  var cy=b.yt+2; R(c,b.x0+4,cy,b.x1-b.x0-8,b.yb-b.yt-17,'#1a1210'); for(i=b.x0+5;i<b.x1-5;i+=2){ var fl=(Math.sin(T*9+i*1.7)+1)/2; var col=fl>0.6?'#ffd23f':fl>0.3?'#ff7a1a':'#c0301a'; R(c,i,cy+1,1,1,col); R(e,i,cy+1,1,1,col); if(fl>0.75) R(e,i,cy-1-Math.floor(fl*2),1,1,'rgba(255,160,40,.8)'); }
  for(i=b.x0+6;i<b.x1-6;i+=5){ R(c,i,cy-1,4,1,'#c9c9c9'); R(c,i+1,cy-2,2,1,'#8a3a1a'); }
  glow(e,(b.x0+b.x1)/2,cy,(b.x1-b.x0)*0.8,'#ff8a2a',0.5+0.12*Math.sin(T*7));
  for(i=0;i<4;i++){ var ph=(T*0.6+i*0.25)%1; R(c,(b.x0+b.x1)/2-6+i*4+Math.round(Math.sin(T*2+i)*2),cy-4-ph*30,2,2,'rgba(200,190,180,'+(0.35*(1-ph))+')'); }
  R(c,b.x0+2,b.yt-30,b.x1-b.x0-4,6,INK); R(c,b.x0+3,b.yt-29,b.x1-b.x0-6,4,'#7a7a80'); R(c,(b.x0+b.x1)/2-3,b.yt-60,6,30,'#6a6a70'); R(c,(b.x0+b.x1)/2-3,b.yt-60,1,30,'#8a8a90'); };
IK.vitrine=function(c,e,o){ var h=o.h||16, b=box3(c,o.x,o.y,o.w,o.d,h,o.top||'#d8d0c8',o.front||'#e8e0d8'), i, f=o.fill||'cake';
  R(c,b.x0+1,b.yf+1,b.x1-b.x0-2,h-5,'rgba(170,210,235,.55)');
  for(i=b.x0+3;i<b.x1-4;i+=6){ var q=Math.sin(i*7.3+o.x)*43758.5; q-=Math.floor(q);
    if(f==='cake'){ var cc=['#f3d6c8','#7a3a1a','#f8e8a0','#e8a0b8'][Math.floor(q*4)]; R(c,i,b.yf+4,5,4,INK); R(c,i,b.yf+4,5,3,cc); R(c,i+2,b.yf+3,1,1,'#e8434f'); R(c,i,b.yf+9,5,3,INK); R(c,i,b.yf+9,5,2,['#c9a34a','#e8c070','#a06030'][Math.floor(q*3)]); }
    else if(f==='fish'){ R(c,i,b.yf+3,5,h-6,'#e8f4f8'); R(c,i+1,b.yf+5,4,2,['#9ab8c8','#c8a8a0','#a8b8a0'][Math.floor(q*3)]); R(c,i+4,b.yf+5,1,2,INK); R(c,i,b.yf+9,4,1,'#9ab8c8'); }
    else if(f==='meat'){ R(c,i,b.yf+4,5,3,'#a8342a'); R(c,i+1,b.yf+4,3,1,'#e8a090'); R(c,i,b.yf+9,5,2,'#c8483a'); }
    else if(f==='baklava'){ R(c,i,b.yf+4,5,3,'#c9a34a'); R(c,i,b.yf+4,5,1,'#5aa83a'); R(c,i,b.yf+9,5,2,'#e0b050'); } }
  R(c,b.x0+1,b.yf+1,1,h-5,'rgba(255,255,255,.6)'); R(e,b.x0+1,b.yf+1,b.x1-b.x0-2,h-5,'rgba(220,240,255,.12)'); glow(e,(b.x0+b.x1)/2,b.yf+h/2,(b.x1-b.x0)*0.55,'#e8f4ff',0.18); };
IK.ice=function(c,e,o){ IK.vitrine(c,e,{x:o.x,y:o.y,w:o.w,d:o.d,h:10,top:'#e8f4f8',front:'#4a6a8a',fill:'fish'}); var b0=X(o.x), b1=X(o.x+o.w), yt=Y(o.y)-10, i; for(i=b0+2;i<b1-3;i+=5){ var q=Math.sin(i*3.1)*43758.5; q-=Math.floor(q); R(c,i,yt+2,4,2,['#9ab8c8','#c87a6a','#7a9aaa','#d8c070'][Math.floor(q*4)]); R(c,i+3,yt+2,1,1,INK); } };
IK.desk=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,o.h||13,o.top||'#6a6a70',o.front||'#3a4a5a'); if(o.mon){ var u=(b.x0+b.x1)/2-5, v=b.yt-8; R(c,u-1,v-1,12,9,INK); R(c,u,v,10,7,'#2a5a8a'); R(e,u,v,10,7,'rgba(120,200,255,.55)'); R(c,u+4,v+8,2,2,INK); glow(e,u+5,v+3,16,'#6ac8ff',0.3); }
  if(o.papers){ R(c,b.x0+3,b.yt+1,5,3,'#f3f3f3'); R(c,b.x0+4,b.yt,5,3,'#e8e0d0'); } if(o.t) txt(c,o.t,(b.x0+b.x1)/2-tw(o.t)/2,b.yf+4,o.tc||'#f3e6c8',1); };
IK.pcdesk=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,11,'#3a3a44','#24242c'), n=o.n||3, i; for(i=0;i<n;i++){ var u=b.x0+3+i*Math.floor((b.x1-b.x0-6)/n), v=b.yt-9, sc=['#3dd6ff','#7ad66a','#ff5fc8','#ffd23f'][(i+Math.floor(o.x/50))%4];
    R(c,u-1,v-1,12,9,INK); R(c,u,v,10,7,sh(sc,-0.55)); var ph=Math.floor(T*3+i*2+o.x)%4; R(c,u+1+ph*2,v+2,2,2,sc); R(c,u+1,v+5,8,1,sh(sc,-0.2)); R(e,u,v,10,7,'rgba('+hx(sc)+',.45)'); R(c,u+4,v+8,2,1,INK); R(c,u+1,b.yt+1,8,2,'#16161c'); glow(e,u+5,v+3,14,sc,0.28); } };
IK.bed=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,9,'#f3f6f8','#9aa3ad'); R(c,b.x0+1,b.yt+1,8,4,'#ffffff'); R(c,b.x0+12,b.yt+2,b.x1-b.x0-14,b.yb-b.yt-11,'#8ab8d8'); R(c,b.x0-1,b.yt-8,2,17,'#9aa3ad'); R(c,b.x1-1,b.yt-5,2,14,'#9aa3ad');
  if(o.iv){ R(c,b.x1+3,b.yt-26,1,32,'#9aa3ad'); R(c,b.x1+1,b.yt-26,5,1,'#9aa3ad'); R(c,b.x1+2,b.yt-25,3,5,'rgba(220,240,255,.8)'); R(c,b.x1+3,b.yt-20,1,8,'rgba(255,255,255,.4)'); }
  if(o.mon){ var u=b.x0-12, v=b.yt-22; R(c,u-1,v-1,10,8,INK); R(c,u,v,8,6,'#0a1a10'); var ph=Math.floor(T*10)%8; for(var i=0;i<8;i++){ var hy=(i===ph||i===ph-1)?1:3; R(c,u+i,v+hy,1,1,'#7aff8a'); } R(e,u,v,8,6,'rgba(120,255,140,.4)'); R(c,u+3,v+7,2,8,'#6a6a70'); } };
IK.cell=function(c,e,o){ var x0=X(o.x), x1=X(o.x+o.w), yf=Y(o.y+o.d), i; for(i=x0;i<=x1;i+=3) R(c,i,yf-44,1,44,'#6a6a72'); R(c,x0,yf-44,x1-x0+1,2,'#4a4a52'); R(c,x0,yf-24,x1-x0+1,1,'#4a4a52'); R(c,x0,yf-1,x1-x0+1,1,'#4a4a52'); R(c,x1-8,yf-26,3,4,'#c9a34a'); };
IK.bench=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,6,o.col||'#8a6a3a',sh(o.col||'#8a6a3a',-0.3)); R(c,b.x0-1,b.yt-8,b.x1-b.x0+2,3,INK); R(c,b.x0,b.yt-7,b.x1-b.x0,1,o.col||'#8a6a3a'); };
IK.chairs=function(c,e,o){ for(var i=0;i<o.n;i++) chair(c,o.x+i*(o.dx||16),o.y,o.col||'#3a6a9a',true); };
IK.lift=function(c,e,o){ var x0=X(o.x), x1=X(o.x+o.w), yf=Y(o.y+o.d), up=o.up===undefined?10:o.up, i;
  R(c,x0-2,yf-up-2,3,up+2,'#c9a34a'); R(c,x1-1,yf-up-2,3,up+2,'#c9a34a'); R(c,x0-3,yf-up-3,x1-x0+6,2,'#e8b030'); R(c,x0-2,yf-1,x1-x0+4,1,'#3a3a40');
  var cu=x0+2, cw=x1-x0-4, cv=yf-up-3, col=o.car||'#2a8a8a';
  R(c,cu-1,cv-11,cw+2,11,INK); R(c,cu,cv-10,cw,8,col); R(c,cu+Math.round(cw*0.22),cv-17,Math.round(cw*0.5)+2,8,INK); R(c,cu+Math.round(cw*0.24),cv-16,Math.round(cw*0.48),6,sh(col,-0.1)); R(c,cu+Math.round(cw*0.27),cv-15,Math.round(cw*0.19),4,'#8ac8e8'); R(c,cu+Math.round(cw*0.49),cv-15,Math.round(cw*0.19),4,'#8ac8e8');
  R(c,cu,cv-7,cw,1,sh(col,0.3)); R(c,cu+cw-3,cv-8,3,2,'#ffe08a'); R(e,cu+cw-3,cv-8,3,2,'#ffe08a'); R(c,cu,cv-8,2,2,'#e8434f'); for(i=0;i<2;i++){ var wu=cu+Math.round(cw*(i?0.75:0.18)); R(c,wu-3,cv-4,7,7,INK); R(c,wu-2,cv-3,5,5,'#2a2a30'); R(c,wu-1,cv-2,3,3,'#9aa3ad'); }
  if(o.spark){ var ph=Math.floor(T*12)%6; if(ph<3){ R(c,cu+cw/2+ph,cv+2,1,1,'#ffd23f'); R(e,cu+cw/2+ph,cv+2,2,2,'#ffd23f'); glow(e,cu+cw/2,cv+2,10,'#ffd27a',0.5); } } };
IK.tires=function(c,e,o){ var u=X(o.x), v=Y(o.y); for(var i=0;i<(o.n||4);i++){ R(c,u-6,v-4-i*4,13,4,INK); R(c,u-5,v-3-i*4,11,2,'#2a2a30'); R(c,u-2,v-3-i*4,5,1,'#55555c'); } };
IK.drum=function(c,e,o){ var u=X(o.x), v=Y(o.y), col=o.col||'#2a6a9a'; R(c,u-5,v-15,11,15,INK); R(c,u-4,v-14,9,13,col); R(c,u-4,v-10,9,1,sh(col,-0.3)); R(c,u-4,v-5,9,1,sh(col,-0.3)); R(c,u-3,v-14,1,13,sh(col,0.25)); };
IK.crate=function(c,e,o){ var b=box3(c,o.x,o.y,o.w||30,o.d||30,o.h||12,'#a07a4a','#7a5a32'); R(c,b.x0,b.yf+Math.floor((o.h||12)/2),b.x1-b.x0,1,'#5a3a1a'); R(c,b.x0+2,b.yf+1,1,(o.h||12)-2,'#5a3a1a'); R(c,b.x1-3,b.yf+1,1,(o.h||12)-2,'#5a3a1a'); };
IK.plant=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u-3,v-6,7,6,INK); R(c,u-2,v-5,5,5,'#a0502a'); for(var i=0;i<7;i++){ R(c,u-4+((i*5)%9),v-14+((i*3)%7),2,4,i%2?'#3a8a3a':'#5aa84a'); } };
IK.locker=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,o.h||34,'#5a6a5a','#4a5a4a'), i; for(i=b.x0+Math.floor((b.x1-b.x0)/(o.n||2));i<b.x1;i+=Math.floor((b.x1-b.x0)/(o.n||2))) R(c,i,b.yf,1,o.h||34,INK); for(i=b.x0+3;i<b.x1-2;i+=Math.floor((b.x1-b.x0)/(o.n||2))){ R(c,i,b.yf+4,4,1,INK); R(c,i,b.yf+6,4,1,INK); R(c,i+Math.floor((b.x1-b.x0)/(o.n||2))-6,b.yf+14,1,3,'#c9c9c9'); }
  if(o.guns){ for(i=0;i<3;i++) R(c,b.x0+3+i*4,b.yt-6,1,6,'#2a2a30'); } };
IK.maptable=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,10,'#6a4a2a','#4a2e18'), i; R(c,b.x0+2,b.yt+1,b.x1-b.x0-4,b.yb-b.yt-12,'#d8c8a0'); for(i=0;i<5;i++){ R(c,b.x0+4+i*7,b.yt+2+(i%3)*2,5,1,'#8a7a5a'); } R(c,b.x0+6,b.yt+3,1,1,'#e8434f'); R(c,b.x0+18,b.yt+5,1,1,'#e8434f'); R(c,b.x1-9,b.yt+3,1,1,'#e8434f'); R(c,b.x0+7,b.yt+4,11,1,'rgba(232,67,79,.6)');
  var u=(b.x0+b.x1)/2; R(c,u,b.yt-26,1,22,'#2a2a30'); R(c,u-5,b.yt-28,11,3,INK); R(c,u-4,b.yt-27,9,1,'#e8c070'); R(e,u-4,b.yt-26,9,2,'#ffd890'); glow(e,u,b.yt-2,26,'#ffd27a',0.5); };
IK.fridge=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,o.h||30,'#d8d8d8','#c8c8d0'), i; R(c,b.x0+2,b.yf+2,b.x1-b.x0-4,(o.h||30)-6,'#9ac8e8'); for(i=0;i<3;i++){ var yy=b.yf+4+i*7; R(c,b.x0+2,yy+5,b.x1-b.x0-4,1,'#c8c8d0'); for(var j=b.x0+3;j<b.x1-3;j+=2) R(c,j,yy+1,1,4,['#e8434f','#f3f3f3','#f4b03e','#5aa84a'][(j+i)%4]); }
  R(e,b.x0+2,b.yf+2,b.x1-b.x0-4,(o.h||30)-6,'rgba(200,235,255,.35)'); glow(e,(b.x0+b.x1)/2,b.yf+12,16,'#cfefff',0.3); if(o.t) txt(c,o.t,(b.x0+b.x1)/2-tw(o.t)/2,b.yt-6,'#e8434f',1); };
IK.gramofon=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,12,'#6a3a1a','#4a2410'), u=(b.x0+b.x1)/2; R(c,u-5,b.yt+1,10,3,'#111'); R(c,u-1,b.yt+2,2,1,'#e8434f'); R(c,u+3,b.yt-10,2,10,'#c9a34a'); R(c,u+1,b.yt-16,9,7,'#c9a34a'); R(c,u+3,b.yt-14,5,4,'#7a5a20');
  var ph=(T*0.7)%1; R(c,u+8+ph*8,b.yt-18-ph*10,2,1,'rgba(255,230,160,'+(1-ph)+')'); R(e,u+8+ph*8,b.yt-18-ph*10,2,1,'rgba(255,230,160,'+(1-ph)+')'); };
IK.bins=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,10,'#5a3a1a','#7a4a24'), i; for(i=b.x0+1;i<b.x1-1;i+=2) R(c,i,b.yt-4,1,6,['#e8434f','#f4b03e','#5ab4e8','#7ad66a','#f3e6c8','#9b59b6','#222'][(i*3+o.x)%7]); };
IK.barber=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u-5,v-3,11,3,INK); R(c,u-1,v-8,3,5,'#9aa3ad'); R(c,u-6,v-14,13,6,INK); R(c,u-5,v-13,11,4,'#8a1a2a'); R(c,u-5,v-24,11,11,INK); R(c,u-4,v-23,9,9,'#8a1a2a'); R(c,u-6,v-15,2,5,'#c9c9c9'); R(c,u+5,v-15,2,5,'#c9c9c9'); };
IK.pole=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u-2,v-24,5,22,INK); for(var i=0;i<20;i++){ R(c,u-1,v-23+i,3,1,(Math.floor(i+T*8)%6)<3?'#e8434f':'#f3f3f3'); } R(e,u-1,v-23,3,20,'rgba(255,120,120,.3)'); };
IK.scale=function(c,e,o){ var u=X(o.x), v=Y(o.y)-(o.h||0); R(c,u-4,v-6,9,6,INK); R(c,u-3,v-5,7,4,'#e8e8e8'); R(c,u-2,v-4,5,2,'#2a2a30'); R(c,u-1,v-4,3,1,'#7aff8a'); R(e,u-1,v-4,3,1,'#7aff8a'); };
IK.tank=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,o.h||18,'#2a4a6a','rgba(60,120,170,.75)'), i; for(i=0;i<3;i++){ var fx=b.x0+3+((Math.floor(T*6+i*13))%(b.x1-b.x0-6)); R(c,fx,b.yf+4+i*4,3,2,['#e8a04a','#c8c8c8','#e8434f'][i]); } var bp=(T*0.8)%1; R(c,b.x0+4,b.yf+(o.h||18)-3-bp*12,1,1,'rgba(255,255,255,.7)'); R(e,b.x0+1,b.yf+1,b.x1-b.x0-2,(o.h||18)-2,'rgba(100,180,255,.25)'); glow(e,(b.x0+b.x1)/2,b.yf+8,16,'#6ac0ff',0.25); };
IK.bigtv=function(c,e,o){ var u=X(o.x), v=Y(o.y)-(o.h||10); R(c,u-11,v-14,23,14,INK); R(c,u-10,v-13,21,12,'#1a6a3a'); R(c,u-10,v-8,21,1,'#f3f3f3'); R(c,u+((Math.floor(T*3))%18)-9,v-10,1,1,'#fff'); R(e,u-10,v-13,21,12,'rgba(120,230,150,.35)'); glow(e,u,v-7,22,'#8affb0',0.25); };
IK.flat=function(c,e,o){ };
// zemine çizilen (sıralanmayan) dans pisti
function danceFloor(c,e,o){ var x0=X(o.x), x1=X(o.x+o.w), y0=Y(o.y), y1=Y(o.y+(o.d||o.h)), sw=8, sh2=6, i, j; for(j=y0;j<y1;j+=sh2) for(i=x0;i<x1;i+=sw){ var q=Math.floor(T*2.2+((i-x0)/sw)*0.7+((j-y0)/sh2)*1.3)%4, col=['#ff3df0','#3dd6ff','#ffd23f','#7a3dff'][q]; var on=((i/sw|0)+(j/sh2|0)+Math.floor(T*2))%3===0;
    R(c,i,j,sw-1,sh2-1,on?sh(col,-0.15):sh(col,-0.7)); if(on){ R(e,i,j,sw-1,sh2-1,'rgba('+hx(col)+',.45)'); } } }
// ---- odanın sabit arka planı (duvar+zemin+yansıma), önbellekte ----
function buildBG(S,th){ var RW=Math.ceil(S.w*SX), RH=Math.ceil(WH+S.h*SY), bg=document.createElement('canvas'), em=document.createElement('canvas'); bg.width=em.width=RW; bg.height=em.height=RH; var c=bg.getContext('2d'), e=em.getContext('2d');
  wallPat(c,S,th,RW); (th.walls||[]).concat((G.icDuvarEk&&G.icDuvarEk[G.__intId||''])||[]).forEach(function(d){ wallDeco(c,e,d,th); });
  // tavan floresanları/lambaları
  (th.lights||[]).forEach(function(L){ var u=X(L.x), w=L.w||26, col=L.col||'#eaf4ff'; if(L.k==='bulb'){ R(c,u,0,1,L.len||10,INK); R(c,u-2,(L.len||10),5,4,INK); R(c,u-1,(L.len||10)+1,3,3,'#ffe8a0'); R(e,u-1,(L.len||10)+1,3,3,'#fff0c0'); glow(e,u,(L.len||10)+2,26,col,0.55); }
    else if(L.k==='pend'&&G.icDuvar&&icDuvar(c,{k:'_pend',len:L.len},u,0)){ glow(e,u,(L.len||14)+8,30,col,0.5); }
    else if(L.k==='pend'){ R(c,u,0,1,L.len||14,INK); R(c,u-5,L.len||14,11,4,INK); R(c,u-4,(L.len||14),9,3,L.shade||'#2a5a3a'); R(e,u-3,(L.len||14)+3,7,1,'#fff0c0'); glow(e,u,(L.len||14)+5,30,col,0.5); }
    else if(G.icDuvar&&icDuvar(c,{k:'_fluo'},u,0,w)){ R(e,u-w/2,6,w,2,'#ffffff'); glow(e,u,6,w*0.9,col,0.6); }
    else { R(c,u-w/2-1,4,w+2,4,INK); R(c,u-w/2,5,w,2,sh(col,0.4)); R(e,u-w/2,5,w,2,'#ffffff'); glow(e,u,6,w*0.9,col,0.6); R(c,u-w/2+2,1,1,4,INK); R(c,u+w/2-3,1,1,4,INK); } });
  floorPat(c,S,th,RW,RH);
  // parlak zemin: duvarın ve ışıkların yansıması
  var gl=th.gloss===undefined?0.25:th.gloss; if(gl>0){ c.save(); c.globalAlpha=gl; c.translate(0,WH*2); c.scale(1,-1); c.drawImage(bg,0,0,RW,WH,0,WH-Math.round(WH*0.9),RW,Math.round(WH*0.9)); c.restore(); for(var rj=WH+1;rj<WH+WH*0.9;rj+=2) R(c,0,rj,RW,1,'rgba(0,0,0,'+(gl*0.6)+')');
    e.save(); e.globalAlpha=gl*1.6; e.translate(0,WH*2); e.scale(1,-1); e.drawImage(em,0,0,RW,WH,0,WH-Math.round(WH*0.9),RW,Math.round(WH*0.9)); e.restore();
    var gr=c.createLinearGradient(0,WH,0,WH+60); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,th.floor||'#2b2533'); c.fillStyle=gr; c.globalAlpha=0.5; c.fillRect(0,WH,RW,60); c.globalAlpha=1; }
  // yan duvarlar (perspektif koyuluk)
  for(var i=0;i<10;i++){ R(c,i,0,1,RH,'rgba(0,0,0,'+(0.55-i*0.05)+')'); R(c,RW-1-i,0,1,RH,'rgba(0,0,0,'+(0.55-i*0.05)+')'); }
  return {bg:bg,em:em,RW:RW,RH:RH}; }
// ---- karakter ----
/* podyum dansçısı: özel çizim (ritimle 4 figür, kalça salınımı, savrulan saç, ışıltılı kıyafet) */
function dline(c,x0,y0,x1,y1,col){ var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0)); for(var i=0;i<=n;i++){ R(c,Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1,col); } }
function dancerDraw(c,e,p){ var S=G.__interiors&&G.__interiors.INT&&G.__interiors.INT.S, bt=(S&&S.beat)||{k:Math.floor(T*2),ph:(T*2)%1}, f=((bt.k%4)+4)%4, bo=bt.ph<0.22?1:0;
  var u=X(p.x), F=Y(p.y)-8-bo, sx=[0,1,0,-1][f], oc=p.col||'#ff3df0', od=sh(oc,-0.35), hr=p.hair||'#1a0a12', hl=sh(hr,0.35), sk=p.skin||'#f0c8a8', sd=sh(sk,-0.18), ink='#140c18';
  R(c,u-5,Y(p.y)-8,11,1,'rgba(0,0,0,.35)');
  /* çizmeler + bacaklar */ var lx=u-3+(f===2?-1:0), rx=u+1+(f===2?1:0);
  R(c,lx,F-4,2,4,ink); R(c,rx,F-4,2,4,ink); R(c,lx,F-4,2,1,oc); R(c,rx,F-4,2,1,oc); R(c,lx,F,3,1,ink); R(c,rx,F,3,1,ink);
  R(c,lx,F-9,2,5,sk); R(c,rx,F-9,2,5,sk); R(c,lx+1,F-9,1,5,sd);
  /* etek (pul) */ R(c,u-4+sx,F-12,9,3,oc); R(c,u-4+sx,F-10,9,1,od); var sp=Math.floor(T*9)%9; R(c,u-4+sx+sp,F-11,1,1,'#ffffff'); R(e,u-4+sx+sp,F-11,1,1,'#ffffff'); R(e,u-4+sx,F-12,9,1,sh(oc,0.5));
  /* bel + üst */ R(c,u-2+sx,F-14,4,2,sk); R(c,u-3+sx,F-18,6,4,oc); R(c,u-3+sx,F-15,6,1,od); var sp2=(Math.floor(T*7)+3)%6; R(c,u-3+sx+sp2,F-17,1,1,'#fff6ff'); R(e,u-3+sx+sp2,F-17,1,1,'#fff6ff');
  /* kollar */ var ax0=u-4+sx, ax1=u+3+sx, sh0=F-17;
  if(f===0){ dline(c,ax0,sh0,ax0-2,sh0-8,sk); dline(c,ax1,sh0,ax1+2,sh0-8,sk); }
  else if(f===1){ dline(c,ax0,sh0,ax0-2,sh0-8,sk); dline(c,ax1,sh0,ax1+1,sh0+3,sk); R(c,ax1,sh0+4,1,1,sk); }
  else if(f===2){ dline(c,ax0,sh0,ax0-4,sh0-2,sk); dline(c,ax1,sh0,ax1+4,sh0+2,sk); }
  else { dline(c,ax0,sh0,ax0,sh0-5,sk); dline(c,ax0,sh0-5,ax0+2,sh0-7,sk); dline(c,ax1,sh0,ax1,sh0-5,sk); dline(c,ax1,sh0-5,ax1-2,sh0-7,sk); }
  /* boyun + baş */ var hx=sx; R(c,u-1+hx,F-19,2,1,sd); R(c,u-2+hx,F-24,5,5,sk); R(c,u+2+hx,F-23,1,3,sd);
  /* uzun saç: tepe + yanlar, uçları ritimle savrulur */ var sw=[0,1,0,-1][(f+1)%4]; R(c,u-3+hx,F-25,7,2,hr); R(c,u-3+hx,F-23,1,5,hr); R(c,u+3+hx,F-23,1,5,hr); R(c,u-3+hx+sw,F-18,1,2,hr); R(c,u+3+hx+sw,F-18,1,2,hr); R(c,u-4+hx+sw,F-17,1,1,hr); R(c,u+4+hx+sw,F-17,1,1,hr); R(c,u-1+hx,F-25,2,1,hl);
  /* yüz: göz + dudak + küpe */ R(c,u-1+hx,F-22,1,1,'#2a1a20'); R(c,u+1+hx,F-22,1,1,'#2a1a20'); R(c,u+hx,F-20,1,1,'#d8344a'); if(Math.floor(T*3)%2){ R(c,u-3+hx,F-21,1,1,'#ffd966'); R(e,u-3+hx,F-21,1,1,'#ffd966'); }
  if(p.glowCol) glow(e,u,F-12,22,p.glowCol,0.3); }
function pedDraw(c,e,p,isPl){ if(p.podium) return dancerDraw(c,e,p); var u=X(p.x), v=Y(p.y), a=p.a||0, f=Math.sin(a)<-0.35?1:0, m=Math.cos(a)<0, mv=isPl?p.moving:(p.state==='walk'), fr=mv?((Math.floor(isPl?p.walk*0.8:(p.ph||0))%4)+4)%4:0;
  var lk=isPl?plLook():PX.pedLook(p), sp=PX.pedSprite(lk,f,fr,m), hop=Math.round((p.hop||0)*3), sit=!!p.sit&&!mv;
  R(c,u-5,v,11,1,'rgba(0,0,0,.4)'); R(c,u-3,v+1,7,1,'rgba(0,0,0,.3)');
  if(isPl){ c.fillStyle='rgba(255,214,64,.6)'; c.fillRect(u-6,v,12,1); c.fillRect(u-4,v-1,8,1); c.fillRect(u-4,v+1,8,1); }
  var hd=G.insanHD?insanHD.frame(isPl?{}:p,isPl,a,mv,fr,true,sit):null; /* hazır çizilmiş karakter */
  if(hd) c.drawImage(hd.c,hd.sx,hd.sy,hd.w,hd.h,u-(hd.dw>>1),v-hd.dh+1+hd.oy-hop,hd.dw,hd.dh);
  else if(sit) c.drawImage(sp,0,0,17,22,u-8,v-21,17,22); else c.drawImage(sp,u-8,v-25-hop);
  if(isPl&&p.drinkUntil>(G.time||0)){ var cyc=((G.time||0)*0.8)%1, up=cyc<0.3, gx=u+(up?2:4), gy=v-(sit?-4:0)-(up?20:14); R(c,gx,gy,2,4,p.drinkCol||'#cfe8f4'); R(c,gx,gy,2,1,'#ffffff'); R(c,gx-1,gy+1,1,2,'rgba(255,255,255,.35)'); R(c,gx+2,gy+1,1,2,'#e0ac85'); } /* elde bardak: yudum alırken ağıza */
  if(isPl&&p.holdK) holdDraw(c,e,p,u,v,sit);
  if(p.hurtT>0){ c.globalAlpha=0.5; c.fillStyle='#ff3030'; c.fillRect(u-4,v-20,9,18); c.globalAlpha=1; }
  if(p.glowCol){ glow(e,u,v-12,18,p.glowCol,0.25); } }
/* oturma eylemleri: elde/üstte tutulan nesne (çay, pasta, balık ekmek, kulaklık, gazete, tavla zarı, serum, makas) */
function holdDraw(c,e,p,u,v,sit){ var T=G.time||0, k=p.holdK, b=sit?4:0, cyc=(T*0.7)%1, up=cyc<0.3;
  if(k==='cay'){ var gx=u+(up?2:4), gy=v+b-(up?20:14); R(c,gx,gy,3,5,'#f4f8fb'); R(c,gx,gy+1,3,3,'#b5451b'); R(c,gx,gy+1,1,3,'#d8703a'); R(c,gx-1,gy+5,5,1,'#c9a24a'); for(var s2=0;s2<2;s2++){ var ph=(T*0.8+s2*0.5)%1; c.globalAlpha=0.5*(1-ph); R(c,gx+s2,gy-2-Math.round(ph*5),1,1,'#ffffff'); } c.globalAlpha=1; }
  else if(k==='pasta'){ var px=u+3, py=v+b-(up?19:13); R(c,px,py,4,3,'#f7e1c4'); R(c,px,py,4,1,'#ff7aa8'); R(c,px+1,py-1,1,1,'#d8322a'); R(c,px-1,py+3,6,1,'#f4f1ea'); }
  else if(k==='balik'){ var bx=u+2, by=v+b-(up?19:13); R(c,bx,by,6,3,'#e2b46a'); R(c,bx+1,by+1,4,1,'#9fb3c8'); R(c,bx,by+1,1,1,'#3e9a3a'); }
  else if(k==='kulaklik'){ var hy=v+b-24; R(c,u-5,hy,1,4,'#1b1424'); R(c,u+5,hy,1,4,'#1b1424'); R(c,u-4,hy-2,9,1,'#1b1424'); R(c,u-6,hy+2,2,3,'#ff4d6d'); R(c,u+5,hy+2,2,3,'#ff4d6d'); if(Math.floor(T*4)%2){ R(c,u+8,hy-3,1,2,'#7fc8ff'); R(c,u+9,hy-4,2,1,'#7fc8ff'); } }
  else if(k==='gazete'){ var gy2=v+b-16; R(c,u-5,gy2,11,7,'#f3efe6'); R(c,u-4,gy2+1,4,1,'#1b1424'); R(c,u-4,gy2+3,9,1,'#9aa3ad'); R(c,u-4,gy2+5,9,1,'#9aa3ad'); R(c,u,gy2,1,7,'#cfc7b6'); }
  else if(k==='serum'){ R(c,u+9,v-30,1,26,'#9aa3ad'); R(c,u+7,v-32,5,6,'#dff3ff'); R(c,u+8,v-29,3,2,'#bfe6ff'); R(c,u+9,v-26,1,1,'#ffffff'); }
  else if(k==='kesim'){ var sx=u+(Math.floor(T*6)%2?-3:3), sy=v+b-27; R(c,sx,sy,3,1,'#cfd8e3'); R(c,sx+1,sy-1,1,3,'#cfd8e3'); if(Math.random()<0.3) R(c,u-3+Math.floor(Math.random()*7),v+b-20+Math.floor(Math.random()*3),1,1,'#3b2416'); R(c,u-6,v+b-16,13,8,'rgba(240,240,250,.85)'); }
  else if(k==='su'){ var wx=u+3, wy=v+b-(up?20:14); R(c,wx,wy,2,5,'#9fd8ff'); R(c,wx,wy,2,1,'#2f6db5'); }
  else if(k==='kumanda'){ var kx=u+3, ky=v+b-12; R(c,kx,ky,2,4,'#2a2a2a'); R(c,kx,ky,1,1,'#e8283c'); }
}
var _pl={};
function plLook(){ var L=G.plLook||{}, o=_pl, sh0=G.pl&&pl.hurt>0?'#ffffff':(L.shirt||'#e74c3c'); if(o._s===sh0&&o._p===L.pants) return o._lk;
  var q={x:1,y:1,id:1,col:sh0,pants:L.pants||'#2c3e50',hair:L.hair||'#2a1d16',skin:L.skin||'#e0ac85',style:(L.style==='uzun'?1:0),scarf:L.scarf||null,umb:false}; o._lk=PX.pedLook(q); o._s=sh0; o._p=L.pants; return o._lk; }
// ---- ana çizim ----
function themeOf(INT){ var S=INT.S; if(S.px) return S.px; return TH[INT.D.id]||null; }
G.ICP.has=function(INT){ return !!(G.PX&&PX.isOn&&INT&&themeOf(INT)); };
G.ICP.render=function(INT,drunk){ var S=INT.S, th=themeOf(INT), P=INT.p; T=G.time||0;
  K=PX.calcK(); var nw=Math.ceil(W/K), nh=Math.ceil(H/K);
  var pz=(typeof S.pxZoom==='function'?S.pxZoom():S.pxZoom)||1, sx=Math.max(0.42,(nw+6)/S.w)*pz; SX=sx; SY=sx*0.45; G.ICP.SX=SX; G.ICP.SY=SY;
  if(!S._pxbg||S._pxSX!==sx){ S._pxbg=buildBG(S,th); S._pxSX=sx; } var B=S._pxbg;
  if(!S._items){ S._items=(th.items||[]).slice(); if(th.extra) th.extra(S,S._items); if(G.icHDdecor) try{ icHDdecor(S,S._items); }catch(e){} }
  if(nw!==aw||nh!==ah){ aw=A.width=E.width=nw; ah=A.height=E.height=nh; }
  var tp=Math.ceil((40+(G.insT||0))/K), px=X(P.x), py=Y(P.y)-14, tch=!!(G.isTouch||G.__forceTouch), ovx=Math.round(aw*(S.pxOver!=null?S.pxOver:(tch?0.26:0))), ovy=tch?Math.round(ah*0.22):0;
  /* dokunmatikte kamera her mekânda oyuncuyu izler ve kenarlarda biraz taşar: köşedeki eşya/kapı/kale joystick ya da butonların altında kalmaz */
  var cx0=B.RW<=aw?(B.RW-aw)/2:0, cx1=B.RW<=aw?(B.RW-aw)/2:B.RW-aw, tx=Math.max(cx0-ovx,Math.min(cx1+ovx,px-aw/2)); if(!ovx) tx=B.RW<=aw?(B.RW-aw)/2:Math.max(0,Math.min(B.RW-aw,px-aw/2));
  var cy0=-tp, cy1=Math.max(-tp,B.RH-ah); if(B.RH+tp<=ah){ cy0=cy1=-Math.min(ah-B.RH,Math.max(tp,Math.round((ah-B.RH)/2))); } /* üst arayüz şeridi (Cıvıl/menü) duvar tabelasını örtmesin */
  var ty=Math.min(Math.max(py-ah*0.55,cy0),cy1+ovy);
  if(INT._pcx===undefined){ INT._pcx=tx; INT._pcy=ty; } INT._pcx+=(tx-INT._pcx)*0.15; INT._pcy+=(ty-INT._pcy)*0.15; camX=Math.round(INT._pcx); camY=Math.round(INT._pcy);
  if(drunk>0.05){ camX+=Math.round(Math.sin(T*1.3)*drunk*4); }
  ax.setTransform(1,0,0,1,0,0); ax.globalCompositeOperation='source-over'; ax.globalAlpha=1; ax.fillStyle='#050308'; ax.fillRect(0,0,aw,ah); ex.setTransform(1,0,0,1,0,0); ex.clearRect(0,0,aw,ah);
  ax.setTransform(1,0,0,1,-camX,-camY); ex.setTransform(1,0,0,1,-camX,-camY);
  ax.drawImage(B.bg,0,0); ex.drawImage(B.em,0,0);
  if(camX<0) ax.drawImage(B.bg,0,0,1,B.RH,camX,0,-camX,B.RH); if(camX+aw>B.RW) ax.drawImage(B.bg,B.RW-1,0,1,B.RH,B.RW,0,camX+aw-B.RW,B.RH); if(camY+ah>B.RH){ var x0b=Math.min(0,camX), x1b=Math.max(B.RW,camX+aw); ax.drawImage(B.bg,0,B.RH-1,B.RW,1,0,B.RH,B.RW,camY+ah-B.RH); if(x0b<0) ax.drawImage(B.bg,0,B.RH-1,1,1,x0b,B.RH,-x0b,camY+ah-B.RH); if(x1b>B.RW) ax.drawImage(B.bg,B.RW-1,B.RH-1,1,1,B.RW,B.RH,x1b-B.RW,camY+ah-B.RH); } /* taşan kenar: arka planın kenar sütunu uzatılır (siyah boşluk yok) */
  if(th.dance) danceFloor(ax,ex,th.dance(S));
  if(th.floorFx) th.floorFx(ax,ex,S,T);
  // derinlik sıralı: eşyalar + NPC + oyuncu
  var L=[], i; for(i=0;i<S._items.length;i++){ var it=S._items[i]; if(it.cond&&!it.cond(S)) continue; L.push({z:it.y+(it.d||0)+(it.zb||0),it:it}); }
  for(i=0;i<S.npcs.length;i++){ var n=S.npcs[i]; if(n.hidden) continue; L.push({z:n.y+(n.sit?2:0),p:n}); } L.push({z:P.y+0.5,pl:true});
  L.sort(function(a,b){ return a.z-b.z; });
  for(i=0;i<L.length;i++){ var q=L[i]; if(q.it){ var f=IK[q.it.k]; if(f) f(ax,ex,q.it); } else if(q.p) pedDraw(ax,ex,q.p,false); else pedDraw(ax,ex,P,true); }
  if(th.fg) th.fg(ax,ex,S,T);
  // ışık: ortam karartma (multiply) + emisif ekleme
  ax.setTransform(1,0,0,1,0,0); ex.setTransform(1,0,0,1,0,0);
  var amb=th.amb||'#8a80a0'; if(th.ambFn) amb=th.ambFn(S,T); amb=ambAc(amb); /* iç mekânlar daha aydınlık */ ax.globalCompositeOperation='multiply'; ax.fillStyle=amb; ax.fillRect(0,0,aw,ah);
  if(th.beams) th.beams(ax,S,T,camX,camY);
  ax.globalCompositeOperation='lighter'; ax.drawImage(E,0,0); ax.globalCompositeOperation='source-over';
  // vinyet
  if(!G.ICP._vg||G.ICP._vg.w!==aw||G.ICP._vg.h!==ah){ var vg=document.createElement('canvas'); vg.width=aw; vg.height=ah; var vc=vg.getContext('2d'), gr=vc.createRadialGradient(aw/2,ah/2,ah*0.35,aw/2,ah/2,Math.max(aw,ah)*0.75); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.55)'); vc.fillStyle=gr; vc.fillRect(0,0,aw,ah); G.ICP._vg={c:vg,w:aw,h:ah}; }
  ax.drawImage(G.ICP._vg.c,0,0);
  // etkileşim halkası (ışıklandırma sonrası, parlak)
  if(G.curInteract&&!G.__interiors.OV){ var ci=G.curInteract, cu=X(ci.x)-camX, cvv=Y(ci.y)-camY, pul=(Math.floor(T*6)%2); ax.fillStyle=pul?'#7cfc7c':'#3aa83a'; for(var k=0;k<16;k++){ if(k%2) continue; var an=k/16*Math.PI*2; ax.fillRect(Math.round(cu+Math.cos(an)*9),Math.round(cvv+Math.sin(an)*4),2,1); } }
  ctx.setTransform(1,0,0,1,0,0); ctx.imageSmoothingEnabled=false; ctx.drawImage(A,0,0,aw*K*RS,ah*K*RS);
  // konuşma balonları (ekran px)
  ctx.setTransform(RS,0,0,RS,0,0); for(i=0;i<S.npcs.length;i++){ var nn=S.npcs[i]; if(nn.say&&!nn.hidden) bub((X(nn.x)-camX)*K,(Y(nn.y)-27-camY-(nn.sit?-3:0))*K,nn.say,nn.bubCol); } if(P.say&&P.sayT>0){ P.sayT-=1/60; bub((X(P.x)-camX)*K,(Y(P.y)-27-camY+(P.sit?3:0))*K,P.say,'#fff6d8'); } else P.say=null;
};
G.ICP.toScreen=function(x,y){ return [(X(x)-camX)*K,(Y(y)-camY)*K]; };
function bub(sx,sy,t,col){ var c=ctx; c.font="12px 'Pixelify Sans',system-ui,sans-serif"; c.textAlign='center'; c.textBaseline='top'; var words=String(t).split(' '), lines=[], cur='', mw=150;
  words.forEach(function(w){ var tt=cur?cur+' '+w:w; if(c.measureText(tt).width>mw&&cur){ lines.push(cur); cur=w; } else cur=tt; }); if(cur) lines.push(cur);
  var w=0; lines.forEach(function(l){ w=Math.max(w,c.measureText(l).width); }); var bw=Math.ceil(w+14), bh=lines.length*14+8, bx=Math.round(Math.max(4,Math.min(W-bw-4,sx-bw/2))), by=Math.round(Math.max(4,sy-bh-8));
  c.fillStyle='rgba(0,0,0,.3)'; c.fillRect(bx+3,by+3,bw,bh); c.fillStyle=INK; c.fillRect(bx-2,by,bw+4,bh); c.fillRect(bx,by-2,bw,bh+4); c.fillStyle=col||'#f3e6c8'; c.fillRect(bx,by,bw,bh); c.fillRect(Math.round(sx)-3,by+bh,6,2); c.fillRect(Math.round(sx)-1,by+bh+2,2,2);
  c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(bx,by,bw,2); c.fillStyle=INK; lines.forEach(function(l,i){ c.fillText(l,bx+bw/2,by+4+i*14); }); }
})();

