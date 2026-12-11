// declutter.js — ekran sadeleştirme: konuşma balonu kotası (en yakın 3, önemliler önce), HUD düğmelerinin üstüne balon çizmeme, üst çubuk zemini
(function(){
var G=window; G.G_pedBub=false; G.bubQ=[];
var MAXB=3, MAXPED=2, SH={}, lastNew=-9, shN=0;
function hudRects(){ var R=[], ms=G.mmSize?mmSize():120, my=G.MMY?MMY():10;
  R.push([0,0,W,40]); // üst çubuk
  R.push([insL,my,ms+20,ms+70]); // mini harita + yazılar
  R.push([W-insR-230,0,230,110]); // para/can/yıldız
  if(G.btn){ ['attack','enter','run'].forEach(function(n){ var b=btn[n]; if(b) R.push([b.x-b.r*1.25,b.y-b.r*1.25,b.r*2.5,b.r*2.5]); }); if(btn.gas) R.push([btn.brake.x-10,btn.gas.y-10,btn.gas.x+btn.gas.w-btn.brake.x+20,btn.gas.h+20]); if(btn.sx&&!pl.veh) R.push([btn.sx-btn.R-20,btn.sy-btn.R-20,btn.R*2+40,btn.R*2+40]); }
  if(G.wheel&&pl.veh&&G.wheelMode&&wheelMode()) R.push([wheel.cx-wheel.R-10,wheel.cy-wheel.R-10,wheel.R*2+20,wheel.R*2+20]);
  R.push([W-insR-64,110,64,90]); // radyo/silah düğmeleri sütunu
  return R; }
function hit(R,x,y,w,h){ for(var i=0;i<R.length;i++){ var r=R[i]; if(x<r[0]+r[2]&&x+w>r[0]&&y<r[1]+r[3]&&y+h>r[1]) return true; } return false; }
G.edgePos=function(a){ var c=Math.cos(a), s=Math.sin(a), R=hudRects(); for(var k=1;k>0.3;k-=0.06){ var k2=Math.min(Math.abs((W/2-40)/(c||1e-6)),Math.abs((H/2-40)/(s||1e-6)))*k, x=W/2+c*k2, y=H/2+s*k2; if(!hit(R,x-18,y-18,36,36)) return [x,y]; } return [W/2+c*60,H/2+s*60]; };
G.hudHit=function(x,y,w,h){ return hit(hudRects(),x,y,w,h); };
function install(){ var o=G.bubble; if(!o||o._dq) return;
  G.bubble=function(x,y,t,col){ if(!G._worldR) return o.apply(this,arguments); bubQ.push({x:x,y:y,t:t,col:col,ped:!!G.G_pedBub,d:(x-pl.x)*(x-pl.x)+(y-pl.y)*(y-pl.y)}); };
  G.bubble._dq=true; G.bubble._o=o; }
// dünya çiziminin sonunda (ışıklandırmadan sonra → gece de okunur) kuyruğu boşalt
G.flushBubbles=function(){ if(!bubQ.length) return; var o=G.bubble._o||G.bubble, R=hudRects(); bubQ.sort(function(a,b){ return (a.ped-b.ped)||(a.d-b.d); });
  var n=0, np=0, z=cam.zoom*(G.ISO?0.86:1), placed=[];
  for(var i=0;i<bubQ.length&&n<MAXB;i++){ var q=bubQ[i]; if(q.ped&&np>=MAXPED) continue; var p=w2s(q.x,q.y), bw=150*z, bh=44*z, bx=p[0]-bw/2, by=p[1]-bh-6*z;
    if(bx<4||bx+bw>W-4||by<4||hit(R,bx,by,bw,bh)) continue; var ov=false; for(var j=0;j<placed.length;j++){ var P2=placed[j]; if(bx<P2[0]+P2[2]&&bx+bw>P2[0]&&by<P2[1]+P2[3]&&by+bh>P2[1]){ ov=true; break; } } if(ov) continue;
    var isNew=!(SH[q.t]&&time-SH[q.t]<0.35); if(isNew&&time-lastNew<0.7) continue; /* kademeli: aynı anda tek yeni balon */
    placed.push([bx,by,bw,bh]); n++; if(q.ped) np++; SH[q.t]=time; if(isNew) lastNew=time; o(q.x,q.y,q.t,q.col); }
  bubQ.length=0; if(++shN>600){ shN=0; for(var k in SH) if(time-SH[k]>2) delete SH[k]; } };
G.onBoot.push(install);
// bina adları HUD düğmelerinin altına düşerse çizme
G.onBoot.push(function(){ var o=G.drawLabel3D; if(!o||o._dq) return; G.drawLabel3D=function(b){ if(G._worldR&&b){ var big=(b.kind==='hospital'||b.kind==='police'||b.kind==='mosque'||b.kind==='bazaar'||b.kind==='stadium'); var p=G.w2sh?w2sh(b.x+b.w/2,b.y+(big?b.h/2:14),b.h3||0):w2s(b.x+b.w/2,b.y+b.h/2); var tw=(b.tw3||90)*cam.zoom; if(G.hudHit(p[0]-tw/2,p[1]-12,tw,24)) return; } return o.apply(this,arguments); }; G.drawLabel3D._dq=true; });
// üst çubuk: hafif koyu zemin şeridi → dünya etiketleri düğmelerle karışmaz
hudHooks.unshift(function(){ if(!started||G.__inInterior) return; var g=ctx.createLinearGradient(0,0,0,48); g.addColorStop(0,'rgba(6,10,18,.55)'); g.addColorStop(1,'rgba(6,10,18,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,48); });
})();

