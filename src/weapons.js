// ===== Silahlar, silah çarkı, çelik yelek =====
'use strict';
var WEPS={
  yumruk:{n:'Yumruk',melee:true,rate:0.38,dmg:16,range:34,arc:1.1},
  sopa:{n:'Beyzbol Sopası',melee:true,rate:0.5,dmg:30,range:42,arc:1.35},
  tabanca:{n:'Tabanca',rate:0.24,dmg:20,spd:760,life:0.6,spread:0.03,pel:1,snd:'shot'},
  pompali:{n:'Pompalı',rate:0.85,dmg:14,spd:640,life:0.34,spread:0.32,pel:6,snd:'shotgun',shake:5},
  makineli:{n:'Makineli',rate:0.085,dmg:9,spd:820,life:0.55,spread:0.09,pel:1,snd:'smg',shake:1.5},
  terlik:{n:'Terlik',melee:true,rate:0.4,dmg:9,range:36,arc:1.3},
  bicak:{n:'Bıçak',melee:true,rate:0.3,dmg:26,range:30,arc:0.9},
  anahtar:{n:'İngiliz Anahtarı',melee:true,rate:0.55,dmg:28,range:40,arc:1.2}
};
var WEP_ORDER=['yumruk','terlik','bicak','sopa','anahtar','tabanca','pompali','makineli'], WN=WEP_ORDER.length;
pl.weps={yumruk:1}; pl.ammoW={tabanca:0,pompali:0,makineli:0}; pl.wep='yumruk'; pl.armor=0;
var _ammoSync=0, _hpSync=100, wheelOpen=false;
function curAmmo(){ return WEPS[pl.wep].melee?0:(pl.ammoW[pl.wep]||0); }
function giveWeapon(k,ammo){ pl.weps[k]=1; if(ammo) pl.ammoW[k]=(pl.ammoW[k]||0)+ammo; if(!WEPS[pl.wep]||pl.wep==='yumruk') pl.wep=k; syncAmmo(); }
function syncAmmo(){ pl.ammo=curAmmo(); _ammoSync=pl.ammo; }
function selectWeapon(k){ if(!pl.weps[k]) return; pl.wep=k; syncAmmo(); toast(WEPS[k].n+(WEPS[k].melee?'':' ('+curAmmo()+')'),1.2); }
function cycleWeapon(dir){ var i=WEP_ORDER.indexOf(pl.wep); for(var n=0;n<WN;n++){ i=(i+dir+WN)%WN; var k=WEP_ORDER[i]; if(pl.weps[k]&&(WEPS[k].melee||pl.ammoW[k]>0)){ selectWeapon(k); return; } } }
updHooks.push(function(dt){
  // yerden alınan mermi → tabanca
  if(pl.ammo!==_ammoSync){ var d=pl.ammo-_ammoSync; if(d>0){ var k=WEPS[pl.wep].melee?'tabanca':pl.wep; if(!pl.weps[k]){ pl.weps[k]=1; } pl.ammoW[k]=(pl.ammoW[k]||0)+d; if(WEPS[pl.wep].melee) pl.wep=k; } syncAmmo(); }
  // çelik yelek
  if(pl.hp<_hpSync&&pl.armor>0&&!pl.dead){ var lost=_hpSync-pl.hp, ab=min(pl.armor,lost*0.7); pl.hp+=ab; pl.armor-=ab; }
  _hpSync=pl.hp;
  if(!WEPS[pl.wep].melee&&curAmmo()<=0){ pl.wep=pl.weps.sopa?'sopa':'yumruk'; syncAmmo(); }
});
function doAttack(){
  if(pl.veh){ var v=pl.veh; if(v.hornT<=0){ v.hornT=0.35;
      if(v.mods&&v.mods.korna){ [523,523,659,523,784].forEach(function(f,i){ setTimeout(function(){ tone(f,0.12,'square',0.045); },i*120); }); } else sfx('horn');
      for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='walk'&&!p.cop&&dist(p.x,p.y,v.x,v.y)<110){ p.state='flee';p.fear=2.5;p.tx=v.x;p.ty=v.y; } } }
    return; }
  if(pl.atk>0) return;
  var W2=WEPS[pl.wep];
  if(W2.melee){
    pl.atk=W2.rate; pl.punch=0.16; sfx('punch');
    for(var k=0;k<peds.length;k++){ var p2=peds[k]; if(p2.state==='dead'||p2.state==='inside') continue; var d2=dist(p2.x,p2.y,pl.x,pl.y); if(d2<W2.range&&abs(angDiff(pl.a,atan2(p2.y-pl.y,p2.x-pl.x)))<W2.arc){ hurtPed(p2,p2.cop?W2.dmg*0.6:W2.dmg,pl.x,pl.y,true); sparks(p2.x,p2.y,3); if(pl.wep==='sopa'){ cam.shake=max(cam.shake,3); } } }
    if(pl.wep==='terlik'&&Math.random()<0.5&&typeof floatText==='function') floatText(pl.x,pl.y-20,pick(['ŞAAK!','Terlik!','Anne usulü!']),'#ffd23f');
    if(pl.wep==='sopa'||pl.wep==='anahtar') for(k=0;k<vehicles.length;k++){ var vv=vehicles[k]; if(vv.dead||vv===pl.veh) continue; if(dist(vv.x,vv.y,pl.x,pl.y)<vv.L/2+18&&abs(angDiff(pl.a,atan2(vv.y-pl.y,vv.x-pl.x)))<1.2){ vv.hp-=6; vv.lastHit='player'; sparks(pl.x+cos(pl.a)*20,pl.y+sin(pl.a)*20,4); sfx('crash'); if(vv.driver==='npc'&&Math.random()<.5&&window.vehSay) vehSay(vv,'Arabama ne yapıyorsun?!',2); break; } }
    return;
  }
  if(curAmmo()<=0) return;
  pl.atk=W2.rate; pl.ammoW[pl.wep]--; syncAmmo(); wepSfx(W2.snd);
  if(window.npcEvent) npcEvent('shot',pl.x,pl.y,2,true);
  var a=pl.a, best=null, bd=1e9, aimR=(window.skillAim||0);
  for(var i2=0;i2<peds.length;i2++){ var q=peds[i2]; if(q.state==='dead'||q.state==='inside') continue; var d=dist(q.x,q.y,pl.x,pl.y); if(d>380+aimR*40) continue; var ad=abs(angDiff(pl.a,atan2(q.y-pl.y,q.x-pl.x))); var pri=(q.hostile||q.cop&&heat>0)?0.6:1; if(ad<0.5+aimR*0.08&&d*(1+ad)*pri<bd&&los(pl.x,pl.y,q.x,q.y)){bd=d*(1+ad)*pri;best=q;} }
  if(best) a=atan2(best.y-pl.y,best.x-pl.x);
  var spr=W2.spread*(1-aimR*0.12);
  for(var n=0;n<W2.pel;n++){ var aa=a+(W2.pel>1?(n/(W2.pel-1)-0.5)*spr*2:rnd(-spr,spr)); bullets.push({x:pl.x+cos(aa)*12,y:pl.y+sin(aa)*12,vx:cos(aa)*W2.spd,vy:sin(aa)*W2.spd,life:W2.life,from:'p',dmg:W2.dmg}); }
  addPart(pl.x+cos(a)*16,pl.y+sin(a)*16,0,0,0.06,W2.pel>1?11:7,'#fff2a0',0);
  addPart(pl.x+cos(a+PI/2)*4,pl.y+sin(a+PI/2)*4,cos(a+PI/2)*60,sin(a+PI/2)*60,0.5,1.6,'#d4a017',0);
  lightPts.push({x:pl.x+cos(a)*16,y:pl.y+sin(a)*16,r:50,a:0.9});
  cam.shake=max(cam.shake,W2.shake||2.2); if(window.PX) PX.recoil=0.12;
  pl.a=a; if(policeNear(450)) crime(W2.pel>1?0.25:0.15);
}
function wepSfx(n){ if(n==='shotgun'){ tone(160,0.22,'sawtooth',0.09,0.25); tone(900,0.06,'square',0.03,0.2); } else if(n==='smg'){ tone(900,0.05,'sawtooth',0.035,0.35); } else sfx('shot'); }
function drawHeldWeapon(){ ctx.save(); ctx.translate(pl.x,pl.y); ctx.rotate(pl.a); ctx.scale(1.22,1.22);
  var k=pl.wep; ctx.fillStyle='#e0a98a'; ctx.beginPath(); ctx.arc(7,3.5,2.6,0,TAU); ctx.fill();
  if(k==='tabanca'){ ctx.fillStyle='#222'; ctx.fillRect(8,2.2,8,2.8); }
  else if(k==='pompali'){ ctx.fillStyle='#5a3a1a'; ctx.fillRect(2,2.4,8,2.6); ctx.fillStyle='#333'; ctx.fillRect(9,2.2,12,2.4); }
  else if(k==='makineli'){ ctx.fillStyle='#2b2b2b'; ctx.fillRect(5,1.8,13,3.4); ctx.fillRect(9,4.5,2.2,4); }
  ctx.restore(); }
