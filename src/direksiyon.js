// direksiyon.js — araçta dokunmatik direksiyon simidi + gaz/fren pedalları çizimi, eğim (tilt) sürüşü, sürüş modu ayarı
(function(){
var lastKey='';
updHooks.push(function(dt){ var k=(pl.veh?1:0)+'|'+drvMode()+'|'+W+'x'+H; if(k!==lastKey){ lastKey=k; layoutButtons(); if(!pl.veh){ wheel.id=null; wheel.held=false; wheel.rot=0; held.gas=false; held.brake=false; } } });
// eğim: telefonu yatay tutarken sağa/sola yatırma
function onOri(e){ var o=(screen.orientation&&screen.orientation.angle)||window.orientation||0, b=e.beta||0, g=e.gamma||0;
  var v=(o===90?b:o===-90||o===270?-b:g); tilt.g=clamp(v/28,-1,1); }
window.enableTilt=function(){ try{ if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission){ DeviceOrientationEvent.requestPermission().then(function(r){ if(r==='granted') window.addEventListener('deviceorientation',onOri); else toast('Eğim izni verilmedi; direksiyona dönüldü.',3); }).catch(function(){}); } else window.addEventListener('deviceorientation',onOri); }catch(e){} };
window.onBoot.push(function(){ if(!settings.surusV4){ settings.surusV4=1; settings.surusV3=1; if(!settings.surusMod||settings.surusMod==='oklar') settings.surusMod='direksiyon'; saveSettings(); } if(!settings.surusV3){ settings.surusV3=1; settings.surusV2=1; if(!settings.surusMod||settings.surusMod==='direksiyon'||settings.surusMod==='kolay') settings.surusMod='oklar'; saveSettings(); } if(!settings.surusV2){ settings.surusV2=1; if(!settings.surusMod||settings.surusMod==='kolay') settings.surusMod='direksiyon'; saveSettings(); } if(settings.surusMod==='egim') window.addEventListener('deviceorientation',onOri); });
window.DRV_NAMES={oklar:'Oklar ◀ ▶ + pedal',direksiyon:'Direksiyon + pedal',kolay:'Kolay (joystick yönüne)',klasik:'Klasik (joystick gaz/yön)',egim:'Eğim (telefonu yatır) + pedal'};
window.cycleDrvMode=function(){ var o=['direksiyon','oklar','kolay','klasik','egim'], i=o.indexOf(drvMode()); settings.surusMod=o[(i+1)%o.length]; if(settings.surusMod==='egim') enableTilt(); saveSettings(); layoutButtons(); };
// --- çizim ---
function pedal(b,on,label,col){ var x=b.x,y=b.y,w=b.w,h=b.h, sq=on?0.94:1; ctx.save(); ctx.translate(x+w/2,y+h); ctx.scale(sq,sq); ctx.translate(-w/2,-h);
  ctx.globalAlpha=on?0.95:0.72; ctx.fillStyle='rgba(0,0,0,.35)'; rr(ctx,3,5,w,h,10); ctx.fill();
  var g=ctx.createLinearGradient(0,0,w,0); g.addColorStop(0,'#5b6570'); g.addColorStop(0.5,'#c9d1d9'); g.addColorStop(1,'#59636e'); ctx.fillStyle=g; rr(ctx,0,0,w,h,10); ctx.fill();
  ctx.fillStyle=on?'#20262c':'#2c343c'; rr(ctx,5,5,w-10,h-10,7); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.10)'; for(var yy=12;yy<h-10;yy+=9) rr(ctx,10,yy,w-20,4,2), ctx.fill();
  ctx.globalAlpha=1; ctx.fillStyle=col; rr(ctx,5,h-22,w-10,17,6); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold '+floor(min(13,w*0.24))+'px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(label,w/2,h-13.5);
  ctx.restore(); }
