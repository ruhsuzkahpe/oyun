// hayvan.js — el çizimi kedi/köpek (4 çapraz yön × 4 yürüme karesi) ve güvercin/martı (yürüme + uçuş). PX.hayvanKare(ad,satır,kare)
(function(){ var G=window, PX=G.PX; if(!PX) return;
var M=null, I1=null, I2=null, ok=false, C={};
function img(s){ return new Promise(function(r){ var i=new Image(); i.onload=function(){ r(i); }; i.onerror=function(){ r(null); }; i.src=s; }); }
fetch('gorsel/hayvan.json').then(function(r){ return r.json(); }).then(function(m){ M=m; return Promise.all([img('gorsel/hayvan_1.png'),img('gorsel/hayvan_2.png')]); }).then(function(a){ I1=a[0]; I2=a[1]; ok=!!(M&&I1&&I2); }).catch(function(){});
function cut(I,r,row,k,mir){ var c=document.createElement('canvas'); c.width=r[2]; c.height=r[3]; var g=c.getContext('2d'); if(mir){ g.translate(r[2],0); g.scale(-1,1); } g.drawImage(I,r[0]+k*r[2],r[1]+row*r[3],r[2],r[3],0,0,r[2],r[3]); return c; }
PX.hayvanKare=function(n,row,k,mir){ if(!ok||!M[n]) return null; var key=n+row+'_'+k+(mir?'m':''), s=C[key]; if(s) return s; var a=M[n]['1'], b=M[n]['2'];
  s=C[key]={c:cut(I1,a,row,k,mir),c2:cut(I2,b,row,k,mir)}; return s; };
PX.hayvanAd=function(a){ var c=(a.col||'').toLowerCase();
  if(a.kind==='cat') return (c==='#2c2c2c')?'kedi_siyah':(c==='#7f8c8d'||c==='#f5f5f5')?'kedi_alaca':'kedi_sari';
  if(a.kind==='dog') return (c==='#e8d8b8'||c==='#f5f5f5'||a.small)?'kopek_beyaz':'kopek_kahve';
  if(a.kind==='pigeon'){ if(a._mt===undefined) a._mt=Math.random()<0.25; return a._mt?'marti':'guvercin'; } return null; };
})();
