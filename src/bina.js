// bina.js — el çizimi binalar (gorsel/bina_*.png): 2x2 karo tabanlı sıradan binalar bunlarla çizilir.
// Dükkânlı binalar: bakkal / kahve-berber / fırın; diğerleri: apartman (ara sıra diğerleri). Yarısı aynalanır (çeşitlilik).
// Gece: pencerelerin bir kısmı yanar (emissive katman). Yüklenemezse eski kodla çizilen bina kullanılır.
(function(){ var G=window, PX=G.PX; if(!PX) return;
var META=null, IM=[], EM=[], ready=false, CACHE={};
function img(s){ return new Promise(function(r){ var i=new Image(); i.onload=function(){ r(i); }; i.onerror=function(){ r(null); }; i.src=s; }); }
fetch('gorsel/bina.json').then(function(r){ return r.json(); }).then(function(m){ META=m; return Promise.all(m.map(function(_,k){ return Promise.all([img('gorsel/bina_'+k+'.png'),img('gorsel/bina_'+k+'_e.png')]).then(function(a){ IM[k]=a[0]; EM[k]=a[1]; }); })); })
  .then(function(){ ready=IM.length&&IM.every(function(x){ return !!x; }); }).catch(function(){});
function cv(i,mir){ var c=document.createElement('canvas'); c.width=i.width; c.height=i.height; var g=c.getContext('2d'); if(mir){ g.translate(c.width,0); g.scale(-1,1); } g.drawImage(i,0,0); return c; }
function pickIdx(b){ var s=(b.seed|0)+Math.round(b.x*7+b.y*3); if(b.name&&!/Apt\./.test(b.name)) return [0,1,2][((s%3)+3)%3]; return (s%5===0)?[0,1,2][(s>>2)%3]:3; }
PX.binaHD=function(b,night){ if(!ready||(G.settings&&settings.eskiBina)) return null; if(!G.T||b.w!==2*T||b.h!==2*T||(b.kind!=='tiled'&&b.kind!=='flat')) return null;
  var k=pickIdx(b), mir=((b.seed|0)>>1)&1, key=k+'|'+mir, e=CACHE[key];
  if(!e){ var M=META[k]; e=CACHE[key]={c:cv(IM[k],mir),e:cv(EM[k],mir),ox:mir?M.w-M.ox:M.ox,oy:M.oy}; }
  return night?e:{c:e.c,e:null,ox:e.ox,oy:e.oy}; };
})();
