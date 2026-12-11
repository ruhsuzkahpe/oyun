'use strict';
// ===================== ana çizim (sözde-3D) =====================
var visB=[], IC2=Math.SQRT1_2;
function render(){
  if(!gfxReady){ initGfx(); mkLightSprites(); }
  chunkBudget=chunkCache.size<4?12:3;
  if(window.PX&&PX.active&&PX.active()){ PX.renderWorld(); } else {
  ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#2d72ab'; ctx.fillRect(0,0,cv.width,cv.height);
  var z=cam.zoom, shx=(Math.random()-.5)*cam.shake, shy=(Math.random()-.5)*cam.shake;
  worldXf(z,shx,shy); window._isoW=ISO; window._worldR=true; if(window.bubQ) bubQ.length=0;
  var hw=W/2/z+20, hh=H/2/z+20; if(ISO){ var ex=(W/2+H)/z/IC2/2+260; hw=ex; hh=ex; }
  var vx0=cam.x-hw, vx1=cam.x+hw, vy0=cam.y-hh, vy1=cam.y+hh, i;
  function vis0(x,y,w,h){ return x<vx1&&x+w>vx0&&y<vy1&&y+h>vy0; }
  function vis(x,y,w,h){ if(!vis0(x,y,w,h)) return false; if(!ISO) return true; var s1=x+y-(cam.x+cam.y), s2=x-y-(cam.x-cam.y), z2=cam.zoom*IC2; return s1+w+h>-(H/z/IC2+120)&&s1<(H/z/IC2+450)&&s2+w>-(W/2/z/IC2+120)&&s2-h<(W/2/z/IC2+120); }
  // zemin parçaları
  var cx0=max(0,floor(vx0/CHW)), cx1=floor(vx1/CHW), cy0=max(0,floor(vy0/CHW)), cy1=floor(vy1/CHW);
  var mcx=floor((MW-1)/CHT), mcy=floor((MH-1)/CHT);
  if(!(ISO&&window.isoGround&&isoGround(z,shx,shy,vis)))
  for(var cy=cy0;cy<=min(cy1,mcy);cy++)for(var cx=cx0;cx<=min(cx1,mcx);cx++){
    var ch=getChunk(cx,cy);
    if(ISO&&!vis(cx*CHW,cy*CHW,CHW,CHW)) continue; if(ch) ctx.drawImage(ch,cx*CHW,cy*CHW,CHW+0.5,CHW+0.5);
    else { ctx.fillStyle='#55595e'; ctx.fillRect(cx*CHW,cy*CHW,CHW,CHW); }
  }
  // su parıltıları
  var tx0=max(0,floor(vx0/T)),tx1=min(MW-1,floor(vx1/T)),ty0=max(0,floor(vy0/T)),ty1=min(MH-1,floor(vy1/T));
  ctx.fillStyle='rgba(255,255,255,.22)';
  for(var ty=ty0;ty<=ty1;ty++)for(var tx=tx0;tx<=tx1;tx++){ if(tiles[ty*MW+tx]!==WATER) continue; var hsh=hash2(tx,ty); if(hsh<.45){ var ox=((time*12+hsh*300)%T); ctx.fillRect(tx*T+ox*0.7,ty*T+hsh*T*0.9+sin(time*1.4+hsh*9)*3,10+hsh*8,1.6); } }
  if(window.groundHooks) runHooks(groundHooks,vis,vx0,vy0,vx1,vy1);
  renderPuddles(vx0,vy0,vx1,vy1);
  // ada & tekneler
  var ix=50*T, iy=118*T; if(vis(ix-60,iy-60,120,120)){ ctx.fillStyle='rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(ix,iy,44+sin(time)*2,0,TAU); ctx.fill(); ctx.fillStyle='#b9b2a0'; ctx.beginPath(); ctx.arc(ix,iy,36,0,TAU); ctx.fill(); }
  for(i=0;i<boats.length;i++){ var bt=boats[i]; if(!vis(bt.x-60,bt.y-30,120,60)) continue; ctx.save(); ctx.translate(bt.x,bt.y); if(bt.vx<0) ctx.scale(-1,1);
    ctx.fillStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(-50,0); ctx.lineTo(-90,-10); ctx.lineTo(-90,10); ctx.fill();
    if(bt.big){ ctx.fillStyle='rgba(0,0,0,.2)'; rr(ctx,-44,-14,100,38,16); ctx.fill(); ctx.fillStyle='#f5f5f0'; rr(ctx,-50,-18,100,36,16); ctx.fill(); ctx.fillStyle='#d62828'; ctx.fillRect(-40,-4,70,8); ctx.fillStyle='#2a5db0'; ctx.fillRect(-26,-14,20,6); ctx.fillRect(2,-14,20,6); ctx.fillRect(-26,8,20,6); ctx.fillRect(2,8,20,6); ctx.fillStyle='#333'; ctx.beginPath(); ctx.arc(10,0,6,0,TAU); ctx.fill(); }
    else { ctx.fillStyle='#fff'; rr(ctx,-16,-7,34,14,7); ctx.fill(); ctx.fillStyle='#2a5db0'; ctx.fillRect(-8,-4,12,8); }
    ctx.restore(); }
  // izler
  ctx.strokeStyle='rgba(20,20,20,.35)'; ctx.lineWidth=3; ctx.beginPath(); for(i=0;i<skids.length;i++){ var s=skids[i]; if(s.x1<vx0||s.x1>vx1||s.y1<vy0||s.y1>vy1) continue; ctx.moveTo(s.x0,s.y0); ctx.lineTo(s.x1,s.y1); } ctx.stroke();
  for(i=0;i<decor.length;i++){ var d=decor[i]; if(d.t==='pond'&&vis(d.x-30,d.y-30,60,60)){ ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(d.x,d.y,d.r*((time*0.6)%1),0,TAU); ctx.stroke(); } }
  for(i=0;i<buildings.length;i++){ var bf=buildings[i]; if(bf.kind==='fountain'&&vis(bf.x,bf.y,bf.w,bf.h)) drawBuilding(bf); }
  for(i=0;i<standList.length;i++){ var st=standList[i]; if(vis(st.x-60,st.y-60,120,120)) drawStand(st); }
  for(i=0;i<pickups.length;i++){ var pk=pickups[i]; if(vis(pk.x-12,pk.y-12,24,24)) drawPickup(pk); }
  if(window.drawWorldMarkers) drawWorldMarkers(vis);
  if(mission){ var pu=1+sin(time*5)*0.1; ctx.fillStyle=mission.kind==='taksi'?'rgba(255,210,63,.3)':'rgba(255,122,60,.3)'; ctx.beginPath(); ctx.arc(mission.tx,mission.ty,mission.rad*pu,0,TAU); ctx.fill(); ctx.strokeStyle=mission.kind==='taksi'?'#ffd23f':'#ff7a3c'; ctx.lineWidth=4; ctx.stroke(); }
  for(i=0;i<trees.length;i++){ var tr=trees[i]; if(vis(tr.x-40,tr.y-40,90,90)) drawTreeShadow(tr); }
  for(i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='dead'&&vis(p.x-12,p.y-12,24,24)) drawPed(p); }
  if(window.drawAnimals) drawAnimals(vis);
  for(i=0;i<peds.length;i++){ p=peds[i]; if(p.state!=='dead'&&vis(p.x-12,p.y-12,24,24)) drawPed(p); }
  for(i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(vis(v.x-60,v.y-60,120,120)) drawVehicle(v); }
  runHooks(worldMidHooks,vis);
  if(!pl.veh&&pl.dead<=0) drawPlayer();
  for(i=0;i<bullets.length;i++){ var bu=bullets[i]; ctx.save(); ctx.translate(bu.x,bu.y); ctx.rotate(atan2(bu.vy,bu.vx)); ctx.fillStyle=bu.from==='p'?'#fff2a0':'#ff8a6a'; ctx.fillRect(-9,-1,11,2); ctx.restore(); }
  // yükseltiler: lambalar, ağaçlar, binalar (uzaktan yakına)
  for(i=0;i<lamps.length;i++){ var lp=lamps[i]; if(vis(lp.x-30,lp.y-30,60,60)) drawLamp(lp); }
  for(i=0;i<trees.length;i++){ tr=trees[i]; if(vis(tr.x-40,tr.y-40,80,80)) drawTree3D(tr); }
  visB.length=0;
  for(i=0;i<buildings.length;i++){ var b=buildings[i]; if(b.kind==='fountain') continue; var m=ISO?b.h3*1.1:b.h3*0.5; if(vis(b.x-m,b.y-m,b.w+2*m,b.h+2*m)){ b._d=ISO?-(b.x+b.y+b.w+b.h):dist(b.x+b.w/2,b.y+b.h/2,cam.x,cam.y); visB.push(b); } }
  visB.sort(function(a,b){ return b._d-a._d; });
  for(i=0;i<visB.length;i++) drawBuilding3D(visB[i]);
  for(i=0;i<visB.length;i++){ b=visB[i]; if(b.name) drawLabel3D(b); }
  if(window.drawOverlays) drawOverlays(vis);
  renderClouds();
  for(i=0;i<parts.length;i++){ var pa=parts[i]; var a=pa.life/pa.max; ctx.globalAlpha=clamp(a,0,1); ctx.fillStyle=pa.col; ctx.beginPath(); ctx.arc(pa.x,pa.y,max(0.5,pa.size*(pa.grow>0?(1+(1-a)*pa.grow*0.2):a)),0,TAU); ctx.fill(); } ctx.globalAlpha=1;
  renderLampGlows(vx0,vy0,vx1,vy1);
  for(i=0;i<floats.length;i++){ var f=floats[i]; ctx.globalAlpha=clamp(1.5-f.t,0,1); ctx.font='bold 14px system-ui,sans-serif'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='rgba(0,0,0,.7)'; ctx.strokeText(f.txt,f.x,f.y-f.t*30); ctx.fillStyle=f.col; ctx.fillText(f.txt,f.x,f.y-f.t*30); } ctx.globalAlpha=1;
  if(mission&&!pl.dead){ var md=dist(pl.x,pl.y,mission.tx,mission.ty); if(md>mission.rad+90){ drawGuideArrow(mission.tx,mission.ty,mission.kind==='taksi'?'#ffd23f':'#ff7a3c'); } }
  if(window.drawGuide) drawGuide();
  if(!pl.veh&&pl.dead<=0){ var nv=nearestVeh(72); if(nv){ ctx.strokeStyle='rgba(255,210,63,.9)'; ctx.lineWidth=2.5; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.arc(nv.x,nv.y,nv.L*0.62,0,TAU); ctx.stroke(); ctx.setLineDash([]); } }
  if(window.drawSpeech) drawSpeech(vis);
  runHooks(worldTopHooks,vis);
  window._isoW=false; renderLighting(vx0,vy0,vx1,vy1);
  worldXf(z,shx,shy); window._isoW=ISO; window._worldR=false; if(window.flushBubbles){ if(pl.dead>0) bubQ.length=0; else flushBubbles(); } window._isoW=false; ctx.setTransform(1,0,0,1,0,0);
  if(window.postLightHooks&&postLightHooks.length){ worldXf(z,shx,shy); window._isoW=ISO; runHooks(postLightHooks,vis); window._isoW=false; ctx.setTransform(1,0,0,1,0,0); }
  }
  if(!(window.PX&&PX.isOn)) renderWeatherScreen();
  if(window.postFx) postFx();
  if(window.hudCine&&hudCine()){ ctx.setTransform(RS,0,0,RS,0,0); if(window.cineHud) cineHud(); return; } /* sinematik/izleme modu: normal arayüz gizli */
  drawHUD();
  ctx.setTransform(RS,0,0,RS,0,0);
  if(!(pl.dead>0)){ runHooks(hudHooks); if(window.topHudHooks) runHooks(topHudHooks); }
}
function drawGuideArrow(tx,ty,col){
  var ang=atan2(ty-pl.y,tx-pl.x), rad=(pl.veh?72:58);
  ctx.save(); ctx.translate(pl.x+cos(ang)*rad,pl.y+sin(ang)*rad); ctx.rotate(ang); ctx.fillStyle=col; ctx.strokeStyle='#000'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(-8,-10); ctx.lineTo(-3,0); ctx.lineTo(-8,10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
function drawLabel3D(b){
  var big=(b.kind==='hospital'||b.kind==='police'||b.kind==='mosque'||b.kind==='bazaar'||b.kind==='stadium'||b.kind==='containers');
  var p=proj(b.x+b.w/2,b.y+(big?b.h/2:14),b.h3);
  ctx.font=(big?'bold 15px ':'bold 11px ')+'system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  if(!b.tw3||b.twb3!==big){ b.tw3=ctx.measureText(b.name).width+12; b.twb3=big; }
  var ly=p[1]+(b.kind==='hospital'?42:0);
  ctx.fillStyle=big?'rgba(10,15,25,.7)':'rgba(255,250,240,.92)'; rr(ctx,p[0]-b.tw3/2,ly-9,b.tw3,18,big?6:3); ctx.fill();
  if(!big){ ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=1; ctx.stroke(); }
  ctx.fillStyle=big?'#fff':'#2b2b2b'; ctx.fillText(b.name,p[0],ly+0.5);
}
// saat & hava HUD
hudHooks.push(function(){
  var ms=mmSize();
  if(window.PX&&PX.isOn&&PX.statusCard){ PX.statusCard(); return; } if(window.PX&&PX.isOn&&PX.clockWidget){ PX.clockWidget(10+insL-4,MMY()+ms+22); return; }
  var t=clockStr()+'  '+(window.weatherLabel?weatherLabel():WEATHER_NAMES[weather.type])+'  •  Gün '+dayCount;
  txt(t,10+insL,MMY()+ms+30,11,'#cfe3f2','left',false);
});

