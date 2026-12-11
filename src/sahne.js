// sahne.js — sinematik çerçeve: sinema şeritleri (letterbox), ağır çekim, dramatik müzik vuruşları (WebAudio, kodla),
// senaryolu sahne oynatıcı (kamera hareketi, altyazılı konuşma, bölüm kartı), "normal arayüzü gizle" sağlayıcı kaydı,
// kamera geçersiz kılma. Görevler (pusu.js), taksi yolculuğu (yolculuk.js), pişmanlık anı ve divan bunu kullanır.
(function(){ var G=window;
var PROV=[]; G.cineAdd=function(p){ PROV.push(p); return p; };
function act(){ for(var i=PROV.length-1;i>=0;i--){ try{ if(PROV[i].on()) return PROV[i]; }catch(e){} } return null; }
G.cineActive=act;
var ins0=G.hudCine, insHud=G.cineHud;
G.hudCine=function(){ return !!((ins0&&ins0())||act()); };
G.cineHud=function(){ if(ins0&&ins0()) return insHud&&insHud(); var p=act(); if(p&&p.hud){ ctx.save(); ctx.setTransform(RS,0,0,RS,0,0); try{ p.hud(); }catch(e){ console.warn(e); } ctx.restore(); } };
uiTaps.unshift(function(x,y){ var p=act(); if(!p) return false; if(p.tap) return p.tap(x,y)!==false; return true; });
addEventListener('keydown',function(e){ var p=act(); if(p&&p.key) p.key(e); });
// ---------- zaman ölçeği / ağır çekim ----------
G.timeScale=1; var slow={t:0,s:1};
G.slowmo=function(d,s){ slow.t=d; slow.s=s||0.35; };
// ---------- kamera geçersiz kılma ----------
G.camOverride=null; // {x,y,k}
G.onBoot.push(function(){ var u0=G.update; G.update=function(dt){ var ts=1; if(slow.t>0){ slow.t-=dt; ts=slow.s; } G.timeScale+= (ts-G.timeScale)*Math.min(1,dt*8); var r=u0.call(this,dt*G.timeScale);
  var co=G.camOverride; if(co){ var k=Math.min(1,dt*(co.k||3)); cam.x+=(co.x-cam.x)*k; cam.y+=(co.y-cam.y)*k; } return r; }; });
// ---------- müzik vuruşları ----------
function tn(f,d,type,vol,t0,slide,dest){ var A=G.actx; if(!A) return; try{ var o=A.createOscillator(), g=A.createGain(); o.type=type||'sine'; var t=A.currentTime+(t0||0); o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+Math.min(0.04,d/4)); g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g); g.connect(dest||A.destination); o.start(t); o.stop(t+d+0.05); }catch(e){} }
function noise(d,vol,t0,lp){ var A=G.actx; if(!A) return; try{ var n=Math.floor(A.sampleRate*d), b=A.createBuffer(1,n,A.sampleRate), ch=b.getChannelData(0); for(var i=0;i<n;i++) ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
  var s=A.createBufferSource(); s.buffer=b; var f=A.createBiquadFilter(); f.type='lowpass'; f.frequency.value=lp||900; var g=A.createGain(); g.gain.value=vol; s.connect(f); f.connect(g); g.connect(A.destination); s.start(A.currentTime+(t0||0)); }catch(e){} }
