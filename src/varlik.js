// varlik.js — ortak çizim (varlık) yükleyicisi. Bütün el çizimi atlaslar aynı biçimde: gorsel/<grup>.png + gorsel/<grup>.json  {ad:[x,y,w,h]}
// Kullanım: VARLIK.ciz(ctx,'telefon','app_harita',x,y,w,h)  ·  VARLIK.nine(ctx,'ui','kare',x,y,w,h,kaynakKenar,hedefKenar)
// Kural: çizim yoksa kodla uydurma yok. Grup yüklendiyse ve ad yoksa konsola [VARLIK EKSİK] grup/ad yazılır, yerine pembe kare konur.
(function(){
var G=window;
// yüklenecek gruplar (dosyası olanlar). portre: çizimleri gelince buraya 1 yazılacak (ad biçimi <karakter>_<ifade>: notr, konusuyor, kizgin, gulumsuyor)
var GRUPLAR={ui:1, telefon:1, civil:1, emlak:1, yemek:1, radyo:1, portre:0};
var V={}, D={}, uyar={};
function yukle(g){ if(V[g]) return V[g].p; if(!GRUPLAR[g]){ V[g]={hazir:false,yok:true,p:Promise.resolve(false)}; return V[g].p; }
  var o=V[g]={hazir:false,m:null,i:null};
  o.p=fetch('gorsel/'+g+'.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(m){ return new Promise(function(res){ var im=new Image(); im.onload=function(){ o.m=m; o.i=im; o.hazir=true; res(true); }; im.onerror=function(){ console.warn('[VARLIK EKSİK] '+g+'.png yüklenemedi'); o.yok=true; res(false); }; im.src='gorsel/'+g+'.png'; }); })
    .catch(function(e){ console.warn('[VARLIK EKSİK] '+g+'.json yüklenemedi'); o.yok=true; return false; });
  return o.p; }
function al(g,ad){ var o=V[g]; if(!o){ yukle(g); return null; } if(!o.hazir) return null; var r=o.m[ad]; return r?{i:o.i,r:r}:null; }
function eksik(c,g,ad,x,y,w,h){ var k=g+'/'+ad; if(!uyar[k]){ uyar[k]=1; console.warn('[VARLIK EKSİK] '+k); (G.VARLIK_EKSIK=G.VARLIK_EKSIK||[]).push(k); }
  if(c&&w>0&&h>0){ c.save(); c.fillStyle='#ff2bd6'; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); c.strokeStyle='#2a1e2a'; c.lineWidth=1; c.strokeRect(Math.round(x)+0.5,Math.round(y)+0.5,Math.round(w)-1,Math.round(h)-1); c.restore(); } }
// grup hazır mı? (yükleniyorsa false; eksik sayılmaz)
function hazir(g){ var o=V[g]; if(!o){ yukle(g); return false; } return !!o.hazir; }
function ciz(c,g,ad,x,y,w,h,opt){ var o=V[g]; if(!o){ yukle(g); return false; } if(!o.hazir){ if(o.yok) eksik(c,g,ad,x,y,w==null?16:w,h==null?16:h); return false; }
  var r=o.m[ad]; if(!r){ eksik(c,g,ad,x,y,w==null?16:w,h==null?(w==null?16:w):h); return false; }
  if(w==null){ w=r[2]; h=r[3]; } else if(h==null) h=w*r[3]/r[2];
  var sm=c.imageSmoothingEnabled; c.imageSmoothingEnabled=!!(opt&&opt.yumusak); c.drawImage(o.i,r[0],r[1],r[2],r[3],Math.round(x),Math.round(y),Math.round(w),Math.round(h)); c.imageSmoothingEnabled=sm; return true; }
// sığdır: kutuya oranı bozmadan ortala
function sigdir(c,g,ad,x,y,w,h,kapla){ var a=al(g,ad); if(!a) return ciz(c,g,ad,x,y,w,h); var r=a.r, s=kapla?Math.max(w/r[2],h/r[3]):Math.min(w/r[2],h/r[3]), dw=r[2]*s, dh=r[3]*s;
  if(kapla){ c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); } var ok=ciz(c,g,ad,x+(w-dw)/2,y+(h-dh)/2,dw,dh); if(kapla) c.restore(); return ok; }
// 9 dilim: sb = kaynakta köşe kalınlığı, db = hedefte köşe kalınlığı
function nine(c,g,ad,x,y,w,h,sb,db,ortaYok){ var a=al(g,ad); if(!a){ if(V[g]&&V[g].hazir) eksik(c,g,ad,x,y,w,h); return false; }
  var I=a.i, r=a.r, sx=r[0], sy=r[1], sw=r[2], sh=r[3], mw=sw-sb*2, mh=sh-sb*2; x=Math.round(x); y=Math.round(y); w=Math.round(w); h=Math.round(h); db=Math.min(db,Math.floor(w/2),Math.floor(h/2)); var dw=w-db*2, dh=h-db*2;
  var sm=c.imageSmoothingEnabled; c.imageSmoothingEnabled=false;
  c.drawImage(I,sx,sy,sb,sb,x,y,db,db); c.drawImage(I,sx+sw-sb,sy,sb,sb,x+w-db,y,db,db); c.drawImage(I,sx,sy+sh-sb,sb,sb,x,y+h-db,db,db); c.drawImage(I,sx+sw-sb,sy+sh-sb,sb,sb,x+w-db,y+h-db,db,db);
  if(dw>0){ c.drawImage(I,sx+sb,sy,mw,sb,x+db,y,dw,db); c.drawImage(I,sx+sb,sy+sh-sb,mw,sb,x+db,y+h-db,dw,db); }
  if(dh>0){ c.drawImage(I,sx,sy+sb,sb,mh,x,y+db,db,dh); c.drawImage(I,sx+sw-sb,sy+sb,sb,mh,x+w-db,y+db,db,dh); }
  if(!ortaYok&&dw>0&&dh>0) c.drawImage(I,sx+sb,sy+sb,mw,mh,x+db,y+db,dw,dh); c.imageSmoothingEnabled=sm; return true; }
// portre: grup henüz yoksa false döner (çağıran eski portreyi çizer); grup gelince <karakter>_<ifade>, ifade yoksa _notr
function portre(c,kar,ifade,x,y,w,h){ if(!GRUPLAR.portre) return false; var ad=kar+'_'+(ifade||'notr'); if(!al('portre',ad)) ad=kar+'_notr'; return sigdir(c,'portre',ad,x,y,w,h); }
// DOM düğmeleri için: atlas parçasından resim adresi (önbellekli)
var URL_={}; function url(g,ad){ var k=g+'/'+ad; if(URL_[k]) return URL_[k]; var a=al(g,ad); if(!a) return null; var c=document.createElement('canvas'); c.width=a.r[2]; c.height=a.r[3]; c.getContext('2d').drawImage(a.i,a.r[0],a.r[1],a.r[2],a.r[3],0,0,a.r[2],a.r[3]); return URL_[k]=c.toDataURL(); }
G.VARLIK={url:url, yukle:yukle, hazir:hazir, al:al, ciz:ciz, sigdir:sigdir, nine:nine, portre:portre, eksik:function(g,ad){ eksik(null,g,ad); }, GRUPLAR:GRUPLAR};
// açılışta arka planda yükle (oyun beklemez): ui önce, kalanlar sırayla
var sira=Object.keys(GRUPLAR).filter(function(g){ return GRUPLAR[g]; }); (function sonraki(){ var g=sira.shift(); if(!g) return; yukle(g).then(function(){ setTimeout(sonraki,30); }); })();
})();
