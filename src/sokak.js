// sokak.js — sokak hayatı: selam/laf atma, "Kim bu?" profili, takip fark etme,
// sebepli saldırganlar (sarhoş, kapkaççı, intikamcı, çete), dükkan & banka soygunu,
// ambulans / asayiş yan görevleri.
(function(){
var JOBN={esnaf:'Esnaf',ogrenci:'Öğrenci',memur:'Memur',emekli:'Emekli',isci:'İşçi',turist:'Turist',sporcu:'Sporcu',evden:'Evden çalışıyor'};
var PERSN={korkak:'Ürkek',sinirli:'Sinirli',merakli:'Meraklı',sakin:'Sakin',geveze:'Geveze',vatandas:'Kuralcı vatandaş'};
var FACTS=['Her sabah aynı simitçiden alır, başka yerden almaz.','Üç yıldır aynı diziyi baştan izliyor.','Mahallenin en iyi tavlacısı olduğunu iddia ediyor.','Komşusunun arabasına park yeri yüzünden küs.','Kedilere her akşam mama bırakıyor.','Gizlice türkü söylüyor, sesi fena değil.','Bir kez piyangodan amorti çıkmış, hâlâ anlatıyor.','Annesi her gün arıyor, hep açıyor.','Fenerbahçe–Galatasaray maçlarında evden çıkmıyor.','Balkonunda domates yetiştiriyor.','Kredi kartı borcunu düşünmemeye çalışıyor.','Eski sevgilisi bu sokakta oturuyor, o yüzden hızlı yürüyor.','Askerlik anılarını herkese anlatıyor.','Bir gün kendi çay ocağını açmayı hayal ediyor.','Akşamları kahvehanede okey oynuyor.','Telefonunda 4000 okunmamış mesaj var.','Dolmuşta hep en arkaya oturur.','Yeğeninin düğününe takı borcu var.','Bisikletini çaldırdı, hâlâ arıyor.','Belediyeye üç kez dilekçe yazdı, cevap gelmedi.'];
function hsh(id,n){ return floor((id*99991)%1*n); }
function jobName(p){ return JOBN[p.job]||'Bilinmiyor'; }
function yas(p){ var b=p.age==='genc'?18:p.age==='orta'?32:62, r=p.age==='genc'?12:p.age==='orta'?24:20; return b+hsh(p.id+0.13,r); }
// ---------- selam / laf at / profil ----------
var GREET_R={korkak:['Aa, merhaba...','Ehm, selam.'],sinirli:['He, selam. Acelem var.','Selam selam.'],merakli:['Aleyküm selam! Sen yeni mi taşındın?','Selam! Bu tarafa pek gelmezsin sen.'],sakin:['Aleyküm selam, hayırlı günler.','Selamün aleyküm evlat.'],geveze:['Selam! Dur sana bir şey anlatayım, dün bizim bakkal...','Aa selam! Ne güzel hava değil mi? Gerçi yağacak diyorlar.'],vatandas:['İyi günler. Karşıdan karşıya yaya geçidinden geçin lütfen.','İyi günler efendim.']};
var INSULT=['Ne bakıyorsun öyle?','Şu kılığa bak!','Yürüyüşün komik ya.','Ayakkabın bağlı değil... şaka.','Sen hâlâ bu mahallede misin?'];
var INSULT_R={korkak:['Ben... bir şey yapmadım ki!','Tamam tamam, gidiyorum.'],merakli:['Hayırdır, ne alıp veremediğin var?','Kendine bak sen!'],sakin:['Allah ıslah etsin.','Sana da hayırlı günler evladım.'],geveze:['Vay vay! Herkese anlatacağım bunu!','Sen kimin nesisin ya? Herkes duysun!'],vatandas:['Bu yaptığınız çok ayıp. Not ediyorum.','Görgüsüzlük bu.']};
var ASK_TIME=['Saat {t}. Yetişeceğin yer varsa koş.','{t} olmuş, gün bitmiyor ya.','Saatim {t} diyor ama geri olabilir.'];
function clockStr(){ var m=floor(clockMin)%1440; return ('0'+floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2); }
function nearestPlace(){ var best=null,bd=1e9; (window.places||[]).forEach(function(P){ var d=dist(pl.x,pl.y,P.x,P.y); if(d>150&&d<bd){bd=d;best=P;} }); return best; }
function dirWord(dx,dy){ var a=atan2(dy,dx), k=Math.round(a/(PI/4)); return ['doğuda','güneydoğuda','güneyde','güneybatıda','batıda','kuzeybatıda','kuzeyde','kuzeydoğuda'][(k+8)%8]; }
function face(p){ p.a=atan2(pl.y-p.y,pl.x-p.x); if(p.state==='walk'||p.state==='talk'){ p.prevState='walk'; p.state='talk'; p.talkT=3.5; } }
function socialMenu(p){
  var d=districtAt(p.x,p.y), r=repGet(d);
  var items=[
    {t:'Selam ver',d:'Mahallede iyi tanınırsın',closeAfter:true,fn:function(){ face(p); var l=GREET_R[p.pers]||GREET_R.sakin; if(r>40) l=['Ooo! '+(window.CREW&&turf&&turf[d]==='crew'?'Abimiz gelmiş!':'Hoş geldin, buyur!'),'Senin gibi komşu olsun!']; if(r<-30) l=['...','(Selamını almadı, hızlandı.)']; say(p,pick(l),3.2); if(!p.greeted){ p.greeted=1; repChange(d,0.4); if(window.dailyInc) dailyInc('selam'); } }},
    {t:'Laf at',d:'Ortamı gerer. Sinirliler kavga eder.',closeAfter:true,fn:function(){ face(p); say(p,'',0.01); floatText(pl.x,pl.y-26,pick(INSULT),'#ffd166'); repChange(d,-0.6);
      setTimeout(function(){ if(p.state==='dead') return;
        if(p.pers==='sinirli'||(p.job==='sporcu'&&Math.random()<.5)){ p.state='fight'; p.actT=14; say(p,pick(['Ne dedin sen?! Gel buraya!','Bak sen şu işe! Ağzından çıkanı kulağın duysun!']),2.8); }
        else if(p.pers==='korkak'){ say(p,pick(INSULT_R.korkak),2.2); p.state='flee'; p.fear=4; p.tx=pl.x; p.ty=pl.y; }
        else { say(p,pick(INSULT_R[p.pers]||INSULT_R.merakli),3); if(p.pers==='geveze'&&window.civilPost&&Math.random()<.5) civilPost('@'+p.name.split(' ')[0].toLowerCase()+'_'+rndi(10,99),'Sokakta biri bana laf attı, bu mahalleye ne oldu böyle?'); }
      },600); }},
    {t:'Saat kaç?',d:'',closeAfter:true,fn:function(){ face(p); say(p,pick(ASK_TIME).replace('{t}',clockStr()),3); }},
    {t:'Yol sor',d:'En yakın dükkân nerede?',closeAfter:true,fn:function(){ face(p); var P=nearestPlace(); if(!P){ say(p,'Bilmiyorum valla, ben de buralı değilim.',3); return; } var m=floor(dist(pl.x,pl.y,P.x,P.y)/T*2.5/10)*10+20; say(p,P.name+'? '+dirWord(P.x-pl.x,P.y-pl.y)+', '+m+' metre kadar.',3.6); if(window.setWaypoint) setWaypoint(P.x,P.y,P.name); }},
    {t:'Kim bu? (dedikodu)',d:'Mahalleli hakkında ne biliniyor',fn:function(){ var f=FACTS[hsh(p.id,FACTS.length)]; m_flash(p.name+', '+yas(p)+' — '+jobName(p)+', '+(PERSN[p.pers]||'')+'. '+f); return false; }}
  ];
  if(p.job==='turist') items.splice(2,0,{t:'Fotoğrafını çek',d:'+itibar',closeAfter:true,fn:function(){ face(p); say(p,pick(['Thank you! Çok güzel şehir!','Teşekkürler! Bir de şu kuleyle?']),3); repChange(d,0.3); sfx('cash'); }});
  openMenu({title:p.name,sub:jobName(p)+' • '+(PERSN[p.pers]||'')+(r>25?' • seni sever':r<-25?' • senden çekinir':''),items:items,col:'#2a9d8f'});
}
interactProviders.push(function(){
  if(pl.veh) return null; var best=null,bd=36;
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.vendor||p.gang||p.att||p.story||p.state==='dead'||p.state==='inside'||p.state==='flee'||p.state==='fight') continue; var d=dist(p.x,p.y,pl.x,pl.y); if(d<bd){bd=d;best=p;} }
  if(!best) return null; return {label:'Konuş',pri:2.5,x:best.x,y:best.y,fn:function(){ socialMenu(best); }};
});
// ---------- takip edildiğini fark etme ----------
updHooks.push(function(dt){
  if(pl.veh||pl.dead) return; var pm=Math.abs(pl.vx||0)+Math.abs(pl.vy||0);
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.gang||p.att||p.vendor||p.state!=='walk') { p.follT=0; continue; }
    var d=dist(p.x,p.y,pl.x,pl.y);
    if(d<55&&d>14){ p.follT=(p.follT||0)+dt; } else if(p.follT) p.follT=max(0,p.follT-dt*2);
    if(p.follT>9&&!p.follW){ p.follW=1; face(p); say(p,pick(['Bir şey mi istiyorsun?','Hayırdır, tanışıyor muyuz?','Arkamdan niye geliyorsun?']),3); }
    if(p.follT>20&&p.follW===1){ p.follW=2; if(p.pers==='sinirli'){ p.state='fight'; p.actT=10; say(p,'Beni mi takip ediyorsun sen?! Gel bakalım!',3); }
      else if(p.pers==='korkak'||p.pers==='vatandas'){ p.state='call'; p.actT=4; say(p,'Alo polis! Biri beni takip ediyor!',3); }
      else { p.state='flee'; p.fear=3; p.tx=pl.x; p.ty=pl.y; say(p,'Sapık mısın nesin!',2.5); } }
  }
});
// ---------- sebepli saldırganlar ----------
var attT=260, revengeQ=[], attackers=[];
eventListeners.push(function(kind,x,y,sev,byPlayer,victim){
  if(!byPlayer||!victim||victim.cop||victim.gang||victim.thief||victim.att||victim.vendor) return;
  if((kind==='hurt'||kind==='kill')&&revengeQ.length<3&&Math.random()<(kind==='kill'?0.4:0.15)) revengeQ.push({n:victim.name,male:victim.male,at:dayCount*1440+clockMin+rnd(90,360),d:districtAt(x,y),k:kind});
});
function spawnAtt(kind,extra){
  var pt=randomSidewalkPoint(pl.x,pl.y,260,420); if(!pt) return null;
  var p=makePed(pt.x,pt.y,false); p.att=kind; p.thief=true; p.state='walk'; p.path=[[pl.x,pl.y]]; p.pi=0; p.dest=null; p.attT=60; p.pers='sinirli';
  if(kind==='sarhos'){ p.hp=24; p.sp=55; p.col=pick(['#6d4c41','#455a64','#5d4037']); p.male=true; p.style=pick(['short','bald','kasket']); p.reason=pick(['Sen bana mı baktın lan?!','Kim dedi benim takımıma bir şey?! Sen dedin!','Sen... sen benim arabamı çizdin! Biliyorum!','Herkes beni bırakıp gitti... sen de mi?!']); }
  if(kind==='kapkac'){ p.hp=30; p.sp=70; p.col='#263238'; p.style='cap'; p.male=true; p.reason=null; }
  if(kind==='intikam'){ p.hp=48; p.sp=80; p.male=true; p.col=pick(['#1b1b1b','#3e2723','#37474f']); p.style=pick(['short','bald']); p.reason=extra.n+(extra.k==='kill'?' benim kardeşimdi! Bunun hesabını vereceksin!':'\'i sen mi dövdün?! Şimdi benimle uğraş!'); p.knife=Math.random()<.4; }
  attackers.push(p); return p;
}
function pickAttack(){
  var h=gameHour(), d=districtAt(pl.x,pl.y), now=dayCount*1440+clockMin;
  for(var i=0;i<revengeQ.length;i++) if(now>=revengeQ[i].at){ var q=revengeQ.splice(i,1)[0]; return spawnAtt('intikam',q); }
  if(window.GANGS&&window.turf&&window.gangRel){ var g=turf[d]; if(g&&g!=='crew'&&GANGS[g]&&gangRel[g]<-20&&Math.random()<.5&&window.spawnGangMember){ var pt=randomSidewalkPoint(pl.x,pl.y,240,380); var m=spawnGangMember(g,pt.x,pt.y,Math.random()<.3,true); if(m){ m.aggro=40; say(m,'Bu sokak '+GANGS[g].n+' sokağı! Burada ne arıyorsun?!',3.5); return m; } } }
  var dz=window.tehlikeAt?tehlikeAt(pl.x,pl.y):0.5; /* tehlike bölgeye göre: güvenli mahallede neredeyse yok, tehlikeli bölgede sık */
  if((h>=22||h<4)&&Math.random()<.45*Math.min(1.4,dz*1.6)) return spawnAtt('sarhos');
  if(h>=8&&h<21&&money>40&&Math.random()<.35*Math.min(1.4,dz*1.6)) return spawnAtt('kapkac');
  return null;
}
updHooks.push(function(dt){
  attackers=attackers.filter(function(p){ return peds.indexOf(p)>=0&&p.state!=='dead'&&p.att; });
  if(!pl.veh&&!pl.dead&&!attackers.length&&!(window.menuUI)){ attT-=dt; if(attT<=0){ var dz2=window.tehlikeAt?tehlikeAt(pl.x,pl.y):0.5; attT=rnd(240,420)*(dz2>=0.55?0.55:dz2<0.25?1.6:1); pickAttack(); } }
  for(var i=0;i<attackers.length;i++){ var p=attackers[i], d=dist(p.x,p.y,pl.x,pl.y); p.attT-=dt;
    if(p.attT<=0||d>900){ p.att=null; p.thief=false; continue; }
    if(p.att==='sarhos'){ p.x+=Math.sin(p.ph*0.7)*dt*14; }
    if(p.stage===undefined){ p.path=[[pl.x,pl.y]]; p.pi=0; p.stuckT=0; p.state='walk'; if(p.att==='kapkac') { p.sp=d<120?95:70; }
      if(p.att!=='kapkac'&&d<110){ p.stage=1; p.state='fight'; p.actT=p.att==='sarhos'?14:25; say(p,p.reason,3.4); sfx('hit'); }
      if(p.att==='kapkac'&&d<18&&!pl.veh){ p.stage=1; var amt=min(400,max(10,floor(money*rnd(0.05,0.12)))); money-=amt; p.loot=amt; floatText(pl.x,pl.y-24,'-'+fmtMoney(amt)+' (cüzdan!)','#ff6b6b'); toast('Cüzdanını çaldılar! Kovala!',2.5); sfx('hit'); p.state='flee'; p.fear=20; p.tx=pl.x; p.ty=pl.y; p.sp=135; say(p,'Hehe!',1.5); } }
    else if(p.att==='kapkac'&&p.stage===1){ p.fear=20; if(p.state!=='flee'&&p.state!=='fight'){ p.state='flee'; p.tx=pl.x; p.ty=pl.y; }
      if(d>90) p.ran=1; if(p.ran&&d<26&&p.state==='flee'&&!pl.veh){ p.stage=2; p.knife=true; p.state='fight'; p.actT=12; say(p,'Yaklaşma! Bıçağım var!',2.6); } }
    else if(p.att==='kapkac'&&p.stage===2&&p.state==='flee'){ p.stage=3; if(p.loot){ pickups.push({x:p.x,y:p.y,t:'cash',amt:p.loot,life:60,active:true}); p.loot=0; } say(p,'Tamam tamam! Al paranı!',2.5); if(window.unlock) unlock('kapkac'); p.att=null; }
    else if(p.stage===1&&p.att!=='kapkac'){ if(p.state==='flee'&&p.hp>12&&p.att!=='sarhos'){ p.state='fight'; p.actT=10; say(p,pick(['Daha bitmedi!','Kaçmak yok!']),1.8); }
      if(p.state==='flee'&&p.att==='sarhos'){ say(p,pick(['Tamam abi... seni seviyorum aslında.','Ben eve gideyim en iyisi...']),3); p.att=null; } }
    if(p.state==='fight'&&p.knife&&p.atkT>0.86&&!p._kh){ p._kh=1; pl.hp-=4; floatText(pl.x,pl.y-20,'bıçak!','#ff6b6b'); } if(p.atkT<0.8) p._kh=0;
  }
});
// ---------- soygun ----------
var ROB_RE=/Market|Bakkal|Kuruyemiş|Eczane|Pastane|Kırtasiye|Gıda|Manav|Tatlıcı|Kahve Durağı|Börek|Banka/;
var robSpots=[], robbing=null, robCool={};
window.onBoot.push(function(){ setTimeout(function(){ robSpots=[]; buildings.forEach(function(b,i){ if(b.name&&ROB_RE.test(b.name)&&!b.place&&!b.prop){ var f=frontOf(b); robSpots.push({i:i,b:b,x:f.x,y:f.y,bank:/Banka/.test(b.name)}); } }); },0); });
function isGun(){ return window.WEPS&&WEPS[pl.wep]&&!WEPS[pl.wep].melee; }
var CLERK=['Tamam tamam, ateş etme!','Kasada fazla para yok abi, inan!','Çocuklarım var...','Al, al hepsini, git!','Patron beni öldürecek...'];
interactProviders.push(function(){
  if(pl.veh||robbing) return null;
  for(var i=0;i<robSpots.length;i++){ var s=robSpots[i]; if(dist(pl.x,pl.y,s.x,s.y)<38){ var now=dayCount*1440+clockMin; if(robCool[s.i]&&robCool[s.i]>now) return {label:'Kapalı',pri:1,x:s.x,y:s.y,fn:function(){ toast('Esnaf kepenk indirmiş: "Bugün yeterince yaşadık."',2.5); }};
      if(!isGun()) return null; var bank=s.bank;
      return {label:bank?'Banka soygunu':'Soygun!',pri:6,x:s.x,y:s.y,fn:function(){ if(bank&&pl.wep==='tabanca'){ toast('Banka için tabanca az kalır. Pompalı ya da makineli lazım.',3); return; } startRob(s); }}; } }
  return null;
});
function startRob(s){ robbing={s:s,t:0,need:s.bank?20:8,take:0,max:s.bank?rndi(2200,3600):rndi(160,420),alarm:false,sayT:0,say:pick(CLERK)}; sfx('shot');
  if(s.bank){ crime(max(0,3.2-heat)); toast('BANKA SOYGUNU! Kasayı boşaltırken kapıda kal. 20 sn!',3.5); if(window.civilPost) civilPost('@yeditepe_haber','SON DAKİKA: '+s.b.name+' şubesinde silahlı soygun! Bölge polis tarafından çevriliyor.'); }
  else toast('Soygun! Kasa dolarken kapıda kal.',2.5); }
