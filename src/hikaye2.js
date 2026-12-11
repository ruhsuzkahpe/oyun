// ===== Yeditepe Sokakları — HİKÂYE: yeni açılış perdesi =====
// "Yeditepe'nin Gölgesi": hastaneden çıkan isimsiz bir adam, çarşıyı yutmak isteyen Beton Holding'e karşı
// mahallenin sessiz koruyucusu olur. Üç yeni büyük açılış görevi (araba çalma, kumarhane baskını, İhtiyar Heyeti),
// ardından eski görev zinciri devam eder. Eski kayıtlar story.js içinde taşınır (story.missed).
(function(){
var G=window;
// ---- yeni karakterler (diyalog yüzleri; dünyada görev sırasında yaratılırlar) ----
SC_DEF.kemal={n:'Kasa Kemal',col:'#5d4e37',pants:'#2b2b2b',hair:'#2a2a2a',style:'short',skin:'#e0ac85',width:1.25,tc:'#e0c068',glasses:1,tie:'#7f1d1d',noWorld:1};
SC_DEF.hilmi={n:'Muhtar Hilmi',col:'#5b6b4e',pants:'#3a3a3a',hair:'#e4e4e4',style:'kasket',skin:'#d9a27a',width:1.1,tc:'#c8d6a0',mus:'#e4e4e4',noWorld:1};
SC_DEF.rasim={n:'Hacı Rasim',col:'#2f2f3a',pants:'#1f1f1f',hair:'#b8b8b8',style:'bald',skin:'#c68e63',width:1.3,tc:'#d4a373',beard:1,mus:'#b8b8b8',noWorld:1};
SC_DEF.nermin={n:'Nermin Hoca',col:'#6c4f7a',pants:'#3d3d4a',hair:'#bfbfbf',style:'long',skin:'#f1c9a5',width:0.98,tc:'#d7b4f3',glasses:1,noWorld:1};
SC_DEF.yasar={n:'Kasap Yaşar',col:'#f4f4f4',pants:'#5a3a22',hair:'#2a1a10',style:'short',skin:'#d9a27a',width:1.35,tc:'#ff7675',mus:'#2a1a10',noWorld:1};
SC_DEF.ferit={n:'Manav Ferit',col:'#3f7d3a',pants:'#34495e',hair:'#6b4a2b',style:'cap',skin:'#c68e63',width:1.0,tc:'#7bed9f',capCol:'#e67e22',noWorld:1};

function heyetPed(k,x,y){ var D=SC_DEF[k], p=makePed(x,y,false); p.storyAI=true; p.role='idle'; p.keep=true; p.gang=null; p.vendor=null; p.job='emekli'; p.noTip=true;
  p.faction='heyet'; p.name=D.n; p.col=D.col; p.pants=D.pants; p.hair=D.hair; p.skin=D.skin; p.style=D.style; p.male=D.style!=='long'; p.width=D.width||1; p.age=k==='yasar'||k==='ferit'?'orta':'yasli';
  p.hp=60; p.hp0=60; p.state='talk'; p.talkT=1e9; p.a=PI/2; p.sit=true; return p; }
function freeNear(x,y){ if(freeR(x,y)) return {x:x,y:y}; var s=sideSpot(x,y,10,80); return s; }
function chase(M,dt){ M.ct=(M.ct||0)+dt; if(M.ct<1.4) return; M.ct=0; (M.hunt||[]).forEach(function(v){ if(!v.dead&&!v._stalled&&G.carGoal&&v.ai) carGoal(v,pl.veh?pl.veh.x:pl.x,pl.veh?pl.veh.y:pl.y,215); }); }
function relAll(M){ (M.g||[]).forEach(function(p){ if(p.state!=='dead') storyRelease(p); else p.keep=false; }); (M.hunt||[]).forEach(relCar); }
function calm(p){ if(!p) return; p.keep=false; p.storyAI=false; p.sit=false; if(p.state!=='dead'){ p.state='walk'; p.talkT=0; } }
function kumDoor(){ var I=G.__interiors, D=I&&I.DEFS; var d=D&&((D.kumar&&D.kumar.door)||(D.kahve&&D.kahve.door)); if(d) return d; var s=sideSpot(SC.huseyin.x,SC.huseyin.y,400,800); return {x:s.x,y:s.y}; }
function TG(n){ return n>=3?'Güven ↑↑':n>=1?'Güven ↑':'Güven ↓'; }
function TC(n){ return n>=3?'#7CFC7C':n>=1?'#c8e68a':'#ff7675'; }
function stars(){ return Math.floor(heat); }

var K1={giver:'huseyin',title:'Kara Kontak',area:'Eski Çarşı',reward:300,rep:6,unlock:'Rehber: Hüseyin Abi (akıl danış)',
  short:'Çarşıyı gözetleyen kara sedanı çal, polisi ve takipçileri ek, Nuri\'nin galerisine teslim et.',type:'Araç Hırsızlığı',
  intro:[['_',"Yeditepe. Yedi tepe, yedi dert. Hastaneden çıkalı üç gün oldu; adını hatırlıyorsun, gerisi bulanık."],
    ['huseyin',"Gel evlat, otur. Şu köşedeki kara sedanı görüyor musun? Üç gündür ocağın karşısında. Camları filmli, içinde iki adam. Çay da içmiyorlar."],
    ['huseyin',"Beton Holding'in adamları. Kim kime borçlu, kim dükkânını satmaya razı, hepsini not alıyorlar."],
    ['sen',"Ne yapmamı istiyorsun abi?"],
    ['huseyin',"Adamlar az önce pideciye girdi. Anahtar kontakta, o kadar rahatlar. Arabayı al, Galerici Nuri'ye götür. Nuri eski dostumdur, soru sormaz, torpidoyu açar."],
    ['huseyin',"Ama polisi peşinde Nuri'nin kapısına götürme. Önce atlatacaksın, sonra kapı."],
    ['sen',"İlk iş için biraz sert değil mi?"],
    ['huseyin',"Çalmak değil evlat, emanete almak. Onlar bizim çarşıyı almaya çalışıyor; biz sadece arabalarını."]],
  start:function(M){ var c=SC.huseyin, q=randomNodePoint(c.x,c.y,170,380)||sideSpot(c.x,c.y,170,380);
    var car=makeVeh(VT.araba?'araba':'suv',q.x+LANE*0.5,q.y,PI/2,'#16181c'); car.mode='park'; car.keep=true; car.storyCar=true; car.sleep=false; M.car=car; M.vehs=[car]; M.g=[]; M.hunt=[]; M.phase=0;
    var s=freeNear(car.x+26,car.y+16), p=spawnStoryPed(s.x,s.y,{role:'idle',hp:50}); p.barks=['Pide geç kaldı...','Patron \"çarşıyı izle\" dedi, izliyoruz.']; say(p,'Pide nerede kaldı ya?',2.4); M.g.push(p); },
  upd:function(M,dt){ var car=M.car, gal=galPlace()||SC.nuri; if(car.dead) return 'Sedan yandı! Torpidodaki her şey kül oldu.';
    if(M.phase===0){ M.tgt=car; M.obj='Kara sedana bin · anahtar kontakta';
      if(pl.veh===car){ M.phase=1; heat=Math.max(heat,2); unseen=0; sfx('hit'); toast('🚨 Alarm çaldı! Beton\'un adamları ve polis peşinde.',3);
        M.g.forEach(function(p){ p.role='attack'; p.alerted=true; say(p,'Arabayı aldılar! Patrona haber verin!',2.5); });
        for(var k=0;k<2;k++){ var v=G.spawnCarAway?spawnCarAway('suv','#111111',2,3+k):null; if(v){ v.keep=true; v.storyCar=true; v.hunter=true; if(v.ai) v.ai.cruise=215; M.hunt.push(v); M.vehs.push(v); } } }
      return null; }
    chase(M,dt); var hp=car.hp/car.P.hp; M.bar={l:'Sedan durumu',v:hp,c:hp>0.6?'#2ecc71':hp>0.35?'#f1c40f':'#e74c3c'};
    if(pl.veh!==car){ M.tgt=car; M.obj='Sedana geri bin!'; return null; }
    M.tgt=gal; M.obj=stars()>=1?'Polisi atlat ('+stars()+'★) · sonra galeriye':'Sedanı Nuri\'nin galerisine götür';
    var d=dist(car.x,car.y,gal.x,gal.y);
    if(d<140){ if(stars()>=1){ M.wt=(M.wt||0)-dt; if(M.wt<=0){ M.wt=3; floatText(pl.x,pl.y-22,'Nuri: "Polisle mi geldin?! Önce at onları!"','#ffd166'); } return null; }
      M.bonus=hp>0.75?150:0; exitVehicle(true); return 'win'; }
    return null; },
  done:function(M,win){ relAll(M); if(M.car){ M.car.keep=false; M.car.storyCar=false; if(win){ M.car.dead=true; M.car.gone=true; var i=vehicles.indexOf(M.car); if(i>=0) vehicles.splice(i,1); } }
    if(win&&M.bonus){ addMoney(M.bonus,pl.x,pl.y-34); toast('Çiziksiz teslim primi: +'+fmtMoney(M.bonus),2.5); }
    if(win&&G.civilPost) civilPost('@yeditepe_ihbar','Çarşının önündeki siyah sedan bu sabah yokmuş. Sahibi pideden çıkınca \"aracım nerede\" diye bağırmış. Pideci: \"Ben pide yapıyorum, park görevlisi değilim.\" 🚗',{likes:212}); },
  outro:[['nuri',"Hüseyin Abi aradı, geleceğini söyledi. Sedan mı bu? Hayırlı olsun... Yani olmasın, çalıntı. Neyse."],
    ['_',"Nuri torpidoyu açıyor. Bir ajanda, bir deste senet fotokopisi ve üzerinde zar çizili kırmızı bir fiş."],
    ['nuri',"Bak sen... Çarşının yarısının senedi. Fiş de \"Arka Oda\"dan: Kahvehane Yıldız'ın arkasındaki kumarhane."],
    ['nuri',"Esnaf oraya borçlanmış, Bülent de borçları toplamış. Dükkânları senetle alacak, yıkmaya da \"dönüşüm\" diyecek."],
    ['nuri',"Sedanı ben hallederim, vidası bile kalmaz. Biraz dinlen, sonra gel; o odayı konuşalım."]]};

var K2={giver:'nuri',title:'Arka Oda Baskını',area:'Merkez Mahallesi',reward:450,rep:7,unlock:'Kumarhanede Kasa Kemal artık seni tanıyor',
  short:'Kumarhanenin kapısındaki Beton adamlarını dağıt, Kasa Kemal\'den borç defterini al, polisi atlatıp Hüseyin Abi\'ye götür.',type:'Baskın',
  intro:[['nuri',"Gel kardeşim. Senetlerin aslı Arka Oda'da. Kasayı Kasa Kemal tutuyor: Bülent'in tefecisi. Eskiden muhasebeciydi, şimdi kendine \"finans danışmanı\" diyor."],
    ['nuri',"Kapıda Beton'un adamları bekler. İçeri girersen kasayı değil, defteri al. Kim kime ne borçlu, hepsi o defterde."],
    ['sen',"İçeride kumar oynayan esnaf da var mı?"],
    ['nuri',"Var. Onlara dokunma, utançtan zaten yerin dibindeler. Defteri al, çık. Polis gelir, yakalanma."],
    ['nuri',"Bir de... ölümüne gitme. Bu şehirde kahraman çok, mezarlıkta yer az."]],
  start:function(M){ M.D=kumDoor(); M.phase=0; M.g=[]; M.hunt=[]; M.style=''; },
  upd:function(M,dt){ var D=M.D;
    if(M.phase===0){ M.tgt=D; M.obj='Kahvehane Yıldız\'ın arka kapısına git';
      if(dist(pl.x,pl.y,D.x,D.y)<240){ M.phase=1; for(var k=0;k<3;k++){ var s=sideSpot(D.x,D.y,24,90), p=spawnStoryPed(s.x,s.y,{role:'attack',armed:k===2,hp:k===2?55:45}); p.barks=['Burası özel kulüp!','Üyelik kartın var mı?','Kemal Bey meşgul!']; M.g.push(p); }
        say(M.g[0],'Dur bakalım! Burası özel kulüp!',2.6); toast('Kapıdaki Beton adamları seni gördü!',2.4); }
      return null; }
    if(M.phase===1){ var left=M.g.filter(function(p){ return p.state!=='dead'&&p.storyAI&&!p.gaveUp; }); M.tgt=left[0]||D; M.obj='Kapıdakileri etkisiz hâle getir: '+left.length+' kaldı'; if(!left.length){ M.phase=2; toast('Kapı boş. Şimdi içeri!',2); } return null; }
    if(M.phase===2){ M.tgt=D; M.obj='Arka kapıdan içeri dal (yaya)';
      if(!pl.veh&&dist(pl.x,pl.y,D.x,D.y)<44){ M.phase=2.5; var cm={cam:{x:D.x,y:D.y}};
        showDialog([['_',"Kapıyı omuzla açıyorsun. Zar sesi kesiliyor. Rulet masasında top, kimse bakmadan dönmeye devam ediyor.",cm],
          ['kemal',"Sakin ol delikanlı... Burada herkes yetişkin, herkes kendi isteğiyle kaybediyor."],
          ['sen',"Defter."],
          ['kemal',"Hangi defter? Ben dijital çalışırım.",{opts:[
            {t:'Masaya vur: "Defter, Kemal."',tag:'Korkutur',tagc:'#ff9f43',fn:function(){ M.style='sert'; },next:[['kemal',"Tamam tamam! Kasanın altında. Bağırma, müşteriler kaçıyor."]]},
            {t:'Sakin: "Esnafın senetleri. Ver, sessizce gideyim."',tag:'Sessiz · prim',tagc:'#7CFC7C',mem:'Az iz bıraktın',fn:function(){ M.style='sakin'; },next:[['kemal',"Sessizce mi? Bu şehirde öyle bir şey kaldı mı... Al. Ama Bülent Bey duyacak."]]},
            {t:'Kasayı da boşalt (+₺600, Kemal kin tutar)',tag:'+₺600 · 4★',tagc:'#ff7675',mem:'Kasa Kemal bunu unutmayacak',fn:function(){ M.style='kasa'; },next:[['kemal',"Bu para benim değil ki, Bülent Bey'in! ...Ah. Anladım, sorun da o."]]}]}],
          ['_',"Defter elinde. Dışarıdan siren sesleri geliyor. Biri polisi aramış; muhtemelen Kemal'in \"dijital\" asistanı."]],
          function(){ M.phase=3; heat=Math.max(heat,3); unseen=0; if(M.style==='kasa'){ addMoney(600,pl.x,pl.y-20); heat=Math.max(heat,3.6); }
            if(M.style==='sakin') heat=Math.max(2,heat-0.6); sfx('hit'); toast('🚨 Baskın ihbarı! '+stars()+' yıldız. Defteri kaptırma!',3);
            for(var k=0;k<1+(M.style==='kasa'?1:0);k++){ var v=G.spawnCarAway?spawnCarAway('suv','#111111',2,4):null; if(v){ v.keep=true; v.storyCar=true; v.hunter=true; if(v.ai) v.ai.cruise=210; M.hunt.push(v); } } M.vehs=M.hunt.slice(); }); }
      return null; }
    if(M.phase===3){ chase(M,dt); var h=SC.huseyin;
      if(stars()>=1){ M.tgt=null; M.obj='Polisi atlat · '+stars()+'★ · defter sende'; return null; }
      M.tgt=h; M.obj='Defteri Hüseyin Abi\'ye götür'; if(!pl.veh&&dist(pl.x,pl.y,h.x,h.y)<52){ M.bonus=M.style==='sakin'?120:0; return 'win'; } }
    return null; },
  done:function(M,win){ relAll(M); if(win){ story.kemal=M.style; if(M.bonus){ addMoney(M.bonus,pl.x,pl.y-34); toast('Sessiz iş primi: +'+fmtMoney(M.bonus),2.4); }
      if(G.civilPost) civilPost('@yeditepe_gazetesi','Kahvehane Yıldız\'ın arkasındaki \"depo\"ya dün gece baskın. Görgü tanığı: \"Biri girdi, bir defter aldı, çıktı. Rulet topu hâlâ dönüyordu.\" 🎲',{likes:640}); } },
  outro:[['huseyin',"Defter bu mu? ...Bak: Terzi Saim. Kasap Yaşar. Manav Ferit. Hepsi buraya borçlanmış, hiçbiri bana tek kelime etmedi."],
    ['huseyin',"Utanmışlar evlat. Borç ayıp değil, ama bu şehirde saklamak âdettir."],
    ['huseyin',"Bu defter tek başına bir şey değil. Arkasında durulursa bir şey olur. Seni Heyet'le tanıştırma vakti geldi."],
    ['sen',"Heyet?"],
    ['huseyin',"İhtiyar Heyeti. Asırlık Çınar'ın altında oturan üç kişi. Belediye karar alır, Heyet karar verir. Fark büyük."]]};

var K3={giver:'huseyin',title:'Heyetin Huzurunda',area:'Çınaraltı',reward:350,rep:10,unlock:'İhtiyar Heyeti seni tanıyor · Çınar\'da çay hep ikram',
  short:'Asırlık Çınar\'da İhtiyar Heyeti\'ne kendini tanıt, sorularına cevap ver, çarşıdaki kavgayı çözerek sınavı geç.',type:'Diplomasi',
  intro:[['huseyin',"Heyet'in üç kuralı var evlat: Sözünü kesme. Yalan söyleme. Çayı geri çevirme."],
    ['huseyin',"Muhtar Hilmi başkandır; az konuşur, çok dinler. Hacı Rasim eski kabadayıdır; yumuşamış gibi yapar. Nermin Hoca yarım şehrin öğretmeniydi; kimseyi not vermeden geçirmez."],
    ['sen',"Ne soracaklar?"],
    ['huseyin',"Kim olduğunu ve ne olacağını. İkisine de dürüst cevap ver."],
    ['huseyin',"Asırlık Çınar'a git. Yürüyerek. Heyet'in huzuruna arabayla çıkılmaz."]],
  start:function(M){ var N=(G.AN&&AN.cn)||{x:SC.huseyin.x+400,y:SC.huseyin.y,tables:[]}; M.N=N; M.tr=0; M.phase=0; M.g=[]; M.el=[];
    if(window.districtAt) M.def.area=districtAt(N.x,N.y);
    var T3=(N.tables||[]).filter(function(t){ return t.sit; }), keys=['hilmi','rasim','nermin'];
    keys.forEach(function(k,i){ var t=T3[i]||{x:N.x+(i-1)*50,y:N.y+70}, s=freeNear(t.x+(i===1?-14:14),t.y+6), p=heyetPed(k,s.x,s.y); p.a=atan2(N.y-p.y,N.x-p.x); M.el.push(p); }); },
  upd:function(M,dt){ var N=M.N;
    for(var i=0;i<M.el.length;i++){ var e=M.el[i]; if(e.state==='dead'||e.hp<e.hp0-1) return 'Heyet\'e el kaldırdın. Bu şehirde bunun geri dönüşü yok.'; }
    if(M.phase===0){ M.tgt=N; M.obj=pl.veh&&dist(pl.x,pl.y,N.x,N.y)<420?'Arabadan in · Heyet\'e yürüyerek çıkılır':'Asırlık Çınar\'a git · İhtiyar Heyeti';
      if(!pl.veh&&dist(pl.x,pl.y,N.x,N.y)<95){ M.phase=0.5; var cm={cam:{x:N.x,y:N.y+20}}, tr=function(n){ return function(){ M.tr+=n; }; };
        showDialog([['_',"Asırlık Çınar. Gölgesi üç masaya yetiyor. Üç çay bardağı, bir boş sandalye.",cm],
          ['hilmi',"Otur evlat. Hüseyin anlattı. Arabayı sen almışsın, defteri de sen."],
          ['hilmi',"Şimdi sen anlat: kimsin sen?",{opts:[
            {t:'"Kimsenin adamı değilim. Bu mahallenin adamıyım."',fn:tr(2),tag:TG(2),tagc:TC(2),mem:'Heyet bunu not etti',next:[['nermin',"Güzel cümle. Biraz ezber kokuyor ama güzel."]]},
            {t:'"Adım bile yarım. Ama ne gördüysem doğru gördüm."',fn:tr(3),tag:TG(3),tagc:TC(3),mem:'Heyet bunu not etti',next:[['hilmi',"Dürüst. Bu şehirde nadir mal."]]},
            {t:'"Beton\'u yerle bir edecek adamım."',fn:tr(1),tag:TG(1),tagc:TC(1),mem:'Heyet bunu not etti',next:[['rasim',"Hah! Ben de senin yaşında böyle konuşurdum. Sonra on iki yıl içeride yattım."]]}]}],
          ['rasim',"Defteri ne yapacaksın? Bülent'e satsan bir ev alırsın.",{opts:[
            {t:'"Senetleri sahiplerine geri vereceğim."',fn:tr(3),tag:TG(3),tagc:TC(3),mem:'Heyet bunu not etti',next:[['nermin',"Borç silinmez evlat, ama utanç silinir. Doğru iş."]]},
            {t:'"Heyet\'e emanet ediyorum. Siz bilirsiniz."',fn:tr(2),tag:TG(2),tagc:TC(2),mem:'Heyet bunu not etti',next:[['hilmi',"Emanet ağır yüktür. Kabul ettik."]]},
            {t:'"Koz olarak saklayacağım. Bülent\'e karşı."',fn:tr(1),tag:TG(1),tagc:TC(1),mem:'Heyet bunu not etti',next:[['rasim',"Akıllıca. Tehlikeli ama akıllıca."]]}]}],
          ['nermin',"Son soru. Elinde güç olunca ne yaparsın?",{opts:[
            {t:'"Az kullanırım. Güç, kullanılmadıkça büyür."',fn:tr(3),tag:TG(3),tagc:TC(3),mem:'Heyet bunu not etti',next:[['nermin',"Bunu kitaptan okumadıysan iyi bir şey."]]},
            {t:'"Mahalle ne derse o."',fn:tr(2),tag:TG(2),tagc:TC(2),mem:'Heyet bunu not etti',next:[['hilmi',"Mahalle çok şey der. Hangisini dinleyeceğini bileceksin."]]},
            {t:'"Gereken neyse."',fn:tr(0),tag:TG(0),tagc:TC(0),mem:'Heyet bunu not etti',next:[['nermin',"\"Gereken\" kelimesi bu şehirde çok kişiyi yaktı evlat."]]}]}],
          ['hilmi',"Sözle olmaz. Çarşıda Kasap Yaşar ile Manav Ferit birbirine girmiş. Git, arabulucu ol. Nasıl çözdüğüne bakacağız."]],
          function(){ M.phase=1; var c=SC.cemal||SC.huseyin, s=sideSpot(c.x,c.y,90,260); M.spot=s; var a=heyetPed('yasar',s.x-12,s.y), b=heyetPed('ferit',s.x+12,s.y); a.sit=b.sit=false; a.a=0; b.a=PI; M.g=[a,b]; M.bk=0; toast('Çarşıda kavga var: Kasap Yaşar ile Manav Ferit.',2.6); }); }
      return null; }
    if(M.phase===1){ var a=M.g[0], b=M.g[1]; if(!a||!b||a.state==='dead'||b.state==='dead'||a.hp<a.hp0-1||b.hp<b.hp0-1) return 'Arabulucu dövmez. Heyet bunu duydu.';
      M.tgt=M.spot; M.obj='Çarşıdaki kavgayı ayır: Kasap Yaşar & Manav Ferit'; M.bk-=dt; if(M.bk<=0){ M.bk=2.2; var w=Math.random()<.5?a:b; say(w,pick(w===a?['Tezgâhını çek dükkânımın önünden!','Müşterim et alacak, domates görüyor!','Bıçağı bileyliyorum, haberin olsun! ...Et için.']:['Kaldırım belediyenin!','Senin müşterin fiyatı görüp kaçıyor zaten!','Domatesime laf yok!']),2); }
      if(!pl.veh&&dist(pl.x,pl.y,M.spot.x,M.spot.y)<56){ M.phase=1.5; var tr2=function(n){ return function(){ M.tr+=n; }; };
        showDialog([['yasar',"Bu adam tezgâhını benim dükkânın önüne kurmuş! Müşteri et almaya geliyor, domatese takılıyor!"],
          ['ferit',"Kaldırım belediyenin! Hem senin müşterin et almıyor, fiyatlara bakıp gidiyor!"],
          ['sen',"Bir dakika. İkiniz de defterdesiniz. Arka Oda'ya borçlusunuz."],
          ['yasar',"...Nereden biliyorsun?",{opts:[
            {t:'Birleştir: "Asıl düşman Beton. Senetleriniz bende, ikinize de geri vereceğim."',fn:tr2(4),tag:TG(4),tagc:TC(4),mem:'Çarşı bunu konuşacak',next:[['ferit',"Senet mi? Benim senedim mi?"],['yasar',"Ferit... sarıl bana. Hayır dur, et kokuyorum. Uzaktan sarıl."]]},
            {t:'Ortak çözüm: "Sabah tezgâh Ferit\'in, akşam vitrin Yaşar\'ın. Kaldırım nöbetli."',fn:tr2(3),tag:TG(3),tagc:TC(3),mem:'Çarşı bunu konuşacak',next:[['ferit',"Olur. Sabah zaten domates satılır."],['yasar',"Akşam da kebaplık. Tamam."]]},
            {t:'Taraf tut: "Kaldırım herkesin. Ferit haklı."',fn:tr2(0),tag:TG(0),tagc:TC(0),mem:'Çarşı bunu konuşacak',next:[['yasar',"Demek Heyet'in adamı da böyleymiş. Peki. Not ettim."]]}]}]],
          function(){ M.phase=2; M.g.forEach(function(p){ say(p,pick(['Sağ ol delikanlı.','Hadi işimize.','Heyet\'e selam söyle.']),2.5); }); toast('Kavga bitti. Heyet\'e dön.',2.2); }); }
      return null; }
    if(M.phase===2){ M.tgt=N; M.obj='Asırlık Çınar\'a dön · Heyet kararını verecek';
      if(!pl.veh&&dist(pl.x,pl.y,N.x,N.y)<95){ var t=M.tr, good=t>=10, mid=t>=6;
        M.bonus=good?250:mid?100:0; story.heyet=t;
        M.def.outro=[['hilmi',"Heyet karar verdi."],
          ['hilmi',good?"Bundan sonra çarşıda adın \"bizim çocuk\". Kapın açık, sırtın sağlam.":mid?"Sana güveniyoruz. Henüz tamamen değil ama yolun açık.":"Seni izleyeceğiz evlat. Heyet unutmaz; ama affeder de."],
          ['rasim',"Bir şey daha: Kartal Rıza'nın çocukları Simitçi Cemal'den haraç istiyormuş. Bizim zamanımızda haraç da edepli istenirdi."],
          ['nermin',"Git, bak. Ama önce düşün, sonra vur. Sıralama önemli."]];
        return 'win'; } }
    return null; },
  done:function(M,win){ M.el.forEach(calm); (M.g||[]).forEach(calm); if(win){ if(M.bonus){ addMoney(M.bonus,pl.x,pl.y-34); toast('Heyet\'in güveni: +'+fmtMoney(M.bonus),2.6); }
      if(G.civilPost) civilPost('@cinaralti_muhtarlik','Asırlık Çınar\'da bugün yeni bir yüz vardı. Heyet çayını içti, sorularını cevapladı. Kasap ile manav da barıştı; mahallede tarihi gün. 🌳',{likes:870,good:true}); } },
  outro:[['hilmi',"Heyet karar verdi."]]};

// eski ilk görevi (çay dağıtımı) çıkar, 3 yeni açılış görevini başa koy
MISSIONS.splice(0,1,K1,K2,K3);
G.STORY_SHIFT=2;
// mevcut görev metinlerini yeni açılışa uydur
function fixLine(t,a,b){ for(var i=0;i<MISSIONS.length;i++){ var M=MISSIONS[i]; if(M.title!==t) continue; (M.intro||[]).forEach(function(L){ if(L[1].indexOf(a)===0) L[1]=b+L[1].slice(a.length); }); } }
fixLine('Simit Savaşları','Abi hoş geldin! Hüseyin Abi gönderdi değil mi?','Abi hoş geldin! Heyet göndermiş seni, öyle mi? Hüseyin Abi de söyledi.');
fixLine('Galericinin Derdi','Gel kardeşim gel! Simitçiyi kurtaran delikanlı sen misin? Maşallah.','Gel kardeşim gel! Önce kara sedan, sonra Arka Oda, şimdi de simitçi... Maşallah.');
fixLine('Kara Cip','Evlat, duydun mu?','Evlat, Heyet\'in dediği çıktı.');
})();
