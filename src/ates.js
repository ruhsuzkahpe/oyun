'use strict';
// ===================== ates.js — araç yangını ve patlama efektleri =====================
// Yanan araç: titreşen alev dilleri (sözde-3D yükseklikle), kıvılcım, yükselen duman; patlama: beyaz çekirdekli ateş topu,
// şok dalgası, dönen enkaz parçaları, yerde is izi, ışık haritasında parlama, ekranda kısa flaş; enkaz bir süre için için yanar.
var FX={booms:[],debris:[],scorch:[],smoke:[],flash:0};
var flameSpr=null, puffSpr=null;
function mkFireSprites(){
  flameSpr=mkCanvas(32,48); var g=flameSpr.getContext('2d'), gr=g.createRadialGradient(16,32,1,16,30,22);
  gr.addColorStop(0,'rgba(255,255,230,1)'); gr.addColorStop(0.25,'rgba(255,220,90,.95)'); gr.addColorStop(0.55,'rgba(255,120,20,.75)'); gr.addColorStop(1,'rgba(200,40,0,0)');
  g.fillStyle=gr; g.beginPath(); g.moveTo(16,2); g.bezierCurveTo(30,22,30,44,16,46); g.bezierCurveTo(2,44,2,22,16,2); g.fill();
  puffSpr=mkCanvas(48,48); var p=puffSpr.getContext('2d'), pg=p.createRadialGradient(24,24,2,24,24,24); pg.addColorStop(0,'rgba(60,60,64,.9)'); pg.addColorStop(0.6,'rgba(50,50,55,.45)'); pg.addColorStop(1,'rgba(40,40,45,0)'); p.fillStyle=pg; p.fillRect(0,0,48,48);
}
function fxBoom(x,y){
  FX.booms.push({x:x,y:y,t:0}); FX.flash=max(FX.flash,dist(x,y,pl.x,pl.y)<700?1:0.4);
  FX.scorch.push({x:x,y:y,r:rnd(26,34),a:rnd(0,TAU),t:0}); if(FX.scorch.length>14) FX.scorch.shift();
  var cols=['#2b2b2b','#3d3d3d','#5a5a5a','#7a2e1e','#1f1f1f'];
  for(var i=0;i<12;i++){ var a=rnd(0,TAU), s=rnd(80,260); FX.debris.push({x:x,y:y,vx:cos(a)*s,vy:sin(a)*s,h:rnd(5,15),vh:rnd(120,320),r:rnd(0,TAU),vr:rnd(-12,12),w:rnd(3,8),l:rnd(5,12),c:cols[i%cols.length],t:0}); }
  for(i=0;i<16;i++){ var a2=rnd(0,TAU), s2=rnd(150,420); addPart(x,y,cos(a2)*s2,sin(a2)*s2,rnd(.2,.45),rnd(1.2,2.2),'#ffe9a0',0); }
  for(i=0;i<8;i++) FX.smoke.push({x:x+rnd(-14,14),y:y+rnd(-14,14),h:rnd(10,30),vh:rnd(30,60),r:rnd(16,26),t:0,life:rnd(2.2,3.4),dark:1});
}
updHooks.push(function(dt){
  var i;
  FX.flash=max(0,FX.flash-dt*4);
  for(i=FX.booms.length-1;i>=0;i--){ FX.booms[i].t+=dt; if(FX.booms[i].t>1.1) FX.booms.splice(i,1); }
  for(i=FX.debris.length-1;i>=0;i--){ var d=FX.debris[i]; d.t+=dt; if(d.h>0||d.vh>0){ d.x+=d.vx*dt; d.y+=d.vy*dt; d.vh-=520*dt; d.h+=d.vh*dt; d.r+=d.vr*dt; if(d.h<=0){ d.h=0; d.vh=-d.vh*0.25; d.vx*=0.5; d.vy*=0.5; d.vr*=0.5; if(Math.abs(d.vh)<30) d.vh=0; } } if(d.t>14) FX.debris.splice(i,1); }
  for(i=FX.scorch.length-1;i>=0;i--){ FX.scorch[i].t+=dt; if(FX.scorch[i].t>90) FX.scorch.splice(i,1); }
  for(i=FX.smoke.length-1;i>=0;i--){ var s=FX.smoke[i]; s.t+=dt; s.h+=s.vh*dt; s.r+=dt*14; s.x+=dt*10; if(s.t>s.life) FX.smoke.splice(i,1); }
  // yanan araçlar ve için için yanan enkaz duman üretir
  var budget=window.fxBudget===false?0.5:1;
  for(i=0;i<vehicles.length;i++){ var v=vehicles[i]; var burn=v.burning>0, wreck=v.dead&&(v.wreckFire||0)>0; if(!burn&&!wreck) continue; if(wreck) v.wreckFire-=dt;
    if(dist(v.x,v.y,cam.x,cam.y)>900) continue;
    if(Math.random()<dt*(burn?7:3)*budget&&FX.smoke.length<90) FX.smoke.push({x:v.x+rnd(-8,8),y:v.y+rnd(-8,8),h:20,vh:rnd(35,60),r:rnd(12,18),t:0,life:rnd(2,3),dark:burn?1:0.7});
    if(burn&&Math.random()<dt*10) addPart(v.x+rnd(-10,10),v.y+rnd(-8,8),rnd(-30,30),rnd(-60,-20),rnd(.3,.6),1.4,'#ffd27a',0); }
});
// yerdeki is izleri (zemin katmanı)
(window.groundHooks=window.groundHooks||[]).push(function(vis){ if(!FX.scorch.length) return;
  for(var i=0;i<FX.scorch.length;i++){ var s=FX.scorch[i]; if(!vis(s.x-40,s.y-40,80,80)) continue; var a=clamp(1-(s.t-60)/30,0,1)*0.75;
    var g=ctx.createRadialGradient(s.x,s.y,2,s.x,s.y,s.r); g.addColorStop(0,'rgba(10,8,6,'+a+')'); g.addColorStop(0.6,'rgba(20,16,12,'+(a*0.6)+')'); g.addColorStop(1,'rgba(20,16,12,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(s.x,s.y,s.r,s.r*0.8,s.a,0,TAU); ctx.fill(); } });
window.drawCarFire=function(v){ // araç çiziminden: alevin altındaki zemin parıltısı
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.35+0.15*sin(time*23+v.x); ctx.drawImage(tintGlow('#ff7a20'),v.x-34,v.y-34,68,68); ctx.restore(); };
worldTopHooks.push(function(vis){
  if(!flameSpr) mkFireSprites(); var i,p;
  // enkaz parçaları
  for(i=0;i<FX.debris.length;i++){ var d=FX.debris[i]; if(!vis(d.x-20,d.y-20,40,40)) continue; p=proj(d.x,d.y,d.h); ctx.save(); ctx.translate(p[0],p[1]); ctx.rotate(d.r); ctx.fillStyle=d.c; ctx.fillRect(-d.l/2,-d.w/2,d.l,d.w); if(d.h<1&&d.t>1){ ctx.fillStyle='rgba(255,120,30,'+clamp(0.6-d.t*0.08,0,0.6)+')'; ctx.fillRect(-1.5,-1.5,3,3); } ctx.restore(); }
});
(window.postLightHooks=window.postLightHooks||[]).push(function(vis){ var i,p; if(!flameSpr) mkFireSprites();
  // alevler (ışık haritasından SONRA: kendi ışığını yayar, gece kararmaz)
  if(window.PX&&PX.fxOk&&PX.fxOk()){ /* el çizimi alev / patlama kareleri */
    for(i=0;i<vehicles.length;i++){ var fv=vehicles[i], fb=fv.burning>0, fw2=fv.dead&&(fv.wreckFire||0)>0; if((!fb&&!fw2)||!vis(fv.x-60,fv.y-60,120,120)) continue;
      var fn=fb?3:2, fc=cos(fv.a), fs=sin(fv.a); for(var fk=0;fk<fn;fk++){ var fu=(hash2(fk,3)-0.5)*fv.L*0.55, fw=(hash2(fk,7)-0.5)*fv.Wd*0.5; PX.fx('ates',Math.floor(time*11+fk*1.7),fv.x+fc*fu-fs*fw,fv.y+fs*fu+fc*fw,3,(fb?0.85:0.55)*(0.85+0.3*hash2(fk,9)),1,false); } }
    for(i=0;i<FX.booms.length;i++){ var fbm=FX.booms[i]; if(!vis(fbm.x-200,fbm.y-200,400,400)) continue; var nf=PX.fxN('patlama'), fi=Math.min(nf-1,Math.floor(fbm.t/1.1*nf)); PX.fx('patlama',fi,fbm.x,fbm.y,26,1,fi>4?Math.max(0,1-(fbm.t-0.8)/0.3):1,false,1); }
    return; }
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(i=0;i<vehicles.length;i++){ var v=vehicles[i]; var burn=v.burning>0, wreck=v.dead&&(v.wreckFire||0)>0; if((!burn&&!wreck)||!vis(v.x-60,v.y-60,120,120)) continue;
    var n=burn?8:4, sc=burn?1:0.6, c=cos(v.a), s=sin(v.a);
    for(var k=0;k<n;k++){ var ph=time*(7+k*1.3)+k*2.1+v.x*0.01, u=(hash2(k,3)-0.5)*v.L*0.6, w=(hash2(k,7)-0.5)*v.Wd*0.6;
      var bx=v.x+c*u-s*w, by=v.y+s*u+c*w, fl=0.75+0.35*sin(ph)+0.15*sin(ph*2.7), hh=(26+22*hash2(k,9))*fl*sc;
      var q=proj(bx,by,hh), q0=proj(bx,by,4), fw=(16+10*hash2(k,1))*sc*fl, fhh=dist(q[0],q[1],q0[0],q0[1])+fw*1.8;
      ctx.save(); ctx.translate(q0[0],q0[1]); ctx.rotate(atan2(q[1]-q0[1],q[0]-q0[0])+PI/2); ctx.globalAlpha=0.95; ctx.drawImage(flameSpr,-fw/2,-fhh,fw,fhh); ctx.restore(); } }
  // patlama ateş topu + şok dalgası
  for(i=0;i<FX.booms.length;i++){ var b=FX.booms[i], t=b.t; if(!vis(b.x-200,b.y-200,400,400)) continue;
    if(t<0.6){ var e=min(1,t/0.22), r=26+70*(1-Math.pow(1-e,3)), al=t<0.22?1:clamp(1-(t-0.22)/0.38,0,1);
      var c2=proj(b.x,b.y,18+40*t), g=ctx.createRadialGradient(c2[0],c2[1],0,c2[0],c2[1],r); g.addColorStop(0,'rgba(255,255,240,'+al+')'); g.addColorStop(0.3,'rgba(255,220,110,'+(al*0.95)+')'); g.addColorStop(0.65,'rgba(255,110,20,'+(al*0.7)+')'); g.addColorStop(1,'rgba(160,30,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(c2[0],c2[1],r,0,TAU); ctx.fill(); }
    if(t<0.45){ ctx.strokeStyle='rgba(255,240,210,'+(0.6*(1-t/0.45))+')'; ctx.lineWidth=3+6*(1-t/0.45); ctx.beginPath(); ctx.arc(b.x,b.y,30+340*t,0,TAU); ctx.stroke(); } }
  ctx.restore();
});
worldTopHooks.push(function(vis){ var i,p;
  // duman (normal karışım)
  if(window.PX&&PX.fxOk&&PX.fxOk()){ for(i=0;i<FX.smoke.length;i++){ var fsm=FX.smoke[i]; if(!vis(fsm.x-80,fsm.y-80,160,160)) continue; var fa=clamp(min(fsm.t*3,1-(fsm.t/fsm.life)),0,1)*0.8*fsm.dark; PX.fx('duman',Math.floor(fsm.t/fsm.life*4),fsm.x,fsm.y,fsm.h*0.5,fsm.r/40,fa,false,1); } return; }
  for(i=0;i<FX.smoke.length;i++){ var sm=FX.smoke[i]; if(!vis(sm.x-80,sm.y-80,160,160)) continue; var a3=clamp(min(sm.t*3,1-(sm.t/sm.life)),0,1)*0.7*sm.dark; p=proj(sm.x,sm.y,sm.h); ctx.globalAlpha=a3; ctx.drawImage(puffSpr,p[0]-sm.r,p[1]-sm.r,sm.r*2,sm.r*2); } ctx.globalAlpha=1;
});
(window.extraLightHooks=window.extraLightHooks||[]).push(function(l,S,z){ var i,s,r;
  for(i=0;i<FX.booms.length;i++){ var b=FX.booms[i]; if(b.t>0.8) continue; s=S(b.x,b.y); r=(280*(1-b.t/0.8))*z; l.globalAlpha=1; l.drawImage(lightSpr,s[0]-r,s[1]-r,r*2,r*2); }
  for(i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(!(v.burning>0)&&!(v.dead&&v.wreckFire>0)) continue; if(dist(v.x,v.y,cam.x,cam.y)>900) continue; s=S(v.x,v.y); r=(80+12*sin(time*19+v.y))*z*(v.burning>0?1:0.6); l.globalAlpha=0.9; l.drawImage(lightSpr,s[0]-r,s[1]-r,r*2,r*2); }
  l.globalAlpha=1; });
hudHooks.push(function(){ if(FX.flash<=0.01) return; ctx.fillStyle='rgba(255,236,200,'+(FX.flash*0.28)+')'; ctx.fillRect(0,0,W,H); });
window.atesDbg=FX;

