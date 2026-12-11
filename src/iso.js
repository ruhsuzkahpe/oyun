// iso.js — izometrik (2:1 dimetrik) dünya çizimi. Oyun mantığı üstten dünya koordinatında kalır; çizim izometriğe izdüşürülür.
(function(){
var G=window, IC=Math.SQRT1_2, HS=0.78, BBK=0.86;
G.ISO=true; G._bb=false;
G.isoOn=function(){ return !(G.settings&&settings.gorunum==='ust'); };
// dünya -> ekran
G.worldXf=function(z,shx,shy){ shx=shx||0; shy=shy||0;
  if(!G.ISO){ ctx.setTransform(RS*z,0,0,RS*z,RS*(W/2-cam.x*z+shx),RS*(H/2-cam.y*z+shy)); return; }
  var a=z*IC, b=z*IC/2; ctx.setTransform(RS*a,RS*b,-RS*a,RS*b,RS*(W/2-a*(cam.x-cam.y)+shx),RS*(H/2-b*(cam.x+cam.y)+shy)); };
var _w2s=G.w2s;
G.w2s=function(x,y){ if(!G.ISO) return _w2s(x,y); var dx=x-cam.x, dy=y-cam.y, z=cam.zoom; return [W/2+z*IC*(dx-dy), H/2+z*IC/2*(dx+dy)]; };
G.w2sh=function(x,y,h){ var p=G.w2s(x,y); if(G.ISO) p[1]-=h*HS*cam.zoom; return p; };
G.scr2w=function(sx,sy){ var z=cam.zoom, u=(sx-W/2)/z, v=(sy-H/2)/z; if(!G.ISO) return {x:cam.x+u,y:cam.y+v}; var a=u/IC, b=2*v/IC; return {x:cam.x+(a+b)/2, y:cam.y+(b-a)/2}; };
// dünya açısı -> ekran açısı
G.isoAng=function(a){ if(!G.ISO) return a; var c=Math.cos(a), s=Math.sin(a); return Math.atan2((c+s)*0.5,c-s); };
// ekran yönü -> dünya yönü (joystick/WASD ekrana göre)
G.isoDir=function(u,v){ var a=u/IC, b=2*v/IC, x=(a+b)/2, y=(b-a)/2, l=Math.sqrt(x*x+y*y)||1, m=Math.sqrt(u*u+v*v); return [x/l*m,y/l*m]; };
// yükseklik izdüşümü: izometrikte dik yukarı; ilan tahtası (billboard) kipinde ekranda dik yukarı
var _proj=G.proj;
G.proj=function(x,y,h){ if(!G.ISO||!G._isoW) return _proj(x,y,h); if(G._bb) return [x,y-h*HS/BBK]; var d=h*HS/IC; return [x-d,y-d]; };
// ilan tahtası: (x,y) noktasında eğilmemiş, ekrana paralel çizim
G.isoBB=function(x,y,h){ var p=G.w2s(x,y), k=cam.zoom*BBK; ctx.setTransform(RS*k,0,0,RS*k,RS*(p[0]-k*x),RS*(p[1]-(h||0)*HS*cam.zoom-k*y)); G._bb=true; };
function bbWrap(name,getXY){ var o=G[name]; if(typeof o!=='function') return; G[name]=function(a,b2,c,d){ if(!G.ISO||!G._isoW||G._bb) return o.apply(this,arguments); var xy=getXY.apply(null,arguments); ctx.save(); G.isoBB(xy[0],xy[1],xy[2]); try{ return o.apply(this,arguments); } finally { G._bb=false; ctx.restore(); } }; G[name]._isoW=true; }
G.isoInstall=function(){
  bbWrap('bubble',function(x,y){ return [x,y]; });
  bbWrap('drawTree3D',function(t){ return [t.x,t.y]; });
  bbWrap('drawLamp',function(l){ return [l.x,l.y]; });
  bbWrap('drawLabel3D',function(b){ var big=(b.kind==='hospital'||b.kind==='police'||b.kind==='mosque'||b.kind==='bazaar'||b.kind==='stadium'||b.kind==='containers'); return [b.x+b.w/2,b.y+(big?b.h/2:14),0]; });
  // yaya/oyuncu: ekran açısıyla çiz
  ['drawPed','drawPlayer'].forEach(function(n){ var o=G[n]; if(!o||o._isoW) return; G[n]=function(p){ if(!G.ISO||!G._isoW||G._bb) return o.apply(this,arguments); var q=p||pl, a0=q.a; ctx.save(); G.isoBB(q.x,q.y,0); q.a=G.isoAng(a0); try{ return o.apply(this,arguments); } finally { q.a=a0; G._bb=false; ctx.restore(); } }; G[n]._isoW=true; });
  // araç: gövde yan yüzleri + yükseltilmiş üst
  var oV=G.drawVehicle; if(oV&&!oV._isoW){ G.drawVehicle=function(v){ if(!G.ISO||G._bb||!v||v.type==='boat') return oV.apply(this,arguments); var hh=v.type==='motor'||v.type==='bisiklet'?5:(v.type==='otobus'||v.type==='kamyon'?22:11), d=hh*HS/IC, L=(v.L||40)/2, Wd=(v.Wd||v.W||20)/2, c=Math.cos(v.a), s=Math.sin(v.a);
    var P=[[L,Wd],[L,-Wd],[-L,-Wd],[-L,Wd]].map(function(k){ return [v.x+k[0]*c-k[1]*s, v.y+k[0]*s+k[1]*c]; });
    ctx.fillStyle='rgba(0,0,0,.28)'; ctx.beginPath(); ctx.moveTo(P[0][0]+3,P[0][1]+3); for(var i=1;i<4;i++) ctx.lineTo(P[i][0]+3,P[i][1]+3); ctx.fill();
    var col=v.col||v.color||'#555';
    for(i=0;i<4;i++){ var A=P[i], B=P[(i+1)%4], nx=(B[1]-A[1]), ny=-(B[0]-A[0]); if(nx+ny<=0) continue; ctx.fillStyle=shade(col,nx>ny?0.62:0.5); ctx.beginPath(); ctx.moveTo(A[0],A[1]); ctx.lineTo(B[0],B[1]); ctx.lineTo(B[0]-d,B[1]-d); ctx.lineTo(A[0]-d,A[1]-d); ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=0.8; ctx.stroke(); }
    ctx.save(); ctx.translate(-d,-d); try{ return oV.apply(this,arguments); } finally { ctx.restore(); } }; G.drawVehicle._isoW=true; }
};
// izometrik bina: güney (y1) ve doğu (x1) duvarları görünür, çatı yukarı-geri kayar
// liman konteyner sahası: tek tek 3B konteynerler (istif 1-3), aralarında yollar + vinç
function isoBox(x,y,w,h,z0,z1,col,ridge){ var d0=z0*HS/IC, d1=z1*HS/IC, x1=x+w, y1=y+h;
  ctx.fillStyle=shade(col,0.62); ctx.beginPath(); ctx.moveTo(x-d0,y1-d0); ctx.lineTo(x1-d0,y1-d0); ctx.lineTo(x1-d1,y1-d1); ctx.lineTo(x-d1,y1-d1); ctx.closePath(); ctx.fill();
  ctx.fillStyle=shade(col,0.8); ctx.beginPath(); ctx.moveTo(x1-d0,y-d0); ctx.lineTo(x1-d0,y1-d0); ctx.lineTo(x1-d1,y1-d1); ctx.lineTo(x1-d1,y-d1); ctx.closePath(); ctx.fill();
  if(ridge){ ctx.strokeStyle='rgba(0,0,0,.22)'; ctx.lineWidth=0.8; ctx.beginPath(); var n=Math.max(3,Math.floor(w/5)); for(var i=1;i<n;i++){ var u=x+w*i/n; ctx.moveTo(u-d0,y1-d0); ctx.lineTo(u-d1,y1-d1); } ctx.stroke(); }
  ctx.fillStyle=col; ctx.fillRect(x-d1,y-d1,w,h); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=0.8; ctx.strokeRect(x-d1,y-d1,w,h); }
G.isoBox=isoBox;
var CCOL=['#c0392b','#2e86c1','#27ae60','#d68910','#7d3c98','#1f618d','#a04000','#117a65','#b7950b'];
function drawContainersIso(b){ ctx.fillStyle='#8d8f8a'; ctx.fillRect(b.x,b.y,b.w,b.h); ctx.strokeStyle='rgba(255,230,120,.5)'; ctx.lineWidth=1.2; ctx.strokeRect(b.x+4,b.y+4,b.w-8,b.h-8);
  var cw=44, ch=17, gx=10, gy=6, cols=Math.max(1,Math.floor((b.w-16)/(cw+gx))), rows=Math.max(1,Math.floor((b.h-16)/(ch+gy)));
  for(var r=0;r<rows;r++) for(var c=0;c<cols;c++){ var x=b.x+10+c*(cw+gx), y=b.y+10+r*(ch+gy), hs=hash2(Math.floor(x),Math.floor(y)); if(hs<0.12) continue; var st=1+Math.floor(hash2(c+3,r+7)*3);
    for(var k=0;k<st;k++) isoBox(x,y,cw,ch,k*17,(k+1)*17-1,CCOL[Math.floor(hash2(x+k,y)*CCOL.length)],true); }
  // portal vinç
  var vx=b.x+b.w*0.5, vh=95, d=vh*HS/IC; ctx.strokeStyle='#e5a91a'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(vx,b.y+6); ctx.lineTo(vx-d,b.y+6-d); ctx.moveTo(vx,b.y+b.h-6); ctx.lineTo(vx-d,b.y+b.h-6-d); ctx.moveTo(vx-d,b.y+6-d); ctx.lineTo(vx-d,b.y+b.h-6-d); ctx.stroke();
  ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(vx-d,b.y+b.h*0.4-d); ctx.lineTo(vx-d*0.55,b.y+b.h*0.4-d*0.55); ctx.stroke(); }
G.drawBuilding3DIso=function(b){ if(b.kind==='containers'){ drawContainersIso(b); return; } var h=b.h3, x0=b.x,y0=b.y,x1=b.x+b.w,y1=b.y+b.h, d=h*HS/IC;
  ctx.fillStyle='rgba(8,12,20,.22)'; ctx.beginPath(); ctx.moveTo(x1,y0); ctx.lineTo(x1+d*0.55,y0+d*0.15); ctx.lineTo(x1+d*0.55,y1+d*0.15); ctx.lineTo(x0+d*0.1,y1+d*0.15); ctx.lineTo(x0,y1); ctx.lineTo(x1,y1); ctx.closePath(); ctx.fill();
  drawWall(b,x0,y1,x1,y1,x0-d,y1-d,x1-d,y1-d,0.7);
  drawWall(b,x1,y0,x1,y1,x1-d,y0-d,x1-d,y1-d,0.88);
  ctx.drawImage(getRoof(b),x0-d,y0-d,b.w,b.h);
  ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x0-d,y1-d); ctx.lineTo(x1-d,y1-d); ctx.lineTo(x1-d,y0-d); ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,.45)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(x0,y1); ctx.lineTo(x1,y1); ctx.lineTo(x1,y0); ctx.moveTo(x1,y1); ctx.lineTo(x1-d,y1-d); ctx.stroke();
  if(b.kind==='mosque'){ [[x0+12,y0+12],[x1-12,y0+12]].forEach(function(m){ var p0=proj(m[0],m[1],h), p1=proj(m[0],m[1],250), p3=proj(m[0],m[1],285);
    ctx.strokeStyle='#d9d6cc'; ctx.lineWidth=10; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(p0[0],p0[1]); ctx.lineTo(p1[0],p1[1]); ctx.stroke(); ctx.lineCap='butt';
    ctx.fillStyle='#5f6f78'; ctx.beginPath(); ctx.arc(p1[0],p1[1],6.5,0,TAU); ctx.fill(); ctx.fillStyle='#d4af37'; ctx.beginPath(); ctx.arc(p3[0],p3[1],2.2,0,TAU); ctx.fill(); }); }
};
// ---- izometrik bina önbelleği: her bina, yakınlaştırma kademesi + gece durumu başına bir kez çizilir ----
var BC=new Map(), BCmax=70, BCpx=0, BCbudget=('ontouchstart' in window)?9e6:16e6; /* iOS toplam tuval belleği sınırı için piksel bütçesi */
G.isoCacheOn=true;
G.isoCacheStats={hit:0,miss:0,px:function(){ return BCpx; },n:function(){ return BC.size; }};
function bldBox(b){ var h=b.h3, d=h*HS/IC, top=(b.kind==='mosque'?300:h)*HS/IC;
  var pts=[[b.x-top,b.y-top],[b.x+b.w+d*0.6,b.y],[b.x+b.w+d*0.6,b.y+b.h+d*0.2],[b.x,b.y+b.h+d*0.2],[b.x-d,b.y+b.h],[b.x+b.w,b.y-d],[b.x+b.w-top,b.y-top],[b.x-top,b.y+b.h-top]];
  var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9; for(var i=0;i<pts.length;i++){ var X=(pts[i][0]-pts[i][1])*IC, Y=(pts[i][0]+pts[i][1])*IC/2; if(X<mnx) mnx=X; if(X>mxx) mxx=X; if(Y<mny) mny=Y; if(Y>mxy) mxy=Y; }
  return [mnx-6,mny-6,mxx+6,mxy+6]; }
