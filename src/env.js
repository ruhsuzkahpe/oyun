'use strict';
// ===================== saat, hava durumu, ışıklandırma =====================
var clockMin=16*60, dayCount=1;
var weather={type:'acik',rain:0,target:0,wet:0,next:17.5*60,flash:0,clouds:0.15,cloudT:0.15,fog:0};
var WEATHER_NAMES={acik:'Açık',bulutlu:'Bulutlu',yagmur:'Yağmurlu',saganak:'Sağanak',sis:'Sisli',kar:'Karlı'};
// gerçek takvim: Aralık–Şubat kış; gerçek hava ne derse desin kış boyunca kar yağar ve yerde kalır
function isWinter(){ var mo=window.istNow?istNow().mo:(new Date().getMonth()+1); return mo===12||mo<=2; }
function gameHour(){ return (clockMin/60)%24; }
function clockStr(){ var m=floor(clockMin)%1440; var h=floor(m/60), mm=m%60; return (h<10?'0':'')+h+':'+(mm<10?'0':'')+mm; }
function darknessAt(h){
  if(h>=7.5&&h<18) return 0;
  if(h>=18&&h<20.5) return (h-18)/2.5*0.72;
  if(h>=20.5||h<5) return 0.72;
  if(h>=5&&h<7.5) return 0.72*(1-(h-5)/2.5);
  return 0;
}
function duskK(h){ if(h>=17&&h<20) return 1-abs(h-18.6)/1.6; if(h>=5.3&&h<8) return 1-abs(h-6.6)/1.4; return 0; }
updHooks.push(function(dt){
  if(!(window.realClockOn&&realClockOn()&&!window.__vitrin)){ clockMin+=dt*1.0; if(clockMin>=1440){ clockMin-=1440; dayCount++; } } /* gerçek saatte saat yalnız realtime.js'ten gelir (ileri-geri oynamasın) */
  var h=gameHour(); nightK=clamp(darknessAt(h)/0.5,0,1);
  /* hava: gerçek saniyeye göre 7-16 dk'da bir değişir (eski saat-sarma hatası her karede değiştiriyordu) */
  if(weather.nextT===undefined){ weather.nextT=time+rnd(300,700); if(isWinter()){ setWeather('kar',true); weather.snow=0.6; weather.cover=0.85; } }
  if(time>weather.nextT){ var mo=window.istNow?istNow().mo:6, win=mo===12||mo<=2, r=Math.random(); var t=win?(r<.45?'kar':r<.62?'bulutlu':r<.8?'acik':r<.9?'sis':'yagmur'):(r<.5?'acik':r<.7?'bulutlu':r<.86?'yagmur':r<.93?'saganak':'sis');
    if(t!==weather.type) setWeather(t); weather.nextT=time+rnd(420,960); }
  weather.rain=lerp(weather.rain,weather.target,min(1,dt*0.25));
  weather.clouds=lerp(weather.clouds,weather.cloudT,min(1,dt*0.2));
  weather.fog=lerp(weather.fog,weather.type==='sis'?1:0,min(1,dt*0.2));
  weather.snow=lerp(weather.snow||0,weather.type==='kar'?1:0,min(1,dt*0.2));
  var win2=isWinter(); weather.cover=weather.cover===undefined?(win2?0.85:0):weather.cover;
  if(weather.snow>0.2) weather.cover=min(1,weather.cover+dt*0.01*weather.snow); else if(!win2) weather.cover=max(0,weather.cover-dt*0.004); else weather.cover=max(0.75,weather.cover-dt*0.001);
  if(window.PX&&!window.__wfix){ PX.snowK=weather.cover; PX.snowFall=weather.snow; }
  if(weather.rain>0.15) weather.wet=min(1,weather.wet+dt*0.08*weather.rain); else weather.wet=max(0,weather.wet-dt*0.012);
  gripMul=(1-0.38*weather.wet)*(1-0.22*(weather.cover||0));
  if(weather.type==='saganak'&&Math.random()<dt*0.07){ weather.flash=1; setTimeout(function(){ thunder(); },400+Math.random()*1200); }
  weather.flash=max(0,weather.flash-dt*2.5);
  updateRainDrops(dt);
});
function setWeather(t,quiet){
  if(t==='yagmur'&&isWinter()&&Math.random()<0.5) t='kar';
  weather.type=t; weather.target=t==='yagmur'?0.6:t==='saganak'?1:0; weather.cloudT=t==='acik'?0.1:t==='bulutlu'?0.6:t==='sis'?0.3:0.9;
  if(t==='kar'){ weather.cloudT=0.85; if(!quiet&&typeof civilPost==='function') civilPost('Hava','Kar başladı! Yeditepe bembeyaz. Çocuklar kartopunda, simitçi salebe geçti, otobüsler yokuşu çıkamıyor.'); return; }
  if(!quiet&&typeof civilPost==='function') civilPost('Hava', t==='yagmur'||t==='saganak'?'Yağmur başladı, Yeditepe\'de dere yine sokaktan akıyor.':t==='sis'?'Sis o kadar yoğun ki karşı komşuyu göremiyorum, sevindim.':t==='acik'?'Hava açtı! Simitçiler sahilde sıraya girdi.':'Bulutlar toplanıyor, şemsiyeyi alın.');
}
function thunder(){ if(!actx) return; try{ var n=actx.sampleRate*1.6, buf=actx.createBuffer(1,n,actx.sampleRate), d=buf.getChannelData(0); for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2); var s=actx.createBufferSource(); s.buffer=buf; var f=actx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=320; var g=actx.createGain(); g.gain.value=0.5*(window.sfxVol!==undefined?sfxVol:1); s.connect(f); f.connect(g); g.connect(actx.destination); s.start(); }catch(e){} }
// yağmur damlaları (ekran uzayı)
var drops=[];
function updateRainDrops(dt){
  var want=floor(220*weather.rain);
  while(drops.length<want) drops.push({x:Math.random()*W,y:Math.random()*H,l:rnd(10,22),s:rnd(700,1000)});
  if(drops.length>want) drops.length=want;
  for(var i=0;i<drops.length;i++){ var d=drops[i]; d.y+=d.s*dt; d.x-=d.s*0.18*dt; if(d.y>H+20||d.x<-20){ d.y=-20; d.x=Math.random()*(W+60); } }
}
// ışık sprite'ları
var lightSpr=null, glowSpr=null, coneSpr=null, cloudSpr=null, lmCv=null, lmCtx=null, LMS=0.5;
function mkLightSprites(){
  lightSpr=mkCanvas(128,128); var g=lightSpr.getContext('2d'); var gr=g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(0.45,'rgba(0,0,0,.65)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,128,128);
  glowSpr=mkCanvas(64,64); g=glowSpr.getContext('2d'); gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,200,110,.9)'); gr.addColorStop(1,'rgba(255,160,60,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64);
  coneSpr=mkCanvas(256,128); g=coneSpr.getContext('2d'); gr=g.createRadialGradient(0,64,0,0,64,256); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.beginPath(); g.moveTo(0,52); g.lineTo(256,0); g.lineTo(256,128); g.lineTo(0,76); g.closePath(); g.fill();
  cloudSpr=mkCanvas(128,128); g=cloudSpr.getContext('2d'); gr=g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba(10,15,30,.5)'); gr.addColorStop(1,'rgba(10,15,30,0)'); g.fillStyle=gr; g.fillRect(0,0,128,128);
}
function w2s(x,y){ return [(x-cam.x)*cam.zoom+W/2,(y-cam.y)*cam.zoom+H/2]; }
function renderLighting(vx0,vy0,vx1,vy1){
  var h=gameHour(), a=darknessAt(h);
  var dk=duskK(h);
  ctx.setTransform(1,0,0,1,0,0);
  if(dk>0){ ctx.fillStyle='rgba(255,120,40,'+(0.13*dk)+')'; ctx.fillRect(0,0,cv.width,cv.height); }
  if(weather.clouds>0.4||weather.rain>0.05){ ctx.fillStyle='rgba(40,55,75,'+(0.16*weather.clouds+0.1*weather.rain)+')'; ctx.fillRect(0,0,cv.width,cv.height); }
  if(a<0.02) return;
  LMS=(window.fxBudget===false||window.fpsLow)?0.34:0.5;
  var lw=floor(W*LMS), lh=floor(H*LMS);
  if(!lmCv||lmCv.width!==lw||lmCv.height!==lh){ lmCv=mkCanvas(lw,lh); lmCtx=lmCv.getContext('2d'); }
  var l=lmCtx, z=cam.zoom*LMS, i;
  l.globalCompositeOperation='source-over'; l.clearRect(0,0,lw,lh);
  l.fillStyle='rgba(6,10,32,'+(a+0.08*weather.rain)+')'; l.fillRect(0,0,lw,lh);
  l.globalCompositeOperation='destination-out';
  function S(x,y){ var q=w2s(x,y); return [q[0]*LMS,q[1]*LMS]; }
  var gcs=(window.ISO&&window.isoGC)?isoGC():null, stat=!!gcs;
  if(stat){ /* sabit ışıklar (lambalar + tezgâhlar) zemin önbelleğiyle hizalı tek maskede: her kare tek blit */
    var mk=(gcs.ver+'|'+LMS+'|'+(nightK>0.5?1:0));
    if(!window._slm||_slmK!==mk){ var mw=Math.ceil(gcs.w*LMS), mh=Math.ceil(gcs.h*LMS); if(!window._slm||_slm.width!==mw||_slm.height!==mh) window._slm=mkCanvas(mw,mh); window._slmK=mk;
      var m2=_slm.getContext('2d'), zz=gcs.z*LMS, a1=gcs.z*Math.SQRT1_2, b1=a1/2; m2.setTransform(1,0,0,1,0,0); m2.clearRect(0,0,mw,mh);
      var ex=(gcs.w/2+gcs.h)/a1+150; function MS(x,y){ var dx=x-gcs.x, dy=y-gcs.y; return [(gcs.w/2+a1*(dx-dy))*LMS,(gcs.h/2+b1*(dx+dy))*LMS]; }
      m2.globalAlpha=0.85; for(i=0;i<lamps.length;i++){ var lp=lamps[i]; if(Math.abs(lp.x-gcs.x)>ex||Math.abs(lp.y-gcs.y)>ex) continue; var s=MS(lp.x,lp.y), r=110*zz; if(s[0]<-r||s[1]<-r||s[0]>mw+r||s[1]>mh+r) continue; m2.drawImage(lightSpr,s[0]-r,s[1]-r,r*2,r*2); }
      m2.globalAlpha=1; for(i=0;i<standList.length;i++){ var st0=standList[i]; if(Math.abs(st0.x-gcs.x)>ex||Math.abs(st0.y-gcs.y)>ex) continue; var s5=MS(st0.x,st0.y), r5=70*zz; m2.drawImage(lightSpr,s5[0]-r5,s5[1]-r5,r5*2,r5*2); } }
    var q0=w2s(gcs.x,gcs.y), sc=cam.zoom/gcs.z; l.drawImage(_slm,(q0[0]-gcs.w*sc/2)*LMS,(q0[1]-gcs.h*sc/2)*LMS,_slm.width*sc,_slm.height*sc);
  } else {
  l.globalAlpha=0.85;
  for(i=0;i<lamps.length;i++){ var lp=lamps[i]; if(lp.x<vx0-120||lp.x>vx1+120||lp.y<vy0-120||lp.y>vy1+120) continue; var s=S(lp.x,lp.y), r=110*z; l.drawImage(lightSpr,s[0]-r,s[1]-r,r*2,r*2); }
  l.globalAlpha=1; }
  for(i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.dead||v.sleep||!v.driver) continue; if(v.x<vx0-200||v.x>vx1+200||v.y<vy0-200||v.y>vy1+200) continue;
    var s2=S(v.x,v.y); l.save(); l.translate(s2[0],s2[1]); l.rotate(window.isoAng?isoAng(v.a):v.a); var cl=(v.type==='motor'?150:220)*z; l.drawImage(coneSpr,v.L*0.45*z,-cl*0.25,cl,cl*0.5); l.restore();
    var rr2=26*z; l.globalAlpha=0.6; l.drawImage(lightSpr,s2[0]-rr2,s2[1]-rr2,rr2*2,rr2*2); l.globalAlpha=1; }
  var sp=S(pl.x,pl.y), pr=60*z; l.globalAlpha=0.5; l.drawImage(lightSpr,sp[0]-pr,sp[1]-pr,pr*2,pr*2); l.globalAlpha=1;
  if(!stat) for(i=0;i<standList.length;i++){ var st=standList[i]; if(st.x<vx0-90||st.x>vx1+90||st.y<vy0-90||st.y>vy1+90) continue; var s3=S(st.x,st.y), r3=70*z; l.drawImage(lightSpr,s3[0]-r3,s3[1]-r3,r3*2,r3*2); }
  for(i=0;i<lightPts.length;i++){ var lq=lightPts[i]; if(lq.x<vx0-lq.r||lq.x>vx1+lq.r||lq.y<vy0-lq.r||lq.y>vy1+lq.r) continue; var s4=S(lq.x,lq.y), r4=lq.r*z; l.globalAlpha=lq.a||1; l.drawImage(lightSpr,s4[0]-r4,s4[1]-r4,r4*2,r4*2); } l.globalAlpha=1;
  if(window.extraLights) window.extraLights(l,S,z);
  l.globalCompositeOperation='source-over';
  ctx.drawImage(lmCv,0,0,cv.width,cv.height);
}
function renderLampGlows(vx0,vy0,vx1,vy1){
  if(nightK<0.05) return;
  ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.55*nightK;
  for(var i=0;i<lamps.length;i++){ var lp=lamps[i]; if(lp.x<vx0-60||lp.x>vx1+60||lp.y<vy0-60||lp.y>vy1+60) continue; var p=proj(lp.x,lp.y,62); ctx.drawImage(glowSpr,p[0]-26,p[1]-26,52,52); }
  // farlar
  for(i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.dead||v.sleep||!v.driver) continue; if(v.x<vx0-60||v.x>vx1+60||v.y<vy0-60||v.y>vy1+60) continue;
    var c=cos(v.a),s=sin(v.a), fx=v.x+c*v.L*0.5, fy=v.y+s*v.L*0.5; ctx.drawImage(glowSpr,fx-s*v.Wd*0.3-9,fy+c*v.Wd*0.3-9,18,18); ctx.drawImage(glowSpr,fx+s*v.Wd*0.3-9,fy-c*v.Wd*0.3-9,18,18); }
  ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
}
function renderWeatherScreen(){
  ctx.setTransform(RS,0,0,RS,0,0);
  if(drops.length){ ctx.strokeStyle='rgba(200,218,245,.5)'; ctx.lineWidth=1.2; ctx.beginPath(); for(var i=0;i<drops.length;i++){ var d=drops[i]; ctx.moveTo(d.x,d.y); ctx.lineTo(d.x+d.l*0.18,d.y-d.l); } ctx.stroke(); }
  if(weather.fog>0.02){ var g=ctx.createRadialGradient(W/2,H/2,H*0.25,W/2,H/2,W*0.7); g.addColorStop(0,'rgba(200,205,215,'+(0.12*weather.fog)+')'); g.addColorStop(1,'rgba(200,205,215,'+(0.75*weather.fog)+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  if(weather.flash>0){ ctx.fillStyle='rgba(230,240,255,'+(weather.flash*0.55)+')'; ctx.fillRect(0,0,W,H); }
  // vinyet
  if(!window.vigSpr||vigSpr.width!==floor(W/4)){ window.vigSpr=mkCanvas(W/4,H/4); var vg=vigSpr.getContext('2d'); var gg=vg.createRadialGradient(W/8,H/8,H/10,W/8,H/8,W/6.5); gg.addColorStop(0,'rgba(0,0,0,0)'); gg.addColorStop(1,'rgba(0,0,0,.35)'); vg.fillStyle=gg; vg.fillRect(0,0,W/4,H/4); }
  if(!window.fpsLow&&!window.fxLowAuto) ctx.drawImage(vigSpr,0,0,W,H);
}
function renderPuddles(vx0,vy0,vx1,vy1){
  if(weather.wet<0.05) return;
  ctx.globalAlpha=weather.wet*0.55;
  for(var i=0;i<puddles.length;i++){ var p=puddles[i]; if(p.x<vx0-30||p.x>vx1+30||p.y<vy0-30||p.y>vy1+30) continue;
    ctx.fillStyle=nightK>0.5?'#2a3550':'#6f8aa6'; ctx.beginPath(); ctx.ellipse(p.x,p.y,p.rx*min(1,weather.wet*1.5),p.ry*min(1,weather.wet*1.5),p.a,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1; ctx.beginPath(); ctx.ellipse(p.x-p.rx*0.2,p.y-p.ry*0.2,p.rx*0.5,p.ry*0.3,p.a,PI,TAU); ctx.stroke();
    if(weather.rain>0.2&&Math.random()<0.15){ ctx.beginPath(); ctx.arc(p.x+rnd(-p.rx,p.rx)*0.6,p.y+rnd(-p.ry,p.ry)*0.6,rnd(1,4),0,TAU); ctx.stroke(); }
  }
  ctx.globalAlpha=1;
}
function renderClouds(){
  if(weather.clouds<0.05||window.fpsLow||window.fxLowAuto) return;
  ctx.globalAlpha=min(1,weather.clouds*0.9)*(1-nightK*0.7);
  var wx=time*14, s=700;
  for(var i=0;i<9;i++){ var bx=hash2(i,1)*4000+wx, by=hash2(i,2)*4000+wx*0.3; var x=cam.x+((((bx-cam.x)%4000)+4000)%4000)-2000, y=cam.y+((((by-cam.y)%4000)+4000)%4000)-2000; ctx.drawImage(cloudSpr,x-s/2,y-s*0.35,s,s*0.7); }
  ctx.globalAlpha=1;
}

