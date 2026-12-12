// ===== konser.js — Yenişehir Açıkhava Konser Alanı =====
// Cuma & Cumartesi 21:00–23:30 konser (hayalî sanatçılar: emo-rap, trap, arabesk-pop); diğer günler 18:00–20:00 prova.
// Sahne + LED ekran + ışık şovu (gece), zıplayan kalabalık, bilet, ön sıra, sanatçının seni sahneye çağırma ihtimali (EPİK AN).
// Müzik: muzik.js konser motoru (mesafeye göre yükselir).
(function(){ var G=window;
function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function hr(){ return G.gameHour?gameHour():12; }
var ART=[{n:'Pembe Gölge',st:'emo',c:'#ff6fb5',hit:'Kırık Ekran'},{n:'MAHŞER',st:'trap',c:'#ffd23f',hit:'Yokuş Aşağı'},{n:'Kuzey & Lodos',st:'trap',c:'#5dade2',hit:'Rüzgâr Gülü'},{n:'Gece Sultanı',st:'arabesk',c:'#ff8c1a',hit:'Son Vapur Gitti'},{n:'Lil Martı',st:'emo',c:'#a4d23a',hit:'Simidimi Kaptın'}];
var K=G.KONSER=null;
function day(){ if(G.settings&&settings.gercekSaat===false) return ((G.dayCount||0)+5)%7; return new Date().getDay(); }
function showOn(){ var d=day(), h=hr(); return (d===5||d===6)&&(h>=21||h<0.5); }
function provaOn(){ var h=hr(); return !showOn()&&h>=18&&h<20; }
function artistNow(){ var d=G.dayCount||0; return ART[(d*3+(day()===6?1:0))%ART.length]; }
G.onBoot.push(function(){ try{ var bi=14, bj=8; if(!G.specials||specials[bi+','+bj]!=='konser') return; var ox=bi*BP+4, oy=bj*BP+4;
  K=G.KONSER={x:(ox+2)*T,y:(oy+0.9)*T,x0:ox*T,y0:oy*T,crowd:[],ticket:false,front:false,called:-1};
  for(var i=0;i<4;i++) lamps.push({x:(ox+(i%2?3.8:0.2))*T,y:(oy+(i<2?0.2:3.8))*T}); }catch(e){ console.warn('konser',e); } });
// kalabalık (ekstra figürler)
function crowdEnsure(n){ var XP=G.pxExtraPeds=G.pxExtraPeds||[]; while(K.crowd.length<n){ var p={a:-Math.PI/2,ph:Math.random()*6,state:'idle',hp:100,pz:1,male:Math.random()<0.5,col:pk(['#1b1b22','#ff6fb5','#ffd23f','#5dade2','#f2f2f2','#7a2bb8','#c0392b']),pants:pk(['#1b1b22','#2c3e50','#5a5a5a']),skin:pk(['#f1c9a5','#e0ac85','#c68e63']),hair:pk(['#1b1b1b','#f4e3a1','#ff8fc7','#6b4a2b']),style:Math.random()<0.5?'long':'short',hidden:true};
    p.bx=K.x-T*1.3+Math.random()*T*2.6; p.by=K.y+T*0.45+Math.random()*T*1.5; p.x=p.bx; p.y=p.by; XP.push(p); K.crowd.push(p); } }
updHooks.push(function(dt){ if(!K) return; var on=showOn(), pr=provaOn(), A=artistNow(), d=Math.hypot(pl.x-K.x,pl.y-K.y);
  if(G.konserMuzik) konserMuzik(on||pr,A.st,A.n);
  var n=on?36:pr?6:0; if(n) crowdEnsure(n); var T2=G.time||0, beat=on?(T2*(A.st==='arabesk'?1.6:2.33))%1:0;
  K.crowd.forEach(function(p,i){ p.hidden=i>=n; if(p.hidden) return; p.x=p.bx+Math.sin(T2*0.5+i)*3; p.y=p.by; p.hop=on?Math.max(0,Math.sin((beat+i*0.13)*Math.PI*2))*0.9:0; p.a=-Math.PI/2+Math.sin(T2+i)*0.3; if(on&&!p.say&&Math.random()<dt*0.02&&d<500){ p.say=pk(['AAAAA!','Bir daha!!','En iyi konser!','Videoya aldım!','❤❤❤',A.hit+'!!']); p.sayT=2; } if(p.sayT>0){ p.sayT-=dt; if(p.sayT<=0) p.say=null; } });
  if(on&&!K.wasOn){ K.wasOn=true; if(d<2500&&G.notify) notify('🎤 Yenişehir Açıkhava','Bu gece sahnede: '+A.n+'! Bilet ₺150, kapı açık.','#ff6fb5'); }
  if(!on&&K.wasOn){ K.wasOn=false; K.ticket=false; K.front=false; }
  // ön sırada: şarkı arası sanatçı seni sahneye çağırabilir (gecede bir kez)
  if(on&&K.ticket&&K.front&&d<T*1.6&&K.called!==(G.dayCount||0)&&Math.random()<dt*0.02&&!G.dlg){ K.called=G.dayCount||0; sahneDavet(A); } });
function sahneDavet(A){ var F={n:A.n,col:'#1b1b22',skin:'#f1c9a5',hair:A.st==='emo'?'#ff8fc7':'#1b1b1b',style:A.st==='emo'?'long':'short',tc:A.c,sun:1};
  if(!G.showDialog) return; showDialog([[F,'Ön sıradaki sen! Evet sen! Çık bakalım sahneye!'],[F,'"'+A.hit+'" nakaratını beraber söyleyelim mi?',{opts:[
    {t:'Sahneye fırla!',tag:'EPİK',tagc:'#ff6fb5',fn:function(){ if(G.epicMoment) epicMoment('SAHNEDESİN!',A.n+' ile "'+A.hit+'"',A.c); if(G.civilPost) civilPost('@yenisehir_acikhava','Bu gece '+A.n+' seyirciden birini sahneye çağırdı, nakaratı beraber söylediler. Alan yıkıldı! 🎤🔥',{likes:12000+Math.floor(Math.random()*9000),good:true}); if(G.repChange) repChange('Yenişehir',4); if(G.fame!==undefined) fame+=1; }},
    {t:'Utandım, el salla',fn:function(){ toast('El salladın. Ekranda yüzün 3 saniye göründü. Annen görmüş.',3); }}]}]]); }
interactProviders.push(function(){ if(!K||pl.veh) return null; var d=Math.hypot(pl.x-K.x,pl.y-(K.y+T*2)); if(d>T*2.6) return null; var on=showOn(), A=artistNow();
  if(on&&!K.ticket) return {label:'🎟 Bilet al ₺150 · '+A.n,pri:6,x:K.x,y:K.y+T*2,fn:function(){ if(money<150){ toast('Bilet ₺150. Kapıdaki görevli: "Öğrenci indirimi yok kardeş."',2.6); return; } money-=150; K.ticket=true; toast('🎟 Bileklik takıldı! Ön sıraya geçebilirsin.',2.6); }};
  if(on&&K.ticket&&!K.front) return {label:'Ön sıraya geç',pri:6,x:K.x,y:K.y+T*1.2,fn:function(){ K.front=true; pl.x=K.x+(Math.random()-0.5)*40; pl.y=K.y+T*1.1; toast('Kalabalığın arasından sıyrıldın. Sahne tam önünde!',2.4); }};
  if(!on) return {label:provaOn()?'Provayı izle':'Konser programı',pri:3,x:K.x,y:K.y+T*2,fn:function(){ var L=ART.map(function(a){ return a.n+' ('+{emo:'emo-rap',trap:'trap',arabesk:'arabesk-pop'}[a.st]+')'; }).join(' · '); toast('Yenişehir Açıkhava · Cuma & Cumartesi 21:00 · Sanatçılar: '+L,5); }};
  return null; });
// sahne sprite'ı
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ if(!K||K.x<wx0-400||K.x>wx1+400||K.y<wy0-400||K.y>wy1+400) return; if(!K._o) K._o={draw:drawStage,big:1}; push(K.x,K.y+10,40,K._o); });
function drawStage(ax,ex,u,v,night){ if(G.PX&&PX.konserSahne&&PX.konserSahne(ax,ex,u,v,night,showOn()||provaOn())) return; var on=showOn()||provaOn(), A=artistNow(), T2=G.time||0, r=function(c,x,y,w,h,col){ c.fillStyle=col; c.fillRect(Math.round(u+x),Math.round(v+y),w,h); };
  r(ax,-60,-6,120,8,'rgba(0,0,0,.3)');
  r(ax,-58,-14,116,14,'#1b1424'); r(ax,-57,-13,114,12,'#2a2a33'); r(ax,-57,-13,114,2,'#3c3c48'); // sahne platformu
  for(var i=0;i<6;i++) r(ax,-54+i*21,-12,14,10,'#22222a');
  r(ax,-60,-70,4,58,'#7a7f88'); r(ax,56,-70,4,58,'#7a7f88'); r(ax,-60,-72,120,4,'#7a7f88'); for(i=0;i<20;i++) r(ax,-58+i*6,-71,2,2,'#5a5f68'); // truss
  r(ax,-34,-64,68,34,'#1b1424'); r(ax,-32,-62,64,30,on?'#0b0b12':'#15151c'); // LED ekran
  if(on){ var col=A.c; for(var y=0;y<30;y+=2) for(var x=0;x<64;x+=2){ var q=Math.sin(x*0.3+T2*4)+Math.cos(y*0.4-T2*3); if(q>0.9){ r(ax,-32+x,-62+y,2,2,col); if(night) r(ex,-32+x,-62+y,2,2,col); } } if(PX.microText){ var nm=A.n.toLocaleUpperCase('tr').slice(0,14); PX.microText(nm,function(x,y){ r(ax,-30+x,-52+y,1,1,'#ffffff'); if(night) r(ex,-30+x,-52+y,1,1,'#ffffff'); }); } }
  r(ax,-56,-40,14,26,'#111'); r(ax,42,-40,14,26,'#111'); for(i=0;i<2;i++){ r(ax,-52,-36+i*12,6,6,'#3a3a44'); r(ax,46,-36+i*12,6,6,'#3a3a44'); } // hoparlörler
  if(on&&night){ for(i=0;i<6;i++){ var lc=['#ff6fb5','#5dade2','#ffd23f','#a4d23a','#ff2e63','#b388ff'][i]; r(ex,-50+i*20,-70,4,3,lc); } }
  if(showOn()){ var fx=Math.floor(T2*3)%2; r(ax,-4,-26,8,12,'#1b1b22'); r(ax,-3,-30,6,5,'#f1c9a5'); r(ax,-3,-31,6,2,A.st==='emo'?'#ff8fc7':'#1b1b1b'); r(ax,fx?3:-5,-24,2,6,'#f1c9a5'); r(ax,4,-27,1,4,'#9aa3ad'); } } // sanatçı + mikrofon
