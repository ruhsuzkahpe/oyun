'use strict';
// ===================== vurgun.js — "Büyük İş": banka soygunu için hazırlık zinciri =====================
// Rıza Usta (emekli kasa ustası, Liman'da hırdavatçı) → 4 hazırlık (keşif, kaçış aracı, termal matkap, ekip) → gece 01:00–04:30 soygun
// → kasayı del → arka kapıda kaçış aracı → Tersane'deki teslim noktası. Hazırlıklar soygunu gerçekten kolaylaştırır.
var VG={stage:0,met:false,prep:{kesif:0,arac:0,alet:0,ekip:0},crew:null,done:0,lastDay:-9,carType:null,notified:false};
try{ var _v=JSON.parse(localStorage.getItem('ys_vurgun_v1')||'null'); if(_v) for(var _k in _v) VG[_k]=_v[_k]; }catch(e){}
function vgSave(){ try{ localStorage.setItem('ys_vurgun_v1',JSON.stringify(VG)); }catch(e){} }
var VGW={riza:null,bank:null,drop:null,yard:null,kesifPts:[],van:null,crate:null,heist:null,kesifT:0};
window.onBoot.push(function(){ setTimeout(function(){
  // banka: sokak.js soygun noktalarındaki ilk banka; Rıza: Eski Liman'a en yakın isimli, boşta bina
  var spots=window.sokakDbg?sokakDbg.robSpots():[]; for(var i=0;i<spots.length;i++) if(spots[i].bank){ VGW.bank=spots[i]; break; }
  var px=nodeX(1)+2*T, py=nodeY(11)+3*T, best=null, bd=1e9;
  buildings.forEach(function(b){ if(!b.name||b.place||b.prop||b.interior||b.kind!=='flat'&&b.kind!=='tiled') return; if(VGW.bank&&b===VGW.bank.b) return; var d=dist(b.x+b.w/2,b.y+b.h/2,px,py); if(d<bd){ bd=d; best=b; } });
  if(best){ best.place='vurgun_riza'; best.name='Rıza Usta Hırdavat'; best.tw=null; best.tw3=null; var f=frontOf(best); VGW.riza={b:best,x:f.x,y:f.y}; VGW.yard={x:f.x+(f.x<best.x+best.w/2?-2:2)*T*0.4,y:f.y}; }
  VGW.drop={x:nodeX(12)+1.5*T*0.5,y:nodeY(12)-2.2*T};
  if(VGW.bank){ var b=VGW.bank.b; VGW.kesifPts=[{x:VGW.bank.x,y:VGW.bank.y,n:'Ön kapı kamerası'},{x:b.x-0.7*T,y:b.y+b.h/2,n:'Yan sokak'},{x:b.x+b.w/2,y:b.y-0.7*T,n:'Arka servis kapısı'}]; }
},0); });
function vgUnlocked(){ return VG.met||dayCount>=2||(window.sec&&sec.ach&&(sec.ach.soygun||sec.ach.banka)); }
function prepsDone(){ var p=VG.prep; return p.kesif&&p.arac&&p.alet&&p.ekip; }
function heistOpen(){ var h=gameHour(); return h>=1&&h<4.5; }
// ---- tanışma: bir akşam telefon ----
updHooks.push(function(dt){
  if(!VGW.riza) return;
  if(!VG.notified&&vgUnlocked()&&gameHour()>=19&&!pl.dead&&!(window.curM&&curM())){ VG.notified=true; vgSave(); toast('Bilinmeyen numara: "Ben Rıza. Babanın eski dostu. Liman\'daki hırdavata uğra, bir işim var."',5); if(window.civilPost) civilPost('@rizausta_hirdavat','Dükkânda tornavida, matkap, vida… Ne ararsan. Bir de eski usul tavsiye, o ücretsiz.'); }
  // keşif
  if(VG.stage===1&&!VG.prep.kesif&&VGW.kesifPts.length&&!pl.veh){ for(var i=0;i<VGW.kesifPts.length;i++){ var k=VGW.kesifPts[i]; if(k.ok) continue; if(dist(pl.x,pl.y,k.x,k.y)<44){ if(heat>=1){ if(!k.warn){ k.warn=1; toast('Polis peşindeyken keşif olmaz.',2); } continue; } k.t=(k.t||0)+dt; if(k.t>2.5){ k.ok=1; sfx('ok'); toast(k.n+' not edildi.',1.8); } } }
    if(VGW.kesifPts.every(function(k){return k.ok;})){ VG.prep.kesif=1; vgSave(); toast('Keşif tamam: kameraların kör noktası belli. Rıza\'ya dön.',3); } }
  // alet minibüsü
  var v=VGW.van; if(v){ if(v.dead||v.hp<v.P.hp*0.45){ if(!VGW.crate){ VGW.crate={x:v.x,y:v.y}; toast('Arka kapı açıldı, matkap kasası yola düştü!',2.5); if(v.driver==='npc'){ v.driver=null; v.ai=null; var d=makePed(v.x+20,v.y+20,false); d.state='flee'; d.fear=6; d.tx=pl.x; d.ty=pl.y; say(d,'Sigortası var abi, al ne alırsan!',2.5); } } VGW.van=null; }
    else if(dist(v.x,v.y,pl.x,pl.y)>2600){ v.keep=false; VGW.van=null; toast('Minibüsü kaybettin. Rıza yarın yine yollar.',2.5); } }
  if(VGW.crate&&dist(pl.x,pl.y,VGW.crate.x,VGW.crate.y)<36){ VGW.crate=null; VG.prep.alet=1; vgSave(); sfx('ok'); toast('Termal matkap sende. Rıza\'ya götür.',2.5); }
  // soygun
  if(VGW.heist) heistUpd(dt);
});
// ---- etkileşim ----
interactProviders.push(function(){
  if(!VGW.riza||pl.veh&&VG.stage!==1) return null;
  var R=VGW.riza;
  if(pl.veh&&VG.stage===1&&!VG.prep.arac&&dist(pl.x,pl.y,R.x,R.y)<90){ var cv=pl.veh, ok=(cv.type==='spor'||cv.type==='kamyonet'||cv.type==='suv')&&!cv.owned; if(!ok) return null;
    return {label:'Aracı Rıza\'ya bırak',pri:6,x:R.x,y:R.y,fn:function(){ if(cv.hp<cv.P.hp*0.7){ toast('Rıza: "Bu kadar çizik araba dikkat çeker. Temizini getir."',3); return; } VG.carType=cv.type; VG.carCol=cv.color; VG.prep.arac=1; vgSave(); exitVehicle(); var i=vehicles.indexOf(cv); if(i>=0) vehicles.splice(i,1); toast('Rıza: "Plakasını değiştiririm, boya da atarız. Gece hazır bekler."',3.5); sfx('ok'); }}; }
  if(pl.veh) return null;
  if(dist(pl.x,pl.y,R.x,R.y)>46) return null;
  if(!vgUnlocked()) return null;
  return {label:'Rıza Usta ile konuş',pri:4,x:R.x,y:R.y,fn:rizaMenu};
});
function rizaMenu(){
  var items=[], sub;
  if(VG.stage===0){ sub='"Otuz yıl kasa açtım, hiç yakalanmadım. Çünkü acele etmedim."'; toast('Rıza: "Merkez Şube\'yi düşünüyorum. Sen yapacaksın, ben öğreteceğim."',4);
    items.push({t:'Varım',d:'Hazırlık zinciri başlar (4 adım)',closeAfter:true,fn:function(){ VG.stage=1; VG.met=true; vgSave(); toast('Büyük İş başladı. Görev: keşif, araç, matkap, ekip.',3); }});
    items.push({t:'Sonra konuşuruz',d:'',closeAfter:true,fn:function(){}}); }
  else if(VG.stage===1){ var p=VG.prep; sub=prepsDone()?'"Her şey hazır. Gece 1 ile 4 arası. Kasa kaçmaz."':'"Kimseye bir şey anlatma. Annene bile."';
    items.push({t:(p.kesif?'✔ ':'')+'Keşif',d:p.kesif?'Kör noktalar belli: alarm geç çalar, ilk müdahale daha hafif':'Bankanın çevresinde 3 noktayı polis yokken incele',fn:function(){ if(!p.kesif) toast('Haritada 3 kırmızı halka: her birinde birkaç saniye dur.',2.5); }});
    items.push({t:(p.arac?'✔ ':'')+'Kaçış aracı',d:p.arac?'Arka kapıda bekleyecek':'Hasarsız bir spor araba, SUV ya da kamyonet getir',fn:function(){}});
    items.push({t:(p.alet?'✔ ':'')+'Termal matkap',d:p.alet?'Kasayı daha hızlı deler':'Gece hırdavat minibüsünü durdur (geceleyin, haritada)',closeAfter:!p.alet,fn:function(){ if(!p.alet) spawnVan(); }});
    items.push({t:(p.ekip?'✔ ':'')+'Ekip: '+(VG.crew==='selim'?'Sessiz Selim':VG.crew==='tayfun'?'Kuzen Tayfun':'seçilmedi'),d:p.ekip?'':'Şoför seç',fn:function(){ crewMenu(); }});
    if(prepsDone()) items.push({t:'Soyguna hazırım',d:heistOpen()?'Bankaya git, kapıda başlat':'Gece 01:00–04:30 arasında',closeAfter:true,fn:function(){ toast(heistOpen()?'Bankaya git. Kapıda başlat.':'Rıza: "Gündüz banka soyan ya delidir ya film çekiyordur. Gece 1\'den sonra."',3); }}); }
  else { sub=VG.lastDay+3>dayCount?'"Ortalık sakinleşsin. Üç gün sesini çıkarma."':'"Bir iş daha mı? Hazırlık baştan."';
    if(VG.lastDay+3<=dayCount) items.push({t:'Yeni iş',d:'Hazırlıklar sıfırlanır',closeAfter:true,fn:function(){ VG.stage=1; VG.prep={kesif:0,arac:0,alet:0,ekip:0}; VG.crew=null; VGW.kesifPts.forEach(function(k){ k.ok=0; k.t=0; }); vgSave(); }}); }
  openMenu({title:'Rıza Usta',sub:sub,items:items,col:'#c7923e'});
}
function crewMenu(){ openMenu({title:'Şoför seç',sub:'Rıza: "Şoför işin yarısıdır."',col:'#c7923e',items:[
  {t:'Kuzen Tayfun — %10 pay',d:'Ucuz. Hevesli. Fazla hevesli.',closeAfter:true,fn:function(){ VG.crew='tayfun'; VG.prep.ekip=1; vgSave(); toast('Tayfun: "Abi ben hazırım! Ehliyeti de geçen hafta aldım!"',3); }},
  {t:'Sessiz Selim — %25 pay',d:'Polis telsizini dinler, ara sokakları bilir: kovalamaca hafifler',closeAfter:true,fn:function(){ VG.crew='selim'; VG.prep.ekip=1; vgSave(); toast('Selim başını salladı. O kadar.',2.5); }}]}); }
