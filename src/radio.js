// ===== Yeditepe Sokakları — SES SİSTEMİ =====
// Araç radyosu (6 prosedürel istasyon, telifsiz WebAudio sentezi), DJ/haber satırları (oyun durumuna tepki verir),
// motor/patinaj/korna/siren (doppler + stereo), silah/yumruk/kaza/patlama, ayak sesleri, şehir ortam sesleri
// (kuşlar, trafik uğultusu, martılar, dalga, cırcır böceği, uzaktan ezan, yağmur, gök gürültüsü),
// Ana/Müzik/Efekt ses ayarları (localStorage 'ys_audio').
// Diğer dosyaların kullandığı globaller korunur: rAC, rDrum(t,kind,vol), radioMenuItem(), radioApplyMute().
(function(){
'use strict';
var G=window;
// ---------------- ayarlar ----------------
var AS_KEY='ys_audio';
var AS={master:0.8,music:0.85,sfx:0.85,eng:0.6,amb:true,auto:true};
try{ var _s=JSON.parse(localStorage.getItem(AS_KEY)||'null'); if(_s) for(var _k in _s) if(_k in AS) AS[_k]=_s[_k]; }catch(e){}
function asSave(){ try{ localStorage.setItem(AS_KEY,JSON.stringify(AS)); }catch(e){} }
G.sfxVol=AS.sfx;

var A=null, NB=null, BB=null;
function now(){ return A?A.ac.currentTime:0; }
function mkGain(dst,v){ var g=A.ac.createGain(); g.gain.value=(v===undefined?1:v); if(dst) g.connect(dst); return g; }
function mkFilt(type,f,Q,dst){ var b=A.ac.createBiquadFilter(); b.type=type; b.frequency.value=f; b.Q.value=Q||0.7; if(dst) b.connect(dst); return b; }
function hyp(a,b){ return sqrt(a*a+b*b); }

// ---------------- kurulum ----------------
function auSetup(){
  if(A||!G.actx) return; var ac=G.actx;
  try{
    A={ac:ac,dest:ac.destination};
    A.comp=ac.createDynamicsCompressor();
    try{ A.comp.threshold.value=-14; A.comp.knee.value=8; A.comp.ratio.value=4; A.comp.attack.value=0.004; A.comp.release.value=0.25; }catch(e){}
    A.comp._auOut=true; A.comp.connect(A.dest);
    A.master=mkGain(A.comp,0); A.music=mkGain(A.master,AS.music); A.sfx=mkGain(A.master,AS.sfx);
    // dış dünya: araçtayken boğuklaşır
    A.worldF=mkFilt('lowpass',16000,0.5,A.sfx); A.world=mkGain(A.worldF,1); A.amb=mkGain(A.world,AS.amb?1:0);
    A.echo=ac.createDelay(1); A.echo.delayTime.value=0.13; var efb=mkGain(A.echo,0.28); A.echo.connect(efb); var ew=mkGain(A.world,0.3); A.echo.connect(ew); A.echoIn=mkGain(A.echo,1);
    // gürültü tamponları
    var n=ac.sampleRate*2|0, i, d, l=0;
    NB=ac.createBuffer(1,n,ac.sampleRate); d=NB.getChannelData(0); for(i=0;i<n;i++) d[i]=Math.random()*2-1;
    BB=ac.createBuffer(1,n,ac.sampleRate); d=BB.getChannelData(0); for(i=0;i<n;i++){ l=(l+0.02*(Math.random()*2-1))/1.02; d[i]=l*3.5; } var dd=d[n-1]-d[0]; for(i=0;i<n;i++) d[i]-=dd*i/(n-1);
    // radyo zinciri
    A.rFade=mkGain(A.music,0); A.rLP=mkFilt('lowpass',7500,0.6,A.rFade); A.rHP=mkFilt('highpass',85,0.6,A.rLP); A.rDuck=mkGain(A.rHP,1); A.rIn=mkGain(A.rDuck,1.15);
    A.rDel=ac.createDelay(1); A.rDel.delayTime.value=0.3; var rfb=mkGain(A.rDel,0.3); A.rDel.connect(rfb); var rw=mkGain(A.rDuck,0.32); A.rDel.connect(rw);
    A.leadLP=mkFilt('lowpass',2600,0.8,A.rIn); A.pluckLP=mkFilt('lowpass',2400,1.2,A.rIn); A.padLP=mkFilt('lowpass',1100,0.6,A.rIn);
    A.zurnaBP=mkFilt('bandpass',1500,1.6,A.rIn); A.voiceBP=mkFilt('bandpass',1200,0.9,A.rIn); A.voiceBP.connect(A.rDel);
    // oda yankısı (üretilmiş dürtü yanıtı) + sıcak dalga biçimleri: sert kare/testere yerine yumuşatılmış harmonikler
    /* hafif yankı (evrişim yerine geri beslemeli gecikme): ses işlemcisini yormaz → telefonda cızırtı yok */
    try{ A.rev=ac.createGain(); var q1=ac.createDelay(1), q2=ac.createDelay(1), ql=ac.createBiquadFilter(), qf1=ac.createGain(), qf2=ac.createGain(); q1.delayTime.value=0.071; q2.delayTime.value=0.113; ql.type='lowpass'; ql.frequency.value=2800; qf1.gain.value=0.34; qf2.gain.value=0.3;
      A.rev.connect(q1); A.rev.connect(q2); q1.connect(ql); q2.connect(ql); ql.connect(qf1); qf1.connect(q2); ql.connect(qf2); qf2.connect(q1); A.revIn=mkGain(A.rev,0.22); ql.connect(mkGain(A.rDuck,0.6)); A.rIn.connect(A.revIn); }catch(e){}
    function pw(fn,n){ var re=new Float32Array(n+1), im=new Float32Array(n+1); for(var k=1;k<=n;k++) im[k]=fn(k); return ac.createPeriodicWave(re,im); }
    A.warmSaw=pw(function(k){ return 1/Math.pow(k,1.55); },24); A.warmSq=pw(function(k){ return k%2?1/Math.pow(k,1.45):0.04/k; },24);
    A.radioDst=[A.rIn,A.leadLP,A.pluckLP,A.padLP,A.zurnaBP,A.rDel];
    A.vib=ac.createOscillator(); A.vib.frequency.value=5.4; A.vibG=mkGain(null,16); A.vib.connect(A.vibG); A.vib.start();
    // diğer dosyalardaki actx.destination bağlantılarını efekt veriyoluna yönlendir (ana ses ayarı her şeye işlesin)
    var oc=AudioNode.prototype.connect;
    if(!oc._au){ var nc=function(dst){ if(A&&dst===A.dest&&!this._auOut){ var a=Array.prototype.slice.call(arguments); a[0]=A.sfx; return oc.apply(this,a); } return oc.apply(this,arguments); }; nc._au=1; AudioNode.prototype.connect=nc; }
    G.rAC=ac; if(G.SB) SB.init(ac); auVol(); A.timer=setInterval(radioTick,100);
  }catch(e){ console.warn('audio setup',e); A=null; }
}
function auVol(){ if(!A) return; var t=now(); G.sfxVol=AS.sfx;
  A.master.gain.setTargetAtTime((G.muted||auHidden)?0:AS.master,t,0.05); A.music.gain.setTargetAtTime(AS.music,t,0.05); A.sfx.gain.setTargetAtTime(AS.sfx,t,0.05); A.amb.gain.setTargetAtTime(AS.amb?1:0,t,0.3); }
var _initAudio=G.initAudio; G.initAudio=function(){ _initAudio.apply(this,arguments); auSetup(); if(A&&auHidden){ try{ A.ac.suspend(); }catch(e){} } };
G.radioApplyMute=function(){ auVol(); };
// arka plana geçince tüm ses (radyo dahil) durur, dönünce kaldığı yerden devam eder
var auHidden=false;
function auBg(hide){ auHidden=hide; if(!A) return; try{ var t=now();
  if(hide){ A.master.gain.cancelScheduledValues(t); A.master.gain.setValueAtTime(0,t); A.ac.suspend(); if(MP2.T) try{ MP2.T.el.pause(); }catch(e){} }
  else if(G.started){ var p=A.ac.resume(); var go=function(){ lastTuned=-1; RQ=[]; auVol(); if(MP2.st) mpStop(); }; if(p&&p.then) p.then(go,go); else go(); } }catch(e){} }
document.addEventListener('visibilitychange',function(){ auBg(document.hidden); });
window.addEventListener('pagehide',function(){ auBg(true); });
window.addEventListener('pageshow',function(){ if(!document.hidden) auBg(false); });
window.addEventListener('blur',function(){ if(document.hidden) auBg(true); });

// ---------------- sentez yardımcıları ----------------
// note: sürekli (a=atak, h=tutma, r=bırakma) veya vurmalı (h=0)
function note(type,f,t,o){ var ac=A.ac, x=ac.createOscillator(), g=ac.createGain(), a=o.a||0.005, h=o.h||0, r=o.r||0.2, v=max(0.0002,o.v||0.05);
  var md=A.radioDst&&A.radioDst.indexOf(o.dst||A.rIn)>=0&&o.dst!==A.voiceBP; if(md&&type==='sawtooth'&&A.warmSaw) x.setPeriodicWave(A.warmSaw); else if(md&&type==='square'&&A.warmSq) x.setPeriodicWave(A.warmSq); else x.type=type; x.frequency.setValueAtTime(f,t); if(o.f2) x.frequency.exponentialRampToValueAtTime(max(20,o.f2),t+(o.ft||a+h+r)); if(o.det) x.detune.setValueAtTime(o.det,t);
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+a); if(h>0) g.gain.setValueAtTime(v*(o.sus||0.85),t+a+h); g.gain.exponentialRampToValueAtTime(0.0001,t+a+h+r);
  x.connect(g); g.connect(o.dst||A.rIn); if(o.send) g.connect(o.send);
  if(o.vib){ var vg=A.vibG; vg.connect(x.detune); x.onended=function(){ try{ vg.disconnect(x.detune); }catch(e){} }; }
  x.start(t); x.stop(t+a+h+r+0.05); return x; }
function nz(t,dur,v,ft,f,Q,dst,o){ o=o||{}; var ac=A.ac, s=ac.createBufferSource(), fl=ac.createBiquadFilter(), g=ac.createGain(), a=o.a||0.002;
  s.buffer=o.brown?BB:NB; fl.type=ft; fl.frequency.setValueAtTime(f,t); if(o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2,t+a+dur); fl.Q.value=Q||0.8;
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(max(0.0002,v),t+a); g.gain.exponentialRampToValueAtTime(0.0001,t+a+dur);
  s.connect(fl); fl.connect(g); g.connect(dst||A.rIn); if(o.send) g.connect(o.send); s.start(t,Math.random()*1.6); s.stop(t+a+dur+0.05); }
function loopSrc(buf,ft,f,Q,dst){ var ac=A.ac, s=ac.createBufferSource(); s.buffer=buf; s.loop=true; var fl=mkFilt(ft,f,Q), g=mkGain(dst,0); s.connect(fl); fl.connect(g); s.start(0,Math.random()*1.5); return {s:s,f:fl,g:g}; }
function stopLoop(L){ if(!L) return; try{ L.g.gain.setTargetAtTime(0,now(),0.1); L.s.stop(now()+0.5); }catch(e){} }
// konumsal çıkış: {d:hedef düğüm, v:ses} ya da duyulmuyorsa null
function wOut(x,y,range,vol){
  if(x===undefined||x===null) return {d:A.sfx,v:vol};
  var dd=dist(x,y,pl.x,pl.y), k=1-dd/range; if(k<=0) return null; k=k*k; var ac=A.ac, dst=A.world;
  if(dd>380){ var lp=mkFilt('lowpass',700+14000*k,0.5,dst); dst=lp; }
  if(ac.createStereoPanner&&dd>30){ var p=ac.createStereoPanner(); p.pan.value=clamp((x-pl.x)/420,-0.85,0.85); p.connect(dst); dst=p; }
  return {d:dst,v:vol*k}; }
function fq(root,semi){ return root*Math.pow(2,semi/12); }
/* gerçek ses dosyası çal (ses.js bankası). Yüklenmediyse false döner → eski sentez yedeği çalar */
function S(k,o,vol,rate,when,opt){ if(!G.SB||!o||!A) return false; return !!SB.play(k,o.d,(vol==null?1:vol)*(o.v==null?1:o.v),rate,when,opt); }
function SD(k,vol,rate){ return S(k,{d:A.sfx,v:1},vol,rate); }
var HRATE={araba:1,taksi:1.08,spor:1.18,suv:0.92,kamyonet:0.86,dolmus:0.9,otobus:0.68,motor:1.42,ambulans:1.22,polis:1.12,hatch:1.1,super:1.22,sahan:0.95};

// ---------------- efektler ----------------
var HORNS={araba:{f:[392,494],h:0.24,lp:1800,v:0.05},taksi:{f:[415,523],h:0.09,rep:2,gap:0.15,lp:2000,v:0.05},spor:{f:[466,587],h:0.2,lp:2800,v:0.05},
  suv:{f:[349,440],h:0.3,lp:1500,v:0.055},kamyonet:{f:[330,415],h:0.32,lp:1300,v:0.055},dolmus:{f:[311,392],h:0.14,rep:2,gap:0.2,lp:1500,v:0.055},
  otobus:{f:[147,185,220],h:0.6,lp:900,w:'sawtooth',v:0.06},motor:{f:[620],h:0.12,lp:3200,v:0.04},polis:{yelp:true,v:0.05},ambulans:{f:[659,784],h:0.22,lp:2400,v:0.05}};
var _npcHorn=-9; /* başkalarının kornası: en fazla ~2.5 sn'de bir (sürekli korna gürültüsü olmasın) */
function hornSnd(v,t){ var type=v?v.type:'araba', H=HORNS[type]||HORNS.araba, own=v&&v===pl.veh; if(!own){ if(now()-_npcHorn<2.5) return; _npcHorn=now(); } var o=own?{d:A.sfx,v:1}:wOut(v?v.x:undefined,v?v.y:undefined,750,1); if(!o) return;
  if(G.SB&&SB.has('korna')){ var hr=(HRATE[type]||1)*(own?1:1+rnd(-0.03,0.03)), hd=clamp((H.h||0.2)*1.7+0.1,0.16,1.1); for(var q=0;q<(H.rep||1);q++) S('korna',o,own?0.5:0.6,hr,q*((H.gap||0.15)+hd*0.6),{off:0.02,dur:hd}); return; }
  if(H.yelp){ note('square',700,t,{a:0.01,h:0.18,r:0.08,v:H.v*o.v,f2:1500,ft:0.2,dst:mkFilt('lowpass',2500,1,o.d)}); return; }
  var lp=mkFilt('lowpass',H.lp,1.5,o.d); if(!own) lp.connect(A.echoIn);
  for(var r=0;r<(H.rep||1);r++) for(var i=0;i<H.f.length;i++) note(H.w||'square',H.f[i]*(own?1:1+rnd(-0.02,0.02)),t+r*(H.gap||0),{a:0.01,h:H.h,r:0.06,v:H.v*o.v/H.f.length*1.6,dst:lp}); }
function crashSnd(x,y,k,own){ var o=own?{d:A.sfx,v:1}:wOut(x,y,800,1); if(!o) return; var t=now(), v=o.v*(0.4+0.6*k);
  if(S('kaza',o,0.45+0.45*k,1+rnd(-0.05,0.05))){ if(k>0.55) S('cam',o,0.3); return; }
  nz(t,0.45,0.45*v,'lowpass',2600,0.7,o.d,{f2:350,send:own?null:A.echoIn}); note('sine',85,t,{a:0.003,r:0.3,v:0.5*v,f2:32,dst:o.d});
  for(var i=0;i<3;i++) note('square',rnd(900,2700),t+rnd(0,0.05),{a:0.002,r:rnd(0.08,0.2),v:0.025*v,dst:o.d});
  if(k>0.55) for(i=0;i<6;i++) note('sine',rnd(2800,6200),t+0.03+rnd(0,0.35),{a:0.001,r:0.07,v:0.02*v,dst:o.d}); }
function boomSnd(x,y){ var o=wOut(x,y,1600,1); if(!o) return; var t=now(); if(S(o.v<0.35?'patlama_uzak':'patlama',o,0.95)) return;
  nz(t,1.8,0.7*o.v,'lowpass',1400,0.6,o.d,{f2:120,brown:false,send:A.echoIn}); nz(t,2.2,0.6*o.v,'lowpass',260,0.7,o.d,{brown:true,a:0.02}); note('sine',62,t,{a:0.005,r:1.1,v:0.6*o.v,f2:24,dst:o.d});
  for(var i=0;i<5;i++) nz(t+0.2+rnd(0,1.2),0.04,0.1*o.v,'highpass',2000,0.7,o.d); }
function gunSnd(kind,x,y,own){ var o=own?{d:A.sfx,v:1}:wOut(x,y,1200,1); if(!o) return; var t=now(), v=o.v; if(S(kind==='shotgun'?'pompali':kind==='smg'?'taramali':'silah',o,0.7,1+rnd(-0.04,0.04))) return;
  var L=kind==='shotgun'?0.32:kind==='smg'?0.07:0.15;
  nz(t,0.018,0.5*v,'highpass',2600,0.7,o.d); nz(t,L,(kind==='smg'?0.32:0.48)*v,'lowpass',kind==='shotgun'?3200:5000,0.7,o.d,{f2:280,send:A.echoIn});
  note('sine',kind==='shotgun'?105:150,t,{a:0.002,r:kind==='shotgun'?0.2:0.11,v:0.42*v,f2:38,dst:o.d}); }
function punchSnd(x,y){ var o=wOut(x,y,500,1); if(!o) return; var t=now(); if(S('yumruk',o,0.7,1+rnd(-0.07,0.07))) return; note('sine',150,t,{a:0.002,r:0.11,v:0.45*o.v,f2:55,dst:o.d}); nz(t,0.035,0.25*o.v,'bandpass',1400,1,o.d); }
function hitSnd(x,y){ var o=wOut(x,y,500,1); if(!o) return; var t=now(); if(S('darbe',o,0.5,1+rnd(-0.07,0.07))) return; nz(t,0.07,0.22*o.v,'bandpass',800,1.2,o.d); note('triangle',230,t,{a:0.002,r:0.1,v:0.12*o.v,f2:110,dst:o.d}); }
function gullSnd(x,y,vol){ var o=wOut(x,y,900,vol||1); if(!o) return; if(S('marti',o,0.45,1+rnd(-0.06,0.08))) return; var t=now(), n=rndi(2,4), b=rnd(1500,2000);
  for(var i=0;i<n;i++){ var tt=t+i*rnd(0.22,0.32); note('sawtooth',b*1.15,tt,{a:0.02,h:0.08,r:0.12,v:0.03*o.v,f2:b*0.72,ft:0.22,dst:mkFilt('bandpass',2200,2,o.d)}); } }
function flapSnd(x,y){ var o=wOut(x,y,400,1); if(!o) return; if(S('kanat',o,0.5,1+rnd(-0.1,0.1))) return; var t=now(); for(var i=0;i<6;i++) nz(t+i*0.055,0.04,0.09*o.v,'bandpass',rnd(500,900),0.9,o.d); }
function chirp(x,y,vol){ var o=wOut(x,y,600,vol); if(!o) return; if(S('kus',o,0.3,1+rnd(-0.12,0.12))) return; var t=now(), n=rndi(2,5), b=rnd(2600,4200), dn=Math.random()<.5;
  for(var i=0;i<n;i++){ var tt=t+i*rnd(0.07,0.13); note('sine',b*(1+rnd(-0.06,0.06)),tt,{a:0.004,r:0.06,v:0.025*o.v,f2:b*(dn?0.75:1.3),ft:0.06,dst:o.d}); } }
function cricket(x,y,vol){ if(amb.cri) return; var o=wOut(x,y,500,vol); if(!o) return; var t=now(), f=rnd(4200,4800); for(var i=0;i<rndi(3,6);i++) note('sine',f,t+i*0.05,{a:0.002,r:0.025,v:0.012*o.v,dst:o.d}); }
function barkSnd(x,y,vol){ var o=wOut(x,y,1400,vol); if(!o) return; if(S('kopek',o,0.55,1+rnd(-0.08,0.08))){ if(Math.random()<0.5) S('kopek',o,0.45,1+rnd(-0.08,0.08),rnd(0.3,0.5)); return; } var t=now(), n=rndi(1,3), lp=mkFilt('bandpass',700,1.2,o.d);
  for(var i=0;i<n;i++){ var tt=t+i*rnd(0.28,0.4); note('sawtooth',rnd(330,420),tt,{a:0.005,r:0.13,v:0.05*o.v,f2:180,ft:0.12,dst:lp}); nz(tt,0.08,0.03*o.v,'bandpass',900,1,lp); } }
function shipHorn(x,y){ var o=wOut(x,y,3000,1); if(!o) return; if(S('vapur',o,0.8)) return; var t=now(), lp=mkFilt('lowpass',600,1,o.d); lp.connect(A.echoIn); [98,147].forEach(function(f){ note('sawtooth',f,t,{a:0.15,h:1.8,r:0.6,v:0.05*o.v,dst:lp}); }); }
function chimes(fs,gap,type,vol){ var t=now(); fs.forEach(function(f,i){ note(type,f,t+i*gap,{a:0.004,r:0.22,v:vol,dst:A.sfx}); }); }

// bilinmeyen kaynaklar için konum tahmini
G.__sndPos=null;
var _hurtPed=G.hurtPed; if(_hurtPed) G.hurtPed=function(p){ var prev=G.__sndPos; G.__sndPos={x:p.x,y:p.y}; try{ return _hurtPed.apply(this,arguments); } finally{ G.__sndPos=prev; } };
function nearestVeh(test){ var b=null,bd=1e9; for(var i=0;i<vehicles.length;i++){ var c=vehicles[i]; if(!test(c)) continue; var d=dist(c.x,c.y,pl.x,pl.y); if(d<bd){ bd=d; b=c; } } return b; }
var _sfx=G.sfx, lastSfxT={};
G.sfx=function(n){
  if(!A){ return _sfx(n); } if(G.muted) return;
  var pn=performance.now(); if(lastSfxT[n]&&pn-lastSfxT[n]<(n==='shot'?45:n==='flap'||n==='gull'?400:75)) return; lastSfxT[n]=pn;
  var t=now(), P=G.__sndPos, c;
  try{
  switch(n){
    case 'horn': c=(pl.veh&&pl.veh.hornT>=0.34)?pl.veh:nearestVeh(function(v){ return !v.dead&&v.hornT>=0.29; }); hornSnd(c,t); break;
    case 'crash': c=nearestVeh(function(v){ return v.impactT===0.25||v.impactT===0.3; }); if(c){ var sp=hyp(c.vx,c.vy); crashSnd(c.x,c.y,clamp(sp/350+0.3,0.3,1),c===pl.veh); } else crashSnd(pl.x,pl.y,0.6,!!pl.veh); break;
    case 'boom': if(pl.dead>3.3){ if(SD('dusme',0.6,0.8)) break; note('sawtooth',220,t,{a:0.01,h:0.5,r:1.2,v:0.06,f2:55,ft:1.6,dst:mkFilt('lowpass',900,1,A.sfx)}); break; }
      c=nearestVeh(function(v){ return v.dead&&!v._boomS; }); if(c){ c._boomS=1; boomSnd(c.x,c.y); } else boomSnd(pl.x,pl.y); break;
    case 'shot': var b=bullets[bullets.length-1]; if(b&&!b._snd&&b.from!=='p'){ b._snd=1; gunSnd('pistol',b.x,b.y,false); } else gunSnd('pistol',pl.x,pl.y,true); break;
    case 'punch': punchSnd(P?P.x:pl.x,P?P.y:pl.y); break;
    case 'hit': hitSnd(P?P.x:pl.x,P?P.y:pl.y); break;
    case 'cash': if(!SD('para',0.45)) chimes([1318,1760],0.07,'triangle',0.05); break;
    case 'ok': if(!SD('ui_ok',0.5)) chimes([660,880,1320],0.09,'triangle',0.05); break;
    case 'tick': if(!SD('ui_tik',0.45)) _sfx(n); break;
    case 'door': if(!SD('kapi',0.5)) _sfx(n); break;
    case 'pickup': if(!SD('bozuk',0.45)) _sfx(n); break;
    case 'gull': gullSnd(pl.x+rnd(-300,300),pl.y+rnd(-250,250),0.8); break;
    case 'flap': flapSnd(pl.x+rnd(-60,60),pl.y+rnd(-60,60)); break;
    default: _sfx(n);
  } }catch(e){ G.__radioErr=(G.__radioErr||0)+1; G.__radioErrMsg=String(e&&e.stack||e); }
};
var _wepSfx=G.wepSfx; if(_wepSfx) G.wepSfx=function(n){ if(!A||G.muted) return _wepSfx(n); if(n==='shotgun'||n==='smg') gunSnd(n,pl.x,pl.y,true); else G.sfx('shot'); };
var _thunder=G.thunder; G.thunder=function(){ if(!A) return _thunder&&_thunder(); if(G.muted||G.paused||auHidden) return; var t=now(), near=Math.random()<0.35;
  if(S(near?'gok':'gok_uzak',{d:A.world,v:1},near?0.9:0.75,1+rnd(-0.08,0.05))) return;
  if(near) nz(t,0.15,0.45,'highpass',1200,0.5,A.world);
  for(var i=0;i<4;i++) nz(t+(near?0.05:0.3)+i*rnd(0.25,0.6),rnd(0.9,2),rnd(0.35,0.7)*(near?1:0.7),'lowpass',rnd(110,240),0.7,A.world,{brown:true,a:0.08}); };
// polis helikopteri rotoru (police.js rDrum('kick') çağırır) — artık efekt veriyolunda, helikoptere göre yönlü
G.rDrum=function(t,kind,vol){ if(!A||G.muted) return; if(heliL) return; var h=G.heli, dst=A.world;
  if(h&&A.ac.createStereoPanner){ var p=A.ac.createStereoPanner(); p.pan.value=clamp((h.x-pl.x)/420,-0.8,0.8); p.connect(A.world); dst=p; }
  if(kind==='kick'||kind==='dum'){ note('sine',78,t,{a:0.002,r:0.08,v:vol*1.3,f2:46,dst:dst}); nz(t,0.06,vol*0.7,'lowpass',380,1,dst); }
  else nz(t,0.05,vol,'highpass',3000,0.7,dst); };

// ---------------- motor, patinaj, siren, ayak sesleri ----------------
var ENG={hatch:{i:38,top:170,g:5,lp:1100},super:{i:52,top:280,g:7,lp:2200},sahan:{i:32,top:130,g:4,lp:750},araba:{i:36,top:150,g:5,lp:900},taksi:{i:34,top:140,g:5,lp:850},polis:{i:40,top:170,g:5,lp:1100},spor:{i:46,top:230,g:6,lp:1700,v:1.15,q:3},
  suv:{i:31,top:125,g:5,lp:800,v:1.1},kamyonet:{i:28,top:105,g:4,lp:700,ds:1},dolmus:{i:27,top:96,g:4,lp:650,ds:1},otobus:{i:21,top:72,g:4,lp:520,ds:1,v:1.2},
  ambulans:{i:33,top:125,g:5,lp:850},motor:{i:62,top:320,g:5,lp:2400,w:'square',v:0.8,q:2}};
var eng=null, skidL=null, sprayL=null, heliL=null, heliP=null, telL=null;
/* gerçek motor kaydı: düşük devir + yüksek devir döngüsü, devire göre hız (pitch) ve geçiş */
function engReady(v){ return G.SB&&(v.type==='motor'?SB.has('l_motosiklet'):(SB.has('l_motor_dusuk')&SB.has('l_motor_yuksek'))); }
function engStartS(v){ var E=ENG[v.type]||ENG.araba, moto=v.type==='motor'; eng={v:v,E:E,gear:0,smp:true,base:clamp(E.i/36,0.55,1.5)};
  eng.f=mkFilt('lowpass',8000,0.6); eng.g=mkGain(A.sfx,0); eng.f.connect(eng.g);
  eng.lo=SB.loop(moto?'l_motosiklet':'l_motor_dusuk',eng.f,1); eng.hi=moto?null:SB.loop('l_motor_yuksek',eng.f,0);
  skidL=SB.loop('l_patinaj',A.sfx,0); var sf=mkFilt('highpass',1800,0.5,A.sfx); sprayL=SB.loop('l_yagmur',sf,0);
  SB.play(moto?'el_freni':'mars',A.sfx,moto?0.25:0.4); }
function engStart(v){ if(engReady(v)) return engStartS(v); var ac=A.ac, E=ENG[v.type]||ENG.araba; eng={v:v,E:E,gear:0};
  eng.f=mkFilt('lowpass',E.lp,E.q||2); eng.g=mkGain(A.sfx,0); eng.f.connect(eng.g);
  eng.o1=ac.createOscillator(); eng.o1.type=E.w||'sawtooth'; eng.o1.connect(eng.f);
  eng.o2=ac.createOscillator(); eng.o2.type='triangle'; eng.g2=mkGain(eng.f,0.5); eng.o2.connect(eng.g2);
  eng.o1.frequency.value=E.i; eng.o2.frequency.value=E.i/2; eng.o1.start(); eng.o2.start();
  if(E.ds){ eng.lfo=ac.createOscillator(); eng.lfo.type='square'; eng.lfo.frequency.value=E.i/3; eng.lg=mkGain(eng.g.gain,0.02); eng.lfo.connect(eng.lg); eng.lfo.start(); }
  skidL=loopSrc(NB,'bandpass',1100,1.4,A.sfx); sprayL=loopSrc(NB,'highpass',2500,0.5,A.sfx);
  nz(now(),0.12,0.12,'lowpass',500,1,A.sfx); note('sawtooth',E.i*0.6,now(),{a:0.01,h:0.15,r:0.25,v:0.05,f2:E.i*1.3,ft:0.3,dst:eng.f}); // marş
}
function engStop(){ if(!eng) return; var t=now(), e=eng; e.g.gain.setTargetAtTime(0,t,0.08); if(e.smp){ SB.stop(e.lo,0.08); SB.stop(e.hi,0.08); SB.stop(skidL); SB.stop(sprayL); skidL=sprayL=null; eng=null; return; } [e.o1,e.o2,e.lfo].forEach(function(o){ if(o) try{ o.stop(t+0.5); }catch(x){} }); stopLoop(skidL); stopLoop(sprayL); skidL=sprayL=null; eng=null; }
function engUpdate(){
  var v=pl.veh; if(eng&&(eng.v!==v||!v||v.dead||G.muted)) engStop(); if(!v||v.dead||G.muted||pl.dead) return; if(eng&&!eng.smp&&engReady(v)) engStop(); if(!eng) engStart(v);
  var E=eng.E, t=now(), fwd=abs(v.fwd||0), s=clamp(fwd/v.P.maxv,0,1), thr=abs(v.inp.thr||0), x=s*E.g*0.999, g=floor(x), r=x-g, rpm=g===0?x:0.38+0.62*r;
  if(fwd<12) rpm=0.04*thr; if(v.inp.thr<0&&(v.fwd||0)<0) rpm=clamp(fwd/(v.P.maxv*0.35),0,1)*0.7;
  if(g>eng.gear&&fwd>40){ eng.g.gain.setValueAtTime(eng.g.gain.value*0.4,t); } eng.gear=g; // vites atma
  var paus0=paused?0.25:1, duck0=(cur&&ST[cur]&&ST[cur].k!=='off'&&!G.muted)?0.5:1, ev=(AS.eng!==undefined?AS.eng/0.6:1);
  if(eng.smp){ var rt=eng.base*(0.72+0.95*rpm+0.07*thr); if(eng.lo) eng.lo.s.playbackRate.setTargetAtTime(rt,t,0.06); if(eng.hi){ eng.hi.s.playbackRate.setTargetAtTime(rt*0.85,t,0.06); eng.hi.g.gain.setTargetAtTime(0.15+0.85*rpm,t,0.08); eng.lo.g.gain.setTargetAtTime(1-0.65*rpm,t,0.08); }
    eng.g.gain.setTargetAtTime((0.22+0.3*thr+0.18*rpm)*(E.v||1)*paus0*(v.burning>0?0.7:1)*duck0*ev,t,0.08);
    var lat0=abs(v.lat||0), sk0=clamp((lat0-45)/160,0,1)*(fwd>55?1:0); if(v.inp.hb&&fwd>90) sk0=max(sk0,0.5); if(v.inp.thr<0&&(v.fwd||0)>180) sk0=max(sk0,0.3); if(v.type==='motor') sk0*=0.6; var wet0=G.weather?weather.wet:0;
    if(skidL){ skidL.g.gain.setTargetAtTime(sk0*(wet0>0.4?0.25:0.55)*paus0,t,0.04); skidL.s.playbackRate.setTargetAtTime(0.9+0.25*s,t,0.1); } if(sprayL) sprayL.g.gain.setTargetAtTime(wet0*s*0.35*paus0,t,0.2); return; }
  var f=E.i*(1+rpm*(E.top/E.i-1))*(1+0.06*thr)*(1+0.01*sin(time*31));
  eng.o1.frequency.setTargetAtTime(f,t,0.05); eng.o2.frequency.setTargetAtTime(f/2*1.003,t,0.05); if(eng.lfo) eng.lfo.frequency.setTargetAtTime(f/3,t,0.1);
  eng.f.frequency.setTargetAtTime(E.lp*(0.45+0.9*rpm+0.35*thr),t,0.06);
  var paus=paused?0.25:1, duck=(cur&&ST[cur]&&ST[cur].k!=='off'&&!G.muted)?0.42:1; eng.g.gain.setTargetAtTime((0.034+0.03*thr+0.018*rpm)*(E.v||1)*paus*(v.burning>0?0.7:1)*duck*(AS.eng!==undefined?AS.eng/0.6:1),t,0.08);
  // patinaj / ıslak yol
  var lat=abs(v.lat||0), sk=clamp((lat-45)/160,0,1)*(fwd>55?1:0); if(v.inp.hb&&fwd>90) sk=max(sk,0.5); if(v.inp.thr<0&&(v.fwd||0)>180) sk=max(sk,0.3);
  if(v.type==='motor') sk*=0.6; var wet=G.weather?weather.wet:0;
  if(skidL){ skidL.f.frequency.setTargetAtTime(wet>0.4?650:1100+300*s,t,0.05); skidL.g.gain.setTargetAtTime(sk*(wet>0.4?0.06:0.13)*paus,t,0.04); }
  if(sprayL) sprayL.g.gain.setTargetAtTime(wet*s*0.05*paus,t,0.2);
}
var sir=[null,null], _pvx=0,_pvy=0,_ppx=0,_ppy=0;
function sirVoice(){ var ac=A.ac, o={};
  if(G.SB&&SB.has('l_siren')){ o.smp=true; o.f=mkFilt('lowpass',2600,0.7); o.g=mkGain(null,0); o.f.connect(o.g); if(ac.createStereoPanner){ o.p=ac.createStereoPanner(); o.g.connect(o.p); o.p.connect(A.world); } else o.g.connect(A.world); o.L=SB.loop('l_siren',o.f,1); if(!o.L) return null; return o; } o.o=ac.createOscillator(); o.o.type='square'; o.o2=ac.createOscillator(); o.o2.type='triangle'; o.f=mkFilt('lowpass',2600,1);
  o.g=mkGain(null,0); o.o.connect(o.f); o.o2.connect(o.f); o.f.connect(o.g);
  if(ac.createStereoPanner){ o.p=ac.createStereoPanner(); o.g.connect(o.p); o.p.connect(A.world); } else o.g.connect(A.world);
  o.o.start(); o.o2.start(); return o; }
function sirUpdate(dt){
  var t=now(); if(dt>0){ _pvx=(pl.x-_ppx)/dt; _pvy=(pl.y-_ppy)/dt; } _ppx=pl.x; _ppy=pl.y;
  var cand=[]; if(!G.muted&&!pl.dead&&!G.__inInterior) for(var i=0;i<vehicles.length;i++){ var c=vehicles[i]; if(c.dead||c.sleep||c===pl.veh) continue;
    var chase=c.type==='polis'&&c.mode==='chase', sp=hyp(c.vx,c.vy); if(!(chase||(c.siren&&sp>40))) continue; var d=dist(c.x,c.y,pl.x,pl.y); if(d<1100) cand.push({c:c,d:d}); }
  cand.sort(function(a,b){ return a.d-b.d; }); cand.length=min(2,cand.length);
  for(var k=0;k<2;k++){ var V=sir[k], C=cand[k]; if(!C){ if(V){ V.g.gain.setTargetAtTime(0,t,0.25); V.idle=(V.idle||0)+dt; if(V.idle>2){ try{ if(V.smp) SB.stop(V.L); else { V.o.stop(); V.o2.stop(); } }catch(e){} sir[k]=null; } } continue; }
    if(!V) V=sir[k]=sirVoice(); if(!V){ sir[k]=null; continue; } V.idle=0; var c2=C.c, dx=c2.x-pl.x, dy=c2.y-pl.y, d2=max(1,C.d), vr=((c2.vx-_pvx)*dx+(c2.vy-_pvy)*dy)/d2, dop=clamp(1/(1+vr/1100),0.85,1.18);
    var ph=(time+(c2.id||0)*13)%11, f;
    if(c2.type==='ambulans') f=(floor(time*1.7)%2)?960:760; else if(ph<7.5) f=650+600*(0.5-0.5*cos(ph/7.5*TAU*2)); else f=700+650*(0.5-0.5*cos(ph*TAU*3.2));
    var kk=1-C.d/1100; if(V.smp){ V.L.s.playbackRate.setTargetAtTime(dop*(c2.type==='ambulans'?1.15:1),t,0.05); V.g.gain.setTargetAtTime(0.5*kk*kk*(paused?0.3:1),t,0.1); }
    else { V.o.frequency.setTargetAtTime(f*dop,t,0.03); V.o2.frequency.setTargetAtTime(f*dop*1.005,t,0.03); V.g.gain.setTargetAtTime(0.055*kk*kk*(paused?0.3:1),t,0.1); } if(V.p) V.p.pan.setTargetAtTime(clamp(dx/420,-0.9,0.9),t,0.05);
    V.f.frequency.setTargetAtTime(900+2400*kk,t,0.1); }
}
/* polis helikopteri: gerçek pervane kaydı, uzaklık + yön */
function heliUpdate(){ var h=G.heli, on=h&&!h.dead&&!G.muted&&!G.__inInterior&&G.SB; if(!on){ if(heliL){ SB.stop(heliL,0.4); heliL=null; } return; }
  var d=dist(h.x,h.y,pl.x,pl.y), k=max(0,1-d/1100); if(!heliL){ if(!SB.has('l_helikopter')) return; var ac=A.ac; heliP=ac.createStereoPanner?ac.createStereoPanner():null; if(heliP) heliP.connect(A.world); heliL=SB.loop('l_helikopter',heliP||A.world,0); if(!heliL) return; }
  heliL.g.gain.setTargetAtTime(0.6*k*k*(paused?0.3:1),now(),0.2); if(heliP) heliP.pan.setTargetAtTime(clamp((h.x-pl.x)/420,-0.8,0.8),now(),0.1); }
var _stepI=0;
function footstep(){ if(!(G.settings&&settings.adimSesi===true)) return; /* ayak sesi varsayılan kapalı (Ayarlar'dan açılabilir) */ var t=now(), ty=tget(floor(pl.x/T),floor(pl.y/T)), run=!!G.ctlRunning, v=run?0.1:0.06, wet=G.weather?weather.wet:0;
  var fk=(ty===PARK||ty===GRASS)?'adim_kum':ty===PIER?'adim_tahta':(wet>0.45||(G.PX&&PX.snowK>0.5))?'adim_islak':'adim_tas'; if(SD(fk,run?0.26:0.17,1+rnd(-0.07,0.07))) return;
  if(ty===PARK||ty===GRASS){ nz(t,0.07,v*0.8,'bandpass',rnd(2400,3400),0.7,A.sfx); }
  else if(ty===PIER){ note('triangle',rnd(170,210),t,{a:0.002,r:0.07,v:v*0.9,f2:110,dst:A.sfx}); nz(t,0.04,v*0.5,'bandpass',650,1,A.sfx); }
  else { nz(t,0.03,v,'bandpass',rnd(1700,2500),1.2,A.sfx); note('sine',rnd(140,175),t,{a:0.002,r:0.045,v:v*0.7,f2:80,dst:A.sfx}); }
  if(wet>0.3&&ty!==PIER) nz(t+0.01,0.09,v*0.8*wet,'highpass',2800,0.5,A.sfx); }

// ---------------- ortam sesleri ----------------
var amb={hum:null,wave:null,rain:null,mur:null,wind:null,kus:null,cri:null}, ambTick=0, envS={water:0,park:0,peds:0,cars:0,tx:-9,ty:-9,mosque:null}, ezan=null, ezanDone={};
var EZAN_H=[5.75,12.9,15.9,18.35,19.85];
/* ortam döngüleri: gerçek kayıtlar (trafik, dalga, yağmur, kalabalık, rüzgâr, kuş, cırcır). Kayıt henüz yüklenmediyse gürültü yedeği, yüklenince değişir */
var AMBK={hum:'l_trafik',wave:'l_dalga',rain:'l_yagmur',mur:'l_kalabalik',wind:'l_ruzgar',kus:'l_kus',cri:'l_cirkirk'}, AMBM={hum:1.0,wave:1.0,rain:0.9,mur:0.5,wind:1.0,kus:0.6,cri:0.6}; /* ortam sesleri arka planda kalsın: oyuncunun dikkatini dağıtmasın */
var AMBS={hum:[1,'lowpass',260,0.7],wave:[1,'lowpass',520,0.7],rain:[0,'highpass',900,0.5],mur:[0,'bandpass',480,0.9],wind:[0,'bandpass',420,2.5]};
function mkAmb(n){ var k=AMBK[n]; if(G.SB&&SB.has(k)){ var fl=mkFilt('lowpass',16000,0.5,A.amb), L=SB.loop(k,fl,0); if(L){ L.f=fl; L.smp=true; return L; } } var q=AMBS[n]; if(!q) return null; var L2=loopSrc(q[0]?BB:NB,q[1],q[2],q[3],A.amb); L2.syn=true; return L2; }
function stopAmb(L){ if(!L) return; if(L.smp) SB.stop(L,0.3); else stopLoop(L); }
function ambEnsure(on){ if(on){ for(var n in AMBK){ var L=amb[n]; if(!L||(L.syn&&G.SB&&SB.has(AMBK[n]))){ var nl=mkAmb(n); if(nl){ stopAmb(L); amb[n]=nl; } } } }
  else if(amb.hum){ for(var k in amb){ stopAmb(amb[k]); amb[k]=null; } } }
function aG(n,v,tc){ var L=amb[n]; if(!L) return; L.g.gain.setTargetAtTime(v*(L.smp?AMBM[n]:1),now(),tc); }
function scanEnv(){ var tx=floor(pl.x/T), ty=floor(pl.y/T);
  if(abs(tx-envS.tx)+abs(ty-envS.ty)>=2){ envS.tx=tx; envS.ty=ty; var w=0,p=0,n=0; for(var j=-8;j<=8;j+=2) for(var i=-8;i<=8;i+=2){ var tt=tget(tx+i,ty+j); n++; if(tt===WATER) w++; else if(tt===PARK||tt===GRASS) p++; } envS.water=w/n; envS.park=p/n; }
  var pc=0, cc=0, i2; for(i2=0;i2<peds.length;i2++){ var q=peds[i2]; if(q.state!=='dead'&&q.state!=='inside'&&abs(q.x-pl.x)<260&&abs(q.y-pl.y)<200) pc++; }
  for(i2=0;i2<vehicles.length;i2++){ var c=vehicles[i2]; if(c.dead||c.sleep||c===pl.veh) continue; if(abs(c.x-pl.x)<450&&abs(c.y-pl.y)<350&&abs(c.vx)+abs(c.vy)>30) cc++; }
  envS.peds=pc; envS.cars=cc;
  if(!envS.mosque){ for(i2=0;i2<buildings.length;i2++) if(buildings[i2].kind==='mosque'){ var b=buildings[i2]; envS.mosque={x:b.x+b.w/2,y:b.y+b.h/2}; break; } } }
function ambUpdate(dt){
  ambTick-=dt; if(ambTick>0) return; ambTick=0.25; var t=now(), inCar=!!pl.veh;
  A.worldF.frequency.setTargetAtTime(G.__inInterior?450:inCar?2300:16000,t,0.15);
  var on=AS.amb&&!G.muted&&G.started; ambEnsure(on); ezanUpdate(on); if(!on) return; scanEnv();
  var h=gameHour(), day=(h>=6.5&&h<21.5), W2=G.weather||{rain:0,type:'acik',wet:0}, rain=W2.rain||0, pz=paused?0.4:1;
  aG('hum',((day?0.03:0.014)+min(envS.cars,10)*0.005)*pz,0.6);
  var storm=W2.type==='saganak'?1.7:1; aG('wave',envS.water*(amb.wave&&amb.wave.smp?0.9:(0.11+0.06*sin(time*0.55)+0.03*sin(time*1.7)))*storm*pz,0.4);
  if(amb.rain.smp){ aG('rain',rain*(inCar?0.8:0.9)*pz,0.5); amb.rain.f.frequency.setTargetAtTime(inCar?900:16000,t,0.3); } else { aG('rain',rain*(inCar?0.2:0.13)*pz,0.5); amb.rain.f.frequency.setTargetAtTime(inCar?400:1000,t,0.3); }
  aG('mur',(amb.mur&&amb.mur.smp?min(0.5,envS.peds*0.03):min(0.05,envS.peds*0.0035))*(day?1:0.5)*(0.7+0.3*sin(time*0.8))*pz,0.5);
  var wind=W2.type==='saganak'?0.06:W2.type==='yagmur'?0.02:W2.type==='bulutlu'?0.012:0.004; if(amb.wind.smp) aG('wind',wind*8*(0.6+0.4*sin(time*0.37))*pz,0.8); else { aG('wind',wind*(0.6+0.4*sin(time*0.37))*pz,0.8); amb.wind.f.frequency.setTargetAtTime(300+250*(0.5+0.5*sin(time*0.23)),t,0.5); }
  aG('kus',(day&&rain<0.2&&h<19.5?(0.15+0.85*envS.park)*0.35:0)*(inCar?0.4:1)*pz,1.2); aG('cri',(!day&&rain<0.2?(0.2+0.8*envS.park)*0.3:0)*(inCar?0.3:1)*pz,1.2);
  if(paused||G.__inInterior) return; var R=Math.random(), px=pl.x+rnd(-320,320), py=pl.y+rnd(-240,240);
  if(day&&rain<0.2&&h<19.5&&R<(amb.kus&&amb.kus.smp?0.006+0.03*envS.park:0.04+0.3*envS.park)) chirp(px,py,inCar?0.5:1);
  else if(!day&&rain<0.2&&envS.park>0&&R<0.35*envS.park+0.03) cricket(px,py,1);
  if(envS.water>0.05&&h>6&&h<20&&Math.random()<0.012*envS.water+0.002) gullSnd(px,py,1);
  if(envS.water>0.25&&Math.random()<0.0015) shipHorn(pl.x+rnd(-900,900),pl.y+700);
  if(!day&&Math.random()<0.004) barkSnd(pl.x+rnd(-900,900),pl.y+rnd(-700,700),0.6);
  if(day&&envS.cars<3&&Math.random()<0.004){ var hv={type:pick(['araba','taksi','dolmus','kamyonet','araba','motor']),x:pl.x+rnd(-600,600),y:pl.y+rnd(-500,500)}; hornSnd(hv,t); }
}
function ezanUpdate(on){
  if(!G.gameHour) return; var h=gameHour(), dc=G.dayCount||1, EH=(G.realClockOn&&realClockOn()&&G.ezanSaatleri&&ezanSaatleri())||EZAN_H;
  for(var i=0;i<EH.length;i++){ var key=dc+'_'+i; if(!ezanDone[key]&&h>=EH[i]&&h<EH[i]+0.2){ ezanDone[key]=1; if(on&&!ezan) ezanStart(); } }
  if(!ezan) return; var t=now(), M=envS.mosque; if(t>ezan.end||!on){ ezan.g.gain.setTargetAtTime(0,t,0.6); try{ ezan.o.stop(t+2); }catch(e){} ezan=null; return; }
  var d=M?dist(M.x,M.y,pl.x,pl.y):2000; ezan.g.gain.setTargetAtTime((0.05+0.16*max(0,1-d/2200))*(pl.veh?0.6:1)*(ezan.rec?2.4:1),t,0.5); if(ezan.p&&M) ezan.p.pan.setTargetAtTime(clamp((M.x-pl.x)/900,-0.8,0.8),t,0.5); }
function ezanStart(){ var ac=A.ac, t=now()+0.5, E={}; scanEnv();
  var BUF=G.ezanBuf?ezanBuf(ac):null; if(BUF){ // gerçek kayıt: mesafe, yön, sokak yankısı
    E.o=ac.createBufferSource(); E.o.buffer=BUF; E.g=mkGain(null,0); E.o.connect(E.g); var lp0=mkFilt('lowpass',4200,0.5); E.g.connect(lp0); var dst0=A.amb; if(ac.createStereoPanner){ E.p=ac.createStereoPanner(); E.p.connect(A.amb); dst0=E.p; } lp0.connect(dst0);
    var ed0=ac.createDelay(1.5); ed0.delayTime.value=0.42; var fb0=mkGain(ed0,0.32); ed0.connect(fb0); var ew0=mkGain(dst0,0.38); ed0.connect(ew0); lp0.connect(ed0);
    E.o.start(t); E.end=t+BUF.duration+0.5; E.rec=1; ezan=E; return; }
  E.o=ac.createOscillator(); E.o.type='sawtooth'; E.vg=mkGain(null,0); E.g=mkGain(null,0);
  E.f1=mkFilt('bandpass',700,6,E.vg); E.f2=mkFilt('bandpass',1150,7,E.vg); E.f3=mkFilt('bandpass',2600,8); var f3g=mkGain(E.vg,0.3); E.f3.connect(f3g);
  E.o.connect(E.f1); E.o.connect(E.f2); E.o.connect(E.f3); E.vg.connect(E.g);
  var lp=mkFilt('lowpass',3000,0.5); E.g.connect(lp); var dst=A.amb; if(ac.createStereoPanner){ E.p=ac.createStereoPanner(); E.p.connect(A.amb); dst=E.p; } lp.connect(dst);
  var ed=ac.createDelay(1.5); ed.delayTime.value=0.55; var efb=mkGain(ed,0.38); ed.connect(efb); var ew=mkGain(dst,0.45); ed.connect(ew); lp.connect(ed);
  A.vibG.connect(E.o.detune);
  var root=233, P1=[[0,1.3],[1,0.45],[4,2.4],[5,0.5],[4,0.6],[1,0.5],[0,2.6]], P2=[[4,0.9],[5,0.5],[7,2.6],[8,0.45],[7,0.5],[5,0.5],[4,0.7],[1,0.5],[0,2.8]],
      P3=[[7,1.1],[8,0.5],[10,0.45],[12,3.1],[10,0.5],[8,0.5],[7,0.8],[5,0.5],[4,0.6],[1,0.5],[0,3.0]], seq=[P1,P1,P2,P2,P3,P2,P1], VW=[[700,1150],[500,1700],[450,850],[650,1050]], tt=t;
  E.o.frequency.setValueAtTime(root,t);
  seq.forEach(function(P){ E.vg.gain.setTargetAtTime(1,tt,0.25); P.forEach(function(nn){ E.o.frequency.setTargetAtTime(root*Math.pow(2,nn[0]/12),tt,0.07); var vw=VW[floor(Math.random()*VW.length)]; E.f1.frequency.setTargetAtTime(vw[0],tt,0.1); E.f2.frequency.setTargetAtTime(vw[1],tt,0.1); tt+=nn[1]; }); E.vg.gain.setTargetAtTime(0,tt-0.3,0.25); tt+=rnd(1.6,2.2); });
  E.o.start(t); E.end=tt+1.5; ezan=E; E.o.onended=function(){ try{ A.vibG.disconnect(E.o.detune); }catch(e){} }; }

// ---------------- RADYO ----------------
var SCL={hicaz:[0,1,4,5,7,8,10],kurdi:[0,1,3,5,7,8,10],minor:[0,2,3,5,7,8,10],nihavend:[0,2,3,5,7,8,11],ussak:[0,1.5,3,5,7,8,10],huseyni:[0,1.5,3,5,7,8.5,10],rast:[0,2,3.5,5,7,9,10.5],major:[0,2,4,5,7,9,11]};
function sdeg(sc,d){ var L=sc.length, o=Math.floor(d/L), i=((d%L)+L)%L; return sc[i]+12*o; }
function chordOf(sc,d){ return [sdeg(sc,d),sdeg(sc,d+2),sdeg(sc,d+4)]; }
function pr(R,a){ return a[floor(R()*a.length)]; }
function mkPhrase(R,len,o){ var out=new Array(len), i=0, d=o.start||0; while(i<len){ var l=pr(R,o.lens); if(i+l>len) l=len-i; if(i>0&&R()<o.rest){ i+=l; continue; } d=clamp(d+pr(R,[-2,-1,-1,0,1,1,2,-3,3]),o.lo,o.hi); out[i]={d:d,l:l}; i+=l; }
  for(var k=len-1;k>=0;k--) if(out[k]){ out[k].d=o.end!==undefined?o.end:0; break; } return out; }
// --- enstrümanlar ---
function I_dum(t,v){ note('sine',190,t,{a:0.002,r:0.16,v:v,f2:75,dst:A.rIn}); nz(t,0.03,v*0.25,'lowpass',900,1,A.rIn); }
function I_tek(t,v){ nz(t,0.05,v,'bandpass',3600,2.5,A.rIn); note('sine',620,t,{a:0.001,r:0.03,v:v*0.4,dst:A.rIn}); }
function I_ka(t,v){ nz(t,0.03,v,'bandpass',2800,2,A.rIn); }
function I_kick(t,v){ note('sine',140,t,{a:0.002,r:0.22,v:v,f2:42,ft:0.12,dst:A.rIn}); nz(t,0.01,v*0.3,'highpass',1500,0.7,A.rIn); }
function I_snare(t,v){ nz(t,0.16,v,'bandpass',1800,0.8,A.rIn); note('triangle',190,t,{a:0.001,r:0.07,v:v*0.5,dst:A.rIn}); }
function I_clap(t,v){ for(var i=0;i<3;i++) nz(t+i*0.011,i===2?0.12:0.02,v,'bandpass',1500,1.2,A.rIn); }
function I_hat(t,v,open){ nz(t,open?0.18:0.04,v,'highpass',7500,0.7,A.rIn); }
function I_davul(t,v){ note('sine',105,t,{a:0.002,r:0.3,v:v,f2:48,dst:A.rIn}); nz(t,0.08,v*0.4,'lowpass',500,1,A.rIn,{brown:true}); }
function I_tokmak(t,v){ nz(t,0.04,v,'bandpass',2500,1.5,A.rIn); }
function I_str(f,t,d,v){ note('sawtooth',f,t,{a:0.06,h:max(0.01,d-0.1),r:0.25,v:v,det:-7,vib:1,dst:A.leadLP,send:A.rDel}); note('sawtooth',f,t,{a:0.08,h:max(0.01,d-0.1),r:0.25,v:v*0.8,det:8,vib:1,dst:A.leadLP}); }
function I_pluck(f,t,v,r){ note('sawtooth',f,t,{a:0.002,r:r||0.32,v:v,dst:A.pluckLP,send:A.rDel}); note('triangle',f*2.003,t,{a:0.002,r:(r||0.32)*0.7,v:v*0.45,dst:A.pluckLP}); }
function I_kanun(f,t,v){ note('triangle',f,t,{a:0.001,r:0.3,v:v,dst:A.rIn,send:A.rDel}); note('sine',f*2,t,{a:0.001,r:0.15,v:v*0.3,dst:A.rIn}); }
function I_pad(fs,t,d,v){ fs.forEach(function(f,i){ note('sawtooth',f,t,{a:0.25,h:max(0.05,d-0.3),r:0.5,v:v,det:(i%2?6:-6),dst:A.padLP}); }); }
function I_bass(f,t,d,v,type){ note(type||'triangle',f,t,{a:0.005,h:max(0.01,d*0.6),r:d*0.35+0.05,v:v,dst:A.rIn}); }
function I_808(f,t,d,v){ note('sine',f*1.5,t,{a:0.003,h:d*0.5,r:d*0.5,v:v,f2:f,ft:0.06,dst:A.rIn}); }
function I_zurna(f,t,d,v){ note('square',f,t,{a:0.02,h:max(0.01,d-0.05),r:0.07,v:v,vib:1,dst:A.zurnaBP}); }
function I_ney(f,t,d,v){ note('sine',f,t,{a:0.15,h:max(0.05,d-0.2),r:0.3,v:v,vib:1,dst:A.rIn,send:A.rDel}); nz(t,d,v*0.25,'bandpass',f*2,3,A.rIn,{a:0.1}); }
function I_synth(f,t,d,v){ note('square',f,t,{a:0.005,h:max(0.01,d*0.55),r:0.12,v:v,dst:A.leadLP,send:A.rDel}); note('sawtooth',f*1.004,t,{a:0.005,h:max(0.01,d*0.55),r:0.12,v:v*0.6,dst:A.leadLP}); }
function I_bell(f,t,v){ note('sine',f,t,{a:0.002,r:0.8,v:v,dst:A.rIn,send:A.rDel}); note('sine',f*2.76,t,{a:0.002,r:0.35,v:v*0.35,dst:A.rIn}); }
function I_static(t,d,v){ nz(t,d,v,'bandpass',2000,0.6,A.rIn); }
function blips(t,txt,base,mode){ // DJ/spiker konuşması: kısa sentez heceleri (gerçek ses paketi yüklüyse yalnız müzik kısılır, yazı ekranda)
  if(G.SB&&SB.ok){ var dd=min(6,1.2+txt.length*0.05); A.rDuck.gain.setTargetAtTime(mode==='mc'?0.8:0.4,t,0.1); A.rDuck.gain.setTargetAtTime(1,t+dd,0.4); return dd; }
  var n=min(30,Math.round(txt.length/3.2)), tt=t, rate=mode==='mc'?60/90/4:0.085;
  for(var i=0;i<n;i++){ var ch=txt.charAt(i*3)||''; if(/[.,!?:;—]/.test(txt.charAt(i*3+1))) tt+=0.12;
    note(mode==='radio'?'square':'triangle',base*(1+0.28*Math.random())*(i===n-1?0.85:1),tt,{a:0.004,h:rate*0.45,r:0.03,v:mode==='radio'?0.02:0.03,dst:A.voiceBP}); tt+=rate*(mode==='mc'?(Math.random()<.25?2:1):(0.8+0.5*Math.random())); }
  A.rDuck.gain.setTargetAtTime(mode==='mc'?0.8:0.45,t,0.08); A.rDuck.gain.setTargetAtTime(1,tt+0.2,0.3); return tt-t; }

// --- istasyonlar ---
var ST=[{k:'off',n:'Radyo Kapalı',f:'',col:'#9aa0a6'},
  {k:'arabesk',n:'Gönül FM',f:'94.5',col:'#ff6fa5',tag:'Kesintisiz arabesk'},
  {k:'rap',n:'Beton Rap',f:'101.3',col:'#ffd23f',tag:'Sokağın sesi'},
  {k:'halk',n:'Bozkır Radyo',f:'88.2',col:'#e8b86a',tag:'Türküler ve halaylar'},
  {k:'pop',n:'Boğaz Pop',f:'99.9',col:'#5fd4ff',tag:'Hit şarkılar'},
  {k:'cay',n:'Çay FM',f:'98.7',col:'#9be37a',tag:'Haber · sohbet · trafik'},
  {k:'telsiz',n:'Polis Telsizi',f:'155',col:'#8fb3ff',tag:'Sadece polis araçlarında',police:true}];
ST.forEach(function(s){ s.item=null; s.t0=0; s.cnt=0; s.lastSong=null; });
var SONGS={
  arabesk:{t:['Gurbet Yolları','Yıkıldım Ben','Bu Şehir Bana Dar','Kader Böyle','Gözlerin Yalan Söyledi','Son Dolmuş','Ayrılık Saati','Bir Mektup Yaz','Unutamadım','Yağmur da Ağlıyor'],
    a:['Sedat Yalçınkaya','Hülya Tozlu','Cengiz Demirkol','Nuri Ercan','Kader Sönmez','Ercan Karataş','Gülten Aydınlı']},
  rap:{t:['Kaldırım','Beton Çiçekleri','Son Durak','Çay ve Mikrofon','Mahalle Raporu','Gece Vardiyası','Asfalt','Dolmuş Hattı','Alt Kat','Sıfır Kilometre'],
    a:['MC Martı','Lodos','Kara Kalem','Sokak Feylesofu','Ayaz ft. Gece Kuşu','Yokuş','Kaldırım Taşı']},
  halk:{t:['Bozkırın Ortasında','Dağlar Duman','Sürmeli Yar','Kuzey Yeli','Halay Başı','Değirmen Taşı','Yaylalar','Gelin Ayşe','Zeytin Dalı','Uzun Yol'],
    a:['Âşık Rüstem','Ozan Kemal','Bozkır Topluluğu','Hüsniye Ana','Sazcı Cemil','Yayla Kardeşler']},
  pop:{t:['Sahilde Bekledim','Kalbim Vapur','Mesaj Gelmedi','Yaz Bitmesin','Aşk Trafiği','Bir Kahve İçelim','Gel Gör','Martılar Şahit','Kırmızı Işık','Son Kez'],
    a:['Deniz Sevgi','Yağmur Ay','Sinan & Liman','Ece Bulut','Kerem Yazıcı','Grup Rıhtım','Selin Duru']}};
var LYR={arabesk:['♪ Bu şehir bana dar, sensiz yollar uzar...','♪ Ağlama gözüm, sabah olur elbet...','♪ Son dolmuş da gitti, ben yine durakta...','♪ Mektubun gelmedi, kader mi bu söyle...'],
  pop:['♪ Sahilde bekledim, sen hiç gelmedin...','♪ Mesaj gelmedi, telefon elimde...','♪ Kırmızı ışıkta durdum, aklımda sen...','♪ Vapur kalkıyor, kalbim iskelede...']};
var MC=['Sabah ezanında kalktım, akşam vardiyası bitmedi / Kiramı ödedim de cebimde simit parası kalmadı.','Mahallede herkes tanır, ama kimse sormaz halini / Çaycı Hasan bilir yalnız, kaç şeker attığını.',
  'Dolmuşta ayakta kaldım, şoför yine arabesk açmış / Ben rap yazarken bile kalbimi trafik sıkıştırmış.','Beton yükseldi, park küçüldü, kediler bile taşındı / Belediye "proje" dedi, mahalle buna alıştı.',
  'Annem "oğlum iş bul" dedi, ben stüdyo kurdum dolapta / Komşu duvara vurdu, ritim tuttu, sağ olsun bak!','Yeditepe yokuşları, nefes nefese bir hayat / Otobüs gelmez, taksi durmaz, yürü kardeşim, yürü rahat.',
  'Kaldırımda büyüdük, top çaldırdık camlara / Şimdi o camların arkasında kira istiyorlar bak bana.','Cebimde son yirmi lira, yolda on tane ihtimal / Simit mi, akbil mi, yoksa çay mı? Zor bir sual.'];
var DJ={arabesk:['Gönül FM\'desiniz. Kalbi kırık olanlar, sesi açın.','Bu şarkıyı direksiyon başında yanlız olan tüm şoför kardeşlerimize gönderiyoruz.','Hayat bir dolmuş gibi; bazen iner bazen binersin. Biz çalmaya devam ediyoruz.','Stüdyoya çay geldi, şarkılar demlendi. Devam ediyoruz.','Gece uzun, şarkılar uzun. Gönül FM yanınızda.'],
  rap:['Beton Rap 101.3! Sokaktan gelen sesler, stüdyoya kadar.','Mahallede yeni bir MC duydunuz mu? Kayıtlarınızı bize gönderin.','Hafta sonu Eski Liman\'daki depoda açık mikrofon gecesi var. Saygıyla gelin.','Bu parça bir dolmuşun arka koltuğunda yazılmış. Dinleyin, anlarsınız.','Beton Rap: yüksek ses, düşük kira.'],
  halk:['Bozkır Radyo\'dasınız. Saz telleri sizin için çalıyor.','Düğün sezonu başladı, mendilleri hazırlayın.','Memleket özlemi çekenler için bir türkü daha geliyor.','Halay sevenler, bu şarkıda kalkmayan kalmasın.','Sazı akort ettik, çayı demledik. Devam.'],
  pop:['Boğaz Pop 99.9! Yazın, kışın, trafikte; hep hit şarkılar.','Listede bu hafta yine aynı şarkı bir numara. Siz de mi sıkıldınız? Biz de.','Dinleyicilerimizden gelen mesaj: "Kırmızı ışıkta bu şarkı çaldı, karşı arabadaki de söylüyordu." Ne güzel.','Boğaz Pop\'ta sıradaki şarkı, yazın en çok dinleneni.','Kulaklıklar takılsın, Boğaz Pop çalıyor.']};
var CARCOLN={'#c0392b':'kırmızı','#2980b9':'mavi','#27ae60':'yeşil','#8e44ad':'mor','#ecf0f1':'beyaz','#34495e':'lacivert','#d35400':'turuncu','#95a5a6':'gri','#e67e22':'turuncu','#16a085':'yeşil','#b03a6e':'bordo','#f5c518':'sarı','#1f3a6e':'lacivert','#eeeee6':'beyaz','#2c3e50':'siyah','#111':'siyah','#111111':'siyah','#f1c40f':'sarı','#f4f6f7':'beyaz','#2e86c1':'mavi'};
var VNOUN={araba:'otomobil',taksi:'taksi',polis:'polis aracı',dolmus:'dolmuş',spor:'spor otomobil',suv:'cip',kamyonet:'kamyonet',motor:'motosiklet',otobus:'otobüs',ambulans:'ambulans',hatch:'hatchback',super:'süper spor otomobil',sahan:'klasik sedan'};
function plVehDesc(){ var v=pl.veh; if(!v) return 'yaya'; var c=CARCOLN[(v.color||'').toLowerCase()]; return (c?c+' bir ':'bir ')+(VNOUN[v.type]||'araç'); }
function plDistrict(){ return G.districtAt?districtAt(pl.x,pl.y):'Merkez'; }
function anyName(){ return pick(G.NAMES_M||['Ahmet','Mehmet'])+(Math.random()<.5?' Bey':''); }
function greet(){ var h=gameHour(); return h<5?'gece kuşlarına selam':h<11?'günaydın Yeditepe':h<17?'iyi günler':h<22?'iyi akşamlar':'iyi geceler'; }
// --- oyun durumunu izleyen haber hafızası ---
var NS={maxHeat:0,escaped:-999,busted:-999,crimes:[],lastHeat:0,warD:null};
if(G.eventListeners) eventListeners.push(function(kind,x,y,sev,byPlayer){ if(byPlayer&&(kind==='kill'||kind==='shot'||kind==='boom'||kind==='crash'||kind==='hurt')) NS.crimes.push({k:kind,d:G.districtAt?districtAt(x,y):'',t:time}); if(NS.crimes.length>12) NS.crimes.shift(); });
updHooks.push(function(dt){ if(!G.started) return; var hs=floor(heat); if(hs>NS.maxHeat) NS.maxHeat=hs; if(NS.lastHeat>=1&&hs===0&&!pl.dead) NS.escaped=time; if(hs===0&&NS.escaped<time-200) NS.maxHeat=0; NS.lastHeat=hs; if(G.war) NS.warD=war.d; });
function recentCrime(k){ for(var i=NS.crimes.length-1;i>=0;i--){ var c=NS.crimes[i]; if(time-c.t<150&&(!k||c.k===k)) return c; } return null; }
function newsItems(){ var L=[], d=plDistrict(), hs=floor(heat), c;
  if(hs>=4) L.push('SON DAKİKA: Emniyet helikopteri '+d+' üzerinde. Yetkililer vatandaşlardan balkonlardan uzak durmalarını istedi.');
  else if(hs>=3) L.push('Emniyet, '+d+' çevresinde yol kontrolleri yapıyor. Sürücülerin alternatif güzergâh kullanması öneriliyor.');
  if(hs>=1) L.push('Polis '+d+' civarında '+(pl.veh?plVehDesc()+' kullanan':'yaya olarak kaçan')+' bir şüpheliyi arıyor. Görenlerin 155\'i araması isteniyor.');
  if(hs===0&&time-NS.escaped<180&&NS.maxHeat>=2) L.push('Polisin bir süredir takip ettiği şüpheli izini kaybettirdi. Emniyet "çalışmalar sürüyor" açıklaması yaptı.');
  if((c=recentCrime('boom'))) L.push(c.d+'\'de bir araç alev aldı. İtfaiye yangını kısa sürede söndürdü; çevredeki esnaf geceyi dışarıda konuşarak geçirecek.');
  else if((c=recentCrime('shot'))) L.push(c.d+'\'de silah sesleri duyulduğu ihbarı yapıldı. Muhtar "bizim mahallede böyle şey olmazdı" dedi.');
  else if((c=recentCrime('crash'))) L.push('TRAFİK: '+c.d+'\'de maddi hasarlı kaza. Sürücüler tutanak tutuyor, arkadaki araçlar korna çalıyor.');
  if(NS.warD&&G.war) L.push(war.d+'\'de iki grup arasında arbede çıktığı bildirildi. Esnaf kepenk indirdi.');
  var evs=G.streetEvents||[]; for(var i=0;i<evs.length&&L.length<5;i++){ var k=evs[i].kind;
    if(k==='dugun') L.push('TRAFİK: Ana caddelerde bir düğün konvoyu ilerliyor. Korna seslerine hazırlıklı olun, gelin arabasının önünü kesmeyin.');
    else if(k==='taraftar') L.push('SPOR: Boğazspor taraftarı galibiyeti sokakta kutluyor. Meydan çevresinde trafik yavaş.');
    else if(k==='secim') L.push('Seçim aracının mahalle aralarında yüksek sesle müzik çaldığına dair şikâyetler belediyeye iletildi.');
    else if(k==='cevirme') L.push('Ekipler '+d+' çevresinde trafik denetimi yapıyor. Kemerinizi takın, ehliyetinizi yanınızda bulundurun.');
    else if(k==='kapkac') L.push('Polis kapkaç olaylarına karşı uyardı: çantanızı yol tarafında taşımayın.'); }
  if(G.story&&story.done) L.push('Yeditepe Gazetesi\'nin Beton Holding haberi gündemde. Holding henüz açıklama yapmadı.');
  else if(G.story&&story.stage>=4+(window.STORY_SHIFT|0)) L.push('Beton Holding\'in Sahil projesiyle ilgili belgelerin kaybolduğu iddia edildi. Holding iddiaları reddetti.');
  if(G.fame>60) L.push('Cıvıl\'da Yeditepe sokaklarında çekilen videolar milyonlarca izlendi. Uzmanlar "telefonla çekmek yerine yardım edin" diyor.');
  return L; }
function weatherLine(){ var W2=G.weather||{type:'acik'}, h=gameHour();
  return ({acik:h>20||h<6?'HAVA: Gece açık ve serin. Sabaha karşı sahilde nem artacak.':'HAVA: Hava açık. Sahil yolunda yoğunluk, simitçilerde kuyruk bekleniyor.',
    bulutlu:'HAVA: Bulutlu. Meteoroloji akşam saatlerinde yağmur ihtimalinden söz ediyor; şemsiyenizi dolmuşta unutmayın.',
    yagmur:'HAVA: Yağmur sürüyor. Yollar kaygan, takip mesafesini koruyun. Alt geçitlerde su birikintileri var.',
    saganak:'HAVA: Kuvvetli sağanak ve gök gürültüsü. AKOM vatandaşları zorunlu olmadıkça dışarı çıkmamaya çağırdı.',
    sis:'HAVA: Yoğun sis. Vapur seferlerinde aksamalar olabilir, farlarınızı yakın.'})[W2.type]||'HAVA: Hava mevsim normallerinde.'; }
function trafficLine(){ var h=gameHour(), d=plDistrict(); if(window.trafikHaber){ var tl=trafikHaber(); if(tl) return tl; }
  if(h>=7&&h<9.5) return 'TRAFİK: Sabah yoğunluğu başladı. Sahil Yolu ve Atatürk Bulvarı ağır ilerliyor.';
  if(h>=17&&h<19.5) return 'TRAFİK: Akşam trafiği. Merkez\'den çıkışlar yoğun, dolmuşlar dolu.';
  if(h>=23||h<5) return 'TRAFİK: Yollar açık. Gece hız kontrolleri var, dikkat.';
  return pick(['TRAFİK: '+d+' çevresinde yol çalışması var, şerit daraltıldı.','TRAFİK: Atatürk Bulvarı\'nda arızalı bir otobüs sağ şeridi kapatıyor.','TRAFİK: Vapur seferleri normal, iskelelerde yoğunluk yok.']); }
var ADS=['REKLAM: Galerici Nuri — "Kilometresi az, sahibi temiz. Pazarlık payı var, gönül payı daha çok."','REKLAM: Kırık Makas Berber — "Biraz alalım mı?" Evet. Ama gerçekten biraz.',
  'REKLAM: Usta Boya & Tamir — Çiziğe, göçüğe, "bu nasıl oldu"ya çözüm. Boya sonrası ruhsat değişikliğini unutmayın.','REKLAM: Moda Yeditepe — Sezon sonu indirimi! Mont alana atkı hediye.',
  'REKLAM: Hüseyin\'in Çay Ocağı — Çay taze, tavla hazır, dedikodu ücretsiz.','REKLAM: Tapu & Emlak — "Sahil\'e yürüme mesafesi." Yokuş yukarı yirmi dakika.'];
var CALLS=['DİNLEYİCİ: Nermin Hanım (Çınaraltı): "Komşunun araba alarmı üç gündür çalıyor." Sunucu: "Komşunuz dinliyorsa, lütfen."','DİNLEYİCİ: Rasim Amca: "Simit 15 lira olmuş, gençliğimizde..." Sunucu: "Biliyoruz Rasim Amca, biliyoruz."',
  'DİNLEYİCİ: Öğrenci Ece: "Otobüs yine gelmedi, sınava yürüyerek gidiyorum." Sunucu: "Başarılar Ece, acele etme."','DİNLEYİCİ: Dolmuşçu Yaşar: "Arkadaki yolcular para uzatmıyor." Sunucu: "Arkadakiler, bozuklukları hazırlayın."',
  'DİNLEYİCİ: Kedici Nur: "Sarı kedi Paşa yine kayıp." Sunucu: "Muhtemelen bir arabanın kaputunda uyuyor, merak etmeyin."','DİNLEYİCİ: Emekli Cevdet Bey: "Belediye kaldırımı dördüncü kez kazdı." Sunucu: "Bu yıl mı?" "Bu ay."'];
var CHAT=['SOHBET: Bugünkü konumuz: "Çay ince belli mi, kupada mı?" Telefonlar kilitlendi.','SOHBET: Uzman konuğumuz anlatıyor: "Martıları beslemeyin, simidinizi kendiniz yiyin."','SOHBET: Konuğumuz trafik psikoloğu: "Korna bir iletişim aracıdır, bir kez yeter."','SOHBET: Mahalle muhtarları anlatıyor: "Su kesintisi duyurusunu camiden yapıyoruz, herkes duyuyor."'];
function djDynamic(k){ var r=Math.random(), d=plDistrict(), W2=G.weather||{type:'acik'};
  if(r<0.3) return 'Saat '+clockStr()+', '+greet()+'. '+ST[stIdx(k)].n+' '+ST[stIdx(k)].f+' dinliyorsunuz.';
  if(r<0.55) return d+'\'den '+anyName()+' arıyor, bu şarkıyı '+pick(['eşine','annesine','çay ocağındaki arkadaşlarına','sınava hazırlanan kızına','gurbetteki oğluna'])+' gönderiyor.';
  if(r<0.75&&(W2.type==='yagmur'||W2.type==='saganak')) return 'Dışarıda yağmur var; silecekleri açın, yavaş gidin. Şarkılar bizden.';
  if(r<0.9&&floor(heat)>=2) return 'Dinleyicilerimiz '+d+' tarafında çakarlar gördüklerini söylüyor. Biz bir şey demiyoruz, siz yine de dikkatli olun.';
  return pick(DJ[k]); }
function stIdx(k){ for(var i=0;i<ST.length;i++) if(ST[i].k===k) return i; return 0; }

// --- program üreticileri: her öğe {sd, n, step(i,t), tx:[{i,s,mode}], title} ---
function genSong(k){ var seed=floor(Math.random()*1e9)+1, R=mulberry(seed), S=SONGS[k], title=pr(R,S.t), artist=pr(R,S.a), it;
  if(k==='arabesk') it=songArabesk(R); else if(k==='rap') it=songRap(R); else if(k==='halk') it=songHalk(R); else it=songPop(R);
  it.kind='song'; it.title=title; it.artist=artist; it.tx.unshift({i:0,s:'♪ '+title+' — '+artist,mode:'song'}); return it; }
function songArabesk(R){ var bpm=70+floor(R()*14), sd=60/bpm/4, spb=16, root=fq(146.83,pr(R,[0,2,-2,3])), sc=R()<0.7?SCL.hicaz:SCL.kurdi,
  prog=pr(R,[[0,3,0,1],[0,6,3,0],[0,3,6,0],[3,0,1,0]]), pA=mkPhrase(R,32,{lens:[2,2,4,4,6,8],rest:0.12,lo:0,hi:7,start:4}), pB=mkPhrase(R,32,{lens:[2,4,4,6,8],rest:0.1,lo:3,hi:10,start:7,end:4}),
  form='IIAAAABBBBAASSSSBBBBAAOO'.split(''), tx=[];
  var lyr=pick(LYR.arabesk); tx.push({i:6*spb,s:lyr,mode:'lyr'});
  return {sd:sd,spb:spb,n:form.length*spb,tx:tx,step:function(i,t){ var bar=floor(i/spb), b=i%spb, sec=form[bar], ch=chordOf(sc,prog[bar%4]);
    if(sec!=='I'&&sec!=='O'||(sec==='I'&&bar===1)){ if(b===0||b===8) I_dum(t,0.5); if(b===2||b===6||b===12) I_tek(t,0.18); if(b===10&&Math.random()<.5) I_ka(t,0.1); if(b>=13&&(bar%4===3)) I_ka(t,0.12); }
    if(sec==='O'){ if(i%spb===0&&bar===form.length-2){ I_dum(t,0.5); I_str(fq(root*2,0),t,sd*28,0.04); I_pad(ch.map(function(s){return fq(root,s);}),t,sd*28,0.02); } return; }
    if(b===0||b===8) I_bass(fq(root/2,ch[b===0?0:2]),t,sd*6,0.16);
    if(b===0) I_pad(ch.map(function(s){return fq(root,s);}),t,sd*15,sec==='I'?0.012:0.018);
    var P=sec==='B'?pB:pA, nn=P[(bar%2)*16+b];
    if(sec==='I'){ if(b%2===0) I_kanun(fq(root*2,ch[(b/2)%3]+(b>=8?12:0)),t,0.05); }
    else if(sec==='S'){ if(nn) I_pluck(fq(root*2,sdeg(sc,nn.d)+7),t,0.05,0.4); }
    else if(nn){ I_str(fq(root*2,sdeg(sc,nn.d)),t,sd*nn.l,0.035); if(nn.l>=4&&Math.random()<.3) I_kanun(fq(root*4,sdeg(sc,nn.d+1)),t,0.02); } }}; }
function songRap(R){ var bpm=84+floor(R()*10), sd=60/bpm/4, spb=16, root=fq(55,pr(R,[0,2,3,5])), sc=R()<0.6?SCL.kurdi:SCL.hicaz,
  loop=mkPhrase(R,32,{lens:[2,2,4,4,6],rest:0.2,lo:0,hi:7,start:2}), kp=pr(R,[[0,7,10],[0,3,10],[0,6,8,11],[0,10]]), bassP=pr(R,[[0,0,5,3],[0,-2,-4,-2],[0,3,0,-2]]),
  form='IIVVVVVVVVHHHHVVVVVVVVHHHHOO'.split(''), tx=[];
  var used={}; [2,6,14,18].forEach(function(bar){ var m; do{ m=pick(MC); }while(used[m]&&Object.keys(used).length<MC.length); used[m]=1; tx.push({i:bar*spb,s:'🎤 '+m,mode:'mc'}); });
  return {sd:sd,spb:spb,n:form.length*spb,tx:tx,step:function(i,t){ var bar=floor(i/spb), b=i%spb, sec=form[bar], br=bassP[floor(bar/2)%4];
    var nn=loop[(bar%2)*16+b]; if(nn) I_pluck(fq(root*4,sdeg(sc,nn.d)),t,sec==='I'||sec==='O'?0.03:0.045,0.28);
    if(sec==='I'||sec==='O'){ if(b===0&&sec==='O'&&bar===form.length-1) I_kick(t,0.5); return; }
    if(kp.indexOf(b)>=0) { I_kick(t,0.6); I_808(fq(root,br),t,sd*3,0.22); }
    if(b===4||b===12) I_snare(t,0.26); if(sec==='H'&&(b===4||b===12)) I_clap(t,0.12);
    if(b%2===0) I_hat(t,0.05+(b%4?0:0.02)); else if(Math.random()<(sec==='H'?0.35:0.15)) I_hat(t,0.03); if(b===14&&bar%4===3) I_hat(t,0.04,true);
    if(sec==='H'&&b===0) I_pad(chordOf(sc,br<0?6:0).map(function(s){return fq(root*4,s);}),t,sd*15,0.012); }}; }
function songHalk(R){ var aksak=R()<0.5, root=fq(220,pr(R,[0,-2,2])), sc=pr(R,[SCL.ussak,SCL.huseyni,SCL.rast,SCL.ussak]), tx=[], form, spb, sd;
  if(aksak){ spb=9; sd=pr(R,[0.16,0.17,0.18]); form='NNAAAAAAAABBBBBBBBAAAAAAAABBBBBBBBAAOO'.split(''); }
  else { spb=16; sd=60/(108+floor(R()*16))/4; form='NNAAAABBBBZZZZAAAABBBBZZZZOO'.split(''); }
  var pA=mkPhrase(R,spb*2,{lens:aksak?[1,1,2,2,3]:[2,2,2,4],rest:0.05,lo:0,hi:6,start:3}), pB=mkPhrase(R,spb*2,{lens:aksak?[1,2,2,3]:[2,2,4,4],rest:0.05,lo:2,hi:9,start:5,end:2});
  return {sd:sd,spb:spb,n:form.length*spb,tx:tx,step:function(i,t){ var bar=floor(i/spb), b=i%spb, sec=form[bar];
    if(sec==='N'){ if(b===0){ var dgs=bar===0?[0,1,2]:[2,1,0]; dgs.forEach(function(dg,j){ I_ney(fq(root,sdeg(sc,dg+4)),t+j*sd*spb/3,sd*spb/3+0.1,0.03); }); } return; }
    if(sec==='O'){ if(b===0&&bar===form.length-2){ I_davul(t,0.55); I_pluck(fq(root,0),t,0.06,1.2); I_pluck(fq(root/2,0),t,0.05,1.2); } return; }
    if(aksak){ if(b===0||b===4) I_davul(t,0.5); if(b===2||b===6) I_tokmak(t,0.14); if(b===7||b===8) I_tokmak(t,0.1); }
    else { if(b===0||b===8||(b===6&&Math.random()<.5)) I_davul(t,0.5); if(b===4||b===12||b===14) I_tokmak(t,0.14); }
    if(b===0){ I_pluck(fq(root/2,0),t,0.03,0.6); I_pluck(fq(root/2,7),t+0.02,0.02,0.5); }
    var P=sec==='B'?pB:pA, nn=P[(bar%2)*spb+b];
    if(sec==='Z'){ if(nn) I_zurna(fq(root*2,sdeg(sc,nn.d)),t,sd*nn.l,0.03); return; }
    if(nn){ I_pluck(fq(root,sdeg(sc,nn.d)),t,0.05,0.3); if(!aksak&&nn.l>=2) I_pluck(fq(root,sdeg(sc,nn.d)),t+sd,0.03,0.2); } }}; }
function songPop(R){ var bpm=110+floor(R()*14), sd=60/bpm/4, spb=16, root=fq(110,pr(R,[0,2,3,5,-2])), maj=R()<0.3, sc=maj?SCL.major:SCL.minor, mel=maj?SCL.major:SCL.nihavend,
  prog=pr(R,maj?[[0,4,5,3],[0,5,3,4]]:[[0,5,2,6],[0,3,4,0],[0,5,3,4],[0,6,5,4]]), four=R()<0.5,
  pV=mkPhrase(R,32,{lens:[2,2,3,4],rest:0.25,lo:0,hi:6,start:2}), pC=mkPhrase(R,32,{lens:[1,2,2,3,4],rest:0.12,lo:3,hi:10,start:7,end:7}),
  form='IIVVVVVVVVCCCCCCCCVVVVVVVVCCCCCCCCOO'.split(''), tx=[];
  if(!maj) tx.push({i:10*spb,s:pick(LYR.pop),mode:'lyr'});
  return {sd:sd,spb:spb,n:form.length*spb,tx:tx,step:function(i,t){ var bar=floor(i/spb), b=i%spb, sec=form[bar], ch=chordOf(sc,prog[bar%4]);
    if(sec==='O'){ if(b===0&&bar===form.length-2){ I_kick(t,0.5); I_pad(ch.map(function(s){return fq(root*2,s);}),t,sd*28,0.02); } return; }
    if(four){ if(b%4===0) I_kick(t,0.55); } else if(b===0||b===6||b===8||b===10) I_kick(t,0.55);
    if(sec!=='I'){ if(b===4||b===12) I_clap(t,0.16); if(b%4===2) I_hat(t,0.05,b===14&&sec==='C'); if(bar%4===3&&b>=13) I_tek(t,0.14); if(b===8&&!four) I_dum(t,0.25); }
    if(b%2===0) I_bass(fq(root/2,ch[0]+(b%4?12:0)),t,sd*1.6,0.13,'sawtooth');
    if(sec==='C'&&b%4===2) I_pad(ch.map(function(s){return fq(root*2,s);}),t,sd*1.2,0.014); else if(b===0) I_pad(ch.map(function(s){return fq(root*2,s);}),t,sd*15,0.01);
    var P=sec==='C'?pC:pV, nn=P[(bar%2)*16+b]; if(nn&&sec!=='I') (sec==='C'?I_synth:I_kanun)(fq(root*4,sdeg(mel,nn.d)),t,sec==='C'?sd*nn.l:0.04,sec==='C'?0.022:0.05); }}; }
function jingle(k,t){ if(G.SB&&SB.play('jingle_'+(k==='cay'?'cay':k),A.rIn,0.55,1,max(0,t-now()))) return;
  if(k==='arabesk'){ [0,1,4,5,7].forEach(function(s,i){ I_str(fq(293.66,s),t+i*0.12,0.18,0.035); }); I_str(fq(293.66,12),t+0.62,0.8,0.04); I_dum(t+0.62,0.5); }
  else if(k==='rap'){ for(var i=0;i<4;i++) nz(t+i*0.09,0.08,0.12,'bandpass',800+i*600,3,A.rIn,{f2:300}); I_kick(t+0.4,0.6); I_snare(t+0.62,0.3); I_808(55,t+0.4,0.6,0.25); }
  else if(k==='halk'){ [0,3,5,7,5,3,0].forEach(function(s,i){ I_pluck(fq(220,s),t+i*0.09,0.05,0.25); }); I_davul(t+0.65,0.6); }
  else if(k==='pop'){ [0,4,7,12,16].forEach(function(s,i){ I_synth(fq(440,s),t+i*0.08,0.1,0.025); }); I_clap(t+0.45,0.18); I_kick(t+0.45,0.5); }
  else if(k==='cay'){ [2637,3136,2637,3520].forEach(function(f,i){ I_bell(f,t+i*0.16,0.03); }); I_pad([fq(196,0),fq(196,4),fq(196,7)],t,1.4,0.012); } }
function genBreak(st){ var sd=0.125, l1=djDynamic(st.k), l2=Math.random()<0.45?(Math.random()<0.5?trafficLine():weatherLine()):null, tx=[{i:10,s:l1,mode:'dj'}];
  if(l2) tx.push({i:52,s:l2,mode:'dj'}); var n=l2?96:60;
  return {kind:'break',sd:sd,n:n,tx:tx,step:function(i,t){ if(i===0) jingle(st.k,t); if(i%32===8) I_pad([fq(146.83,0),fq(146.83,7),fq(146.83,12)],t,3.8,0.008); }}; }
function genTalk(st){ st.seg=((st.seg||0)+1)%6; var L=[], seg=st.seg;
  if(seg===1||seg===4){ var ni=newsItems(); L.push('HABERLER — Saat '+clockStr()+'. Çay FM haber merkezi.'); for(var i=0;i<min(3,ni.length);i++) L.push(ni[i]); if(ni.length<2) L.push(pick(['EKONOMİ: Çay ocağı fiyatları bu ay sabit kaldı; simit 15 lira.','BELEDİYE: Eski Çarşı\'daki kaldırım çalışması bir ay daha uzatıldı.','ULAŞIM: Yeni dolmuş durağı için imza toplanıyor.','KÜLTÜR: Hafta sonu Sahil Mahallesi\'nde balık festivali yapılacak.'])); L.push(weatherLine()); }
  else if(seg===2) { L.push(trafficLine()); L.push(pick(ADS)); L.push(pick(ADS)); }
  else if(seg===3) { L.push(pick(CALLS)); L.push(pick(CALLS)); }
  else if(seg===5) { L.push(pick(CHAT)); L.push(pick(ADS)); }
  else { L.push('Çay FM 98.7 — '+greet()+'. Saat '+clockStr()+'.'); L.push(weatherLine()); }
  var sd=0.25, per=24, tx=L.map(function(s,j){ return {i:8+j*per,s:s,mode:'talk'}; }), n=8+L.length*per+8, news=(seg===1||seg===4), ad=/^REKLAM/;
  return {kind:'talk',sd:sd,n:n,tx:tx,step:function(i,t){ if(G.SB&&SB.ok){ if(i===0) SB.play(news?'jingle_haber':'jingle_cay',A.rIn,0.55,1,max(0,t-now())); var x0=(i-8)/per; if(x0>=0&&x0===floor(x0)&&L[x0]&&ad.test(L[x0])) SB.play('jingle_reklam',A.rIn,0.5,1,max(0,t-now())); return; } if(i===0) jingle('cay',t); if(i%16===0&&i>0&&!news) I_pad([fq(220,0),fq(220,3),fq(220,7)].map(function(f){return f*(i%32?1:0.89);}),t,3.8,0.006);
    if(news&&i%8===0&&i>0) note('sine',110,t,{a:0.01,r:0.4,v:0.012,dst:A.rIn});
    var x=(i-8)/per; if(x>=0&&x===floor(x)&&L[x]&&ad.test(L[x])) [523,659,784,1047].forEach(function(f,q){ I_bell(f,t+q*0.1,0.02); }); }}; }
function telsizLine(){ var d=plDistrict(), hs=floor(heat), u=pick(['34','12','7','21','Kartal 3','Martı 1']);
  if(hs>=3) return pick(['Merkez, '+u+' Ekip: şüpheli '+d+' yönünde, '+plVehDesc()+'! Destek istiyoruz!','Tüm ekiplere: '+d+' çıkışları kapatılsın. Şüpheli silahlı olabilir.','Hava ekibi: şüpheliyi görüyoruz, '+d+' üzerinde. Yer ekipleri yaklaşsın.']);
  if(hs>=1) return pick([u+' Ekip, Merkez: '+d+' civarında ihbar var, '+plVehDesc()+'. Kontrol edin.','Merkez: Şüpheli en son '+d+' tarafında görüldü. Dikkatli olun.',u+' Ekip: Anlaşıldı Merkez, '+d+' istikametine gidiyoruz.']);
  return pick(['Merkez\'den '+u+' Ekip\'e: Çay ocağında iki kişinin tavla tartışması var, bir bakar mısınız?',u+' Ekip: Sahil yolunda yolu kapatan çift park var, çekici istiyoruz.','Merkez: Eski Çarşı\'da kayıp bir çocuk bulundu, ailesi karakola geliyor.',u+' Ekip: Rutin devriye, '+d+' sakin. Merkez, simitçi kapanmadan mola veriyoruz.','Merkez: Düğün konvoyunda havaya ateş ihbarı. En yakın ekip gitsin.','Tüm ekiplere: Kırmızı ışık ihlallerine dikkat, kamera sistemi arızalı.']); }
function genTelsiz(st){ var L=[telsizLine()]; if(Math.random()<0.6) L.push(telsizLine()); var sd=0.25, per=26;
  return {kind:'talk',sd:sd,n:12+L.length*per,tx:L.map(function(s,j){ return {i:4+j*per,s:'📡 '+s,mode:'radio'}; }),step:function(i,t){ var x=(i-4)/per;
    if(G.SB&&SB.ok){ if(x>=0&&x===floor(x)&&x<L.length) SB.play('telsiz_bip',A.rIn,0.5,1,max(0,t-now())); if(i%per===4+20) SB.play('telsiz_bip',A.rIn,0.35,1.2,max(0,t-now())); return; }
    if(x>=0&&x===floor(x)&&x<L.length){ I_static(t,0.12,0.05); } if(i%per===4+20) { I_static(t,0.06,0.04); note('sine',1000,t+0.07,{a:0.002,h:0.06,r:0.02,v:0.02,dst:A.rIn}); } if(i%4===0) nz(t,0.25,0.004,'bandpass',2500,0.4,A.rIn); }}; }
function gapItem(sec){ return {kind:'gap',sd:0.5,n:Math.round(sec/0.5),tx:[],step:function(){}}; }
function nextItem(st){ st.cnt++;
  if(st.k==='cay'&&G.SB&&SB.ok&&SB.list('cay').length) return (st.cnt%2===0)?gapItem(rnd(45,80)):genTalk(st);
  if(st.k==='cay') return (st.cnt%4===0)?genCayMusic():genTalk(st);
  if(st.k==='telsiz') return genTelsiz(st);
  if(st.lastWasSong&&G.__radioForce!==st.k){ st.lastWasSong=false; return genBreak(st); } st.lastWasSong=true; return genSong(st.k); }
function genCayMusic(){ var it=genSong(pick(['arabesk','pop'])); it.n=min(it.n,16*12); it.tx=[{i:0,s:'Çay FM\'de kısa bir müzik arası: '+it.title+' — '+it.artist,mode:'song'}]; return it; }
// --- zamanlayıcı (istasyonlar ayar dışındayken de "yayında" kalır) ---
var cur=0, lastTuned=-1, RQ=[], djShow=null, banner={t:-99,st:0}, radioUntil=0;
function stAdvance(st,t){ if(!st.item){ st.item=nextItem(st); var k=st.item.kind==='song'?Math.random()*0.7:0; st.t0=t-k*st.item.n*st.item.sd; }
  var guard=0; while(t>st.t0+st.item.n*st.item.sd&&guard++<50){ st.t0+=st.item.n*st.item.sd; st.item=nextItem(st); } }
/* ---- gerçek müzik çalar: istasyon başına telifsiz (CC0) parça listesi, "canlı yayın" gibi ayar dışındayken de ilerler ---- */
var MP2={T:null,st:null,it:null,ci:-1,tm:null};
function plList(k){ return (G.SB&&SB.ok)?SB.list(k):[]; }
function mpEnsure(){ if(!MP2.T&&G.SB&&SB.ac){ MP2.T=SB.track(A.rIn); if(MP2.T){ MP2.T.el.addEventListener('ended',function(){ mpNext(); }); MP2.T.el.addEventListener('error',function(){ clearTimeout(MP2.tm); MP2.tm=setTimeout(mpNext,2000); }); } } return MP2.T; }
function mpTune(st,ci,t){ var T=mpEnsure(), L=plList(st.k); if(!T||!L.length) return false;
  if(st.ti==null||st.ti>=L.length){ st.ti=floor(Math.random()*L.length); st.ts=t-Math.random()*L[st.ti].d*0.7; }
  var g=0; while(t-st.ts>L[st.ti].d&&g++<80){ st.ts+=L[st.ti].d+2.5; st.ti=(st.ti+1)%L.length; }
  MP2.st=st; MP2.ci=ci; mpLoad(L[st.ti],max(0,t-st.ts),ci); return true; }
function mpLoad(it,off,ci){ var T=MP2.T, el=T.el, t=now(); clearTimeout(MP2.tm); MP2.it=it; T.g.gain.cancelScheduledValues(t); T.g.gain.setValueAtTime(0,t);
  var url='ses/muzik/'+it.f; if(el.getAttribute('src')!==url){ el.src=url; }
  var go=function(){ if(MP2.it!==it) return; try{ if(off>1&&off<it.d-4) el.currentTime=off; }catch(e){} var p=el.play(); if(p&&p.catch) p.catch(function(){}); T.g.gain.setTargetAtTime(1,now(),0.3); };
  if(el.readyState>=1) go(); else el.addEventListener('loadedmetadata',go,{once:true});
  var s='♪ '+it.t+' — '+it.a; RQ.push({t:now()+0.5,s:s,mode:'song',st:ci}); if(G.__radioForce) G.__radioNow=s; }
function mpNext(){ var st=MP2.st; if(!st) return; var L=plList(st.k); if(!L.length) return; st.ti=(st.ti+1)%L.length; st.ts=now()+2.5; var ci=MP2.ci;
  if(st.k!=='cay'){ RQ.push({t:now()+0.3,s:djDynamic(st.k),mode:'dj',st:ci}); jingle(st.k,now()+0.1); }
  clearTimeout(MP2.tm); MP2.tm=setTimeout(function(){ if(MP2.st===st&&lastTuned===ci) mpLoad(L[st.ti],0,ci); },2500); }
function mpStop(){ var T=MP2.T; MP2.st=null; MP2.it=null; clearTimeout(MP2.tm); if(!T) return; try{ T.g.gain.setTargetAtTime(0,now(),0.15); setTimeout(function(){ if(!MP2.st) T.el.pause(); },600); }catch(e){} }
G.__mp2=MP2;
function radioTick(){
  if(!A) return; var fk=G.__radioForce, ci=fk?stIdx(fk):cur; var t=now(), st=ST[ci], inCar=(!!pl.veh||!!fk)&&G.started&&!pl.dead, want=(inCar&&ci!==0&&!G.muted)?(paused?0.35:1):0;
  A.rFade.gain.setTargetAtTime(want,t,want>0?0.3:0.6);
  if(want>0) radioUntil=t+2.5; if(t>radioUntil||ci===0){ if(MP2.st) mpStop(); if(telL){ SB.stop(telL,0.2); telL=null; } lastTuned=-1; return; }
  /* polis telsizi: gerçek cızırtı döngüsü */
  if(st.k==='telsiz'&&G.SB&&SB.ok){ if(!telL&&SB.has('l_telsiz')) telL=SB.loop('l_telsiz',A.rIn,0.5); } else if(telL){ SB.stop(telL,0.2); telL=null; }
  var real=st.k!=='telsiz'&&plList(st.k).length>0;
  if(real&&st.k!=='cay'){ if(lastTuned!==ci){ lastTuned=ci; RQ=[]; if(!mpTune(st,ci,t)) lastTuned=-1; } return; }
  if(real&&st.k==='cay'&&(lastTuned!==ci||!MP2.st)) mpTune(st,ci,t);
  if(!real&&MP2.st) mpStop();
  if(lastTuned!==ci){ stAdvance(st,t); st.ni=Math.ceil((t+0.08-st.t0)/st.item.sd); lastTuned=ci; RQ=[];
    if(st.item.kind==='song') RQ.push({t:t+0.6,s:'♪ '+st.item.title+' — '+st.item.artist,mode:'song',st:ci}); }
  var guard=0;
  while(guard++<64){ var it=st.item; if(st.ni>=it.n){ st.t0+=it.n*it.sd; st.item=nextItem(st); st.ni=0; continue; }
    var tt=st.t0+st.ni*it.sd; if(tt>t+0.32) break; if(tt>=t-0.02){ try{ it.step(st.ni,tt); }catch(e){ G.__radioErr=(G.__radioErr||0)+1; G.__radioErrMsg=String(e&&e.stack||e); }
      for(var j=0;j<it.tx.length;j++) if(it.tx[j].i===st.ni){ var X=it.tx[j]; RQ.push({t:tt,s:X.s,mode:X.mode,st:ci});
        if(X.mode==='dj'||X.mode==='talk') blips(tt,X.s,X.mode==='dj'?pick([140,165,220]):(st.seg%2?150:210),'dj'); else if(X.mode==='mc') blips(tt,X.s.slice(0,60),130,'mc'); else if(X.mode==='radio') blips(tt+0.12,X.s,170,'radio'); } }
    st.ni++; }
}
function vehDefaultStation(v){ var r=Math.random();
  if(v.type==='polis') return stIdx('telsiz'); if(v.type==='taksi'||v.type==='dolmus') return r<0.6?stIdx('arabesk'):r<0.8?stIdx('cay'):stIdx('halk');
  if(v.type==='otobus') return r<0.5?stIdx('cay'):stIdx('pop'); if(v.type==='spor'||v.type==='motor') return r<0.55?stIdx('rap'):stIdx('pop');
  if(v.type==='kamyonet') return r<0.5?stIdx('halk'):stIdx('arabesk'); return 1+floor(r*5); }
var _lastVeh=null;
function radioCarCheck(){ var v=pl.veh; if(v===_lastVeh) return; _lastVeh=v; if(!v) return;
  if(v.radioSt===undefined) v.radioSt=AS.auto?vehDefaultStation(v):0; if(ST[v.radioSt]&&ST[v.radioSt].police&&v.type!=='polis') v.radioSt=1;
  cur=v.radioSt; lastTuned=-1; if(cur){ banner={t:time,st:cur}; } }
function radioSet(i){ cur=i; if(pl.veh) pl.veh.radioSt=i; lastTuned=-1; RQ=[]; djShow=null; banner={t:time,st:i};
  if(A){ if(!(G.SB&&SB.play('ui_tus',A.music,0.4))) nz(now(),0.16,0.06,'bandpass',2200,0.6,A.music); } }
function radioNext(dir){ G.initAudio(); dir=dir||1; var n=ST.length, i=cur; for(var k=0;k<n;k++){ i=(i+dir+n)%n; if(!ST[i].police||(pl.veh&&pl.veh.type==='polis')) break; } radioSet(i); }
G.radioNext=radioNext;
// ritim oyunları için: zorlanan/çalan istasyonun vuruş ızgarası {now,t0,beat} (ses yoksa null)
G.radioBeat=function(){ if(!A) return null; if(MP2.st&&MP2.it&&MP2.T&&!MP2.T.el.paused){ var b=60/(MP2.it.bpm||100), et=MP2.T.el.currentTime||0; return {now:now(),t0:now()-et,beat:b,title:MP2.it.t,artist:MP2.it.a}; } var fk=G.__radioForce, st=ST[fk?stIdx(fk):cur]; if(!st||!st.item||st.item.kind!=='song') return null; var it=st.item; return {now:now(),t0:st.t0,beat:it.spb===9?it.sd*2:it.sd*4,title:it.title,artist:it.artist}; };
var RSFX={cheer:'tezahurat',card:'kart',chip:'fis',dice:'zar',tick:'ui_tik',win:'kazandin',lose:'kaybettin',door:'kapi'};
G.radioSfx=function(kind){ if(!A||G.muted) return; var t=now(); if(RSFX[kind]&&SD(RSFX[kind],kind==='tick'?0.35:0.5,kind==='card'||kind==='chip'?1+rnd(-0.06,0.06):1)) return; if(kind==='cheer'){ nz(t,1.2,0.12,'bandpass',1100,0.6,A.sfx,{a:0.15}); for(var i=0;i<4;i++) note('square',rnd(700,1100),t+rnd(0,0.6),{a:0.01,h:0.12,r:0.1,v:0.012,f2:rnd(900,1400),dst:A.sfx}); }
  else if(kind==='card'){ nz(t,0.04,0.12,'highpass',2500,0.7,A.sfx); } else if(kind==='chip'){ note('triangle',rnd(2200,2600),t,{a:0.001,r:0.06,v:0.05,dst:A.sfx}); note('triangle',rnd(1800,2100),t+0.04,{a:0.001,r:0.05,v:0.04,dst:A.sfx}); }
  else if(kind==='dice'){ for(var j=0;j<5;j++) nz(t+j*0.05+rnd(0,0.02),0.03,0.15,'bandpass',rnd(1500,2600),2,A.sfx); }
  else if(kind==='tick'){ note('square',1800,t,{a:0.001,r:0.02,v:0.02,dst:A.sfx}); } else if(kind==='win'){ [784,988,1175,1568].forEach(function(f,i){ note('triangle',f,t+i*0.09,{a:0.003,r:0.25,v:0.05,dst:A.sfx}); }); }
  else if(kind==='lose'){ note('triangle',330,t,{a:0.005,r:0.3,v:0.05,f2:220,dst:A.sfx}); } else if(kind==='door'){ nz(t,0.25,0.15,'lowpass',500,1,A.sfx,{brown:true}); note('sine',120,t,{a:0.005,r:0.2,v:0.1,f2:70,dst:A.sfx}); } };
function radioBtn(){ return {x:W-insR-34,y:126,r:22}; }
uiTaps.splice(1,0,function(x,y){ if(!G.started||!pl.veh||G.menuUI||G.civilOpen||G.dlg||G.wheelOpen) return false; var b=radioBtn(); if(dist(x,y,b.x,b.y)<b.r*1.4){ radioNext(1); return true; } return false; });
window.addEventListener('keydown',function(e){ if(G.started&&pl.veh&&!G.menuUI&&(e.key==='r'||e.key==='R')) radioNext(e.shiftKey?-1:1); });

// ---------------- güncelleme kancası ----------------
updHooks.push(function(dt){
  if(!A&&G.actx) auSetup(); if(!A) return;
  radioCarCheck();
  try{ engUpdate(); sirUpdate(dt); ambUpdate(dt); heliUpdate();
    if(!pl.veh&&!pl.dead&&pl._moving&&!G.muted&&!paused){ var si=floor((pl.walk||0)/PI); if(si!==_stepI){ _stepI=si; footstep(); } }
  }catch(e){ if(!G.__auErr){ G.__auErr=String(e&&e.stack||e); console.warn('audio upd',e); } }
  if(A&&RQ.length){ var t=now(); while(RQ.length&&RQ[0].t<=t){ var q=RQ.shift(); if(q.st===cur||G.__radioForce){ if(G.__radioForce){ if(q.mode==='song') G.__radioNow=q.s; } else if(q.mode==='song'){ banner.song=q.s; if(time-banner.t>4) banner={t:time,st:cur,song:q.s,small:true}; } else djShow={s:q.s,until:time+(q.mode==='talk'?5.6:q.mode==='mc'?6:5.2),mode:q.mode}; } } }
});

// ---------------- el çizimi istasyon logoları (gorsel/radyo.png) + telefon Radyo uygulaması ----------------
var LOGO={off:'c_sessiz',arabesk:'r_nostalji',rap:'r_pop',halk:'r_turku',pop:'r_deniz',cay:'r_haber',telsiz:'c_anten'};
G.radyoUyg=function(R,y0,rows){ var L=[], S=ST[cur];
  L.push({t:cur?S.n+'  '+S.f:'Radyo kapalı',d:cur?(S.tag||''):(pl.veh?'Bir istasyon seç.':'Araca binince çalar. İstasyonu şimdiden seçebilirsin.'),h:72,ic:['radyo',LOGO[S.k]||'c_anten'],icw:60,col:'rgba(138,90,58,.14)'});
  L.push({h:52,col:'transparent',t:'',draw:function(b){ var n=['c_geri','c_duraklat','c_ileri','c_sessiz'], w=b.h-6; n.forEach(function(k,i){ VARLIK.sigdir(ctx,'radyo',k===('c_duraklat')&&!cur?'c_oynat':k,b.x+b.w/2+(i-2)*(w+14)+7,b.y+3,w,w); }); },
    fn:function(){ var p=PHX.PH, x=(G.__lastTapX||0); radioNext(1); }});
  ST.forEach(function(st,i){ if(!i||(st.police&&!(pl.veh&&pl.veh.type==='polis'))) return; L.push({t:st.n,d:st.f+' · '+(st.tag||''),right:i===cur?'♪':'',rc:st.col,h:60,ic:['radyo',LOGO[st.k]],icw:50,col:i===cur?'rgba(138,90,58,.18)':undefined,fn:function(){ G.initAudio&&initAudio(); radioSet(i); }}); });
  L.push({t:'Radyoyu kapat',ic:['radyo','c_sessiz'],icw:30,fn:function(){ radioSet(0); }});
  rows(R,L,y0,52); };
// ---------------- HUD ----------------
hudHooks.push(function(){
  if(!G.started||!pl.veh||G.menuUI||G.civilOpen) return; var b=radioBtn(), S=ST[cur];
  if(G.VARLIK&&VARLIK.hazir('radyo')){ ctx.save(); if(!cur) ctx.globalAlpha=0.6; VARLIK.sigdir(ctx,'radyo',LOGO[S.k]||'c_anten',b.x-b.r,b.y-b.r,b.r*2,b.r*2); ctx.restore(); }
  else { ctx.fillStyle='rgba(18,24,38,.75)'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,TAU); ctx.fill(); }
  ctx.font='bold 9px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=cur?S.col:'#aaa'; ctx.fillText(cur?S.f:'KAPALI',b.x,b.y+b.r+8);
  var y0=b.y-22, xr=b.x-b.r-10, age=time-banner.t; // radyo düğmesinin solunda, üst-orta bildirim şeridinden uzak
  // büyük istasyon bandı (değiştirince / araca binince)
  if(age<3.2&&!banner.small){ var a=clamp(min(age*5,(3.2-age)*2.5),0,1), B=ST[banner.st], w=min(W*0.5,300), x=xr-w;
    ctx.globalAlpha=a; if(PX&&PX.panel&&G.VARLIK&&VARLIK.hazir('ui')){ PX.panel(x,y0-4,w,52); VARLIK.sigdir(ctx,'radyo',LOGO[B.k]||'c_anten',x+8,y0+4,36,36); x+=22; w-=22; } else { ctx.fillStyle='rgba(12,14,24,.82)'; rr(ctx,x,y0,w,44,12); ctx.fill(); ctx.fillStyle=B.col; rr(ctx,x,y0,6,44,3); ctx.fill(); }
    ctx.textAlign='center'; ctx.fillStyle=B.col; ctx.font='800 16px system-ui,sans-serif'; ctx.fillText(B.n+(B.f?'  '+B.f:''),x+w/2+3,y0+15);
    ctx.fillStyle='#e9eef5'; ctx.font='11px system-ui,sans-serif'; var sub=banner.st?(banner.song||B.tag||''):'Radyoyu açmak için 📻 düğmesine dokun'; ctx.fillText(sub.length>46?sub.slice(0,44)+'…':sub,x+w/2+3,y0+33); ctx.globalAlpha=1; return; }
  if(!cur) return;
  // küçük şerit: şarkı adı ya da DJ/haber satırı
  var s=null, col=S.col; if(djShow&&time<djShow.until) s=djShow.s; else if(banner.small&&age<4.5&&banner.song) s=banner.song; if(!s) return;
  s=S.n+'  ·  '+s; ctx.font='12px system-ui,sans-serif'; var tw=ctx.measureText(s).width, w2=min(W*0.5,tw+28), x2=xr-w2; y0+=11;
  ctx.fillStyle='rgba(14,12,26,.78)'; rr(ctx,x2,y0,w2,22,11); ctx.fill(); ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x2+11,y0+11,3.5,0,TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(x2+18,y0,w2-26,22); ctx.clip(); ctx.fillStyle='#f3ecff'; ctx.textAlign='left'; ctx.textBaseline='middle';
  var avail=w2-30, off=tw>avail?((time*45)%(tw+50)):0; ctx.fillText(s,x2+20-off,y0+11.5); if(off) ctx.fillText(s,x2+20-off+tw+50,y0+11.5); ctx.restore();
});

