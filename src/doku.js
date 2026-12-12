'use strict';
// ===================== doku.js — zemin detayları, ıslak zemin, su birikintileri, yağmur sıçraması =====================
// Parça (chunk) üretiminde bir kez çizilir: lastik izleri, yama/çatlak, şerit okları, park çizgileri, ızgara, bordür gölgesi.
function _rdm(tx,ty,k){ return hash2(tx*13+k*71,ty*7+k*29); }
function chunkDetail(g,tx0,ty0,tx1,ty1){
  var tx,ty,i;
  for(ty=ty0;ty<=ty1;ty++)for(tx=tx0;tx<=tx1;tx++){
    var t=tget(tx,ty);
    if(t===WATER){ shoreWater(g,tx,ty); continue; }
    if((t===SIDE||t===PLAZA||t===PARK||t===GRASS)){ quay(g,tx,ty); continue; }
    if(t!==ROAD) continue;
    quay(g,tx,ty);
    var px=tx*T,py=ty*T,mx=tx%BP,my=ty%BP,h=hash2(tx,ty), inter=mx<3&&my<3, zeb=isZebra(tx,ty);
    // 1) asfalt tonu: hafif lekeli, yer yer yeni asfalt yaması
    g.fillStyle='rgba(0,0,0,'+(0.03+_rdm(tx,ty,1)*0.06)+')'; g.fillRect(px,py,T,T);
    if(_rdm(tx,ty,2)<.07&&!zeb){ var pw=14+_rdm(tx,ty,3)*22, ph=10+_rdm(tx,ty,4)*18, ox=_rdm(tx,ty,5)*(T-pw), oy=_rdm(tx,ty,6)*(T-ph);
      g.fillStyle='rgba(20,22,26,.32)'; g.fillRect(px+ox,py+oy,pw,ph); g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=0.8; g.strokeRect(px+ox+.4,py+oy+.4,pw-.8,ph-.8); }
    // 2) çatlaklar
    if(_rdm(tx,ty,7)<.18){ g.strokeStyle='rgba(15,15,18,.38)'; g.lineWidth=0.7; g.beginPath(); var cx=px+_rdm(tx,ty,8)*T, cy=py+_rdm(tx,ty,9)*T; g.moveTo(cx,cy);
      for(i=0;i<5;i++){ cx+=(_rdm(tx,ty,10+i)-.5)*16; cy+=(_rdm(tx,ty,20+i)-.5)*16; g.lineTo(cx,cy); } g.stroke(); }
    // 3) yağ lekesi (şerit ortasında)
    if(_rdm(tx,ty,11)<.12&&!inter){ g.fillStyle='rgba(10,10,14,.16)'; g.beginPath(); g.ellipse(px+T*.5+(_rdm(tx,ty,12)-.5)*20,py+T*.5+(_rdm(tx,ty,13)-.5)*20,6+_rdm(tx,ty,14)*6,3+_rdm(tx,ty,15)*3,_rdm(tx,ty,16)*3,0,TAU); g.fill(); }
    if(inter){ // kavşak ortası: yoğun aşınma
      g.fillStyle='rgba(0,0,0,.06)'; g.fillRect(px,py,T,T);
      if(mx===1&&my===1){ var rg=g.createRadialGradient(px+T/2,py+T/2,4,px+T/2,py+T/2,T*1.4); rg.addColorStop(0,'rgba(0,0,0,.12)'); rg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=rg; g.fillRect(px-T,py-T,3*T,3*T); }
      continue; }
    if(zeb) continue;
    // 4) lastik izleri (her şeritte iki koyu bant)
    g.fillStyle='rgba(0,0,0,.075)';
    if(my<3&&mx>=3){ var lanesY=[0.8*T-9,0.8*T+9,2.2*T-9,2.2*T+9]; for(i=0;i<4;i++){ var yy=lanesY[i]-my*T; if(yy>-3&&yy<T+3) g.fillRect(px,py+yy-2.5,T+.5,5); } }
    if(mx<3&&my>=3){ var lanesX=[0.8*T-9,0.8*T+9,2.2*T-9,2.2*T+9]; for(i=0;i<4;i++){ var xx=lanesX[i]-mx*T; if(xx>-3&&xx<T+3) g.fillRect(px+xx-2.5,py,5,T+.5); } }
    // 5) bordür gölgesi + yağmur ızgarası
    var sh='rgba(0,0,0,.28)';
    if(my===0&&tget(tx,ty-1)!==ROAD){ g.fillStyle=sh; g.fillRect(px,py,T,3); if(h>.82) grate(g,px+T*.35,py+2,16,6); }
    if(my===2&&tget(tx,ty+1)!==ROAD){ g.fillStyle=sh; g.fillRect(px,py+T-3,T,3); if(h>.82) grate(g,px+T*.35,py+T-8,16,6); }
    if(mx===0&&tget(tx-1,ty)!==ROAD){ g.fillStyle=sh; g.fillRect(px,py,3,T); if(h>.82) grate(g,px+2,py+T*.35,6,16); }
    if(mx===2&&tget(tx+1,ty)!==ROAD){ g.fillStyle=sh; g.fillRect(px+T-3,py,3,T); if(h>.82) grate(g,px+T-8,py+T*.35,6,16); }
    // 6) şerit okları (kavşağa yaklaşırken, sağ şerit)
    g.fillStyle='rgba(240,240,232,.72)';
    if(my===2&&mx===7&&tget(tx+2,ty)===ROAD) arrow(g,px+T*.5,py+T*.2,0);
    if(my===0&&mx===4&&tget(tx-2,ty)===ROAD) arrow(g,px+T*.5,py+T*.8,PI);
    if(mx===0&&my===7&&tget(tx,ty+2)===ROAD) arrow(g,px+T*.8,py+T*.5,PI/2);
    if(mx===2&&my===4&&tget(tx,ty-2)===ROAD) arrow(g,px+T*.2,py+T*.5,-PI/2);
    // 7) park cepleri (dikey yolların kenarında araçlar 4.5..7.2 aralığında park ediyor)
    if((mx===0||mx===2)&&my>=4&&my<=7){ g.fillStyle='rgba(240,240,232,.5)'; var bx=mx===0?px+1:px+T-15;
      for(var k=0;k<4;k++){ var yy2=(floor(ty/BP)*BP+4.5+1.35*k-0.675)*T; if(yy2>=py&&yy2<py+T) g.fillRect(bx,yy2-0.8,14,1.6); } }
  }
}
// kıyı: sudan tarafta taş rıhtım kenarı + korkuluk; suda kıyıya yakın açık renk bant ve köpük
function landT(t){ return t!==WATER&&t!==undefined&&t!==null&&t!==PIER; }
function quay(g,tx,ty){ var px=tx*T,py=ty*T,i;
  var dirs=[[0,1],[0,-1],[1,0],[-1,0]];
  for(var d=0;d<4;d++){ if(tget(tx+dirs[d][0],ty+dirs[d][1])!==WATER) continue;
    var hz=dirs[d][1]!==0, far=dirs[d][0]+dirs[d][1]>0;
    var ex=hz?px:(far?px+T-9:px), ey=hz?(far?py+T-9:py):py, ew=hz?T:9, eh=hz?9:T;
    g.fillStyle='#d6cdb9'; g.fillRect(ex,ey,ew,eh); g.fillStyle='rgba(0,0,0,.18)'; for(i=0;i<4;i++){ if(hz) g.fillRect(ex+i*T/4,ey,1,eh); else g.fillRect(ex,ey+i*T/4,ew,1); }
    g.fillStyle='rgba(255,255,255,.25)'; if(hz) g.fillRect(ex,far?ey:ey+eh-1.5,ew,1.5); else g.fillRect(far?ex:ex+ew-1.5,ey,1.5,eh);
    // korkuluk: direkler + boru
    g.fillStyle='#3d4a55'; var rx=hz?px:(far?px+T-13:px+11), ry=hz?(far?py+T-13:py+11):py;
    for(i=0;i<2;i++){ if(hz) g.fillRect(rx+6+i*24,ry-1.5,3,3); else g.fillRect(rx-1.5,ry+6+i*24,3,3); }
    g.fillStyle='rgba(70,85,98,.9)'; if(hz) g.fillRect(rx,ry-0.6,T,1.2); else g.fillRect(rx-0.6,ry,1.2,T);
  } }
