// ===================== Yeditepe Sokakları — garaj.js =====================
// Araç derinliği: Sanayi modifiye, oto yıkama, mülk garajları + vale, hasar modeli, motosiklet hissi,
// tekneler (kiralık tekne/jet ski, şamandıra yarışı, kaçak çay seferi), nadir araçlar.
(function(){ 'use strict'; var G=window;
var GK='ys_garaj', GS={}; try{ GS=JSON.parse(localStorage.getItem(GK)||'{}')||{}; }catch(e){ GS={}; }
GS.pg=GS.pg||{}; GS.found=GS.found||{}; GS.best=GS.best||{}; GS.boats=GS.boats||[];
function gsave(){ try{ localStorage.setItem(GK,JSON.stringify(GS)); }catch(e){} }
function hyp(a,b){ return sqrt(a*a+b*b); }
function nowGame(){ return (G.dayCount||1)*1440+clockMin; }
function beep(f,d,t,v,s){ if(G.tone) tone(f,d,t,v,s); }
function isBoat(v){ return !!(v&&v.P&&v.P.boat); }

// ---------- yeni araç türleri ----------
VT.klasik={L:43,W:21,maxv:370,acc:420,brake:700,turn:2.5,grip:6.3,hp:95,mass:1,col:'#d9c9a3',name:'Yıldırım 124'};
VT.minibus={L:50,W:24,maxv:300,acc:330,brake:650,turn:2.1,grip:6.6,hp:140,mass:1.6,col:'#e8e2c8',name:'Kaplumbağa Minibüs'};
VT.traktor={L:36,W:22,maxv:165,acc:430,brake:900,turn:2.5,grip:9,hp:230,mass:2.6,col:'#c0392b',name:'Tarla Kuşu 55'};
VT.tekne={L:42,W:17,maxv:430,acc:360,brake:300,turn:2.1,grip:1.5,hp:120,mass:1.2,col:'#f4f6f7',name:'Sürat Teknesi',boat:1};
VT.jetski={L:24,W:11,maxv:470,acc:560,brake:300,turn:3.3,grip:1.9,hp:60,mass:0.5,col:'#e74c3c',name:'Jet Ski',boat:1};
VT.sahilg={L:48,W:18,maxv:410,acc:380,brake:300,turn:2.2,grip:1.7,hp:400,mass:2,col:'#f4f6f7',name:'Sahil Güvenlik',boat:1};
var NM={klasik:'Yıldırım 124 (klasik)',minibus:"Kaplumbağa Minibüs '79",traktor:'Tarla Kuşu 55 traktör',tekne:'Sürat teknesi',jetski:'Jet ski',sahilg:'Sahil Güvenlik botu'};
if(G.VTNAME) for(var _k in NM) VTNAME[_k]=NM[_k];
function vname(v){ if(v.classic) return 'Doğan Kuşu \'76'; return (G.VTNAME&&VTNAME[v.type])||(VT[v.type]&&VT[v.type].name)||v.type; }

// ---------- modifiye -> sürüş değerleri ----------
G.applyMods=function(v){ var m=v.mods||(v.mods={});
  if(m.turbo&&!m.motor) m.motor=2; if(m.korna&&!m.horn) m.horn='komik'; if(m.zirh===true) m.zirh=1;
  var B=v.classic?(v.P0||(v.P0=v.P)):(VT[v.type]||v.P), hpr=clamp(v.hp/((v.P&&v.P.hp)||1),0,1), P={}, k;
  for(k in B) P[k]=B[k];
  var e=m.motor||0, f=m.fren||0, s=m.susp||0, z=m.zirh||0;
  P.maxv=B.maxv*(1+0.07*e)*(1-0.03*z); P.acc=B.acc*(1+0.13*e); P.brake=B.brake*(1+0.2*f); P.grip=B.grip*(1+0.09*s); P.turn=B.turn*(1+0.06*s); P.hp=B.hp*(1+0.45*z); P.mass=B.mass*(1+0.12*z);
  v.P=P; v.hp=hpr*P.hp; v._php=v.hp; v.sprite=null; if(m.nitro&&v.nitroN===undefined) v.nitroN=m.nitro; };

// ---------- etkin değerler: patlak lastik, hasarlı motor, nitro, şaha kalkış ----------
var _step=G.stepVehicle;
G.stepVehicle=function(v,dt){
  if(isBoat(v)){ boatStep(v,dt); return; }
  var B=v.P, E=null, st0=v.inp.str, d=v.dmg;
  if(v.flat||v.nitroT>0||(d&&d.f>0.45)){ E=v._pe||(v._pe={}); for(var k in B) E[k]=B[k];
    if(v.flat){ E.grip*=0.7; E.maxv*=0.78; E.turn*=0.85; v.inp.str=clamp(v.inp.str+(v.flat==='l'?-0.24:0.24)*clamp(abs(v.fwd||0)/160,0,1),-1,1); }
    if(d&&d.f>0.45){ E.maxv*=1-0.3*(d.f-0.45); E.acc*=1-0.35*(d.f-0.45); }
    if(v.nitroT>0){ E.maxv*=1.33; E.acc*=2.2; if(v.inp.thr<0.5) v.inp.thr=1; }
    v.P=E; }
  if(v.wheelie>0) v.inp.str*=0.4;
  _step(v,dt); v.inp.str=st0; if(E) v.P=B; };

// ---------- motosiklet: düşme ----------
var _ci=G.crashImpact;
G.crashImpact=function(v,imp,px,py){ _ci(v,imp,px,py); if(v.type==='motor'&&v.driver==='player'&&imp>150&&!v.dead) throwRider(v,imp); };
var tumble=0, tumbleA=0;
function throwRider(v,imp){ var a=atan2(v.vy||sin(v.a),v.vx||cos(v.a)), sp=hyp(v.vx,v.vy); exitVehicle(true);
  var bx=pl.x,by=pl.y; for(var r=46;r>=0;r-=8){ var x=v.x+cos(a)*r, y=v.y+sin(a)*r; if(freeR(x,y)){ bx=x; by=y; break; } } pl.x=bx; pl.y=by;
  var dmg=clamp((imp||sp)*0.07,6,28); pl.hp-=dmg; pl.hurt=0.5; tumble=0.9; tumbleA=a; cam.shake=max(cam.shake,9); v.vx*=0.4; v.vy*=0.4; v.wheelie=0;
  for(var i=0;i<10;i++) addPart(pl.x+rnd(-6,6),pl.y+rnd(-6,6),rnd(-40,40),rnd(-40,40),rnd(.4,.8),rnd(3,6),'rgba(160,140,110,.6)',5);
  if(G.sfx) sfx('hit'); toast(pick(['Motordan uçtun! Asfalt sert, gururun daha sert.','Uçtun! Kask takmadığına pişman oldun mu? Olmalısın.','Motor bir yöne, sen öbür yöne. Klasik.']),2.6); }
var _gc=G.getCtl;
G.getCtl=function(){ var c=_gc.apply(this,arguments); if(tumble>0||WASH){ c.mx=0; c.my=0; c.attack=false; if(WASH) c.enter=false; c.hb=WASH?true:c.hb; } return c; };

// ---------- korna türleri ----------
var HORNS=[['std','Standart korna',0],['komik','Dıt dıt dıdıdıt',60],['melodi','Düğün konvoyu',110],['tren','Tren düdüğü',130],['kamyon','TIR havalı korna',160],['dolmus','Dolmuşçu kornası (iki kısa)',40]];
function playHorn(k){ var seq;
  if(k==='komik') seq=[[523,.09],[523,.09],[659,.09],[523,.09],[784,.18]];
  else if(k==='melodi') seq=[[392,.12],[523,.12],[659,.12],[784,.24],[659,.12],[784,.3]];
  else if(k==='tren'){ beep(311,.7,'sawtooth',.05); beep(370,.7,'sawtooth',.045); beep(466,.7,'sawtooth',.04); return; }
  else if(k==='kamyon'){ beep(110,.9,'sawtooth',.08,0.96); beep(138,.9,'sawtooth',.06,0.96); return; }
  else if(k==='dolmus') seq=[[420,.08],[0,.06],[420,.08]];
  var t=0; seq.forEach(function(s){ setTimeout(function(){ if(s[0]) beep(s[0],s[1],'square',.05); },t*1000); t+=s[1]+0.02; }); }
var _da=G.doAttack;
G.doAttack=function(){ var v=pl.veh; if(v&&v.mods&&v.mods.horn&&v.mods.horn!=='std'){ if(v.hornT<=0){ v.hornT=v.mods.horn==='melodi'?1.2:0.5; playHorn(v.mods.horn);
      for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='walk'&&!p.cop&&dist(p.x,p.y,v.x,v.y)<110){ p.state='flee'; p.fear=2; p.tx=v.x; p.ty=v.y; } } } return; }
  if(v&&isBoat(v)){ if(v.hornT<=0){ v.hornT=0.8; beep(150,.6,'sawtooth',.06); } return; }
  return _da.apply(this,arguments); };

// ---------- nitro ----------
function nitroCan(){ var v=pl.veh; return v&&!isBoat(v)&&v.mods&&v.mods.nitro>0&&!v.dead; }
function nitroFire(){ var v=pl.veh; if(!nitroCan()||v.nitroT>0) return; if((v.nitroN||0)<1){ toast('Nitro tüpü boş. Dolması biraz sürer.',1.6); return; }
  v.nitroN--; v.nitroT=2.3; cam.shake=max(cam.shake,4); beep(90,0.5,'sawtooth',.06,2.2); if(G.npcEvent) npcEvent('crash',v.x,v.y,0,true); }
function nitroBtn(){ var r=btn.r||36, ax=btn.attack?btn.attack.x:W-120, ay=btn.attack?btn.attack.y:H-80; return {x:ax-r*4.75,y:ay-r*1.0,r:r*0.8}; }
uiTaps.unshift(function(x,y){ if(!started||G.menuUI||G.civilOpen||G.dlg||G.ysInterior&&ysInterior()||!nitroCan()) return false; var b=nitroBtn(); if(dist(x,y,b.x,b.y)<b.r*1.25){ nitroFire(); return true; } return false; });
window.addEventListener('keydown',function(e){ if(started&&!G.menuUI&&(e.key==='n'||e.key==='N')) nitroFire(); });

// ---------- hasar takibi, duman, yangın, enkaz ----------
var debris=[], warnFire=null;
function dmgOf(v){ return v.dmg||(v.dmg={f:0,b:0,l:0,r:0}); }
function loseBumper(v,front){ var c=cos(v.a),s=sin(v.a),o=front?v.L/2:-v.L/2; if(front) v.noBF=1; else v.noBB=1;
  debris.push({x:v.x+c*o,y:v.y+s*o,a:v.a+rnd(-0.6,0.6),w:v.Wd-3,h:3.2,col:v.color||'#888888',vx:v.vx*0.35+rnd(-40,40),vy:v.vy*0.35+rnd(-40,40),va:rnd(-6,6),t:90});
  if(debris.length>40) debris.shift(); if(v.driver==='player') toast(front?'Ön tampon yolda kaldı.':'Arka tampon düştü. Hatıra olarak kalsın.',1.8); }
updHooks.push(function(dt){
  if(tumble>0) tumble-=dt;
  for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.dead||isBoat(v)) continue;
    if(v._php===undefined){ v._php=v.hp; v._pvx=v.vx; v._pvy=v.vy; continue; }
    var drop=v._php-v.hp;
    if(drop>0.4){ var dvx=v.vx-v._pvx, dvy=v.vy-v._pvy, c=cos(v.a), s=sin(v.a), lf=dvx*c+dvy*s, ll=-dvx*s+dvy*c, side;
      if(dvx*dvx+dvy*dvy<64) side=pick(['f','b','l','r']); else if(abs(lf)>=abs(ll)) side=lf<0?'f':'b'; else side=ll<0?'r':'l';
      var d=dmgOf(v); d[side]=min(1,d[side]+drop/v.P.hp*2.4);
      if(side==='f'&&d.f>0.55&&!v.noBF) loseBumper(v,true); if(side==='b'&&d.b>0.55&&!v.noBB) loseBumper(v,false);
      if((side==='l'||side==='r')&&d[side]>0.55&&!v.flat&&v.type!=='traktor'&&Math.random()<0.55){ v.flat=side; v.flatF=Math.random()<0.5; beep(700,0.12,'square',.05,0.3); if(v.driver==='player') toast('Lastik patladı! Araç '+(side==='l'?'sola':'sağa')+' çekiyor. Sanayi\'ye.',2.6); } }
    v._php=v.hp; v._pvx=v.vx; v._pvy=v.vy;
    if(v.nitroT>0){ v.nitroT-=dt; } else if(v.mods&&v.mods.nitro&&(v.nitroN||0)<v.mods.nitro){ v.nitroR=(v.nitroR||0)+dt; if(v.nitroR>28){ v.nitroR=0; v.nitroN=(v.nitroN||0)+1; if(v===pl.veh) toast('Nitro tüpü doldu ('+v.nitroN+'/'+v.mods.nitro+').',1.4); } }
    if(v.shineT>0) v.shineT-=dt;
    var near=dist(v.x,v.y,pl.x,pl.y)<900; if(!near) continue;
    var hf=v.hp/v.P.hp, c2=cos(v.a), s2=sin(v.a), hx=v.x+c2*v.L*0.32, hy=v.y+s2*v.L*0.32;
    if(!v.burning&&hf<0.12&&v.hp>0){ v.onFire=true; v.hp-=dt*v.P.hp*0.018; if(v.driver==='player'&&warnFire!==v){ warnFire=v; toast('Motor alev aldı! İn ve uzaklaş!',3); } }
    if(v.onFire&&v.hp<=0&&!v.burning){ v.burning=3.2; }
    if(v.onFire&&Math.random()<dt*22) addPart(hx+rnd(-4,4),hy+rnd(-4,4),rnd(-10,10),rnd(-36,-14),rnd(.4,.8),rnd(4,7),Math.random()<.6?'rgba(255,140,30,.75)':'rgba(255,220,90,.8)',4);
    else if(hf<0.5&&Math.random()<dt*(hf<0.25?16:6)) addPart(hx+rnd(-3,3),hy+rnd(-3,3),rnd(-8,8)+v.vx*0.2,rnd(-28,-10)+v.vy*0.2,rnd(.8,1.4),rnd(4,6),hf<0.25?'rgba(35,35,35,.55)':'rgba(170,170,170,.45)',7);
    if(v.flat&&abs(v.fwd||0)>90&&Math.random()<dt*14){ var side2=v.flat==='l'?-1:1, wx=(v.flatF?1:-1)*v.L*0.3; sparks(v.x+c2*wx-s2*side2*v.Wd/2,v.y+s2*wx+c2*side2*v.Wd/2,1); }
    if(v.nitroT>0&&Math.random()<dt*40){ var bx=v.x-c2*v.L*0.55, by=v.y-s2*v.L*0.55; addPart(bx,by,-c2*120+rnd(-20,20),-s2*120+rnd(-20,20),rnd(.15,.3),rnd(3,6),Math.random()<.5?'rgba(120,180,255,.8)':'rgba(255,170,60,.8)',-3); }
  }
  for(i=debris.length-1;i>=0;i--){ var q=debris[i]; q.t-=dt; if(q.t<=0){ debris.splice(i,1); continue; } q.x+=q.vx*dt; q.y+=q.vy*dt; q.a+=q.va*dt; var fr=Math.exp(-3*dt); q.vx*=fr; q.vy*=fr; q.va*=fr; }
  // motosiklet: yatış + şaha kalkış
  var m=pl.veh; if(m&&m.type==='motor'&&!m.dead){ var fw=m.fwd||0; m.lean=lerp(m.lean||0,clamp(m.inp.str*clamp(fw/260,0,1.2),-1,1),min(1,dt*6));
    var t=m.inp.thr; m.lowT=t<0.25?0:(m.lowT||0)+dt;
    if(!m.wheelie&&t>0.85&&m.lowT<0.22&&fw>-5&&fw<170&&m._tp<0.25){ m.wheelie=1.3; if(!GS.wh){ GS.wh=1; gsave(); toast('Şaha kalktın! Gaza ani bas, ön teker havalanır.',2.4); } }
    m._tp=t; if(m.wheelie>0){ m.wheelie-=dt*(t>0.6?0.6:2.4); if(m.wheelie<0) m.wheelie=0; } m.whVis=lerp(m.whVis||0,m.wheelie>0?1:0,min(1,dt*8));
    if(m.whVis>0.5&&m.wheelie>0&&m.inp.hb){ m.wheelie=0; }
    if(m._pv!==undefined){ var dv=m._pv-hyp(m.vx,m.vy); if(dv>170) throwRider(m,dv); } m._pv=hyp(m.vx,m.vy); }
});

