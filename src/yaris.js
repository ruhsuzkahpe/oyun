// yaris.js — gece sokak yarışları (Sahil Yolu, 21:00–04:00): bahisli, 3 rakip, checkpoint'li tur.
// Rakipler yol ağında hedefe en yakın kavşağı seçerek sürer (v.goal), ışıklarda durmaz, hafif "lastik lastiğe" denge.
(function(){
var ROUTES=[
 {n:'Sahil Turu',cp:[[6,12],[12,12],[12,8],[9,6],[5,6],[2,9],[2,12],[6,12]]},
 {n:'Çarşı Dolambacı',cp:[[6,12],[4,9],[1,6],[1,2],[5,1],[7,4],[6,8],[6,12]]},
 {n:'Tepe Sprinti',cp:[[6,12],[9,10],[12,7],[12,2],[9,0],[6,3],[7,9],[6,12]]}
];
var START={i:6,j:12}, race=null, RNAMES=['Drift Cemil','Turbo Kenan','Egzoz Sinan','Jant Burak','Neon Volkan','Viraj Selin'];
function sx(){ return nodeX(START.i)+2.2*T; } function sy(){ return nodeY(START.j); }
function open(){ var h=gameHour(); return h>=21||h<4; }
function cpXY(r,k){ var c=r.route.cp[k]; return {x:nodeX(c[0]),y:nodeY(c[1])}; }
interactProviders.push(function(){
  if(race||!pl.veh||!open()) return null; var v=pl.veh, s=Math.hypot(v.vx,v.vy); if(s>40||dist(v.x,v.y,sx(),sy())>120) return null;
  return {label:'Sokak yarışı',pri:6,x:sx(),y:sy(),fn:raceMenu};
});
function raceMenu(){ var ri=floor(dayCount+clockMin/180)%ROUTES.length, R=ROUTES[ri];
  var items=[100,300,600].map(function(b){ return {t:'Bahis '+fmtMoney(b),d:'1.: '+fmtMoney(b*3)+' • 2.: paran geri • 3-4.: kaybedersin',price:b,closeAfter:true,fn:function(){ startRace(R,b); }}; });
  items.push({t:'Sadece şeref için',d:'Bahissiz, ödül ₺50',closeAfter:true,fn:function(){ startRace(R,0); }});
  openMenu({title:'Gece Yarışı — '+R.n,sub:'Drift Cemil: "Polis görürse dağılırız. Kaybeden çay ısmarlar."',items:items,col:'#ff6b9a'}); }
function startRace(R,bet){
  var v=pl.veh; if(!v) return;
  race={route:R,bet:bet,cp:1,t:-3.2,racers:[],done:false,pos:0,finished:[],veh:v};
  // oyuncuyu çizgiye diz; start çizgisindeki NPC trafiğini temizle
  for(var q=vehicles.length-1;q>=0;q--){ var o=vehicles[q]; if(o!==v&&o.driver==='npc'&&!o.owned&&!o.keep&&dist(o.x,o.y,sx(),sy())<320) vehicles.splice(q,1); }
  v.x=sx(); v.y=sy()-0.7*T*0; v.a=0; v.vx=v.vy=0;
  var lane=laneOff(0);
  for(var k=0;k<3;k++){ var c=makeVeh('spor',0,0,0,pick(['#ff2e63','#08d9d6','#f9ed69','#a29bfe','#ff9f43','#1dd1a1'])); c.driver='npc'; c.mode='drive';
    placeOnRoad(c,START.i+1,START.j,0,0.5); c.x=sx()-(k+1)*58; c.y=nodeY(START.j)+(k%2?lane[1]:-lane[1]); c.a=0; c.vx=c.vy=0;
    c.racer={name:RNAMES[(k+dayCount)%RNAMES.length],cp:1,skill:rnd(0.92,1.08),fin:0}; c.keep=true; c.halt=true; c.ai.cruise=320; c.P=Object.assign({},c.P,{maxv:c.P.maxv*0.95});
    race.racers.push(c); vehSay(c,pick(['Kaybeden çay ısmarlar!','Bu gece benim gecem.','Jantlarım parlıyor bak!','Arkamdan toz yut!']),3); }
  v.x=sx()+30; v.y=nodeY(START.j)+lane[1]; toast(R.n+': '+R.cp.length+' kontrol noktası. Hazır ol!',2.5); sfx('ok');
}
function endRace(msg,place){ var R=race; race=null; if(!R) return;
  R.racers.forEach(function(c){ c.racer=null; c.keep=false; c.goal=null; c.halt=false; if(c.driver==='npc'&&window.reAttachAI) reAttachAI(c); });
  if(place){ var pay=place===1?(R.bet?R.bet*3:50):place===2?R.bet:0; if(pay) addMoney(pay,pl.x,pl.y-30);
    toast((place===1?'BİRİNCİ! ':place+'. oldun. ')+(pay?'+'+fmtMoney(pay):'Bahsi kaybettin.'),4); if(place===1){ if(window.unlock) unlock('yaris'); if(window.gainXP) gainXP(50); if(window.civilPost) civilPost('@gece_surucu','Dün gece Sahil Yolu\'nda biri Drift Cemil\'i geçti. Cemil hâlâ çay ısmarlamadı.'); repChange('Sahil Mahallesi',-1); } }
  else toast(msg,3);
}
if(window.ACH) ACH.push(['yaris','Sahil Yolu Kralı','Bir gece yarışını birinci bitir',0]);
updHooks.push(function(dt){
  if(!race) return; var R=race, v=pl.veh;
  if(pl.dead){ endRace('Yarış bitti.'); return; }
  if(v!==R.veh){ R.off=(R.off||0)+dt; if(R.off>6){ endRace('Arabadan indin, yarış senin için bitti. Bahis yandı.'); return; } } else R.off=0;
  if(heat>=2&&!R.copWarn){ R.copWarn=true; R.racers.forEach(function(c){ vehSay(c,'Polis! Dağılın!',2.5); }); endRace('Polis geldi, yarış dağıldı! Bahis yandı.'); return; }
  R.t+=dt;
  if(R.t<0){ // geri sayım
    if(v){ v.vx*=0.8; v.vy*=0.8; } var n=Math.ceil(-R.t); if(n!==R.lastN){ R.lastN=n; if(window.tone) tone(n>0?520:880,0.15,'square',0.05); }
    return; }
  if(!R.go){ R.go=true; R.racers.forEach(function(c){ c.halt=false; var p=cpXY(R,1); c.goal={x:p.x,y:p.y,r:0}; if(window.chooseNext) chooseNext(c); }); if(window.tone) tone(1040,0.3,'square',0.06); }
  // oyuncu kontrol noktası
  var P=cpXY(R,R.cp); if(v&&dist(v.x,v.y,P.x,P.y)<120){ R.cp++; sfx('ok'); if(R.cp>=R.route.cp.length){ R.finished.push('player'); var place=R.finished.length; R.racers.forEach(function(c){ c.racer&&(c.racer.done=1); }); endRace('',place); return; } }
  // rakipler
  var pProg=R.cp*10000-dist(pl.x,pl.y,P.x,P.y);
  for(var i=0;i<R.racers.length;i++){ var c=R.racers[i], rc=c.racer; if(!rc||rc.fin) continue; if(c.dead||vehicles.indexOf(c)<0){ rc.fin=-1; continue; }
    var q=cpXY(R,rc.cp); if(dist(c.x,c.y,q.x,q.y)<130){ rc.cp++; if(rc.cp>=R.route.cp.length){ rc.fin=1; R.finished.push(c); c.halt=true; vehSay(c,pick(['Hahaha! Çaylar senden!','Bitti bu iş!']),3); continue; } q=cpXY(R,rc.cp); c.goal={x:q.x,y:q.y,r:0}; }
    var prog=rc.cp*10000-dist(c.x,c.y,q.x,q.y), gap=prog-pProg; // + ise önde
    c.ai.cruise=clamp(330*rc.skill-gap*0.035,250,400); c.ignore=max(c.ignore||0,0); if(c.blocked>1.2){ c.ignore=1.2; c.blocked=0; }
  }
  if(R.t>240) endRace('Süre doldu, yarış dağıldı.');
});
// çizim
worldMidHooks.push(function(vis){
  if(!race&&open()&&vis(sx()-80,sy()-80,160,160)){ var t=time; ctx.save(); ctx.translate(sx(),sy()); ctx.strokeStyle='rgba(255,107,154,.9)'; ctx.lineWidth=3; ctx.setLineDash([8,6]); ctx.beginPath(); ctx.arc(0,0,60+Math.sin(t*3)*4,0,TAU); ctx.stroke(); ctx.setLineDash([]);
    for(var k=0;k<6;k++){ ctx.fillStyle=k%2?'#fff':'#111'; ctx.fillRect(-36+k*12,-6,12,6); ctx.fillStyle=k%2?'#111':'#fff'; ctx.fillRect(-36+k*12,0,12,6); } ctx.restore(); }
  if(!race) return; var R=race, P=cpXY(R,R.cp); ctx.save(); ctx.strokeStyle='#ff6b9a'; ctx.lineWidth=5; ctx.globalAlpha=0.85; ctx.beginPath(); ctx.arc(P.x,P.y,100+Math.sin(time*5)*6,0,TAU); ctx.stroke(); ctx.restore();
  if(R.cp+1<R.route.cp.length){ var Q=cpXY(R,R.cp+1); ctx.save(); ctx.globalAlpha=0.35; ctx.strokeStyle='#ff6b9a'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(Q.x,Q.y,80,0,TAU); ctx.stroke(); ctx.restore(); }
});
worldTopHooks.push(function(){ if(!race||!window.drawGuideArrow) return; var P=cpXY(race,race.cp); if(dist(pl.x,pl.y,P.x,P.y)>140) drawGuideArrow(P.x,P.y,'#ff6b9a'); });
hudHooks.push(function(){ if(!race) return; var R=race;
  if(R.t<0){ var n=Math.ceil(-R.t); txt(n>0?String(n):'BAŞLA!',W/2,H*0.42,64,n>0?'#ff6b9a':'#7CFC7C','center'); return; }
  var P=cpXY(R,R.cp), me=R.cp*10000-dist(pl.x,pl.y,P.x,P.y), place=1+R.finished.length;
  R.racers.forEach(function(c){ var rc=c.racer; if(!rc||rc.fin) return; var q=cpXY(R,rc.cp); if(rc.cp*10000-dist(c.x,c.y,q.x,q.y)>me) place++; });
  var s='🏁 '+R.route.n+'  •  Sıra '+place+'/4  •  Nokta '+R.cp+'/'+(R.route.cp.length-1)+'  •  '+R.t.toFixed(1)+' sn';
  ctx.save(); ctx.font='bold 14px system-ui,sans-serif'; var w=ctx.measureText(s).width+24; ctx.fillStyle='rgba(30,8,20,.7)'; rr(ctx,W/2-w/2,H-78,w,26,13); ctx.fill(); ctx.restore(); txt(s,W/2,H-65,14,'#ffd6e6','center'); });
mmHooks.push(function(Pm,dot){ if(race){ var P=cpXY(race,race.cp); dot(P.x,P.y,4.5,(floor(time*3)%2)?'#fff':'#ff6b9a'); race.racers.forEach(function(c){ if(c.racer) dot(c.x,c.y,2.5,'#ff6b9a'); }); } else if(open()) dot(sx(),sy(),3,'#ff6b9a'); });
window.yarisDbg={get race(){return race;},startRace:startRace,ROUTES:ROUTES,sx:sx,sy:sy};
})();

