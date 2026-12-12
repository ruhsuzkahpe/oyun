// fx.js — el çizimi efektler (patlama, ateş, duman, kıvılcım, para, kalp...) ve hava sprite'ları (gorsel/fx_2.png).
// Ekran çözünürlüğünde, dünya çiziminin üstüne çizilir (HD katmanın da üstünde): PX.fx(ad,kare,wx,wy,z,ölçek,saydamlık,toplamalı)
(function(){ var G=window, PX=G.PX; if(!PX) return;
var M=null, I=null, ok=false, Q=[];
fetch('gorsel/fx.json').then(function(r){ return r.json(); }).then(function(m){ M=m; var i=new Image(); i.onload=function(){ I=i; ok=true; }; i.src='gorsel/fx_2.png'; }).catch(function(){});
PX.fxOk=function(){ return ok&&PX.isOn; };
PX.fxN=function(n){ return M&&M[n]?M[n].length:0; };
PX.fx=function(n,k,wx,wy,z,sc,al,add,anc){ if(!ok||!M[n]) return false; var L=M[n]; Q.push([L[((k|0)%L.length+L.length)%L.length],wx,wy,z||0,sc||1,al==null?1:al,!!add,anc||0]); return true; };
/* anc: 0 = alt-orta zemine oturur, 1 = merkez */
/* hava: yağmur / kar / sonbahar yaprakları — ekran uzayında, her şeyin üstünde (HD katman dahil) */
var WP=[], wLast=0;
function weather(ctx,K,RS){ var rain=G.weather?(weather_r()):0, sn=PX.snowFall||0, guz=PX.season&&PX.season()==='guz'&&!rain&&!sn, W=ctx.canvas.width/RS, H=ctx.canvas.height/RS;
  var kind=rain>0.05?'yagmur':sn>0.05?'kar':guz?'yaprak':null, want=kind==='yagmur'?Math.round(rain*22):kind==='kar'?Math.round(Math.min(1,sn)*10):kind==='yaprak'?3:0;
  var now=performance.now(), dt=Math.min(0.05,(now-(wLast||now))/1000); wLast=now; if(G.paused) dt=0;
  while(WP.length<want) WP.push({x:Math.random()*W,y:Math.random()*H,s:0.7+Math.random()*0.6,ph:Math.random()*8,k:kind}); if(WP.length>want) WP.length=want; if(!want) return;
  var L=M[kind]; ctx.setTransform(RS,0,0,RS,0,0);
  for(var i=0;i<WP.length;i++){ var w=WP[i]; if(w.k!==kind){ w.k=kind; }
    var f=(K/2)*w.s*(kind==='yagmur'?1.1:kind==='kar'?0.55:0.8), fr, r;
    if(kind==='yagmur'){ w.y+=dt*H*1.6*w.s; w.x-=dt*W*0.12; fr=Math.floor(w.ph+G.time*8)%4; ctx.globalAlpha=0.55; }
    else if(kind==='kar'){ w.y+=dt*H*0.12*w.s; w.x+=Math.sin(G.time*0.8+w.ph)*dt*20-dt*8; fr=Math.floor(w.ph)%6; ctx.globalAlpha=0.8; }
    else { w.y+=dt*H*0.09; w.x+=dt*W*0.05+Math.sin(G.time+w.ph)*dt*25; fr=Math.floor(w.ph+G.time*5)%8; ctx.globalAlpha=0.95; }
    r=L[fr%L.length]; var ww=r[2]*f, hh=r[3]*f;
    if(w.y>H+10){ w.y=-hh; w.x=Math.random()*(W+100); } if(w.x<-ww) w.x+=W+ww; if(w.x>W+ww) w.x-=W+ww;
    ctx.drawImage(I,r[0],r[1],r[2],r[3],Math.round(w.x),Math.round(w.y),Math.round(ww),Math.round(hh)); }
  ctx.globalAlpha=1; }
function weather_r(){ return G.weather.rain||0; }
PX.fxHava=function(){ return ok&&PX.isOn; };
PX.fxFlush=function(ctx,K,RS,w2s){ if(ok){ ctx.save(); ctx.imageSmoothingEnabled=false; try{ weather(ctx,K,RS); }catch(e){} ctx.restore(); } if(!Q.length) return; ctx.save(); ctx.imageSmoothingEnabled=false;
  for(var i=0;i<Q.length;i++){ var q=Q[i], r=q[0], p=w2s(q[1],q[2]), f=(K/2)*q[4], w=r[2]*f, h=r[3]*f, x=p[0]-w/2, y=p[1]-q[3]*K-(q[7]?h/2:h);
    ctx.setTransform(RS,0,0,RS,0,0); ctx.globalAlpha=q[5]; ctx.globalCompositeOperation=q[6]?'lighter':'source-over'; ctx.drawImage(I,r[0],r[1],r[2],r[3],Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
  ctx.restore(); Q.length=0; };
})();
