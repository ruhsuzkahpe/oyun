'use strict';
// ===================== kontak.js — park halindeki araçları düz kontak + araç alarmı =====================
// Sokakta park etmiş (sahibi olan) araçlar artık anında çalışmaz: kısa bir zamanlama oyunu (3 isabet) ya da "Camı kır" (hızlı ama alarm büyük ihtimalle çalar).
// Alarm: korna + dörtlü flaşör, meraklı kalabalık toplanır, biri polisi arayabilir, bazen araç sahibi koşarak gelir.
var HW=null, KN={alarms:[]};
(function(){
  var _sp=window.spawnParked; window.spawnParked=function(){ var n0=vehicles.length; _sp.apply(this,arguments); for(var i=n0;i<vehicles.length;i++){ var v=vehicles[i]; if(dist(v.x,v.y,HOSPXY.x,HOSPXY.y)>320) v.street=true; } };
  var _ev=window.enterVehicle; window.enterVehicle=function(v){ var elig=hwEligible(v); _ev.apply(this,arguments); if(elig&&pl.veh===v) hwStart(v); };
  var _xv=window.exitVehicle; window.exitVehicle=function(){ if(HW){ HW=null; } return _xv.apply(this,arguments); };
  var _up=window.updatePlayer; window.updatePlayer=function(dt,ctl){ _up.apply(this,arguments); if(HW&&pl.veh===HW.v){ var inp=HW.v.inp; inp.thr=0; inp.str=0; inp.hb=1; } };
})();
function hwEligible(v){
  if(!v||!v.street||v.hwDone||v.owned||v.keep||v.sqCar||v.driver||v.type==='polis'||v.type==='ambulans'||v.type==='otobus') return false;
  if(window.curM&&curM()) return false; if(window.mission) return false; if(window.yarisDbg&&yarisDbg.active) return false;
  return true;
}
function hwStart(v){
  var hard=v.type==='spor'?0.11:(v.type==='taksi'?0.16:0.19), hot=floor(heat)>=1;
  HW={v:v,hits:0,need:hot?2:3,ph:Math.random(),zc:0.25+Math.random()*0.5,zw:hard,miss:0,spd:hot?1.1:0.85,flash:0,msg:'Torpidonun altındaki kabloları bul…'};
  v.inp.thr=0;
}
function hwRect(){ var w=min(330,W*0.46), h=104; return {x:W/2-w/2,y:H-h-18,w:w,h:h}; }
function hwBtns(){ var R=hwRect(); return {ok:{x:R.x+R.w-118,y:R.y+R.h-44,w:106,h:36}, kir:{x:R.x+12,y:R.y+R.h-40,w:96,h:30}}; }
function hwTry(){
  if(!HW) return; var p=1-Math.abs(((HW.ph*2)%2)-1), d=Math.abs(p-HW.zc);
  if(d<=HW.zw/2){ HW.hits++; HW.flash=0.25; tone(880+HW.hits*120,0.06,'square',0.05); addPart(HW.v.x,HW.v.y,0,-20,0.3,3,'#ffe28a',0); HW.zc=0.15+Math.random()*0.7; HW.spd+=0.12; HW.msg=['','Kırmızıyla siyah…','Bir tane daha…','Hadi be…'][min(3,HW.hits)];
    if(HW.hits>=HW.need) hwDone(false); }
  else { HW.miss++; HW.flash=-0.3; sfx('hit'); for(var i=0;i<5;i++) addPart(HW.v.x+rnd(-6,6),HW.v.y+rnd(-6,6),rnd(-60,60),rnd(-60,60),0.25,2,'#fff2a0',0);
    HW.msg=pick(['Çarptı! Parmakların karıncalandı.','Yanlış kablo.','Sakin… nefes al.']);
    var ac=HW.v.type==='spor'?0.45:0.28; if(!HW.v.alarm&&Math.random()<ac) startAlarm(HW.v,'kablo'); }
}
function hwDone(broke){
  var v=HW.v; HW=null; v.hwDone=true; v.inp.hb=0;
  if(broke){ for(var i=0;i<14;i++) addPart(v.x+rnd(-10,10),v.y+rnd(-8,8),rnd(-90,90),rnd(-90,90),0.5,2.2,'rgba(200,230,255,.9)',0); sfx('crash'); v.glass=1; if(Math.random()<0.75) startAlarm(v,'cam'); }
  tone(110,0.25,'sawtooth',0.05,220); toast(broke?'Camı indirdin, motor çalıştı.':'Motor çalıştı!',1.6);
  if(Math.random()<0.22){ var r=Math.random(), m;
    if(r<0.45){ m=floor(rnd(15,90)); money+=m; toast('Torpidoda bozukluk: '+fmtMoney(m),2.4); }
    else if(r<0.7) toast(pick(['Torpidoda 2009 tarihli bir trafik cezası var. Ödenmemiş.','Koltuk altından yarım paket leblebi çıktı.','Dikiz aynasında "Maşallah" yazılı nazar boncuğu sallanıyor.','Teyp çalışıyor: içinde bir arabesk kaset kalmış.']),3);
    else { toast('Arka koltukta bir bebek koltuğu… Boş. Neyse ki.',3); } }
  if(window.dailyInc) dailyInc('kontak');
  if(window.npcEvent) npcEvent('jack',v.x,v.y,1,true);
}
uiTaps.unshift(function(x,y){ if(!HW||!pl.veh) return false; var B=hwBtns(); if(inRect(x,y,B.kir)){ hwDone(true); return true; } if(inRect(x,y,B.ok)||inRect(x,y,hwRect())){ hwTry(); return true; } return false; });
window.addEventListener('keydown',function(e){ if(HW&&(e.code==='Space'||e.code==='KeyF')){ hwTry(); e.preventDefault(); } });
updHooks.push(function(dt){ if(!HW) return; if(pl.veh!==HW.v){ HW=null; return; } HW.ph+=dt*HW.spd*0.5; HW.flash*=0.9; });
hudHooks.push(function(){ if(!HW||!pl.veh) return; var R=hwRect(), B=hwBtns();
  ctx.save(); ctx.fillStyle='rgba(16,20,28,.86)'; rr(ctx,R.x,R.y,R.w,R.h,14); ctx.fill(); ctx.strokeStyle=HW.flash>0.05?'#7CFC9a':(HW.flash<-0.05?'#ff6b6b':'rgba(255,255,255,.15)'); ctx.lineWidth=2; rr(ctx,R.x,R.y,R.w,R.h,14); ctx.stroke();
  txt('🔧 Düz kontak',R.x+14,R.y+18,14,'#ffd23f','left',true); txt(HW.msg,R.x+R.w-14,R.y+18,11,'#cfd8e3','right');
  var bx=R.x+14, by=R.y+32, bw=R.w-28, bh=14; ctx.fillStyle='#2a3140'; rr(ctx,bx,by,bw,bh,7); ctx.fill();
  ctx.fillStyle='rgba(60,200,110,.85)'; rr(ctx,bx+bw*(HW.zc-HW.zw/2),by,bw*HW.zw,bh,6); ctx.fill();
  var p=1-Math.abs(((HW.ph*2)%2)-1); ctx.fillStyle='#fff'; ctx.fillRect(bx+bw*p-2,by-4,4,bh+8);
  for(var i=0;i<HW.need;i++){ ctx.fillStyle=i<HW.hits?'#7CFC9a':'#3a4252'; ctx.beginPath(); ctx.arc(R.x+R.w/2-((HW.need-1)*9)+i*18,R.y+R.h-24,6,0,TAU); ctx.fill(); }
  ctx.fillStyle='#2f9e5a'; rr(ctx,B.ok.x,B.ok.y,B.ok.w,B.ok.h,10); ctx.fill(); txt('BAĞLA',B.ok.x+B.ok.w/2,B.ok.y+B.ok.h/2+1,15,'#fff','center',true);
  ctx.fillStyle='#5a2a2a'; rr(ctx,B.kir.x,B.kir.y,B.kir.w,B.kir.h,9); ctx.fill(); txt('Camı kır',B.kir.x+B.kir.w/2,B.kir.y+B.kir.h/2+1,12,'#ffd6d6','center',true);
  ctx.restore(); });

