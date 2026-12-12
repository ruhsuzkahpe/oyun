// ===== Akıllı polis: barikat, helikopter, özel harekat, enselenme =====
'use strict';
var heli=null, roadblocks=[], rbT=12, bustT=0;
function deployCops(v){
  v.deployed=1; var n=0; for(var i=0;i<peds.length;i++) if(peds[i].cop&&peds[i].state!=='dead') n++;
  for(i=0;i<2&&n<(v.ozel?6:4);i++,n++){ var p=makePed(v.x+rnd(-22,22),v.y+rnd(-22,22),true); p.a=v.a; if(v.ozel){ p.hp=100; p.col='#1b1b1b'; p.ozel=true; p.shootT=rnd(0.3,0.8); } }
}
updHooks.push(function(dt){
  if(!started) return; var stars=floor(heat);
  // özel harekat
  if(stars>=5){ for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.type==='polis'&&!v.ozel&&!v.dead&&v.driver==='npc'&&Math.random()<dt*0.3){ v.ozel=true; v.color='#141414'; v.sprite=null; v.hp=VT.polis.hp*1.6; } } }
  // helikopter
  if(stars>=DENGE.heli&&!heli){ var a=rnd(0,TAU); heli={x:pl.x+cos(a)*900,y:pl.y+sin(a)*900,vx:0,vy:0,rot:0,sx:pl.x,sy:pl.y}; toast('Polis helikopteri havada!',2.5); }
  if(heli){ if(stars<DENGE.heli-1){ heli.leave=true; }
    var tx=heli.leave?heli.x+(heli.x-pl.x):pl.x, ty=heli.leave?heli.y+(heli.y-pl.y):pl.y, dx=tx-heli.x, dy=ty-heli.y, d=sqrt(dx*dx+dy*dy)||1, sp=heli.leave?380:min(300,d*1.4);
    heli.vx+=((dx/d)*sp-heli.vx)*min(1,dt*1.2); heli.vy+=((dy/d)*sp-heli.vy)*min(1,dt*1.2); heli.x+=heli.vx*dt; heli.y+=heli.vy*dt; heli.rot+=dt*30;
    heli.sx+=(pl.x-heli.sx)*min(1,dt*1.6); heli.sy+=(pl.y-heli.sy)*min(1,dt*1.6); heli.sx=lerp(heli.sx,heli.x,0.02); heli.sy=lerp(heli.sy,heli.y,0.02);
    var seen=dist(heli.sx,heli.sy,pl.x,pl.y)<130&&!heli.leave; heli.seen=seen; if(seen&&stars>0) unseen=0;
    lightPts.push({x:heli.sx,y:heli.sy,r:150,a:0.95});
    heli.st=(heli.st||0)-dt; if(stars>=5&&seen&&heli.st<=0){ heli.st=rnd(0.4,0.8); var aa=atan2(pl.y-heli.y,pl.x-heli.x)+rnd(-0.2,0.2); bullets.push({x:heli.x,y:heli.y,vx:cos(aa)*700,vy:sin(aa)*700,life:0.8,from:'c',dmg:4}); sfx('shot'); }
    heli.snd=(heli.snd||0)-dt; if(heli.snd<=0&&window.rAC&&window.rDrum&&!window.muted){ heli.snd=0.11; var dd=dist(heli.x,heli.y,pl.x,pl.y); if(dd<900) rDrum(rAC.currentTime,'kick',0.12*(1-dd/900)); }
    if(heli.leave&&dist(heli.x,heli.y,pl.x,pl.y)>1400) heli=null; }
  // barikatlar
  rbT-=dt;
  if(stars>=DENGE.barikat&&pl.veh&&rbT<=0&&roadblocks.length<1){ rbT=rnd(28,40); var v2=pl.veh, s2=sqrt(v2.vx*v2.vx+v2.vy*v2.vy); if(s2>120){ var px=pl.x+v2.vx/s2*650, py=pl.y+v2.vy/s2*650; var i2=clamp(Math.round((px/T-1.5)/BP),0,13), j2=clamp(Math.round((py/T-1.5)/BP),0,12); var nx=nodeX(i2), ny=nodeY(j2);
      if(dist(nx,ny,pl.x,pl.y)>380){ var RB={x:nx,y:ny,t:45,cars:[],cops:[]}; var hor=abs(v2.vx)>abs(v2.vy), perp=hor?PI/2:0;
        for(var k=-1;k<=1;k+=2){ var cx=nx+(hor?0:k*30), cy=ny+(hor?k*30:0); var c=makeVeh('polis',cx,cy,perp+(k>0?0:PI)); c.mode='park'; c.siren=true; c.roadblock=true; if(stars>=5){ c.ozel=true; c.color='#141414'; } RB.cars.push(c); }
        for(k=0;k<2;k++){ var p=makePed(nx+(hor?-40:rnd(-50,50)),ny+(hor?rnd(-50,50):-40),true); RB.cops.push(p); }
        roadblocks.push(RB); toast('Önünde polis barikatı!',2); } } }
  for(i=roadblocks.length-1;i>=0;i--){ var R=roadblocks[i]; R.t-=dt; R.cars.forEach(function(c){ if(!c.dead) lightPts.push({x:c.x,y:c.y,r:60,a:0.4+0.3*sin(time*10)}); });
    if(R.t<=0||(stars<1&&R.t<35)){ R.cars.forEach(function(c){ if(c.driver!=='player'){ var ix=vehicles.indexOf(c); if(ix>=0&&dist(c.x,c.y,pl.x,pl.y)>500) vehicles.splice(ix,1); else { c.siren=false; c.roadblock=false; } } }); roadblocks.splice(i,1); } }
  // enselenme
  if(stars>=1&&!pl.veh&&!pl.dead){ var near=false; for(i=0;i<peds.length;i++){ var q=peds[i]; if(q.cop&&q.state!=='dead'&&dist(q.x,q.y,pl.x,pl.y)<26){ near=true; break; } }
    if(near&&(!pl._moving||pl.hp<35)) bustT+=dt; else bustT=max(0,bustT-dt*2); if(bustT>DENGE.kelepce){ bustT=0; busted(); } } else bustT=0;
});
function busted(){ var fine=min(money,floor(money*0.1)+50); money-=fine; heat=0; unseen=0;
  var lostW=[]; ['tabanca','pompali','makineli'].forEach(function(k){ if(pl.weps[k]){ lostW.push(WEPS[k].n); delete pl.weps[k]; pl.ammoW[k]=0; } }); pl.wep=pl.weps.sopa?'sopa':'yumruk'; syncAmmo();
  var ps=buildings.filter(function(b){ return b.kind==='police'; })[0]; if(ps){ var f=frontOf(ps); pl.x=f.x; pl.y=f.y; cam.x=pl.x; cam.y=pl.y; }
  for(var i=peds.length-1;i>=0;i--) if(peds[i].cop) peds.splice(i,1);
  for(i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.type==='polis'&&v.mode==='chase') v.mode='patrol'; }
  if(window.story&&story.active&&window.endMission) endMission(false,'Enselendin');
  toast('ENSELENDİN! Ceza: '+fmtMoney(fine)+(lostW.length?' · El konuldu: '+lostW.join(', '):''),4.5); sfx('hit');
  if(window.civilPost) civilPost('@emniyet_yeditepe','Şehrimizde huzuru bozan bir şahıs yakalanmıştır. Vatandaşlarımıza duyurulur. (Çay içip bırakıldı.)');
}
worldTopHooks.push(function(vis){
  if(heli){ var sx=heli.sx, sy=heli.sy; ctx.fillStyle=heli.seen?'rgba(255,250,200,.18)':'rgba(255,250,200,.1)'; ctx.beginPath(); ctx.arc(sx,sy,120,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,250,200,.35)'; ctx.lineWidth=2; ctx.stroke();
    // gölge
    if(!(window.PX&&PX.isOn&&PX.aracOzel&&PX.aracOzel('_heli',0))){ ctx.save(); ctx.translate(heli.x+60,heli.y+70); ctx.rotate(atan2(heli.vy,heli.vx)); ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0,0,26,12,0,0,TAU); ctx.fill(); ctx.fillRect(-52,-3,30,6); ctx.restore(); }
    var hs=window.PX&&PX.isOn&&PX.aracOzel&&PX.aracOzel('_heli',atan2(heli.vy,heli.vx),(floor(time*14)%2)===1);
    if(hs){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); var hu=Math.round(PX.ax(heli.x,heli.y)), hv=Math.round(PX.ay(heli.x,heli.y))-46+Math.round(Math.sin(time*2)*1.5);
      ctx.fillStyle='rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(hu,hv+46,hs.c.width*0.32,hs.c.width*0.12,0,0,TAU); ctx.fill();
      ctx.drawImage(hs.c,hu-hs.ox,hv-hs.oy); if(hs.c2) PX.hdPut(hs.c2,hu*2-hs.ox2,hv*2-hs.oy2,hu-hs.ox,hv-hs.oy,hs.c.width,hs.c.height);
      var bl=(floor(time*6)%2); ctx.fillStyle=bl?'#ff3030':'#3a7bff'; ctx.fillRect(hu-1,hv-hs.oy+4,2,2); ctx.restore(); }
    else { ctx.save(); ctx.translate(heli.x,heli.y); ctx.rotate(atan2(heli.vy,heli.vx)); ctx.scale(1.4,1.4);
    ctx.fillStyle='#1f3a6e'; ctx.fillRect(-40,-2.5,26,5); ctx.fillRect(-42,-7,5,14); ctx.fillStyle='#24407a'; ctx.beginPath(); ctx.ellipse(0,0,20,11,0,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillRect(-12,-11,10,22); ctx.fillStyle='#8fd3ff'; ctx.beginPath(); ctx.ellipse(11,0,8,8,0,-PI/2,PI/2); ctx.fill();
    ctx.fillStyle=(floor(time*6)%2)?'#ff3030':'#3a7bff'; ctx.beginPath(); ctx.arc(-4,0,2.2,0,TAU); ctx.fill();
    ctx.rotate(heli.rot); ctx.strokeStyle='rgba(30,30,30,.55)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-34,0); ctx.lineTo(34,0); ctx.moveTo(0,-34); ctx.lineTo(0,34); ctx.stroke(); ctx.restore(); } }
  if(window.PX&&PX.isOn&&PX.etk&&PX.drawEsya&&PX.etk('polis_bariyer')){ var pb=PX.etk('polis_bariyer'), sk=PX.etk('serit_koni'); ctx.save(); ctx.setTransform(1,0,0,1,0,0); for(var ri=0;ri<roadblocks.length;ri++){ var RB=roadblocks[ri]; if(!vis(RB.x-80,RB.y-80,160,160)) continue; PX.drawEsya(pb,Math.round(PX.ax(RB.x-18,RB.y)),Math.round(PX.ay(RB.x-18,RB.y)),false); PX.drawEsya(pb,Math.round(PX.ax(RB.x+18,RB.y)),Math.round(PX.ay(RB.x+18,RB.y)),false); if(sk) PX.drawEsya(sk,Math.round(PX.ax(RB.x,RB.y+20)),Math.round(PX.ay(RB.x,RB.y+20)),false); } ctx.restore(); return; }
  for(var i=0;i<roadblocks.length;i++){ var R=roadblocks[i]; if(!vis(R.x-80,R.y-80,160,160)) continue; for(var k=0;k<3;k++){ var bx=R.x-20+k*20, by=R.y; ctx.fillStyle=k%2?'#fff':'#e74c3c'; ctx.beginPath(); ctx.moveTo(bx,by-6); ctx.lineTo(bx+5,by+5); ctx.lineTo(bx-5,by+5); ctx.fill(); } }
});
hudHooks.push(function(){ if(bustT>0.2){ ctx.fillStyle='rgba(0,0,0,.6)'; rr(ctx,W/2-90,H*0.62,180,26,13); ctx.fill(); ctx.fillStyle='#3a7bff'; rr(ctx,W/2-86,H*0.62+4,172*min(1,bustT/DENGE.kelepce),18,9); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('Kelepçeleniyorsun! Kaç!',W/2,H*0.62+13); } });
mmHooks.push(function(P,dot){ if(heli) dot(heli.x,heli.y,4,(floor(time*4)%2)?'#ff3030':'#fff'); roadblocks.forEach(function(R){ dot(R.x,R.y,3.5,'#3a7bff'); }); });

