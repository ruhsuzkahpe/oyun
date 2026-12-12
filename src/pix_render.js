// pix_render.js — piksel-izometrik dünya çizimi: düşük çözünürlüklü sanat tamponu, tam sayı büyütme, derinlik sıralama, ışık.
(function(){
var G=window, PX=G.PX, S=PX.S, IC=Math.SQRT1_2, C=PX.C, shd=PX.shd, hsh=PX.hsh;
var A=null, ax=null, E=null, ex=null, L=null, lx=null, LH=false, aw=0, ah=0, K=2, U=0, V=0, cxF=0, cyF=0;
PX.isOn=false;
PX.active=function(){ var on=true; /* görünüm hep piksel izometrik: hiçbir hata/ayar başka görünüme geçirmez */ if(on!==PX.isOn){ PX.isOn=on; try{ cv.style.imageRendering=on?'pixelated':''; }catch(e){} if(on) G.ISO=true; } return on; };
PX.kBoost=0; PX.calcK=function(){ return Math.max(2,Math.round(Math.min(W,H)/(isTouch?200:235)))+(PX.kBoost||0); };
PX.zoom=function(){ return S*PX.calcK()/IC; };
function AXf(x,y){ return cxF+(x-y)*S-U; } function AYf(x,y){ return cyF+(x+y)*S/2-V; }
PX.ax=function(x,y){ return Math.round(AXf(x,y)); }; PX.ay=function(x,y){ return Math.round(AYf(x,y)); };
// ---- zemin parçaları ----
var CH=new Map(), CHMAXP=64, JQ=[], JM=new Map();
function chKey(cx,cy,sn){ return cx+','+cy+','+sn; }
/* görünür parça yoksa: iş kuyruğunun BAŞINA koy, null (veya eski kar varyantı) dön; üretim pump() ile kare başına süre bütçesiyle yapılır */
function chunk(cx,cy){ var sn=PX.snowK>0.3?1:0, k=chKey(cx,cy,sn), c=CH.get(k); if(c){ CH.delete(k); CH.set(k,c); return c; }
  var j=JM.get(k); if(!j){ j=PX.chunkJob(cx,cy,sn); j.k=k; JM.set(k,j); JQ.unshift(j); } else { j.pf=0; if(JQ[0]!==j){ var ix=JQ.indexOf(j); if(ix>0){ JQ.splice(ix,1); JQ.unshift(j); } } }
  return CH.get(chKey(cx,cy,1-sn))||null; }
function dropPF(){ for(var i=JQ.length-1;i>=0;i--){ var j=JQ[i]; if(j.pf&&j.v===0){ JQ.splice(i,1); JM.delete(j.k); } } }
/* hareket yönü + 1 parça halka: sıradaki parçaları arka planda hazırla (en çok 6 bekleyen iş) */
function ringPrefetch(x0,x1,y0,y1){ dropPF(); var sn=PX.snowK>0.3?1:0, mx=Math.floor((MW-1)/PX.CH), my=Math.floor((MH-1)/PX.CH), list=[], ccx=(x0+x1)/2, ccy=(y0+y1)/2;
  for(var cy=Math.max(0,y0-1);cy<=Math.min(my,y1+1);cy++) for(var cx=Math.max(0,x0-1);cx<=Math.min(mx,x1+1);cx++){ var k=chKey(cx,cy,sn); if(CH.has(k)||JM.has(k)) continue; list.push([Math.abs(cx-ccx)+Math.abs(cy-ccy),cx,cy,k]); }
  list.sort(function(a,b){ return a[0]-b[0]; }); for(var i=0;i<list.length&&JQ.length<6;i++){ var j=PX.chunkJob(list[i][1],list[i][2],sn); j.k=list[i][3]; j.pf=1; JM.set(j.k,j); JQ.push(j); } }
function pump(ms){ var end=performance.now()+ms; while(JQ.length){ var j=JQ[0]; if(PX.chunkStep(j,end)){ JQ.shift(); JM.delete(j.k); CH.set(j.k,PX.chunkFinish(j)); while(CH.size>CHMAXP) CH.delete(CH.keys().next().value); } if(performance.now()>=end) break; } }
PX.clearChunks=function(){ CH.clear(); JQ.length=0; JM.clear(); };
PX.flushAll=function(){ PX.clearChunks(); BQ.forEach(function(v,b){ b._pxs=null; b._pph=null; }); BQ.clear(); for(var i=0;i<buildings.length;i++){ buildings[i]._pxs=null; buildings[i]._pph=null; } A=null; E=null; STAT=null; if(PX.flushEnt) PX.flushEnt(); if(PX.flushMore) PX.flushMore(); };
/* ---- başlık ekranında ön ısıtma: oyuncunun çevresindeki zemin parçaları + en yakın binalar (boşta, küçük dilimler) ---- */
PX.prewarm=function(){ if(PX._pw) return; PX._pw=1;
  var sn=(window.weather&&weather.cover!==undefined?weather.cover>0.3:(window.isWinter&&isWinter()))?1:0, hr=(window.gameHour?gameHour():12), px=window.HOSPXY?HOSPXY.x:pl.x, py=window.HOSPXY?HOSPXY.y:pl.y;
  /* doğuş noktası: kayıt varsa kayıtlı konum ve saat, yoksa hastane; oyun BAŞLA'dan sonra pl'yi bu değerlere taşır */
  try{ var sd=JSON.parse(localStorage.getItem(window.SAVE_KEY||'yeditepe_save_v2')||'null'); if(sd){ if(sd.pos&&isFinite(sd.pos.x)&&isFinite(sd.pos.y)){ px=sd.pos.x; py=sd.pos.y; } if(sd.clock!==undefined) hr=(sd.clock/60)%24; } }catch(e){}
  var night=window.darknessAt?(darknessAt(hr)/0.5>0.15):(hr<6||hr>=19.5), cx0=Math.floor(px/PX.CHA), cy0=Math.floor(py/PX.CHA), q=[];
  q.push(function(){ if(PX.prewarmMap) PX.prewarmMap(sn); });
  var cl=[]; for(var dy=-1;dy<=1;dy++) for(var dx=-1;dx<=1;dx++){ var cx=cx0+dx, cy=cy0+dy; if(cx<0||cy<0||cx>Math.floor((MW-1)/PX.CH)||cy>Math.floor((MH-1)/PX.CH)) continue; cl.push([Math.abs(dx)+Math.abs(dy),cx,cy]); } cl.sort(function(a,b){ return a[0]-b[0]; });
  cl.forEach(function(c){ q.push(function(end){ var k=chKey(c[1],c[2],sn); if(CH.has(k)) return true; var j=JM.get(k)||PX.chunkJob(c[1],c[2],sn); j.k=k; if(!PX.chunkStep(j,end)){ JM.set(k,j); return false; } JM.delete(k); CH.set(k,PX.chunkFinish(j)); return true; }); });
  var bl=buildings.filter(function(b){ return b.kind!=='fountain'&&true; }).sort(function(a,b){ return Math.abs(a.x-px)+Math.abs(a.y-py)-Math.abs(b.x-px)-Math.abs(b.y-py); });
  bl.forEach(function(b){ q.push(function(){ var s0=PX.snowK, bb=bBudget; PX.snowK=sn?0.85:0; bBudget=1; try{ bSprite(b,night); }catch(e){} PX.snowK=s0; bBudget=bb; return true; }); });
  /* araç sprite'ları: tür × renk için eksen hizalı 4 yön (park halindeki arabalar); anahtar PX.vehSprite ile aynı olduğundan önbellek isabet eder */
  if(window.VT&&PX.vehSprite){ var cols=window.CARCOL||[]; Object.keys(VT).forEach(function(t){ if(t==='tekne'||t==='jetski'||t==='sahilg'||t==='traktor') return; var list=VT[t].randCol&&cols.length?cols:[VT[t].col]; list.forEach(function(col){ q.push(function(){ for(var d=0;d<16;d+=4){ try{ PX.vehSprite({type:t,color:col,a:d/16*Math.PI*2,L:VT[t].L,Wd:VT[t].W,hp:VT[t].hp,x:0,y:0,speed:0}); }catch(e){} } return true; }); }); }); }
  function tick(){ if(window.started){ return; } var t0=performance.now(), end=t0+7; while(q.length&&performance.now()<end){ var r=q[0](end); if(r!==false) q.shift(); } if(q.length) setTimeout(tick,0); }
  setTimeout(tick,0); };


/* ---- boşta ısıtıcı: kare aralarındaki boş zamanda (requestIdleCallback) yakındaki binaların, araçların (16 yön) ve sokak eşyalarının sprite'larını önceden üretir.
   Böylece yürürken/sürerken "yeni bina geldi → takılma" olmaz. Bir iş yalnızca boş zamana sığacaksa başlar. */
var WM={list:null,lt:0,props:false,n:0};
function warmTick(deadline){ schedWarm(); var pre=!G.started; /* başlık ekranındayken de ısıt: oyuna girince binalar hazır olsun */ if(!PX.isOn||!G.buildings||!buildings.length||!G.pl||(!pre&&G.paused&&!G.KRdbg)) return; var t0=performance.now(), rem=deadline&&deadline.timeRemaining?deadline.timeRemaining():6, end=t0+Math.min(rem,pre?45:((G.capFps&&capFps()===30)?26:14))-1; if(end-t0<3) return; if(deadline) WM.li=t0;
  var night=(G.nightK||0)>0.15, sb=bBudget, sf=bFirst, sfT=fT0;
  try{
    if(JQ.length&&end-performance.now()>4){ pump(Math.min(8,end-performance.now()-2)); }
    if(!WM.props&&STAT){ WM.props=true; var seen={}; for(var i=0;i<STAT.length;i++){ var st=STAT[i]; if(st.t==='prop'&&!seen[st.k]){ seen[st.k]=1; try{ PX.propSprite(st.k); }catch(e){} } } return; }
    var now=performance.now(); if(!WM.list||now-WM.lt>1500){ WM.lt=now; var px=pl.x, py=pl.y; WM.list=buildings.filter(function(b){ return b.kind!=='fountain'; }).sort(function(a,b){ return Math.abs(a.x+a.w/2-px)+Math.abs(a.y+a.h/2-py)-Math.abs(b.x+b.w/2-px)-Math.abs(b.y+b.h/2-py); }); }
    var L=WM.list; for(var j=0;j<L.length&&(performance.now()+genEMA*1.3<end||(pre&&j<L.length&&WM.n<120&&performance.now()<end));j++){ var b=L[j]; if(bHas(b,night)) continue; bBudget=1; bFirst=true; bSprite(b,night); WM.n++; }
    if(PX.vehSprite) for(var v=0;v<vehicles.length&&performance.now()+3<end;v++){ var vv=vehicles[v]; if(vv.type==='boat'||Math.abs(vv.x-pl.x)+Math.abs(vv.y-pl.y)>1600) continue; var wk=vv.type+'|'+vv.color+'|'+(vv.driver?1:0)+'|'+(vv.dead?1:0); if(vv._wk===wk) continue; var a0=vv.a, d=0; for(;d<16&&performance.now()+3<end;d++){ vv.a=d/16*Math.PI*2; try{ PX.vehSprite(vv); }catch(e){} } vv.a=a0; if(d===16) vv._wk=wk; }
  } finally { bBudget=sb; bFirst=sf; fT0=sfT; } }
function schedWarm(){ if(G.requestIdleCallback) requestIdleCallback(warmTick,{timeout:1000}); else setTimeout(function(){ warmTick(null); },40); }
schedWarm();
PX.warmDbg=WM;
// ---- ışık havuzu sprite'ı (dither'lı) ----
var BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function pool(r,col){ var w=r*2, h=r, pb=new PX.PB(w,h), q=PX.rgb(C(col)); for(var y=0;y<h;y++) for(var x=0;x<w;x++){ var dx=(x+0.5-r)/r, dy=(y+0.5-h/2)/(h/2), d=Math.sqrt(dx*dx+dy*dy); if(d>1) continue; var a=Math.pow(1-d,1.3), lv=Math.floor(a*4+BAY[(y%4)*4+(x%4)]/16); lv=Math.min(4,lv); if(lv<=0) continue; var k=lv/4*0.75; pb.d[y*w+x]=PX.pack(q[0]*k,q[1]*k,q[2]*k); } return pb.canvas(); }
var POOL=null, POOLS=null, POOLC=null, POOLW=null;
// ---- statik nesneler: ağaç, lamba, sokak eşyası (bir kez; sıralama kısıtları önceden) ----
var STAT=null;
function bKey(b){ return (b.x+b.y+b.x+b.w+b.y+b.h)/2; }
function buildStatics(){ STAT=[]; var i;
  for(i=0;i<trees.length;i++){ var t=trees[i]; STAT.push({x:t.x,y:t.y,t:'tree',o:t}); }
  for(i=0;i<lamps.length;i++){ var l=lamps[i]; STAT.push({x:l.x,y:l.y,t:'lamp',o:l}); }
  // sokak eşyaları: kaldırımlarda, bina cephesine yakın, deterministik
  var KINDS=['bank','cop','yangin','kulube','bufe','otomat','posta','saksi','saksi','babalik','kasa','scooter','cop','bank','cayocak'];
  for(var j=0;j<MH;j++) for(i=0;i<MW;i++){ if(tiles[j*MW+i]!==SIDE) continue; var h=hsh(i,j,77); if(h>0.07) continue; /* sade: daha az sokak eşyası */
    var x=(i+0.5)*T, y=(j+0.5)*T, near=false; // binaya doğru it
    for(var d=0;d<4;d++){ if(PX.tt(i+DX[d],j+DY[d])===BLDG){ x+=DX[d]*13; y+=DY[d]*13; near=true; break; } }
    if(!near) continue; var ok=true; for(var q=0;q<lamps.length&&ok;q++){ var L=lamps[q]; if(Math.abs(L.x-x)<22&&Math.abs(L.y-y)<22) ok=false; } if(!ok) continue;
    STAT.push({x:x,y:y,t:'prop',k:KINDS[Math.floor(hsh(i,j,78)*KINDS.length)]}); }
  // parklara: pinpon masası, bank; plaza köşelerine koni/bariyer yok
  for(i=0;i<decor.length;i++){ var dd=decor[i]; if(dd.t==='bench') STAT.push({x:dd.x,y:dd.y,t:'prop',k:'bank'}); else if(dd.t==='table') STAT.push({x:dd.x,y:dd.y,t:'prop',k:'pinpon'}); }
  for(i=0;i<buildings.length;i++){ var sb=buildings[i]; if(sb.kind!=='stadium') continue; for(var q2=0;q2<16;q2++){ var tq=q2/16, side=Math.floor(q2/4), f2=(q2%4+0.5)/4, px2=side===0?sb.x+f2*sb.w:side===1?sb.x+sb.w+30:side===2?sb.x+f2*sb.w:sb.x-30, py2=side===0?sb.y-30:side===1?sb.y+f2*sb.h:side===2?sb.y+sb.h+30:sb.y+f2*sb.h; STAT.push({x:px2,y:py2,t:'tree',o:{x:px2,y:py2,palm:1}}); } }
  if(PX.extraStatics) PX.extraStatics(STAT); G.STAT_BANKS=STAT.filter(function(q){ return q.k==='bank'; });
  // kısıtlar
  for(i=0;i<STAT.length;i++){ var s=STAT[i]; s.key=constrain(s.x,s.y,6,buildings); }
}
function cK(o,x,y,r,list){ if(o._ckN===NFR&&false) return o._ck; if(o._ck!==undefined&&Math.abs(o._ckx-x)+Math.abs(o._cky-y)<1.5&&o._ckr===r) return o._ck; o._ckx=x; o._cky=y; o._ckr=r; return o._ck=constrain(x,y,r,list); }
var NFR=0;
function constrain(x,y,r,list){ var key=x+y, lo=-1e9, hi=1e9; for(var i=0;i<list.length;i++){ var b=list[i]; if(b.kind==='fountain') continue; var x1=b.x+b.w, y1=b.y+b.h;
    // ekranda örtüşme kabası: izometrik iz düşümleri yakın mı
    var su=(x-y)-(b.x+b.w/2-(b.y+b.h/2)), sv=(x+y)-(b.x+b.y+b.w/2+b.h/2); if(Math.abs(su)>(b.w+b.h)/2+40) continue; if(sv>(b.w+b.h)/2+60||sv<-((b.w+b.h)/2+(b.h3||60)*2.6+60)) continue;
    var bk=bKey(b); if(x-r>=x1||y-r>=y1){ if(bk+0.01>lo) lo=bk+0.01; } else { if(bk-0.01<hi) hi=bk-0.01; } }
  if(key<lo) key=lo; if(key>hi) key=hi; return key; }
// ---- bina sprite önbelleği ----
var BQ=new Map(), BQmax=460, bBudget=0;
/* PX.decoKey(b) → takvim süsleri (yılbaşı ışıkları, mahya, bayrak...) için ek anahtar; PX.decorate(b,mode,sp,key) sprite'ı süsler */
var _bm=0, _bx='', fT0=0, bFirst=false, genEMA=4;
function bkey(b,night){ _bm=(night?1:0)|(PX.snowK>0.3?2:0); _bx=PX.decoKey?PX.decoKey(b):''; return 'm'+_bm+(b.kind==='stadium'&&G.AN&&AN.match&&AN.match.ph>=0&&AN.match.ph<=2?'c':'')+_bx; }
function bHas(b,night){ if(PX.binaHD&&PX.binaHD(b,night)) return true; var e=b._pxs; return !!(e&&e[bkey(b,night)]); }
function bSprite(b,night){ var hd=PX.binaHD&&PX.binaHD(b,night); if(hd) return hd; var k=bkey(b,night), mode=_bm, xk=_bx, e=b._pxs||(b._pxs={}); if(e[k]){ BQ.delete(b); BQ.set(b,1); return e[k]; }
  /* bütçe: kare başına en çok 1 bina (ilk karelerde 40) ve karenin ilk 10 ms'si geçtiyse bu kareye bina üretme; sprite yoksa başka modun sprite'ı ya da yer tutucu */
  var _now=performance.now(); if(bBudget<=0||(!bFirst&&(_now-fT0>(isTouch?6:10)||(isTouch&&genEMA>5))&&!(b._miss&&_now-b._miss>1200))){ if(!b._miss) b._miss=_now; return e['m'+mode]||e.m0||e.m1||e.m2||e.m3||null; } b._miss=0; bBudget--; var _gt=performance.now(); e[k]=PX.buildBuilding(b,mode); if(xk&&PX.decorate){ try{ e[k]=PX.decorate(b,mode,e[k],xk)||e[k]; }catch(er){} } genEMA=genEMA*0.8+(performance.now()-_gt)*0.2; for(var kk in e) if(kk!==k) delete e[kk]; BQ.delete(b); BQ.set(b,1);
  while(BQ.size>BQmax){ var o=BQ.keys().next().value; BQ.delete(o); if(o._pxs){ o._pxs=null; } } return e[k]; }
// ---- çizim listesi ----
var items=[], NI=0;
// gece: özel çizimler arkadaki ışığı (pencere vb.) kessin diye fillRect/drawImage emisif katmandan da düşülür
var CUT=null, CUTA=null, CUTE=null; function cutCtx(ax,ex){ if(CUT&&CUTA===ax&&CUTE===ex) return CUT; CUTA=ax; CUTE=ex; if(typeof Proxy==='undefined') return ax;
  function cut(f){ ex.save(); try{ ex.setTransform(ax.getTransform()); }catch(e){} ex.globalCompositeOperation='destination-out'; ex.globalAlpha=1; f(ex); ex.restore(); if(HXon&&HGany){ hx.save(); try{ var m=ax.getTransform(); hx.setTransform(m.a*2,m.b*2,m.c*2,m.d*2,m.e*2,m.f*2); }catch(e){} hx.globalCompositeOperation='destination-out'; hx.globalAlpha=1; f(hx); hx.restore(); if(HEany){ he.save(); try{ var m2=ax.getTransform(); he.setTransform(m2.a*2,m2.b*2,m2.c*2,m2.d*2,m2.e*2,m2.f*2); }catch(e){} he.globalCompositeOperation='destination-out'; f(he); he.restore(); } } }
  var FR=function(x,y,w,h){ ax.fillRect(x,y,w,h); if(String(ax.fillStyle).indexOf('rgba')<0) cut(function(c){ c.fillStyle='#000'; c.fillRect(x,y,w,h); }); };
  var DI=function(){ var a=arguments; ax.drawImage.apply(ax,a); cut(function(c){ c.drawImage.apply(c,a); }); };
  CUT=new Proxy(ax,{get:function(t,k){ if(k==='fillRect') return FR; if(k==='drawImage') return DI; var v=t[k]; return typeof v==='function'?v.bind(t):v; },set:function(t,k,v){ t[k]=v; return true; }}); return CUT; }
function item(k,t,o){ var it=items[NI]; if(!it){ it=items[NI]={}; } NI++; it.k=k; it.t=t; it.o=o; return it; }
function sortItems(){ var a=items, n=NI; // eklemeli sıralama (çoğu kare neredeyse sıralı)
  for(var i=1;i<n;i++){ var x=a[i], j=i-1; while(j>=0&&a[j].k>x.k){ a[j+1]=a[j]; j--; } a[j+1]=x; } }
// ---- yağmur / kar parçacıkları (sanat pikseli) ----
var drops=[], splash=[]; function weatherPx(dt){ var rain=G.weather?weather.rain:0, sn=PX.snowFall||0, area=aw*ah/1000, n=Math.floor(rain*area*3.2+sn*area*1.0); while(drops.length<n) drops.push({x:Math.random()*aw,y:Math.random()*ah,s:Math.random()}); if(drops.length>n) drops.length=n;
  if(!n) return; if(PX.fxHava&&PX.fxHava()) return; /* hava efektleri fx.js'de, her şeyin üstünde çiziliyor */
ax.globalCompositeOperation='source-over'; var snowy=sn>rain, i, d;
  /* toplu çizim: her renk için tek yol (yüzlerce fillRect yerine 3 fill) */
  if(snowy){ var P0=new Path2D(), P1=new Path2D(), P2=new Path2D(); for(i=0;i<drops.length;i++){ d=drops[i]; d.y+=(12+d.s*14)*dt; d.x+=Math.sin(G.time*1.3+d.s*9)*7*dt-5*dt; var x=Math.round(d.x), y=Math.round(d.y), bs=d.s>0.72?2:1;
      P0.rect(x+1,y+1,bs,bs); (d.s<0.3?P1:P2).rect(x,y,bs,bs);
      if(d.y>ah+4){ d.y=-4; d.x=Math.random()*(aw+40); } if(d.x<-4) d.x+=aw+8; if(d.x>aw+8) d.x-=aw+8; }
    ax.fillStyle='rgba(90,110,140,.55)'; ax.fill(P0); ax.fillStyle='#ffffff'; ax.fill(P1); ax.fillStyle='#eef4fa'; ax.fill(P2); return; }
  var R0=new Path2D(), R1=new Path2D(), R2=new Path2D(), R3=new Path2D();
  for(i=0;i<drops.length;i++){ d=drops[i]; d.y+=(190+d.s*70)*dt; d.x-=46*dt; var x2=Math.round(d.x), y2=Math.round(d.y), L=d.s>0.6?5:4;
    R0.rect(x2+1,y2,1,L); (d.s<0.5?R1:R2).rect(x2,y2,1,L-1); R3.rect(x2,y2+L-1,1,1);
    if(d.y>ah+4){ if(splash.length<120) splash.push({x:Math.random()*aw,y:Math.random()*ah,t:0}); d.y=-6; d.x=Math.random()*(aw+40); } if(d.x<-4) d.x+=aw+8; if(d.x>aw+8) d.x-=aw+8; }
  ax.fillStyle='rgba(40,55,80,.35)'; ax.fill(R0); ax.fillStyle='rgba(215,230,250,.9)'; ax.fill(R1); ax.fillStyle='rgba(185,205,235,.8)'; ax.fill(R2); ax.fillStyle='rgba(255,255,255,.9)'; ax.fill(R3);
  // yere düşen damla halkaları
  var want=Math.floor(rain*area*0.5); while(splash.length<want) splash.push({x:Math.random()*aw,y:Math.random()*ah,t:Math.random()*0.3});
  for(i=splash.length-1;i>=0;i--){ var sp=splash[i]; sp.t+=dt; if(sp.t>0.3){ splash.splice(i,1); continue; } var r=sp.t<0.1?1:2; ax.fillStyle='rgba(225,238,255,'+(0.85-sp.t*2.5).toFixed(2)+')'; ax.fillRect(Math.round(sp.x)-r,Math.round(sp.y),r*2+1,1); if(r>1){ ax.fillRect(Math.round(sp.x)-1,Math.round(sp.y)-1,3,1); } } }
var lastT=0, FRU=0, FRV=0, HB=null, hbx=null;
// ---- ana ---- 
PX.renderWorld=function(){
  if(!STAT){ buildStatics(); POOL=pool(30,'#c9935a'); POOLS=pool(22,'#c99a6a'); POOLC=pool(18,'#bfb39a'); POOLW=pool(14,'#9fc4ff'); }
  K=PX.calcK(); var nw=Math.ceil(W/K)+1, nh=Math.ceil(H/K)+1;
  var useGL=!!(G.GL2D&&GL2D.on());
  if(!A||aw!==nw||ah!==nh||useGL!==PX.gpu){ aw=nw; ah=nh; if(PX.gpu&&G.GL2D){ GL2D.free(E); GL2D.free(L); GL2D.free(HB); } HB=null; PX.gpu=useGL;
    if(useGL){ /* ekran kartı: sanat tamponu WebGL tuvali, ışık katmanları ekran kartı dokuları */ var sc=GL2D.screen(aw,ah); A=sc.canvas; ax=sc.ctx; E=GL2D.layer(aw,ah,true); ex=E.getContext('2d'); L=GL2D.layer(aw,ah,true); lx=L.getContext('2d'); }
    else { A=mkCanvas(aw,ah); ax=A.getContext('2d',{alpha:false}); E=mkCanvas(aw,ah); ex=E.getContext('2d'); L=mkCanvas(aw,ah); lx=L.getContext('2d'); } }
  ax.imageSmoothingEnabled=false; ex.imageSmoothingEnabled=false;
  var now=performance.now(), dt=Math.min(0.1,(now-(lastT||now))/1000); lastT=now;
  fT0=performance.now(); bFirst=BQ.size<10; bBudget=bFirst?40:1;
  // kamerayı sanat pikseline kilitle
  var shx=Math.round((Math.random()-.5)*cam.shake/K), shy=Math.round((Math.random()-.5)*cam.shake/K);
  /* alt-piksel kamera: sanat tamponu tam piksele hizalanır (floor), kesirli kalan son büyütmede cihaz pikseli kadar kaydırılır → kaydırma 2-3 px'lik basamaklar yerine akıcı */
  var ocx=cam.x, ocy=cam.y, Uf=(cam.x-cam.y)*S, Vf=(cam.x+cam.y)*S/2, SUBP=!(G.settings&&settings.altPiksel===false);
  U=(SUBP?Math.floor(Uf):Math.round(Uf))-shx; V=(SUBP?Math.floor(Vf):Math.round(Vf))-shy; FRU=SUBP?Uf-Math.floor(Uf):0; FRV=SUBP?Vf-Math.floor(Vf):0; cam.x=U/(2*S)+V/S; cam.y=V/S-U/(2*S); cxF=W/(2*K); cyF=H/(2*K);
  cam.zoom=PX.zoom();
  var octx=ctx, ocv=cv, ors=RS; ctx=ax; cv=A; RS=1/K; G._isoW=true; G.ISO=true; G._worldR=true;
  var night=(G.nightK||0)>0.15, i, b, x, y;
  try{
  ax.setTransform(1,0,0,1,0,0); ax.globalCompositeOperation='source-over'; ax.globalAlpha=1; ax.fillStyle='#2f6f9a'; ax.fillRect(0,0,aw,ah);
  // görünür dünya sınırı (ekran köşelerinin dünya karşılığı)
  function inv(u,v){ var a=(u-cxF+U)/S, bb=2*(v-cyF+V)/S; return [(a+bb)/2,(bb-a)/2]; }
  var c0=inv(0,0), c1=inv(aw,0), c2=inv(0,ah+120), c3=inv(aw,ah+120);
  var wx0=Math.min(c0[0],c1[0],c2[0],c3[0])-200, wx1=Math.max(c0[0],c1[0],c2[0],c3[0])+60, wy0=Math.min(c0[1],c1[1],c2[1],c3[1])-200, wy1=Math.max(c0[1],c1[1],c2[1],c3[1])+60;
  /* ekran-uzayı eleme: dünya kutusu ekranın ~2 katı; görünmeyenleri listeye hiç alma */ function scr(x,y,mx,up){ var u=AXf(x,y), v=AYf(x,y); return u>-mx&&u<aw+mx&&v>-mx*0.5&&v<ah+up; }
  function visA(u,v,w,h){ return u+w>-2&&v+h>-2&&u<aw+2&&v<ah+2; }
  function vis(x0,y0,w,h){ var u0=AXf(x0,y0+h), u1=AXf(x0+w,y0), v0=AYf(x0,y0)-160, v1=AYf(x0+w,y0+h)+10; return u1>-30&&u0<aw+30&&v1>-30&&v0<ah+30; }
  // zemin
  var CHA=PX.CHA, Wc=CHA*S*2;
  var gcy0=Math.max(0,Math.floor(wy0/CHA)), gcy1=Math.min(Math.floor((MH-1)/PX.CH),Math.floor(wy1/CHA)), gcx0=Math.max(0,Math.floor(wx0/CHA)), gcx1=Math.min(Math.floor((MW-1)/PX.CH),Math.floor(wx1/CHA));
  for(var cy=gcy0;cy<=gcy1;cy++) for(var cx=gcx0;cx<=gcx1;cx++){
    var u=Math.round(AXf(cx*CHA,cy*CHA))-Wc/2, v=Math.round(AYf(cx*CHA,cy*CHA)); if(!visA(u,v,Wc,CHA*S+1)) continue; var ch=chunk(cx,cy); if(ch) ax.drawImage(ch,u,v); else { ax.fillStyle='#55505a'; ax.beginPath(); ax.moveTo(u+Wc/2,v); ax.lineTo(u+Wc,v+CHA*S/2); ax.lineTo(u+Wc/2,v+CHA*S); ax.lineTo(u,v+CHA*S/2); ax.fill(); } }
  ringPrefetch(gcx0,gcx1,gcy0,gcy1); if(CH.size<4) pump(30); else if(JQ.length&&!JQ[0].pf) pump(isTouch?4:6); else if(!isTouch||!G.requestIdleCallback||performance.now()-(WM.li||0)>600) pump(isTouch?1.5:3);
  // su parıltısı (piksel)
  var tx0=Math.max(0,Math.floor(wx0/T)), tx1=Math.min(MW-1,Math.floor(wx1/T)), ty0=Math.max(0,Math.floor(wy0/T)), ty1=Math.min(MH-1,Math.floor(wy1/T));
  ax.fillStyle='rgba(200,235,255,.55)';
  for(var ty=ty0;ty<=ty1;ty++) for(var tx=tx0;tx<=tx1;tx++){ if(tiles[ty*MW+tx]!==WATER) continue; var hh=hsh(tx,ty,3); if(hh>0.5) continue; var ph=(G.time*0.5+hh*7)%1; if(ph>0.6) continue; var su=Math.round(AXf((tx+hh)*T,(ty+0.5)*T)), sv=Math.round(AYf((tx+hh)*T,(ty+0.5)*T)); if(su<-4||sv<-4||su>aw+4||sv>ah+4) continue; ax.fillRect(su,sv,ph<0.3?2:3,1); }
  worldXf(cam.zoom,0,0);
  if(G.groundHooks&&!PX.noGroundHooks) runHooks(groundHooks,vis,wx0,wy0,wx1,wy1);
  // su birikintileri
  var wet=G.weather?weather.wet:0; if(wet>0.05){ ax.setTransform(1,0,0,1,0,0); for(i=0;i<puddles.length;i++){ var pd=puddles[i]; if(pd.x<wx0||pd.x>wx1||pd.y<wy0||pd.y>wy1) continue; var pu=Math.round(AXf(pd.x,pd.y)), pv=Math.round(AYf(pd.x,pd.y)), rw=Math.round(pd.rx*S*Math.min(1,wet*1.5)), rh=Math.max(1,Math.round(rw/2));
      ax.fillStyle=night?'rgba(40,52,80,.85)':'rgba(120,150,180,.75)'; ax.fillRect(pu-rw+1,pv-rh,rw*2-2,rh*2); ax.fillRect(pu-rw,pv-rh+1,rw*2,rh*2-2); ax.fillStyle=night?'rgba(255,220,150,.35)':'rgba(230,240,250,.7)'; ax.fillRect(pu-rw+2,pv-rh+1,Math.max(1,rw-2),1); } worldXf(cam.zoom,0,0); }
  // eski katmanlar (vektör, sanat tamponunda kendiliğinden pikselleşir)
  if(PX.drawWake){ ax.setTransform(1,0,0,1,0,0); for(i=0;i<boats.length;i++){ var bt=boats[i]; if(vis(bt.x-160,bt.y-40,320,80)) PX.drawWake(bt,ax,AXf,AYf,night); } worldXf(cam.zoom,0,0); }
  ax.strokeStyle='rgba(20,20,20,.35)'; ax.lineWidth=3; ax.beginPath(); for(i=0;i<skids.length;i++){ var sk=skids[i]; if(sk.x1<wx0||sk.x1>wx1||sk.y1<wy0||sk.y1>wy1) continue; ax.moveTo(sk.x0,sk.y0); ax.lineTo(sk.x1,sk.y1); } ax.stroke();
  for(i=0;i<buildings.length;i++){ var bf=buildings[i]; if(bf.kind==='fountain'&&vis(bf.x,bf.y,bf.w,bf.h)) drawBuilding(bf); }
  for(i=0;i<pickups.length;i++){ var pk=pickups[i]; if(vis(pk.x-12,pk.y-12,24,24)){ if(PX.drawPickupPx) PX.drawPickupPx(pk,ax); else drawPickup(pk); } }
  if(G.drawWorldMarkers) drawWorldMarkers(vis);
  if(mission&&PX.drawMissionPx) PX.drawMissionPx(mission,ax); else if(mission){ var pu2=1+Math.sin(G.time*5)*0.1; ax.fillStyle=mission.kind==='taksi'?'rgba(255,210,63,.3)':'rgba(255,122,60,.3)'; ax.beginPath(); ax.arc(mission.tx,mission.ty,mission.rad*pu2,0,Math.PI*2); ax.fill(); ax.strokeStyle=mission.kind==='taksi'?'#ffd23f':'#ff7a3c'; ax.lineWidth=4; ax.stroke(); }
  for(i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='dead'&&vis(p.x-12,p.y-12,24,24)) drawDead(p); }
  if(G.drawAnimals&&!PX.animalsPx) drawAnimals(vis);
  runHooks(worldMidHooks,vis);
  ax.setTransform(1,0,0,1,0,0);
  // ---- derinlik sıralı liste ----
  NI=0; var visB=[];
  for(i=0;i<buildings.length;i++){ b=buildings[i]; if(b.kind==='fountain') continue; if(b.x>wx1||b.y>wy1||b.x+b.w<wx0-300||b.y+b.h<wy0-300) continue; if(!vis(b.x,b.y-b.h3*1.5,b.w,b.h+b.h3*1.5)) continue; visB.push(b); item(bKey(b),'b',b); }
  if(bBudget>0){ var miss=null; for(i=0;i<visB.length;i++){ if(!bHas(visB[i],night)){ (miss||(miss=[])).push(visB[i]); } } if(miss){ miss.sort(function(p,q){ return Math.abs(p.x+p.w/2-ocx)+Math.abs(p.y+p.h/2-ocy)-Math.abs(q.x+q.w/2-ocx)-Math.abs(q.y+q.h/2-ocy); }); for(i=0;i<miss.length&&bBudget>0;i++) bSprite(miss[i],night); } }
  for(i=0;i<STAT.length;i++){ var s=STAT[i]; if(s.x<wx0||s.x>wx1+40||s.y<wy0||s.y>wy1+40) continue; if(!scr(s.x,s.y,44,70)) continue; item(s.key,s.t,s); }
  for(i=0;i<peds.length;i++){ p=peds[i]; if(p.state==='dead'||p.state==='inside'||p.hidden) continue; if(p.x<wx0||p.x>wx1+40||p.y<wy0||p.y>wy1+40) continue; if(!scr(p.x,p.y,24,40)) continue; item(cK(p,p.x,p.y,4,visB),'p',p); }
  /* hikâye karakterleri (story.js SC) + görev karakterleri (G.pxExtraPeds) piksel yaya olarak — eskiden vektör çiziliyordu */
  if(G.SC) for(var sk in SC){ var sc=SC[sk]; if(!sc||sc.gone||sc.inCar||sc.noWorld||sc.x<wx0||sc.x>wx1+40||sc.y<wy0||sc.y>wy1+40) continue; if(sc.state!=='walk') sc.state='idle'; item(cK(sc,sc.x,sc.y,4,visB),'p',sc); }
  if(G.SQC) for(var qk in SQC){ var qc=SQC[qk]; if(!qc||qc.inCar||qc.hidden||qc.x<wx0||qc.x>wx1+40||qc.y<wy0||qc.y>wy1+40) continue; item(cK(qc,qc.x,qc.y,4,visB),'p',qc); }
  if(G.pxExtraPeds) for(i=0;i<pxExtraPeds.length;i++){ var xp=pxExtraPeds[i]; if(!xp||xp.hidden||xp.x<wx0||xp.x>wx1+40||xp.y<wy0||xp.y>wy1+40) continue; item(cK(xp,xp.x,xp.y,4,visB),'p',xp); }
  for(i=0;i<vehicles.length;i++){ var vv=vehicles[i]; if(vv.type==='boat'||vv.x<wx0-60||vv.x>wx1+80||vv.y<wy0-60||vv.y>wy1+80) continue; if(!scr(vv.x,vv.y,60,60)&&vv!==pl.veh) continue; item(cK(vv,vv.x,vv.y,Math.max(vv.L,vv.Wd)/2,visB),'v',vv); }
  if(PX.drawBoat) for(i=0;i<boats.length;i++){ var bq=boats[i]; if(vis(bq.x-90,bq.y-40,180,80)) item(bq.x+bq.y,'boat',bq); }
  if(!pl.veh&&pl.dead<=0&&!G.__ride) item(constrain(pl.x,pl.y,4,visB),'pl',pl);
  if(PX.itemHooks) for(var ih=0;ih<PX.itemHooks.length;ih++){ try{ PX.itemHooks[ih](function(x,y,r,o){ if(!o.big&&!scr(x,y,90,120)) return; if(o.x===undefined||o._hp){ o.x=x; o.y=y; o._hp=1; } item(constrain(x,y,r||4,visB),'fn',o); },wx0,wy0,wx1,wy1,vis); }catch(e){} }
  sortItems();
  ex.setTransform(1,0,0,1,0,0); ex.globalCompositeOperation='source-over'; ex.clearRect(0,0,aw,ah); egClear();
  HXon=!!(G.insanHD&&insanHD.ok()&&!(G.settings&&settings.hdKatman===false)); if(HXon){ if(!HX||HX.width!==aw*2||HX.height!==ah*2){ HX=mkCanvas(aw*2,ah*2); hx=HX.getContext('2d'); HXT=mkCanvas(aw*2,ah*2); hxt=HXT.getContext('2d'); } hx.setTransform(1,0,0,1,0,0); hx.globalCompositeOperation='source-over'; hx.globalAlpha=1; hx.imageSmoothingEnabled=false; hx.clearRect(0,0,HX.width,HX.height); hgClear(); HEany=false; tintFrame(); if(night){ if(!HE||HE.width!==aw*2||HE.height!==ah*2){ HE=mkCanvas(aw*2,ah*2); he=HE.getContext('2d'); HEB0=[0,0,HE.width,HE.height]; } he.setTransform(1,0,0,1,0,0); he.globalCompositeOperation='source-over'; if(HEB0&&HEB0[2]>HEB0[0]) he.clearRect(HEB0[0]-2,HEB0[1]-2,HEB0[2]-HEB0[0]+4,HEB0[3]-HEB0[1]+4); HEB=[1e9,1e9,-1e9,-1e9]; } }
  /* oyuncunun önünde kalan binayı saydamlaştır (izometrik örtme) */
  var ipl=-1; for(i=0;i<NI;i++){ var it0=items[i]; it0.fade=0; if(it0.t==='pl'||(it0.t==='v'&&it0.o===pl.veh)){ ipl=i; } }
  if(ipl>=0){ var fpx=Math.round(AXf(pl.x,pl.y)), fpy=Math.round(AYf(pl.x,pl.y))-10; FPX=fpx; FPY=fpy; for(i=ipl+1;i<NI;i++){ var ib=items[i]; if(ib.t!=='b') continue; var bsp=bSprite(ib.o,night); if(!bsp) continue; var bu=Math.round(AXf(ib.o.x,ib.o.y))-bsp.ox, bv=Math.round(AYf(ib.o.x,ib.o.y))-bsp.oy; if(fpx<bu||fpy<bv||fpx>=bu+bsp.c.width||fpy>=bv+bsp.c.height) continue; if(occAt(bsp,fpx-bu,fpy-bv)) ib.fade=1; } }
  LH=false; if(night){ drawPools(wx0,wy0,wx1,wy1); }
  for(i=0;i<NI;i++){ try{ drawItem(items[i],night); }catch(e){ ax.globalAlpha=1; ax.globalCompositeOperation='source-over'; if(!PX._ie){ PX._ie=1; console.warn('çizim atlandı',items[i].t,e); } } } /* tek bir nesne hata verirse kare bozulmaz */
  /* binaların arkasında kalan oyuncu ve hikâye karakterleri: yarı saydam hayalet (her zaman görünür) */
  ax.globalAlpha=0.6; for(i=0;i<NI;i++){ var gi=items[i]; if(gi.t==='pl'||(gi.t==='v'&&gi.o===pl.veh)||(gi.t==='p'&&gi.o&&(gi.o.key||gi.o.ghost||(gi.o.storyAI&&gi.o.state!=='dead')))) drawItem(gi,false); } ax.globalAlpha=1;
  // mermiler, parçacıklar (piksel kare)
  worldXf(cam.zoom,0,0);
  for(i=0;i<bullets.length;i++){ var bu=bullets[i]; ax.fillStyle=bu.from==='p'?'#fff2a0':'#ff8a6a'; ax.fillRect(bu.x-2,bu.y-2,5,5); }
  ax.setTransform(1,0,0,1,0,0);
  for(i=0;i<parts.length;i++){ var pa=parts[i], al=pa.life/pa.max; ax.globalAlpha=Math.max(0,Math.min(1,al)); ax.fillStyle=pa.col; var sz=Math.max(1,Math.round(pa.size*(pa.grow>0?(1+(1-al)*pa.grow*0.2):al)*S*0.8)); ax.fillRect(Math.round(AXf(pa.x,pa.y))-(sz>>1),Math.round(AYf(pa.x,pa.y)-(pa.z||0)*0.5)-(sz>>1),sz,sz); } ax.globalAlpha=1;
  worldXf(cam.zoom,0,0);
  if(G.drawOverlays) drawOverlays(vis);
  runHooks(worldTopHooks,vis);
  ax.setTransform(1,0,0,1,0,0);
  // ---- ışık ----
  lighting(wx0,wy0,wx1,wy1,night);
  if(G.postLightHooks&&postLightHooks.length){ worldXf(cam.zoom,0,0); runHooks(postLightHooks,vis); ax.setTransform(1,0,0,1,0,0); }
  weatherPx(dt);
  } finally { ctx=octx; cv=ocv; RS=ors; G._isoW=false; }
  // ---- büyüt ----
  if(PX.gpu) GL2D.flush();
  ctx.setTransform(1,0,0,1,0,0); ctx.imageSmoothingEnabled=false; ctx.drawImage(A,0,0,aw,ah,-Math.round(FRU*K*RS),-Math.round(FRV*K*RS),aw*K*RS,ah*K*RS);
  if(HXon&&HGany){ var dx0=-Math.round(FRU*K*RS), dy0=-Math.round(FRV*K*RS), sc2=K*RS/2; ctx.drawImage(HX,0,0,aw*2,ah*2,dx0,dy0,aw*K*RS,ah*K*RS);
    if(HEany&&HE&&HEB[2]>HEB[0]){ var bx=Math.max(0,Math.floor(HEB[0])), by=Math.max(0,Math.floor(HEB[1])), bw=Math.min(HE.width,Math.ceil(HEB[2]))-bx, bh=Math.min(HE.height,Math.ceil(HEB[3]))-by;
      if(bw>0&&bh>0){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=Math.min(1,(G.nightK||0)*1.3); ctx.drawImage(HE,bx,by,bw,bh,dx0+bx*sc2,dy0+by*sc2,bw*sc2,bh*sc2); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; } }
    HEB0=HEB.slice(); }
  ctx.imageSmoothingEnabled=true;
  // ---- ana tuvalde (tam çözünürlük): balonlar, yüzen yazılar, ok, araç halkası ----
  if(SUBP){ cam.x=ocx; cam.y=ocy; } /* balon/ok/yazılar kaydırılmış dünyayla aynı (kesirli) kamerayı kullanır */
  worldXf(cam.zoom,0,0); G._isoW=true;
  if(PX.fxFlush){ try{ PX.fxFlush(ctx,K,RS,w2s); }catch(e){} ctx.globalAlpha=1; worldXf(cam.zoom,0,0); }
  for(i=0;i<floats.length;i++){ var f=floats[i]; ctx.globalAlpha=Math.max(0,Math.min(1,1.5-f.t)); var fp=w2s(f.x,f.y); ctx.setTransform(RS,0,0,RS,0,0); pxText(f.txt,fp[0],fp[1]-28-f.t*30,f.col); } ctx.globalAlpha=1; PX.K=K;
  if(PX.labelHooks) for(i=0;i<PX.labelHooks.length;i++){ ctx.setTransform(RS,0,0,RS,0,0); try{ PX.labelHooks[i](vis); }catch(e){} } worldXf(cam.zoom,0,0);
  if(mission&&!pl.dead){ var md=dist(pl.x,pl.y,mission.tx,mission.ty); if(md>mission.rad+90) drawGuideArrow(mission.tx,mission.ty,mission.kind==='taksi'?'#ffd23f':'#ff7a3c'); }
  if(G.drawGuide) drawGuide();
  if(!pl.veh&&pl.dead<=0&&!PX.carRingPx){ var nv=nearestVeh(72); if(nv){ ctx.strokeStyle='rgba(255,210,63,.9)'; ctx.lineWidth=2.5; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.arc(nv.x,nv.y,nv.L*0.62,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]); } }
  if(G.drawSpeech) drawSpeech(vis);
  G._worldR=false; if(G.flushBubbles){ if(pl.dead>0) bubQ.length=0; else flushBubbles(); }
  G._isoW=false; ctx.setTransform(1,0,0,1,0,0);
  cam.x=ocx; cam.y=ocy;
};
function pxText(t,x,y,col){ ctx.font=(G.PXFONT?'16px '+PXFONT:'bold 14px system-ui'); ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='rgba(0,0,0,.75)'; ctx.strokeText(t,x,y); ctx.fillStyle=col||'#fff'; ctx.fillText(t,x,y); }
PX.pxText=pxText;
function drawDead(p){ var u=Math.round(AXf(p.x,p.y)), v=Math.round(AYf(p.x,p.y));
  var hd=G.insanHD?insanHD.dead(p):null; if(hd){ ax.save(); ax.setTransform(1,0,0,1,0,0); ax.globalAlpha=Math.max(0,Math.min(1,1-((p.die||0)-8)/2)); ax.fillStyle='rgba(120,20,20,.6)'; ax.fillRect(u-6,v-1,12,3);
    var T2=HXon&&hd.c2; if(T2){ hx.save(); hx.globalAlpha=ax.globalAlpha; }
    if(hd.rot){ if(T2){ hx.translate(u*2,v*2); hx.rotate(-Math.PI/2); hx.drawImage(hd.c2,hd.sx2,hd.sy2,hd.w2,hd.h2,-hd.dh2+6,-(hd.dw2>>1),hd.dw2,hd.dh2); } else { ax.translate(u,v); ax.rotate(-Math.PI/2); ax.drawImage(hd.c,hd.sx,hd.sy,hd.w,hd.h,-hd.dh+3,-(hd.dw>>1),hd.dw,hd.dh); } }
    else if(T2) hx.drawImage(hd.c2,hd.sx2,hd.sy2,hd.w2,hd.h2,u*2-(hd.dw2>>1),v*2-hd.dh2+4,hd.dw2,hd.dh2);
    else ax.drawImage(hd.c,hd.sx,hd.sy,hd.w,hd.h,u-(hd.dw>>1),v-hd.dh+2,hd.dw,hd.dh);
    if(T2){ hx.restore(); hmark(u-20,v-20,40,40); }
    ax.restore(); return; } var o=PX.pedLook(p), spr=PX.pedSprite(o,0,0,false); ax.save(); ax.setTransform(1,0,0,1,0,0); ax.globalAlpha=Math.max(0,Math.min(1,1-((p.die||0)-8)/2)); ax.fillStyle='rgba(120,20,20,.6)'; ax.fillRect(u-5,v-1,10,3); ax.translate(u,v); ax.rotate(-Math.PI/2); ax.drawImage(spr,-14,-8); ax.restore(); }
