// ===== yasam2.js — gerçek hayat dokusu + paylaşılacak anlar =====
// 1) EPİK AN damgası (sinematik bant + başlık, ekran kaydına hazır)   2) Kurye paketini kaçıran köpek
// 3) Sokakta hırsızlık: NPC'yi soyan hırsız, "İmdat!" — yardım edersen halk alkışlar, polis gelip hırsızı götürür
// 4) Balık tutma (tam ekran piksel mini oyun) + kova + satış   5) Arsa al, bahçe kur, ek-sula-topla
// 6) Deniz kenarındaki bank: "Kalkar mısınız?" → "Huzur."   7) Evcil hayvan sahiplen, evde bırak
// 8) Cami imamı Yusuf İmam   9) İhtiyar Heyeti'nin Çınar altı kahvesi (hikâyede Heyet'le tanışınca)
// Kayıt: localStorage 'ys_yasam2'.
(function(){
var G=window, KEY='ys_yasam2';
var Y=G.Y2={kova:[],urun:{},arsa:{},pet:null,bank:{},stat:{balik:0,hirsiz:0,hasat:0},seen:{}};
try{ var o0=JSON.parse(localStorage.getItem(KEY)||'null'); if(o0) for(var k0 in o0) Y[k0]=o0[k0]; }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(Y)); }catch(e){} }
function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function rr(a,b){ return a+Math.random()*(b-a); }
function D(a,b){ return Math.hypot(a.x-b.x,a.y-b.y); }
function busy(){ return !G.started||G.dlg||G.menuUI||(G.curM&&curM())||G.__inInterior; }
function fm(n){ return G.fmtMoney?fmtMoney(n):'₺'+n; }
function rrect(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function hour(){ return G.gameHour?gameHour():12; }
function post(h,t,o){ if(G.civilPost) try{ civilPost(h,t,o||{}); }catch(e){} }
function log(t,big){ if(G.olayYaz) try{ olayYaz('yasam',t,{big:!!big}); }catch(e){} }
var XP=G.pxExtraPeds=G.pxExtraPeds||[];
function xp(o){ var p={a:Math.PI/2,ph:0,state:'idle',hp:100,pz:1,male:true}; for(var k in o) p[k]=o[k]; XP.push(p); return p; }
function sayX(p,t,d){ p.say=t; p.sayT=d||2.5; }
updHooks.push(function(dt){ for(var i=0;i<XP.length;i++){ var p=XP[i]; if(p&&p.sayT>0){ p.sayT-=dt; if(p.sayT<=0) p.say=null; } } });

// ================= 1) EPİK AN =================
var EP=null;
G.epicMoment=function(title,sub,col){ EP={t:0,title:title,sub:sub||'',col:col||'#ffd23f'}; setTimeout(function(){ try{ if(G.PHX&&PHX.onPhoto&&G.cv){ PHX.onPhoto(cv); setTimeout(function(){ if(G.toast) toast('📸 Epik an fotoğraflandı · Telefon → Fotoğraf → Cıvıl\'da paylaş',3); },2600); } }catch(e){} },650); try{ tone(392,0.12,'square',0.05); setTimeout(function(){ tone(523,0.12,'square',0.05); },120); setTimeout(function(){ tone(784,0.25,'square',0.05); },240); }catch(e){} if(G.haptic) try{ haptic(40); }catch(e){} };
topHudHooks.push(function(){ if(!EP) return; var now=performance.now(); EP.t+=Math.min(0.1,(now-(EP.l||now))/1000); EP.l=now; var t=EP.t; if(t>3.4){ EP=null; return; }
  var a=Math.min(1,t*4,(3.4-t)*2.5), bh=H*0.11*Math.min(1,t*5); ctx.save(); ctx.setTransform(G.RS||1,0,0,G.RS||1,0,0);
  ctx.fillStyle='rgba(0,0,0,'+(0.85*a)+')'; ctx.fillRect(0,0,W,bh); ctx.fillRect(0,H-bh,W,bh);
  var s=1+Math.max(0,0.25-t)*2, y=H*0.46; ctx.globalAlpha=a; ctx.translate(W/2,y); ctx.scale(s,s);
  ctx.font='900 '+Math.round(Math.min(34,W*0.06))+'px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; var tw=ctx.measureText(EP.title).width;
  ctx.fillStyle='rgba(10,10,16,.85)'; ctx.fillRect(-tw/2-22,-26,tw+44,52); ctx.fillStyle=EP.col; ctx.fillRect(-tw/2-22,-26,6,52); ctx.fillRect(tw/2+16,-26,6,52);
  ctx.fillStyle='#1b1424'; ctx.fillText(EP.title,2,3); ctx.fillStyle=EP.col; ctx.fillText(EP.title,0,0);
  if(EP.sub){ ctx.font='bold 13px system-ui,sans-serif'; ctx.fillStyle='#f4f6fb'; ctx.fillText(EP.sub,0,40); }
  for(var i=0;i<14;i++){ var an=i/14*Math.PI*2+t, r=tw/2+40+((t*90+i*13)%60); ctx.fillStyle=i%2?EP.col:'#fff'; ctx.fillRect(Math.cos(an)*r*1.1-2,Math.sin(an)*r*0.45-2,4,4); }
  ctx.restore(); });

// ================= 2) KURYE PAKETİNİ KAÇIRAN KÖPEK =================
var KP=null;
updHooks.push(function(dt){ var m=G.mission; if(!m||(m.kind!=='is'&&m.kind!=='simit')){ if(KP&&KP.dog){ kpEnd(false); } return; }
  if(!KP&&!m._kpTried&&!pl.veh&&Math.hypot(pl.x-m.tx,pl.y-m.ty)<320){ m._kpTried=true; if(Math.random()<0.28&&G.spawnAnimal){ var a=Math.random()*Math.PI*2, dg=spawnAnimal('dog',pl.x+Math.cos(a)*24,pl.y+Math.sin(a)*18); dg.kpThief=true; dg.col=pk(['#c8a165','#8d6e4c','#2c2c2c']); dg.say='Hav!'; dg.sayT=1.2;
      KP={dog:dg,m:m,tx:m.tx,ty:m.ty,rad:m.rad,t:0}; m.rad=0; toast('🐕 Sokak köpeği paketi kaptı! Kovala!',2.6); sfx&&sfx('hit'); if(G.cam) cam.shake=Math.min(8,(cam.shake||0)+3); } }
  if(KP){ var dg2=KP.dog; KP.t+=dt; m.tx=dg2.x; m.ty=dg2.y; if(!pl.veh&&D(pl,dg2)<22){ kpEnd(true); } else if(D(pl,dg2)>900){ toast('Köpek paketle kayboldu... Müşteri bekliyor, yeni sipariş gibi düşün.',3); if(G.failMission) failMission('Paketi köpek yedi'); kpEnd(false); } } });
function kpEnd(ok){ var dg=KP.dog, m=KP.m; dg.kpThief=false; if(G.mission===m){ m.tx=KP.tx; m.ty=KP.ty; m.rad=KP.rad; } if(ok){ toast(pk(['Köpek paketi bıraktı. Köşesini biraz kemirmiş ama idare eder.','Paketi geri aldın! Köpek kuyruk salladı, kin yok.','Kurtardın! Paketin üstünde diş izi var, müşteriye "imza" dersin.']),3); dg.say='Hav (pardon)'; dg.sayT=2; if(KP.t<6&&G.epicMoment) epicMoment('PAKET KURTARILDI','6 saniyede köpek yakalandı 🐕','#ffb74d'); } KP=null; }
G.onBoot.push(function(){ var oU=G.updateAnimal; if(!oU) return; G.updateAnimal=function(a,dt,idx){ if(!a.kpThief) return oU(a,dt,idx); a.ph+=dt*10; if(a.sayT>0){ a.sayT-=dt; if(a.sayT<=0) a.say=null; }
  var an=Math.atan2(a.y-pl.y,a.x-pl.x)+Math.sin((G.time||0)*1.7)*0.6, d=Math.hypot(a.x-pl.x,a.y-pl.y), sp=d<140?(G.ctlRunning?185:150):95; if(d>260) sp=40; a.a=an; a.state='walk';
  var nx=a.x+Math.cos(an)*sp*dt, ny=a.y+Math.sin(an)*sp*dt; if(G.tsolid&&!tsolid(Math.floor(nx/T),Math.floor(a.y/T))) a.x=nx; else a.a+=1.2; if(G.tsolid&&!tsolid(Math.floor(a.x/T),Math.floor(ny/T))) a.y=ny; else a.a-=1.2;
  if(Math.random()<dt*0.5){ a.say=pk(['Hav!','Hav hav!','*paketi sallıyor*']); a.sayT=1; } }; });

// ================= 3) SOKAKTA HIRSIZLIK + İMDAT =================
var HZ=null, hzCd=rr(70,140);
updHooks.push(function(dt){ if(HZ){ hzUpd(dt); return; } hzCd-=dt; if(hzCd>0||busy()||pl.veh||(G.heat||0)>=1) return; hzCd=rr(150,260); hzStart(); });
function hzStart(){ var pt=G.randomSidewalkPoint&&randomSidewalkPoint(pl.x,pl.y,160,300); if(!pt) return; var v=makePed(pt.x,pt.y,false); var t=makePed(pt.x+18,pt.y+4,false);
  v.keep=true; v.state='talk'; v.talkT=1e9; v.storyAI=true; v.role='idle'; v.hp=30; v.hp0=30; v.name=pk(['Fatma Teyze','Ayşe Hanım','Mehmet Amca','Zeynep','Emine Teyze']); v.male=/Amca/.test(v.name); if(!v.male){ v.style='scarf'; v.scarf='#8e44ad'; }
  t.keep=true; t.storyAI=true; t.role='runner'; t.run=0; t.hp=40; t.hp0=40; t.name='Hırsız'; t.col='#2d3436'; t.pants='#111'; t.style='cap'; t.giveLines=['Tamam abi tamam! Al çantayı!','Bıraktım, vurma!','Açtım abi, ilk işim!'];
  HZ={v:v,t:t,ph:0,T:0,loot:Math.round(rr(60,220)),far:0}; say(v,pk(['İmdat! Çantamı çaldılar!','Hırsız var! Tutun şunu!','Yardım edin! Çantam!']),3.5); toast('📢 "İmdat! Hırsız!" — yakındaki biri soyuldu.',3); sfx&&sfx('hit'); }
function hzUpd(dt){ var v=HZ.v, t=HZ.t; HZ.T+=dt; if(peds.indexOf(t)<0||peds.indexOf(v)<0){ hzClear(); return; }
  if(HZ.ph===0){ if(Math.random()<dt*0.5&&!v.say) say(v,pk(['İmdat!','Tutun şunu!','Çantamda maaşım var!']),2);
    var d=D(pl,t); if(d>620) HZ.far+=dt; else HZ.far=0; if(HZ.far>9||HZ.T>70){ say(v,'Gitti... Kimse bir şey yapmadı.',3); hzClear(); return; }
    if(t.gaveUp||t.state==='dead'||(!pl.veh&&d<20&&(G.held&&held.attack))){ hzCaught(); } } }
interactProviders.push(function(){ if(!HZ||HZ.ph!==0||pl.veh) return null; var t=HZ.t; if(D(pl,t)>34) return null; return {label:'Hırsızı yakala!',pri:13,x:t.x,y:t.y,fn:hzCaught}; });
G.pxActorMarks=G.pxActorMarks||[];
updHooks.push(function(){ if(HZ&&HZ.ph===0){ if(G.pxActorMarks.indexOf(HZ._m)<0){ HZ._m={o:HZ.t,ch:'!',col:'#e74c3c'}; HZ._m2={o:HZ.v,ch:'?',col:'#74b9ff'}; } if(G.pxActorMarks.indexOf(HZ._m)<0) G.pxActorMarks.push(HZ._m,HZ._m2); } });
function hzCaught(){ var v=HZ.v, t=HZ.t; HZ.ph=1; t.storyAI=true; t.role='idle'; t.state='talk'; t.talkT=1e9; t.gaveUp=false; say(t,pk(t.giveLines),3); Y.stat.hirsiz++; save();
  var fast=HZ.T<12; peds.forEach(function(p){ if(p!==v&&p!==t&&!p.cop&&p.state!=='dead'&&D(p,pl)<240&&Math.random()<0.7){ p.state='talk'; p.talkT=3; p.a=Math.atan2(pl.y-p.y,pl.x-p.x); say(p,pk(['Helal olsun!','Bravo delikanlı!','Alkışlar!!','Mahallenin aslanı!','Videoya aldım, Cıvıl\'a atıyorum!','Böyle adam kalmadı!']),2.8); } });
  if(G.repChange) repChange(districtAt(pl.x,pl.y),3); if(G.rep2) rep2('mahalle',2,'Hırsızı yakaladın');
  if(G.epicMoment) epicMoment(fast?'MAHALLENİN KAHRAMANI':'HIRSIZ YAKALANDI',fast?'12 saniyede yakalandı · halk ayakta':'Halk seni alkışlıyor',fast?'#ff5d5d':'#ffd23f');
  setTimeout(function(){ if(!HZ) return; var V=HZ.v; V.a=Math.atan2(pl.y-V.y,pl.x-V.x); var pay=HZ.loot>150?Math.round(HZ.loot*0.3):50;
    if(G.showDialog) showDialog([[{n:V.name,col:V.col,skin:V.skin,hair:V.hair,style:V.style==='scarf'?'long':'short',tc:'#74b9ff'},'Allah razı olsun evladım! Çantamda bu ayın kirası vardı. Al şunu, hayır deme!',{opts:[
      {t:'Ödülü al ('+fm(pay)+')',tag:'+'+fm(pay),tagc:'#7CFC7C',fn:function(){ addMoney(pay,pl.x,pl.y-20); }},
      {t:'"Gerek yok teyze, bu mahallede herkes birbirine yardım eder."',tag:'İtibar ↑↑',tagc:'#ffd23f',mem:'Mahalle bunu konuşacak',fn:function(){ if(G.repChange) repChange(districtAt(pl.x,pl.y),3); if(G.rep2) rep2('esnaf',1,'Ödül almadı'); }}]}]],function(){ hzPolice(); }); else hzPolice(); },1600);
  post('@yeditepe_ihbar',pk(['Az önce sokakta biri hırsızı '+Math.round(HZ.T)+' saniyede yakaladı. Teyzenin çantası kurtuldu, kahvehane ayakta alkışladı! 👏','Yeditepe\'de kapkaççı kaçamadı! Görgü tanığı: "Bir çocuk geldi, şimşek gibi." Polis 3 dakikada geldi.']),{likes:900+Math.floor(Math.random()*2400),good:true});
  log('Sokakta hırsızı yakaladın. Halk alkışladı.',true); }
function hzPolice(){ if(!HZ) return; var t=HZ.t; var q=G.randomNodePoint&&randomNodePoint(t.x,t.y,120,260); if(q&&G.makeVeh&&VT.polis){ var pv=makeVeh('polis',q.x,q.y,0); pv.siren=true; pv.mode='park'; pv.keep=true; HZ.pv=pv; }
  toast('🚓 Polis geldi, hırsızı götürüyor.',2.6); say(t,'Abi bir dahakine bari başka mahalle...',3); setTimeout(function(){ if(!HZ) return; var i=peds.indexOf(HZ.t); if(i>=0){ HZ.t.keep=false; HZ.t.state='dead'; peds.splice(i,1); } if(HZ.pv){ HZ.pv.siren=false; HZ.pv.keep=false; HZ.pv.mode='patrol'; } toast('Hırsız gözaltında. Mahalle sana bir çay borçlu.',2.6); hzClear(); },4500); }
function hzClear(){ if(!HZ) return; [HZ.v,HZ.t].forEach(function(p){ if(!p) return; p.keep=false; p.storyAI=false; if(p.state!=='dead'){ p.state='walk'; p.talkT=0; } }); var i=G.pxActorMarks.indexOf(HZ._m); if(i>=0) G.pxActorMarks.splice(i,2); HZ=null; }
G.hirsizDbg={start:function(){ hzCd=0; hzStart(); return HZ; },st:function(){ return HZ; },catchIt:function(){ if(HZ) hzCaught(); }};

// ================= 4) BALIK TUTMA =================
var FISH=[ // ad, renk, kg aralığı, ₺/kg, nadirlik ağırlığı, mevsim (0=her zaman, 'k'=kış)
 ['İstavrit','#9fb3c8',[0.1,0.3],70,30,0],['Hamsi','#7f9bb3',[0.05,0.15],90,26,'k'],['İstavrit sürüsü','#a9bfd4',[0.4,0.9],60,8,0],['Çipura','#c9c9a8',[0.3,0.9],180,14,0],
 ['Levrek','#b7c4cf',[0.5,1.6],220,10,0],['Palamut','#5e7fa8',[0.8,2.2],160,9,'k'],['Lüfer','#6d8fb0',[0.6,2.4],320,5,'k'],['Kalkan','#8c7a5b',[1.5,4],380,2,0],
 ['Eski lastik','#2b2b2b',[1,1],0,6,0],['Su dolu bot','#6b4a2b',[0.5,0.5],0,4,0],['Kayıp cüzdan','#7b3f20',[0.2,0.2],0,1.2,0],['ALTIN LÜFER','#ffcf3f',[2.5,3.5],0,0.35,0]];
function winter(){ var m=new Date().getMonth(); return m>=10||m<=2; }
function rollFish(){ var L=FISH.filter(function(f){ return f[5]!=='k'||winter(); }), tot=0; L.forEach(function(f){ tot+=f[4]; }); var r=Math.random()*tot; for(var i=0;i<L.length;i++){ r-=L[i][4]; if(r<=0) return L[i]; } return L[0]; }
function nearWater(x,y){ var tx=Math.floor(x/T), ty=Math.floor(y/T); for(var dy=-2;dy<=3;dy++) for(var dx=-2;dx<=2;dx++){ if(tget(tx+dx,ty+dy)===WATER) return true; } return false; }
function onPier(){ return G.tget&&(tget(Math.floor(pl.x/T),Math.floor(pl.y/T))===PIER); }
var FS=null; // {ph:'cast'|'wait'|'bite'|'reel'|'res', t, ...}
interactProviders.push(function(){ if(pl.veh||busy()||FS) return null; if(!onPier()&&!nearWater(pl.x,pl.y)) return null; if(G.PIER_XY) for(var q in PIER_XY) if(Math.hypot(PIER_XY[q].x-pl.x,PIER_XY[q].y-pl.y)<44) return null; return {label:Y.olta?'🎣 Olta at':'🎣 Balık tut (olta ₺150)',pri:3.6,x:pl.x,y:pl.y,fn:fishStart}; });
function fishStart(){ if(!Y.olta){ if(money<150){ toast('Olta için '+fm(150)+' lazım. İskeledeki amcalar ödünç vermiyor.',2.6); return; } money-=150; Y.olta=1; save(); toast('🎣 Olta + yem kutusu aldın. Rast gele!',2.4); sfx&&sfx('cash'); }
  if(Y.kova.length>=10){ toast('Kova dolu (10 balık). Önce sat: Perşembe/Cumartesi pazarı ya da iskele balıkçısı.',3); return; }
  G.__fullOV=true; FS={ph:'cast',t:0,wait:rr(2.2,6),bob:0,ten:0.3,prog:0,fishF:null,fx:0.5,fv:0,hold:false,miss:0}; paused=true; stick=null; if(G.held){ held.attack=held.enter=held.run=false; } }
function fishEnd(){ FS=null; G.__fullOV=false; paused=!!(G.menuUI||G.dlg); }
var FB=document.createElement('canvas'); FB.width=180; FB.height=96; var fb=FB.getContext('2d');
function sky(h){ return h<5||h>=21?['#0d1530','#1d2a52','#28406a']:h<7?['#3a2f5a','#c86b6b','#f2a65a']:h<17?['#4f8fd0','#8fc3ef','#cfe8f7']:h<19?['#5b4a8a','#e07a5f','#f5c26b']:['#1d2350','#563d7c','#d06a6a']; }
function fishScene(dt){ var c=fb, h=hour(), S=sky(h), t=(G.time||0); c.imageSmoothingEnabled=false;
  for(var y=0;y<40;y++){ c.fillStyle=y<14?S[0]:y<28?S[1]:S[2]; c.fillRect(0,y,180,1); }
  var night=h<6||h>=20; if(night){ c.fillStyle='#f4f1d0'; c.fillRect(140,8,6,6); c.fillStyle=S[0]; c.fillRect(142,8,4,4); for(var i=0;i<14;i++){ c.fillStyle=(i+Math.floor(t*2))%5?'#fff':'#9ab'; c.fillRect((i*37)%180,(i*13)%26,1,1); } }
  else { c.fillStyle='#ffe7a0'; c.fillRect(140,h<12?10:16,8,8); c.fillStyle='#fff6d0'; c.fillRect(141,(h<12?11:17),6,6); }
  // karşı kıyı silueti + minare
  c.fillStyle=night?'#141a30':'#4b5d78'; for(var x=0;x<180;x+=6){ var hh=6+((x*7)%9); c.fillRect(x,40-hh,6,hh); } c.fillRect(60,24,2,16); c.fillRect(59,24,4,1); c.fillRect(100,28,10,12); c.fillStyle=night?'#ffd87a':'#e8eef4'; for(x=2;x<180;x+=11) if((x*3)%4) c.fillRect(x,36,1,1);
  // deniz
  for(y=40;y<96;y++){ var k=(y-40)/56; c.fillStyle=night?(y%3?'#0e2244':'#12305a'):(y%3?'#1f5f8b':'#2a74a5'); c.fillRect(0,y,180,1); }
  for(i=0;i<40;i++){ var wx=((i*29+t*12*(1+(i%3)))%200)-10, wy=42+(i*11)%52; c.fillStyle=night?'rgba(150,180,255,.35)':'rgba(220,240,255,.55)'; c.fillRect(wx,wy,3+(i%3),1); }
  // iskele + oyuncu
  c.fillStyle='#5a3d24'; c.fillRect(0,58,48,5); c.fillStyle='#7a5434'; c.fillRect(0,58,48,1); for(x=4;x<48;x+=10){ c.fillStyle='#3e2a18'; c.fillRect(x,63,3,33); }
  var px0=36, py0=40; c.fillStyle='#1b1424'; c.fillRect(px0-1,py0-1,9,19); var L=G.plLook||{}; c.fillStyle=L.shirt||'#c0392b'; c.fillRect(px0,py0+6,7,7); c.fillStyle=L.pants||'#2c3e50'; c.fillRect(px0,py0+13,7,5); c.fillStyle=L.skin||'#e0ac85'; c.fillRect(px0+1,py0,5,6); c.fillStyle=L.hair||'#2a1a10'; c.fillRect(px0+1,py0,5,2);
  // olta
  var tipX=px0+30, tipY=py0-8-(FS&&FS.ph==='reel'?Math.round(4*FS.ten):0); c.strokeStyle='#d9c08a'; c.lineWidth=1; c.beginPath(); c.moveTo(px0+6,py0+8); c.lineTo(tipX,tipY); c.stroke();
  if(FS){ var bx=FS.ph==='cast'?tipX+(110-tipX)*Math.min(1,FS.t/0.6):110+(FS.ph==='reel'?(FS.fx-0.5)*50:0), by=FS.ph==='cast'?tipY+(56-tipY)*Math.min(1,FS.t/0.6)-Math.sin(Math.min(1,FS.t/0.6)*Math.PI)*24:56;
    if(FS.ph==='wait') by+=Math.round(Math.sin(t*3)); if(FS.ph==='bite') by+=Math.round(2+Math.sin(t*30)*2);
    c.strokeStyle='rgba(240,240,240,.7)'; c.beginPath(); c.moveTo(tipX,tipY); c.quadraticCurveTo((tipX+bx)/2,Math.max(tipY,by)-(FS.ph==='reel'?-6:8),bx,by); c.stroke();
    if(FS.ph!=='reel'){ c.fillStyle='#fff'; c.fillRect(Math.round(bx)-1,Math.round(by)-3,3,3); c.fillStyle='#e74c3c'; c.fillRect(Math.round(bx)-1,Math.round(by)-1,3,2); }
    if(FS.ph==='bite'||FS.ph==='reel'){ for(i=0;i<6;i++){ c.fillStyle='rgba(255,255,255,.8)'; c.fillRect(Math.round(bx+Math.cos(i+t*8)*(4+i)),Math.round(by+2+Math.sin(i*2+t*8)*2),1,1); } }
    if(FS.ph==='reel'){ c.fillStyle='rgba(10,20,30,.55)'; var fx=Math.round(bx), fy=Math.round(by+6); c.fillRect(fx-6,fy,12,4); c.fillRect(fx+6,fy-1,3,6); } }
  return FB; }
function fishPanel(){ var w=Math.min(620,W-24-(G.insL||0)-(G.insR||0)), h=Math.min(360,H-40), x=(W-w)/2, y=(H-h)/2; return {x:x,y:y,w:w,h:h}; }
topHudHooks.push(function(){ if(!FS) return; var now=performance.now(), dt=Math.min(0.05,(now-(FS.l||now))/1000); FS.l=now; FS.t+=dt; fishTick(dt);
  ctx.save(); ctx.setTransform(G.RS||1,0,0,G.RS||1,0,0); ctx.fillStyle='rgba(6,8,14,.72)'; ctx.fillRect(0,0,W,H);
  var P=fishPanel(); ctx.fillStyle='#0f1420'; rrect(ctx,P.x-4,P.y-4,P.w+8,P.h+8,14); ctx.fill(); ctx.strokeStyle='#3fa7d6'; ctx.lineWidth=3; rrect(ctx,P.x-4,P.y-4,P.w+8,P.h+8,14); ctx.stroke();
  var sc=fishScene(dt), ih=P.h-74, iw=P.w; ctx.imageSmoothingEnabled=false; var sh=Math.min(ih,iw*96/180); ctx.save(); rrect(ctx,P.x,P.y,iw,sh,10); ctx.clip(); ctx.drawImage(sc,0,0,180,96,P.x,P.y,iw,sh); ctx.restore();
  // başlık
  ctx.fillStyle='rgba(10,14,22,.85)'; rrect(ctx,P.x+10,P.y+10,170,26,8); ctx.fill(); ctx.fillStyle='#7fd3f7'; ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('🎣 Balık · kova '+Y.kova.length+'/10',P.x+20,P.y+23.5);
  var by=P.y+sh+8, msg='', sub='';
  if(FS.ph==='cast'||FS.ph==='wait'){ msg='Bekle... şamandırayı izle'; sub=pk2(['Sabır, balıkçının yarısıdır.','Martılar da izliyor.','Rüzgâr poyraz, balık dipte.']); }
  else if(FS.ph==='bite'){ msg='VURDU! ŞİMDİ DOKUN!'; sub='Geç kalma'; }
  else if(FS.ph==='reel'){ msg='Basılı tut: makarayı sar · bırak: ip gevşesin'; sub='İbre yeşilde kalsın, kopmasın'; }
  else if(FS.ph==='miss'){ msg=FS.why||'Kaçtı!'; sub='Bir daha at'; }
  ctx.fillStyle=FS.ph==='bite'?'#ffd23f':'#f4f6fb'; ctx.font='bold '+(FS.ph==='bite'?18:15)+'px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(msg,P.x+P.w/2,by+14); ctx.fillStyle='#9fb0c4'; ctx.font='12px system-ui,sans-serif'; ctx.fillText(sub,P.x+P.w/2,by+34);
  if(FS.ph==='reel'){ var bw=Math.min(300,P.w-40), bx=P.x+P.w/2-bw/2, bY=by+44; ctx.fillStyle='#222a38'; rrect(ctx,bx,bY,bw,12,6); ctx.fill(); ctx.fillStyle='#2e7d32'; ctx.fillRect(bx+bw*0.3,bY,bw*0.42,12); ctx.fillStyle='#c0392b'; ctx.fillRect(bx+bw*0.86,bY,bw*0.14,12);
    ctx.fillStyle='#fff'; ctx.fillRect(bx+bw*FS.ten-2,bY-4,4,20); var pw=P.w-24; ctx.fillStyle='#1a2230'; ctx.fillRect(P.x+12,P.y+sh-10,pw,6); ctx.fillStyle='#3fa7d6'; ctx.fillRect(P.x+12,P.y+sh-10,pw*FS.prog,6); }
  if(FS.ph==='res') drawCatch(P);
  // kapat
  var cb=closeBtn(); ctx.fillStyle='rgba(20,26,40,.95)'; rrect(ctx,cb.x,cb.y,cb.w,cb.h,8); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.25)'; ctx.lineWidth=1; rrect(ctx,cb.x,cb.y,cb.w,cb.h,8); ctx.stroke(); ctx.fillStyle='#e8eef4'; ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('Bırak ✕',cb.x+cb.w/2,cb.y+cb.h/2+1);
  ctx.restore(); });