// ---------- alarm ----------
var CROWD_L=['Kimin arabası bu?','Yine mi bu alarm!','Biri baksın şuna!','Bu saatte alarm mı olur?','Hırsız mı var?','Kapatın şunu, bebek uyuyor!','Ben polisi arıyorum!','Her gece aynı araba!'];
function startAlarm(v,why){
  if(v.alarm>0) return; v.alarm=14; v.alT=0; KN.alarms.push(v); v.crowd=[];
  var near=0; for(var i=0;i<peds.length&&v.crowd.length<4;i++){ var p=peds[i]; if(p.cop||p.state==='dead'||p.state==='inside'||p.att||p.thief||p.vendor) continue; var d=dist(p.x,p.y,v.x,v.y); if(d<320){ near++; if(Math.random()<0.75&&(p.state==='walk'||p.state==='act')){ p.state=(v.crowd.length===1&&Math.random()<.5)?'film':'watch'; p.tx=v.x; p.ty=v.y; p.actT=rnd(6,11); p.posted=false; v.crowd.push(p); } } }
  if(policeNear(450)) crime(1); else if(near>0&&Math.random()<0.45) v.callT=rnd(3.5,6);
  if(Math.random()<(why==='cam'?0.35:0.22)&&window.sokakDbg&&dist(v.x,v.y,pl.x,pl.y)<200){ v.ownerT=rnd(1.5,3); }
}
updHooks.push(function(dt){
  for(var i=KN.alarms.length-1;i>=0;i--){ var v=KN.alarms[i]; v.alarm-=dt; v.alT+=dt;
    if(v.alarm<=0||v.dead){ v.alarm=0; KN.alarms.splice(i,1); continue; }
    var dp=dist(v.x,v.y,pl.x,pl.y);
    if(v.alT>0.55){ v.alT=0; v.hornT=0.3; if(dp<650) tone(v.alarm%1.1<0.55?740:620,0.22,'square',0.035*clamp(1-dp/650,0,1)); }
    for(var k=0;k<v.crowd.length;k++){ var p=v.crowd[k]; if(!p||p.state==='dead') continue; if(p.state==='watch'||p.state==='film'){ p.tx=v.x; p.ty=v.y; if(!(p.sayT>0)&&Math.random()<dt*0.25) say(p,pick(CROWD_L),2.4); } }
    if(v.callT>0){ v.callT-=dt; if(v.callT<=0&&((dp<700&&pl.veh===v)||dp<260)){ crime(0.7); toast('Bir komşu polisi aradı: "Araba çalıyorlar!"',2.4); if(window.civilPost&&Math.random()<.5) civilPost('@balkondan_bakan','Gece gece alarm, adam arabaya biniyor. Polisi aradım, 15 dakikadır bekliyorum.'); } }
    if(v.ownerT>0){ v.ownerT-=dt; if(v.ownerT<=0){ var o=sokakDbg.spawnAtt('sahip'); if(o){ var a2=atan2(pl.y-v.y,pl.x-v.x)+PI; o.x=v.x+cos(a2)*140; o.y=v.y+sin(a2)*140; o.hp=40; o.sp=88; o.reason=pick(['Arabamdan in! Taksidi o daha bitmedi!','Hey! O benim arabam! Kaskom bile yok!','Lan! Daha geçen ay boyattım onu!']); say(o,o.reason,3); } } }
  }
  // sert çarpışmada park halindeki sokak aracının alarmı
  for(var j=0;j<vehicles.length;j++){ var q=vehicles[j]; if(!q.street||q.driver||q.alarm>0||q.hwDone) continue; if(q.impactT>0.2&&!q._imp){ q._imp=1; if(Math.random()<0.6) startAlarm(q,'carp'); } else if(q.impactT<=0) q._imp=0; }
});
worldTopHooks.push(function(vis){ if(!KN.alarms.length) return; var on=(time*3)%1<0.5; if(!on) return; ctx.save(); ctx.globalCompositeOperation='lighter';
  for(var i=0;i<KN.alarms.length;i++){ var v=KN.alarms[i]; if(!vis(v.x-60,v.y-60,120,120)) continue; var c=cos(v.a), s=sin(v.a);
    [[0.45,0.36],[0.45,-0.36],[-0.45,0.36],[-0.45,-0.36]].forEach(function(o){ var x=v.x+c*v.L*o[0]-s*v.Wd*o[1], y=v.y+s*v.L*o[0]+c*v.Wd*o[1]; ctx.drawImage(tintGlow('#ffa21f'),x-13,y-13,26,26); }); }
  ctx.restore(); });
window.extraLightHooks=window.extraLightHooks||[];
window.extraLightHooks.push(function(l,S,z){ if(!KN.alarms.length||(time*3)%1>=0.5) return; for(var i=0;i<KN.alarms.length;i++){ var v=KN.alarms[i], s=S(v.x,v.y), r=60*z; l.drawImage(lightSpr,s[0]-r,s[1]-r,r*2,r*2); } });
window.kontakDbg={get HW(){return HW;},start:hwStart,tryHit:hwTry,alarm:startAlarm,KN:KN,elig:hwEligible};

