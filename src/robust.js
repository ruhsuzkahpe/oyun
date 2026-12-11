// robust.js — sağlamlık katmanı: (1) büyük PC ekranında arayüz ölçeği, (2) Pointer Events köprüsü (dokunmatik olayı olmayan
// tarayıcılarda kalem/dokunma), (3) kare ara-değerleme (120/144 Hz ekranlarda sabit adımlı fizik takılmasın).
(function(){ var G=window;
// ---------- (1) HUD ölçeği ----------
function hudU(){ if(G.isTouch||G.__forceTouch) return 1; var s=G.settings||{}; if(s.hudOlcek==='kucuk') return 1; var m=Math.min(W,H); var u=m/700; if(s.hudOlcek==='buyuk') u*=1.2; return Math.max(1,Math.min(2.4,Math.round(u*8)/8)); }
var saved=null;
function scaleOn(u){ if(!(u>1)||saved) return; saved={W:W,H:H,RS:RS,w2s:G.w2s}; var W0=W,H0=H,w0=G.w2s; W=W/u; H=H/u; RS=RS*u; G.w2s=function(x,y){ var a=W,b=H; W=W0; H=H0; var r=w0(x,y); W=a; H=b; return [r[0]/u,r[1]/u]; }; }
function scaleOff(){ if(saved){ W=saved.W; H=saved.H; RS=saved.RS; G.w2s=saved.w2s; saved=null; } }
G.hudU=1;
G.onBoot.push(function(){
  var dH=G.drawHUD; if(dH&&!dH._u){ G.drawHUD=function(){ var u=hudU(); G.hudU=u; scaleOn(u); return dH.apply(this,arguments); }; G.drawHUD._u=1; }
  var r0=G.render; G.render=function(){ try{ return r0.apply(this,arguments); } finally { scaleOff(); } };
  // fare olayları sırasında da aynı ölçek (menü/telefon düzenleri W,H ile hesaplanıyor)
  ['mousedown','mouseup','mousemove','click','wheel','contextmenu'].forEach(function(t){ window.addEventListener(t,function(){ scaleOn(G.hudU||1); },true); window.addEventListener(t,function(){ scaleOff(); },false); });
  var s0=G.scr2g; if(s0&&!s0._u){ G.scr2g=function(cx,cy){ var p=s0(cx,cy), u=G.hudU||1; if(u>1) return {x:p.x/u,y:p.y/u}; return p; }; G.scr2g._u=1; }
  // fare nişanı: HUD koordinatından dünya koordinatına (ölçek geri alınır)
  var sw=G.scr2w; if(sw&&!sw._u){ G.scr2w=function(x,y){ var u=G.hudU||1; return sw(x*u,y*u); }; G.scr2w._u=1; }
  // kare ara-değerleme kurulumu
  var u0=G.update; G.update=function(dt){ snap(); return u0.apply(this,arguments); };
  var r1=G.render; G.render=function(){ var a=interpOn()?Math.max(0,Math.min(1,(G.fixAcc||0)/(G.FIXDT||1/60))):1; if(a<0.999){ lerp(a); try{ return r1.apply(this,arguments); } finally { unlerp(); } } return r1.apply(this,arguments); };
});
// ---------- (3) ara-değerleme ----------
function interpOn(){ var s=G.settings||{}; if(s.interp===false||!G.__interp60) return false; if(G.paused||(G.__interiors&&__interiors.INT)||G.menuUI) return false; return true; }
var LIST=[];
function snap(){ if(G.pl){ pl._ix=pl.x; pl._iy=pl.y; } if(G.cam){ cam._ix=cam.x; cam._iy=cam.y; } var V=G.vehicles||[], P=G.peds||[], i; for(i=0;i<V.length;i++){ V[i]._ix=V[i].x; V[i]._iy=V[i].y; } for(i=0;i<P.length;i++){ P[i]._ix=P[i].x; P[i]._iy=P[i].y; } }
function one(o,a){ if(o._ix===undefined) return; var dx=o.x-o._ix, dy=o.y-o._iy; if(dx*dx+dy*dy>40000||(dx===0&&dy===0)) return; LIST.push(o,o.x,o.y); o.x=o._ix+dx*a; o.y=o._iy+dy*a; }
function lerp(a){ LIST.length=0; if(G.pl) one(pl,a); if(G.cam) one(cam,a); var V=G.vehicles||[], P=G.peds||[], i; for(i=0;i<V.length;i++) one(V[i],a); for(i=0;i<P.length;i++) one(P[i],a); }
function unlerp(){ for(var i=0;i<LIST.length;i+=3){ LIST[i].x=LIST[i+1]; LIST[i].y=LIST[i+2]; } LIST.length=0; }
// ---------- (2) Pointer Events köprüsü ----------
// Dokunmatik olay desteği olmayan tarayıcılarda (ör. masaüstü Firefox + dokunmatik ekran, Windows kalem) pointer olaylarını
// oyunun dokunmatik işleyicilerine çevirir. Fare zaten ayrı işleniyor; yalnızca touch/pen türleri köprülenir.
var hasTouchEv='ontouchstart' in window;
if(!hasTouchEv&&window.PointerEvent){ var act={};
  function list(){ return Object.keys(act).map(function(k){ return act[k]; }); }
  function fire(type,e){ var t={identifier:e.pointerId,clientX:e.clientX,clientY:e.clientY,pageX:e.pageX,pageY:e.pageY,target:e.target,force:e.pressure||0.5};
    if(type==='touchstart'||type==='touchmove') act[e.pointerId]=t; else delete act[e.pointerId];
    var ev=new Event(type,{bubbles:true,cancelable:true}); ev.changedTouches=[t]; ev.touches=list(); ev.targetTouches=ev.touches; ev.__px=true; (e.target||document).dispatchEvent(ev); if(ev.defaultPrevented) e.preventDefault(); }
  function isT(e){ return e.pointerType==='touch'||e.pointerType==='pen'; }
  document.addEventListener('pointerdown',function(e){ if(!isT(e)) return; if(!G.isTouch){ G.isTouch=true; if(G.resize) try{ resize(); }catch(_){} } try{ e.target.setPointerCapture&&e.target.setPointerCapture(e.pointerId); }catch(_){} fire('touchstart',e); },{passive:false});
  document.addEventListener('pointermove',function(e){ if(isT(e)&&act[e.pointerId]) fire('touchmove',e); },{passive:false});
  document.addEventListener('pointerup',function(e){ if(isT(e)&&act[e.pointerId]) fire('touchend',e); },{passive:false});
  document.addEventListener('pointercancel',function(e){ if(isT(e)&&act[e.pointerId]) fire('touchcancel',e); },{passive:false});
  try{ var st=document.createElement('style'); st.textContent='canvas{touch-action:none}'; document.head.appendChild(st); }catch(_){}
}
// ---------- (4) tuval bağlamı kaybı (Android GPU bellek baskısı) ----------
try{ var cvEl=document.getElementById('c'); if(cvEl){
  cvEl.addEventListener('contextlost',function(e){ try{ e.preventDefault(); }catch(_){} G.__ctxLost=(G.__ctxLost||0)+1; });
  cvEl.addEventListener('contextrestored',function(){ try{ if(G.PX&&PX.flushAll) PX.flushAll(); if(G.resize) resize(); }catch(_){} });
} }catch(_){}
G.__robust={hudU:hudU,interpOn:interpOn,scaleOn:function(){ var u=hudU(); G.hudU=u; scaleOn(u); },scaleOff:scaleOff};
})();