// ---------- çizim ----------
var GSPR={};
function glowSpr(col){ if(GSPR[col]) return GSPR[col]; var c=mkCanvas(64,64), g=c.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,col); gr.addColorStop(0.45,col.replace(',1)',',.45)')); gr.addColorStop(1,col.replace(',1)',',0)')); g.fillStyle=gr; g.fillRect(0,0,64,64); GSPR[col]=c; return c; }
function hex2rgba(h){ var n=parseInt(h.slice(1),16); return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+',1)'; }
function drawNeon(v,col){ var a=(0.25+0.75*clamp((G.nightK||0)*1.4,0,1))*(0.85+0.15*sin(time*4)); ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=a;
  var s=glowSpr(hex2rgba(col)); ctx.drawImage(s,-v.L*0.85,-v.Wd*1.25,v.L*1.7,v.Wd*2.5); ctx.restore(); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; }
function drawMoto(v){ var sp=carSprite(v), ln=v.lean||0, wh=v.whVis||0; ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a);
  ctx.fillStyle='rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(2+wh*4,4+ln*5,v.L/2,v.Wd/2*(1+abs(ln)*0.5),0,0,TAU); ctx.fill();
  ctx.save(); ctx.translate(-wh*3,ln*2.5); ctx.scale(1+wh*0.14,1-abs(ln)*0.3); ctx.drawImage(sp,-sp.width/6,-sp.height/6,sp.width/3,sp.height/3);
  if(wh>0.05){ ctx.fillStyle='rgba(255,255,255,'+(0.3*wh)+')'; rr(ctx,v.L*0.22,-2,8,4,2); ctx.fill(); } ctx.restore();
  var me=v.driver==='player'; ctx.translate(-2-wh*4,ln*5); ctx.rotate(ln*0.25);
  ctx.fillStyle=me?(G.plLook?plLook.shirt:'#d62828'):'#34495e'; ctx.beginPath(); ctx.ellipse(-1,0,4.6,6.6,0,0,TAU); ctx.fill();
  ctx.fillStyle=me?'#f5c518':'#222'; ctx.beginPath(); ctx.arc(1+wh*-1.5,0,3.7,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(0.2,-1,1.4,0,TAU); ctx.fill(); ctx.restore();
  if(nightK>0.4||(v.inp&&v.inp.thr<-0.1)){ ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a); ctx.fillStyle='rgba(255,40,40,.9)'; ctx.fillRect(-v.L/2-0.5,-1.2,2,2.4); ctx.restore(); } }
var _dv=G.drawVehicle;
G.drawVehicle=function(v){ if(isBoat(v)) return; var m=v.mods;
  if(m&&m.neon&&!v.dead) drawNeon(v,m.neon);
  if(v.type==='motor'&&v.driver&&!v.dead) drawMoto(v); else _dv(v);
  if(v.dead) return; var d=v.dmg, L=v.L, Wd=v.Wd;
  if(!d&&!v.flat&&!v.onFire&&!(v.nitroT>0)&&!(v.shineT>0)&&!(m&&m.plate)) return;
  ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a);
  if(d&&v.type!=='motor'){ var k;
    if(d.f>0.12){ k=d.f; ctx.fillStyle='rgba(0,0,0,'+(0.18+0.3*k)+')'; ctx.beginPath(); ctx.moveTo(L/2,-Wd/2+1); for(var j=0;j<=6;j++){ var yy=-Wd/2+1+j*(Wd-2)/6; ctx.lineTo(L/2-(j%2?k*5:k*2)-1,yy); } ctx.lineTo(L/2,Wd/2-1); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,'+(0.25*k)+')'; ctx.lineWidth=0.6; ctx.beginPath(); ctx.moveTo(L/2-k*6,-Wd/2+3); ctx.lineTo(L/2-k*9,0); ctx.lineTo(L/2-k*5,Wd/2-3); ctx.stroke(); }
    if(d.b>0.12){ k=d.b; ctx.fillStyle='rgba(0,0,0,'+(0.18+0.3*k)+')'; ctx.beginPath(); ctx.moveTo(-L/2,-Wd/2+1); for(j=0;j<=6;j++){ yy=-Wd/2+1+j*(Wd-2)/6; ctx.lineTo(-L/2+(j%2?k*5:k*2)+1,yy); } ctx.lineTo(-L/2,Wd/2-1); ctx.fill(); }
    ['l','r'].forEach(function(sd){ var kk=d[sd]; if(kk<0.12) return; var sy=sd==='l'?-1:1; ctx.fillStyle='rgba(0,0,0,'+(0.2+0.3*kk)+')';
      for(var q=0;q<1+floor(kk*3);q++){ var cx=L*(0.25-q*0.22)+(v.id*37%7)-3; ctx.beginPath(); ctx.ellipse(cx,sy*(Wd/2-1.2),3.5+kk*4,1+kk*2.2,0,0,TAU); ctx.fill(); }
      ctx.strokeStyle='rgba(255,255,255,'+(0.3*kk)+')'; ctx.lineWidth=0.5; ctx.beginPath(); ctx.moveTo(-L*0.3,sy*(Wd/2-2.6*kk-0.5)); ctx.lineTo(L*0.3,sy*(Wd/2-1.5*kk-0.5)); ctx.stroke(); });
    if(v.noBF){ ctx.fillStyle='#2a2a2a'; ctx.fillRect(L/2-2.2,-Wd/2+2,2.2,Wd-4); ctx.fillStyle='#999'; ctx.fillRect(L/2-1.4,-Wd/4,1,1); ctx.fillRect(L/2-1.4,Wd/4-1,1,1); }
    if(v.noBB){ ctx.fillStyle='#2a2a2a'; ctx.fillRect(-L/2,-Wd/2+2,2.2,Wd-4); } }
  if(v.flat){ var sy2=v.flat==='l'?-1:1, wx=(v.flatF?1:-1)*L*0.3; ctx.fillStyle='#0c0c0c'; ctx.beginPath(); ctx.ellipse(wx,sy2*(Wd/2+0.6),5.5,2.4,0,0,TAU); ctx.fill(); ctx.fillStyle='#8a8a8a'; ctx.fillRect(wx-2,sy2*(Wd/2)-0.6,4,1.2); }
  if(m&&m.plate&&v.type!=='motor'){ ctx.fillStyle='#f4f4f4'; ctx.fillRect(-L/2-0.9,-3.6,1.3,7.2); ctx.fillStyle='#1f4fbf'; ctx.fillRect(-L/2-0.9,-3.6,1.3,1.6); }
  if(v.onFire){ ctx.globalCompositeOperation='lighter'; for(j=0;j<5;j++){ var fl=0.6+0.4*sin(time*25+j*2); ctx.fillStyle=j%2?'rgba(255,120,20,.55)':'rgba(255,210,80,.5)'; ctx.beginPath(); ctx.ellipse(L*0.28+rnd(-2,2),(j-2)*2.4,4+fl*3,2.5+fl,0,0,TAU); ctx.fill(); }
    ctx.globalAlpha=0.5; ctx.drawImage(glowSpr('rgba(255,130,30,1)'),L*0.28-26,-26,52,52); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; }
  if(v.nitroT>0){ ctx.globalCompositeOperation='lighter'; var nl=10+8*Math.random(); [-Wd*0.22,Wd*0.22].forEach(function(oy){ ctx.fillStyle='rgba(255,150,40,.7)'; ctx.beginPath(); ctx.moveTo(-L/2,oy-2.2); ctx.lineTo(-L/2-nl,oy); ctx.lineTo(-L/2,oy+2.2); ctx.fill(); ctx.fillStyle='rgba(140,200,255,.9)'; ctx.beginPath(); ctx.moveTo(-L/2,oy-1.2); ctx.lineTo(-L/2-nl*0.55,oy); ctx.lineTo(-L/2,oy+1.2); ctx.fill(); });
    ctx.globalAlpha=0.55; ctx.drawImage(glowSpr('rgba(110,170,255,1)'),-L/2-30,-22,44,44); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; }
  if(v.shineT>0&&Math.random()<0.25){ var gx=rnd(-L/2,L/2), gy=rnd(-Wd/2,Wd/2); ctx.fillStyle='rgba(255,255,255,.9)'; ctx.fillRect(gx-2,gy-0.3,4,0.6); ctx.fillRect(gx-0.3,gy-2,0.6,4); }
  ctx.restore(); };
worldMidHooks.push(function(vis){ for(var i=0;i<debris.length;i++){ var q=debris[i]; if(!vis(q.x-20,q.y-20,40,40)) continue; ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.a); ctx.globalAlpha=min(1,q.t/4); ctx.fillStyle=q.col.length===7?shade(q.col,0.8):q.col; rr(ctx,-q.h/2,-q.w/2,q.h,q.w,1.2); ctx.fill(); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(-q.h/2,-q.w/2,0.8,q.w); ctx.restore(); } ctx.globalAlpha=1;
  if(tumble>0&&!pl.veh){ for(var k=0;k<3;k++){ var a=time*6+k*TAU/3; ctx.fillStyle='#ffd23f'; ctx.font='bold 9px system-ui'; ctx.textAlign='center'; ctx.fillText('★',pl.x+cos(a)*10,pl.y-14+sin(a)*4); } } });
if(G.extraLightHooks) extraLightHooks.push(function(l,S,z){ if((G.nightK||0)<0.2) return; for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.dead||!v.mods||!v.mods.neon) continue; if(dist(v.x,v.y,cam.x,cam.y)>900) continue; var s=S(v.x,v.y), r=48*z; l.globalAlpha=0.7; l.drawImage(lightSpr,s[0]-r,s[1]-r,r*2,r*2); l.globalAlpha=1; } });

// ---------- sprite: nadir araçlar + görsel modlar ----------
var _cs=G.carSprite, MS={};
function visKey(v){ var m=v.mods; if(!m) return ''; return [m.paint2||'',m.pearl?1:0,m.stripe||'',m.rims||'',m.spoiler||0,m.tint||0,m.plate?1:0].join('|'); }
function rareSprite(v){ var key='rare'+v.type+v.color+(v.classic?'c':''); if(MS[key]) return MS[key]; var S=3,L=v.L,Wd=v.Wd,pad=6, c=mkCanvas((L+pad*2)*S,(Wd+pad*2)*S), g=c.getContext('2d'); g.scale(S,S); g.translate(L/2+pad,Wd/2+pad); var col=v.color, t=v.classic?'klasik':v.type, i;
  var body=function(rad){ var gr=g.createLinearGradient(0,-Wd/2,0,Wd/2); gr.addColorStop(0,shade(col,0.62)); gr.addColorStop(0.25,shade(col,1)); gr.addColorStop(0.5,shade(col,1.15)); gr.addColorStop(0.75,shade(col,1)); gr.addColorStop(1,shade(col,0.6)); g.fillStyle=gr; rr(g,-L/2,-Wd/2,L,Wd,rad); g.fill(); g.strokeStyle=shade(col,0.45); g.lineWidth=0.8; g.stroke(); };
  g.fillStyle='#151515'; [[L*0.3,-Wd/2-0.8],[L*0.3,Wd/2-2.2],[-L*0.3,-Wd/2-0.8],[-L*0.3,Wd/2-2.2]].forEach(function(p){ rr(g,p[0]-4,p[1],8,3,1); g.fill(); });
  if(t==='klasik'){ body(3); g.fillStyle='#c9ccd1'; g.fillRect(L/2-1.6,-Wd/2+1,1.6,Wd-2); g.fillRect(-L/2,-Wd/2+1,1.4,Wd-2);
    g.fillStyle='#1d2834'; g.fillRect(L*0.1,-Wd/2+2.5,L*0.14,Wd-5); g.fillRect(-L*0.3,-Wd/2+2.5,L*0.09,Wd-5); g.fillStyle=shade(col,1.12); g.fillRect(-L*0.21,-Wd/2+2.6,L*0.31,Wd-5.2);
    g.strokeStyle=shade(col,0.7); g.lineWidth=0.6; g.beginPath(); g.moveTo(L*0.25,-Wd/2+3); g.lineTo(L/2-2,-Wd/2+3); g.moveTo(L*0.25,Wd/2-3); g.lineTo(L/2-2,Wd/2-3); g.stroke();
    g.fillStyle='#fff6c8'; g.beginPath(); g.arc(L/2-2.4,-Wd/2+3.6,1.6,0,TAU); g.arc(L/2-2.4,Wd/2-3.6,1.6,0,TAU); g.fill(); g.fillStyle='#c0392b'; g.fillRect(-L/2,-Wd/2+2,1.4,3); g.fillRect(-L/2,Wd/2-5,1.4,3); }
  else if(t==='minibus'){ body(5); g.fillStyle='#f4f1e4'; rr(g,-L/2+1,-Wd/2+1,L-2,Wd*0.42,4); g.fill(); g.fillStyle='#1d2834'; for(i=0;i<4;i++){ g.fillRect(-L*0.36+i*L*0.17,-Wd/2+0.6,L*0.12,1.6); g.fillRect(-L*0.36+i*L*0.17,Wd/2-2.2,L*0.12,1.6); }
    g.fillRect(L/2-6,-Wd/2+2.5,4,Wd-5); g.fillStyle='rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(L/2-1,-5); g.lineTo(L/2+0.3,0); g.lineTo(L/2-1,5); g.fill(); g.fillStyle='#c8a24a'; g.fillRect(-L*0.38,-3,L*0.5,1.4); g.fillRect(-L*0.38,1.6,L*0.5,1.4);
    g.fillStyle='#fff6c8'; g.beginPath(); g.arc(L/2-2,-Wd/2+3.4,1.7,0,TAU); g.arc(L/2-2,Wd/2-3.4,1.7,0,TAU); g.fill(); }
  else if(t==='traktor'){ g.fillStyle='#111'; rr(g,-L*0.42,-Wd/2-2,L*0.42,4.8,1.5); g.fill(); rr(g,-L*0.42,Wd/2-2.8,L*0.42,4.8,1.5); g.fill(); g.strokeStyle='#333'; g.lineWidth=0.6; for(i=0;i<6;i++){ g.beginPath(); g.moveTo(-L*0.4+i*2.6,-Wd/2-2); g.lineTo(-L*0.4+i*2.6,-Wd/2+2.8); g.moveTo(-L*0.4+i*2.6,Wd/2-2.8); g.lineTo(-L*0.4+i*2.6,Wd/2+2); g.stroke(); }
    g.fillStyle='#111'; rr(g,L*0.18,-Wd/2+1,7,3,1); g.fill(); rr(g,L*0.18,Wd/2-4,7,3,1); g.fill();
    g.fillStyle=col; rr(g,-L*0.12,-Wd*0.22,L*0.6,Wd*0.44,2); g.fill(); g.fillStyle=shade(col,0.7); g.fillRect(L*0.05,-Wd*0.22,1,Wd*0.44); g.fillRect(L*0.2,-Wd*0.22,1,Wd*0.44);
    g.fillStyle='#e8e2c8'; rr(g,-L*0.4,-Wd*0.32,L*0.3,Wd*0.64,2); g.fill(); g.fillStyle='#2b3a4a'; g.fillRect(-L*0.36,-Wd*0.26,L*0.22,Wd*0.52); g.fillStyle='#555'; g.beginPath(); g.arc(L*0.32,-Wd*0.12,1.6,0,TAU); g.fill(); }
  MS[key]=c; return c; }
