// ===== oturma.js — her mekânda otur + eylem (kebapçıdaki yemek sahnesinin genelleştirilmiş hâli) =====
// Oyuncu koltuğa/sandalyeye yürür, oturur, elinde çayı/pastası/kulaklığı olur; süre boyunca baloncukla konuşur, etraftakiler tepki verir;
// sonunda etkisi (can, ruh hâli, itibar...) uygulanır. Yürüyünce kalkarsın. Kayıt gerekmez.
(function(){ var G=window, IN=G.__interiors; if(!IN) return;
function INT(){ return IN.INT; } function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function heal(n){ pl.hp=Math.min(G.maxHP?maxHP():100,pl.hp+n); }
function pay(n){ if(!n) return true; if(money<n){ toast('Paran yetmiyor: '+fmtMoney(n),2); return false; } money-=n; return true; }
var ST=null; // aktif oturma
G.oturDbg={st:function(){ return ST; }}; G.oturStart=function(o){ start(o); };
function start(o){ var I=INT(); if(!I||ST) return; if(!pay(o.cost)) return; var P=I.p; ST={o:o,ph:'goto',t:0,fx:P.x,fy:P.y,id:I.D.id,say:0}; P.say=null;
  // o noktadaki oturan NPC'yi kaldır (çakışma olmasın)
  (I.S.npcs||[]).forEach(function(n){ if(n.sit&&Math.abs(n.x-o.x)<18&&Math.abs(n.y-o.y)<14){ n.hidden=true; ST.hid=n; } }); }
function stop(msg){ var I=INT(); if(I&&I.p){ I.p.sit=false; I.p.holdK=null; } if(ST&&ST.hid) ST.hid.hidden=false; if(msg) toast(msg,2.6); ST=null; }
function tick(){ /*__intHUD oturma*/ var I=INT(); if(!ST) return; if(!I||I.D.id!==ST.id){ ST=null; return; } var now=performance.now(), dt=Math.min(0.1,(now-(ST.lt||now))/1000); ST.lt=now; ST.t+=dt; var P=I.p, o=ST.o;
  if(ST.ph==='goto'){ var q=Math.min(1,ST.t/0.55); P.x=ST.fx+(o.x-ST.fx)*q; P.y=ST.fy+(o.y-ST.fy)*q; P.moving=q<1; if(q>=1){ ST.ph='act'; ST.t=0; P.sit=o.sit!==false; P.a=o.a!==undefined?o.a:Math.PI/2; P.holdK=o.hold||null; if(o.begin) try{ o.begin(I.S); }catch(e){} } return; }
  P.x=o.x; P.y=o.y; P.a=o.a!==undefined?o.a:Math.PI/2; P.moving=false;
  if(ST.ph==='act'){ var dur=o.dur||10; ST.say-=dt; if(ST.say<=0&&o.lines&&o.lines.length){ ST.say=rr2(2.6,4); P.say=pk(o.lines); P.sayT=2.2; }
    if(o.tick) try{ o.tick(I.S,dt,ST.t/dur); }catch(e){}
    if(o.healRate) heal(o.healRate*dt);
    if(Math.random()<dt*0.25){ var nn=(I.S.npcs||[]).filter(function(n){ return !n.hidden&&!n.say&&Math.hypot(n.x-P.x,n.y-P.y)<200; }); if(nn.length&&o.npc){ var n0=pk(nn); n0.say=pk(o.npc); n0.sayT=2.4; } }
    if(ST.t>=dur){ ST.ph='done'; ST.t=0; P.holdK=o.keepHold?o.hold:null; if(o.heal) heal(o.heal); if(o.end) try{ o.end(I.S); }catch(e){} toast((o.doneMsg||'Bitti.')+(o.heal?' +'+o.heal+' can':'')+' · Kalkmak için yürü',3); } }
  var c=G.getCtl&&getCtl(); if(c&&(c.mx||c.my)&&ST.t>0.4){ if(ST.ph==='act'&&o.cancelMsg) toast(o.cancelMsg,2); P.y=o.y+(o.upDy||26); stop(); } }
function rr2(a,b){ return a+Math.random()*(b-a); }
hudHooks.push(tick);
// ---------------- mekân başına oturma eylemleri ----------------
var SEATS={
 kahve:[{label:'Masaya otur: çay + gazete (₺5)',x:380,y:170,a:0,cost:5,dur:12,hold:'cay',healRate:1.2,doneMsg:'Çay bitti, gazeteyi de katladın.',lines:['Bu çay demli olmuş.','Gazete yine kötü haber yazmış.','Ocakçı, bir çay daha!','Burada zaman yavaş akıyor.'],npc:['Delikanlı, tavla bilir misin?','Bu maç şike, söylüyorum.','Çaycı, bize de!','Emekli maaşı yine yetmedi.'],
   tick:function(S,dt,f){ var P=INT().p; if(f>0.5) P.holdK='gazete'; }},
  {label:'Okey masasına kibitzer ol',x:420,y:340,a:-Math.PI/2,dur:10,lines:['Şu taşı atma bence...','Hmm.','Ben olsam bitirirdim.'],npc:['Kibitzer susar, abi!','Sen karışma evlat.','Bak gördün mü, okey geldi!'],doneMsg:'Okey bitti. Kimse sana teşekkür etmedi, normal.',end:function(){ if(G.rep2) rep2('mahalle',0.5,'Kahvede muhabbet'); }}],
 pastane:[{label:'Masaya otur: pasta + çay (₺30)',x:505,y:252,a:Math.PI/2,cost:30,dur:11,hold:'pasta',healRate:2,doneMsg:'Tabak tertemiz. Gül Hanım gülümsedi.',lines:['Bu pasta bir harika!','Kremasına diyecek yok.','Bir dilim daha mı? Yok yok.','Diyet yarın başlıyor.'],npc:['Afiyet olsun!','Ben de aynısından alayım.','Bu masa güneş alıyor, iyi seçtin.'],tick:function(S,dt,f){ var P=INT().p; if(f>0.6) P.holdK='cay'; }}],
 netcafe:[{label:'Bilgisayara otur: oyun oyna (₺10)',x:260,y:160,a:-Math.PI/2,cost:10,dur:14,hold:'kulaklik',doneMsg:'Bir maç kazandın, bir maç kaybettin. Klasik.',lines:['Headshot!','Takım yok bu çocuklarda.','Ping 300, oynanır mı bu?','Bir el daha, son!'],npc:['Abi sesini kıs biraz!','GG!','Bana da yer aç.'],
   end:function(){ if(Math.random()<0.25&&G.civilPost) civilPost('@bit_kafe','Kafede biri 1v5 clutch attı, herkes ayağa kalktı! 🎮',{likes:420}); }}],
 berber:[{label:'Bankta sıra bekle + gazete',x:130,y:292,a:-Math.PI/2,dur:9,hold:'gazete',lines:['Sıra bende miydi?','Kemal Usta yine sohbete daldı.','Gazetede bulmaca yarım kalmış.'],npc:['Abi sıra sende değil, ben geldim önce!','Saçın güzel olacak, merak etme.'],doneMsg:'Sıra geldi... ama senin değil.'}],
 hastane:[{label:'Yatağa uzan: serum (₺100)',x:710,y:78,a:Math.PI/2,cost:100,dur:14,hold:'serum',healRate:4.5,doneMsg:'Serum bitti. Hemşire Selin: "Geçmiş olsun."',lines:['Tavan ne kadar beyazmış.','Hemşire, ne zaman çıkarım?','Hastane yemeği yine çorba.'],npc:['Geçmiş olsun evladım.','Yan yatakta horlayan ben değilim.'],end:function(){ pl.hp=Math.min(G.maxHP?maxHP():100,pl.hp+10); }},
  {label:'Bekleme salonunda otur',x:456,y:350,a:-Math.PI/2,dur:8,healRate:0.6,lines:['Sıra numaram 47.','Ekranda hâlâ 12 yazıyor.'],npc:['Siz de mi acile? Ben 3 saattir buradayım.','Çay ocağı nerede acaba?'],doneMsg:'Sıra numaran çağrıldı... yanlış hastaneymiş.'}],
 plakci:[{label:'Kabinde otur, plak dinle',x:560,y:270,a:Math.PI/2,dur:15,hold:'kulaklik',healRate:0.8,doneMsg:'Plak bitti. İçinde bir şey yerine oturdu.',lines:['Bu kayıt 1974 mü?','Ses sıcacık...','Bunu evde de dinlemeliyim.'],npc:['İyi seçim. O plak benim de favorim.','Kabin boşaldı mı?'],end:function(){ if(G.rep2) rep2('esnaf',0.5,'Plakçıda vakit'); }}],
 balikci:[{label:'Kasaya otur: balık ekmek (₺35)',x:105,y:312,a:Math.PI/2,cost:35,dur:10,hold:'balik',healRate:3,doneMsg:'Balık ekmek bitti. Limon da sıkmıştın, tam oldu.',lines:['Taze taze!','Limon nerede?','Martı bakıyor, vermem.'],npc:['Ekmeğe soğan da koyalım mı?','Bugün palamut bereketli.']}],
 karakol:[{label:'Bankta bekle',x:385,y:402,a:-Math.PI/2,dur:8,lines:['Burada zaman durmuş.','Ifade mi vereceğim, ne?','Çay da vermiyorlar.'],npc:['Sen de mi kimlik yeniletiyorsun?','Bu memur hep böyle yavaş.'],doneMsg:'Kimse seni çağırmadı. Belki de iyi bir şey.',end:function(){ if((G.heat||0)>0) heat=Math.max(0,heat-0.5); }}],
 siginak:[{label:'Kanepede maç izle',x:80,y:110,a:-Math.PI/2,dur:12,hold:'kumanda',healRate:1.5,lines:['Hakem nerede?!','Penaltı o!','Bu takım beni öldürecek.'],npc:['Gol! Gol!'],doneMsg:'Maç bitti. Takımın berabere kaldı, ruhun da.'}],
 tamirci:[{label:'Bekleme sandalyesi: çay iç',x:120,y:110,a:Math.PI/2,dur:9,hold:'cay',healRate:1,lines:['Usta, ne zaman biter?','Bu motor sesi iyi değil.','Yağ kokusu da güzel aslında.'],npc:['Yarım saate biter abi.','Çırak, ustana çay getir!']}],
 halisaha:[{label:'Yedek kulübesine otur',x:330,y:398,a:-Math.PI/2,dur:9,hold:'su',healRate:2,lines:['Hoca beni oyuna al!','Bacaklar kopuyor.','Su verin bana su!'],npc:['Isın, birazdan girersin.','Pas ver de bir gol at!'],doneMsg:'Dinlendin. Hoca hâlâ seni oyuna almadı.'}],
 kulup:[{label:'Kanepeye otur: kokteyl (₺60)',x:860,y:250,a:Math.PI,cost:60,dur:11,hold:'cay',healRate:0.6,doneMsg:'Kokteyl bitti. Müzik devam ediyor.',lines:['DJ işini biliyor.','Bu şarkıyı severim!','Işıklar başımı döndürdü.'],npc:['Dans etmiyor musun?','VIP\'ye geçelim mi?'],begin:function(){ var P=INT().p; P.drinkUntil=0; }}],
 kumar:[{label:'Bara otur: soda (₺15)',x:720,y:470,a:-Math.PI/2,cost:15,dur:8,hold:'su',healRate:1,lines:['Bu gece şanslı hissediyorum.','Biraz ara verelim.','Kemal nerede?'],npc:['Masa seni bekliyor delikanlı.','Kaybetmek de bir sanattır.']}],
 kebap:[]
};
G.SEATS=SEATS;
// her mekâna girişte eylemleri ekle (bir kez)
G.onBoot.push(function(){ var oE=IN.enter; if(!oE) return; IN.enter=function(id){ var r=oE.apply(this,arguments); try{ addActs(); }catch(e){ console.warn('oturma',e); } return r; }; });
var addT=0; hudHooks.push(function(){ /*__intHUD ekleyici*/ var I=INT(); if(!I||!I.S||I.S.__otur) return; addActs(); });
function addActs(){ var I=INT(); if(!I||!I.S||I.S.__otur) return; I.S.__otur=1; var L=SEATS[I.D.id]||[];
  L.forEach(function(o){ I.S.acts.push({label:o.label,x:o.x,y:o.y,r:44,pri:3.4,fn:function(){ if(ST) return; start(o); }}); });
  if(I.D.id==='berber'){ I.S.acts.forEach(function(a){ if(a.label&&a.label.indexOf('Koltuğa otur')===0&&!a.__w){ a.__w=1; var f=a.fn; a.fn=function(){ start({x:307,y:108,a:Math.PI/2,dur:9,hold:'kesim',doneMsg:'Kemal Usta aynayı arkadan tuttu: "Nasıl, beğendin mi?"',lines:['Yanlar kısa olsun usta.','Ense düz mü?','Kolonya da sık!'],npc:['Ooo, yakışıklı oldun!','Sıra bende!']}); f(); }; } }); }
  if(I.D.id==='netcafe'){ I.S.acts.forEach(function(a){ if(a.label&&a.label.indexOf('Boş bilgisayar')===0&&!a.__w){ a.__w=1; var f=a.fn; a.fn=function(){ f(); start({x:430,y:314,a:-Math.PI/2,dur:12,hold:'kulaklik',lines:['Yükleniyor...','Bu oyun kasıyor.','Bir dakika, kayıt alıyorum.'],npc:['Abi sırada mısın?'],doneMsg:'Saatin doldu. Kafeci Tolga "uzatayım mı?" diye bakıyor.'}); }; } }); } }
})();