function pedFacing(a){ var sa=G.isoAng?isoAng(a):a, c=Math.cos(sa), s=Math.sin(sa); return {f:s>=0?0:1, m:c<0}; }
function occAt(sp,x,y){ var m=sp._occ; if(!m){ try{ var w=sp.c.width, h=sp.c.height, d=sp.c.getContext('2d').getImageData(0,0,w,h).data, mw=Math.ceil(w/4), mh=Math.ceil(h/4); m=new Uint8Array(mw*mh); for(var yy=0;yy<h;yy+=4) for(var xx=0;xx<w;xx+=4){ if(d[(yy*w+xx)*4+3]>128) m[(yy>>2)*mw+(xx>>2)]=1; } m.mw=mw; sp._occ=m; }catch(e){ sp._occ=m=new Uint8Array(1); m.mw=0; return true; } } if(!m.mw) return true; var mx=x>>2, my=y>>2; for(var dy=-1;dy<=1;dy++) for(var dx=-1;dx<=1;dx++){ var q=(my+dy)*m.mw+(mx+dx); if(q>=0&&q<m.length&&m[q]) return true; } return false; }
/* sprite henüz üretilmediyse: bina gövdesini düz renkli bir blok olarak çiz (ucuz; 'bina yok oldu' yerine) */
function bPlace(b,night){ var p=b._pph; if(!p){ var st=b._pst||(b._pst=PX.bStyle(b)), q=PX.rgb(st.wall||0x808080); function f(k){ return 'rgb('+Math.round(q[0]*k)+','+Math.round(q[1]*k)+','+Math.round(q[2]*k)+')'; } p=b._pph={hp:PX.bHeightPx(b),l:[f(1),f(.45)],r:[f(.72),f(.32)],t:[f(1.12),f(.5)]}; }
  var n=night?1:0, hp=p.hp, x=b.x, y=b.y, w=b.w, h=b.h, R=Math.round, ax0=R(AXf(x,y)), ay0=R(AYf(x,y)), bx=R(AXf(x+w,y)), by=R(AYf(x+w,y)), cx=R(AXf(x+w,y+h)), cy=R(AYf(x+w,y+h)), dx=R(AXf(x,y+h)), dy=R(AYf(x,y+h));
  ax.fillStyle=p.l[n]; ax.beginPath(); ax.moveTo(dx,dy); ax.lineTo(cx,cy); ax.lineTo(cx,cy-hp); ax.lineTo(dx,dy-hp); ax.fill();
  ax.fillStyle=p.r[n]; ax.beginPath(); ax.moveTo(cx,cy); ax.lineTo(bx,by); ax.lineTo(bx,by-hp); ax.lineTo(cx,cy-hp); ax.fill();
  ax.fillStyle=p.t[n]; ax.beginPath(); ax.moveTo(ax0,ay0-hp); ax.lineTo(bx,by-hp); ax.lineTo(cx,cy-hp); ax.lineTo(dx,dy-hp); ax.fill(); }
