// bina.js — el çizimi binalar.
// 1) gorsel/b2.webp: yeni el çizimi set (konutlar, dükkânlar, köşe dükkânlar, cami, hastane, karakol, hamam, stadyum, şantiye, depo, halı saha, saat kulesi, heykel...)
//    Her bina, ayak izinin elmas genişliğine göre ölçeklenir; HD katmanda (2x) telefonun kendi çözünürlüğünde çizilir.
//    Gece: sanatçının gece çiziminden çıkarılan yanan pencereler (b2_e.webp) HD ışık katmanına düşer.
// 2) gorsel/bina_*.png: ilk el çizimi 4 bina (2x2) — çeşitlilik için kullanılmaya devam eder.
(function(){ var G=window, PX=G.PX; if(!PX) return;
function img(s){ return new Promise(function(r){ var i=new Image(); i.onload=function(){ r(i); }; i.onerror=function(){ r(null); }; i.src=s; }); }
function mk(w,h){ var c=document.createElement('canvas'); c.width=Math.max(1,w); c.height=Math.max(1,h); return c; }
/* ---------- eski 4 bina ---------- */
var META=null, IM=[], EM=[], ready=false, CACHE={};
fetch('gorsel/bina.json').then(function(r){ return r.json(); }).then(function(m){ META=m; return Promise.all(m.map(function(_,k){ return Promise.all([img('gorsel/bina_'+k+'.png'),img('gorsel/bina_'+k+'_e.png')]).then(function(a){ IM[k]=a[0]; EM[k]=a[1]; }); })); })
  .then(function(){ ready=IM.length&&IM.every(function(x){ return !!x; }); }).catch(function(){});
function cv(i,mir){ var c=mk(i.width,i.height), g=c.getContext('2d'); if(mir){ g.translate(c.width,0); g.scale(-1,1); } g.drawImage(i,0,0); return c; }
function oldPick(b){ var s=(b.seed|0)+Math.round(b.x*7+b.y*3); if(b.name&&!/Apt\./.test(b.name)) return [0,1,2][((s%3)+3)%3]; return (s%5===0)?[0,1,2][(s>>2)%3]:3; }
function oldHD(b,night){ if(!ready) return null; var k=oldPick(b), mir=((b.seed|0)>>1)&1, key=k+'|'+mir, e=CACHE[key];
  if(!e){ var M=META[k]; e=CACHE[key]={c:cv(IM[k],mir),e:cv(EM[k],mir),ox:mir?M.w-M.ox:M.ox,oy:M.oy}; }
  return night?e:{c:e.c,e:null,ox:e.ox,oy:e.oy}; }
/* ---------- yeni set ---------- */
var B2=null, A2=null, E2=null, ok2=false, C2=new Map();
fetch('gorsel/b2.json').then(function(r){ return r.json(); }).then(function(m){ B2=m; return Promise.all([img('gorsel/b2.webp'),img('gorsel/b2_e.webp')]); })
  .then(function(a){ A2=a[0]; E2=a[1]; ok2=!!(A2&&B2); if(ok2&&PX.flushAll) try{ PX.flushAll(); }catch(e){} }).catch(function(){});
var KW=[[/Hamam/i,'hamam2'],[/Halı Saha/i,'halisaha'],[/İnternet/i,'netkafe'],[/Plakçı|Kitabevi|Kırtasiye|Gazete/i,'plakci'],
  [/Usta|Oto|Lastik|Sanayi|Torna|Hırdavat|Galeri|Garaj|Boya|Avcı|Yıkama|Tamir/i,'tamirci'],[/Balık/i,'balikci'],[/Spor Salonu/i,'spor'],[/Kulüp/i,'kulup'],
  [/Eczane/i,'eczane'],[/Kebap|Döner|Pide|Lokanta|Kebapçı/i,'kebap2'],[/Kahve|Çay|Kahvehane/i,'kahve2'],[/Pastane|Simit|Tatlı|Börek|Fırın/i,'firin'],
  [/Kuaför|Makas|Berber/i,'berber2'],[/Market|Bakkal|Manav|Gıda|Kuruyemiş|Çiçek|Pazar/i,'manav2'],[/Banka|Tapu|Emlak|Holding|Otel|Moda|Düğün|Müdürlüğü/i,'banka'],[/Depo/i,'depo']];
var KONUT=['pembe_apt2','krem_apt2','mavi_apt2','dukkanli_apt','pembe_apt2','krem_apt2','mavi_apt2','konak','mavi_apt2','pembe_apt2','krem_apt2','kosk'];
function seedOf(b){ var s=((b.seed|0)*2654435761+Math.round(b.x*7+b.y*13))>>>0; return s; }
function pick(b){ var k=b.kind;
  if(k==='mosque') return 'cami2'; if(k==='police') return 'karakol2'; if(k==='hospital') return 'hastane2'; if(k==='stadium') return 'stadyum'; if(k==='insaat') return 'santiye';
  if(k==='containers') return 'depo'; if(k==='bazaar') return 'carsi'; if(k==='fountain') return (seedOf(b)&1)?'saatkulesi':'heykel';
  if(k!=='tiled'&&k!=='flat') return null;
  var n=b.name||''; if(n&&!/Apt\./.test(n)){ for(var i=0;i<KW.length;i++) if(KW[i][0].test(n)) return KW[i][1]; var sh=['manav2','kahve2','firin','berber2','banka','kebap2','bakkal']; return sh[seedOf(b)%sh.length]; }
  var s=seedOf(b); if(b.w===2*G.T&&b.h===2*G.T){ if(s%11===0) return 'veteriner'; if(s%4===0) return '_old'; }
  return KONUT[s%KONUT.length]; }
function region(nm){ var it=B2&&B2.items[nm]; return it&&it.r['192_2']; }
function thresh(c){ var g=c.getContext('2d'), d=g.getImageData(0,0,c.width,c.height), p=d.data; for(var i=3;i<p.length;i+=4) p[i]=p[i]>110?255:0; g.putImageData(d,0,0); return c; }
var ISO={netkafe:1,plakci:1,tamirci:1,balikci:1,spor:1,kulup:1,veteriner:1,saatkulesi:1,fener:1,heykel:1,halisaha:1,pembe_apt2:1,krem_apt2:1,mavi_apt2:1,manav2:1,berber2:1,kebap2:1,kahve2:1,hastane2:1,karakol2:1,cami2:1,hamam2:1,carsi:1};
/* önden çizilmiş (cepheli) binalar: tabanı yatay olduğu için elmas ayak izine oturtulurken biraz daraltılıp yukarı alınır
   → çizimin duvarı, yürünebilen kaldırıma taşmaz (binanın "içinden geçiyormuş" gibi görünmez) */
function build(nm,b){ var r=region(nm); if(!r) return null; var S=PX.S||0.5, it=B2.items[nm], wW=b.w, wH=b.h, fr=ISO[nm]?1:0.9, tw=(wW+wH)*S*fr, k=tw*2/(r[2]-2);
  var fw=wW/(wW+wH), mir=(it.f-0.5)*(fw-0.5)<0; if(Math.abs(fw-0.5)<0.01&&/apt|kosk|konak/.test(nm)) mir=!!(seedOf(b)&2);
  var W2=Math.round(r[2]*k), H2=Math.round(r[3]*k), c2=mk(W2,H2), g=c2.getContext('2d');
  g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; if(mir){ g.translate(W2,0); g.scale(-1,1); }
  g.drawImage(A2,r[0],r[1],r[2],r[3],0,0,W2,H2);
  var c1=mk(Math.ceil(W2/2),Math.ceil(H2/2)), g1=c1.getContext('2d'); g1.imageSmoothingEnabled=true; g1.imageSmoothingQuality='high'; g1.drawImage(c2,0,0,c1.width,c1.height);
  var L2=1*k-(1-fr)*(wW+wH)*S, d1=((wW+wH)*S/2-Math.max(wW,wH)*S/2)*2, raise=ISO[nm]?0:Math.round(d1*0.55), bot2=r[5]*k, ox2=Math.round(L2+wH*S*2), oy2=Math.round(bot2-(wW+wH)*S+raise);
  return {c:c1,e:null,c2:c2,e2:null,ox:Math.round(ox2/2),oy:Math.round(oy2/2),ox2:ox2,oy2:oy2,hd:nm,_r:r,_k:k,_m:mir}; }
function emis(s){ if(s.e2||!E2) return; var W2=s.c2.width, H2=s.c2.height, r=s._r, e2=mk(W2,H2), ge=e2.getContext('2d'); ge.imageSmoothingEnabled=true; ge.imageSmoothingQuality='high'; if(s._m){ ge.translate(W2,0); ge.scale(-1,1); }
  ge.drawImage(E2,r[0],r[1],r[2],r[3],0,0,W2,H2); var e1=mk(s.c.width,s.c.height), h1=e1.getContext('2d'); h1.imageSmoothingEnabled=true; h1.drawImage(e2,0,0,e1.width,e1.height); s.e2=e2; s.e=e1; }
function free(s){ [s.c,s.c2,s.e,s.e2].forEach(function(c){ if(c){ if(c._tc){ c._tc.width=0; c._tc=null; } c.width=0; c.height=0; } }); }
PX.binaHD=function(b,night){ if(!G.T) return null;
  if(ok2){ var nm=b._b2||(b._b2=pick(b)||'-'); if(nm!=='-'&&nm!=='_old'){ var key=nm+'|'+b.w+'|'+b.h+'|'+(seedOf(b)&2), s=C2.get(key); if(s){ C2.delete(key); C2.set(key,s); } else { s=build(nm,b); if(s){ C2.set(key,s); if(C2.size>150){ var k0=C2.keys().next().value, o0=C2.get(k0); C2.delete(k0); setTimeout(function(){ free(o0); },3000); } } }
      if(s&&night) emis(s);
      if(s) return night?s:(s.day||(s.day={c:s.c,e:null,c2:s.c2,e2:null,ox:s.ox,oy:s.oy,ox2:s.ox2,oy2:s.oy2,hd:s.hd})); } }
  if(b.w!==2*G.T||b.h!==2*G.T||(b.kind!=='tiled'&&b.kind!=='flat')) return null; return oldHD(b,night); };
/* ön hazırlık: oyuncunun çevresindeki binaların çizimleri boşta yavaş yavaş hazırlanır (yürürken takılma olmasın) */
if(G.updHooks) updHooks.push(function(){ if(!ok2||!G.buildings||!G.pl) return; var n=0, t0=performance.now(); for(var i=0;i<buildings.length&&n<3&&performance.now()-t0<4;i++){ var b=buildings[i]; if(Math.abs(b.x-pl.x)>1400||Math.abs(b.y-pl.y)>1400) continue; var nm=b._b2||(b._b2=pick(b)||'-'); if(nm==='-'||nm==='_old') continue; var key=nm+'|'+b.w+'|'+b.h+'|'+(seedOf(b)&2); if(C2.has(key)) continue; var s=build(nm,b); if(s){ C2.set(key,s); n++; } } });
G.binaHD={ ok:function(){ return ok2; }, dbg:function(){ var m={}; (G.buildings||[]).forEach(function(b){ var n=b._b2||'?'; m[n]=(m[n]||0)+1; }); return {ok:ok2,cache:C2.size,use:m}; } };
})();
