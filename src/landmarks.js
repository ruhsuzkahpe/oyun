// landmarks.js — mahalle simgeleri (sözde-3B): Merkez meydanında Saat Kulesi (oyun saatini gösterir),
// Eski Liman açığında Yeditepe Feneri (gece dönen ışık huzmesi), Değirmenbahçe'de yolun üstünden geçen Değirmen Kemeri.
(function(){
window.overlayHooks=window.overlayHooks||[];
if(!window.drawOverlays2) window.drawOverlays2=function(vis){ for(var i=0;i<overlayHooks.length;i++) overlayHooks[i](vis); };
var LM={};
function setSolid(tx,ty){ tiles[ty*MW+tx]=BLDG; }
function initLM(){
  // Saat kulesi: meydan bloğunun kuzeydoğu köşesi (ağacın yerine)
  var mb=null; for(var k in specials) if(specials[k]==='meydan'){ var a=k.split(','); mb={bi:+a[0],bj:+a[1]}; }
  if(mb){ var ox=mb.bi*BP+4, oy=mb.bj*BP+4, tx=ox+3, ty=oy; var cx=(tx+0.5)*T, cy=(ty+0.5)*T;
    for(var i=trees.length-1;i>=0;i--) if(dist(trees[i].x,trees[i].y,cx,cy)<40) trees.splice(i,1);
    setSolid(tx,ty); LM.saat={x:cx,y:cy,s:20}; }
  // Fener: Eski Liman açığında küçük kayalık ada
  LM.fener={x:6.5*T,y:118.5*T};
  // Kemer: Değirmenbahçe'de dikey yol (i=2) üstünde, j=7 ile j=8 arası
  var x=nodeX(2), y=(nodeY(7)+nodeY(8))/2; var tl=floor((x-2*T)/T), tr=floor((x+2*T)/T), tyy=floor(y/T);
  LM.kemer={x:x,y:y,x0:(tl+0.5)*T,x1:(tr+0.5)*T}; setSolid(tl,tyy); setSolid(tr,tyy);
}
window.onBoot.push(initLM);
// --- yardımcılar ---
function P(x,y,h){ return proj(x,y,h); }
function prism(x0,y0,x1,y1,z0,z1,col,topCol){
  var faces=[];
  if(cam.y>y1) faces.push([[x0,y1],[x1,y1],0.78]); if(cam.y<y0) faces.push([[x1,y0],[x0,y0],0.95]);
  if(cam.x>x1) faces.push([[x1,y1],[x1,y0],0.86]); if(cam.x<x0) faces.push([[x0,y0],[x0,y1],0.7]);
  for(var i=0;i<faces.length;i++){ var f=faces[i], a=f[0], b=f[1]; var A0=P(a[0],a[1],z0),B0=P(b[0],b[1],z0),A1=P(a[0],a[1],z1),B1=P(b[0],b[1],z1);
    ctx.fillStyle=shade(col,f[2]); quad(A0[0],A0[1],B0[0],B0[1],B1[0],B1[1],A1[0],A1[1]); ctx.fill(); }
  var t0=P(x0,y0,z1),t1=P(x1,y0,z1),t2=P(x1,y1,z1),t3=P(x0,y1,z1); ctx.fillStyle=topCol||shade(col,1.05); quad(t0[0],t0[1],t1[0],t1[1],t2[0],t2[1],t3[0],t3[1]); ctx.fill();
  return faces;
}
function clockFace(px,py,r){ ctx.fillStyle='#f6f1e1'; ctx.beginPath(); ctx.arc(px,py,r,0,TAU); ctx.fill(); ctx.strokeStyle='#3b2f1e'; ctx.lineWidth=1.4; ctx.stroke();
  var m=clockMin%720, ha=m/720*TAU-PI/2, ma=(clockMin%60)/60*TAU-PI/2; ctx.strokeStyle='#222'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px+cos(ha)*r*0.5,py+sin(ha)*r*0.5); ctx.stroke(); ctx.lineWidth=1.1; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px+cos(ma)*r*0.82,py+sin(ma)*r*0.82); ctx.stroke(); }