function arrowBtn(x,y,r,dir,on){ ctx.save(); ctx.globalAlpha=on?0.95:0.6; ctx.fillStyle='rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(x+3,y+5,r,0,TAU); ctx.fill(); ctx.fillStyle=on?'#ffd23f':'#1d2329'; ctx.strokeStyle=on?'#3b1d00':'rgba(255,255,255,.35)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle=on?'#3b1d00':'#ffffff'; ctx.beginPath(); ctx.moveTo(x+dir*r*0.5,y); ctx.lineTo(x-dir*r*0.3,y-r*0.45); ctx.lineTo(x-dir*r*0.3,y+r*0.45); ctx.closePath(); ctx.fill(); ctx.restore(); }
window.drawWheelCtl=function(){ var R=wheel.R, cx=wheel.cx, cy=wheel.cy, rot=drvMode()==='egim'?tilt.g*WHEEL_LOCK:wheel.rot;
  if(drvMode()==='oklar'){ var ar=R*0.62; arrowBtn(cx-R*0.72,cy,ar,-1,wheel.held&&wheel.dir<0); arrowBtn(cx+R*0.72,cy,ar,1,wheel.held&&wheel.dir>0); if(btn.gas){ pedal(btn.brake,held.brake,'FREN','#c0392b'); pedal(btn.gas,held.gas,'GAZ','#27ae60'); } return; }
  ctx.save(); ctx.globalAlpha=wheel.held?0.92:0.62; ctx.translate(cx,cy);
  ctx.fillStyle='rgba(0,0,0,.28)'; ctx.beginPath(); ctx.arc(4,6,R,0,TAU); ctx.fill();
  ctx.rotate(rot);
  ctx.lineWidth=R*0.2; ctx.strokeStyle='#1b1f24'; ctx.beginPath(); ctx.arc(0,0,R*0.88,0,TAU); ctx.stroke();
  ctx.lineWidth=R*0.07; ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(0,0,R*0.93,-2.6,-0.6); ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.07)'; ctx.lineWidth=2; for(var k=0;k<36;k++){ var a=k/36*TAU; ctx.beginPath(); ctx.moveTo(cos(a)*R*0.8,sin(a)*R*0.8); ctx.lineTo(cos(a)*R*0.96,sin(a)*R*0.96); ctx.stroke(); }
  ctx.fillStyle='#2a3037'; [PI/2, PI*1.12, -PI*0.12].forEach(function(a,i){ ctx.save(); ctx.rotate(a); ctx.fillRect(R*0.16,-R*0.09,R*0.62,R*0.18); ctx.restore(); });
  var hg=ctx.createRadialGradient(-R*0.08,-R*0.1,2,0,0,R*0.32); hg.addColorStop(0,'#59636e'); hg.addColorStop(1,'#1d2227'); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(0,0,R*0.3,0,TAU); ctx.fill();
  ctx.fillStyle='#ffd23f'; ctx.font='bold '+floor(R*0.24)+'px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('Y',0,1);
  ctx.fillStyle='#ffd23f'; rr(ctx,-R*0.07,-R*0.99,R*0.14,R*0.2,3); ctx.fill(); // üst işaret
  ctx.restore();
  if(!wheel.held&&drvMode()==='direksiyon'&&abs(rot)<0.05){ ctx.globalAlpha=0.55; txt('↺ çevir ↻',cx,cy-R-12,11,'#fff','center',false); ctx.globalAlpha=1; }
  if(btn.gas){ pedal(btn.brake,held.brake,'FREN','#c0392b'); pedal(btn.gas,held.gas,'GAZ','#27ae60'); }
};
})();

// ilk binişte kısa ipucu (oklar modu)
updHooks.push(function(){ if(!pl.veh||settings.oklarIpucu||!(window.isTouch||window.__forceTouch)||drvMode()!=='oklar') return; settings.oklarIpucu=1; saveSettings(); if(window.toast) toast('Sol başparmak ◀ ▶ ile dön, sağda GAZ / FREN. Başka sürüş modu: Ayarlar › Sürüş',4.2); });