function shoreWater(g,tx,ty){ var px=tx*T,py=ty*T,dirs=[[0,-1],[0,1],[-1,0],[1,0]];
  for(var d=0;d<4;d++){ if(!landT(tget(tx+dirs[d][0],ty+dirs[d][1]))) continue;
    var gr, dx=dirs[d][0], dy=dirs[d][1];
    if(dy===-1) gr=g.createLinearGradient(0,py,0,py+T*0.7); else if(dy===1) gr=g.createLinearGradient(0,py+T,0,py+T*0.3); else if(dx===-1) gr=g.createLinearGradient(px,0,px+T*0.7,0); else gr=g.createLinearGradient(px+T,0,px+T*0.3,0);
    gr.addColorStop(0,'rgba(10,25,40,.6)'); gr.addColorStop(0.1,'rgba(10,25,40,.35)'); gr.addColorStop(0.16,'rgba(150,215,230,.45)'); gr.addColorStop(1,'rgba(150,210,225,0)'); g.fillStyle=gr; g.fillRect(px,py,T,T);
    g.fillStyle='rgba(255,255,255,.35)'; for(var i=0;i<6;i++){ var u=hash2(tx*5+i,ty*3+d), o=3+hash2(ty+i,tx+d)*6; if(dy===-1) g.fillRect(px+u*T,py+o,3,1.2); else if(dy===1) g.fillRect(px+u*T,py+T-o,3,1.2); else if(dx===-1) g.fillRect(px+o,py+u*T,1.2,3); else g.fillRect(px+T-o,py+u*T,1.2,3); }
  } }
function grate(g,x,y,w,h){ g.fillStyle='#24272b'; g.fillRect(x,y,w,h); g.fillStyle='#4d5258'; if(w>h){ for(var i=1;i<w;i+=3) g.fillRect(x+i,y+1,1.2,h-2); } else { for(var j=1;j<h;j+=3) g.fillRect(x+1,y+j,w-2,1.2); } }
function arrow(g,x,y,a){ g.save(); g.translate(x,y); g.rotate(a); g.beginPath(); g.moveTo(-13,-1.6); g.lineTo(4,-1.6); g.lineTo(4,-5); g.lineTo(12,0); g.lineTo(4,5); g.lineTo(4,1.6); g.lineTo(-13,1.6); g.closePath(); g.fill(); g.restore(); }