var pkm={}; function pk2(a){ var k=a[0]; if(!pkm[k]||pkm[k].t<performance.now()){ pkm[k]={v:pk(a),t:performance.now()+4000}; } return pkm[k].v; }
function closeBtn(){ var P=fishPanel(); return {x:P.x+P.w-92,y:P.y+10,w:82,h:28}; }
function fishTick(dt){ if(FS.ph==='cast'&&FS.t>0.6){ FS.ph='wait'; FS.t=0; try{ tone(220,0.05,'sine',0.03); }catch(e){} }
  else if(FS.ph==='wait'&&FS.t>FS.wait){ FS.ph='bite'; FS.t=0; FS.fishF=rollFish(); try{ tone(880,0.06,'square',0.05); }catch(e){} if(G.haptic) try{ haptic(30); }catch(e){} }
  else if(FS.ph==='bite'&&FS.t>0.85){ FS.ph='miss'; FS.t=0; FS.why='Geç kaldın, yemi alıp kaçtı.'; }
  else if(FS.ph==='reel'){ var f=FS.fishF, pull=0.35+(f[3]>250?0.35:f[3]>150?0.2:0)+(f[0]==='ALTIN LÜFER'?0.5:0); FS.fv+=(Math.random()-0.5)*dt*6; FS.fv*=0.96; FS.fx=Math.max(0,Math.min(1,FS.fx+FS.fv*dt));
    FS.ten+=(FS.hold?0.75:-0.6)*dt+Math.max(0,Math.sin((G.time||0)*2.3+FS.fx*6))*pull*dt*0.9; FS.ten=Math.max(0,Math.min(1,FS.ten));
    var ok=FS.ten>0.3&&FS.ten<0.72; FS.prog+=ok?dt*(0.2+(FS.hold?0.12:0)):-dt*0.06; FS.prog=Math.max(0,FS.prog);
    if(FS.ten>=0.99){ FS.ph='miss'; FS.t=0; FS.why='Misina koptu! Çok sert çektin.'; try{ tone(120,0.2,'sawtooth',0.05); }catch(e){} }
    else if(FS.ten<=0.01&&FS.prog<0.9){ FS.miss+=dt; if(FS.miss>1.6){ FS.ph='miss'; FS.t=0; FS.why='İp gevşedi, balık kaçtı.'; } } else FS.miss=0;
    if(FS.prog>=1){ FS.ph='res'; FS.t=0; var kg=+(rr(f[2][0],f[2][1])).toFixed(2); FS.got={n:f[0],c:f[1],kg:kg,v:Math.round(kg*f[3])}; try{ tone(660,0.08,'square',0.05); setTimeout(function(){ tone(990,0.12,'square',0.05); },90); }catch(e){} } }
  else if(FS.ph==='miss'&&FS.t>1.8){ FS.ph='cast'; FS.t=0; FS.wait=rr(2.2,6); FS.ten=0.3; FS.prog=0; FS.miss=0; } }