G.drawBuildingIsoCached=function(b){
  if(!G.isoCacheOn||b.kind==='stadium'||b.noCache){ return G.drawBuilding3DIso(b); }
  var zr=cam.zoom*RS, qz=Math.pow(2,Math.round(Math.log2(zr)*4)/4), nk=nightK>0.6?2:nightK>0.25?1:0, key=qz.toFixed(3)+'|'+nk+'|'+(fxHigh()?1:0);
  var e=b._isoC; if(!e||e.key!==key){ G.isoCacheStats.miss++;
    var bb=bldBox(b), cw=Math.ceil((bb[2]-bb[0])*qz), ch=Math.ceil((bb[3]-bb[1])*qz); if(cw<2||ch<2||cw*ch>1500000) return G.drawBuilding3DIso(b);
    var c=(e&&e.c&&e.c.width>=cw&&e.c.height>=ch&&e.c.width<cw*1.5)?e.c:mkCanvas(cw,ch), cx=c.getContext('2d'); cx.setTransform(1,0,0,1,0,0); cx.clearRect(0,0,c.width,c.height);
    cx.setTransform(qz*IC,qz*IC/2,-qz*IC,qz*IC/2,-bb[0]*qz,-bb[1]*qz);
    var oc=ctx, ow=G._isoW; ctx=cx; G._isoW=true; try{ G.drawBuilding3DIso(b); } finally { ctx=oc; G._isoW=ow; }
    if(b._isoC&&b._isoC.c!==c) BCpx-=b._isoC.c.width*b._isoC.c.height; if(!b._isoC||b._isoC.c!==c) BCpx+=c.width*c.height; e=b._isoC={c:c,key:key,bx:bb[0],by:bb[1],w:cw,h:ch,qz:qz}; BC.delete(b); BC.set(b,1);
    while((BC.size>BCmax||BCpx>BCbudget)&&BC.size>1){ var k0=BC.keys().next().value; if(k0===b) break; if(k0._isoC){ BCpx-=k0._isoC.c.width*k0._isoC.c.height; k0._isoC.c.width=0; k0._isoC=null; } BC.delete(k0); } }
  else { G.isoCacheStats.hit++; BC.delete(b); BC.set(b,1); }
  var m=ctx.getTransform(); ctx.save(); ctx.setTransform(1,0,0,1,0,0); var s=zr/e.qz; ctx.drawImage(e.c,0,0,e.w,e.h,m.e+e.bx*zr,m.f+e.by*zr,e.w*s,e.h*s); ctx.restore(); };