G.carSprite=function(v){ var base=(v.classic||v.type==='klasik'||v.type==='minibus'||v.type==='traktor')?rareSprite(v):_cs(v); var vk=visKey(v); if(!vk||v.type==='motor') return base;
  var key=v.type+v.color+(v.classic?'c':'')+vk; if(MS[key]) return MS[key]; var m=v.mods, S=3,L=v.L,Wd=v.Wd,pad=6, c=mkCanvas(base.width,base.height), g=c.getContext('2d'); g.drawImage(base,0,0); g.scale(S,S); g.translate(L/2+pad,Wd/2+pad); var t=v.type, i;
  g.save(); g.beginPath(); rr(g,-L/2,-Wd/2,L,Wd,6); g.clip();
  if(m.paint2){ g.fillStyle=m.paint2; g.globalAlpha=0.92; g.fillRect(-L/2,-Wd/2,L,2.2); g.fillRect(-L/2,Wd/2-2.2,L,2.2); g.fillRect(L*0.3,-Wd/2,L*0.2,Wd); g.globalAlpha=1; }
  if(m.stripe){ g.fillStyle=m.stripe; g.globalAlpha=0.9; g.fillRect(-L/2,-2.4,L,1.6); g.fillRect(-L/2,0.8,L,1.6); g.globalAlpha=1; }
  if(m.pearl){ var pg=g.createLinearGradient(-L/2,-Wd/2,L/2,Wd/2); pg.addColorStop(0,'rgba(255,255,255,0)'); pg.addColorStop(0.35,'rgba(255,200,255,.22)'); pg.addColorStop(0.5,'rgba(190,255,255,.32)'); pg.addColorStop(0.65,'rgba(255,255,210,.2)'); pg.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=pg; g.fillRect(-L/2,-Wd/2,L,Wd); }
  if(m.tint){ var ta=[0,0.3,0.5,0.82][m.tint]; g.fillStyle='rgba(5,8,12,'+ta+')'; if(t==='dolmus'||t==='minibus'||t==='otobus'){ g.fillRect(L/2-7,-Wd/2+2.5,5,Wd-5); } else { var wsx=t==='spor'?L*0.02:L*0.08, wsw=t==='spor'?L*0.2:L*0.15, rx0=t==='suv'?-L*0.34:-L*0.26; g.fillRect(wsx,-Wd/2+2.5,wsw,Wd-5); g.fillRect(rx0-L*0.1,-Wd/2+3,L*0.1,Wd-6); if(t==='kamyonet') g.fillRect(L*0.12,-Wd/2+2.5,L*0.13,Wd-5); } }
  g.restore();
  if(m.rims&&m.rims!=='std'){ var rc={krom:'#e8eef3',altin:'#e3b341',siyah:'#3a3a3a',spor:'#d0d4d8'}[m.rims]||'#ccc', wx=L*0.3; [[wx,-Wd/2-0.8],[wx,Wd/2-2.2],[-wx,-Wd/2-0.8],[-wx,Wd/2-2.2]].forEach(function(p){ g.fillStyle=rc; g.fillRect(p[0]-2.6,p[1]+0.7,5.2,1.6); if(m.rims==='spor'){ g.fillStyle='#d62828'; g.fillRect(p[0]-0.4,p[1]+0.7,0.8,1.6); } }); }
  if(m.spoiler){ var big=m.spoiler===2; g.fillStyle='#151515'; if(big){ g.fillRect(-L/2+1.2,-Wd/2+3,1.2,1.2); g.fillRect(-L/2+1.2,Wd/2-4.2,1.2,1.2); } g.fillStyle=big?'#1b1b1b':shade(v.color,0.7); rr(g,-L/2-(big?1.6:0.4),-Wd/2+(big?-0.6:1.5),big?3.4:2,Wd+(big?1.2:-3),1); g.fill(); g.fillStyle='rgba(255,255,255,.18)'; g.fillRect(-L/2-(big?1.6:0.4),-Wd/2+(big?-0.6:1.5),big?3.4:2,0.8); }
  MS[key]=c; return c; };

// =====================================================================
// MEKÂNLAR: Sanayi, Oto Yıkama (+ mülk garajları, vale)
// =====================================================================
var MYPL=[];
function roadSpot(x,y,maxR){ var tx0=floor(x/T), ty0=floor(y/T), best=null, bd=1e9; maxR=maxR||4;
  for(var dy=-maxR;dy<=maxR;dy++) for(var dx=-maxR;dx<=maxR;dx++){ var tx=tx0+dx, ty=ty0+dy; if(tget(tx,ty)!==ROAD) continue; var cx=(tx+.5)*T, cy=(ty+.5)*T, d=dist(cx,cy,x,y); if(d<bd){ bd=d; best={x:cx,y:cy,tx:tx,ty:ty}; } }
  if(!best) return {x:x,y:y,a:0}; var hz=tget(best.tx-1,best.ty)===ROAD&&tget(best.tx+1,best.ty)===ROAD; best.a=hz?0:PI/2; return best; }
function spotFree(s){ for(var i=0;i<vehicles.length;i++){ var o=vehicles[i]; if(!o.dead&&dist(o.x,o.y,s.x,s.y)<36){ if(o.owned||o.driver) return false; vehicles.splice(i,1); i--; } } return true; }
function shopVeh(r){ if(pl.veh) return pl.veh; var best=null,bd=r||140; for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.dead||v.driver==='npc'||isBoat(v)) continue; var d=dist(v.x,v.y,pl.x,pl.y); if(d<bd){ bd=d; best=v; } } return best; }
function addPlace(k,b,name,col,icon){ if(!b) return null; b.place=k; b.name=name; b.tw=null; b.tw3=null; var f=frontOf(b); var P={k:k,b:b,x:f.x,y:f.y,name:name,col:col,icon:icon}; MYPL.push(P); return P; }
G.onBoot.push(function(){ try{
  if(G.placeBuilding){ addPlace('sanayi',placeBuilding(null,2,9),'Sanayi Sitesi — Usta Haydar','#e67e22','🔧'); addPlace('yikama',placeBuilding(null,8,7),'Köpük Oto Yıkama','#00b4d8','🫧'); }
  initMarina(); initRare(); }catch(e){ console.warn('garaj boot',e); } });

// ---------- Sanayi menüsü ----------
var PAINTS2=[['#c0392b','Ateş kırmızı'],['#8b1a1a','Bordo'],['#151515','Gece siyahı'],['#ecf0f1','İnci beyaz'],['#bdc3c7','Gümüş gri'],['#555b61','Füme'],['#2980b9','Boğaz mavisi'],['#1d3557','Lacivert'],['#48c9b0','Turkuaz'],['#27ae60','Fıstık yeşili'],['#556b2f','Haki'],['#f1c40f','Limon sarısı'],['#e67e22','Turuncu'],['#8e44ad','Patlıcan moru'],['#e5989b','Gül kurusu'],['#c9a227','Şampanya']];
var RIMS=[['std','Standart jant',0],['krom','Krom jant',180],['siyah','Mat siyah jant',150],['spor','Spor jant (kırmızı çizgi)',250],['altin','Altın jant',380]];
var NEONS=[['#ff2bd6','Pembe'],['#00e5ff','Buz mavisi'],['#39ff14','Fosforlu yeşil'],['#ff3b30','Kırmızı'],['#b388ff','Mor'],['#ffd23f','Sarı']];
var LV=['Yok','Sokak','Spor','Yarış'], PERF={motor:[700,1400,2600],fren:[300,600,1100],susp:[400,800,1500],nitro:[900,1600,2600],zirh:[1400,2600]};
var HAYDAR=['"Arabayı bırak, çayını iç, gel al."','"Bu işin ustası ben değilim, ustamın ustasıyım."','"Parça orijinal abi. Neyin orijinali? Orijinal parça."','"Çırak! İki çay! Bir de 10\'luk anahtar!"','"Sigortaya \'kendi kendine oldu\' deriz."'];
function sanCheck(v){ if(!v){ toast('Aracını Sanayi\'nin önüne getir.',2.4); return false; } if(v.type==='polis'||v.type==='ambulans'||v.type==='otobus'){ toast('Usta Haydar: "Devlet malına elimi sürmem abi. Belaya girmem."',2.8); return false; } if(isBoat(v)){ toast('Usta Haydar: "Tekneye ben bakmam, marinaya git."',2.4); return false; } return true; }
function repairCost(v){ var d=v.dmg||{f:0,b:0,l:0,r:0}, c=Math.round((1-v.hp/v.P.hp)*140+(d.f+d.b+d.l+d.r)*60+(v.flat?40:0)+(v.noBF?60:0)+(v.noBB?60:0)); return c>0?max(30,c):0; }
function fixAll(v){ v.hp=v.P.hp; v._php=v.hp; v.dmg=null; v.flat=null; v.noBF=0; v.noBB=0; v.onFire=false; v.burning=0; if(warnFire===v) warnFire=null; }
function modTouch(v){ v.mods=v.mods||{}; applyMods(v); v.sprite=null; if(v===pl.veh&&heat>=1&&Math.random()<0.5){ heat=max(0,heat-1); toast('Aracın değişti, polis bir an duraksadı.',2); } }
function sub(v,title,items){ items.unshift({t:'← Geri',fn:function(){ setTimeout(function(){ sanayiMenu(v); },0); },closeAfter:true}); return {title:title,sub:'Usta Haydar · '+vname(v)+(v.mods&&v.mods.plate?' · '+v.mods.plate:''),col:'#e67e22',items:items}; }
function sanayiMenu(v){ v=v||shopVeh(); if(!sanCheck(v)) return; var m=v.mods||(v.mods={}), rc=repairCost(v);
  var it=[
    {t:'Tamir: kaporta, lastik, tampon',d:rc?('Hasar: %'+Math.round(100-100*v.hp/v.P.hp)+(v.flat?' · patlak lastik':'')+(v.noBF||v.noBB?' · eksik tampon':'')):'Araç sapasağlam',price:rc,dis:!rc,ptxt:rc?null:'Sağlam',fn:function(){ fixAll(v); m_flash(pick(['Haydar: "Göçükleri çektik, macunladık, boyadık. Anlayan anlar, anlamayan anlamaz."','Haydar: "Lastiği değiştirdim, eskisini hatıra olarak bagaja koydum."','Çırak Ufuk: "Tamponu yolda bulduk abi, yenisini taktık."'])); }},
    {t:'Boya & kaplama',d:'16 renk, iki renk, sedef, yarış şeridi',fn:function(){ setTimeout(function(){ paintMenu(v); },0); },closeAfter:true},
    {t:'Jant',ikon:'m_jant0',d:'Şu an: '+(RIMS.filter(function(r){ return r[0]===(m.rims||'std'); })[0]||RIMS[0])[1],fn:function(){ setTimeout(function(){ rimMenu(v); },0); },closeAfter:true},
    {t:'Spoyler & cam filmi',ikon:'m_spoiler2',d:'Spoyler: '+['yok','küçük','büyük kanat'][m.spoiler||0]+' · Film: '+['yok','%30','%50','limuzin'][m.tint||0],fn:function(){ setTimeout(function(){ aeroMenu(v); },0); },closeAfter:true},
    {t:'Neon (alt ışık)',d:m.neon?'Takılı · gece parlıyor':'Gece aracın altı parlasın',sw:m.neon||null,fn:function(){ setTimeout(function(){ neonMenu(v); },0); },closeAfter:true},
    {t:'Korna',d:'Şu an: '+(HORNS.filter(function(h){ return h[0]===(m.horn||'std'); })[0]||HORNS[0])[1],fn:function(){ setTimeout(function(){ hornMenu(v); },0); },closeAfter:true},
    {t:'Performans: motor, fren, süspansiyon',d:'Motor '+LV[m.motor||0]+' · Fren '+LV[m.fren||0]+' · Süsp. '+LV[m.susp||0],fn:function(){ setTimeout(function(){ perfMenu(v); },0); },closeAfter:true},
    {t:'Nitro',ikon:'m_egzoz2',d:m.nitro?('Seviye '+m.nitro+' · '+m.nitro+' tüp, 28 sn\'de bir dolar'):'Dokunmatik N₂O düğmesi, alevli egzoz',fn:function(){ setTimeout(function(){ nitroMenu(v); },0); },closeAfter:true},
    {t:'Zırh',d:['Yok','Hafif zırh (+%45 dayanıklılık)','Ağır zırh (+%90, biraz ağır)'][m.zirh||0],fn:function(){ setTimeout(function(){ zirhMenu(v); },0); },closeAfter:true},
    {t:'Plaka',d:m.plate?m.plate:'Kişiye özel 34 plaka',fn:function(){ setTimeout(function(){ plateMenu(v); },0); },closeAfter:true}];
  openMenu({title:'Sanayi Sitesi — Usta Haydar',sub:vname(v)+' · '+pick(HAYDAR),col:'#e67e22',items:it,rebuild:function(){ sanayiMenu(v); }}); }
function paintMenu(v){ var m=v.mods, it=[];
  PAINTS2.forEach(function(p){ it.push({t:'Boya: '+p[1],sw:p[0],price:90,dis:v.color===p[0],ptxt:v.color===p[0]?'Mevcut':null,fn:function(){ v.color=p[0]; modTouch(v); m_flash('Haydar: "Fırından yeni çıktı, dokunma. Tamam dokun, kurudu."'); }}); });
  it.push({t:'İkinci renk: kapat',d:'Tek renk',dis:!m.paint2,fn:function(){ m.paint2=null; modTouch(v); }});
  PAINTS2.forEach(function(p){ it.push({t:'İki renk: '+p[1],sw:p[0],d:'Etek + kaput',price:160,dis:m.paint2===p[0],fn:function(){ m.paint2=p[0]; modTouch(v); m_flash('Haydar: "İki renk, eski usul. Babamın Anadol\'u da böyleydi."'); }}); });
  it.push({t:'Sedef kaplama '+(m.pearl?'(sök)':''),d:'Işıkta renk değiştirir',price:m.pearl?0:260,fn:function(){ m.pearl=!m.pearl; modTouch(v); }});
  it.push({t:'Yarış şeridi: kapat',dis:!m.stripe,fn:function(){ m.stripe=null; modTouch(v); }});
  [['#ffffff','Beyaz'],['#151515','Siyah'],['#c0392b','Kırmızı'],['#f1c40f','Sarı']].forEach(function(p){ it.push({t:'Yarış şeridi: '+p[1],sw:p[0],price:120,dis:m.stripe===p[0],fn:function(){ m.stripe=p[0]; modTouch(v); }}); });
  var M=sub(v,'Boya & Kaplama',it); M.rebuild=function(){ paintMenu(v); }; openMenu(M); }