// --- ıslak zemin: koyulaşma + gökyüzü parlaması (zemin çiziminden hemen sonra) ---
var groundHooks=window.groundHooks||[]; window.groundHooks=groundHooks;
groundHooks.push(function(vis,vx0,vy0,vx1,vy1){
  var w=weather.wet; if(w<0.04) return;
  var nk=darknessAt(gameHour());
  ctx.fillStyle='rgba(12,20,34,'+(w*0.20)+')'; ctx.fillRect(vx0,vy0,vx1-vx0,vy1-vy0);
  if(nk<0.6&&(!window.fxHigh||fxHigh())){ // gündüz: hafif gökyüzü yansıması (parlak çapraz bantlar)
    var g=ctx.createLinearGradient(vx0,vy0,vx1,vy1); g.addColorStop(0,'rgba(190,210,235,0)'); g.addColorStop(0.45,'rgba(190,210,235,'+(w*0.07*(1-nk))+')'); g.addColorStop(0.55,'rgba(190,210,235,0)'); g.addColorStop(1,'rgba(190,210,235,'+(w*0.04)+')');
    ctx.fillStyle=g; ctx.fillRect(vx0,vy0,vx1-vx0,vy1-vy0); }
});
// su birikintileri: koyu, gökyüzünü yansıtan, kenarı parlak; halkalar zamanla açılır (rastgele titreme yok)
window.renderPuddles=function(vx0,vy0,vx1,vy1){
  var w=weather.wet; if(w<0.05) return;
  var nk=darknessAt(gameHour()), k=min(1,w*1.5), base=nk>0.5?'rgba(10,14,26,':'rgba(30,40,56,';
  for(var i=0;i<puddles.length;i++){ var p=puddles[i]; if(p.x<vx0-30||p.x>vx1+30||p.y<vy0-30||p.y>vy1+30) continue;
    var rx=p.rx*k, ry=p.ry*k;
    ctx.fillStyle=base+(0.55*w)+')'; ctx.beginPath(); ctx.ellipse(p.x,p.y,rx,ry,p.a,0,TAU); ctx.fill();
    ctx.fillStyle=nk>0.5?'rgba(60,80,120,'+(0.25*w)+')':'rgba(200,220,240,'+(0.22*w)+')'; ctx.beginPath(); ctx.ellipse(p.x-rx*0.15,p.y-ry*0.2,rx*0.6,ry*0.45,p.a,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,'+(0.18*w)+')'; ctx.lineWidth=0.8; ctx.beginPath(); ctx.ellipse(p.x,p.y,rx,ry,p.a,PI*1.05,PI*1.7); ctx.stroke();
    if(weather.rain>0.15){ for(var r=0;r<2;r++){ var ph=(time*1.6+p.x*0.013+r*0.5)%1; ctx.strokeStyle='rgba(225,235,250,'+((1-ph)*0.45*weather.rain)+')'; ctx.beginPath(); ctx.ellipse(p.x+(hash2(i,r)-.5)*rx,p.y+(hash2(r,i)-.5)*ry,1+ph*6,0.6+ph*3.5,0,0,TAU); ctx.stroke(); } }
  }
};
// yağmur sıçramaları (kameranın etrafında, dünyada)
var splashes=[];
worldTopHooks.push(function(vis){
  var r=weather.rain; if(r<0.12){ splashes.length=0; return; }
  var want=floor(r*(window.fxBudget===false?30:70)), hw=W/cam.zoom/2, hh=H/cam.zoom/2;
  while(splashes.length<want) splashes.push({x:cam.x+rnd(-hw,hw),y:cam.y+rnd(-hh,hh),t:Math.random()*0.25});
  ctx.strokeStyle='rgba(215,228,245,.55)'; ctx.lineWidth=0.9; ctx.beginPath();
  for(var i=0;i<splashes.length;i++){ var s=splashes[i]; s.t+=1/60; if(s.t>0.25){ s.x=cam.x+rnd(-hw,hw); s.y=cam.y+rnd(-hh,hh); s.t=0; } var q=s.t/0.25, rr2=1+q*4;
    ctx.moveTo(s.x-rr2,s.y-q*2); ctx.lineTo(s.x-rr2*0.4,s.y-rr2*0.9); ctx.moveTo(s.x+rr2,s.y-q*2); ctx.lineTo(s.x+rr2*0.4,s.y-rr2*0.9); }
  ctx.stroke();
});

