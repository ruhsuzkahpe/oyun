// ===== muzik.js — Yeditepe'nin kendi müziği (telifsiz, tarayıcıda üretilir) =====
// 1) ŞEHİR MÜZİĞİ: yürürken/arka planda sakin lo-fi. Saate, havaya ve semte göre ruh hâli değişir:
//    Sabah (parlak, akustik), Gündüz (lo-fi caz), Akşam (sıcak, gün batımı), Gece (yavaş, hicaz/ney rengi), Yağmur (piyano + yağmur), Kar (çan + yumuşak pad).
//    Her parça tohumla üretilir: akor yürüyüşü (maj7/m9/13), Rhodes benzeri elektrik piyano, yuvarlak bas, fırça davul, plak cızırtısı, ara sıra ney/kanun melodisi.
// 2) KONSER: konser alanına yaklaşınca sahnenin müziği (trap / emo-rap / arabesk-pop) mesafeye göre yükselir.
// 3) MP3 OYNATICI: ses/muzik/liste.json varsa (["parca1.mp3",...]) telifsiz kendi şarkılarını da çalar, üretilen müzikle sırayla.
// Araç radyosu açıkken, iç mekân müziği çalarken ve diyalog/yakın sahnelerde kendiliğinden kısılır. Ayar: 'ys_muzik'.
(function(){ var G=window, KEY='ys_muzik';
var MS={on:true,vol:0.55,mp3:true}; try{ var o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o) for(var k in o) MS[k]=o[k]; }catch(e){}
function msSave(){ try{ localStorage.setItem(KEY,JSON.stringify(MS)); }catch(e){} }
G.MUZIK=MS;
var C=null; // ses grafiği
function AU(){ var R=G.__radio; return R&&R.A; }
function mul(seed){ var a=seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function fq(root,s){ return root*Math.pow(2,s/12); }
function setup(){ var A=AU(); if(C||!A||!A.ac) return !!C; var ac=A.ac; C={ac:ac};
  C.out=ac.createGain(); C.out.gain.value=0; C.out.connect(A.music);
  C.lp=ac.createBiquadFilter(); C.lp.type='lowpass'; C.lp.frequency.value=3200; C.lp.Q.value=0.5; C.lp.connect(C.out);
  C.inp=ac.createGain(); C.inp.gain.value=1; C.inp.connect(C.lp);
  // oda yankısı
  /* hafif yankı: 2.8 sn'lik evrişim yerine iki gecikmeli geri besleme (telefonda ses işlemcisini yormaz, cızırtı yapmaz) */
  try{ C.rev=ac.createGain(); var d1=ac.createDelay(1), d2=ac.createDelay(1), lp=ac.createBiquadFilter(), fb1=ac.createGain(), fb2=ac.createGain(), wet=ac.createGain(); d1.delayTime.value=0.083; d2.delayTime.value=0.127; lp.type='lowpass'; lp.frequency.value=2600; fb1.gain.value=0.38; fb2.gain.value=0.32; wet.gain.value=0.55;
    C.rev.connect(d1); C.rev.connect(d2); d1.connect(lp); d2.connect(lp); lp.connect(fb1); fb1.connect(d2); lp.connect(fb2); fb2.connect(d1); lp.connect(wet); wet.connect(C.out);
    C.revS=ac.createGain(); C.revS.gain.value=0.22; C.revS.connect(C.rev); }catch(e){ C.revS=C.inp; }
  // bant yalpalaması (lo-fi wow) — Rhodes notalarının detune'una bağlanır
  C.wow=ac.createOscillator(); C.wow.frequency.value=0.55; C.wowG=ac.createGain(); C.wowG.gain.value=7; C.wow.connect(C.wowG); C.wow.start();
  // gürültü tamponu (plak, fırça, yağmur)
  var n=ac.sampleRate*2|0; C.nb=ac.createBuffer(1,n,ac.sampleRate); var dd=C.nb.getChannelData(0); for(var j=0;j<n;j++) dd[j]=Math.random()*2-1;
  // plak cızırtısı döngüsü
  C.vin={start:function(){},connect:function(){}}; if(0){ var _vv=ac.createBufferSource(); } var vf=ac.createBiquadFilter(); vf.type='highpass'; vf.frequency.value=5200; C.vinG=ac.createGain(); C.vinG.gain.value=0; /* plak cızırtısı kapalı: telefonda bozuk ses gibi algılanıyordu */ C.vin.connect(vf); vf.connect(C.vinG); C.vinG.connect(C.out); C.vin.start();
  // yağmur katmanı
  C.rain=ac.createBufferSource(); C.rain.buffer=C.nb; C.rain.loop=true; var rf=ac.createBiquadFilter(); rf.type='bandpass'; rf.frequency.value=1400; rf.Q.value=0.4; C.rainG=ac.createGain(); C.rainG.gain.value=0; C.rain.connect(rf); rf.connect(C.rainG); C.rainG.connect(C.out); C.rain.start();
  // konser zinciri (ayrı ses düzeyi, mesafeye göre)
  C.kOut=ac.createGain(); C.kOut.gain.value=0; C.kOut.connect(A.music); C.kLP=ac.createBiquadFilter(); C.kLP.type='lowpass'; C.kLP.frequency.value=9000; C.kLP.connect(C.kOut); C.kIn=ac.createGain(); C.kIn.connect(C.kLP); try{ C.kRev=ac.createGain(); C.kRev.gain.value=0.18; C.kRev.connect(C.rev); C.kIn.connect(C.kRev); }catch(e){}
  return true; }
function tone(type,f,t,o){ var ac=C.ac, x=ac.createOscillator(), g=ac.createGain(), a=o.a||0.005, h=o.h||0, r=o.r||0.3, v=Math.max(0.0002,o.v||0.03);
  x.type=type; x.frequency.setValueAtTime(f,t); if(o.f2) x.frequency.exponentialRampToValueAtTime(Math.max(20,o.f2),t+(o.ft||a+h+r)); if(o.det) x.detune.setValueAtTime(o.det,t); if(o.wow) C.wowG.connect(x.detune);
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+a); if(h>0) g.gain.setValueAtTime(v*(o.sus||0.8),t+a+h); g.gain.exponentialRampToValueAtTime(0.0001,t+a+h+r);
  x.connect(g); g.connect(o.dst||C.inp); if(o.rev) g.connect(C.revS); x.start(t); x.stop(t+a+h+r+0.05); if(o.wow) x.onended=function(){ try{ C.wowG.disconnect(x.detune); }catch(e){} }; }
function noise(t,d,v,ft,f,Q,dst,o){ o=o||{}; var ac=C.ac, s=ac.createBufferSource(), fl=ac.createBiquadFilter(), g=ac.createGain(); s.buffer=C.nb; s.playbackRate.value=o.rate||1; fl.type=ft; fl.frequency.value=f; fl.Q.value=Q||0.7;
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+(o.a||0.002)); g.gain.exponentialRampToValueAtTime(0.0001,t+(o.a||0.002)+d); s.connect(fl); fl.connect(g); g.connect(dst||C.inp); s.start(t,Math.random()*1.5); s.stop(t+d+0.1); }
// ---------- enstrümanlar ----------
function rhodes(f,t,d,v){ tone('sine',f,t,{a:0.008,h:d*0.4,r:d*0.9+0.4,v:v,wow:1,rev:1}); tone('triangle',f*2.001,t,{a:0.004,r:0.35,v:v*0.18,wow:1}); tone('sine',f*3.98,t,{a:0.002,r:0.12,v:v*0.06}); }
function pad(fs,t,d,v){ fs.forEach(function(f,i){ tone('triangle',f,t,{a:0.6,h:Math.max(0.1,d-0.8),r:1.2,v:v,det:i%2?7:-7,rev:1}); }); }
function bass(f,t,d,v){ tone('sine',f,t,{a:0.01,h:d*0.5,r:d*0.5+0.1,v:v}); tone('triangle',f*2,t,{a:0.01,r:0.12,v:v*0.12}); }
function kick(t,v){ tone('sine',120,t,{a:0.002,r:0.25,v:v,f2:44,ft:0.14}); }
function brush(t,v){ noise(t,0.14,v,'bandpass',2600,0.6); }
function hat(t,v){ noise(t,0.03,v,'highpass',8000,0.7); }
function rim(t,v){ tone('triangle',820,t,{a:0.001,r:0.04,v:v}); noise(t,0.02,v*0.5,'bandpass',1800,2); }
function ney(f,t,d,v){ tone('sine',f,t,{a:0.25,h:Math.max(0.1,d-0.4),r:0.4,v:v,wow:1,rev:1}); noise(t,d,v*0.18,'bandpass',f*2,4,C.inp,{a:0.2}); }
function kanun(f,t,v){ tone('triangle',f,t,{a:0.001,r:0.45,v:v,rev:1}); tone('sine',f*2,t,{a:0.001,r:0.2,v:v*0.3}); }
function bell(f,t,v){ tone('sine',f,t,{a:0.002,r:1.4,v:v,rev:1}); tone('sine',f*2.76,t,{a:0.002,r:0.5,v:v*0.3,rev:1}); }
function guitar(f,t,v){ tone('triangle',f,t,{a:0.002,r:0.6,v:v,rev:1}); tone('sawtooth',f,t,{a:0.002,r:0.12,v:v*0.12}); }
// ---------- müzik teorisi ----------
var Q={maj7:[0,4,7,11,14],m9:[0,3,7,10,14],dom13:[0,4,10,14,21],m7:[0,3,7,10],add9:[0,4,7,14],sus:[0,5,7,10,14],hic:[0,1,4,7,10]};
var PROGS={
 sabah:[[0,'add9'],[5,'maj7'],[9,'m7'],[7,'sus']], gunduz:[[2,'m9'],[7,'dom13'],[0,'maj7'],[9,'m9']], aksam:[[5,'maj7'],[4,'m7'],[2,'m9'],[0,'maj7']],
 gece:[[0,'m9'],[8,'maj7'],[5,'m9'],[7,'hic']], yagmur:[[9,'m9'],[5,'maj7'],[0,'add9'],[7,'sus']], kar:[[0,'add9'],[9,'m9'],[5,'maj7'],[7,'sus']]};
