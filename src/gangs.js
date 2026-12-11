// ===== Çeteler ve bölge kontrolü =====
'use strict';
var GANGS={
  kartal:{n:'Çarşı Kartalları',col:'#f1c40f',col2:'#1c1c1c',boss:'Kartal Rıza',lines:['Burası Kartalların mahallesi!','Kimsin lan sen, yeni misin?','Çarşıda izinsiz kuş uçmaz.','Rıza Abi\'ye selam söyle... ya da söyleme.']},
  liman:{n:'Liman Tayfası',col:'#1f4e79',col2:'#ecf0f1',boss:'Kaptan Haydar',lines:['Limana yabancı gemi yanaşmaz!','Burada dalga sadece denizde olur.','Haydar Reis görmesin seni.','Martılar bile bize haraç verir.']},
  tepe:{n:'Tepe Beyleri',col:'#f5f5f5',col2:'#8e44ad',boss:'Cenk Bey',lines:['Tepede tarz önemlidir, kardeşim.','O ayakkabılarla mı geldin buraya?','Cenk Bey randevusuz görüşmez.','Burada kahve 90 lira, haberin olsun.']}
};
var CREW={n:'Yeditepe Gençleri',col:'#2ecc71',col2:'#0b3d20'};
var turf={'Eski Çarşı':'kartal','Değirmenbahçe':'kartal','Eski Liman':'liman','Sahil Mahallesi':'liman','Yeşiltepe':'tepe','Çınaraltı':'tepe','Merkez Mahallesi':null,'Sanayi':null,'Yenişehir':null};
var gangRel={kartal:-5,liman:0,tepe:0};
var TURF_FLAG={'Eski Çarşı':[2,2],'Değirmenbahçe':[2,7],'Eski Liman':[2,10],'Sahil Mahallesi':[7,10],'Yeşiltepe':[11,3],'Çınaraltı':[11,7],'Sanayi':[13,2],'Yenişehir':[14,6]};
var war=null, gangT=0, gangsUnlocked=false;
function flagXY(d){ var f=TURF_FLAG[d]; return {x:(f[0]*BP+3.5)*T,y:(f[1]*BP+3.5)*T}; }
function gangHostile(g){ return g&&g!=='crew'&&(gangRel[g]<-25); }
function spawnGangMember(g,x,y,armed,aggro){
  var G=g==='crew'?CREW:GANGS[g]; var p=makePed(x,y,false); p.gang=g; p.col=Math.random()<.6?G.col:G.col2; p.pants=G.col2==='#ecf0f1'?'#1f2a38':G.col2; p.male=true; p.style=pick(['short','cap','bald','kasket']);
  p.hp=45; p.armed=armed?1:0; p.state='talk'; p.talkT=999; p.gangIdle=true; p.aggro=aggro?20:0; p.shootT=rnd(0.8,1.6); p.pers='sinirli'; p.sp=55; p.name=pick(NAMES_M)+(g==='crew'?' (ekip)':''); return p; }
