'use strict';
// ===================== vitrin.js — başlangıç menüsünün arkasında yaşayan şehir (alacakaranlıkta yavaş kamera turu) =====================
(function(){
  var menu=document.getElementById('menu'); if(!menu) return;
  menu.style.background='radial-gradient(ellipse at 50% 42%,rgba(10,16,26,.18),rgba(10,16,26,.62) 78%)';
  // rota: sahil → çarşı → meydan → liman (dünya koordinatı, düğüm merkezleri)
  var R=[[6,12],[4,9],[7,7],[9,4],[11,8],[8,11],[6,12]].map(function(q){ return [nodeX(q[0]),nodeY(q[1])]; });
  var t0=performance.now(), tm=0, lastTs=0;
  function camAt(s){ var n=R.length-1, u=(s/22)%n, i=floor(u), f=u-i, a=R[i], b=R[i+1]; f=f*f*(3-2*f); return [lerp(a[0],b[0],f),lerp(a[1],b[1],f)]; }
  function draw(ts){
    if(started){ menu.style.background=''; return; }
    requestAnimationFrame(draw);
    if(window.isTouch&&lastTs&&ts-lastTs<48) return; /* telefonda başlık turu ~20 fps: ön ısıtmaya ve pile yer kalsın */
    var dt=lastTs?min(0.05,(ts-lastTs)/1000):0.016; lastTs=ts; tm+=dt;
    try{
      if(!gfxReady){ initGfx(); mkLightSprites(); }
      if(window.PX&&PX.active&&PX.active()){ var sc=clockMin, st=time, sn=nightK; clockMin=19.4*60+sin(tm*0.05)*25; time=tm; nightK=clamp(darknessAt(gameHour())/0.5,0,1); var pq=camAt(tm*0.6); cam.x=pq[0]; cam.y=pq[1]; cam.shake=0; for(var bi2=0;bi2<boats.length;bi2++){ var bb=boats[bi2]; bb.x+=bb.vx*dt; if(bb.x>WW+100) bb.x=-100; if(bb.x<-100) bb.x=WW+100; } try{ PX.renderWorld(); }catch(e2){} clockMin=sc; time=st; nightK=sn; return; }
      var savedC=clockMin, savedT=time, savedNK=nightK; clockMin=19.6*60+sin(tm*0.05)*20; time=tm; nightK=clamp(darknessAt(gameHour())/0.5,0,1);
      var p=camAt(tm); cam.x=p[0]; cam.y=p[1]; cam.zoom=H/520; cam.shake=0;
      chunkBudget=chunkCache.size<4?12:2;
      ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#2d72ab'; ctx.fillRect(0,0,cv.width,cv.height);
      var z=cam.zoom; ctx.setTransform(RS*z,0,0,RS*z,RS*(W/2-cam.x*z),RS*(H/2-cam.y*z));
      var hw=W/2/z+20, hh=H/2/z+20, vx0=cam.x-hw, vx1=cam.x+hw, vy0=cam.y-hh, vy1=cam.y+hh, i;
      function vis(x,y,w,h){ return x<vx1&&x+w>vx0&&y<vy1&&y+h>vy0; }
      var cx0=max(0,floor(vx0/CHW)), cx1=floor(vx1/CHW), cy0=max(0,floor(vy0/CHW)), cy1=floor(vy1/CHW), mcx=floor((MW-1)/CHT), mcy=floor((MH-1)/CHT);
      for(var cy=cy0;cy<=min(cy1,mcy);cy++)for(var cx=cx0;cx<=min(cx1,mcx);cx++){ var ch=getChunk(cx,cy); if(ch) ctx.drawImage(ch,cx*CHW,cy*CHW,CHW+0.5,CHW+0.5); }
      for(i=0;i<trees.length;i++){ var tr=trees[i]; if(vis(tr.x-40,tr.y-40,90,90)) drawTreeShadow(tr); }
      for(i=0;i<lamps.length;i++){ var lp=lamps[i]; if(vis(lp.x-30,lp.y-30,60,60)) drawLamp(lp); }
      for(i=0;i<trees.length;i++){ tr=trees[i]; if(vis(tr.x-40,tr.y-40,80,80)) drawTree3D(tr); }
      var vb=[]; for(i=0;i<buildings.length;i++){ var b=buildings[i]; if(b.kind==='fountain') continue; var m=b.h3*0.5; if(vis(b.x-m,b.y-m,b.w+2*m,b.h+2*m)){ b._d=dist(b.x+b.w/2,b.y+b.h/2,cam.x,cam.y); vb.push(b); } }
      vb.sort(function(a,b){ return b._d-a._d; }); for(i=0;i<vb.length;i++) drawBuilding3D(vb[i]);
      if(window.drawOverlays) try{ drawOverlays(vis); }catch(e){}
      renderLampGlows(vx0,vy0,vx1,vy1);
      renderLighting(vx0,vy0,vx1,vy1);
      if(window.postFx) postFx();
      clockMin=savedC; time=savedT; nightK=savedNK;
    }catch(e){ /* menü arka planı süs; hata oyunu etkilemesin */ }
  }
  requestAnimationFrame(draw);
})();