var NAMES={sabah:['Simit Kokusu','İlk Vapur','Martı Sabahı','Fırından Yeni Çıktı','Günaydın Yeditepe'],gunduz:['Çay Buharı','Dolmuş Penceresi','Kaldırım Taşları','Öğle Arası','Yokuş Yukarı','Pazar Yeri'],
 aksam:['Gün Batımı Rıhtım','Balkon Sefası','Eve Dönüş','Akşam Ezanından Önce','Çınar Gölgesi'],gece:['Sokak Lambası','Son Vapur','Boğaz Işıkları','Uykusuz Şehir','Gece Bekçisi','Hicaz Gecesi'],
 yagmur:['Camdaki Damlalar','Islak Asfalt','Şemsiyesiz','Yağmur Arası'],kar:['Lapa Lapa','Kar Tatili','Beyaz Çatılar','Sobalı Oda']};
function mood(){ var h=G.gameHour?gameHour():12, w=G.weather&&weather.type; if(w==='kar'||(G.weather&&weather.snow>0.4)) return 'kar'; if(w==='yagmur'||w==='firtina') return 'yagmur'; if(h>=5.5&&h<9) return 'sabah'; if(h>=9&&h<17) return 'gunduz'; if(h>=17&&h<20.5) return 'aksam'; return 'gece'; }
var ST={mood:null,seed:0,R:null,bpm:76,step:0,bar:0,next:0,bars:32,root:110,prog:null,name:'',started:0,sw:0.6,mel:null,lvl:0};
function newTrack(){ var m=mood(); ST.mood=m; ST.seed=(Math.random()*1e9)|0; var R=mul(ST.seed); ST.R=R; ST.bpm={sabah:84,gunduz:78,aksam:72,gece:66,yagmur:64,kar:70}[m]+Math.floor(R()*6);
  ST.root=fq(98,[0,2,3,5,-2,-4][Math.floor(R()*6)]); var P=PROGS[m].slice(); if(R()<0.5) P=P.concat(P); else P=P.concat(PROGS[m].slice(2),PROGS[m].slice(0,2)); ST.prog=P; ST.bars=24+Math.floor(R()*3)*8; ST.bar=0; ST.step=0;
  var L=NAMES[m]; ST.name=L[Math.floor(R()*L.length)]; ST.started=performance.now(); ST.sw=0.55+R()*0.12; ST.mel=null; G.MUZIK_NOW={t:ST.name,m:m,at:Date.now()}; nowPlaying(ST.name,m); }