function gangCount(near){ var n=0; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.gang&&p.state!=='dead'&&dist(p.x,p.y,pl.x,pl.y)<near) n++; } return n; }
updHooks.push(function(dt){
  if(!started) return;
  gangT-=dt; if(gangT<=0){ gangT=2.5;
    var d=districtAt(pl.x,pl.y), owner=turf[d];
    if(owner!==undefined&&owner!==null&&gangCount(900)<(owner==='crew'?4:6)&&Math.random()<.6){
      var pt=randomSidewalkPoint(pl.x,pl.y,380,700); if(pt&&districtAt(pt.x,pt.y)===d){ var n=rndi(2,3), armed=owner!=='crew'&&(gangsUnlocked||gangRel[owner]<-25)&&Math.random()<.45; for(var k=0;k<n;k++) spawnGangMember(owner,pt.x+rnd(-14,14),pt.y+rnd(-14,14),armed&&k===0,false); } }
  }
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(!p.gang||p.state==='dead') continue; gangAI(p,dt); }
});
function gangAI(p,dt){
  if(p.state==='flee'){ if(p.hp>20&&p.fear>1){ p.state='talk'; p.talkT=999; p.aggro=max(p.aggro,15); } return; }
  if(p.state!=='talk'&&p.state!=='fight'&&p.state!=='film'&&p.state!=='call'&&p.state!=='watch') return;
  if(p.state!=='talk'){ p.state='talk'; p.talkT=999; }
  var d=dist(p.x,p.y,pl.x,pl.y), crew=p.gang==='crew';
  if(crew){ // ekip: düşmanlara saldır
    var tgt=null,bd=320; for(var i=0;i<peds.length;i++){ var q=peds[i]; if(q.state==='dead'||!(q.gang&&q.gang!=='crew'&&(q.aggro>0||gangHostile(q.gang)))) continue; var dq=dist(p.x,p.y,q.x,q.y); if(dq<bd){bd=dq;tgt=q;} }
    if(tgt){ fightTarget(p,tgt,dt,bd); return; }
    if(d>140&&d<500&&!pl.veh){ var a0=atan2(pl.y-p.y,pl.x-p.x); p.a=a0; p.ph+=dt*8; pedMoveFree(p,cos(a0)*80*dt,sin(a0)*80*dt); }
    if(!p.say&&d<80&&Math.random()<dt*0.05) say(p,pick(['Abi, bölge bizde, merak etme.','Ekip burada!','Kartallar bir daha gelemez buraya.']),2.4);
    return; }
  if(p.aggro>0) p.aggro-=dt*0.5;
  var hostile=p.aggro>0||gangHostile(p.gang)||(war&&war.g===p.gang);
  if(!hostile||pl.dead){ // takılma
    if(d<110&&!p.say&&Math.random()<dt*0.25){ say(p,pick(GANGS[p.gang].lines),2.6); p.a=atan2(pl.y-p.y,pl.x-p.x); }
    p.idleT=(p.idleT||rnd(3,8))-dt; if(p.idleT<=0){ p.idleT=rnd(4,9); p.a=rnd(0,TAU); }
    return; }
  if(d>700){ p.aggro=0; return; }
  fightTarget(p,null,dt,d);
}
function fightTarget(p,q,dt,d){
  var tx=q?q.x:(pl.veh?pl.veh.x:pl.x), ty=q?q.y:(pl.veh?pl.veh.y:pl.y), a=atan2(ty-p.y,tx-p.x); p.a=a;
  if(p.armed){ if(d>170||!los(p.x,p.y,tx,ty)){ p.ph+=dt*9; pedMoveFree(p,cos(a)*95*dt,sin(a)*95*dt); } else if(d<70){ pedMoveFree(p,-cos(a)*50*dt,-sin(a)*50*dt); }
    p.shootT-=dt; if(p.shootT<=0&&d<320&&los(p.x,p.y,tx,ty)){ p.shootT=rnd(0.9,1.5); var aa=a+rnd(-0.12,0.12); bullets.push({x:p.x+cos(aa)*10,y:p.y+sin(aa)*10,vx:cos(aa)*560,vy:sin(aa)*560,life:0.65,from:q?'g':'c',dmg:5,tgt:q,owner:p}); if(d<600) sfx('shot'); addPart(p.x+cos(a)*12,p.y+sin(a)*12,0,0,0.05,6,'#fff2a0',0); } }
  else { if(d>20){ p.ph+=dt*10; pedMoveFree(p,cos(a)*120*dt,sin(a)*120*dt); } p.atkT=(p.atkT||0)-dt; if(d<24&&p.atkT<=0){ p.atkT=0.85; p.punch=0.15; sfx('punch'); if(q) hurtPed(q,8,p.x,p.y,false); else if(!pl.veh){ pl.hp-=4; pl.hurt=0.2; } } if(p.punch>0) p.punch-=dt; }
  if(!p.say&&Math.random()<dt*0.12) say(p,pick(['Vurun!','Kaçamazsın!','Mahalleye bulaşmak neymiş gör!','Abiler buraya!']),1.8);
}
// çete mermileri diğer peds'e (ekip vs çete)
updHooks.push(function(){ for(var i=bullets.length-1;i>=0;i--){ var b=bullets[i]; if(b.from!=='g'&&b.from!=='c') continue; if(!b.owner) continue;
  for(var j=0;j<peds.length;j++){ var q=peds[j]; if(q===b.owner||q.state==='dead'||q.state==='inside') continue; if(b.from==='c'&&!q.gang) continue; if(q.gang===b.owner.gang) continue; if(dist(q.x,q.y,b.x,b.y)<10){ hurtPed(q,b.dmg+3,b.x-b.vx*0.1,b.y-b.vy*0.1,false); bullets.splice(i,1); break; } } } });