// ---- izometrik zemin önbelleği: zemin parçaları ekran boyutlu bir tuvale ara sıra çizilir, her kare tek düz blit ----
var GCver=0, GC=null, GCx=0, GCy=0, GCz=0, GCrs=0, GCok=false, GCw=0, GCh=0, GCm=0;
G.isoGroundOn=true;
G.isoGC=function(){ return GC&&GCok?{x:GCx,y:GCy,z:GCz,w:GCw,h:GCh,ver:GCver}:null; };
G.isoGroundDirty=function(){ GCok=false; };
G.isoGroundStats={re:0,n:0};
G.isoGround=function(z,shx,shy,vis){
  if(!G.isoGroundOn) return false;
  var m=Math.round(Math.max(W,H)*0.3), cwc=W+2*m, chc=H+2*m, rs=RS;
  // önbellek merkezinin ekrandaki yeri
  var need=!GC||!GCok||GCrs!==rs||GCw!==cwc||GCh!==chc||Math.abs(z/GCz-1)>0.07;
  if(!need){ var q=w2s(GCx,GCy); if(Math.abs(q[0]-W/2)>m*0.8||Math.abs(q[1]-H/2)>m*0.8) need=true; }
  if(need){
    if(!GC||GCw!==cwc||GCh!==chc||GCrs!==rs){ if(GC) GC.width=0; GC=mkCanvas(Math.ceil(cwc*rs),Math.ceil(chc*rs)); GCw=cwc; GCh=chc; GCrs=rs; }
    G.isoGroundStats.re++; GCver++; var g=GC.getContext('2d',{alpha:false}); GCx=cam.x; GCy=cam.y; GCz=z; GCm=m; GCok=true;
    g.setTransform(1,0,0,1,0,0); g.fillStyle='#2d72ab'; g.fillRect(0,0,GC.width,GC.height);
    var a=z*IC, b=z*IC/2; g.setTransform(rs*a,rs*b,-rs*a,rs*b,rs*(cwc/2-a*(GCx-GCy)),rs*(chc/2-b*(GCx+GCy)));
    // görünür parça aralığı (eşkenar dörtgen)
    var ex=(cwc/2+chc)/z/IC+CHW, cx0=Math.max(0,Math.floor((GCx-ex)/CHW)), cx1=Math.floor((GCx+ex)/CHW), cy0=Math.max(0,Math.floor((GCy-ex)/CHW)), cy1=Math.floor((GCy+ex)/CHW), mcx=Math.floor((MW-1)/CHT), mcy=Math.floor((MH-1)/CHT);
    var lim1=(chc/z/IC), lim2=(cwc/2/z/IC), cnt=0;
    for(var cy=cy0;cy<=Math.min(cy1,mcy);cy++) for(var cx=cx0;cx<=Math.min(cx1,mcx);cx++){
      var X=cx*CHW+CHW/2, Y=cy*CHW+CHW/2, s1=X+Y-(GCx+GCy), s2=X-Y-(GCx-GCy); if(Math.max(0,Math.abs(s1)-lim1)+Math.max(0,Math.abs(s2)-lim2)>CHW) continue;
      G.isoGroundStats.n++; if(++cnt>(G.CHMAX||28)-2){ GCok=false; G.isoGroundStats.ab=(G.isoGroundStats.ab||0)+1; return false; } var ch=getChunk(cx,cy); if(ch) g.drawImage(ch,cx*CHW,cy*CHW,CHW+0.5,CHW+0.5); else { GCok=false; g.fillStyle='#55595e'; g.fillRect(cx*CHW,cy*CHW,CHW,CHW); } }
  }
  var q2=w2s(GCx,GCy), s=z/GCz, dw=GCw*s, dh=GCh*s;
  var M=ctx.getTransform(); ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  ctx.drawImage(GC,0,0,GC.width,GC.height,Math.round(RS*(q2[0]+shx-dw/2)),Math.round(RS*(q2[1]+shy-dh/2)),RS*dw,RS*dh); ctx.restore();
  return true; };