var SC5=[0,2,4,7,9], SCH=[0,1,4,5,7,8,10];
function schedStep(t){ var R=ST.R, sd=60/ST.bpm/4, b=ST.step%16, bar=ST.bar, pr=ST.prog[bar%ST.prog.length], ch=Q[pr[1]], root=fq(ST.root,pr[0]), m=ST.mood, sec=bar<2?'intro':bar>=ST.bars-2?'outro':(bar%8<4?'A':'B'), sw=(b%2)?sd*(ST.sw-0.5)*2:0; t+=sw;
  var drums=m!=='yagmur'&&sec!=='intro'&&sec!=='outro', soft=m==='gece'||m==='kar'?0.6:1;
  if(b===0){ var vs=ch.map(function(s){ return fq(root*2,s); }); vs.forEach(function(f,i){ rhodes(f,t+i*0.012,sd*14,0.028*soft); }); if(m==='aksam'||m==='kar'||sec==='B') pad(vs.slice(0,3).map(function(f){ return f/2; }),t,sd*16,0.008); }
  if(b===8&&sec!=='intro'&&R()<0.6){ var v2=ch.slice(1,4).map(function(s){ return fq(root*2,s); }); v2.forEach(function(f,i){ rhodes(f,t+i*0.015,sd*6,0.02*soft); }); }
  if(sec!=='intro'){ if(b===0) bass(root/2,t,sd*6,0.11*soft); if(b===6&&R()<0.7) bass(fq(root/2,ch[2]||7),t,sd*2,0.08*soft); if(b===10) bass(root/2,t,sd*4,0.09*soft); if(b===14&&R()<0.4) bass(fq(root/2,-2),t,sd*2,0.07*soft); }
  if(drums){ if(b===0||(b===10&&R()<0.7)||(b===7&&R()<0.25)) kick(t,0.2*soft); if(b===4||b===12) (m==='gece'?rim(t,0.05):brush(t,0.05)); if(b%2===0) hat(t,b%4===2?0.012:0.008); }
  // melodi: B bölümünde motif (gündüz pentatonik Rhodes, gece ney/hicaz, kar çan, sabah gitar)
  if(sec==='B'&&(b%2===0)&&R()<(m==='gece'?0.32:0.4)){ var sc=m==='gece'?SCH:SC5, deg=Math.floor(R()*sc.length), f=fq(root*4,sc[deg]+(R()<0.2?-12:0));
    if(m==='gece') ney(f/2,t,sd*(R()<0.5?3:5),0.018); else if(m==='kar') bell(f,t,0.012); else if(m==='sabah') guitar(f/2,t,0.03); else if(m==='aksam'&&R()<0.4) kanun(f/2,t,0.02); else rhodes(f,t,sd*2,0.018); }
  // plak "tık" kaldırıldı
  ST.step++; if(ST.step%16===0){ ST.bar++; if(ST.bar>=ST.bars){ newTrack(); return sd*8; } } return sd; }