// gece ışık şovu (ekran uzayı, dünya katmanının üstünde)
if(G.PX&&PX.labelHooks) PX.labelHooks.push(function(){ if(!K||!showOn()||!G.w2s) return; var nk=G.nightK||0; if(nk<0.2) return; var p=w2s(K.x,K.y), d=Math.hypot(pl.x-K.x,pl.y-K.y); if(d>1500) return; var T2=G.time||0, Z=PX.K||3;
  ctx.save(); ctx.globalCompositeOperation='lighter'; for(var i=0;i<5;i++){ var a=-Math.PI/2+Math.sin(T2*0.8+i*1.3)*0.7, len=H*0.9, col=['255,111,181','93,173,226','255,210,63','164,210,58','179,136,255'][i];
    var x0=p[0]+(-50+i*25)*Z/3, y0=p[1]-70*Z/3; var g=ctx.createLinearGradient(x0,y0,x0+Math.cos(a)*len,y0+Math.sin(a)*len); g.addColorStop(0,'rgba('+col+','+(0.35*nk)+')'); g.addColorStop(1,'rgba('+col+',0)'); ctx.fillStyle=g;
    ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0+Math.cos(a-0.06)*len,y0+Math.sin(a-0.06)*len); ctx.lineTo(x0+Math.cos(a+0.06)*len,y0+Math.sin(a+0.06)*len); ctx.closePath(); ctx.fill(); }
  ctx.restore(); });
if(G.mmHooks) mmHooks.push(function(P,dot){ if(K) dot(K.x,K.y,3,showOn()&&(G.time||0)*2%1<0.5?'#ff6fb5':'#b388ff'); });
G.konserDbg={show:showOn,artist:artistNow,davet:function(){ sahneDavet(artistNow()); },K:function(){ return K; }};
})();