// --- çatı zenginleştirme: çakıl dokusu, hastane heliportu, chiller sıraları, çatı ışıklığı, polis anteni ---
var _rx=window.roofExtras;
window.roofExtras=function(g,b){
  _rx(g,b);
  var x=b.x,y=b.y,w=b.w,h=b.h,r=mulberry((b.seed||(x*7+y))*91+5),i;
  if(b.kind==='flat'||b.kind==='hospital'||b.kind==='police'){
    var n=floor(w*h/90); for(i=0;i<n;i++){ g.fillStyle=r()<.5?'rgba(0,0,0,.06)':'rgba(255,255,255,.07)'; g.fillRect(x+4+r()*(w-8),y+4+r()*(h-8),1.4,1.4); }
    if(r()<.5){ g.fillStyle='rgba(60,50,40,.07)'; g.beginPath(); g.ellipse(x+w*(.2+r()*.6),y+h*(.2+r()*.6),10+r()*20,6+r()*12,r()*3,0,TAU); g.fill(); } // eski yağmur lekesi
  }
  if(b.kind==='hospital'){
    // heliport (sağ üst)
    var hx=x+w-46, hy=y+44; g.fillStyle='rgba(0,0,0,.18)'; g.beginPath(); g.arc(hx+2,hy+3,32,0,TAU); g.fill();
    g.fillStyle='#55626d'; g.beginPath(); g.arc(hx,hy,32,0,TAU); g.fill(); g.strokeStyle='#f1c40f'; g.lineWidth=3; g.beginPath(); g.arc(hx,hy,27,0,TAU); g.stroke();
    g.fillStyle='#fff'; g.fillRect(hx-11,hy-13,5,26); g.fillRect(hx+6,hy-13,5,26); g.fillRect(hx-6,hy-2.5,12,5);
    for(i=0;i<8;i++){ var a=i/8*TAU; g.fillStyle='#ffe28a'; g.beginPath(); g.arc(hx+cos(a)*31,hy+sin(a)*31,1.6,0,TAU); g.fill(); }
    // chiller sırası (alt kenar) + borular
    for(i=0;i<4;i++){ var cx=x+18+i*26, cy=y+h-34; g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(cx+2,cy+2,22,20); g.fillStyle='#c3cad1'; g.fillRect(cx,cy,22,20); g.fillStyle='#7d8790'; g.beginPath(); g.arc(cx+11,cy+10,7,0,TAU); g.fill(); g.strokeStyle='#5b636b'; g.lineWidth=1; g.beginPath(); g.moveTo(cx+4,cy+10); g.lineTo(cx+18,cy+10); g.moveTo(cx+11,cy+3); g.lineTo(cx+11,cy+17); g.stroke(); }
    g.strokeStyle='#9aa5ae'; g.lineWidth=3; g.beginPath(); g.moveTo(x+18,y+h-40); g.lineTo(x+w-70,y+h-40); g.lineTo(x+w-70,y+h-14); g.stroke();
    // ışıklık (sol orta)
    var sx=x+16, sy=y+60; g.fillStyle='#7fa7c6'; g.fillRect(sx,sy,40,22); g.strokeStyle='#e6edf3'; g.lineWidth=1.5; g.strokeRect(sx,sy,40,22); g.beginPath(); for(i=1;i<4;i++){ g.moveTo(sx+i*10,sy); g.lineTo(sx+i*10,sy+22); } g.stroke(); g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(sx+2,sy+2,12,4);
  }
  if(b.kind==='police'){
    var mx=x+w-26, my=y+h-26; g.strokeStyle='#cfd6de'; g.lineWidth=2; g.beginPath(); g.moveTo(mx-10,my+10); g.lineTo(mx,my-10); g.lineTo(mx+10,my+10); g.closePath(); g.stroke(); g.fillStyle='#e74c3c'; g.beginPath(); g.arc(mx,my-10,2.4,0,TAU); g.fill();
    for(i=0;i<2;i++){ var ax=x+14+i*22, ay=y+h-26; g.fillStyle='#bfc6cd'; g.fillRect(ax,ay,16,12); g.fillStyle='#6f7a84'; g.beginPath(); g.arc(ax+8,ay+6,4,0,TAU); g.fill(); }
  }
};