// ---------- konser müziği ----------
var KS={on:false,style:'trap',step:0,next:0,bpm:140,R:null,bar:0,name:''};
G.konserMuzik=function(on,style,name){ KS.on=!!on; if(on&&(KS.style!==style||!KS.R)){ KS.style=style||'trap'; KS.R=mul((Math.random()*1e9)|0); KS.step=0; KS.bar=0; KS.bpm=style==='emo'?150:style==='arabesk'?96:140; KS.name=name||''; } };
function kTone(type,f,t,o){ o.dst=C.kIn; tone(type,f,t,o); } function kNoise(t,d,v,ft,f,Q){ noise(t,d,v,ft,f,Q,C.kIn); }
function konserStep(t){ var R=KS.R, sd=60/KS.bpm/4, b=KS.step%16, bar=KS.bar, root=fq(55,[0,0,-2,-4][Math.floor(bar/2)%4]), st=KS.style;
  if(st==='arabesk'){ if(b===0||b===6||b===10) kTone('sine',190,t,{a:0.002,r:0.18,v:0.4,f2:70}); if(b===4||b===12) kNoise(t,0.05,0.12,'bandpass',3600,2.5); if(b%4===0){ var hs=[0,1,4,5,7,8,10]; kTone('sawtooth',fq(root*4,hs[Math.floor(R()*7)]),t,{a:0.05,h:sd*3,r:0.2,v:0.05,rev:1}); } if(b===0) [0,4,7].forEach(function(s){ kTone('triangle',fq(root*2,s),t,{a:0.3,h:sd*12,r:0.5,v:0.03}); }); }
  else { var half=st==='trap'; if(b===0||(b===10&&R()<0.6)) { kTone('sine',root*1.5,t,{a:0.003,h:sd*5,r:sd*4,v:0.42,f2:root,ft:0.06}); kTone('sine',130,t,{a:0.002,r:0.2,v:0.35,f2:45}); }
    if(b===(half?8:4)||(!half&&b===12)) { kNoise(t,0.16,0.18,'bandpass',1900,0.8); for(var i=0;i<3;i++) kNoise(t+i*0.01,0.03,0.08,'bandpass',1500,1.2); }
    if(b%2===0||(R()<0.35)) kNoise(t,0.025,0.03,'highpass',8500,0.7); if(R()<0.08) for(var r2=0;r2<3;r2++) kNoise(t+r2*sd/3,0.02,0.025,'highpass',9000,0.7);
    if(b%2===0){ var arp=st==='emo'?[0,3,7,10,12,10,7,3]:[0,7,3,10,7,12,3,7], s=arp[(b/2)%8]; kTone('triangle',fq(root*4,s),t,{a:0.002,r:st==='emo'?0.5:0.25,v:0.05,rev:1}); if(st==='emo') kTone('sawtooth',fq(root*4,s),t,{a:0.002,r:0.1,v:0.012}); }
    if(b===0&&bar%4===0) [0,3,7,10].forEach(function(s){ kTone('triangle',fq(root*4,s),t,{a:0.4,h:sd*48,r:0.8,v:0.012,rev:1}); }); }
  if(R()<0.015) kNoise(t,1.2,0.05,'bandpass',1100,0.6); // kalabalık uğultusu
  KS.step++; if(KS.step%16===0) KS.bar++; return sd; }
