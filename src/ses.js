// ses.js — Gerçek ses dosyaları (telifsiz CC0) için ses bankası. Sesler koddan üretilmez; ses/liste.json'daki kayıtlar çalınır.
// Efektler: küçük, açılışta arka planda çözülür (düşük örnekleme hızında → telefonda az bellek).
// Döngüler (motor, siren, trafik, yağmur, dalga...): ilk gerektiğinde çözülür. Müzik: <audio> akışı (bellekte tutulmaz).
// Kaynaklar ve lisanslar: ses/LISANS.txt
(function(){ var G=window;
var SB=G.SB={man:null,buf:{},ld:{},ac:null,ok:false,err:0};
var SR_SFX=32000, SR_LOOP=22050, OCS={};
function decode(ab,sr){ /* düşük hızlı OfflineAudioContext ile çöz: bellek yarıya iner, çalarken tarayıcı yeniden örnekler */
  try{ var OC=G.OfflineAudioContext||G.webkitOfflineAudioContext; if(OC){ var oc=OCS[sr]||(OCS[sr]=new OC(1,16,sr)); return new Promise(function(res,rej){ var p=oc.decodeAudioData(ab,res,rej); if(p&&p.then) p.then(res,rej); }); } }catch(e){}
  return new Promise(function(res,rej){ var p=SB.ac.decodeAudioData(ab,res,rej); if(p&&p.then) p.then(res,rej); }); }
/* mp3 kodlayıcısının başa/sona eklediği sessizliği bul: döngü noktasında tık sesi olmasın */
function edges(b){ var d=b.getChannelData(0), n=d.length, th=0.0008, s=0, e=n-1; while(s<n&&Math.abs(d[s])<th&&s<b.sampleRate*0.08) s++; while(e>s&&Math.abs(d[e])<th&&n-e<b.sampleRate*0.08) e--; b._ls=s/b.sampleRate; b._le=(e+1)/b.sampleRate; }
function get(url,sr,loop){ if(SB.ld[url]) return SB.ld[url];
  return SB.ld[url]=fetch(url).then(function(r){ if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function(ab){ return decode(ab,sr); }).then(function(b){ if(loop) edges(b); return b; }).catch(function(e){ SB.err++; SB.ld[url]=null; return null; }); }
function loadKey(k){ var M=SB.man; if(!M) return; if(SB.buf[k]) return; var L=M.sfx[k];
  if(L){ SB.buf[k]=[]; L.forEach(function(f){ get('ses/sfx/'+f,SR_SFX,false).then(function(b){ if(b) SB.buf[k].push(b); }); }); return; }
  var lf=M.loop[k]; if(lf){ SB.buf[k]=[]; get('ses/loop/'+lf,SR_LOOP,true).then(function(b){ if(b) SB.buf[k].push(b); }); } }
SB.init=function(ac){ if(SB.ac||!ac) return; SB.ac=ac;
  fetch('ses/liste.json').then(function(r){ return r.json(); }).then(function(m){ SB.man=m; SB.ok=true;
    /* önce sık kullanılanlar, sonra kalan efektler; aynı anda 3 indirme (oyunu boğmasın) */
    var first=['ui_tik','ui_ok','yumruk','darbe','korna','adim_tas','adim_kum','kapi','para','bildirim','kaza','silah','kopek','kedi','marti','kus'];
    var q=first.concat(Object.keys(m.sfx).filter(function(k){ return first.indexOf(k)<0; })), act=0;
    function pump(){ while(act<3&&q.length){ var k=q.shift(); if(!m.sfx[k]) continue; act++; SB.buf[k]=SB.buf[k]||[]; (function(k){ Promise.all(m.sfx[k].map(function(f){ return get('ses/sfx/'+f,SR_SFX,false).then(function(b){ if(b&&SB.buf[k].indexOf(b)<0) SB.buf[k].push(b); }); })).then(function(){ act--; setTimeout(pump,30); }); })(k); } }
    setTimeout(pump,600); }).catch(function(){ SB.err++; }); };
SB.has=function(k){ var b=SB.buf[k]; if(!b){ loadKey(k); return false; } return b.length>0; };
SB.pick=function(k){ var b=SB.buf[k]; if(!b||!b.length){ loadKey(k); return null; } var i=Math.floor(Math.random()*b.length); if(b.length>2&&i===b._li) i=(i+1)%b.length; b._li=i; return b[i]; };
/* tek seferlik çal: dst düğümüne, ses (vol), hız (rate), gecikme (when) */
SB.play=function(k,dst,vol,rate,when,opt){ var ac=SB.ac, b=SB.pick(k); if(!ac||!b||!dst) return null; try{
    var s=ac.createBufferSource(), g=ac.createGain(); s.buffer=b; s.playbackRate.value=rate||1; g.gain.value=vol==null?1:vol; s.connect(g); g.connect(dst);
    var t=ac.currentTime+(when||0); if(opt&&opt.off) s.start(t,opt.off,opt.dur||undefined); else s.start(t); s.onended=function(){ try{ g.disconnect(); }catch(e){} }; return {s:s,g:g}; }catch(e){ return null; } };
/* döngü: hazır değilse null döner (çağıran sonra tekrar dener) */
SB.loop=function(k,dst,vol){ var ac=SB.ac, b=SB.pick(k); if(!ac||!b||!dst) return null; try{
    var s=ac.createBufferSource(), g=ac.createGain(); s.buffer=b; s.loop=true; if(b._le>b._ls+0.05){ s.loopStart=b._ls; s.loopEnd=b._le; } g.gain.value=vol||0; s.connect(g); g.connect(dst);
    s.start(0,(b._ls||0)+Math.random()*Math.max(0.01,(b._le||b.duration)-(b._ls||0)-0.05)); return {s:s,g:g,k:k}; }catch(e){ return null; } };
SB.stop=function(L,tc){ if(!L) return; try{ var t=SB.ac.currentTime; L.g.gain.cancelScheduledValues(t); L.g.gain.setTargetAtTime(0,t,tc||0.08); L.s.stop(t+(tc||0.08)*6); }catch(e){} };
/* müzik: tek <audio> akışı, Web Audio'ya bağlanır (radyo süzgeci/ses ayarı işlesin) */
SB.track=function(dst){ var ac=SB.ac; if(!ac) return null; var el=new Audio(); el.preload='auto'; el.crossOrigin='anonymous'; var src=null, g=ac.createGain(); g.gain.value=0; g.connect(dst);
  try{ src=ac.createMediaElementSource(el); src.connect(g); }catch(e){ src=null; }
  return {el:el,g:g,src:src}; };
SB.list=function(k){ return SB.man&&SB.man.muzik&&SB.man.muzik[k]||[]; };
})();
/* kod ile üretilen kısa bip/tık seslerini (mini oyunlar, tuş takımı, telefon) gerçek arayüz kayıtlarına yönlendir; maç sesleri de kayıt */
(function(){ var G=window;
function out(){ var R=G.__radio, A=R&&R.A; return A?A.sfx:null; }
G.onBoot&&onBoot.push(function(){
  var oT=G.tone; if(oT&&!oT._sb){ G.tone=function(f,d,type,vol,slide){ var o=out(); if(G.SB&&SB.ok&&o&&!G.muted&&(d||0)<0.6){ var k=(d||0)<=0.06?'ui_tik':(type==='square'||type==='sawtooth')?'ui_bip':'ui_secim', r=Math.max(0.5,Math.min(2.2,(f||800)/800)), v=Math.max(0.12,Math.min(0.6,(vol||0.05)*7)); if(SB.play(k,o,v,r)) return; } return oT.apply(this,arguments); }; G.tone._sb=1; }
});
})();
/* hayvan sesleri: kedi miyavlar, köpek havlar/hırlar (balon çıktığında, konuma göre) */
(function(){ var G=window, T0=0, LAST=0; /* hayvan sesi: en fazla 6 sn'de bir, yalnız yakındakiler */
G.updHooks&&updHooks.push(function(){ var now=performance.now(); if(now-T0<250||!G.SB||!SB.ok||G.muted||!G.animals||G.__inInterior) return; T0=now; var R=G.__radio, A=R&&R.A; if(!A) return;
  for(var i=0;i<animals.length;i++){ var a=animals[i]; if(!a.say||a.say===a._ss) { if(!a.say) a._ss=null; continue; } a._ss=a.say; if(a.kind!=='dog'&&a.kind!=='cat') continue;
    var d=Math.hypot(a.x-pl.x,a.y-pl.y); if(d>380||now-LAST<6000||Math.random()<0.4) continue; LAST=now; var k=a.kind==='cat'?(/P[ıi]ss|Mrrav/i.test(a.say)?'kedi_hirla':'kedi'):(/GRR|Grr/.test(a.say)&&!/hav/i.test(a.say)?'kopek_hirla':'kopek');
    var v=Math.pow(1-d/380,2)*(k==='kedi'?0.45:0.5), dst=A.world; if(A.ac.createStereoPanner){ var p=A.ac.createStereoPanner(); p.pan.value=Math.max(-0.8,Math.min(0.8,(a.x-pl.x)/420)); p.connect(A.world); dst=p; }
    SB.play(k,dst,v,(a.small?1.15:1)+(Math.random()-0.5)*0.12); } });
})();