function spawnVan(){ var h=gameHour(); if(h>=6&&h<20){ toast('Rıza: "Minibüs gece çıkar. Akşam 8\'den sonra gel."',2.6); return; } if(VGW.van) return;
  var q=randomNodePoint(pl.x,pl.y,500,900); if(!q) return; var v=makeVeh('kamyonet',q.x,q.y,0,'#e6e2d3'); reAttachAI(v); v.ai.cruise=150; v.keep=true; v.vgVan=true; v.hp=v.P.hp; VGW.van=v; toast('Hırdavat minibüsü yolda (haritada sarı). Çarparak durdur.',3); }
// ---- soygun ----
interactProviders.push(function(){ if(pl.veh||VGW.heist||VG.stage!==1||!prepsDone()||!VGW.bank) return null; if(dist(pl.x,pl.y,VGW.bank.x,VGW.bank.y)>44) return null; if(!heistOpen()) return null;
  return {label:'Büyük İş\'i başlat',pri:9,x:VGW.bank.x,y:VGW.bank.y,fn:startHeist}; });
function startHeist(){ var hasGun=pl.weps&&(pl.weps.pompali||pl.weps.makineli||pl.weps.tabanca); if(!hasGun){ giveWeapon('pompali',12); toast('Rıza\'nın emaneti: eski bir pompalı. "Ateş etmek için değil, ikna için."',3); }
  var b=VGW.bank.b; VGW.heist={ph:1,t:0,drill:0,need:VG.prep.alet?16:28,alarmAt:VG.prep.kesif?12:4,alarm:false,car:null,back:{x:b.x+b.w/2,y:b.y-1.1*T},take:0};
  toast('Büyük İş başladı! Kasaya in, matkabı çalıştır.',3); sfx('ok'); if(window.radioSet) {} }