// ---------------- ayar menüsü ----------------
function bar(v){ var n=Math.round(v*5); return '■'.repeat(n)+'□'.repeat(5-n)+' '+Math.round(v*100)+'%'; }
function cyc(v){ v=Math.round(v*5)/5+0.2; return v>1.001?0:Math.round(v*10)/10; }
function audioMenu(){ if(G.openSesPanel){ openSesPanel(); return; } if(!G.openMenu) return;
  openMenu({title:'Ses & Radyo',sub:'Ayarlar otomatik kaydedilir',col:'#ff9ff3',rebuild:audioMenu,items:[
    {t:'Ana ses: '+bar(AS.master),d:'Tüm sesler',fn:function(){ AS.master=cyc(AS.master); asSave(); auVol(); }},
    {t:'Müzik / Radyo: '+bar(AS.music),d:'Araç radyosu',fn:function(){ AS.music=cyc(AS.music); asSave(); auVol(); }},
    {t:'Efektler: '+bar(AS.sfx),d:'Motor, korna, silah, ortam',fn:function(){ AS.sfx=cyc(AS.sfx); asSave(); auVol(); }},
    {t:'Ortam sesleri: '+(AS.amb?'Açık':'Kapalı'),d:'Kuşlar, martılar, yağmur, ezan, trafik uğultusu (kapatmak pil tasarrufu sağlar)',fn:function(){ AS.amb=!AS.amb; asSave(); auVol(); }},
    {t:'Radyo: '+ST[cur].n+(ST[cur].f?' '+ST[cur].f:''),d:'Araçtayken çalar · 📻 düğmesi / R',fn:function(){ radioNext(1); }},
    {t:'Araca binince radyo: '+(AS.auto?'Açık':'Kapalı'),fn:function(){ AS.auto=!AS.auto; asSave(); }},
    {t:'‹ Geri',closeAfter:true,fn:function(){ if(G.settingsMenu) setTimeout(settingsMenu,0); }}]}); }