updHooks.push(function(dt){
  if(!robbing) return; var R=robbing, s=R.s, d=dist(pl.x,pl.y,s.x,s.y);
  if(pl.dead||pl.veh||d>90){ endRob(true); return; }
  R.t+=dt; R.take=floor(R.max*min(1,R.t/R.need)); R.sayT-=dt; if(R.sayT<=0){ R.sayT=2.6; R.say=pick(CLERK); }
  if(!R.alarm&&R.t>(s.bank?1:2.5)&&(s.bank||Math.random()<dt*0.5)){ R.alarm=true; if(!s.bank) crime(max(0,1.6-heat)+0.3); toast('ALARM ÇALIYOR!',2); }
  if(R.alarm&&Math.random()<dt*3) tone&&tone(880,0.08,'square',0.04);
  if(R.t>=R.need) endRob(false);
});
function endRob(early){ var R=robbing; robbing=null; if(!R) return; var amt=early?floor(R.take*0.6):R.take; if(amt>0) addMoney(amt,pl.x,pl.y-20);
  robCool[R.s.i]=dayCount*1440+clockMin+1440; crime(R.s.bank?0.8:0.5); repChange(districtAt(R.s.x,R.s.y),R.s.bank?-4:-6);
  toast(early?'Yarım kaldı! Kaçarken '+fmtMoney(amt)+' kaptın.':(R.s.bank?'Banka boşaltıldı! ':'Kasa senin! ')+fmtMoney(amt)+' — şimdi kaybol!',3);
  if(window.civilPost&&!R.s.bank) civilPost('@'+districtAt(R.s.x,R.s.y).split(' ')[0].toLowerCase()+'_haber',R.s.b.name+' soyuldu. Esnaf: "Kamera vardı ama kayıt almıyordu, zaten bozuktu."');
  if(window.unlock&&!early) unlock(R.s.bank?'banka':'soygun'); }