eventListeners.push(function(kind,x,y,sev,byPlayer,victim){
  if(!byPlayer) return;
  if(victim&&victim.gang&&victim.gang!=='crew'){ var g=victim.gang; gangRel[g]=max(-100,gangRel[g]-(kind==='kill'?12:5));
    for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.gang===g&&p.state!=='dead'&&dist(p.x,p.y,x,y)<600){ p.aggro=25; if(p.state==='flee'){ p.state='talk'; p.talkT=999; } } } }
  if((kind==='shot'||kind==='boom')){ for(var j=0;j<peds.length;j++){ var q=peds[j]; if(q.gang&&q.gang!=='crew'&&q.state!=='dead'&&dist(q.x,q.y,x,y)<300&&turf[districtAt(q.x,q.y)]===q.gang){ q.aggro=max(q.aggro,15); } } }
});
// ---- bölge savaşı ----
interactProviders.push(function(){
  if(pl.veh||war) return null; var d=districtAt(pl.x,pl.y), o=turf[d]; if(!o||o==='crew'||!TURF_FLAG[d]) return null; var f=flagXY(d); if(dist(pl.x,pl.y,f.x,f.y)>50) return null;
  return {label:'Bölge savaşı',pri:9,x:f.x,y:f.y,fn:function(){ if(pl.wep==='yumruk'&&!pl.weps.tabanca){ toast('Silahsız savaş açılmaz! Önce silahçıya uğra.',3); return; } startWar(d); }};
});
function startWar(d){ var g=turf[d]; war={d:d,g:g,wave:0,left:0,T:200,f:flagXY(d),members:[]}; gangRel[g]=min(gangRel[g],-40); toast(GANGS[g].n+' ile '+d+' için savaş başladı! 3 dalga.',3.5); sfx('ok'); nextWave(); if(window.civilPost) civilPost('@yeditepe_haber',d+' karıştı! '+GANGS[g].n+' ile bilinmeyen biri arasında çatışma çıktı.'); }
function nextWave(){ war.wave++; war.members=[]; var n=3+war.wave; for(var k=0;k<n;k++){ var pt=randomSidewalkPoint(war.f.x,war.f.y,250,450)||{x:war.f.x+rnd(-200,200),y:war.f.y+rnd(-200,200)}; var p=spawnGangMember(war.g,pt.x,pt.y,Math.random()<0.35+war.wave*0.15,true); p.aggro=99; war.members.push(p); } toast(war.wave+'. dalga geliyor! ('+n+' kişi)',2.5); }
updHooks.push(function(dt){
  if(!war) return; war.T-=dt; var alive=war.members.filter(function(p){ return p.state!=='dead'&&peds.indexOf(p)>=0; }); war.left=alive.length;
  if(pl.dead||dist(pl.x,pl.y,war.f.x,war.f.y)>900||war.T<=0){ toast('Bölge savaşı kaybedildi.',3); war.members.forEach(function(p){ p.aggro=10; }); war=null; return; }
  if(war.left===0){ if(war.wave<3) nextWave(); else { var d=war.d, g=war.g; turf[d]='crew'; toast(d+' artık '+CREW.n+' bölgesi! Saatlik +₺60 haraç... yani "esnaf katkısı".',4); addMoney(300,pl.x,pl.y-20); sfx('ok'); repChange(d,10); if(window.civilPost) civilPost('@'+d.toLowerCase().replace(/[^a-zçğıöşü]/g,'')+'_sakini',d+'\'de çete değişti. Yeni gençler kibar, simitçiye bile selam veriyorlar.'); for(var k=0;k<3;k++) spawnGangMember('crew',war.f.x+rnd(-30,30),war.f.y+rnd(-30,30),true,false); war=null; if(window.saveGame) saveGame(); } }
});
var _turfIncH=-1;
updHooks.push(function(){ var h=floor(clockMin/60); if(_turfIncH<0){ _turfIncH=h; return; } if(h!==_turfIncH){ _turfIncH=h; var n=0; for(var k in turf) if(turf[k]==='crew') n++; if(n){ money+=n*60; floatText(pl.x,pl.y-38,'Bölge +'+fmtMoney(n*60),'#2ecc71'); } } });
// ---- çizim ----
worldMidHooks.push(function(vis){
  for(var d in TURF_FLAG){ var f=flagXY(d), o=turf[d]; if(!vis(f.x-40,f.y-60,80,90)) continue; var G=o==='crew'?CREW:(o?GANGS[o]:null); if(!G) continue;
    ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(f.x+4,f.y+3,6,3,0,0,TAU); ctx.fill(); ctx.strokeStyle='#ddd'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(f.x,f.y-30); ctx.stroke();
    var w=sin(time*5)*2; ctx.fillStyle=G.col; ctx.beginPath(); ctx.moveTo(f.x,f.y-30); ctx.lineTo(f.x+22,f.y-27+w); ctx.lineTo(f.x,f.y-18); ctx.fill(); ctx.fillStyle=G.col2; ctx.beginPath(); ctx.arc(f.x+8,f.y-25.5+w/2,2.6,0,TAU); ctx.fill();
    if(war&&war.d===d){ ctx.strokeStyle='rgba(255,60,60,'+(0.5+0.4*sin(time*8))+')'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(f.x,f.y,40,0,TAU); ctx.stroke(); } }
  // çete üyeleri: renkli bant
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(!p.gang||p.state==='dead'||!vis(p.x-15,p.y-15,30,30)) continue; var G2=p.gang==='crew'?CREW:GANGS[p.gang]; ctx.strokeStyle=G2.col; ctx.lineWidth=2; ctx.globalAlpha=0.8; ctx.beginPath(); ctx.arc(p.x,p.y,11,0,TAU); ctx.stroke(); ctx.globalAlpha=1;
    if(p.armed&&(p.aggro>0||gangHostile(p.gang))){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a); ctx.fillStyle='#222'; ctx.fillRect(9,2,9,2.6); ctx.restore(); } }
});
var TC=null; /* bölge renkleri piksel mini haritada önbellekli tek katman (karede ~200 fillRect yerine 1 drawImage) */
mmHooks.push(function(P,dot,mx0,my0,ms){
  if(window._mmPx&&window._mmM&&window._mmS){ var M=window._mmM, S=window._mmS, sig=JSON.stringify(turf)+'|'+M.w+'x'+M.h; if(!TC||TC.sig!==sig){ var c=document.createElement('canvas'); c.width=M.w; c.height=M.h; var g=c.getContext('2d'); g.globalAlpha=0.16;
      for(var bj0=0;bj0<12;bj0++) for(var bi0=0;bi0<NBX;bi0++){ var d0=districtAt((bi0*BP+5)*T,(bj0*BP+5)*T), o0=turf[d0]; if(!o0) continue; var G0=o0==='crew'?CREW:GANGS[o0]; var a0=M.P(bi0*BP*T,bj0*BP*T), b0=M.P((bi0+1)*BP*T,(bj0+1)*BP*T); g.fillStyle=G0.col==='#f5f5f5'?G0.col2:G0.col; g.fillRect(a0[0],a0[1],b0[0]-a0[0],b0[1]-a0[1]); }
      TC={c:c,sig:sig}; }
    var s0x=Math.max(0,S[0]), s0y=Math.max(0,S[1]), s1x=Math.min(M.w,S[0]+S[4]), s1y=Math.min(M.h,S[1]+S[4]); if(s1x>s0x&&s1y>s0y) ctx.drawImage(TC.c,s0x,s0y,s1x-s0x,s1y-s0y,S[2]+(s0x-S[0]),S[3]+(s0y-S[1]),s1x-s0x,s1y-s0y);
    for(var d3 in TURF_FLAG){ var f3=flagXY(d3); dot(f3.x,f3.y,3,turf[d3]==='crew'?'#2ecc71':'#ff4d4d'); } return; }
  ctx.globalAlpha=0.16;
  for(var bj=0;bj<12;bj++) for(var bi=0;bi<NBX;bi++){ var d=districtAt((bi*BP+5)*T,(bj*BP+5)*T), o=turf[d]; if(!o) continue; var G=o==='crew'?CREW:GANGS[o]; var a=P(bi*BP*T,bj*BP*T), b=P((bi+1)*BP*T,(bj+1)*BP*T); ctx.fillStyle=G.col==='#f5f5f5'?G.col2:G.col; ctx.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]); }
  ctx.globalAlpha=1;
  for(var d2 in TURF_FLAG){ var f=flagXY(d2); dot(f.x,f.y,3,turf[d2]==='crew'?'#2ecc71':'#ff4d4d'); }
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.gang&&p.gang!=='crew'&&p.state!=='dead'&&(p.aggro>0||gangHostile(p.gang))) dot(p.x,p.y,2,'#ff9f1a'); }
});
hudHooks.push(function(){ if(!war) return; var s=war.d+' savaşı · Dalga '+war.wave+'/3 · Kalan '+war.left+' · '+Math.ceil(war.T)+' sn'; ctx.font='bold 14px system-ui,sans-serif'; var w=ctx.measureText(s).width+24; ctx.fillStyle='rgba(120,0,0,.75)'; rr(ctx,W/2-w/2,46,w,24,12); ctx.fill(); ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(s,W/2,58); });
// managePop: çete savaşçılarını uzaktan silme