G.radioMenuItem=function(){ return {t:'Ses & Radyo',d:'Ana '+Math.round(AS.master*100)+'% · Müzik '+Math.round(AS.music*100)+'% · Efekt '+Math.round(AS.sfx*100)+'%',closeAfter:true,fn:function(){ setTimeout(audioMenu,0); }}; };
G.audioMenu=audioMenu;
// --- görünür kaydırıcılı ses paneli ---
var SP=null;
G.openSesPanel=function(){ SP={drag:null}; if(G.menuUI) G.menuUI=null; };
function spLayout(){ var w=min(W-30,520), h=min(H-30,300), x=W/2-w/2, y=H/2-h/2; var rows=[['master','Ana ses','🔊'],['music','Radyo / müzik','📻'],['eng','Motor sesi','🚗'],['sfx','Efektler','💥']];
  return {x:x,y:y,w:w,h:h,rows:rows.map(function(r,i){ return {k:r[0],n:r[1],ic:r[2],x:x+150,y:y+62+i*44,w:w-210}; }),close:{x:x+w-44,y:y+10,w:34,h:30},st:{x:x+18,y:y+h-46,w:(w-36)/2-6,h:34},amb:{x:x+w/2+6,y:y+h-46,w:(w-36)/2-6,h:34}}; }
