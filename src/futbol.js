// futbol.js — sokak futbolu kariyeri: mahalle takımı (ad, forma, mahalleden NPC kadro: istatistik + kişilik), Yeditepe Halı Saha
// (iç mekân, telefondan saatlik rezervasyon, gerçek saate göre gündüz/projektörlü gece), transfer (şehirde keşif, pazarlık,
// rakiplerin kapması, sadakat/moral), Mahalle Ligi (her gün 21:00) + Tepeler Kupası (hafta sonu), Haber7/Cıvıl/taraftar tepkisi,
// itibar + ekonomi, çevrimdışı simülasyon (maçlar sen yokken de oynanır → olay günlüğü). Mini oyun: futbol_oyun.js.
(function(){ var G=window; var IN=G.__interiors; if(!IN||!IN.X||!G.DN) return; var I=IN.X, DEFS=IN.DEFS, PI=Math.PI;
function rr(a,b){ return a+Math.random()*(b-a); } function ri(a,b){ return Math.floor(rr(a,b+1)); } function pk(a){ return a[Math.floor(Math.random()*a.length)]; } function cl(v,a,b){ return v<a?a:v>b?b:v; }
function hs(s){ var h=2166136261; s=String(s); for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function NOW(){ return Date.now()+(G.__tkOff||0); }
function ist(ts){ var d=new Date((ts||NOW())+3*3600e3); return {y:d.getUTCFullYear(),mo:d.getUTCMonth()+1,d:d.getUTCDate(),h:d.getUTCHours(),mi:d.getUTCMinutes(),wd:d.getUTCDay()}; }
function dayStart(ts){ var t=(ts||NOW())+3*3600e3; return t-((t%86400e3)+86400e3)%86400e3-3*3600e3; } // İstanbul gece yarısı (UTC ms)
function at(day0,h,m){ return day0+(h*60+(m||0))*60000; }
function hhmm(ts){ var n=ist(ts); return ('0'+n.h).slice(-2)+':'+('0'+n.mi).slice(-2); }
var GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
function gunAd(ts){ var d0=dayStart(NOW()), d=dayStart(ts); if(d===d0) return 'Bugün'; if(d===d0+86400e3) return 'Yarın'; if(d===d0-86400e3) return 'Dün'; return GUN[ist(ts).wd]; }
function dirty(){ if(G.dnDirty) dnDirty(); }
function money$(n){ return G.fmtMoney?fmtMoney(n):('₺'+n); }

// ================= veri =================
var RAKIP=[
  {id:'cinar',ad:'Çınaraltı Gençlik',kisa:'ÇIN',r1:'#2e8b3a',r2:'#f4f0e6',g:62,mah:'Merkez Mahallesi',kal:0.55},
  {id:'liman',ad:'Liman Spor',kisa:'LİM',r1:'#1f4e8c',r2:'#e8c13a',g:66,mah:'Eski Liman',kal:0.6},
  {id:'simit',ad:'Simittepe Güneşi',kisa:'SİM',r1:'#f4b03e',r2:'#8a3a1a',g:55,mah:'Yeşiltepe',kal:0.45},
  {id:'degirmen',ad:'Değirmen Yıldızları',kisa:'DEĞ',r1:'#8a1a2a',r2:'#1d3557',g:59,mah:'Değirmenbahçe',kal:0.5},
  {id:'kubbe',ad:'Kubbetepe Kartalları',kisa:'KUB',r1:'#111111',r2:'#f4f4f4',g:70,mah:'Kubbetepe',kal:0.68},
  {id:'sahil',ad:'Sahil Martıları',kisa:'SAH',r1:'#5ab4e8',r2:'#ffffff',g:57,mah:'Sahil Mahallesi',kal:0.5}];
var KUPA_EK={id:'kuzey',ad:'Kuzey Tepe FK',kisa:'KUZ',r1:'#6a3fa0',r2:'#f4f0e6',g:60,mah:'Kuzey',kal:0.55};
function RV(id){ if(id==='kuzey') return KUPA_EK; for(var i=0;i<RAKIP.length;i++) if(RAKIP[i].id===id) return RAKIP[i]; return null; }
var SOYAD=['Yılmaz','Kaya','Demir','Şahin','Çelik','Aydın','Öztürk','Arslan','Doğan','Kılıç','Aslan','Çetin','Koç','Kurt','Özdemir','Polat','Erdem','Güneş','Yıldız','Tekin','Bulut','Keskin'];
var LAKAP=['Kafa','Roket','Fırtına','Duvar','Örümcek','Tavşan','Hoca','Profesör','Bıyık','Kartal','Çekirge','Pele','Maestro','Tank'];
var KIS={hirsli:{n:'Hırslı',d:'Kazanmak ister; yenilgide moral çabuk düşer, galibiyette uçar.'},sadik:{n:'Sadık',d:'Mahallesine bağlı; zor ayrılır, rakip teklifine kulak asmaz.'},tembel:{n:'Tembel',d:'Antrenmanı sevmez, yetenekli ama formu iniş çıkışlı.'},sinirli:{n:'Sinirli',d:'Hakemle kavga eder; kart riski, ama ateşli.'},neseli:{n:'Neşeli',d:'Soyunma odasının neşesi; takımın moralini yükseltir.'},gosterisci:{n:'Gösterişçi',d:'Topuk pası sever; büyük maçta parlar, para ister.'}};
var KISK=Object.keys(KIS);
var RENK=[['Kırmızı-Beyaz','#c0392b','#f4f4f4'],['Sarı-Lacivert','#f4c430','#1d3557'],['Yeşil-Beyaz','#2e8b3a','#f4f4f4'],['Mavi-Beyaz','#2980b9','#f4f4f4'],['Siyah-Beyaz','#151515','#f4f4f4'],['Bordo-Mavi','#7a1f2b','#4a8ad8'],['Turuncu-Siyah','#e67e22','#151515'],['Mor-Sarı','#6a3fa0','#f4c430']];
function FB(){ var D=G.DN; if(!D.fb) D.fb={takim:null,kadro:[],rez:[],lig:null,kupa:null,kupalar:[],istat:{mac:0,g:0,b:0,m:0,gol:0,att:0},sut:0.55,scout:[],seq:1,last:0,ucretT:0,fans:0,teklif:null}; return D.fb; }
function genOyuncu(o){ o=o||{}; var F=FB(); var poz=o.poz||pk(['D','D','O','O','F','F']), kis=o.kis||pk(KISK), base=o.base||ri(42,66);
  var P={id:'p'+(F.seq++),ad:(o.ad||pk(G.NAMES_M||['Emre','Burak','Cem']))+' '+pk(SOYAD),poz:poz,kis:kis,hiz:cl(base+ri(-10,12),25,95),sut:cl(base+ri(-10,12)+(poz==='F'?8:0),25,95),pas:cl(base+ri(-10,12)+(poz==='O'?8:0),25,95),def:cl(base+ri(-10,12)+(poz==='D'?10:0),25,95),kal:cl(base+ri(-15,10)+(poz==='K'?18:-10),20,95),moral:ri(55,80),sad:o.sad||ri(40,70),ucret:0,yas:ri(17,34),mah:o.mah||'Merkez Mahallesi',gol:0,mac:0};
  if(Math.random()<0.25) P.lakap=pk(LAKAP); P.ucret=Math.round((genel(P)*1.6+(kis==='gosterisci'?25:0))/5)*5; return P; }
function genel(P){ var w=P.poz==='K'?[0.1,0.05,0.15,0.1,0.6]:P.poz==='D'?[0.2,0.1,0.2,0.5,0]:P.poz==='O'?[0.2,0.25,0.4,0.15,0]:[0.3,0.45,0.15,0.1,0]; return Math.round(P.hiz*w[0]+P.sut*w[1]+P.pas*w[2]+P.def*w[3]+P.kal*w[4]); }
function yildiz(n){ var s=Math.round(cl((n-30)/13,1,5)); return '★★★★★'.slice(0,s)+'☆☆☆☆☆'.slice(0,5-s); }
function benGuc(){ return Math.round(45+FB().sut*40); }
function takimGuc(){ var F=FB(); if(!F.takim) return 0; var L=F.kadro.slice().sort(function(a,b){ return genel(b)-genel(a); }).slice(0,6), s=benGuc(), m=0; L.forEach(function(p){ s+=genel(p)*(0.85+p.moral/100*0.3); m++; }); return Math.round(s/(m+1)); }
function kaleci(){ var F=FB(); var k=null; F.kadro.forEach(function(p){ if(!k||p.kal>k.kal) k=p; }); return k; }
function bizObj(){ var F=FB(), T2=F.takim, k=kaleci(); return {id:'biz',ad:T2.ad,kisa:'BİZ',r1:T2.r1,r2:T2.r2,g:takimGuc(),kal:k?cl((k.kal-20)/75,0.1,0.95):0.3,kaleci:k?k.ad.split(' ')[0]:'',sut:FB().sut}; }
function takimAd(id){ if(id==='biz') return FB().takim?FB().takim.ad:'Biz'; var r=RV(id); return r?r.ad:id; }
function guc(id){ if(id==='biz') return takimGuc()-(FB()._sensiz?8:0); var r=RV(id), F=FB(); return r.g+((F.rgBoost&&F.rgBoost[id])||0); }

// ================= maç simülasyonu (AI / sen yokken) =================
function simSkor(a,b,seed){ var ga=guc(a), gb=guc(b), rnd=seed!=null?mulberry(seed):Math.random; function goller(g1,g2){ var lam=1.4+(g1-g2)/18; lam=cl(lam,0.3,4); var k=0, p=Math.exp(-lam), s=p, u=rnd(); while(u>s&&k<9){ k++; p*=lam/k; s+=p; } return k; } return [goller(ga,gb),goller(gb,ga)]; }
function mulberry(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

// ================= LİG =================
function yeniLig(){ var F=FB(); var ids=['biz'].concat(RAKIP.map(function(r){ return r.id; })), n=ids.length; var slots=ids.concat(['bay']); var rounds=[], m=slots.length;
  var arr=slots.slice(); for(var r=0;r<m-1;r++){ var pairs=[]; for(var i=0;i<m/2;i++){ var a=arr[i], b=arr[m-1-i]; if(a!=='bay'&&b!=='bay') pairs.push(r%2?[b,a]:[a,b]); } rounds.push(pairs); arr.splice(1,0,arr.pop()); }
  var d0=dayStart(NOW())+(ist().h>=21?86400e3:0); var tab={}; ids.forEach(function(id){ tab[id]={o:0,g:0,b:0,m:0,ag:0,yg:0}; });
  F.lig={sezon:(F.lig?F.lig.sezon+1:1),rounds:rounds.map(function(p,i){ return {ts:at(d0+i*86400e3,21,0),pairs:p.map(function(q){ return {h:q[0],a:q[1],sk:null}; })}; }),tab:tab,bitti:false};
  dirty(); return F.lig; }
function puan(t){ return t.g*3+t.b; }
function siralama(){ var F=FB(); if(!F.lig) return []; var T2=F.lig.tab; return Object.keys(T2).sort(function(a,b){ var A=T2[a],B=T2[b]; return puan(B)-puan(A)||(B.ag-B.yg)-(A.ag-A.yg)||B.ag-A.ag; }); }
function sonucYaz(tab,h,a,sk){ var H=tab[h], A=tab[a]; if(!H||!A) return; H.o++; A.o++; H.ag+=sk[0]; H.yg+=sk[1]; A.ag+=sk[1]; A.yg+=sk[0]; if(sk[0]>sk[1]){ H.g++; A.m++; } else if(sk[0]<sk[1]){ A.g++; H.m++; } else { H.b++; A.b++; } }
// maç penceresi: lig 20:00–23:30 (başlama 21:00), kupa başlama −60/+150 dk
function bizimMac(){ var F=FB(), now=NOW(), out=null; if(F.lig) F.lig.rounds.forEach(function(R,ri2){ R.pairs.forEach(function(P){ if(P.sk||(P.h!=='biz'&&P.a!=='biz')) return; if(now>=R.ts-60*60000&&now<=R.ts+150*60000) out={tur:'lig',R:R,P:P,ri:ri2}; }); });
  if(!out&&F.kupa) F.kupa.tur.forEach(function(R){ R.pairs.forEach(function(P){ if(P.sk||(P.h!=='biz'&&P.a!=='biz')) return; if(now>=R.ts-60*60000&&now<=R.ts+150*60000) out={tur:'kupa',R:R,P:P}; }); });
  return out; }
function ligIsle(){ var F=FB(), L=F.lig, now=NOW(); if(!L) return; var ch=false;
  L.rounds.forEach(function(R,ri2){ R.pairs.forEach(function(P){ if(P.sk) return; var mine=P.h==='biz'||P.a==='biz';
      if(!mine&&now>=R.ts){ P.sk=simSkor(P.h,P.a,hs(L.sezon+':'+ri2+P.h+P.a)); sonucYaz(L.tab,P.h,P.a,P.sk); ch=true; }
      if(mine&&now>R.ts+150*60000){ // sen gelmedin: takım sensiz oynadı
        F._sensiz=true; var sk=simSkor(P.h,P.a,hs('s'+L.sezon+':'+ri2)); F._sensiz=false; P.sk=sk; P.sensiz=true; sonucYaz(L.tab,P.h,P.a,sk); bizSonuc(P.h==='biz'?sk:[sk[1],sk[0]],P.h==='biz'?P.a:P.h,'lig',true,R.ts+110*60000); ch=true; } }); });
  if(!L.bitti&&L.rounds.every(function(R){ return R.pairs.every(function(P){ return !!P.sk; }); })){ L.bitti=true; ligBitti(); ch=true; }
  if(ch) dirty(); }
function ligBitti(){ var F=FB(), s=siralama(), sira=s.indexOf('biz')+1, L=F.lig, sp=takimAd(s[0]);
  var odul=sira===1?2500:sira===2?1200:sira===3?600:0; if(odul){ addMoney(odul,pl.x,pl.y-30); }
  if(sira===1){ F.kupalar.push({k:'Mahalle Ligi',s:L.sezon,ts:NOW()}); if(G.rep2){ rep2('mahalle',8,'Mahalle Ligi şampiyonluğu'); } }
  var t='Mahalle Ligi '+L.sezon+'. sezon bitti: şampiyon '+sp+(sira===1?' — '+F.takim.ad+' kupayı kaldırdı!':''); if(G.haber) haber(t,F.takim.ad+' sezonu '+sira+'. sırada bitirdi.'+(odul?' Ödül: '+money$(odul)+'.':''),'Spor',{key:'lig'+L.sezon});
  if(G.olayYaz) olayYaz('futbol',t,{big:sira===1}); toast('🏆 '+t,4); setTimeout(function(){ if(FB().takim) yeniLig(); },1500); }

// ================= TEPELER KUPASI (hafta sonu) =================
function kupaKur(){ var F=FB(), now=NOW(), n=ist(now); if(F.kupa&&!F.kupa.bitti) return; if(F.kupa&&F.kupa.bitti&&now-F.kupa.bitTs<36*3600e3) return;
  // bir sonraki cumartesi 16:00 (bugün cumartesi ve 15:00 öncesiyse bugün)
  var d0=dayStart(now), add=(6-n.wd+7)%7; if(add===0&&n.h>=15) add=7; var sat=d0+add*86400e3;
  var ids=['biz','cinar','liman','simit','degirmen','kubbe','sahil','kuzey']; ids.sort(function(a,b){ return hs(a+sat)-hs(b+sat); });
  var qf=[]; for(var i=0;i<8;i+=2) qf.push({h:ids[i],a:ids[i+1],sk:null});
  F.kupa={ad:'Tepeler Kupası',ts0:sat,tur:[{ad:'Çeyrek final',ts:at(sat,16),pairs:qf},{ad:'Yarı final',ts:at(sat+86400e3,16),pairs:[]},{ad:'Final',ts:at(sat+2*86400e3,20,30),pairs:[]}],bitti:false};
  if(G.ajandaEkle) ajandaEkle({id:'kupa'+sat,t:'⚽ Tepeler Kupası çeyrek final ('+F.takim.ad+')',d:'Yeditepe Halı Saha · 16:00',when:at(sat,16)});
  dirty(); }
function kazanan(P){ if(P.sk[0]!==P.sk[1]) return P.sk[0]>P.sk[1]?P.h:P.a; return P.pen||(P.pen=(hs(P.h+P.a)%2?P.h:P.a)); }
function kupaIsle(){ var F=FB(), K=F.kupa, now=NOW(); if(!K||K.bitti) return; var ch=false;
  K.tur.forEach(function(R,ti){ if(!R.pairs.length&&ti>0){ var prev=K.tur[ti-1]; if(prev.pairs.length&&prev.pairs.every(function(P){ return !!P.sk; })){ var w=prev.pairs.map(kazanan); for(var i=0;i<w.length;i+=2) R.pairs.push({h:w[i],a:w[i+1],sk:null}); ch=true;
        if(R.pairs.some(function(P){ return P.h==='biz'||P.a==='biz'; })&&G.ajandaEkle) ajandaEkle({id:'kupa'+R.ts,t:'⚽ Tepeler Kupası '+R.ad.toLowerCase()+' ('+F.takim.ad+')',d:'Yeditepe Halı Saha · '+hhmm(R.ts),when:R.ts}); } }
    R.pairs.forEach(function(P){ if(P.sk) return; var mine=P.h==='biz'||P.a==='biz';
      if(!mine&&now>=R.ts){ P.sk=simSkor(P.h,P.a,hs('k'+K.ts0+ti+P.h)); if(P.sk[0]===P.sk[1]) P.pen=(hs(P.h+P.a+K.ts0)%2?P.h:P.a); ch=true; }
      if(mine&&now>R.ts+150*60000){ var sk=simSkor(P.h,P.a,hs('ks'+K.ts0+ti)); P.sk=sk; P.sensiz=true; if(sk[0]===sk[1]) P.pen=(Math.random()<0.45?'biz':(P.h==='biz'?P.a:P.h)); bizSonuc(P.h==='biz'?sk:[sk[1],sk[0]],P.h==='biz'?P.a:P.h,'kupa',true,R.ts+110*60000,P); ch=true; } }); });
  var fin=K.tur[2]; if(fin.pairs.length&&fin.pairs[0].sk&&!K.bitti){ K.bitti=true; K.bitTs=now; var w=kazanan(fin.pairs[0]); var t='Tepeler Kupası: '+takimAd(w)+' kupayı kaldırdı!';
    if(w==='biz'){ F.kupalar.push({k:'Tepeler Kupası',ts:now}); addMoney(4000,pl.x,pl.y-30); if(G.rep2){ rep2('mahalle',10,'Tepeler Kupası'); } toast('🏆 '+t+' +'+money$(4000),4.5); if(G.civilPost) civilPost('YeditepeSpor','KUPA '+F.takim.ad.toUpperCase()+'\'NIN! Mahalle sabaha kadar korna çaldı 🏆',{good:true,likes:ri(400,1200)}); }
    if(G.haber) haber(t,'Final skoru: '+takimAd(fin.pairs[0].h)+' '+fin.pairs[0].sk[0]+'-'+fin.pairs[0].sk[1]+' '+takimAd(fin.pairs[0].a)+(fin.pairs[0].pen?' (penaltılar)':'')+'.','Spor',{key:'kupa'+K.ts0}); if(G.olayYaz) olayYaz('futbol',t,{big:w==='biz'}); ch=true; }
  if(ch) dirty(); }

// ================= bizim maç sonucu: moral, para, itibar, haber, Cıvıl, taraftar =================
var FAN=null; // {until, mood:'win'|'lose'}
function bizSonuc(sk,rakId,tur,sensiz,ts,P,gols){ var F=FB(), S=F.istat, w=sk[0]>sk[1], d=sk[0]===sk[1], rak=takimAd(rakId); S.mac++; if(w) S.g++; else if(d) S.b++; else S.m++;
  var benGol=(gols||[]).filter(function(g){ return g.kim==='Sen'; }).length; S.gol+=benGol;
  F.kadro.forEach(function(p){ var dm=w?ri(4,9):d?ri(-1,3):-ri(4,9); if(p.kis==='hirsli') dm*=1.5; if(p.kis==='neseli') dm+=2; p.moral=cl(Math.round(p.moral+dm),5,100); p.sad=cl(p.sad+(w?2:d?0:-1),0,100); p.mac++; });
  (gols||[]).forEach(function(g){ var p=F.kadro.filter(function(q){ return q.ad.split(' ')[0]===g.kim; })[0]; if(p) p.gol++; });
  var pr=tur==='kupa'?(w?600:d?250:100):(w?300:d?120:40); if(sensiz) pr=Math.round(pr*0.5); if(!sensiz) addMoney(pr,pl.x,pl.y-30); else money+=pr;
  if(G.rep2) rep2('mahalle',w?3:d?1:-1,'Mahalle takımı '+(w?'kazandı':d?'berabere':'kaybetti'));
  F.fans=cl((F.fans||0)+(w?6:d?1:-4)+benGol*3,0,1000); FAN={until:NOW()+6*3600e3,mood:w?'win':d?'draw':'lose',rak:rak,benGol:benGol};
  var sks=F.takim.ad+' '+sk[0]+'-'+sk[1]+' '+rak, baslik=(tur==='kupa'?'Tepeler Kupası: ':'Mahalle Ligi: ')+sks;
  if(G.haber) haber(baslik,(sensiz?'Takım kaptansız sahaya çıktı. ':'')+(w?pk(['Halı sahada bayram havası.','Mahalle kahvesinde çaylar takımdan.','Taraftar sabaha kadar tezahürat yaptı.']):d?pk(['Puanlar paylaşıldı.','Hakem kararları tartışıldı.']):pk(['Soyunma odasında sessizlik.','Taraftar "yönetim istifa" diye bağırdı, yönetim sensin.']))+(benGol?' Kaptan '+benGol+' gol attı.':''),'Spor',{key:'mac'+(ts||NOW())});
  if(G.civilPost){ var who='@'+pk(['halisaha_gunluk','mahalle_tribun','yeditepe_spor','cinaralti_haber']); civilPost(who,w?pk([F.takim.ad+' bu akşam şov yaptı! '+sks+' ⚽🔥','Halı sahada efsane gece: '+sks]):d?sks+'. Hakem yine hakemliğini yaptı 🙄':pk([sks+'. Bu takım böyle gitmez.','Kaptan nerede? '+sks]),{good:w,likes:ri(20,90)+F.fans}); }
  if(G.olayYaz) olayYaz('futbol',baslik+(sensiz?' (sen yokken)':''),{big:w&&tur==='kupa'});
  if(G.defterYaz) defterYaz('futbol',baslik);
  dirty(); }

// ================= rezervasyon =================
function fiyat(h){ return h>=18||h<1?450:h>=1&&h<9?350:300; }
function slotlar(){ var F=FB(), now=NOW(), out=[], h0=ist(now).h, d0=dayStart(now); for(var k=1;k<=14;k++){ var hh=h0+k, ts=at(d0,hh,0), n=ist(ts); if(n.h>=2&&n.h<9) continue; var dolu=(hs('rz'+ts)%100)<38; var benim=F.rez.some(function(r){ return r.ts===ts; }); var mac=null; var bm=bizimMacAt(ts); out.push({ts:ts,h:n.h,p:fiyat(n.h),dolu:dolu&&!benim,benim:benim,kim:pk2(ts),mac:bm}); } return out; }
function pk2(ts){ var L=['Kartallar','Esnaf takımı','Muhasebeciler','Lise mezunları','Taksiciler','Belediye işçileri','Kuzenler']; return L[hs('kim'+ts)%L.length]; }
function bizimMacAt(ts){ var F=FB(), m=null; [F.lig&&F.lig.rounds,F.kupa&&F.kupa.tur].forEach(function(L){ (L||[]).forEach(function(R){ if(Math.abs(R.ts-ts)<60*60000&&R.pairs.some(function(P){ return !P.sk&&(P.h==='biz'||P.a==='biz'); })) m=R; }); }); return m; }
function rezYap(s){ var F=FB(); if(s.dolu||s.benim) return; if(money<s.p){ if(G.PHX) PHX.pmsg('Para yetmiyor: '+money$(s.p)); return; } money-=s.p; F.rez.push({ts:s.ts,p:s.p}); dirty();
  if(G.ajandaEkle) ajandaEkle({id:'rz'+s.ts,t:'⚽ Halı saha: '+hhmm(s.ts)+'–'+hhmm(s.ts+3600e3),d:'Yeditepe Halı Saha · '+money$(s.p)+' ödendi',when:s.ts,x:DOORXY().x,y:DOORXY().y});
  if(G.smsGel) smsGel('Cemil Abi (Halı Saha)',gunAd(s.ts)+' '+hhmm(s.ts)+' saha senin kardeşim. Toplar şişik, file yeni, duş sıcak... Sıcak sayılır. Geç kalma, arkadan Kartallar var.');
  if(G.PHX) PHX.pmsg('Rezervasyon tamam: '+gunAd(s.ts)+' '+hhmm(s.ts)); }
function aktifRez(){ var F=FB(), now=NOW(); for(var i=0;i<F.rez.length;i++){ var r=F.rez[i]; if(now>=r.ts-10*60000&&now<r.ts+3600e3) return r; } return null; }
function rezTemizle(){ var F=FB(), now=NOW(); F.rez=F.rez.filter(function(r){ if(now>=r.ts+3600e3){ if(!r.used&&G.smsGel) smsGel('Cemil Abi (Halı Saha)','Saha bir saat boş kaldı kardeşim, ışıkları boşuna yaktık. Para iade yok ama çayını unutmadım.'); return false; } return true; }); }

// ================= takım kur =================
function takimKurMenu(){ var dis=G.districtAt?districtAt(pl.x,pl.y):'Mahalle'; var kok=dis.split(' ')[0]; var adlar=[kok+' Gençlik',kok+' Spor',kok+' Gücü','Yeditepe Yıldızları','Çay Ocağı FK','Kuzenler Birliği','Simit Spor','Sokak Kurtları'];
  openMenu({title:'Takım kur — adını seç',sub:'Cemil Abi: "Ad önemli kardeşim, formaya basılacak."',col:'#2e8b3a',items:adlar.map(function(a){ return {t:a,closeAfter:true,fn:function(){ setTimeout(function(){ renkMenu(a); },0); }}; }).concat([{t:'Kendi adımı yazacağım',d:'Klavye açılır',closeAfter:true,fn:function(){ setTimeout(function(){ var a=null; try{ a=window.prompt('Takımın adı (en fazla 22 harf):',kok+' Spor'); }catch(e){} a=(a||'').replace(/[<>]/g,'').trim().slice(0,22); if(a) renkMenu(a); else takimKurMenu(); },0); }}])}); }
function renkMenu(ad){ openMenu({title:ad+' — forma renkleri',sub:'Mahalle terzisi Nuri dikecek. "Renk solarsa garanti yok."',col:'#2e8b3a',items:RENK.map(function(r){ return {t:r[0],d:'■ '+r[0],closeAfter:true,fn:function(){ takimKur(ad,r); }}; })}); }
function takimKur(ad,r){ var F=FB(); var dis=G.districtAt?districtAt(pl.x,pl.y):'Merkez Mahallesi'; F.takim={ad:ad,r1:r[1],r2:r[2],renk:r[0],kur:NOW()}; F.kadro=[];
  [['K','sadik'],['D'],['D'],['O','neseli'],['O'],['F','hirsli']].forEach(function(q){ F.kadro.push(genOyuncu({poz:q[0],kis:q[1],mah:dis,base:ri(40,58),sad:ri(55,80)})); });
  yeniLig(); kupaKur(); dirty(); sfxOk(); toast('⚽ '+ad+' kuruldu! Kadroda mahalleden 6 oyuncu var. İlk lig maçı '+gunAd(F.lig.rounds[0].ts).toLowerCase()+' 21:00.',4.2);
  if(G.haber) haber('Mahalleye yeni takım: '+ad,'Forma: '+r[0]+'. Kaptan sensin. Sponsor: yok. Hedef: şampiyonluk, olmazsa iyi eğlenmek.','Spor',{key:'kur'+F.takim.kur});
  if(G.civilPost) civilPost('@mahalle_tribun',ad+' diye bir takım kurulmuş, forması '+r[0].toLowerCase()+'. İlk maçta görürüz 😏',{likes:ri(10,60)}); if(G.olayYaz) olayYaz('futbol',ad+' kuruldu'); }
function sfxOk(){ if(G.sfx) sfx('ok'); }

// ================= kadro yönetimi =================
function oyuncuSatir(p){ return (p.lakap?'"'+p.lakap+'" ':'')+p.ad+' · '+p.poz+' · '+yildiz(genel(p)); }
function kadroMenu(){ var F=FB(); openMenu({title:F.takim.ad+' — kadro',sub:'Güç '+takimGuc()+' · Moral ort. '+Math.round(F.kadro.reduce(function(s,p){ return s+p.moral; },0)/Math.max(1,F.kadro.length))+' · Haftalık ücret '+money$(F.kadro.reduce(function(s,p){ return s+p.ucret; },0)),col:F.takim.r1,items:F.kadro.map(function(p){ return {t:oyuncuSatir(p),d:KIS[p.kis].n+' · moral '+p.moral+' · sadakat '+p.sad+' · '+money$(p.ucret)+'/hafta · '+p.gol+' gol',fn:function(){ setTimeout(function(){ oyuncuMenu(p); },0); },closeAfter:true}; }).concat([{t:'Sen (kaptan)',d:'Şut becerin %'+Math.round(F.sut*100)+' · antrenmanla artar · '+F.istat.gol+' gol'}])}); }
function oyuncuMenu(p){ var F=FB(); openMenu({title:oyuncuSatir(p),sub:KIS[p.kis].n+': '+KIS[p.kis].d,col:F.takim.r1,items:[
  {t:'Hız '+p.hiz+' · Şut '+p.sut+' · Pas '+p.pas+' · Def '+p.def+' · Kale '+p.kal,d:p.yas+' yaşında · '+p.mah+' · '+p.mac+' maç, '+p.gol+' gol'},
  {t:'Çay ısmarla, gönlünü al (₺30)',d:'Moral +8',closeAfter:true,fn:function(){ if(money<30){ toast('Para yetmiyor.',2); return; } money-=30; p.moral=cl(p.moral+8,0,100); dirty(); toast(p.ad.split(' ')[0]+': "Sağ ol kaptan, sahada ödeyeceğim."',2.6); }},
  {t:'Zam yap (+₺20/hafta)',d:'Sadakat +12, moral +5',closeAfter:true,fn:function(){ p.ucret+=20; p.sad=cl(p.sad+12,0,100); p.moral=cl(p.moral+5,0,100); dirty(); toast(p.ad.split(' ')[0]+' çok sevindi.',2); }},
  {t:'Takımdan çıkar',d:'Mahallede biraz konuşulur',closeAfter:true,fn:function(){ F.kadro=F.kadro.filter(function(q){ return q!==p; }); dirty(); if(G.rep2) rep2('mahalle',-1,p.ad+' takımdan çıkarıldı'); toast(p.ad+' takımdan ayrıldı. "Kapı arkamdan çarpmasın."',2.8); }}]}); }

// ================= transfer: şehirde keşif + pazarlık + rakipler =================
var SC=null; // dünyadaki keşif sahnesi {p (ped), P (oyuncu verisi), ball:{x,y,z,vz}, t, seen, rakip, deadline}
function sahneKur(){ if(SC||!FB().takim||G.__inInterior||pl.veh) return; var pt=null; for(var k=0;k<20&&!pt;k++){ var q=G.randomSidewalkPoint?randomSidewalkPoint(pl.x,pl.y,260,520):null; if(q&&!(G.PX&&PX.isOn&&isoOn(q.x,q.y))) pt=q; } if(!pt) return;
  var P=genOyuncu({base:ri(52,78),mah:G.districtAt?districtAt(pt.x,pt.y):''}); var p=makePed(pt.x,pt.y,false); p.state='talk'; p.talkT=999; p.ev=true; p.keep=true; p.col=pk(['#c0392b','#2980b9','#f4c430','#2e8b3a','#eeeeee']); p._fb=1; p._plk=null;
  SC={p:p,P:P,b:{x:pt.x+6,y:pt.y,z:0,vz:0},t:0,seen:0,rakip:pk(RAKIP).id,deadline:NOW()+rr(25,50)*60000,hint:false}; }
function isoOn(x,y){ var u=PX.ax(x,y), v=PX.ay(x,y), K2=PX.K||2; return u>-20&&u<W/K2+20&&v>-20&&v<H/K2+40; }
function sahneUpd(dt){ var S=SC; if(!S) return; var p=S.p; if(!p||p.state==='dead'||peds.indexOf(p)<0||dist(p.x,p.y,pl.x,pl.y)>1600){ sahneBitir(); return; }
  S.t+=dt; var B=S.b; B.vz-=520*dt; B.z+=B.vz*dt; if(B.z<=0){ B.z=0; B.vz=rr(150,230); if(Math.random()<0.15&&dist(p.x,p.y,pl.x,pl.y)<500) p.say=pk(['Kırk bir, kırk iki...','Topu yere düşürmeden yüz!','Abi bak topuk!','Messi de böyle başladı.']), p.sayT=2; }
  B.x=p.x+Math.sin(S.t*2.3)*5; B.y=p.y+3; p.a=Math.PI/2; p.ph=(p.ph||0)+dt*6;
  if(dist(p.x,p.y,pl.x,pl.y)<200&&!S.hint){ S.hint=true; toast('⚽ Sokakta top sektiren biri var. Yanına git: "İzle" ya da "Teklif yap".',3); }
  if(dist(p.x,p.y,pl.x,pl.y)<140&&!pl.veh) S.seen=Math.min(1,S.seen+dt/6); }
function sahneBitir(){ if(SC&&SC.p){ SC.p.ev=false; SC.p.keep=false; SC.p.state='walk'; SC.p._fb=0; } SC=null; }
interactProviders.push(function(){ var S=SC; if(!S||pl.veh||G.__inInterior) return null; var p=S.p; if(dist(pl.x,pl.y,p.x,p.y)>55) return null;
  return {label:'Futbolcu: '+(S.seen>=1?'Teklif yap':'İzle / Teklif'),pri:5,x:p.x,y:p.y,fn:function(){ izleMenu(S); }}; });
function izleMenu(S){ var P=S.P, F=FB(), sn=S.seen>=1; var items=[];
  items.push({t:sn?('Hız '+P.hiz+' · Şut '+P.sut+' · Pas '+P.pas+' · Def '+P.def+' · Kale '+P.kal):'İstatistikler: biraz daha izlemelisin',d:sn?(P.poz+' · '+KIS[P.kis].n+' · '+P.yas+' yaş · genel '+yildiz(genel(P))):'Yanında dur, birkaç saniye izle (%'+Math.round(S.seen*100)+')'});
  items.push({t:'Konuş: "Hangi takımdasın?"',closeAfter:true,fn:function(){ S.p.say=pk(['Takımım yok abi, sokakta oynuyorum.',takimAd(S.rakip)+' çağırdı ama düşünüyorum.','Annem "önce okul" diyor.']); S.p.sayT=3; }});
  if(F.takim){ if(F.kadro.length>=10) items.push({t:'Kadro dolu (10)',d:'Önce birini çıkar'}); else items.push({t:'Teklif yap',d:sn?'İstediği: ~'+money$(P.ucret)+'/hafta':'İstatistikleri görmeden teklif = kumar',closeAfter:true,fn:function(){ setTimeout(function(){ teklifMenu(S); },0); }}); }
  openMenu({title:'Sokak futbolcusu: '+P.ad,sub:'"Top benimle konuşur abi."',col:'#2e8b3a',items:items}); }
function kabulOlasi(P,ucret,soz){ var F=FB(); var r=ucret/Math.max(10,P.ucret), base=-0.35+r*0.65+(F.fans||0)/400+(F.istat.g-F.istat.m)*0.02; if(soz==='kaptan') base+=P.kis==='gosterisci'?0.25:0.1; if(soz==='forma') base+=0.12; if(P.kis==='gosterisci') base-=0.1; if(P.kis==='sadik'&&P.mah===(G.districtAt?districtAt(pl.x,pl.y):'')) base+=0.15; return cl(base,0.02,0.97); }
function teklifMenu(S){ var P=S.P, items=[]; [[0.7,'Düşük'],[1,'İstediği kadar'],[1.35,'Cömert']].forEach(function(o){ var u=Math.round(P.ucret*o[0]/5)*5; [['','—'],['forma','"Forman hazır, ilk 6\'dasın"'],['kaptan','"Kaptan yardımcısı olacaksın"']].forEach(function(sz){ if(o[0]<1&&sz[0]==='kaptan') return; var pr=kabulOlasi(P,u,sz[0]); items.push({t:o[1]+': '+money$(u)+'/hafta'+(sz[0]?' + söz':''),d:(sz[0]?sz[1]+' · ':'')+'Kabul ihtimali ~%'+Math.round(pr*100),closeAfter:true,fn:function(){ pazarlik(S,u,sz[0],pr); }}); }); });
  openMenu({title:'Teklif: '+P.ad,sub:'Rakip '+takimAd(S.rakip)+' de onu izliyor. Acele et.',col:'#2e8b3a',items:items}); }
function pazarlik(S,u,soz,pr){ var P=S.P, F=FB(); if(Math.random()<pr){ P.ucret=u; P.soz=soz||null; P.sad=cl(P.sad+(soz?10:0),0,100); P.from='transfer'; F.kadro.push(P); S.p.say='Anlaştık kaptan! Forma bende!'; S.p.sayT=3; sfxOk(); toast('✍ '+P.ad+' '+F.takim.ad+' ile anlaştı! ('+money$(u)+'/hafta)',3.2); if(G.haber) haber('Transfer: '+P.ad+' '+F.takim.ad+'\'da','Sokaktan gelen yıldız adayı, '+takimAd(S.rakip)+'\'ın da gözdesiydi.','Spor',{push:false}); if(G.olayYaz) olayYaz('futbol','Transfer: '+P.ad+' takıma katıldı'); dirty(); setTimeout(sahneBitir,2500); }
  else { S.tries=(S.tries||0)+1; S.p.say=pk(['Az abi bu, annemin harçlığı bundan fazla.','Bir düşüneyim...','Kartallar daha fazla veriyor duydum.']); S.p.sayT=3; if(S.tries>=2){ S.deadline=Math.min(S.deadline,NOW()+5*60000); toast(P.ad+' kararsız. Rakip '+takimAd(S.rakip)+' kapıda!',2.6); } } }
function rakipKapar(){ var S=SC; if(!S||NOW()<S.deadline) return; var nm=S.P.ad, rk=takimAd(S.rakip); var F=FB(); F.rgBoost=F.rgBoost||{}; F.rgBoost[S.rakip]=Math.min(10,(F.rgBoost[S.rakip]||0)+2);
  if(G.smsGel) smsGel('Cemil Abi (Halı Saha)',rk+' senin gözüne kestirdiğin '+nm+'\'i kaptı kardeşim. Bu işler hızlı döner.'); if(G.haber) haber('Transfer: '+nm+' '+rk+'\'a imza attı','Sokak futbolunun yükselen ismi rakibe gitti.','Spor',{push:false}); sahneBitir(); }
// sadakat/moral: mutsuz oyuncuya rakip teklifi
function kacirmaKontrol(){ var F=FB(); if(!F.takim||F.teklif) return; var adaylar=F.kadro.filter(function(p){ return p.moral<38||p.sad<28; }); if(!adaylar.length||Math.random()>0.35) return; var p=pk(adaylar); if(p.kis==='sadik'&&Math.random()<0.7) return; var rk=pk(RAKIP);
  F.teklif={id:p.id,rk:rk.id,ts:NOW()}; if(G.smsGel) smsGel(p.ad.split(' ')[0]+' ('+F.takim.ad+')','Kaptan, '+rk.ad+' bana teklif yaptı. Burada mutlu değilim açıkçası. Ne dersin?',{acts:[{t:'Zam yap (+₺30)',fn:function(){ p.ucret+=30; p.sad=cl(p.sad+20,0,100); p.moral=cl(p.moral+15,0,100); FB().teklif=null; dirty(); toast(p.ad+' kaldı!',2.4); }},{t:'Gönlünü al (₺60 yemek)',fn:function(){ if(money>=60){ money-=60; if(Math.random()<0.6+p.sad/200){ p.moral=cl(p.moral+12,0,100); p.sad=cl(p.sad+10,0,100); toast(p.ad+': "Tamam kaptan, kalıyorum."',2.4); } else gitti(p,rk); } FB().teklif=null; dirty(); }},{t:'Bırak gitsin',fn:function(){ gitti(p,rk); FB().teklif=null; dirty(); }}]}); dirty(); }
function gitti(p,rk){ var F=FB(); F.kadro=F.kadro.filter(function(q){ return q!==p; }); F.rgBoost=F.rgBoost||{}; F.rgBoost[rk.id]=Math.min(10,(F.rgBoost[rk.id]||0)+2); toast(p.ad+' '+rk.ad+'\'a gitti.',2.6); if(G.haber) haber('Transfer: '+p.ad+' '+rk.ad+'\'a geçti','"Orada daha çok oynayacağım" dedi.','Spor',{push:false}); if(G.olayYaz) olayYaz('futbol',p.ad+' takımdan ayrıldı ('+rk.ad+')'); dirty(); }
// haftalık ücretler (pazartesi)
function ucretIsle(){ var F=FB(); if(!F.takim) return; var wk=Math.floor((dayStart(NOW())+3*3600e3-4*86400e3)/(7*86400e3)); if(!F.ucretT){ F.ucretT=wk; return; } if(wk<=F.ucretT) return; F.ucretT=wk; var top=F.kadro.reduce(function(s,p){ return s+p.ucret; },0); if(!top) return;
  if(money>=top){ money-=top; toast('⚽ Haftalık oyuncu ücretleri ödendi: −'+money$(top),3); } else { F.kadro.forEach(function(p){ p.moral=cl(p.moral-15,0,100); p.sad=cl(p.sad-10,0,100); }); toast('⚽ Ücretleri ödeyemedin! Oyuncuların morali bozuk.',3.4); if(G.smsGel) smsGel('Takım WhatsApp grubu','Kaptan bu hafta para yok mu? 😐 — '+F.kadro.length+' kişi okudu'); } dirty(); }

// ================= HALI SAHA iç mekânı =================
var WH0=74;
function th(){ var ICP=G.ICP; return {wall:'#1b2340',wall2:'#2a3a2a',pat:'concrete',wains:0,floor:'#37903f',fpat:'concrete',gloss:0,
  amb:'#f0eee6',ambFn:function(){ var h=ist().h; return h>=7&&h<17?'#f2f0e8':h>=17&&h<19?'#e0c4b0':'#6a76a8'; },
  floorFx:function(ax,ex,S,T){ var X=ICP.X, Y=ICP.Y, R=ICP.R, nt=ist().h>=19||ist().h<7, i, j;
    // gökyüzü + apartmanlar + tel çit (duvar bölgesi)
    var RW=X(S.w); R(ax,0,0,RW,WH0,nt?'#0e1430':'#8ec9ee'); for(i=0;i<RW;i+=16){ var bh=18+((i*37)%30); R(ax,i,WH0-bh-8,15,bh+8,nt?'#1c2140':'#a3aebb'); for(j=WH0-bh-4;j<WH0-10;j+=5) for(var q=i+2;q<i+13;q+=4) if(((q*7+j*13)%5)<2) R(ax,q,j,2,2,nt?'#ffd27a':'#d8e8f2'); if(nt&&((i*13)%5)<2) R(ex,i+3,WH0-bh-2,2,2,'#ffd27a'); }
    R(ax,0,WH0-26,RW,26,'rgba(30,50,40,.35)'); for(i=0;i<RW;i+=3) R(ax,i,WH0-30,1,30,'rgba(210,220,210,.4)'); for(j=WH0-30;j<WH0;j+=4) R(ax,0,j,RW,1,'rgba(210,220,210,.22)'); for(i=0;i<RW;i+=40) R(ax,i,WH0-34,2,34,'#6a747a'); R(ax,0,WH0-34,RW,2,'#8a949a');
    ICP.neonTxt(ax,ex,'YEDİTEPE HALI SAHA',RW/2,8,'#7ad66a',1,true);
    // çim şeritleri + çizgiler
    var y0=Y(0), y1=Y(S.h); for(i=0;i<S.w;i+=75) R(ax,X(i),y0,X(i+75)-X(i),y1-y0,(i/75)%2?'#3c9844':'#35903e');
    for(i=0;i<RW;i+=2) for(j=y0;j<y1;j+=2){ var nz=Math.sin(i*12.9+j*78.2)*43758.5; nz-=Math.floor(nz); if(nz<0.05) R(ax,i,j,1,1,'#2d7a35'); }
    var L='#eef4ee', x0=X(60), x1=X(S.w-60), ya=Y(40), yb=Y(S.h-30); R(ax,x0,ya,x1-x0,1,L); R(ax,x0,yb,x1-x0,1,L); R(ax,x0,ya,1,yb-ya,L); R(ax,x1,ya,1,yb-ya,L); R(ax,X(S.w/2),ya,1,yb-ya,L);
    var cx=X(S.w/2), cy=Y((40+S.h-30)/2); for(i=0;i<40;i++){ var a=i/40*Math.PI*2; R(ax,cx+Math.cos(a)*X(60),cy+Math.sin(a)*(Y(60)-Y(0)),1,1,L); } R(ax,cx-1,cy,3,1,L);
    [[60,1],[S.w-60,-1]].forEach(function(g){ var bx0=X(g[0]), bx1=X(g[0]+g[1]*120), by0=Y(110), by1=Y(S.h-100); R(ax,Math.min(bx0,bx1),by0,Math.abs(bx1-bx0),1,L); R(ax,Math.min(bx0,bx1),by1,Math.abs(bx1-bx0),1,L); R(ax,bx1,by0,1,by1-by0,L); R(ax,X(g[0]+g[1]*85),cy,2,1,L); });
    if(nt){ [60,S.w-60].forEach(function(px){ ICP.glow(ex,X(px),Y(S.h/2),X(260),'#fff6d8',0.35); }); ICP.glow(ex,X(S.w/2),Y(S.h/2),X(300),'#fff6d8',0.25); } },
  fg:function(ax,ex,S,T){ var X=ICP.X, R=ICP.R, nt=ist().h>=19||ist().h<7; [20,S.w-20].forEach(function(px){ var u=X(px); R(ax,u-1,0,3,WH0+6,'#4a505a'); R(ax,u-8,0,17,6,'#1d2128'); for(var k=0;k<4;k++){ R(ax,u-7+k*4,1,3,4,nt?'#fffbe0':'#b8bcc0'); if(nt) R(ex,u-7+k*4,1,3,4,'#fffbe0'); } if(nt) ICP.glow(ex,u,4,40,'#fff6d0',0.6); }); },
  items:[{k:'fbkale',x:44,y:150,d:110,side:1},{k:'fbkale',x:856,y:150,d:110,side:-1},{k:'bench',x:300,y:396,w:120,d:16,col:'#5a7a9a'},{k:'fbkiosk',x:40,y:350,w:90,d:40},{k:'fbtop',x:0,y:0,d:0,dyn:true}]}; }
function regIK(){ var ICP=G.ICP; if(!ICP||!ICP.IK||ICP.IK.fbkale) return; var X=ICP.X, Y=ICP.Y, R=ICP.R, sh=ICP.sh;
  ICP.IK.fbkale=function(c,e,o){ var u=X(o.x), yb=Y(o.y), yf=Y(o.y+o.d), h=Math.round(X(70)), back=Math.round(X(30))*o.side*-1, i;
    // file (arka) + yan file
    for(i=yb;i<=yf;i+=2){ R(c,u+back,i-h+4,1,h-4,'rgba(230,236,240,.35)'); } for(i=0;i<h;i+=3){ R(c,Math.min(u,u+back),yb-h+i,Math.abs(back),1,'rgba(230,236,240,.3)'); R(c,Math.min(u,u+back),yf-h+i,Math.abs(back),1,'rgba(230,236,240,.3)'); }
    for(i=yb;i<=yf;i+=3) R(c,u+back,i-h+3,1,1,'rgba(240,244,248,.6)');
    R(c,u-1,yb-h,3,h,'#f8f8f8'); R(c,u-1,yf-h,3,h+1,'#ffffff'); R(c,u-1,yb-h,2,yf-yb,'#f0f0f0'); for(i=yb;i<yf;i++) R(c,u-1,i-h,3,1,'#f8f8f8'); R(c,u+1,yf-h,1,h,'#b8c0c8'); };
  ICP.IK.fbkiosk=function(c,e,o){ var b=ICP.box3(c,o.x,o.y,o.w,o.d,16,'#8a6a3a','#6a4a24'); R(c,b.x0+2,b.yf+3,b.x1-b.x0-4,6,'#f3e6c8'); ICP.txt(c,'ÇAY',b.x0+3,b.yf+4,'#8a3a1a',1); R(c,b.x1-6,b.yt-4,3,4,'#e8e0d0'); R(c,b.x1-6,b.yt-3,3,2,'#b8401a'); };
  ICP.IK.fbtop=function(c,e,o){ var S=o.S; if(!S||!S.ball) return; var B=S.ball, u=X(B.x), v=Y(B.y), z=Math.round(B.z||0); R(c,u-2,v,4,1,'rgba(0,0,0,.3)'); R(c,u-2,v-3-z,4,4,'#111'); R(c,u-1,v-3-z,2,3,'#f8f8f8'); R(c,u-2,v-2-z,4,1,'#f8f8f8'); R(c,u,v-2-z,1,1,'#1a1a1a'); }; }
function DOORXY(){ var D=DEFS.halisaha&&DEFS.halisaha.door; return D?{x:D.x,y:D.y}:{x:pl.x,y:pl.y}; }
DEFS.halisaha={id:'halisaha',name:'Yeditepe Halı Saha',icon:'⚽',col:'#2e8b3a',glow:'rgba(120,230,120,1)',music:null,
  isOpen:function(){ var h=(G.realClockOn&&realClockOn())?ist().h:Math.floor(gameHour()); return !(h>=2&&h<9); } /* oyun saati gerçek değilse oyun saatine göre */, doorLabel:function(){ return this.isOpen()?'Yeditepe Halı Saha':'Halı Saha (09:00)'; },
  doorTry:function(){ if(!this.isOpen()){ toast('Halı saha kapalı. Açılış 09:00.',2.6); return; } I.enterInterior('halisaha'); },
  build:function(){ regIK(); var S={w:900,h:430,pad:16,npcs:[],solids:[],acts:[],zoom:1,spawn:{x:120,y:400},pxZoom:function(){ return G.isTouch?1.6:1; },pxOver:(G.isTouch?0.3:0)}; S.exit={x:80,y:S.h-18,label:'Dışarı çık',fn:function(){ I.exitInterior(); }}; S.px=th();
    S.px.items=S.px.items.map(function(it){ var o={}; for(var k in it) o[k]=it[k]; if(o.k==='fbtop'){ o.S=S; o.cond=function(){ return true; }; } return o; });
    S.solids.push({x:20,y:150,w:30,h:110},{x:850,y:150,w:30,h:110},{x:40,y:330,w:90,h:40});
    S.ball={x:450,y:235,z:0,vx:0,vy:0,vz:0};
    S.cemil=I.mkNpc({x:85,y:345,face:Math.PI/2,col:'#5a4a3a',pants:'#2a2a30',style:'kasket',staff:true,sit:false}); S.npcs.push(S.cemil);
    var F=FB(), r=aktifRez(), mac=bizimMac();
    var takim=(r||mac)&&F.takim; var c1=takim?F.takim.r1:pk(['#c0392b','#2980b9','#f4c430']), c2=takim?F.takim.r2:'#f4f4f4', o1=mac?RV(mac.P.h==='biz'?mac.P.a:mac.P.h):null;
    S.oyuncular=[]; for(var i=0;i<10;i++){ var side=i<5?0:1, col=side?(o1?o1.r1:pk(['#151515','#6a3fa0','#e67e22'])):c1, pc=side?(o1?o1.r2:'#2a2a30'):c2; var n=I.mkNpc({x:side?rr(470,820):rr(90,430),y:rr(80,380),col:col,pants:pc,sit:false,walkSp:rr(70,110)}); n.side=side; n.fbi=i; if(!side&&takim&&F.kadro[i]) n.adi=F.kadro[i].ad.split(' ')[0]; S.npcs.push(n); S.oyuncular.push(n); }
    S.acts.push({label:function(){ return 'Cemil Abi (saha sahibi)'; },x:85,y:372,r:46,pri:5,fn:function(){ cemilMenu(S); }});
    S.acts.push({label:function(){ return aktifRez()?'Antrenman: penaltı / serbest vuruş':'Tek penaltı at (₺20, iddialı)'; },at:function(){ return {x:S.ball.x,y:S.ball.y}; },r:46,pri:4,fn:function(){ antrenmanMenu(S); }});
    S.update=function(dt){ sahaUpd(S,dt); }; S.hud=function(){ liveHud(S); }; S.sub=function(){ var r2=aktifRez(), m2=bizimMac(); return m2?('Maç günü: '+takimAd(m2.P.h)+' – '+takimAd(m2.P.a)):r2?('Saha senin: '+hhmm(r2.ts)+'–'+hhmm(r2.ts+3600e3)):(ist().h>=19||ist().h<7?'Projektörler yanık · gece ₺450/saat':'Gündüz ₺300/saat · rezervasyon telefondan'); };
    if(r){ r.used=true; dirty(); setTimeout(function(){ toast('⚽ Saha senin: '+hhmm(r.ts)+'–'+hhmm(r.ts+3600e3)+'. Cemil Abi\'yle konuş ya da topun başına geç.',3.4); },700); }
    else if(mac) setTimeout(function(){ toast('⚽ Maç günü! Cemil Abi\'yle konuş: maça başla.',3.2); },700);
    return S; }};
function sahaUpd(S,dt){ if(S.live){ liveUpd(S,dt); return; } var B=S.ball; if(S._items&&!S._topIt){ S._topIt=S._items.filter(function(it){ return it.k==='fbtop'; })[0]; } if(S._topIt){ S._topIt.x=B.x; S._topIt.y=B.y; } // NPC'ler topun peşinde, top sekiyor
  B.x+=B.vx*dt; B.y+=B.vy*dt; B.vx*=Math.pow(0.45,dt); B.vy*=Math.pow(0.45,dt); B.vz-=500*dt; B.z+=B.vz*dt; if(B.z<0){ B.z=0; B.vz=Math.abs(B.vz)*0.35; if(B.vz<20) B.vz=0; }
  if(B.x<70||B.x>830){ B.vx*=-0.8; B.x=cl(B.x,70,830); } if(B.y<50||B.y>395){ B.vy*=-0.8; B.y=cl(B.y,50,395); }
  var P=IN.INT&&IN.INT.p; if(P) plTop(S,B,P,dt,false);
  S.oyuncular.forEach(function(n){ n._t=(n._t||0)-dt; if(n._t<=0){ n._t=rr(0.6,1.6); var tx=B.x+rr(-90,90)+(n.side?60:-60), ty=B.y+rr(-70,70); if(n.fbi===0||n.fbi===5){ tx=n.fbi?820:80; ty=cl(B.y,160,260); } I.npcGo(n,cl(tx,70,830),cl(ty,50,395),n.walkSp||90); }
    if(dist(n.x,n.y,B.x,B.y)<12&&Math.hypot(B.vx,B.vy)<90){ var gx=n.side?60:840, a2=Math.atan2(235+rr(-60,60)-n.y,gx-n.x)+rr(-0.6,0.6); var pw=rr(150,300); B.vx=Math.cos(a2)*pw; B.vy=Math.sin(a2)*pw; B.vz=rr(0,140); if(G.fbSes&&Math.random()<0.5) fbSes.kick(); if(!n.say&&Math.random()<0.12) I.npcSay(n,pk(['Pas ver pas!','Benim benim!','Ofsayt yok halı sahada!','Kaleci çıkma!','Gol gol gol!','Hakem nerde?']),1.8); } });
  if(Math.random()<dt*0.04&&!S.cemil.say) I.npcSay(S.cemil,pk(['Çaylar geldi, Allah ne verdiyse.','Topu çite atan çay ısmarlar!','Duşlar sıcak... Sıcak sayılır.','Kartallar bir sonraki saati tuttu, uzatmayın.']),3); }

/* ============ CANLI MAÇ (oynanabilir 5'e 5) ============
   Sen + 4 arkadaş (sol takım, sağ kaleye hücum) — 5 rakip (sol kaleye). Topa yaklaşınca sürersin; Vur = şut/pas (baktığın yöne, kaleye yakınsa hedefe yardım).
   Kaleler: x<70 ve x>830, ağız y 168..252 (kale direkleri arası), top yerden ≤24 yükseklikte. Süre 180 sn = 40 dk. */
var GM={y0:168,y1:252};
function canliMac(S){ var F=FB(), rk=pk(RAKIP), P=IN.INT.p;
  S.live={sk:[0,0],t:0,dur:180,ph:'santra',w:1.6,biz:F.takim?F.takim.ad:'Mahalle Karması',rak:rk.ad,lastAtk:false,kickCd:0,poss:null,msg:'',msgT:0};
  S.oyuncular.forEach(function(n){ n.say=null; }); liveReset(S,0); P.x=410; P.y=235; P.a=0;
  toast('Hakem düdüğü çaldı! Sağdaki kaleye hücum et. Vur = şut / pas',3.2); if(G.fbSes) fbSes.whistle(1); }
function liveReset(S,kickoffSide){ var B=S.ball, P=IN.INT.p; B.x=450; B.y=235; B.z=0; B.vx=B.vy=B.vz=0;
  var f0=[[90,210],[300,140],[300,330],[380,235],[250,235]], f1=[[810,210],[600,140],[600,330],[520,235],[650,235]];
  S.oyuncular.forEach(function(n){ var q=(n.side?f1:f0)[n.fbi%5]; n.x=q[0]; n.y=q[1]; n.going=false; n.hx=q[0]; n.hy=q[1]; });
  if(kickoffSide===0){ P.x=430; P.y=235; } else { P.x=380; P.y=250; } }
function liveMsg(S,m,t){ S.live.msg=m; S.live.msgT=t||2; }
function liveUpd(S,dt){ var L=S.live, B=S.ball, P=IN.INT.p, c=G.getCtl();
  if(S._items&&!S._topIt){ S._topIt=S._items.filter(function(it){ return it.k==='fbtop'; })[0]; } if(S._topIt){ S._topIt.x=B.x; S._topIt.y=B.y; }
  if(L.msgT>0) L.msgT-=dt; pl.atk=Math.max(pl.atk,0.06); /* maçta yumruk yok: Vur = şut */
  if(L.ph==='santra'||L.ph==='gol'){ L.w-=dt; if(L.w<=0){ if(L.ph==='gol') liveReset(S,L.kick); L.ph='oyun'; if(G.fbSes) fbSes.whistle(1); } if(L.ph==='gol') ballPhys(S,B,dt,true); return; }
  if(L.ph==='bitti'){ L.w-=dt; if(L.w<=0){ S.live=null; S.oyuncular.forEach(function(n){ n.going=false; }); } return; }
  L.t+=dt; if(L.t>=L.dur){ L.ph='bitti'; L.w=4; if(G.fbSes) fbSes.whistle(3); var w=L.sk[0]>L.sk[1], d=L.sk[0]===L.sk[1];
    if(w){ addMoney(150,pl.x,pl.y); } var F=FB(); if(F.kadro) F.kadro.forEach(function(p){ p.moral=cl(p.moral+(w?4:d?1:-2),0,100); }); dirty();
    liveMsg(S,(w?'KAZANDIN! ':d?'BERABERE. ':'KAYBETTİN. ')+L.sk[0]+' - '+L.sk[1],4); toast(w?'🎉 Maçı kazandın! +₺150':d?'Berabere bitti.':'Kaybettin, rövanş için Cemil Abi\'yle konuş.',3.4); return; }
  /* oyuncu: sürme + şut */
  var d=dist(P.x,P.y,B.x,B.y); if(plTop(S,B,P,dt,true)) L.poss='pl';
  /* yapay zekâ */
  var near=[null,null], nd=[1e9,1e9]; S.oyuncular.forEach(function(n){ if(n.fbi%5===0) return; var q=dist(n.x,n.y,B.x,B.y); if(q<nd[n.side]){ nd[n.side]=q; near[n.side]=n; } });
  if(d<nd[0]) near[0]=null; /* topa en yakın biz isek arkadaşlar koşmasın */
  S.oyuncular.forEach(function(n){ var side=n.side, gk=n.fbi%5===0, atkX=side?60:840; n._t=(n._t||0)-dt;
    if(gk){ var gx=side?812:88, gy=cl(B.y,GM.y0+6,GM.y1-6); if(Math.abs(B.x-gx)<120&&dist(n.x,n.y,B.x,B.y)<70){ gx=B.x; gy=B.y; } if(n._t<=0){ n._t=0.25; I.npcGo(n,gx,gy,105); } }
    else if(n===near[side]){ if(n._t<=0){ n._t=0.18; I.npcGo(n,B.x+(side?6:-6),B.y,side?96:92); } }
    else if(n._t<=0){ n._t=rr(0.5,1.0); var bx=cl(B.x+(side?40:-40)+(n.fbi%5===3?(side?-120:120):0),side?300:90,side?820:600); I.npcGo(n,cl(n.hx*0.35+bx*0.65+rr(-30,30),80,820),cl(n.hy*0.6+B.y*0.4+rr(-30,30),70,390),rr(70,95)); }
    if(dist(n.x,n.y,B.x,B.y)<12&&B.z<16&&(n._kc||0)<=0){ n._kc=0.5; var toGoal=Math.abs(atkX-n.x), mate=null, md=1e9;
      S.oyuncular.forEach(function(m){ if(m===n||m.side!==side||m.fbi%5===0) return; var ahead=side?(m.x<n.x-30):(m.x>n.x+30), q=dist(m.x,m.y,n.x,n.y); if(ahead&&q<md&&q>50) { md=q; mate=m; } });
      if(!side&&!mate&&Math.random()<0.5){ mate=P; }
      if(toGoal<300||gk){ var ty=(GM.y0+GM.y1)/2+rr(-38,38); kickBall(S,B,n.x,n.y,Math.atan2(ty-n.y,atkX-n.x)+rr(-0.12,0.12),gk?360:rr(300,380),false); if(!n.say&&Math.random()<0.25) I.npcSay(n,pk(['Vuruyorum!','Al sana!','Köşeye!']),1.4); }
      else if(mate&&Math.random()<0.75){ kickBall(S,B,n.x,n.y,Math.atan2(mate.y-n.y,mate.x-n.x),Math.min(330,170+md*0.6),false); if(mate===P&&!n.say) I.npcSay(n,'Al abi!',1.2); }
      else { kickBall(S,B,n.x,n.y,Math.atan2(235-n.y,atkX-n.x)+rr(-0.5,0.5),160,false); } }
    n._kc=(n._kc||0)-dt; });
  ballPhys(S,B,dt,false); }
/* oyuncu + top: yaklaşınca top ayağına gelir (sürersin), kendiliğinden vurmaz. Vur/Şut butonu = şut (Koş basılıysa sert), topa yakın değilsen yumruk yerine boşa vurmaz.
   Top ayaktayken hareket etmezsen top önünde durur; yön değiştirince top da döner. */
function plTop(S,B,P,dt,live){ var c=G.getCtl?G.getCtl():{}, K=S.kt||(S.kt={cd:0,last:false,hold:0}), d=dist(P.x,P.y,B.x,B.y), atkEdge=!!c.attack&&!K.last; K.last=!!c.attack; K.cd=Math.max(0,K.cd-dt);
  if(d<70&&G.pl) pl.atk=Math.max(pl.atk||0,0.06); /* topun yanında yumruk atma */
  var own=d<16&&B.z<14&&K.cd<=0;
  if(atkEdge&&d<26&&B.z<20&&K.cd<=0){ var a=own?P.a:Math.atan2(B.y-P.y,B.x-P.x); kickBall(S,B,P.x,P.y,a,c.run?430:(own?360:320),live); K.cd=0.3; K.hold=0; return true; }
  if(own){ var mv=!!P.moving, sp=mv?(c.run?150:95):0, ta=P.a; /* top ayağın önünde, yumuşak takip */
    var tx=P.x+Math.cos(ta)*10, ty=P.y+Math.sin(ta)*10, k=Math.min(1,dt*(mv?14:8)); B.x+=(tx-B.x)*k; B.y+=(ty-B.y)*k; B.vx=Math.cos(ta)*sp; B.vy=Math.sin(ta)*sp; B.vz=0; B.z=0; K.hold+=dt; return true; }
  K.hold=0; return false; }
function kickBall(S,B,x,y,a,pw,byPl){ if(byPl){ var atkX=840, gy=(GM.y0+GM.y1)/2, toG=Math.atan2(gy-y,atkX-x); if(Math.cos(a)>0.25&&Math.abs(atkX-x)<380){ var da=toG-a; a+=cl(da,-0.35,0.35); } }
  B.x=x+Math.cos(a)*12; B.y=y+Math.sin(a)*12; B.vx=Math.cos(a)*pw; B.vy=Math.sin(a)*pw; B.vz=pw>300?rr(40,110):20; if(G.fbSes) fbSes.kick(); }
function ballPhys(S,B,dt,frozen){ var L=S.live; B.x+=B.vx*dt; B.y+=B.vy*dt; B.vx*=Math.pow(0.5,dt); B.vy*=Math.pow(0.5,dt); B.vz-=500*dt; B.z+=B.vz*dt; if(B.z<0){ B.z=0; B.vz=Math.abs(B.vz)*0.35; if(B.vz<20) B.vz=0; }
  var mouth=B.y>GM.y0&&B.y<GM.y1&&B.z<24;
  if(B.x<70){ if(mouth&&!frozen&&L&&L.ph==='oyun'){ goal(S,1); } else if(!mouth){ B.vx=Math.abs(B.vx)*0.8; B.x=70; } else if(B.x<36){ B.x=36; B.vx=0; } }
  if(B.x>830){ if(mouth&&!frozen&&L&&L.ph==='oyun'){ goal(S,0); } else if(!mouth){ B.vx=-Math.abs(B.vx)*0.8; B.x=830; } else if(B.x>864){ B.x=864; B.vx=0; } }
  if(B.y<50||B.y>395){ B.vy*=-0.8; B.y=cl(B.y,50,395); } }
function goal(S,side){ var L=S.live; L.sk[side]++; L.ph='gol'; L.w=2.4; L.kick=side?0:1; if(G.fbSes){ fbSes.whistle(1); try{ fbSes.crowd&&fbSes.crowd(1.2); }catch(e){} }
  liveMsg(S,(side?'Rakip attı... ':'GOOOL! ')+L.sk[0]+' - '+L.sk[1],2.4); var sc=S.oyuncular.filter(function(n){ return n.side===side&&n.fbi%5!==0; }); if(sc[0]) I.npcSay(sc[0],side?'Gooool! Kaleci uyuyor!':'Gooool! Helal abi!',2); }
function liveHud(S){ var L=S.live; if(!L) return; var w=Math.min(W-300,300), x=W/2-w/2, y=H-44-(G.insB||0); if(w<200){ w=Math.min(W-24,300); x=W/2-w/2; y=96+(G.insT||0); } /* yatayda joystick ile butonlar arasındaki boş alt bant; dar ekranda üst butonların altı */
  ctx.fillStyle='rgba(10,14,22,.86)'; ctx.fillRect(x,y,w,34); ctx.fillStyle='#2e8b3a'; ctx.fillRect(x,y+32,w*(L.t/L.dur),2);
  ctx.fillStyle='#f4c430'; ctx.fillRect(x,y,3,34); ctx.fillRect(x+w-3,y,3,34);
  I.label(L.biz.length>14?L.biz.slice(0,13)+'…':L.biz,x+12,y+17,12,'#ffffff','left'); I.label(L.rak.length>14?L.rak.slice(0,13)+'…':L.rak,x+w-12,y+17,12,'#ffffff','right');
  I.label(L.sk[0]+' - '+L.sk[1],W/2,y+13,16,'#f4c430','center'); I.label(Math.min(40,Math.floor(L.t/L.dur*40))+'\'',W/2,y+27,10,'#9fd8a8','center');
  if(L.msgT>0){ ctx.fillStyle='rgba(10,14,22,.8)'; var mw=Math.min(W-40,360); ctx.fillRect(W/2-mw/2,H*0.36,mw,40); I.label(L.msg,W/2,H*0.36+20,18,L.msg.indexOf('GOOOL')===0||L.msg.indexOf('KAZANDIN')===0?'#f4c430':'#ffffff','center'); } }
function cemilMenu(S){ var F=FB(); var items=[];
  if(!S.live) items.push({t:'⚽ Canlı maç oyna (5\'e 5, 3 dakika)',d:'Takımında sen + 4 arkadaş · topu sür, Vur ile şut/pas · kazanırsan ₺150',col:'rgba(46,139,58,.3)',closeAfter:true,fn:function(){ setTimeout(function(){ canliMac(S); },0); }});
  if(!F.takim){ items.push({t:'Takım kur',d:'Ad + forma + mahalleden 6 oyuncu (ücretsiz)',closeAfter:true,fn:function(){ setTimeout(takimKurMenu,0); }}); }
  else { var m=bizimMac(); if(m) items.push({t:'MAÇA BAŞLA: '+takimAd(m.P.h)+' – '+takimAd(m.P.a),d:(m.tur==='kupa'?'Tepeler Kupası '+m.R.ad:'Mahalle Ligi')+' · Penaltı/serbest vuruşları sen kullanırsın',col:'rgba(46,139,58,.25)',closeAfter:true,fn:function(){ setTimeout(function(){ macOyna(m); },0); }});
    if(aktifRez()) items.push({t:'Hazırlık maçı (rastgele rakip)',d:'Ödül yok, moral + kondisyon',closeAfter:true,fn:function(){ setTimeout(hazirlik,0); }});
    items.push({t:'Kadro',d:F.kadro.length+' oyuncu · güç '+takimGuc(),closeAfter:true,fn:function(){ setTimeout(kadroMenu,0); }});
    items.push({t:'Lig tablosu',d:F.lig?('Sezon '+F.lig.sezon):'',closeAfter:true,fn:function(){ setTimeout(tabloMenu,0); }}); }
  items.push({t:'Rezervasyon yap',d:'Saatlik, gerçek saat · telefonda da: Halı Saha uygulaması',closeAfter:true,fn:function(){ setTimeout(rezMenu,0); }});
  items.push({t:'Çay (₺5)',closeAfter:true,fn:function(){ if(money>=5){ money-=5; toast('Cemil Abi: "Demli, tavşan kanı."',2); } }});
  openMenu({title:'Cemil Abi — Yeditepe Halı Saha',sub:'"Saha sentetik, gönül doğal."',col:'#2e8b3a',items:items}); }
function antrenmanMenu(S){ var r=aktifRez(); if(!r){ if(money<20){ toast('₺20 lazım.',2); return; } openMenu({title:'Tek penaltı (₺20)',sub:'Atarsan ₺50 al, kaçırırsan Cemil Abi\'nin çayı senden.',col:'#2e8b3a',items:[{t:'Topun başına geç',closeAfter:true,fn:function(){ money-=20; setTimeout(function(){ fbShot({kind:'pen',kal:rr(0.3,0.7),sut:FB().sut,forma:FB().takim?[FB().takim.r1,FB().takim.r2]:['#e74c3c','#fff'],rakip:['#151515','#333'],baslik:'İddialı penaltı'},function(gol){ if(gol){ addMoney(50,pl.x,pl.y-20); toast('Cemil Abi: "Helal! Al paranı."',2.4); } else toast('Cemil Abi: "Çaylar senden!"',2.4); }); },0); }}]}); return; }
  openMenu({title:'Antrenman',sub:'Her gol şut becerini artırır. Kaleci: '+(kaleci()?kaleci().ad:'Cemil Abi\'nin yeğeni'),col:'#2e8b3a',items:[{t:'Penaltı (5 atış)',closeAfter:true,fn:function(){ setTimeout(function(){ seri('pen',5,0,0); },0); }},{t:'Serbest vuruş (5 atış)',closeAfter:true,fn:function(){ setTimeout(function(){ seri('fk',5,0,0); },0); }}]}); }
function seri(kind,n,i,g){ var F=FB(); if(i>=n){ toast('Antrenman bitti: '+g+'/'+n+' gol. Şut becerin %'+Math.round(F.sut*100),3); F.kadro.forEach(function(p){ p.moral=cl(p.moral+(g>=3?3:1),0,100); }); dirty(); return; }
  var k=kaleci(); fbShot({kind:kind,kal:k?cl((k.kal-20)/75,0.1,0.95):0.35,sut:F.sut,forma:F.takim?[F.takim.r1,F.takim.r2]:['#e74c3c','#fff'],rakip:F.takim?[F.takim.r2,F.takim.r1]:['#333','#111'],baslik:(kind==='pen'?'Penaltı':'Serbest vuruş')+' antrenmanı '+(i+1)+'/'+n+' · '+g+' gol'},function(gol){ if(gol){ F.sut=Math.min(0.95,F.sut+0.012); g++; } F.istat.att++; dirty(); setTimeout(function(){ seri(kind,n,i+1,g); },250); }); }
function firsatlar(rak){ var F=FB(), b=takimGuc(), r=guc(rak.id||rak), L=[], n=ri(2,3)+(b>r?1:0), m=ri(2,3)+(r>b?1:0), i;
  var kad=F.kadro.filter(function(p){ return p.poz!=='K'; }); var benKac=ri(1,2);
  for(i=0;i<n;i++) L.push({dk:ri(3,48),kind:i<benKac?pk(['pen','fk','fk']):'auto',kim:kad.length?pk(kad).ad.split(' ')[0]:'Arkadaşın'});
  for(i=0;i<m;i++) L.push({dk:ri(3,48),kind:'rakip'}); return L; }
function macOyna(m){ var F=FB(), rk=RV(m.P.h==='biz'?m.P.a:m.P.h), biz=bizObj(); var ev=firsatlar(rk);
  fbMac({biz:biz,rak:{ad:rk.ad,r1:rk.r1,r2:rk.r2,kal:rk.kal},sut:F.sut,firsat:ev,baslik:(m.tur==='kupa'?'Tepeler Kupası · '+m.R.ad:'Mahalle Ligi · '+(m.ri+1)+'. hafta')},function(sk,gols){
    var P=m.P, sk2=P.h==='biz'?sk:[sk[1],sk[0]]; P.sk=sk2;
    if(m.tur==='lig') sonucYaz(F.lig.tab,P.h,P.a,sk2);
    if(m.tur==='kupa'&&sk[0]===sk[1]){ // penaltılar: tek atış belirler (sen atarsın)
      toast('Berabere! Kupa penaltılarla belirlenecek — son atış sende.',3); setTimeout(function(){ fbShot({kind:'pen',kal:rk.kal,sut:F.sut,forma:[F.takim.r1,F.takim.r2],rakip:[rk.r1,rk.r2],baslik:'Seri penaltılar · son atış'},function(gol){ P.pen=gol?'biz':rk.id; bizSonuc(sk,rk.id,'kupa',false,NOW(),P,gols); dirty(); kupaIsle(); toast(gol?'🏆 Penaltılarla tur atladın!':'Penaltılarla elendin...',3); }); },900); return; }
    bizSonuc(sk,rk.id,m.tur,false,NOW(),P,gols); dirty(); if(m.tur==='lig') ligIsle(); else kupaIsle();
    var w=sk[0]>sk[1]; toast((w?'🎉 Kazandın! ':sk[0]===sk[1]?'Berabere. ':'Kaybettin. ')+F.takim.ad+' '+sk[0]+'-'+sk[1]+' '+rk.ad,3.4); }); }
function hazirlik(){ var F=FB(), rk=pk(RAKIP); fbMac({biz:bizObj(),rak:{ad:rk.ad,r1:rk.r1,r2:rk.r2,kal:rk.kal},sut:F.sut,firsat:firsatlar(rk),baslik:'Hazırlık maçı'},function(sk){ F.kadro.forEach(function(p){ p.moral=cl(p.moral+(sk[0]>=sk[1]?4:-1),0,100); }); dirty(); toast('Hazırlık maçı: '+sk[0]+'-'+sk[1]+'. Takım ısındı.',2.6); }); }
function rezMenu(){ var L=slotlar(); openMenu({title:'Rezervasyon — Yeditepe Halı Saha',sub:'Gündüz ₺300 · gece (projektör) ₺450 · gece yarısı ₺350',col:'#2e8b3a',items:L.map(function(s){ return {t:gunAd(s.ts)+' '+hhmm(s.ts)+'–'+hhmm(s.ts+3600e3)+(s.benim?'  ✔':''),d:s.mac?'Maç saati (federasyon ayırdı)':s.benim?'Senin':s.dolu?'Dolu: '+s.kim:money$(s.p),closeAfter:true,fn:function(){ if(s.dolu||s.benim||s.mac){ toast(s.benim?'Bu saat zaten senin.':'Bu saat dolu.',2); return; } rezYap(s); toast('Rezervasyon: '+gunAd(s.ts)+' '+hhmm(s.ts)+' ('+money$(s.p)+')',2.6); }}; })}); }
function tabloMenu(){ var F=FB(), L=F.lig; if(!L) return; var s=siralama(); openMenu({title:'Mahalle Ligi — '+L.sezon+'. sezon',sub:'O G B M · Av · P',col:'#2e8b3a',items:s.map(function(id,i){ var t=L.tab[id]; return {t:(i+1)+'. '+takimAd(id)+(id==='biz'?'  ◀':''),d:t.o+' '+t.g+' '+t.b+' '+t.m+' · '+(t.ag-t.yg>=0?'+':'')+(t.ag-t.yg)+' · '+puan(t)+' puan'}; })}); }

// ================= telefon uygulaması =================
function app(R,y0){ var X=PHX, PH=X.PH, F=FB(), cur=PH.tab||'takim', L=[];
  if(!F.takim){ L.push({t:'Henüz takımın yok',d:'Yeditepe Halı Saha\'ya git, Cemil Abi\'yle konuş: "Takım kur".',h:60,dl:2}); L.push({t:'Sahayı haritada göster',right:'📍',fn:function(){ var d=DOORXY(); if(X.setWP) X.setWP(d.x,d.y); X.pmsg('Halı saha haritada işaretlendi.'); }}); }
  if(cur==='takim'&&F.takim){ var S2=F.istat; L.push({t:F.takim.ad,d:F.takim.renk+' · güç '+takimGuc()+' · taraftar '+(F.fans||0)+' · '+S2.mac+' maç '+S2.g+'G '+S2.b+'B '+S2.m+'M',h:56,col:'rgba(46,139,58,.14)'});
    var m=bizimMac(); if(m) L.push({t:'⚽ MAÇ ZAMANI: '+takimAd(m.P.h)+' – '+takimAd(m.P.a),d:'Halı sahaya git! Pencere '+hhmm(m.R.ts+150*60000)+'\'e kadar',col:'rgba(231,76,60,.15)',h:52,fn:function(){ var d=DOORXY(); if(X.setWP) X.setWP(d.x,d.y); X.pmsg('Saha işaretlendi.'); }});
    var nx=sonrakiMac(); if(nx&&!m) L.push({t:'Sıradaki: '+takimAd(nx.P.h)+' – '+takimAd(nx.P.a),d:gunAd(nx.R.ts)+' '+hhmm(nx.R.ts)+' · '+(nx.tur==='kupa'?'Tepeler Kupası':'Mahalle Ligi'),h:50});
    F.kadro.forEach(function(p){ L.push({t:oyuncuSatir(p),d:KIS[p.kis].n+' · moral '+p.moral+' · sadakat '+p.sad+' · '+money$(p.ucret)+'/hf',h:50,right:p.moral<38?'😠':p.moral>75?'😄':'',fn:function(){ X.close&&X.close(); setTimeout(function(){ oyuncuMenu(p); },0); }}); });
    if(F.kupalar.length) L.push({t:'Kupa dolabı: '+F.kupalar.map(function(k){ return k.k; }).join(', '),h:44}); }
  if(cur==='rez'){ var ar=aktifRez(); if(ar) L.push({t:'Şu an saha senin',d:hhmm(ar.ts)+'–'+hhmm(ar.ts+3600e3)+' · Yeditepe Halı Saha',col:'rgba(46,139,58,.18)',h:50});
    L.push({t:'Gündüz ₺300 · gece (projektör) ₺450 · gece yarısı ₺350',h:34,tc:'#555',col:'transparent'});
    slotlar().forEach(function(s){ L.push({t:gunAd(s.ts)+' '+hhmm(s.ts)+'–'+hhmm(s.ts+3600e3),d:s.mac?'Maç saati (federasyon ayırdı)':s.benim?'Senin rezervasyonun':s.dolu?'Dolu: '+s.kim:(s.h>=18||s.h<2?'Projektörlü gece':'Gündüz'),right:s.benim?'✔':s.dolu||s.mac?'—':money$(s.p),rc:s.benim?'#27ae60':s.dolu?'#999':'#c0392b',dis:s.dolu||!!s.mac,h:50,fn:s.benim||s.dolu||s.mac?null:function(){ rezYap(s); }}); }); }
  if(cur==='lig'&&F.lig){ var s=siralama(); L.push({t:'Mahalle Ligi '+F.lig.sezon+'. sezon · her gün 21:00',h:34,tc:'#555',col:'transparent'}); s.forEach(function(id,i){ var t=F.lig.tab[id]; L.push({t:(i+1)+'. '+takimAd(id),d:t.o+' maç · '+t.g+'G '+t.b+'B '+t.m+'M · av '+(t.ag-t.yg),right:puan(t)+' P',col:id==='biz'?'rgba(46,139,58,.16)':null,h:46}); });
    F.lig.rounds.forEach(function(R2,i){ R2.pairs.forEach(function(P){ if(P.h!=='biz'&&P.a!=='biz') return; L.push({t:(i+1)+'. hafta: '+takimAd(P.h)+' – '+takimAd(P.a),d:gunAd(R2.ts)+' '+hhmm(R2.ts)+(P.sensiz?' · sen yokken oynandı':''),right:P.sk?P.sk[0]+'-'+P.sk[1]:'',h:46}); }); }); }
  if(cur==='kupa'&&F.kupa){ L.push({t:'Tepeler Kupası',d:'Cumartesi çeyrek final 16:00 · Pazar yarı final 16:00 · Pazartesi final 20:30',h:48,col:'rgba(244,176,62,.16)'}); F.kupa.tur.forEach(function(R2){ L.push({t:R2.ad+' · '+gunAd(R2.ts)+' '+hhmm(R2.ts),h:30,tc:'#555',col:'transparent'}); if(!R2.pairs.length) L.push({t:'Eşleşmeler bekleniyor',h:40,dis:true}); R2.pairs.forEach(function(P){ L.push({t:takimAd(P.h)+' – '+takimAd(P.a),right:P.sk?(P.sk[0]+'-'+P.sk[1]+(P.pen?' (p: '+takimAd(P.pen).split(' ')[0]+')':'')):'',col:(P.h==='biz'||P.a==='biz')?'rgba(46,139,58,.14)':null,h:44}); }); }); }
  if(cur==='transfer'&&F.takim){ L.push({t:'Sokakta top sektirenleri izle, teklif yap',d:'Şehirde dolaş: parklar, meydanlar. Rakipler de bakıyor; geç kalırsan kaparlar.',h:56,dl:2});
    if(SC) L.push({t:'Gözüne kestirdiğin: '+SC.P.ad,d:(SC.seen>=1?SC.P.poz+' · '+yildiz(genel(SC.P)):'henüz izlemedin')+' · '+takimAd(SC.rakip)+' de peşinde · '+Math.max(0,Math.round((SC.deadline-NOW())/60000))+' dk',h:52,fn:function(){ if(X.setWP) X.setWP(SC.p.x,SC.p.y); X.pmsg('Haritada işaretlendi.'); }});
    else L.push({t:'Şu an izlediğin oyuncu yok',d:'Dolaşırken biri çıkar (her ~4 dakikada)',h:46,dis:true}); }
  X.rows(R,L,y0+30,46); if(X.tabs){ var tb=X.tabs(R,y0,[['takim','Takım'],['rez','Rezerv.'],['lig','Lig'],['kupa','Kupa'],['transfer','Transfer']],cur,function(k){ PH.tab=k; PH.sel=null; }); PH.rows=PH.rows.concat(tb); } }
function sonrakiMac(){ var F=FB(), best=null; [['lig',F.lig&&F.lig.rounds],['kupa',F.kupa&&F.kupa.tur]].forEach(function(q){ (q[1]||[]).forEach(function(R,i){ R.pairs.forEach(function(P){ if(P.sk||(P.h!=='biz'&&P.a!=='biz')) return; if(!best||R.ts<best.R.ts) best={tur:q[0],R:R,P:P,ri:i}; }); }); }); return best; }
if(G.PHX){ PHX.ext.futbol=app; }

// ================= taraftar tepkisi (şehirde) =================
var fanT=0; function fanUpd(dt){ if(!FAN||NOW()>FAN.until||G.__inInterior){ return; } fanT-=dt; if(fanT>0) return; fanT=rr(8,16);
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.state!=='walk'||p.say||dist(p.x,p.y,pl.x,pl.y)>160) continue;
    var t=FAN.mood==='win'?pk(['Dünkü maç efsaneydi kaptan!',FB().takim.ad+' şampiyon olur bu gidişle!',FAN.benGol?'O golü sen attın değil mi? Helal!':'Takım coştu, eline sağlık!']):FAN.mood==='lose'?pk(['Kaptan, '+FAN.rak+'\'a yenilmek olmaz ya...','Defans nerede abi?','Bir dahakine kazanırız, üzülme.']):pk(['Beraberlik de puandır kaptan.','Hakem yedi bizi!']);
    p.say=t; p.sayT=2.6; break; } }

// ================= dünya: kapı + döngü =================
G.onBoot.push(function(){ try{ regIK(); var b=I.pickBuilding(5,4,9,8,'Yeditepe Halı Saha')||I.pickBuilding(0,0,13,12,'Yeditepe Halı Saha'); if(b){ if(IN.visDoor) IN.visDoor('halisaha',b); else I.addDoor('halisaha',b); if(G.places) places.push({k:'halisaha',b:b,x:DOORXY().x,y:DOORXY().y,name:'Yeditepe Halı Saha',col:'#2e8b3a'}); } }catch(e){ if(G.ysErr) ysErr(e,'futbol kapı'); } });
var tick=0, scT=rr(90,200);
updHooks.push(function(dt){ if(!G.started) return; try{ tick-=dt; if(tick<=0){ tick=5; var F=FB(); if(F.takim){ ligIsle(); kupaKur(); kupaIsle(); rezTemizle(); ucretIsle(); rakipKapar(); if(Math.random()<0.02) kacirmaKontrol(); } }
  sahneUpd(dt); fanUpd(dt); if(FB().takim&&!SC){ scT-=dt; if(scT<=0){ scT=rr(180,300); sahneKur(); } } }catch(e){ if(G.ysErr) ysErr(e,'futbol'); } });
// keşif sahnesindeki top (piksel)
if(G.PX&&PX.itemHooks){ PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ if(!SC) return; var B=SC.b; if(B.x<wx0-40||B.x>wx1+40||B.y<wy0-40||B.y>wy1+40) return; if(!SC._o) SC._o={draw:function(ax,ex,u,v){ var z=Math.round(SC.b.z/6); ax.fillStyle='rgba(0,0,0,.3)'; ax.fillRect(u-1,v,3,1); ax.fillStyle='#111'; ax.fillRect(u-2,v-3-z,4,4); ax.fillStyle='#f8f8f8'; ax.fillRect(u-1,v-3-z,2,3); }}; push(B.x,B.y+2,3,SC._o); }); }
// çevrimdışı özet için: son dönüşten beri oynanan maçlar olay günlüğüne düşer (bizSonuc → olayYaz)
G.FBdbg={FB:FB,canli:function(){ var S=IN.INT&&IN.INT.S; if(S) canliMac(S); },yeniLig:yeniLig,ligIsle:ligIsle,kupaKur:kupaKur,kupaIsle:kupaIsle,bizimMac:bizimMac,macOyna:macOyna,takimKur:function(ad,ri2){ takimKur(ad||'Test Spor',RENK[ri2||0]); },sahne:function(){ scT=0; sahneKur(); return SC; },SC:function(){ return SC; },slotlar:slotlar,rezYap:rezYap,aktifRez:aktifRez,cemil:function(){ var S=IN.INT&&IN.INT.S; if(S) cemilMenu(S); },seri:seri,guc:takimGuc,siralama:siralama,kacir:function(){ FB().teklif=null; FB().kadro.forEach(function(p){ p.moral=20; p.kis='hirsli'; }); var r=Math.random; Math.random=function(){ return 0.01; }; try{ kacirmaKontrol(); }finally{ Math.random=r; } }};
})();

