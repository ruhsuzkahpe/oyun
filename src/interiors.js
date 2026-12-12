// ===== Yeditepe Sokakları — İÇ MEKANLAR: gece hayatı & kumar =====
// Genel iç mekan sistemi (kapı işareti + etkileşim → ayrı sahne, kendi çizimi → sokağa dönüş),
// Kulüp Martı (gece kulübü: kapı kontrolü, bar & sarhoşluk, dans ritim oyunu, VIP, kavgalar, flört & randevu),
// Kahvehane Yıldız (pişti, tavla, TV maç bahsi) ve arkasındaki kumarhane (blackjack, rulet, slot, tavla,
// tefeci Kadir, patron Vedat). Sadece oyun içi para. Kalıcı durum: localStorage 'ys_interiors'.
(function(){
'use strict';
var G=window;
// ---------------- kalıcı durum ----------------
var IK='ys_interiors', PASSES=['Lodos','Kırmızı Kedi','Üçüncü Bardak','Pazartesi Simidi','Eski Vapur','Ince Belli'];
var IS={seen18:false,pass:null,passKnown:false,teaNecmi:0,loan:null,banClub:-9,banKum:-9,dates:{},kumNet:0,kumDay:-1,vedatWarn:-1,bets:[],danceBest:0,visits:0,passTry:-9};
var IS_DEF=JSON.stringify(IS); IS_DEF=JSON.parse(IS_DEF); delete IS_DEF.seen18;
try{ var _s=JSON.parse(localStorage.getItem(IK)||'null'); if(_s) for(var _k in _s) IS[_k]=_s[_k]; }catch(e){}
if(!IS.pass) IS.pass=PASSES[floor(Math.random()*5)];
var _betRef=0; if(IS.bets&&IS.bets.length){ IS.bets.forEach(function(b){ _betRef+=b.amt; }); IS.bets=[]; }
// yeni oyun / kayıtsız başlangıç: ilerlemeyi sıfırla (18+ tercihleri kalır). Bahis iadesi kayıt yüklendikten SONRA yapılır.
G.onBoot.push(function(){ var o=G.afterNewWorld; G.afterNewWorld=function(){ var ng=!!G.__newGame, had=false; try{ had=!!localStorage.getItem(G.SAVE_KEY||'yeditepe_save_v2'); }catch(e){} if(o) o();
  if(ng||!had){ var keep={seen18:IS.seen18,adultOff:IS.adultOff}; Object.keys(IS).forEach(function(k){ delete IS[k]; }); var d=JSON.parse(JSON.stringify(IS_DEF)); for(var k in d) IS[k]=d[k]; IS.seen18=keep.seen18; if(keep.adultOff) IS.adultOff=true; IS.pass=PASSES[floor(Math.random()*5)]; _betRef=0; isave(); }
  else if(_betRef>0){ money+=_betRef; var r=_betRef; _betRef=0; isave(); setTimeout(function(){ toast('Yarım kalan maç bahsin iade edildi: '+fmtMoney(r),3); },2500); } }; });
function isave(){ try{ localStorage.setItem(IK,JSON.stringify(IS)); }catch(e){} }
function gday(){ return (G.dayCount||1)+clockMin/1440; }
function hourIn(a,b){ var h=gameHour(); return a<b?(h>=a&&h<b):(h>=a||h<b); }
function rs(k){ if(G.radioSfx) radioSfx(k); }
function pay(n){ if(money<n) return false; money-=n; return true; }
function gain(n){ money+=n; try{ localStorage.setItem('ys_money',String(floor(money))); }catch(e){} }
var drunk=0; G.ysDrunk=function(){ return drunk; };

// ---------------- çizim yardımcıları ----------------
var glowC={};
function glowSpr(col){ var c=glowC[col]; if(c) return c; c=mkCanvas(64,64); var g=c.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,col); gr.addColorStop(0.4,col.replace(/[\d.]+\)$/,'0.35)')); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); glowC[col]=c; return c; }
function glow(x,y,r,col,a){ ctx.globalAlpha=a; ctx.drawImage(glowSpr(col),x-r,y-r,r*2,r*2); ctx.globalAlpha=1; }
function box(x,y,w,h,col,top,hgt){ // sahte 3B kutu (üstten bakış, hafif yükseklik)
  hgt=hgt||8; ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(x+3,y+4,w,h); ctx.fillStyle=col; ctx.fillRect(x,y,w,h); ctx.fillStyle=top||'rgba(255,255,255,.12)'; ctx.fillRect(x,y,w,min(h,hgt*0.6)); }
function rbox(x,y,w,h,r,col){ ctx.fillStyle=col; rr(ctx,x,y,w,h,r); ctx.fill(); }
function circ(x,y,r,col){ ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); }
function label(s,x,y,size,col,align,font){ ctx.font=(font||'bold ')+size+'px system-ui,sans-serif'; ctx.textAlign=align||'center'; ctx.textBaseline='middle'; ctx.fillStyle=col; ctx.fillText(s,x,y); }
function neon(s,x,y,size,col){ ctx.font='800 '+size+'px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.35; ctx.fillStyle=col; for(var i=0;i<4;i++) ctx.fillText(s,x+(i%2?1.5:-1.5),y+(i<2?1.5:-1.5)); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; ctx.fillStyle='#fff'; ctx.fillText(s,x,y); ctx.globalAlpha=0.6; ctx.fillStyle=col; ctx.fillText(s,x,y); ctx.globalAlpha=1; }
function bubble(x,y,s,col){ ctx.font='bold 10px system-ui,sans-serif'; var w=min(200,ctx.measureText(s).width+12); ctx.fillStyle=col||'rgba(255,255,255,.95)'; rr(ctx,x-w/2,y-24,w,17,8); ctx.fill(); ctx.beginPath(); ctx.moveTo(x-4,y-7.5); ctx.lineTo(x+4,y-7.5); ctx.lineTo(x,y-3); ctx.fill(); ctx.fillStyle='#1b1b1b'; ctx.textAlign='center'; ctx.textBaseline='middle'; var t=s; while(ctx.measureText(t).width>w-10&&t.length>4) t=t.slice(0,-2); if(t!==s) t+='…'; ctx.fillText(t,x,y-15.5); }
function heart(x,y,s,col){ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x,y+s*0.9); ctx.bezierCurveTo(x-s*1.4,y-s*0.1,x-s*0.6,y-s*1.1,x,y-s*0.35); ctx.bezierCurveTo(x+s*0.6,y-s*1.1,x+s*1.4,y-s*0.1,x,y+s*0.9); ctx.fill(); }
function wrapText(s,x,y,maxW,lh,size,col,align){ ctx.font=size+'px system-ui,sans-serif'; ctx.fillStyle=col; ctx.textAlign=align||'center'; ctx.textBaseline='middle'; var words=s.split(' '), line='', yy=y;
  for(var i=0;i<words.length;i++){ var t=line?line+' '+words[i]:words[i]; if(ctx.measureText(t).width>maxW&&line){ ctx.fillText(line,x,yy); line=words[i]; yy+=lh; } else line=t; } if(line) ctx.fillText(line,x,yy); return yy; }

// ---------------- NPC'ler ----------------
function mkNpc(o){ var n=peds.length, p=makePed(0,0,false); if(peds.length>n) peds.splice(peds.indexOf(p),1); p.state='idle'; p.ph=Math.random()*6; p.say=null; p.sayT=0; p.dance=0; p.hp=40; for(var k in o) p[k]=o[k]; p.bx=p.x; p.by=p.y; return p; }
function npcSay(p,s,d){ p.say=s; p.sayT=d||3; }
function npcGo(p,x,y,sp){ p.tx=x; p.ty=y; p.walkSp=sp||45; p.going=true; }
function npcStep(p,dt){
  if(p.sayT>0){ p.sayT-=dt; if(p.sayT<=0) p.say=null; } if(p.punch>0) p.punch-=dt; if(p.hurtT>0) p.hurtT-=dt;
  if(p.going){ var dx=p.tx-p.x, dy=p.ty-p.y, d=hyp(dx,dy); if(d<3){ p.going=false; p.state=p.sit?'idle':(p.dance?'idle':'idle'); if(p.onArrive){ var f=p.onArrive; p.onArrive=null; f(p); } }
    else { var s=min(d,p.walkSp*dt); p.x+=dx/d*s; p.y+=dy/d*s; p.a=atan2(dy,dx); p.state='walk'; p.ph+=dt*9; } }
  else if(p.dance){ p.ph+=dt*(5+p.dance*2); p.state='walk'; p.a=(p.da||0)+sin(time*2.2+p.id*9)*0.6; p.hop=0.5+0.5*sin(time*7.5+p.id*5); }
  else { p.state='idle'; p.hop=0; if(p.face!==undefined) p.a=p.face; }
}
function hyp(a,b){ return sqrt(a*a+b*b); }
function drawNpc(p){ var oh=p.hop; drawPed(p); if(p.hurtT>0){ ctx.fillStyle='rgba(255,60,60,.35)'; ctx.beginPath(); ctx.arc(p.x,p.y,9,0,TAU); ctx.fill(); } p.hop=oh; }
var _po={};
function drawPl(){ var P=INT.p, o=_po; o.x=P.x; o.y=P.y; o.a=P.a; o.ph=P.walk; o.col=pl.hurt>0?'#fff':plLook.shirt; o.pants=plLook.pants; o.hair=plLook.hair; o.style=plLook.style; o.skin=plLook.skin; o.width=plLook.width; o.scarf=plLook.scarf; o.state=P.moving?'walk':'idle'; o.punch=pl.punch; o.age='orta'; o.hop=P.dance?0.5+0.5*sin(time*7.5):0;
  ctx.strokeStyle='rgba(255,215,64,'+(0.45+0.3*sin(time*5))+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(P.x,P.y,15,0,TAU); ctx.stroke(); drawPed(o); }

// ---------------- iç mekan sistemi ----------------
var DEFS={}, INT=null, FADE=null, OV=null;
G.ysInterior=function(){ return INT?INT.D.id:null; };
G.INTdbg={enter:function(id){ return enterInterior(id); },defs:function(){ return DEFS; }};
function fadeTo(cb,txt,hold){ FADE={a:0,dir:1,cb:cb,txt:txt||null,hold:hold||0}; }
function enterInterior(id,spawn){ var D=DEFS[id]; fadeTo(function(){ G.__intId=id; var S=D.build(); INT={D:D,S:S,p:{x:(spawn||S.spawn).x,y:(spawn||S.spawn).y,a:-PI/2,walk:0,moving:false},cam:{x:S.spawn.x,y:S.spawn.y}};
  INT.cam.x=INT.p.x; INT.cam.y=INT.p.y; G.__inInterior=true; G.__radioForce=D.music||null; stick=null; held.attack=held.enter=held.run=false; rs('door'); toast(D.name,2); IS.visits++; isave(); if(D.onEnter) D.onEnter(S); }); }
function exitInterior(cb,txt,hold){ fadeTo(function(){ var D=INT&&INT.D; INT=null; G.__intId=null; OV=null; G.__inInterior=false; G.__radioForce=null; G.curInteract=null; rs('door'); if(D&&D.onExit) D.onExit(); if(cb) cb(); },txt,hold); }
function switchInterior(id,spawnKey){ fadeTo(function(){ var D=DEFS[id], S=D.build(), sp=(spawnKey&&S[spawnKey])||S.spawn; INT={D:D,S:S,p:{x:sp.x,y:sp.y,a:-PI/2,walk:0},cam:{x:sp.x,y:sp.y}}; G.__radioForce=D.music||null; rs('door'); toast(D.name,2); if(D.onEnter) D.onEnter(S); }); }
// kapılar (sokak tarafı)
var DOORS=[];
function pickBuilding(bi0,bj0,bi1,bj1,name,nearWater){ var best=null,bd=1e9;
  for(var i=0;i<buildings.length;i++){ var b=buildings[i]; if(!b.name||b.place||b.prop||b.kind==='fountain'||b.interior) continue; var bi=floor(b.x/T/BP), bj=floor(b.y/T/BP); if(specials[bi+','+bj]) continue;
    if(bi<bi0||bi>bi1||bj<bj0||bj>bj1) continue; var d=b.name.indexOf('Apt')>=0?50:0; d+=Math.abs(Math.sin(b.x*12.9898+b.y*78.233))*3; if(nearWater) d+=-(b.y/T)*0.05; if(d<bd){ bd=d; best=b; } }
  if(best){ best.interior=true; best.place='ic_'+name; best.name=name; best.tw=null; best.tw3=null; } return best; }