// dünya bölümündeki metinleri eğiklikten kurtar (kalan yerler için yedek)
var oF=ctx.fillText, oS=ctx.strokeText;
function fixT(o){ return function(t,x,y,mw){ if(!G.ISO||!G._isoW||G._bb||!this.getTransform) return mw===undefined?o.call(this,t,x,y):o.call(this,t,x,y,mw); var m=this.getTransform(); if(Math.abs(m.b)<1e-6&&Math.abs(m.c)<1e-6) return mw===undefined?o.call(this,t,x,y):o.call(this,t,x,y,mw);
  var px=m.a*x+m.c*y+m.e, py=m.b*x+m.d*y+m.f, s=Math.hypot(m.a,m.b)*1.1; this.save(); this.setTransform(s,0,0,s,px,py); if(mw===undefined) o.call(this,t,0,0); else o.call(this,t,0,0,mw); this.restore(); }; }
ctx.fillText=fixT(oF); ctx.strokeText=fixT(oS);
G.onBoot.push(function(){ G.ISO=G.isoOn()&&!G.isoBroken; G.isoInstall(); if(G.chunkCache&&!chunkCache._gcw){ var oc=chunkCache.clear.bind(chunkCache); chunkCache.clear=function(){ GCok=false; return oc(); }; chunkCache._gcw=1; } });
})();