// ---------- MP3 çalma listesi ----------
var MP={list:null,el:null,i:0,playing:false,tried:false};
/* gerçek parçalar: ses/liste.json → muzik.sehir (CC0 lo-fi). Varsa yalnız bunlar çalar, kodla müzik üretilmez */
function useReal(){ return !!(G.SB&&SB.ok&&SB.list('sehir').length); }
function realInit(){ if(MP.real||!useReal()) return; MP.real=true; var L=SB.list('sehir').slice(); for(var i=L.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var x=L[i]; L[i]=L[j]; L[j]=x; } MP.list=L.map(function(it){ return {f:it.f,t:it.t+' — '+it.a}; }); MP.i=0; }
function mp3Init(){ realInit(); if(MP.tried) return; MP.tried=true; if(useReal()) return; try{ fetch('ses/muzik/liste.json',{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).then(function(j){ if(j&&j.length){ MP.list=j.map(function(x){ return typeof x==='string'?{f:x,t:x.replace(/\.(mp3|ogg|m4a)$/i,'').replace(/[_-]/g,' ')}:x; }); } }).catch(function(){}); }catch(e){} }
function mp3Next(){ if(!MP.list||!MP.list.length) return false; var it=MP.list[MP.i%MP.list.length]; MP.i++; try{ if(!MP.el){ MP.el=new Audio(); MP.el.preload='auto'; MP.el.addEventListener('ended',function(){ MP.playing=false; ST.useMp3=false; if(!useReal()) newTrack(); }); MP.el.addEventListener('error',function(){ MP.playing=false; MP.wait=performance.now()+4000; }); var A=AU(); if(A&&A.ac&&A.ac.createMediaElementSource){ var src=A.ac.createMediaElementSource(MP.el); src.connect(C.out); } }
    MP.el.src='ses/muzik/'+it.f; MP.el.volume=1; MP.el.play().then(function(){ MP.playing=true; nowPlaying(it.t,'mp3'); }).catch(function(){ MP.playing=false; }); return true; }catch(e){ return false; } }
// ---------- ana döngü ----------
var lastT=0, curLvl=0, kLvl=0;
function want(){ if(!MS.on||!G.started||G.muted||(G.pl&&pl.dead)) return 0; var R=G.__radio; var radioOn=R&&G.pl&&pl.veh&&R.cur!==0; if(radioOn) return 0; if(G.__radioForce) return 0; if(G.__inInterior) return 0; if(G.paused&&!G.dlg&&!G.menuUI) return 0.15;
  var v=0.9; if(G.dlg) v=0.45; if(G.pl&&pl.veh) v=0.75; if(G.heat>=3) v*=0.6; if(G.Y2&&G.__fullOV) v=1.05; return v; }
function tick(){ if(!setup()) return; mp3Init(); var t=C.ac.currentTime, w=want()*MS.vol*1.5;
  curLvl+=(w-curLvl)*0.15; C.out.gain.setTargetAtTime(curLvl,t,0.25);
  var m=ST.mood||mood(); C.lp.frequency.setTargetAtTime({sabah:4800,gunduz:3600,aksam:3000,gece:2200,yagmur:1900,kar:2600}[m]||3200,t,1.5); 
  C.rainG.gain.setTargetAtTime(m==='yagmur'&&curLvl>0.01?0.02:0,t,1);
  // konser seviyesi (mesafe)
  var kv=0; if(KS.on&&G.KONSER&&G.pl){ var d=Math.hypot(pl.x-KONSER.x,pl.y-KONSER.y); kv=Math.max(0,1-d/1400)*(G.__inInterior?0:1)*MS.vol*(G.muted?0:1); } kLvl+=(kv-kLvl)*0.2; C.kOut.gain.setTargetAtTime(kLvl*0.9,t,0.2); C.kLP.frequency.setTargetAtTime(kv>0.6?12000:2200+kv*6000,t,0.3);
  if(kv>0.3) curLvl*=0.6;
  // zamanlama (100 ms ileriye)
  if(useReal()){ realInit(); var wv=want();
    if(wv>0.01&&!MP.playing&&!(MP.wait>performance.now())){ MP.wait=performance.now()+3000; if(MP.hold&&MP.el&&MP.el.src){ MP.hold=false; var pp=MP.el.play(); if(pp&&pp.then) pp.then(function(){ MP.playing=true; }).catch(function(){}); } else mp3Next(); }
    else if(wv<=0.01&&curLvl<0.01&&MP.playing&&MP.el){ MP.el.pause(); MP.playing=false; MP.hold=true; }
  }
  else if(curLvl>0.003&&!MP.playing){ if(!ST.mood||(ST.mood!==mood()&&ST.step%64===0&&ST.step>0)) newTrack(); if(ST.useMp3===undefined) ST.useMp3=false; if(ST.next<t) ST.next=t+0.05; var guard=0; while(ST.next<t+0.25&&guard++<16) ST.next+=schedStep(ST.next); }
  if(useReal()&&KS.on){ var KL=SB.list(KS.style==='arabesk'?'arabesk':'rap'); if(!KS.T&&KL.length){ KS.T=SB.track(C.kIn); if(KS.T){ KS.T.g.gain.value=1; KS.T.el.addEventListener('ended',function(){ KS.ki=(KS.ki||0)+1; KS.T.el.src='ses/muzik/'+KL[KS.ki%KL.length].f; KS.T.el.play().catch(function(){}); }); } }
    if(KS.T){ if(kLvl>0.01&&KS.T.el.paused){ if(!KS.T.el.src) KS.T.el.src='ses/muzik/'+KL[(KS.ki||0)%KL.length].f; KS.T.el.play().catch(function(){}); } else if(kLvl<0.005&&!KS.T.el.paused) KS.T.el.pause(); } }
  if(KS.T&&!KS.on&&!KS.T.el.paused) KS.T.el.pause();
  if(!useReal()&&kLvl>0.01&&KS.R){ if(KS.next<t) KS.next=t+0.05; var g2=0; while(KS.next<t+0.25&&g2++<16) KS.next+=konserStep(KS.next); }
  if(MP.el) MP.el.volume=Math.max(0,Math.min(1,want()*MS.vol)); }
setInterval(function(){ try{ tick(); }catch(e){} },100);
// parça bitince sırayla mp3 çal (varsa): her 2 üretilen parçadan sonra bir mp3
var genCount=0; var _nt=newTrack; newTrack=function(){ genCount++; if(MS.mp3&&MP.list&&MP.list.length&&genCount%3===0&&!MP.playing&&want()>0.2){ if(mp3Next()) return; } _nt(); };
// "şimdi çalıyor" şeridi (küçük, sol alt, 4 sn) — sade ve şık
var NP=null; function nowPlaying(t,m){ NP={t:t,m:m,a:performance.now()}; }
var MI={sabah:'☀',gunduz:'☕',aksam:'🌇',gece:'🌙',yagmur:'🌧',kar:'❄',mp3:'🎵'};
hudHooks.push(function(){ if(!NP||!G.started||G.dlg||G.menuUI||G.civilOpen) return; var e=(performance.now()-NP.a)/1000; if(e>5){ NP=null; return; } if(curLvl<0.02&&NP.m!=='mp3') return; var a=Math.min(1,e*3,(5-e)*2);
  ctx.save(); ctx.setTransform(G.RS||1,0,0,G.RS||1,0,0); ctx.globalAlpha=a*0.92; ctx.font='bold 11px system-ui,sans-serif'; var s=(MI[NP.m]||'♪')+'  '+NP.t+(NP.m==='mp3'?'':'  ·  Yeditepe Lo-Fi'), w=ctx.measureText(s).width+34, x=(G.insL||0)+12, y=H-(G.insB||0)-(isPortraitUI&&isPortraitUI()?250:150);
  ctx.fillStyle='rgba(16,14,26,.82)'; ctx.fillRect(x,y,w,22); ctx.fillStyle='#f4b03e'; ctx.fillRect(x,y,3,22); for(var i=0;i<4;i++){ var hh=3+Math.abs(Math.sin(e*6+i*1.3))*8; ctx.fillRect(x+w-14+i*3,y+16-hh,2,hh); }
  ctx.fillStyle='#f3e6c8'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(s,x+10,y+11.5); ctx.restore(); });
// ayar menüsüne "Şehir müziği" satırı
G.onBoot.push(function(){ var oM=G.radioMenuItem; if(!oM) return; G.muzikMenuItem=function(){ return {t:'Şehir müziği: '+(MS.on?'AÇIK':'KAPALI'),d:'Yürürken çalan sakin lo-fi · ses %'+Math.round(MS.vol*100)+(MP.list?' · '+MP.list.length+' kendi şarkın':''),fn:function(){ muzikMenu(); return false; }}; }; });
function muzikMenu(){ if(!G.openMenu) return; openMenu({title:'🎵 Şehir müziği',sub:'Oyunun kendi ürettiği telifsiz müzik. Saat ve havaya göre değişir.',col:'#f4b03e',rebuild:muzikMenu,items:[
  {t:MS.on?'Kapat':'Aç',d:MS.on?'Şu an: '+(ST.name||'—'):'Sessiz şehir',fn:function(){ MS.on=!MS.on; msSave(); muzikMenu(); return false; }},
  {t:'Ses: %'+Math.round(MS.vol*100),d:'Dokun: %25 → %50 → %75 → %100',fn:function(){ MS.vol=MS.vol>=0.99?0.25:Math.min(1,Math.round((MS.vol+0.25)*4)/4); msSave(); muzikMenu(); return false; }},
  {t:'Sonraki parça',d:'Yeni bir parça üret',fn:function(){ newTrack(); return false; }},
  {t:'Kendi şarkıların: '+(MP.list?MP.list.length+' parça':'yok'),d:'ses/muzik/liste.json → ["parca.mp3", ...] (telifsiz)',dis:true},
  {t:'Kapat',closeAfter:true,fn:function(){}}]}); }
G.__muzik={ST:ST,KS:KS,MP:MP,newTrack:function(){ newTrack(); },get lvl(){ return curLvl; },get klvl(){ return kLvl; },mood:mood};
})();