function drawPlayerWeaponMelee(){ if(pl.wep!=='sopa') return; ctx.save(); ctx.translate(pl.x,pl.y); ctx.rotate(pl.a+(pl.punch>0?-0.9+pl.punch*8:0.5)); ctx.scale(1.22,1.22); ctx.strokeStyle='#c8a165'; ctx.lineWidth=3; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(6,4); ctx.lineTo(20,6); ctx.stroke(); ctx.restore(); }
worldMidHooks.push(function(){ if(!pl.veh&&!pl.dead) drawPlayerWeaponMelee(); });
// ---- silah çarkı arayüzü ----
function wepBtn(){ return {x:W-insR-34,y:(pl.ammo>0?142:128),r:25}; }
uiTaps.splice(1,0,function(x,y){
  if(!started) return false;
  if(wheelOpen){ var cx=W/2,cy=H/2,dx=x-cx,dy=y-cy,d=sqrt(dx*dx+dy*dy); if(d<40||d>170){ wheelOpen=false; paused=false; return true; }
    var a=(atan2(dy,dx)+PI/2+TAU+PI/WN)%TAU, idx=floor(a/(TAU/WN))%WN; var k=WEP_ORDER[idx]; if(pl.weps[k]&&(WEPS[k].melee||pl.ammoW[k]>0)) selectWeapon(k); wheelOpen=false; paused=false; return true; }
  if(menuUI||civilOpen||pl.veh) return false;
  var b=wepBtn(); if(dist(x,y,b.x,b.y)<b.r*1.4){ wheelOpen=true; paused=true; stick=null; held.attack=held.enter=held.run=false; return true; }
  return false;
});
window.addEventListener('keydown',function(e){ if(!started||menuUI) return; var k=e.key; if(k==='Tab'){ e.preventDefault(); cycleWeapon(1); } var n=parseInt(k,10); if(n>=1&&n<=WN){ var w=WEP_ORDER[n-1]; if(pl.weps[w]) selectWeapon(w); } });
window.addEventListener('wheel',function(e){ if(started&&!menuUI&&!civilOpen) cycleWeapon(e.deltaY>0?1:-1); },{passive:true});
function drawWepIcon(k,x,y,s,col){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.fillStyle=col; ctx.strokeStyle=col; ctx.lineCap='round';
  if(k==='yumruk'){ rr(ctx,-7,-6,14,12,4); ctx.fill(); ctx.fillStyle='rgba(0,0,0,.35)'; for(var i=0;i<3;i++) ctx.fillRect(-5+i*4,-6,1,5); }
  else if(k==='sopa'){ ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-10,8); ctx.lineTo(10,-8); ctx.stroke(); }
  else if(k==='tabanca'){ ctx.fillRect(-9,-5,16,5); ctx.fillRect(-9,-2,5,9); }
  else if(k==='pompali'){ ctx.fillRect(-13,-3,26,4); ctx.fillRect(-13,-3,7,7); ctx.fillRect(2,1,6,3); }
  else { ctx.fillRect(-11,-4,20,6); ctx.fillRect(-3,1,4,9); ctx.fillRect(-11,-2,4,6); }
  ctx.restore(); }