function tag(x,y,h,t){ var p=P(x,y,h); ctx.font='bold 11px system-ui,sans-serif'; var w=ctx.measureText(t).width+10; ctx.fillStyle='rgba(15,22,30,.72)'; rr(ctx,p[0]-w/2,p[1]-9,w,17,6); ctx.fill(); ctx.fillStyle='#ffe7a8'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(t,p[0],p[1]); }
// --- saat kulesi ---
function drawSaat(L){ var s=L.s, x0=L.x-s, y0=L.y-s, x1=L.x+s, y1=L.y+s;
  // gölge
  ctx.fillStyle='rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.moveTo(x0,y1); ctx.lineTo(x1,y1); ctx.lineTo(x1+70,y1+46); ctx.lineTo(x0+60,y1+52); ctx.closePath(); ctx.fill();
  prism(x0-4,y0-4,x1+4,y1+4,0,14,'#9c8f7a');
  prism(x0,y0,x1,y1,14,150,'#d9c7a3');
  // saat bölmesi
  var f=prism(x0-3,y0-3,x1+3,y1+3,150,178,'#cbb68e');
  f.forEach(function(F){ var a=F[0],b=F[1], m=P((a[0]+b[0])/2,(a[1]+b[1])/2,164); clockFace(m[0],m[1],8); });
  // sivri çatı
  var tp=P(L.x,L.y,225), c=[P(x0-3,y0-3,178),P(x1+3,y0-3,178),P(x1+3,y1+3,178),P(x0-3,y1+3,178)];
  for(var i=0;i<4;i++){ var a=c[i], b=c[(i+1)%4]; ctx.fillStyle=['#6b3a2a','#7d4532','#5c3123','#8a4d38'][i]; ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.lineTo(tp[0],tp[1]); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle='#e0b84a'; ctx.beginPath(); ctx.arc(tp[0],tp[1],2.5,0,TAU); ctx.fill();
  if(nightK>0.2){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=nightK*0.5; var m=P(L.x,L.y,164), g=ctx.createRadialGradient(m[0],m[1],0,m[0],m[1],40); g.addColorStop(0,'rgba(255,230,170,.9)'); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(m[0],m[1],40,0,TAU); ctx.fill(); ctx.restore(); }
  tag(L.x,L.y,240,'Saat Kulesi');
}
// --- fener ---
function drawFener(L){ var x=L.x,y=L.y;
  ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(x,y,46+Math.sin(time*1.3)*2,34,0,0,TAU); ctx.fill();
  ctx.fillStyle='#6d6a63'; ctx.beginPath(); ctx.ellipse(x,y,40,29,0.3,0,TAU); ctx.fill(); ctx.fillStyle='#837f76'; ctx.beginPath(); ctx.ellipse(x-6,y-4,28,19,0.3,0,TAU); ctx.fill();
  for(var h=0;h<=130;h+=5){ var r=15-h*0.035, p=P(x,y,h); ctx.fillStyle=(floor(h/26)%2)?'#c0392b':'#f2efe8'; ctx.beginPath(); ctx.arc(p[0],p[1],r,0,TAU); ctx.fill(); }
  var top=P(x,y,140); ctx.fillStyle='#2c3e50'; ctx.beginPath(); ctx.arc(top[0],top[1],10,0,TAU); ctx.fill();
  var lit=nightK>0.15||weather.fog>0.3; ctx.fillStyle=lit?'#fff6c2':'#9fb3c2'; ctx.beginPath(); ctx.arc(top[0],top[1],6.5,0,TAU); ctx.fill();
  var cap=P(x,y,152); ctx.fillStyle='#1f2d3a'; ctx.beginPath(); ctx.arc(cap[0],cap[1],7,0,TAU); ctx.fill();
  tag(x,y,170,'Yeditepe Feneri');
}
function fenerBeam(L){ var lit=nightK>0.15||weather.fog>0.3; if(!lit) return; var top=P(L.x,L.y,140), k=max(nightK,weather.fog*0.7);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(var s=0;s<2;s++){ var a=time*0.9+s*PI, len=900; ctx.globalAlpha=0.28*k; var g=ctx.createLinearGradient(top[0],top[1],top[0]+cos(a)*len,top[1]+sin(a)*len); g.addColorStop(0,'rgba(255,245,200,1)'); g.addColorStop(1,'rgba(255,245,200,0)'); ctx.fillStyle=g;
    ctx.beginPath(); ctx.moveTo(top[0],top[1]); ctx.lineTo(top[0]+cos(a-0.09)*len,top[1]+sin(a-0.09)*len); ctx.lineTo(top[0]+cos(a+0.09)*len,top[1]+sin(a+0.09)*len); ctx.closePath(); ctx.fill(); }
  ctx.globalAlpha=0.6*k; var g2=ctx.createRadialGradient(top[0],top[1],0,top[0],top[1],38); g2.addColorStop(0,'rgba(255,250,210,1)'); g2.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g2; ctx.beginPath(); ctx.arc(top[0],top[1],38,0,TAU); ctx.fill();
  ctx.restore(); }
// --- kemer ---
function drawKemer(L){ var y=L.y, d=16, x0=L.x0, x1=L.x1;
  ctx.fillStyle='rgba(0,0,0,0.2)'; ctx.fillRect(x0+40,y+d+10,x1-x0,26);
  prism(x0-24,y-24,x0+24,y+24,0,78,'#b59d7a'); prism(x1-24,y-24,x1+24,y+24,0,78,'#b59d7a');
  var f=prism(x0-24,y-d,x1+24,y+d,78,104,'#c4ab86','#a8946f');
  // kemer kavisleri (yan yüz)
  f.forEach(function(F){ if(F[0][1]!==F[1][1]) return; var fy=F[0][1]; ctx.fillStyle='rgba(40,30,20,0.55)';
    for(var k=0;k<3;k++){ var ax=x0+16+(k+0.5)*(x1-x0-32)/3, w=(x1-x0-32)/3*0.42; var c=P(ax,fy,78), l=P(ax-w,fy,78), r=P(ax+w,fy,78), tt=P(ax,fy,97); ctx.beginPath(); ctx.moveTo(l[0],l[1]); ctx.quadraticCurveTo(l[0],tt[1],c[0],tt[1]); ctx.quadraticCurveTo(r[0],tt[1],r[0],r[1]); ctx.closePath(); ctx.fill(); } });
  // üstte su kanalı
  var a=P(x0-16,y-5,104), b=P(x1+16,y-5,104), c2=P(x1+16,y+5,104), e=P(x0-16,y+5,104); ctx.fillStyle='#5f8fa8'; quad(a[0],a[1],b[0],b[1],c2[0],c2[1],e[0],e[1]); ctx.fill();
  tag(L.x,y,122,'Değirmen Kemeri');
}
overlayHooks.push(function(vis){
  if(LM.kemer&&vis(LM.kemer.x0-160,LM.kemer.y-160,LM.kemer.x1-LM.kemer.x0+320,320)) drawKemer(LM.kemer);
  if(LM.saat&&vis(LM.saat.x-200,LM.saat.y-200,400,400)) drawSaat(LM.saat);
  if(LM.fener&&vis(LM.fener.x-200,LM.fener.y-200,400,400)) drawFener(LM.fener);
});
worldTopHooks.push(function(vis){ if(LM.fener&&dist(cam.x,cam.y,LM.fener.x,LM.fener.y)<1500) fenerBeam(LM.fener); });
// ışık haritasında huzmenin karanlığı delmesi (yoksa gece karartması huzmeyi söndürür)
window.extraLightHooks=window.extraLightHooks||[];
if(!window.extraLights) window.extraLights=function(l,S,z){ for(var i=0;i<extraLightHooks.length;i++) extraLightHooks[i](l,S,z); };
extraLightHooks.push(function(l,S,z){
  var L=LM.fener; if(!L||dist(cam.x,cam.y,L.x,L.y)>1500) return; var lit=nightK>0.15||weather.fog>0.3; if(!lit) return;
  var tp=proj(L.x,L.y,140), t=S(tp[0],tp[1]);
  for(var s=0;s<2;s++){ var a=time*0.9+s*PI, len=900*z; var g=l.createLinearGradient(t[0],t[1],t[0]+cos(a)*len,t[1]+sin(a)*len); g.addColorStop(0,'rgba(0,0,0,0.75)'); g.addColorStop(1,'rgba(0,0,0,0)'); l.fillStyle=g;
    l.beginPath(); l.moveTo(t[0],t[1]); l.lineTo(t[0]+cos(a-0.09)*len,t[1]+sin(a-0.09)*len); l.lineTo(t[0]+cos(a+0.09)*len,t[1]+sin(a+0.09)*len); l.closePath(); l.fill(); }
  var r=60*z; l.globalAlpha=0.9; var gs=l.createRadialGradient(t[0],t[1],0,t[0],t[1],r); gs.addColorStop(0,'rgba(0,0,0,1)'); gs.addColorStop(1,'rgba(0,0,0,0)'); l.fillStyle=gs; l.beginPath(); l.arc(t[0],t[1],r,0,TAU); l.fill(); l.globalAlpha=1;
  // saat kulesi kadranları gece aydınlık
  var Sq=LM.saat; if(Sq){ var sp=S(Sq.x,Sq.y), r2=70*z; var g3=l.createRadialGradient(sp[0],sp[1],0,sp[0],sp[1],r2); g3.addColorStop(0,'rgba(0,0,0,0.8)'); g3.addColorStop(1,'rgba(0,0,0,0)'); l.fillStyle=g3; l.beginPath(); l.arc(sp[0],sp[1],r2,0,TAU); l.fill(); }
});
mmHooks.push(function(Pm,dot){ if(LM.saat) dot(LM.saat.x,LM.saat.y,2.4,'#e0b84a'); if(LM.fener) dot(LM.fener.x,LM.fener.y,2.4,'#ff6b5b'); if(LM.kemer) dot(LM.kemer.x,LM.kemer.y,2.4,'#c4ab86'); });
window.LM=LM;
})();

