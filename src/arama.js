'use strict';
// ===================== arama.js — polis "son görülen yer" arama bölgesi =====================
// Polis seni görmediği anda kesin yerini bilmez: son görüldüğün noktada büyüyen bir arama bölgesi açılır.
// Devriyeler ve yayalar bölgenin içindeki rastgele noktaları tarar. Bölgenin dışındaysan aranma hızla düşer, içindeysen yavaş.
var SZ={on:false,x:0,y:0,r:0,seenT:0};
updHooks.push(function(dt){
  var stars=floor(heat);
  if(stars<1||pl.dead){ SZ.on=false; return; }
  if(unseen<0.05){ SZ.x=pl.x; SZ.y=pl.y; SZ.r=0; SZ.on=false; return; }
  if(unseen>1.5){ if(!SZ.on){ SZ.on=true; SZ.r=240; } SZ.r=min(560+stars*50,SZ.r+dt*(18+stars*4)); }
});
window.policeGoal=function(o){ if(!SZ.on) return pl;
  if(!o.sp||time>o.spT||dist(o.x,o.y,o.sp.x,o.sp.y)<60){ o.spT=time+rnd(3,6); var a=rnd(0,TAU), r=Math.sqrt(Math.random())*SZ.r; o.sp={x:SZ.x+cos(a)*r,y:SZ.y+sin(a)*r}; }
  return o.sp; };
window.szDecayMul=function(){ if(!SZ.on) return 1; return dist(pl.x,pl.y,SZ.x,SZ.y)<SZ.r?0.4:1.4; };
mmHooks.push(function(P,dot,mx0,my0,ms){ if(!SZ.on) return; var c=P(SZ.x,SZ.y), e=P(SZ.x+SZ.r,SZ.y), r=Math.abs(e[0]-c[0]);
  ctx.save(); var on=floor(time*2.5)%2; ctx.fillStyle=on?'rgba(255,60,60,.16)':'rgba(60,120,255,.16)'; ctx.strokeStyle=on?'rgba(255,90,90,.7)':'rgba(90,150,255,.7)'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.arc(c[0],c[1],r,0,TAU); ctx.fill(); ctx.stroke(); ctx.restore(); });
hudHooks.push(function(){ if(!SZ.on||!started) return; var inside=dist(pl.x,pl.y,SZ.x,SZ.y)<SZ.r; var RX=W-insR-66;
  txt(inside?'Arama bölgesindesin — uzaklaş':'Bölgenin dışındasın — sakin kal',(pl.veh?W-insR-12:RX),(pl.veh?176:(pl.ammo>0?132:116)),11,inside?'#ff9a9a':'#9fe3a8','right'); });
window.aramaDbg=SZ;