function resBtns(){ var P=fishPanel(), w=Math.min(170,(P.w-50)/2), y=P.y+P.h-48; return [{x:P.x+P.w/2-w-8,y:y,w:w,h:38},{x:P.x+P.w/2+8,y:y,w:w,h:38}]; }
function drawFishSprite(c,x,y,s,col,n){ if(window.ikonCiz&&window.BALIK_IKON&&BALIK_IKON[n]&&ikonCiz(c,BALIK_IKON[n],x,y,26*s)){ if(n==='ALTIN LÜFER'){ c.save(); c.globalCompositeOperation='source-atop'; c.restore(); } return; } var junk=/lastik|bot|cüzdan/.test(n); c.save(); c.translate(x,y); var r=function(a,b,w,h,cl){ c.fillStyle=cl; c.fillRect(Math.round(a*s),Math.round(b*s),Math.ceil(w*s),Math.ceil(h*s)); };
  if(n==='Eski lastik'){ r(-8,-8,16,16,'#1b1b1b'); r(-5,-5,10,10,'#0f1420'); r(-8,-8,16,2,'#3a3a3a'); }
  else if(n==='Su dolu bot'){ r(-8,-3,16,7,'#6b4a2b'); r(-9,-5,8,2,'#6b4a2b'); r(-8,3,16,1,'#3b2a18'); r(-6,-1,4,1,'#9fd8ff'); }
  else if(n==='Kayıp cüzdan'){ r(-7,-5,14,10,'#7b3f20'); r(-7,-5,14,2,'#9a5a30'); r(2,-2,3,3,'#ffd23f'); r(-5,1,8,1,'#2ecc71'); }
  else { r(-10,-3,16,6,'#1b1424'); r(-9,-4,14,8,'#1b1424'); r(-9,-3,14,6,col); r(-9,-3,14,1,'#ffffff55'); r(-8,1,12,2,shadeC(col)); r(5,-4,5,8,col); r(6,-5,2,10,col); r(-7,-1,2,2,'#111'); r(-7,-1,1,1,'#fff'); r(-2,-5,5,1,shadeC(col)); if(n==='ALTIN LÜFER'){ r(-12,-7,1,1,'#fff'); r(12,6,1,1,'#fff'); r(0,-9,1,1,'#fff7c0'); } }
  c.restore(); }
