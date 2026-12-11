'use strict';
// ===================== insaat.js — şantiye yaşamı + "İnşaat izle" ekranı (amcalar, çay, hızlandırılmış zaman). İlerleme gerçek saate bağlı; oyun kapalıyken de sürer =====================
(function(){ var G=window;
var SITE=null, KEY='ys_insaat', ST={prog:0.35,t:Date.now()}; try{ var o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o&&typeof o.prog==='number') ST=o; }catch(e){}
var RATE=1/(36*3600); // gerçek zamanda ~36 saatte biter
function persist(){ try{ localStorage.setItem(KEY,JSON.stringify(ST)); }catch(e){} }
function floorsOf(p){ return Math.max(1,Math.round(1+p*4)); }
var WATCH=null, lastF=-1, finishedNow=false;
onBoot.push(function(){ SITE=buildings.filter(function(b){ return b.kind==='insaat'; })[0]; if(!SITE) return;
  var off=Math.max(0,(Date.now()-(ST.t||Date.now()))/1000); var before=ST.prog; ST.prog=Math.min(1,ST.prog+off*RATE); ST.t=Date.now(); persist(); SITE.prog=ST.prog; lastF=floorsOf(ST.prog);
  if(ST.prog-before>0.02) G.insaatOffline={from:before,to:ST.prog}; // "Sen yokken" özeti için
  G.insaatDbg={ST:ST,SITE:SITE,watch:function(){ startWatch(); }}; });
function setProg(p){ ST.prog=Math.max(0,Math.min(1,p)); SITE.prog=ST.prog; var f=floorsOf(ST.prog)+(ST.prog>=1?10:0); if(f!==lastF){ lastF=f; SITE._pxs=null; if(ST.prog>=1&&!ST.done){ ST.done=1; SITE.name='Yeditepe Kültür Merkezi'; if(G.civilPost) civilPost('Haber7','Kültür Merkezi bitti! Amcalar "biz demiştik" diyor, müteahhit "biz yaptık" diyor.'); if(G.notify) notify('Haber7','Yeditepe Kültür Merkezi açıldı. İnşaat izleyen amcalara teşekkür plaketi verildi.','#e74c3c'); } } }
// işçiler (şantiyede, iskele ve döşemede dolaşan) — piksel üst katman
var WK=[]; for(var i=0;i<5;i++) WK.push({rx:10+i*8,ry:20+(i%2)*14,ph:Math.random()*10,vest:i%2?'#f39c12':'#e8e04a'});
function drawWorkers(vis){ if(!SITE||!(G.PX&&PX.isOn)||ST.prog>=1) return; if(!vis(SITE.x,SITE.y,SITE.w,SITE.h)) return; var t=G.time||0, fl=floorsOf(ST.prog), zTop=(fl-1)*12+2, sp=WATCH?3:1;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  for(var i=0;i<WK.length;i++){ var w=WK[i], k=(t*0.25*sp+w.ph)%2, f=k<1?k:2-k, rx=8+f*40, ry=w.ry+(i===4?16:0), z=i<3?zTop:0; if(i>=3){ rx=30+f*36; ry=60+(i-3)*8; }
    var wx=SITE.x+rx/PX.S, wy=SITE.y+ry/PX.S, u=PX.ax(wx,wy), v=PX.ay(wx,wy)-z, st=Math.floor(t*6*sp+i)%2;
    ctx.fillStyle='#2b2e36'; ctx.fillRect(u-1,v-2,1,2+st); ctx.fillRect(u+1,v-2,1,3-st); ctx.fillStyle=w.vest; ctx.fillRect(u-2,v-6,5,4); ctx.fillStyle='#e0ac85'; ctx.fillRect(u-1,v-8,3,2); ctx.fillStyle='#f2c230'; ctx.fillRect(u-2,v-10,5,2);
    if(i===1&&Math.floor(t*2*sp)%2){ ctx.fillStyle='#ffd23f'; ctx.fillRect(u+3,v-6,1,1); } }
  // toz
  for(var d=0;d<6;d++){ var q=(t*0.4*sp+d/6)%1, wx2=SITE.x+(30+d*12)/PX.S, wy2=SITE.y+(70+(d%3)*6)/PX.S; ctx.fillStyle='rgba(190,150,120,'+(0.35*(1-q)).toFixed(2)+')'; ctx.fillRect(PX.ax(wx2,wy2)+Math.round(q*6),PX.ay(wx2,wy2)-Math.round(q*10),2,2); }
  ctx.restore(); }
worldTopHooks.push(drawWorkers);
// ilerleme + izleme
var AMCA=['O demir az oldu, ben söyleyeyim.','Bizim zamanımızda kalıp tahtası böyle değildi.','Vinççi yeni galiba, bak nasıl sallıyor.','Bu soğukta beton sulanmaz evladım, donar.','Kaç kat olacak bu? Kimse bilmiyor.','Ben olsam kolonu kalın yapardım.','Şu iskeleye bak, kemer takmamış!','Mikser geldi, şimdi seyret.','Müteahhit kim? Beton Bülent değil inşallah.','Çay söyleyin, uzun sürecek.','Temel sağlam, ben bakarım temele.','Kırk yıl önce burası bostandı.','Bu bitince kira artar, yazın bir kenara.','Ustabaşı iyi adam, selam verdi bana.'];
var AM=[{n:'Rıza Amca',c:'#8e6b4a'},{n:'Hayri Amca',c:'#5a6e8a'},{n:'Şevket Amca',c:'#7a4a5a'}], com={i:0,t:0,who:0};
updHooks.push(function(dt){ if(WATCH&&WATCH.site){ var X=WATCH.site; WATCH.t+=dt; com.t-=dt; if(com.t<=0){ com.t=4.2; var Lx=X.yorum||AMCA; com.i=(com.i+1+floor(Math.random()*3))%Lx.length; com.who=(com.who+1)%3; } if(X.adv) X.adv(dt*WATCH.spd); pl.x=WATCH.px; pl.y=WATCH.py; cam.x=X.cx; cam.y=X.cy; pl.vx=0; pl.vy=0; pl._moving=false; if(X.prog()>=1&&!WATCH.bitti){ WATCH.bitti=1; WATCH.bt=WATCH.t; } if(WATCH&&WATCH.bitti&&WATCH.t-WATCH.bt>3.5) stopWatch(); if(SITE&&ST.prog<1){ ST.t=Date.now(); setProg(ST.prog+dt*RATE); } return; }
  if(!SITE) return; ST.t=Date.now(); var sp=WATCH?WATCH.spd:1; if(ST.prog<1) setProg(ST.prog+dt*RATE*sp*(WATCH?1:1)); if((G.time*10|0)%50===0) persist();
  if(WATCH){ WATCH.t+=dt; com.t-=dt; if(com.t<=0){ com.t=4.2; com.i=(com.i+1+floor(Math.random()*3))%AMCA.length; com.who=(com.who+1)%3; } pl.x=WATCH.px; pl.y=WATCH.py; cam.x=SITE.x+SITE.w*0.15; cam.y=SITE.y+SITE.h*0.05; pl.vx=0; pl.vy=0; pl.a=-PI*0.75; pl._moving=false; if(pl.hp<100) pl.hp=min(100,pl.hp+dt*2); } });
function startWatch(){ if(!SITE||WATCH) return; WATCH={t:0,spd:900,px:SITE.x+SITE.w*0.62,py:SITE.y+SITE.h+30}; paused=false; stick=null; com.t=0.5; if(G.held) held.attack=held.enter=held.run=false; try{ sfx('ok'); }catch(e){} if(money>=5){ money-=5; } }
function stopWatch(){ var X=WATCH&&WATCH.site; WATCH=null; persist(); if(X&&X.onStop) try{ X.onStop(); }catch(e){} }
/* başka şantiyeler (belediye ihaleleri, rakip işler) aynı izleme ekranını kullanır: site={ad,cx,cy,px,py,prog(),adv(gerçekSn),etiket(p),yorum[],onStop} */
G.insaatIzle=function(site,ucret){ if(WATCH) return false; WATCH={t:0,spd:900,px:site.px,py:site.py,site:site}; paused=false; stick=null; com.t=0.5; com.i=Math.floor(Math.random()*(site.yorum||AMCA).length); if(G.held) held.attack=held.enter=held.run=false; try{ sfx('ok'); }catch(e){} var u=ucret===undefined?5:ucret; if(money>=u) money-=u; return true; };
G.insaatIzleSite=function(){ return WATCH&&WATCH.site||null; };
G.insaatIzliyor=function(){ return !!WATCH; };
interactProviders.push(function(){ if(!SITE||pl.veh||WATCH||ST.prog>=1) return null; var fx=SITE.x+SITE.w/2, fy=SITE.y+SITE.h+18; if(dist(pl.x,pl.y,fx,fy)>70&&dist(pl.x,pl.y,SITE.x+SITE.w+18,SITE.y+SITE.h/2)>70) return null; return {label:'İnşaat izle (çay ₺5)',pri:5,x:fx,y:fy,fn:startWatch}; });
uiTaps.unshift(function(x,y){ if(!WATCH) return false; var b=exitBtn(); if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ stopWatch(); return true; } var s=spdBtn(); if(x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h){ WATCH.spd=WATCH.spd>=3600?300:WATCH.spd*2; return true; } return true; });
addEventListener('keydown',function(e){ if(WATCH&&(e.key==='Escape'||e.key==='e'||e.key==='E')){ stopWatch(); } });
function narrow(){ return W-insL-insR<640; }
function exitBtn(){ if(narrow()){ var hw=(W-insL-insR-30)/2; return {x:insL+20+hw,y:H-78-8-52,w:hw,h:44}; } return {x:W-insR-150,y:H-60,w:136,h:44}; }
function spdBtn(){ if(narrow()){ var hw=(W-insL-insR-30)/2; return {x:insL+10,y:H-78-8-52,w:hw,h:44}; } return {x:W-insR-150,y:H-112,w:136,h:40}; }
G.hudCine=function(){ return !!WATCH; };
G.cineHud=function(){ if(!WATCH) return; ctx.save(); ctx.setTransform(RS,0,0,RS,0,0);
  // üst başlık + ilerleme
  var w=Math.min(W-24,440), x=(W-w)/2, y=10; if(G.PX&&PX.panel) PX.panel(x,y,w,58,'rgba(14,20,34,.9)','#f2b630'); else { ctx.fillStyle='rgba(14,20,34,.9)'; ctx.fillRect(x,y,w,58); }
  ctx.textAlign='center'; ctx.textBaseline='top'; ctx.font='bold 15px system-ui,sans-serif'; ctx.fillStyle='#ffd23f'; var X=WATCH.site; ctx.fillText('İNŞAAT İZLE — '+(X?X.ad:'Kültür Merkezi Şantiyesi'),W/2,y+8);
  var bw=w-40, p=X?X.prog():ST.prog; ctx.fillStyle='#2a3348'; ctx.fillRect(x+20,y+32,bw,12); ctx.fillStyle='#f2b630'; ctx.fillRect(x+20,y+32,Math.round(bw*p),12); for(var k=1;k<5;k++){ ctx.fillStyle='#14161c'; ctx.fillRect(x+20+Math.round(bw*k/5),y+32,2,12); }
  ctx.font='11px system-ui,sans-serif'; ctx.fillStyle='#e8eef4'; ctx.fillText(X&&WATCH.bitti?'BİTTİ! Amcalar alkışlıyor.':'%'+Math.floor(p*100)+' · '+(X?(X.etiket?X.etiket(p):''):floorsOf(p)+'. kat')+' · hız ×'+WATCH.spd,W/2,y+46);
  // alt: bankta amcalar
  var bh=70, by=H-bh-8, bx=insL+10, bwid=narrow()?W-insL-insR-20:Math.min(W-insL-insR-180,520); if(G.PX&&PX.panel) PX.panel(bx,by,bwid,bh,'rgba(20,16,12,.9)','#c8a165'); else { ctx.fillStyle='rgba(20,16,12,.9)'; ctx.fillRect(bx,by,bwid,bh); }
  for(var a=0;a<3;a++){ var ax2=bx+16+a*30, ay2=by+16; ctx.fillStyle=AM[a].c; ctx.fillRect(ax2,ay2+14,20,18); ctx.fillStyle='#e0ac85'; ctx.fillRect(ax2+4,ay2,12,13); ctx.fillStyle='#d9d9d9'; ctx.fillRect(ax2+3,ay2-2,14,4); if(a===com.who){ ctx.fillStyle='#ffd23f'; ctx.fillRect(ax2+8,ay2-8,4,4); } ctx.fillStyle='#14161c'; ctx.fillRect(ax2+6,ay2+5,2,2); ctx.fillRect(ax2+12,ay2+5,2,2); }
  ctx.fillStyle='#c0392b'; ctx.fillRect(bx+108,by+40,6,10); ctx.fillStyle='#f4efe2'; ctx.fillRect(bx+108,by+38,6,2); // çay bardağı
  ctx.textAlign='left'; ctx.font='bold 12px system-ui,sans-serif'; ctx.fillStyle=AM[com.who].c==='#8e6b4a'?'#e0a93a':'#9fd8ff'; ctx.fillText(AM[com.who].n+':',bx+126,by+14);
  ctx.font='13px system-ui,sans-serif'; ctx.fillStyle='#ffe9a8'; var line=((X&&X.yorum)||AMCA)[com.i%((X&&X.yorum)||AMCA).length]; if(ctx.measureText(line).width>bwid-140){ var sp2=line.lastIndexOf(' ',Math.floor(line.length/2)+4); ctx.fillText(line.slice(0,sp2),bx+126,by+32); ctx.fillText(line.slice(sp2+1),bx+126,by+48); } else ctx.fillText(line,bx+126,by+34);
  // düğmeler
  var e=exitBtn(), s=spdBtn(); if(G.PX&&PX.panel){ PX.panel(s.x,s.y,s.w,s.h,'rgba(30,44,66,.95)','#9fd8ff'); PX.panel(e.x,e.y,e.w,e.h,'rgba(60,24,24,.95)','#ff7a6a'); } ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='bold 14px system-ui,sans-serif'; ctx.fillStyle='#fff'; ctx.fillText('⏩ Hız ×'+WATCH.spd,s.x+s.w/2,s.y+s.h/2); ctx.fillText('Kalk, git',e.x+e.w/2,e.y+e.h/2);
  ctx.restore(); };
})();

