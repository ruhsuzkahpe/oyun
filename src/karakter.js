/* karakter.js — Oyuncu karakteri (kıyafet slotları, saç/sakal, yüz, kombinler, gelişmiş sprite + animasyon),
   evler (kiralık/satılık, iç mekân, uyku/kayıt, gardırop, silah dolabı, kupa rafı, dekorasyon, doğma noktası),
   akıllı telefon (Harita+işaret, Rehber, Cıvıl, Banka, Emlak, Taksi, Yemek, Kamera, Ayarlar) ve GPS rota çizgisi.
   Kayıt: localStorage 'yeditepe_kr_v1' (+ görünüm plLook üzerinden save.js'e de yansır). Dışa açık: window.KRdbg, krOutfit(), krOutfitLine(), krPhoneOpen(). */
(function(){
'use strict';
var G=window, KK='yeditepe_kr_v1';
// ======================= KATALOG =======================
var TSH=['#d62828','#1d3557','#2a9d8f','#ffffff','#111111','#8e44ad','#e5989b','#6d6875','#3a86ff'];
var IT={
 // baş
 yok:{s:'head',n:'Başı açık',p:0,ic:'🙂'},
 kasket:{s:'head',n:'Kasket',p:40,ic:'🧢',st:'kasket',t:{street:1},c:['#5d4f3c','#2f3640','#7f6a4d']},
 cap:{s:'head',n:'Şapka',p:35,ic:'🧢',st:'cap',t:{sport:1,hide:1},c:['#c0392b','#111111','#1d3557','#f1c40f']},
 bere:{s:'head',n:'Bere',p:30,ic:'🧶',st:'bere',t:{warm:1,hide:1},c:['#2c3e50','#7f1d1d','#556b2f','#d35400']},
 // üst
 tisort:{s:'top',n:'Tişört',p:35,ic:'👕',c:TSH,t:{}},
 gomlek:{s:'top',n:'Gömlek',p:60,ic:'👔',c:['#ffffff','#1d3557','#e5989b','#a8dadc'],t:{formal:1}},
 polo:{s:'top',n:'Polo yaka',p:50,ic:'👕',c:['#2a9d8f','#ffffff','#1d3557','#e9c46a'],t:{}},
 esofman:{s:'top',n:'Eşofman üstü',p:45,ic:'🏃',c:['#f4a261','#111111','#1d3557','#c1121f'],t:{sport:2,street:1,bad:'Eşofmanla olmaz abi. Burası kulüp, halı saha değil.'}},
 kapusonlu:{s:'top',n:'Kapüşonlu',p:70,ic:'🧥',c:['#4a4e69','#111111','#7f8c8d','#9d0208'],t:{hide:1,street:1}},
 kazak:{s:'top',n:'Örgü kazak',p:65,ic:'🧶',c:['#8e44ad','#7f5539','#264653','#bc4749'],t:{warm:1}},
 deri:{s:'top',n:'Deri ceket',p:220,ic:'🧥',c:['#111111','#5c3a21'],t:{night:1,flashy:1}},
 takim:{s:'top',n:'Takım elbise ceketi',p:420,ic:'🤵',c:['#1d3557','#111111','#4a4a4a'],t:{formal:2}},
 yagmurluk:{s:'top',n:'Yağmurluk',p:55,ic:'🧥',c:['#ffd166'],t:{rain:1,bad:'Yağmurluk? İçeride yağmur yağmıyor kardeşim.'}},
 forma:{s:'top',n:'Yeditepespor forması',p:80,ic:'⚽',c:['#f1c40f'],t:{sport:1,street:1,bad:'Forma maç gününe. Bu gece maç yok, kardeşim.'}},
 // alt
 kot:{s:'bot',n:'Kot pantolon',p:40,ic:'👖',c:['#2c3e50','#3d5a80','#111111'],t:{}},
 kumas:{s:'bot',n:'Kumaş pantolon',p:70,ic:'👖',c:['#111111','#1d3557','#5d4037'],t:{formal:1}},
 esofmanalt:{s:'bot',n:'Eşofman altı',p:30,ic:'🩳',c:['#7f8c8d'],t:{sport:1,street:1,bad:'Gri eşofman altı... Bu gece değil, belki pazar kahvaltısında.'}},
 sort:{s:'bot',n:'Şort',p:25,ic:'🩳',c:['#3a86ff','#e9c46a','#2a9d8f'],t:{beach:2,bad:'Şortla mı? Plaj aşağıda kardeşim.'}},
 keten:{s:'bot',n:'Keten pantolon',p:60,ic:'👖',c:['#e9e3d5','#d4c5a9'],t:{beach:1}},
 kargo:{s:'bot',n:'Kargo pantolon',p:45,ic:'👖',c:['#556b2f','#4a4a4a','#8d7b68'],t:{hide:0.5}},
 // ayakkabı
 spor:{s:'shoes',n:'Spor ayakkabı',p:0,ic:'👟',c:['#f5f5f5'],t:{}},
 sneaker:{s:'shoes',n:'Beyaz sneaker (pahalı)',p:260,ic:'👟',c:['#ffffff'],t:{flashy:1}},
 kundura:{s:'shoes',n:'Kundura',p:150,ic:'👞',c:['#2b1a10','#111111'],t:{formal:1}},
 terlik:{s:'shoes',n:'Terlik',p:15,ic:'🩴',c:['#1d3557'],t:{beach:1,street:1,bad:'Terlikle mi? Ayaklarını kimse görmek istemiyor kardeşim.'}},
 bot:{s:'shoes',n:'Bot',p:120,ic:'🥾',c:['#5d4037'],t:{warm:1}},
 // aksesuar (en fazla 3)
 tespih:{s:'acc',n:'Kehribar tespih',p:25,ic:'📿',t:{street:1}},
 gozluk:{s:'acc',n:'Güneş gözlüğü',p:90,ic:'🕶',t:{hide:1,flashy:0.5}},
 zincir:{s:'acc',n:'Altın zincir',p:350,ic:'⛓',t:{flashy:2}},
 saat:{s:'acc',n:'Kol saati',p:500,ic:'⌚',t:{formal:0.5,flashy:1}},
 canta:{s:'acc',n:'Sırt çantası',p:60,ic:'🎒',t:{}},
 kulaklik:{s:'acc',n:'Kulaklık',p:80,ic:'🎧',t:{}},
 atki:{s:'acc',n:'Atkı',p:15,ic:'🧣',t:{warm:1}}
};
var SLOTS=[['kombin','Kombin'],['head','Baş'],['top','Üst'],['bot','Alt'],['shoes','Ayakkabı'],['acc','Aksesuar'],['sac','Saç'],['sakal','Sakal'],['yuz','Yüz']];
var OUTFITS=[
 {id:'takim',n:'Takım Elbise',d:'Bankaya, düğüne, mahkemeye. Polis bile "beyefendi" der.',L:{head:'yok',top:'takim',topC:'#1d3557',bot:'kumas',botC:'#111111',shoes:'kundura',acc:['saat']}},
 {id:'mahalle',n:'Mahalle Klasiği',d:'Eşofman, terlik, tespih. Bakkala bu kombinle gidilir.',L:{head:'yok',top:'esofman',topC:'#1d3557',bot:'esofmanalt',botC:'#7f8c8d',shoes:'terlik',acc:['tespih']}},
 {id:'sahil',n:'Sahil Keyfi',d:'Tişört, şort, gözlük. Martılar bile kıskanır.',L:{head:'cap',headC:'#f1c40f',top:'tisort',topC:'#ffffff',bot:'sort',botC:'#3a86ff',shoes:'terlik',acc:['gozluk']}},
 {id:'gece',n:'Gece Kulübü',d:'Deri ceket, zincir, pahalı sneaker. Fedai Cemil onaylı.',L:{head:'yok',top:'deri',topC:'#111111',bot:'kot',botC:'#111111',shoes:'sneaker',acc:['zincir']}},
 {id:'gizli',n:'Görünmez Adam',d:'Kapüşon, bere, gözlük. Kimse tanımaz. Annen hariç.',L:{head:'bere',headC:'#2c3e50',top:'kapusonlu',topC:'#4a4e69',bot:'kargo',botC:'#4a4a4a',shoes:'spor',acc:['gozluk']}},
 {id:'esnaf',n:'Esnaf',d:'Beyaz gömlek, kumaş pantolon, tespih. "Hayırlı işler."',L:{head:'yok',top:'gomlek',topC:'#ffffff',bot:'kumas',botC:'#5d4037',shoes:'kundura',acc:['tespih']}},
 {id:'kis',n:'Lodos Günü',d:'Kazak, bere, atkı, bot. Lodos çıkınca sen hazırsın.',L:{head:'bere',headC:'#7f1d1d',top:'kazak',topC:'#264653',bot:'kot',botC:'#3d5a80',shoes:'bot',acc:['atki']}}
];
var HAIRSTY=[['short','Kısa kesim',15],['bald','Sıfır numara',10],['long','Uzun saç',25],['bun','Topuz',20],['yan','Yana yatık',20],['kivir','Kıvırcık',25]];
var HAIRCOL=[['#1b1b1b','Siyah'],['#2b1d12','Koyu kahve'],['#5a3a22','Kahve'],['#b08850','Kumral'],['#e8d38a','Sarı'],['#a33a1e','Kızıl'],['#d9d9d9','Kır'],['#2e86de','Mavi (cesur)']];
var BEARDS=[['yok','Sinek kaydı',10],['kirli','Kirli sakal',15],['sakal','Dolgun sakal',25],['biyik','Pala bıyık',20],['keci','Keçi sakalı',20],['favori','Favori + bıyık',25]];
var SKINS=['#f6d5c0','#ecc0a0','#e0a98a','#c68863','#a8704c','#7d5038'];
var BROWS=[['ince','İnce kaş'],['kalin','Kalın kaş'],['catik','Çatık kaş (hep sinirli görünür)']];
var MARKS=[['yok','Yok'],['cil','Çiller'],['yara','Kaşta yara izi (mahalle hatırası)'],['ben','Yanakta ben']];
function defLook(){ return {head:'yok',headC:null,top:'tisort',topC:'#d62828',bot:'kot',botC:'#2c3e50',shoes:'spor',shoesC:null,acc:[],hair:'short',hairC:'#2b1d12',beard:'yok',skin:'#e0a98a',brow:'ince',mark:'yok'}; }
var HOMES=[
 {id:'bodrum',n:'Bodrum Katı Stüdyo',d:'Değirmenbahçe',rent:35,buy:1200,tier:0,desc:'Pencereden sadece ayaklar görünüyor. Ama hepsini tanırsın, mahalle bu.'},
 {id:'liman',n:'Eski Liman 1+1',d:'Eski Liman',rent:60,buy:2600,tier:1,desc:'Sabah martı, akşam vapur düdüğü. Rutubet hediye.'},
 {id:'carsi',n:'Çarşı Üstü 2+1',d:'Eski Çarşı',rent:90,buy:4200,tier:1,desc:'Aşağıdan simit kokusu, yukarıdan komşunun matkabı.'},
 {id:'merkez',n:'Merkez Rezidans, 12. Kat',d:'Merkez Mahallesi',rent:180,buy:9000,tier:2,desc:'Asansör konuşuyor. Aidat da konuşuyor, daha yüksek sesle.'},
 {id:'sahil',n:'Sahil Dairesi',d:'Sahil Mahallesi',rent:260,buy:15000,tier:2,desc:'Balkondan deniz. Balkonda da komşunun çamaşırları.'},
 {id:'villa',n:'Boğaz Manzaralı Villa',d:'Yeşiltepe',rent:0,buy:45000,tier:3,desc:'Bahçe, havuz, bir de "eski sahibinin kedisi". Kedi kalıyor.'},
 {id:'atolye',n:'Sanayi Atölye-Loft',d:'Sanayi',rent:70,buy:3200,tier:1,desc:'Alt kat torna, üst kat sen. Gürültü bedava, ilham da.'},
 {id:'kule',n:'Camtepe Kule, 31. Kat',d:'Yenişehir',rent:420,buy:28000,tier:3,desc:'Asansör 40 saniye, manzara sonsuz. Komşunu hiç görmezsin; görsen de tanımazsın.'}];
var DECO=[['hali','El dokuması halı',80,2,'Babaannenin halısına benziyor. Üstünde ayakkabıyla yürüme.'],['bitki','Saksı bitkileri',45,1,'Biri ölürse diğerleri görmesin diye ayrı koy.'],['abajur','Abajur',60,1,'Loş ışık. Faturada da loş bir indirim yok.'],
 ['tablo','Boğaz tablosu',120,2,'Ressamı kuzenin. "Sanat" diyor, sen de diyorsun.'],['koltuk','Kadife koltuk',350,3,'Misafir gelince açılan kılıf çıkmıyor artık.'],['kitaplik','Kitaplık',150,2,'Yarısı okunmuş, yarısı "okuyacağım".'],
 ['plak','Plak çalar',300,3,'Zeki Müren çalarsa komşular duvara vurmuyor.'],['akvaryum','Akvaryum',400,3,'Balıkların adı: Ferhat, Şirin ve Kemal.'],['konsol','Oyun konsolu',600,2,'"Bir el daha" dediğin saat 03:00.'],['kedi','Tekir kedi (sokaktan)',30,4,'Mama parası. Kedi seni sahiplendi, tersi değil.']];
var FOOD=[['simit','Simit + çay',15,12,'Kurye simit için mi geldi? Geldi.'],['corba','Mercimek çorbası',30,25,'Limonu ayrı paketlemişler, bravo.'],['lahmacun','Lahmacun + ayran',45,35,'Maydanoz bol, soğan "biraz" (çok).'],
 ['doner','Tavuk döner dürüm',55,45,'Duble yaptırmışsın, yaptırmamış gibi yap.'],['manti','Kayseri mantısı',70,60,'Kaşığa kırk tane sığıyormuş, saydın, otuz yedi.'],['iskender','İskender',110,100,'Tereyağı masaya döküldü. Uyku bastıracak.']];
// ======================= DURUM =======================
function blank(){ return {own:{yok:1,tisort:1,kot:1,spor:1},oc:{},look:defLook(),homes:{},home:null,spawnHome:true,deco:{},stash:{w:{},a:{}},wp:null,loan:null,score:50,late:{},hist:[],wall:0,hint:0,photos:0,lastPost:-9,fed:0}; }
var KR=blank(), dirty=false;
function ksave(){ try{ localStorage.setItem(KK,JSON.stringify(KR)); dirty=false; }catch(e){} }
function kload(){ try{ var d=JSON.parse(localStorage.getItem(KK)||'null'); if(d&&d.look){ KR=blank(); for(var k in d) KR[k]=d[k]; var dl=defLook(); for(k in dl) if(KR.look[k]===undefined) KR.look[k]=dl[k]; return true; } }catch(e){} return false; }
function L(){ return KR.look; }
function itemCol(id,c){ var I=IT[id]; return c||(I&&I.c?I.c[0]:'#888'); }
function profile(Lk){ Lk=Lk||L(); var P={formal:0,sport:0,street:0,hide:0,flashy:0,beach:0,warm:0,night:0,rain:0,bad:null};
  [Lk.head,Lk.top,Lk.bot,Lk.shoes].concat(Lk.acc||[]).forEach(function(id){ var I=IT[id]; if(!I||!I.t) return; for(var k in I.t){ if(k==='bad'){ if(!P.bad) P.bad=I.t.bad; } else P[k]+=I.t[k]; } });
  if((Lk.acc||[]).indexOf('gozluk')>=0&&G.gameHour&&(gameHour()>=20||gameHour()<6)) P.nightShades=1; return P; }
G.krOutfit=function(){ return profile(); };
function applyLook(){ var Lk=L(); plLook.shirt=itemCol(Lk.top,Lk.topC); plLook.pants=itemCol(Lk.bot,Lk.botC); plLook.hair=Lk.hairC; plLook.skin=Lk.skin;
  var hs=IT[Lk.head]&&IT[Lk.head].st; plLook.style=hs&&hs!=='bere'?hs:(Lk.hair==='yan'||Lk.hair==='kivir'?'short':Lk.hair); plLook.scarfOn=Lk.acc.indexOf('atki')>=0; plLook.scarf='#c0392b';
  plLook.beard=Lk.beard; plLook.kr=1; dirty=true; }
// ======================= OYUNCU SPRITE'I =======================
var idleT=0, lastMoveT=0;
function shadeC(c,k){ return G.shade?shade(c,k):c; }
function drawMe(x,y,a,ph,moving,run,punch,Lk,o){ o=o||{}; Lk=Lk||L(); var top=Lk.top, tc=o.hurt?'#ffffff':itemCol(top,Lk.topC), pc=itemCol(Lk.bot,Lk.botC), sk=Lk.skin, hc=Lk.hairC, I=IT[top]||{};
  ctx.save(); ctx.translate(x,y); ctx.rotate(a);
  var sw=moving?sin(ph)*(run?4.6:3.1):0, bob=moving?abs(sin(ph))*0.25:sin(time*2.2)*0.12, sc=1.22*(o.scale||1);
  ctx.scale(sc*(run&&moving?1.06:1),sc*(1+bob*0.04));
  if(run&&moving) ctx.translate(0.8,0);
  // gölge
  ctx.fillStyle='rgba(0,0,0,.26)'; ctx.beginPath(); ctx.ellipse(2,2.5,7.2,8.8,0,0,TAU); ctx.fill();
  // ayakkabılar + bacaklar
  var shc=itemCol(Lk.shoes,Lk.shoesC), shoeL=Lk.shoes==='terlik'?2.6:Lk.shoes==='bot'?3.4:3.0;
  if(Lk.bot==='sort'){ ctx.fillStyle=sk; ctx.beginPath(); ctx.ellipse(sw*0.9,-2.6,3,1.6,0,0,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-sw*0.9,2.6,3,1.6,0,0,TAU); ctx.fill(); }
  ctx.fillStyle=pc; ctx.beginPath(); ctx.ellipse(sw*(Lk.bot==='sort'?0.4:1),-2.6,Lk.bot==='sort'?2.2:3.3,2,0,0,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-sw*(Lk.bot==='sort'?0.4:1),2.6,Lk.bot==='sort'?2.2:3.3,2,0,0,TAU); ctx.fill();
  if(Lk.bot==='esofmanalt'){ ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(sw-2,-1.1,4,0.6); ctx.fillRect(-sw-2,3.9,4,0.6); }
  ctx.fillStyle=shc; ctx.beginPath(); ctx.ellipse(sw+2.6,-2.7,shoeL*0.62,1.35,0,0,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-sw+2.6,2.7,shoeL*0.62,1.35,0,0,TAU); ctx.fill();
  if(Lk.shoes==='terlik'){ ctx.fillStyle=sk; ctx.beginPath(); ctx.arc(sw+3.4,-2.7,0.9,0,TAU); ctx.arc(-sw+3.4,2.7,0.9,0,TAU); ctx.fill(); }
  if(Lk.shoes==='sneaker'||Lk.shoes==='spor'){ ctx.fillStyle=Lk.shoes==='sneaker'?'#e63946':'#888'; ctx.fillRect(sw+2,-3.1,1.2,0.6); ctx.fillRect(-sw+2,2.4,1.2,0.6); }
  // sırt çantası (arkada)
  if(Lk.acc.indexOf('canta')>=0){ ctx.fillStyle='#2d6a4f'; rr(ctx,-7.4,-4.6,4,9.2,1.6); ctx.fill(); ctx.fillStyle='#1b4332'; ctx.fillRect(-6.6,-3,2.4,6); }
  // kapüşon / yağmurluk başlığı (arkada)
  if(top==='kapusonlu'||top==='yagmurluk'){ ctx.fillStyle=shadeC(tc,0.85); ctx.beginPath(); ctx.ellipse(-3.2,0,2.6,3.6,0,0,TAU); ctx.fill(); }
  // kollar
  var hx1=-sw*0.85, hx2=sw*0.85, ly=6.5*plLook.width; if(o.phone){ hx2=4.2; hx1=3.6; } if(punch>0) hx2=9.2;
  var shortS=(top==='tisort'||top==='polo'||top==='forma');
  ctx.fillStyle=tc; ctx.beginPath(); ctx.arc(hx1*0.6,-ly,2.5,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(hx2*0.6,ly,2.5,0,TAU); ctx.fill();
  if(!shortS){ ctx.beginPath(); ctx.ellipse(hx1*0.8,-ly-0.2,2.2,1.9,0,0,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx2*0.8,ly+0.2,2.2,1.9,0,0,TAU); ctx.fill(); }
  if(top==='esofman'){ ctx.fillStyle='rgba(255,255,255,.85)'; ctx.fillRect(hx1*0.6-1.6,-ly-0.4,3.2,0.7); ctx.fillRect(hx2*0.6-1.6,ly-0.3,3.2,0.7); }
  ctx.fillStyle=sk; ctx.beginPath(); ctx.arc(hx1+1,-ly-0.3,1.75,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(hx2+1,ly+0.3,1.75,0,TAU); ctx.fill();
  if(Lk.acc.indexOf('saat')>=0){ ctx.fillStyle='#d4af37'; ctx.fillRect(hx1-0.6,-ly-1.8,1.1,3); if(floor(time*1.3)%5===0){ ctx.fillStyle='#fff'; ctx.fillRect(hx1-0.3,-ly-1.2,0.5,0.5); } }
  // tespih: elde sallanır, durunca çevrilir
  if(Lk.acc.indexOf('tespih')>=0&&!o.phone&&punch<=0){ var tw=moving?sin(ph)*0.6:time*(idleT>2.5?7:1.5); ctx.save(); ctx.translate(hx2+1.4,ly+0.6); ctx.rotate(tw); ctx.fillStyle='#e0a030'; for(var k=0;k<9;k++){ var aa=k/9*TAU; ctx.beginPath(); ctx.arc(cos(aa)*2.6+2.2,sin(aa)*1.5,0.62,0,TAU); ctx.fill(); } ctx.fillStyle='#b5651d'; ctx.beginPath(); ctx.arc(5.3,0,0.8,0,TAU); ctx.fill(); ctx.restore(); }
  if(o.phone){ ctx.fillStyle='#111'; rr(ctx,4.6,-1.9,2.6,3.8,0.6); ctx.fill(); ctx.fillStyle='rgba(120,200,255,.9)'; ctx.fillRect(5,-1.4,1.8,2.8); }
  // gövde
  var w=plLook.width||1.06; ctx.fillStyle=tc; ctx.beginPath(); ctx.ellipse(0,0,4.5,7.3*w,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.3)'; ctx.lineWidth=0.8; ctx.stroke();
  if(top==='takim'){ ctx.fillStyle='#f5f5f5'; ctx.beginPath(); ctx.moveTo(4.3,-2.4); ctx.lineTo(0.8,0); ctx.lineTo(4.3,2.4); ctx.fill(); ctx.fillStyle='#8b1e3f'; ctx.beginPath(); ctx.moveTo(4.2,-0.5); ctx.lineTo(1.2,-0.35); ctx.lineTo(0.8,0); ctx.lineTo(1.2,0.35); ctx.lineTo(4.2,0.5); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=0.6; ctx.beginPath(); ctx.moveTo(4.3,-2.6); ctx.lineTo(0.6,0); ctx.lineTo(4.3,2.6); ctx.stroke(); }
  else if(top==='gomlek'){ ctx.strokeStyle='rgba(0,0,0,.25)'; ctx.lineWidth=0.5; ctx.beginPath(); ctx.moveTo(4.3,0); ctx.lineTo(-4,0); ctx.stroke(); ctx.fillStyle=shadeC(tc,0.9); ctx.beginPath(); ctx.moveTo(4.4,-2.2); ctx.lineTo(2.6,0); ctx.lineTo(4.4,2.2); ctx.fill(); }
  else if(top==='polo'){ ctx.fillStyle=shadeC(tc,0.8); ctx.beginPath(); ctx.moveTo(4.4,-2); ctx.lineTo(2.2,0); ctx.lineTo(4.4,2); ctx.fill(); }
  else if(top==='esofman'){ ctx.fillStyle='rgba(255,255,255,.85)'; ctx.fillRect(-3.5,-5.7*w,7,0.8); ctx.fillRect(-3.5,4.9*w,7,0.8); ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(1.5,-0.25,2.8,0.5); }
  else if(top==='kapusonlu'){ ctx.strokeStyle='#eee'; ctx.lineWidth=0.5; ctx.beginPath(); ctx.moveTo(3.6,-1.1); ctx.lineTo(4.6,-1.5); ctx.moveTo(3.6,1.1); ctx.lineTo(4.6,1.5); ctx.stroke(); ctx.fillStyle='rgba(0,0,0,.18)'; rr(ctx,0.6,-2.6,3,5.2,1); ctx.fill(); }
  else if(top==='deri'){ ctx.fillStyle='rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(1.6,-2.6,1.4,3.6,0.3,0,TAU); ctx.fill(); ctx.strokeStyle='#aaa'; ctx.lineWidth=0.5; ctx.beginPath(); ctx.moveTo(4.3,0.6); ctx.lineTo(-3.8,0.6); ctx.stroke(); }
  else if(top==='kazak'){ ctx.strokeStyle='rgba(0,0,0,.2)'; ctx.lineWidth=0.5; for(var q=-2;q<=2;q++){ ctx.beginPath(); ctx.moveTo(-3,q*2.2); ctx.lineTo(3.2,q*2.2); ctx.stroke(); } }
  else if(top==='yagmurluk'){ ctx.fillStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(1.4,-2.8,1.2,3.6,0.3,0,TAU); ctx.fill(); }
  else if(top==='forma'){ ctx.fillStyle='#1d3557'; ctx.fillRect(-4.2,-1.4,8.4,2.8); ctx.fillStyle='#fff'; ctx.font='bold 3.6px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.save(); ctx.rotate(PI/2); ctx.fillText('10',0,2.6); ctx.restore(); }
  else { ctx.fillStyle='rgba(255,255,255,.12)'; ctx.beginPath(); ctx.ellipse(1,-1.5,2.5,4.5*w,0,0,TAU); ctx.fill(); }
  if(Lk.acc.indexOf('zincir')>=0){ ctx.strokeStyle='#f6c945'; ctx.lineWidth=0.9; ctx.beginPath(); ctx.arc(2.2,0,3.1,-1.1,1.1); ctx.stroke(); if(sin(time*3)>0.85){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(4.6,-1.4,0.6,0,TAU); ctx.fill(); } }
  if(plLook.scarfOn){ ctx.fillStyle=plLook.scarf||'#c0392b'; ctx.beginPath(); ctx.ellipse(1.6,0,2.4,4.6,0,0,TAU); ctx.fill(); ctx.fillRect(-1,3,3.6,1.6); }
  // baş (boşta etrafa bakınır)
  var look=0; if(!moving&&idleT>3) look=sin(time*0.9)*0.45; ctx.save(); ctx.rotate(look);
  ctx.fillStyle=sk; ctx.beginPath(); ctx.arc(1,0,3.95,0,TAU); ctx.fill();
  var hs=Lk.hair, hd=Lk.head;
  if(hd==='yok'||hd==='bere'){ ctx.fillStyle=hc;
    if(hs==='bald'){ ctx.strokeStyle=hc; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(0.6,0,3.9,PI*0.62,PI*1.38); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(1.5,-1,1.3,0,TAU); ctx.fill(); }
    else if(hs==='long'){ ctx.beginPath(); ctx.ellipse(-2,0,4.6,4.6,0,PI*0.35,PI*1.65); ctx.fill(); ctx.beginPath(); ctx.arc(0.3,0,4,PI*0.45,PI*1.55); ctx.fill(); }
    else if(hs==='bun'){ ctx.beginPath(); ctx.arc(0.3,0,4,PI*0.45,PI*1.55); ctx.fill(); ctx.beginPath(); ctx.arc(-4.5,0,2.3,0,TAU); ctx.fill(); }
    else if(hs==='kivir'){ for(var c2=0;c2<9;c2++){ var ca=PI*0.5+c2/8*PI; ctx.beginPath(); ctx.arc(0.4+cos(ca)*3.3,sin(ca)*3.3,1.6,0,TAU); ctx.fill(); } ctx.beginPath(); ctx.arc(-0.6,0,3,0,TAU); ctx.fill(); }
    else if(hs==='yan'){ ctx.beginPath(); ctx.arc(0.3,0,4.1,PI*0.5,PI*1.5); ctx.fill(); ctx.beginPath(); ctx.moveTo(-1,-4); ctx.quadraticCurveTo(4.4,-3.6,3.6,1.2); ctx.lineTo(1.6,-0.6); ctx.closePath(); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(0.3,0,4,PI*0.5,PI*1.5); ctx.fill(); ctx.beginPath(); ctx.arc(1.2,0,3.2,PI*0.8,PI*1.2); ctx.fill(); } }
  // sakal (yüzün ön tarafı = +x)
  var bd=Lk.beard; if(bd!=='yok'){ ctx.fillStyle=bd==='kirli'?'rgba(40,30,25,.35)':shadeC(hc,0.95);
    if(bd==='sakal'||bd==='kirli'){ ctx.beginPath(); ctx.arc(1,0,3.95,-0.95,0.95); ctx.lineTo(3.1,0); ctx.closePath(); ctx.fill(); }
    if(bd==='biyik'||bd==='favori'){ ctx.fillRect(4.1,-1.7,0.9,3.4); } if(bd==='keci'){ ctx.beginPath(); ctx.arc(4.6,0,1.1,0,TAU); ctx.fill(); ctx.fillRect(4,-1.3,0.8,2.6); }
    if(bd==='favori'){ ctx.fillRect(1,-3.9,1.6,0.9); ctx.fillRect(1,3,1.6,0.9); } }
  // başlık
  var hcC=Lk.headC||(IT[hd]&&IT[hd].c?IT[hd].c[0]:'#555');
  if(hd==='kasket'){ ctx.fillStyle=hcC; ctx.beginPath(); ctx.arc(0.3,0,4.35,0,TAU); ctx.fill(); ctx.fillStyle=shadeC(hcC,0.8); ctx.fillRect(2.5,-3,2.6,6); }
  else if(hd==='cap'){ ctx.fillStyle=hcC; ctx.beginPath(); ctx.arc(0.5,0,4.15,0,TAU); ctx.fill(); ctx.fillRect(3,-2.6,3.6,5.2); ctx.fillStyle='rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(0,0,1,0,TAU); ctx.fill(); }
  else if(hd==='bere'){ ctx.fillStyle=hcC; ctx.beginPath(); ctx.arc(0,0,4.2,PI*0.42,PI*1.58); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.25)'; ctx.lineWidth=0.5; for(var r2=-2;r2<=2;r2++){ ctx.beginPath(); ctx.moveTo(-3,r2*1.5); ctx.lineTo(1,r2*1.5); ctx.stroke(); } ctx.fillStyle=shadeC(hcC,1.2); ctx.beginPath(); ctx.arc(-3.6,0,1.3,0,TAU); ctx.fill(); }
  if(Lk.acc.indexOf('gozluk')>=0){ ctx.fillStyle='#0b0b0b'; rr(ctx,3.4,-2.9,1.5,2.4,0.6); ctx.fill(); rr(ctx,3.4,0.5,1.5,2.4,0.6); ctx.fill(); ctx.fillStyle='rgba(120,180,255,.45)'; ctx.fillRect(3.9,-2.5,0.5,0.8); }
  if(Lk.acc.indexOf('kulaklik')>=0){ ctx.strokeStyle='#222'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0.4,-4.2); ctx.quadraticCurveTo(-0.6,0,0.4,4.2); ctx.stroke(); ctx.fillStyle='#e63946'; ctx.beginPath(); ctx.arc(0.6,-4.2,1.2,0,TAU); ctx.arc(0.6,4.2,1.2,0,TAU); ctx.fill(); }
  ctx.restore(); ctx.restore(); }
// overworld oyuncu çizimi (npc2.drawPlayer'ın yerine; halka, ok ve silah aynı kalır)
function myDrawPlayer(){
  ctx.fillStyle='rgba(255,230,120,.25)'; ctx.beginPath(); ctx.arc(pl.x,pl.y,16,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,215,64,'+(0.55+0.3*sin(time*5))+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(pl.x,pl.y,16,0,TAU); ctx.stroke();
  ctx.save(); ctx.translate(pl.x,pl.y); ctx.rotate(pl.a); ctx.fillStyle='rgba(255,215,64,.9)'; ctx.beginPath(); ctx.moveTo(23,0); ctx.lineTo(17,-4.5); ctx.lineTo(17,4.5); ctx.closePath(); ctx.fill(); ctx.restore();
  var run=G.held&&held.run; drawMe(pl.x,pl.y,pl.a,pl.walk,!!pl._moving,run,pl.punch,null,{hurt:pl.hurt>0,phone:PH.open||CAM.on});
  if(pl.ammo>0&&pl.punch<=0&&G.drawHeldWeapon) drawHeldWeapon();
  else if(pl.ammo>0&&pl.punch<=0){ ctx.save(); ctx.translate(pl.x,pl.y); ctx.rotate(pl.a); ctx.fillStyle='#222'; ctx.fillRect(9,6,9,2.8); ctx.restore(); }
}
// ======================= GÖRÜNÜM EKRANI (gardırop / mağaza / berber / karakter) =======================
var CU=null; // {mode, tab, prev, pv(look kopya), sel, scroll, msg, mt}
function clone(o){ return JSON.parse(JSON.stringify(o)); }
var MODE_TABS={shop:['kombin','head','top','bot','shoes','acc'],home:['kombin','head','top','bot','shoes','acc'],berber:['sac','sakal'],char:['yuz','kombin','head','top','bot','shoes','acc']};
var MODE_T={shop:['Moda Yeditepe','"Kabinde dene, beğenmezsen çıkar. Etiketi koparma yeter."','#9b59b6'],home:['Gardırop','Sende olan kıyafetler. Kombin yap, kapıda rezil olma.','#4fc3f7'],
  berber:['Kırık Makas','"Biraz alalım mı abi? Alalım."','#e74c3c'],char:['Karakterim','Yüzün, tenin, kıyafetlerin. Saç ve sakal için Kırık Makas\'e uğra.','#7CFC7C']};
function openCU(mode){ if(CU) return; CU={mode:mode,tab:MODE_TABS[mode][0],pv:clone(L()),orig:clone(L()),sel:null,scroll:0,msg:'',mt:0,rot:0}; paused=true; stick=null; if(G.held) held.attack=held.enter=held.run=false; if(PH.open) PH.open=false; }
function closeCU(apply){ var C=CU; if(!C) return; if(apply){ var cost=cartCost(); if(cost>money){ cmsgCU('Paran yetmiyor: '+fmtMoney(cost)); sfx('hit'); return; }
    if(cost>0){ money-=cost; sfx('cash'); } cartItems().forEach(function(id){ KR.own[id]=1; }); if(C.mode==='berber'&&cost>0&&G.repChange) repChange(districtAt(pl.x,pl.y),0.5);
    var ch=JSON.stringify(C.pv)!==JSON.stringify(C.orig); KR.look=C.pv; applyLook(); ksave(); if(ch&&G.lookChanged) lookChanged(); if(ch) toast(C.mode==='berber'?pick(['Kemal Usta: "Aynaya bak, yeni biri bakıyor."','Kemal Usta: "Kolonyayı da sıktım, hayırlı olsun."']):C.mode==='shop'?pick(['Satıcı: "Sana özel indirim yaptım, söyleme kimseye."','Satıcı: "Bu sende çok durdu abi. Mankende bu kadar durmuyordu."']):'Üstünü değiştirdin.',2.6);
    if(typeof saveGame==='function') saveGame(); }
  CU=null; paused=!!(G.dlg||G.menuUI||G.civilOpen||G.storyLogOpen); }
function cmsgCU(t){ if(CU){ CU.msg=t; CU.mt=2.4; } }
function priceOf(id){ return IT[id]?IT[id].p:0; }
function cartItems(){ var C=CU, o=[]; if(!C) return o; if(C.mode!=='shop') return o; var P=C.pv; [P.head,P.top,P.bot,P.shoes].concat(P.acc).forEach(function(id){ if(id&&!KR.own[id]&&o.indexOf(id)<0) o.push(id); }); return o; }
function cartCost(){ var C=CU; if(!C) return 0; if(C.mode==='shop'){ var s=0; cartItems().forEach(function(id){ s+=priceOf(id); }); return s; }
  if(C.mode==='berber'){ var b=0; if(C.pv.hair!==C.orig.hair) b+=(HAIRSTY.filter(function(h){ return h[0]===C.pv.hair; })[0]||[0,0,15])[2]; if(C.pv.hairC!==C.orig.hairC) b+=20; if(C.pv.beard!==C.orig.beard) b+=(BEARDS.filter(function(h){ return h[0]===C.pv.beard; })[0]||[0,0,15])[2]; return b; } return 0; }
function cuLayout(){ var x0=insL+8, x1=W-insR-8, y0=8, y1=H-8, w=x1-x0, h=y1-y0, lw=min(w*0.34,300);
  return {x:x0,y:y0,w:w,h:h,lw:lw,rx:x0+lw+10,rw:w-lw-18,close:{x:x1-42,y:y0+6,w:36,h:34},ok:{x:x1-150,y:y1-46,w:140,h:38},no:{x:x1-262,y:y1-46,w:104,h:38}}; }
function cuTabs(Lo){ var tabs=MODE_TABS[CU.mode], tw=min(84,(Lo.rw-50)/tabs.length); return tabs.map(function(k,i){ return {k:k,x:Lo.rx+i*(tw+4),y:Lo.y+44,w:tw,h:30}; }); }
function cuEntries(){ var C=CU, P=C.pv, t=C.tab, E=[];
  if(t==='kombin'){ OUTFITS.forEach(function(O){ var miss=0, cost=0; ['head','top','bot','shoes'].forEach(function(s){ var id=O.L[s]; if(id&&!KR.own[id]){ miss++; cost+=priceOf(id); } }); (O.L.acc||[]).forEach(function(id){ if(!KR.own[id]){ miss++; cost+=priceOf(id); } });
      if(C.mode!=='shop'&&miss) return; var on=['head','top','bot','shoes'].every(function(s){ return P[s]===O.L[s]; });
      E.push({k:'o_'+O.id,n:O.n,d:O.d,ic:'✨',on:on,sub:miss?('Eksik '+miss+' parça · '+fmtMoney(cost)):'Hepsi sende',fn:function(){ for(var s in O.L){ P[s]=clone(O.L[s]); } ['headC','topC','botC'].forEach(function(k){ if(O.L[k]) P[k]=O.L[k]; }); cuSay(O); }}); }); }
  else if(t==='sac'){ HAIRSTY.forEach(function(h){ E.push({k:'h_'+h[0],n:h[1],ic:'💇',on:P.hair===h[0],sub:C.orig.hair===h[0]?'Şu anki':fmtMoney(h[2]),fn:function(){ P.hair=h[0]; if(P.head!=='yok'&&P.head!=='bere') P.head='yok'; }}); });
    E.push({k:'tiras',n:'Sinek kaydı tıraş + kolonya',ic:'🪒',sub:'₺10 · +10 can',fn:function(){ if(money<10){ cmsgCU('₺10 lazım.'); return; } money-=10; pl.hp=min(G.maxHP?maxHP():100,pl.hp+10); if(G.repChange) repChange(districtAt(pl.x,pl.y),1); cmsgCU('Kemal Usta: "Kolonya da sıkalım mı? Sıktım bile."'); }}); }
  else if(t==='sakal'){ BEARDS.forEach(function(b){ E.push({k:'b_'+b[0],n:b[1],ic:'🧔',on:P.beard===b[0],sub:C.orig.beard===b[0]?'Şu anki':fmtMoney(b[2]),fn:function(){ P.beard=b[0]; }}); }); }
  else if(t==='yuz'){ SKINS.forEach(function(s,i){ E.push({k:'s_'+i,n:'Ten '+(i+1),sw:s,on:P.skin===s,sub:i<2?'Açık':i<4?'Buğday':'Esmer',fn:function(){ P.skin=s; }}); }); BROWS.forEach(function(b){ E.push({k:'br_'+b[0],n:b[1],ic:'🤨',on:P.brow===b[0],fn:function(){ P.brow=b[0]; }}); }); MARKS.forEach(function(m){ E.push({k:'m_'+m[0],n:m[1],ic:'✍',on:P.mark===m[0],fn:function(){ P.mark=m[0]; }}); }); }
  else { for(var id in IT){ var I=IT[id]; if(I.s!==t) continue; var own=!!KR.own[id]; if(C.mode!=='shop'&&!own) continue; var on=t==='acc'?P.acc.indexOf(id)>=0:P[t]===id;
      (function(id,I,own,on){ E.push({k:id,n:I.n,ic:I.ic,on:on,sub:own?(on?'Üstünde':'Sende'):fmtMoney(I.p),tags:I.t,fn:function(){ if(t==='acc'){ var j=P.acc.indexOf(id); if(j>=0) P.acc.splice(j,1); else { if(P.acc.length>=3) P.acc.shift(); P.acc.push(id); } }
        else { P[t]=id; var kc=t==='head'?'headC':t==='top'?'topC':t==='bot'?'botC':'shoesC'; if(I.c&&I.c.indexOf(P[kc])<0) P[kc]=I.c[0]; if(t==='head'&&id==='yok') P.headC=null; } C.sel=id; }}); })(id,I,own,on); } }
  return E; }
function cuSay(O){ cmsgCU(O.d); }
function cuGrid(Lo,n){ var cols=Lo.rw>420?3:2, cw=(Lo.rw-(cols-1)*6)/cols, ch=46, gy=Lo.y+82, gh=Lo.h-82-(CU.palette?100:56), rows=max(1,floor(gh/(ch+6))), per=rows*cols; return {cols:cols,cw:cw,ch:ch,gy:gy,rows:rows,per:per}; }
function paletteFor(){ var C=CU, P=C.pv; if(['head','top','bot','shoes'].indexOf(C.tab)<0) return null; var id=P[C.tab]; var I=IT[id]; if(!I||!I.c||I.c.length<2) return null; var kc=C.tab==='head'?'headC':C.tab==='top'?'topC':C.tab==='bot'?'botC':'shoesC'; return {cols:I.c,key:kc,cur:P[kc]||I.c[0]}; }
function verdict(Lk){ var P=profile(Lk), v=[];
  v.push(P.bad?['🚪 Kapı: Olmaz','#ff8a80']:P.formal>=2||P.night>=1?['🚪 Kapı: Buyrun','#9be7a4']:['🚪 Kapı: Ücretli giriş','#dfe6e9']);
  v.push(P.hide>=2?['👮 Polis: Zor tanır','#9be7a4']:P.formal>=2?['👮 Polis: "Beyefendi"','#9be7a4']:P.flashy>=2?['👮 Polis: Göz hapsinde','#ffcc80']:['👮 Polis: Normal','#dfe6e9']);
  var m=P.formal>=2?'"Sigortacı mı bu?"':P.street>=2?'"Bizim mahallenin çocuğu"':P.beach>=2?'"Deniz o tarafta"':P.flashy>=2?'"Kuyumcu vitrini"':P.hide>=2?'"Kimden saklanıyor bu?"':P.warm>=2?'"Lodosa hazır"':'"Temiz çocuk"';
  v.push(['🗣 Mahalle: '+m,'#ffeaa7']); return v; }
function drawCU(){ if(!CU) return; var C=CU, Lo=cuLayout(), T=MODE_T[C.mode]; C.rot+=0.012; if(C.mt>0) C.mt-=1/60;
  ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(0,0,W,H); ctx.fillStyle='rgba(16,22,34,.97)'; rr(ctx,Lo.x,Lo.y,Lo.w,Lo.h,16); ctx.fill(); ctx.strokeStyle=T[2]; ctx.lineWidth=2.5; rr(ctx,Lo.x,Lo.y,Lo.w,Lo.h,16); ctx.stroke();
  // ayna / önizleme
  var px=Lo.x+Lo.lw/2+6, py=Lo.y+Lo.h*0.38, pr=min(Lo.lw*0.36,Lo.h*0.26);
  var g=ctx.createRadialGradient(px,py,4,px,py,pr*1.3); g.addColorStop(0,'#3a4a66'); g.addColorStop(1,'rgba(30,40,60,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,pr*1.3,0,TAU); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.06)'; ctx.beginPath(); ctx.ellipse(px,py+pr*0.55,pr*0.9,pr*0.25,0,0,TAU); ctx.fill();
  var mv=floor(time/2.5)%2===0; drawMe(px,py,-PI/2+sin(C.rot)*0.9,time*8,mv,false,0,C.pv,{scale:pr/12});
  // portre
  if(G.drawFace){ var fx=Lo.x+14, fy=Lo.y+14, fr=min(36,Lo.lw*0.14); ctx.save(); ctx.beginPath(); ctx.arc(fx+fr,fy+fr,fr,0,TAU); ctx.fillStyle='#2d3436'; ctx.fill(); ctx.clip(); drawFace(myFace(C.pv),fx+fr,fy+fr*1.08,fr*0.82); ctx.restore(); ctx.strokeStyle='rgba(255,255,255,.4)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(fx+fr,fy+fr,fr,0,TAU); ctx.stroke(); }
  // yargılar
  var vy=Lo.y+Lo.h*0.38+pr*0.95+8; verdict(C.pv).forEach(function(v,i){ ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; var tw=min(Lo.lw-16,ctx.measureText(v[0]).width+16); ctx.fillStyle='rgba(255,255,255,.07)'; rr(ctx,Lo.x+10,vy+i*26,tw,22,11); ctx.fill(); ctx.fillStyle=v[1]; ctx.fillText(v[0],Lo.x+18,vy+i*26+11.5); });
  // başlık
  ctx.textAlign='left'; ctx.fillStyle=T[2]; ctx.font='bold 18px system-ui,sans-serif'; ctx.fillText(T[0],Lo.rx,Lo.y+22); ctx.fillStyle='#b2bec3'; ctx.font='11px system-ui,sans-serif'; var st=T[1]; while(ctx.measureText(st).width>Lo.rw-170&&st.length>10) st=st.slice(0,-2); ctx.fillText(st,Lo.rx+ctx.measureText(T[0]).width*0+0,Lo.y+38);
  ctx.textAlign='right'; ctx.fillStyle='#7CFC7C'; ctx.font='bold 14px system-ui,sans-serif'; ctx.fillText(fmtMoney(money),Lo.close.x-8,Lo.y+24);
  ctx.fillStyle='#fff'; ctx.font='bold 22px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('✕',Lo.close.x+18,Lo.close.y+17);
  cuTabs(Lo).forEach(function(tb){ var on=C.tab===tb.k; ctx.fillStyle=on?T[2]:'rgba(255,255,255,.08)'; rr(ctx,tb.x,tb.y,tb.w,tb.h,15); ctx.fill(); ctx.fillStyle=on?'#111':'#dfe6e9'; ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(SLOTS.filter(function(s){ return s[0]===tb.k; })[0][1],tb.x+tb.w/2,tb.y+tb.h/2+1); });
  C.palette=paletteFor(); var E=cuEntries(), Gd=cuGrid(Lo,E.length); C.scroll=clamp(C.scroll,0,max(0,Math.ceil(E.length/Gd.cols)-Gd.rows));
  if(!E.length){ ctx.fillStyle='#b2bec3'; ctx.font='13px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(C.mode==='home'?'Bu bölmede bir şeyin yok. Moda Yeditepe\'ye uğra.':'Burada bir şey yok.',Lo.rx+Lo.rw/2,Gd.gy+40); }
  for(var i=0;i<Gd.per;i++){ var e=E[C.scroll*Gd.cols+i]; if(!e) break; var cx=Lo.rx+(i%Gd.cols)*(Gd.cw+6), cy=Gd.gy+floor(i/Gd.cols)*(Gd.ch+6);
    ctx.fillStyle=e.on?'rgba(124,252,124,.16)':'rgba(255,255,255,.06)'; rr(ctx,cx,cy,Gd.cw,Gd.ch,10); ctx.fill(); if(e.on){ ctx.strokeStyle='#7CFC7C'; ctx.lineWidth=1.5; rr(ctx,cx,cy,Gd.cw,Gd.ch,10); ctx.stroke(); }
    if(e.sw){ ctx.fillStyle=e.sw; ctx.beginPath(); ctx.arc(cx+22,cy+Gd.ch/2,13,0,TAU); ctx.fill(); } else { ctx.font='20px system-ui,"Noto Color Emoji",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#fff'; ctx.fillText(e.ic||'•',cx+22,cy+Gd.ch/2+1); }
    ctx.textAlign='left'; ctx.fillStyle='#fff'; ctx.font='bold 12px system-ui,sans-serif'; var nm=e.n; while(ctx.measureText(nm).width>Gd.cw-48&&nm.length>4) nm=nm.slice(0,-2); ctx.fillText(nm,cx+40,cy+16);
    ctx.font='11px system-ui,sans-serif'; ctx.fillStyle=/₺/.test(e.sub||'')&&!/Hepsi/.test(e.sub)?'#ffd166':'#9be7a4'; var sb=e.sub||''; while(ctx.measureText(sb).width>Gd.cw-48&&sb.length>4) sb=sb.slice(0,-2); ctx.fillText(sb,cx+40,cy+33); }
  var pages=Math.ceil(E.length/Gd.cols)-Gd.rows; if(pages>0){ C.up={x:Lo.rx+Lo.rw-70,y:Gd.gy+Gd.rows*(Gd.ch+6)-2,w:32,h:26}; C.dn={x:Lo.rx+Lo.rw-34,y:C.up.y,w:32,h:26}; [C.up,C.dn].forEach(function(b,j){ ctx.fillStyle='rgba(255,255,255,.12)'; rr(ctx,b.x,b.y,b.w,b.h,8); ctx.fill(); ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.font='bold 13px system-ui'; ctx.fillText(j?'▼':'▲',b.x+b.w/2,b.y+b.h/2+1); }); } else C.up=C.dn=null;
  // renk paleti
  C.pal=[]; if(C.palette){ var py0=Lo.y+Lo.h-92; ctx.fillStyle='#b2bec3'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign='left'; ctx.fillText('Renk:',Lo.rx,py0+14); C.palette.cols.forEach(function(c,i){ var b={x:Lo.rx+44+i*34,y:py0,w:28,h:28,c:c}; C.pal.push(b); ctx.fillStyle=c; ctx.beginPath(); ctx.arc(b.x+14,b.y+14,12,0,TAU); ctx.fill(); ctx.strokeStyle=c===C.palette.cur?'#7CFC7C':'rgba(255,255,255,.35)'; ctx.lineWidth=c===C.palette.cur?3:1.2; ctx.stroke(); }); }
  else if(C.tab==='sac'){ var py1=Lo.y+Lo.h-92; ctx.fillStyle='#b2bec3'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign='left'; ctx.fillText('Boya (₺20):',Lo.rx,py1+14); HAIRCOL.forEach(function(h,i){ var b={x:Lo.rx+70+i*32,y:py1,w:28,h:28,hc:h[0]}; C.pal.push(b); ctx.fillStyle=h[0]; ctx.beginPath(); ctx.arc(b.x+14,b.y+14,12,0,TAU); ctx.fill(); ctx.strokeStyle=h[0]===C.pv.hairC?'#7CFC7C':'rgba(255,255,255,.35)'; ctx.lineWidth=h[0]===C.pv.hairC?3:1.2; ctx.stroke(); }); C.palette={hair:1}; }
  // alt çubuk
  var cost=cartCost(); ctx.textAlign='left'; ctx.font='bold 13px system-ui,sans-serif'; ctx.fillStyle=cost>money?'#ff8a80':'#ffd166'; ctx.fillText(cost?((C.mode==='shop'?'Sepet: ':'Ücret: ')+fmtMoney(cost)+(C.mode==='shop'?' ('+cartItems().length+' parça)':'')):(C.mode==='shop'?'Dene, beğen, al.':''),Lo.rx,Lo.y+Lo.h-26);
  ctx.fillStyle='rgba(255,255,255,.12)'; rr(ctx,Lo.no.x,Lo.no.y,Lo.no.w,Lo.no.h,12); ctx.fill(); ctx.fillStyle='#2ecc71'; rr(ctx,Lo.ok.x,Lo.ok.y,Lo.ok.w,Lo.ok.h,12); ctx.fill();
  ctx.textAlign='center'; ctx.font='bold 14px system-ui,sans-serif'; ctx.fillStyle='#fff'; ctx.fillText('Vazgeç',Lo.no.x+Lo.no.w/2,Lo.no.y+Lo.no.h/2+1); ctx.fillStyle='#06260f'; ctx.fillText(cost?(C.mode==='shop'?'Satın al & giy':'Öde '+fmtMoney(cost)):'Tamam',Lo.ok.x+Lo.ok.w/2,Lo.ok.y+Lo.ok.h/2+1);
  if(C.mt>0&&C.msg){ ctx.font='bold 13px system-ui,sans-serif'; var mw=min(Lo.rw,ctx.measureText(C.msg).width+24); ctx.globalAlpha=min(1,C.mt*2); ctx.fillStyle='rgba(0,0,0,.85)'; rr(ctx,Lo.rx+Lo.rw/2-mw/2,Lo.ok.y-40,mw,28,14); ctx.fill(); ctx.fillStyle='#fff'; var mm=C.msg; while(ctx.measureText(mm).width>mw-20&&mm.length>8) mm=mm.slice(0,-2); ctx.fillText(mm,Lo.rx+Lo.rw/2,Lo.ok.y-26); ctx.globalAlpha=1; }
}
function tapCU(x,y){ var C=CU, Lo=cuLayout(); if(inRect(x,y,Lo.close)||inRect(x,y,Lo.no)){ closeCU(false); return true; } if(inRect(x,y,Lo.ok)){ closeCU(true); return true; }
  var tb=cuTabs(Lo).filter(function(t){ return inRect(x,y,t); })[0]; if(tb){ C.tab=tb.k; C.scroll=0; sfx('tick'); return true; }
  if(C.up&&inRect(x,y,C.up)){ C.scroll=max(0,C.scroll-1); return true; } if(C.dn&&inRect(x,y,C.dn)){ C.scroll++; return true; }
  for(var p=0;p<(C.pal||[]).length;p++){ var b=C.pal[p]; if(inRect(x,y,b)){ if(b.hc) C.pv.hairC=b.hc; else C.pv[C.palette.key]=b.c; return true; } }
  var E=cuEntries(), Gd=cuGrid(Lo,E.length); if(x>=Lo.rx&&y>=Gd.gy){ var col=floor((x-Lo.rx)/(Gd.cw+6)), row=floor((y-Gd.gy)/(Gd.ch+6)); if(col<Gd.cols&&row<Gd.rows){ var e=E[(C.scroll+row)*Gd.cols+col]; if(e){ e.fn(); var I=IT[e.k]; if(I&&I.t&&I.t.bad&&C.mode==='shop'&&Math.random()<0.5) cmsgCU('Satıcı: "Kulübe gideceksen bunu giyme, Cemil almaz."'); } } }
  return true; }
function myFace(Lk){ Lk=Lk||L(); var hd=Lk.head; return {skin:Lk.skin,hair:Lk.hairC,col:itemCol(Lk.top,Lk.topC),style:hd==='kasket'?'kasket':hd==='cap'?'cap':hd==='bere'?'bere':(Lk.hair==='bald'?'bald':Lk.hair==='long'||Lk.hair==='bun'?'long':'short'),capCol:Lk.headC,
  beard:Lk.beard==='sakal'||Lk.beard==='kirli'||Lk.beard==='keci',mus:(Lk.beard==='biyik'||Lk.beard==='favori'||Lk.beard==='keci'||Lk.beard==='sakal')?Lk.hairC:null,sun:Lk.acc.indexOf('gozluk')>=0,tie:Lk.top==='takim'?'#8b1e3f':null,brow:Lk.brow,mark:Lk.mark,chain:Lk.acc.indexOf('zincir')>=0,tc:'#7CFC7C',n:'Sen'}; }
G.krFace=function(){ return myFace(); };
// ======================= EVLER =======================
var HB={}; // id -> {b,x,y}
function pickHomes(){ HOMES.forEach(function(Hm,hi){ var best=null,bd=1e9;
  for(var i=0;i<buildings.length;i++){ var b=buildings[i]; if(b.place||b.prop||b.interior||b.home||b.kind==='fountain'||(b.name&&b.name.indexOf('Apt')<0)) continue; var bi=floor(b.x/T/BP), bj=floor(b.y/T/BP); if(specials[bi+','+bj]) continue;
    var f=frontOf(b); if(districtAt(f.x,f.y)!==Hm.d) continue; var d=abs(sin(b.x*0.0131+b.y*0.0173+hi))*10; if(Hm.id==='villa') d-=b.w*b.h/(T*T)*0.3; if(Hm.id==='sahil') d+=-(b.y/T)*0.2; if(Hm.id==='bodrum') d+=b.w*b.h/(T*T)*0.1; if(d<bd){ bd=d; best=b; } }
  if(best){ best.home=Hm.id; var f2=frontOf(best); HB[Hm.id]={b:best,x:f2.x,y:f2.y}; } }); }
function hasHome(id){ return !!KR.homes[id]; }
function homeName(id){ var h=HOMES.filter(function(x){ return x.id===id; })[0]; return h?h.n:id; }
function HM(id){ return HOMES.filter(function(x){ return x.id===id; })[0]; }
function takeHome(id,how){ var Hm=HM(id); if(!Hm) return false; var cost=how==='buy'?Hm.buy:Hm.rent*2; if(money<cost){ toast('Paran yetmiyor: '+fmtMoney(cost),2.4); sfx('hit'); return false; }
  money-=cost; sfx('cash'); KR.homes[id]={how:how,since:dayCount}; if(!KR.home||how==='buy') KR.home=id; KR.late[id]=0; ksave(); if(typeof saveGame==='function') saveGame();
  toast(how==='buy'?Hm.n+' artık senin! Tapu e-Devlet\'te, anahtar paspasın altında.':Hm.n+' kiralandı. Depozito + ilk gün: '+fmtMoney(cost)+'. Ev sahibi: "Çivi çakmak yok."',4);
  if(G.civilPost&&how==='buy'&&Hm.buy>=9000) civilPost('@emlakci_sevgi','Bugün '+Hm.d+'\'de bir mülkümüz el değiştirdi. Yeni komşuya hayırlı olsun 🏡',{good:true}); return true; }
function leaveHome(id){ delete KR.homes[id]; if(KR.home===id){ KR.home=Object.keys(KR.homes)[0]||null; } ksave(); }
function rentTick(){ if(KR.rday===dayCount) return; var first=KR.rday===undefined; KR.rday=dayCount; if(first) return;
  for(var id in KR.homes){ var h=KR.homes[id], Hm=HM(id); if(h.how!=='rent') continue; if(money>=Hm.rent){ money-=Hm.rent; KR.late[id]=0; floatText(pl.x,pl.y-30,'Kira -'+fmtMoney(Hm.rent),'#ff9d9d'); }
    else { KR.late[id]=(KR.late[id]||0)+1; if(KR.late[id]>=3){ var sw=KR.stash; leaveHome(id); toast('Ev sahibi '+Hm.n+' için kapıyı değiştirdi. Eşyaların kapının önünde, kedi de bıraktığın yerde.',4.5); for(var w in sw.w){ pl.weps[w]=1; } for(var a in sw.a){ pl.ammoW[a]=(pl.ammoW[a]||0)+sw.a[a]; } KR.stash={w:{},a:{}}; if(G.syncAmmo) syncAmmo(); }
      else toast('Ev sahibi aradı: "'+fmtMoney(Hm.rent)+' kira yatmadı. '+(3-KR.late[id])+' gün daha bekliyorum, sonra kilidi değiştiririm."',4); } }
  if(KR.loan&&dayCount>KR.loan.due&&!KR.loan.warned){ KR.loan.warned=1; KR.score=max(0,KR.score-15); toast('Banka: "Kredi taksitiniz gecikti. Kredi notunuz düştü. Saygılarımızla (değil)."',4); }
  ksave(); }
// ---------- iç mekân (kendi sahnemiz; interiors.js ile aynı mantık, update/render sarmalanır) ----------
var HOME=null, HFADE=null;
var ROOM=[{w:380,h:250,fl:'#6b5b4b',wall:'#8d7f70'},{w:500,h:300,fl:'#a07850',wall:'#c9b79c'},{w:620,h:360,fl:'#b08a5a',wall:'#e6dccb'},{w:780,h:440,fl:'#c9a46b',wall:'#f2ede4'}];
function homeBuild(id){ var Hm=HM(id), R=ROOM[Hm.tier], w=R.w, h=R.h, S={id:id,Hm:Hm,R:R,w:w,h:h,pad:22,solids:[],acts:[]};
  S.exit={x:w/2,y:h-14};
  var F={bed:{x:24,y:30,w:min(110,w*0.24),h:70,col:'#e8e0d0'},ward:{x:w-90,y:26,w:64,h:30,col:'#6d4c33'},safe:{x:w-46,y:h*0.42,w:26,h:34,col:'#4a4f57'},shelf:{x:w*0.38,y:24,w:min(160,w*0.3),h:18,col:'#7b5a3c'},desk:{x:w*0.62,y:h-86,w:80,h:36,col:'#8d6e4c'},fridge:{x:24,y:h-70,w:34,h:44,col:'#dfe6e9'},tv:{x:w*0.38,y:h*0.5-6,w:70,h:12,col:'#111'}};
  S.F=F; for(var k in F){ var q=F[k]; S.solids.push({x:q.x,y:q.y,w:q.w,h:q.h}); }
  S.acts=[{x:F.bed.x+F.bed.w/2,y:F.bed.y+F.bed.h+14,label:'Uyu / Kaydet',fn:sleepMenu},{x:F.ward.x+F.ward.w/2,y:F.ward.y+F.ward.h+16,label:'Gardırop',fn:function(){ openCU('home'); }},
    {x:F.safe.x-14,y:F.safe.y+F.safe.h/2,label:'Silah dolabı',fn:safeMenu},{x:F.shelf.x+F.shelf.w/2,y:F.shelf.y+F.shelf.h+16,label:'Kupa rafı',fn:function(){ if(G.achMenu) achMenu(); }},
    {x:F.desk.x+F.desk.w/2,y:F.desk.y-14,label:'Dekor kataloğu',fn:decoMenu},{x:F.fridge.x+F.fridge.w+14,y:F.fridge.y+F.fridge.h/2,label:'Buzdolabı',fn:fridge},
    {x:F.tv.x+F.tv.w/2,y:F.tv.y+F.tv.h+18,label:'Televizyon',fn:tvWatch},{x:w*0.2,y:22+18,label:'Pencere',fn:windowLook}];
  var D=KR.deco[id]||{}; if(D.kedi){ S.cat={x:w*0.5,y:h*0.7,a:0,t:0,tx:w*0.5,ty:h*0.7}; S.acts.push({at:function(){ return S.cat; },label:'Kediyi sev',fn:function(){ toast(pick(['Tekir mırladı. Sonra ısırdı. Sevgi böyle bir şey.','Kedi sırtüstü yattı. Tuzak olduğunu biliyorsun ama yine de...','Mırrr. (Mama saatini hatırlatıyor.)']),2.6); }}); }
  return S; }
function enterHome(id,instant){ var go=function(){ HOME={S:homeBuild(id),p:{x:0,y:0,a:-PI/2,walk:0,moving:false}}; var S=HOME.S; HOME.p.x=S.exit.x; HOME.p.y=S.exit.y-30; HOME.cam={x:HOME.p.x,y:HOME.p.y}; G.__inInterior=true; G.__inHome=id; stick=null; if(G.held) held.attack=held.enter=held.run=false; toast(homeName(id),2); };
  if(instant) go(); else HFADE={a:0,dir:1,cb:go}; }
function exitHome(cb){ HFADE={a:0,dir:1,cb:function(){ var id=HOME&&HOME.S.id; HOME=null; G.__inInterior=false; G.__inHome=null; G.curInteract=null; var d=HB[id]; if(d){ pl.x=d.x; pl.y=d.y+6; cam.x=pl.x; cam.y=pl.y; } if(cb) cb(); }}; }
function homeSolid(S,x,y,r){ if(x<S.pad+r||y<S.pad+r||x>S.w-S.pad-r||y>S.h-6-r) return true; for(var i=0;i<S.solids.length;i++){ var q=S.solids[i]; if(x>q.x-r&&x<q.x+q.w+r&&y>q.y-r&&y<q.y+q.h+r) return true; } return false; }
function homeUpdate(dt){ var S=HOME.S, P=HOME.p; time+=dt; if(!(window.realClockOn&&realClockOn()&&!window.__vitrin)){ clockMin+=dt; if(clockMin>=1440){ clockMin-=1440; dayCount++; } } else if(G.syncClock) syncClock(); if(G.darknessAt) G.nightK=clamp(darknessAt(gameHour())/0.5,0,1);
  toastT=max(0,toastT-dt); if(pl.hurt>0) pl.hurt-=dt; if(pl.punch>0) pl.punch-=dt; commonTick(dt); if(!HOME) return;
  var c=G.getCtl(); P.moving=false; if(!HFADE){ var sp=c.run?150:95; if(c.mx||c.my){ var nx=P.x+c.mx*sp*dt, ny=P.y+c.my*sp*dt; if(!homeSolid(S,nx,P.y,8)) P.x=nx; if(!homeSolid(S,P.x,ny,8)) P.y=ny; P.a=atan2(c.my,c.mx); P.walk+=dt*(c.run?14:9); P.moving=true; idleT=0; } else idleT+=dt;
    if(c.attack&&pl.punch<=0){ pl.punch=0.16; } }
  if(S.cat){ var ct=S.cat; ct.t-=dt; if(ct.t<=0){ ct.t=rnd(2,6); ct.tx=rnd(40,S.w-40); ct.ty=rnd(S.h*0.45,S.h-40); } var dx=ct.tx-ct.x, dy=ct.ty-ct.y, d=sqrt(dx*dx+dy*dy); if(d>2){ ct.x+=dx/d*30*dt; ct.y+=dy/d*30*dt; ct.a=atan2(dy,dx); ct.mv=1; } else ct.mv=0; }
  var cur=null,bp=1e9; if(!HFADE&&!CU&&!G.menuUI&&!PH.open){ for(var i=0;i<S.acts.length;i++){ var a=S.acts[i], ax=a.at?a.at().x:a.x, ay=a.at?a.at().y:a.y, dd=dist(P.x,P.y,ax,ay); if(dd<42&&dd<bp){ bp=dd; cur={label:a.label,fn:a.fn,x:ax,y:ay}; } }
    if(dist(P.x,P.y,S.exit.x,S.exit.y)<44){ cur={label:'Dışarı çık',fn:function(){ exitHome(); },x:S.exit.x,y:S.exit.y}; } }
  G.curInteract=cur; if(G.actEdge&&cur) cur.fn(); G.actEdge=false; if(c.enter&&!HFADE&&dist(P.x,P.y,S.exit.x,S.exit.y)<60) exitHome();
  for(var u=0;u<homeHooks.length;u++) homeHooks[u](dt); if(!HOME) return;
  var k=min(1,dt*6); HOME.cam.x+=(P.x-HOME.cam.x)*k; HOME.cam.y+=(P.y-HOME.cam.y)*k; }
var homeHooks=[];
function homeRender(){ if(G.evIsoRender&&!G.__evFlat){ var _D=KR.deco[HOME.S.id]||{}; if(evIsoRender(HOME,_D)){ homeHUD(); return; } } var S=HOME.S, R=S.R, z=clamp(H/330,1,3)*(S.w>600?0.85:1); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#0b0d12'; ctx.fillRect(0,0,cv.width,cv.height);
  var hw=W/2/z, hh=H/2/z, cx=clamp(HOME.cam.x,min(hw,S.w/2),max(S.w-hw,S.w/2)), cy=clamp(HOME.cam.y,min(hh,S.h/2),max(S.h-hh,S.h/2));
  ctx.setTransform(RS,0,0,RS,0,0); ctx.translate(W/2,H/2); ctx.scale(z,z); ctx.translate(-cx,-cy);
  var D=KR.deco[S.id]||{}, n=G.nightK||0;
  // zemin & duvar
  ctx.fillStyle=R.wall; ctx.fillRect(-8,-8,S.w+16,S.h+16); ctx.fillStyle=R.fl; ctx.fillRect(S.pad-4,S.pad-4,S.w-2*S.pad+8,S.h-S.pad-2);
  ctx.strokeStyle='rgba(0,0,0,.08)'; ctx.lineWidth=1; for(var yy=S.pad;yy<S.h;yy+=14){ ctx.beginPath(); ctx.moveTo(S.pad,yy); ctx.lineTo(S.w-S.pad,yy); ctx.stroke(); }
  if(S.Hm.tier===0){ ctx.fillStyle='rgba(60,80,60,.18)'; ctx.beginPath(); ctx.arc(S.w-60,S.h-40,30,0,TAU); ctx.fill(); }
  // pencere
  var wx=S.w*0.12, ww=S.w*0.16; ctx.fillStyle=S.Hm.tier>=2?(n>0.5?'#0d1b3a':'#7ec8ff'):'#6a7a8a'; ctx.fillRect(wx,4,ww,16); if(S.Hm.tier>=2){ ctx.fillStyle=n>0.5?'#1e3d6b':'#2d7fc1'; ctx.fillRect(wx,13,ww,7); } if(S.Hm.tier===0){ ctx.fillStyle='#333'; for(var f=0;f<3;f++){ var fx=wx+((time*20+f*40)%ww); ctx.fillRect(fx,14,5,6); } } ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.strokeRect(wx,4,ww,16);
  if(D.hali){ ctx.fillStyle='#8e2b2b'; rr(ctx,S.w*0.3,S.h*0.55,S.w*0.36,S.h*0.28,6); ctx.fill(); ctx.strokeStyle='#e9c46a'; ctx.lineWidth=2; rr(ctx,S.w*0.3+6,S.h*0.55+6,S.w*0.36-12,S.h*0.28-12,4); ctx.stroke(); }
  var F=S.F;
  box2(F.bed,'#e8e0d0'); ctx.fillStyle='#fff'; rr(ctx,F.bed.x+4,F.bed.y+4,F.bed.w*0.3,F.bed.h-8,4); ctx.fill(); ctx.fillStyle=S.Hm.tier>=2?'#1d3557':'#c0392b'; ctx.fillRect(F.bed.x+F.bed.w*0.38,F.bed.y+2,F.bed.w*0.6,F.bed.h-4);
  box2(F.ward,'#6d4c33'); ctx.fillStyle='#d4af37'; ctx.fillRect(F.ward.x+F.ward.w/2-3,F.ward.y+F.ward.h-8,2,5); ctx.fillRect(F.ward.x+F.ward.w/2+1,F.ward.y+F.ward.h-8,2,5);
  box2(F.safe,'#4a4f57'); ctx.fillStyle='#bbb'; ctx.beginPath(); ctx.arc(F.safe.x+13,F.safe.y+17,4,0,TAU); ctx.fill();
  box2(F.shelf,'#7b5a3c'); var na=G.sec?Object.keys(sec.ach).length:0; for(var t2=0;t2<min(na,12);t2++){ ctx.fillStyle=t2%3===0?'#d4af37':t2%3===1?'#c0c0c0':'#cd7f32'; var tx=F.shelf.x+6+t2*(F.shelf.w-12)/12; ctx.fillRect(tx,F.shelf.y+4,6,8); ctx.beginPath(); ctx.arc(tx+3,F.shelf.y+4,4,PI,0); ctx.fill(); }
  box2(F.desk,'#8d6e4c'); ctx.fillStyle='#2d3436'; ctx.fillRect(F.desk.x+24,F.desk.y+6,30,20); ctx.fillStyle='rgba(120,200,255,.7)'; ctx.fillRect(F.desk.x+26,F.desk.y+8,26,14);
  box2(F.fridge,'#dfe6e9'); ctx.fillStyle='#999'; ctx.fillRect(F.fridge.x+F.fridge.w-6,F.fridge.y+8,2,12);
  box2(F.tv,'#111'); ctx.fillStyle=floor(time*2)%2?'rgba(80,160,255,.6)':'rgba(255,200,120,.5)'; ctx.fillRect(F.tv.x+3,F.tv.y+2,F.tv.w-6,F.tv.h-4);
  if(D.koltuk){ ctx.fillStyle='#6a1b4d'; rr(ctx,F.tv.x-6,F.tv.y+48,F.tv.w+12,26,8); ctx.fill(); ctx.fillStyle='#8e2a66'; rr(ctx,F.tv.x,F.tv.y+52,F.tv.w,14,5); ctx.fill(); }
  if(D.bitki){ [[S.pad+8,S.h*0.45],[S.w-S.pad-14,S.h-40]].forEach(function(q){ ctx.fillStyle='#8d5524'; ctx.fillRect(q[0]-6,q[1],12,10); ctx.fillStyle='#2d6a4f'; for(var l=0;l<5;l++){ ctx.beginPath(); ctx.ellipse(q[0]+cos(l*1.3)*5,q[1]-4+sin(l*1.3)*4,5,2.5,l,0,TAU); ctx.fill(); } }); }
  if(D.abajur){ ctx.fillStyle='#f6e7c1'; ctx.beginPath(); ctx.arc(F.bed.x+F.bed.w+12,F.bed.y+10,7,0,TAU); ctx.fill(); }
  if(D.tablo){ ctx.fillStyle='#5c4033'; ctx.fillRect(S.w*0.75,3,44,16); ctx.fillStyle='#4a90c2'; ctx.fillRect(S.w*0.75+3,6,38,10); ctx.fillStyle='#e9c46a'; ctx.fillRect(S.w*0.75+28,8,6,4); }
  if(D.kitaplik){ box2({x:S.pad+2,y:S.h*0.3,w:16,h:60},'#5c4033'); for(var bk=0;bk<6;bk++){ ctx.fillStyle=['#c0392b','#2980b9','#27ae60','#f1c40f','#8e44ad','#e67e22'][bk]; ctx.fillRect(S.pad+4,S.h*0.3+4+bk*9,12,6); } }
  if(D.plak){ ctx.fillStyle='#3e2723'; ctx.fillRect(F.desk.x-40,F.desk.y+4,30,26); ctx.save(); ctx.translate(F.desk.x-25,F.desk.y+17); ctx.rotate(time*3); ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(0,0,10,0,TAU); ctx.fill(); ctx.fillStyle='#c0392b'; ctx.fillRect(-2,-2,4,4); ctx.restore(); }
  if(D.akvaryum){ var ax=S.w*0.55, ay=S.h*0.3; ctx.fillStyle='rgba(80,180,255,.5)'; ctx.fillRect(ax,ay,60,22); ctx.strokeStyle='#ccc'; ctx.strokeRect(ax,ay,60,22); for(var fi=0;fi<3;fi++){ ctx.fillStyle=['#ff7f50','#ffd700','#ff4500'][fi]; ctx.beginPath(); ctx.ellipse(ax+10+((time*15+fi*20)%40),ay+6+fi*5,3,1.6,0,0,TAU); ctx.fill(); } }
  if(D.konsol){ ctx.fillStyle='#222'; ctx.fillRect(F.tv.x+F.tv.w/2-8,F.tv.y+14,16,5); }
  // kapı
  ctx.fillStyle='#5d4037'; ctx.fillRect(S.exit.x-20,S.h-8,40,8); ctx.fillStyle='rgba(255,215,64,.6)'; ctx.fillRect(S.exit.x-20,S.h-10,40,2);
  // kedi
  if(S.cat){ var ct=S.cat; ctx.save(); ctx.translate(ct.x,ct.y); ctx.rotate(ct.a); ctx.fillStyle='#b5813d'; ctx.beginPath(); ctx.ellipse(0,0,6,3.5,0,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(6,0,3,0,TAU); ctx.fill(); ctx.strokeStyle='#b5813d'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(-6,0); ctx.quadraticCurveTo(-10,sin(time*4)*4,-12,2); ctx.stroke(); ctx.fillStyle='#7a5223'; ctx.fillRect(-3,-3,1,6); ctx.fillRect(0,-3,1,6); ctx.restore(); }
  var P=HOME.p; drawMe(P.x,P.y,P.a,P.walk,P.moving,G.held&&held.run,pl.punch,null,{hurt:pl.hurt>0,phone:PH.open});
  // ışık
  if(n>0.2){ ctx.fillStyle='rgba(10,15,40,'+(n*0.35*(D.abajur?0.6:1))+')'; ctx.fillRect(-8,-8,S.w+16,S.h+16); }
  if(G.curInteract&&!CU&&!G.menuUI){ var q=G.curInteract; ctx.strokeStyle='rgba(124,252,124,'+(0.5+0.4*sin(time*6))+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(q.x,q.y,15,0,TAU); ctx.stroke(); }
  homeHUD(); }
function box2(q,col){ ctx.fillStyle='rgba(0,0,0,.3)'; ctx.fillRect(q.x+3,q.y+4,q.w,q.h); ctx.fillStyle=col; ctx.fillRect(q.x,q.y,q.w,q.h); ctx.fillStyle='rgba(255,255,255,.12)'; ctx.fillRect(q.x,q.y,q.w,min(q.h,6)); }
var HUDRE=/menuUI|achNote|setBtnRect|civBtnRect|__intHUD|drawDialog|sqDrawRing/;
function homeHUD(){ ctx.setTransform(RS,0,0,RS,0,0); var S=HOME.S, RX=W-14-insR;
  var _hy=isPortraitUI()?(MMY()+40):8; ctx.fillStyle='rgba(8,10,20,.72)'; rr(ctx,10+insL,_hy,230,44,10); ctx.fill(); ctx.fillStyle='#4fc3f7'; rr(ctx,10+insL,_hy,5,44,3); ctx.fill();
  txt(S.Hm.n,22+insL,_hy+14,13,'#fff','left'); var _cw=(G.PX&&PX.isOn&&PX.digits)?PX.digits(clockStr(),22+insL,_hy+32,2,'#c9d6e3','left')+6:0; txt((_cw?'':clockStr())+(_cw?'':' · ')+'Rahatlık '+comfort(S.id)+(KR.homes[S.id]&&KR.homes[S.id].how==='rent'?' · Kira '+fmtMoney(S.Hm.rent)+'/gün':''),22+insL+_cw,_hy+32,11,'#c9d6e3','left',false);
  if(G.moneyHUD) moneyHUD(RX); else txt(fmtMoney(money),RX,24,clamp(H*0.06,18,26),'#9dff9d','right'); var bw=clamp(W*0.15,90,140), bx=RX-bw, by=44; ctx.fillStyle='rgba(0,0,0,.55)'; rr(ctx,bx-2,by-2,bw+4,14,7); ctx.fill(); ctx.fillStyle='#e8344f'; rr(ctx,bx,by,max(0,bw*clamp(pl.hp/(G.maxHP?maxHP():100),0,1)),10,5); ctx.fill();
  if(toastT<=0&&G.toastQ&&toastQ.length){ var tq=toastQ.shift(); toastTxt=tq[0]; toastT=tq[1]; } if(toastT>0&&G.toastBand) toastBand(toastTxt,isPortraitUI()?MMY()+mmSize()+92:(window.A_bar?118:86),clamp(H*0.034,12,15),clamp(toastT*2,0,1));
  if((isTouch||G.__forceTouch)&&!CU&&!G.menuUI&&!PH.open){ var Rr=btn.R, bx0=stick?stick.ox:btn.sx, by0=stick?stick.oy:btn.sy; var kx=bx0,ky=by0; if(stick){ var dx=stick.cx-stick.ox,dy=stick.cy-stick.oy,l=sqrt(dx*dx+dy*dy)||1,m=min(l,Rr); kx=bx0+dx/l*m; ky=by0+dy/l*m; } if(window.PX&&PX.isOn&&PX.drawJoy) PX.drawJoy(bx0,by0,kx,ky,Rr,!!stick); else { ctx.globalAlpha=0.4; ctx.fillStyle='#12202e'; ctx.beginPath(); ctx.arc(bx0,by0,Rr,0,TAU); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke();
     ctx.globalAlpha=0.7; ctx.fillStyle='#e8eef5'; ctx.beginPath(); ctx.arc(kx,ky,Rr*0.42,0,TAU); ctx.fill(); ctx.globalAlpha=1; }
    drawBtn(btn.run,'Koş',null,held.run,'#6ad0ff'); if(btn.act&&G.curInteract){ var lb=G.curInteract.label; drawBtn(btn.act,lb,null,held.act,'#7CFC7C'); } }
  else if(G.curInteract&&!CU&&!G.menuUI){ txt('[Q] '+G.curInteract.label,W/2,H-30,14,'#7CFC7C','center'); }
  for(var i=0;i<hudHooks.length;i++){ var hk=hudHooks[i]; if(hk.__kh===undefined) hk.__kh=HUDRE.test(String(hk)); if(hk.__kh) hk(); }
  drawFade(); }
function drawFade(){ if(!HFADE) return; ctx.setTransform(RS,0,0,RS,0,0); ctx.fillStyle='rgba(0,0,0,'+clamp(HFADE.a,0,1)+')'; ctx.fillRect(0,0,W,H); if(HFADE.txt&&HFADE.a>0.6){ txt(HFADE.txt,W/2,H/2,16,'#fff','center'); } }
function fadeTick(dt){ if(!HFADE) return; var F=HFADE; if(F.dir>0){ F.a+=dt*3.5; if(F.a>=1){ F.a=1; if(F.hold>0){ F.hold-=dt; return; } var cb=F.cb; F.cb=null; F.dir=-1; if(cb) cb(); } } else { F.a-=dt*2.5; if(F.a<=0) HFADE=null; } }
function comfort(id){ var D=KR.deco[id]||{}, s=HM(id).tier*3; DECO.forEach(function(d){ if(D[d[0]]) s+=d[3]; }); return s; }
function commonTick(dt){ rentTick(); fadeTick(dt); bankTick(dt); foodTick(dt); taxiTick(dt); }
function sleepMenu(){ var S=HOME.S; var go=function(target,lbl){ var h=gameHour(), add=((target-h+24)%24)*60; if(add<60) add+=24*60; if(target<0) add=180;
    HFADE={a:0,dir:1,hold:0.9,txt:'Zzz…',cb:function(){ var nm=clockMin+add; while(nm>=1440){ nm-=1440; dayCount++; } clockMin=nm; var c=comfort(S.id); pl.hp=G.maxHP?maxHP():100; heat=0; if(G.unseen!==undefined) G.unseen=0;
      if(typeof saveGame==='function') saveGame(); ksave(); var tier=S.Hm.tier;
      toast(c<4?pick(['Üst kattakiler 03:00\'te halı silkti. Yine de uyudun. Oyun kaydedildi.','Tesisattan "tık tık" sesi geldi bütün gece. Kaydedildi.']):tier>=3?pick(['Kuş sesleriyle uyandın. Bahçıvan çoktan işe başlamış. Kaydedildi.','Boğaz\'dan geçen geminin düdüğüyle uyandın. Fena değil. Kaydedildi.']):pick(['Deliksiz uyudun. Komşunun matkabı bile uyandıramadı. Kaydedildi.','Yastık soğuk tarafı çevirince dünya güzel. Kaydedildi.']),3.6); }}; closeMenu(); };
  openMenu({title:'Yatak',sub:'Uyursan zaman geçer, can dolar, polis seni unutur ve oyun kaydedilir.',col:'#4fc3f7',items:[{t:'3 saat kestir',closeAfter:false,fn:function(){ go(-1); }},{t:'Sabaha kadar uyu (07:00)',fn:function(){ go(7); }},{t:'Akşama kadar uyu (19:00)',fn:function(){ go(19); }},{t:'Sadece kaydet',closeAfter:true,fn:function(){ if(typeof saveGame==='function') saveGame(); ksave(); toast('Oyun kaydedildi.',2); }}]}); }
function safeMenu(){ var it=[], st=KR.stash; for(var w in pl.weps){ if(w==='yumruk') continue; (function(w){ var am=pl.ammoW[w]||0; it.push({t:'Dolaba koy: '+(WEPS[w]?WEPS[w].n:w),d:am?am+' mermiyle birlikte':'',fn:function(){ delete pl.weps[w]; st.w[w]=1; if(am){ st.a[w]=(st.a[w]||0)+am; pl.ammoW[w]=0; } if(pl.wep===w) pl.wep='yumruk'; if(G.syncAmmo) syncAmmo(); ksave(); }}); })(w); }
  for(var s in st.w){ (function(s){ it.push({t:'Al: '+(WEPS[s]?WEPS[s].n:s),d:st.a[s]?st.a[s]+' mermi':'',fn:function(){ pl.weps[s]=1; if(st.a[s]){ pl.ammoW[s]=(pl.ammoW[s]||0)+st.a[s]; } delete st.w[s]; delete st.a[s]; if(G.syncAmmo) syncAmmo(); ksave(); }}); })(s); }
  if(!it.length) it.push({t:'Dolap boş',d:'Taşıdığın silahları burada saklayabilirsin. Yakalanırsan dolaptakiler gitmez.',dis:true});
  openMenu({title:'Silah dolabı',sub:'Şifre: annenin doğum günü. Kimseye söyleme.',col:'#95a5a6',items:it,rebuild:safeMenu}); }
function decoMenu(){ var id=HOME.S.id, D=KR.deco[id]||(KR.deco[id]={}); var it=DECO.map(function(d){ return {t:d[1],d:D[d[0]]?'Evde · '+d[4]:'+'+d[3]+' rahatlık · '+d[4],price:D[d[0]]?0:d[2],dis:!!D[d[0]],ptxt:D[d[0]]?'Var':null,fn:function(){ D[d[0]]=1; ksave(); var S=homeBuild(id); HOME.S=S; m_flash(d[0]==='kedi'?'Tekir kapıdan girdi, koltuğa yerleşti. Artık onun evi.':'Kargo geldi, kurdun. Vida arttı ama olsun.'); }}; });
  openMenu({title:'Dekor kataloğu',sub:'Rahatlık: '+comfort(id)+' · Rahat ev = daha iyi uyku',col:'#e9c46a',items:it,rebuild:decoMenu}); }
function fridge(){ if(KR.fridgeD===dayCount){ toast('Buzdolabında yarım limon ve bir umut var. Umut bitti. Yemek sipariş et (📱).',3); return; } KR.fridgeD=dayCount; pl.hp=min(G.maxHP?maxHP():100,pl.hp+15); toast(pick(['Dünkü pilavı ısıttın. Dünkünden güzel.','Annenin gönderdiği sarmalardan son üç tane. Ağladın mı? Biraz.']),2.8); }
function tvWatch(){ var P=G.civilPosts&&civilPosts[0]; toast(P?'Haberlerde: "'+(P.text||P.t||'').slice(0,70)+'"':pick(['Yemek yarışması. Jüri yine ağladı.','Dizi: kimse kimseye doğruyu söylemiyor. 247. bölüm.']),3.4); }
function windowLook(){ var t=HOME.S.Hm.tier; toast(t===0?'Ayakkabılar geçiyor. Sol taraftaki mokasen Galerici Nuri\'nin, eminsin.':t===1?'Karşı apartmanın balkonu. Teyze de sana bakıyor. Göz göze geldiniz.':t===2?'Şehir ayaklarının altında. Kira da öyle.':'Boğaz. Bir vapur geçiyor, bir martı, bir de komşunun teknesi. Hayat güzel.',3.4); }
// sokak tarafı: kapılar
function homeDoorProv(){ if(pl.veh||HOME||(G.__interiors&&__interiors.INT)) return null; for(var id in HB){ var d=HB[id]; if(dist(pl.x,pl.y,d.x,d.y)<34){ var own=hasHome(id), Hm=HM(id);
      return {label:own?'Eve gir':'İlana bak: '+Hm.n.split(',')[0],pri:7.1,x:d.x,y:d.y,fn:own?function(){ enterHome(id); }:function(){ listingMenu(id); }}; } } return null; }
function listingMenu(id){ var Hm=HM(id), it=[]; if(Hm.rent) it.push({t:'Kirala',d:'Depozito + ilk gün '+fmtMoney(Hm.rent*2)+', sonra günde '+fmtMoney(Hm.rent),price:0,closeAfter:true,fn:function(){ takeHome(id,'rent'); }});
  it.push({t:'Satın al',d:'Bir kere öde, kira derdi bitsin',price:0,ptxt:fmtMoney(Hm.buy),closeAfter:true,fn:function(){ takeHome(id,'buy'); }}); it.push({t:'Vazgeç',closeAfter:true,fn:function(){}});
  openMenu({title:Hm.n,sub:Hm.d+' · '+Hm.desc,col:'#27ae60',items:it}); }
function drawDoors(vis){ if(G.PX&&PX.isOn&&PX.homesPx) return; for(var id in HB){ var d=HB[id]; if(!vis(d.x-40,d.y-40,80,80)) continue; var own=hasHome(id);
    ctx.fillStyle=own?'rgba(79,195,247,.25)':'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(d.x,d.y,13,0,TAU); ctx.fill(); ctx.strokeStyle=own?'#4fc3f7':'#bbb'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(d.x,d.y,13,0,TAU); ctx.stroke();
    ctx.font='12px system-ui,"Noto Color Emoji",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#fff'; ctx.fillText('🏠',d.x,d.y+1);
    if(!own){ ctx.fillStyle='#fff'; rr(ctx,d.x-22,d.y-28,44,13,3); ctx.fill(); ctx.strokeStyle='#c0392b'; ctx.lineWidth=1.2; rr(ctx,d.x-22,d.y-28,44,13,3); ctx.stroke(); ctx.fillStyle='#c0392b'; ctx.font='bold 7.5px system-ui,sans-serif'; ctx.fillText(HM(id).rent?'KİRALIK':'SATILIK',d.x,d.y-21); } } }
// ======================= TELEFON =======================
var PH={open:false,app:null,t:0,scroll:0,sel:null,msg:'',mt:0};
G.PHX={HB:function(){ return HB; },hasHome:function(id){ return hasHome(id); },HM:function(id){ return HM(id); },PH:PH,ext:{},rows:function(){ return rows.apply(null,arguments); },pmsg:function(t){ pmsg(t); },close:function(){ closePhone(); },open:function(a){ openPhone(a); },launch:function(a){ launch(a); },KR:function(){ return KR; },nearRoad:function(x,y){ return nearRoad(x,y); },setWP:function(x,y){ KR.wp={x:x,y:y}; if(G.GPS) GPS.key=''; },roadSpot:function(x,y){ return roadSpot(x,y); }};
var APPS=[['harita','Harita','🗺','#2ecc71'],['mesaj','Mesajlar','✉','#22985a'],['civil','Cıvıl','🐦','#1da1f2'],['rehber','Rehber','☎','#3498db'],['haber','Haber7','📰','#b8302a'],['ilan','İlanlar','📌','#d98a1e'],['taksi','Taksi7','🚕','#e0a800'],['yemek','Yemek7','🍔','#e67e22'],['radyo','Radyo','📻','#8a5a3a'],['banka','Banka','🏦','#16a085'],['emlak','Emlak','🏠','#27ae60'],['ajanda','Ajanda','📅','#7a3fae'],['itibar','İtibar','★','#8a6a1e'],['kamera','Kamera','📷','#6c5ce7'],['foto','Fotoğraf','🖼','#c93a7d'],['defter','Defter','📒','#7a5a3a'],['futbol','Halı Saha','⚽','#2e8b3a'],['bildirim','Bildirimler','🔔','#b03a2e'],['ayar','Ayarlar','⚙','#636e72']];
var WALLS=[['İstanbul (çizim)','#0f2027','#2c5364'],['Gün batımı','#ff7e5f','#6a3093'],['Çay bahçesi','#134e5e','#71b280']];
function phBtnRect(){ var r=G.civBtnRect?civBtnRect():{x:W/2-44,y:6,w:88,h:28}; return {x:max(r.x-96-50,isPortraitUI()?insL+8:insL+10+mmSize()+6),y:r.y,w:42,h:28}; }
function phoneR(){ var h=min(H-16,420), w=min(250,h*0.6); return {x:W/2-w/2,y:(H-h)/2,w:w,h:h}; }
function wideR(){ return {x:insL+12,y:8,w:W-insL-insR-24,h:H-16}; }
G.krPhoneOpen=function(app){ openPhone(app); };
function openPhone(app){ if(CU) return; if(G.dlg){ if(G.toast) toast('Konuşma bitmeden telefona bakamazsın.',1.6); return; } PH.open=true; PH.app=app||null; PH.t=0; PH.scroll=0; PH.sel=null; PH.tab=null; paused=!!(G.settings&&settings.telDur); if(app&&G.dnSeen) dnSeen(app); stick=null; if(G.held) held.attack=held.enter=held.run=false; sfx('tick'); }
function closePhone(){ PH.open=false; PH.app=null; paused=!!(G.dlg||G.menuUI||G.civilOpen||G.storyLogOpen||CU||CAM.on); }
function pmsg(t){ PH.msg=t; PH.mt=2.6; }
function phHome(){ PH.app=null; PH.scroll=0; PH.sel=null; PH.tab=null; }
var DOCK=['harita','mesaj','civil','rehber'];
function appGrid(R){ var cols=4, pad=10, top=R.y+64, cw=(R.w-pad*2)/cols, dockH=min(70,R.h*0.17), rest=APPS.filter(function(a){ return DOCK.indexOf(a[0])<0; }), nr=Math.ceil(rest.length/cols), ch=min(78,(R.h-64-dockH-34)/nr), out=[];
  rest.forEach(function(a,i){ out.push({a:a,x:R.x+pad+(i%cols)*cw,y:top+floor(i/cols)*ch,w:cw,h:ch}); });
  var dy=R.y+R.h-dockH-22; APPS.filter(function(a){ return DOCK.indexOf(a[0])>=0; }).forEach(function(a,i){ out.push({a:a,x:R.x+pad+i*cw,y:dy+4,w:cw,h:dockH-6,dock:1}); }); return out; }
function dockBar(R){ var dockH=min(70,R.h*0.17), dy=R.y+R.h-dockH-22; if(G.VARLIK&&VARLIK.hazir('ui')){ VARLIK.nine(ctx,'ui','plaka',R.x+6,dy,R.w-12,dockH,24,10); return; } ctx.fillStyle='rgba(255,255,255,.14)'; rr(ctx,R.x+8,dy,R.w-16,dockH,16); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=1; rr(ctx,R.x+8,dy,R.w-16,dockH,16); ctx.stroke(); }
function drawStatus(R,dark){ ctx.fillStyle=dark?'#fff':'#111'; ctx.font='bold 11px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(clockStr(),R.x+18,R.y+16); ctx.textAlign='right'; var bat=max(5,100-floor(time/90)%96); if(G.VARLIK&&VARLIK.hazir('telefon')){ ctx.fillText(bat+'%',R.x+R.w-16,R.y+16); var tw=ctx.measureText(bat+'%').width; VARLIK.sigdir(ctx,'telefon','d_pil',R.x+R.w-16-tw-26,R.y+9,22,14); VARLIK.sigdir(ctx,'telefon','d_wifi',R.x+R.w-16-tw-44,R.y+9,14,14); VARLIK.sigdir(ctx,'telefon','d_sinyal',R.x+R.w-16-tw-60,R.y+9,14,14); return; } ctx.fillText((R.w>320?'Yeditepe Telekom  ':'▂▄▆ ')+bat+'%',R.x+R.w-16,R.y+16); }
function phoneFrame(R){ ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(0,0,W,H); if((G.VARLIK&&VARLIK.hazir('telefon'))){ var m=12; VARLIK.nine(ctx,'telefon','kilif_on',R.x-m,R.y-m,R.w+m*2,R.h+m*2,40,30,true); ctx.save(); rr(ctx,R.x,R.y,R.w,R.h,20); ctx.clip(); return; } ctx.fillStyle='#0b0b0f'; rr(ctx,R.x-6,R.y-6,R.w+12,R.h+12,26); ctx.fill(); ctx.strokeStyle='#3a3f4b'; ctx.lineWidth=2; rr(ctx,R.x-6,R.y-6,R.w+12,R.h+12,26); ctx.stroke(); ctx.save(); rr(ctx,R.x,R.y,R.w,R.h,20); ctx.clip(); }
function phoneEnd(R){ ctx.restore(); if(!(G.VARLIK&&VARLIK.hazir('telefon'))){ ctx.fillStyle='#000'; rr(ctx,R.x+R.w/2-34,R.y+2,68,14,7); ctx.fill(); var hb=homeBar(R); ctx.fillStyle='rgba(255,255,255,.75)'; rr(ctx,hb.x+hb.w/2-40,hb.y+hb.h/2-2.5,80,5,3); ctx.fill(); }
  if(PH.mt>0&&PH.msg){ ctx.font='bold 12px system-ui,sans-serif'; var lines=G.civWrap?civWrap(PH.msg,R.w-36,'bold 12px system-ui,sans-serif'):[PH.msg]; var bh=lines.length*16+14; ctx.globalAlpha=min(1,PH.mt*2); ctx.fillStyle='rgba(20,20,28,.95)'; rr(ctx,R.x+10,R.y+R.h-bh-34,R.w-20,bh,12); ctx.fill(); ctx.fillStyle='#fff'; ctx.textAlign='center'; for(var i=0;i<lines.length;i++) ctx.fillText(lines[i],R.x+R.w/2,R.y+R.h-bh-34+16+i*16); ctx.globalAlpha=1; } }
function homeBar(R){ return {x:R.x,y:R.y+R.h-26,w:R.w,h:26}; }
function appHeader(R,title,col){ ctx.fillStyle=col; ctx.fillRect(R.x,R.y,R.w,58); drawStatus(R,true); ctx.fillStyle='#fff'; ctx.font='bold 16px system-ui,sans-serif'; ctx.textAlign='left'; ctx.fillText(title,R.x+44,R.y+42); ctx.font='bold 18px system-ui'; ctx.fillText('‹',R.x+16,R.y+42); }
function rows(R,list,y0,rh){ PH.rows=[]; var y=y0-PH.scroll, maxY=R.y+R.h-30; list.forEach(function(r){ var h=r.h||rh; if(y+h>y0-2&&y<maxY){ var b0={x:R.x+10,y:y,w:R.w-20,h:h-6,r:r}, b=b0; PH.rows.push(b0);
    ctx.fillStyle=r.dis?'rgba(0,0,0,.04)':(r.col||'rgba(0,0,0,.06)'); rr(ctx,b.x,b.y,b.w,b.h,10); ctx.fill();
    if(r.foto&&G.VARLIK){ VARLIK.sigdir(ctx,r.foto[0],r.foto[1],b.x+2,b.y+2,b.w-4,b.h-4,true); if(!r.t){ if(r.draw){ ctx.save(); try{ r.draw(b); }catch(e){} ctx.restore(); } y+=h; return; } }
    if(r.ic&&G.VARLIK){ var is=Math.min(b.h-8,r.icw||44); VARLIK.sigdir(ctx,r.ic[0],r.ic[1],b.x+5,b.y+(b.h-is)/2,is,is); b={x:b.x+is+6,y:b.y,w:b.w-is-6,h:b.h,r:r}; }
    ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle=r.dis?'#999':(r.tc||'#111'); ctx.font='bold 13px system-ui,sans-serif';
    var t=r.t, mw=b.w-(r.right?(ctx.measureText(r.right).width+34):20), fs=13; while(ctx.measureText(t).width>mw&&fs>10){ fs--; ctx.font='bold '+fs+'px system-ui,sans-serif'; } if(ctx.measureText(t).width>mw){ while(ctx.measureText(t+'…').width>mw&&t.length>4) t=t.slice(0,-1); t+='…'; } ctx.fillText(t,b.x+10,b.y+(r.d?14:b.h/2)); if(r.d){ ctx.font='11px system-ui,sans-serif'; ctx.fillStyle=r.dc||'#666'; var dl=G.civWrap?civWrap(r.d,b.w-20,'11px system-ui,sans-serif'):[r.d]; for(var i=0;i<min(dl.length,r.dl||2);i++) ctx.fillText(dl[i],b.x+10,b.y+30+i*13); }
    if(r.right){ ctx.textAlign='right'; ctx.font='bold 12px system-ui,sans-serif'; ctx.fillStyle=r.rc||'#16a085'; ctx.fillText(r.right,b.x+b.w-10,b.y+(r.d?14:b.h/2)); } if(r.draw){ ctx.save(); try{ r.draw(b); }catch(e){} ctx.restore(); } } y+=h; });
  PH.maxScroll=max(0,y+PH.scroll-maxY); ctx.save(); ctx.restore(); }
function drawPhone(){ if(!PH.open) return; PH.t=min(1,PH.t+1/12); if(PH.mt>0) PH.mt-=1/60; var app=PH.app;
  if(app==='harita') return drawMapApp();
  var R=phoneR(), e=1-Math.pow(1-PH.t,3); R.y+= (1-e)*H*0.6; phoneFrame(R);
  if(!app){ var Wl=WALLS[KR.wall||0], g=ctx.createLinearGradient(0,R.y,0,R.y+R.h); g.addColorStop(0,Wl[1]); g.addColorStop(1,Wl[2]); ctx.fillStyle=g; ctx.fillRect(R.x,R.y,R.w,R.h);
    if((KR.wall||0)===0&&G.VARLIK&&VARLIK.sigdir(ctx,'telefon','duvar_kagidi',R.x,R.y,R.w,R.h,true)){ ctx.fillStyle='rgba(0,0,0,.18)'; ctx.fillRect(R.x,R.y,R.w,R.h); } else if((KR.wall||0)===0){ ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.moveTo(R.x,R.y+R.h*0.72); for(var i=0;i<=10;i++) ctx.lineTo(R.x+i*R.w/10,R.y+R.h*0.66-((i*37)%5)*6-(i===4?24:0)); ctx.lineTo(R.x+R.w,R.y+R.h); ctx.lineTo(R.x,R.y+R.h); ctx.fill(); }
    drawStatus(R,true); ctx.fillStyle='rgba(255,255,255,.9)'; ctx.font='bold 30px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(clockStr(),R.x+R.w/2,R.y+46); 
    dockBar(R); appGrid(R).forEach(function(c){ var s=min(c.w-10,c.h-(c.dock?8:20),52);  var ix=Math.round(c.x+c.w/2-s/2), iy=Math.round(c.y+3); if(G.PHX&&PHX.icon){ PHX.icon(c.a[0],ix,iy,s,c.a[3]); ctx.textAlign='center'; ctx.textBaseline='middle'; } else { ctx.fillStyle=c.a[3]; rr(ctx,ix,iy,s,s,s*0.26); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.18)'; rr(ctx,ix,iy,s,s*0.45,s*0.26); ctx.fill();
      ctx.font=floor(s*0.5)+'px system-ui,"Noto Color Emoji",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#fff'; ctx.fillText(c.a[2],ix+s/2,iy+s/2+1); } ctx.font='10px system-ui,sans-serif'; ctx.fillStyle='#fff'; var al=c.a[1]; while(ctx.measureText(al).width>c.w-2&&al.length>3) al=al.slice(0,-1); ctx.fillText(al,c.x+c.w/2,iy+s+10);
      var bd=(G.PHX&&PHX.badge&&PHX.badge(c.a[0]))||0; if(!bd) bd=c.a[0]==='civil'?(G.civilUnread||0):c.a[0]==='banka'&&KR.loan&&dayCount>=KR.loan.due?'!':c.a[0]==='emlak'&&!KR.home?'•':c.a[0]==='ayar'&&!KR.hint?'1':0; if(bd){ ctx.fillStyle='#e74c3c'; ctx.beginPath(); ctx.arc(ix+s-2,iy+2,8,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 10px system-ui'; ctx.fillText(String(bd).slice(0,2),ix+s-2,iy+2.5); } }); }
  else { ctx.fillStyle='#f4f6f8'; ctx.fillRect(R.x,R.y,R.w,R.h); var A=APPS.filter(function(a){ return a[0]===app; })[0]||[app,'Uygulama','•','#555']; appHeader(R,A[1],A[3]); var y0=R.y+66; ctx.save(); ctx.beginPath(); ctx.rect(R.x,y0-4,R.w,R.h-(y0-R.y)-26); ctx.clip();
    if(G.PHX&&PHX.ext[app]&&(app==='taksi'||app==='yemek')) PHX.ext[app](R,y0); else if(app==='banka') drawBank(R,y0); else if(app==='emlak') drawEmlak(R,y0); else if(app==='radyo'&&G.radyoUyg) radyoUyg(R,y0,rows); else if(app==='taksi') drawTaxiApp(R,y0); else if(app==='yemek') drawFoodApp(R,y0); else if(app==='ayar') drawAyar(R,y0); else if(G.PHX&&PHX.ext[app]) PHX.ext[app](R,y0); ctx.restore(); }
  phoneEnd(R); }
function tapPhone(x,y){ PH.lastTap={x:x,y:y}; var app=PH.app; if(app==='harita') return tapMapApp(x,y); var R=phoneR(); if(x<R.x-8||x>R.x+R.w+8||y<R.y-8||y>R.y+R.h+8){ closePhone(); return true; }
  if(inRect(x,y,homeBar(R))){ if(app) phHome(); else closePhone(); return true; }
  if(!app){ var gr=appGrid(R); for(var i=0;i<gr.length;i++){ if(inRect(x,y,gr[i])){ launch(gr[i].a[0]); return true; } } return true; }
  if(y<R.y+58&&x<R.x+70){ if(PH.sel){ PH.sel=null; PH.scroll=0; } else phHome(); return true; }
  var rs=PH.rows||[]; for(var j=0;j<rs.length;j++){ var b=rs[j]; if(inRect(x,y,b)&&b.r.fn&&!b.r.dis){ b.r.fn(); sfx('tick'); dirty=true; return true; } } return true; }
var APP_ALIAS={sms:'mesaj',mesajlar:'mesaj',telefon:'rehber',harita2:'harita',kamera2:'kamera'};
function launch(a){ a=APP_ALIAS[a]||a; if(!APPS.some(function(q){ return q[0]===a; })&&!(G.PHX&&PHX.ext&&PHX.ext[a])) a='mesaj'; sfx('tick'); PH.tab=null; if(G.dnSeen) dnSeen(a); if(a==='rehber'){ closePhone(); if(G.openStoryLog){ openStoryLog(); G.storyLogTab=1; } return; }
  if(a==='civil'){ closePhone(); if(G.civToggle) civToggle(true); return; } if(a==='kamera'){ closePhone(); camOn(); return; } PH.app=a; PH.scroll=0; PH.sel=null; }
// ---------- Harita ----------
function mapGeom(){ var R=wideR(); if(G.PX&&PX.isOn&&PX.bigMapGeom){ var B=PX.bigMapGeom(R); return {R:R,B:B,x:B.x,y:B.y,s:B.w,k:1,side:B.side}; } var mh=R.h-58, ms=min(mh,R.w*0.7), mx=R.x+12, my=R.y+46; return {R:R,x:mx,y:my,s:ms,k:ms/(MW*T),side:{x:mx+ms+14,y:my,w:R.x+R.w-(mx+ms+14)-12,h:ms}}; }
function drawMapApp(){ var M=mapGeom(), R=M.R; ctx.fillStyle='rgba(0,0,0,.55)'; ctx.fillRect(0,0,W,H); ctx.fillStyle='#0b0b0f'; rr(ctx,R.x-6,R.y-4,R.w+12,R.h+8,22); ctx.fill(); ctx.fillStyle='#eef2f5'; rr(ctx,R.x,R.y,R.w,R.h,18); ctx.fill(); var PXM=!!M.B; if(PXM){ PX.panel(R.x,R.y,R.w,R.h,'#1e1828'); }
  ctx.fillStyle=PXM?'#f3e6c8':'#111'; ctx.font='bold 15px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('‹  Harita',R.x+14,R.y+22); ctx.font='11px system-ui,sans-serif'; ctx.fillStyle=PXM?'#f4b03e':'#555'; ctx.fillText(PXM&&isPortraitUI()?'Yere dokun: rota çiz':'Bir yere ya da listeden mekâna dokun: rota mavi çizgiyle çizilir.',R.x+110,R.y+22);
  if(PXM){ PX.bigMapDraw(M.B); var tg=gpsTarget(); for(var id in HB){ var hq=PX.bigMapP(M.B,HB[id].x,HB[id].y); var hx=Math.round(hq[0]), hy=Math.round(hq[1]); if(hx<M.B.x||hy<M.B.y||hx>M.B.x+M.B.w||hy>M.B.y+M.B.h) continue; ctx.fillStyle='#14101c'; ctx.fillRect(hx-4,hy-4,8,7); ctx.fillStyle=hasHome(id)?'#4fc3f7':'#9aa3ad'; ctx.fillRect(hx-3,hy-1,6,3); ctx.fillRect(hx-2,hy-3,4,2); } } else {
  ctx.fillStyle='#2d72ab'; ctx.fillRect(M.x,M.y,M.s,M.s); if(G.mmCv) ctx.drawImage(mmCv,MMPAD*MMS,MMPAD*MMS,MW*MMS,MH*MMS,M.x,M.y,M.s,M.s);
  function P(wx,wy){ return [M.x+wx*M.k,M.y+wy*M.k]; }
  ctx.fillStyle='rgba(0,0,0,.55)'; ctx.font='bold 9px system-ui,sans-serif'; ctx.textAlign='center'; [['Eski Çarşı',2.5,3],['Merkez',7,3],['Yeşiltepe',11,3],['Değirmenbahçe',2.5,7.5],['Merkez Mah.',7,7.5],['Çınaraltı',11.5,7.5],['Eski Liman',2,10.6],['Sahil Mahallesi',8,10.6]].forEach(function(d){ var q=P(d[1]*BP*T,d[2]*BP*T); ctx.fillText(d[0],q[0],q[1]); });
  if(GPS.path&&GPS.path.length>1){ ctx.strokeStyle='rgba(30,144,255,.9)'; ctx.lineWidth=3; ctx.lineJoin='round'; ctx.beginPath(); GPS.path.forEach(function(p,i){ var q=P(p[0],p[1]); if(i) ctx.lineTo(q[0],q[1]); else ctx.moveTo(q[0],q[1]); }); ctx.stroke(); }
  if(G.places) places.forEach(function(Q){ var q=P(Q.x,Q.y); ctx.fillStyle=Q.col; ctx.beginPath(); ctx.arc(q[0],q[1],5,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 7px system-ui'; ctx.fillText((G.PLACE_ICON&&PLACE_ICON[Q.k])||'•',q[0],q[1]+0.5); });
  for(var id in HB){ var hq=P(HB[id].x,HB[id].y); ctx.font='10px system-ui,"Noto Color Emoji"'; ctx.globalAlpha=hasHome(id)?1:0.55; ctx.fillText('🏠',hq[0],hq[1]); ctx.globalAlpha=1; }
  var hp=P(HOSPXY.x,HOSPXY.y); ctx.fillStyle='#fff'; ctx.fillRect(hp[0]-5,hp[1]-5,10,10); ctx.fillStyle='#d62828'; ctx.fillRect(hp[0]-1.2,hp[1]-4,2.4,8); ctx.fillRect(hp[0]-4,hp[1]-1.2,8,2.4);
  var tg=gpsTarget(); if(tg){ var tq=P(tg.x,tg.y); ctx.fillStyle=tg.k==='wp'?'#e84393':'#ffd23f'; ctx.beginPath(); ctx.moveTo(tq[0],tq[1]); ctx.arc(tq[0],tq[1]-10,6,PI*0.8,PI*0.2); ctx.closePath(); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(tq[0],tq[1]-10,2.4,0,TAU); ctx.fill(); }
  var pp=P(pl.x,pl.y); ctx.save(); ctx.translate(pp[0],pp[1]); ctx.rotate(pl.veh?pl.veh.a:pl.a); ctx.fillStyle='#fff'; ctx.strokeStyle='#d62828'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(8,0); ctx.lineTo(-5,6); ctx.lineTo(-2,0); ctx.lineTo(-5,-6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // yan panel
  var S=M.side; PH.mbtn=[]; var by=S.y; function mb(t,fn,col){ var b={x:S.x,y:by,w:S.w,h:36,fn:fn}; PH.mbtn.push(b); ctx.fillStyle=col||'#dfe6e9'; rr(ctx,b.x,b.y,b.w,b.h,10); ctx.fill(); ctx.fillStyle=col?'#fff':'#111'; ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='center'; var tt=t; while(ctx.measureText(tt).width>b.w-10&&tt.length>4) tt=tt.slice(0,-2); ctx.fillText(tt,b.x+b.w/2,b.y+18); by+=42; }
  if(PXM&&G.haritaSide&&haritaSide(S,tg)) return;
  if(S.w>80){ var d=tg?floor(dist(pl.x,pl.y,tg.x,tg.y)/T*10):0; ctx.fillStyle=PXM?'#f3e6c8':'#111'; ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='left'; ctx.fillText(tg?(tg.k==='wp'?'📍 İşaret':'⭐ Görev hedefi'):'Hedef yok',S.x,by+8); ctx.font='11px system-ui,sans-serif'; ctx.fillStyle=PXM?'#cfe3f2':'#555'; ctx.fillText(tg?(d>=1000?(d/1000).toFixed(1)+' km':d+' m')+(tg?' · '+districtAt(tg.x,tg.y):''):'Haritaya dokun.',S.x,by+26); by+=44;
    if(KR.wp) mb('İşareti kaldır',function(){ KR.wp=null; GPS.key=''; },'#e84393');
    var hm=KR.home&&HB[KR.home]; if(hm) mb('🏠 Evime rota',function(){ KR.wp={x:hm.x,y:hm.y}; GPS.key=''; });
    if(G.places){ var em=places.filter(function(q){ return q.k==='kiyafet'; })[0]; if(em) mb('👕 Moda Yeditepe',function(){ KR.wp={x:em.x,y:em.y}; GPS.key=''; }); var bb=places.filter(function(q){ return q.k==='berber'; })[0]; if(bb) mb('✂ Berber',function(){ KR.wp={x:bb.x,y:bb.y}; GPS.key=''; }); }
    mb('Kapat',function(){ closePhone(); },'#2d3436'); } }
function tapMapApp(x,y){ var M=mapGeom(), R=M.R; if(x<R.x||x>R.x+R.w||y<R.y||y>R.y+R.h){ closePhone(); return true; } if(y<R.y+40&&x<R.x+100){ phHome(); return true; }
  for(var i=0;i<(PH.mbtn||[]).length;i++){ var b=PH.mbtn[i]; if(inRect(x,y,b)){ b.fn(); sfx('tick'); return true; } }
  if(M.B?(x>=M.B.x&&x<=M.B.x+M.B.w&&y>=M.B.y&&y<=M.B.y+M.B.h):(x>=M.x&&x<=M.x+M.s&&y>=M.y&&y<=M.y+M.s)){ var IV=M.B?PX.bigMapInv(M.B,x,y):null, wx=IV?IV.x:(x-M.x)/M.k, wy=IV?IV.y:(y-M.y)/M.k; if(KR.wp&&dist(wx,wy,KR.wp.x,KR.wp.y)<4*T){ KR.wp=null; } else { var q=G.randomSidewalkPoint?nearRoad(wx,wy):{x:wx,y:wy}; KR.wp={x:q.x,y:q.y}; sfx('ok'); } GPS.key=''; dirty=true; } return true; }
function nearRoad(x,y){ var tx=floor(x/T), ty=floor(y/T), best=null, bd=1e9; for(var r=0;r<=6&&!best;r++) for(var dy=-r;dy<=r;dy++) for(var dx=-r;dx<=r;dx++){ var t=tget(tx+dx,ty+dy); if(t===ROAD||t===SIDE||t===PLAZA){ var cx=(tx+dx+0.5)*T, cy=(ty+dy+0.5)*T, d=dist(cx,cy,x,y); if(d<bd){ bd=d; best={x:cx,y:cy}; } } } return best||{x:x,y:y}; }
// ---------- Banka ----------
var lastMoney=null, histT=0;
function bankTick(dt){ histT-=dt; if(histT>0) return; histT=0.5; if(lastMoney===null){ lastMoney=money; return; } var d=Math.round(money-lastMoney); lastMoney=money; if(!d) return; var h=KR.hist, top=h[0];
  if(top&&top.d===dayCount&&top.m===floor(clockMin/10)&&(top.v>0)===(d>0)) top.v+=d; else { h.unshift({v:d,d:dayCount,m:floor(clockMin/10),c:clockStr()}); if(h.length>24) h.length=24; }
  if(KR.loan&&!KR.loan.paid&&dayCount>KR.loan.due+2&&money>=KR.loan.owe&&!KR.loan.auto){ KR.loan.auto=1; money-=KR.loan.owe; KR.loan=null; KR.score=max(0,KR.score-10); toast('Banka gecikmiş kredini hesabından otomatik tahsil etti. "İyi günler dileriz."',3.5); } }
function creditLimit(){ var n=G.owned?Object.keys(owned.props).length:0, h=Object.keys(KR.homes).filter(function(k){ return KR.homes[k].how==='buy'; }).length; return Math.round((300+KR.score*20+n*600+h*1500)/100)*100; }
function drawBank(R,y0){ var inc=0; if(G.owned&&G.props) for(var k in owned.props){ var pr=props[k]; if(pr) inc+=pr.inc; } var rent=0; for(var id in KR.homes) if(KR.homes[id].how==='rent') rent+=HM(id).rent;
  ctx.fillStyle='#16a085'; rr(ctx,R.x+10,y0,R.w-20,70,12); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.85)'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('Vadesiz hesap · Yeditepe Katılım',R.x+22,y0+16); ctx.fillStyle='#fff'; ctx.font='bold 24px system-ui,sans-serif'; ctx.fillText(fmtMoney(money),R.x+22,y0+42); ctx.font='11px system-ui'; ctx.fillText('Kredi notu: '+KR.score+'/100',R.x+22,y0+60);
  var L2=[]; L2.push({t:'Saatlik dükkan geliri',right:'+'+fmtMoney(inc),d:inc?'Kiracıların düzenli öder. Şimdilik.':'Dükkan alırsan burada görünür.'}); if(rent) L2.push({t:'Günlük ev kirası',right:'-'+fmtMoney(rent),rc:'#c0392b'});
  if(KR.loan){ var late=dayCount>KR.loan.due; L2.push({t:'Kredi borcu',right:fmtMoney(KR.loan.owe),rc:late?'#c0392b':'#e67e22',d:late?'GECİKTİ! Kredi notun düşüyor.':'Son ödeme: '+(KR.loan.due-dayCount)+' gün sonra',dc:late?'#c0392b':'#666'}); L2.push({t:'Borcu kapat',right:fmtMoney(KR.loan.owe),col:'rgba(22,160,133,.15)',fn:function(){ if(money<KR.loan.owe){ pmsg('Bakiye yetersiz.'); return; } money-=KR.loan.owe; KR.score=min(100,KR.score+(dayCount<=KR.loan.due?8:2)); KR.loan=null; pmsg('Kredi kapandı. Banka sana "değerli müşterimiz" dedi.'); ksave(); }}); }
  else { var lim=creditLimit(); [0.25,0.5,1].forEach(function(f){ var a=max(100,Math.round(lim*f/100)*100); L2.push({t:'Kredi çek: '+fmtMoney(a),d:'%12 faiz · 5 gün vade · geri ödeme '+fmtMoney(Math.round(a*1.12)),right:'Al',col:'rgba(22,160,133,.1)',fn:function(){ KR.loan={amt:a,owe:Math.round(a*1.12),due:dayCount+5}; money+=a; pmsg(fmtMoney(a)+' hesabına geçti. Faiz de seni bekliyor, sabırla.'); ksave(); }}); }); }
  var tf=G.__interiors&&__interiors.IS&&__interiors.IS.loan; if(tf) L2.push({t:'Tefeci Kadir\'e borç',right:fmtMoney(tf.owe||0),rc:'#c0392b',d:'Bu banka değil. Ödemeyi kahvehanede yap, kapıda değil.',dc:'#c0392b'});
  L2.push({t:'Son hareketler',col:'transparent',tc:'#555'}); KR.hist.slice(0,10).forEach(function(h){ L2.push({t:(h.v>0?'Gelen':'Giden')+' · '+(dayCount-h.d===0?'bugün':dayCount-h.d===1?'dün':(dayCount-h.d)+' gün önce')+' '+h.c,right:(h.v>0?'+':'')+fmtMoney(h.v),rc:h.v>0?'#16a085':'#c0392b',h:34}); });
  rows(R,L2,y0+80,52); }
// ---------- Emlak ----------
var EVF={bodrum:'ev_apartman',liman:'ev_apartman',carsi:'ev_konak',merkez:'ev_rezidans',sahil:'ev_apartman',villa:'ev_villa',atolye:'ev_konak',kule:'ev_rezidans'};
var ODAF={bodrum:['oda_cati','oda_banyo'],atolye:['oda_cati','oda_mutfak']};
function drawEmlak(R,y0){ var L2=[]; if(PH.sel){ var Hm=HM(PH.sel), own=KR.homes[Hm.id];
    L2.push({foto:['emlak',EVF[Hm.id]||'ev_apartman'],h:Math.round((R.w-20)*0.58)+6});
    var od=ODAF[Hm.id]||['oda_salon','oda_mutfak','oda_banyo'].concat(Hm.tier>=2?['oda_cati']:[]); L2.push({h:Math.round((R.w-20)/od.length*0.62)+10,col:'transparent',t:'',draw:function(b){ var w=(b.w-(od.length-1)*4)/od.length; od.forEach(function(n,i){ VARLIK.sigdir(ctx,'emlak',n,b.x+i*(w+4),b.y+2,w,b.h-4,true); }); }});
    L2.push({t:Hm.n,d:Hm.d+' · '+Hm.desc,dl:3,h:76,col:'rgba(39,174,96,.12)',ic:['emlak','e_konum'],icw:30});
    L2.push({t:'Fiyat',right:fmtMoney(Hm.buy),ic:['emlak','e_satilik'],icw:30}); if(Hm.rent) L2.push({t:'Kira',right:fmtMoney(Hm.rent)+'/gün',ic:['emlak','e_kiralik'],icw:30});
    if(own) L2.push({ic:['emlak',own.how==='buy'?'e_tapu':'e_anahtar'],icw:30,t:own.how==='buy'?'Tapu sende':'Kiracısın',right:'✓',d:KR.home===Hm.id?'Doğma noktan burası.':'Doğma noktası yap',fn:function(){ KR.home=Hm.id; pmsg('Artık oyuna burada başlarsın.'); ksave(); }});
    else { if(Hm.rent) L2.push({ic:['emlak','e_anahtar'],icw:30,t:'Kirala (depozito + 1 gün)',right:fmtMoney(Hm.rent*2),col:'rgba(39,174,96,.15)',fn:function(){ if(takeHome(Hm.id,'rent')) pmsg('Anahtar kapıdaki saksının altında.'); }}); L2.push({t:'Satın al (e-Devlet)',right:fmtMoney(Hm.buy),col:'rgba(39,174,96,.15)',fn:function(){ if(takeHome(Hm.id,'buy')) pmsg('Tapu hayırlı olsun! Haritada 🏠.'); }}); }
    if(own&&own.how==='rent') L2.push({t:'Kirayı bırak',d:'Silah dolabındakiler sana geri verilir.',right:'Çık',rc:'#c0392b',fn:function(){ leaveHome(Hm.id); pmsg('Ev sahibi depozitoyu "boya parası" diye kesti.'); }});
    var hb=HB[Hm.id]; if(hb) L2.push({ic:['emlak','e_konum'],icw:30,t:'Haritada göster / rota',right:'›',fn:function(){ KR.wp={x:hb.x,y:hb.y}; GPS.key=''; pmsg('Rota çizildi.'); }}); }
  else { HOMES.forEach(function(Hm){ var own=KR.homes[Hm.id]; L2.push({ic:['emlak',EVF[Hm.id]||'ev_apartman'],icw:64,h:62,t:Hm.n,d:Hm.d+(Hm.rent?' · Kira '+fmtMoney(Hm.rent)+'/gün':' · Sadece satılık'),right:own?(own.how==='buy'?'Senin':'Kirada'):fmtMoney(Hm.buy),rc:own?'#2980b9':'#16a085',fn:function(){ PH.sel=Hm.id; PH.scroll=0; }}); });
    L2.push({ic:['emlak','e_plan'],icw:30,t:'Dükkanlar (kira geliri)',d:'Tapu & Emlak Ofisi ilanları',right:'›',fn:function(){ closePhone(); if(G.emlakMenu) setTimeout(emlakMenu,0); }}); }
  rows(R,L2,y0,52); }
// ---------- Ayarlar ----------
function drawAyar(R,y0){ var L2=[{t:'👤 Karakterim',d:'Yüz, ten, kıyafet. Saç/sakal: Kırık Makas',fn:function(){ KR.hint=1; closePhone(); openCU('char'); }},
  {t:'🎮 Oyun ayarları',d:'Ses, sürüş, grafik, başarımlar',fn:function(){ closePhone(); if(G.settingsMenu) setTimeout(settingsMenu,0); }},
  {t:'🏠 Doğma noktası',right:KR.spawnHome?'Ev':'Son yer',d:KR.home?'Oyunu açınca evinde uyan':'Önce bir ev tut',fn:function(){ KR.spawnHome=!KR.spawnHome; ksave(); }},
  {t:'⏱ Telefon açıkken zaman',right:(G.settings&&settings.telDur)?'Durur':'Akar',d:'Akar: şehir yaşamaya devam eder (dikkat, sokak boş durmaz)',fn:function(){ settings.telDur=!settings.telDur; paused=!!settings.telDur; if(G.saveSettings) saveSettings(); }},
  {t:'🖼 Duvar kağıdı',right:WALLS[KR.wall||0][0],fn:function(){ KR.wall=((KR.wall||0)+1)%WALLS.length; ksave(); }},
  {t:'ℹ Telefon hakkında',d:'Model: Yeditepe X2 (kuzenin eskisi). Ekranda bir çatlak var, sağ altta.',dl:2}]; rows(R,L2,y0,52); }
// ---------- Taksi ----------
var TX={st:null};
var DRIVERS=[['Cemal','"Abi bu saatte trafik yok, uçarız." (Trafik var.)'],['Sabri','"Klimayı açayım mı? Açmayayım, bozuk zaten."'],['Nihat','"Bu yolu ben yaptım sayılır, otuz yıldır geçiyorum."'],['Hülya','"Kemerini tak canım, annen gibi söylüyorum."']];
function drawTaxiApp(R,y0){ var L2=[]; if(!TX.st){ L2.push({t:'🚕 Taksi çağır',d:'Açılış ₺15 + km başı ~₺12. Yakındaki sarı taksi gelir.',h:62,col:'rgba(241,196,15,.25)',fn:callTaxi}); if(heat>=2) L2.push({t:'Uyarı',d:'Aranırken şoförler pek gelmek istemez.',dc:'#c0392b'}); }
  else { L2.push({t:TX.st==='gelen'?'Taksi yolda':'Taksi bekliyor',right:TX.st==='gelen'?ceil(TX.eta)+' sn':'',d:'34 YT '+(1000+floor(TX.id*8999))+' · Şoför '+TX.dr[0],h:56}); L2.push({t:'İptal et',right:'₺5',rc:'#c0392b',fn:function(){ money=max(0,money-5); TX={st:null}; pmsg('İptal ettin. Şoför "hayırlısı" dedi. Sesinden belli değildi.'); }}); }
  rows(R,L2,y0,52); }
function callTaxi(){ if(heat>=3){ pmsg('Hiçbir şoför açmıyor. Peşinde polis varken kimse plakasını yakmak istemez.'); return; } TX={st:'gelen',eta:rnd(12,22),id:Math.random(),dr:pick(DRIVERS),wait:0}; pmsg('Taksi çağrıldı. '+TX.dr[0]+' yolda.'); }
function roadSpot(x,y){ var tx=floor(x/T), ty=floor(y/T), best=null, bd=1e9; for(var r=1;r<=6;r++) for(var dy=-r;dy<=r;dy++) for(var dx=-r;dx<=r;dx++){ if(tget(tx+dx,ty+dy)!==ROAD) continue; var cx=(tx+dx+0.5)*T, cy=(ty+dy+0.5)*T, d=dist(cx,cy,x,y); if(d<bd&&d>30){ bd=d; best={x:cx,y:cy,tx:tx+dx,ty:ty+dy}; } } if(!best) return null;
  var hor=tget(best.tx+1,best.ty)===ROAD&&tget(best.tx-1,best.ty)===ROAD; best.a=hor?0:PI/2; return best; }
function taxiTick(dt){ if(!TX.st) return; if(TX.st==='gelen'){ TX.eta-=dt; if(TX.eta<=0){ if(HOME){ TX.st='kapi'; toast('Taksi kapıda bekliyor. Korna çaldı, komşu perdeyi araladı.',3); return; } spawnTaxiNear(); } return; }
  if(TX.st==='geliyor'){ var v=TX.v; TX.k=min(1,TX.k+dt/2.4); var e=1-Math.pow(1-TX.k,2); v.x=TX.sx+(TX.ex-TX.sx)*e; v.y=TX.sy+(TX.ey-TX.sy)*e; if(TX.k>=1){ TX.st='bekliyor'; TX.wait=0; if(G.sfx) sfx('horn'); toast('Taksi geldi: '+TX.dr[0]+' el sallıyor.',2.4); } return; }
  if(TX.st==='bekliyor'){ if(HOME) return; TX.wait+=dt; if(TX.wait>90){ money=max(0,money-10); toast(TX.dr[0]+' bekledi, bekledi, gitti. Bekleme ücreti ₺10 kesildi.',3); TX={st:null}; } } }
function spawnTaxiNear(){ var s=roadSpot(pl.x,pl.y); if(!s){ TX.eta=3; return; } var v=makeVeh('taksi',s.x,s.y,s.a); var i=vehicles.indexOf(v); if(i>=0) vehicles.splice(i,1); v.color='#f1c40f';
  var back=260, dx=cos(s.a), dy=sin(s.a); if(tget(floor((s.x-dx*back)/T),floor((s.y-dy*back)/T))!==ROAD){ dx=-dx; dy=-dy; v.a+=PI; } TX.v=v; TX.sx=s.x-dx*back; TX.sy=s.y-dy*back; TX.ex=s.x; TX.ey=s.y; TX.k=0; TX.st='geliyor'; v.x=TX.sx; v.y=TX.sy; }
function taxiProv(){ if(TX.st!=='bekliyor'||pl.veh||HOME) return null; var v=TX.v; if(dist(pl.x,pl.y,v.x,v.y)>80) return null; return {label:'Taksiye bin',pri:9,x:v.x,y:v.y,fn:taxiMenu}; }
function taxiMenu(){ var it=[], add=function(n,x,y){ var d=dist(pl.x,pl.y,x,y), f=15+Math.round(d/T*1.2); it.push({t:n,d:(d/T/10).toFixed(1)+' km · '+districtAt(x,y),price:f,closeAfter:true,fn:function(){ rideTo(x,y,n); }}); };
  if(KR.wp) add('📍 Haritadaki işaret',KR.wp.x,KR.wp.y); for(var id in KR.homes){ var hb=HB[id]; if(hb) add('🏠 '+homeName(id),hb.x,hb.y); } if(G.places) places.forEach(function(Q){ add(Q.name,Q.x,Q.y); }); add('🏥 Şifa Hastanesi',HOSPXY.x,HOSPXY.y);
  var tg=gpsTarget(); if(tg&&tg.k!=='wp') add('⭐ Görev hedefi',tg.x,tg.y);
  openMenu({title:'Taksi · '+TX.dr[0],sub:TX.dr[1],col:'#f1c40f',items:it}); }
function rideTo(x,y,n){ var d=dist(pl.x,pl.y,x,y), q=nearRoad(x,y); HFADE={a:0,dir:1,hold:1.1,txt:pick(['🚕 '+TX.dr[0]+': "Şu yoldan gidelim, kestirme." (Kestirme değil.)','🚕 Radyoda arabesk. Şoför eşlik ediyor.','🚕 "Bozuk yok mu abi?"']),cb:function(){ var s=nearRoad(q.x,q.y); pl.x=s.x; pl.y=s.y; cam.x=pl.x; cam.y=pl.y; clockMin+=min(40,d/T*0.25); TX={st:null}; if(KR.wp&&dist(KR.wp.x,KR.wp.y,x,y)<5) KR.wp=null; toast(n+' — vardın.',2.2); }}; }
// ---------- Yemek ----------
var FD={st:null};
function drawFoodApp(R,y0){ var L2=[]; if(FD.st){ L2.push({t:FD.st==='hazir'?'Hazırlanıyor':'Kurye yolda',right:FD.st==='hazir'?ceil(FD.eta)+' sn':'🛵',d:FD.it[1]+' · '+FD.it[4],h:60}); }
  else { L2.push({t:'Mahalle Lezzet (kurye: Oğuz)',d:'Teslimat ₺10. Sıcak gelir, gelmezse... gelir.',col:'transparent',tc:'#555',h:60}); FOOD.forEach(function(f){ L2.push({ic:['yemek',G.yemekGorsel?yemekGorsel(f[1]):'y_'+f[0]],icw:48,h:56,t:f[1],d:'+'+f[3]+' can',right:fmtMoney(f[2]+10),fn:function(){ orderFood(f); }}); }); }
  rows(R,L2,y0,48); }
function orderFood(f){ if(money<f[2]+10){ pmsg('Bakiye yetersiz. Buzdolabında yarım limon var.'); return; } money-=f[2]+10; FD={st:'hazir',it:f,eta:rnd(20,34)}; pmsg('Sipariş alındı! '+f[1]+' hazırlanıyor.'); }
function foodTick(dt){ if(!FD.st) return; if(FD.st==='hazir'){ FD.eta-=dt; if(FD.eta<=0){ if(HOME){ deliver(true); return; } var p=G.randomSidewalkPoint?randomSidewalkPoint(pl.x,pl.y,260,380):{x:pl.x+300,y:pl.y}; FD.c={x:p.x,y:p.y,a:0,ph:0,path:null,pi:0,rt:0}; FD.st='yolda'; } return; }
  if(FD.st==='yolda'){ if(HOME){ deliver(true); return; } var c=FD.c; c.rt-=dt; var d=dist(c.x,c.y,pl.x,pl.y); if(d>1400){ var p2=randomSidewalkPoint(pl.x,pl.y,260,380); c.x=p2.x; c.y=p2.y; c.path=null; if(G.storyCall) storyCall({n:'Kurye Oğuz',skin:'#c68863',hair:'#1b1b1b',col:'#e67e22',style:'cap',capCol:'#e67e22',tc:'#e67e22'},'Abi neredesin? Konum zıplıyor. Tamam gördüm, geliyorum.',3); }
    if(c.rt<=0||!c.path){ c.rt=1.2; c.path=G.buildPath?buildPath(c.x,c.y,pl.x,pl.y):[[pl.x,pl.y]]; c.path.push([pl.x,pl.y]); c.pi=0; }
    var tgt=c.path[c.pi]||[pl.x,pl.y], dx=tgt[0]-c.x, dy=tgt[1]-c.y, dd=sqrt(dx*dx+dy*dy), sp=d<60?70:150; if(dd<8){ c.pi++; } else { c.x+=dx/dd*sp*dt; c.y+=dy/dd*sp*dt; c.a=atan2(dy,dx); c.ph+=dt*8; }
    var slow=!pl.veh||Math.hypot(pl.veh.vx,pl.veh.vy)<30; if(d<34&&slow) deliver(false); else if(d<120&&pl.veh&&!slow&&!c.yell){ c.yell=1; c.say='Abi dur! Siparişin!'; c.sayT=2.5; } }
  if(FD.st==='gidiyor'){ var c2=FD.c; c2.x+=cos(c2.a)*150*dt; c2.y+=sin(c2.a)*150*dt; FD.tip-=dt; if(FD.tip<=0&&!onScreen(c2.x,c2.y,40)) FD={st:null}; }
  if(FD.c&&FD.c.sayT>0){ FD.c.sayT-=dt; if(FD.c.sayT<=0) FD.c.say=null; } }
function deliver(home){ var f=FD.it; pl.hp=min(G.maxHP?maxHP():100,pl.hp+f[3]); KR.fed=(KR.fed||0)+1; toast((home?'Kapı çaldı! ':'')+'Kurye Oğuz: "Afiyet olsun abi." '+f[4]+' (+'+f[3]+' can)',3.4); sfx('ok');
  if(home){ FD={st:null}; return; } var c=FD.c; c.say=pick(['Afiyet olsun! Puan verirsen beş ver, dört verirsen müdür kızıyor.','Sıcak sıcak! Merdiven yoktu, şükür.']); c.sayT=3; c.a=atan2(c.y-pl.y,c.x-pl.x); FD.st='gidiyor'; FD.tip=6; }
function foodProv(){ if(FD.st!=='gidiyor'||FD.tip<=0||FD.tipped||pl.veh) return null; var c=FD.c; if(dist(pl.x,pl.y,c.x,c.y)>90) return null; return {label:'Bahşiş ver ₺10',pri:9,x:c.x,y:c.y,fn:function(){ if(money<10) return; money-=10; FD.tipped=1; c.say='Eyvallah abi! Sana bir dahakine soğan bol.'; c.sayT=3; if(G.repChange) repChange(districtAt(pl.x,pl.y),0.5); }}; }
function drawCourier(){ var c=FD.c; if(!c||!(FD.st==='yolda'||FD.st==='gidiyor')) return; ctx.save(); ctx.translate(c.x,c.y); ctx.rotate(c.a);
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(1,2,14,6,0,0,TAU); ctx.fill(); ctx.fillStyle='#222'; ctx.fillRect(-13,-2,6,4); ctx.fillRect(9,-1.6,6,3.2); ctx.fillStyle='#d35400'; rr(ctx,-9,-5,18,10,4); ctx.fill(); ctx.fillStyle='#e67e22'; rr(ctx,-17,-7,10,14,2); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 4px sans-serif'; ctx.textAlign='center'; ctx.save(); ctx.translate(-12,0); ctx.rotate(PI/2); ctx.fillText('YEMEK',0,1.4); ctx.restore();
  ctx.fillStyle='#e67e22'; ctx.beginPath(); ctx.ellipse(-1,0,4,5.6,0,0,TAU); ctx.fill(); ctx.fillStyle='#c68863'; ctx.beginPath(); ctx.arc(5,-4.6,1.5,0,TAU); ctx.arc(5,4.6,1.5,0,TAU); ctx.fill(); ctx.fillStyle='#f39c12'; ctx.beginPath(); ctx.arc(0.5,0,3.8,0,TAU); ctx.fill(); ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(2.6,-2,1.4,4); ctx.restore();
  if(c.say&&G.bubble) bubble(c.x,c.y-12,c.say,'#fff8e8'); }
// ---------- Kamera ----------
var CAM={on:false,mode:'foto',filt:0,last:null,flash:0,z0:1}; var FILTS=['Yok','Sepya','Gece','Nostalji','Siyah-beyaz'];
function camOn(){ CAM.on=true; CAM.mode='foto'; CAM.z0=cam.zoom; CAM.x0=cam.x; CAM.y0=cam.y; CAM.last=null; paused=true; stick=null; if(G.held) held.attack=held.enter=held.run=false; }
function camOff(){ CAM.on=false; cam.zoom=CAM.z0; paused=!!(G.dlg||G.menuUI||G.civilOpen||G.storyLogOpen||CU||(PH.open&&G.settings&&settings.telDur)); }
function camBtns(){ var r=clamp(H*0.09,26,40), x=W-insR-r-18; return {shut:{x:x-r,y:H/2-r,w:r*2,h:r*2},mode:{x:x-r,y:H/2-r-64,w:r*2,h:40},filt:{x:x-r,y:H/2+r+18,w:r*2,h:40},close:{x:insL+12,y:10,w:40,h:36},zin:{x:insL+12,y:H/2-46,w:40,h:40},zout:{x:insL+12,y:H/2+6,w:40,h:40},
  save:{x:W/2-150,y:H-54,w:140,h:40},share:{x:W/2+10,y:H-54,w:140,h:40}}; }
function applyFilt(){ var f=CAM.filt; if(!f) return; ctx.save(); ctx.setTransform(RS,0,0,RS,0,0);
  if(f===1){ ctx.globalCompositeOperation='multiply'; ctx.fillStyle='rgba(180,130,70,.55)'; ctx.fillRect(0,0,W,H); } else if(f===2){ ctx.globalCompositeOperation='multiply'; ctx.fillStyle='rgba(60,90,180,.6)'; ctx.fillRect(0,0,W,H); }
  else if(f===3){ ctx.fillStyle='rgba(255,220,150,.18)'; ctx.fillRect(0,0,W,H); ctx.fillStyle='rgba(0,0,0,.08)'; for(var y=0;y<H;y+=3) ctx.fillRect(0,y,W,1); } else if(f===4){ ctx.globalCompositeOperation='saturation'; ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H); }
  ctx.globalCompositeOperation='source-over'; var g=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.85); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.45)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); ctx.restore(); }
function camHUD(){ /*__intHUD*/ ctx.setTransform(RS,0,0,RS,0,0);
  if(CAM.mode==='selfie'){ ctx.fillStyle='rgba(10,12,20,.55)'; ctx.fillRect(0,0,W,H); var r=H*0.32; ctx.save(); ctx.beginPath(); ctx.arc(W/2,H/2+10,r,0,TAU); ctx.clip(); var g=ctx.createLinearGradient(0,H/2-r,0,H/2+r); var night=(G.nightK||0)>0.5; g.addColorStop(0,night?'#1b2a49':'#8fd3ff'); g.addColorStop(1,night?'#0b1020':'#f6d6a8'); ctx.fillStyle=g; ctx.fillRect(W/2-r,H/2-r+10,r*2,r*2);
    ctx.fillStyle=night?'rgba(255,230,150,.5)':'rgba(255,255,255,.5)'; for(var i=0;i<6;i++) ctx.fillRect(W/2-r+i*r/3,H/2+r*0.3,r/5,r); if(G.drawFace){ var sm=floor(time*0.7)%3; drawFace(myFace(),W/2,H/2+r*0.25,r*0.7); if(sm===1){ ctx.fillStyle='#e0a98a'; } } ctx.restore();
    ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(W/2,H/2+10,r,0,TAU); ctx.stroke(); txt(pick?['Gülümse!','Kaş kaldır, daha karizmatik.','Çene biraz aşağı...'][floor(time/3)%3]:'',W/2,H/2-r-6,13,'#fff','center'); }
  if(CAM.snap){ CAM.snap=false; applyFilt(); try{ CAM.last=cv.toDataURL('image/jpeg',0.85); }catch(e){ CAM.last='x'; } CAM.flash=1; KR.photos=(KR.photos||0)+1; if(G.PHX&&PHX.onPhoto) PHX.onPhoto(cv); if(G.sfx) sfx('tick'); } else applyFilt();
  if(CAM.flash>0){ ctx.fillStyle='rgba(255,255,255,'+CAM.flash+')'; ctx.fillRect(0,0,W,H); CAM.flash=max(0,CAM.flash-0.06); }
  ctx.strokeStyle='rgba(255,255,255,.25)'; ctx.lineWidth=1; for(var k=1;k<3;k++){ ctx.beginPath(); ctx.moveTo(W*k/3,0); ctx.lineTo(W*k/3,H); ctx.moveTo(0,H*k/3); ctx.lineTo(W,H*k/3); ctx.stroke(); }
  var B=camBtns(); ctx.fillStyle='rgba(0,0,0,.45)'; rr(ctx,B.close.x,B.close.y,B.close.w,B.close.h,10); ctx.fill(); txt('✕',B.close.x+20,B.close.y+18,18,'#fff','center');
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(B.shut.x+B.shut.w/2,B.shut.y+B.shut.h/2,B.shut.w/2,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(B.shut.x+B.shut.w/2,B.shut.y+B.shut.h/2,B.shut.w/2-6,0,TAU); ctx.stroke();
  [[B.mode,CAM.mode==='foto'?'🤳 Selfie':'🗺 Manzara'],[B.filt,'🎨 '+FILTS[CAM.filt]],[B.zin,'＋'],[B.zout,'－']].forEach(function(q){ if(CAM.mode==='selfie'&&(q[0]===B.zin||q[0]===B.zout)) return; ctx.fillStyle='rgba(0,0,0,.5)'; rr(ctx,q[0].x-(q[0].w<60?0:14),q[0].y,q[0].w+(q[0].w<60?0:28),q[0].h,12); ctx.fill(); txt(q[1],q[0].x+q[0].w/2,q[0].y+q[0].h/2,12,'#fff','center'); });
  if(CAM.mode==='foto') txt('Sürükle: kadrajı kaydır · Fotoğraf modunda zaman durur',W/2,H-16,11,'rgba(255,255,255,.8)','center',false);
  if(CAM.last){ ctx.fillStyle='rgba(0,0,0,.55)'; rr(ctx,B.save.x,B.save.y,B.save.w,B.save.h,12); ctx.fill(); rr(ctx,B.share.x,B.share.y,B.share.w,B.share.h,12); ctx.fill(); txt('💾 Kaydet',B.save.x+B.save.w/2,B.save.y+20,13,'#fff','center'); txt('🐦 Cıvıl\'a paylaş',B.share.x+B.share.w/2,B.share.y+20,13,'#fff','center'); }
  if(toastT>0&&G.toastBand) toastBand(toastTxt,max(H*0.2,70),clamp(H*0.034,12,15),clamp(toastT*2,0,1)); }
var CAPS=['Akşam üstü Yeditepe. Filtresiz (biraz filtreli).','Bugünün manzarası. Martı kadraja girdi, ücretini istemedi.','Ben ve şehir. Daha çok şehir.','Selfie attım, annem "zayıflamışsın" dedi.','Çay saati. Bardak ince belli, kadraj yamuk.'];
function tapCam(x,y){ var B=camBtns(); if(inRect(x,y,B.close)){ camOff(); return true; } if(inRect(x,y,B.shut)){ CAM.snap=true; return true; } if(inRect(x,y,B.mode)){ CAM.mode=CAM.mode==='foto'?'selfie':'foto'; return true; } if(inRect(x,y,B.filt)){ CAM.filt=(CAM.filt+1)%FILTS.length; return true; }
  if(CAM.mode==='foto'&&inRect(x,y,B.zin)){ cam.zoom=min(CAM.z0*2.5,cam.zoom*1.2); return true; } if(CAM.mode==='foto'&&inRect(x,y,B.zout)){ cam.zoom=max(CAM.z0*0.5,cam.zoom/1.2); return true; }
  if(CAM.last&&inRect(x,y,B.save)){ try{ var a=document.createElement('a'); a.href=CAM.last; a.download='yeditepe_'+(KR.photos||1)+'.jpg'; document.body.appendChild(a); a.click(); a.remove(); toast('Fotoğraf indirildi.',2); }catch(e){ toast('Kaydedilemedi.',2); } return true; }
  if(CAM.last&&inRect(x,y,B.share)){ var hr=dayCount*24+floor(gameHour()); if(KR.lastPost===hr){ toast('Az önce paylaştın. Takipçiler bıkmasın.',2.2); return true; } KR.lastPost=hr; if(G.civilPost) civilPost('@sen',pick(CAPS)+(CAM.mode==='selfie'?' #selfie':' #yeditepe'),{likes:rndi(8,40)+floor((G.fame||0)*8)}); if(G.fame!==undefined) G.fame=(G.fame||0)+0.4; toast('Cıvıl\'da paylaşıldı. Beğeniler geliyor.',2.4); CAM.last=null; return true; }
  CAM.drag={x:x,y:y}; return true; }
// ---------- GPS ----------
var GPS={adj:null,path:null,key:'',t:0}; G.GPS=GPS;
function nid(i,j){ return j*(NBX+1)+i; }
function buildGraph(){ var A={}; for(var j=0;j<=NBY;j++) for(var i=0;i<=NBX;i++){ var n=nid(i,j); A[n]=[]; } function road(x,y){ var t=tget(floor(x/T),floor(y/T)); return t===ROAD; }
  for(j=0;j<=NBY;j++) for(i=0;i<=NBX;i++){ var x=nodeX(i), y=nodeY(j); if(!road(x,y)) continue; if(i<NBX&&road(nodeX(i+1),y)&&road((x+nodeX(i+1))/2,y)&&road(x+(nodeX(i+1)-x)*0.25,y)&&road(x+(nodeX(i+1)-x)*0.75,y)){ A[nid(i,j)].push(nid(i+1,j)); A[nid(i+1,j)].push(nid(i,j)); }
    if(j<NBY&&road(x,nodeY(j+1))&&road(x,(y+nodeY(j+1))/2)&&road(x,y+(nodeY(j+1)-y)*0.25)&&road(x,y+(nodeY(j+1)-y)*0.75)){ A[nid(i,j)].push(nid(i,j+1)); A[nid(i,j+1)].push(nid(i,j)); } }
  GPS.adj=A; }
function nodeXY(n){ var i=n%(NBX+1), j=floor(n/(NBX+1)); return [nodeX(i),nodeY(j)]; }
function nearNodes(x,y){ var L2=[]; for(var n in GPS.adj){ if(!GPS.adj[n].length) continue; var p=nodeXY(+n); L2.push([dist(x,y,p[0],p[1]),+n]); } L2.sort(function(a,b){ return a[0]-b[0]; }); return L2.slice(0,3); }
G.ydRoute=function(a,b,c,d){ if(!GPS.adj) buildGraph(); return route(a,b,c,d); };
function route(x0,y0,x1,y1){ var S=nearNodes(x0,y0), E=nearNodes(x1,y1); if(!S.length||!E.length) return null; var d={}, prev={}, Q=[]; S.forEach(function(s){ d[s[1]]=s[0]; Q.push(s[1]); }); var endSet={}; E.forEach(function(e){ endSet[e[1]]=e[0]; });
  var best=null,bd=1e12; while(Q.length){ var mi=0; for(var k=1;k<Q.length;k++) if(d[Q[k]]<d[Q[mi]]) mi=k; var u=Q.splice(mi,1)[0]; if(endSet[u]!==undefined&&d[u]+endSet[u]<bd){ bd=d[u]+endSet[u]; best=u; } if(d[u]>bd) break;
    var pu=nodeXY(u); GPS.adj[u].forEach(function(v){ var pv=nodeXY(v); if(G.gpsKapali&&gpsKapali(pu,pv)) return; var nd=d[u]+dist(pu[0],pu[1],pv[0],pv[1]); if(d[v]===undefined||nd<d[v]){ d[v]=nd; prev[v]=u; if(Q.indexOf(v)<0) Q.push(v); } }); }
  if(best===null) return null; var seq=[], c=best; while(c!==undefined){ seq.unshift(nodeXY(c)); c=prev[c]; } seq.unshift([x0,y0]); seq.push([x1,y1]); return seq; }
function gpsTarget(){ if(KR.wp) return {x:KR.wp.x,y:KR.wp.y,k:'wp'}; if(G.mission&&mission&&mission.tx!==undefined) return {x:mission.tx,y:mission.ty,k:'m'};
  var M=G.curM&&curM(); if(M&&M.tgt&&typeof M.tgt.x==='number') return {x:M.tgt.x,y:M.tgt.y,k:'m'}; if(G.storyPing&&storyPing&&storyPing.t>0) return {x:storyPing.x,y:storyPing.y,k:'ping'}; var gv=G.storyGiver&&storyGiver(); if(gv&&G.SC&&SC[gv]&&!(G.curM&&curM())) return {x:SC[gv].x,y:SC[gv].y,k:'giver'}; return null; }
function gpsTick(dt){ GPS.t-=dt; if(GPS.t>0) return; GPS.t=0.8; var tg=gpsTarget(); if(!tg||HOME){ GPS.path=null; return; } var px=pl.veh?pl.veh.x:pl.x, py=pl.veh?pl.veh.y:pl.y;
  if(KR.wp&&dist(px,py,tg.x,tg.y)<70){ KR.wp=null; GPS.path=null; toast('📍 Hedefe vardın.',2); return; } if(dist(px,py,tg.x,tg.y)<160){ GPS.path=null; return; }
  var key=floor(tg.x/40)+','+floor(tg.y/40)+'|'+floor(px/(T*3))+','+floor(py/(T*3)); if(key===GPS.key&&GPS.path) { GPS.path[0]=[px,py]; return; }
  /* yeniden rota yalnız hedef değişince ya da yoldan çıkınca (A* pahalı): yolda ilerlerken geçilen noktaları kırp */
  var tk=floor(tg.x/40)+','+floor(tg.y/40), Pp=GPS.path; if(Pp&&GPS.tk===tk&&Pp.length>2){ var bi=-1, bd=1e9; for(var i=1;i<Math.min(Pp.length,14);i++){ var dd=dist(px,py,Pp[i][0],Pp[i][1]); if(dd<bd){ bd=dd; bi=i; } } if(bd<T*2.5){ Pp.splice(1,Math.max(0,bi-1)); Pp[0]=[px,py]; GPS.key=key; return; } }
  GPS.key=key; GPS.tk=tk; GPS.path=route(px,py,tg.x,tg.y); }
function drawGPS(vis){ var P=GPS.path; if(!P||P.length<2||HOME) return; if(window.PX&&PX.isOn&&PX.drawGPSPx) return PX.drawGPSPx(P,ctx); ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle='rgba(20,120,255,.28)'; ctx.lineWidth=14; ctx.beginPath(); P.forEach(function(p,i){ if(i) ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]); }); ctx.stroke();
  ctx.strokeStyle='rgba(90,180,255,.85)'; ctx.lineWidth=4; ctx.setLineDash([14,12]); ctx.lineDashOffset=-time*40; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
// ---------- kıyafet etkileri ----------
var OUTL={formal:['Takım elbise mi? Düğün mü var, mahkeme mi?','Beyefendi, sigortacı mısınız?','Bu şıklık kime?'],street:['Abi maç ne oldu?','Terlikle çarşıya inilmez kardeşim.','Tespih kehribar mı? Çevirişinden belli.'],beach:['Deniz o tarafta abi, burası çarşı.','Şortla mı geldin? Cesursun.'],
  flashy:['Zincire bak, kuyumcu vitrini gibi!','O saat gerçek mi? Sorma, değil de.'],hide:['Kapüşon, gözlük... Kimden saklanıyorsun?','Seni bir yerden tanıyorum ama çıkaramadım.'],nightShades:['Gece gece güneş gözlüğü? Tamam, ünlüsün.'],warm:['Lodosa hazırsın maşallah.','Bu sıcakta bere mi? Neyse, senin kafan.'],rain:['Akıllısın, yağmurluğunu almışsın.']};
function outfitLine(){ var P=profile(), k=null; if(P.nightShades) k='nightShades'; else if(P.formal>=2) k='formal'; else if(P.flashy>=2) k='flashy'; else if(P.street>=2) k='street'; else if(P.beach>=2) k='beach'; else if(P.hide>=2) k='hide'; else if(P.rain&&G.weather&&weather.rain>0.3) k='rain'; else if(P.warm>=2) k='warm'; return k?pick(OUTL[k]):null; }
G.krOutfitLine=outfitLine;
var olT=15;
function effectsTick(dt){ var P=profile(); if(heat>0&&!pl.veh&&P.hide>=2) heat=max(0,heat-dt*0.012);
  olT-=dt; if(olT<=0){ olT=rnd(18,30); if(pl.veh) return; var l=outfitLine(); if(!l) return; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.say||p.cop||p.res||p.att||p.thief||p.state!=='walk'||dist(p.x,p.y,pl.x,pl.y)>85) continue; say(p,l,3); p.a=atan2(pl.y-p.y,pl.x-p.x); break; }
    if(P.hide>=2&&heat===0) for(var j=0;j<peds.length;j++){ var c=peds[j]; if(c.cop&&!c.say&&dist(c.x,c.y,pl.x,pl.y)<110){ say(c,'Bir saniye... Yok, benzettim.',2.6); break; } } } }
function clubProv(){ var I=G.__interiors; if(!I||I.INT||pl.veh||HOME) return null; var D=(I.doors||[]).filter(function(d){ return d.id==='kulup'; })[0]; if(!D||dist(pl.x,pl.y,D.x,D.y)>=38) return null;
  var orig=null; for(var i=0;i<interactProviders.length;i++){ var f=interactProviders[i]; if(f===clubProv) continue; var r=f(); if(r&&abs(r.x-D.x)<1&&abs(r.y-D.y)<1){ orig=r; break; } } if(!orig) return null;
  return {label:orig.label,pri:orig.pri+0.05,x:D.x,y:D.y,fn:function(){ var P=profile(), h=gameHour(), open=h>=22||h<5;
    if(open&&P.bad&&floor(heat)<1){ openMenu({title:'Fedai Cemil',sub:'"'+P.bad+'"',col:'#ff5fc8',items:[{t:'Rüşvet ver',price:200,d:'"Ben bir şey görmedim. Kıyafet de görmedim."',closeAfter:true,fn:function(){ setTimeout(function(){ passClub(orig); },0); }},
      {t:'Gardırobuma gideyim',d:KR.home?'Evine rota çizilir':'Moda Yeditepe\'ye rota çizilir',closeAfter:true,fn:function(){ var hb=KR.home&&HB[KR.home], em=G.places&&places.filter(function(q){ return q.k==='kiyafet'; })[0], t=hb||em; if(t){ KR.wp={x:t.x,y:t.y}; GPS.key=''; } }},{t:'Vazgeç',closeAfter:true,fn:function(){}}]}); return; }
    if(open&&P.formal>=2&&floor(heat)<1) toast('Fedai Cemil: "Takım elbise... Buyrun beyefendi, sizi ayakta tutmayalım."',2.6); passClub(orig); }}; }
function passClub(orig){ var s=plLook.shirt, pa=plLook.pants, st=plLook.style; plLook.shirt='#111111'; plLook.pants='#2c3e50'; if(st==='cap') plLook.style='short'; try{ orig.fn(); } finally { plLook.shirt=s; plLook.pants=pa; plLook.style=st; } }
// ---------- HUD, giriş, açılış ----------
function phoneBtnHUD(){ /*__intHUD*/ if(CAM.on) return; ctx.setTransform(RS,0,0,RS,0,0); if(!HOME&&HFADE) drawFade();
  if(!G.menuUI&&!CU&&!PH.open&&!G.civilOpen&&!G.storyLogOpen&&!G.dlg){ var b=phBtnRect(); if(!(G.PX&&PX.ikonBtn&&PX.ikonBtn('ik_telefon',b))){ ctx.fillStyle='rgba(8,10,20,.72)'; rr(ctx,b.x,b.y,b.w,b.h,9); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=1; ctx.stroke(); txt('📱',b.x+b.w/2,b.y+b.h/2+1,15,'#fff','center',false); }
    var badge=(!KR.hint?1:0)+(TX.st==='bekliyor'||TX.st==='kapi'?1:0)+(KR.loan&&KR.loan.due-dayCount<=1?1:0); if(badge){ ctx.fillStyle='#e74c3c'; ctx.beginPath(); ctx.arc(b.x+b.w-3,b.y+3,6,0,TAU); ctx.fill(); txt(''+badge,b.x+b.w-3,b.y+3.5,9,'#fff','center',false); }
    var st=null; if(FD.st) st='🍔 '+(FD.st==='hazir'?ceil(FD.eta)+' sn':FD.st==='yolda'?'kurye geliyor':'afiyet olsun'); else if(TX.st) st='🚕 '+(TX.st==='gelen'?ceil(TX.eta)+' sn':'bekliyor');
    if(st){ ctx.font='bold 11px system-ui,sans-serif'; var w=ctx.measureText(st).width+16; ctx.fillStyle='rgba(8,10,20,.7)'; rr(ctx,b.x+b.w/2-w/2,b.y+b.h+4,w,18,9); ctx.fill(); txt(st,b.x+b.w/2,b.y+b.h+13,11,'#ffd166','center',false); } }
  if(PH.open) drawPhone(); if(CU) drawCU(); }
function uiTap(x,y){ if(CAM.on) return tapCam(x,y); if(CU) return tapCU(x,y); if(PH.open){ PH.dragY=y; PH.dragX=x; PH.dragged=false; PH.pend=[x,y]; return true; }
  if(HFADE) return true; if(G.menuUI||G.civilOpen||G.storyLogOpen||G.dlg) return false; var b=phBtnRect(); if(inRect(x,y,{x:b.x-4,y:b.y-4,w:b.w+8,h:b.h+8})){ openPhone(); return true; } return false; }
function gc(t){ if(G.scr2g){ var q=scr2g(t.clientX,t.clientY); return [q.x,q.y]; } var r=cv.getBoundingClientRect(); return [(t.clientX-r.left)/r.width*W,(t.clientY-r.top)/r.height*H]; }
function moveTo(x,y){ if(PH.open&&PH.dragY!==undefined&&PH.dragY!==null){ var dy=y-PH.dragY; if(abs(dy)>6||PH.dragged){ PH.dragged=true; PH.scroll=clamp((PH.scroll||0)-dy,0,PH.maxScroll||0); PH.dragY=y; } }
  if(CAM.on&&CAM.drag&&CAM.mode==='foto'){ cam.x-=(x-CAM.drag.x)/cam.zoom; cam.y-=(y-CAM.drag.y)/cam.zoom; cam.x=clamp(cam.x,CAM.x0-W,CAM.x0+W); cam.y=clamp(cam.y,CAM.y0-H,CAM.y0+H); CAM.drag={x:x,y:y}; } }
function release(){ if(PH.open&&PH.pend&&!PH.dragged){ var p=PH.pend; PH.pend=null; tapPhone(p[0],p[1]); } PH.pend=null; PH.dragY=null; CAM.drag=null; }
// PH tap'ini bırakınca işle: sürükleme ile dokunma ayrılsın
function installInput(){ cv.addEventListener('touchmove',function(e){ if(!(PH.open||CAM.on)) return; var t=e.changedTouches[0]; var p=gc(t); moveTo(p[0],p[1]); },{passive:true});
  cv.addEventListener('touchend',function(){ release(); },{passive:true}); cv.addEventListener('touchcancel',function(){ PH.pend=null; PH.dragY=null; CAM.drag=null; },{passive:true});
  var md=false; cv.addEventListener('mousedown',function(){ md=true; },true);
  window.addEventListener('mousemove',function(e){ if(md) { var p=gc(e); moveTo(p[0],p[1]); } }); window.addEventListener('mouseup',function(){ if(md){ md=false; release(); } });
  cv.addEventListener('wheel',function(e){ if(PH.open){ PH.scroll=clamp((PH.scroll||0)+e.deltaY*0.6,0,PH.maxScroll||0); e.preventDefault(); } else if(CU){ CU.scroll=max(0,CU.scroll+(e.deltaY>0?1:-1)); e.preventDefault(); } },{passive:false});
  window.addEventListener('keydown',function(e){ var k=e.key; if(k==='Escape'){ if(CAM.on){ camOff(); e.stopImmediatePropagation(); } else if(CU){ closeCU(false); e.stopImmediatePropagation(); } else if(PH.open){ closePhone(); e.stopImmediatePropagation(); } return; }
    if((k==='p'||k==='P')&&!e.ctrlKey&&!e.metaKey&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))){ if(PH.open) closePhone(); else if(!CU&&!CAM.on&&!G.menuUI&&!G.dlg) openPhone(); } },true); }
var lastP=null;
function krUpd(dt){ commonTick(dt); gpsTick(dt); effectsTick(dt); var mv=lastP?dist(lastP[0],lastP[1],pl.x,pl.y):0; pl._moving=mv>0.3; lastP=[pl.x,pl.y]; if(dirty&&(time%5)<dt) ksave(); }
function onBootKR(){ kload(); if(!KR.look) KR.look=defLook(); pickHomes(); buildGraph(); applyLook();
  G.drawPlayer=myDrawPlayer;
  var oDP=G.drawPed; G.drawPed=function(o){ var I=G.__interiors&&__interiors.INT; if(I&&o&&o.age==='orta'&&!o.res&&o.x===I.p.x&&o.y===I.p.y){ drawMe(o.x,o.y-(o.hop||0)*3,o.a,o.ph,o.state==='walk',false,o.punch||0,null,{hurt:o.col==='#fff'}); return; } return oDP.apply(this,arguments); };
  var oU=G.update; G.update=function(dt){ if(HOME){ homeUpdate(dt); return; } oU.apply(this,arguments); if(paused&&!(G.__interiors&&__interiors.INT)) fadeTick(dt); };
  var oR=G.render; G.render=function(){ if(HOME){ homeRender(); return; } if(CAM.on){ var sv=hudHooks.splice(0,hudHooks.length), oH=G.drawHUD; hudHooks.push(camHUD); G.drawHUD=function(){}; try{ oR.apply(this,arguments); } finally { G.drawHUD=oH; hudHooks.length=0; for(var i=0;i<sv.length;i++) hudHooks.push(sv[i]); } return; } oR.apply(this,arguments); };
  var oWM=G.drawWorldMarkers; G.drawWorldMarkers=function(vis){ drawGPS(vis); if(oWM) oWM.apply(this,arguments); };
  var oCr=G.crime; if(oCr) G.crime=function(n){ var P=profile(); if(n>0){ if(P.formal>=2) n*=0.8; else if(P.flashy>=2) n*=1.1; } return oCr.call(this,n); };
  if(G.kiyafetMenu) G.kiyafetMenu=function(){ openCU('shop'); }; if(G.berberMenu) G.berberMenu=function(){ openCU('berber'); };
  var oA=G.afterNewWorld; G.afterNewWorld=function(){ var nw=!!G.__newGame; if(nw){ KR=blank(); KR.look=defLook(); ksave(); } else kload(); if(!KR.look) KR.look=defLook(); var r=oA?oA.apply(this,arguments):undefined; HOME=null; TX={st:null}; FD={st:null}; applyLook();
    if(!nw&&KR.home&&KR.spawnHome&&HB[KR.home]&&hasHome(KR.home)){ enterHome(KR.home,true); setTimeout(function(){ toast('Evinde uyandın. '+pick(['Kahvaltı yok, buzdolabı boş.','Komşunun matkabı erken başladı.','Güneş tam yüzüne vuruyor.']),3); },400); }
    if(!KR.hint) setTimeout(function(){ toast('📱 Telefonun üstte: harita, banka, emlak, taksi, kamera... [P]',3.5); },7000); return r; };
  var oS=G.saveGame; if(oS) G.saveGame=function(){ ksave(); return oS.apply(this,arguments); };
  interactProviders.push(homeDoorProv,taxiProv,foodProv,clubProv);
  updHooks.push(krUpd);
  worldMidHooks.push(function(vis){ drawDoors(vis); if(TX.v&&(TX.st==='geliyor'||TX.st==='bekliyor')){ drawVehicle(TX.v); if(TX.st==='bekliyor'){ ctx.fillStyle='#f1c40f'; ctx.font='bold 10px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('TAKSİ · '+TX.dr[0],TX.v.x,TX.v.y-26); } } drawCourier(); });
  mmHooks.push(function(P,dot,mx0,my0,ms){ for(var id in KR.homes){ var d=HB[id]; if(d) dot(d.x,d.y,3.2,'#4fc3f7'); } var tg=gpsTarget(); if(KR.wp) dot(KR.wp.x,KR.wp.y,3.6,'#ff4757');
    if(GPS.path&&GPS.path.length>1&&!G._mmPx){ ctx.save(); ctx.strokeStyle='rgba(90,180,255,.9)'; ctx.lineWidth=2; ctx.beginPath(); GPS.path.forEach(function(p,i){ var q=P(p[0],p[1]); if(i) ctx.lineTo(q[0],q[1]); else ctx.moveTo(q[0],q[1]); }); ctx.stroke(); ctx.restore(); } });
  hudHooks.push(phoneBtnHUD); uiTaps.unshift(uiTap); installInput();
  G.KRdbg={KR:function(){ return KR; },PH:PH,CU:function(){ return CU; },CAM:CAM,GPS:GPS,TX:function(){ return TX; },FD:function(){ return FD; },HOME:function(){ return HOME; },HB:HB,openCU:openCU,closeCU:closeCU,openPhone:openPhone,closePhone:closePhone,launch:launch,takeHome:takeHome,enterHome:enterHome,exitHome:exitHome,
    sleepMenu:sleepMenu,safeMenu:safeMenu,decoMenu:decoMenu,callTaxi:callTaxi,orderFood:orderFood,camOn:camOn,camOff:camOff,route:route,gpsTarget:gpsTarget,profile:profile,setWp:function(x,y){ KR.wp={x:x,y:y}; GPS.key=''; GPS.t=0; },clubProv:clubProv,taxiProv:taxiProv,taxiMenu:taxiMenu,applyLook:applyLook,
    setTX:function(o){ TX=o; },setFD:function(o){ FD=o; },spawnTaxiNear:spawnTaxiNear,uiTap:uiTap,tapCam:tapCam,ksave:ksave}; }
(G.onBoot=G.onBoot||[]).push(onBootKR);
})();