/* izometrik örtme: binanın tamamını soldurmak yerine oyuncunun çevresinde dither kenarlı bir pencere aç (referans oyunlardaki gibi) */
var FPX=0, FPY=0, HOLE=null, HC=null, HCX=null;
function holeMask(){ if(HOLE) return HOLE; var rx=24, ry=30, w=rx*2+1, h=ry*2+1, pb=new PX.PB(w,h); for(var y=0;y<h;y++) for(var x=0;x<w;x++){ var dx=(x-rx)/rx, dy=(y-ry)/ry, d=Math.sqrt(dx*dx+dy*dy); if(d>1) continue; var t=(1-d)*5; if(t>=1||t*16>BAY[(y%4)*4+(x%4)]) pb.d[y*w+x]=0xff000000; } HOLE={c:pb.canvas(),rx:rx,ry:ry}; return HOLE; }
function holed(c,hx,hy){ var m=holeMask(); if(!HC||HC.width<c.width||HC.height<c.height){ HC=mkCanvas(Math.max(c.width,HC?HC.width:0),Math.max(c.height,HC?HC.height:0)); HCX=HC.getContext('2d'); }
  HCX.globalCompositeOperation='copy'; HCX.drawImage(c,0,0); HCX.globalCompositeOperation='destination-out'; HCX.drawImage(m.c,Math.round(hx-m.rx),Math.round(hy-m.ry)); HCX.globalCompositeOperation='source-over';
  if(HC.width!==c.width||HC.height!==c.height){ HCX.clearRect(c.width,0,HC.width-c.width,HC.height); HCX.clearRect(0,c.height,HC.width,HC.height-c.height); } return HC; }
