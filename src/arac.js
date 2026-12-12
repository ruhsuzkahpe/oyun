// arac.js — Hazır çizilmiş araçlar (gorsel/arac_*.png, 8 yön): taksi, polis, dolmuş/minibüs, otobüs, kamyonet, ambulans, hatchback/araba, şahin, traktör, motor.
// PX.vehSprite'ı sarar: hazır çizim varsa onu döner, yoksa (ya da yüklenemezse) eski koddan çizilen araç kullanılır.
// Gece: arka stoplar ve sinyaller emissive katmana düşer. Hurda araç: kararmış kopya. "araba" tipi oyundaki rengine boyanır.
(function(){ var G=window, PX=G.PX; if(!PX||!PX.vehSprite) return;
var META=null, IMG={}, ready=false, old=PX.vehSprite, CACHE=new Map(), META2=null, IMG2={};
function img(src){ return new Promise(function(res){ var i=new Image(); i.onload=function(){ res(i); }; i.onerror=function(){ res(null); }; i.src=src; }); }
function norm(m){ for(var t in m) if(!Array.isArray(m[t])) m[t]=[m[t]]; return m; }
function sheets(m){ var sh={}; for(var t in m) m[t].forEach(function(x){ sh[x.s]=1; }); return Object.keys(sh); }
fetch('gorsel/arac.json').then(function(r){ return r.json(); }).then(function(m){ META=norm(m);
  return Promise.all(sheets(m).map(function(s){ return img('gorsel/arac_'+s+'.png').then(function(i){ if(i) IMG[s]=i; }); })); }).then(function(){ ready=true; }).catch(function(){});
fetch('gorsel/arac2.json').then(function(r){ return r.json(); }).then(function(m){ norm(m);
  return Promise.all(sheets(m).map(function(s){ return img('gorsel/arac2_'+s+'.png').then(function(i){ if(i) IMG2[s]=i; }); })).then(function(){ META2=m; }); }).catch(function(){});
/* hazır çizimi olan araçlar artık daha büyük: fizik boyutu da büyür (çizimle çarpışma uyuşsun) */
var BIG={taksi:1.25,araba:1.25,dolmus:1.2,minibus:1.2,polis:1.25,otobus:1.12,kamyonet:1.2,ambulans:1.2,hatch:1.25,sahan:1.25,traktor:1.2,motor:1.2,spor:1.2,suv:1.2,super:1.2,klasik:1.22,jetski:1.15,tekne:1.1,sahilg:1.1};
function grow(){ if(!G.VT||VT.__big) return; for(var t in BIG) if(VT[t]){ VT[t].L=Math.round(VT[t].L*BIG[t]); VT[t].W=Math.round(VT[t].W*BIG[t]); } VT.__big=1; }
if(G.onBoot) onBoot.push(grow);
function rgb(h){ if(!h||h[0]!=='#') return null; if(h.length===4) h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]; var n=parseInt(h.slice(1,7),16); return [n>>16&255,n>>8&255,n&255]; }
/* 8 yön: ekran açısına en yakın görünüm (izometrik çaprazlar ±26.6°) */
var VA=[0,0.4636,Math.PI/2,Math.PI-0.4636,Math.PI,-Math.PI+0.4636,-Math.PI/2,-0.4636];
function viewOf(a){ var sa=G.isoAng?isoAng(a):a, best=0, bd=9; for(var i=0;i<8;i++){ var d=Math.abs(Math.atan2(Math.sin(sa-VA[i]),Math.cos(sa-VA[i]))); if(d<bd){ bd=d; best=i; } } return best; }
function build(m,d,col,dead,I,alt){ var F=(alt&&m.a?m.a:m.f)[d], c=document.createElement('canvas'); c.width=F.w; c.height=F.h; var g=c.getContext('2d'); g.drawImage(I,F.x,F.y,F.w,F.h,0,0,F.w,F.h);
  var D=g.getImageData(0,0,F.w,F.h), p=D.data, e=document.createElement('canvas'); e.width=F.w; e.height=F.h; var eg=e.getContext('2d'), E=eg.createImageData(F.w,F.h), q=E.data, tc=(m.rc||m.rh)?rgb(col):null, any=false;
  for(var i=0,n=0;i<p.length;i+=4,n++){ if(!p[i+3]) continue; var r=p[i], gg=p[i+1], b=p[i+2], y=(n/F.w)|0;
    if(tc&&m.rh&&b>r+45&&b>gg+30){ var f2=(0.3*r+0.59*gg+0.11*b)/62; p[i]=Math.min(255,tc[0]*f2); p[i+1]=Math.min(255,tc[1]*f2); p[i+2]=Math.min(255,tc[2]*f2); r=-1; }
    else if(tc&&m.rc&&r>gg+45&&r>b+45&&r>90){ var f=(0.3*r+0.59*gg+0.11*b)/95; p[i]=Math.min(255,tc[0]*f); p[i+1]=Math.min(255,tc[1]*f); p[i+2]=Math.min(255,tc[2]*f); r=-1; }
    if(r>=0&&y>F.h*0.35&&((r>175&&gg<85&&b<85)||(r>215&&gg>110&&gg<200&&b<90))){ q[i]=r; q[i+1]=gg; q[i+2]=b; q[i+3]=255; any=true; }
    if(r>=0&&m.sir&&y<F.h*0.5&&b>170&&r<120&&gg<175){ q[i]=r; q[i+1]=gg; q[i+2]=b; q[i+3]=255; any=true; }
    if(dead){ var l=(p[i]*0.3+p[i+1]*0.59+p[i+2]*0.11)*0.38; p[i]=l+8; p[i+1]=l+4; p[i+2]=l; } }
  g.putImageData(D,0,0); if(any&&!dead) eg.putImageData(E,0,0);
  return {c:c,e:e,ox:F.ox,oy:F.oy,hd:true}; }
function hsh(v){ return ((v.id||0.37)*7919)%1; }
function pickVar(L,v){ if(L.length===1) return L[0]; var c=(v.color||'').toLowerCase(), m=L.filter(function(x){ return x.col&&x.col.indexOf(c)>=0; });
  if(!m.length) m=L.filter(function(x){ return !x.col; }); if(!m.length) m=L; return m[Math.floor(hsh(v)*m.length)%m.length]; }
function sirenOn(v){ return (v.type==='polis'||v.type==='ambulans')&&!v.dead&&(v.mode==='chase'||v.siren||(v.driver==='player'&&G.heat>0)); }
PX.vehSprite=function(v){ var ty=v.classic?'klasik':v.type; if(ty==='kamyonet'&&META&&META.sucu&&hsh(v)<0.25) ty='sucu';
  if(ty==='motor'&&v.driver&&META&&META.motorcu) ty='motorcu'; /* sürücülü motor: el çizimi motorcu (8 yön) */
  var L=ready&&META&&META[ty]; if(!L||!L.length||(G.settings&&settings.eskiArac)||(ty==='motor'&&v.driver)) return old(v);
  var m=pickVar(L,v); if(!IMG[m.s]) return old(v);
  var dead=v.dead||v.burnt||(v.hp!==undefined&&v.hp<=0), d=viewOf(v.a||0), alt=!!(m.a&&sirenOn(v)&&((G.time||0)*5|0)%2), k=m.s+'|'+((m.rc||m.rh)?v.color:'')+'|'+(dead?1:0)+'|'+d+(alt?'a':''), s=CACHE.get(k);
  if(!s){ s=build(m,d,v.color,dead,IMG[m.s],alt); var L2=META2&&META2[ty], m2=L2&&L2.filter(function(x){ return x.s===m.s; })[0]; if(m2&&IMG2[m2.s]){ var h=build(m2,d,v.color,dead,IMG2[m2.s],alt); s.c2=h.c; s.e2=h.e; s.ox2=h.ox; s.oy2=h.oy; } CACHE.set(k,s); if(CACHE.size>400) CACHE.delete(CACHE.keys().next().value); } return s; };
/* özel çizimler: helikopter (pervane 2 kare) ve vapur — dış dosyalar kullanır */
PX.aracOzel=function(name,ang,alt){ var L=ready&&META&&META[name]; if(!L||!L[0]||!IMG[L[0].s]||(G.settings&&settings.eskiArac)) return null; var m=L[0], d=viewOf(ang||0), k=name+'|'+d+(alt?'a':''), s=CACHE.get(k);
  if(!s){ s=build(m,d,null,false,IMG[m.s],alt); var L2=META2&&META2[name]; if(L2&&L2[0]&&IMG2[L2[0].s]){ var h=build(L2[0],d,null,false,IMG2[L2[0].s],alt); s.c2=h.c; s.e2=h.e; s.ox2=h.ox; s.oy2=h.oy; } CACHE.set(k,s); } return s; };
G.aracHD={ ok:function(){ return ready; }, dbg:function(){ return {ready:ready,types:META?Object.keys(META):[],vars:META?Object.keys(META).map(function(t){ return t+':'+META[t].length; }):[],cache:CACHE.size}; } };
})();