function addDoor(id,b){ var f=frontOf(b); var Dd={id:id,b:b,x:f.x,y:f.y}; DOORS.push(Dd); DEFS[id].door=Dd; return Dd; }
G.onBoot.push(function(){ try{
  var bc=pickBuilding(5,9,9,10,'Kulüp Martı',true)||pickBuilding(4,8,10,11,'Kulüp Martı',true); if(bc) addDoor('kulup',bc);
  var bk=pickBuilding(1,2,4,5,'Kahvehane Yıldız')||pickBuilding(0,0,5,8,'Kahvehane Yıldız'); if(bk) addDoor('kahve',bk);
}catch(e){ console.warn('interiors boot',e); } });
interactProviders.push(function(){ if(pl.veh||INT||FADE) return null; for(var i=0;i<DOORS.length;i++){ var Dd=DOORS[i], D=DEFS[Dd.id]; if(dist(pl.x,pl.y,Dd.x,Dd.y)<38) return {label:D.doorLabel(),pri:7,x:Dd.x,y:Dd.y,fn:function(){ D.doorTry(); }}; } return null; });
worldTopHooks.push(function(){ if(G.PX&&PX.isOn&&PX.doorsPx) return; for(var i=0;i<DOORS.length;i++){ var Dd=DOORS[i], D=DEFS[Dd.id], open=D.isOpen(), x=Dd.x, y=Dd.y, n=nightK||0;
  if(dist(x,y,cam.x,cam.y)>900) continue;
  if(open){ glow(x,y-6,60,D.glow,0.35+0.35*n); } var pu=1+0.12*sin(time*4);
  ctx.strokeStyle=open?D.col:'rgba(160,160,160,.7)'; ctx.lineWidth=2.5; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.arc(x,y,13*pu,0,TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='rgba(10,10,20,.82)'; rr(ctx,x-11,y-30,22,18,5); ctx.fill(); label(D.icon,x,y-21,12,'#fff');
  if(D.drawDoor) D.drawDoor(Dd,open); } });
mmHooks.push(function(P,dot){ for(var i=0;i<DOORS.length;i++){ var Dd=DOORS[i]; dot(Dd.x,Dd.y,3.6,DEFS[Dd.id].col); } });

// ---------------- güncelleme ----------------
var _update=G.update, _render=G.render, _getCtl=G.getCtl;
G.getCtl=function(){ var c=_getCtl(); if(drunk>0.05){ var k=drunk*(pl.veh?0.55:0.5); c.mx=clamp(c.mx+sin(time*1.7)*k+sin(time*4.3)*k*0.3,-1,1); if(!pl.veh&&(c.mx||c.my)) c.my=clamp(c.my+cos(time*1.3)*k*0.6,-1,1); } return c; };
G.update=function(dt){ if(INT) return intUpdate(dt); _update(dt); };
var _dwT=0;
updHooks.push(function(dt){ commonTick(dt);
  if(drunk>0.45&&pl.veh&&floor(heat)===0){ var sp=hyp(pl.veh.vx,pl.veh.vy); _dwT+=dt; if(sp>120&&_dwT>4&&policeNear(320,true)){ _dwT=0; if(Math.random()<0.35){ crime(1.2); toast('Polis zikzak çizdiğini fark etti: alkollü araç kullanmak suç!',3.2); } } } });
function commonTick(dt){ if(drunk>0) drunk=max(0,drunk-dt*0.006); matchTick(dt); loanTick(dt); }
function solidsHit(S,x,y,r){ if(x<S.pad+r||y<S.pad+r||x>S.w-S.pad-r||y>S.h-S.pad-r) return true; for(var i=0;i<S.solids.length;i++){ var q=S.solids[i]; if(q.off&&q.off()) continue; if(x>q.x-r&&x<q.x+q.w+r&&y>q.y-r&&y<q.y+q.h+r) return true; } return false; }
function intUpdate(dt){
  var S=INT.S, P=INT.p; time+=dt; if(!(window.realClockOn&&realClockOn()&&!window.__vitrin)){ clockMin+=dt; if(clockMin>=1440){ clockMin-=1440; dayCount++; } } else if(window.syncClock) syncClock(); G.nightK=clamp(darknessAt(gameHour())/0.5,0,1);
  toastT=max(0,toastT-dt); if(pl.hurt>0) pl.hurt-=dt; if(pl.punch>0) pl.punch-=dt; if(pl.atk>0) pl.atk-=dt; commonTick(dt);
  var c=G.getCtl(); P.moving=false;
  if(!OV&&!FADE){ var sp=(c.run?150:95)*(1-drunk*0.25); if(c.mx||c.my){ var nx=P.x+c.mx*sp*dt, ny=P.y+c.my*sp*dt; if(!solidsHit(S,nx,P.y,8)) P.x=nx; if(!solidsHit(S,P.x,ny,8)) P.y=ny; P.a=atan2(c.my,c.mx); P.walk+=dt*(c.run?14:9); P.moving=true; P.dance=false; }
    if(c.attack&&pl.atk<=0){ pl.atk=0.4; pl.punch=0.16; sfx('punch'); var best=null,bd=32; S.npcs.forEach(function(n){ var d=dist(n.x,n.y,P.x,P.y); if(d<bd&&!n.gone){ bd=d; best=n; } }); if(best){ best.hurtT=0.3; best.hp-=14; if(S.onPunch) S.onPunch(best); } }
    if(c.enter&&dist(P.x,P.y,S.exit.x,S.exit.y)<60) S.exit.fn(); }
  for(var i=S.npcs.length-1;i>=0;i--){ var n=S.npcs[i]; npcStep(n,dt); if(n.gone&&!n.going) S.npcs.splice(i,1); }
  if(S.update) S.update(dt);
  // etkileşim
  var cur=null, bp=-1; if(!OV&&!FADE){ var L=S.acts; for(var j=0;j<L.length;j++){ var a=L[j]; if(a.cond&&!a.cond()) continue; var ax=a.at?a.at().x:a.x, ay=a.at?a.at().y:a.y, d=dist(P.x,P.y,ax,ay); if(d<(a.r||40)&&(a.pri||1)-d*0.001>bp){ bp=(a.pri||1)-d*0.001; cur={label:typeof a.label==='function'?a.label():a.label,fn:a.fn,x:ax,y:ay}; } }
    if(dist(P.x,P.y,S.exit.x,S.exit.y)<46&&bp<5){ cur={label:S.exit.label||'Dışarı çık',fn:S.exit.fn,x:S.exit.x,y:S.exit.y}; } }
  G.curInteract=cur; if(G.actEdge&&cur&&!OV) cur.fn(); G.actEdge=false;
  if(pl.hp<=0&&!FADE){ pl.hp=0.5; exitInterior(function(){ pl.hp=0; }); }
  // kamera
  var k=min(1,dt*6); INT.cam.x+=(P.x-INT.cam.x)*k; INT.cam.y+=(P.y-INT.cam.y)*k;
}
// ---------------- çizim ----------------
G.render=function(){ if(INT) return intRender(); if(drunk>0.05){ var ox=sin(time*1.1)*drunk*14, oy=cos(time*0.8)*drunk*9; cam.x+=ox; cam.y+=oy; _render(); cam.x-=ox; cam.y-=oy; drunkFx(); } else _render(); };
function drunkFx(){ ctx.setTransform(RS,0,0,RS,0,0); var a=min(0.22,drunk*0.25); var g=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.9); g.addColorStop(0,'rgba(120,40,140,0)'); g.addColorStop(1,'rgba(120,40,140,'+a+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
function intRender(){
  if(G.ICP&&ICP.has(INT)){ ctx.setTransform(1,0,0,1,0,0); ICP.render(INT,drunk); intHUD(); return; }
  var S=INT.S, z=clamp(H/400,1,3)*(S.zoom||1); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#050308'; ctx.fillRect(0,0,cv.width,cv.height);
  var hw=W/2/z, hh=H/2/z, cx=clamp(INT.cam.x,min(hw,S.w/2),max(S.w-hw,S.w/2)), cy=clamp(INT.cam.y,min(hh,S.h/2),max(S.h-hh,S.h/2));
  var rot=drunk>0.05?sin(time*0.9)*drunk*0.05:0, wx=drunk>0.05?sin(time*1.3)*drunk*10:0;
  ctx.setTransform(RS,0,0,RS,0,0); ctx.translate(W/2,H/2); ctx.rotate(rot); ctx.scale(z,z); ctx.translate(-cx+wx,-cy);
  S.draw(S); // zemin, mobilya, NPC, oyuncu, ışıklar
  if(drunk>0.3){ ctx.globalAlpha=min(0.3,(drunk-0.3)*0.5); ctx.save(); ctx.translate(6*sin(time*1.7),3); drawPl(); ctx.restore(); ctx.globalAlpha=1; }
  for(var i=0;i<S.npcs.length;i++){ var n=S.npcs[i]; if(n.say) bubble(n.x,n.y-12,n.say,n.bubCol); }
  if(G.curInteract&&!OV){ var q=G.curInteract; ctx.strokeStyle='rgba(124,252,124,'+(0.5+0.4*sin(time*6))+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(q.x,q.y,16,0,TAU); ctx.stroke(); }
  intHUD();
}
function intHUD(){
  if(G.__robust&&__robust.scaleOn) __robust.scaleOn(); /* PC büyük ekranda iç mekân arayüzü de ölçeklenir */
  ctx.setTransform(RS,0,0,RS,0,0); var S=INT.S, RX=W-14-insR;
  if(drunk>0.05) drunkFx();
  ctx.fillStyle='rgba(8,6,16,.7)'; rr(ctx,10+insL,8,210,44,10); ctx.fill(); ctx.fillStyle=INT.D.col; rr(ctx,10+insL,8,5,44,3); ctx.fill();
  label(INT.D.name,22+insL,22,14,'#fff','left'); label(clockStr()+'  •  '+(S.sub?S.sub():''),22+insL,40,11,'#c9c2dd','left','');
  txt(fmtMoney(money),RX,24,clamp(H*0.06,18,26),'#9dff9d','right');
  var bw=clamp(W*0.15,90,140), bx=RX-bw, by=44; ctx.fillStyle='rgba(0,0,0,.55)'; rr(ctx,bx-2,by-2,bw+4,14,7); ctx.fill(); ctx.fillStyle=pl.hp>35?'#e8344f':'#ff9a1f'; rr(ctx,bx,by,max(0,bw*clamp(pl.hp/100,0,1)),10,5); ctx.fill(); txt('CAN',bx-6,by+5,11,'#fff','right');
  if(drunk>0.05){ label('🍸 Çakırkeyif'+(drunk>0.5?' (sarhoş)':''),RX,70,11,'#ffb3f0','right'); ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(RX-80,78,80,4); ctx.fillStyle='#ff7ad9'; ctx.fillRect(RX-80,78,80*drunk,4); }
  if(IS.loan) label('Borç: '+fmtMoney(IS.loan.owe)+(gday()>IS.loan.due?' (GECİKTİ!)':''),RX,92,11,gday()>IS.loan.due?'#ff6b6b':'#ffd166','right');
  if(S.hud) S.hud(S);
  if(toastT<=0&&G.toastQ&&toastQ.length){ var tq=toastQ.shift(); toastTxt=tq[0]; toastT=tq[1]; } if(toastT>0&&G.toastBand) toastBand(toastTxt,isPortraitUI()?MMY()+mmSize()+92:(window.A_bar?118:98),clamp(H*0.034,12,15),clamp(toastT*2,0,1));
  if((isTouch||G.__forceTouch)&&!OV){ var R=btn.R, bx0=stick?stick.ox:btn.sx, by0=stick?stick.oy:btn.sy; var kx=bx0,ky=by0; if(stick){ var dx=stick.cx-stick.ox,dy=stick.cy-stick.oy,l=hyp(dx,dy)||1,m=min(l,R); kx=bx0+dx/l*m; ky=by0+dy/l*m; } if(window.PX&&PX.isOn&&PX.drawJoy) PX.drawJoy(bx0,by0,kx,ky,R,!!stick); else { ctx.globalAlpha=0.4; ctx.fillStyle='#12202e'; ctx.beginPath(); ctx.arc(bx0,by0,R,0,TAU); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke();
     ctx.globalAlpha=0.7; ctx.fillStyle='#e8eef5'; ctx.beginPath(); ctx.arc(kx,ky,R*0.42,0,TAU); ctx.fill(); ctx.globalAlpha=1; }
    var nearExit=dist(INT.p.x,INT.p.y,S.exit.x,S.exit.y)<60; drawBtn(btn.attack,(S&&S.ball&&INT.D&&INT.D.id==='halisaha')?'Şut':'Vur',null,held.attack,'#ff5d5d'); drawBtn(btn.enter,'Çık',nearExit?null:'kapıda',held.enter||false,nearExit?'#ffd23f':'#55657a'); drawBtn(btn.run,'Koş',null,held.run,'#6ad0ff'); }
  if(pl.hurt>0){ ctx.fillStyle='rgba(255,0,0,'+(pl.hurt*0.5)+')'; ctx.fillRect(0,0,W,H); }
  for(var i=0;i<hudHooks.length;i++){ var hk=hudHooks[i]; if(hk.__ik===undefined) hk.__ik=/setBtnRect|civBtnRect|achNote|OV\.upd|__intHUD/.test(String(hk)); if(hk.__ik) hk(); } ovLayer(); /* pencere en üstte */
}
// ---------------- ekran üstü katmanlar (oyunlar) ----------------
var _rt=performance.now();
uiTaps.unshift(function(x,y){ if(FADE&&FADE.a>0.5) return true; if(!OV||G.menuUI) return false; for(var i=0;i<OV.btns.length;i++){ var b=OV.btns[i]; if(!b.dis&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ b.fn(); rs('tick'); return true; } } if(OV.tap) OV.tap(x,y); return true; });
window.addEventListener('keydown',function(e){ if(!OV||G.menuUI) return; if(e.key==='Escape'&&OV.close){ OV.close(); return; } var n=parseInt(e.key,10); if(n>=1&&n<=9){ var bs=OV.btns.filter(function(b){ return !b.dis; }); if(bs[n-1]){ bs[n-1].fn(); rs('tick'); } } if(OV.key) OV.key(e.key); });
function ovBtn(x,y,w,h,s,col,fn,dis,sub){ OV.btns.push({x:x,y:y,w:w,h:h,fn:fn,dis:dis,t:s}); ctx.fillStyle=dis?'rgba(70,74,86,.85)':col; rr(ctx,x,y,w,h,min(12,h/2)); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.18)'; rr(ctx,x,y,w,h*0.45,min(12,h/2)); ctx.fill();
  label(s,x+w/2,y+h/2-(sub?6:0),min(15,h*0.36),dis?'#9aa3ad':'#fff'); if(sub) label(sub,x+w/2,y+h/2+9,10,dis?'#9aa3ad':'rgba(255,255,255,.85)','center',''); }
function ovPanel(title,col){ ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(0,0,W,H); var w=min(W-20,760), h=min(H-16,380), x=W/2-w/2, y=H/2-h/2; ctx.fillStyle='rgba(16,14,26,.97)'; rr(ctx,x,y,w,h,16); ctx.fill(); ctx.strokeStyle=col; ctx.lineWidth=2.5; rr(ctx,x,y,w,h,16); ctx.stroke();
  label(title,x+18,y+20,17,col,'left'); label(fmtMoney(money),x+w-60,y+20,14,'#7CFC7C','right'); ovBtn(x+w-44,y+6,34,30,'✕','#3a3f55',function(){ if(OV&&OV.close) OV.close(); else OV=null; }); return {x:x,y:y,w:w,h:h}; }
function openOV(o){ o.btns=[]; o.t=0; OV=o; stick=null; held.attack=held.enter=held.run=false; }
function closeOV(){ OV=null; }
function ovLayer(){
  var nw=performance.now(), rdt=min(0.1,(nw-_rt)/1000); _rt=nw; ctx.setTransform(RS,0,0,RS,0,0);
  if(OV&&!G.menuUI){ OV.btns=[]; OV.t+=rdt; if(OV.upd) OV.upd(rdt); if(OV) OV.draw(rdt); }
  if(FADE){ var F=FADE; if(F.dir===1){ F.a=min(1,F.a+rdt*3); if(F.a>=1){ F.dir=0; F.ht=0; try{ F.cb&&F.cb(); }catch(e){ console.warn(e); } } } else if(F.dir===0){ F.ht+=rdt; if(F.ht>=(F.hold||0.15)) F.dir=-1; } else { F.a=max(0,F.a-rdt*2.2); if(F.a<=0) FADE=null; }
    ctx.fillStyle='rgba(0,0,0,'+F.a+')'; ctx.fillRect(0,0,W,H); if(F.txt&&F.a>0.6){ ctx.globalAlpha=(F.a-0.6)/0.4; wrapText(F.txt,W/2,H/2-20,min(W-60,560),24,17,'#f3e9ff'); ctx.globalAlpha=1; } }
}
/* pencere (OV) + kararma en üst katmanda: tüm HUD/topHUD kancalarından sonra çizilir */
G.onBoot.push(function(){ (G.topHudHooks||(G.topHudHooks=[])).push(ovLayer); });

// =====================================================================
// KULÜP MARTI
// =====================================================================
var clubVip=false;
var BAD_SHIRT={'#f4a261':'Eşofmanla olmaz abi. Burası kulüp, halı saha değil.','#ffd166':'Yağmurluk? İçeride yağmur yağmıyor kardeşim.'}, GOOD_SHIRT={'#111111':1,'#ffffff':1,'#1d3557':1,'#e5989b':1};
function dressCheck(){ var L=plLook; if(BAD_SHIRT[L.shirt]) return {bad:true,msg:BAD_SHIRT[L.shirt]}; if(L.pants==='#7f8c8d') return {bad:true,msg:'Gri eşofman altı... Bu gece değil, belki pazar kahvaltısında.'};
  if(L.style==='cap') return {bad:true,msg:'Şapkayla olmaz. Kural benim değil, patronun. Patron da kel, ondan.'}; return {bad:false,good:!!GOOD_SHIRT[L.shirt],msg:GOOD_SHIRT[L.shirt]?'Şıksın. Buyur, iyi eğlenceler.':'Fena değil. Ücret elli lira.'}; }
function notice18(cb,refund){ paused=true; openOV({draw:function(){ var P=ovPanel('18+ Uyarısı','#ff5fc8');
    wrapText('Bu mekanlar yetişkin temaları içerir: alkol, kumar ve flört. Açık içerik yoktur; sahneler ima ile geçer. Kumar sadece oyun içi parayla oynanır ve gerçek parayla hiçbir bağlantısı yoktur.',P.x+P.w/2,P.y+90,P.w-80,24,15,'#f1e8ff');
    label('Gerçek hayatta: içkiliyken araç kullanma, kumar borcuna girme. Oyunda bile Tefeci Kadir peşine düşer.',P.x+P.w/2,P.y+P.h-110,11,'#bba9d6','center','');
    ovBtn(P.x+P.w/2-200,P.y+P.h-74,190,50,'Devam et (18+)','#c2307f',function(){ IS.seen18=true; isave(); closeOV(); paused=false; cb(); });
    ovBtn(P.x+P.w/2+10,P.y+P.h-74,190,50,'Vazgeç','#3a3f55',function(){ closeOV(); paused=false; if(refund) money+=refund; }); }, close:function(){ closeOV(); paused=false; if(refund) money+=refund; }}); }
function gate18(cb,refund){ if(IS.adultOff){ if(refund) money+=refund; toast('Yetişkin mekânları Ayarlar\'dan kapalı (18+).',2.8); return; } if(IS.seen18) cb(); else notice18(cb,refund); }
function clubDoor(){ var D=DEFS.kulup;
  if(!D.isOpen()){ toast('Kulüp Martı 20:00\'de açılır. Şimdilik sadece temizlikçi Saadet Abla içeride, o da dans etmiyor.',3.2); return; }
  if(gday()<IS.banClub){ toast('Fedai Cemil: "Sen dün geceki olaydaki adamsın. Bu gece olmaz, yarın gel."',3.2); return; }
  if(floor(heat)>=1){ toast('Fedai Cemil: "Peşinde polis varken olmaz kardeşim. Burada olay istemeyiz."',3); return; }
  var dc=dressCheck(), it=[];
  if((G.fame||0)>=60&&!dc.bad){ it.push({t:'Ünlü girişi',d:'"Sen Cıvıl\'daki adamsın! Geç abi, ücret yok."',closeAfter:true,fn:function(){ gate18(function(){ enterInterior('kulup'); }); }}); }
  if(!dc.bad){ it.push({t:'Giriş ücreti',price:50,closeAfter:true,fn:function(){ gate18(function(){ enterInterior('kulup'); },50); }});
    it.push({t:'Bahşişle VIP bilekliği',price:280,d:'Sırayı atla, VIP bölümüne gir',closeAfter:true,fn:function(){ gate18(function(){ clubVip=true; enterInterior('kulup'); },280); }}); }
  else { it.push({t:'Rüşvet ver',price:200,d:'"Ben bir şey görmedim. Kıyafet de görmedim."',closeAfter:true,fn:function(){ gate18(function(){ enterInterior('kulup'); },200); }});
    it.push({t:'Moda Yeditepe\'ye gidip üstümü değiştireyim',d:'Siyah deri ceket ya da beyaz gömlek kapıda iyi iş görür',closeAfter:true,fn:function(){}}); }
  it.push({t:'Vazgeç',closeAfter:true,fn:function(){}});
  openMenu({title:'Kapı — Fedai Cemil',sub:'"'+dc.msg+'"',items:it,col:'#ff5fc8'}); }
function clubBeat(){ var rb=G.radioBeat?radioBeat():null; if(rb&&rb.beat>0){ var x=(rb.now-rb.t0)/rb.beat; return {k:floor(x),ph:x-floor(x)}; } var y=time*2; return {k:floor(y),ph:y-floor(y)}; }
var CLUB_TALK=['Müzik çok yüksek, ne dedin?','Bu DJ geçen hafta da aynı şarkıyı çaldı.','Yarın sabah işe gideceğim, neden buradayım bilmiyorum.','Bardaki içkiler maaşımın yarısı.','Arkadaşlarım nerede? Telefonun şarjı bitti.','Sen de mi Cıvıl\'dan gördün burayı?','Ayakkabılar yeni, ayaklarım bitti.','Kulüp güzel ama tuvalet sırası 20 dakika.'];
var JOKES=['Dolmuşta "inecek var" dedim, herkes indi. O kadar karizmatiğim.','Martılar simidimi çaldı, ben de onların fotoğrafını çektim. Ödeştik.','Ben de dans bilmiyorum, sadece özgüvenle hareket ediyorum.','Annem "geç kalma" dedi. Saat kaçta geç sayılıyor bilmiyorum, teknik olarak hiç.'];
var COMPL=['Bu ceket sana çok yakışmış.','Gülüşün DJ\'in ışıklarından parlak.','Pistte herkes sana bakıyordu, fark ettin mi?','Gözlerin... çok güzel. Işıklar da olabilir ama sanmıyorum.'];
var LIKES=['espri','iltifat','dans','sohbet'];
function mkSingle(o){ o.single=true; o.aff=0; o.likes=pick(LIKES); o.used={}; o.drinks=0; return mkNpc(o); }
function buildClub(){
  var S={w:960,h:640,pad:18,npcs:[],solids:[],acts:[],zoom:1,spawn:{x:480,y:570}}, df={x:290,y:140,w:380,h:300}; S.df=df;
  S.solids.push({x:70,y:130,w:36,h:330},{x:390,y:18,w:180,h:64},{x:330,y:18,w:48,h:58},{x:582,y:18,w:48,h:58},
    {x:700,y:18,w:6,h:232},{x:700,y:244,w:90,h:6},{x:850,y:244,w:92,h:6},{x:790,y:238,w:60,h:14,off:function(){ return clubVip; }},
    {x:880,y:40,w:44,h:170},{x:730,y:28,w:140,h:30},{x:790,y:110,w:60,h:40},{x:880,y:320,w:44,h:110},{x:880,y:460,w:44,h:110},{x:810,y:350,w:46,h:46},{x:810,y:490,w:46,h:46},{x:200,y:572,w:120,h:28});
  S.exit={x:480,y:612,label:'Dışarı çık',fn:function(){ exitInterior(); }};
  var staff=function(o){ o.staff=true; return mkNpc(o); };
  S.bar=staff({name:'Barmen Tolga',x:44,y:290,col:'#111',pants:'#111',face:0,style:'short'});
  S.dj=staff({name:'DJ Lodos',x:480,y:44,col:'#5b2a86',face:PI/2,style:'cap',hairCapCol:'#111'});
  S.b1=staff({name:'Fedai Cemil',x:430,y:588,col:'#151515',pants:'#111',style:'bald',face:-PI/2,width:1.3,bouncer:true});
  S.b2=staff({name:'Fedai Hakan',x:530,y:588,col:'#151515',pants:'#111',style:'bald',face:-PI/2,width:1.3,bouncer:true});
  S.vg=staff({name:'VIP Görevlisi',x:820,y:262,col:'#1a1a1a',style:'bald',face:PI/2,width:1.25,bouncer:true});
  S.npcs.push(S.bar,S.dj,S.b1,S.b2,S.vg);
  for(var i=0;i<15;i++){ var x=df.x+30+Math.random()*(df.w-60), y=df.y+30+Math.random()*(df.h-60), o={x:x,y:y,dance:0.6+Math.random()*1.2,da:Math.random()*TAU,col:pick(['#e84393','#00cec9','#fdcb6e','#6c5ce7','#111','#fff','#d63031','#0984e3'])};
    S.npcs.push(Math.random()<0.33?mkSingle(o):mkNpc(o)); }
  for(i=0;i<4;i++){ var o2={x:124,y:170+i*80,face:PI,col:pick(['#2d3436','#b33771','#3B3B98','#fff'])}; S.npcs.push(i%2?mkSingle(o2):mkNpc(o2)); }
  [[902,345,PI],[902,395,PI],[902,485,PI],[902,535,PI]].forEach(function(q,j){ var o3={x:q[0],y:q[1],face:q[2],sit:true,col:pick(['#6c5ce7','#e17055','#00b894','#fff'])}; S.npcs.push(j===1?mkSingle(o3):mkNpc(o3)); });
  [[900,80,PI],[900,150,PI],[780,72,PI/2]].forEach(function(q){ S.npcs.push(mkNpc({x:q[0],y:q[1],face:q[2],sit:true,vipN:true,col:pick(['#111','#c8a24a','#fff'])})); });
  S.npcs.forEach(function(n){ if(n.sit) n.state='idle'; });
  S.fightT=rnd(35,70); S.fight=null; S.angry=null;
  S.sub=function(){ return (G.__radioNow?G.__radioNow.replace('♪ ',''):'DJ Lodos çalıyor'); };
  // etkileşimler
  S.acts.push({label:'Bar: içki al',r:44,pri:4,at:function(){ return {x:118,y:clamp(INT.p.y,150,440)}; },fn:barMenu});
  S.acts.push({label:'Dans et',r:999,pri:1.5,cond:function(){ var P=INT.p; return P.x>df.x&&P.x<df.x+df.w&&P.y>df.y&&P.y<df.y+df.h; },at:function(){ return INT.p; },fn:function(){ startDance(null); }});
  S.acts.push({label:'DJ\'e istek',x:480,y:100,r:46,pri:3,fn:djMenu});
  S.acts.push({label:'VIP: ₺300',x:820,y:278,r:40,pri:4,cond:function(){ return !clubVip; },fn:function(){ openMenu({title:'VIP Bölümü',sub:'"Listede adın yok ama bir çözüm buluruz."',col:'#d4af37',items:[{t:'VIP bilekliği al',price:300,closeAfter:true,fn:function(){ clubVip=true; toast('VIP\'desin. Koltuklar daha yumuşak, içkiler daha pahalı.',3); }},{t:'Vazgeç',closeAfter:true,fn:function(){}}]}); }});
  S.acts.push({label:'Şişe aç ₺500',x:815,y:170,r:55,pri:4,cond:function(){ return clubVip; },fn:vipBottle});
  S.acts.push({label:'Vestiyer',x:260,y:560,r:36,pri:2,fn:function(){ toast('Vestiyerci: "Montunu bırakırsan ₺10. Cebinde simit varsa söyle, geçen sefer martılar..."',3.4); }});
  S.acts.push({label:function(){ return S.nearN&&S.nearN.single?'Sohbet: '+S.nearN.name:'Konuş'; },r:999,pri:3,cond:function(){ return !!S.nearN; },at:function(){ return S.nearN; },fn:function(){ var n=S.nearN; if(n.single) dateMenu(n); else { n.a=atan2(INT.p.y-n.y,INT.p.x-n.x); npcSay(n,pick(CLUB_TALK),3); } }});
  S.acts.push({label:'Ayır',r:60,pri:6,cond:function(){ return S.fight&&S.fight.ph<3; },at:function(){ return S.fight.a; },fn:separateFight});
  S.update=clubUpdate; S.draw=clubDraw; S.onPunch=clubPunch; S.hud=function(){ if(clubVip) label('VIP',W-14-insR,110,11,'#d4af37','right'); };
  return S; }
function clubUpdate(dt){ var S=INT.S, P=INT.p, i, n;
  S.nearN=null; var bd=36; for(i=0;i<S.npcs.length;i++){ n=S.npcs[i]; if(n.staff||n.gone||n.fighter) continue; var d=dist(n.x,n.y,P.x,P.y); if(d<bd){ bd=d; S.nearN=n; } }
  var bt=clubBeat(); S.beat=bt;
  // dansçılar arada bara gidip döner
  for(i=0;i<S.npcs.length;i++){ n=S.npcs[i]; if(n.dance&&!n.podium&&!n.staff&&!n.going&&Math.random()<dt*0.012&&!n.fighter&&!n.dateWith){ /* podyum dansçıları sahneden inmez */ var hx=n.x,hy=n.y; n.dance0=n.dance; n.dance=0; npcGo(n,124+rnd(10,30),rnd(160,430),55); n.onArrive=function(q){ q.face=PI; setTimeout(function(){ if(INT&&!q.gone){ npcGo(q,rnd(S.df.x+30,S.df.x+S.df.w-30),rnd(S.df.y+30,S.df.y+S.df.h-30),55); q.onArrive=function(r){ r.dance=r.dance0||1; }; } },rnd(4000,9000)); }; }
    if(n.dance&&Math.random()<dt*0.02&&!n.say) npcSay(n,pick(['Bu şarkı benim!','Oooo!','Eller havaya!','Bas bas bas!','DJ ağır gel!','Bunu açın bunu!']),2); }
  if(S.dj.sayT<=0&&Math.random()<dt*0.04) npcSay(S.dj,pick(['Kulüp Martı! Ses veriyor musunuz?','Bir sonraki parça Sahil Mahallesi\'ne gelsin!','Barmen Tolga\'ya bir alkış!','Su için arkadaşlar, su!']),3);
  S.dj.a=PI/2+sin(time*4)*0.25; S.bar.y=290+sin(time*0.4)*120; S.bar.a=0;
  // kavga
  if(!S.fight){ S.fightT-=dt; if(S.fightT<=0){ S.fightT=rnd(50,95); var c=S.npcs.filter(function(q){ return !q.staff&&!q.single&&!q.sit&&!q.gone&&q.male; }); if(c.length>=2){ var a=pick(c), b=pick(c.filter(function(q){ return q!==a; }));
      a.dance=0; b.dance=0; a.fighter=b.fighter=true; npcGo(a,b.x-16,b.y,60); S.fight={a:a,b:b,ph:0,t:0}; npcSay(b,pick(['Sen bana mı çarptın?!','O benim yerimdi!','Kız arkadaşıma ne bakıyorsun?!']),2.5); } } }
  else { var F=S.fight; F.t+=dt;
    if(F.ph===0&&!F.a.going){ F.ph=1; F.t=0; npcSay(F.a,pick(['Ne var ne?!','Bağırma bana!','Sakin ol kardeşim, sakin!']),2); }
    if(F.ph===1){ F.a.a=atan2(F.b.y-F.a.y,F.b.x-F.a.x); F.b.a=F.a.a+PI; if(F.t>3){ F.ph=2; F.t=0; } }
    if(F.ph===2){ if(floor(F.t*1.6)!==floor((F.t-dt)*1.6)){ var s=floor(F.t*1.6)%2?F.a:F.b; s.punch=0.18; (s===F.a?F.b:F.a).hurtT=0.25; sfx('punch'); } if(F.t>2.5&&!F.called){ F.called=1; [S.b1,S.b2].forEach(function(bb,k){ npcGo(bb,F.a.x+(k?18:-18),F.a.y+14,80); }); } if(F.called&&!S.b1.going&&!S.b2.going){ F.ph=3; F.t=0; npcSay(S.b1,'Tamam! İkiniz de dışarı!',2.5); } }
    if(F.ph===3){ if(F.t>1.2&&!F.out){ F.out=1; [F.a,F.b].forEach(function(q){ npcGo(q,480,630,55); q.gone=true; }); npcGo(S.b1,480,604,55); npcGo(S.b2,500,604,55); S.b1.onArrive=function(q){ npcGo(q,430,588,40); q.onArrive=function(r){ r.face=-PI/2; }; }; S.b2.onArrive=function(q){ npcGo(q,530,588,40); q.onArrive=function(r){ r.face=-PI/2; }; }; }
      if(F.t>6){ S.fight=null; } }
    if(F.ph===9){ if(F.t>3){ F.a.fighter=F.b.fighter=false; F.a.dance=F.b.dance=1; S.fight=null; } } }
  // oyuncuya kızan
  if(S.angry){ var A=S.angry; if(!A.gone){ var dd=dist(A.x,A.y,P.x,P.y); if(dd>22) npcGo(A,P.x,P.y,70); else { A.going=false; A.atk=(A.atk||0)-dt; if(A.atk<=0){ A.atk=1; A.punch=0.18; pl.hp-=5; pl.hurt=0.25; sfx('punch'); } } }
    S.angryT=(S.angryT||0)+dt; if(S.angryT>1.2&&!S.thrown){ S.thrown=true; [S.b1,S.b2].forEach(function(bb){ npcGo(bb,P.x,P.y,90); }); npcSay(S.b1,'Sen! Dışarı!',2.5); }
    if(S.thrown&&dist(S.b1.x,S.b1.y,P.x,P.y)<30&&!FADE){ IS.banClub=gday()+0.6; isave(); if(G.civilPost) civilPost('@kulupmarti_gecesi','Kulüp Martı\'da biri yumruk attı, fedailer kapıya kadar eşlik etti. Herkes telefonla çekti, kimse ayırmadı. Klasik.'); exitInterior(function(){ toast('Bu gece Kulüp Martı\'ya giremezsin.',3); },'Fedailer seni kapının önüne "nazikçe" bıraktı. Ceketin hâlâ içeride, ama gururun dışarıda.',1.6); } }
}
function clubPunch(n){ var S=INT.S; if(S.angry) return; if(n.staff){ S.angry=n; S.angryT=1; return; } n.dance=0; n.fighter=true; S.angry=n; S.angryT=0; S.thrown=false; npcSay(n,pick(['Sen ne yapıyorsun?!','Bana mı vurdun sen?!','Gel buraya!']),2.5); }
function separateFight(){ var F=INT.S.fight; if(Math.random()<0.65){ F.ph=9; F.t=0; F.a.going=false; npcSay(F.a,'Tamam abi, senin hatırına.',2.5); npcSay(F.b,'Kusura bakma kardeşim, gaza geldim.',2.5); repChange(districtAt(pl.x,pl.y),3); if(G.fame!==undefined) G.fame=min(100,(G.fame||0)+1); toast('Kavgayı ayırdın. Barmen Tolga sana bir ayran ısmarladı.',3); }
  else { npcSay(F.a,'Sen karışma!',2); pl.hp-=8; pl.hurt=0.3; sfx('punch'); toast('Ayırmaya çalışırken bir dirsek yedin.',2.5); } }
var DRINKS=[['Su',5,-0.12,'Akıllıca. Böbreklerin teşekkür ediyor.'],['Ayran',10,-0.05,'Kulüpte ayran isteyen ilk kişi değilsin. Üçüncüsün.'],['Bira',40,0.18,'Soğuk ve köpüklü.'],['Rakı (tek)',70,0.32,'Meze yok, sadece müzik. Cesur.'],['Boğaz Mavisi (kokteyl)',90,0.26,'Mavi ama neden mavi, kimse bilmiyor.'],['Shot turu (herkese)',250,0.4,'Bar bir anlığına seni çok sevdi.']];
function barMenu(){ var it=DRINKS.map(function(d){ return {t:d[0],price:d[1],d:d[2]>0?'Sarhoşluk +'+Math.round(d[2]*100):'Ayıltır',fn:function(){ drunk=clamp(drunk+d[2],0,1); m_flash('Tolga: '+d[3]); var nm=d[0].toLowerCase(); INT.p.drinkUntil=time+6; INT.p.drinkCol=nm.indexOf('bira')>=0?'#e8a020':nm.indexOf('rakı')>=0?'#eef2f4':nm.indexOf('kokteyl')>=0||nm.indexOf('mavi')>=0?'#2bb8ff':nm.indexOf('ayran')>=0?'#f6f6f0':nm.indexOf('shot')>=0?'#c8661a':'#cfe8f4'; INT.p.say=pick(['Şerefe!','Oh be...','Bu iyiymiş.','Tolga eline sağlık!']); INT.p.sayT=1.8; if(d[2]>0) pl.hp=min(100,pl.hp+2); if(d[0].indexOf('Shot')===0){ G.fame=min(100,(G.fame||0)+2); INT.S.npcs.forEach(function(n){ if(!n.staff&&dist(n.x,n.y,118,290)<200) npcSay(n,'Şerefe!',2); }); } if(drunk>0.85) m_flash('Tolga: "Abi bence sana su vereyim artık."'); }}; });
  openMenu({title:'Bar — Barmen Tolga',sub:drunk>0.6?'"Abi iyi misin? Gözlerin iki farklı yöne bakıyor."':'"Ne alırsın? Kokteyl menüsü yeni, fiyatlar eski değil."',items:it,col:'#00d2d3',rebuild:barMenu}); }
function djMenu(){ var opts=[['pop','Boğaz Pop','"Hit şarkılar geliyor!"'],['rap','Beton Rap','"Bas biraz daha!"'],['arabesk','Gönül FM','"Saat kaç ki? ...Peki, kader."'],['halk','Bozkır Radyo','"Halay mı? Kulüpte halay... Aslında neden olmasın."']];
  openMenu({title:'DJ Lodos',sub:'İstek parça ₺20 — "Tarkan isteyen olursa söyleyeyim, telifli."',col:'#a29bfe',items:opts.map(function(o){ return {t:o[1],price:20,closeAfter:true,dis:G.__radioForce===o[0],ptxt:G.__radioForce===o[0]?'Çalıyor':null,fn:function(){ G.__radioForce=o[0]; DEFS.kulup.music=o[0]; npcSay(INT.S.dj,o[2].replace(/"/g,''),3); }}; })}); }
function vipBottle(){ openMenu({title:'VIP Masası',sub:'Şişe ₺500 — masadakiler seninle konuşmaya başlar',col:'#d4af37',items:[{t:'Şişe aç',price:500,closeAfter:true,fn:function(){ drunk=clamp(drunk+0.2,0,1); G.fame=min(100,(G.fame||0)+4); var v=INT.S.npcs.filter(function(n){ return n.vipN; });
      v.forEach(function(n){ npcSay(n,'Şerefe!',2); }); setTimeout(function(){ if(!INT||!v[0]) return; npcSay(v[0],'Kumar mı? Kahvehane Yıldız\'ın arka kapısı... parola "'+IS.pass+'". Benden duymadın.',6); IS.passKnown=true; isave(); toast('Gizli kumarhane parolasını öğrendin: "'+IS.pass+'"',4); },2200);
      if(G.civilPost) civilPost('@gece_kusu','Kulüp Martı VIP\'de biri şişe açtı, maytaplar falan. Ertesi gün kira günü olmasın da.'); }},{t:'Vazgeç',closeAfter:true,fn:function(){}}]}); }
// ---- flört ----
function hearts(a){ var n=Math.round(a/20); return '♥'.repeat(n)+'♡'.repeat(5-n); }
function affAdd(n,v,line){ n.aff=clamp(n.aff+v,0,100); npcSay(n,line,3.2); n.bubCol=v>0?'#ffe3f1':'#e6e6e6'; floatAff(n,v); }
function floatAff(n,v){ n.affPop={v:v,t:1.2}; }
function dateMenu(n){ n.a=atan2(INT.p.y-n.y,INT.p.x-n.x); n.dance0=n.dance0||n.dance; n.dance=0; n.dateWith=true; var u=n.used, h=gameHour(), late=hourIn(23,6);
  function rep(k,base){ u[k]=(u[k]||0)+1; return u[k]>2?-4:base; }
  var it=[
    {t:'İltifat et',fn:function(){ var v=rep('iltifat',n.likes==='iltifat'?14:6); affAdd(n,v,v<0?'Bunu az önce de söyledin.':n.likes==='iltifat'?'Ay, teşekkür ederim! Sen de fena değilsin.':'Sağ ol... Klasik ama tatlı.'); m_flash('Sen: "'+pick(COMPL)+'"'); }},
    {t:'Espri yap',fn:function(){ var ok=n.likes==='espri'||Math.random()<0.5, v=rep('espri',ok?(n.likes==='espri'?14:5):-5); affAdd(n,v,v<0&&u.espri>2?'Bu espriyi de mi tekrar ediyorsun?':ok?'Hahaha! Gerçekten mi?':'Hmm... Anladım. Komik. Sanırım.'); m_flash('Sen: "'+pick(JOKES)+'"'); }},
    {t:'Ne iş yapıyorsun?',fn:function(){ var v=rep('sohbet',n.likes==='sohbet'?13:6), JN={esnaf:'Dükkanımız var, babamla çalışıyorum.',ogrenci:'Üniversitedeyim. Finaller yaklaşıyor, ben de buradayım.',memur:'Memurum. Pazartesi 08:30\'da masamda olmam lazım.',emekli:'Emekliyim! Ve hâlâ dans ediyorum.',isci:'Limanda çalışıyorum. Bu gece izinliyim.',turist:'Tatildeyim! Bu şehir çok güzel, ama yokuşlar...',sporcu:'Antrenörüm. Yarın 6\'da koşu var, kafam yerinde değil.',evden:'Evden çalışıyorum. Bugün ilk kez pijama çıkardım.'};
      affAdd(n,v,v<0?'Bunu sordun ya zaten?':(JN[n.job]||'Şöyle böyle işte.')); }},
    {t:'İçki ısmarla',price:60,dis:n.drinks>=3,ptxt:n.drinks>=3?'Yeter':null,fn:function(){ n.drinks++; affAdd(n,10,n.drinks>=3?'Bu son, yoksa yarın işe gidemem.':'Ooo, centilmence! Şerefe.'); }},
    {t:'Dansa davet et',fn:function(){ closeMenu(); affAdd(n,2,'Hadi bakalım, göster kendini!'); startDance(n); }},
    {t:'Cüzdanı göster',d:'Paranı anlat',fn:function(){ affAdd(n,n.pers==='geveze'?2:-10,n.pers==='geveze'?'Vay... Ama para her şey değil.':'Cüzdanını değil, kendini anlat bence.'); }},
    {t:'Numaranı alabilir miyim?',dis:n.aff<45||IS.dates[n.name],ptxt:IS.dates[n.name]?'Rehberde':(n.aff<45?'♥ 45':null),fn:function(){ IS.dates[n.name]={job:n.job,aff:n.aff}; isave(); affAdd(n,4,'Tamam, yaz bakalım. Ama mesajla "naber" yazma, sıkıcı.'); m_flash(n.name+' rehberine eklendi.'); }},
    {t:'Buradan çıkalım mı?',d:late?'Gece uzun...':'Önce biraz daha gece olsun',dis:n.aff<80||!late,ptxt:n.aff<80?'♥ 80':(!late?'23:00+':null),closeAfter:true,fn:function(){ goHome(n); }},
    {t:'Hoşça kal',closeAfter:true,fn:function(){ n.dateWith=false; n.dance=n.dance0||0; }}];
  openMenu({title:'Sohbet: '+n.name,sub:'Yakınlık '+hearts(n.aff)+' '+Math.round(n.aff)+'  •  '+(n.aff<20?'Seni yeni tanıyor':n.aff<50?'İlgileniyor':n.aff<80?'Senden hoşlanıyor':'Gözleri parlıyor'),col:'#ff7ab6',items:it,rebuild:function(){ dateMenu(n); },onClose:function(){ n.dateWith=false; if(!n.dance&&n.dance0) n.dance=n.dance0; }}); }
var NIGHT_LINES=['{n} ile taksiye bindiniz. Taksici aynayı ayarladı, radyoyu açtı ve hiçbir şey sormadı. Profesyonel.','Kapı kapandı. Kamera, kibarlığından, koridordaki saksıyı çekmeye başladı. Güzel saksıymış.','…ve gerisi sizde kalsın. Komşu teyze bile bir şey duymadı. Duymadı, değil mi?','Bu sahne sansürlendi. Yerine sekiz saatlik bir kedi videosu izlediniz. Kedi de mutluydu.'];
var MORNING=['Sabah 09:00. {n} not bırakmış: "Çay demliğin altında, simit poşette. Ararım 🙂"','Sabah 09:00. {n}: "Dans konusunu konuşmamız lazım. Ama yine de güzel geceydi."','Sabah 09:00. {n}\'den mesaj: "Anahtarını kapıda unutmuşsun, komşuya bıraktım. Teyze her şeyi sordu."'];
function goHome(n){ var nm=n.name; n.gone=true; IS.dates[nm]={job:n.job,aff:100}; IS.partner=nm; isave();
  exitInterior(function(){ var h=gameHour(); if(h>=9) dayCount++; clockMin=9*60; pl.hp=max(pl.hp,100); drunk=0; clubVip=false; toast(pick(MORNING).replace('{n}',nm),5); if(G.unlock) try{ unlock('ask'); }catch(e){}
    if(G.civilPost) civilPost('@'+nm.toLowerCase().replace(/[^a-zçğıöşü]/g,'')+'_'+rndi(10,99),'Dün gece Kulüp Martı\'da biriyle tanıştım. Detay yok, annem de takip ediyor 🙈'); },pick(NIGHT_LINES).replace('{n}',nm),3.6); }
// ---- dans ritim oyunu ----
var ARW=['←','↑','↓','→'];
function startDance(partner){ var bt=G.radioBeat?radioBeat():null, now0=bt?bt.now:performance.now()/1000, beat=bt?bt.beat:0.5, t0=bt?bt.t0:0;
  if(beat<0.35) beat*=2; if(beat>1) beat/=2;
  var k0=Math.ceil((now0-t0)/beat)+4, beats=[], last=-1; for(var i=0;i<16;i++){ var a; do{ a=floor(Math.random()*4); }while(a===last&&Math.random()<0.6); last=a; beats.push({t:t0+(k0+i)*beat,a:a,j:null}); }
  INT.p.dance=true; if(partner){ partner.going=false; partner.dance=1.5; partner.x=INT.p.x+18; partner.y=INT.p.y; }
  var D={beats:beats,beat:beat,score:0,combo:0,best:0,fx:[],partner:partner,done:false,title:bt?bt.title:null};
  function clk(){ var b2=G.radioBeat?radioBeat():null; return b2?b2.now:performance.now()/1000; }
  function hit(a){ if(D.done) return; var t=clk(), best=null, bd=0.3; D.beats.forEach(function(b){ if(b.j===null&&abs(b.t-t)<bd){ bd=abs(b.t-t); best=b; } }); if(!best){ D.fx.push({s:'Erken!',c:'#aaa',t:0.6}); D.combo=0; return; }
    if(best.a!==a){ best.j=0; D.combo=0; D.fx.push({s:'Yanlış adım',c:'#ff6b6b',t:0.8}); return; }
    var g=bd<0.075?3:bd<0.15?2:1; best.j=g; D.score+=g; D.combo++; D.best=max(D.best,D.combo); D.fx.push({s:g===3?'MÜKEMMEL':g===2?'İYİ':'İDARE EDER',c:g===3?'#ffd23f':g===2?'#7CFC7C':'#9fd8ff',t:0.7}); }
  openOV({close:function(){ INT&&(INT.p.dance=false); closeOV(); },key:function(k){ var m={ArrowLeft:0,ArrowUp:1,ArrowDown:2,ArrowRight:3}; if(k in m) hit(m[k]); },
    upd:function(dt){ var t=clk(); D.fx.forEach(function(f){ f.t-=dt; }); D.fx=D.fx.filter(function(f){ return f.t>0; });
      D.beats.forEach(function(b){ if(b.j===null&&t>b.t+0.26){ b.j=0; D.combo=0; D.fx.push({s:'Kaçtı',c:'#ff6b6b',t:0.6}); } });
      if(!D.done&&t>D.beats[15].t+0.5){ D.done=true; finishDance(D); } },
    draw:function(){ var t=clk(); ctx.fillStyle='rgba(10,0,20,.45)'; ctx.fillRect(0,0,W,H);
      var ty=H*0.3, tx0=W*0.2, len=W*0.62; ctx.fillStyle='rgba(20,10,35,.85)'; rr(ctx,tx0-40,ty-38,len+80,76,38); ctx.fill();
      var pulse=1-((t-D.beats[0].t)/D.beat%1+1)%1; ctx.strokeStyle='rgba(255,255,255,'+(0.4+0.5*pulse)+')'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(tx0,ty,28+pulse*5,0,TAU); ctx.stroke();
      D.beats.forEach(function(b){ var u=(b.t-t)/(D.beat*4); if(u<-0.15||u>1.05) return; var x=tx0+u*len, col=b.j===null?['#ff5fc8','#00d2d3','#ffd23f','#7CFC7C'][b.a]:(b.j>0?'rgba(255,255,255,.25)':'rgba(255,80,80,.5)');
        ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,ty,22,0,TAU); ctx.fill(); label(ARW[b.a],x,ty+1,24,'#111'); });
      label(D.title?'♪ '+D.title:'♪ DJ Lodos',W/2,ty-54,12,'#e9d7ff','center','');
      var start=D.beats[0].t-t; if(start>0) label(start>D.beat*3?'Hazır...':Math.ceil(start/D.beat)+'',W/2,ty+60,26,'#fff');
      label('Puan '+D.score+'   Kombo '+D.combo,W/2,ty+60+(start>0?30:0),15,'#ffd6f5');
      D.fx.forEach(function(f,i){ ctx.globalAlpha=clamp(f.t*2,0,1); label(f.s,tx0,ty-48-i*16,15,f.c); ctx.globalAlpha=1; });
      var bw=min(110,W*0.13), bh=min(78,H*0.2), gap=10, x0=W/2-(bw*4+gap*3)/2, by=H-bh-14;
      for(var i=0;i<4;i++) ovBtn(x0+i*(bw+gap),by,bw,bh,ARW[i],['#c2307f','#0f9fa0','#c9a31f','#3fa34d'][i],(function(a){ return function(){ hit(a); }; })(i));
      ovBtn(W-insR-110,12,96,32,'Bırak','#3a3f55',function(){ OV.close(); }); }}); }
function finishDance(D){ var pct=D.score/48; INT.p.dance=false; closeOV(); var S=INT.S;
  var msg=pct>0.8?'Pist yandı! Herkes sana bakıyor.':pct>0.55?'Fena değil! Birkaç kişi alkışladı.':pct>0.3?'İdare eder. En azından kimseye basmadın.':'Biraz... yaratıcı bir danstı. DJ bile güldü.';
  toast(msg+' (Puan '+D.score+'/48)',3.2); IS.danceBest=max(IS.danceBest,D.score); isave();
  if(pct>0.75){ rs('cheer'); G.fame=min(100,(G.fame||0)+3); S.npcs.forEach(function(n){ if(n.dance&&Math.random()<.4) npcSay(n,pick(['Helal!','Vay be!','Öğret bize!']),2); }); if(G.civilPost) civilPost('@kulupmarti','Biri az önce dans pistini yaktı 🔥 DJ Lodos bile kulaklığı çıkardı.'); }
  if(D.partner&&!D.partner.gone){ var n=D.partner, v=Math.round(pct*28)-4; affAdd(n,v,v>15?'Vay! Nerede öğrendin bunu?':v>5?'Eğlenceliydi!':'Ayağıma iki kez bastın ama... sevimliydi.'); n.dateWith=false; n.dance=n.dance0||1; } }
function clubDraw(S){ var bt=S.beat||{k:0,ph:0}, pulse=1-bt.ph, k=bt.k, df=S.df, i, j;
  // zemin
  ctx.fillStyle='#140b1f'; ctx.fillRect(0,0,S.w,S.h); ctx.strokeStyle='rgba(255,255,255,.025)'; ctx.lineWidth=1; for(i=-S.h;i<S.w;i+=22){ ctx.beginPath(); ctx.moveTo(i,0); ctx.lineTo(i+S.h,S.h); ctx.stroke(); }
  // dans pisti
  var ts=38, nx=floor(df.w/ts), ny=floor(df.h/ts), ox=df.x+(df.w-nx*ts)/2, oy=df.y+(df.h-ny*ts)/2;
  for(j=0;j<ny;j++) for(i=0;i<nx;i++){ var hue=(i*37+j*23+k*48)%360, on=((i+j+k)%3===0); ctx.fillStyle='hsl('+hue+',80%,'+(on?18+28*pulse:10+6*pulse)+'%)'; ctx.fillRect(ox+i*ts+1,oy+j*ts+1,ts-2,ts-2); }
  ctx.strokeStyle='rgba(255,255,255,.15)'; ctx.lineWidth=2; ctx.strokeRect(ox,oy,nx*ts,ny*ts);
  // duvarlar
  ctx.fillStyle='#24152f'; ctx.fillRect(0,0,S.w,S.pad); ctx.fillRect(0,S.h-S.pad,S.w,S.pad); ctx.fillRect(0,0,S.pad,S.h); ctx.fillRect(S.w-S.pad,0,S.pad,S.h);
  ctx.fillStyle='#3a2450'; ctx.fillRect(S.pad,S.pad,S.w-2*S.pad,3); ctx.fillStyle='#0a0510'; ctx.fillRect(440,S.h-S.pad,80,S.pad); label('ÇIKIŞ',480,S.h-9,9,'#5dff8f');
  // bar
  ctx.fillStyle='#1b1022'; ctx.fillRect(S.pad,120,52,360); for(i=0;i<18;i++){ var by=132+i*19; ctx.fillStyle=['#2ecc71','#e67e22','#f1c40f','#9b59b6','#ecf0f1','#e74c3c'][i%6]; ctx.fillRect(S.pad+4,by,6,12); ctx.fillRect(S.pad+14,by+4,5,10); }
  box(70,130,36,330,'#3b2314','rgba(255,220,180,.18)'); ctx.fillStyle='rgba(255,255,255,.35)'; for(i=0;i<6;i++){ ctx.beginPath(); ctx.arc(88,160+i*55,3.2,0,TAU); ctx.fill(); }
  for(i=0;i<6;i++){ circ(124,160+i*55,8,'#2d2d35'); circ(124,160+i*55,5,'#7a1f4f'); }
  // DJ kabini & hoparlörler
  box(390,18,180,64,'#15151c','rgba(160,120,255,.25)'); for(i=0;i<16;i++){ var hh=6+abs(sin(time*6+i))*14*pulse+4; ctx.fillStyle='hsl('+(260+i*8)+',90%,60%)'; ctx.fillRect(398+i*10.5,78-hh,7,hh); }
  [[430,44],[530,44]].forEach(function(q){ circ(q[0],q[1],17,'#0c0c0c'); circ(q[0],q[1],15,'#26262e'); ctx.strokeStyle='#bbb'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(q[0],q[1]); ctx.lineTo(q[0]+cos(time*8)*13,q[1]+sin(time*8)*13); ctx.stroke(); circ(q[0],q[1],3,'#ff5fc8'); });
  ctx.fillStyle='#bfc6d6'; ctx.fillRect(468,26,24,15); ctx.fillStyle='#ff5fc8'; ctx.fillRect(470,28,20,11);
  [[330,18],[582,18]].forEach(function(q){ box(q[0],q[1],48,58,'#111','rgba(255,255,255,.08)'); circ(q[0]+24,q[1]+19,9+pulse*2,'#333'); circ(q[0]+24,q[1]+19,4,'#666'); circ(q[0]+24,q[1]+43,6+pulse*1.5,'#333'); });
  // VIP
  ctx.fillStyle='rgba(212,175,55,.06)'; ctx.fillRect(706,S.pad,S.w-706-S.pad,226); rbox(880,40,44,170,10,'#8a6d1f'); rbox(884,44,36,162,8,'#b8932d'); rbox(730,28,140,30,10,'#8a6d1f'); rbox(734,32,132,22,8,'#b8932d');
  rbox(790,110,60,40,8,'#111'); circ(808,130,9,'#c0c4cc'); circ(808,130,6,'#e8f2ff'); ctx.fillStyle='#0f5132'; ctx.fillRect(806,121,4,12); circ(832,126,3,'#ffd23f'); circ(838,136,3,'#ffd23f');
  ctx.strokeStyle='#b0122f'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(703,22); ctx.quadraticCurveTo(709,135,703,247); ctx.moveTo(703,247); ctx.quadraticCurveTo(745,253,790,247); ctx.moveTo(850,247); ctx.quadraticCurveTo(895,253,940,247); if(!clubVip){ ctx.moveTo(790,247); ctx.quadraticCurveTo(820,256,850,247); } ctx.stroke();
  [[703,22],[703,135],[703,247],[790,247],[850,247],[940,247]].forEach(function(q){ circ(q[0],q[1],5,'#d4af37'); circ(q[0],q[1],2.5,'#fff3c4'); });
  // salon
  [[880,320],[880,460]].forEach(function(q){ rbox(q[0],q[1],44,110,10,'#3d1f5c'); rbox(q[0]+4,q[1]+4,36,102,8,'#5b2d86'); });
  [[833,373],[833,513]].forEach(function(q){ circ(q[0],q[1],24,'#1c1c24'); circ(q[0],q[1],21,'#2c2c38'); circ(q[0],q[1]-5,3,'#ffcf7a'); });
  box(200,572,120,28,'#2b1d33'); label('VESTİYER',260,586,8,'#d6c3ff'); rbox(30,560,60,40,4,'#1c1424'); label('WC',60,580,11,'#9fd8ff');
  // ayna küre
  // NPC & oyuncu
  var L=S.npcs.slice().sort(function(a,b){ return a.y-b.y; }); var drawn=false; for(i=0;i<L.length;i++){ if(!drawn&&L[i].y>INT.p.y){ drawPl(); drawn=true; } drawNpc(L[i]); if(L[i].single&&dist(L[i].x,L[i].y,INT.p.x,INT.p.y)<140){ heart(L[i].x,L[i].y-17,3.4,L[i].aff>=80?'#ff3d8b':'rgba(255,120,190,.85)'); } if(L[i].affPop){ var ap=L[i].affPop; ap.t-=1/60; if(ap.t<=0) L[i].affPop=null; else { ctx.globalAlpha=clamp(ap.t,0,1); label((ap.v>0?'+':'')+ap.v+' ♥',L[i].x,L[i].y-30-(1.2-ap.t)*20,11,ap.v>0?'#ff7ab6':'#bbb'); ctx.globalAlpha=1; } } } if(!drawn) drawPl();
  // ışık: karartma + katkılı parıltılar
  ctx.fillStyle='rgba(4,0,14,.42)'; ctx.fillRect(0,0,S.w,S.h); ctx.globalCompositeOperation='lighter';
  glow(480,290,260,'hsla('+((k*48)%360)+',90%,55%,1)',0.18+0.12*pulse); glow(44,300,110,'rgba(0,210,211,1)',0.35); glow(480,50,120,'rgba(162,155,254,1)',0.3+0.2*pulse);
  glow(820,130,130,'rgba(212,175,55,1)',0.22); [[833,368],[833,508]].forEach(function(q){ glow(q[0],q[1],40,'rgba(255,190,90,1)',0.35+0.05*sin(time*9)); });
  var srcs=[[400,80],[560,80],[330,48],[630,48]]; for(i=0;i<4;i++){ var ang=PI/2+sin(time*(0.7+i*0.23)+i*1.7)*0.9, sx=srcs[i][0], sy=srcs[i][1], L2=520, wdt=0.12, col=['255,60,200','0,220,255','255,220,60','120,255,120'][i];
    var gr=ctx.createLinearGradient(sx,sy,sx+cos(ang)*L2,sy+sin(ang)*L2); gr.addColorStop(0,'rgba('+col+',0.28)'); gr.addColorStop(1,'rgba('+col+',0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(sx+cos(ang-wdt)*L2,sy+sin(ang-wdt)*L2); ctx.lineTo(sx+cos(ang+wdt)*L2,sy+sin(ang+wdt)*L2); ctx.closePath(); ctx.fill(); }
  for(i=0;i<14;i++){ var a2=time*0.6+i*TAU/14, rr2=60+(i%3)*55; glow(480+cos(a2)*rr2*1.3,290+sin(a2)*rr2*0.8,9,'rgba(255,255,255,1)',0.5); }
  ctx.globalCompositeOperation='source-over';
  circ(480,290,12,'#9aa3ad'); for(i=0;i<10;i++){ ctx.fillStyle=(floor(time*8)+i)%3?'#e8eef8':'#6c7480'; ctx.fillRect(472+(i%4)*4,282+floor(i/4)*5,3.5,4); }
  neon('KULÜP MARTI',S.w/2,108,18,'#ff5fc8'); neon('BAR',44,112,12,'#00d2d3'); neon('VIP',825,290-30+0*pulse,12,'#d4af37');
  if(k%16===0&&pulse>0.85){ ctx.fillStyle='rgba(255,255,255,.07)'; ctx.fillRect(0,0,S.w,S.h); } }
DEFS.kulup={id:'kulup',name:'Kulüp Martı',icon:'🍸',col:'#ff5fc8',glow:'rgba(255,80,200,1)',music:'pop',
  isOpen:function(){ return hourIn(20,5); }, doorLabel:function(){ return this.isOpen()?'Kulüp Martı':'Kulüp (20:00)'; }, doorTry:clubDoor, build:buildClub,
  onEnter:function(){ if(!clubVip) clubVip=false; }, onExit:function(){ clubVip=false; },
  drawDoor:function(Dd,open){ if(open){ var o=DEFS.kulup._bz||(DEFS.kulup._bz=[mkNpc({col:'#151515',pants:'#111',style:'bald',width:1.3}),mkNpc({col:'#151515',pants:'#111',style:'bald',width:1.3})]);
      o[0].x=Dd.x-22; o[0].y=Dd.y+4; o[1].x=Dd.x+22; o[1].y=Dd.y+4; o.forEach(function(p){ p.a=atan2(pl.y-p.y,pl.x-p.x); p.state='idle'; drawPed(p); }); neon('KULÜP MARTI',Dd.x,Dd.y-44,11,'#ff5fc8'); } } };

// =====================================================================
// KAHVEHANE YILDIZ & KUMARHANE
// =====================================================================
function nightId(){ return floor(gday()-0.25); }
function kahveDoor(){ var D=DEFS.kahve; if(!D.isOpen()){ toast('Kahvehane Yıldız kapalı. Kapıda not: "Sabah 7\'de açarız. Çay ocağı da uyuyor."',3); return; } enterInterior('kahve'); }
var TEA=[['Çay',3,5,'Rıfat: "Tavşan kanı, tam kıvamında."'],['Oralet',4,4,'Rıfat: "Portakallı mı, elmalı mı? Elmalı bitti, portakallı."'],['Türk kahvesi',15,6,'Rıfat: "Fincanı kapat, Necmi Amca falına bakar. Hep aynı şeyi söyler: yolculuk var."'],['Gazoz',6,4,'Rıfat: "Buz gibi."']];
function teaMenu(){ var it=TEA.map(function(d){ return {t:d[0],price:d[1],d:'+'+d[2]+' can',fn:function(){ pl.hp=min(100,pl.hp+d[2]); drunk=max(0,drunk-0.08); m_flash(d[3]); }}; });
  it.push({t:'Necmi Amca\'ya çay ısmarla',price:3,d:'Masadakiler bunu unutmaz',fn:function(){ IS.teaNecmi++; isave(); npcSay(INT.S.necmi,IS.teaNecmi>=2?'Eksik olma evlat. Gel bir otur, konuşalım.':'Sağ ol evlat, Allah razı olsun.',3); }});
  openMenu({title:'Çay Ocağı — Çaycı Rıfat',sub:'"Masaya mı getireyim, buradan mı alırsın?"',items:it,col:'#e67e22',rebuild:teaMenu}); }
function necmiMenu(){ var n=INT.S.necmi; var knows=IS.passKnown;
  openMenu({title:'Tavlacı Necmi Amca',sub:'"Kırk yıldır bu masadayım. Masa benden yaşlı değil, ben masadan yaşlıyım."',col:'#c8a24a',items:[
    {t:'Tavla oyna (₺10)',closeAfter:true,fn:function(){ startTavla('Necmi Amca',10,true); }},{t:'Tavla oyna (₺25)',closeAfter:true,fn:function(){ startTavla('Necmi Amca',25,true); }},{t:'Tavla oyna (₺50)',closeAfter:true,fn:function(){ startTavla('Necmi Amca',50,true); }},
    {t:'Sohbet et',closeAfter:true,fn:function(){ if(knows) npcSay(n,'Parolayı biliyorsun zaten. Arka kapıdan girersen kaybedeceğin parayı önceden say.',4.5);
      else if(IS.teaNecmi>=2||IS.beatNecmi){ IS.passKnown=true; isave(); npcSay(n,'Arka oda mı? Remzi\'ye "'+IS.pass+'" de. Ben söylemedim, sen de duymadın.',6); toast('Kumarhane parolası: "'+IS.pass+'"',4); }
      else npcSay(n,pick(['Bu kahvehanenin arkasında depo var. Domates deposu. Gece de domates gelir...','Gençler hep acele eder. Bir çay ısmarla, sonra konuşuruz.','Tavlada yenersen sana bir sır veririm. Yenemezsin ama.']),4.5); }}]}); }
function remziMenu(){ var r=INT.S.remzi;
  if(gday()<IS.banKum){ npcSay(r,'Patron Vedat seni bu gece istemiyor. Çay iç, evine git.',3.5); return; }
  if(!hourIn(20,6)){ npcSay(r,'Burası depo. Domates var. Akşam sekizden sonra domates daha... taze olur.',3.5); return; }
  if(IS.passTry===nightId()&&!IS.passOk){ npcSay(r,'Bu gece bir parola daha dinlemem. Yarın gel.',3); return; }
  if(floor(heat)>=1){ npcSay(r,'Peşinde polis var. Şimdi olmaz, domatesler korkar.',3); return; }
  var opts=PASSES.filter(function(p){ return p!==IS.pass; }).slice(0,3).concat([IS.pass]).sort(function(){ return Math.random()-0.5; });
  openMenu({title:'Arka Kapı — Kapıcı Remzi',sub:IS.passKnown?'"Parola?"  (Bildiğin parola: '+IS.pass+')':'"Parola? Bilmiyorsan burası depo."',col:'#8e44ad',items:opts.map(function(p){ return {t:'"'+p+'"',closeAfter:true,fn:function(){ if(p===IS.pass){ IS.passKnown=true; IS.passOk=true; isave(); npcSay(r,'Geç. Merdivenler kaygan, şans da.',2.5); gate18(function(){ switchInterior('kumar'); }); } else { IS.passTry=nightId(); IS.passOk=false; isave(); npcSay(r,'Yanlış. Domates ister misin? Bu gece başka parola yok.',3.5); } }}; }).concat([{t:'Parolayı bilmiyorum',closeAfter:true,fn:function(){ npcSay(r,'O zaman burası depo. Necmi Amca\'ya selam söyle.',3); }}])}); }
function buildKahve(){ var S={w:760,h:520,pad:16,npcs:[],solids:[],acts:[],zoom:1.08,spawn:{x:70,y:470},back:{x:700,y:80}}, i;
  S.tables=[[250,170],[420,170],[590,170],[250,340],[420,340],[590,340]];
  S.solids.push({x:16,y:16,w:180,h:46}); S.tables.forEach(function(t){ S.solids.push({x:t[0]-26,y:t[1]-26,w:52,h:52}); });
  S.exit={x:60,y:494,label:'Dışarı çık',fn:function(){ exitInterior(); }};
  S.rifat=mkNpc({name:'Çaycı Rıfat',x:110,y:80,col:'#fff',pants:'#222',style:'short',face:PI/2,staff:true});
  S.necmi=mkNpc({name:'Necmi Amca',x:590,y:378,col:'#6d5a43',style:'kasket',age:'yasli',hair:'#d9d9d9',face:-PI/2,sit:true,staff:true});
  S.cevdet=mkNpc({name:'Emekli Cevdet',x:250,y:302,col:'#4a6274',style:'bald',age:'yasli',hair:'#cfcfcf',face:PI/2,sit:true,staff:true});
  S.remzi=mkNpc({name:'Kapıcı Remzi',x:705,y:62,col:'#222',style:'bald',width:1.3,face:PI/2,staff:true});
  S.npcs.push(S.rifat,S.necmi,S.cevdet,S.remzi);
  S.tables.forEach(function(t,j){ if(j===3||j===5) return; var seats=[[0,-40,PI/2],[40,0,PI],[0,40,-PI/2],[-40,0,0]]; seats.forEach(function(s,q){ if(Math.random()<0.75) S.npcs.push(mkNpc({x:t[0]+s[0],y:t[1]+s[1],face:s[2],sit:true,male:true,style:pick(['kasket','bald','short','short']),age:Math.random()<.6?'yasli':'orta',col:pick(['#6d5a43','#4a6274','#7f8c8d','#2c3e50','#8e6e53']),fan:Math.random()<0.5?'h':'a'})); }); });
  S.npcs.forEach(function(n){ if(n.age==='yasli'&&!n.staff) n.hair=pick(['#d9d9d9','#9a9a9a']); });
  S.acts.push({label:'Çay ocağı',x:110,y:84,r:50,pri:3,fn:teaMenu});
  S.acts.push({label:'Pişti: Cevdet',x:250,y:388,r:40,pri:4,fn:function(){ openMenu({title:'Pişti — Emekli Cevdet',sub:'"Kartları ben karıştırırım. Hile yok, sadece tecrübe var."',col:'#16a085',items:[20,50,100].map(function(b){ return {t:'₺'+b+'\'ine oyna',closeAfter:true,fn:function(){ startPisti(b); }}; })}); }});
  S.acts.push({label:'Tavla: Necmi Amca',x:590,y:410,r:42,pri:4,fn:necmiMenu});
  S.acts.push({label:'Maç bahsi (TV)',x:625,y:60,r:60,pri:3,fn:betMenu});
  S.acts.push({label:'Arka kapı',x:705,y:90,r:40,pri:5,fn:remziMenu});
  S.acts.push({label:'Okey masasını izle',x:420,y:210,r:44,pri:2,fn:function(){ toast(pick(['"Okey!" diye bağırdı biri. Kimse inanmadı, taşları tek tek saydılar.','Masadakiler 20 dakikadır aynı taşı bekliyor. Gergin bir sessizlik var.','"Bu taşı atan yandı" dedi Hüsnü Amca. Taşı kendisi attı.']),3.4); }});
  S.update=function(dt){ var R=S.rifat; if(!R.going&&Math.random()<dt*0.08){ var t=pick(S.tables); npcGo(R,t[0]+rnd(-30,30),t[1]+44,45); R.onArrive=function(q){ npcSay(q,pick(['Çaylar geldi!','Taze demlendi!','Şekerler masada.']),2); setTimeout(function(){ if(INT&&INT.S===S) { npcGo(q,110,80,45); q.onArrive=function(z){ z.face=PI/2; }; } },1500); }; }
    S.npcs.forEach(function(n){ if(n.sit&&!n.staff&&!n.say&&Math.random()<dt*0.012) npcSay(n,pick(['Hadi be, at şu taşı!','Bu sene şampiyon biziz.','Rıfat, iki çay!','Okey benden sorulur.','Hakem yine kör.','Emekli maaşı ne zaman yatıyor?']),2.6); }); };
  S.draw=kahveDraw; S.sub=function(){ return matchLine(); };
  return S; }
function kahveDraw(S){ var i;
  ctx.fillStyle='#6b4a2e'; ctx.fillRect(0,0,S.w,S.h); for(i=0;i<S.h;i+=18){ ctx.fillStyle=(i/18)%2?'#644429':'#71502f'; ctx.fillRect(0,i,S.w,17); ctx.fillStyle='rgba(0,0,0,.12)'; for(var j=(i/18%2)*60;j<S.w;j+=120) ctx.fillRect(j,i,2,17); }
  ctx.fillStyle='#d8cdb5'; ctx.fillRect(0,0,S.w,S.pad); ctx.fillRect(0,0,S.pad,S.h); ctx.fillRect(S.w-S.pad,0,S.pad,S.h); ctx.fillRect(0,S.h-S.pad,S.w,S.pad); ctx.fillStyle='#9c8f75'; ctx.fillRect(S.pad,S.pad,S.w-2*S.pad,3);
  ctx.fillStyle='#3b2a1a'; ctx.fillRect(28,S.h-S.pad,64,S.pad);
  // çay ocağı
  box(16,16,180,46,'#7a5a3a','rgba(255,230,190,.2)'); circ(60,38,14,'#c9ccd1'); circ(60,38,10,'#e6e9ee'); circ(60,30,4,'#b23b2a'); for(i=0;i<8;i++){ circ(96+i*11,46,3.5,'rgba(190,40,20,.85)'); circ(96+i*11,46,1.6,'rgba(255,255,255,.6)'); }
  for(i=0;i<4;i++){ var sy=(time*18+i*12)%40; ctx.globalAlpha=0.25*(1-sy/40); circ(60+sin(time*2+i)*4,22-sy,5+sy*0.15,'#fff'); ctx.globalAlpha=1; }
  // TV
  rbox(560,18,130,16,3,'#111'); var mt=MT; ctx.fillStyle='#2f8f3a'; ctx.fillRect(564,20,122,12); ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=0.7; ctx.strokeRect(566,21,118,10); ctx.beginPath(); ctx.moveTo(625,21); ctx.lineTo(625,31); ctx.stroke();
  if(mt&&mt.st==='live'){ for(i=0;i<8;i++){ circ(570+((time*15+i*29)%112),23+((i*7+time*5)%8),1.2,i%2?'#ff4040':'#fff'); } }
  label(mt?(mt.st==='pre'?'Maç '+hm(mt.kick):mt.hs+' - '+mt.as):'—',625,44,10,'#fff');
  // masalar
  S.tables.forEach(function(t,j){ var sp=[[0,-40],[40,0],[0,40],[-40,0]]; sp.forEach(function(s){ circ(t[0]+s[0],t[1]+s[1],10,'#3b2a1a'); circ(t[0]+s[0],t[1]+s[1],7.5,'#8a6438'); });
    box(t[0]-26,t[1]-26,52,52,j===5?'#5a3b20':'#2f6b3c','rgba(255,255,255,.1)');
    if(j===5){ ctx.fillStyle='#d9b77e'; ctx.fillRect(t[0]-20,t[1]-14,40,28); ctx.fillStyle='#7a4a24'; ctx.fillRect(t[0]-1,t[1]-14,2,28); for(var q=0;q<6;q++){ ctx.fillStyle=q%2?'#a33':'#333'; ctx.beginPath(); ctx.moveTo(t[0]-19+q*3.2,t[1]-14); ctx.lineTo(t[0]-17.4+q*3.2,t[1]-4); ctx.lineTo(t[0]-15.8+q*3.2,t[1]-14); ctx.fill(); } circ(t[0]+8,t[1]+4,2.6,'#fff'); circ(t[0]+12,t[1]+2,2.6,'#222'); }
    else if(j===3){ for(q=0;q<5;q++){ rbox(t[0]-16+q*6,t[1]-6,8,12,1.5,'#fff'); ctx.fillStyle=['#c0392b','#2980b9','#111','#e67e22','#c0392b'][q]; ctx.fillRect(t[0]-13+q*6,t[1]-2,2,4); } }
    else { for(q=0;q<4;q++){ var ang=q*PI/2; ctx.save(); ctx.translate(t[0]+cos(ang)*17,t[1]+sin(ang)*17); ctx.rotate(ang+PI/2); ctx.fillStyle='#c79a5b'; ctx.fillRect(-12,-3,24,6); ctx.fillStyle='#f5f0e0'; for(var z=0;z<5;z++) ctx.fillRect(-11+z*4.6,-2.4,3.6,4.8); ctx.restore(); } }
    circ(t[0]+14,t[1]-14,3,'rgba(190,40,20,.9)'); });
  // duvar süsleri
  ctx.fillStyle='#c0392b'; ctx.fillRect(250,18,80,8); ctx.fillStyle='#fff'; for(i=0;i<5;i++) ctx.fillRect(258+i*16,18,8,8); label('BOĞAZSPOR',290,32,7,'#fff');
  circ(420,24,9,'#fff'); ctx.strokeStyle='#222'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(420,24); ctx.lineTo(420+cos(clockMin/720*TAU-PI/2)*5,24+sin(clockMin/720*TAU-PI/2)*5); ctx.moveTo(420,24); ctx.lineTo(420+cos(clockMin/60*TAU-PI/2)*7,24+sin(clockMin/60*TAU-PI/2)*7); ctx.stroke();
  rbox(688,22,40,52,3,'#4a2f1c'); label('PERSONEL',708,32,6,'#ffd166'); circ(722,50,2,'#d4af37');
  var L=S.npcs.slice().sort(function(a,b){ return a.y-b.y; }), dn=false; for(i=0;i<L.length;i++){ if(!dn&&L[i].y>INT.p.y){ drawPl(); dn=true; } drawNpc(L[i]); } if(!dn) drawPl();
  // vantilatör & ışık
  ctx.save(); ctx.translate(420,255); ctx.rotate(time*5); ctx.fillStyle='rgba(60,45,30,.55)'; for(i=0;i<3;i++){ ctx.rotate(TAU/3); ctx.fillRect(0,-5,46,10); } ctx.restore(); circ(420,255,7,'#3a2a1a');
  ctx.fillStyle='rgba(30,15,0,'+(0.12+0.2*(G.nightK||0))+')'; ctx.fillRect(0,0,S.w,S.h); ctx.globalCompositeOperation='lighter';
  S.tables.forEach(function(t){ glow(t[0],t[1],110,'rgba(255,190,110,1)',0.2); }); glow(625,30,70,'rgba(120,255,140,1)',0.18); glow(60,38,60,'rgba(255,150,80,1)',0.25);
  ctx.globalCompositeOperation='source-over'; neon('KAHVEHANE YILDIZ',140,S.h-34,13,'#ffb347'); }
DEFS.kahve={id:'kahve',name:'Kahvehane Yıldız',icon:'☕',col:'#ffb347',glow:'rgba(255,170,80,1)',music:'cay',
  isOpen:function(){ return hourIn(7,3); }, doorLabel:function(){ return this.isOpen()?'Kahvehane Yıldız':'Kahvehane (07:00)'; }, doorTry:kahveDoor, build:buildKahve };

// ---------------- kumarhane ----------------
function buildKumar(){ var S={w:900,h:600,pad:16,npcs:[],solids:[],acts:[],zoom:1,spawn:{x:80,y:540}};
  S.solids.push({x:150,y:110,w:150,h:70},{x:380,y:150,w:180,h:100},{x:370,y:420,w:100,h:60},{x:680,y:528,w:170,h:24});
  for(var i=0;i<5;i++) S.solids.push({x:836,y:110+i*80,w:48,h:56});
  S.exit={x:60,y:574,label:'Merdiven: kahvehaneye',fn:function(){ switchInterior('kahve','back'); }};
  S.dealer=mkNpc({name:'Krupiye Nur',x:225,y:96,col:'#111',pants:'#111',male:false,style:'bun',face:PI/2,staff:true});
  S.croup=mkNpc({name:'Krupiye Sinan',x:470,y:136,col:'#111',pants:'#111',style:'short',face:PI/2,staff:true});
  S.selim=mkNpc({name:'Zarcı Selim',x:420,y:410,col:'#5a1e1e',style:'short',face:PI/2,sit:true,staff:true});
  S.kadir=mkNpc({name:'Tefeci Kadir',x:765,y:566,col:'#3b3b3b',style:'bald',width:1.35,face:-PI/2,staff:true});
  S.vedat=mkNpc({name:'Patron Vedat',x:800,y:40,col:'#e8e2d0',pants:'#e8e2d0',style:'short',hair:'#9a9a9a',face:PI/2,staff:true,width:1.2});
  S.guard=mkNpc({name:'Koruma',x:760,y:44,col:'#111',style:'bald',width:1.3,face:PI/2,staff:true});
  S.npcs.push(S.dealer,S.croup,S.selim,S.kadir,S.vedat,S.guard);
  [[175,195,-PI/2],[225,200,-PI/2],[275,195,-PI/2],[400,268,-PI/2],[520,268,-PI/2],[810,140,0],[810,300,0]].forEach(function(q){ S.npcs.push(mkNpc({x:q[0],y:q[1],face:q[2],sit:true,col:pick(['#2c3e50','#7f8c8d','#5a1e1e','#111','#4a6274']),style:pick(['short','bald','kasket','long'])})); });
  S.acts.push({label:'Blackjack',x:225,y:200,r:46,pri:4,fn:function(){ startBJ(); }});
  S.acts.push({label:'Rulet',x:470,y:268,r:52,pri:4,fn:function(){ startRoulette(); }});
  S.acts.push({label:'Slot makinesi',r:40,pri:4,at:function(){ return {x:812,y:clamp(INT.p.y,138,458)}; },fn:function(){ startSlots(); }});
  S.acts.push({label:'Tavla: Zarcı Selim',x:420,y:500,r:44,pri:4,fn:function(){ openMenu({title:'Zarcı Selim',sub:'"Zarlar benim ama şans herkesin. Katlarsan katlarım."',col:'#c0392b',items:[50,100,250,500].map(function(b){ return {t:'₺'+b+' masası',closeAfter:true,fn:function(){ startTavla('Zarcı Selim',b,false); }}; })}); }});
  S.acts.push({label:'Tefeci Kadir',x:765,y:510,r:46,pri:4,fn:loanMenu});
  S.acts.push({label:'Patronun odası',x:780,y:70,r:44,pri:3,fn:function(){ npcSay(S.guard,'Patron meşgul. Randevu? Burada randevu yok.',3); }});
  S.update=function(dt){ S.npcs.forEach(function(n){ if(n.sit&&!n.staff&&!n.say&&Math.random()<dt*0.01) npcSay(n,pick(['Bir el daha, son el.','Kırmızı geldi yine!','Karım kahvehanede sanıyor.','Bu masa uğursuz.','Kasa her zaman kazanır derler. Kasa kim?']),2.6); }); };
  S.draw=kumarDraw; S.sub=function(){ return 'Bu gece: '+(IS.kumDay===nightId()?(IS.kumNet>=0?'+':'')+fmtMoney(IS.kumNet).replace('₺-','-₺'):'₺0'); };
  return S; }
function kumarDraw(S){ var i;
  ctx.fillStyle='#3a0d12'; ctx.fillRect(0,0,S.w,S.h); for(var y=0;y<S.h;y+=30) for(var x=(y/30%2)*15;x<S.w;x+=30){ ctx.fillStyle='rgba(212,175,55,.06)'; ctx.beginPath(); ctx.moveTo(x,y+8); ctx.lineTo(x+7,y+15); ctx.lineTo(x,y+22); ctx.lineTo(x-7,y+15); ctx.fill(); }
  ctx.fillStyle='#1d0a0c'; ctx.fillRect(0,0,S.w,S.pad); ctx.fillRect(0,0,S.pad,S.h); ctx.fillRect(S.w-S.pad,0,S.pad,S.h); ctx.fillRect(0,S.h-S.pad,S.w,S.pad);
  for(i=0;i<5;i++){ ctx.fillStyle='#2b1a10'; ctx.fillRect(30+i*10,S.h-S.pad-6-i*6,50,6); } label('MERDİVEN',60,S.h-8,7,'#d6c3a0');
  // blackjack
  ctx.fillStyle='#4a2a14'; ctx.beginPath(); ctx.ellipse(225,112,82,76,0,0,PI); ctx.fill(); ctx.fillStyle='#0f6b3a'; ctx.beginPath(); ctx.ellipse(225,112,74,68,0,0,PI); ctx.fill(); ctx.fillRect(150,104,150,8); ctx.strokeStyle='rgba(255,230,150,.5)'; ctx.lineWidth=1; ctx.beginPath(); ctx.ellipse(225,112,52,46,0,0,PI); ctx.stroke(); label('BLACKJACK 3:2',225,140,8,'rgba(255,240,180,.7)');
  for(i=0;i<3;i++){ rbox(205+i*12,112,10,14,2,'#fff'); }
  // rulet
  box(380,150,180,100,'#0f6b3a','rgba(255,255,255,.08)'); ctx.strokeStyle='#4a2a14'; ctx.lineWidth=4; ctx.strokeRect(380,150,180,100); var wa=time*0.8; for(i=0;i<37;i++){ ctx.fillStyle=i===0?'#0a8a3a':(i%2?'#b3121f':'#111'); ctx.beginPath(); ctx.moveTo(420,200); ctx.arc(420,200,30,wa+i*TAU/37,wa+(i+1)*TAU/37); ctx.fill(); } circ(420,200,14,'#6b4a1e'); circ(420,200,5,'#d4af37');
  for(i=0;i<12;i++){ ctx.fillStyle=[1,3,5,7,9,12].indexOf(i+1)>=0?'#b3121f':'#111'; ctx.fillRect(462+(i%4)*22,162+floor(i/4)*26,20,24); }
  // slotlar
  for(i=0;i<5;i++){ var sy=110+i*80; box(836,sy,48,56,'#5b1a6e','rgba(255,255,255,.15)'); ctx.fillStyle='#111'; ctx.fillRect(842,sy+12,36,22); for(var r=0;r<3;r++){ ctx.fillStyle=['#ffd23f','#ff5fc8','#00d2d3'][(r+i+floor(time*2))%3]; ctx.fillRect(845+r*11,sy+16,9,14); } circ(880,sy+6,3,(floor(time*3)+i)%2?'#ffd23f':'#ff3d3d'); }
  // tavla masası
  box(370,420,100,60,'#5a3b20','rgba(255,255,255,.1)'); ctx.fillStyle='#d9b77e'; ctx.fillRect(376,426,88,48); ctx.fillStyle='#7a4a24'; ctx.fillRect(419,426,2,48);
  // tefeci
  box(680,528,170,24,'#2b2b2b','rgba(255,255,255,.1)'); ctx.strokeStyle='#888'; ctx.lineWidth=1.5; for(i=0;i<9;i++){ ctx.beginPath(); ctx.moveTo(688+i*19,500); ctx.lineTo(688+i*19,528); ctx.stroke(); } label('KASA',765,540,8,'#ffd166');
  rbox(740,16,90,10,2,'#1a0b05'); label('VEDAT',785,21,6,'#d4af37');
  rbox(30,80,80,40,8,'#5a1e1e'); rbox(30,140,80,40,8,'#5a1e1e');
  var L=S.npcs.slice().sort(function(a,b){ return a.y-b.y; }), dn=false; for(i=0;i<L.length;i++){ if(!dn&&L[i].y>INT.p.y){ drawPl(); dn=true; } drawNpc(L[i]); } if(!dn) drawPl();
  ctx.fillStyle='rgba(10,0,0,.4)'; ctx.fillRect(0,0,S.w,S.h); ctx.globalCompositeOperation='lighter';
  glow(225,140,120,'rgba(255,200,120,1)',0.4); glow(470,200,140,'rgba(255,200,120,1)',0.4); glow(420,450,90,'rgba(255,200,120,1)',0.35); for(i=0;i<5;i++) glow(860,135+i*80,45,'rgba(220,90,255,1)',0.3+0.1*sin(time*3+i)); glow(765,530,60,'rgba(255,210,100,1)',0.25);
  for(i=0;i<5;i++){ var hx=(time*8+i*190)%S.w, hy=120+((i*137)%380); glow(hx,hy,90,'rgba(200,180,170,1)',0.05); }
  ctx.globalCompositeOperation='source-over'; neon('ŞANS',470,40,20,'#ff3d3d'); }
DEFS.kumar={id:'kumar',name:'Arka Oda',icon:'🎲',col:'#ff3d3d',glow:'rgba(255,60,60,1)',music:'arabesk',isOpen:function(){ return hourIn(20,6); },doorLabel:function(){ return ''; },doorTry:function(){},build:buildKumar,
  onEnter:function(){ if(IS.kumDay!==nightId()){ IS.kumDay=nightId(); IS.kumNet=0; isave(); } }};
function kumResult(net){ if(!INT||INT.D.id!=='kumar') return; if(IS.kumDay!==nightId()){ IS.kumDay=nightId(); IS.kumNet=0; } IS.kumNet+=net; isave(); var S=INT.S, V=S.vedat;
  if(IS.kumNet>=2500&&IS.vedatWarn!==nightId()){ IS.vedatWarn=nightId(); isave(); setTimeout(function(){ if(!INT||INT.S!==S) return; closeOV(); npcGo(V,INT.p.x+20,INT.p.y-10,70); V.onArrive=function(){ openMenu({title:'Patron Vedat',sub:'"Delikanlı, şansın çok yaver gidiyor bu gece. Ben şansa saygı duyarım... bir yere kadar."',col:'#d4af37',items:[{t:'Anladım Vedat Bey, bir çay içip giderim',closeAfter:true,fn:function(){ npcSay(V,'Akıllı çocuk. Kapı her zaman açık, kasa her zaman değil.',3.5); npcGo(V,800,40,50); }},{t:'Şansım dönmüşken devam',closeAfter:true,fn:function(){ npcSay(V,'Peki. Ama ben izliyorum.',3); npcGo(V,800,40,50); }}]}); }; },600); }
  else if(IS.kumNet>=5000&&IS.vedatWarn===nightId()){ IS.banKum=gday()+0.7; isave(); setTimeout(function(){ if(!INT||INT.S!==S) return; closeOV(); exitInterior(function(){ toast('Patron Vedat seni bu gece istemiyor. Kazancın cebinde ama arka kapı kapalı.',4); if(G.civilPost) civilPost('@gece_kusu','Eski Çarşı\'da gece yarısı iki iri adam birini kahvehanenin önüne bıraktı. Adam gülüyordu. Cebi şişkindi.'); },'Vedat\'ın korumaları seni koluna girip merdivenlerden "nazikçe" çıkardı. "Bu gece yeter," dedi biri. "Kasa ağlıyor."',2.2); },400); } }

// ---------------- kart yardımcıları ----------------
var SUIT=['♠','♥','♦','♣'], RANK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function newDeck(){ var d=[]; for(var s=0;s<4;s++) for(var r=1;r<=13;r++) d.push({r:r,s:s}); for(var i=d.length-1;i>0;i--){ var j=floor(Math.random()*(i+1)), t=d[i]; d[i]=d[j]; d[j]=t; } return d; }
function drawCard(x,y,w,h,c,hidden,hl){ ctx.fillStyle='rgba(0,0,0,.35)'; rr(ctx,x+2,y+3,w,h,6); ctx.fill();
  if(hidden){ ctx.fillStyle='#8b1e2d'; rr(ctx,x,y,w,h,6); ctx.fill(); ctx.strokeStyle='#e8c766'; ctx.lineWidth=1.5; rr(ctx,x+4,y+4,w-8,h-8,4); ctx.stroke(); return; }
  ctx.fillStyle='#fdfaf2'; rr(ctx,x,y,w,h,6); ctx.fill(); if(hl){ ctx.strokeStyle='#ffd23f'; ctx.lineWidth=3; rr(ctx,x,y,w,h,6); ctx.stroke(); } var red=c.s===1||c.s===2, col=red?'#c0182b':'#111';
  label(RANK[c.r],x+w*0.24,y+h*0.17,h*0.2,col); label(SUIT[c.s],x+w*0.24,y+h*0.36,h*0.17,col); label(SUIT[c.s],x+w/2,y+h*0.62,h*0.4,col); }
function chipRow(x,y,opts,cur,set,col){ var w=min(70,(W*0.5)/opts.length); opts.forEach(function(v,i){ ovBtn(x+i*(w+6),y,w,34,'₺'+v,v===cur?(col||'#d4a017'):'#3a3f55',function(){ set(v); rs('chip'); },v>money); }); return w; }

// ---------------- BLACKJACK ----------------
function bjVal(h){ var v=0,a=0; h.forEach(function(c){ v+=c.r>=10?10:c.r===1?11:c.r; if(c.r===1) a++; }); while(v>21&&a>0){ v-=10; a--; } return v; }
function startBJ(){ if(G.ysBJ) return G.ysBJ(); var B={ph:'bet',bet:50,deck:newDeck(),p:[],d:[],msg:'Bahsini seç, "Dağıt"a dokun.',tm:0,net:0};
  function draw1(h){ if(B.deck.length<10) B.deck=newDeck(); h.push(B.deck.pop()); rs('card'); }
  function settle(){ var pv=bjVal(B.p), dv=bjVal(B.d), pbj=pv===21&&B.p.length===2, dbj=dv===21&&B.d.length===2, ret=0;
    if(pv>21){ B.msg='Battın ('+pv+'). Nur: "Olur böyle, bir dahakine."'; }
    else if(pbj&&!dbj){ ret=B.bet*2.5; B.msg='BLACKJACK! 3:2 ödeme.'; } else if(dbj&&!pbj){ B.msg='Krupiyede blackjack.'; }
    else if(dv>21){ ret=B.bet*2; B.msg='Krupiye battı ('+dv+')! Kazandın.'; } else if(pv>dv){ ret=B.bet*2; B.msg='Kazandın! '+pv+' - '+dv; } else if(pv===dv){ ret=B.bet; B.msg='Berabere ('+pv+'). Bahis iade.'; } else B.msg='Kaybettin. '+pv+' - '+dv;
    gain(ret); B.net=ret-B.bet; rs(B.net>0?'win':B.net<0?'lose':'chip'); B.ph='done'; kumResult(B.net); }
  function deal(){ if(!pay(B.bet)) return; B.p=[]; B.d=[]; draw1(B.p); draw1(B.d); draw1(B.p); draw1(B.d); B.ph='play'; B.msg='Kart mı, dur mu?'; if(bjVal(B.p)===21){ B.ph='dealer'; B.tm=0.6; } }
  openOV({close:closeOV,upd:function(dt){ if(B.ph==='dealer'){ B.tm-=dt; if(B.tm<=0){ B.tm=0.65; if(bjVal(B.p)>21) settle(); else if(bjVal(B.d)<17){ draw1(B.d); } else settle(); } } },
    draw:function(){ var P=ovPanel('Blackjack — Krupiye Nur','#2ecc71'), cw=min(58,P.h*0.2), ch=cw*1.4, cx=P.x+P.w/2;
      ctx.fillStyle='#0f6b3a'; rr(ctx,P.x+14,P.y+42,P.w-28,P.h-112,14); ctx.fill();
      var dh=B.d, hide=B.ph==='play'; label('Krupiye'+(dh.length?' — '+(hide?'?':bjVal(dh)):''),P.x+30,P.y+58,12,'#d9f5e3','left');
      dh.forEach(function(c,i){ drawCard(cx-dh.length*(cw+6)/2+i*(cw+6),P.y+68,cw,ch,c,hide&&i===1); });
      label('Sen'+(B.p.length?' — '+bjVal(B.p):''),P.x+30,P.y+P.h-ch-92,12,'#d9f5e3','left');
      B.p.forEach(function(c,i){ drawCard(cx-B.p.length*(cw+6)/2+i*(cw+6),P.y+P.h-ch-80,cw,ch,c); });
      label(B.msg,cx,P.y+68+ch+14,13,'#ffe9a0'); if(B.ph!=='bet') label('Bahis: '+fmtMoney(B.bet),P.x+P.w-30,P.y+58,12,'#ffd166','right');
      var by=P.y+P.h-56;
      if(B.ph==='bet'||B.ph==='done'){ var w=chipRow(P.x+20,by,[25,50,100,250,500],B.bet,function(v){ B.bet=v; }); ovBtn(P.x+P.w-150,by-4,130,42,B.ph==='done'?'Yeni el':'Dağıt','#1e8449',deal,B.bet>money); }
      else if(B.ph==='play'){ ovBtn(P.x+20,by-4,140,42,'Kart çek','#1e8449',function(){ draw1(B.p); if(bjVal(B.p)>21) settle(); else if(bjVal(B.p)===21){ B.ph='dealer'; B.tm=0.5; } });
        ovBtn(P.x+170,by-4,120,42,'Dur','#a04000',function(){ B.ph='dealer'; B.tm=0.4; }); ovBtn(P.x+300,by-4,150,42,'İkiye katla','#7d3c98',function(){ if(!pay(B.bet)) return; B.bet*=2; draw1(B.p); B.ph='dealer'; B.tm=0.6; },B.p.length!==2||money<B.bet); } }}); }

// ---------------- RULET ----------------
var WHEEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26], REDS=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
function isRed(n){ return REDS.indexOf(n)>=0; }
function startRoulette(){ if(G.ysRulet) return G.ysRulet(); var R={chip:25,bets:{},num:17,ph:'bet',ang:0,ball:0,res:null,msg:'Fişini koy, sonra "Çevir".',total:0};
  var TYPES=[['red','Kırmızı',2,function(n){ return n>0&&isRed(n); }],['black','Siyah',2,function(n){ return n>0&&!isRed(n); }],['odd','Tek',2,function(n){ return n>0&&n%2===1; }],['even','Çift',2,function(n){ return n>0&&n%2===0; }],
    ['lo','1-18',2,function(n){ return n>=1&&n<=18; }],['hi','19-36',2,function(n){ return n>=19; }],['d1','1. düzine',3,function(n){ return n>=1&&n<=12; }],['d2','2. düzine',3,function(n){ return n>=13&&n<=24; }],['d3','3. düzine',3,function(n){ return n>=25; }]];
  function place(k){ if(R.ph!=='bet'||!pay(R.chip)) return; R.bets[k]=(R.bets[k]||0)+R.chip; R.total+=R.chip; rs('chip'); }
  function spin(){ if(R.total<=0) return; R.ph='spin'; R.t=0; R.res=floor(Math.random()*37); var idx=WHEEL.indexOf(R.res); R.a0=R.ang; R.target=idx; R.msg='Sinan: "Bahisler kapandı."'; }
  openOV({close:function(){ if(R.ph==='bet'&&R.total>0){ gain(R.total); } closeOV(); },
    upd:function(dt){ if(R.ph==='spin'){ R.t+=dt; var u=min(1,R.t/4.2), e=1-Math.pow(1-u,3); R.ang=R.a0+e*TAU*2.5; var segA=TAU/37; R.ball=R.a0+TAU*2.5+(R.target+0.5)*segA-(1-e)*TAU*6; if(Math.floor(R.t*12)!==Math.floor((R.t-dt)*12)&&u<0.95) rs('tick');
        if(u>=1){ R.ph='res'; var n=R.res, win=0; TYPES.forEach(function(T){ if(R.bets[T[0]]&&T[3](n)) win+=R.bets[T[0]]*T[2]; }); if(R.bets.num&&R.betNum===n) win+=R.bets.num*36;
          gain(win); var net=win-R.total; R.msg='Sonuç: '+n+(n===0?' (yeşil)':isRed(n)?' kırmızı':' siyah')+'  •  '+(net>0?'Kazandın +'+fmtMoney(net):net<0?'Kaybettin '+fmtMoney(-net):'Başa baş'); rs(net>0?'win':'lose'); kumResult(net); R.bets={}; R.total=0; } } },
    draw:function(){ var P=ovPanel('Rulet — Krupiye Sinan','#e74c3c'), wr=min(P.h*0.34,110), wx=P.x+30+wr, wy=P.y+60+wr, i, segA=TAU/37;
      circ(wx,wy,wr+8,'#4a2a14'); for(i=0;i<37;i++){ var n=WHEEL[i]; ctx.fillStyle=n===0?'#0a8a3a':isRed(n)?'#b3121f':'#151515'; ctx.beginPath(); ctx.moveTo(wx,wy); ctx.arc(wx,wy,wr,R.ang+i*segA,R.ang+(i+1)*segA); ctx.closePath(); ctx.fill();
        var ma=R.ang+(i+0.5)*segA; ctx.save(); ctx.translate(wx+cos(ma)*wr*0.82,wy+sin(ma)*wr*0.82); ctx.rotate(ma+PI/2); label(String(n),0,0,max(7,wr*0.09),'#fff'); ctx.restore(); }
      circ(wx,wy,wr*0.55,'#6b4a1e'); circ(wx,wy,wr*0.2,'#d4af37'); var ba=R.ph==='res'?R.ang+(R.target+0.5)*segA:R.ball, br=R.ph==='res'?wr*0.68:wr*(0.92-0.24*min(1,(R.t||0)/4.2)); if(R.ph!=='bet'||R.res!==null) circ(wx+cos(ba)*br,wy+sin(ba)*br,5,'#fff');
      if(R.ph==='res') label(String(R.res),wx,wy,22,'#111');
      var bx=P.x+wr*2+60, bw=(P.x+P.w-20-bx-12)/3, bh=34;
      TYPES.forEach(function(T,j){ var x=bx+(j%3)*(bw+6), y=P.y+52+floor(j/3)*(bh+6), amt=R.bets[T[0]]||0; ovBtn(x,y,bw,bh,T[1]+(amt?' ₺'+amt:''),T[0]==='red'?'#a01020':T[0]==='black'?'#222':'#1e6b45',function(){ place(T[0]); },R.ph!=='bet'||R.chip>money,'x'+T[2]); });
      var y2=P.y+52+3*(bh+6); ovBtn(bx,y2,44,bh,'−','#3a3f55',function(){ R.num=(R.num+36)%37; },R.ph!=='bet'); ovBtn(bx+50,y2,bw*2-38,bh,'Sayı '+R.num+(R.bets.num?' ₺'+R.bets.num:''),'#0a6a8a',function(){ if(R.bets.num&&R.betNum!==R.num) return; R.betNum=R.num; place('num'); },R.ph!=='bet'||R.chip>money||(R.bets.num&&R.betNum!==R.num),'x36');
      ovBtn(bx+bw*2+18,y2,44,bh,'+','#3a3f55',function(){ R.num=(R.num+1)%37; },R.ph!=='bet');
      label(R.msg,bx+(P.x+P.w-20-bx)/2,y2+bh+18,12,'#ffe9a0');
      var by=P.y+P.h-52; chipRow(bx,by,[10,25,100,500],R.chip,function(v){ R.chip=v; });
      if(R.ph==='bet'){ ovBtn(P.x+P.w-130,by-46,110,40,'Çevir','#c0392b',spin,R.total<=0); ovBtn(P.x+P.w-250,by-46,110,40,'Temizle','#3a3f55',function(){ gain(R.total); R.bets={}; R.total=0; },R.total<=0); }
      else if(R.ph==='res') ovBtn(P.x+P.w-130,by-46,110,40,'Yeni tur','#1e8449',function(){ R.ph='bet'; R.res=null; R.msg='Fişini koy, sonra "Çevir".'; });
      label('Masada: '+fmtMoney(R.total),P.x+30,P.y+P.h-22,12,'#ffd166','left'); }}); }

// ---------------- SLOT ----------------
var SYMW=[5,4,3,2,1], SYMP=[5,8,12,25,60], SYMN=['Simit','Çay','Martı','Nazar','7'];
function drawSym(k,x,y,s){ if(k===0){ ctx.strokeStyle='#b5651d'; ctx.lineWidth=s*0.22; ctx.beginPath(); ctx.arc(x,y,s*0.32,0,TAU); ctx.stroke(); ctx.fillStyle='#f5deb3'; for(var i=0;i<6;i++) ctx.fillRect(x+cos(i)*s*0.32-1,y+sin(i)*s*0.32-1,2,2); }
  else if(k===1){ ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.moveTo(x-s*0.2,y-s*0.35); ctx.quadraticCurveTo(x-s*0.05,y,x-s*0.18,y+s*0.3); ctx.lineTo(x+s*0.18,y+s*0.3); ctx.quadraticCurveTo(x+s*0.05,y,x+s*0.2,y-s*0.35); ctx.fill(); ctx.fillStyle='#b8321f'; ctx.fillRect(x-s*0.15,y-s*0.15,s*0.3,s*0.42); }
  else if(k===2){ ctx.strokeStyle='#fff'; ctx.lineWidth=s*0.1; ctx.beginPath(); ctx.moveTo(x-s*0.38,y-s*0.05); ctx.quadraticCurveTo(x-s*0.15,y-s*0.3,x,y+s*0.05); ctx.quadraticCurveTo(x+s*0.15,y-s*0.3,x+s*0.38,y-s*0.05); ctx.stroke(); circ(x,y+s*0.06,s*0.06,'#ffb000'); }
  else if(k===3){ circ(x,y,s*0.36,'#1f4fbf'); circ(x,y,s*0.26,'#fff'); circ(x,y,s*0.16,'#6ec6ff'); circ(x,y,s*0.08,'#111'); }
  else label('7',x,y+s*0.04,s*0.75,'#e3122a'); }
function rollSym(){ var r=Math.random()*15, a=0; for(var i=0;i<5;i++){ a+=SYMW[i]; if(r<a) return i; } return 0; }
function startSlots(){ if(G.ysSlot) return G.ysSlot(); var M={bet:25,reel:[rollSym(),rollSym(),rollSym()],spin:[0,0,0],off:[0,0,0],ph:'idle',msg:'Kolu çek!',t:0};
  openOV({close:closeOV,upd:function(dt){ if(M.ph==='spin'){ M.t+=dt; for(var i=0;i<3;i++){ if(M.t<1+i*0.45){ M.off[i]+=dt*14; } else if(M.spin[i]){ M.spin[i]=0; M.off[i]=0; rs('chip'); } }
      if(M.t>1+2*0.45+0.1){ M.ph='idle'; var r=M.reel, win=0; if(r[0]===r[1]&&r[1]===r[2]) win=M.bet*SYMP[r[0]]; else { var sm=r.filter(function(x){ return x===0; }).length; if(sm===2) win=Math.round(M.bet*1.5); }
        gain(win); var net=win-M.bet; M.msg=win?(r[0]===4&&r[1]===4&&r[2]===4?'JACKPOT! Yediler! +'+fmtMoney(win):'Kazandın: +'+fmtMoney(win)):pick(['Olmadı.','Bir daha?','Makine güldü sanki.','Yakındı!']); rs(win>M.bet?'win':win?'chip':'lose'); kumResult(net); } } },
    draw:function(){ var P=ovPanel('Slot — "Şanslı Martı"','#c56cf0'), s=min(P.h*0.36,110), x0=P.x+P.w/2-s*1.6, y0=P.y+70;
      rbox(x0-14,y0-14,s*3.2+28,s+28,14,'#5b1a6e'); for(var i=0;i<3;i++){ var x=x0+i*s*1.1; ctx.fillStyle='#fdf6e3'; rr(ctx,x,y0,s,s,10); ctx.fill(); ctx.save(); ctx.beginPath(); rr(ctx,x,y0,s,s,10); ctx.clip();
        if(M.spin[i]){ var o=M.off[i]%1; drawSym(floor(M.off[i]+i*2)%5,x+s/2,y0+s/2+(o-0.5)*s,s*0.8); drawSym(floor(M.off[i]+i*2+1)%5,x+s/2,y0+s/2+(o-1.5)*s,s*0.8); } else drawSym(M.reel[i],x+s/2,y0+s/2,s*0.8); ctx.restore(); }
      label(M.msg,P.x+P.w/2,y0+s+34,14,'#ffe9a0');
      var tb=SYMN.map(function(n,i){ return n+' x'+SYMP[i]; }).join('  ·  ')+'  ·  2 simit x1.5'; label(tb,P.x+P.w/2,y0+s+56,10,'#cbb7e6','center','');
      var by=P.y+P.h-52; chipRow(P.x+20,by,[10,25,50,100],M.bet,function(v){ M.bet=v; },'#8e44ad');
      ovBtn(P.x+P.w-170,by-8,150,46,'Kolu çek','#c0392b',function(){ if(M.ph!=='idle'||!pay(M.bet)) return; M.ph='spin'; M.t=0; M.spin=[1,1,1]; M.reel=[rollSym(),rollSym(),rollSym()]; M.msg='...'; },M.ph!=='idle'||M.bet>money); }}); }

// ---------------- TAVLA (son düzlük yarışı + katlama) ----------------
function startTavla(opp,stake,kahve){ var start=rndi(66,84), Tv={me:start+rndi(-4,4),op:start+rndi(-4,4),cube:1,owner:0,turn:'me',ph:'roll',d:[0,0],msg:opp+': "Zarlar senin, başla bakalım."',rollT:0,stake:stake};
  if(money<stake){ toast('Masaya oturmak için en az '+fmtMoney(stake)+' lazım.',2.5); return; }
  function end(won,why){ var amt=stake*Tv.cube; if(won){ gain(amt); if(kahve&&opp==='Necmi Amca'){ IS.beatNecmi=true; isave(); } } else { money-=min(money,amt); } Tv.ph='done'; Tv.msg=(won?'Kazandın! +'+fmtMoney(amt):'Kaybettin. -'+fmtMoney(amt))+(why?' ('+why+')':''); rs(won?'win':'lose'); if(!kahve) kumResult(won?amt:-amt); }
  function roll(who){ Tv.d=[rndi(1,6),rndi(1,6)]; Tv.rollT=0.6; rs('dice'); var mv=Tv.d[0]===Tv.d[1]?Tv.d[0]*4:Tv.d[0]+Tv.d[1]; Tv[who]-=mv; Tv.msg=(who==='me'?'Attın: ':opp+' attı: ')+Tv.d[0]+'-'+Tv.d[1]+(Tv.d[0]===Tv.d[1]?' (çift! '+mv+' pip)':''); if(Tv[who]<=0){ setTimeout(function(){ if(OV&&OV.tv===Tv) end(who==='me'); },650); Tv.ph='wait'; return; } Tv.turn=who==='me'?'op':'me'; Tv.ph=Tv.turn==='op'?'opwait':'roll'; Tv.opT=1.1; }
  openOV({tv:Tv,close:function(){ if(Tv.ph!=='done'&&Tv.ph!=='wait'){ end(false,'masadan kalktın'); } closeOV(); },
    upd:function(dt){ if(Tv.rollT>0) Tv.rollT-=dt; if(Tv.ph==='opwait'){ Tv.opT-=dt; if(Tv.opT<=0){ if(Tv.owner!==2&&Tv.cube<16&&Tv.op<Tv.me*0.8&&Tv.op>8){ Tv.ph='offer'; Tv.msg=opp+': "Katlıyorum! Kabul mü, pes mi?" (x'+Tv.cube*2+')'; } else roll('op'); } } },
    draw:function(){ var P=ovPanel('Tavla — '+opp,'#c8a24a'), bx=P.x+24, by=P.y+48, bw=P.w*0.56, bh=P.h-120, i;
      rbox(bx-8,by-8,bw+16,bh+16,10,'#4a2a14'); ctx.fillStyle='#e3c891'; ctx.fillRect(bx,by,bw,bh); ctx.fillStyle='#4a2a14'; ctx.fillRect(bx+bw/2-5,by,10,bh);
      for(i=0;i<12;i++){ var half=i<6?0:1, x=bx+(i%6)*(bw/2-5)/6+half*(bw/2+5), w=(bw/2-5)/6; ctx.fillStyle=i%2?'#7a2a1a':'#2b2b2b'; ctx.beginPath(); ctx.moveTo(x,by); ctx.lineTo(x+w/2,by+bh*0.4); ctx.lineTo(x+w,by); ctx.fill(); ctx.fillStyle=i%2?'#2b2b2b':'#7a2a1a'; ctx.beginPath(); ctx.moveTo(x,by+bh); ctx.lineTo(x+w/2,by+bh*0.6); ctx.lineTo(x+w,by+bh); ctx.fill(); }
      var cnt=function(p){ return clamp(Math.ceil(p/5.5),0,15); }, nm=cnt(Tv.me), no=cnt(Tv.op), cw=(bw/2-5)/6;
      for(i=0;i<nm;i++){ var col6=i%6, row=floor(i/6); circ(bx+bw/2+5+col6*cw+cw/2,by+bh-cw/2-row*cw*0.9,cw*0.44,'#f5f0e0'); } for(i=0;i<no;i++){ col6=i%6; row=floor(i/6); circ(bx+bw/2+5+col6*cw+cw/2,by+cw/2+row*cw*0.9,cw*0.44,'#3a1d12'); }
      if(Tv.d[0]){ for(i=0;i<2;i++){ var dx=bx+bw*0.18+i*44+(Tv.rollT>0?rnd(-3,3):0), dy=by+bh/2-18; rbox(dx,dy,36,36,6,'#fff'); label(String(Tv.rollT>0?rndi(1,6):Tv.d[i]),dx+18,dy+19,20,'#111'); } }
      rbox(bx+bw-46,by+bh/2-18,36,36,6,'#d4af37'); label(String(Tv.cube*(Tv.cube===1?64:1)),bx+bw-28,by+bh/2+1,Tv.cube===1?12:18,'#111');
      var rx=bx+bw+30; label('Sen: '+max(0,Tv.me)+' pip',rx,by+20,15,'#f5f0e0','left'); label(opp+': '+max(0,Tv.op)+' pip',rx,by+46,15,'#d9b38c','left'); label('Masa: '+fmtMoney(stake)+' x'+Tv.cube,rx,by+74,13,'#ffd166','left');
      wrapText(Tv.msg,rx+(P.x+P.w-rx-20)/2,by+108,P.x+P.w-rx-30,18,12,'#ffe9a0');
      var y=P.y+P.h-58, bw2=min(150,(P.x+P.w-rx-30)/2);
      if(Tv.ph==='roll'){ ovBtn(rx,y,bw2,44,'Zar at','#1e8449',function(){ roll('me'); }); ovBtn(rx+bw2+8,y,bw2,44,'Katla x'+Tv.cube*2,'#7d3c98',function(){ if(money<stake*Tv.cube*2){ Tv.msg='Katlamaya paran yetmez.'; return; } if(Tv.op<=Tv.me*1.12){ Tv.cube*=2; Tv.owner=2; Tv.msg=opp+': "Kabul! Bakalım."'; } else end(true,opp+' pes etti'); },Tv.owner===2||Tv.cube>=16); }
      else if(Tv.ph==='offer'){ ovBtn(rx,y,bw2,44,'Kabul','#1e8449',function(){ Tv.cube*=2; Tv.owner=1; Tv.ph='opwait'; Tv.opT=0.4; Tv.msg='Kabul ettin. Masa x'+Tv.cube; Tv.offerDone=1; roll('op'); }); ovBtn(rx+bw2+8,y,bw2,44,'Pes et','#a04000',function(){ end(false,'pes ettin'); }); }
      else if(Tv.ph==='done') ovBtn(rx,y,bw2*2+8,44,'Masadan kalk','#3a3f55',closeOV); }}); }

// ---------------- PİŞTİ ----------------
function pistiVal(c){ return (c.r===1||c.r===11?1:0)+(c.r===2&&c.s===3?2:0)+(c.r===10&&c.s===2?3:0); }
function startPisti(bet){ if(money<bet){ toast('Paran yetmiyor.',2); return; } var deck=newDeck(), Pi={deck:deck,pile:deck.splice(0,4),me:[],op:[],mc:[],oc:[],mp:0,op_p:0,last:null,turn:'me',msg:'Cevdet: "Hadi bakalım, ilk kart senden."',t:0,bet:bet,done:false,flash:null};
  function deal(){ for(var i=0;i<4;i++){ if(Pi.deck.length){ Pi.me.push(Pi.deck.pop()); } if(Pi.deck.length) Pi.op.push(Pi.deck.pop()); } }
  deal();
  function play(who,idx){ var hand=who==='me'?Pi.me:Pi.op, c=hand.splice(idx,1)[0], top=Pi.pile[Pi.pile.length-1]; rs('card');
    if(top&&(c.r===top.r||c.r===11)){ var pisti=Pi.pile.length===1&&c.r===top.r; Pi.pile.push(c); var cap=who==='me'?Pi.mc:Pi.oc; Array.prototype.push.apply(cap,Pi.pile); Pi.pile=[]; Pi.last=who;
      if(pisti){ var pts=c.r===11?20:10; if(who==='me') Pi.mp+=pts; else Pi.op_p+=pts; Pi.flash={s:'PİŞTİ!',t:1.2}; Pi.msg=who==='me'?'Pişti! Cevdet: "Vay vay vay..."':'Cevdet: "Pişti! Gençler bunu bilmez."'; } else Pi.msg=who==='me'?'Topladın ('+cap.length+' kart).':'Cevdet topladı.'; }
    else { Pi.pile.push(c); Pi.msg=who==='me'?'Kart yere.':'Cevdet: "Al bakalım."'; }
    if(!Pi.me.length&&!Pi.op.length){ if(Pi.deck.length) deal(); else return finish(); }
    Pi.turn=who==='me'?'op':'me'; if(Pi.turn==='op') Pi.t=0.9; }
  function opMove(){ var top=Pi.pile[Pi.pile.length-1], idx=-1; if(top){ Pi.op.forEach(function(c,i){ if(idx<0&&c.r===top.r) idx=i; }); if(idx<0&&Pi.pile.length>=3) Pi.op.forEach(function(c,i){ if(idx<0&&c.r===11) idx=i; }); }
    if(idx<0){ var best=1e9; Pi.op.forEach(function(c,i){ var v=(c.r===11?50:0)+pistiVal(c)*5+Math.random(); if(v<best){ best=v; idx=i; } }); } play('op',idx); }
  function finish(){ if(Pi.pile.length&&Pi.last){ Array.prototype.push.apply(Pi.last==='me'?Pi.mc:Pi.oc,Pi.pile); Pi.pile=[]; }
    var ms=Pi.mp+Pi.mc.reduce(function(a,c){ return a+pistiVal(c); },0), os=Pi.op_p+Pi.oc.reduce(function(a,c){ return a+pistiVal(c); },0); if(Pi.mc.length>Pi.oc.length) ms+=3; else if(Pi.oc.length>Pi.mc.length) os+=3;
    Pi.done=true; Pi.ms=ms; Pi.os=os; if(ms>os){ gain(bet); Pi.msg='Kazandın! '+ms+' - '+os+'  (+'+fmtMoney(bet)+')  Cevdet: "Şans, şans..."'; rs('win'); } else if(os>ms){ money-=min(money,bet); Pi.msg='Kaybettin. '+ms+' - '+os+'  Cevdet: "Tecrübe, evlat."'; rs('lose'); } else Pi.msg='Berabere: '+ms+' - '+os; }
  openOV({close:function(){ if(!Pi.done){ money-=min(money,bet); toast('Oyunu yarıda bıraktın, bahsi Cevdet aldı.',2.5); } closeOV(); },
    upd:function(dt){ if(Pi.flash){ Pi.flash.t-=dt; if(Pi.flash.t<=0) Pi.flash=null; } if(!Pi.done&&Pi.turn==='op'){ Pi.t-=dt; if(Pi.t<=0) opMove(); } },
    draw:function(){ var P=ovPanel('Pişti — Emekli Cevdet (₺'+bet+')','#16a085'), cw=min(60,P.h*0.19), ch=cw*1.4, cx=P.x+P.w/2;
      ctx.fillStyle='#145a32'; rr(ctx,P.x+14,P.y+42,P.w-28,P.h-56,14); ctx.fill();
      Pi.op.forEach(function(c,i){ drawCard(cx-Pi.op.length*(cw*0.6+4)/2+i*(cw*0.6+4),P.y+50,cw*0.6,ch*0.6,c,true); });
      var top=Pi.pile[Pi.pile.length-1]; for(var i=0;i<min(4,Pi.pile.length-1);i++) drawCard(cx-cw/2-6+i*3,P.y+P.h*0.32+i*2,cw,ch,Pi.pile[0],true); if(top) drawCard(cx-cw/2+10,P.y+P.h*0.32+8,cw,ch,top); label('Yerde: '+Pi.pile.length,cx+cw+30,P.y+P.h*0.32+ch/2,12,'#d9f5e3','left');
      label('Deste: '+Pi.deck.length,P.x+34,P.y+P.h*0.32+ch/2,12,'#d9f5e3','left'); label('Sen: '+Pi.mc.length+' kart'+(Pi.mp?' · pişti '+Pi.mp:''),P.x+34,P.y+P.h-30,12,'#fff','left'); label('Cevdet: '+Pi.oc.length+' kart'+(Pi.op_p?' · pişti '+Pi.op_p:''),P.x+P.w-34,P.y+62,12,'#fff','right');
      label(Pi.msg,cx,P.y+P.h*0.32+ch+26,13,'#ffe9a0');
      var hy=P.y+P.h-ch-44; Pi.me.forEach(function(c,i){ var x=cx-Pi.me.length*(cw+10)/2+i*(cw+10); var can=!Pi.done&&Pi.turn==='me'; drawCard(x,hy,cw,ch,c,false,can&&top&&(c.r===top.r||c.r===11)); if(can) OV.btns.push({x:x,y:hy,w:cw,h:ch,fn:(function(k){ return function(){ play('me',k); }; })(i)}); });
      if(Pi.flash){ ctx.globalAlpha=clamp(Pi.flash.t,0,1); neon(Pi.flash.s,cx,P.y+P.h*0.25,30,'#ffd23f'); ctx.globalAlpha=1; }
      if(Pi.done) ovBtn(P.x+P.w-150,P.y+P.h-60,130,44,'Masadan kalk','#3a3f55',closeOV); }}); }

// ---------------- TV MAÇ BAHSİ ----------------
var TEAMS=[['Boğazspor',78],['Liman Gücü',72],['Yeşiltepe İdman Yurdu',70],['Çınaraltı Gençlik',64],['Değirmenbahçe Belediyespor',60],['Eski Çarşı FK',66]], MT=null, betAmt=50;
function absMin(){ return (G.dayCount||1)*1440+clockMin; }
function hm(a){ var m=floor(a)%1440; return (floor(m/60)<10?'0':'')+floor(m/60)+':'+(m%60<10?'0':'')+(m%60); }
function newMatch(){ var a=floor(Math.random()*TEAMS.length), b; do{ b=floor(Math.random()*TEAMS.length); }while(b===a); var H=TEAMS[a], A=TEAMS[b], diff=(H[1]+4-A[1])/100;
  var pH=clamp(0.42+diff,0.2,0.7), pA=clamp(0.3-diff,0.12,0.55), pX=1-pH-pA, od=function(p){ return Math.round(0.9/p*100)/100; };
  var now=absMin(), base=floor(now/1440)*1440, slots=[13*60,16*60,19*60,21*60+45,25*60], kick=0; for(var i=0;i<slots.length;i++){ if(base+slots[i]>now+15){ kick=base+slots[i]; break; } } if(!kick) kick=now+60;
  MT={h:H[0],a:A[0],sh:H[1]+4,sa:A[1],kick:kick,st:'pre',min:0,hs:0,as:0,odds:[od(pH),od(pX),od(pA)],ev:[],ht:0}; }
function matchLine(){ if(!MT) return 'TV: reklamlar'; if(MT.st==='pre') return 'Maç '+hm(MT.kick)+': '+MT.h+' - '+MT.a; if(MT.st==='ft') return 'MS: '+MT.h+' '+MT.hs+'-'+MT.as+' '+MT.a; return floor(MT.min)+'\' '+MT.h+' '+MT.hs+'-'+MT.as+' '+MT.a; }
function matchTick(dt){ if(!G.started) return; if(!MT||(MT.st==='ft'&&absMin()>MT.end+40)) newMatch(); var M=MT, now=absMin();
  if(M.st==='pre'&&now>=M.kick){ M.st='live'; M.min=0; if(betsOn()) toast('Maç başladı: '+M.h+' - '+M.a,2.5); }
  else if(M.st==='live'){ var pm=floor(M.min); M.min+=dt; if(M.min>=45&&!M.htDone){ M.st='ht'; M.ht=10; M.htDone=1; if(betsOn()) toast('İlk yarı bitti: '+M.h+' '+M.hs+'-'+M.as+' '+M.a,2.5); }
    if(floor(M.min)!==pm){ var ph=M.sh/(M.sh+M.sa), g=0.028; if(Math.random()<g*ph*1.1){ M.hs++; goal(M.h); } else if(Math.random()<g*(1-ph)*0.95){ M.as++; goal(M.a); } }
    if(M.min>=90+(M.stop||(M.stop=rndi(1,4)))){ M.st='ft'; M.end=now; settleBets(); } }
  else if(M.st==='ht'){ M.ht-=dt; if(M.ht<=0) M.st='live'; } }
function betsOn(){ return IS.bets.length>0||(INT&&INT.D.id==='kahve'); }
function goal(team){ var M=MT; M.ev.push(floor(M.min)+'\' '+team); if(betsOn()) toast('GOOOL! '+team+' ('+floor(M.min)+'\')  '+M.h+' '+M.hs+'-'+M.as+' '+M.a,3);
  if(INT&&INT.D.id==='kahve'){ rs('cheer'); INT.S.npcs.forEach(function(n){ if(n.sit&&!n.staff&&Math.random()<.6) npcSay(n,(team===M.h)===(n.fan==='h')?pick(['GOOOL!','Oh be!','İşte bu!']):pick(['Ofsayt o!','Hakem nerede?!','Yine mi...']),2.5); }); } }
function settleBets(){ var M=MT, res=M.hs>M.as?0:M.hs===M.as?1:2, tot=0, lost=0; IS.bets.forEach(function(b){ if(b.pick===res) tot+=Math.round(b.amt*b.odds); else lost+=b.amt; });
  if(IS.bets.length){ if(tot>0){ gain(tot); toast('Maç bitti ('+M.hs+'-'+M.as+'). Bahsi kazandın: +'+fmtMoney(tot),4); rs('win'); } else toast('Maç bitti ('+M.hs+'-'+M.as+'). Kupon yattı. Kahvehanede herkes "ben demiştim" diyor.',4); }
  IS.bets=[]; isave(); }
function betMenu(){ if(!MT) newMatch(); var M=MT, names=['1 — '+M.h,'X — Beraberlik','2 — '+M.a], mine=IS.bets.map(function(b){ return ['1','X','2'][b.pick]+' ₺'+b.amt; }).join(', ');
  var it=[];
  if(M.st==='pre'){ it.push({t:'Bahis miktarı: ₺'+betAmt,d:'Değiştirmek için dokun',fn:function(){ betAmt=betAmt>=500?25:betAmt===25?50:betAmt===50?100:betAmt===100?250:500; }});
    names.forEach(function(n,i){ it.push({t:n,ptxt:'x'+M.odds[i].toFixed(2),d:'₺'+betAmt+' → ₺'+Math.round(betAmt*M.odds[i]),dis:money<betAmt,fn:function(){ if(!pay(betAmt)) return; IS.bets.push({pick:i,amt:betAmt,odds:M.odds[i]}); isave(); rs('chip'); m_flash('Kupon yazıldı. Rıfat: "Ben de bir tane yazayım bari."'); }}); }); }
  else it.push({t:matchLine(),d:M.ev.length?'Goller: '+M.ev.join(', '):'Henüz gol yok',dis:true});
  it.push({t:'Tamam',closeAfter:true,fn:function(){}});
  openMenu({title:'TV — Maç Bahsi',sub:(M.st==='pre'?'Başlama '+hm(M.kick)+' · Bahisler maç başlayana kadar açık':'Bahisler kapandı')+(mine?' · Kuponun: '+mine:''),col:'#2ecc71',items:it,rebuild:betMenu}); }

// ---------------- TEFECİ KADİR ----------------
function loanMenu(){ var L=IS.loan, it=[];
  if(!L){ [[500,650],[1500,1950],[3000,3900]].forEach(function(q){ it.push({t:'₺'+q[0]+' borç al',d:'2 gün içinde ₺'+q[1]+' geri ödenecek',closeAfter:true,fn:function(){ IS.loan={owe:q[1],due:gday()+2,lastFee:floor(gday())}; gain(q[0]); isave(); npcSay(INT.S.kadir,'Al bakalım. Gününde öde, aramız iyi kalsın. Öbür türlüsünü sevmem.',4); }}); }); }
  else { var late=gday()>L.due; it.push({t:'Borcun: '+fmtMoney(L.owe),d:late?'Vadesi GEÇTİ — adamlarım seni arıyor':'Son gün: '+(L.due-gday()<1?'bugün':'yarın')+' '+hm(L.due*1440),dis:true});
    it.push({t:'Tamamını öde',price:L.owe,closeAfter:true,fn:function(){ IS.loan=null; isave(); npcSay(INT.S.kadir,'Helal olsun. Sözünün eri adamı severim.',3.5); }});
    if(L.owe>250) it.push({t:'₺250 öde',price:250,fn:function(){ L.owe-=250; isave(); m_flash('Kadir: "Az az da olsa, düzenli olsun."'); }}); }
  it.push({t:'Vazgeç',closeAfter:true,fn:function(){}});
  openMenu({title:'Tefeci Kadir',sub:'"Faiz mi? Ona faiz denmez, hizmet bedeli denir."',col:'#e67e22',items:it,rebuild:loanMenu}); }
var thugs=[], thugT=60, warnedLate=false;
function loanTick(dt){ var L=IS.loan; if(!L) { thugs=[]; return; } var g=gday();
  if(g>L.due){ if(floor(g)>(L.lastFee||0)){ L.lastFee=floor(g); L.owe=Math.round(L.owe*1.1); isave(); }
    if(!warnedLate){ warnedLate=true; toast('Telefon: Tefeci Kadir — "Vakit doldu evlat. Adamlarım seni bulur."',4); }
    if(INT) return; thugs=thugs.filter(function(p){ return peds.indexOf(p)>=0&&p.state!=='dead'; });
    thugs.forEach(function(p){ if(p.state!=='fight'&&p.state!=='flee'){ p.state='fight'; } p.actT=20; p.fear=0; if(dist(p.x,p.y,pl.x,pl.y)<30&&pl.hp<35&&!pl.dead&&!p.took){ p.took=1; var take=min(floor(money),L.owe); money-=take; L.owe-=take; isave(); toast('Kadir\'in adamları '+fmtMoney(take)+' aldı: "Kadir Bey selam söyledi."',4); if(L.owe<=0){ IS.loan=null; isave(); } thugs.forEach(function(q){ q.state='flee'; q.fear=30; q.tx=pl.x; q.ty=pl.y; q.shark=false; }); thugs=[]; thugT=240; } });
    if(!thugs.length){ thugT-=dt; if(thugT<=0&&!pl.veh&&!pl.dead){ var sp=G.randomSidewalkPoint?randomSidewalkPoint(pl.x,pl.y,260,420):null; thugT=sp?150:5; if(sp){ for(var i=0;i<2;i++){ var p=makePed(sp.x+i*14,sp.y,false); p.name='Kadir\'in adamı'; p.col='#1c1c1c'; p.pants='#111'; p.style='bald'; p.male=true; p.width=1.3; p.hp=55; p.pers='sinirli'; p.shark=true; p.state='fight'; p.actT=20; p.atkT=0.5; thugs.push(p); }
      say(thugs[0],'Kadir Bey\'in parası nerede?!',3); toast('Tefeci Kadir\'in adamları seni buldu!',3); } } } } }
interactProviders.push(function(){ if(INT||!IS.loan||!thugs.length||pl.veh) return null; var p=thugs[0]; if(!p||dist(p.x,p.y,pl.x,pl.y)>50) return null; return {label:'Borcu öde ₺'+IS.loan.owe,pri:8,x:p.x,y:p.y,fn:function(){ if(money<IS.loan.owe){ say(p,'O kadar paran yok mu? O zaman başka türlü konuşacağız.',3); return; } money-=IS.loan.owe; IS.loan=null; isave(); thugs.forEach(function(q){ q.state='walk'; q.fear=0; say(q,'Tamam. Kadir Bey\'e selamını iletiriz.',3); }); thugs=[]; }}; });

// ---------------- 18+ bilgisi: başlık ekranı + ayarlar ----------------
(function(){ try{ var m=document.getElementById('menu'); if(m&&!document.getElementById('n18')){ var d=document.createElement('div'); d.id='n18';
  d.style.cssText='margin-top:10px;font-size:clamp(10px,2.3vh,12px);color:#9fb3c4;max-width:520px;line-height:1.35;opacity:.85';
  d.innerHTML='<b style="color:#ff8fd0;border:1px solid #ff8fd0;border-radius:6px;padding:0 5px;margin-right:6px">18+</b>Şiddet, alkol, sanal kumar ve ima edilen yetişkin temaları içerir. Kumar yalnızca oyun parasıyladır; gerçek para yoktur.';
  m.appendChild(d); } }catch(e){} })();
function adultMenu(){ openMenu({title:'18+ İçerik Bilgisi',sub:'Yeditepe Sokakları yetişkinler içindir.',col:'#ff8fd0',rebuild:adultMenu,items:[
  {t:'Şiddet ve suç',d:'Kavga, silah, araç kazaları (çizgi film değil ama kan yok)',dis:true},
  {t:'Alkol',d:'Kulüpte içki; sarhoşken sürüş tehlikeli ve polis çevirir',dis:true},
  {t:'Kumar',d:'Sadece oyun içi para. Gerçek para, satın alma, ödül yok',dis:true},
  {t:'Flört',d:'Açık içerik yok; sahneler kararır, sabah olur',dis:true},
  {t:'Yetişkin mekânları: '+(IS.adultOff?'Kapalı':'Açık'),d:'Kapalıyken kulüp ve arka oda kapıdan döndürür',fn:function(){ IS.adultOff=!IS.adultOff; isave(); }},
  {t:'Uyarıyı tekrar göster',d:'Mekâna ilk girişte yeniden sorulur',fn:function(){ IS.seen18=false; isave(); m_flash('Tamam, kapıda tekrar soracağız.'); }}]}); }
G.adultMenu=adultMenu;
G.onBoot.push(function(){ if(typeof G.settingsMenu!=='function'||G.settingsMenu.__a18) return; var _sm=G.settingsMenu;
  G.settingsMenu=function(){ _sm.apply(this,arguments); if(G.menuUI&&G.menuUI.title==='Ayarlar'&&!G.menuUI.items.some(function(i){ return i.__a18; })){ var it={t:'18+ İçerik Bilgisi',d:'Ne içerir, yetişkin mekânlarını kapat',closeAfter:true,__a18:1,fn:function(){ setTimeout(adultMenu,0); }}; var L=G.menuUI.items, ix=L.length-2; L.splice(ix<0?L.length:ix,0,it); } };
  G.settingsMenu.__a18=true; });
// test kancası
G.__interiors={IS:IS,DOORS:DOORS,DEFS:DEFS,enter:function(id){ INT=null; FADE=null; G.__intId=id; var D=DEFS[id]; var S=D.build(); INT={D:D,S:S,p:{x:S.spawn.x,y:S.spawn.y,a:0,walk:0},cam:{x:S.spawn.x,y:S.spawn.y}}; G.__inInterior=true; G.__radioForce=D.music||null; },
  exit:function(){ INT=null; OV=null; FADE=null; G.__inInterior=false; G.__radioForce=null; }, get INT(){ return INT; }, get OV(){ return OV; }, doors:DOORS, open:{bj:function(){ startBJ(); },rulet:function(){ startRoulette(); },slot:function(){ startSlots(); },tavla:function(){ startTavla('Test',10,true); },pisti:function(){ startPisti(20); },dans:function(){ startDance(null); },n18:function(){ notice18(function(){}); }},
  setDrunk:function(v){ drunk=v; }, getDrunk:function(){ return drunk; }, X:{mkNpc:mkNpc,npcSay:npcSay,npcGo:npcGo,openOV:openOV,closeOV:closeOV,ovPanel:ovPanel,ovBtn:ovBtn,drawCard:drawCard,newDeck:newDeck,chipRow:chipRow,kumResult:kumResult,pickBuilding:pickBuilding,addDoor:addDoor,enterInterior:enterInterior,exitInterior:exitInterior,switchInterior:switchInterior,fadeTo:fadeTo,label:label,hourIn:hourIn,isave:isave,gday:gday,nightId:nightId,pay:pay,gain:gain,rs:rs,wrapText:wrapText,SUIT:SUIT,RANK:RANK}, match:function(){ return MT; }, newMatch:newMatch };
})();