var H2P={}; function holed2(c,hx2,hy2,slot){ var m=holeMask(), k=slot||'c', o=H2P[k]; if(!o||o.width<c.width||o.height<c.height){ o=H2P[k]=mkCanvas(Math.max(c.width,o?o.width:0),Math.max(c.height,o?o.height:0)); o._g=o.getContext('2d'); }
  var g=o._g; g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,o.width,o.height); g.drawImage(c,0,0); g.globalCompositeOperation='destination-out'; g.imageSmoothingEnabled=false; g.drawImage(m.c,Math.round(hx2-m.rx*2),Math.round(hy2-m.ry*2),m.c.width*2,m.c.height*2); g.globalCompositeOperation='source-over'; o.__v=(o.__v|0)+7; return o; }
/* gece ışık havuzları ayrı katmanda: binalar çizilirken arkalarında kalan havuz kısmı kesilir (çatıya ışık boyanmasın) */
var LG=new Uint8Array(1), lgw=0, lgh=0;
function lgMark(u,v,w,h){ var x0=Math.max(0,u>>4), x1=Math.min(lgw-1,(u+w)>>4), y0=Math.max(0,v>>4), y1=Math.min(lgh-1,(v+h)>>4); for(var y=y0;y<=y1;y++) for(var x=x0;x<=x1;x++) LG[y*lgw+x]=1; }
function lgHit(u,v,w,h){ var x0=Math.max(0,u>>4), x1=Math.min(lgw-1,(u+w)>>4), y0=Math.max(0,v>>4), y1=Math.min(lgh-1,(v+h)>>4); for(var y=y0;y<=y1;y++) for(var x=x0;x<=x1;x++) if(LG[y*lgw+x]) return true; return false; }
function lcut(img,u,v){ if(!LH||!lgHit(u,v,img.width,img.height)) return; lx.globalCompositeOperation='destination-out'; lx.globalAlpha=1; lx.drawImage(img,u,v); }
function drawPools(wx0,wy0,wx1,wy1){ var i, nk=G.nightK||0; lgw=(aw>>4)+1; lgh=(ah>>4)+1; if(LG.length!==lgw*lgh) LG=new Uint8Array(lgw*lgh); else LG.fill(0);
  lx.setTransform(1,0,0,1,0,0); lx.globalCompositeOperation='source-over'; lx.globalAlpha=1; lx.clearRect(0,0,aw,ah); LH=true;
  var _di=lx.drawImage; lx.drawImage=function(img,x,y,w,h){ if(w===undefined){ w=img.width; h=img.height; } lgMark(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); return _di.apply(lx,arguments); };
  try{
  lx.globalCompositeOperation='lighter'; lx.globalAlpha=Math.min(1,nk*1.1);
  for(i=0;i<lamps.length;i++){ var l=lamps[i]; if(l.x<wx0||l.x>wx1||l.y<wy0||l.y>wy1) continue; lx.drawImage(POOL,Math.round(AXf(l.x,l.y))-34,Math.round(AYf(l.x,l.y))-17); }
  for(i=0;i<standList.length;i++){ var st=standList[i]; if(st.x<wx0||st.x>wx1||st.y<wy0||st.y>wy1) continue; lx.drawImage(POOLS,Math.round(AXf(st.x,st.y))-24,Math.round(AYf(st.x,st.y))-12); }
  for(i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.dead||!v.driver||v.x<wx0||v.x>wx1||v.y<wy0||v.y>wy1) continue; var fx=v.x+Math.cos(v.a)*(v.L*0.5+26), fy=v.y+Math.sin(v.a)*(v.L*0.5+26); lx.drawImage(POOLC,Math.round(AXf(fx,fy))-20,Math.round(AYf(fx,fy))-10); }
  for(i=0;i<lightPts.length;i++){ var lq=lightPts[i]; if(lq.x<wx0||lq.x>wx1||lq.y<wy0||lq.y>wy1) continue; lx.globalAlpha=Math.min(1,nk*(lq.a||1)); var sc=Math.max(0.4,(lq.r||60)/70); lx.drawImage(POOL,Math.round(AXf(lq.x,lq.y)-34*sc),Math.round(AYf(lq.x,lq.y)-17*sc),68*sc,34*sc); }
  } finally { lx.drawImage=_di; lx.globalAlpha=1; } }