var vol=function(){ return G.sfxVol===undefined?1:G.sfxVol; };
G.sting=function(k){ if(G.initAudio) try{ initAudio(); }catch(e){} var v=0.9*vol(); if(v<=0) return;
  if(k==='gerilim'){ tn(55,3.2,'sawtooth',0.05*v,0,1.02); tn(82.4,3.2,'sawtooth',0.03*v,0,0.98); for(var i=0;i<14;i++) tn(i%2?466:440,0.12,'triangle',0.018*v,0.6+i*0.16); noise(1.2,0.05*v,0,300); }
  else if(k==='vurus'){ noise(0.9,0.35*v,0,500); tn(49,1.4,'sine',0.25*v,0,0.5); tn(98,0.8,'square',0.04*v,0,0.5); tn(233,1.6,'sawtooth',0.03*v,0.05,1); tn(277,1.6,'sawtooth',0.025*v,0.05,1); }
  else if(k==='zafer'){ [392,523,659,784].forEach(function(f,i){ tn(f,0.9,'triangle',0.05*v,i*0.12); }); tn(196,1.6,'sawtooth',0.03*v,0.36); noise(0.4,0.08*v,0.36,3000); }
  else if(k==='huzun'){ [440,415,392,349].forEach(function(f,i){ tn(f,1.4,'sine',0.045*v,i*0.55); }); tn(110,3.4,'triangle',0.04*v,0); }
  else if(k==='pusu'){ tn(73,0.25,'square',0.08*v,0,0.6); tn(73,0.25,'square',0.08*v,0.35,0.6); tn(69,0.6,'square',0.1*v,0.7,0.5); noise(0.5,0.2*v,0.7,700); }
  else if(k==='ney'){ [587,659,622,587,523].forEach(function(f,i){ tn(f,0.7,'sine',0.035*v,i*0.42); tn(f*2,0.7,'sine',0.006*v,i*0.42); }); noise(2.2,0.012*v,0,2400); }
  else if(k==='kalp'){ for(var j=0;j<6;j++){ tn(55,0.16,'sine',0.22*v,j*0.8); tn(50,0.14,'sine',0.16*v,j*0.8+0.2); } } };
// ---------- çizim yardımcıları ----------
var FAM="'Pixelify Sans',system-ui,sans-serif";
G.letterbox=function(a){ var h=Math.round(Math.min(H*0.12,70)*a); if(h<1) return 0; ctx.fillStyle='#000'; ctx.fillRect(0,0,W,h); ctx.fillRect(0,H-h,W,h); return h; };
G.cineWrap=function(t,mw,font){ ctx.font=font; var w=String(t).split(' '),L=[],c=''; for(var i=0;i<w.length;i++){ var tt=c?c+' '+w[i]:w[i]; if(ctx.measureText(tt).width>mw&&c){ L.push(c); c=w[i]; } else c=tt; } if(c) L.push(c); return L; };
G.cineSub=function(who,text,col,a){ var bh=Math.min(H*0.12,70), mw=Math.min(W-40-insL-insR,700), L=cineWrap(text,mw,'15px '+FAM); ctx.save(); ctx.globalAlpha=a===undefined?1:a; ctx.textAlign='center'; ctx.textBaseline='top';
  var y=H-bh-12-L.length*19-(who?18:0); ctx.fillStyle='rgba(0,0,0,.55)'; var bw=0; L.forEach(function(l){ bw=Math.max(bw,ctx.measureText(l).width); }); ctx.fillRect(W/2-bw/2-12,y-6,bw+24,L.length*19+(who?20:0)+10);
  if(who){ ctx.font='bold 13px '+FAM; ctx.fillStyle=col||'#ffd23f'; ctx.fillText(who.toLocaleUpperCase('tr'),W/2,y); y+=18; }
  ctx.font='15px '+FAM; ctx.fillStyle='#f3e6c8'; L.forEach(function(l,i){ ctx.fillText(l,W/2,y+i*19); }); ctx.restore(); };
