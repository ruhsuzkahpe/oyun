// hudcache.js — HUD önbelleği: piksel düğmeler ve joystick her karede yüzlerce çizgiyle yeniden çizilmek yerine
// bir kez küçük tuvale çizilir, sonra tek parça basılır (karede ~600 çizgi komutu → birkaç resim). Görünüm birebir aynı.
(function(){ var G=window, M=new Map();
function hidden(){ return !!(G.dlg||G.__fullOV||G.civilOpen||(G.__interiors&&G.__interiors.OV)||(G.KRdbg&&KRdbg.PH&&KRdbg.PH.open)); }
function mk(w,h){ var c=document.createElement('canvas'); c.width=Math.max(1,Math.ceil(w)); c.height=Math.max(1,Math.ceil(h)); return c; }
function cached(key,w,h,draw){ var rs=G.RS||1, k=key+'|'+rs, e=M.get(k); if(!e){ var c=mk(w*rs,h*rs), g=c.getContext('2d'); g.setTransform(rs,0,0,rs,0,0); var oc=G.ctx; G.ctx=g; try{ ctx=g; }catch(_){} try{ draw(g); }finally{ G.ctx=oc; try{ ctx=oc; }catch(_){} } e={c:c,w:w,h:h}; M.set(k,e); if(M.size>120) M.delete(M.keys().next().value); } return e; }
G.onBoot.push(function(){
  var oB=G.drawBtn; if(oB&&!oB._hc){ G.drawBtn=function(b,label,sub,pressed,col){ if(!(G.PX&&PX.isOn)||hidden()||(col==='#7CFC7C'&&b===G.btn.act)||!b||!(b.r>0)) return oB.apply(this,arguments);
      var pad=8, R=Math.ceil(b.r)+pad, key='b|'+b.r+'|'+label+'|'+(sub||'')+'|'+(pressed?1:0)+'|'+col+'|'+(G.PX&&PX.ui&&PX.ui('btn_mavi')?1:0), e=cached(key,R*2,R*2,function(){ oB.call(G,{x:R,y:R,r:b.r},label,sub,pressed,col); });
      ctx.drawImage(e.c,Math.round(b.x-R),Math.round(b.y-R),e.w,e.h); }; G.drawBtn._hc=1; }
  if(G.PX&&PX.drawJoy&&!PX.drawJoy._hc){ var oJ=PX.drawJoy; PX.drawJoy=function(bx0,by0,kx,ky,R,active){ if(hidden()) return oJ.apply(this,arguments); var pad=8, S=Math.ceil(R)+pad;
      var base=cached('jb|'+R+'|'+(active?1:0)+'|'+(G.PX&&PX.ui&&PX.ui('joy_taban')?1:0),S*2,S*2,function(){ oJ.call(PX,S,S,-9999,-9999,R,active); });
      ctx.drawImage(base.c,Math.round(bx0-S),Math.round(by0-S),base.w,base.h);
      var UK=G.PX&&PX.ui&&PX.ui('joy_topuz'); if(UK){ var dK=Math.round(R*0.95); ctx.save(); ctx.globalAlpha=active?0.95:0.72; ctx.imageSmoothingEnabled=true; ctx.drawImage(UK.i,UK.r[0],UK.r[1],UK.r[2],UK.r[3],Math.round(kx-dK/2),Math.round(ky-dK/2),dK,dK); ctx.restore(); return; }
      var kr=R*0.42, KS=Math.ceil(kr)+pad, knob=cached('jk|'+R+'|'+(active?1:0),KS*2,KS*2,function(g){ /* yalnız topuz */ var d=PX.pxDisc; g.save(); g.globalAlpha=active?1:0.85; g.fillStyle='rgba(0,0,0,.35)'; d(g,KS+2,KS+3,kr); g.fill(); g.fillStyle='#1b1a22'; d(g,KS,KS,kr+2); g.fill(); g.fillStyle='#e8eef5'; d(g,KS,KS,kr); g.fill(); g.fillStyle='#aebccb'; d(g,KS+1,KS+2,kr*0.8); g.fill(); g.fillStyle='#f6fbff'; d(g,KS-1,KS-1,kr*0.72); g.fill(); g.fillStyle='#ffffff'; g.fillRect(Math.round(KS-kr*0.45),Math.round(KS-kr*0.5),Math.max(2,Math.round(kr*0.3)),Math.max(2,Math.round(kr*0.18))); g.restore(); });
      ctx.drawImage(knob.c,Math.round(kx-KS),Math.round(ky-KS),knob.w,knob.h); }; PX.drawJoy._hc=1; }
});
/* mini harita: telefonda her karede değil ~3 karede bir yeniden çizilir, arada hazır görüntü basılır (görünüm aynı) */
G.onBoot.push(function(){ var oM=G.drawMinimap; if(!oM||oM._hc) return; var C=null, CK='', N=0, R=0;
  G.drawMinimap=function(){ if(!G.isTouch||!(G.PX&&PX.isOn)||hidden()||typeof mmSize!=='function') return oM.apply(this,arguments);
    var rs=G.RS||1, ms=Math.round(mmSize()), x0=Math.round(10+(G.insL||0))-10, y0=Math.round(MMY())-10, w=ms+20, h=ms+20, key=ms+'|'+x0+'|'+y0+'|'+rs;
    if(!C||key!==CK){ C=mk(w*rs,h*rs); CK=key; N=0; }
    if(N<=0){ N=3; var g=C.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,C.width,C.height); g.setTransform(rs,0,0,rs,-x0*rs,-y0*rs); g.imageSmoothingEnabled=false;
      var oc=G.ctx; G.ctx=g; try{ ctx=g; }catch(_){} try{ R=oM.apply(this,arguments); }finally{ G.ctx=oc; try{ ctx=oc; }catch(_){} } }
    N--; ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(C,Math.round(x0*rs),Math.round(y0*rs)); ctx.restore(); return R; };
  G.drawMinimap._hc=1; });
G.hudCacheDbg=M;
})();