/* ezan: şerefelerden yayılan piksel ses halkaları (izometrik elips, sönerek büyür) */
function ezanWaves(b,u,v,night){ var T=G.time||0; for(var m=0;m<b._mt.length;m++){ var cx=u+b._mt[m][0], cy=v+b._mt[m][1]; for(var k=0;k<3;k++){ var ph=((T*0.55+k/3+m*0.17)%1), r=4+ph*26, a=0.85*(1-ph); if(a<0.05) continue; ax.globalAlpha=a; ax.fillStyle='#fff3cf'; var n=Math.max(10,Math.round(r*2.2)); for(var i=0;i<n;i++){ var an=i/n*Math.PI*2; if(Math.sin(an)>0.35) continue; var px=Math.round(cx+Math.cos(an)*r), py=Math.round(cy+Math.sin(an)*r*0.55); ax.fillRect(px,py,1,1); if(night){ ex.globalAlpha=a; ex.fillStyle='#ffe6a0'; ex.fillRect(px,py,1,1); } } } } ax.globalAlpha=1; if(night) ex.globalAlpha=1; }
var EG=new Uint8Array(1), egw=0, egh=0;
function egClear(){ egw=(aw>>4)+1; egh=(ah>>4)+1; if(EG.length!==egw*egh) EG=new Uint8Array(egw*egh); else EG.fill(0); }
function egMark(u,v,w,h){ var x0=Math.max(0,u>>4), x1=Math.min(egw-1,(u+w)>>4), y0=Math.max(0,v>>4), y1=Math.min(egh-1,(v+h)>>4); for(var y=y0;y<=y1;y++) for(var x=x0;x<=x1;x++) EG[y*egw+x]=1; }
function egHit(u,v,w,h){ var x0=Math.max(0,u>>4), x1=Math.min(egw-1,(u+w)>>4), y0=Math.max(0,v>>4), y1=Math.min(egh-1,(v+h)>>4); for(var y=y0;y<=y1;y++) for(var x=x0;x<=x1;x++) if(EG[y*egw+x]) return true; return false; }
/* gece ışık katmanı: önde kalan sprite arkadaki ışığı keser — yalnız o bölgede ışık varsa (çağrı sayısını yarıya indirir) */
function ecutS(img,sx,sy,w,h,u,v,dw,dh){ dw=dw||w; dh=dh||h; if(!egHit(u,v,dw,dh)) return; ex.globalCompositeOperation='destination-out'; ex.drawImage(img,sx,sy,w,h,u,v,dw,dh); }
/* ---- HD katman: karakter ve araçlar 2 kat çözünürlükte ayrı tuvale çizilir; önlerine geçen her şey bu katmandan silinir ---- */
var HE=null, he=null, HEany=false, HC2=null, HCX2=null; /* HE: HD gece ışığı (bina pencereleri) */
var HX=null, hx=null, HXT=null, hxt=null, HXon=false, HG=null, hgw=0, hgh=0, HGany=false;
function hgClear(){ var w=(aw>>4)+2, h=(ah>>4)+2; if(!HG||hgw!==w||hgh!==h){ hgw=w; hgh=h; HG=new Uint8Array(w*h); } else HG.fill(0); HGany=false; }
function hmark(u,v,w,h){ if(!HG) return; HGany=true; var x0=Math.max(0,u>>4), x1=Math.min(hgw-1,(u+w)>>4), y0=Math.max(0,v>>4), y1=Math.min(hgh-1,(v+h)>>4); for(var y=y0;y<=y1;y++) for(var x=x0;x<=x1;x++) HG[y*hgw+x]=1; }
function hgHit(u,v,w,h){ if(!HXon||!HGany) return false; var x0=Math.max(0,u>>4), x1=Math.min(hgw-1,(u+w)>>4), y0=Math.max(0,v>>4), y1=Math.min(hgh-1,(v+h)>>4); for(var y=y0;y<=y1;y++) for(var x=x0;x<=x1;x++) if(HG[y*hgw+x]) return true; return false; }
function hcut(img,u,v,w,h){ if(!HXon) return; if(w===undefined){ w=img.width; h=img.height; } if(!hgHit(u,v,w,h)) return; hx.globalCompositeOperation='destination-out'; hx.globalAlpha=1; hx.drawImage(img,0,0,img.width,img.height,u*2,v*2,w*2,h*2); hx.globalCompositeOperation='source-over'; if(HEany){ he.globalCompositeOperation='destination-out'; he.drawImage(img,0,0,img.width,img.height,u*2,v*2,w*2,h*2); he.globalCompositeOperation='source-over'; } }
function ecut2(night,img,u,v,w,h){ hcut(img,u,v,w,h); if(night) ecut(img,u,v,w,h); }
function hdraw(c,sx,sy,sw,sh,x2,y2,w2,h2,u,v,w,h){ hx.globalAlpha=ax.globalAlpha; hx.drawImage(tinted(c),sx,sy,sw,sh,x2,y2,w2,h2); hx.globalAlpha=1; hmark(u,v,w,h); }
PX.hdPut=function(img,x2,y2,u,v,w,h){ if(!HXon||!img) return false; hdraw(img,0,0,img.width,img.height,x2,y2,img.width,img.height,u,v,w,h); return true; };
PX.hdOn=function(){ return HXon; };
function ecut(img,u,v,w,h){ if(w===undefined){ w=img.width; h=img.height; } if(!egHit(u,v,w,h)) return; ex.globalCompositeOperation='destination-out'; if(w===img.width&&h===img.height) ex.drawImage(img,u,v); else ex.drawImage(img,u,v,w,h); }
function eemit(img,u,v){ ex.globalCompositeOperation='source-over'; ex.drawImage(img,u,v); egMark(u,v,img.width,img.height); }
PX.egMark=function(u,v,w,h){ egMark(u,v,w,h); };
function drawEsya(s,u0,v0,night){ var u=u0-s.ox, v=v0-s.oy; ax.drawImage(s.c,u,v); hcut(s.c,u,v);
  if(HXon&&s.c2){ var x2=u0*2-s.ox2, y2=v0*2-s.oy2; if(HEany){ he.globalCompositeOperation='destination-out'; he.drawImage(s.c2,x2,y2); he.globalCompositeOperation='source-over'; } hdraw(s.c2,0,0,s.c2.width,s.c2.height,x2,y2,s.c2.width,s.c2.height,u,v,s.c.width,s.c.height); if(night&&s.e2){ hx.globalCompositeOperation='lighter'; hx.globalAlpha=Math.min(1,(G.nightK||0)*1.3); hx.drawImage(s.e2,x2,y2); hx.globalAlpha=1; hx.globalCompositeOperation='source-over'; } }
  if(night){ ecut(s.c,u,v); if(s.e) eemit(s.e,u,v); } }