worldTopHooks.push(function(vis){ if(!robbing) return; var s=robbing.s; bubble(s.x,s.y-30,robbing.say,'#ffe1e1'); });
hudHooks.push(function(){ if(!robbing) return; var R=robbing, w=min(320,W*0.42), x=W/2-w/2, y=96; ctx.fillStyle='rgba(0,0,0,0.6)'; rr(ctx,x-6,y-22,w+12,40,8); ctx.fill(); ctx.fillStyle='#333'; ctx.fillRect(x,y,w,8); ctx.fillStyle=R.alarm?'#e74c3c':'#2ecc71'; ctx.fillRect(x,y,w*min(1,R.t/R.need),8); txt((R.s.bank?'Banka kasası: ':'Kasa: ')+fmtMoney(R.take)+(R.alarm?'  • ALARM':''),W/2,y-6,13,'#fff','center'); });
// ---------- ambulans & asayiş yan görevleri ----------
var job=null;
interactProviders.push(function(){
  var v=pl.veh; if(!v||job||mission||(window.busJob&&busJob)) return null; var sp=Math.hypot(v.vx,v.vy); if(sp>30) return null;
  if(v.type==='ambulans') return {label:'Ambulans görevi',pri:4,x:v.x,y:v.y,fn:function(){ startJob('amb'); }};
  if(v.type==='polis'&&heat<1) return {label:'Asayiş görevi',pri:4,x:v.x,y:v.y,fn:function(){ startJob('pol'); }};
  return null;
});
var PATIENT=['Bayılan teyze','Merdivenden düşen usta','Bisikletten düşen çocuk','Arı sokan turist','Tansiyonu çıkan amca','Kalp çarpıntısı olan esnaf'];
function startJob(k){ job={k:k,n:0,veh:pl.veh}; nextCall(); sfx('ok'); }
function nextCall(){ var J=job; J.n++;
  if(J.k==='amb'){ var pt=randomSidewalkPoint(pl.x,pl.y,500,1500); J.stage=0; J.tx=pt.x; J.ty=pt.y; J.who=pick(PATIENT); var d=dist(pl.x,pl.y,pt.x,pt.y); J.time=d/150+28-J.n*1.5; J.veh.siren=true; toast(J.n+'. çağrı: '+J.who+'. Hızlı ol!',3); }
  else { var v=spawnTraffic(500,900,pick(['araba','spor','suv'])); if(!v){ toast('Telsiz cızırdıyor... şüpheli kayboldu.',2); job=null; return; } v.ai.cruise=250+J.n*15; v.suspect=true; v.keep=true; J.sus=v; J.hp0=v.hp; J.time=90; J.stage=0; J.veh.siren=true; toast(J.n+'. ihbar: çalıntı araç kaçıyor! Çarparak durdur.',3); }
}
function endJob(msg){ if(job){ if(job.veh) job.veh.siren=false; if(job.sus){ job.sus.suspect=false; job.sus.keep=false; } } job=null; toast(msg,3); }
updHooks.push(function(dt){
  if(!job) return; var J=job; J.time-=dt;
  if(pl.dead){ endJob('Görev bitti.'); return; }
  if(pl.veh!==J.veh){ J.off=(J.off||0)+dt; if(J.off>10){ endJob('Aracı terk ettin, görev iptal.'); return; } } else J.off=0;
  if(J.time<=0){ endJob(J.k==='amb'?'Geç kaldın... '+J.who+' başka ambulansla gitti. Seri bitti ('+(J.n-1)+').':'Şüpheli kaçtı. Seri bitti ('+(J.n-1)+').'); return; }
  var v=J.veh, sp=v?Math.hypot(v.vx,v.vy):0;
  if(J.k==='amb'){
    if(J.stage===0&&dist(v.x,v.y,J.tx,J.ty)<90&&sp<40){ J.stage=1; J.tx=HOSPXY.x; J.ty=HOSPXY.y; J.time=dist(v.x,v.y,J.tx,J.ty)/150+30; toast(J.who+' bindi. Hastaneye!',2.5); sfx('ok'); }
    else if(J.stage===1&&dist(v.x,v.y,J.tx,J.ty)<130&&sp<40){ var rw=floor(90+J.n*35+J.time*3); addMoney(rw,v.x,v.y-20); repChange(districtAt(v.x,v.y),1.5); if(window.dailyInc) dailyInc('amb'); if(window.gainXP) gainXP(25); if(J.n>=8){ endJob('Nöbet bitti! 8 hasta yetişti. Başhekim tebrik etti.'); if(window.unlock) unlock('doktor'); return; } nextCall(); }
  } else {
    var s=J.sus; if(!s||s.dead||vehicles.indexOf(s)<0){ endJob('Şüpheli araç kayboldu.'); return; } J.tx=s.x; J.ty=s.y;
    var ds=dist(v.x,v.y,s.x,s.y), ss=Math.hypot(s.vx,s.vy);
    if(s.hp<J.hp0*0.6||(ds<80&&ss<25&&s.driver==='npc')){ J.stuck=(J.stuck||0)+dt; } else J.stuck=0;
    if(J.stuck>1.2||s.hp<J.hp0*0.45){ s.driver=null; s.mode='park'; s.inp={thr:0,str:0,hb:1}; vehSay&&vehSay(s,'Tamam! Teslim oluyorum!',2.5); var rw=150+J.n*50; addMoney(rw,v.x,v.y-20); if(window.gainXP) gainXP(30); s.suspect=false; s.keep=false; if(J.n>=5){ endJob('Asayiş vardiyası tamam! 5 şüpheli yakalandı.'); if(window.unlock) unlock('asayis'); return; } nextCall(); }
  }
});
worldTopHooks.push(function(vis){ if(!job) return; var t=performance.now()/300; ctx.strokeStyle=job.k==='amb'?'#ff4d4d':'#4da6ff'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(job.tx,job.ty,26+Math.sin(t)*5,0,TAU); ctx.stroke(); });
hudHooks.push(function(){ if(!job) return; var s=job.k==='amb'?(job.stage===0?'🚑 Hastayı al: '+job.who:'🚑 Hastaneye götür'):'🚓 Şüpheli aracı durdur'; txt(s+'  •  '+Math.ceil(job.time)+' sn',W/2,H-30,14,'#fff','center'); });
mmHooks.push(function(P,dot){ if(job) dot(job.tx,job.ty,4,(floor(time*3)%2)?'#fff':(job.k==='amb'?'#ff4d4d':'#4da6ff')); if(robbing) dot(robbing.s.x,robbing.s.y,4,'#e74c3c'); for(var i=0;i<attackers.length;i++) if(attackers[i].stage) dot(attackers[i].x,attackers[i].y,2.6,'#ff9f43'); });
if(window.ACH){ [['soygun','Kepenk Kapanmadan','Bir dükkanı soy',0],['banka','Büyük Vurgun','Bir bankayı soy',0],['doktor','Nöbetçi','Ambulansla 8 hastayı üst üste yetiştir',0],['asayis','Gönüllü Komiser','Asayiş görevinde 5 şüpheli yakala',0]].forEach(function(a){ ACH.push(a); }); }
window.sokakDbg={spawnAtt:spawnAtt,pickAttack:pickAttack,robSpots:function(){return robSpots;},get robbing(){return robbing;},get job(){return job;},startJob:startJob,revengeQ:revengeQ,attackers:function(){return attackers;},socialMenu:socialMenu};
})();