// --- vitrin taşması: dükkân önüne çıkan kasalar, masalar, kovalar, standlar (parçaya bir kez çizilir) ---
var _chunkDetail0=chunkDetail;
chunkDetail=function(g,tx0,ty0,tx1,ty1){ _chunkDetail0(g,tx0,ty0,tx1,ty1);
  var x0=tx0*T-60, y0=ty0*T-60, x1=(tx1+1)*T+60, y1=(ty1+1)*T+60;
  for(var i=0;i<buildings.length;i++){ var b=buildings[i]; if(!b.name||b.kind==='fountain'||b.x>x1||b.x+b.w<x0||b.y>y1||b.y+b.h<y0) continue; storefront(g,b); }
  // köşe babaları (yaya geçidi yanında) ve çöp kutuları
  for(var ty=ty0;ty<=ty1;ty++)for(var tx=tx0;tx<=tx1;tx++){ var t=tget(tx,ty); if(t!==SIDE) continue; var h=hash2(tx*3+1,ty*5+2), px=tx*T, py=ty*T;
    if(h<.05){ g.fillStyle='rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(px+T*.5+2,py+T*.5+3,7,4,0,0,TAU); g.fill(); g.fillStyle='#2f5d3a'; g.beginPath(); g.arc(px+T*.5,py+T*.5,6,0,TAU); g.fill(); g.fillStyle='#3f7a4d'; g.beginPath(); g.arc(px+T*.5-1.5,py+T*.5-1.5,3.5,0,TAU); g.fill(); g.fillStyle='#bfc7cc'; g.fillRect(px+T*.5-3,py+T*.5-.8,6,1.6); }
    var zN=isZebra(tx,ty-1)||isZebra(tx,ty+1)||isZebra(tx-1,ty)||isZebra(tx+1,ty);
    if(zN&&h>.5){ g.fillStyle='#3b4148'; var bxs=[[.2,.2],[.8,.2],[.2,.8],[.8,.8]]; for(var k=0;k<2;k++){ var q=bxs[floor(h*40+k)%4]; g.beginPath(); g.arc(px+q[0]*T,py+q[1]*T,2.6,0,TAU); g.fill(); } }
  }
};
function storefront(g,b){
  var f=frontOf(b), n=b.name, side=f.y<b.y?0:(f.y>b.y+b.h?1:(f.x<b.x?2:3)), L=side<2?b.w:b.h, r=mulberry((b.seed||1)*131+7);
  // yerel eksen: u = cephe boyunca (0..L), v = cepheden dışarı (0..)
  function P(u,v){ return side===0?[b.x+u,b.y-v]:side===1?[b.x+u,b.y+b.h+v]:side===2?[b.x-v,b.y+u]:[b.x+b.w+v,b.y+u]; }
  var i,p,c;
  if(/Manav|Pazar|Gıda|Market|Bakkal/.test(n)){ var cols=['#d63c2f','#f39c12','#7cb342','#f4d03f','#8e44ad','#e67e22'];
    for(i=0;i<5;i++){ p=P(L*0.18+i*13,9); g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(p[0]-5,p[1]-3,12,9); g.fillStyle='#8d6e4a'; g.fillRect(p[0]-6,p[1]-5,11,9); c=cols[floor(r()*cols.length)]; g.fillStyle=c; for(var k=0;k<6;k++){ g.beginPath(); g.arc(p[0]-3.5+(k%3)*3.2,p[1]-2.5+floor(k/3)*3.6,1.7,0,TAU); g.fill(); } } }
  else if(/Çay|Kahve|Lokanta|Kebap|Pide|Börek|Döner|Balık|Pastane|Tatlıcı|Simit/.test(n)){
    for(i=0;i<3;i++){ p=P(L*0.2+i*24,14); g.fillStyle='rgba(0,0,0,.22)'; g.beginPath(); g.arc(p[0]+2,p[1]+2,5.5,0,TAU); g.fill(); g.fillStyle='#ecebe6'; g.beginPath(); g.arc(p[0],p[1],5,0,TAU); g.fill(); g.fillStyle='#c0392b'; g.beginPath(); g.arc(p[0]+1,p[1]-1,1.3,0,TAU); g.fill();
      g.fillStyle='#6b4f3a'; [[-8,0],[8,0]].forEach(function(o){ var q=side<2?[p[0]+o[0],p[1]]:[p[0],p[1]+o[0]]; g.beginPath(); g.arc(q[0],q[1],2.6,0,TAU); g.fill(); }); }
    if(/Çay|Kahve/.test(n)&&r()<.7){ p=P(L*0.82,12); g.fillStyle='rgba(0,0,0,.2)'; g.beginPath(); g.arc(p[0]+3,p[1]+3,13,0,TAU); g.fill(); g.fillStyle='#b23a3a'; g.beginPath(); g.arc(p[0],p[1],12,0,TAU); g.fill(); g.strokeStyle='rgba(255,255,255,.7)'; g.lineWidth=1; for(k=0;k<8;k++){ var a=k/8*TAU; g.beginPath(); g.moveTo(p[0],p[1]); g.lineTo(p[0]+cos(a)*12,p[1]+sin(a)*12); g.stroke(); } } }
  else if(/Çiçek/.test(n)){ for(i=0;i<6;i++){ p=P(L*0.15+i*9,8); g.fillStyle='#5d6d7e'; g.beginPath(); g.arc(p[0],p[1],3.6,0,TAU); g.fill(); g.fillStyle=['#e74c3c','#f1c40f','#ecf0f1','#d35c8a','#9b59b6'][i%5]; for(k=0;k<4;k++){ g.beginPath(); g.arc(p[0]+(r()-.5)*5,p[1]+(r()-.5)*5,1.6,0,TAU); g.fill(); } } }
  else if(/Kitabevi|Kırtasiye/.test(n)){ p=P(L*0.3,7); g.fillStyle='#4a5560'; g.fillRect(p[0]-9,p[1]-4,18,8); for(i=0;i<4;i++){ g.fillStyle=['#ecf0f1','#f9e79f','#d6eaf8','#fadbd8'][i]; g.fillRect(p[0]-8+i*4.2,p[1]-3,3.4,6); } }
  else if(/Berber|Kuaför/.test(n)){ p=P(L*0.25,5); g.fillStyle='#fff'; g.beginPath(); g.arc(p[0],p[1],3.4,0,TAU); g.fill(); g.strokeStyle='#d62828'; g.lineWidth=1.4; g.beginPath(); g.arc(p[0],p[1],2.2,0,PI); g.stroke(); g.strokeStyle='#2a5db0'; g.beginPath(); g.arc(p[0],p[1],2.2,PI,TAU); g.stroke(); }
  else if(/Eczane/.test(n)){ p=P(L*0.2,6); g.fillStyle='#1e8449'; g.fillRect(p[0]-5,p[1]-1.6,10,3.2); g.fillRect(p[0]-1.6,p[1]-5,3.2,10); }
  else if(/Otel/.test(n)){ p=P(L*0.5,0); g.fillStyle='#8e1b1b'; if(side<2) g.fillRect(p[0]-7,min(p[1],P(L*0.5,16)[1]),14,16); else g.fillRect(min(p[0],P(L*0.5,16)[0]),p[1]-7,16,14); [L*0.5-14,L*0.5+14].forEach(function(u){ var q=P(u,6); g.fillStyle='#6d4c41'; g.beginPath(); g.arc(q[0],q[1],4,0,TAU); g.fill(); g.fillStyle='#2e7d32'; g.beginPath(); g.arc(q[0],q[1],3,0,TAU); g.fill(); }); }
  else if(/Banka/.test(n)){ p=P(L*0.78,4); g.fillStyle='#1b2631'; g.fillRect(p[0]-5,p[1]-4,10,8); g.fillStyle='#5dade2'; g.fillRect(p[0]-3,p[1]-2,6,3); }
  else if(/Apt/.test(n)&&r()<.7){ [L*0.5-10,L*0.5+10].forEach(function(u){ var q=P(u,5); g.fillStyle='#a1887f'; g.beginPath(); g.arc(q[0],q[1],3.6,0,TAU); g.fill(); g.fillStyle='#43a047'; g.beginPath(); g.arc(q[0],q[1],2.6,0,TAU); g.fill(); }); }
}

// --- deniz: kıyıdan uzaklaştıkça koyulaşan derinlik (parçaya) + iki katmanlı kayan dalga deseni (canlı) ---
var _chunkDetail1=chunkDetail;
chunkDetail=function(g,tx0,ty0,tx1,ty1){ _chunkDetail1(g,tx0,ty0,tx1,ty1);
  function A(d){ return min(0.34,max(0,(d-0.6)*0.05)); }
  for(var ty=ty0;ty<=ty1;ty++)for(var tx=tx0;tx<=tx1;tx++){ if(tget(tx,ty)!==WATER) continue; var d=8, dir=-1;
    for(var r=1;r<8&&d===8;r++){ if(landT(tget(tx,ty-r))){d=r;dir=0;} else if(landT(tget(tx,ty+r))){d=r;dir=1;} else if(landT(tget(tx-r,ty))){d=r;dir=2;} else if(landT(tget(tx+r,ty))){d=r;dir=3;} }
    var px=tx*T, py=ty*T, gr;
    if(dir<0){ g.fillStyle='rgba(4,24,58,'+A(8)+')'; g.fillRect(px,py,T+0.6,T+0.6); continue; }
    gr=dir===0?g.createLinearGradient(0,py,0,py+T):dir===1?g.createLinearGradient(0,py+T,0,py):dir===2?g.createLinearGradient(px,0,px+T,0):g.createLinearGradient(px+T,0,px,0);
    gr.addColorStop(0,'rgba(4,24,58,'+A(d-1)+')'); gr.addColorStop(1,'rgba(4,24,58,'+A(d)+')'); g.fillStyle=gr; g.fillRect(px,py,T+0.6,T+0.6); } };
var wavePat=null, waveCv=null;
function mkWave(){ waveCv=mkCanvas(160,160); var g=waveCv.getContext('2d'), r=mulberry(9091), i,k;
  for(i=0;i<34;i++){ var x=r()*160, y=r()*160, w=10+r()*22, a=0.10+r()*0.16;
    for(var ox=-160;ox<=160;ox+=160)for(var oy=-160;oy<=160;oy+=160){ g.strokeStyle='rgba(235,248,255,'+a+')'; g.lineWidth=1.2; g.beginPath(); g.moveTo(x+ox-w/2,y+oy); g.quadraticCurveTo(x+ox,y+oy-3,x+ox+w/2,y+oy); g.stroke();
      g.strokeStyle='rgba(0,20,50,'+(a*0.5)+')'; g.beginPath(); g.moveTo(x+ox-w/2,y+oy+2.5); g.quadraticCurveTo(x+ox,y+oy-0.5,x+ox+w/2,y+oy+2.5); g.stroke(); } } }
(window.groundHooks=window.groundHooks||[]).push(function(vis,vx0,vy0,vx1,vy1){
  if(window.fxBudget===false&&window.fpsLow) return; if(!waveCv) mkWave(); if(!wavePat) wavePat=ctx.createPattern(waveCv,'repeat');
  var tx0=max(0,floor(vx0/T)), tx1=min(MW-1,floor(vx1/T)), ty0=max(0,floor(vy0/T)), ty1=min(MH-1,floor(vy1/T)), runs=[];
  for(var ty=ty0;ty<=ty1;ty++){ var s=-1; for(var tx=tx0;tx<=tx1+1;tx++){ var w=tx<=tx1&&tiles[ty*MW+tx]===WATER; if(w&&s<0) s=tx; if(!w&&s>=0){ runs.push([s,ty,tx-s]); s=-1; } } }
  if(!runs.length) return;
  for(var L=0;L<2;L++){ var ox=(time*(L?-9:13))%160, oy=(time*(L?6:4)+L*70)%160; ctx.save(); ctx.globalAlpha=L?0.55:0.8; ctx.translate(ox,oy); ctx.fillStyle=wavePat; ctx.beginPath();
    for(var i=0;i<runs.length;i++){ var R=runs[i]; ctx.rect(R[0]*T-ox,R[1]*T-oy,R[2]*T,T); } ctx.fill(); ctx.restore(); }
});

// --- parklar: biçilmiş çim şeritleri, benekler, çit kenarı; her parkta bir köşe: çocuk oyun alanı ya da belediye spor aletleri (+ canlı kullanıcılar) ---
var PARKF=[];
(function(){ for(var k in specials){ if(specials[k]!=='park'||k==='12,5') continue; var a=k.split(','), bi=+a[0], bj=+a[1], ox=bi*BP+4, oy=bj*BP+4;
  PARKF.push({kind:hash2(bi*3+1,bj*5+2)<0.5?'oyun':'spor',x:ox*T+6,y:(oy+2.5)*T+6,w:1.5*T-12,h:1.5*T-12,bi:bi,bj:bj}); } })();
window.PARKF=PARKF;
window.onBoot.push(function(){ var n=0; PARKF.forEach(function(f){ for(var i=trees.length-1;i>=0;i--){ var t=trees[i]; if(t.x>f.x-14&&t.x<f.x+f.w+14&&t.y>f.y-14&&t.y<f.y+f.h+14){ trees.splice(i,1); n++; } } });
  if(window.chunkCache&&chunkCache.clear) chunkCache.clear(); });
function parkFeat(g,f){ var x=f.x,y=f.y,w=f.w,h=f.h,i;
  if(f.kind==='oyun'){ // kauçuk zemin + kum havuzu, kaydırak, salıncak, tahterevalli
    g.fillStyle='#c0533a'; rr(g,x,y,w,h,8); g.fill(); g.fillStyle='rgba(255,255,255,.08)'; for(i=0;i<w;i+=8) g.fillRect(x+i,y,4,h);
    g.fillStyle='#e8d39a'; g.beginPath(); g.ellipse(x+w*0.72,y+h*0.72,w*0.2,h*0.17,0,0,TAU); g.fill(); g.strokeStyle='#a0855a'; g.lineWidth=2; g.stroke();
    g.fillStyle='#2e86c1'; g.fillRect(x+6,y+6,12,12); g.fillStyle='#f1c40f'; g.beginPath(); g.moveTo(x+18,y+8); g.lineTo(x+40,y+14); g.lineTo(x+40,y+20); g.lineTo(x+18,y+16); g.closePath(); g.fill(); g.fillStyle='#7f8c8d'; g.fillRect(x+8,y+18,8,6);
    g.strokeStyle='#e74c3c'; g.lineWidth=3; g.beginPath(); g.moveTo(x+w-34,y+8); g.lineTo(x+w-6,y+8); g.stroke(); g.lineWidth=2; g.beginPath(); g.moveTo(x+w-34,y+4); g.lineTo(x+w-34,y+12); g.moveTo(x+w-6,y+4); g.lineTo(x+w-6,y+12); g.stroke();
    g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(x+w-28,y+18,8,4); g.fillRect(x+w-17,y+18,8,4);
    g.fillStyle='#8e44ad'; g.fillRect(x+8,y+h-14,30,4); g.fillStyle='#555'; g.fillRect(x+21,y+h-16,4,8);
  } else { // spor aletleri: sarı-mor belediye klasiği
    g.fillStyle='#b9b2a0'; rr(g,x,y,w,h,6); g.fill(); g.fillStyle='rgba(0,0,0,.06)'; for(i=0;i<h;i+=9) g.fillRect(x,y+i,w,1);
    var M=[[0.2,0.25],[0.55,0.22],[0.85,0.3],[0.25,0.7],[0.6,0.72]];
    M.forEach(function(m,k){ var cx=x+w*m[0], cy=y+h*m[1]; g.fillStyle='rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(cx+3,cy+3,9,6,0,0,TAU); g.fill();
      g.strokeStyle='#f4d03f'; g.lineWidth=3.2; g.beginPath(); g.moveTo(cx-8,cy); g.lineTo(cx+8,cy); g.stroke(); g.strokeStyle='#7d3c98'; g.lineWidth=2.6; g.beginPath(); if(k%2){ g.arc(cx,cy,6,PI,TAU); } else { g.moveTo(cx-5,cy-6); g.lineTo(cx-5,cy+6); g.moveTo(cx+5,cy-6); g.lineTo(cx+5,cy+6); } g.stroke(); });
    g.fillStyle='#2c3e50'; g.fillRect(x+w-20,y+h-12,16,8); g.fillStyle='#ecf0f1'; g.font='bold 5px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('BELEDİYE',x+w-12,y+h-8);
  }
}
var _chunkDetail2=chunkDetail;
chunkDetail=function(g,tx0,ty0,tx1,ty1){ _chunkDetail2(g,tx0,ty0,tx1,ty1); var tx,ty,i;
  for(ty=ty0;ty<=ty1;ty++)for(tx=tx0;tx<=tx1;tx++){ var t=tget(tx,ty); if(t!==PARK) continue; var px=tx*T, py=ty*T;
    for(i=0;i<T;i+=12){ g.fillStyle=((px+i)/12)%2?'rgba(255,255,255,.045)':'rgba(0,40,0,.04)'; g.fillRect(px+i,py,12,T); } // biçme şeritleri
    for(i=0;i<5;i++){ var h=hash2(tx*31+i,ty*17+i*3), h2=hash2(tx*13+i*7,ty*29+i); g.fillStyle=h<0.5?'rgba(20,60,10,.09)':'rgba(200,230,120,.08)'; g.beginPath(); g.ellipse(px+h*T,py+h2*T,6+h2*10,4+h*7,h*3,0,TAU); g.fill(); }
    g.strokeStyle='rgba(25,70,20,.35)'; g.lineWidth=1; g.beginPath(); for(i=0;i<9;i++){ var u=hash2(tx*5+i,ty*11), v=hash2(tx*7,ty*3+i); g.moveTo(px+u*T,py+v*T); g.lineTo(px+u*T+1.5,py+v*T-3); } g.stroke();
    // çit: park kenarı park/çim olmayan karoya bakıyorsa
    var E=[[0,-1],[0,1],[-1,0],[1,0]]; for(var e=0;e<4;e++){ var n=tget(tx+E[e][0],ty+E[e][1]); if(n===PARK||n===GRASS||n===BLDG) continue;
      var hx=E[e][0]===1?px+T-9:px, hy=E[e][1]===1?py+T-9:py, hw=E[e][0]?9:T, hh=E[e][1]?9:T;
      g.fillStyle='rgba(0,0,0,.22)'; g.fillRect(hx+(E[e][0]?0:2),hy+(E[e][1]?0:2),hw+(E[e][0]?2:0),hh+(E[e][1]?2:0));
      g.fillStyle='#1f4a1c'; g.fillRect(hx,hy,hw,hh);
      for(i=0;i<T;i+=6){ var bx=E[e][0]?hx+4.5:hx+i+3, by=E[e][1]?hy+4.5:hy+i+3; g.fillStyle='#2f6a2a'; g.beginPath(); g.arc(bx,by,4,0,TAU); g.fill(); g.fillStyle='rgba(140,200,100,.45)'; g.beginPath(); g.arc(bx-1.2,by-1.2,1.6,0,TAU); g.fill(); } }
  }
  for(i=0;i<PARKF.length;i++){ var f=PARKF[i]; if(f.x+f.w<tx0*T||f.x>(tx1+1)*T||f.y+f.h<ty0*T||f.y>(ty1+1)*T) continue; parkFeat(g,f); }
};
// canlı: salıncakta/tahterevallide çocuklar, aletlerde emekliler
worldMidHooks.push(function(vis){ var m=clockMin, wet=weather.rain>0.3; if(wet) return;
  for(var i=0;i<PARKF.length;i++){ var f=PARKF[i]; if(!vis(f.x-20,f.y-20,f.w+40,f.h+40)) continue; var x=f.x,y=f.y,w=f.w,h=f.h;
    if(f.kind==='oyun'&&m>9*60&&m<20*60){ var s=sin(time*2.4+i)*5; [[x+w-24,0],[x+w-13,1.3]].forEach(function(q){ var sy=y+20+sin(time*2.4+i+q[1])*5; ctx.fillStyle='#e67e22'; ctx.beginPath(); ctx.arc(q[0],sy,3.6,0,TAU); ctx.fill(); ctx.fillStyle='#5d4037'; ctx.beginPath(); ctx.arc(q[0],sy-0.5,2.2,0,TAU); ctx.fill(); });
      var tl=sin(time*1.7+i)*0.25; ctx.save(); ctx.translate(x+23,y+h-12); ctx.rotate(tl); ctx.fillStyle='#3498db'; ctx.beginPath(); ctx.arc(-13,0,3.4,0,TAU); ctx.fill(); ctx.fillStyle='#e91e63'; ctx.beginPath(); ctx.arc(13,0,3.4,0,TAU); ctx.fill(); ctx.restore();
      var ky=y+8+((time*0.5+i)%1)*12; ctx.fillStyle='#27ae60'; ctx.beginPath(); ctx.arc(x+20+((time*0.5+i)%1)*20,ky,3.4,0,TAU); ctx.fill(); }
    if(f.kind==='spor'&&((m>6.5*60&&m<10*60)||(m>17*60&&m<20.5*60))){ [[0.2,0.25],[0.6,0.72]].forEach(function(q,k){ var cx=x+w*q[0], cy=y+h*q[1]+sin(time*3+k)*2.5; ctx.fillStyle=k?'#7f8c8d':'#34495e'; ctx.beginPath(); ctx.ellipse(cx,cy,4.5,6,0,0,TAU); ctx.fill(); ctx.fillStyle='#d5d8dc'; ctx.beginPath(); ctx.arc(cx+1,cy,3,0,TAU); ctx.fill(); }); }
  }
});