PX.drawEsya=function(s,u0,v0,night){ drawEsya(s,u0,v0,night); };
function drawItem(it,night){ var o=it.o, u, v, sp;
  switch(it.t){
  case 'b': var b=o; if(false){ worldXf(cam.zoom,0,0); try{ G.drawBuilding3DIso(b); }catch(e){} ax.setTransform(1,0,0,1,0,0); if(night){ ex.globalCompositeOperation='destination-out'; ex.fillStyle='#000'; } return; }
    sp=bSprite(b,night); if(!sp){ bPlace(b,night); return; } u=Math.round(AXf(b.x,b.y))-sp.ox; v=Math.round(AYf(b.x,b.y))-sp.oy;
    if(sp.c2&&HXon){ var bu0=Math.round(AXf(b.x,b.y)), bv0=Math.round(AYf(b.x,b.y)), x2=bu0*2-sp.ox2, y2=bv0*2-sp.oy2, hc1=it.fade?holed(sp.c,FPX-u,FPY-v):sp.c, hc2=it.fade?holed2(sp.c2,FPX*2-x2,FPY*2-y2):sp.c2;
      ax.drawImage(hc1,u,v); hcut(hc1,u,v); if(HEany){ he.globalCompositeOperation='destination-out'; he.drawImage(hc2,x2,y2); he.globalCompositeOperation='source-over'; }
      hdraw(hc2,0,0,hc2.width,hc2.height,x2,y2,hc2.width,hc2.height,u,v,sp.c.width,sp.c.height);
      if(night){ ecut(hc1,u,v); lcut(hc1,u,v); if(sp.e2){ var ee=it.fade?holed2(sp.e2,FPX*2-x2,FPY*2-y2,'e'):sp.e2; hx.globalCompositeOperation='lighter'; hx.globalAlpha=Math.min(1,(G.nightK||0)*1.3); hx.drawImage(ee,x2,y2); hx.globalAlpha=1; hx.globalCompositeOperation='source-over'; } if(sp.e) eemit(sp.e,u,v); }
      if(b.kind==='mosque'&&b._mt&&G.ezanAktif&&ezanAktif()) ezanWaves(b,u,v,night); return; }
    if(it.fade){ var hc=holed(sp.c,FPX-u,FPY-v); ax.drawImage(hc,u,v); hcut(hc,u,v); if(night){ ecut(hc,u,v); lcut(hc,u,v); if(sp.e) eemit(sp.e,u,v); } return; } ax.drawImage(sp.c,u,v); if(night) lcut(sp.c,u,v); if(b.kind==='mosque'&&b._mt&&G.ezanAktif&&ezanAktif()) ezanWaves(b,u,v,night);
    hcut(sp.c,u,v); if(night){ ecut(sp.c,u,v); if(sp.e) eemit(sp.e,u,v); } return;
  case 'tree': if(PX.esya){ var tn=PX.agacAd(o.o), ts=tn&&PX.esya(tn); if(ts){ drawEsya(ts,Math.round(AXf(o.x,o.y)),Math.round(AYf(o.x,o.y)),night); return; } } sp=PX.treeSprite(o.o); u=Math.round(AXf(o.x,o.y))-18; v=Math.round(AYf(o.x,o.y))-48; ax.drawImage(sp,u,v); ecut2(night,sp,u,v); return;
  case 'lamp': if(PX.esya){ var ls=(PX.yilbasi&&PX.yilbasi()&&PX.etk&&((Math.round(o.x/48)+Math.round(o.y/48))%2===0)&&PX.etk('lamba_sarmasik'))||PX.esya('lamba_klasik'); if(ls){ drawEsya(ls,Math.round(AXf(o.x,o.y)),Math.round(AYf(o.x,o.y)),night); return; } } sp=PX.lampSprite(); u=Math.round(AXf(o.x,o.y))-sp.ox; v=Math.round(AYf(o.x,o.y))-sp.oy; ax.drawImage(sp.c,u,v); hcut(sp.c,u,v); if(night){ ecut(sp.c,u,v); eemit(sp.e,u,v); } return;
  case 'prop': if(PX.esyaProp){ var pn=PX.esyaProp(o.k,o.x,o.y), ps=pn&&PX.esya(pn); if(ps){ drawEsya(ps,Math.round(AXf(o.x,o.y)),Math.round(AYf(o.x,o.y)),night); return; } } sp=PX.propSprite(o.k); u=Math.round(AXf(o.x,o.y))-sp.ox; v=Math.round(AYf(o.x,o.y))-sp.oy; ax.drawImage(sp.c,u,v); hcut(sp.c,u,v); if(night){ ecut(sp.c,u,v); if(sp.e) eemit(sp.e,u,v); } return;
  case 'p': case 'pl': var q=o; if(it.t==='pl'){ q=plPed(); } var lk=PX.pedLook(q), fc=pedFacing(q.a||0), mv=it.t==='pl'?pl._moving:(q.state==='walk'||q.state==='flee'||q.state==='run'||(q.vx||q.vy)), fr=mv?(Math.floor((q.ph!==undefined?q.ph:(G.time*8+(q.id||0)*7))*1.0)%4+4)%4:0;
    if(it.t==='pl') fr=pl._moving?(Math.floor(pl.walk*0.8)%4+4)%4:0;
    var sitH=(it.t==='pl'?!!G.__plSit:!!q.sit)&&!mv, hd=G.insanHD?insanHD.frame(q,it.t==='pl',q.a||0,mv,fr,false,sitH):null; /* hazır çizilmiş karakter (insan.js) */
    if(hd){ var AX0=Math.round(AXf(q.x,q.y)), AY0=Math.round(AYf(q.x,q.y)), hu=AX0-(hd.dw>>1), hv=AY0-hd.dh+1+hd.oy;
      if(it.t==='pl'){ ax.fillStyle='rgba(255,214,64,.55)'; ax.fillRect(AX0-6,AY0,12,1); ax.fillRect(AX0-4,AY0-1,8,1); ax.fillRect(AX0-4,AY0+1,8,1); }
      if(HXon&&hd.c2){ var hu2=AX0*2-(hd.dw2>>1), hv2=AY0*2-hd.dh2+2+hd.oy*2; hdraw(hd.c2,hd.sx2,hd.sy2,hd.w2,hd.h2,hu2,hv2,hd.dw2,hd.dh2,hu,hv,hd.dw,hd.dh); }
      else { ax.drawImage(hd.c,hd.sx,hd.sy,hd.w,hd.h,hu,hv,hd.dw,hd.dh); hcut(hd.c,hu,hv,hd.dw,hd.dh); if(night) ecutS(hd.c,hd.sx,hd.sy,hd.w,hd.h,hu,hv,hd.dw,hd.dh); }
      u=AX0-8; v=AY0-25-(hd.dh>30?3:0); /* şemsiye vb. eski ölçüye göre */ }
    else {
    sp=PX.pedSprite(lk,fc.f,fr,fc.m); u=Math.round(AXf(q.x,q.y))-8; v=Math.round(AYf(q.x,q.y))-25;
    if(it.t==='pl'){ ax.fillStyle='rgba(255,214,64,.55)'; var pu=u+8, pv=v+25; ax.fillRect(pu-6,pv,12,1); ax.fillRect(pu-4,pv-1,8,1); ax.fillRect(pu-4,pv+1,8,1); }
    var sitQ=(it.t==='pl'?!!G.__plSit:!!q.sit)&&!mv; /* bankta oturma: bacaklar bankın arkasında kalır */
    if(sitQ){ ax.drawImage(sp,0,0,17,22,u,v+4,17,22); ecut2(night,sp,u,v+4,17,22); } else if(q.kid&&it.t==='p'){ ax.drawImage(sp,u+3,v+8,10,17); ecut2(night,sp,u+3,v+8,10,17); } else { ax.drawImage(sp,u,v); ecut2(night,sp,u,v); }
    }
    if(it.t==='p'&&G.weather&&weather.rain>0.2&&q.state!=='dead'&&!q.inCar){ var cx=u+8, ty=v-1; if(q.acc==='umbrella'){ var uc=q.umb||(q.umb=['#c0392b','#2980b9','#f1c40f','#8e44ad','#222'][(q.id||0)%5]); ax.fillStyle='#1b1424'; ax.fillRect(cx-8,ty-2,17,4); ax.fillRect(cx-6,ty-4,13,2); ax.fillStyle=uc; ax.fillRect(cx-7,ty-2,15,2); ax.fillRect(cx-5,ty-3,11,1); ax.fillStyle='rgba(255,255,255,.35)'; ax.fillRect(cx-4,ty-3,4,1); ax.fillStyle='#1b1424'; ax.fillRect(cx,ty-5,1,1); ax.fillRect(cx+2,ty+2,1,6); }
      else if(mv&&weather.rain>0.45&&((q.id||0)%3===0)){ ax.fillStyle='#1b1424'; ax.fillRect(cx-5,ty+1,11,3); ax.fillStyle='#d9d4c5'; ax.fillRect(cx-4,ty+1,9,2); ax.fillStyle='#8d8a80'; ax.fillRect(cx-3,ty+1,5,1); } }
    return;
  case 'boat': PX.drawBoat(o,ax,ex,AXf,AYf,night); if(night) egMark(Math.round(AXf(o.x,o.y))-100,Math.round(AYf(o.x,o.y))-70,200,110); return;
  case 'fn': u=Math.round(AXf(o.x,o.y)); v=Math.round(AYf(o.x,o.y)); try{ o.draw(!o.noCut&&((night&&egHit(u-64,v-128,128,152))||hgHit(u-64,v-128,128,152))?cutCtx(ax,ex):ax,ex,u,v,night,o); }catch(e){} if(night) egMark(u-64,v-128,128,152); return;
  case 'v': sp=PX.vehSprite(o); u=Math.round(AXf(o.x,o.y))-sp.ox; v=Math.round(AYf(o.x,o.y))-sp.oy;
    if(HXon&&sp.c2){ hdraw(sp.c2,0,0,sp.c2.width,sp.c2.height,Math.round(AXf(o.x,o.y))*2-sp.ox2,Math.round(AYf(o.x,o.y))*2-sp.oy2,sp.c2.width,sp.c2.height,u,v,sp.c.width,sp.c.height); if(night&&o.driver&&!o.dead&&sp.e2) hdraw(sp.e2,0,0,sp.e2.width,sp.e2.height,Math.round(AXf(o.x,o.y))*2-sp.ox2,Math.round(AYf(o.x,o.y))*2-sp.oy2,sp.e2.width,sp.e2.height,u,v,0,0); return; }
    ax.drawImage(sp.c,u,v);
    hcut(sp.c,u,v); if(night){ ecut(sp.c,u,v); if(o.driver&&!o.dead) eemit(sp.e,u,v); } return;
  } }