(G.topHudHooks=G.topHudHooks||[]).push(function(){ if(!SP) return; ctx.setTransform(RS,0,0,RS,0,0); var L=spLayout(); ctx.save(); ctx.fillStyle='rgba(0,0,0,.55)'; ctx.fillRect(0,0,W,H);
  var g=ctx.createLinearGradient(0,L.y,0,L.y+L.h); g.addColorStop(0,'rgba(34,30,58,.98)'); g.addColorStop(1,'rgba(16,14,30,.98)'); ctx.fillStyle=g; rr(ctx,L.x,L.y,L.w,L.h,18); ctx.fill(); ctx.strokeStyle='rgba(255,159,243,.6)'; ctx.lineWidth=1.5; rr(ctx,L.x,L.y,L.w,L.h,18); ctx.stroke();
  txt('Ses & Radyo',L.x+20,L.y+26,17,'#ff9ff3','left'); ctx.fillStyle='#3a3f55'; rr(ctx,L.close.x,L.close.y,L.close.w,L.close.h,9); ctx.fill(); txt('✕',L.close.x+17,L.close.y+15,15,'#fff','center');
  L.rows.forEach(function(r){ var v=AS[r.k]; txt(r.ic+' '+r.n,L.x+20,r.y,13,'#e8ecf5','left',false);
    ctx.fillStyle='rgba(255,255,255,.12)'; rr(ctx,r.x,r.y-4,r.w,8,4); ctx.fill(); var gg=ctx.createLinearGradient(r.x,0,r.x+r.w,0); gg.addColorStop(0,'#7f5af0'); gg.addColorStop(1,'#ff9ff3'); ctx.fillStyle=gg; rr(ctx,r.x,r.y-4,max(8,r.w*v),8,4); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(r.x+r.w*v,r.y,11,0,TAU); ctx.fill(); ctx.fillStyle='#7f5af0'; ctx.beginPath(); ctx.arc(r.x+r.w*v,r.y,4,0,TAU); ctx.fill();
    txt(Math.round(v*100)+'%',r.x+r.w+30,r.y,12,'#cfd6e6','center',false); });
  [['st','📻 '+ST[cur].n+(ST[cur].f?' '+ST[cur].f:''),'#2c3350'],['amb','🌿 Ortam: '+(AS.amb?'Açık':'Kapalı'),'#2c3350']].forEach(function(b){ var R=L[b[0]]; ctx.fillStyle=b[2]; rr(ctx,R.x,R.y,R.w,R.h,10); ctx.fill(); txt(b[1],R.x+R.w/2,R.y+R.h/2,12,'#fff','center',false); });
  ctx.restore(); });