function shadeC(h){ var n=parseInt(h.slice(1,7),16); return 'rgb('+((n>>16&255)*0.7|0)+','+((n>>8&255)*0.7|0)+','+((n&255)*0.7|0)+')'; }
function drawCatch(P){ var g=FS.got, cx=P.x+P.w/2, cy=P.y+P.h*0.32; ctx.fillStyle='rgba(8,10,16,.88)'; rrect(ctx,P.x+20,P.y+20,P.w-40,P.h-40,12); ctx.fill(); ctx.strokeStyle=g.n==='ALTIN LÜFER'?'#ffcf3f':'#3fa7d6'; ctx.lineWidth=2; rrect(ctx,P.x+20,P.y+20,P.w-40,P.h-40,12); ctx.stroke();
  var s=Math.max(4,Math.min(7,Math.floor(P.w/90))); drawFishSprite(ctx,cx,cy,s,g.c,g.n); ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle=g.n==='ALTIN LÜFER'?'#ffcf3f':'#fff'; ctx.font='900 20px system-ui,sans-serif'; ctx.fillText(g.n,cx,cy+s*12); ctx.font='13px system-ui,sans-serif'; ctx.fillStyle='#b8c6d6';
  ctx.fillText(g.v>0?(g.kg+' kg · tezgâhta ~'+fm(g.v)):g.n==='Kayıp cüzdan'?'İçinde para ve bir vesikalık. Sahibini bulmak sana kalmış.':g.n==='ALTIN LÜFER'?'Efsane. İskeledeki amcalar 40 yıldır görmedi.':'Denizi temizledin. Çevre sana teşekkür ediyor.',cx,cy+s*12+22);
  var B=resBtns(), L=g.v>0||g.n==='ALTIN LÜFER'?['Kovaya at','Denize bırak']:g.n==='Kayıp cüzdan'?['Parayı al','Karakola teslim et']:['Çöpe at','—'];
  B.forEach(function(b,i){ if(L[i]==='—') return; ctx.fillStyle=i?'#1f2a3c':'#2e7d32'; rrect(ctx,b.x,b.y,b.w,b.h,9); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 13px system-ui,sans-serif'; ctx.fillText(L[i],b.x+b.w/2,b.y+b.h/2+1); }); }
function catchAct(i){ var g=FS.got; Y.stat.balik++;
  if(g.n==='Kayıp cüzdan'){ if(i===0){ addMoney(Math.round(rr(80,260)),pl.x,pl.y-20); toast('Parayı aldın. Vesikalıktaki amca sana bakıyor gibi.',2.6); } else { if(G.repChange) repChange(districtAt(pl.x,pl.y),4); toast('Cüzdanı karakola bıraktın. Sahibi arayıp teşekkür edecek.',3); later(40,function(){ if(G.notify) notify('📞 Bilinmeyen numara','Cüzdanımı bulmuşsunuz! İçindeki fotoğraf rahmetli eşimin... Allah razı olsun.','#7CFC7C','sms'); addMoney(150,pl.x,pl.y-20); }); } }
  else if(g.v>0||g.n==='ALTIN LÜFER'){ if(i===0){ Y.kova.push({n:g.n,kg:g.kg,v:g.n==='ALTIN LÜFER'?2500:g.v}); toast('Kovaya: '+g.n+' ('+g.kg+' kg)',2); if(g.n==='ALTIN LÜFER'){ if(G.epicMoment) epicMoment('ALTIN LÜFER!','40 yılda bir · Yeditepe efsanesi',"#ffcf3f"); post('@iskele_amcalari','40 yıldır bu iskeledeyim, ALTIN LÜFER ilk defa gördüm! Çocuk tuttu, ellerim titriyor. 🐟✨',{likes:4800,good:true}); log('ALTIN LÜFER tuttun!',true); } }
    else { if(G.repChange) repChange(districtAt(pl.x,pl.y),1); toast(pk(['Balık sana teşekkür edip daldı.','"Büyü de gel" dedin. Klasik.']),2.2); } }
  save(); FS.ph='cast'; FS.t=0; FS.wait=rr(2.2,6); FS.ten=0.3; FS.prog=0; FS.got=null; if(Y.kova.length>=10){ toast('Kova doldu! Satma vakti.',2.4); fishEnd(); } }
function fishTapAt(x,y){ if(!FS) return false; var cb=closeBtn(); if(x>=cb.x&&x<=cb.x+cb.w&&y>=cb.y&&y<=cb.y+cb.h){ fishEnd(); return true; }
  if(FS.ph==='bite'){ FS.ph='reel'; FS.t=0; FS.ten=0.45; FS.prog=0.05; FS.fx=0.5; return true; }
  if(FS.ph==='res'){ var B=resBtns(); for(var i=0;i<2;i++){ var b=B[i]; if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){ catchAct(i); return true; } } return true; }
  if(FS.ph==='wait'&&FS.t>0.4){ FS.ph='miss'; FS.t=0; FS.why='Erken çektin! Balık ürktü.'; } return true; }
uiTaps.unshift(function(x,y){ if(!FS) return false; return fishTapAt(x,y); });
function pdown(e){ if(FS){ FS.hold=true; } if(BH&&BH.sit) BH.touch=true; } function pup(){ if(FS) FS.hold=false; }
window.addEventListener('pointerdown',pdown,true); window.addEventListener('pointerup',pup,true); window.addEventListener('pointercancel',pup,true);
window.addEventListener('keydown',function(e){ if(!FS) return; if(e.key===' '||e.key==='e'||e.key==='Enter'){ e.preventDefault(); FS.hold=true; if(!e.repeat) fishTapAt(-9,-9); } if(e.key==='Escape') fishEnd(); },true);
window.addEventListener('keyup',function(e){ if(FS&&(e.key===' '||e.key==='e'||e.key==='Enter')) FS.hold=false; },true);
// iskele balıkçısı: her gün alır (düşük fiyat)
interactProviders.push(function(){ if(pl.veh||busy()||FS||!Y.kova.length||!onPier()) return null; return {label:'Balıkları iskeleye sat ('+Y.kova.length+')',pri:3.7,x:pl.x,y:pl.y,fn:function(){ sellFish(0.75,'İskele balıkçısı'); }}; });
function kovaVal(m){ var s=0; Y.kova.forEach(function(f){ s+=Math.round(f.v*m); }); return s; }
function sellFish(m,who){ if(!Y.kova.length){ toast('Kovan boş.',1.8); return 0; } var v=kovaVal(m), n=Y.kova.length; Y.kova=[]; save(); addMoney(v,pl.x,pl.y-20); toast(who+' '+n+' balığı aldı: +'+fm(v),2.8); sfx&&sfx('cash'); return v; }
G.y2SellFish=sellFish; G.y2KovaVal=kovaVal;
G.fishDbg={start:function(){ fishStart(); },st:function(){ return FS; },bite:function(){ if(FS){ FS.ph='wait'; FS.t=99; } },win:function(n){ if(FS){ FS.fishF=n?FISH.filter(function(f){ return f[0]===n; })[0]:FISH[3]; FS.ph='reel'; FS.prog=0.999; FS.ten=0.5; } },tap:fishTapAt};

// ================= 5) ARSA + BAHÇE =================
var CROPS={domates:{n:'Domates',sec:6*60,tohum:20,v:45,col:'#e74c3c'},biber:{n:'Biber',sec:5*60,tohum:15,v:35,col:'#2ecc71'},marul:{n:'Marul',sec:3*60,tohum:10,v:22,col:'#8bc34a'},cilek:{n:'Çilek',sec:10*60,tohum:35,v:90,col:'#ff4d6d'},karpuz:{n:'Karpuz',sec:16*60,tohum:50,v:160,col:'#3b8f3b'}};
var PLOTS=[];
function findPlots(){ PLOTS=[]; var dists=['Değirmenbahçe','Çınaraltı','Yeşiltepe','Sahil Mahallesi','Merkez Mahallesi','Eski Çarşı','Eski Liman'], used=[];
  function free(tx,ty){ for(var y=ty;y<ty+2;y++) for(var x=tx;x<tx+3;x++){ var t=tget(x,y); if(t!==GRASS&&t!==PARK) return false; } var x0=tx*T, y0=ty*T, x1=x0+3*T, y1=y0+2*T; for(var i=0;i<buildings.length;i++){ var b=buildings[i]; if(b.x<x1&&b.x+b.w>x0&&b.y<y1&&b.y+b.h>y0) return false; } return true; }
  for(var di=0;di<dists.length&&PLOTS.length<3;di++){ if(PLOTS.some(function(p){ return p.d===dists[di]; })) continue; var found=null; for(var ty=2;ty<MH-4&&!found;ty+=1) for(var tx=2;tx<MW-4&&!found;tx+=1){ if(districtAt(tx*T,ty*T)!==dists[di]) continue; if(free(tx,ty)){ var ok=true; PLOTS.forEach(function(p){ if(Math.abs(p.tx-tx)<12&&Math.abs(p.ty-ty)<12) ok=false; }); if(ok) found={tx:tx,ty:ty}; } }
    if(found){ var id='a'+PLOTS.length; PLOTS.push({id:id,tx:found.tx,ty:found.ty,x:(found.tx+1.5)*T,y:(found.ty+1)*T,d:dists[di],price:[4500,6000,8000][PLOTS.length]}); } } }
G.onBoot.push(function(){ try{ findPlots(); }catch(e){ console.warn('arsa',e); } });
G.y2Plots=function(){ return PLOTS; };
function A(p){ return Y.arsa[p.id]; }
function cropStage(s){ if(!s||!s.k) return 0; var C=CROPS[s.k], el=(Date.now()-s.t0)/1000*(s.w?1.35:1); return Math.min(1,el/C.sec); }
interactProviders.push(function(){ if(pl.veh||busy()) return null; for(var i=0;i<PLOTS.length;i++){ var p=PLOTS[i]; if(Math.hypot(pl.x-p.x,pl.y-p.y)<70) return {label:A(p)?'🌱 Bahçem ('+p.d+')':'Satılık arsa: '+fm(p.price),pri:4.2,x:p.x,y:p.y,fn:(function(p){ return function(){ arsaMenu(p); }; })(p)}; } return null; });
function arsaMenu(p){ var a=A(p);
  if(!a){ openMenu({title:'Satılık Arsa · '+p.d,sub:'"Toprağı bereketli, komşusu sakin. İmar yok ama bahçeye engel değil." — Emlakçı Şükrü',col:'#8bc34a',items:[
    {t:'Satın al',d:'6 parsellik bahçe. Ek, sula, topla; ürünü pazarda sat.',price:p.price,closeAfter:true,fn:function(){ if(money<p.price){ toast('Paran yetmiyor: '+fm(p.price),2.4); return false; } money-=p.price; Y.arsa[p.id]={s:[{},{},{},{},{},{}],since:Date.now()}; save(); sfx&&sfx('cash'); toast('🏡 Arsa senin! Tapuyu buzdolabına mıknatısla yapıştırdın.',3); log('Kendi arsanı aldın ('+p.d+').',true); if(G.epicMoment) epicMoment('TOPRAK SAHİBİ','Kendi bahçen artık var 🌱','#8bc34a'); }},
    {t:'Vazgeç',closeAfter:true,fn:function(){}}]}); return; }
  var it=[]; a.s.forEach(function(s,i){ var st=cropStage(s), C=s.k&&CROPS[s.k];
    if(!s.k) it.push({t:'Parsel '+(i+1)+': boş',d:'Tohum ek',fn:function(){ tohumMenu(p,i); return false; }});
    else if(st>=1) it.push({t:'Parsel '+(i+1)+': '+C.n+' HAZIR',d:'Topla → '+C.n+' ×'+(s.w?4:3),fn:function(){ var n=s.w?4:3; Y.urun[s.k]=(Y.urun[s.k]||0)+n; a.s[i]={}; Y.stat.hasat++; save(); toast('🧺 '+n+' '+C.n+' topladın. Pazarda satılır ya da yenir.',2.4); sfx&&sfx('ok'); arsaMenu(p); return false; }});
    else it.push({t:'Parsel '+(i+1)+': '+C.n+' %'+Math.floor(st*100),d:s.w?'Sulandı · büyüyor':'Sula: %35 hızlı büyür',fn:function(){ if(!s.w){ var el=(Date.now()-s.t0); s.w=1; s.t0=Date.now()-el/1.35; save(); toast('💧 Suladın. Toprak kokusu geldi.',1.8); arsaMenu(p); } return false; }}); });
  var tot=0; for(var k in Y.urun) tot+=Y.urun[k]; it.push({t:'Ürünlerin: '+tot+' adet',d:Object.keys(Y.urun).filter(function(k){ return Y.urun[k]>0; }).map(function(k){ return CROPS[k].n+' ×'+Y.urun[k]; }).join(', ')||'Henüz hasat yok',dis:true});
  it.push({t:'Ürün ye (can +5/adet)',d:'Kendi domatesinin tadı başka',fn:function(){ var n=0; for(var k in Y.urun){ n+=Y.urun[k]; Y.urun[k]=0; } if(!n){ toast('Yiyecek ürün yok.',1.6); return false; } pl.hp=Math.min(G.maxHP?maxHP():100,pl.hp+n*5); save(); toast('Bahçeden sofraya: +'+(n*5)+' can',2); return false; }});
  it.push({t:'Kapat',closeAfter:true,fn:function(){}});
  openMenu({title:'🌱 Bahçem · '+p.d,sub:'Bitkiler gerçek zamanla büyür — oyun kapalıyken de.',col:'#8bc34a',items:it}); }
function tohumMenu(p,i){ var a=A(p); openMenu({title:'Tohum seç · Parsel '+(i+1),sub:'Süreler gerçek zamandır. Sulamak hızlandırır.',col:'#8bc34a',items:Object.keys(CROPS).map(function(k){ var C=CROPS[k]; return {t:C.n,d:Math.round(C.sec/60)+' dk · hasatta ~'+fm(C.v*3)+' değer',price:C.tohum,fn:function(){ if(money<C.tohum){ toast('Paran yetmiyor.',1.6); return false; } money-=C.tohum; a.s[i]={k:k,t0:Date.now(),w:0}; save(); toast('🌱 '+C.n+' ektin.',1.8); arsaMenu(p); return false; }}; }).concat([{t:'Geri',fn:function(){ arsaMenu(p); return false; }}])}); }
G.y2SellCrops=function(m,who){ var v=0,n=0; for(var k in Y.urun){ v+=Y.urun[k]*Math.round(CROPS[k].v*m); n+=Y.urun[k]; Y.urun[k]=0; } if(!n){ toast('Satacak ürünün yok.',1.6); return 0; } save(); addMoney(v,pl.x,pl.y-20); toast(who+' '+n+' ürünü aldı: +'+fm(v),2.6); return v; };
G.y2CropCount=function(){ var n=0; for(var k in Y.urun) n+=Y.urun[k]; return n; };
// piksel çizim: çit + toprak sıraları + bitki evreleri
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ for(var i=0;i<PLOTS.length;i++){ var p=PLOTS[i]; if(p.x<wx0-120||p.x>wx1+120||p.y<wy0-120||p.y>wy1+120) continue; if(!p._o) p._o={p:p,draw:drawPlot,big:1}; push(p.x,p.y+T*0.9,2,p._o); } });
function drawPlot(ax,ex,u,v,night,o){ var p=o.p, a=A(p), r=function(x,y,w,h,c){ ax.fillStyle=c; ax.fillRect(Math.round(u+x),Math.round(v+y),w,h); };
  // izometrik dikdörtgen yaklaşık: 3x2 karo → 60x26 piksel
  var W2=58, H2=24; r(-W2/2-1,-H2-1,W2+2,H2+2,'#1b1424');
  r(-W2/2,-H2,W2,H2,a?'#6b4a2b':'#7a8a4a'); if(!a){ for(var k=0;k<30;k++) r(-W2/2+((k*17)%W2),-H2+((k*7)%H2),1,1,'#9aae5a'); r(-8,-H2-12,16,8,'#f3e6c8'); r(-8,-H2-12,16,1,'#fff'); r(-1,-H2-4,2,4,'#5a3d24'); PX.microText&&PX.microText('SATILIK',function(x,y){ r(-7+x,-H2-10+y,1,1,'#c0392b'); }); return; }
  for(var j=0;j<3;j++) r(-W2/2+2,-H2+3+j*7,W2-4,4,'#4e3420');
  a.s.forEach(function(s,i){ var cx=-W2/2+8+(i%3)*19, cy=-H2+5+Math.floor(i/3)*10, st=cropStage(s); if(!s.k) return; var C=CROPS[s.k];
    if(st<0.34){ r(cx,cy,2,1,'#7cb342'); } else if(st<0.67){ r(cx-1,cy-2,4,3,'#689f38'); r(cx,cy-3,2,1,'#8bc34a'); } else { r(cx-2,cy-4,6,5,'#558b2f'); r(cx-1,cy-5,4,1,'#7cb342'); if(st>=1){ r(cx-1,cy-2,2,2,C.col); r(cx+2,cy-3,2,2,C.col); } } if(s.w) r(cx+3,cy+1,1,1,'#64b5f6'); });
  // çit
  for(var x=-W2/2;x<=W2/2;x+=6){ r(x,-H2-4,1,5,'#c9a46a'); r(x,-1,1,4,'#c9a46a'); } r(-W2/2,-H2-3,W2,1,'#a8834f'); r(-W2/2,0,W2,1,'#a8834f'); }