var _pp={};
function plPed(){ var o=_pp, L=G.plLook||{}; o.x=pl.x; o.y=pl.y; o.a=pl.a; o.col=pl.hurt>0?'#ffffff':(L.shirt||'#e74c3c'); o.pants=L.pants||'#2c3e50'; o.hair=L.hair||'#2a1d16'; o.skin=L.skin||'#e0ac85'; o.style=(L.style==='uzun'?1:0); o.scarf=L.scarf||null; o.id=1; o.umb=false; o._plk=null; return o; }
function calcTint(){ var h=gameHour(), a=darknessAt(h), dk=duskK(h), rain=G.weather?weather.rain:0, cl=G.weather?weather.clouds:0, r=255,g=255,bl=255;
  if(dk>0){ r=255; g=255-45*dk; bl=255-80*dk; }
  if(a>0.02){ var k=Math.min(1,a/0.55); r=r*(1-k)+70*k; g=g*(1-k)+84*k; bl=bl*(1-k)+140*k; }
  if(rain>0.05||cl>0.4){ var kr=Math.min(1,rain*0.8+Math.max(0,cl-0.4)*0.5)*0.35; r*=1-kr; g*=1-kr*0.85; bl*=1-kr*0.6; }
  if(PX.snowK>0.3&&a<0.3){ r=Math.min(255,r*1.0); bl=Math.min(255,bl*1.04); } return [r,g,bl]; }
