'use strict';
// ===================== araçlar: yeni türler, sprite'lar, hasar görselleri =====================
VT.spor={L:44,W:23,maxv:520,acc:700,brake:1000,turn:3.0,grip:7.6,hp:90,mass:0.9,col:'#c0392b',randCol:true,name:'Spor'};
VT.suv={L:47,W:25,maxv:380,acc:480,brake:850,turn:2.5,grip:7.2,hp:150,mass:1.5,col:'#2c3e50',randCol:true,name:'Cip'};
VT.kamyonet={L:52,W:25,maxv:340,acc:420,brake:800,turn:2.3,grip:7,hp:160,mass:1.8,col:'#ecf0f1',randCol:true,name:'Kamyonet'};
VT.motor={L:26,W:10,maxv:460,acc:760,brake:1000,turn:3.6,grip:8.5,hp:60,mass:0.5,col:'#d35400',randCol:true,name:'Motor'};
VT.otobus={L:100,W:29,maxv:280,acc:300,brake:700,turn:1.7,grip:7.5,hp:300,mass:4,col:'#2e86c1',name:'Otobüs'};
VT.ambulans={L:50,W:24,maxv:400,acc:500,brake:900,turn:2.5,grip:7,hp:160,mass:1.5,col:'#f4f6f7',name:'Ambulans'};
VT.taksi.name='Taksi'; VT.araba.name='Sedan'; VT.dolmus.name='Dolmuş'; VT.polis.name='Polis';
// parodi modeller (gerçek marka/model adı ve birebir tasarım yok): kompakt hatchback, kama burunlu süper araba, klasik yerli sedan
VT.hatch={L:38,W:21,maxv:430,acc:560,brake:900,turn:3.0,grip:7.4,hp:85,mass:0.85,col:'#2f6db5',randCol:true,name:'Bosfor Hatch 6'};
VT.super={L:46,W:24,maxv:600,acc:860,brake:1150,turn:3.1,grip:8.2,hp:80,mass:0.95,col:'#a4d23a',randCol:false,name:'Furia V12'};
VT.sahan={L:44,W:21,maxv:340,acc:400,brake:700,turn:2.6,grip:6.6,hp:110,mass:1.0,col:'#f2efe6',randCol:false,name:'Şahan 1.6'};
var MODEL_COL={super:['#a4d23a','#ff8c1a','#ffd23f','#e8283c','#1b1b22','#7a2bb8'],sahan:['#f2efe6','#c0392b','#2f5d8a','#d9c9a3','#3a6b3a','#7a4a2a'],hatch:null};
function modelOf(t){ if(t==='araba'){ var r=Math.random(); return r<.3?'hatch':r<.42?'sahan':'araba'; } if(t==='spor'&&Math.random()<.35) return 'super'; return t; }
window.modelCol=function(t){ var L=MODEL_COL[t]; return L?L[Math.floor(Math.random()*L.length)]:null; };
function pickTrafficType(){ return modelOf(pickTrafficType0()); }
function pickTrafficType0(){ var r=Math.random(); return r<.03?'otobus':r<.2?'taksi':r<.3?'dolmus':r<.37?'polis':r<.45?'motor':r<.52?'suv':r<.58?'kamyonet':r<.62?'spor':'araba'; }
function pickParkType(rng){ return modelOf(pickParkType0(rng)); }
function pickParkType0(rng){ var r=rng(); return r<.16?'taksi':r<.22?'dolmus':r<.30?'motor':r<.4?'suv':r<.47?'kamyonet':r<.52?'spor':'araba'; }
function carSprite(v){
  var key=v.type+v.color; if(spriteCache[key]) return spriteCache[key];
  var S=3, L=v.L, Wd=v.Wd, pad=6;
  var c=mkCanvas((L+pad*2)*S,(Wd+pad*2)*S), g=c.getContext('2d'); g.scale(S,S); g.translate(L/2+pad,Wd/2+pad);
  var col=v.color, t=v.type;
  if(t==='motor'){ drawMotorSprite(g,v,col); spriteCache[key]=c; return c; }
  // tekerlekler
  g.fillStyle='#151515'; var wx=L*0.3, ww=Math.min(9,L*0.18);
  [[wx,-Wd/2-0.8],[wx,Wd/2-2.2],[-wx,-Wd/2-0.8],[-wx,Wd/2-2.2]].forEach(function(p){ rr(g,p[0]-ww/2,p[1],ww,3,1); g.fill(); });
  if(t==='otobus'){ g.fillRect(-L*0.15-4,-Wd/2-0.8,8,3); g.fillRect(-L*0.15-4,Wd/2-2.2,8,3); }
  // gövde gölgesi + gövde
  var grd=g.createLinearGradient(0,-Wd/2,0,Wd/2); grd.addColorStop(0,shade(col,0.62)); grd.addColorStop(0.22,shade(col,1.0)); grd.addColorStop(0.5,shade(col,1.18)); grd.addColorStop(0.78,shade(col,1.0)); grd.addColorStop(1,shade(col,0.6));
  g.fillStyle=grd; var rad=t==='otobus'||t==='kamyonet'||t==='dolmus'?4:7; rr(g,-L/2,-Wd/2,L,Wd,rad); g.fill();
  g.strokeStyle=shade(col,0.45); g.lineWidth=0.8; g.stroke();
  if(t==='otobus'){
    g.fillStyle='#1d5f8a'; g.fillRect(-L/2+2,-Wd/2+1,L-4,3); g.fillRect(-L/2+2,Wd/2-4,L-4,3);
    g.fillStyle='#dfe7ee'; rr(g,-L/2+4,-Wd/2+4.5,L-14,Wd-9,3); g.fill();
    g.fillStyle='#9aa7b3'; for(var i=0;i<3;i++){ g.fillRect(-L*0.3+i*L*0.22,-5,12,10); }
    g.fillStyle='#22313f'; g.fillRect(L/2-9,-Wd/2+2.5,7,Wd-5);
    g.fillStyle='#f5c518'; g.fillRect(L/2-2,-Wd/2+2,1.5,Wd-4);
  } else if(t==='dolmus'||t==='ambulans'){
    g.fillStyle=t==='dolmus'?'#2a5db0':'#d62828'; g.fillRect(-L/2+3,-Wd/2+0.6,L-6,2); g.fillRect(-L/2+3,Wd/2-2.6,L-6,2);
    g.fillStyle=shade(col,1.08); rr(g,-L/2+4,-Wd/2+3.5,L*0.68,Wd-7,3); g.fill();
    g.fillStyle='#22313f'; rr(g,L*0.2,-Wd/2+2.5,L*0.14,Wd-5,2); g.fill();
    g.strokeStyle='rgba(0,0,0,.25)'; g.lineWidth=0.6; for(i=0;i<3;i++){ g.beginPath(); g.moveTo(-L/2+6,-Wd/2+5+i*((Wd-10)/2)); g.lineTo(L*0.15,-Wd/2+5+i*((Wd-10)/2)); g.stroke(); }
    if(t==='ambulans'){ g.fillStyle='#d62828'; g.fillRect(-8,-2,16,4); g.fillRect(-2,-8,4,16); }
    else { g.fillStyle='#f5c518'; g.fillRect(L*0.05,-3,5,6); }
  } else if(t==='kamyonet'){
    g.fillStyle='#22313f'; rr(g,L*0.12,-Wd/2+2.5,L*0.13,Wd-5,2); g.fill();
    g.fillStyle=shade(col,1.1); rr(g,-L*0.02,-Wd/2+3,L*0.14,Wd-6,2); g.fill();
    g.fillStyle=shade(col,0.7); g.fillRect(-L/2+2,-Wd/2+2,L*0.44,Wd-4); g.fillStyle=shade(col,0.55); g.fillRect(-L/2+4,-Wd/2+4,L*0.4,Wd-8);
    g.fillStyle='#8a6b3a'; g.fillRect(-L*0.4,-4,9,8); g.fillRect(-L*0.22,-6,7,6);
  } else {
    // sedan / taksi / polis / spor / suv
    var wsx=t==='spor'?L*0.02:L*0.08, wsw=t==='spor'?L*0.2:L*0.15;
    var wg=g.createLinearGradient(wsx,0,wsx+wsw,0); wg.addColorStop(0,'#1b2633'); wg.addColorStop(1,'#3d5266');
    g.fillStyle=wg; g.beginPath(); g.moveTo(wsx,-Wd/2+2.5); g.lineTo(wsx+wsw,-Wd/2+4); g.lineTo(wsx+wsw,Wd/2-4); g.lineTo(wsx,Wd/2-2.5); g.closePath(); g.fill();
    g.fillStyle='rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(wsx+wsw*0.3,-Wd/2+3.5); g.lineTo(wsx+wsw*0.55,-Wd/2+4); g.lineTo(wsx+wsw*0.25,Wd/2-4); g.lineTo(wsx+wsw*0.05,Wd/2-4); g.closePath(); g.fill();
    var rx0=t==='suv'?-L*0.34:-L*0.26, rx1=wsx;
    g.fillStyle='#22313f'; g.fillRect(rx0,-Wd/2+1.6,rx1-rx0,1.6); g.fillRect(rx0,Wd/2-3.2,rx1-rx0,1.6);
    g.fillStyle=shade(col,1.12); rr(g,rx0,-Wd/2+3.2,rx1-rx0,Wd-6.4,2.5); g.fill();
    g.fillStyle='#1b2633'; g.beginPath(); g.moveTo(rx0-L*0.1,-Wd/2+3.5); g.lineTo(rx0,-Wd/2+3.2); g.lineTo(rx0,Wd/2-3.2); g.lineTo(rx0-L*0.1,Wd/2-3.5); g.closePath(); g.fill();
    g.strokeStyle=shade(col,0.75); g.lineWidth=0.6; g.beginPath(); g.moveTo(wsx+wsw+2,-Wd/2+4.5); g.lineTo(L/2-3,-Wd/2+5); g.moveTo(wsx+wsw+2,Wd/2-4.5); g.lineTo(L/2-3,Wd/2-5); g.stroke();
    g.fillStyle=shade(col,0.7); g.fillRect(wsx+1,-Wd/2-1.6,2.5,1.8); g.fillRect(wsx+1,Wd/2-0.2,2.5,1.8);
    if(t==='suv'){ g.strokeStyle='#555'; g.lineWidth=0.8; for(i=0;i<3;i++){ g.beginPath(); g.moveTo(rx0+2+i*((rx1-rx0-4)/2),-Wd/2+4); g.lineTo(rx0+2+i*((rx1-rx0-4)/2),Wd/2-4); g.stroke(); } }
    if(t==='spor'){ g.fillStyle='rgba(255,255,255,.8)'; g.fillRect(-L/2,-2.2,L,1.5); g.fillRect(-L/2,0.7,L,1.5); g.fillStyle='#111'; g.fillRect(-L/2+0.5,-Wd/2+2,2,Wd-4); }
    if(t==='taksi'){
      g.fillStyle='#111'; for(var k=0;k<6;k++){ g.fillRect(-L*0.32+k*4,-Wd/2+0.2,2,1.4); g.fillRect(-L*0.32+k*4+2,Wd/2-1.6,2,1.4); }
      g.fillStyle='#fffbe0'; rr(g,-L*0.12,-3.5,6,7,1); g.fill(); g.strokeStyle='#333'; g.lineWidth=0.6; g.stroke();
      g.fillStyle='#d62828'; g.font='bold 2.6px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.save(); g.translate(-L*0.12+3,0); g.rotate(PI/2); g.fillText('TAKSİ',0,0.2); g.restore();
    }
    if(t==='polis'){
      g.fillStyle='#1f4fa0'; g.fillRect(-L*0.3,-Wd/2+0.4,L*0.52,1.6); g.fillRect(-L*0.3,Wd/2-2,L*0.52,1.6);
      g.fillStyle='#222'; g.fillRect(-L*0.1,-Wd/2+4,3,Wd-8); g.fillStyle='#e74c3c'; g.fillRect(-L*0.1,-Wd/2+4,3,(Wd-8)/2); g.fillStyle='#2f7bd6'; g.fillRect(-L*0.1,0,3,(Wd-8)/2);
      g.fillStyle='#1f4fa0'; g.font='bold 3.6px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.save(); g.translate(L*0.34,0); g.rotate(PI/2); g.fillText('POLİS',0,0.3); g.restore();
    }
  }
  // farlar & stoplar
  g.fillStyle='#fff8d0'; rr(g,L/2-2.6,-Wd/2+1.6,2.4,3.6,1); g.fill(); rr(g,L/2-2.6,Wd/2-5.2,2.4,3.6,1); g.fill();
  g.fillStyle='#b3171d'; g.fillRect(-L/2,-Wd/2+1.6,1.8,3.6); g.fillRect(-L/2,Wd/2-5.2,1.8,3.6);
  spriteCache[key]=c; return c;
}
function drawMotorSprite(g,v,col){
  var L=v.L,Wd=v.Wd;
  g.fillStyle='#111'; rr(g,L*0.22,-1.6,7,3.2,1.5); g.fill(); rr(g,-L/2,-1.8,7,3.6,1.5); g.fill();
  var grd=g.createLinearGradient(0,-Wd/2,0,Wd/2); grd.addColorStop(0,shade(col,.6)); grd.addColorStop(.5,shade(col,1.2)); grd.addColorStop(1,shade(col,.6));
  g.fillStyle=grd; rr(g,-L*0.3,-Wd/2+1.5,L*0.62,Wd-3,3); g.fill();
  g.fillStyle='#333'; g.fillRect(-L*0.22,-2,L*0.25,4);
  g.strokeStyle='#888'; g.lineWidth=1; g.beginPath(); g.moveTo(L*0.18,-Wd/2-1.5); g.lineTo(L*0.18,Wd/2+1.5); g.stroke();
  g.fillStyle='#fff8d0'; g.fillRect(L/2-2,-1.2,2,2.4);
}
// sürücü/kaskı çiz (motor)
function drawRider(v){
  ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a);
  ctx.fillStyle=v.driver==='player'?'#d62828':'#34495e'; ctx.beginPath(); ctx.ellipse(-2,0,4.5,6.5,0,0,TAU); ctx.fill();
  ctx.fillStyle=v.driver==='player'?'#f5c518':'#222'; ctx.beginPath(); ctx.arc(0,0,3.6,0,TAU); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(-0.8,-1,1.4,0,TAU); ctx.fill();
  ctx.restore();
}
function drawVehicle(v){
  var sp=carSprite(v);
  // gölge
  ctx.save(); ctx.translate(v.x+3,v.y+4); ctx.rotate(v.a); ctx.fillStyle='rgba(0,0,0,.28)'; rr(ctx,-v.L/2,-v.Wd/2,v.L,v.Wd,5); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a);
  if(v.dead){ ctx.filter&&(ctx.filter='none'); }
  ctx.drawImage(sp,-sp.width/6,-sp.height/6,sp.width/3,sp.height/3);
  var L=v.L,Wd=v.Wd;
  if(v.dead){ ctx.fillStyle='rgba(20,20,20,.82)'; rr(ctx,-L/2,-Wd/2,L,Wd,6); ctx.fill(); ctx.fillStyle='rgba(255,120,30,'+(0.3+0.3*sin(time*20))+')'; if(v.deadT<6){ ctx.beginPath(); ctx.arc(0,0,6,0,TAU); ctx.fill(); } ctx.restore(); return; }
  // kir
  if(v.dirt>0.25){ ctx.fillStyle='rgba(110,85,50,'+((v.dirt-0.25)*0.35)+')'; rr(ctx,-L/2,-Wd/2,L,Wd,6); ctx.fill(); }
  // hasar
  var hf=v.hp/v.P.hp;
  if(hf<0.7){ ctx.fillStyle='rgba(30,30,30,.35)'; ctx.beginPath(); ctx.ellipse(L*0.35,-Wd*0.25,5,3,0.3,0,TAU); ctx.fill(); }
  if(hf<0.5){ ctx.beginPath(); ctx.ellipse(-L*0.3,Wd*0.25,6,3,-0.4,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=0.7; ctx.beginPath(); ctx.moveTo(L*0.12,-4); ctx.lineTo(L*0.18,1); ctx.lineTo(L*0.14,5); ctx.moveTo(L*0.18,1); ctx.lineTo(L*0.22,-2); ctx.stroke(); }
  if(hf<0.3){ ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(L/2-3,-Wd/2+1,3,Wd-2); }
  // fren lambası
  var braking=v.driver&&v.inp&&(v.inp.hb||(v.inp.thr<-0.1&&(v.fwd||0)>5));
  if(braking||nightK>0.4){ ctx.fillStyle=braking?'rgba(255,40,40,.95)':'rgba(200,20,20,.7)'; ctx.fillRect(-L/2-0.5,-Wd/2+1.5,2.5,3.8); ctx.fillRect(-L/2-0.5,Wd/2-5.3,2.5,3.8);
    if(braking){ ctx.fillStyle='rgba(255,30,30,.25)'; ctx.beginPath(); ctx.arc(-L/2,0,Wd*0.6,0,TAU); ctx.fill(); } }
  // polis lambası
  if((v.type==='polis'||v.type==='ambulans')&&(v.mode==='chase'||v.siren||(v.driver==='player'&&heat>0))){
    var on=floor(time*8)%2; ctx.fillStyle=on?'rgba(255,30,30,.95)':'rgba(40,110,255,.95)'; ctx.fillRect(-L*0.1,on?-Wd/2+4:0,3,(Wd-8)/2);
    ctx.fillStyle=on?'rgba(255,30,30,.22)':'rgba(40,110,255,.22)'; ctx.beginPath(); ctx.arc(-L*0.1,on?-5:5,22,0,TAU); ctx.fill();
  }
  if(v.hornT>0){ ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(L/2,0,10,-0.8,0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(L/2,0,17,-0.7,0.7); ctx.stroke(); }
  ctx.restore();
  if(v.type==='motor'&&v.driver) drawRider(v);
  if(v.burning>0||(v.dead&&v.wreckFire>0)){ if(window.drawCarFire) drawCarFire(v); }
}
// kir birikimi
updHooks.push(function(dt){ for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.driver&&!v.dead){ v.dirt=min(1,(v.dirt||0)+dt*0.002*(1+weather.wet*3)); } } });