// ================= 6) DENİZ KENARINDAKİ BANK =================
var BANKS=[], BH=null;
G.onBoot.push(function(){ try{ // sahil şeridine denize bakan banklar koy (kıyıdaki kaldırım/park karoları, aralıklı)
  var pref=['Sahil Mahallesi','Eski Liman','Çınaraltı'], cand=[];
  for(var ty=2;ty<MH-1;ty++) for(var tx=2;tx<MW-2;tx++){ var t=tget(tx,ty); if((t===SIDE||t===PARK||t===PLAZA)&&tget(tx,ty+1)===WATER&&tget(tx-1,ty+1)===WATER&&tget(tx+1,ty+1)===WATER){ var x=(tx+0.5)*T, y=(ty+0.55)*T, bad=false; for(var i=0;i<buildings.length;i++){ var b=buildings[i]; if(x>b.x-8&&x<b.x+b.w+8&&y>b.y-8&&y<b.y+b.h+8){ bad=true; break; } } if(!bad) cand.push({x:x,y:y,d:districtAt(x,y)}); } }
  cand.sort(function(a,b){ return (pref.indexOf(a.d)<0?9:pref.indexOf(a.d))-(pref.indexOf(b.d)<0?9:pref.indexOf(b.d)); });
  for(var k=0;k<cand.length&&BANKS.length<5;k++){ var c=cand[k], ok=true; for(var j=0;j<BANKS.length;j++) if(Math.hypot(BANKS[j].x-c.x,BANKS[j].y-c.y)<T*9) ok=false; if(G.PIER_XY) for(var q in PIER_XY) if(Math.hypot(PIER_XY[q].x-c.x,PIER_XY[q].y-c.y)<T*3) ok=false; if(ok) BANKS.push({x:c.x,y:c.y,sea:1}); } }catch(e){ console.warn('bank',e); } });
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ for(var i=0;i<BANKS.length;i++){ var b=BANKS[i]; if(b.x<wx0-60||b.x>wx1+60||b.y<wy0-60||b.y>wy1+60) continue; if(!b._o) b._o={draw:drawSeaBench}; push(b.x,b.y+2,4,b._o); } });
function drawSeaBench(ax,ex,u,v,night){ var s=PX.spr('denizbank',26,16,function(r){ r(1,9,24,3,'#8a5a32'); r(1,9,24,1,'#b07a46'); r(1,6,24,2,'#7a4e2a'); r(1,6,24,1,'#a06a3a'); r(1,3,24,2,'#7a4e2a'); r(1,3,24,1,'#a06a3a'); r(2,3,2,11,'#3a3f48'); r(22,3,2,11,'#3a3f48'); r(2,13,3,1,'#2a2e35'); r(21,13,3,1,'#2a2e35'); r(9,1,8,2,'#d8d2c4'); r(10,1,6,1,'#f4f1e8'); }); PX.pshadow(ax,u,v,12); PX.blitS(ax,ex,s,u,v,night,14,15); }
G.y2Banks=function(){ return BANKS; };
function coupleOn(b){ var h=hour(); return h>=10&&h<23&&!Y.bank[dayKey()+'_'+BANKS.indexOf(b)]; }
function dayKey(){ return G.dayCount||0; }
var CP=null; // çift (2 ekstra yaya)
updHooks.push(function(){ if(BH&&BH.sit) return; var b=null, bd=600; for(var i=0;i<BANKS.length;i++){ var d=Math.hypot(BANKS[i].x-pl.x,BANKS[i].y-pl.y); if(d<bd&&coupleOn(BANKS[i])){ bd=d; b=BANKS[i]; } }
  if(!b){ if(CP){ CP.m.hidden=CP.f.hidden=true; } return; } if(!CP){ CP={m:xp({key:'bankM',name:'',col:'#34495e',pants:'#2c2c2c',skin:'#e0ac85',hair:'#2a1a10',style:'short',male:true}),f:xp({key:'bankF',name:'',col:'#c0392b',pants:'#2c3e50',skin:'#f1c9a5',hair:'#4a2e1b',style:'long',male:false})}; }
  CP.b=b; CP.m.hidden=CP.f.hidden=false; CP.m.x=b.x-7; CP.m.y=b.y-2; CP.f.x=b.x+7; CP.f.y=b.y-2; CP.m.a=CP.f.a=Math.PI/2; CP.m.sit=CP.f.sit=true; if(Math.random()<0.004&&!CP.f.say&&Math.hypot(b.x-pl.x,b.y-pl.y)<200) sayX(CP.f,pk(['Deniz ne güzel...','Martıya bak, simidi kaptı!','Hiç gitmesek buradan.']),2.5); });