hudHooks.push(function(){
  if(!started) return;
  // zırh çubuğu
  if(pl.armor>0){ var RX2=W-insR-14, bw=min(160,W*0.2); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(RX2-bw,62,bw,5); ctx.fillStyle='#5dade2'; ctx.fillRect(RX2-bw,62,bw*pl.armor/100,5); }
  if(!pl.veh&&!menuUI&&!civilOpen){ var b=wepBtn(); if(window.VARLIK&&VARLIK.hazir('ui')){ var D=Math.round(b.r*2.2); VARLIK.ciz(ctx,'ui','btn_krem',b.x-D/2,b.y-D/2,D,D); } else if(window.PX&&PX.isOn&&PX.pxDisc){ ctx.fillStyle='rgba(0,0,0,.35)'; PX.pxDisc(ctx,b.x+2,b.y+3,b.r); ctx.fill(); ctx.fillStyle='#1b1a22'; PX.pxDisc(ctx,b.x,b.y,b.r+2); ctx.fill(); ctx.fillStyle='#e0a93a'; PX.pxDisc(ctx,b.x,b.y,b.r); ctx.fill(); ctx.fillStyle='rgba(22,26,38,.95)'; PX.pxDisc(ctx,b.x,b.y,b.r-3); ctx.fill(); } else { ctx.fillStyle='rgba(18,24,38,.7)'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,TAU); ctx.fill(); ctx.strokeStyle='#ffd23f'; ctx.lineWidth=2; ctx.stroke(); } if((!pl.wep||pl.wep==='yumruk'||pl.wep==='el')&&window.VARLIK&&VARLIK.hazir('ui')){ var ci=Math.round(b.r*1.15); VARLIK.ciz(ctx,'ui','ik_canta',b.x-ci/2,b.y-ci/2,ci,ci); } else drawWepIcon(pl.wep,b.x,b.y-1,0.95,'#fff'); }
  if(!wheelOpen) return;
});
function drawWheelUI(){ if(!wheelOpen||!started) return;
  var cx=W/2, cy=H/2; ctx.fillStyle='rgba(6,8,14,.72)'; ctx.fillRect(0,0,W,H);
  if(window.PX&&PX.isOn&&PX.panel){ var FF=" 'Pixelify Sans',system-ui,sans-serif";
    if(window.VARLIK&&VARLIK.hazir('ui')) VARLIK.ciz(ctx,'ui','joy_taban',cx-48,cy-48,96,96); else { ctx.fillStyle='#1b1a22'; PX.pxDisc(ctx,cx,cy,44); ctx.fill(); ctx.fillStyle='#e0a93a'; PX.pxDisc(ctx,cx,cy,42); ctx.fill(); ctx.fillStyle='#2a2430'; PX.pxDisc(ctx,cx,cy,38); ctx.fill(); }
    for(var i=0;i<WN;i++){ var k=WEP_ORDER[i], am=-PI/2+i*TAU/WN, has=pl.weps[k], cur=pl.wep===k, ix=Math.round(cx+cos(am)*118), iy=Math.round(cy+sin(am)*118), tw=86, th=62;
      PX.panel(ix-tw/2,iy-th/2,tw,th,cur?'rgba(255,210,63,1)':(has?'rgba(24,30,44,1)':'rgba(40,42,50,1)'),cur?'#fff3c0':(has?'#7f93ad':'#4a5160'));
      drawWepIcon(k,ix,iy-9,1.45,has?(cur?'#111':'#fff'):'rgba(255,255,255,.35)');
      ctx.fillStyle=cur?'#1b1a22':(has?'#e8eef4':'rgba(255,255,255,.45)'); ctx.font='bold 11px'+FF; if(ctx.measureText(WEPS[k].n).width>tw-10) ctx.font='bold 9px'+FF; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(WEPS[k].n,ix,iy+12);
      if(has&&!WEPS[k].melee){ ctx.font='10px'+FF; ctx.fillStyle=cur?'#5a3d00':(pl.ammoW[k]>0?'#ffd23f':'#ff7a6a'); ctx.fillText(pl.ammoW[k]+' mermi',ix,iy+24); } else if(!has){ ctx.font='10px'+FF; ctx.fillText('— yok —',ix,iy+24); }
      ctx.globalAlpha=1; }
    ctx.fillStyle='#ffe9a8'; ctx.font='bold 12px'+FF; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('Silah',cx,cy-6); ctx.fillText('seç',cx,cy+8); return; }
  for(var i=0;i<WN;i++){ var k=WEP_ORDER[i], a0=-PI/2-PI/WN+i*TAU/WN, a1=a0+TAU/WN, has=pl.weps[k], cur=pl.wep===k;
    ctx.fillStyle=cur?'rgba(255,210,63,.95)':(has?'rgba(30,40,58,.95)':'rgba(60,66,80,.7)'); ctx.beginPath(); ctx.arc(cx,cy,160,a0+0.02,a1-0.02); ctx.arc(cx,cy,48,a1-0.02,a0+0.02,true); ctx.closePath(); ctx.fill();
    var am=(a0+a1)/2, ix=cx+cos(am)*106, iy=cy+sin(am)*106; drawWepIcon(k,ix,iy-6,1.5,has?(cur?'#111':'#fff'):'rgba(255,255,255,.25)');
    ctx.fillStyle=cur?'#111':(has?'#dfe8f2':'rgba(255,255,255,.3)'); ctx.font='bold 11px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(WEPS[k].n,ix,iy+18); if(has&&!WEPS[k].melee) ctx.fillText(pl.ammoW[k]+' mermi',ix,iy+31); }
  ctx.fillStyle='#fff'; ctx.font='bold 12px system-ui,sans-serif'; ctx.fillText('Silah seç',cx,cy);
}
if(window.topHudHooks) topHudHooks.push(drawWheelUI); else onBoot.push(function(){ (window.topHudHooks||hudHooks).push(drawWheelUI); });function weaponShopItems(){ var it=[];
  [['sopa','Beyzbol sopası',80,0],['tabanca','Tabanca + 24 mermi',350,24],['pompali','Pompalı + 10 fişek',950,10],['makineli','Makineli + 60 mermi',1700,60]].forEach(function(w){ var has=pl.weps[w[0]]; it.push({t:w[1],price:has?0:w[2],dis:has,ptxt:has?'Var':null,fn:function(){ giveWeapon(w[0],w[3]); selectWeapon(w[0]); }}); });
  [['tabanca','Tabanca mermisi ×24',45,24],['pompali','Fişek ×10',70,10],['makineli','Şarjör ×60',100,60]].forEach(function(w){ it.push({t:w[1],d:pl.weps[w[0]]?'Elinde '+pl.ammoW[w[0]]:'Önce silahı al',price:w[2],dis:!pl.weps[w[0]],fn:function(){ pl.ammoW[w[0]]+=w[3]; syncAmmo(); }}); });
  it.push({t:'Çelik yelek',d:'Hasarın %70\'ini emer (100 puan)',price:250,dis:pl.armor>=99,fn:function(){ pl.armor=100; }});
  return it; }

