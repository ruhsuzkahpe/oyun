// ===== Görsel kalite katmanı: AO, duvar gradyanları, balkonlar, termosifonlar, ağaç sprite'ları, renk derecelendirme, bloom, ıslak yansımalar =====
'use strict';
function fxHigh(){ return !window.fxLowAuto&&(!window.settings||settings.kalite!=='dusuk'); }
// --- zemin parçaları: ambient occlusion ---
function renderChunk(cx,cy){
  var c=renderChunkBase(cx,cy), g=c.getContext('2d'), x0=cx*CHW, y0=cy*CHW, bx0=x0-60, by0=y0-60, bx1=x0+CHW+60, by1=y0+CHW+60, i;
  for(i=0;i<buildings.length;i++){ var b=buildings[i]; if(!b.h3||b.kind==='fountain') continue; if(b.x>bx1||b.x+b.w<bx0||b.y>by1||b.y+b.h<by0) continue;
    for(var k=0;k<4;k++){ g.strokeStyle='rgba(0,0,0,'+(0.13-k*0.028)+')'; g.lineWidth=3+k*4; g.strokeRect(b.x,b.y,b.w,b.h); } }
  // kaldırım kenarı (yolda bordür gölgesi) & ağaç dipleri
  var tx0=cx*CHT, ty0=cy*CHT; g.fillStyle='rgba(0,0,0,.16)';
  for(var ty=ty0;ty<ty0+CHT;ty++) for(var tx=tx0;tx<tx0+CHT;tx++){ if(tget(tx,ty)!==ROAD) continue; var px=tx*T,py=ty*T;
    if(tget(tx,ty-1)===SIDE) g.fillRect(px,py,T,3); if(tget(tx,ty+1)===SIDE) g.fillRect(px,py+T-2,T,2); if(tget(tx-1,ty)===SIDE) g.fillRect(px,py,3,T); if(tget(tx+1,ty)===SIDE) g.fillRect(px+T-2,py,2,T); }
  for(i=0;i<trees.length;i++){ var t=trees[i]; if(t.x<bx0||t.x>bx1||t.y<by0||t.y>by1) continue; var gr=g.createRadialGradient(t.x,t.y,0,t.x,t.y,t.r*0.9); gr.addColorStop(0,'rgba(0,0,0,.28)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.beginPath(); g.arc(t.x,t.y,t.r*0.9,0,TAU); g.fill(); }
  // rögar & yol yaması çeşitliliği
  for(ty=ty0;ty<ty0+CHT;ty++) for(tx=tx0;tx<tx0+CHT;tx++){ if(tget(tx,ty)!==ROAD) continue; var h=hash2(tx*3+11,ty*5+7); if(h<0.06){ g.fillStyle='rgba(20,20,22,.18)'; g.fillRect(tx*T+h*200%30,ty*T+8,14+h*120,10+h*60); } else if(h>0.985){ g.strokeStyle='rgba(15,15,15,.35)'; g.lineWidth=0.8; g.beginPath(); g.moveTo(tx*T+5,ty*T+20); g.lineTo(tx*T+18,ty*T+26); g.lineTo(tx*T+30,ty*T+22); g.lineTo(tx*T+40,ty*T+31); g.stroke(); } }
  return c;
}
// --- duvarlar: tabanda AO, üstte ışık, balkonlar, kornişler ---
function drawWall(b,ax,ay,bx,by,AX,AY,BX,BY,k){
  drawWallBase(b,ax,ay,bx,by,AX,AY,BX,BY,k);
  if(!fxHigh()) return;
  var mx=(ax+bx)/2,my=(ay+by)/2,MX=(AX+BX)/2,MY=(AY+BY)/2;
  var gr=ctx.createLinearGradient(mx,my,MX,MY); gr.addColorStop(0,'rgba(0,0,0,.32)'); gr.addColorStop(0.25,'rgba(0,0,0,.06)'); gr.addColorStop(0.85,'rgba(255,255,255,0)'); gr.addColorStop(1,'rgba(255,255,255,.12)');
  ctx.fillStyle=gr; quad(ax,ay,bx,by,BX,BY,AX,AY); ctx.fill();
  var n=b.floors||1;
  if((b.kind==='flat'||b.kind==='tiled')&&n>=3&&!b.name){ // apartman balkonları
    ctx.strokeStyle='rgba(235,235,235,.75)'; ctx.lineWidth=1.3; for(var i=1;i<n;i++){ if(hash2(i,floor(b.seed||1))<0.45) continue; var t=(i+0.78)/n;
      var p0x=lerp(ax,AX,t),p0y=lerp(ay,AY,t),p1x=lerp(bx,BX,t),p1y=lerp(by,BY,t); ctx.beginPath(); ctx.moveTo(lerp(p0x,p1x,.08),lerp(p0y,p1y,.08)); ctx.lineTo(lerp(p0x,p1x,.92),lerp(p0y,p1y,.92)); ctx.stroke(); } }
  // çatı korniş çizgisi
  ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(AX,AY); ctx.lineTo(BX,BY); ctx.stroke();
}
// --- çatılar: termosifon, klima, baca, parapet AO ---
function roofExtras(g,b){
  roofExtrasBase(g,b);
  var x=b.x,y=b.y,w=b.w,h=b.h,r=mulberry((b.seed||1)*57+3),i;
  if(b.kind==='flat'){
    for(i=0;i<4;i++){ g.strokeStyle='rgba(0,0,0,'+(0.12-i*0.025)+')'; g.lineWidth=2+i*3; g.strokeRect(x+3,y+3,w-6,h-6); }
    g.strokeStyle='rgba(255,255,255,.2)'; g.lineWidth=2; g.strokeRect(x+1.5,y+1.5,w-3,h-3);
    var nt=floor(r()*3); for(i=0;i<nt;i++){ var tx=x+12+r()*(w-50), ty=y+12+r()*(h-40); // termosifon: panel + tank
      g.fillStyle='#1d3c5e'; g.fillRect(tx,ty+8,22,14); g.strokeStyle='#9cb8d6'; g.lineWidth=0.6; for(var q=1;q<4;q++){ g.beginPath(); g.moveTo(tx+q*5.5,ty+8); g.lineTo(tx+q*5.5,ty+22); g.stroke(); }
      var tg=g.createLinearGradient(tx,ty,tx,ty+7); tg.addColorStop(0,'#fafafa'); tg.addColorStop(1,'#a9adb3'); g.fillStyle=tg; rr(g,tx-1,ty,24,7,3.5); g.fill(); g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(tx,ty+22,22,2); }
    var na=floor(r()*3); for(i=0;i<na;i++){ var ax=x+8+r()*(w-26), ay=y+8+r()*(h-22); g.fillStyle='#d5d8dc'; g.fillRect(ax,ay,14,10); g.fillStyle='#7f8c8d'; g.beginPath(); g.arc(ax+7,ay+5,3.6,0,TAU); g.fill(); g.fillStyle='rgba(0,0,0,.22)'; g.fillRect(ax+2,ay+10,14,2); }
  } else if(b.kind==='tiled'){
    var nc=1+floor(r()*2); for(i=0;i<nc;i++){ var cx=x+w*(0.2+r()*0.6), cy=y+h*(0.2+r()*0.6); g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(cx+2,cy+2,9,9); g.fillStyle='#8e4b3a'; g.fillRect(cx,cy,9,9); g.fillStyle='#2b2b2b'; g.fillRect(cx+2,cy+2,5,5); }
    g.fillStyle='rgba(255,255,255,.06)'; g.fillRect(x,y,w,h*0.5);
  }
}
// --- ağaçlar: önceden çizilmiş yaprak sprite'ları ---
var treeSpr={};
function treeSprite(r,c){ var k=Math.round(r)+c; if(treeSpr[k]) return treeSpr[k]; var S=2, D=Math.ceil(r*2.6), cv2=mkCanvas(D*S,D*S), g=cv2.getContext('2d'); g.scale(S,S); var m=D/2, rg=mulberry(Math.round(r)*13+c.length);
  g.fillStyle=shade(c,0.62); g.beginPath(); g.arc(m,m,r*1.02,0,TAU); g.fill();
  for(var i=0;i<14;i++){ var a=rg()*TAU, d=rg()*r*0.55, rr2=r*(0.32+rg()*0.25); g.fillStyle=shade(c,0.78+rg()*0.25); g.beginPath(); g.arc(m+cos(a)*d,m+sin(a)*d,rr2,0,TAU); g.fill(); }
  for(i=0;i<9;i++){ var a2=-2.4+rg()*1.6, d2=r*(0.25+rg()*0.45); g.fillStyle=shade(c,1.15+rg()*0.2); g.beginPath(); g.arc(m+cos(a2)*d2,m+sin(a2)*d2,r*(0.14+rg()*0.14),0,TAU); g.fill(); }
  var hl=g.createRadialGradient(m-r*0.4,m-r*0.4,0,m,m,r*1.1); hl.addColorStop(0,'rgba(255,255,220,.22)'); hl.addColorStop(0.6,'rgba(255,255,220,0)'); hl.addColorStop(1,'rgba(0,0,0,.22)'); g.fillStyle=hl; g.beginPath(); g.arc(m,m,r*1.02,0,TAU); g.fill();
  treeSpr[k]={c:cv2,D:D}; return treeSpr[k]; }
function drawTree3D(t){
  var p=proj(t.x,t.y,34+t.r), sw=sin(time*1.3+t.x*0.01)*(1+weather.rain*2);
  ctx.strokeStyle='#5a3d22'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(t.x,t.y); ctx.lineTo(p[0],p[1]); ctx.stroke();
  var s=treeSprite(t.r,t.c); ctx.drawImage(s.c,p[0]-s.D/2+sw,p[1]-s.D/2,s.D,s.D);
}
// --- renk derecelendirme + bloom + ıslak yansımalar ---
var GRADES=[[0,'#1a2a6c',0.30],[5,'#2a3a7c',0.25],[6.5,'#ff9a5a',0.22],[9,'#fff3d6',0.10],[13,'#ffffff',0.0],[16.5,'#ffe0b0',0.10],[18.5,'#ff7a4a',0.26],[20,'#5a3a8c',0.28],[22,'#1a2a6c',0.30],[24,'#1a2a6c',0.30]];
function gradeAt(h){ for(var i=0;i<GRADES.length-1;i++){ var a=GRADES[i],b=GRADES[i+1]; if(h>=a[0]&&h<=b[0]){ var k=(h-a[0])/(b[0]-a[0]); return [a[1],b[1],k,lerp(a[2],b[2],k)]; } } return ['#fff','#fff',0,0]; }
function hexMix(a,b,k){ var pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16); var r=Math.round(lerp(pa>>16,pb>>16,k)),g=Math.round(lerp((pa>>8)&255,(pb>>8)&255,k)),bl=Math.round(lerp(pa&255,pb&255,k)); return 'rgb('+r+','+g+','+bl+')'; }
var glowSpr=null;
function mkGlow(){ glowSpr=mkCanvas(64,64); var g=glowSpr.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.25,'rgba(255,255,255,.45)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); }
var tintCache={};
function tintGlow(col){ if(!glowSpr) mkGlow(); if(tintCache[col]) return tintCache[col]; var c=mkCanvas(64,64), g=c.getContext('2d'); g.drawImage(glowSpr,0,0); g.globalCompositeOperation='source-in'; g.fillStyle=col; g.fillRect(0,0,64,64); tintCache[col]=c; return c; }
worldTopHooks.push(function(vis){
  if(!fxHigh()) return; var nk=darknessAt(gameHour()), wet=weather.wet;
  if(nk<0.15&&wet<0.2) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  var i,v,c,s;
  if(nk>0.15){ ctx.globalAlpha=min(1,nk*1.2);
    for(i=0;i<vehicles.length;i++){ v=vehicles[i]; if(v.dead||v.sleep||!v.driver||!vis(v.x-60,v.y-60,120,120)) continue; c=cos(v.a); s=sin(v.a);
      var hx=v.x+c*v.L*0.5, hy=v.y+s*v.L*0.5, px=-s*v.Wd*0.32, py=c*v.Wd*0.32; ctx.drawImage(tintGlow('#fff2c0'),hx+px-12,hy+py-12,24,24); ctx.drawImage(tintGlow('#fff2c0'),hx-px-12,hy-py-12,24,24);
      var tx=v.x-c*v.L*0.5, ty=v.y-s*v.L*0.5, br=(v.inp&&v.inp.thr<-0.1)?26:16; ctx.drawImage(tintGlow('#ff2a2a'),tx+px-br/2,ty+py-br/2,br,br); ctx.drawImage(tintGlow('#ff2a2a'),tx-px-br/2,ty-py-br/2,br,br); }
    for(i=0;i<lamps.length;i++){ var l=lamps[i]; if(!vis(l.x-40,l.y-40,80,80)) continue; var p=proj(l.x,l.y,62); ctx.drawImage(tintGlow('#ffc860'),p[0]-14,p[1]-14,28,28); } }
  if(wet>0.2){ ctx.globalAlpha=min(0.35,(wet-0.2)*0.5)*(0.3+nk*0.7);
    for(i=0;i<lamps.length;i++){ var l2=lamps[i]; if(!vis(l2.x-40,l2.y-40,80,120)) continue; ctx.save(); ctx.translate(l2.x,l2.y+22); ctx.scale(0.22,1.25); ctx.drawImage(tintGlow('#e0a040'),-30,-30,60,60); ctx.restore(); }
    for(i=0;i<vehicles.length;i++){ v=vehicles[i]; if(v.dead||v.sleep||!v.driver||!vis(v.x-60,v.y-60,120,120)) continue; c=cos(v.a); s=sin(v.a); ctx.save(); ctx.translate(v.x+c*v.L*0.9,v.y+s*v.L*0.9); ctx.rotate(v.a); ctx.scale(1.8,0.5); ctx.drawImage(tintGlow('#fff2c0'),-20,-20,40,40); ctx.restore(); } }
  ctx.restore();
});
// ekran sonrası: renk derecelendirme + vinyet zaten var
function postFx(){
  if(!fxHigh()||isTouch) return; /* soft-light tam ekran karışımı telefonda çok pahalı */ if(window.settings&&settings.kalite==='oto'&&window.fxBudget===false) return; var G=gradeAt(gameHour()); if(G[3]<0.01) return;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation='soft-light'; ctx.globalAlpha=G[3]*1.6; ctx.fillStyle=hexMix(G[0],G[1],G[2]); ctx.fillRect(0,0,cv.width,cv.height); ctx.restore();
}

