// pix_ent.js — piksel karakterler (chibi, 4 yön x 4 kare), voksel araçlar (16 yön), ağaçlar, lambalar, sokak eşyaları.
(function(){
var G=window, PX=G.PX, C=PX.C, shd=PX.shd, mix=PX.mix, hsh=PX.hsh, PB=PX.PB, S=PX.S;
// ================= karakterler =================
var HAIRC=['#2a1d16','#3b2a1e','#5a3a22','#1a1a1c','#7a5a3a','#b9b2a8','#d8c9a0'];
function pedKey(o){ return [o.skin,o.shirt,o.pants,o.hair,o.style,o.cop?1:0,o.scarf||'',o.umb?1:0,o.old?1:0,o.apron?1:0,o.out||'',o.acc||'',o.face||''].join('|'); }
var pedCache=new Map();
// f: 0 ön-sağ, 1 arka-sağ (sol yönler aynalanır); fr: 0..3 yürüme
function drawPedPB(o,f,fr){ var pb=new PB(17,28), cx=8, back=f===1, oy0=4; pb._oy=oy0; var _p=pb.p; pb.p=function(x,y,c){ _p.call(pb,x,y+oy0,c); };
  var skin=C(o.skin||'#e0ac85'), sh=C(o.shirt||'#3498db'), pa=C(o.pants||'#333a4a'), ha=C(o.hair||'#2a1d16'), shoe=C('#2a2422');
  if(o.cop){ sh=C('#2f4f86'); pa=C('#24365e'); }
  var step=(fr===1)?1:(fr===3)?-1:0, bob=(fr===1||fr===3)?0:0;
  // gölge
  for(var x=-4;x<=4;x++) for(var y=-1;y<=1;y++) if(x*x/20+y*y/1.6<=1) pb.p(cx+x,21+y,0x55000000);
  // bacaklar
  var lyA=16+(step>0?-1:0), lyB=16+(step<0?-1:0);
  pb.r(cx-2,lyA,2,4,pa); pb.r(cx+1,lyB,2,4,pa); pb.r(cx-2,lyA+4,2,1,shoe); pb.r(cx+1,lyB+4,2,1,shoe); pb.p(cx-2,lyA+4,shd(shoe,1.4));
  // gövde
  pb.r(cx-3,10,6,6,sh); pb.r(cx-3,15,6,1,shd(sh,0.8)); pb.p(cx+2,11,shd(sh,0.85)); pb.r(cx+2,12,1,3,shd(sh,0.85));
  if(o.apron&&!back){ pb.r(cx-2,11,4,5,C('#f0ece4')); }
  /* --- kıyafet tipleri (o.out) --- */ var out=o.out||'';
  if(out==='elbise'){ pb.r(cx-3,15,6,2,sh); pb.r(cx-4,17,8,1,sh); pb.r(cx-4,17,8,1,shd(sh,0.78)); pb.r(cx-2,lyA,2,4,skin); pb.r(cx+1,lyB,2,4,skin); pb.r(cx-2,lyA+4,2,1,C('#151216')); pb.r(cx+1,lyB+4,2,1,C('#151216')); pb.p(cx-1,lyA+3,shd(skin,0.85)); if(!back){ pb.r(cx-1,10,2,1,skin); pb.p(cx-2,12,shd(sh,1.18)); } }
  else if(out==='takim'||out==='ceket'){ var jk=sh; if(!back){ pb.r(cx-1,10,2,4,C('#f4f2ee')); if(out==='takim'){ pb.r(cx-1,11,1,4,C(o.tie||'#a5232f')); pb.p(cx,11,C(o.tie||'#a5232f')); } pb.p(cx-2,10,shd(jk,0.7)); pb.p(cx+1,10,shd(jk,0.7)); pb.p(cx-2,11,shd(jk,0.8)); pb.p(cx+1,11,shd(jk,0.8)); pb.r(cx-3,14,6,1,shd(jk,0.85)); } }
  else if(out==='deri'){ var lk=C('#1c1b20'); pb.r(cx-3,10,6,6,lk); pb.r(cx-4,aL,1,4,lk); pb.r(cx+3,aR,1,4,shd(lk,0.8)); if(!back){ pb.r(cx,10,1,6,C('#8a8f98')); pb.p(cx-3,10,C('#c8ccd2')); pb.p(cx+2,10,C('#c8ccd2')); pb.r(cx-2,11,1,2,C(o.shirt||'#c0392b')); } else { pb.p(cx-2,12,C('#c8ccd2')); pb.p(cx+1,12,C('#c8ccd2')); } pb.p(cx-2,lyA+1,C('#9fb4d0')); pb.p(cx+2,lyB+2,C('#9fb4d0')); }
  else if(out==='mont'){ for(var qy=10;qy<16;qy+=2) pb.r(cx-3,qy,6,1,shd(sh,0.82)); pb.r(cx-3,16,6,2,sh); if(!back) pb.r(cx,10,1,8,shd(sh,0.7)); }
  else if(out==='hoodie'){ if(back){ pb.r(cx-3,9,6,2,shd(sh,0.82)); } else { pb.p(cx-1,11,C('#f4f2ee')); pb.p(cx+1,11,C('#f4f2ee')); pb.p(cx-1,12,C('#f4f2ee')); pb.r(cx-2,14,4,1,shd(sh,0.8)); } }
  else if(out==='esofman'){ pb.p(cx-4,aL+1,C('#f4f4f4')); pb.p(cx-4,aL+2,C('#f4f4f4')); pb.p(cx+3,aR+1,C('#f4f4f4')); pb.r(cx-2,lyA,1,4,C('#f4f4f4')); pb.r(cx+2,lyB,1,4,C('#f4f4f4')); pb.r(cx-2,lyA+4,2,1,C('#f6f6f6')); pb.r(cx+1,lyB+4,2,1,C('#f6f6f6')); if(!back) pb.r(cx,10,1,5,shd(sh,0.7)); }
  else if(out==='yelek'){ if(!back){ pb.r(cx-3,10,2,5,C('#4a3a2c')); pb.r(cx+1,10,2,5,C('#4a3a2c')); pb.p(cx-1,12,C('#d8c9a0')); } else pb.r(cx-3,10,6,5,C('#4a3a2c')); }
  if(o.acc==='sneaker'||out==='hoodie'||out==='esofman'){ pb.r(cx-2,lyA+4,2,1,C('#f6f6f6')); pb.r(cx+1,lyB+4,2,1,C('#f6f6f6')); }
  if(o.acc==='canta'&&back){ pb.r(cx-3,10,6,5,C('#2f4a6a')); pb.r(cx-3,10,6,1,C('#3f5f86')); } /* sırt çantası (arkadan) */
  if(o.cop&&!back){ pb.p(cx-1,11,C('#e6c34a')); pb.r(cx-3,14,6,1,C('#1a1a1a')); }
  // kollar (sallanır)
  var aL=10+(step>0?1:step<0?-1:0), aR=10+(step<0?1:step>0?-1:0);
  pb.r(cx-4,aL,1,4,shd(sh,0.95)); pb.p(cx-4,aL+4,skin); pb.r(cx+3,aR,1,4,shd(sh,0.75)); pb.p(cx+3,aR+4,shd(skin,0.85));
  // baş (büyük, chibi)
  for(var yy=0;yy<8;yy++) for(var xx=-4;xx<=3;xx++){ var dx=xx+0.5, dy=yy-3.6; if(dx*dx/16+dy*dy/17<=1) pb.p(cx+xx,2+yy,xx>1?shd(skin,0.88):skin); }
  if(o.scarf){ pb.r(cx-3,9,6,2,C(o.scarf)); pb.p(cx-2,10,C('#f4f0e6')); pb.p(cx+1,9,C('#f4f0e6')); }
  // saç / başlık
  var st=o.style||0, hc=o.old?C('#c9c4bc'):ha;
  if(o.cop){ pb.r(cx-4,1,8,3,C('#24365e')); pb.r(cx-4,4,8,1,C('#151f36')); pb.p(cx-1,2,C('#e6c34a')); }
  else if(st===3){ // başörtüsü
    var hs=C(o.scarfC||'#a0527a'); for(yy=0;yy<10;yy++) for(xx=-5;xx<=4;xx++){ dx=xx+0.5; dy=yy-4; if(dx*dx/22+dy*dy/26<=1){ var face=!back&&yy>=3&&yy<=8&&xx>=-2&&xx<=1; if(!face) pb.p(cx+xx,1+yy,xx>1?shd(hs,0.85):hs); } } }
  else if(st===4){ /* dimdik boyalı saç: koyu dip + jöleli sivri uçlar */ var dk=shd(hc,0.45), hl2=shd(hc,1.25); for(xx=-4;xx<=3;xx++){ pb.p(cx+xx,2,dk); pb.p(cx+xx,3,xx<-2||xx>1?dk:hc); } [[-3,3],[-1,4],[1,4],[3,3]].forEach(function(q,i){ for(var k=0;k<q[1];k++){ pb.p(cx+q[0]-(i<2?0:0),2-k,k===q[1]-1?hl2:hc); if(k<2) pb.p(cx+q[0]+(i<2?1:-1),2-k,hc); } }); if(!back){ pb.p(cx-4,4,dk); pb.p(cx+3,4,dk); } else pb.r(cx-4,3,8,3,dk); }
  else if(st===5){ /* uzun düz parlak saç (yan ayrık perçem) */ var hl3=shd(hc,1.6); for(yy=0;yy<4;yy++) for(xx=-4;xx<=3;xx++){ dx=xx+0.5; dy=yy-3; if(dx*dx/17+dy*dy/10<=1) pb.p(cx+xx,1+yy,hc); } pb.p(cx-2,1,hl3); pb.p(cx-1,1,hl3); pb.p(cx-3,2,hl3);
    if(back){ pb.r(cx-4,3,8,11,hc); pb.r(cx-2,4,1,9,hl3); pb.r(cx-4,13,8,1,shd(hc,0.8)); } else { pb.r(cx-5,4,2,9,hc); pb.r(cx+3,4,2,9,hc); pb.r(cx-4,3,3,2,hc); pb.p(cx-5,6,hl3); pb.p(cx-5,7,hl3); pb.p(cx+4,12,shd(hc,0.8)); } }
  else if(st===6){ /* topuz */ for(yy=0;yy<4;yy++) for(xx=-4;xx<=3;xx++){ dx=xx+0.5; dy=yy-3; if(dx*dx/17+dy*dy/10<=1) pb.p(cx+xx,1+yy,hc); } pb.r(cx-1,-1,3,2,hc); pb.p(cx,-2,hc); pb.p(cx-1,-1,shd(hc,1.4)); if(!back){ pb.p(cx-4,4,hc); pb.p(cx+3,4,hc); } else pb.r(cx-4,3,8,3,hc); }
  else if(st===7){ /* kıvırcık */ for(yy=-1;yy<5;yy++) for(xx=-5;xx<=4;xx++){ dx=xx+0.5; dy=yy-2.5; if(dx*dx/26+dy*dy/12<=1&&(yy<2||xx<-3||xx>2||back)) pb.p(cx+xx,1+yy,((xx+yy)&1)?hc:shd(hc,1.3)); } }
  else { for(yy=0;yy<4;yy++) for(xx=-4;xx<=3;xx++){ dx=xx+0.5; dy=yy-3; if(dx*dx/17+dy*dy/10<=1) pb.p(cx+xx,1+yy,hc); }
    if(back){ pb.r(cx-4,3,8,4,hc); if(st===1) pb.r(cx-4,7,8,3,hc); }
    else { pb.p(cx-4,4,hc); pb.p(cx+3,4,hc); if(st===1){ pb.r(cx-4,4,1,6,hc); pb.r(cx+3,4,1,5,hc); } }
    if(st===2&&!o.old){ pb.r(cx-4,1,8,2,C('#c0392b')); pb.r(cx-1,3,5,1,C('#8e2a20')); } // kasket
    if(o.old&&st!==1){ pb.r(cx-3,1,6,1,shd(hc,0.9)); } }
  if(!back){ pb.p(cx-1,6,C('#1d1a1a')); pb.p(cx+2,6,C('#1d1a1a')); pb.p(cx-2,7,mix(skin,C('#e88'),0.35)); if(o.old) pb.p(cx,8,shd(skin,0.75));
    var fc=o.face||''; if(fc.indexOf('ruj')>=0) pb.p(cx,8,C('#c8203a')); if(fc.indexOf('kirpik')>=0){ pb.p(cx-2,5,C('#1d1a1a')); pb.p(cx+3,5,C('#1d1a1a')); } if(fc.indexOf('kupe')>=0){ pb.p(cx-4,7,C('#f2c94c')); pb.p(cx+3,7,C('#f2c94c')); }
    if(fc.indexOf('gozluk')>=0){ pb.r(cx-2,6,2,1,C('#101014')); pb.r(cx+1,6,2,1,C('#101014')); pb.p(cx,6,C('#101014')); } if(fc.indexOf('biyik')>=0) pb.r(cx-1,7,3,1,shd(hc,0.8)); if(fc.indexOf('sakal')>=0){ pb.r(cx-3,7,1,2,shd(hc,0.9)); pb.r(cx+2,7,1,2,shd(hc,0.9)); pb.r(cx-2,9,4,1,shd(hc,0.9)); } }
  var ac=o.acc||'';
  if(ac.indexOf('kulaklik')>=0){ pb.r(cx-3,0,6,1,C('#1a1a1e')); pb.r(cx-5,4,1,2,C('#e84a5f')); pb.r(cx+4,4,1,2,C('#e84a5f')); }
  if(ac.indexOf('elcanta')>=0&&!back){ pb.r(cx+3,aR+3,1,1,C('#7a5a2e')); pb.r(cx+3,aR+4,3,3,C(o.bagC||'#b8862e')); pb.p(cx+5,aR+4,shd(C(o.bagC||'#b8862e'),1.3)); }
  if(ac.indexOf('evrak')>=0&&!back){ pb.r(cx+3,aR+4,4,3,C('#5a3a22')); pb.p(cx+4,aR+4,C('#c9a24a')); }
  if(ac.indexOf('file')>=0){ pb.r(cx-6,aL+4,3,3,C('#f4f2ee')); pb.p(cx-5,aL+5,C('#3e9a3a')); pb.p(cx-4,aL+5,C('#e84a2f')); }
  if(ac.indexOf('canta')>=0&&ac.indexOf('elcanta')<0&&!back){ pb.r(cx-3,10,1,4,C('#2f4a6a')); pb.r(cx+2,10,1,4,C('#2f4a6a')); }
  if(o.umb){ var uc=C(o.umbC||'#c0392b'); for(yy=-3;yy<=0;yy++) for(xx=-7;xx<=7;xx++){ if(xx*xx/49+(yy+3)*(yy+3)/9.5<=1&&yy<=0) pb.p(cx+xx,yy+1,(xx+7)%4<2?uc:shd(uc,0.8)); } pb.r(cx+3,1,1,10,C('#3a3030')); pb.p(cx+3,1,C('#3a3030')); }
  pb.p=_p; return pb.outline(0.38); }
PX.pedSprite=function(o,f,fr,mirror){ var k=pedKey(o), e=pedCache.get(k); if(!e){ e={}; pedCache.set(k,e); if(pedCache.size>260){ pedCache.delete(pedCache.keys().next().value); } }
  var kk=f*4+fr+(mirror?8:0); if(!e[kk]){ var pb=drawPedPB(o,f,fr); if(mirror){ var q=new PB(pb.w,pb.h); for(var y=0;y<pb.h;y++) for(var x=0;x<pb.w;x++) q.d[y*pb.w+(pb.w-1-x)]=pb.d[y*pb.w+x]; pb=q; } e[kk]=pb.canvas(); } return e[kk]; };
PX.pedLook=function(p){ var o=p._plk; if(o&&o._t===(p.col+p.umb)) return o; var h=hsh(Math.floor((p.id||p.x)*1000)%100000,7,3);
  o={_t:p.col+p.umb, skin:p.skin||'#e0ac85', shirt:p.col||'#3498db', pants:p.pants||'#333a4a', hair:p.hair||HAIRC[Math.floor(h*5)], style:(p.style===undefined?(h<0.18?3:h<0.45?1:h<0.55?2:0):(typeof p.style==='number'?p.style:({bas:3,basortu:3,headscarf:3,scarf:3,uzun:1,long:1,kasket:2,cap:2,bun:6,topuz:6,curly:7,kivircik:7,dik:4,uzunduz:5})[p.style]||0)), /* 'scarf','kasket','bun' artık doğru çiziliyor */
    cop:!!p.cop, scarf:p.scarf||null, umb:!!p.umb, old:p.age==='yasli'||p.age==='old', apron:p.job==='esnaf'||p.job==='satici', scarfC:['#a0527a','#5a7a9a','#8a6a3a','#6a8a5a'][Math.floor(h*37)%4]};
  if(!p.cop&&!p.job&&!p.podium&&!p.noTip&&!p.vendor&&!p.kid&&!p.staff){ var tp=p.tip||tipSec(hsh(Math.floor((p.id||p.x)*1000)%100000,11,5),p.male,o.old,o.style); if(tp) tipUygula(o,tp,hsh(Math.floor((p.id||p.x)*997)%100000,13,9),!!p.res); }
  p._plk=o; return o; };
/* ---- yaya tipleri: şehirde görünür çeşitlilik (ten/saç/kıyafet/aksesuar birlikte seçilir) ---- */
function tipSec(h,male,old,st){ if(st===3) return h<0.75?'teyze':''; /* başörtülü: teyze kıyafeti */
  if(male===false){ if(old) return h<0.5?'teyze':''; return h<0.16?'sik':h<0.30?'sik2':h<0.40?'punk':h<0.55?'genc':h<0.64?'sporcu':h<0.74?'ogrenci':''; }
  if(old) return h<0.7?'amca':''; return h<0.16?'takim':h<0.26?'punk':h<0.44?'genc':h<0.54?'sporcu':h<0.62?'amca':h<0.72?'ogrenci':''; }
PX.TIPLER=['sik','sik2','punk','takim','genc','sporcu','amca','teyze','ogrenci'];
function pk2(a,r){ return a[Math.floor(r*a.length)%a.length]; }
function tipUygula(o,t,r,keepCol){ var c0=o.shirt; o.tip=t;
  if(t==='sik'){ o.skin=pk2(['#f4dccc','#f0d2bf','#ecc9b2'],r); o.hair=pk2(['#121014','#17121a','#1e1416'],r*3); o.style=5; o.out='elbise'; o.shirt=pk2(['#14141a','#6a1424','#e8dcc8','#1f2a44','#7a1f4a'],r*7); o.face='ruj kirpik kupe'; o.acc='elcanta'; o.bagC=pk2(['#b8862e','#d9d2c6','#8a1f2a','#1a1a1e'],r*11); }
  else if(t==='sik2'){ o.skin=pk2(['#e8b896','#f0d2bf','#c99474'],r); o.hair=pk2(['#3b2a1e','#7a4a2a','#d8b878','#121014'],r*5); o.style=6; o.out='ceket'; o.shirt=pk2(['#c9b79a','#2c3e50','#8a2a3a','#e8e2d6'],r*3); o.pants=pk2(['#1a1a20','#e8e2d6','#3a3a44'],r*9); o.face='ruj kupe'; o.acc='elcanta'; o.bagC=pk2(['#1a1a1e','#b8862e','#e8e2d6'],r*13); }
  else if(t==='punk'){ o.skin=pk2(['#f2d6c4','#e0ac85','#c99474'],r*2); o.hair=pk2(['#ff3df0','#3dd6ff','#7cff6a','#f4f4f4','#ff5a3d'],r*7); o.style=4; o.out='deri'; o.shirt=pk2(['#c0392b','#f4f4f4','#ffd23f'],r*5); o.pants='#2a3a5a'; o.face=r<0.5?'kupe':'kupe gozluk'; o.acc=''; }
  else if(t==='takim'){ o.style=0; o.out='takim'; o.shirt=pk2(['#2b2f3a','#1f2a44','#3a3a40','#4a3a2c'],r*3); o.pants=o.shirt; o.tie=pk2(['#a5232f','#1f4a8a','#2a6a3a','#6a4a1a'],r*7); o.hair=pk2(['#1a1a1c','#2a1d16','#5a5a5a'],r*5); o.face=r<0.3?'sakal':(r<0.5?'gozluk':''); o.acc='evrak'; }
  else if(t==='genc'){ o.style=r<0.4?7:(r<0.7?0:1); o.out='hoodie'; o.shirt=pk2(['#5a6a7a','#c0392b','#2a8a5a','#f4c430','#6a3fa0','#1a1a20'],r*5); o.pants=pk2(['#2a3a5a','#1a1a20','#4a4a52'],r*3); o.acc='kulaklik sneaker'; }
  else if(t==='sporcu'){ o.style=0; o.out='esofman'; o.shirt=pk2(['#1f3a8a','#c0392b','#1a1a20','#2a7a4a'],r*3); o.pants=o.shirt; }
  else if(t==='amca'){ o.style=2; o.old=r<0.6; o.out='yelek'; o.shirt=pk2(['#d8d0c0','#a8b8c8','#c8b898'],r*3); o.pants=pk2(['#3a3a40','#4a3a2c'],r*5); o.face='biyik'; }
  else if(t==='teyze'){ o.style=3; o.out='mont'; o.shirt=pk2(['#5a3a4a','#3a4a5a','#6a5a3a','#2a3a2a'],r*3); o.pants='#2a2a30'; o.scarfC=pk2(['#a0527a','#5a7a9a','#c89a4a','#6a8a5a','#7a3a5a'],r*7); o.acc='file'; }
  else if(t==='ogrenci'){ o.out=''; o.acc='canta sneaker'; o.style=r<0.5?1:0; o.shirt=pk2(['#2a6a9a','#f4f4f4','#c0392b','#2a8a5a'],r*3); o.pants='#2a3a5a'; }
  if(keepCol&&t!=='punk') o.shirt=c0; }
PX.tipUygula=tipUygula;
// ================= voksel araçlar =================
var vehCache=new Map();
function vmodel(type){ var M={L:42,W:22,body:[2,6],cab:[7,11],cabF:-12,cabB:9,wheel:7,kind:'car'};
  if(type==='dolmus'){ M={L:62,W:26,body:[2,13],cab:[14,15],cabF:-4,cabB:3,wheel:10,kind:'van'}; }
  else if(type==='otobus'){ M={L:110,W:30,body:[2,18],cab:[19,20],cabF:-2,cabB:2,wheel:16,kind:'bus'}; }
  else if(type==='kamyon'){ M={L:80,W:28,body:[2,16],cab:[0,0],cabF:0,cabB:0,wheel:12,kind:'truck'}; }
  else if(type==='hatch'){ M={L:38,W:21,body:[2,6],cab:[7,11],cabF:-9,cabB:2,wheel:6,kind:'car',hatch:1}; }
  else if(type==='super'){ M={L:46,W:24,body:[2,5],cab:[6,8],cabF:-15,cabB:11,wheel:8,kind:'car',wedge:1,wing:1}; }
  else if(type==='sahan'){ M={L:44,W:21,body:[2,6],cab:[7,11],cabF:-15,cabB:13,wheel:7,kind:'car',boxy:1}; }
  else if(type==='motor'||type==='bisiklet'){ M={L:26,W:8,body:[3,6],cab:[0,0],cabF:0,cabB:0,wheel:5,kind:'moto'}; }
  return M; }
function buildVeh(v,dir,dead){ var M=vmodel(v.type), L=v.L||M.L, Wd=v.Wd||M.W, ang=dir/16*Math.PI*2, c=Math.cos(ang), s=Math.sin(ang);
  var col=C(dead?'#2b2826':(v.color||'#2980b9')), top=shd(col,1.12), glass=C('#22303f'), glassH=C('#7fa0bf'), tire=C('#1c1c20'), rim=C('#9a9ea4');
  if(v.type==='polis'&&!dead){ col=C('#f2f2f0'); top=C('#ffffff'); }
  var R=Math.ceil(Math.hypot(L,Wd)/2*S)+4, HMAX=M.body[1]+(M.cab[1]||0)+6, SW=R*2+2, SH=R+HMAX+4;
  var pb=new PB(SW,SH), em=new PB(SW,SH), zb=new Float32Array(SW*SH).fill(-1e9), ox=R+1, oy=HMAX+R/2+1;
  function put(gx,gy,z,colr,nx,ny,nz,emis){ var wx=gx*c-gy*s, wy=gx*s+gy*c, u=Math.round(ox+(wx-wy)*S), vv=Math.round(oy+(wx+wy)*S/2-z); if(u<0||vv<0||u>=SW||vv>=SH) return; var dep=(wx+wy)*S/2+z, i=vv*SW+u; if(dep<zb[i]) return; zb[i]=dep;
    var f=1; if(!nz){ var rnx=nx*c-ny*s, rny=nx*s+ny*c, su=(rnx-rny), sv=(rnx+rny); f=0.68+0.22*(-su*0.6+sv*0.3)/1.2; if(sv<-0.3) f*=0.9; } else f=1.06;
    pb.d[i]=shd(colr,f); em.d[i]=emis||0; }
  var hl=L/2, hw=Wd/2, b0=M.body[0], b1=M.body[1];
  for(var gx=-hl;gx<=hl;gx+=0.7) for(var gy=-hw;gy<=hw;gy+=0.7){ var ex=hl-Math.abs(gx), ey=hw-Math.abs(gy); if(ex<2&&ey<2&&M.kind!=='moto') continue;
    var front=gx>hl-1.2, rear=gx<-hl+1.2, side=ey<1.2, nx=front?1:rear?-1:0, ny=side?(gy>0?1:-1):0;
    // tekerlekler
    var wh=Math.abs(Math.abs(gx)-(hl-M.wheel))<3.5&&ey<1.6;
    if(M.kind==='moto'){ wh=Math.abs(Math.abs(gx)-(hl-3))<3&&Math.abs(gy)<1.5; }
    if(wh) for(var z=0;z<=3;z++) put(gx,gy,z,z===2&&ey<0.8?rim:tire,0,ny||1,0);
    if(M.kind==='moto'){ if(Math.abs(gy)<2.5&&Math.abs(gx)<hl-2) for(z=3;z<=6;z++) put(gx,gy,z,z===6?C('#222'):(gx>2?C('#c8ccd0'):col),0,ny,z===6); if(v.driver&&Math.abs(gy)<3.5&&gx>-5&&gx<2) for(z=7;z<=15;z++) put(gx,gy,z,z>12?C('#e0ac85'):z>11?C('#2a1d16'):C('#3b6fb0'),0,gy>0?1:-1,z===15); if(v.driver&&Math.abs(gx+1)<2.5&&Math.abs(gy)<3) for(z=13;z<=16;z++) put(gx,gy,z,C('#c0392b'),0,0,z===16); continue; }
    // kasa
    var bt=b1; if(M.kind==='truck'&&gx>hl-18) bt=11; if(M.wedge) bt=Math.max(b0+1,Math.round(b1-Math.max(0,(gx+hl*0.2)/(hl*1.2))*2.2)); 
    for(z=b0;z<=bt;z++){ var surf=z===bt, colr=col;
      if(M.kind==='truck'&&gx<=hl-18) colr=z>4?C('#e9e5da'):shd(col,0.9);
      if((front||rear)&&!surf){ if(z>=b0+1&&z<=b0+3&&ey>2&&ey<6) { colr=front?C('#fff3c0'):C('#d33a2a'); put(gx,gy,z,colr,nx,ny,0,front?C('#fff6d0'):C('#ff5a40')); continue; } if(z===b0) colr=C('#2a2a2e'); if(front&&z===b0+2&&ey>=6) colr=C('#3a3a40'); }
      if((M.kind==='van'||M.kind==='bus')&&!surf&&z>=b1-6&&z<=b1-2&&(side||front||rear)&&(front||rear?ey>2:(Math.floor((gx+hl)/7)%3!==2))) { colr=(z===b1-5&&!rear)?glassH:glass; }
      if(v.type==='taksi'&&side&&z===b0+3&&Math.floor((gx+hl)/2)%2) colr=C('#1e1e1e');
      if(v.type==='polis'&&side&&z>=b0+2&&z<=b0+3) colr=C('#2a56b8');
      if(side&&z===b0+1&&!(M.kind==='truck'&&gx<=hl-18)) colr=shd(colr,0.85);
      put(gx,gy,z,surf?(M.kind==='truck'&&gx<=hl-18?C('#f2efe6'):top):colr,surf?0:nx,surf?0:ny,surf); } }
  // kabin (otomobil)
  if(M.kind==='car'){ var cb0=M.cab[0], cb1=M.cab[1];
    for(z=cb0;z<=cb1;z++){ var t=(z-cb0)/(cb1-cb0), fx=hl+M.cabF-t*(M.wedge?7:M.boxy?1.5:4), rx=-hl+M.cabB+t*(M.hatch?0.6:M.wedge?4:M.boxy?0.8:2), cw=hw-2-t*(M.wedge?2.4:1.2);
      for(gx=rx;gx<=fx;gx+=0.7) for(gy=-cw;gy<=cw;gy+=0.7){ var onTop=z===cb1, sd=cw-Math.abs(gy)<1, fr2=fx-gx<1, rr=gx-rx<1, colr2=onTop?top:((sd||fr2||rr)?((z===cb0+1&&(fr2||sd))?glassH:glass):col);
        if(sd&&!fr2&&!rr&&Math.abs(gx-(fx+rx)/2)<0.6) colr2=col; // orta direk
        put(gx,gy,z,colr2,onTop?0:(fr2?1:rr?-1:0),onTop?0:(sd?(gy>0?1:-1):0),onTop); } }
    if(v.type==='taksi'){ for(gx=-3;gx<=3;gx+=0.6) for(gy=-3;gy<=3;gy+=0.6) for(z=cb1+1;z<=cb1+2;z++) put(gx,gy,z,z===cb1+2?C('#ffe36a'):C('#1e1e1e'),0,gy>0?1:-1,z===cb1+2,z===cb1+2?C('#fff2a0'):0); }
    if(v.type==='polis'){ for(gx=-2;gx<=2;gx+=0.6) for(gy=-5;gy<=5;gy+=0.6){ var bl=gy<0; put(gx,gy,cb1+1,bl?C('#2a56ff'):C('#ff2a2a'),0,0,1,bl?C('#6a8aff'):C('#ff6a6a')); } } }
  if(M.wing&&!dead){ for(gy=-hw+1;gy<=hw-1;gy+=0.6){ put(-hl+1.5,gy,b1+3,C('#1b1b22'),0,0,1); } for(gy=-hw+3;gy<=hw-3;gy+=hw*2-6) for(z=b1;z<=b1+2;z++) put(-hl+1.5,gy,z,C('#1b1b22'),-1,0,0); }
  if(M.boxy&&!dead){ for(gy=-hw+1;gy<=hw-1;gy+=0.6) put(hl-0.4,gy,b0+2,C('#d8d8dc'),1,0,0); }
  if(M.kind==='van'||M.kind==='bus'){ if(v.type==='dolmus'){ for(gx=-6;gx<=6;gx+=0.6) for(gy=-2;gy<=2;gy+=0.6) put(gx+hl-14,gy,b1+1,C('#f6d23a'),0,0,1); } }
  pb.outline(0.4);
  return {c:pb.canvas(), e:em.canvas(), ox:ox, oy:oy}; }
PX.vehSprite=function(v){ var dir=((Math.round(v.a/(Math.PI*2)*16)%16)+16)%16, dead=v.dead||v.burnt||(v.hp!==undefined&&v.hp<=0); var k=v.type+'|'+(v.color||'')+'|'+(dead?1:0)+'|'+(v.driver?1:0)+'|'+(v.L|0)+'|'+(v.Wd|0), e=vehCache.get(k);
  if(!e){ e=[]; vehCache.set(k,e); while(vehCache.size>200) vehCache.delete(vehCache.keys().next().value); }
  if(!e[dir]) e[dir]=buildVeh(v,dir,dead); return e[dir]; };
// ================= ağaçlar =================
var treeCache={};
function season(){ var m=(G.PX.month!==undefined)?PX.month:new Date().getMonth(); return m===11||m<=1?'kis':m<=4?'bahar':m<=7?'yaz':'guz'; }
PX.season=season;
PX.treeSprite=function(t){ var se=season(), h=hsh(Math.floor(t.x),Math.floor(t.y),5), kind=(t.palm||t.kind==='palm')?'palm':(h<0.3?'cam':h<0.42?'servi':'yaprak'), k=kind+'|'+se+'|'+Math.floor(h*4)+'|'+(PX.snowK>0.3?1:0);
  if(treeCache[k]) return treeCache[k];
  var pb=new PB(36,52), cx=18, base=48, snow=PX.snowK>0.3;
  for(var x=-8;x<=8;x++) for(var y=-3;y<=3;y++) if(x*x/64+y*y/9<=1) pb.p(cx+x+2,base+y,0x50000000);
  var tr=C('#6b4a32'), trD=C('#4e3424');
  if(kind==='palm'){ for(var y2=0;y2<22;y2++){ var xx=cx+Math.round(Math.sin(y2*0.12)*2); pb.p(xx,base-y2,y2%3?tr:trD); pb.p(xx+1,base-y2,trD); }
    var tx=cx+Math.round(Math.sin(22*0.12)*2), ty=base-22; for(var a=0;a<7;a++){ var an=a/7*Math.PI*2; for(var r=0;r<11;r++){ var px=tx+Math.cos(an)*r, py=ty+Math.sin(an)*r*0.5+r*r*0.04; pb.p(px,py,r%2?C('#3f8a3a'):C('#57a845')); pb.p(px,py+1,C('#2f6a2e')); } } pb.circ(tx,ty,1.5,C('#7a5a2a'));
    var out=pb.outline(0.4).canvas(); treeCache[k]=out; return out; }
  if(kind==='servi'){ for(var y3=0;y3<30;y3++){ var wdt=Math.round(Math.sin(Math.min(1,y3/6)*Math.PI/2)*4*(1-y3/34)+1); for(var x3=-wdt;x3<=wdt;x3++){ var c3=x3<0?C('#3e6b3a'):C('#2c4f2c'); if(hsh(x3,y3,h*99)<0.2) c3=shd(c3,1.2); if(snow&&x3<0&&y3%5===0) c3=C('#eef3f8'); pb.p(cx+x3,base-4-y3,c3); } } pb.r(cx,base-4,1,4,tr); var o2=pb.outline(0.4).canvas(); treeCache[k]=o2; return o2; }
  // gövde
  pb.r(cx-1,base-12,3,12,tr); pb.r(cx+1,base-12,1,12,trD); pb.p(cx-2,base,trD); pb.p(cx+2,base,trD);
  var cols;
  if(kind==='cam'){ cols=[C('#2f5a35'),C('#3d7042'),C('#4f8a4c'),C('#244529')]; }
  else if(se==='yaz') cols=[C('#5a9a3e'),C('#77b54a'),C('#93c95a'),C('#3e7430')];
  else if(se==='bahar') cols=h<0.6?[C('#d77aa8'),C('#e79cc0'),C('#f3c2d8'),C('#a9578a')]:[C('#6fae48'),C('#8ec85a'),C('#b2dc78'),C('#4c8a36')];
  else if(se==='guz') cols=[C('#c9962e'),C('#e0b83f'),C('#f0d266'),C('#9a6a26')];
  else cols=null;
  if(!cols){ /* kış: dallanan çıplak taç (özyinelemeli) + seyrek ince dal hâlesi (taça hacim verir) + dalların üstünde kar */
    var brD=C('#4a3426'), brL=C('#7a5a44'), tw=C('#5d4636'), twL=C('#80644f'), sn=C('#f2f6fa');
    function br(x0,y0,an,len,dep){ for(var r2=0;r2<len;r2++){ var X=x0+Math.cos(an)*r2, Y=y0+Math.sin(an)*r2, c0=(Math.cos(an)<0)?brL:brD; pb.p(X,Y,c0); if(dep===0) pb.p(X+1,Y,brD); }
      if(dep>=3) return; var ex=x0+Math.cos(an)*len, ey=y0+Math.sin(an)*len, nb=dep===0?3:2;
      for(var q=0;q<nb;q++){ var da=(q-(nb-1)/2)*(0.62-dep*0.08)+(hsh(q+dep*7,dep,h*91)-0.5)*0.3; br(ex,ey,an+da,len*(0.62+hsh(q,dep+3,h*53)*0.18),dep+1); } }
    br(cx,base-9,-Math.PI/2+(h-0.5)*0.2,9,0);
    var tcx=cx, tcy=base-27, trx=11, try_=9;
    for(var yy=-try_;yy<=try_;yy++) for(var xx=-trx;xx<=trx;xx++){ var dd=xx*xx/(trx*trx)+yy*yy/(try_*try_); if(dd>1) continue; var X2=tcx+xx, Y2=tcy+yy; if(pb.g(X2,Y2)>>>24) continue; var pr=0.16*(1-dd)+0.04; if(hsh(xx+40,yy+40,h*313)<pr) pb.p(X2,Y2,xx<0?twL:tw); }
    if(snow){ for(var y5=4;y5<base-6;y5++) for(var x5=2;x5<34;x5++){ var cpx=pb.g(x5,y5); if(!(cpx>>>24)||cpx===0x50000000) continue; if(!(pb.g(x5,y5-1)>>>24)&&hsh(x5,y5,h*17)<0.55) pb.p(x5,y5-1,sn); } }
    var o3=pb.outline(0.5).canvas(); treeCache[k]=o3; return o3; }
  var blobs=kind==='cam'?[[0,-26,7,5],[-5,-21,6,4],[5,-21,6,4],[0,-17,8,4]]:[[0,-24,9,8],[-7,-19,7,6],[7,-19,7,6],[-3,-29,6,5],[4,-28,6,5]];
  blobs.forEach(function(B){ for(var y4=-B[3];y4<=B[3];y4++) for(var x4=-B[2];x4<=B[2];x4++){ var d=x4*x4/(B[2]*B[2])+y4*y4/(B[3]*B[3]); if(d>1) continue; var l=(-x4/B[2]-y4/B[3])*0.5+0.5, n=hsh(x4+B[0]*3,y4+B[1]*3,h*1000), ci;
      ci=l>0.78?2:l>0.45?1:l>0.18?0:3; if(n<0.22) ci=Math.max(0,ci-1); else if(n>0.9) ci=Math.min(2,ci+1);
      var cc=cols[ci]; if(snow&&y4<-B[3]*0.4&&n<0.7) cc=C('#eef3f8'); pb.p(cx+B[0]+x4,base+B[1]+y4,cc); } });
  var o4=pb.outline(0.42).canvas(); treeCache[k]=o4; return o4; };
// ================= lamba =================
var lampSpr=null;
/* GPU bağlamı kaybolunca (Android bellek baskısı) sprite tuvalleri boş kalabilir: hepsini at, ihtiyaç oldukça yeniden üretilir */
PX.flushEnt=function(){ pedCache.clear(); vehCache.clear(); treeCache={}; propCache={}; lampSpr=null; };
PX.lampSprite=function(){ if(lampSpr) return lampSpr; var pb=new PB(9,30), cx=4, pole=C('#2e2f3a'), hl=C('#4a4c5c');
  pb.r(cx-1,27,3,2,pole); pb.r(cx,6,1,22,pole); pb.p(cx-1,6,hl); pb.p(cx,26,hl);
  pb.r(cx-2,2,5,4,C('#f5e3a6')); pb.r(cx-2,1,5,1,pole); pb.r(cx-1,0,3,1,pole); pb.r(cx-2,6,5,1,pole); pb.p(cx-2,3,C('#fff6cf')); pb.p(cx,3,shd(C('#f5e3a6'),0.9));
  pb.outline(0.5); var em=new PB(9,30); em.r(cx-2,2,5,4,C('#ffe9a8')); em.p(cx-1,3,C('#ffffff')); lampSpr={c:pb.canvas(),e:em.canvas(),ox:4,oy:28}; return lampSpr; };
// ================= sokak eşyaları =================
var propCache={};
function prop(kind){ if(propCache[kind]) return propCache[kind]; var pb=new PB(28,34), em=null, ox=14, oy=28, B=PX.box;
  switch(kind){
    case 'bank': B(pb,ox+2,oy-4,10,4,3,C('#a86b3c'),C('#8f5a32'),C('#6e4426')); B(pb,ox+3,oy-6,10,1,6,C('#b8794a'),C('#9a6438'),C('#7a4a2a')); pb.r(ox-6,oy-2,1,3,C('#333')); pb.r(ox+4,oy+2,1,3,C('#333')); break;
    case 'cop': B(pb,ox+2,oy-2,5,5,8,C('#3b7a4a'),C('#2f6a3e'),C('#245230')); pb.r(ox-2,oy-9,5,1,C('#1d4026')); break;
    case 'yangin': pb.r(ox-1,oy-8,3,8,C('#d23a2a')); pb.r(ox-2,oy-6,5,2,C('#b02a20')); pb.r(ox-1,oy-10,3,2,C('#e85a40')); pb.p(ox+1,oy-7,C('#f08a70')); break;
    case 'kulube': B(pb,ox+3,oy-3,6,6,22,C('#c0392b'),C('#d84a3a'),C('#a02a20')); for(var y=0;y<12;y++) pb.p(ox-2,oy-18+y+1,C('#9fc4dd')); pb.r(ox-3,oy-21,6,1,C('#f4e9d0')); break;
    case 'bufe': B(pb,ox+6,oy-4,14,10,14,C('#2f6a4a'),C('#3c7f58'),C('#245238')); pb.r(ox-8,oy-11,10,4,C('#cfe3ea')); for(var i=0;i<5;i++) pb.r(ox-8+i*2,oy-8+Math.floor(i/2),1,3,C(['#e05a4a','#3a7ad0','#f0c040','#ffffff','#e080b0'][i])); B(pb,ox+6,oy-18,14,10,2,C('#e9e2d0'),C('#d6ccb6'),C('#b8ad96')); break;
    case 'otomat': B(pb,ox+3,oy-3,6,5,16,C('#d9dcdc'),C('#c5c9ca'),C('#9a9ea0')); for(var r=0;r<4;r++) for(var q=0;q<3;q++) pb.p(ox-4+q*2,oy-13+r*2+Math.floor(q/2),C(['#e05a4a','#3a7ad0','#f0c040','#5ab04a'][(r+q)%4])); em=new PB(28,34); em.r(ox-5,oy-14,6,8,0x40d0f0ff); break;
    case 'koni': pb.r(ox-2,oy-1,5,2,C('#2a2a2a')); pb.r(ox-1,oy-6,3,5,C('#f07a2a')); pb.r(ox-1,oy-4,3,1,C('#f4f0e6')); pb.p(ox,oy-7,C('#f07a2a')); break;
    case 'posta': pb.r(ox-2,oy-10,5,7,C('#f2c230')); pb.r(ox-2,oy-11,5,1,C('#d9a820')); pb.r(ox-1,oy-8,3,1,C('#3a3a3a')); pb.r(ox,oy-3,1,3,C('#555')); break;
    case 'saksi': B(pb,ox+3,oy-2,6,6,4,C('#b0603a'),C('#a0532f'),C('#7a3e22')); pb.circ(ox,oy-8,3.5,C('#4f8a3a')); pb.p(ox-1,oy-10,C('#e5484d')); pb.p(ox+1,oy-8,C('#f2cf3c')); pb.p(ox-2,oy-7,C('#e5484d')); break;
    case 'babalik': pb.r(ox-1,oy-6,2,6,C('#3a3d48')); pb.r(ox-1,oy-7,2,1,C('#6a6f80')); break;
    case 'kasa': B(pb,ox+3,oy-2,6,6,5,C('#d9a35a'),C('#c48e48'),C('#9a6a34')); pb.r(ox-2,oy-5,4,1,C('#a87a3c')); B(pb,ox+6,oy+1,5,5,4,C('#d9a35a'),C('#c48e48'),C('#9a6a34')); break;
    case 'scooter': pb.r(ox-4,oy-2,9,1,C('#2a2a2a')); pb.p(ox-4,oy-1,C('#111')); pb.p(ox+4,oy-1,C('#111')); pb.r(ox+3,oy-8,1,6,C('#3a3a3a')); pb.r(ox+2,oy-8,3,1,C('#3a3a3a')); pb.r(ox-3,oy-3,6,1,C('#2fbf8a')); break;
    case 'cayocak': B(pb,ox+3,oy-2,5,5,5,C('#7a4a2a'),C('#6a3e22'),C('#4e2c18')); pb.r(ox-1,oy-10,3,3,C('#d0d4d8')); pb.r(ox,oy-12,2,2,C('#b0b4b8')); B(pb,ox+9,oy+2,3,3,3,C('#3a6aa8'),C('#2f5a90'),C('#244a78')); B(pb,ox-4,oy+2,3,3,3,C('#3a6aa8'),C('#2f5a90'),C('#244a78')); break;
    case 'pinpon': B(pb,ox+10,oy-4,18,10,5,C('#3a72b8'),C('#2f5f9a'),C('#24497a')); pb.line(ox-4,oy-14,ox+5,oy-9,C('#f4f4f4')); pb.line(ox-4,oy-13,ox+5,oy-8,C('#cfcfcf')); break;
    case 'bariyer': for(var b2=0;b2<12;b2++) pb.p(ox-6+b2,oy-6+Math.floor(b2/2),(b2>>1)%2?C('#e8c23a'):C('#2a2a2a')); for(b2=0;b2<12;b2++) pb.p(ox-6+b2,oy-5+Math.floor(b2/2),(b2>>1)%2?C('#c9a22a'):C('#1a1a1a')); pb.r(ox-6,oy-6,1,6,C('#555')); pb.r(ox+5,oy-1,1,6,C('#555')); break;
    case 'moloz': for(var m=0;m<26;m++){ var a=hsh(m,1,9)*Math.PI*2, rr=hsh(m,2,9)*6; pb.p(ox+Math.cos(a)*rr*1.4,oy-3+Math.sin(a)*rr*0.6-(6-rr)*0.6,C(['#8a7f74','#6e655c','#a39a8e','#5a524a'][m%4])); } break;
    default: pb.r(ox-2,oy-4,4,4,C('#888'));
  }
  pb.outline(0.42); var o={c:pb.canvas(),e:em?em.canvas():null,ox:ox,oy:oy}; propCache[kind]=o; return o; }
PX.propSprite=prop;
})();

