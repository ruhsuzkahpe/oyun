// platform.js — cihaz uyumu: PC fare+klavye (nişan, tık=vur, ipuçları), iOS adres çubuğu/görünüm yeniden boyutu, ilk dokunuşta ses kilidi, dikey kamera
(function(){
var G=window, PC=!isTouch;
G.isPC=function(){ return !isTouch&&!G.__forceTouch; };
G.isPortrait=function(){ return H>W*1.05; };
// görünüm: iOS adres çubuğu açılıp kapanınca / döndürünce anında yeniden yerleşim
var rzT=0; function rz(){ clearTimeout(rzT); rzT=setTimeout(function(){ try{ resize(); }catch(e){} },60); }
if(G.visualViewport){ visualViewport.addEventListener('resize',rz); }
G.addEventListener('orientationchange',function(){ rz(); setTimeout(rz,350); });
if(screen.orientation&&screen.orientation.addEventListener) screen.orientation.addEventListener('change',rz);
// ses kilidi: ilk etkileşimde (dokunma, tık, tuş) aç
['pointerdown','touchend','keydown','click'].forEach(function(ev){ document.addEventListener(ev,function(){ try{ initAudio(); }catch(e){} },{passive:true,capture:true}); });
// iOS lastik kaydırma: belge asla kaymasın
document.addEventListener('touchmove',function(e){ if(e.target===document.body||e.target===document.documentElement) e.preventDefault(); },{passive:false});
// ---- PC: fare ile nişan + tıkla vur ----
var M={x:0,y:0,t:-9,down:false};
cv.addEventListener('mousemove',function(e){ var p=scr2g(e.clientX,e.clientY); M.x=p.x; M.y=p.y; M.t=time; });
cv.addEventListener('mousedown',function(e){ if(!started||e.button!==0||G.menuUI||G.civilOpen||G.dlg) return; var p=scr2g(e.clientX,e.clientY); M.x=p.x; M.y=p.y; M.t=time;
  setTimeout(function(){ if(G.menuUI||G.dlg||G.civilOpen||paused) return; M.down=true; held.attack=true; },0); });
G.addEventListener('mouseup',function(e){ if(M.down){ M.down=false; held.attack=false; } });
updHooks.push(function(){ if(!G.isPC()||pl.veh||pl.dead||time-M.t>4) return; var wq=scr2w(M.x,M.y), wx=wq.x, wy=wq.y; pl.a=atan2(wy-pl.y,wx-pl.x); pl.aimMouse=true; });
// nişangâh + tuş ipuçları
hudHooks.push(function(){ if(!started||!G.isPC()||G.menuUI) return;
  if(!pl.veh&&time-M.t<4){ ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(M.x,M.y,9,0,TAU); ctx.moveTo(M.x-14,M.y); ctx.lineTo(M.x-5,M.y); ctx.moveTo(M.x+5,M.y); ctx.lineTo(M.x+14,M.y); ctx.moveTo(M.x,M.y-14); ctx.lineTo(M.x,M.y-5); ctx.moveTo(M.x,M.y+5); ctx.lineTo(M.x,M.y+14); ctx.stroke(); }
  var keys2=pl.veh?[['W/S','gaz/fren'],['A/D','direksiyon'],['Boşluk','el freni'],['E','in']]:[['WASD','yürü'],['Shift','koş'],['Fare','nişan'],['Tık/Boşluk','vur'],['Tekerlek','silah'],['E','bin / konuş']];
  ctx.font='600 11px system-ui,sans-serif'; var x=W/2, tot=0, ws=keys2.map(function(k){ var w=ctx.measureText(k[0]).width+ctx.measureText(k[1]).width+26; tot+=w+8; return w; }); x=10+insL; var y=H-16;
  for(var i=0;i<keys2.length;i++){ ctx.fillStyle='rgba(8,14,22,.55)'; rr(ctx,x,y-10,ws[i],20,10); ctx.fill(); var kw=ctx.measureText(keys2[i][0]).width+10; ctx.fillStyle='#ffd23f'; rr(ctx,x+2,y-8,kw,16,8); ctx.fill();
    ctx.fillStyle='#111'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(keys2[i][0],x+7,y); ctx.fillStyle='#e8eef5'; ctx.fillText(keys2[i][1],x+kw+8,y); x+=ws[i]+8; } });
G.platDbg={M:M};
})();
// ---- sağlamlık: arka plana geçince / odak kaybında tüm girdiyi sıfırla (takılı joystick/tuş kalmasın) ----
(function(){ function resetInput(){ try{ for(var k in keys) keys[k]=false; for(var h in held) held[h]=false; stick=null; if(window.wheel){ wheel.id=null; wheel.held=false; } for(var i in ids) delete ids[i]; if(window.platDbg) platDbg.M.down=false; }catch(e){} }
  window.ysResetInput=resetInput;
  document.addEventListener('visibilitychange',function(){ resetInput(); });
  window.addEventListener('blur',resetInput); window.addEventListener('pagehide',resetInput);
  // dokunma sayısı 0'a indiyse kalan tüm tutmaları bırak (kaçan touchend'e karşı)
  document.addEventListener('touchend',function(e){ if(e.touches&&e.touches.length===0){ setTimeout(function(){ if(!window.dlg){ stick=null; for(var h in held) held[h]=false; for(var i in ids) delete ids[i]; if(window.wheel) wheel.id=null; } },0); } },{passive:true,capture:true});
})();