function spSet(x,y){ var L=spLayout(); for(var i=0;i<L.rows.length;i++){ var r=L.rows[i]; if(abs(y-r.y)<20&&x>r.x-16&&x<r.x+r.w+16){ AS[r.k]=Math.round(clamp((x-r.x)/r.w,0,1)*20)/20; auVol(); asSave(); return true; } } return false; }
function hit(R,x,y){ return x>=R.x&&x<=R.x+R.w&&y>=R.y&&y<=R.y+R.h; }
uiTaps.unshift(function(x,y){ if(!SP) return false; var L=spLayout(); if(hit(L.close,x,y)||x<L.x||x>L.x+L.w||y<L.y||y>L.y+L.h){ SP=null; return true; } if(hit(L.st,x,y)){ radioNext(1); return true; } if(hit(L.amb,x,y)){ AS.amb=!AS.amb; asSave(); auVol(); return true; } if(spSet(x,y)) SP.drag=true; return true; });
function spMove(cx,cy){ if(!SP||!SP.drag) return; var p=G.scr2g?scr2g(cx,cy):{x:cx,y:cy}; spSet(p.x,p.y); }
document.addEventListener('touchmove',function(e){ if(SP&&SP.drag){ var t=e.changedTouches[0]; spMove(t.clientX,t.clientY); } },{passive:true});
document.addEventListener('touchend',function(){ if(SP) SP.drag=null; },{passive:true});
document.addEventListener('mousemove',function(e){ if(SP&&SP.drag&&e.buttons) spMove(e.clientX,e.clientY); }); document.addEventListener('mouseup',function(){ if(SP) SP.drag=null; });
window.addEventListener('keydown',function(e){ if(SP&&e.key==='Escape') SP=null; });
G.sesPanelOpen=function(){ return !!SP; };
// test kancası
G.__radio={ST:ST,get cur(){ return cur; },set:radioSet,next:radioNext,AS:AS,get A(){ return A; },gen:function(k){ return k==='cay'?genTalk(ST[5]):k==='telsiz'?genTelsiz(ST[6]):genSong(k); },news:newsItems,ezan:function(){ if(A) ezanStart(); },get djShow(){ return djShow; },get eng(){ return eng; },get amb(){ return amb; },get sir(){ return sir; },get heliL(){ return heliL; }};
})();

