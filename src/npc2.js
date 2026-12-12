'use strict';
// ===================== NPC davranışı, tepkiler, konuşmalar, çizim =====================
var rep={}, viral=0, lastCivilT=-99;
function repGet(d){ return rep[d]||0; }
function repChange(d,v){ rep[d]=clamp((rep[d]||0)+v,-100,100); }
function say(p,txt,dur){ p.say=txt; p.sayT=dur||3; }
function updatePed(p,dt){
  if(p.state==='dead'||p.cop||p.state==='flee'){ var was=p.state; updatePedCore(p,dt); if(was==='flee'&&p.state==='walk'){ p.path=null; } if(p.sayT>0) p.sayT-=dt; return; }
  if(p.sayT>0){ p.sayT-=dt; if(p.sayT<=0) p.say=null; }
  p.barkT-=dt;
  var rain=weather.rain>0.3&&p.acc!=='umbrella';
  switch(p.state){
    case 'inside': p.actT-=dt; if(p.actT<=0){ p.state='walk'; if(p.destKind==='shop'&&Math.random()<.7) p.acc='bag'; pickDest(p); } return;
    case 'talk': p.talkT-=dt; if(p.talkT<=0){ p.state=p.prevState||'walk'; } return;
    case 'film': case 'watch':
      p.actT-=dt; p.a=atan2(p.ty-p.y,p.tx-p.x);
      var dd=dist(p.x,p.y,p.tx,p.ty); if(dd<70){ pedMove(p,-cos(p.a)*40*dt,-sin(p.a)*40*dt); }
      if(p.state==='film'&&p.actT<3&&!p.posted){ p.posted=true; viral++; if(window.civilFromFilm) civilFromFilm(p); }
      if(p.actT<=0){ p.state='walk'; p.path=null; }
      return;
    case 'call':
      p.actT-=dt; if(p.actT<=0){ p.state='walk'; p.path=null; if(!pl.dead){ if(!window.__callOK||__callOK()){ crime(heat<1?0.7:0.3,heat<1?1.6:null); toast(p.name+' polisi aradı! ☎',2.2); } else say(p,pick(['Polis yolda, bekle sen!','Aradım bile!','Plakanı... yüzünü aldım!']),2); } } return;
    case 'fight':
      p.actT-=dt; var tx=pl.x,ty=pl.y, d=dist(p.x,p.y,tx,ty);
      if(pl.veh||pl.dead||p.actT<=0){ p.state='walk'; p.path=null; if(pl.veh) say(p,'Kaç bakalım, kaç!',2); return; }
      p.a=atan2(ty-p.y,tx-p.x); p.ph+=dt*10;
      if(d>18){ pedMove(p,cos(p.a)*95*dt,sin(p.a)*95*dt); }
      p._sd=time; p.atkT-=dt; if(d<22&&p.atkT<=0){ p.atkT=1.4; pl.hp-=2; pl.hurt=0.2; sfx('punch'); p.punch=0.15; }
      if(p.punch>0) p.punch-=dt;
      return;
    case 'act':
      p.actT-=dt;
      if(p.fishing&&Math.random()<dt*0.02){ say(p,pick(['Vurdu! Vurdu!','Yine istavrit...','Bugün rastgele!']),2.5); }
      if(p.actT<=0){ p.fishing=false; p.sit=false; p.tea=false; p.pray=false; p.state='walk'; pickDest(p); }
      return;
  }
  // yürüme
  if(!p.path||p.pi>=p.path.length){
    if(p.path&&p.dest){ arrive(p); return; }
    pickDest(p); if(!p.path) return;
  }
  var w=p.path[p.pi], ang=atan2(w[1]-p.y,w[0]-p.x), sp=p.sp*(rain?1.5:1)*(p.vendor?0.7:1);
  p.a=ang; p.ph+=dt*sp*0.17;
  var moved=pedMoveFree(p,cos(ang)*sp*dt,sin(ang)*sp*dt);
  if(dist(p.x,p.y,w[0],w[1])<5) { p.pi++; p.stuckT=0; }
  if(!moved){ p.stuckT=(p.stuckT||0)+dt; if(p.stuckT>1.2){ p.stuckT=0; p.x=w[0]; p.y=w[1]; p.pi++; } }
  // bağırma
  if(p.vendor&&p.barkT<=0){ p.barkT=rnd(6,12); say(p,pick(VENDOR_CALL[p.vendor]),2.6); }
  if(p.barkT<=0&&!p.say) barkAtPlayer(p);
}
function pedMoveFree(p,dx,dy){ // yol üzerinde (yaya geçidi) de yürüyebilir, sadece katıdan kaçınır
  var nx=p.x+dx, ny=p.y+dy, ok=true;
  if(!freeR(nx,p.y)){ nx=p.x; ok=false; } if(!freeR(nx,ny)){ ny=p.y; ok=false; }
  p.x=nx; p.y=ny; return ok;
}
function arrive(p){
  var k=p.destKind; p.path=null; p.state='act';
  if(k==='shop'||k==='home'||(k==='work'&&Math.random()<.5)){ p.state='inside'; p.actT=k==='home'?rnd(60,200):rnd(8,25); return; }
  p.actT=rnd(15,45);
  if(k==='cay'){ p.sit=!!(p.dest&&p.dest.table)||Math.random()<.5; p.tea=true; }
  if(k==='mosque'){ p.pray=true; p.actT=rnd(10,25); }
  if((k==='sahil'||k==='pier')&&Math.random()<.45){ p.fishing=true; p.a=PI/2; p.actT=rnd(30,80); }
  if(k==='park'&&p.dest&&p.dest.bench) p.sit=true;
}
function barkAtPlayer(p){
  if(pl.dead) return; var d=dist(p.x,p.y,pl.x,pl.y);
  if(d>90) { if(Math.random()<0.002&&!p.say){ p.barkT=rnd(15,30); if(p.meta) say(p,pick(BARK.meta),3.5); else if(p.job==='turist') say(p,pick(BARK.tourist),3); else if(weather.rain>0.4) say(p,pick(BARK.rain),2.5); } return; }
  p.barkT=rnd(12,25); if(Math.random()>0.45) return;
  var r=repGet(districtAt(p.x,p.y)), lines;
  if(pl.veh) return;
  if(pl.ammo>0&&pl.atk>0) lines=BARK.armed;
  else if(r>30) lines=BARK.good; else if(r<-30) lines=BARK.bad;
  else if(pl.walk>0&&ctlRunning) lines=BARK.run;
  else if(p.meta&&Math.random()<.5) lines=BARK.meta;
  else if(p.job==='turist') lines=BARK.tourist;
  else if(gameHour()>=23||gameHour()<5) lines=BARK.night;
  else lines=BARK.idle;
  say(p,pick(lines),2.8);
}
var ctlRunning=false;
// --- olay yayını ---
function npcEvent(kind,x,y,sev,byPlayer,victim){
  if(victim&&victim.thief&&byPlayer){ for(var q=0;q<peds.length;q++){ var w=peds[q]; if(w!==victim&&!w.cop&&w.state!=='dead'&&dist(w.x,w.y,x,y)<250&&Math.random()<.5) say(w,pick(['Helal olsun!','Yakala şunu!','Oh olsun hırsıza!','Bravo delikanlı!']),2.5); } repChange(districtAt(x,y),3); for(q=0;q<eventListeners.length;q++) eventListeners[q](kind,x,y,sev,byPlayer,victim); return; }
  var R={shot:420,boom:520,kill:300,hurt:200,crash:220,jack:220}[kind]||200, wit=0;
  for(var i=0;i<peds.length;i++){
    var p=peds[i]; if(p===victim||p.cop||p.state==='dead'||p.state==='inside') continue;
    var d=dist(p.x,p.y,x,y); if(d>R) continue; wit++;
    if(p.vendor&&sev>=2){ p.state='flee'; p.fear=6; p.tx=x; p.ty=y; say(p,pick(BARK.scream),2); continue; }
    var pr=p.pers;
    if(sev>=3&&pr!=='merakli') pr='korkak';
    if(pr==='korkak'||(pr==='sakin'&&sev>=2)){ p.state='flee'; p.fear=rnd(5,8); p.tx=x; p.ty=y; if(Math.random()<.5) say(p,pick(BARK.scream),2); }
    else if(pr==='merakli'||pr==='geveze'){ p.state='film'; p.actT=rnd(6,11); p.tx=x; p.ty=y; p.posted=false; if(Math.random()<.6) say(p,pick(BARK.film),2.5); }
    else if(pr==='sinirli'){ if(byPlayer&&!pl.veh&&d<140&&sev<3&&Math.random()<0.4){ p.state='fight'; p.actT=7; say(p,pick(BARK.angry),2.5); } else { p.state='flee'; p.fear=5; p.tx=x; p.ty=y; } }
    else if(pr==='vatandas'){ if(byPlayer&&(sev>=2||Math.random()<0.5)){ p.state='call'; p.actT=4.5; say(p,pick(BARK.call),3); } else { p.state='film'; p.actT=6; p.tx=x; p.ty=y; } }
    else { say(p,pick(BARK.calm),2.5); }
  }
  if(byPlayer&&wit>0){ repChange(districtAt(x,y),-sev*2-min(6,wit)); }
  for(i=0;i<eventListeners.length;i++) eventListeners[i](kind,x,y,sev,byPlayer,victim);
}
var eventListeners=[];
// --- NPC'ler arası sohbet ---
var convT=0;
updHooks.push(function(dt){
  convT-=dt; if(convT>0) return; convT=0.8;
  var cand=[];
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.vendor||p.say||(p.state!=='walk'&&p.state!=='act')) continue; if(dist(p.x,p.y,pl.x,pl.y)>700) continue; if(p.convCool&&p.convCool>time) continue; cand.push(p); }
  for(i=0;i<cand.length;i++)for(var j=i+1;j<cand.length;j++){
    var a=cand[i],b=cand[j]; if(dist(a.x,a.y,b.x,b.y)>38) continue; if(Math.random()>0.35) continue;
    startConvo(a,b); return;
  }
});
function startConvo(a,b){
  var c=pick(CONVOS), dur=c.length*2.5+0.5;
  [a,b].forEach(function(p){ p.prevState=p.state; p.state='talk'; p.talkT=dur; p.convCool=time+60; });
  a.a=atan2(b.y-a.y,b.x-a.x); b.a=a.a+PI;
  c.forEach(function(line,k){ setTimeout(function(){ var sp=k%2?b:a; if(sp.state!=='dead') say(sp,line,2.4); },k*2500); });
}
// --- yaya çarpma (oyuncu çarparsa) ---
updHooks.push(function(dt){
  ctlRunning=!!(keys['shift']||held.run);
  if(pl.veh||pl.dead) return;
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='dead'||p.state==='inside'||p.cop) continue;
    var d=dist(p.x,p.y,pl.x,pl.y); if(d<14&&d>0.01){ var nx=(p.x-pl.x)/d, ny=(p.y-pl.y)/d; pedMoveFree(p,nx*(14-d),ny*(14-d)); if(ctlRunning&&!p.say&&Math.random()<.3) say(p,pick(BARK.bump),2); } }
});
// korna tepkisi
var _hornWatch=0;
updHooks.push(function(dt){
  if(pl.veh&&pl.veh.hornT>0.3&&_hornWatch<=0){ _hornWatch=1; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(!p.cop&&p.state!=='dead'&&!p.say&&dist(p.x,p.y,pl.x,pl.y)<160&&Math.random()<.4) say(p,pick(BARK.horn),2); } }
  _hornWatch-=dt;
});
// ===================== çizim =====================
function drawPed(p){
  if(p.state==='inside') return;
  var x=p.x,y=p.y,w=p.width||1;
  ctx.save(); ctx.translate(x,y);
  if(p.state==='dead'){
    ctx.rotate(p.a); ctx.scale(1.2,1.2); ctx.globalAlpha=clamp(1-(p.die-8)/2,0,1);
    ctx.fillStyle='rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(0,0,11,7,0,0,TAU); ctx.fill();
    ctx.fillStyle=p.pants||'#333'; ctx.fillRect(-11,-4,7,3); ctx.fillRect(-11,1,7,3);
    ctx.fillStyle=p.col; ctx.beginPath(); ctx.ellipse(0,0,7,4.8*w,0,0,TAU); ctx.fill();
    ctx.fillStyle=p.skin; ctx.beginPath(); ctx.arc(8.5,0,3.6,0,TAU); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 7px sans-serif'; ctx.textAlign='center'; ctx.fillText('✶',8,-6);
    ctx.restore(); return;
  }
  ctx.rotate(p.a);
  var moving=(p.state==='walk'||p.state==='flee'||p.state==='fight');
  var sw=moving?sin(p.ph)*(p.state==='flee'||p.job==='sporcu'?4.5:3):0;
  var sc=(p.age==='yasli'?0.95:1)*1.22*(p.kid?0.72:1)*(1+(p.hop||0)*0.05); ctx.scale(sc,sc);
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(2,2.5,7,8.5*w,0,0,TAU); ctx.fill();
  // bacaklar
  ctx.fillStyle=p.pants||'#333';
  if(p.sit){ ctx.fillRect(1,-4,6,3); ctx.fillRect(1,1,6,3); }
  else { ctx.beginPath(); ctx.ellipse(sw,-2.6,3.2,1.9,0,0,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-sw,2.6,3.2,1.9,0,0,TAU); ctx.fill(); ctx.fillStyle='#1d1d1d'; ctx.fillRect(sw+2,-3.6,1.8,2); ctx.fillRect(-sw+2,1.6,1.8,2); }
  // kollar
  var hx1=-sw*0.8, hx2=sw*0.8;
  if(p.state==='film'||p.state==='call'){ hx1=4; hx2=4.5; }
  if(p.punch>0){ hx2=9; }
  ctx.fillStyle=p.col; ctx.beginPath(); ctx.arc(hx1*0.6,-6.4*w,2.4,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(hx2*0.6,6.4*w,2.4,0,TAU); ctx.fill();
  ctx.fillStyle=p.skin; ctx.beginPath(); ctx.arc(hx1+1,-6.8*w,1.7,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(hx2+1,6.8*w,1.7,0,TAU); ctx.fill();
  // gövde
  ctx.fillStyle=p.col; ctx.beginPath(); ctx.ellipse(0,0,4.4,7.2*w,0,0,TAU); ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.28)'; ctx.lineWidth=0.8; ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.12)'; ctx.beginPath(); ctx.ellipse(1,-1.5,2.5,4.5*w,0,0,TAU); ctx.fill();
  if(p.vendor==='simit'){ ctx.fillStyle='#8a5a2e'; ctx.beginPath(); ctx.arc(0,0,9,0,TAU); ctx.fill(); ctx.fillStyle='#d9973f'; for(var k=0;k<6;k++){ ctx.beginPath(); ctx.arc(cos(k)*5.5,sin(k)*5.5,2.6,0,TAU); ctx.fill(); } ctx.restore(); drawPedExtras(p); return; }
  // baş
  ctx.fillStyle=p.skin; ctx.beginPath(); ctx.arc(1,0,3.9,0,TAU); ctx.fill();
  var st=p.style;
  if(st==='scarf'){ ctx.fillStyle=p.scarf; ctx.beginPath(); ctx.arc(0.3,0,4.6,0,TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-3,-2); ctx.lineTo(-7,0); ctx.lineTo(-3,2); ctx.fill(); ctx.fillStyle=p.skin; ctx.beginPath(); ctx.arc(3,0,2,0,TAU); ctx.fill(); }
  else if(st==='cap'){ ctx.fillStyle=p.cop?'#101c3a':p.hairCapCol||'#c0392b'; ctx.beginPath(); ctx.arc(0.5,0,4.1,0,TAU); ctx.fill(); ctx.fillRect(3,-2.6,3.5,5.2); }
  else if(st==='kasket'){ ctx.fillStyle='#5d4f3c'; ctx.beginPath(); ctx.arc(0.3,0,4.3,0,TAU); ctx.fill(); ctx.fillStyle='#4a3f30'; ctx.fillRect(2.5,-3,2.5,6); }
  else if(st==='bald'){ ctx.fillStyle=p.hair; ctx.beginPath(); ctx.arc(0,0,4,PI*0.65,PI*1.35); ctx.lineWidth=1.6; ctx.strokeStyle=p.hair; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(1.5,-1,1.3,0,TAU); ctx.fill(); }
  else if(st==='long'){ ctx.fillStyle=p.hair; ctx.beginPath(); ctx.ellipse(-2,0,4.6,4.6,0,PI*0.35,PI*1.65); ctx.fill(); ctx.beginPath(); ctx.arc(0.3,0,4,PI*0.45,PI*1.55); ctx.fill(); }
  else if(st==='bun'){ ctx.fillStyle=p.hair; ctx.beginPath(); ctx.arc(0.3,0,4,PI*0.45,PI*1.55); ctx.fill(); ctx.beginPath(); ctx.arc(-4.5,0,2.3,0,TAU); ctx.fill(); }
  else { ctx.fillStyle=p.hair; ctx.beginPath(); ctx.arc(0.3,0,4,PI*0.5,PI*1.5); ctx.fill(); ctx.beginPath(); ctx.arc(1.2,0,3.2,PI*0.8,PI*1.2); ctx.fill(); }
  // aksesuarlar
  if((p.state==='film'||p.state==='call')){ ctx.fillStyle='#111'; ctx.fillRect(5,-1.8,2.2,3.6); if(p.state==='film'){ ctx.fillStyle=floor(time*3)%2?'#ff3030':'#661010'; ctx.beginPath(); ctx.arc(7.5,-2.3,0.9,0,TAU); ctx.fill(); } }
  if(p.acc==='bag'){ ctx.fillStyle='#e8e2d0'; ctx.fillRect(hx2-1,7.5,5,4); }
  if(p.acc==='camera'){ ctx.fillStyle='#222'; ctx.fillRect(3,-2,2.5,4); }
  if(p.acc==='cane'){ ctx.strokeStyle='#6b4423'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(hx2+1,6.8); ctx.lineTo(hx2+6,8); ctx.stroke(); }
  if(p.tea){ ctx.fillStyle='#b5451b'; ctx.fillRect(hx2+1.5,5.8,2,2.2); }
  if(p.vendor==='cay'){ ctx.fillStyle='#c0c0c0'; ctx.beginPath(); ctx.arc(7,7,5,0,TAU); ctx.fill(); ctx.fillStyle='#b5451b'; for(k=0;k<4;k++) ctx.fillRect(4.5+(k%2)*3,4.5+floor(k/2)*3,1.8,1.8); }
  if(p.vendor==='midye'){ ctx.fillStyle='#333'; ctx.beginPath(); ctx.arc(6,7,4.5,0,TAU); ctx.fill(); ctx.fillStyle='#f1c40f'; ctx.fillRect(4,5.5,4,1.5); }
  if(p.fishing){ ctx.strokeStyle='#555'; ctx.lineWidth=0.8; ctx.beginPath(); ctx.moveTo(4,6); ctx.lineTo(30,4); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(30,4); ctx.lineTo(44,3+sin(time*2)); ctx.stroke(); ctx.fillStyle='#e74c3c'; ctx.beginPath(); ctx.arc(44,3+sin(time*2),1.5,0,TAU); ctx.fill(); }
  ctx.restore();
  drawPedExtras(p);
}
function drawPedExtras(p){
  if(p.acc==='umbrella'&&weather.rain>0.2){ ctx.fillStyle=p.umb||(p.umb=pick(['#c0392b','#2980b9','#f1c40f','#8e44ad','#111'])); ctx.globalAlpha=0.92; ctx.beginPath(); ctx.arc(p.x,p.y,12,0,TAU); ctx.fill(); ctx.globalAlpha=1; ctx.strokeStyle='rgba(255,255,255,.4)'; ctx.lineWidth=0.8; ctx.beginPath(); for(var k=0;k<6;k++){ ctx.moveTo(p.x,p.y); ctx.lineTo(p.x+cos(k*PI/3)*12,p.y+sin(k*PI/3)*12); } ctx.stroke(); }
  if(p.vendor==='seyyar'){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a); ctx.fillStyle='#8a5a2e'; ctx.fillRect(8,-10,22,20); ctx.fillStyle='#e74c3c'; for(var i=0;i<6;i++){ ctx.beginPath(); ctx.arc(12+(i%3)*7,-5+floor(i/3)*9,3,0,TAU); ctx.fill(); } ctx.fillStyle='#27ae60'; ctx.beginPath(); ctx.arc(26,5,3.5,0,TAU); ctx.fill(); ctx.restore(); }
}
// konuşma balonları
function drawSpeech(vis){
  var n=0; ctx.font='bold 11px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  var list=peds.filter(function(p){ return p.say&&p.state!=='inside'&&vis(p.x-100,p.y-80,200,120); });
  list.sort(function(a,b){ return dist(a.x,a.y,pl.x,pl.y)-dist(b.x,b.y,pl.x,pl.y); });
  G_pedBub=true; for(var i=0;i<min(2,list.length);i++){ var p=list[i]; bubble(p.x,p.y-16,p.say,p.state==='call'?'#e8f4ff':p.state==='fight'?'#ffe1e1':'#ffffff'); }
  G_pedBub=false; if(window.drawExtraBubbles) drawExtraBubbles(vis);
}
var bubbleCache={};
function wrapText(t,maxw){ var k=t+'|'+maxw; if(bubbleCache[k]) return bubbleCache[k]; var words=t.split(' '),lines=[],cur=''; for(var i=0;i<words.length;i++){ var test=cur?cur+' '+words[i]:words[i]; if(ctx.measureText(test).width>maxw&&cur){ lines.push(cur); cur=words[i]; } else cur=test; } if(cur) lines.push(cur); var w=0; lines.forEach(function(l){ w=max(w,ctx.measureText(l).width); }); return bubbleCache[k]={lines:lines,w:w}; }
function bubble(x,y,t,col){
  var wr=wrapText(t,130), bw=wr.w+12, bh=wr.lines.length*13+7, bx=x-bw/2, by=y-bh-6;
  ctx.fillStyle='rgba(0,0,0,.25)'; rr(ctx,bx+2,by+2,bw,bh,6); ctx.fill();
  ctx.fillStyle=col; rr(ctx,bx,by,bw,bh,6); ctx.fill(); ctx.beginPath(); ctx.moveTo(x-4,by+bh-0.5); ctx.lineTo(x,by+bh+5); ctx.lineTo(x+4,by+bh-0.5); ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.4)'; ctx.lineWidth=1; rr(ctx,bx,by,bw,bh,6); ctx.stroke();
  ctx.fillStyle='#1d1d1d'; for(var i=0;i<wr.lines.length;i++) ctx.fillText(wr.lines[i],x,by+10+i*13);
}
// itibar HUD
hudHooks.push(function(){ if(window.PX&&PX.isOn&&PX.statusCard) return;
  var ms=mmSize(), d=districtAt(pl.x,pl.y), r=floor(repGet(d));
  var lbl=r>30?'Sevilen':r>10?'Tanınan':r<-30?'Korkulan':r<-10?'Şüpheli':'Yabancı';
  txt('İtibar: '+lbl+' ('+(r>0?'+':'')+r+')',10+insL,MMY()+ms+(window.PX&&PX.isOn?72:46),11,r>10?'#9dff9d':r<-10?'#ff9d9d':'#cfe3f2','left',false);
});
// oyuncu görünümü (berber/kıyafetçi değiştirir)
var plLook={shirt:'#d62828',pants:'#2c3e50',hair:'#2b1d12',style:'short',skin:'#e0a98a',width:1.06,scarf:'#8e44ad'};
var _plPed={};
function drawPlayer(){
  var o=_plPed; o.x=pl.x; o.y=pl.y; o.a=pl.a; o.ph=pl.walk; o.col=pl.hurt>0?'#ffffff':plLook.shirt; o.pants=plLook.pants; o.hair=plLook.hair; o.style=plLook.style; o.skin=plLook.skin; o.width=plLook.width; o.scarf=plLook.scarf;
  o.state=(pl._moving?'walk':'idle'); o.punch=pl.punch; o.age='orta';
  ctx.fillStyle='rgba(255,230,120,.25)'; ctx.beginPath(); ctx.arc(pl.x,pl.y,16,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,215,64,'+(0.55+0.3*sin(time*5))+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(pl.x,pl.y,16,0,TAU); ctx.stroke();
  ctx.save(); ctx.translate(pl.x,pl.y); ctx.rotate(pl.a); ctx.fillStyle='rgba(255,215,64,.9)'; ctx.beginPath(); ctx.moveTo(23,0); ctx.lineTo(17,-4.5); ctx.lineTo(17,4.5); ctx.closePath(); ctx.fill(); ctx.restore();
  drawPed(o);
  if(pl.ammo>0&&pl.punch<=0&&window.drawHeldWeapon) drawHeldWeapon();
  else if(pl.ammo>0&&pl.punch<=0){ ctx.save(); ctx.translate(pl.x,pl.y); ctx.rotate(pl.a); ctx.fillStyle='#222'; ctx.fillRect(9,6,9,2.8); ctx.restore(); }
}
var _lpx=0,_lpy=0; updHooks.push(function(dt){ pl._moving=dist(pl.x,pl.y,_lpx,_lpy)>0.5; _lpx=pl.x; _lpy=pl.y; });

