'use strict';
// ===================== sozler.js — Yeditepe'ye özgü atasözleri + argo (özgün). Başlangıç ekranı, geçişler, NPC ağzı =====================
var SOZLER=[
 'Yokuşu çıkan simitçi, inişi bilir.',
 'Çay demlenmeden laf demlenmez.',
 'Vapuru kaçıran martıya küsmez.',
 'Komşunun balkonu, mahallenin gazetesidir.',
 'Dolmuşta yer yoksa, gönülde vardır.',
 'Ezan okunur, kepenk iner, laf yarım kalır.',
 'Çarşıda pazarlık etmeyen, iki kere öder.',
 'Kedisini doyurmayan esnafa bereket uğramaz.',
 'Yedi tepeyi gezen, sekizincisini HUS HUS diye bilir.',
 'Taksici yolu bilir, ama sen yine de söyle.',
 'Yağmur yağınca herkes şemsiyeci olur.',
 'Çınarın gölgesi büyük, dedikodusu daha büyük.',
 'Simidin susamı, sabahın selamıdır.',
 'Sahilde balık tutan, sabrı da tutar.',
 'Kebapçının ocağı sönerse sokağın keyfi söner.',
 'Mahalle duymadıysa olay olmamıştır.',
 'Kornaya basan çok, yol veren az.',
 'Borç yiğidin kamçısı, ama kamçı da can acıtır.',
 'Kar yağınca Yeditepe tek tepe olur.',
 'Bakkal Cemal veresiye yazar, unutmaz.',
 'Polisin düdüğü uzaktan, annenin terliği yakından gelir.',
 'Maç kazanılırsa çay bedava, kaybedilirse çay yine bedava; dertten.',
 'İskele yakınsa vapur geç kalır.',
 'Kahvehanede tavla atılır, kader değil.',
 'Bir kere dolandıran, ikinci kez selam alamaz.',
 'Düğün konvoyunun önü kesilir, gönlü kesilmez.',
 'Ustanın lafı, çırağın aklı.',
 'Gece yarısı açık olan dürümcü, şehrin bekçisidir.',
 'Yokuşta kalan dolmuşa üç kişi iter, beş kişi akıl verir.',
 'Balkondaki teyze görmediyse, sen de görmedin.',
 'Kiracı göçer, saksı kalır.',
 'Çay ocağında sır durmaz, demlik bile konuşur.',
 'Kaldırıma park eden, mahallenin duasını alamaz.',
 'Martı simidi kapar, insan fırsatı.',
 'Vinç yükseldikçe kira da yükselir.',
 'Ezan ile iftar topu arasında sabır biter.',
 'Liman ağzı kaba, kalbi yumuşak.',
 'Tepeden bakan kibar konuşur, çünkü nefesi yetmez.',
 'Çarşıda “son fiyat” üç kere söylenir.',
 'Gölgesinde oturduğun çınarı keseni mahalle affetmez.',
 'Yeditepe’de yol sorulmaz, tarif dinlenir.',
 'Haber7 yazmadan önce teyzeler yazar.',
 'Sokak kedisinin yedi canı var, sekizincisi esnafta.',
 'Bayramda el öpülür, harçlık beklenir.',
 'Rüşvet alan polisin kepi ağır gelir.',
 'İnşaat izleyen amca, müteahhitten iyi bilir.',
 'Taksimetre döner, dünya da döner.',
 'Gece vapuru sessizdir, ama her şeyi duyar.'
];
var ARGO={kanka:'arkadaş',abi:'saygılı hitap',kral:'harika',hacı:'dostum',reis:'şef',moruk:'baba/yaşlı',çakal:'kurnaz',hus:'sessiz ol (HUS HUS tepesi)'};
var _soz=-1; function sozSec(){ var i=Math.floor(Math.random()*SOZLER.length); if(i===_soz) i=(i+1)%SOZLER.length; _soz=i; return SOZLER[i]; }
// başlangıç ekranında 7 sn'de bir değişen söz
(function(){ var el=document.getElementById('soz'); if(!el) return; function tick(){ if(window.started) return; el.textContent=sozSec(); setTimeout(tick,7000); } tick(); })();
// ihtiyarlar ve esnaf sohbetlerine söz serpiştir
if(typeof CONVOS!=='undefined'){ for(var _i=0;_i<14;_i++){ var s1=SOZLER[(_i*7)%SOZLER.length];
  CONVOS.push([['Dedem ne derdi bilir misin?','Rahmetli babam hep söylerdi:','Bizim mahallede bir laf vardır:','Hüseyin Abi dün yine dedi ki:'][_i%4], s1, ['Doğru söze ne denir.','Vay be, işte bu.','Yaz bunu bir kenara.','Onu da biz uydurduk ama tutuldu.'][_i%4]]); } }

