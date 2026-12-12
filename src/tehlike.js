// tehlike.js — tehlike bölgeleri: şehir her köşesinde tehlikeli değil. Sanayi, Eski Liman, Değirmenbahçe (özellikle gece ve
// düşman çetenin bölgesinde) gerçekten tehlikeli; merkez ve yerleşim mahalleleri sakin.
// Etkisi: sokak olayları (kapkaç, kavga, taraftar, hırsız), rastgele saldırganlar ve gece köpekleri bölgeye göre ayarlanır.
// Tehlikeli bölgeye girince ekranda uyarı + kenarlarda hafif kırmızılık; çıkınca "sakin bölge" bildirimi.
(function(){ var G=window;
var DZ={'Sanayi':0.9,'Eski Liman':0.7,'Değirmenbahçe':0.55,'Eski Çarşı':0.3,'Yenişehir':0.15,'Sahil Mahallesi':0.12,'Merkez Mahallesi':0.1,'Yeşiltepe':0.08,'Çınaraltı':0.1};
var NOT={'Sanayi':'Kaçak garajlar, sokak yarışları, karanlık işler. Gece yalnız dolaşma.','Eski Liman':'Liman Tayfası\'nın bölgesi. Kaçakçılık ve gece pusuları.','Değirmenbahçe':'Çarşı Kartalları sokakları tutuyor. Kapkaç sık olur.'};
G.tehlikeAt=function(x,y){ var d=G.districtAt?districtAt(x,y):'', v=DZ[d]!=null?DZ[d]:0.2, h=G.gameHour?gameHour():12;
  if(h>=22||h<5) v+=0.2; try{ var g=G.turf&&turf[d]; if(g&&G.gangRel&&gangRel[g]<-20) v+=0.25; }catch(e){} return Math.max(0,Math.min(1,v)); };
/* sokak olayları: tehlikeli bölgede kavga/kapkaç/taraftar/hırsız; sakin bölgede düğün, müzisyen, seçim standı gibi olaylar ağır basar ve olaylar daha seyrek */
var HOS={kapkac:1,kavga:1,taraftar:1,simitHirsizi:1};
G.onBoot&&onBoot.push(function(){ var o=G.startStreetEvent; if(!o||o._tz||!G.EVENT_DEFS) return;
  G.startStreetEvent=function(kind){ if(kind) return o.apply(this,arguments); var dz=tehlikeAt(pl.x,pl.y), k, D;
    for(k in EVENT_DEFS){ D=EVENT_DEFS[k]; if(D._w0==null) D._w0=D.w; D.w=D._w0*(HOS[k]?(0.08+1.7*dz):(1.3-0.6*dz)); }
    var r=null; try{ r=o.apply(this,arguments); } finally{ for(k in EVENT_DEFS){ D=EVENT_DEFS[k]; if(D._w0!=null) D.w=D._w0; } }
    if(dz<0.3&&G.evT!==undefined) evT+=20+Math.random()*25; return r; };
  G.startStreetEvent._tz=1; });
/* bölge geçişi: uyarı bandı + kenar kızıllığı */
var cur=null, curD=0, B=null, VG=null, VK='', T0=0;
updHooks.push(function(){ var now=performance.now(); if(now-T0<700||!G.started||G.__inInterior||pl.dead) return; T0=now;
  var d=G.districtAt?districtAt(pl.x,pl.y):'', z=tehlikeAt(pl.x,pl.y);
  if(d!==cur){ var was=curD; cur=d; curD=z;
    if(z>=0.55&&was<0.55) B={t:now,d:d,z:z,n:NOT[d]||'Burada işler sert. Gözünü dört aç.'};
    else if(z<0.4&&was>=0.55&&G.toast) toast('😮‍💨 Daha sakin bir bölgeye geçtin: '+d,2.4); }
  else curD=z; });
function vign(w,h){ var k=w+'x'+h; if(VG&&VK===k) return VG; VK=k; VG=document.createElement('canvas'); VG.width=Math.max(2,Math.round(w/4)); VG.height=Math.max(2,Math.round(h/4)); var g=VG.getContext('2d'), cw=VG.width, ch=VG.height;
  var gr=g.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*0.35,cw/2,ch/2,Math.max(cw,ch)*0.62); gr.addColorStop(0,'rgba(120,0,0,0)'); gr.addColorStop(1,'rgba(150,10,10,0.55)'); g.fillStyle=gr; g.fillRect(0,0,cw,ch); return VG; }
(G.topHudHooks||[]).push(function(){ if(!G.started||G.__inInterior||pl.dead||G.menuUI) return; var RS=G.RS||1;
  if(curD>=0.55){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=0.22+0.08*Math.sin((G.time||0)*1.6); ctx.imageSmoothingEnabled=true; ctx.drawImage(vign(cv.width,cv.height),0,0,cv.width,cv.height); ctx.restore(); }
  if(!B) return; var a=(performance.now()-B.t)/1000-1.8; /* mahalle adı yazısı geçtikten sonra */ if(a<0) return; if(a>4.2){ B=null; return; } var al=Math.min(1,a/0.3,(4.2-a)/0.6);
  ctx.save(); ctx.setTransform(RS,0,0,RS,0,0); ctx.globalAlpha=al; var bw=Math.min(W-24,460), bx=(W-bw)/2, by=Math.round(H*0.24), bh=62;
  ctx.fillStyle='rgba(20,4,6,.88)'; ctx.fillRect(bx,by,bw,bh); ctx.fillStyle='#d7262e'; ctx.fillRect(bx,by,bw,3); ctx.fillRect(bx,by+bh-3,bw,3);
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#ff5a5f'; ctx.font='bold 17px "Pixelify Sans",system-ui,sans-serif'; ctx.fillText('⚠ TEHLİKELİ BÖLGE · '+B.d.toLocaleUpperCase('tr-TR'),W/2,by+20);
  ctx.fillStyle='#f3dede'; ctx.font='12px "Pixelify Sans",system-ui,sans-serif'; ctx.fillText(B.n,W/2,by+43); ctx.restore(); });
G.tehlikeDbg={cur:function(){ return [cur,curD]; }};
})();