G.cineBtn=function(r,label,col){ if(G.PX&&PX.panel) PX.panel(r.x,r.y,r.w,r.h,'rgba(14,20,34,.92)',col||'#f2b630'); else { ctx.fillStyle='rgba(14,20,34,.92)'; ctx.fillRect(r.x,r.y,r.w,r.h); } ctx.font='bold 14px '+FAM; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#fff'; ctx.fillText(label,r.x+r.w/2,r.y+r.h/2+1); };
function inR(x,y,r){ return r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h; } G.cineIn=inR;
// ---------- senaryolu sahne oynatıcı ----------
// adımlar: {title,sub,d} {say:[kim,metin,renk],d} {cam:{x,y},d,k} {wait:d} {fn:function} {sting:'vurus'} {slow:[d,s]} {fade:1|0,d}
var SC=null;
G.sahne=function(steps,done,o){ o=o||{}; SC={s:steps,i:-1,t:0,d:0,done:done,lb:0,fade:0,fadeT:0,o:o,px:pl.x,py:pl.y}; stick=null; if(G.held){ held.attack=held.enter=held.run=false; } next(); };
G.sahneOn=function(){ return !!SC; };
function next(){ if(!SC) return; SC.i++; SC.t=0; var st=SC.s[SC.i]; if(!st){ end(); return; } SC.d=st.d||(st.say?Math.max(2.4,String(st.say[1]).length*0.055):st.title?3:0);
  if(st.cam){ G.camOverride={x:st.cam.x,y:st.cam.y,k:st.k||2.2}; } if(st.sting) G.sting(st.sting); if(st.slow) G.slowmo(st.slow[0],st.slow[1]); if(st.fade!==undefined){ SC.fadeTo=st.fade; }
  if(st.fn){ try{ st.fn(); }catch(e){ console.warn(e); } } if(!st.say&&!st.title&&!st.wait&&!st.cam&&!st.fade&&st.fade!==0) next(); }
function end(){ var d=SC&&SC.done; G.camOverride=null; SC=null; if(d) try{ d(); }catch(e){ console.warn(e); } }
G.sahneSkip=function(){ if(!SC) return; var steps=SC.s; for(var i=SC.i+1;i<steps.length;i++){ if(steps[i].fn&&!steps[i].visualOnly) try{ steps[i].fn(); }catch(e){} } end(); };
function skipR(){ return {x:W-insR-96,y:Math.min(H*0.12,70)+8,w:84,h:30}; }
updHooks.push(function(dt){ if(!SC) return; SC.t+=dt/(G.timeScale||1); SC.lb=Math.min(1,SC.lb+dt*2.5); var st=SC.s[SC.i]; if(SC.fadeTo!==undefined){ SC.fade+=(SC.fadeTo-SC.fade)*Math.min(1,dt*4); }
  if(!SC.o.free){ pl.x=SC.px; pl.y=SC.py; pl.vx=0; pl.vy=0; pl._moving=false; } if(st&&SC.d&&SC.t>=SC.d) next(); });
G.cineAdd({on:function(){ return !!SC; },
  hud:function(){ var st=SC.s[SC.i]||{}; if(SC.fade>0.01){ ctx.fillStyle='rgba(0,0,0,'+Math.min(1,SC.fade)+')'; ctx.fillRect(0,0,W,H); }
    G.letterbox(SC.lb);
    if(st.title){ var a=Math.min(1,SC.t*2,(SC.d-SC.t)*2); ctx.save(); ctx.globalAlpha=Math.max(0,a); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='bold '+Math.round(Math.min(34,W/18))+'px '+FAM; ctx.fillStyle='#000'; ctx.fillText(st.title,W/2+3,H*0.42+3); ctx.fillStyle='#f4b03e'; ctx.fillText(st.title,W/2,H*0.42); if(st.sub){ ctx.font='15px '+FAM; ctx.fillStyle='#f3e6c8'; ctx.fillText(st.sub,W/2,H*0.42+34); } ctx.restore(); }
    if(st.say){ var vis=String(st.say[1]).slice(0,Math.floor(SC.t*60)); G.cineSub(st.say[0],vis,st.say[2]); }
    if(SC.o.hud) SC.o.hud();
    var r=skipR(); ctx.globalAlpha=0.85; G.cineBtn(r,'Geç ⏭','#8a8aa0'); ctx.globalAlpha=1; },
  tap:function(x,y){ if(inR(x,y,skipR())){ G.sahneSkip(); return true; } var st=SC.s[SC.i]; if(st&&st.say){ if(SC.t*60<String(st.say[1]).length) SC.t=String(st.say[1]).length/60+0.01; else next(); } return true; },
  key:function(e){ if(e.key==='Escape') G.sahneSkip(); else if(e.key===' '||e.key==='Enter'||e.key==='e'){ var st=SC.s[SC.i]; if(st&&st.say) next(); } } });
})();

