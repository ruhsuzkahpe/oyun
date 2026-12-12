// arac.js — Hazır çizilmiş araçlar (gorsel/arac_*.png, 8 yön): taksi, polis, dolmuş/minibüs, otobüs, kamyonet, ambulans, hatchback/araba, şahin, traktör, motor.
// PX.vehSprite'ı sarar: hazır çizim varsa onu döner, yoksa (ya da yüklenemezse) eski koddan çizilen araç kullanılır.
// Gece: arka stoplar ve sinyaller emissive katmana düşer. Hurda araç: kararmış kopya. "araba" tipi oyundaki rengine boyanır.
(function(){ var G=window, PX=G.PX; if(!PX||!PX.vehSprite) return;
var META=null, IMG={}, ready=false, old=PX.vehSprite, CACHE=new Map(), META2=null, IMG2={};
function img(src){ return new Promise(function(res){ var i=new Image(); i.onload=function(){ res(i); }; i.onerror=function(){ res(null); }; i.src=src; }); }
fetch('gorsel/arac.json').then(function(r){ return r.json(); }).then(function(m){ META=m; var sh={}; for(var t in m) sh[m[t].s]=1;
  return Promise.all(Object.keys(sh).map(function(s){ return img('gorsel/arac_'+s+'.png').then(function(i){ if(i) IMG[s]=i; }); })); }).then(function(){ ready=true; }).catch(function(){});
fetch('gorsel/arac2.json').then(function(r){ return r.json(); }).then(function(m){ var sh={}; for(var t in m) sh[m[t].s]=1;
  return Promise.all(Object.keys(sh).map(function(s){ return img('gorsel/arac2_'+s+'.png').then(function(i){ if(i) IMG2[s]=i; }); })).then(function(){ META2=m; }); }).catch(function(){});
/* hazır çizimi olan araçlar artık daha büyük: fizik boyutu da büyür (çizimle çarpışma uyuşsun) */
var BIG={taksi:1.25,araba:1.25,dolmus:1.2,minibus:1.2,polis:1.25,otobus:1.12,kamyonet:1.2,ambulans:1.2,hatch:1.25,sahan:1.25,traktor:1.2,motor:1.2};
function grow(){ if(!G.VT||VT.__big) return; for(var t in BIG) if(VT[t]){ VT[t].L=Math.round(VT[t].L*BIG[t]); VT[t].W=Math.round(VT[t].W*BIG[t]); } VT.__big=1; }
if(G.onBoot) onBoot.push(grow);
function rgb(h){ if(!h||h[0]!=='#') return null; if(h.length===4) h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]; var n=parseInt(h.slice(1,7),16); return [n>>16&255,n>>8&255,n&255]; }
/* 8 yön: ekran açısına en yakın görünüm (izometrik çaprazlar ±26.6°) */
var VA=[0,0.4636,Math.PI/2,Math.PI-0.4636,Math.PI,-Math.PI+0.4636,-Math.PI/2,-0.4636];
function viewOf(a){ var sa=G.isoAng?isoAng(a):a, best=0, bd=9; for(var i=0;i<8;i++){ var d=Math.abs(Math.atan2(Math.sin(sa-VA[i]),Math.cos(sa-VA[i]))); if(d<bd){ bd=d; best=i; } } return best; }
function build(m,d,col,dead,I){ var F=m.f[d], c=document.createElement('canvas'); c.width=F.w; c.height=F.h; var g=c.getContext('2d'); g.drawImage(I,F.x,F.y,F.w,F.h,0,0,F.w,F.h);
  var D=g.getImageData(0,0,F.w,F.h), p=D.data, e=document.createElement('canvas'); e.width=F.w; e.height=F.h; var eg=e.getContext('2d'), E=eg.createImageData(F.w,F.h), q=E.data, tc=m.rc?rgb(col):null, any=false;
  for(var i=0,n=0;i<p.length;i+=4,n++){ if(!p[i+3]) continue; var r=p[i], gg=p[i+1], b=p[i+2], y=(n/F.w)|0;
    if(tc&&r>gg+45&&r>b+45&&r>90){ var f=(0.3*r+0.59*gg+0.11*b)/95; p[i]=Math.min(255,tc[0]*f); p[i+1]=Math.min(255,tc[1]*f); p[i+2]=Math.min(255,tc[2]*f); r=-1; }
    if(r>=0&&y>F.h*0.35&&((r>175&&gg<85&&b<85)||(r>215&&gg>110&&gg<200&&b<90))){ q[i]=r; q[i+1]=gg; q[i+2]=b; q[i+3]=255; any=true; }
    if(dead){ var l=(p[i]*0.3+p[i+1]*0.59+p[i+2]*0.11)*0.38; p[i]=l+8; p[i+1]=l+4; p[i+2]=l; } }
  g.putImageData(D,0,0); if(any&&!dead) eg.putImageData(E,0,0);
  return {c:c,e:e,ox:F.ox,oy:F.oy,hd:true}; }
PX.vehSprite=function(v){ var ty=v.type; if(ty==='kamyonet'&&META&&META.sucu&&(((v.id||0)*997)%1)<0.3) ty='sucu'; var m=ready&&META&&META[ty]; if(!m||!IMG[m.s]||(G.settings&&settings.eskiArac)||(v.type==='motor'&&v.driver)) return old(v);
  var dead=v.dead||v.burnt||(v.hp!==undefined&&v.hp<=0), d=viewOf(v.a||0), k=ty+'|'+(m.rc?v.color:'')+'|'+(dead?1:0)+'|'+d, s=CACHE.get(k);
  if(!s){ s=build(m,d,v.color,dead,IMG[m.s]); var m2=META2&&META2[ty]; if(m2&&IMG2[m2.s]){ var h=build(m2,d,v.color,dead,IMG2[m2.s]); s.c2=h.c; s.e2=h.e; s.ox2=h.ox; s.oy2=h.oy; } CACHE.set(k,s); if(CACHE.size>300) CACHE.delete(CACHE.keys().next().value); } return s; };
G.aracHD={ ok:function(){ return ready; }, dbg:function(){ return {ready:ready,types:META?Object.keys(META):[],cache:CACHE.size}; } };
})();