interactProviders.push(function(){ if(pl.veh||busy()) return null; if(BH&&BH.sit) return {label:'Kalk',pri:9,x:pl.x,y:pl.y,fn:bankKalk};
  for(var i=0;i<BANKS.length;i++){ var b=BANKS[i]; if(Math.hypot(b.x-pl.x,b.y-pl.y)>40) continue; if(CP&&CP.b===b&&!CP.m.hidden) return {label:'Çifte: "Kalkar mısınız?"',pri:6,x:b.x,y:b.y,fn:function(){ bankScene(b); }}; return {label:'Banka otur, denizi izle',pri:4,x:b.x,y:b.y,fn:function(){ bankSit(b,false); }}; } return null; });
function bankScene(b){ var Fm={n:'Genç adam',col:'#34495e',skin:'#e0ac85',hair:'#2a1a10',style:'short',tc:'#9ec9ff'}, Ff={n:'Genç kadın',col:'#c0392b',skin:'#f1c9a5',hair:'#4a2e1b',style:'long',tc:'#ff9fb8'};
  var give=function(m){ return function(){ if(money<m){ toast('O kadar paran yok.',2); return; } money-=m; sfx&&sfx('cash'); }; };
  showDialog([['sen','Kusura bakmayın... Bu bankı bana bırakır mısınız?'],[Ff,'Neden? Burası herkesin. Bir sürü boş bank var.'],['sen','Biliyorum. Ama ben bunu istiyorum. Arkadaşınla bir dakika konuşabilir miyim?'],
    [Fm,'...Buyur, ne diyeceksen söyle.',{opts:[
      {t:'Cebinden '+fm(500)+' çıkar, avucuna koy',tag:'−'+fm(500),tagc:'#ffd166',fn:give(500),next:[[Fm,'Bu ne şimdi?'],['sen','Akşam yemeği benden. Güzel bir yere götür onu.'],[Fm,'Madem bu kadar paran var... Yüz tane bank alırsın. Niye bu basit bankı istiyorsun?',{opts:[
        {t:'"Huzur."',tag:'Sinematik',tagc:'#ffd23f',mem:'Bazı şeyler parayla anlatılmaz',fn:function(){ CP._why='huzur'; }},
        {t:'"Burada biri bana söz vermişti. Bekliyorum."',tag:'Gizemli',tagc:'#c39bd3',fn:function(){ CP._why='soz'; }},
        {t:'"Bilmem. Deniz bu açıdan daha güzel."',tag:'Sade',tagc:'#cfd6e2',fn:function(){ CP._why='sade'; }}]}]]},
      {t:'"Sadece bir dakika. Rica ediyorum."',tag:'Kibar · şansa bağlı',tagc:'#7CFC7C',fn:function(){ CP._why=Math.random()<0.5?'rica':'red'; }},
      {t:'Vazgeç: "Kusura bakmayın, iyi akşamlar."',fn:function(){ CP._why='vaz'; }}]}]],
    function(){ var w=CP._why; CP._why=null;
      if(w==='red'){ showDialog([[Ff,'Olmaz kardeşim, biz de denizi izliyoruz. Kusura bakma.']]); return; }
      if(w==='vaz'||!w) return;
      var tail=w==='huzur'?[[Fm,'...'],[Fm,'Anladım. Hadi kalkalım, sevgilim. Adam haklı.'],[Ff,'Neye haklı?'],[Fm,'Bilmiyorum. Ama haklı.']]:w==='soz'?[[Fm,'Kolay gelsin o zaman. Umarım gelir.']]:w==='rica'?[[Ff,'Peki peki... Zaten üşüdük. Hadi kalkalım.']]:[[Fm,'Tamam, nasıl istersen.']];
      showDialog(tail,function(){ Y.bank[dayKey()+'_'+BANKS.indexOf(b)]=1; save(); if(CP){ CP.m.hidden=CP.f.hidden=true; } bankSit(b,w==='huzur'); }); }); }
/* her banka oturulabilir: park/meydan bankları + kaldırım bankları + deniz bankları; ayrıca parklara ve meydanlara yeni banklar */
(function(){ if(!G.decor||!G.tiles) return; var have=decor.filter(function(d){ return d.t==='bench'; }), add=0;
  function hh(i,j){ var h=(i*374761393+j*668265263+91*2246822519)|0; h=(h^(h>>>13))*1274126177; h=h^(h>>>16); return (h>>>0)/4294967296; }
  for(var j=2;j<MH-2;j++) for(var i=2;i<MW-2;i++){ var t=tget(i,j); if(t!==PARK&&t!==PLAZA) continue; if(hh(i,j)>0.12) continue; var x=(i+0.5)*T, y=(j+0.5)*T, ok=true, k;
    for(k=0;k<have.length&&ok;k++) if(Math.abs(have[k].x-x)<T*2.6&&Math.abs(have[k].y-y)<T*2.6) ok=false;
    for(k=0;k<trees.length&&ok;k++) if(Math.abs(trees[k].x-x)<16&&Math.abs(trees[k].y-y)<16) ok=false;
    if(G.lamps) for(k=0;k<lamps.length&&ok;k++) if(Math.abs(lamps[k].x-x)<20&&Math.abs(lamps[k].y-y)<20) ok=false;
    for(k=0;k<buildings.length&&ok;k++){ var b=buildings[k]; if(x>b.x-14&&x<b.x+b.w+14&&y>b.y-14&&y<b.y+b.h+14) ok=false; }
    if(!ok) continue; var d={t:'bench',x:x,y:y}; decor.push(d); have.push(d); add++; }
  G.__benchAdded=add; })();
