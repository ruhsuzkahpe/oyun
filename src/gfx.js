'use strict';
// ===================== GFX: dokular, zemin parçaları, sözde-3D binalar =====================
var CHMAX=36, CHT=8, CHW=CHT*T, chunkCache=new Map(), CR=1.5, chunkBudget=0, HC=950;
var PAT={}, lamps=[], puddles=[], gfxReady=false;
function mkCanvas(w,h){ var c=document.createElement('canvas'); c.width=Math.max(1,w|0); c.height=Math.max(1,h|0); return c; }
function makePatterns(){
  var c,g,r,i,x,y;
  // asfalt
  c=mkCanvas(128,128); g=c.getContext('2d'); r=mulberry(11);
  g.fillStyle='#3d4249'; g.fillRect(0,0,128,128);
  for(i=0;i<1400;i++){ g.fillStyle=r()<.5?'rgba(255,255,255,'+(0.03+r()*0.05)+')':'rgba(0,0,0,'+(0.05+r()*0.08)+')'; g.fillRect(r()*128,r()*128,1+r()*1.6,1+r()*1.6); }
  for(i=0;i<5;i++){ g.strokeStyle='rgba(0,0,0,.18)'; g.lineWidth=0.8; g.beginPath(); x=r()*128;y=r()*128; g.moveTo(x,y); for(var k=0;k<4;k++){ x+=r()*14-7; y+=r()*14-7; g.lineTo(x,y);} g.stroke(); }
  PAT.asphalt=c;
  // kaldırım (kilit taşı)
  c=mkCanvas(48,48); g=c.getContext('2d'); r=mulberry(12);
  g.fillStyle='#b9b3a5'; g.fillRect(0,0,48,48);
  for(y=0;y<48;y+=8){ var off=(y/8)%2?8:0; for(x=-16;x<48;x+=16){ var v=0.9+r()*0.18; g.fillStyle=shade('#c8c2b3',v); g.fillRect(x+off+0.6,y+0.6,14.8,6.8); } }
  PAT.side=c;
  // çim
  c=mkCanvas(64,64); g=c.getContext('2d'); r=mulberry(13);
  g.fillStyle='#5c9c4b'; g.fillRect(0,0,64,64);
  for(i=0;i<500;i++){ g.fillStyle=r()<.5?'rgba(120,190,90,.35)':'rgba(30,80,30,.25)'; g.fillRect(r()*64,r()*64,1,2+r()*2); }
  PAT.grass=c;
  // arnavut kaldırımı
  c=mkCanvas(48,48); g=c.getContext('2d'); r=mulberry(14);
  g.fillStyle='#8f8574'; g.fillRect(0,0,48,48);
  for(y=0;y<48;y+=6){ for(x=(y/6)%2?3:0;x<48;x+=6){ g.fillStyle=shade('#c4b89c',0.82+r()*0.28); g.beginPath(); g.ellipse(x+3,y+3,2.6,2.3,r()*3,0,TAU); g.fill(); } }
  PAT.cobble=c;
  // tahta iskele
  c=mkCanvas(48,48); g=c.getContext('2d'); r=mulberry(15);
  for(y=0;y<48;y+=8){ g.fillStyle=shade('#a57c4f',0.85+r()*0.25); g.fillRect(0,y,48,7.2); g.fillStyle='rgba(50,30,10,.35)'; g.fillRect(r()*40,y+3,1.5,1.5); }
  PAT.plank=c;
  // meydan taşı
  c=mkCanvas(48,48); g=c.getContext('2d'); r=mulberry(16);
  g.fillStyle='#bdb39c'; g.fillRect(0,0,48,48);
  for(y=0;y<48;y+=12) for(x=0;x<48;x+=12){ g.fillStyle=shade('#d6ccb2',0.9+r()*0.15); g.fillRect(x+0.7,y+0.7,10.6,10.6); }
  PAT.plaza=c;
}
// mahalle karakteri: çatı/duvar paleti ve kat yüksekliği (Eski Çarşı kiremit-turuncu, Liman gri-mavi, Yeşiltepe beyaz villalar...)
var DSTY={
 'Eski Çarşı':{roof:['#b5472f','#c4553a','#a63d26','#d0663f','#9c4a2e','#c9603a'],wall:['#e6c9a0','#d9b48a','#ecd5b0','#cfa77c'],h:0.8},
 'Eski Liman':{roof:['#7d8a96','#6e7b85','#8f9aa3','#a3a79c','#5f6b73'],wall:['#b8bcb6','#a9b0b2','#c2bfb4','#9aa3a6'],h:0.78},
 'Yeşiltepe':{roof:['#c4553a','#8c3b2b','#e8e2d6','#b9c4d6','#d7d0c0','#7a8f6a'],wall:['#f3eee4','#ebe4d6','#f6f1e8','#e2dccd'],h:1.2},
 'Sahil Mahallesi':{roof:['#9fc9c4','#e8a87c','#f0c9a8','#a9c6e0','#d9b8d0','#e6c27a'],wall:['#f2e6d8','#dfeef0','#f5dccb','#e6e0f0'],h:1.1},
 'Değirmenbahçe':{roof:['#8d8d8d','#a1887f','#9e9a90','#7f7a70','#b0a89a'],wall:['#c9c2b4','#bdb6a8','#d0c7b6','#b4ad9e'],h:1.15},
 'Çınaraltı':{roof:['#8fb08a','#a1887f','#b5472f','#6f8f6a','#c9a87a'],wall:['#d9cbb0','#cbbf9f','#e0d4bc','#c5b89c'],h:0.95},
 'Sanayi':{roof:['#6e7b85','#7f8c8d','#5d6d7e','#95a5a6','#a04030'],wall:['#a8a39a','#9a958c','#b3ada2','#8f8a80'],h:0.62},
 'Yenişehir':{roof:['#2c3e50','#34495e','#4a6070','#22313f','#3d566e'],wall:['#9fc3d8','#b5d3e6','#8fb3c8','#c8dde8'],h:1.9}
};
var WALLS=['#e8dcc4','#d9c9a8','#c9b8a0','#e6d3b3','#d4b8a8','#c8d0d8','#ddd6cc','#e0c9b0','#bfc7b8','#d8c0c8'];
function initGfx(){
  makePatterns();
  buildings.forEach(function(b){
    var hh=hash2(b.x|0,b.y|0), area=b.w*b.h;
    if(b.kind==='flat') b.h3=55+hh*90+(area>30000?40:0);
    else if(b.kind==='tiled') b.h3=34+hh*36;
    else b.h3={hospital:120,police:85,mosque:38,bazaar:32,stadium:34,fountain:0,containers:20,insaat:220}[b.kind]||40;
    b.wall=b.kind==='hospital'?'#eef2f5':b.kind==='police'?'#c9d3e2':b.kind==='mosque'?'#e3dccb':b.kind==='bazaar'?'#c8a888':b.kind==='stadium'?'#9aa3ab':b.kind==='containers'?'#6c6c66':WALLS[floor(hash2(b.x|0,7)*WALLS.length)];
    var DS=DSTY[districtAt(b.x+b.w/2,b.y+b.h/2)]; if(DS&&(b.kind==='flat'||b.kind==='tiled')){ var h2=hash2(b.y|0,13); b.col=DS.roof[floor(hh*DS.roof.length)%DS.roof.length]; b.wall=DS.wall[floor(h2*DS.wall.length)%DS.wall.length]; b.h3*=DS.h; }
    b.floors=max(1,floor(b.h3/20)); b.lit=hash2(b.y|0,b.x|0);
  });
  // sokak lambaları: her blok kaldırımında
  for(var bj=0;bj<NBY;bj++)for(var bi=0;bi<NBX;bi++){
    var x0=(bi*BP+3)*T+6, y0=(bj*BP+3)*T+6, x1=(bi*BP+9)*T-6, y1=(bj*BP+9)*T-6, mx=(x0+x1)/2, my=(y0+y1)/2;
    [[x0,y0],[x1,y0],[x0,y1],[x1,y1],[mx,y0],[mx,y1],[x0,my],[x1,my]].forEach(function(p){ lamps.push({x:p[0],y:p[1]}); });
  }
  // birikintiler
  var rp=mulberry(99);
  for(var i=0;i<900;i++){ var tx=floor(rp()*MW), ty=floor(rp()*MH); if(tget(tx,ty)===ROAD||tget(tx,ty)===SIDE) puddles.push({x:(tx+rp())*T,y:(ty+rp())*T,rx:8+rp()*16,ry:5+rp()*8,a:rp()*3}); }
  gfxReady=true;
}
function chunkKey(cx,cy){ return cx+','+cy; }
function getChunk(cx,cy){
  var k=chunkKey(cx,cy), c=chunkCache.get(k);
  if(c){ chunkCache.delete(k); chunkCache.set(k,c); return c; }
  if(chunkBudget<=0) return null;
  chunkBudget--;
  c=renderChunk(cx,cy); chunkCache.set(k,c);
  if(chunkCache.size>(window.CHMAX||28)){ var first=chunkCache.keys().next().value; chunkCache.delete(first); }
  return c;
}
function renderChunkBase(cx,cy){
  var c=mkCanvas(CHW*CR,CHW*CR), g=c.getContext('2d'), x0=cx*CHW, y0=cy*CHW, tx,ty,t,i;
  g.setTransform(CR,0,0,CR,-x0*CR,-y0*CR);
  var tx0=cx*CHT, ty0=cy*CHT, tx1=min(MW-1,tx0+CHT-1), ty1=min(MH-1,ty0+CHT-1);
  var pat={}; ['asphalt','side','grass','cobble','plank','plaza'].forEach(function(n){ pat[n]=g.createPattern(PAT[n],'repeat'); });
  for(ty=ty0;ty<=ty1;ty++)for(tx=tx0;tx<=tx1;tx++){
    t=tget(tx,ty); var px=tx*T,py=ty*T;
    if(t===ROAD) g.fillStyle=pat.asphalt; else if(t===SIDE) g.fillStyle=pat.side; else if(t===PARK||t===GRASS) g.fillStyle=pat.grass;
    else if(t===PLAZA) g.fillStyle=pat.plaza; else if(t===PIER) g.fillStyle=pat.plank; else if(t===BLDG) g.fillStyle='#5b5e63';
    else { var shallow=tget(tx,ty-1)!==WATER||tget(tx-1,ty)!==WATER||tget(tx+1,ty)!==WATER||tget(tx,ty+1)!==WATER; g.fillStyle=shallow?'#3a86b8':(hash2(tx,ty)<.5?'#2d74ab':'#2c71a7'); }
    g.fillRect(px,py,T+0.6,T+0.6);
  }
  for(ty=ty0;ty<=ty1;ty++)for(tx=tx0;tx<=tx1;tx++){
    t=tget(tx,ty); var px2=tx*T,py2=ty*T, mx=tx%BP, my=ty%BP, h=hash2(tx,ty);
    if(t===ROAD){
      var inter=mx<3&&my<3, zeb=isZebra(tx,ty)&&tget(tx,ty+1)!==WATER&&tget(tx,ty-1)!==WATER&&tget(tx+1,ty)!==WATER&&tget(tx-1,ty)!==WATER;
      if(!inter&&!zeb){
        g.fillStyle='rgba(240,240,235,.85)';
        if(my===1) for(i=0;i<2;i++) g.fillRect(px2+4+i*24,py2+T/2-1.2,14,2.4);
        if(mx===1) for(i=0;i<2;i++) g.fillRect(px2+T/2-1.2,py2+4+i*24,2.4,14);
        g.fillStyle='rgba(240,240,235,.55)';
        if(my===0&&tget(tx,ty-1)!==ROAD) g.fillRect(px2,py2+5,T,1.6);
        if(my===2&&tget(tx,ty+1)!==ROAD) g.fillRect(px2,py2+T-6.6,T,1.6);
        if(mx===0&&tget(tx-1,ty)!==ROAD) g.fillRect(px2+5,py2,1.6,T);
        if(mx===2&&tget(tx+1,ty)!==ROAD) g.fillRect(px2+T-6.6,py2,1.6,T);
        if(h<.05){ g.fillStyle='#2e3237'; g.beginPath(); g.arc(px2+T*0.6,py2+T*0.4,6,0,TAU); g.fill(); g.strokeStyle='#555a60'; g.lineWidth=1; g.stroke(); g.beginPath(); g.moveTo(px2+T*0.6-4,py2+T*0.4); g.lineTo(px2+T*0.6+4,py2+T*0.4); g.stroke(); }
        else if(h<.13){ g.fillStyle='rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(px2+h*300%T,py2+T*0.5,9,5,h*9,0,TAU); g.fill(); }
        else if(h<.17){ g.fillStyle='rgba(30,30,30,.35)'; g.fillRect(px2+8,py2+10,20,14); }
      }
      if(zeb){
        g.fillStyle='rgba(245,245,240,.92)';
        if(my<3) for(i=0;i<4;i++) g.fillRect(px2+T*0.18,py2+i*T/4+3,T*0.64,T/8);
        else for(i=0;i<4;i++) g.fillRect(px2+i*T/4+3,py2+T*0.18,T/8,T*0.64);
      }
    } else if(t===SIDE||t===PLAZA){
      g.fillStyle='#d9d4c7'; g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=1;
      if(tget(tx,ty-1)===ROAD){ g.fillRect(px2,py2,T,4); }
      if(tget(tx,ty+1)===ROAD){ g.fillRect(px2,py2+T-4,T,4); }
      if(tget(tx-1,ty)===ROAD){ g.fillRect(px2,py2,4,T); }
      if(tget(tx+1,ty)===ROAD){ g.fillRect(px2+T-4,py2,4,T); }
      if(t===SIDE&&h<.06){ g.fillStyle='#6b6f73'; g.fillRect(px2+T*0.3,py2+T*0.3,10,7); } // çöp kutusu kapağı
    } else if(t===PARK){
      if(h<.25){ var fc=['#f4d03f','#e74c3c','#ecf0f1','#d35c8a'][floor(h*16)%4]; g.fillStyle=fc; for(i=0;i<5;i++) g.fillRect(px2+hash2(tx*7+i,ty)*T,py2+hash2(tx,ty*7+i)*T,2,2); }
    } else if(t===PIER){
      g.fillStyle='rgba(40,25,10,.5)'; if(tget(tx-1,ty)===WATER) g.fillRect(px2,py2,3,T); if(tget(tx+1,ty)===WATER) g.fillRect(px2+T-3,py2,3,T);
    }
  }
  if(window.chunkDetail) chunkDetail(g,tx0,ty0,tx1,ty1);
  // dekor
  var bx0=x0-80, by0=y0-80, bx1=x0+CHW+80, by1=y0+CHW+80;
  var saved=ctx; ctx=g;
  for(i=0;i<decor.length;i++){ var d=decor[i]; if(d.x>bx0&&d.x<bx1&&d.y>by0&&d.y<by1){ if(d.t==='path'){ g.fillStyle=pat.cobble; g.fillRect(d.x,d.y,d.w,d.h); } else drawDecor(d); } else if(d.t==='path'&&d.x<bx1&&d.x+d.w>bx0&&d.y<by1&&d.y+d.h>by0){ g.fillStyle=pat.cobble; g.fillRect(d.x,d.y,d.w,d.h); } }
  ctx=saved;
  // bina gölgeleri (statik güneş: KB'den)
  g.fillStyle='rgba(10,15,30,.30)'; g.beginPath();
  for(i=0;i<buildings.length;i++){ var b=buildings[i]; if(!b.h3) continue; var dx=b.h3*0.42, dy=b.h3*0.32;
    if(b.x>bx1||b.x+b.w+dx<bx0||b.y>by1||b.y+b.h+dy<by0) continue;
    var xa=b.x,ya=b.y,xb=b.x+b.w,yb=b.y+b.h;
    g.moveTo(xa,ya); g.lineTo(xb,ya); g.lineTo(xb+dx,ya+dy); g.lineTo(xb+dx,yb+dy); g.lineTo(xa+dx,yb+dy); g.lineTo(xa,yb); g.closePath(); }
  g.fill();
  // lamba dipleri
  g.fillStyle='#3a3d42';
  for(i=0;i<lamps.length;i++){ var l=lamps[i]; if(l.x>bx0&&l.x<bx1&&l.y>by0&&l.y<by1){ g.beginPath(); g.arc(l.x,l.y,3.2,0,TAU); g.fill(); } }
  return c;
}
// çatı önbelleği
var roofCache=new Map(), RCR=1.25;
function getRoof(b){
  var c=roofCache.get(b); if(c) return c;
  c=mkCanvas(b.w*RCR,b.h*RCR); var g=c.getContext('2d'); g.setTransform(RCR,0,0,RCR,-b.x*RCR,-b.y*RCR);
  var saved=ctx; ctx=g; drawBuilding(b); roofExtras(g,b); ctx=saved;
  roofCache.set(b,c); return c;
}
function roofExtrasBase(g,b){
  var x=b.x,y=b.y,w=b.w,h=b.h,s=b.seed||1,i;
  // kenar ışığı
  g.strokeStyle='rgba(255,255,255,.25)'; g.lineWidth=2; g.beginPath(); g.moveTo(x+1,y+h-1); g.lineTo(x+1,y+1); g.lineTo(x+w-1,y+1); g.stroke();
  g.strokeStyle='rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(x+w-1,y+1); g.lineTo(x+w-1,y+h-1); g.lineTo(x+1,y+h-1); g.stroke();
  if(b.kind!=='flat') return;
  var r=mulberry(s*31+7);
  if(r()<.45){ // güneş paneli
    var px=x+10+r()*(w-60), py=y+h*0.45+r()*(h*0.3); for(i=0;i<3;i++){ g.fillStyle='#24456e'; g.fillRect(px+i*14,py,12,18); g.strokeStyle='#8fb0d8'; g.lineWidth=0.6; g.strokeRect(px+i*14,py,12,18); g.beginPath(); g.moveTo(px+i*14,py+9); g.lineTo(px+i*14+12,py+9); g.stroke(); } }
  if(r()<.6){ // çanak anten
    var ax=x+w*0.25+r()*w*0.5, ay=y+12+r()*20; g.fillStyle='#e8e8e8'; g.beginPath(); g.arc(ax,ay,6,0,TAU); g.fill(); g.strokeStyle='#999'; g.lineWidth=1; g.stroke(); g.beginPath(); g.moveTo(ax,ay); g.lineTo(ax+5,ay-3); g.stroke(); }
  if(r()<.5){ // merdiven kulübesi
    var sx=x+w-40-r()*(w-60), sy=y+h-38; g.fillStyle=shade(b.col,0.8); g.fillRect(sx,sy,22,18); g.fillStyle='#5a3a22'; g.fillRect(sx+7,sy+18-2,8,2); }
  if(r()<.35){ // çamaşır ipi
    var lx=x+14, ly=y+h*0.3+r()*h*0.4; g.strokeStyle='#ddd'; g.lineWidth=0.7; g.beginPath(); g.moveTo(lx,ly); g.lineTo(lx+w*0.5,ly); g.stroke();
    var cols=['#e74c3c','#3498db','#f1c40f','#fff','#9b59b6']; for(i=0;i<5;i++){ g.fillStyle=cols[floor(r()*cols.length)]; g.fillRect(lx+4+i*w*0.09,ly,5,6); } }
  if(r()<.4){ // saksılar
    for(i=0;i<3;i++){ g.fillStyle='#3e8e41'; g.beginPath(); g.arc(x+8+i*9,y+h-10,4,0,TAU); g.fill(); } }
}
function proj(x,y,h){ var f=HC/(HC-h); return [cam.x+(x-cam.x)*f, cam.y+(y-cam.y)*f]; }
function quad(ax,ay,bx,by,cx,cy,dx,dy){ ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.lineTo(cx,cy); ctx.lineTo(dx,dy); ctx.closePath(); }
var nightK=0; // 0 gündüz, 1 gece (pencereler)
function drawWallBase(b,ax,ay,bx,by,AX,AY,BX,BY,k){
  ctx.fillStyle=shade(b.wall,k); quad(ax,ay,bx,by,BX,BY,AX,AY); ctx.fill();
  var len=abs(bx-ax)+abs(by-ay), n=b.floors, i;
  if(b.kind==='flat'||b.kind==='hospital'||b.kind==='police'||b.kind==='tiled'){
    var cols=max(2,floor(len/22));
    for(i=0;i<n;i++){
      var t0=(i+0.3)/n, t1=(i+0.75)/n;
      if(i===0&&b.name&&b.kind!=='hospital'&&b.kind!=='police'){ // dükkan tentesi
        var tc=['#c0392b','#27ae60','#2980b9','#d35400','#8e44ad'][floor(b.lit*5)];
        var p0x=lerp(ax,AX,0.02),p0y=lerp(ay,AY,0.02),p1x=lerp(bx,BX,0.02),p1y=lerp(by,BY,0.02),p2x=lerp(bx,BX,0.6/n),p2y=lerp(by,BY,0.6/n),p3x=lerp(ax,AX,0.6/n),p3y=lerp(ay,AY,0.6/n);
        ctx.fillStyle=nightK>0.5?'#ffe9a8':'#2c3a48'; quad(p0x,p0y,p1x,p1y,p2x,p2y,p3x,p3y); ctx.fill();
        ctx.fillStyle=tc; var q0x=lerp(ax,AX,0.6/n),q0y=lerp(ay,AY,0.6/n),q1x=lerp(bx,BX,0.6/n),q1y=lerp(by,BY,0.6/n),q2x=lerp(bx,BX,0.95/n),q2y=lerp(by,BY,0.95/n),q3x=lerp(ax,AX,0.95/n),q3y=lerp(ay,AY,0.95/n);
        quad(q0x,q0y,q1x,q1y,q2x,q2y,q3x,q3y); ctx.fill(); continue;
      }
      var lit=nightK>0.3&&hash2(i*13+floor(b.lit*100),floor(ax))<0.55;
      ctx.fillStyle=lit?'#ffd98a':(k>0.85?'#4b6074':'#38495a');
      var a0x=lerp(ax,AX,t0),a0y=lerp(ay,AY,t0),b0x=lerp(bx,BX,t0),b0y=lerp(by,BY,t0),a1x=lerp(ax,AX,t1),a1y=lerp(ay,AY,t1),b1x=lerp(bx,BX,t1),b1y=lerp(by,BY,t1);
      quad(lerp(a0x,b0x,.04),lerp(a0y,b0y,.04),lerp(a0x,b0x,.96),lerp(a0y,b0y,.96),lerp(a1x,b1x,.96),lerp(a1y,b1y,.96),lerp(a1x,b1x,.04),lerp(a1y,b1y,.04)); ctx.fill();
    }
    ctx.strokeStyle=shade(b.wall,k*0.95); ctx.lineWidth=3; ctx.beginPath();
    for(i=1;i<cols;i++){ var u=i/cols; ctx.moveTo(lerp(ax,bx,u)+(lerp(AX,BX,u)-lerp(ax,bx,u))*(0.9/n),lerp(ay,by,u)+(lerp(AY,BY,u)-lerp(ay,by,u))*(0.9/n)); ctx.lineTo(lerp(AX,BX,u),lerp(AY,BY,u)); }
    ctx.stroke();
  } else if(b.kind==='bazaar'||b.kind==='mosque'){
    ctx.fillStyle='rgba(90,60,40,.45)'; var m=max(2,floor(len/26));
    for(i=0;i<m;i++){ var u0=(i+0.25)/m,u1=(i+0.75)/m; quad(lerp(ax,bx,u0),lerp(ay,by,u0),lerp(ax,bx,u1),lerp(ay,by,u1),lerp(lerp(ax,bx,u1),lerp(AX,BX,u1),0.7),lerp(lerp(ay,by,u1),lerp(AY,BY,u1),0.7),lerp(lerp(ax,bx,u0),lerp(AX,BX,u0),0.7),lerp(lerp(ay,by,u0),lerp(AY,BY,u0),0.7)); ctx.fill(); }
  } else if(b.kind==='containers'){
    ctx.fillStyle='rgba(0,0,0,.2)'; for(i=0;i<8;i++){ var u=i/8; quad(lerp(ax,bx,u),lerp(ay,by,u),lerp(ax,bx,u+0.02),lerp(ay,by,u+0.02),lerp(AX,BX,u+0.02),lerp(AY,BY,u+0.02),lerp(AX,BX,u),lerp(AY,BY,u)); ctx.fill(); }
  }
  ctx.strokeStyle='rgba(0,0,0,.25)'; ctx.lineWidth=1.2; quad(ax,ay,bx,by,BX,BY,AX,AY); ctx.stroke();
}
function drawBuilding3D(b){
  var h=b.h3; if(!h){ drawBuilding(b); return; }
  if(window.ISO&&window._isoW&&window.drawBuilding3DIso){ if(window.drawBuildingIsoCached) drawBuildingIsoCached(b); else drawBuilding3DIso(b); return; }
  var x0=b.x,y0=b.y,x1=b.x+b.w,y1=b.y+b.h, f=HC/(HC-h), cx=cam.x, cy=cam.y;
  var X0=cx+(x0-cx)*f, Y0=cy+(y0-cy)*f, X1=cx+(x1-cx)*f, Y1=cy+(y1-cy)*f;
  if(cy<y0) drawWall(b,x0,y0,x1,y0,X0,Y0,X1,Y0,0.95);
  if(cy>y1) drawWall(b,x0,y1,x1,y1,X0,Y1,X1,Y1,0.72);
  if(cx<x0) drawWall(b,x0,y0,x0,y1,X0,Y0,X0,Y1,0.88);
  if(cx>x1) drawWall(b,x1,y0,x1,y1,X1,Y0,X1,Y1,0.8);
  ctx.drawImage(getRoof(b),X0,Y0,X1-X0,Y1-Y0);
  if(b.kind==='mosque'){ // minareler
    [[x0+12,y0+12],[x1-12,y0+12]].forEach(function(m){
      var p0=proj(m[0],m[1],h), p1=proj(m[0],m[1],250), p2=proj(m[0],m[1],205), p3=proj(m[0],m[1],285);
      ctx.strokeStyle='#d9d6cc'; ctx.lineWidth=11; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(p0[0],p0[1]); ctx.lineTo(p1[0],p1[1]); ctx.stroke();
      ctx.strokeStyle='#f2f0ea'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(p0[0]-2,p0[1]-2); ctx.lineTo(p1[0]-2,p1[1]-2); ctx.stroke(); ctx.lineCap='butt';
      ctx.fillStyle='#cfcabe'; ctx.beginPath(); ctx.arc(p2[0],p2[1],9,0,TAU); ctx.fill();
      ctx.fillStyle='#5f6f78'; ctx.beginPath(); ctx.arc(p1[0],p1[1],6.5,0,TAU); ctx.fill();
      ctx.fillStyle='#d4af37'; ctx.beginPath(); ctx.arc(p3[0],p3[1],2.2,0,TAU); ctx.fill();
    });
  }
}
function drawTree3D(t){
  var p=proj(t.x,t.y,34+t.r);
  ctx.strokeStyle='#5a3d22'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(t.x,t.y); ctx.lineTo(p[0],p[1]); ctx.stroke();
  ctx.fillStyle=shade(t.c,0.75); ctx.beginPath(); ctx.arc(p[0],p[1],t.r,0,TAU); ctx.fill();
  ctx.fillStyle=t.c; ctx.beginPath(); ctx.arc(p[0]-t.r*0.12,p[1]-t.r*0.12,t.r*0.82,0,TAU); ctx.fill();
  ctx.fillStyle=shade(t.c,1.25); ctx.beginPath(); ctx.arc(p[0]-t.r*0.35,p[1]-t.r*0.35,t.r*0.4,0,TAU); ctx.fill();
}
function drawTreeShadow(t){ ctx.fillStyle='rgba(10,20,10,.25)'; ctx.beginPath(); ctx.ellipse(t.x+t.r*0.5+10,t.y+t.r*0.4+8,t.r*1.05,t.r*0.85,0,0,TAU); ctx.fill(); }
function drawLamp(l){
  var p=proj(l.x,l.y,62), q=proj(l.x+(l.x%96<48?1:-1)*0,l.y,62);
  ctx.strokeStyle='#2f3337'; ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(l.x,l.y); ctx.lineTo(p[0],p[1]); ctx.stroke();
  ctx.fillStyle=nightK>0.2?'#fff1b8':'#50565c'; ctx.beginPath(); ctx.arc(q[0],q[1],3.6,0,TAU); ctx.fill();
}