function heistUpd(dt){ var Hh=VGW.heist, B=VGW.bank; Hh.t+=dt;
  if(pl.dead){ VGW.heist=null; toast('Büyük İş başarısız.',3); return; }
  if(Hh.ph===1){ if(dist(pl.x,pl.y,B.x,B.y)<70){ Hh.drill+=dt; if(Math.random()<dt*0.8) addPart(B.x+rnd(-8,8),B.y-14,rnd(-40,40),rnd(-60,-10),0.3,2,'#ffb347',0); } else if(Hh.drill<Hh.need&&!Hh.warned){ Hh.warned=1; toast('Matkabın başından ayrılma!',2); }
    if(!Hh.alarm&&Hh.t>Hh.alarmAt){ Hh.alarm=true; crime(max(0,(VG.prep.kesif?3:4)-heat)); toast('Sessiz alarm! Polis yolda.',2.4); if(window.civilPost) civilPost('@yeditepe_haber','SON DAKİKA: '+B.b.name+' şubesinde gece yarısı hareketlilik. Ekipler bölgede.'); }
    if(Hh.drill>=Hh.need){ Hh.ph=2; Hh.take=rndi(18000,26000); sfx('cash'); toast('Kasa açıldı! '+fmtMoney(Hh.take)+' çantada. Arka kapıdaki araca koş!',3.5);
      var ct=VG.carType||'spor'; Hh.car=makeVeh(VT[ct]?ct:'spor',Hh.back.x,Hh.back.y,0,VG.carCol); Hh.car.keep=true; Hh.car.hwDone=true; Hh.car.owned=false;
      if(VG.crew==='tayfun') toast('Tayfun: "Abi ben motoru çalışır bıraktım, bir de korna çaldım, duyulsun diye!" (Neden?!)',3.5); } }
  else if(Hh.ph===2){ if(pl.veh) { Hh.ph=3; toast('Tersane\'deki teslim noktasına git. Polisi orada atlatamazsan ekip seni bırakmaz.',3.5); } }
  else if(Hh.ph===3){ if(VG.crew==='selim'&&Math.random()<dt*0.2&&heat>2.2) heat-=0.25; // Selim telsizi dinler
    if(dist(pl.x,pl.y,VGW.drop.x,VGW.drop.y)<90){ if(heat>=3){ if(!Hh.dw){ Hh.dw=1; toast('Selim/Tayfun telefonda: "Peşinde polis varken buraya gelme! 2 yıldıza indir."',3); } }
      else { var cut=VG.crew==='selim'?0.25:0.10, pay=floor(Hh.take*(1-cut)); addMoney(pay,pl.x,pl.y-20); heat=0; VG.stage=2; VG.done++; VG.lastDay=dayCount; vgSave(); VGW.heist=null;
        toast('Büyük İş tamam! Payın: '+fmtMoney(pay)+' (ekibe %'+Math.round(cut*100)+')',4.5); if(window.unlock) unlock('vurgun'); if(window.gainXP) gainXP(400);
        if(window.civilPost) civilPost('@yeditepe_haber','Merkez Şube soygununda iz yok. Emniyet: "Profesyonel iş." Bir esnaf: "Bizim mahallede olmaz öyle şey." (Oldu.)'); } } } }