G.benchList=function(){ var L=(G.decor||[]).filter(function(d){ return d.t==='bench'; }); if(G.STAT_BANKS) L=L.concat(STAT_BANKS); return L.concat(BANKS); };
interactProviders.push(function(){ if(pl.veh||busy()||(BH&&BH.sit)) return null; var L=benchList(), best=null, bd=30; for(var i=0;i<L.length;i++){ var b=L[i]; if(b.sea) continue; var d=Math.hypot(b.x-pl.x,b.y-pl.y); if(d<bd){ bd=d; best=b; } }
  if(!best) return null; return {label:'🪑 Banka otur',pri:3.6,x:best.x,y:best.y,fn:function(){ bankSit(best,false); if(G.toast) toast(pk(['Oturdun. Biraz soluklan.','Bank soğukmuş ama olsun.','Gelen geçeni izliyorsun.','Bir simit olsa iyiydi.']),2); }}; });
function bankSit(b,cine){ if(pl.veh) return; BH={b:b,sit:true,t:0,cine:cine,ox:pl.x,oy:pl.y}; pl.x=b.x; pl.y=b.y-1; pl.a=Math.PI/2; if(cine){ if(G.epicMoment) epicMoment('HUZUR.','Bazı şeyler parayla anlatılmaz','#f5e6c8'); post('@sahil_gozlemcisi','Sahilde biri bir çifte para verip bankı istedi. "Neden?" dediler. "Huzur" dedi. Sonra oturdu, denize baktı. Hepimiz bir an sustuk. 🌊',{likes:7400,good:true}); log('Deniz kenarında bankı aldın. "Huzur."',true); } else toast('Denizi izliyorsun. Dokununca kalkarsın.',2.2); }
function bankKalk(){ if(!BH) return; BH=null; toast('Kalktın. Biraz hafiflemiş gibisin.',1.8); }
updHooks.push(function(dt){ G.__plSit=!!(BH&&BH.sit); if(!BH||!BH.sit) return; if(Math.hypot(pl.x-BH.b.x,pl.y-BH.b.y)>60||pl.veh||G.__inInterior){ BH=null; G.__plSit=false; return; } BH.t+=dt; pl.x=BH.b.x; pl.y=BH.b.y-1; pl.a=Math.PI/2; if(G.cam){ var tz=(BH.cine?1.25:1.1)*(H/380); cam.zoom+=(tz-cam.zoom)*Math.min(1,dt*0.6); cam.x+=(BH.b.x-cam.x)*Math.min(1,dt); cam.y+=(BH.b.y+(BH.b.sea?70:16)-cam.y)*Math.min(1,dt*0.8); }
  if(BH.t>1&&pl.hp<(G.maxHP?maxHP():100)) pl.hp=Math.min(G.maxHP?maxHP():100,pl.hp+dt*2.5); if(G.heat>0&&BH.t>6) heat=Math.max(0,heat-dt*0.05);
  var c=G.getCtl&&getCtl(); if(c&&(c.mx||c.my)&&BH.t>0.8) bankKalk(); });