/* HD katman ışığı: sprite'lar çizilirken önceden renklendirilir (tam ekran çarpma geçişleri yok → telefonda çok daha hızlı) */
var TQ=null, TKEY='', TON=false;
function tintFrame(){ var t=calcTint(), q=[Math.round(t[0]/8)*8,Math.round(t[1]/8)*8,Math.round(t[2]/8)*8]; q=q.map(function(x){ return Math.min(255,x); }); TQ=q; TON=q[0]<250||q[1]<250||q[2]<250; TKEY=q.join(','); }
function tinted(c){ if(!TON) return c; var v=c.__v|0; if(c._tk===TKEY&&c._tv===v&&c._tc) return c._tc; var w=c.width, h=c.height; if(!w||!h) return c;
  var o=c._tc; if(!o||o.width!==w||o.height!==h){ o=document.createElement('canvas'); o.width=w; o.height=h; } var g=o.getContext('2d'); g.globalCompositeOperation='copy'; g.drawImage(c,0,0);
  g.globalCompositeOperation='multiply'; g.fillStyle='rgb('+TQ[0]+','+TQ[1]+','+TQ[2]+')'; g.fillRect(0,0,w,h); g.globalCompositeOperation='destination-in'; g.drawImage(c,0,0); g.globalCompositeOperation='source-over';
  c._tc=o; c._tk=TKEY; c._tv=c.__v|0; return o; }
var HEB=[1e9,1e9,-1e9,-1e9], HEB0=null;
function heMark(x,y,w,h){ if(x<HEB[0]) HEB[0]=x; if(y<HEB[1]) HEB[1]=y; if(x+w>HEB[2]) HEB[2]=x+w; if(y+h>HEB[3]) HEB[3]=y+h; }
function lighting(wx0,wy0,wx1,wy1,night){ PX._tint=null; PX._lh=false; var h=gameHour(), a=darknessAt(h), i; var t0=calcTint(), r=t0[0], g=t0[1], bl=t0[2];
  PX._tint=[r,g,bl]; if(r<254||g<254||bl<254){ ax.globalCompositeOperation='multiply'; ax.fillStyle='rgb('+(r|0)+','+(g|0)+','+(bl|0)+')'; ax.fillRect(0,0,aw,ah); ax.globalCompositeOperation='source-over'; }
  if(!night) return;
  var nk=G.nightK||0;
  if(LH){ PX._lh=true; ax.globalCompositeOperation='lighter'; ax.globalAlpha=1; ax.drawImage(L,0,0); }
  ax.globalAlpha=1;
  // ışık yayan pikseller (pencereler, lambalar, farlar) + hafif hale
  ax.globalCompositeOperation='source-over'; ax.globalAlpha=Math.min(1,nk*1.3); ax.drawImage(E,0,0); /* hale: 4 kaydırılmış tam kopya yerine yarım çözünürlükte tek yumuşak parlama (daha ucuz, referanstaki ışıltıya yakın) */
  if(G.isTouch&&!PX.gpu){ ax.globalAlpha=1; ax.globalCompositeOperation='source-over'; return; } /* telefonda (ekran kartı yoksa) hale atlanır: yarım çözünürlük kopya + büyütme pahalı */
  var hw=Math.max(1,aw>>1), hh=Math.max(1,ah>>1); if(!HB||HB.width!==hw||HB.height!==hh){ if(PX.gpu){ if(HB) GL2D.free(HB); HB=GL2D.layer(hw,hh,true); } else HB=mkCanvas(hw,hh); hbx=HB.getContext('2d'); }
  hbx.globalCompositeOperation='copy'; hbx.imageSmoothingEnabled=true; hbx.drawImage(E,0,0,hw,hh); ax.imageSmoothingEnabled=true; ax.globalCompositeOperation='lighter'; ax.globalAlpha=0.8*nk; ax.drawImage(HB,0,0,aw,ah); ax.imageSmoothingEnabled=false;
  ax.globalAlpha=1; ax.globalCompositeOperation='source-over'; }
PX.month=undefined; PX.snowK=0; PX.snowFall=0;
})();


(function(){ var o=PX.renderWorld; PX.renderWorld=function(){ try{ return o.apply(this,arguments); }catch(e){ if(PX.gpu&&window.GL2D&&/gl2d\.js/.test(String(e&&e.stack))){ GL2D.fail(e); } throw e; } }; })();