function rimMenu(v){ var m=v.mods; var M=sub(v,'Jant',RIMS.map(function(r){ var cur=(m.rims||'std')===r[0]; return {t:r[1],ikon:{std:'m_jant0',krom:'m_jant2',siyah:'m_jant5',spor:'m_jant4',altin:'m_jant1'}[r[0]],price:cur?0:r[2],dis:cur,ptxt:cur?'Takılı':null,fn:function(){ m.rims=r[0]; modTouch(v); m_flash(r[0]==='altin'?'Haydar: "Altın jant... Düğüne mi gidiyoruz abi?"':'Çırak Ufuk: "Bijonları sıktım, bir tur daha sıktım."'); }}; })); M.rebuild=function(){ rimMenu(v); }; openMenu(M); }
function aeroMenu(v){ var m=v.mods, it=[];
  [['Spoyler yok',0,0],['Küçük spoyler',1,180],['Büyük kanat',2,350]].forEach(function(s){ var cur=(m.spoiler||0)===s[1]; it.push({t:s[0],ikon:s[1]?['','m_spoiler1','m_spoiler3'][s[1]]:null,price:cur?0:s[2],dis:cur,ptxt:cur?'Takılı':null,fn:function(){ m.spoiler=s[1]; modTouch(v); if(s[1]===2) m_flash('Haydar: "Hız yapmasa da hızlı görünür. Önemli olan o."'); }}); });
  [['Cam filmi yok',0,0],['Cam filmi %30',1,60],['Cam filmi %50',2,100],['Limuzin film (yasak!)',3,160]].forEach(function(s){ var cur=(m.tint||0)===s[1]; it.push({t:s[0],ikon:'m_cam'+s[1],d:s[1]===3?'Polis görürse ceza keser':null,price:cur?0:s[2],dis:cur,ptxt:cur?'Takılı':null,fn:function(){ m.tint=s[1]; modTouch(v); if(s[1]===3) m_flash('Haydar: "Bu kadar koyusu yasak. Çevirirlerse benden almadın."'); }}); });
  var M=sub(v,'Spoyler & Cam Filmi',it); M.rebuild=function(){ aeroMenu(v); }; openMenu(M); }
function neonMenu(v){ var m=v.mods, it=[{t:'Neon sök',dis:!m.neon,fn:function(){ m.neon=null; modTouch(v); }}];
  NEONS.forEach(function(n){ it.push({t:'Neon: '+n[1],sw:n[0],price:m.neon?120:300,dis:m.neon===n[0],fn:function(){ m.neon=n[0]; modTouch(v); m_flash('Çırak Ufuk: "Gece sahil yoluna çık abi, herkes sana bakacak. Polis de."'); }}); });
  var M=sub(v,'Neon Alt Işık',it); M.rebuild=function(){ neonMenu(v); }; openMenu(M); }
function hornMenu(v){ var m=v.mods; var M=sub(v,'Korna',HORNS.map(function(h){ var cur=(m.horn||'std')===h[0]; return {t:h[1],d:'Dinlemek için dokun',price:cur?0:h[2],ptxt:cur?'Takılı':null,fn:function(){ m.horn=h[0]; delete m.korna; playHorn(h[0]==='std'?'dolmus':h[0]); }}; })); M.rebuild=function(){ hornMenu(v); }; openMenu(M); }
function perfMenu(v){ var m=v.mods, it=[];
  [['motor','Motor','+hız, +ivme'],['fren','Fren','daha kısa duruş'],['susp','Süspansiyon','+yol tutuş, +dönüş']].forEach(function(p){ var l=m[p[0]]||0;
    if(l<3) it.push({t:p[1]+': '+LV[l]+' → '+LV[l+1],d:p[2],price:PERF[p[0]][l],fn:function(){ m[p[0]]=l+1; modTouch(v); m_flash(pick(['Haydar: "Bir de chip attık, ama kimseye söyleme."','Haydar: "Şimdi oldu. Eskiden ağlıyordu bu araba."','Çırak Ufuk: "Test sürüşünü ben yaptım abi, çok iyi. Mahalleyi üç tur attım."'])); }});
    else it.push({t:p[1]+': '+LV[3],d:'En üst seviye',dis:true}); });
  var P=v.P; it.push({t:'Değerler',d:'Azami '+Math.round(P.maxv/4)+' km/s · İvme '+Math.round(P.acc)+' · Fren '+Math.round(P.brake)+' · Tutuş '+P.grip.toFixed(1),dis:true});
  var M=sub(v,'Performans',it); M.rebuild=function(){ perfMenu(v); }; openMenu(M); }
function nitroMenu(v){ var m=v.mods, l=m.nitro||0, it=[];
  if(l<3) it.push({t:'Nitro seviye '+(l+1),d:(l+1)+' tüp · ekranda N₂O düğmesi (klavye: N)',price:PERF.nitro[l],fn:function(){ m.nitro=l+1; v.nitroN=m.nitro; modTouch(v); m_flash('Haydar: "Tüpü dolu verdim. Mahallede basma, teyzeler korkuyor."'); }});
  else it.push({t:'Nitro: en üst seviye',dis:true});
  if(l) it.push({t:'Tüpleri doldur',price:60,dis:(v.nitroN||0)>=l,fn:function(){ v.nitroN=l; }});
  var M=sub(v,'Nitro',it); M.rebuild=function(){ nitroMenu(v); }; openMenu(M); }
function zirhMenu(v){ var m=v.mods, l=m.zirh||0, it=[];
  if(l<2) it.push({t:['Hafif zırh','Ağır zırh'][l],d:['+%45 dayanıklılık','+%90 dayanıklılık, biraz yavaşlar'][l],price:PERF.zirh[l],fn:function(){ m.zirh=l+1; modTouch(v); m_flash('Haydar: "Kapılar ağırlaştı, menteşeyi de güçlendirdim."'); }});
  else it.push({t:'Ağır zırh takılı',dis:true});
  var M=sub(v,'Zırh',it); M.rebuild=function(){ zirhMenu(v); }; openMenu(M); }
var PL_OK='ABCDEFGHIJKLMNOPRSTUVYZ';
function rndPlate(){ var n=1+floor(Math.random()*3), s='34 '; for(var i=0;i<n;i++) s+=PL_OK[floor(Math.random()*PL_OK.length)]; return s+' '+(n===3?rndi(10,99):n===2?rndi(100,999):rndi(1000,9999)); }
function fixPlate(t){ t=(t||'').toLocaleUpperCase('tr').replace(/İ/g,'I').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/Ç/g,'C').replace(/[^A-Z0-9 ]/g,'').trim();
  var mm=t.match(/^(?:34\s*)?([A-Z]{1,3})\s*(\d{2,4})$/); if(!mm) return null; var L=mm[1], N=mm[2]; for(var i=0;i<L.length;i++) if(PL_OK.indexOf(L[i])<0) return null; return '34 '+L+' '+N; }
function plateMenu(v){ var m=v.mods, it=[], opts=['34 YDT 34','34 CAY 1923','34 SMT 07','34 HZR 100','34 KRL 01',rndPlate(),rndPlate()];
  opts.forEach(function(p){ it.push({t:p,price:m.plate===p?0:250,dis:m.plate===p,ptxt:m.plate===p?'Takılı':null,fn:function(){ m.plate=p; modTouch(v); m_flash('Haydar: "Plakayı noterden geçirdik. Noter tanıdık."'); }}); });
  it.push({t:'Kendin yaz…',d:'Örn: 34 ABC 123 (Ç, Ş, Ğ, İ, Ö, Ü, Q, W, X olmaz)',price:0,fn:function(){ openPlateKB(v); }});
  if(m.plate) it.push({t:'Plakayı sök',fn:function(){ m.plate=null; modTouch(v); }});
  var M=sub(v,'Plaka',it); M.rebuild=function(){ plateMenu(v); }; openMenu(M); }
G.boyaciMenu=function(){ sanayiMenu(); };

// ---------- polis: limuzin film cezası ----------
var tintT=0; updHooks.push(function(dt){ var v=pl.veh; if(!v||!v.mods||v.mods.tint!==3||heat>=1) return; tintT-=dt; if(tintT>0) return; tintT=40; if(policeNear(260,true)&&Math.random()<0.35){ var f=min(money,150); money-=f; toast('Polis çevirdi: "Bu camlar ne böyle?" Cam filmi cezası '+fmtMoney(f)+'.',3.4); } });

// ---------- Oto yıkama ----------
var WASH=null;
function washMenu(){ var v=pl.veh; if(!v||isBoat(v)){ toast('Aracınla gel, yıkayalım.',2); return; } if(hyp(v.vx,v.vy)>20){ toast('Önce dur abi, köpüğü kaçırma.',2); return; }
  openMenu({title:'Köpük Oto Yıkama',sub:'"Dışı 5 dakika, içi ayrı hikaye." · Kir: %'+Math.round((v.dirt||0)*100),col:'#00b4d8',items:[
    {t:'Hızlı yıkama',d:'Kir gider',price:20,closeAfter:true,fn:function(){ startWash(v,false); }},
    {t:'Köpüklü yıkama + cila',d:'Pırıl pırıl, bir süre daha az kirlenir',price:55,closeAfter:true,fn:function(){ startWash(v,true); }},
    {t:'İç temizlik',d:'Koltuk altlarına kadar',price:15,fn:function(){ var f=pick(['3 kuruş, 1 çakmak ve geçen yılın simidi çıktı.','Kayıp sandığın güneş gözlüğü koltuğun altındaymış.','Bir otopark fişi ve bir sürü çekirdek kabuğu. Senin değilmiş gibi yapalım.']); money+=2; m_flash('Yıkamacı Ramazan: "'+f+'"'); }}]}); }
function startWash(v,cila){ WASH={v:v,t:0,dur:3.4,cila:cila,x:v.x,y:v.y}; v.vx=0; v.vy=0; beep(220,0.3,'sine',.03); }
updHooks.push(function(dt){ if(!WASH) return; var W2=WASH, v=W2.v; W2.t+=dt; v.vx=0; v.vy=0; v.x=W2.x; v.y=W2.y; if(v.dead||pl.veh!==v){ WASH=null; return; }
  if(Math.random()<dt*12) addPart(v.x+rnd(-v.L/2,v.L/2),v.y+rnd(-v.Wd/2,v.Wd/2),rnd(-12,12),rnd(-20,-4),rnd(.4,.9),rnd(2,4),W2.t<2?'rgba(255,255,255,.85)':'rgba(140,210,255,.7)',3);
  v.dirt=max(0,(v.dirt||0)-dt*0.35);
  if(W2.t>=W2.dur){ v.dirt=0; if(W2.cila){ v.shineT=600; v.cila=nowGame()+1440; } WASH=null; toast(W2.cila?'Pırıl pırıl! Cila parlıyor, martılar bile kıskandı.':'Tertemiz. Yıkamacı Ramazan: "Yarın yağmur var ama."',2.6); if(G.sfx) sfx('ok'); } });