topHudHooks.push(function(){ if(!BH||!BH.cine||BH.t>14) return; var a=Math.min(1,BH.t/2,(14-BH.t)/2); ctx.save(); ctx.setTransform(G.RS||1,0,0,G.RS||1,0,0); var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(255,170,90,'+(0.18*a)+')'); g.addColorStop(1,'rgba(60,20,80,'+(0.3*a)+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  var bh=H*0.08*a; ctx.fillStyle='#000'; ctx.fillRect(0,0,W,bh); ctx.fillRect(0,H-bh,W,bh); if(BH.t>3.5){ ctx.globalAlpha=Math.min(1,(BH.t-3.5)/1.5)*a; ctx.fillStyle='#f5e6c8'; ctx.font='italic 16px Georgia,serif'; ctx.textAlign='center'; ctx.fillText('Martılar, vapur düdüğü, karşı kıyının ışıkları...',W/2,H-bh-18); } ctx.restore(); });
G.bankDbg={scene:function(){ var b=BANKS[0]; if(!b) return 'yok'; pl.x=b.x; pl.y=b.y+20; return b; },banks:BANKS};

// ================= 7) EVCİL HAYVAN =================
var PET=null, PNAMES={dog:['Karabaş','Paşa','Zeytin','Boncuk','Çomar','Duman'],cat:['Pamuk','Tarçın','Minnoş','Sütlaç','Fıstık','Tekir']};
function hasAnyHome(){ try{ var K=G.KRdbg&&KRdbg.KR(); return K&&K.homes&&Object.keys(K.homes).length>0; }catch(e){ return false; } }
interactProviders.push(function(){ if(pl.veh||busy()||Y.pet||!G.animals) return null; for(var i=0;i<animals.length;i++){ var a=animals[i]; if((a.kind!=='dog'&&a.kind!=='cat')||a.owner||a.kpThief||a.mine||a.hidden||a.state==='chase'||a.state==='run'||a.calm>0) continue; if(Math.hypot(a.x-pl.x,a.y-pl.y)<30) return {label:'🐾 Sahiplen ('+(a.kind==='dog'?'köpek':'kedi')+')',pri:3.2,x:a.x,y:a.y,fn:(function(a){ return function(){ adopt(a); }; })(a)}; } return null; });
function adopt(a){ if(!hasAnyHome()){ toast('Sahiplenmek için önce bir evin olmalı (Telefon → Emlak). Sokakta bırakmak olmaz.',3.2); return; }
  var nm=pk(PNAMES[a.kind]); openMenu({title:'🐾 Sahiplen',sub:'Mama, aşı, sevgi. Ömür boyu bir arkadaş.',col:'#ffb74d',items:[{t:'Adı: '+nm,d:'Aşı + tasma + mama kabı',price:120,closeAfter:true,fn:function(){ if(money<120){ toast('Paran yetmiyor.',1.6); return false; } money-=120; Y.pet={kind:a.kind,n:nm,col:a.col,home:false,mood:70}; save(); a.mine=true; PET=a; a.owner=OWN; toast('🐾 '+nm+' artık seninle! Seni takip edecek.',3); log(nm+' adında bir '+(a.kind==='dog'?'köpek':'kedi')+' sahiplendin.',true); if(G.epicMoment) epicMoment('YENİ DOST: '+nm.toUpperCase(),'Sokaktan eve 🐾','#ffb74d'); }},{t:'Vazgeç',closeAfter:true,fn:function(){}}]}); }
var OWN={x:0,y:0,state:'walk'};
updHooks.push(function(dt){ var P=Y.pet; if(!P){ PET=null; return; } OWN.x=pl.x-10; OWN.y=pl.y+6; OWN.state=G.__inInterior?'inside':'walk';
  if(P.home){ if(PET){ var i=animals.indexOf(PET); if(i>=0) animals.splice(i,1); PET=null; } return; }
  if(!PET||animals.indexOf(PET)<0){ if(G.spawnAnimal){ PET=spawnAnimal(P.kind,pl.x-14,pl.y+8,OWN); PET.col=P.col; PET.mine=true; } }
  if(PET){ PET.owner=OWN; PET.hidden=!!pl.veh; if(pl.veh){ PET.x=pl.veh.x; PET.y=pl.veh.y; } else if(Math.hypot(PET.x-pl.x,PET.y-pl.y)>400){ PET.x=pl.x-14; PET.y=pl.y+8; } if(!PET.say&&Math.random()<dt*0.03) { PET.say=P.kind==='dog'?pk(['Hav!','*kuyruk sallıyor*']):pk(['Miyav.','*mırr*']); PET.sayT=1.4; } } });
interactProviders.push(function(){ if(pl.veh||busy()||!PET||!Y.pet) return null; if(Math.hypot(PET.x-pl.x,PET.y-pl.y)>26) return null; var P=Y.pet; return {label:'🐾 '+P.n,pri:3.3,x:PET.x,y:PET.y,fn:function(){ openMenu({title:'🐾 '+P.n,sub:(P.kind==='dog'?'Köpeğin':'Kedin')+' · mutluluk %'+Math.round(P.mood),col:'#ffb74d',items:[
  {t:'Sev',d:'Mutluluk +10',closeAfter:true,fn:function(){ P.mood=Math.min(100,P.mood+10); save(); PET.say=P.kind==='dog'?'Hav! ❤':'Mırrr ❤'; PET.sayT=2; }},
  {t:'Mama ver',d:'Mutluluk +20',price:15,closeAfter:true,fn:function(){ if(money<15) return false; money-=15; P.mood=Math.min(100,P.mood+20); save(); toast(P.n+' mamayı bitirdi, sana minnetle baktı.',2); }},
  {t:'Evde bırak',d:'Evine dönünce seni karşılar',closeAfter:true,fn:function(){ P.home=true; save(); toast(P.n+' eve gitti. Kapıyı kendisi açtı, sorma.',2.4); }},
  {t:'Kapat',closeAfter:true,fn:function(){}}]}); }}; });
// evde: varsa evin kedisi alanını kullanır (karakter.js ev içi kedi yürüyüşü)
hudHooks.push(function(){ /*menuUI: ev içinde de çalışsın*/ var P=Y.pet; if(!P||!P.home||!G.KRdbg) return; var Hh=KRdbg.HOME&&KRdbg.HOME(); if(!Hh||!Hh.S||Hh.S._petDone) return; var S=Hh.S; S._petDone=1; if(!S.cat){ S.cat={x:S.w*0.5,y:S.h*0.7,a:0,t:0,tx:S.w*0.5,ty:S.h*0.7}; }
  S.acts.push({at:function(){ return S.cat; },label:P.n+' ile oyna',fn:function(){ P.mood=Math.min(100,P.mood+15); save(); pl.hp=Math.min(G.maxHP?maxHP():100,pl.hp+15); toast(P.n+(P.kind==='dog'?' etrafında dönüp duruyor. +15 can':' kucağına kıvrıldı. +15 can'),2.4); }});
  S.acts.push({at:function(){ return {x:S.cat.x+20,y:S.cat.y}; },label:P.n+'\'i yanına al',fn:function(){ P.home=false; save(); toast(P.n+' kapıda seni bekliyor.',2); }});
  toast('🐾 '+P.n+' seni kapıda karşıladı!',2.4); });

// ================= 8) CAMİ İMAMI =================
var IMAM=null;
G.onBoot.push(function(){ try{ var c=buildings.filter(function(b){ return b._mt||(b.name&&/Cami/.test(b.name)); })[0]; if(!c) return; var f=frontOf(c); IMAM=xp({key:'imam',name:'Yusuf İmam',col:'#f3efe6',pants:'#3a3540',skin:'#e0ac85',hair:'#f3efe6',style:'kasket',beard:1,tc:'#c8e6c9',x:f.x+18,y:f.y+6}); IMAM.hx=IMAM.x; IMAM.hy=IMAM.y; }catch(e){} });
var IM_L=['Komşusu açken tok yatan bizden değildir, evlat. Yan daireye bir tabak çorba götür.','Cuma vaazı kısa olacak, söz. Geçen sefer de söz vermiştim ama.','Gençlerin telefonu elinden bırakmadığını söylüyorlar. Ben de bıraktım mı? Bırakmadım. Ezan vakitleri uygulaması var.','Kuran kursuna yeni çocuklar geldi. Biri sordu: "Hocam cennette Wi-Fi var mı?" Ne diyeceğimi bilemedim.','Kızma, öfke ateştir. Söndürmezsen önce seni yakar.','Mahallede bir kavga olursa bana getirin. Sözle çözülmeyen kavga azdır.'];
interactProviders.push(function(){ if(!IMAM||pl.veh||busy()||IMAM.hidden) return null; if(Math.hypot(IMAM.x-pl.x,IMAM.y-pl.y)>40) return null; return {label:'Yusuf İmam',pri:4.4,x:IMAM.x,y:IMAM.y,fn:imamMenu}; });
G.__imamMenu=function(){ imamMenu(); };
function imamMenu(){ var F={n:'Yusuf İmam',col:'#f3efe6',skin:'#e0ac85',hair:'#f3efe6',style:'kasket',beard:1,tc:'#c8e6c9'};
  var nx=G.ezanNext?ezanNext():null;
  showDialog([[F,'Hoş geldin evlat. '+(nx&&nx.n?'Bir sonraki vakit '+nx.n+', '+(nx.hm||'')+'.':'Ezan vakitleri caminin panosunda.')],[F,pk(IM_L),{opts:[
    {t:'Sadaka kutusuna '+fm(50)+' at',tag:'İtibar ↑',tagc:'#7CFC7C',fn:function(){ if(money<50){ toast('Cebinde 50 yok. Hoca: "Niyetin yeter."',2.4); return; } money-=50; if(G.repChange) repChange(districtAt(pl.x,pl.y),2); toast('Hoca: "Allah kabul etsin. Bir yaşlıya yemek olacak."',2.6); }},
    {t:'Dert anlat',tag:'Can +20',tagc:'#ff9fb8',next:[[F,'Dinliyorum... Hm. Evlat, insan yükünü paylaşınca yarıya iner. Gerisini de çayla hallederiz.']],fn:function(){ pl.hp=Math.min(G.maxHP?maxHP():100,pl.hp+20); if(G.heat>0) heat=Math.max(0,heat-0.5); }},
    {t:'"Hocam, mahallede birine yardım lazım mı?"',tag:'İş',tagc:'#ffd166',next:[[F,'Fatma Teyze\'nin tüpü bitmiş, oğlu gurbette. Bir tüp götürsen... Tüpçü köşede.']],fn:function(){ if(G.deliverJob) deliverJob({title:'Fatma Teyze\'ye tüp',who:'Fatma Teyze',pay:120,fragile:40,warn:'Tüp çok sarsıldı, dikkat!',broken:'Evladım tüp ezilmiş ama... yine de sağ ol.',start:'Hoca: "Tüpü sarsmadan götür. Adres haritada."',done:function(){ if(G.repChange) repChange(districtAt(pl.x,pl.y),3); }}); }},
    {t:'Selam verip ayrıl'}]}]]); }
updHooks.push(function(dt){ if(!IMAM) return; var h=hour(); IMAM.hidden=h<5||h>=23; if(!IMAM.say&&Math.random()<dt*0.02&&Math.hypot(IMAM.x-pl.x,IMAM.y-pl.y)<220) sayX(IMAM,pk(['Selamün aleyküm.','Hayırlı akşamlar.','Cemaate beklerim!','Çocuklar, top camiye gelmesin!']),2.4); });

// ================= 9) İHTİYAR HEYETİ KAHVESİ (Çınar altı) =================
var HEY=[];
function heyetOn(){ return G.story&&(story.stage>=3||story.done)&&!(story.missed&&story.missed[2]); }
updHooks.push(function(){ var N=G.AN&&AN.cn; if(!N) return; var on=heyetOn()&&hour()>=8&&hour()<20&&!(G.curM&&curM()&&curM().def&&curM().def.title==='Heyetin Huzurunda');
  if(on&&!HEY.length&&G.SC_DEF){ var T3=(N.tables||[]).filter(function(t){ return t.sit; }); ['hilmi','rasim','nermin'].forEach(function(k,i){ var Dd=SC_DEF[k], t=T3[i]||{x:N.x+(i-1)*50,y:N.y+70}; var p=xp({key:'hey'+k,name:Dd.n,col:Dd.col,pants:Dd.pants,skin:Dd.skin,hair:Dd.hair,style:Dd.style,male:Dd.style!=='long',tc:Dd.tc,x:t.x+(i===1?-14:14),y:t.y+6,sit:true}); p.a=Math.atan2(N.y-p.y,N.x-p.x); p.hk=k; HEY.push(p); }); }
  HEY.forEach(function(p){ p.hidden=!on; }); });
interactProviders.push(function(){ if(!HEY.length||HEY[0].hidden||pl.veh||busy()) return null; for(var i=0;i<HEY.length;i++){ var p=HEY[i]; if(Math.hypot(p.x-pl.x,p.y-pl.y)<40) return {label:'İhtiyar Heyeti\'ne selam ver',pri:5.5,x:p.x,y:p.y,fn:heyetMenu}; } return null; });
function heyetMenu(){ var tr=G.story&&story.heyet||6; openMenu({title:'🌳 İhtiyar Heyeti · Çınar altı',sub:tr>=10?'"Bizim çocuk geldi! Çayını koyun."':'"Otur evlat, çay soğumasın."',col:'#c8d6a0',items:[
  {t:'Heyet çayı',d:'İkram · can +15',closeAfter:true,fn:function(){ pl.hp=Math.min(G.maxHP?maxHP():100,pl.hp+15); toast('Nermin Hoca: "Şekeri az koydum, kalbine iyi gelir."',2.6); }},
  {t:'Akıl danış',d:'Sıradaki adım için Heyet\'in görüşü',closeAfter:true,fn:function(){ var M=G.MISSIONS&&MISSIONS[G.nextMI?nextMI():story.stage]; showDialog([['hilmi',M?'Sıradaki işin: "'+M.title+'". '+M.short:'Senin hikâyen bitti evlat. Artık mahallenin hikâyesini yazıyorsun.'],['rasim',pk(['Önce gözle, sonra el. Ben tersini yaptım, on iki yıl yattım.','Kartal\'la Beton aynı gemide değil. Bunu kullan.','Polise yakalanacaksan bari hikâyesi güzel olsun.'])]]); }},
  {t:'Hacı Rasim ile tavla',d:'Bahis ₺100 · Rasim "emekli" ama zarı hâlâ sıcak',closeAfter:true,fn:function(){ if(money<100){ toast('Rasim: "Parasız tavla oynamam, ciddiyet bozuluyor."',2.4); return; } var w=Math.random()<0.45; money+=w?100:-100; showDialog([['rasim',w?'Mars ettin beni! Bu yaşta... Al paranı, bir daha gel ama.':'Altı-bir! Gençler hep acele eder. Paran bende kaldı, ders de sende.']]); }},
  {t:'Mahalle meselesi dinle',d:'Küçük bir arabuluculuk · itibar',closeAfter:true,fn:function(){ var C=[['Bakkal ile apartman yöneticisi otopark yüzünden küs.','"Sabah 9\'a kadar bakkalın, sonra apartmanın."','"Belediyeye şikâyet etsinler."'],['İki çocuk aynı topun sahibi olduğunu iddia ediyor.','"Top mahallenin. Sırayla oynayın."','"Topu ben alıyorum, bitti."'],['Fırıncı ekmeği 1 lira zamlamış, komşular kızgın.','"Unun fiyatını gösterirse anlarlar. Bir de askıda ekmek koysun."','"Başka fırından alsınlar."']], c=pk(C);
    showDialog([['nermin',c[0]+' Sen olsan ne derdin?',{opts:[{t:c[1],tag:'İtibar ↑',tagc:'#7CFC7C',fn:function(){ if(G.repChange) repChange(districtAt(pl.x,pl.y),2); if(G.story) story.heyet=(story.heyet||6)+1; },next:[['hilmi','Güzel. Böyle olur iş.']]},{t:c[2],tag:'Heyet kaşlarını çattı',tagc:'#ff7675',next:[['nermin','Kolay olanı söyledin evlat. Doğru olanı değil.']]}]}]]); }},
  {t:'Kapat',closeAfter:true,fn:function(){}}]}); }
updHooks.push(function(dt){ if(!HEY.length||HEY[0].hidden) return; if(Math.random()<dt*0.05){ var p=pk(HEY); if(!p.say&&Math.hypot(p.x-pl.x,p.y-pl.y)<260) sayX(p,pk(['Bu çay demlenmemiş.','Muhtarlık seçimi yaklaşıyor, ben yine adayım.','Eskiden bu çınarın altında 40 kişi otururduk.','Gençler bilmez, Beton Bülent\'in babası da müteahhitti.','Kartal\'ın çocukları kibar olmuş, duydun mu?']),3); } });
})();