hudHooks.push(function(){ var Hh=VGW.heist; if(!Hh||!started) return; var w=min(300,W*0.4), x=W/2-w/2, y=96;
  ctx.fillStyle='rgba(0,0,0,.6)'; rr(ctx,x-6,y-22,w+12,40,8); ctx.fill();
  if(Hh.ph===1){ ctx.fillStyle='#333'; ctx.fillRect(x,y,w,8); ctx.fillStyle=Hh.alarm?'#e67e22':'#f1c40f'; ctx.fillRect(x,y,w*min(1,Hh.drill/Hh.need),8); txt('Kasa deliniyor'+(Hh.alarm?' • ALARM':''),W/2,y-10,13,'#ffe7a8','center'); }
  else txt(Hh.ph===2?'Arka kapıdaki araca bin!':'Teslim: Tersane • '+fmtMoney(Hh.take),W/2,y-4,13,'#ffe7a8','center'); });
worldTopHooks.push(function(vis){
  if(VG.stage===1&&!VG.prep.kesif){ for(var i=0;i<VGW.kesifPts.length;i++){ var k=VGW.kesifPts[i]; if(k.ok||!vis(k.x-50,k.y-50,100,100)) continue; ctx.strokeStyle='rgba(231,76,60,.85)'; ctx.lineWidth=2; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.arc(k.x,k.y,40,0,TAU); ctx.stroke(); ctx.setLineDash([]); if(k.t){ ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(k.x,k.y,40,-PI/2,-PI/2+TAU*min(1,k.t/2.5)); ctx.stroke(); } } }
  if(VGW.crate&&vis(VGW.crate.x-20,VGW.crate.y-20,40,40)){ var c=VGW.crate; ctx.fillStyle='#8a5a2b'; ctx.fillRect(c.x-9,c.y-7,18,14); ctx.strokeStyle='#ffd23f'; ctx.lineWidth=2; ctx.strokeRect(c.x-9,c.y-7,18,14); }
  var Hh=VGW.heist; if(Hh&&Hh.ph===3&&vis(VGW.drop.x-100,VGW.drop.y-100,200,200)){ ctx.strokeStyle='rgba(46,204,113,.9)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(VGW.drop.x,VGW.drop.y,80+sin(time*4)*5,0,TAU); ctx.stroke(); }
  if(Hh&&Hh.ph===3&&dist(pl.x,pl.y,VGW.drop.x,VGW.drop.y)>200&&window.drawGuideArrow) drawGuideArrow(VGW.drop.x,VGW.drop.y,'#2ecc71');
  if(Hh&&Hh.ph===2&&Hh.car&&window.drawGuideArrow&&dist(pl.x,pl.y,Hh.car.x,Hh.car.y)>120) drawGuideArrow(Hh.car.x,Hh.car.y,'#f1c40f');
});
mmHooks.push(function(P,dot){ if(!VGW.riza) return; if(VG.notified) dot(VGW.riza.x,VGW.riza.y,3.2,'#c7923e');
  if(VG.stage===1&&!VG.prep.kesif) VGW.kesifPts.forEach(function(k){ if(!k.ok) dot(k.x,k.y,2.6,'#e74c3c'); });
  if(VGW.van) dot(VGW.van.x,VGW.van.y,3.4,(floor(time*3)%2)?'#fff':'#f1c40f'); if(VGW.crate) dot(VGW.crate.x,VGW.crate.y,3,'#f1c40f');
  if(VGW.heist&&VGW.heist.ph===3) dot(VGW.drop.x,VGW.drop.y,4,'#2ecc71'); if(VG.stage===1&&prepsDone()&&VGW.bank) dot(VGW.bank.x,VGW.bank.y,3.6,'#ffd23f'); });
if(window.ACH) ACH.push(['vurgun','Sessiz Vurgun','Rıza Usta\'yla Büyük İş\'i bitir',0]);
window.vurgunDbg={VG:VG,VGW:VGW,start:startHeist,menu:rizaMenu,van:spawnVan};