updHooks.push(function(dt){ var v=pl.veh; if(v&&v.cila&&v.cila>nowGame()&&v.dirt>0) v.dirt=max(0,v.dirt-dt*0.001); });
worldTopHooks.push(function(vis){ if(!WASH) return; var v=WASH.v, k=WASH.t/WASH.dur, x=v.x, y=v.y; ctx.save(); ctx.translate(x,y); ctx.rotate(v.a);
  var bx=-v.L/2-8+(v.L+16)*(k<0.6?k/0.6:1-(k-0.6)/0.4);
  ctx.fillStyle='rgba(60,60,70,.5)'; ctx.fillRect(-v.L/2-14,-v.Wd/2-12,v.L+28,4); ctx.fillRect(-v.L/2-14,v.Wd/2+8,v.L+28,4);
  [-1,1].forEach(function(sd){ ctx.save(); ctx.translate(bx,sd*(v.Wd/2+3)); ctx.fillStyle='#1e90ff'; ctx.beginPath(); ctx.ellipse(0,0,6,4,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=1; for(var i=0;i<6;i++){ var a=time*20+i; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(cos(a)*6,sin(a)*4); ctx.stroke(); } ctx.restore(); });
  ctx.fillStyle='#d13a8f'; ctx.fillRect(bx-2,-v.Wd/2-6,4,v.Wd+12);
  if(k<0.75){ ctx.fillStyle='rgba(255,255,255,'+(0.55*min(1,k*3))+')'; for(var j=0;j<14;j++){ var fx=((j*37)%v.L)-v.L/2, fy=((j*53)%v.Wd)-v.Wd/2; if(fx<bx) { ctx.beginPath(); ctx.arc(fx,fy,2.2+sin(time*5+j),0,TAU); ctx.fill(); } } }
  ctx.restore(); });

// ---------- garajlar: ana garaj (places.js) + mülk garajları ----------
function recOf(v){ return {type:v.type,col:v.color,mods:v.mods||{},hpr:Math.round(v.hp/v.P.hp*100)/100,dmg:v.dmg||null,flat:v.flat||null,noBF:v.noBF||0,noBB:v.noBB||0,classic:v.classic?1:0,rare:v.rare||null,dirt:v.dirt||0}; }
function spawnRec(r,s){ if(!VT[r.type]) r.type='araba'; spotFree(s); var v=makeVeh(r.type,s.x,s.y,s.a||0,r.col); v.owned=true; v.mods=r.mods||{}; if(r.classic){ v.classic=true; v.P=Object.assign({},VT.araba,{maxv:420,acc:520,grip:6.4,hp:120}); v.keep=true; if(G.classicCar===null) G.classicCar=v; }
  if(r.rare){ v.rare=r.rare; v.keep=true; } applyMods(v); v.hp=v.P.hp*(r.hpr===undefined?1:clamp(r.hpr,0.15,1)); v._php=v.hp; v.dmg=r.dmg||null; v.flat=r.flat||null; v.noBF=r.noBF||0; v.noBB=r.noBB||0; v.dirt=r.dirt||0; v.mode='park'; return v; }
function recDesc(r){ var m=r.mods||{}, a=[]; if(m.motor) a.push('Motor '+LV[m.motor]); if(m.nitro) a.push('Nitro'); if(m.zirh) a.push('Zırh'); if(m.neon) a.push('Neon'); if(m.plate) a.push(m.plate); if(r.hpr!==undefined&&r.hpr<0.95) a.push('hasar %'+Math.round(100-r.hpr*100)); return a.join(' · ')||'Standart'; }
function canStore(v){ return v&&!v.dead&&!isBoat(v)&&v.type!=='polis'&&v.type!=='ambulans'&&v.type!=='otobus'&&!v.ozel; }
function takeAway(v){ if(pl.veh===v) exitVehicle(true); var i=vehicles.indexOf(v); if(i>=0) vehicles.splice(i,1); if(v.classic&&G.classicCar===v) G.classicCar=null; }
G.garajMenu=function(P){ var items=[], v=shopVeh();
  if(canStore(v)&&owned.garage.length<4) items.push({t:'Aracı garaja koy',d:vname(v)+' — modlarıyla, hasarıyla saklanır',closeAfter:true,fn:function(){ owned.garage.push(recOf(v)); takeAway(v); toast('Garaja kondu. Kapıyı kilitledim, anahtar paspasın altında. Şaka.',2.6); if(G.saveGame) saveGame(); }});
  owned.garage.forEach(function(g,idx){ items.push({t:'Çıkar: '+(G.VTNAME&&VTNAME[g.type]||g.type)+(g.classic?' (klasik)':''),sw:g.col&&g.col.length===7?g.col:null,d:recDesc(g),closeAfter:true,fn:function(){ owned.garage.splice(idx,1); var s=G.galeriSpot?galeriSpot(P):roadSpot(P.x,P.y); spawnRec(g,s); toast('Aracın kapıda.',2); if(G.saveGame) saveGame(); }}); });
  if(!items.length) items.push({t:'Garaj boş',d:'Yakındaki aracını getirip buraya koyabilirsin (4 yer)',dis:true});
  openMenu({title:'Garajın',sub:'Kayıtlı araçlar: '+owned.garage.length+'/4 · Vale: Rehber → Vale Murat',items:items,col:'#3498db'}); };
function propGarage(pr){ var L=GS.pg[pr.id]||(GS.pg[pr.id]=[]), items=[], v=shopVeh();
  if(canStore(v)&&L.length<2) items.push({t:'Aracı arka garaja koy',d:vname(v),closeAfter:true,fn:function(){ L.push(recOf(v)); takeAway(v); gsave(); toast(pr.name+' garajına kondu.',2.2); }});
  L.forEach(function(r,idx){ items.push({t:'Çıkar: '+(G.VTNAME&&VTNAME[r.type]||r.type),sw:r.col&&r.col.length===7?r.col:null,d:recDesc(r),closeAfter:true,fn:function(){ L.splice(idx,1); gsave(); spawnRec(r,roadSpot(pr.x,pr.y)); toast('Aracın dükkânın önünde.',2); }}); });
  if(!items.length) items.push({t:'Garaj boş (2 yer)',d:'Dükkânın arkasında araç saklayabilirsin',dis:true});
  openMenu({title:'Garaj — '+pr.name,sub:'Mülk garajı · '+L.length+'/2',items:items,col:'#27ae60'}); }
function allGarages(){ var out=[]; if(G.owned){ out.push({name:'Garajın (Merkez)',list:owned.garage,cap:4,main:true,x:(G.places||[]).filter(function(p){ return p.k==='garaj'; }).map(function(p){ return p; })[0]}); }
  (G.props||[]).forEach(function(pr){ if(owned.props[pr.id]) out.push({name:pr.name,list:GS.pg[pr.id]||(GS.pg[pr.id]=[]),cap:2,pr:pr}); }); return out; }
function valeMenu(){ var it=[], gs=allGarages(), fee=50;
  if(pl.veh&&canStore(pl.veh)){ var fr=gs.filter(function(g){ return g.list.length<g.cap; })[0]; it.push({t:'Bindiğim aracı garaja yolla',d:fr?('→ '+fr.name):'Boş garaj yok',price:fr?fee:0,dis:!fr,closeAfter:true,fn:function(){ var v=pl.veh; fr.list.push(recOf(v)); takeAway(v); gsave(); if(G.saveGame) saveGame(); toast('Vale Murat aracı aldı: "Ayna ayarını bozmam abi, söz."',2.6); }}); }
  gs.forEach(function(g){ g.list.forEach(function(r,idx){ it.push({t:'Getir: '+(G.VTNAME&&VTNAME[r.type]||r.type),sw:r.col&&r.col.length===7?r.col:null,d:g.name+' · '+recDesc(r),price:fee,closeAfter:true,fn:function(){ if(pl.veh){ m_flash('Önce araçtan in.'); return false; } g.list.splice(idx,1); gsave(); if(g.main&&G.saveGame) saveGame(); var q=randomNodePoint(pl.x,pl.y,70,260); var s=roadSpot(q.x,q.y,2); spawnRec(r,{x:s.x+(s.a?LANE*0.5:0),y:s.y+(s.a?0:LANE*0.5),a:s.a}); toast('Vale Murat: "Aracın köşede, anahtar üstünde. Bahşiş sende."',3); }}); }); });
  if(!it.length) it.push({t:'Garajlarında araç yok',d:'Garajın (Merkez) veya sahip olduğun dükkânların garajlarına araç koy',dis:true});
  openMenu({title:'☎ Vale Murat',sub:'Garajlarındaki aracı yanına getirir (₺'+fee+')',col:'#5dade2',items:it}); }
G.valeMenu=valeMenu;
G.onBoot.push(function(){ if(G.SC_DEF&&!SC_DEF.vale) SC_DEF.vale={n:'Vale Murat',skin:'#e0b58c',hair:'#222222',col:'#2c3e50',style:'short',tc:'#5dade2'};
  if(G.CONTACTS&&!CONTACTS.some(function(c){ return c.k==='vale'; })) CONTACTS.push({k:'vale',after:-1,t:'Vale Murat',d:'Garajlarındaki aracı getirir · ₺50',cost:0,cd:3,fn:function(){ setTimeout(valeMenu,0); return true; }}); });

// ---------- etkileşim + işaretler ----------
function mypNear(k,r){ for(var i=0;i<MYPL.length;i++){ var P=MYPL[i]; if(P.k===k&&dist(pl.x,pl.y,P.x,P.y)<r) return P; } return null; }
interactProviders.push(function(){ if(G.ysInterior&&ysInterior()) return null; var slow=pl.veh&&hyp(pl.veh.vx,pl.veh.vy)<25;
  var P=mypNear('sanayi',pl.veh?110:44); if(P&&(!pl.veh||slow)) return {label:'Sanayi',pri:8,x:P.x,y:P.y,fn:function(){ sanayiMenu(); }};
  P=mypNear('yikama',110); if(P&&pl.veh&&slow&&!WASH) return {label:'Yıkama',pri:8,x:P.x,y:P.y,fn:washMenu};
  if(P&&!pl.veh&&dist(pl.x,pl.y,P.x,P.y)<44) return {label:'Yıkama',pri:6,x:P.x,y:P.y,fn:function(){ toast('Yıkamacı Ramazan: "Arabayla gel abi, seni yıkamıyoruz."',2.4); }};
  var props=G.props||[]; for(var i=0;i<props.length;i++){ var pr=props[i]; if(!owned.props[pr.id]) continue; var d=dist(pl.x,pl.y,pr.x,pr.y); if(d<(pl.veh?100:38)&&(!pl.veh||slow)) return {label:'Garaj',pri:6,x:pr.x,y:pr.y,fn:(function(pr){ return function(){ propGarage(pr); }; })(pr)}; }
  return null; });
worldMidHooks.push(function(vis){ for(var i=0;i<MYPL.length;i++){ var P=MYPL[i]; if(!vis(P.x-60,P.y-60,120,120)) continue; var pu=0.5+0.5*sin(time*3+i);
  if(P.k==='yikama'){ ctx.fillStyle='rgba(0,180,216,.18)'; rr(ctx,P.x-34,P.y-6,68,46,8); ctx.fill(); ctx.strokeStyle='rgba(0,180,216,.6)'; ctx.setLineDash([6,5]); ctx.lineWidth=2; rr(ctx,P.x-34,P.y-6,68,46,8); ctx.stroke(); ctx.setLineDash([]); }
  if(P.k==='sanayi'){ ctx.fillStyle='rgba(230,126,34,.16)'; rr(ctx,P.x-40,P.y-6,80,48,6); ctx.fill(); ctx.fillStyle='rgba(30,30,30,.35)'; for(var j=0;j<4;j++){ ctx.beginPath(); ctx.ellipse(P.x-26+j*17,P.y+30+(j%2)*4,5,3,0,0,TAU); ctx.fill(); } ctx.fillStyle='#2b2b2b'; ctx.fillRect(P.x+22,P.y+4,10,7); ctx.fillStyle='#c0392b'; ctx.fillRect(P.x+23,P.y+5,8,2); }
  ctx.fillStyle=P.col; ctx.globalAlpha=0.25+0.15*pu; ctx.beginPath(); ctx.arc(P.x,P.y,18,0,TAU); ctx.fill(); ctx.globalAlpha=1; ctx.strokeStyle=P.col; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(P.x,P.y,18,0,TAU); ctx.stroke();
  ctx.fillStyle='#fff'; ctx.font='bold 14px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(P.icon,P.x,P.y+1); }
  var props=G.props||[]; for(i=0;i<props.length;i++){ var pr=props[i]; if(!owned.props[pr.id]||!vis(pr.x-20,pr.y-20,40,40)) continue; var n=(GS.pg[pr.id]||[]).length; ctx.fillStyle='rgba(39,174,96,.85)'; rr(ctx,pr.x+22,pr.y-8,20,14,3); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 8px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('P'+n,pr.x+32,pr.y-1); } });
mmHooks.push(function(Pm,dot){ for(var i=0;i<MYPL.length;i++) dot(MYPL[i].x,MYPL[i].y,3.2,MYPL[i].col); });

// ---------- HUD: nitro düğmesi + plaka ----------
hudHooks.push(function(){ if(!started||G.menuUI||G.civilOpen||(G.ysInterior&&ysInterior())) return; var v=pl.veh;
  if(nitroCan()&&(isTouch||G.__forceTouch)){ var b=nitroBtn(), on=v.nitroT>0, n=v.nitroN||0, mx=v.mods.nitro;
    ctx.globalAlpha=0.9; ctx.fillStyle=on?'rgba(60,140,255,.85)':n?'rgba(20,40,80,.75)':'rgba(40,40,50,.6)'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,TAU); ctx.fill(); ctx.strokeStyle=n||on?'#6ab8ff':'#555'; ctx.lineWidth=3; ctx.stroke();
    for(var i=0;i<mx;i++){ var a=-PI/2+(i-(mx-1)/2)*0.5; ctx.fillStyle=i<n?'#ffb347':'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(b.x+cos(a)*(b.r+7),b.y+sin(a)*(b.r+7),3.2,0,TAU); ctx.fill(); }
    if(!n&&!on){ ctx.strokeStyle='rgba(255,179,71,.8)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(b.x,b.y,b.r-4,-PI/2,-PI/2+TAU*((v.nitroR||0)/28)); ctx.stroke(); }
    ctx.globalAlpha=1; txt('N₂O',b.x,b.y-2,13,'#fff','center'); txt(on?'!!!':'NİTRO',b.x,b.y+11,8,'#cfe3ff','center'); }
  else if(nitroCan()&&!isTouch){ txt('[N] Nitro '+(v.nitroN||0)+'/'+v.mods.nitro,W/2,H-80,12,'#9fd8ff','center'); }
  if(v&&v.mods&&v.mods.plate&&v.driver==='player'&&!G.menuUI){ var pw=74, px=W/2-pw/2, py=H-22; ctx.fillStyle='rgba(0,0,0,.35)'; rr(ctx,px-1,py-1,pw+2,16,3); ctx.fill(); ctx.fillStyle='#f4f4f4'; rr(ctx,px,py,pw,14,2.5); ctx.fill(); ctx.fillStyle='#1f4fbf'; ctx.fillRect(px,py,9,14); txt('TR',px+4.5,py+9.5,6,'#fff','center'); txt(v.mods.plate,px+pw/2+4,py+7.5,10,'#111','center'); }
  if(WASH){ txt('Yıkanıyor… %'+Math.round(WASH.t/WASH.dur*100),W/2,H*0.22,15,'#bff3ff','center'); } });

// =====================================================================
// TEKNELER: marina, fizik, dümen suyu, yarış, kaçak çay, sahil güvenlik
// =====================================================================
var MAR=null, BUOYS=[], RACE=null, SMUG=null, CG=[];
function isW(x,y){ return tget(floor(x/T),floor(y/T))===WATER; }
function landAt(x,y,v){ var c=cos(v.a), s=sin(v.a), h=v.L/2-3, w=v.Wd/2-2;
  return !isW(x+c*h,y+s*h)||!isW(x-c*h,y-s*h)||!isW(x-s*w,y+c*w)||!isW(x+s*w,y-c*w); }
function nearestWater(x,y,R){ var tx0=floor(x/T), ty0=floor(y/T), best=null, bd=1e9; for(var dy=-R;dy<=R;dy++) for(var dx=-R;dx<=R;dx++){ var tx=tx0+dx, ty=ty0+dy; if(tget(tx,ty)!==WATER) continue;
  var ok=tget(tx+1,ty)===WATER&&tget(tx-1,ty)===WATER; var cx=(tx+.5)*T, cy=(ty+.5)*T, d=dist(cx,cy,x,y)-(ok?20:0); if(d<bd){ bd=d; best={x:cx,y:cy}; } } return best; }
function initMarina(){ var best=null, bd=1e9, tgx=70.5*T, tgy=114*T;
  for(var y=0;y<MH;y++) for(var x=0;x<MW;x++){ if(tget(x,y)!==PIER) continue; var wn=(tget(x+1,y)===WATER)+(tget(x-1,y)===WATER)+(tget(x,y+1)===WATER); if(!wn) continue; var d=dist((x+.5)*T,(y+.5)*T,tgx,tgy); if(d<bd){ bd=d; best=[x,y]; } }
  if(!best) return; var px=best[0], py=best[1]; while(tget(px,py-1)===PIER) py--; // kıyı ucu
  var y2=py; while(tget(px,y2+1)===PIER) y2++; var my=min(y2,py+3); MAR={x:(px+.5)*T,y:(my+.5)*T,tx:px,ty:my,slots:[]}; MAR.end={x:(px+.5)*T,y:(y2+.5)*T};
  for(var yy=my;yy<=y2+1&&MAR.slots.length<4;yy++){ [1,-1].forEach(function(sd){ if(tget(px+sd,yy)===WATER&&MAR.slots.length<4) MAR.slots.push({x:(px+sd+.5)*T,y:(yy+.5)*T,a:PI/2}); }); }
  if(!MAR.slots.length){ var w=nearestWater(MAR.end.x,MAR.end.y,3); if(w) MAR.slots.push({x:w.x,y:w.y,a:PI/2}); }
  MYPL.push({k:'marina',x:MAR.x,y:MAR.y,name:'Sefa Marin',col:'#1abc9c',icon:'⚓'});
  // şamandıra parkuru (sadece suda; geçersizse en yakın suya kaydır)
  var raw=[[MAR.end.x/T+3,120],[56,123],[40,122.5],[24,123],[12,121],[22,124],[48,124.3],[74,124.3],[96,123.5],[112,121.5],[NBX*BP+6.3,112],[NBX*BP+6.4,98]];
  BUOYS.length=0; raw.map(function(q){ var x=q[0]*T, y=q[1]*T; if(!isW(x,y)){ var w=nearestWater(x,y,4); if(w){ x=w.x; y=w.y; } } return {x:x,y:y}; }).forEach(function(q){ BUOYS.push(q); });
  MAR.ship={x:(NBX*BP+6.5)*T,y:20*T}; if(!isW(MAR.ship.x,MAR.ship.y)){ var w2=nearestWater(MAR.ship.x,MAR.ship.y,6); if(w2) MAR.ship=w2; }
  MAR.drop=null; var dbd=1e9; for(y=0;y<MH;y++) for(x=0;x<MW;x++){ if(tget(x,y)!==PIER||x>40) continue; var d2=abs(x-29)+abs(y-118); if(d2<dbd&&(tget(x,y+1)===WATER||tget(x+1,y)===WATER||tget(x-1,y)===WATER)){ dbd=d2; MAR.drop={x:(x+.5)*T,y:(y+.5)*T}; } }
  if(MAR.drop){ var w3=nearestWater(MAR.drop.x,MAR.drop.y,2); MAR.dropW=w3||MAR.drop; } }
function boatAt(type,s,owned){ spotFree(s); var v=makeVeh(type,s.x,s.y,s.a||PI/2,type==='jetski'?pick(['#e74c3c','#f1c40f','#1abc9c']):type==='sahilg'?'#f4f6f7':pick(['#f4f6f7','#1d3557','#c0392b'])); v.mode='park'; v.wake=[]; v.owned=!!owned; if(owned) v.keep=true; return v; }
function boatStep(v,dt){ var P=v.P, c=cos(v.a), s=sin(v.a), inp=v.inp, vf=v.vx*c+v.vy*s, vl=-v.vx*s+v.vy*c, thr=inp.thr;
  if(v.burning>0) thr*=0.4;
  if(thr>0) vf+=thr*P.acc*(1-clamp(vf/P.maxv,0,1))*dt; else if(thr<0){ if(vf>0) vf+=thr*P.acc*1.1*dt; else if(vf>-P.maxv*0.25) vf+=thr*P.acc*0.35*dt; }
  vf*=(1-(thr?0.35:0.9)*dt); if(inp.hb) vf*=(1-1.6*dt);
  vl*=Math.exp(-P.grip*(1+abs(vf)/260)*dt);
  var turn=P.turn*clamp(abs(vf)/110,0.35,1)*(vf>=-5?1:-1); v.a+=inp.str*turn*dt; v.steerVis=lerp(v.steerVis||0,inp.str,0.2);
  v.vx=c*vf-s*vl; v.vy=s*vf+c*vl; var nx=v.x+v.vx*dt, ny=v.y+v.vy*dt;
  if(landAt(nx,ny,v)){ var imp=hyp(v.vx,v.vy);
    if(!landAt(nx,v.y,v)){ ny=v.y; v.vy*=-0.25; } else if(!landAt(v.x,ny,v)){ nx=v.x; v.vx*=-0.25; } else { nx=v.x; ny=v.y; v.vx*=-0.35; v.vy*=-0.35; }
    if(landAt(nx,ny,v)){ var w=nearestWater(v.x,v.y,2); if(w){ nx=lerp(v.x,w.x,0.2); ny=lerp(v.y,w.y,0.2); } }
    if(imp>110&&v.impactT<=0){ v.impactT=0.4; v.hp-=(imp-90)*0.12; if(G.sfx) sfx('crash'); sparks(nx+c*v.L/2,ny+s*v.L/2,3); if(v.driver==='player') cam.shake=max(cam.shake,imp/40); if(v.hp<=0&&!v.burning) v.burning=3; } }
  v.x=nx; v.y=ny; v.fwd=vf; v.lat=vl;
  var sp=hyp(v.vx,v.vy); v.wake=v.wake||[]; v.wt=(v.wt||0)+dt;
  if(sp>35&&v.wt>0.05){ v.wt=0; v.wake.push({x:v.x-c*v.L*0.48,y:v.y-s*v.L*0.48,a:v.a,t:0,s:min(1,sp/300)}); if(v.wake.length>46) v.wake.shift(); }
  if(sp>220&&Math.random()<dt*20) addPart(v.x+c*v.L*0.3-s*rnd(-v.Wd,v.Wd)*0.6,v.y+s*v.L*0.3+c*rnd(-v.Wd,v.Wd)*0.6,-s*rnd(-60,60),c*rnd(-60,60),rnd(.25,.45),rnd(2,4),'rgba(235,248,255,.8)',2);
  if(v.burning>0){ v.burning-=dt; if(Math.random()<dt*25) addPart(v.x+rnd(-5,5),v.y+rnd(-5,5),rnd(-12,12),rnd(-30,-10),rnd(.6,1),rnd(5,8),Math.random()<.5?'rgba(40,40,40,.6)':'rgba(255,140,30,.7)',8); if(v.burning<=0) explode(v); } }
updHooks.push(function(dt){ for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(!isBoat(v)||!v.wake) continue; for(var j=v.wake.length-1;j>=0;j--){ v.wake[j].t+=dt; if(v.wake[j].t>2.4) v.wake.splice(j,1); } } });
// boattan inme: kıyıya yakınsa iskeleye/karaya
var _ev=G.exitVehicle;
G.exitVehicle=function(force){ var v=pl.veh; if(!isBoat(v)) return _ev.apply(this,arguments);
  var best=null, bd=1e9; for(var dy=-3;dy<=3;dy++) for(var dx=-3;dx<=3;dx++){ var tx=floor(v.x/T)+dx, ty=floor(v.y/T)+dy, t=tget(tx,ty); if(t===WATER||SOLID[t]===1) continue; var cx=(tx+.5)*T, cy=(ty+.5)*T, d=dist(cx,cy,v.x,v.y); if(d<bd&&freeR(cx,cy)){ bd=d; best={x:cx,y:cy}; } }
  if(!best||(bd>110&&!force)){ if(force&&best){} else if(!force){ toast('Kıyıya ya da iskeleye yanaş, sonra in.',2); return; } }
  if(!best){ best={x:HOSPXY.x,y:HOSPXY.y}; toast('Seni sudan çıkardılar. Islak ama hayattasın.',2.6); }
  v.driver=null; v.mode='park'; v.inp.thr=0; v.inp.str=0; v.inp.hb=1; if(!v.owned) v.abandoned=true; pl.veh=null; pl.x=best.x; pl.y=best.y; pl.a=v.a; };
// sahil güvenlik yapay zekâsı
function cgSpawn(near){ var a=rnd(0,TAU), best=null; for(var k=0;k<14&&!best;k++){ var r=rnd(420,620), x=near.x+cos(a+k)*r, y=near.y+sin(a+k)*r; if(isW(x,y)&&isW(x+30,y)&&isW(x-30,y)) best={x:x,y:y}; }
  if(!best) return null; var v=boatAt('sahilg',{x:best.x,y:best.y,a:atan2(near.y-best.y,near.x-best.x)}); v.driver='cg'; v.keep=true; v.cg=true; CG.push(v); return v; }
function cgDrive(v,dt,tx,ty){ var a=atan2(ty-v.y,tx-v.x), best=a, d=dist(v.x,v.y,tx,ty), offs=[0,0.5,-0.5,1,-1,1.6,-1.6];
  for(var i=0;i<offs.length;i++){ var aa=a+offs[i], ok=true; for(var r=30;r<=110;r+=40){ if(!isW(v.x+cos(aa)*r,v.y+sin(aa)*r)){ ok=false; break; } } if(ok){ best=aa; break; } }
  var da=angDiff(v.a,best); v.inp.str=clamp(da*2.2,-1,1); v.inp.thr=d<50?0.2:abs(da)>1.4?0.4:1; v.inp.hb=0; }
updHooks.push(function(dt){
  for(var i=CG.length-1;i>=0;i--){ var v=CG[i]; if(v.dead||vehicles.indexOf(v)<0){ CG.splice(i,1); continue; }
    var tgt=pl.veh&&isBoat(pl.veh)?pl.veh:null, chase=tgt&&(SMUG&&SMUG.cargo||heat>=2);
    if(chase){ cgDrive(v,dt,tgt.x,tgt.y); v.siren=true; var d=dist(v.x,v.y,tgt.x,tgt.y); v.lost=d>950?(v.lost||0)+dt:0;
      if(d<52){ v.grab=(v.grab||0)+dt; if(SMUG&&SMUG.cargo&&v.grab>2.4) smugFail('Sahil Güvenlik bordaladı! Koliler el konuldu.',true); } else v.grab=max(0,(v.grab||0)-dt);
      if(v.lost>10){ toast('Sahil Güvenlik izini kaybetti.',2.2); v.driver=null; v.keep=false; v.abandoned=true; CG.splice(i,1); } }
    else { v.inp.thr=0.3; v.inp.str=0.2; v.siren=false; if(dist(v.x,v.y,pl.x,pl.y)>1600){ v.keep=false; v.abandoned=true; v.driver=null; CG.splice(i,1); } } }
  if(pl.veh&&isBoat(pl.veh)&&heat>=2&&!CG.length&&Math.random()<dt*0.12) cgSpawn(pl.veh);
});
// boat stepping for cg (driver 'cg' is not npc → update() still calls stepVehicle since driver!==null)

// ---------- marina menüsü ----------
function rentBoat(type,price){ if(!MAR) return; if(money<price){ m_flash('Paran yetmiyor'); return false; } var s=null; for(var i=0;i<MAR.slots.length;i++){ var q=MAR.slots[i], busy=vehicles.some(function(o){ return !o.dead&&dist(o.x,o.y,q.x,q.y)<30&&o.owned; }); if(!busy){ s=q; break; } }
  if(!s){ m_flash('İskelede yer yok, önce birini çek.'); return false; } money-=price; if(G.sfx) sfx('cash'); var v=boatAt(type,s,false); v.rent=true; toast('Kaptan Sefa: "'+(type==='jetski'?'Jet ski':'Tekne')+' iskelenin yanında. Can yeleği koltuğun altında, takmazsın biliyorum."',3.2); return v; }
function marinaMenu(){ var nightOk=gameHour()>=20||gameHour()<5, inBoat=pl.veh&&isBoat(pl.veh), it=[
  {t:'Sürat teknesi kirala',d:'Hızlı, sağlam, rüzgârlı',price:0,ptxt:'₺80',closeAfter:true,fn:function(){ rentBoat('tekne',80); }},
  {t:'Jet ski kirala',d:'Çevik ve ıslak',price:0,ptxt:'₺60',closeAfter:true,fn:function(){ rentBoat('jetski',60); }}];
  if(GS.boats.length) GS.boats.forEach(function(b,idx){ it.push({t:'Teknemi getir: '+NM[b],d:'Marinada bağlı',closeAfter:true,fn:function(){ var s=MAR.slots[0]; GS.boats.splice(idx,1); gsave(); var v=boatAt(b,s,true); v.myBoat=b; toast('İskelede seni bekliyor.',2); }}); });
  if(inBoat&&pl.veh.myBoat) it.push({t:'Teknemi bağla',d:'Marinada saklanır',closeAfter:true,fn:function(){ var v=pl.veh; GS.boats.push(v.myBoat); gsave(); G.exitVehicle(true); takeAway(v); }});
  it.push({t:'Sürat teknesi satın al',d:'Senin olur, marinada saklanır',price:3800,closeAfter:true,fn:function(){ GS.boats.push('tekne'); gsave(); toast('Hayırlı olsun kaptan! "Teknemi getir" de, iskeleye bağlarız.',3); }});
  it.push({t:'Jet ski satın al',price:2200,closeAfter:true,fn:function(){ GS.boats.push('jetski'); gsave(); toast('Jet ski senin. Sefa: "Yazın kiraya veririz, yarı yarıya."',3); }});
  it.push({t:'Şamandıra yarışı',d:inBoat?'₺100 giriş · 1. olursan ₺350'+(GS.best.race?' · Rekorun '+GS.best.race.toFixed(1)+' sn':''):'Önce bir tekneye bin',price:inBoat?100:0,dis:!inBoat||!!RACE||!!SMUG,closeAfter:true,fn:function(){ startRace(); }});
  it.push({t:'Kaçak çay seferi',d:!nightOk?'Sefa: "Gündüz olmaz. Akşam sekizden sonra konuşuruz."':inBoat?'Gemiden koliyi al, Eski Liman\'a getir · ₺900':'Önce bir tekneye bin',dis:!nightOk||!inBoat||!!RACE||!!SMUG,closeAfter:true,fn:function(){ startSmug(); }});
  openMenu({title:'⚓ Sefa Marin — Kaptan Sefa',sub:'"Deniz sakin, ben sakin. Kira peşin."',col:'#1abc9c',items:it}); }
interactProviders.push(function(){ if(!MAR||(G.ysInterior&&ysInterior())) return null; var d=dist(pl.x,pl.y,MAR.x,MAR.y), de=dist(pl.x,pl.y,MAR.end.x,MAR.end.y);
  if((!pl.veh&&d<46)||(pl.veh&&isBoat(pl.veh)&&min(d,de)<140&&hyp(pl.veh.vx,pl.veh.vy)<60)) return {label:'Marina',pri:8,x:MAR.x,y:MAR.y,fn:marinaMenu}; return null; });

// ---------- şamandıra yarışı ----------
function startRace(){ var v=pl.veh; if(!v||!isBoat(v)){ toast('Önce tekneye bin.',2); money+=100; return; }
  var b0=BUOYS[0], rivals=[]; var s0={x:b0.x-60,y:b0.y,a:PI}; v.x=b0.x+40; v.y=b0.y-10; v.a=PI; v.vx=v.vy=0;
  [['Deniz (Sefa\'nın yeğeni)','#f1c40f'],['Balıkçı Oğuz','#9b59b6']].forEach(function(r,i){ var q={x:b0.x+40+(i+1)*0,y:b0.y+(i?26:-36),a:PI}; if(!isW(q.x,q.y)){ var w=nearestWater(q.x,q.y,2); if(w){ q.x=w.x; q.y=w.y; } } var rv=boatAt('jetski',q,false); rv.color=r[1]; rv.driver='race'; rv.keep=true; rv.rname=r[0]; rv.ri=1; rv.skill=0.86+i*0.06; rivals.push(rv); });
  RACE={i:1,t:-3,rivals:rivals,done:false,pos:1}; toast('Şamandıra yarışı! Turuncu şamandıraları sırayla geç.',2.6); }
function raceEnd(win,msg){ var R=RACE; if(!R) return; R.rivals.forEach(function(r){ r.driver=null; r.keep=false; r.abandoned=true; }); RACE=null; toast(msg,4); if(win===1){ addMoney(350); if(G.civilPost) civilPost('@sefamarin','Bugün şamandırada yeni bir isim! Deniz hâlâ kabul etmiyor.'); if(G.repChange&&G.districtAt) repChange(districtAt(pl.x,pl.y),3); } else if(win===2) addMoney(100); }
updHooks.push(function(dt){ var R=RACE; if(!R) return; var v=pl.veh; if(!v||!isBoat(v)||v.dead){ raceEnd(0,'Yarış bitti: tekneden indin. Deniz: "Korktun mu?"'); return; }
  R.t+=dt; var start=R.t>=0; if(!start){ v.vx*=0.8; v.vy*=0.8; if(floor(R.t)!==floor(R.t-dt)) beep(R.t>-0.5?880:440,0.15,'square',.05); }
  R.rivals.forEach(function(r){ if(r.dead||vehicles.indexOf(r)<0) return; if(r.fin){ r.inp.thr=0; r.inp.hb=1; return; } if(!start){ r.inp.thr=0; r.vx=r.vy=0; return; } var b=BUOYS[min(r.ri,BUOYS.length-1)]; cgDrive(r,dt,b.x,b.y); var lead=r.ri>R.i||(r.ri===R.i&&dist(r.x,r.y,b.x,b.y)<dist(v.x,v.y,BUOYS[min(R.i,BUOYS.length-1)].x,BUOYS[min(R.i,BUOYS.length-1)].y)); r.inp.thr*=r.skill*(lead?0.9:1.05);
    if(dist(r.x,r.y,b.x,b.y)<55){ r.ri++; if(r.ri>=BUOYS.length&&!r.fin){ r.fin=R.t; } } });
  if(!start) return; var b=BUOYS[R.i]; if(dist(v.x,v.y,b.x,b.y)<55){ R.i++; beep(990,0.1,'triangle',.05); if(R.i>=BUOYS.length){ var ahead=R.rivals.filter(function(r){ return r.fin; }).length, t=R.t; if(!GS.best.race||t<GS.best.race){ GS.best.race=t; gsave(); }
      raceEnd(ahead===0?1:ahead===1?2:0,ahead===0?'BİRİNCİ! '+t.toFixed(1)+' sn. Ödül ₺350. Deniz: "Rüzgâr senden yanaydı."':ahead===1?'İkinci oldun ('+t.toFixed(1)+' sn). Giriş paran iade.':'Sonuncu. Balıkçı Oğuz: "Ağları toplarken bile senden hızlıyım."'); return; } }
  R.pos=1+R.rivals.filter(function(r){ return r.ri>R.i||(r.ri===R.i&&dist(r.x,r.y,BUOYS[min(r.ri,BUOYS.length-1)].x,BUOYS[min(r.ri,BUOYS.length-1)].y)<dist(v.x,v.y,b.x,b.y)); }).length;
  if(R.t>240) raceEnd(0,'Yarış iptal: hava karardı, Sefa düdük çaldı.'); });

// ---------- kaçak çay seferi ----------
function startSmug(){ if(!MAR||!MAR.drop){ toast('Sefa: "Bu gece olmaz."',2); return; } SMUG={st:'pick',T:240,cargo:false}; toast('Sefa: "Kuzeydeki gemi bekliyor. Koliyi al, Eski Liman iskelesine getir. Sahil Güvenlik\'e yakalanma."',4); }
function smugFail(msg,cop){ SMUG=null; toast(msg,3.4); if(cop) crime(2); }
updHooks.push(function(dt){ var S=SMUG; if(!S) return; var v=pl.veh; S.T-=dt; if(S.T<=0){ smugFail('Süre doldu. Gemi demir aldı, alıcı başkasıyla anlaştı.'); return; }
  if(S.st==='pick'){ if(v&&isBoat(v)&&dist(v.x,v.y,MAR.ship.x,MAR.ship.y)<110&&hyp(v.vx,v.vy)<90){ S.st='drop'; S.cargo=true; S.T=max(S.T,170); toast('12 koli çay yüklendi. Rize\'den değil, Batum\'dan. Kimseye söyleme.',3); cgSpawn(v); if(gameHour()<1||gameHour()>=4) setTimeout(function(){ if(SMUG&&pl.veh) cgSpawn(pl.veh); },20000); } }
  else if(S.st==='drop'){ if(!v||!isBoat(v)){ if(dist(pl.x,pl.y,MAR.drop.x,MAR.drop.y)>200){ smugFail('Tekneyi bıraktın, koliler sulara karıştı.'); return; } }
    if(dist(pl.x,pl.y,MAR.dropW.x,MAR.dropW.y)<90&&(!v||hyp(v.vx,v.vy)<80)){ SMUG=null; addMoney(900); toast('Koliler teslim! ₺900. Alıcı: "Demlenince anlarsın farkı."',3.4); if(G.civilPost) civilPost('@limandan_haberler','Gece yarısı Eski Liman\'da çay kokusu... Kimse bir şey görmemiş. Kimse.'); } } });

// ---------- tekne çizimi ----------
function drawWake(v){ var W=v.wake; if(!W||W.length<2) return; ctx.lineCap='round';
  for(var i=1;i<W.length;i++){ var p=W[i], q=W[i-1], a=1-p.t/2.4; if(a<=0) continue; var off=4+p.t*26, c=cos(p.a), s=sin(p.a), oq=4+q.t*26, cq=cos(q.a), sq=sin(q.a);
    ctx.strokeStyle='rgba(255,255,255,'+(0.45*a*p.s+0.08)+')'; ctx.lineWidth=1.6+2*a;
    ctx.beginPath(); ctx.moveTo(q.x-sq*oq,q.y+cq*oq); ctx.lineTo(p.x-s*off,p.y+c*off); ctx.moveTo(q.x+sq*oq,q.y-cq*oq); ctx.lineTo(p.x+s*off,p.y-c*off); ctx.stroke();
    if(i%2===0){ ctx.fillStyle='rgba(235,250,255,'+(0.3*a)+')'; ctx.beginPath(); ctx.arc(p.x,p.y,2+p.t*5,0,TAU); ctx.fill(); } } }
function drawBoat(v){ var L=v.L, Wd=v.Wd, bob=sin(time*2.2+v.id*9)*0.04*(1-clamp(abs(v.fwd||0)/200,0,0.7)), sp=hyp(v.vx,v.vy), c=v.color;
  ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a+bob);
  ctx.fillStyle='rgba(0,30,60,.25)'; ctx.beginPath(); ctx.ellipse(2,3,L/2+2,Wd/2+2,0,0,TAU); ctx.fill();
  if(sp>40){ ctx.fillStyle='rgba(255,255,255,'+min(0.6,sp/400)+')'; ctx.beginPath(); ctx.moveTo(L/2+3,0); ctx.lineTo(L/2-8,-Wd/2-3); ctx.lineTo(L/2-8,Wd/2+3); ctx.fill(); }
  if(v.type==='jetski'){ ctx.fillStyle=shade(c,0.7); ctx.beginPath(); ctx.moveTo(L/2,0); ctx.quadraticCurveTo(L*0.2,-Wd/2,-L/2,-Wd/2+1); ctx.lineTo(-L/2,Wd/2-1); ctx.quadraticCurveTo(L*0.2,Wd/2,L/2,0); ctx.fill();
    ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(L/2-2,0); ctx.quadraticCurveTo(L*0.15,-Wd/2+1.5,-L/2+2,-Wd/2+2.5); ctx.lineTo(-L/2+2,Wd/2-2.5); ctx.quadraticCurveTo(L*0.15,Wd/2-1.5,L/2-2,0); ctx.fill();
    ctx.fillStyle='#222'; rr(ctx,-L*0.3,-2.4,L*0.4,4.8,2); ctx.fill(); ctx.fillStyle='#ddd'; ctx.fillRect(L*0.12,-3.5,1.4,7);
    if(v.driver){ ctx.fillStyle=v.driver==='player'?(G.plLook?plLook.shirt:'#d62828'):'#ff7f2a'; ctx.beginPath(); ctx.ellipse(-L*0.08,0,4,5.6,0,0,TAU); ctx.fill(); ctx.fillStyle=v.driver==='player'?(G.plLook?plLook.hair:'#222'):'#3b2a1a'; ctx.beginPath(); ctx.arc(-L*0.02,0,3,0,TAU); ctx.fill(); ctx.fillStyle='#ff6b00'; ctx.fillRect(-L*0.15,-4.2,4,1.4); ctx.fillRect(-L*0.15,2.8,4,1.4); } }
  else { var cg=v.type==='sahilg';
    ctx.fillStyle=cg?'#d6dbe0':'#e9eef2'; ctx.beginPath(); ctx.moveTo(L/2,0); ctx.quadraticCurveTo(L*0.25,-Wd/2,-L*0.2,-Wd/2); ctx.lineTo(-L/2,-Wd/2+1.5); ctx.lineTo(-L/2,Wd/2-1.5); ctx.lineTo(-L*0.2,Wd/2); ctx.quadraticCurveTo(L*0.25,Wd/2,L/2,0); ctx.fill();
    ctx.strokeStyle=cg?'#8a949c':shade(c.length===7?c:'#f4f6f7',0.6); ctx.lineWidth=1.2; ctx.stroke();
    ctx.fillStyle=cg?'#f4f6f7':c; ctx.beginPath(); ctx.moveTo(L/2-3,0); ctx.quadraticCurveTo(L*0.22,-Wd/2+2,-L*0.2,-Wd/2+2); ctx.lineTo(-L/2+2,-Wd/2+3); ctx.lineTo(-L/2+2,Wd/2-3); ctx.lineTo(-L*0.2,Wd/2-2); ctx.quadraticCurveTo(L*0.22,Wd/2-2,L/2-3,0); ctx.fill();
    if(cg){ ctx.fillStyle='#d62828'; ctx.beginPath(); ctx.moveTo(L*0.18,-Wd/2+2); ctx.lineTo(L*0.3,-Wd/2+2); ctx.lineTo(L*0.05,Wd/2-2); ctx.lineTo(-L*0.07,Wd/2-2); ctx.fill(); ctx.fillStyle='#1f4fa0'; ctx.fillRect(-L*0.12,-Wd/2+2.5,2,Wd-5); }
    ctx.fillStyle='#b5895a'; ctx.fillRect(-L*0.42,-Wd/2+3.5,L*0.3,Wd-7); ctx.strokeStyle='rgba(80,50,20,.4)'; ctx.lineWidth=0.5; for(var j=1;j<4;j++){ ctx.beginPath(); ctx.moveTo(-L*0.42,-Wd/2+3.5+j*(Wd-7)/4); ctx.lineTo(-L*0.12,-Wd/2+3.5+j*(Wd-7)/4); ctx.stroke(); }
    ctx.fillStyle='rgba(40,70,100,.85)'; ctx.beginPath(); ctx.moveTo(L*0.12,-Wd/2+3); ctx.quadraticCurveTo(L*0.2,0,L*0.12,Wd/2-3); ctx.lineTo(L*0.06,Wd/2-3.5); ctx.quadraticCurveTo(L*0.13,0,L*0.06,-Wd/2+3.5); ctx.fill();
    ctx.fillStyle='#1b1b1b'; rr(ctx,-L/2-3,-2.6,5,5.2,1.2); ctx.fill();
    if(v.driver){ ctx.fillStyle=v.driver==='player'?(G.plLook?plLook.shirt:'#d62828'):cg?'#1f3a6e':'#ff7f2a'; ctx.beginPath(); ctx.ellipse(-L*0.02,-Wd*0.12,4,5,0,0,TAU); ctx.fill(); ctx.fillStyle=v.driver==='player'?(G.plLook?plLook.hair:'#222'):'#222'; ctx.beginPath(); ctx.arc(0.5,-Wd*0.12,2.9,0,TAU); ctx.fill(); }
    if(cg&&v.siren){ var on=floor(time*8)%2; ctx.fillStyle=on?'rgba(255,40,40,.95)':'rgba(40,110,255,.95)'; ctx.fillRect(-L*0.02,-3,3,6); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.5; ctx.drawImage(glowSpr(on?'rgba(255,40,40,1)':'rgba(40,110,255,1)'),-30,-30,60,60); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; } }
  if(v.hp<v.P.hp*0.4&&Math.random()<0.2) addPart(v.x,v.y,rnd(-8,8),rnd(-26,-10),.8,4,'rgba(90,90,90,.5)',6);
  ctx.restore(); }
function drawBuoy(b,i,act){ var bob=sin(time*2+i)*1.5; ctx.fillStyle='rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(b.x,b.y,9+((time*0.8+i*0.3)%1)*8,0,TAU); ctx.fill(); ctx.fillStyle=act?'#ff7f00':'#c75b00'; ctx.beginPath(); ctx.arc(b.x,b.y+bob,7,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillRect(b.x-7,b.y+bob-1.2,14,2.4);
  if(act){ ctx.strokeStyle='rgba(255,170,60,'+(0.5+0.5*sin(time*6))+')'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(b.x,b.y,55,0,TAU); ctx.stroke(); } }
function arrowTo(x,y,col){ var a=atan2(y-pl.y,x-pl.x), r=46; ctx.save(); ctx.translate(pl.x+cos(a)*r,pl.y+sin(a)*r); ctx.rotate(a); ctx.fillStyle=col; ctx.globalAlpha=0.85; ctx.beginPath(); ctx.moveTo(10,0); ctx.lineTo(-6,-7); ctx.lineTo(-2,0); ctx.lineTo(-6,7); ctx.fill(); ctx.restore(); ctx.globalAlpha=1; }
worldMidHooks.push(function(vis){ var i, v;
  for(i=0;i<vehicles.length;i++){ v=vehicles[i]; if(isBoat(v)&&!v.dead&&vis(v.x-300,v.y-300,600,600)) drawWake(v); }
  if(RACE) for(i=RACE.i;i<min(BUOYS.length,RACE.i+3);i++) if(vis(BUOYS[i].x-60,BUOYS[i].y-60,120,120)) drawBuoy(BUOYS[i],i,i===RACE.i);
  if(MAR&&MAR.ship&&vis(MAR.ship.x-120,MAR.ship.y-200,240,400)){ var s=MAR.ship; ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(sin(time*0.6)*0.01); ctx.fillStyle='rgba(0,20,40,.3)'; rr(ctx,-26,-120,58,250,20); ctx.fill(); ctx.fillStyle='#5b2c2c'; ctx.beginPath(); ctx.moveTo(0,-128); ctx.quadraticCurveTo(28,-90,26,110); ctx.lineTo(-26,110); ctx.quadraticCurveTo(-28,-90,0,-128); ctx.fill(); ctx.fillStyle='#3c4a57'; ctx.fillRect(-20,-70,40,150); ctx.fillStyle='#d9d4c5'; rr(ctx,-18,82,36,24,3); ctx.fill(); [['#c0392b',-60],['#2980b9',-28],['#27ae60',4],['#e67e22',36]].forEach(function(q){ ctx.fillStyle=q[0]; ctx.fillRect(-17,q[1],34,26); ctx.fillStyle='rgba(0,0,0,.2)'; for(var k=0;k<4;k++) ctx.fillRect(-17,q[1]+k*7,34,1); }); ctx.restore(); if((G.nightK||0)>0.3){ ctx.fillStyle='rgba(255,230,140,.8)'; ctx.beginPath(); ctx.arc(s.x,s.y+94,2,0,TAU); ctx.fill(); } }
  for(i=0;i<vehicles.length;i++){ v=vehicles[i]; if(isBoat(v)&&!v.dead&&vis(v.x-60,v.y-60,120,120)) drawBoat(v); }
  if(MAR&&vis(MAR.x-80,MAR.y-80,160,200)){ var x=MAR.x, y=MAR.y; ctx.fillStyle='#e8e2d0'; rr(ctx,x+18,y-22,30,22,3); ctx.fill(); ctx.fillStyle='#1abc9c'; ctx.fillRect(x+18,y-22,30,5); ctx.fillStyle='#fff'; ctx.font='bold 6px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('SEFA MARİN',x+33,y-19.5); ctx.fillStyle='#d9534f'; ctx.beginPath(); ctx.arc(x-20,y+16,5,0,TAU); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x-20,y+16,5,0.3,1.2); ctx.arc(x-20,y+16,5,1.9,2.8); ctx.stroke(); }
  if(pl.veh&&RACE&&RACE.i<BUOYS.length) arrowTo(BUOYS[RACE.i].x,BUOYS[RACE.i].y,'#ff9f1c');
  if(SMUG){ var tg=SMUG.st==='pick'?MAR.ship:MAR.dropW; arrowTo(tg.x,tg.y,'#7CFC7C'); if(SMUG.st==='drop'&&vis(tg.x-80,tg.y-80,160,160)){ ctx.strokeStyle='rgba(124,252,124,'+(0.5+0.4*sin(time*5))+')'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(tg.x,tg.y,60,0,TAU); ctx.stroke(); } } });
mmHooks.push(function(Pm,dot){ if(RACE&&RACE.i<BUOYS.length) dot(BUOYS[RACE.i].x,BUOYS[RACE.i].y,3.4,'#ff9f1c'); if(SMUG) { var tg=SMUG.st==='pick'?MAR.ship:MAR.dropW; dot(tg.x,tg.y,3.6,'#7CFC7C'); } CG.forEach(function(v){ dot(v.x,v.y,2.6,'#3a7bff'); }); });
hudHooks.push(function(){ if(!started||G.menuUI) return; var y=146;
  if(RACE){ var s=RACE.t<0?('Hazır… '+Math.ceil(-RACE.t)):('Şamandıra '+RACE.i+'/'+(BUOYS.length-1)+'  ·  '+RACE.pos+'. sıra  ·  '+RACE.t.toFixed(1)+' sn'); if(G.toastBand) toastBand(s,y,15,1); else txt(s,W/2,y,15,'#fff','center'); if(RACE.t<0) txt(String(Math.ceil(-RACE.t)),W/2,H*0.4,60,'#ffd23f','center'); }
  if(SMUG){ var s2=(SMUG.st==='pick'?'⛴ Gemiye git (kuzey)':'📦 Eski Liman iskelesine götür')+'  ·  '+floor(SMUG.T/60)+':'+('0'+floor(SMUG.T%60)).slice(-2); var g=CG.filter(function(v){ return v.grab>0; })[0]; if(g) s2+='  ·  YAKALANIYORSUN!'; if(G.toastBand) toastBand(s2,y,14,1); else txt(s2,W/2,y,14,'#fff','center'); } });
// ---- Plaka klavyesi (prompt yerine dokunmatik) ----
var PK=null;
function openPlateKB(v){ if(menuUI) closeMenu(); PK={v:v,t:'34 ',err:'',keys:[],flash:0}; paused=true; if(window.held){ held.attack=held.enter=held.run=false; } stick=null; }
function closePlateKB(back){ var v=PK&&PK.v; PK=null; paused=false; if(back&&v&&pl.veh===v) plateMenu(v); }
function pkCheck(){ var p=fixPlate(PK.t); return p; }
function pkKey(k){ if(!PK) return; var t=PK.t; PK.err='';
  if(k==='SIL'){ if(t.length>3) t=t.slice(0,-1); }
  else if(k==='BOS'){ if(t.length<12&&t[t.length-1]!==' ') t+=' '; }
  else if(k==='IPTAL'){ closePlateKB(true); return; }
  else if(k==='OK'){ var p=pkCheck(); if(!p){ PK.err='Geçersiz: 1–3 harf + 2–4 rakam. Örn: 34 ABC 123'; PK.flash=0.5; tone(160,0.12,'square',0.05); return; }
    if(money<300){ PK.err='Paran yetmiyor (₺300)'; PK.flash=0.5; return; }
    var v=PK.v; money-=300; v.mods=v.mods||{}; v.mods.plate=p; modTouch(v); sfx('cash'); closePlateKB(false); toast('Yeni plakan: '+p+' — Haydar: "Noter tanıdık, sorun olmaz."',3); return; }
  else { var body=t.slice(3).replace(/ /g,''); if(body.length>=7) { PK.flash=0.3; return; }
    var isD=/[0-9]/.test(k), lastD=/[0-9]/.test(t[t.length-1]||'');
    if(!isD&&lastD){ PK.err='Önce harfler, sonra rakamlar.'; PK.flash=0.4; return; }
    if(isD&&t[t.length-1]!==' '&&!lastD&&t.length>3) t+=' ';
    t+=k; }
  PK.t=t; tone(isFinite(+k)?720:640,0.03,'sine',0.03); }
uiTaps.unshift(function(x,y){ if(!PK) return false; for(var i=0;i<PK.keys.length;i++){ var K=PK.keys[i]; if(x>=K.x-3&&x<=K.x+K.w+3&&y>=K.y-3&&y<=K.y+K.h+3){ pkKey(K.k); return true; } } return true; });
window.addEventListener('keydown',function(e){ if(!PK) return; var k=e.key; e.stopImmediatePropagation(); e.preventDefault();
  if(k==='Backspace') pkKey('SIL'); else if(k==='Enter') pkKey('OK'); else if(k==='Escape') pkKey('IPTAL'); else if(k===' ') pkKey('BOS');
  else if(k.length===1){ var u=k.toLocaleUpperCase('tr').replace('İ','I'); if(/[0-9]/.test(u)||PL_OK.indexOf(u)>=0) pkKey(u); else { PK.err='"'+k+'" plakada kullanılmaz (Q, W, X, Türkçe harf yok)'; PK.flash=0.4; } } },true);
function drawPK(){ if(!PK) return; PK.flash=max(0,PK.flash-1/60);
  var pw=min(W-16,640), px=W/2-pw/2, top=max(8,(window.insT||0)), ph=H-top-8;
  ctx.fillStyle='rgba(0,0,0,.55)'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#161c2b'; rr(ctx,px,top,pw,ph,14); ctx.fill(); ctx.strokeStyle='#ff9f1c'; ctx.lineWidth=2; rr(ctx,px,top,pw,ph,14); ctx.stroke();
  txt('Özel Plaka — ₺300',px+16,top+22,15,'#ff9f1c','left',true); txt('Paran: '+fmtMoney(money),px+pw-16,top+22,12,'#7dff9a','right',true);
  // plaka önizleme
  var plw=min(300,pw-40), plh=46, plx=W/2-plw/2, ply=top+34, sh=PK.flash>0?sin(PK.flash*60)*4:0; plx+=sh;
  ctx.fillStyle='#fff'; rr(ctx,plx,ply,plw,plh,6); ctx.fill(); ctx.strokeStyle='#111'; ctx.lineWidth=2.5; rr(ctx,plx,ply,plw,plh,6); ctx.stroke();
  ctx.fillStyle='#1f4fbf'; rr(ctx,plx+2,ply+2,28,plh-4,4); ctx.fill(); txt('TR',plx+16,ply+plh-10,11,'#fff','center',true);
  var cur=(floor(time*2)%2)?'_':' '; txt(PK.t+cur,plx+plw/2+12,ply+plh/2+9,26,'#111','center',true);
  var ok=pkCheck(); txt(PK.err||(ok?'✓ Geçerli: '+ok:'1–3 harf, sonra 2–4 rakam (Q, W, X ve Türkçe harf yok)'),W/2,ply+plh+16,11,PK.err?'#ff6b6b':ok?'#7dff9a':'#aab',
    'center',false);
  // tuşlar
  var rows=['1234567890'.split(''),'ABCDEFGHIJKL'.split(''),'MNOPRSTUVYZ'.split('')], ky=ply+plh+26, bottomH=40, avail=top+ph-10-bottomH-6-ky, kh=min(50,(avail-12)/3), gap=4;
  PK.keys=[];
  rows.forEach(function(r,ri){ var n=12, kw=(pw-24-gap*(n-1))/n, rw=r.length*kw+(r.length-1)*gap, x0=W/2-rw/2, y=ky+ri*(kh+gap);
    r.forEach(function(k,ci){ var x=x0+ci*(kw+gap); PK.keys.push({k:k,x:x,y:y,w:kw,h:kh}); ctx.fillStyle=/[0-9]/.test(k)?'#2c3550':'#34405f'; rr(ctx,x,y,kw,kh,7); ctx.fill(); txt(k,x+kw/2,y+kh/2+6,min(18,kh*0.5),'#fff','center',true); }); });
  var by=top+ph-10-bottomH, bw=(pw-24-gap*3)/4;
  [['IPTAL','İptal','#5a6275',1],['BOS','Boşluk','#34405f',1],['SIL','⌫ Sil','#7a4b2a',1],['OK','Tak (₺300)',ok?'#1e9e52':'#3a5a46',1]].forEach(function(b,i){ var x=px+12+i*(bw+gap); PK.keys.push({k:b[0],x:x,y:by,w:bw,h:bottomH}); ctx.fillStyle=b[2]; rr(ctx,x,by,bw,bottomH,9); ctx.fill(); txt(b[1],x+bw/2,by+bottomH/2+6,15,'#fff','center',true); });
}
window.onBoot=window.onBoot||[]; window.onBoot.push(function(){ hudHooks.push(drawPK); });

// =====================================================================
// NADİR ARAÇLAR: sokak arasında bulunan klasikler
// =====================================================================
var RARE=[{k:'klasik',type:'klasik',col:'#d9c9a3',bi:3,bj:5,name:'Yıldırım 124',line:'Yıldırım 124 — 1974 model, ilk sahibi öğretmenmiş. Kaportası yorgun, motoru inatçı.'},
  {k:'minibus',type:'minibus',col:'#e8e2c8',bi:1,bj:10,name:"Kaplumbağa Minibüs '79",line:"Kaplumbağa Minibüs '79 — liman işçilerinin servis aracıymış. Hâlâ 'Eminönü' tabelası duruyor."},
  {k:'traktor',type:'traktor',col:'#c0392b',bi:1,bj:9,name:'Tarla Kuşu 55',line:'Tarla Kuşu 55 traktör — bostancı Hasan Amca\'nınmış. Yavaş ama hiçbir şey onu durduramaz.'}];
var rareCars={};
function initRare(){ RARE.forEach(function(R,i){ var rng=G.mulberry?mulberry(4242+i*17):Math.random, best=null, bd=1e9, cx=(R.bi+0.5)*BP*T, cy=(R.bj+0.5)*BP*T;
  for(var ty=R.bj*BP-2;ty<R.bj*BP+BP+2;ty++) for(var tx=R.bi*BP-2;tx<R.bi*BP+BP+2;tx++){ var t=tget(tx,ty); if(R.k==='traktor'?(t!==GRASS&&t!==PARK):(t!==SIDE)) continue; var road=tget(tx+1,ty)===ROAD||tget(tx-1,ty)===ROAD||tget(tx,ty+1)===ROAD||tget(tx,ty-1)===ROAD; if(R.k!=='traktor'&&!road) continue; var d=dist((tx+.5)*T,(ty+.5)*T,cx,cy)+rng()*90; if(d<bd){ bd=d; best={x:(tx+.5)*T,y:(ty+.5)*T,a:(tget(tx+1,ty)===ROAD||tget(tx-1,ty)===ROAD)?PI/2:0}; } }
  R.spot=best; });
  if(G.classicCar===null&&G.owned&&owned.garage.some(function(g){ return g.classic; })) G.classicCar={x:-9999,y:-9999,garaged:true};
  if(!ACH.some(function(a){ return a[0]==='nadir3'; })){ ACH.push(['nadir3','Koleksiyoncu','Şehirdeki 3 nadir aracı bul',0]); ACH.push(['denizci','Kaptan','Şamandıra yarışını birinci bitir',0]); } }
function rareGaraged(k){ var all=(G.owned?owned.garage:[]).slice(); for(var p in GS.pg) all=all.concat(GS.pg[p]); return all.some(function(r){ return r.rare===k; }); }
updHooks.push(function(dt){ if(!started) return; RARE.forEach(function(R){ if(!R.spot) return; var v=rareCars[R.k];
  if(v&&(v.dead||vehicles.indexOf(v)<0)){ rareCars[R.k]=v=null; }
  if(!v&&dist(pl.x,pl.y,R.spot.x,R.spot.y)<1100&&!rareGaraged(R.k)&&!vehicles.some(function(o){ return o.rare===R.k&&!o.dead; })){ v=makeVeh(R.type,R.spot.x,R.spot.y,R.spot.a,R.col); v.rare=R.k; v.keep=true; v.mode='park'; v.dirt=0.75; v.hp=v.P.hp*0.8; v._php=v.hp; rareCars[R.k]=v; }
  if(v&&pl.veh===v&&!v.owned){ v.owned=true; toast(R.line,5); if(!GS.found[R.k]){ GS.found[R.k]=Date.now(); gsave(); if(G.civilPost) civilPost('@eskiarabalar','Biri '+R.name+' bulmuş! Bu şehirde hâlâ çalışan bir tane kaldığını bilmiyordum.'); if(G.gainXP) gainXP(30); }
    if(Object.keys(GS.found).length>=3&&G.unlock) unlock('nadir3'); } }); });
worldTopHooks.push(function(vis){ RARE.forEach(function(R){ var v=rareCars[R.k]; if(!v||v.owned||v.dead||!vis(v.x-40,v.y-40,80,80)) return; var a=0.5+0.5*sin(time*3); ctx.strokeStyle='rgba(255,215,90,'+(0.35+0.4*a)+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(v.x,v.y,v.L*0.75,0,TAU); ctx.stroke(); ctx.fillStyle='rgba(255,230,140,.9)'; ctx.font='bold 9px system-ui'; ctx.textAlign='center'; ctx.fillText('★ Nadir',v.x,v.y-v.L*0.75-6); }); });
// tekne çalınmasın / CG'ye binilirse listeden çık
updHooks.push(function(){ var v=pl.veh; if(v&&v.cg){ v.cg=false; var i=CG.indexOf(v); if(i>=0) CG.splice(i,1); crime(1.5); } if(v&&v.driver==='player'&&v.ri&&RACE){ } });
var _raceEnd=raceEnd; raceEnd=function(win,msg){ _raceEnd(win,msg); if(win===1&&G.unlock) unlock('denizci'); };

// ---------- test kancası ----------
// yeni oyun / kayıtsız başlangıç: garaj ilerlemesini sıfırla (mülk garajları, tekneler, nadir buluntular, rekorlar)
G.onBoot.push(function(){ var o=G.afterNewWorld; G.afterNewWorld=function(){ var ng=!!G.__newGame, had=false; try{ had=!!localStorage.getItem(G.SAVE_KEY||'yeditepe_save_v2'); }catch(e){} if(o) o();
  if(ng||!had){ GS.pg={}; GS.found={}; GS.best={}; GS.boats=[]; gsave(); } }; });
G.__garaj={GS:GS,MAR:function(){ return MAR; },BUOYS:BUOYS,MYPL:MYPL,RARE:RARE,rareCars:rareCars,CG:CG,sanayi:sanayiMenu,vale:valeMenu,marina:marinaMenu,wash:washMenu,race:function(){ return RACE; },smug:function(){ return SMUG; },
  startRace:startRace,startSmug:startSmug,boatAt:boatAt,nitro:nitroFire,throwRider:throwRider,fixPlate:fixPlate,propGarage:propGarage,cgSpawn:cgSpawn,startWash:startWash,plateKB:openPlateKB,pkKey:function(k){ pkKey(k); },get PK(){ return PK; },get WASH(){ return WASH; },debris:debris};
})();

