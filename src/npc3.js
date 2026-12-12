'use strict';
// ===================== satıcılar, etkileşim, sokak hayvanları =====================
function spawnVendor(x,y){
  var h=gameHour(), opts=[];
  if(h>=6&&h<20) opts.push('simit','simit'); if(h>=8&&h<19) opts.push('cay'); if(h>=10&&h<19.5) opts.push('seyyar'); if(h>=19||h<3) opts.push('midye','midye'); if(h>=16||h<1) opts.push('kestane');
  if(!opts.length) { var p0=makePed(x,y,false); pickDest(p0); return p0; }
  var p=makePed(x,y,false); p.vendor=pick(opts); p.pers='sakin'; p.sp=34; p.acc=null; p.style=p.male?'kasket':'scarf'; if(!p.scarf) p.scarf='#7f8c8d';
  p.name=(p.vendor==='simit'?'Simitçi ':p.vendor==='cay'?'Çaycı ':p.vendor==='midye'?'Midyeci ':p.vendor==='kestane'?'Kestaneci ':'Manav ')+p.name;
  p.barkT=rnd(1,4); pickDest(p); return p;
}
var VENDOR_ITEM={simit:{n:'Simit',c:5,hp:15},cay:{n:'Çay',c:3,hp:8},midye:{n:'Midye',c:10,hp:22},seyyar:{n:'Meyve',c:6,hp:12}};
// ---- etkileşim (Q / "Etkileşim" butonu) ----
var interactProviders=[], actEdge=false, curInteract=null;
window.addEventListener('keydown',function(e){ if(e.key&&e.key.toLowerCase()==='q') actEdge=true; });
document.addEventListener('touchstart',function(e){
  if(!started||!curInteract||!btn.act) return;
  for(var i=0;i<e.changedTouches.length;i++){ var t=e.changedTouches[i]; var tq=tpos(t); if(dist(tq.x,tq.y,btn.act.x,btn.act.y)<btn.act.r*1.25||(window.__actRect&&tq.x>=__actRect.x&&tq.x<=__actRect.x+__actRect.w&&tq.y>=__actRect.y-6&&tq.y<=__actRect.y+__actRect.h+6)){ actEdge=true; held.act=true; setTimeout(function(){ held.act=false; },150); } }
},{passive:false});
interactProviders.push(function(){ // satıcı & sohbet
  if(pl.veh) return null; var best=null,bd=36;
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.state==='dead'||p.state==='inside'||p.state==='flee'||p.state==='fight') continue; var d=dist(p.x,p.y,pl.x,pl.y); if(d<bd){bd=d;best=p;} }
  if(!best) return null;
  if(best.vendor){ var it=VENDOR_ITEM[best.vendor]; return {label:it.n+' ₺'+it.c,pri:5,x:best.x,y:best.y,fn:function(){ if(money<it.c){ say(best,'Paran yok mu? Olsun, bir dahakine.',2.5); return; } money-=it.c; if(window.unlock) unlock('ilksimit'); if(window.dailyInc) dailyInc('satici'); pl.hp=min(100,pl.hp+it.hp); floatText(pl.x,pl.y-14,'+'+it.hp+' can','#ff7a90'); say(best,pick(['Afiyet olsun!','Buyur abi, sıcak sıcak.','Bereket versin!']),2.2); sfx('cash'); repChange(districtAt(pl.x,pl.y),0.5); }}; }
  return {label:'Konuş',pri:2,x:best.x,y:best.y,fn:function(){ var r=repGet(districtAt(best.x,best.y)); var l=r<-25?BARK.talk_bad:(r>25&&Math.random()<.5?BARK.talk_good:BARK.talk); if(best.meta&&Math.random()<.5) l=BARK.meta; if(best.job==='turist') l=BARK.tourist; best.a=atan2(pl.y-best.y,pl.x-best.x); say(best,(Math.random()<.3?best.name+': ':'')+pick(l),3.5); if(best.state==='walk'){ best.state='talk'; best.talkT=3.5; best.prevState='walk'; } }};
});
updHooks.push(function(dt){
  curInteract=null; var bp=-1;
  if(!pl.dead) for(var i=0;i<interactProviders.length;i++){ var r=interactProviders[i](); if(r&&r.pri>bp){ bp=r.pri; curInteract=r; } }
  if(actEdge&&curInteract&&typeof curInteract.fn==='function'){ curInteract.fn(); }
  actEdge=false;
});
hudHooks.push(function(){
  if(!btn.attack) return;
  var r=btn.r; btn.act={x:btn.attack.x-r*2.2,y:btn.attack.y-r*2.2,r:r*0.85};
  if(!curInteract) return;
  if(isTouch||window.__forceTouch) { var _lb=curInteract.label; _lb=String((typeof _lb==='function'?_lb():_lb)||''); drawBtn(btn.act,_lb.length>8?_lb.split(' ')[0]:_lb,_lb.length>8?_lb.split(' ').slice(1).join(' '):null,!!held.act,'#7CFC7C'); }
  else txt('[Q] '+curInteract.label,W/2,H-56,14,'#7CFC7C','center');
});
// ---- hayvanlar ----
var animals=[], animT=0;
function spawnAnimal(kind,x,y,owner){
  var a={kind:kind,x:x,y:y,a:rnd(0,TAU),sp:0,state:'idle',t:rnd(1,4),owner:owner||null,ph:rnd(0,6),follow:0,say:null,sayT:0,petted:false,
    col:kind==='cat'?pick(['#e67e22','#7f8c8d','#2c2c2c','#f5f5f5','#c8a165','#d35400']):kind==='dog'?pick(['#c8a165','#8d6e4c','#e8d8b8','#5a4a3a','#2c2c2c']):'#8f96a3',fly:0,vz:0};
  animals.push(a); return a;
}
updHooks.push(function(dt){
  animT-=dt;
  if(animT<=0){ animT=1.2;
    var vr=viewRadius(), cats=0, dogs=0, pig=0;
    for(var i=animals.length-1;i>=0;i--){ var a=animals[i]; if(!a.follow&&!a.owner&&dist(a.x,a.y,pl.x,pl.y)>vr+900){ animals.splice(i,1); continue; } if(a.kind==='cat') cats++; else if(a.kind==='dog'&&!a.owner) dogs++; else if(a.kind==='pigeon') pig++; }
    var night=gameHour()>=21||gameHour()<6;
    if(cats<16){ var p=randomWalkPoint(cats<6?vr*0.35:vr*0.6,vr+400); var bb=null; if(p&&Math.random()<0.25&&window.benchList){ var BL=benchList(); for(var bi=0;bi<BL.length;bi++){ var bq=BL[bi]; if(Math.hypot(bq.x-p.x,bq.y-p.y)<260&&!bq._cat){ bb=bq; break; } } } if(p){ var c=spawnAnimal('cat',bb?bb.x+rnd(-6,6):p.x,bb?bb.y-3:p.y); if(bb){ c.state='sleep'; c.t=rnd(20,60); bb._cat=1; } var pc=vehicles.find(function(v){ return !v.driver&&!v.dead&&!v.sleep&&dist(v.x,v.y,p.x,p.y)<300&&!v.catOn; }); if(pc&&Math.random()<.35){ c.onCar=pc; pc.catOn=c; c.x=pc.x; c.y=pc.y; c.state='sleep'; } } }
    if(dogs<(night?7:3)){ var q=randomWalkPoint(vr+50,vr+500); if(q){ var n=rndi(1,3); for(var k=0;k<n;k++) spawnAnimal('dog',q.x+rnd(-20,20),q.y+rnd(-20,20)); } }
    if(pig<24&&!night){ var spots=POI.meydan.concat(POI.mosque,POI.sahil.slice(0,20)); var s=pick(spots); if(s&&dist(s.x,s.y,pl.x,pl.y)<vr+600){ for(k=0;k<8;k++) spawnAnimal('pigeon',s.x+rnd(-40,40),s.y+rnd(-30,30)); } }
    // köpek gezdirenler
    for(i=0;i<peds.length;i++){ var pd=peds[i]; if(pd.dogChecked) continue; pd.dogChecked=true; if(!pd.cop&&!pd.vendor&&(pd.job==='emekli'||pd.job==='evden')&&Math.random()<.18){ pd.pet=spawnAnimal('dog',pd.x+12,pd.y,pd); pd.pet.col=pick(['#f5f5f5','#c8a165','#2c2c2c']); pd.pet.small=true; } }
  }
  for(var j=animals.length-1;j>=0;j--) updateAnimal(animals[j],dt,j);
});
function randomWalkPoint(minD,maxD){ for(var t=0;t<20;t++){ var a=rnd(0,TAU),d=rnd(minD,maxD),x=pl.x+cos(a)*d,y=pl.y+sin(a)*d,tt=tget(floor(x/T),floor(y/T)); if(tt===SIDE||tt===PARK||tt===PLAZA) return {x:x,y:y}; } return null; }
function animalMove(a,dx,dy){ var nx=a.x+dx,ny=a.y+dy; if(!tsolid(floor(nx/T),floor(a.y/T))) a.x=nx; if(!tsolid(floor(a.x/T),floor(ny/T))) a.y=ny; }
function updateAnimal(a,dt,idx){
  a.ph+=dt*8; if(a.sayT>0){ a.sayT-=dt; if(a.sayT<=0) a.say=null; }
  var dp=dist(a.x,a.y,pl.x,pl.y), pspd=pl.veh?Math.hypot(pl.veh.vx,pl.veh.vy):(ctlRunning?200:100);
  if(a.kind==='pigeon'){
    if(a.fly>0){ a.fly+=dt; a.x+=cos(a.a)*140*dt; a.y+=sin(a.a)*140*dt; if(a.fly>4) animals.splice(idx,1); return; }
    if(dp<(pspd>150?110:45)){ a.fly=0.01; a.a=atan2(a.y-pl.y,a.x-pl.x)+rnd(-0.6,0.6); if(Math.random()<.2) sfx('flap'); return; }
    a.t-=dt; if(a.t<=0){ a.t=rnd(0.4,2); a.a=rnd(0,TAU); a.sp=Math.random()<.5?0:18; } animalMove(a,cos(a.a)*a.sp*dt,sin(a.a)*a.sp*dt); return;
  }
  if(a.owner){ // tasmalı köpek
    var o=a.owner;
    if(o.state==='dead'||peds.indexOf(o)<0){ if(!a.mourn){ a.mourn=1; a.t=25; } a.t-=dt; if(o.state==='dead'){ a.x=lerp(a.x,o.x+10,dt*2); a.y=lerp(a.y,o.y+6,dt*2); } if(Math.random()<dt*0.3){ a.say='Auuuuu...'; a.sayT=2.5; } if(a.t<=0){ a.owner=null; a.mourn=0; } return; }
    if(o.state==='inside'){ a.hidden=true; return; } a.hidden=false;
    var dd=dist(a.x,a.y,o.x,o.y); if(dd>16){ var an=atan2(o.y-a.y,o.x-a.x); a.a=an; animalMove(a,cos(an)*min(160,dd*4)*dt,sin(an)*min(160,dd*4)*dt); }
    if(dp<50&&Math.random()<dt*0.3){ a.say='Hav!'; a.sayT=1; }
    return;
  }
  if(a.onCar){ var v=a.onCar; if(v.driver||v.dead||Math.hypot(v.vx,v.vy)>5){ a.onCar=null; v.catOn=null; a.state='run'; a.t=2; a.a=rnd(0,TAU); a.say='Mrrav!'; a.sayT=1.2; } else { a.x=v.x; a.y=v.y; return; } }
  if(a.follow>0){ a.follow-=dt; var tx=pl.x,ty=pl.y, df=dist(a.x,a.y,tx,ty);
    if(df>800){ a.x=pl.x+rnd(-30,30); a.y=pl.y+rnd(-30,30); }
    if(df>28){ var fa=atan2(ty-a.y,tx-a.x); a.a=fa; animalMove(a,cos(fa)*min(230,df*3)*dt,sin(fa)*min(230,df*3)*dt); }
    if(a.kind==='dog'){ // düşmanlara havla/ısır
      for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='fight'||(p.cop&&heat>=1)||p.gang&&p.hostile){ if(dist(p.x,p.y,a.x,a.y)<160){ var ea=atan2(p.y-a.y,p.x-a.x); a.a=ea; animalMove(a,cos(ea)*200*dt,sin(ea)*200*dt); if(dist(p.x,p.y,a.x,a.y)<14&&Math.random()<dt*2){ hurtPed(p,8,a.x,a.y,false); a.say='GRRR!'; a.sayT=1; } break; } } }
    }
    if(a.follow<=0&&a.kind==='cat'){ a.say='Miyav (görüşürüz)'; a.sayT=2; }
    return; }
  // kaçış
  if(dp<(pspd>140?90:20)&&a.state!=='run'&&a.state!=='chase'){ a.state='run'; a.t=1.5; a.a=atan2(a.y-pl.y,a.x-pl.x); if(a.kind==='cat'){ a.say='Pısss!'; a.sayT=1; } }
  // köpekler gece motorları kovalar
  if(a.calm>0) a.calm-=dt;
  if(a.state!=='chase'&&!(a.calm>0)){
    if(a.kind==='dog'&&pl.veh&&pl.veh.type==='motor'&&dp<260){ a.state='chase'; a.ct=0; a.still=0; }
    if(a.kind==='dog'&&!pl.veh&&ctlRunning&&dp<120&&(gameHour()>=21||gameHour()<6)&&(!window.tehlikeAt||tehlikeAt(a.x,a.y)>=0.5)){ a.state='chase'; a.ct=0; a.still=0; }
  }
  if(a.state==='chase'){ a.ct=(a.ct||0)+dt; var ca=atan2(pl.y-a.y,pl.x-a.x); a.a=ca; if(dp>18) animalMove(a,cos(ca)*230*dt,sin(ca)*230*dt); if(Math.random()<dt*1.5){ a.say=pick(['Hav hav!','HAV!','Grrr hav!']); a.sayT=0.9; }
    /* koşmayı bırakıp durursan köpek sakinleşir; en fazla ~8 sn kovalar, sonra bir süre bulaşmaz */
    a.still=(!pl.veh&&!ctlRunning)?(a.still||0)+dt:0;
    if(dp>320||(pl.veh&&pl.veh.type!=='motor')||a.ct>8||a.still>1.6){ a.state='walk'; a.a=atan2(a.y-pl.y,a.x-pl.x); a.t=rnd(2,4); a.calm=25; if(a.still>1.6){ a.say='Hrrr... (sakinleşti)'; a.sayT=1.6; } return; }
    if(dp<16&&!pl.veh&&!(a.bt>0)){ a.bt=1.1; pl.hp-=2; pl.hurt=0.15; a.say='GRRR!'; a.sayT=0.8; } if(a.bt>0) a.bt-=dt; return; }
  a.t-=dt;
  if(a.state==='run'){ animalMove(a,cos(a.a)*200*dt,sin(a.a)*200*dt); if(a.t<=0){ a.state='idle'; a.t=rnd(1,3); } return; }
  if(a.t<=0){ var r=Math.random(); if(r<.4){ a.state='walk'; a.a=rnd(0,TAU); a.t=rnd(1,4); } else if(r<.7){ a.state='sit'; a.t=rnd(3,9); } else { a.state='sleep'; a.t=rnd(6,15); } if(a.kind==='cat'&&Math.random()<.15&&dp<300){ a.say=pick(['Miyav','Mrrr','Miyaaav?']); a.sayT=1.4; } }
  if(a.state==='walk'){ var sp=a.kind==='cat'?28:40, nx=a.x+cos(a.a)*sp*dt, ny=a.y+sin(a.a)*sp*dt; var tt=tget(floor(nx/T),floor(ny/T)); if(tt===ROAD&&Math.random()<.9){ a.a+=PI*0.7; } else animalMove(a,cos(a.a)*sp*dt,sin(a.a)*sp*dt); }
}
interactProviders.push(function(){
  if(pl.veh) return null; var best=null,bd=34;
  for(var i=0;i<animals.length;i++){ var a=animals[i]; if(a.kind==='pigeon'||a.hidden||a.state==='chase') continue; var d=dist(a.x,a.y,pl.x,pl.y); if(d<bd){bd=d;best=a;} }
  if(!best) return null;
  if(best.kind==='cat') return {label:best.petted?'Besle ₺4':'Sev',pri:3,fn:function(){ if(!best.petted){ best.petted=true; best.say='Mrrrr ♥'; best.sayT=2; for(var k=0;k<4;k++) addPart(best.x,best.y-6,rnd(-10,10),rnd(-40,-20),1,3,'#ff6b8a',0); repChange(districtAt(pl.x,pl.y),1); } else if(money>=4){ money-=4; best.follow=90; try{ window.dispatchEvent(new Event('ys_catfed')); }catch(e){} best.say='Miyav! ♥♥'; best.sayT=2; sfx('ok'); } }};
  return {label:best.follow>0?'Otur!':'Besle ₺8',pri:3,fn:function(){ if(best.follow>0){ best.follow=0; best.say='Hav (peki)'; best.sayT=1.5; return; } if(money<8){ toast('Köpek maması için ₺8 lazım',1.5); return; } money-=8; best.follow=300; best.owner=null; best.state='idle'; best.say='HAV! ♥'; best.sayT=2; sfx('ok'); toast('Sokak köpeği artık seninle! (5 dk)',2.5); if(window.civilPost) civilPost('Hayvansever','Mahallenin köpeklerinden biri yeni bir dost edindi 🐶 Kırmızı montlu birini takip ediyor.'); }};
});
function drawAnimals(vis){
  for(var i=0;i<animals.length;i++){ var a=animals[i]; if(a.hidden||!vis(a.x-20,a.y-20,40,40)) continue;
    ctx.save(); ctx.translate(a.x,a.y);
    if(a.kind==='pigeon'){
      if(a.fly>0){ var s=1+a.fly*0.6, fl=sin(time*30)*4*s; ctx.translate(-a.fly*6,-a.fly*12); ctx.rotate(a.a); ctx.fillStyle='rgba(0,0,0,.15)'; ctx.fillStyle=a.col; ctx.beginPath(); ctx.ellipse(0,0,4*s,2*s,0,0,TAU); ctx.fill(); ctx.fillStyle='#b8bec8'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-2*s,-5*s-fl); ctx.lineTo(2*s,0); ctx.moveTo(0,0); ctx.lineTo(-2*s,5*s+fl); ctx.lineTo(2*s,0); ctx.fill(); }
      else { ctx.rotate(a.a); ctx.fillStyle=a.col; ctx.beginPath(); ctx.ellipse(0,0,3.5,2.2,0,0,TAU); ctx.fill(); ctx.fillStyle='#4a6b5a'; ctx.beginPath(); ctx.arc(2.6+(a.sp?0:sin(time*6+a.ph)*0.6),0,1.5,0,TAU); ctx.fill(); }
      ctx.restore(); continue; }
    ctx.rotate(a.a);
    var isCat=a.kind==='cat', L=isCat?6:a.small?6.5:8.5, Wd=isCat?3:a.small?3.2:4;
    ctx.fillStyle='rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(1.5,2,L,Wd+1,0,0,TAU); ctx.fill();
    var mv=(a.state==='walk'||a.state==='run'||a.state==='chase'||a.follow>0)?sin(a.ph*1.5)*2:0;
    ctx.fillStyle=shade(a.col,0.8); ctx.fillRect(L*0.4+mv,-Wd,1.6,1.4); ctx.fillRect(L*0.4-mv,Wd-1.4,1.6,1.4); ctx.fillRect(-L*0.6-mv,-Wd,1.6,1.4); ctx.fillRect(-L*0.6+mv,Wd-1.4,1.6,1.4);
    ctx.fillStyle=a.col; ctx.beginPath(); ctx.ellipse(0,0,L*(a.state==='sleep'?0.7:1),Wd,0,0,TAU); ctx.fill();
    // kuyruk
    ctx.strokeStyle=a.col; ctx.lineWidth=isCat?1.6:2; ctx.beginPath(); ctx.moveTo(-L,0); ctx.quadraticCurveTo(-L-4,sin(time*(isCat?3:9)+a.ph)*4,-L-(isCat?7:5),isCat?3:-2); ctx.stroke();
    // baş
    var hx=a.state==='sleep'?L*0.5:L*0.9; ctx.beginPath(); ctx.arc(hx,0,isCat?2.7:3.2,0,TAU); ctx.fill();
    if(isCat){ ctx.beginPath(); ctx.moveTo(hx+0.5,-2.5); ctx.lineTo(hx-1,-4.5); ctx.lineTo(hx-1.8,-1.6); ctx.moveTo(hx+0.5,2.5); ctx.lineTo(hx-1,4.5); ctx.lineTo(hx-1.8,1.6); ctx.fill(); }
    else { ctx.fillStyle=shade(a.col,0.7); ctx.beginPath(); ctx.ellipse(hx-0.5,-2.8,1.6,1,0,0,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx-0.5,2.8,1.6,1,0,0,TAU); ctx.fill(); ctx.fillStyle='#222'; ctx.beginPath(); ctx.arc(hx+3,0,0.9,0,TAU); ctx.fill(); }
    if(a.follow>0){ ctx.fillStyle='#d62828'; ctx.fillRect(hx-2.5,-1.5,1,3); }
    ctx.restore();
    if(a.owner&&!a.mourn&&a.owner.state!=='dead'){ ctx.strokeStyle='rgba(60,40,20,.7)'; ctx.lineWidth=0.8; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(a.owner.x,a.owner.y); ctx.stroke(); }
  }
}
function drawExtraBubbles(vis){ for(var i=0;i<animals.length;i++){ var a=animals[i]; if(a.say&&!a.hidden&&vis(a.x-60,a.y-60,120,120)) bubble(a.x,a.y-10,a.say,'#fff8e8'); } }
// martılar (gökte)
var gulls=[]; for(var gi=0;gi<10;gi++) gulls.push({cx:rnd(5,120)*T,cy:rnd(95,124)*T,r:rnd(60,180),ph:rnd(0,TAU),sp:rnd(0.3,0.7)});
function drawOverlays(vis){
  ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=1.8;
  for(var i=0;i<gulls.length;i++){ var g=gulls[i], an=g.ph+time*g.sp, x=g.cx+cos(an)*g.r, y=g.cy+sin(an)*g.r*0.6; if(!vis(x-30,y-30,60,60)) continue;
    var p=proj(x,y,300), f=sin(time*6+i)*3; ctx.beginPath(); ctx.moveTo(p[0]-7,p[1]-2+f); ctx.quadraticCurveTo(p[0]-3,p[1]-4,p[0],p[1]); ctx.quadraticCurveTo(p[0]+3,p[1]-4,p[0]+7,p[1]-2+f); ctx.stroke();
    if(Math.random()<0.002&&dist(x,y,pl.x,pl.y)<500) sfx('gull'); }
  if(window.drawOverlays2) drawOverlays2(vis);
}

