/* Yeditepe Sokakları — Yan görevler: tanıdık yabancılar, tekrar edilebilir işler, telefonla gelen teklifler.
   story.js'in diyalog kutusu, hedef/HUD, sonuç kartları ve telefon bandını kullanır (curM() → window.sq.active).
   Tüm global adlar sq ön ekli. Kayıt: localStorage 'yeditepe_side_v1'. */
var SQ_KEY='yeditepe_side_v1';
var sq={active:null,done:{},jobs:{},flags:{},earned:0,ring:null,callT:200,missed:0};
var SQC={}; // dünyada duran yan karakterler
var SQ_LOOK={
  sq_rasim:{n:'Taksici Rasim Amca',col:'#f1c40f',pants:'#4a4a4a',hair:'#d9d9d9',style:'kasket',skin:'#d9a77f',width:1.15,tc:'#f6d55c',mus:'#d0d0d0',age:'yasli'},
  sq_nur:{n:'Kedici Nur Teyze',col:'#8e7cc3',pants:'#5d4e75',hair:'#cfcfcf',style:'scarf',scarf:'#c39bd3',skin:'#f1c9a5',width:1.12,tc:'#d2b4de',age:'yasli'},
  sq_selin:{n:'Selin (@selinsokakta)',col:'#fd79a8',pants:'#2d3436',hair:'#e8d38a',style:'long',skin:'#f5d6b8',width:0.95,tc:'#fd79a8',acc:'phone'},
  sq_kemal:{n:'Senetçi Kemal',col:'#5d4037',pants:'#2b2b2b',hair:'#2b1d12',style:'short',skin:'#e0ac85',width:1.2,tc:'#d7ccc8',mus:'#2b1d12',acc:'bag'},
  sq_hans:{n:'Turist Hans',col:'#f39c12',pants:'#c8b88a',hair:'#e8d38a',style:'short',skin:'#ffe0c4',width:1.1,tc:'#ffeaa7',acc:'camera',glasses:1},
  sq_hayri:{n:'Muhtar Hayri',col:'#7f8c8d',pants:'#2c3e50',hair:'#9a9a9a',style:'short',skin:'#e0ac85',width:1.2,tc:'#81ecec',mus:'#9a9a9a',tie:'#2c3e50'},
  sq_burak:{n:'Paket Burak',col:'#e17055',pants:'#2d3436',hair:'#111',style:'cap',capCol:'#e17055',skin:'#c68e63',width:1.0,tc:'#fab1a0'},
  sq_deniz:{n:'Drift Deniz',col:'#0984e3',pants:'#111',hair:'#111',style:'long',skin:'#e0ac85',width:0.98,tc:'#74b9ff'},
  sq_yusuf:{n:'Balıkçı Yusuf Dede',col:'#1f4e79',pants:'#3e2723',hair:'#ecf0f1',style:'kasket',skin:'#c68e63',width:1.1,tc:'#a5d8ff',beard:1,age:'yasli'},
  sq_oguz:{n:'Damat Oğuz',col:'#1c1c1c',pants:'#1c1c1c',hair:'#3b2416',style:'short',skin:'#f1c9a5',width:1.05,tc:'#ffeaa7',tie:'#ecf0f1'},
  sq_sukru:{n:'Hurdacı Şükrü',col:'#6d4c41',pants:'#37474f',hair:'#5a3a22',style:'cap',capCol:'#455a64',skin:'#c68e63',width:1.25,tc:'#bcaaa4',mus:'#5a3a22'},
  // geçici yan karakterler
  sq_saniye:{n:'Saniye Teyze',col:'#6c5ce7',pants:'#2d3436',hair:'#d9d9d9',style:'scarf',scarf:'#a29bfe',skin:'#f1c9a5',width:1.05,tc:'#a29bfe',age:'yasli'},
  sq_ebru:{n:'Gelin Ebru',col:'#ffffff',pants:'#f5f5f5',hair:'#4a2e1b',style:'bun',skin:'#f5d6b8',width:1.05,tc:'#ffffff'},
  sq_ali:{n:'Ali Bey (3 numara)',col:'#2980b9',pants:'#2c3e50',hair:'#9a9a9a',style:'bald',skin:'#e0ac85',width:1.15,tc:'#74b9ff',mus:'#666'},
  sq_ayten:{n:'Ayten Hanım (5 numara)',col:'#e67e22',pants:'#5d4037',hair:'#8a6b3a',style:'bun',skin:'#f1c9a5',width:1.1,tc:'#fab1a0'},
  sq_anne:{n:'Oğuz\'un Annesi',col:'#16a085',pants:'#2d3436',hair:'#bdbdbd',style:'scarf',scarf:'#1abc9c',skin:'#f1c9a5',width:1.15,tc:'#55efc4',age:'yasli'},
  sq_banka:{n:'Bilinmeyen Numara',col:'#95a5a6',pants:'#333',hair:'#333',style:'short',skin:'#e0ac85',width:1,tc:'#b2bec3',tie:'#2980b9'},
  sq_annen:{n:'Annen',col:'#c0392b',pants:'#333',hair:'#5a3a22',style:'scarf',scarf:'#e8b4c8',skin:'#f1c9a5',width:1.1,tc:'#ff7675'}
};
for(var _k in SQ_LOOK) if(window.SC_DEF&&!SC_DEF[_k]) SC_DEF[_k]=SQ_LOOK[_k]; // diyalog yüzleri için

// ---------- yardımcılar ----------
function sqSpd(v){ return v?Math.hypot(v.vx,v.vy):0; }
function sqMk(k,x,y,temp){ var D=SQ_LOOK[k], p={key:k,x:x,y:y,hx:x,hy:y,a:PI/2,ph:0,state:'idle',age:D.age||'orta',hp:100,male:!(D.style==='long'||D.style==='bun'||D.style==='scarf'),temp:!!temp}; for(var q in D) p[q]=D[q]; p.name=D.n; SQC[k]=p; return p; }
function sqDrop(k){ delete SQC[k]; }
function sqHome(k){ var c=SQC[k]; if(!c) return; c.x=c.hx; c.y=c.hy; c.inCar=false; c.follow=false; c.veh=null; c.state='idle'; }
function sqSay(c,t,d){ if(!c) return; c.say=t; c.sayT=d||3; }
function sqOk(x,y){ var t=tget(floor(x/T),floor(y/T)); return (t===SIDE||t===PLAZA||t===PARK)&&freeR(x,y); }
function sqSpot(bi,bj,side,off){ var r=ringOf(bi,bj), o=off||0, c={s:[(r.x0+r.x1)/2+o,r.y1],n:[(r.x0+r.x1)/2+o,r.y0],w:[r.x0,(r.y0+r.y1)/2+o],e:[r.x1,(r.y0+r.y1)/2+o]}[side||'s'];
  if(sqOk(c[0],c[1])) return {x:c[0],y:c[1]}; var p=randomSidewalkPoint((r.x0+r.x1)/2,(r.y0+r.y1)/2,0,320); return {x:p.x,y:p.y}; }
function sqLane(p){ // kaldırım noktasının hemen yanındaki yol şeridi (park etmek için)
  for(var k=0;k<4;k++){ var a=k*PI/2, x=p.x+cos(a)*T*1.15, y=p.y+sin(a)*T*1.15; if(tget(floor(x/T),floor(y/T))===ROAD) return {x:x,y:y,a:(k%2)?0:PI/2}; } return {x:p.x+T,y:p.y,a:0}; }
var SQ_USED={};
function sqBld(re,fx,fy,minD,maxD,avoid){ var best=[],near=null,nd=1e9;
  for(var i=0;i<buildings.length;i++){ var b=buildings[i]; if(!b.name||!re.test(b.name)||(avoid&&avoid.indexOf(b.name)>=0)) continue; var f=frontOf(b), d=dist(f.x,f.y,fx,fy); if(d>=minD&&d<=maxD) best.push({x:f.x,y:f.y,n:b.name}); if(d>=minD*0.5&&d<nd){ nd=d; near={x:f.x,y:f.y,n:b.name}; } }
  if(best.length) return pick(best); if(near) return near; var p=randomSidewalkPoint(fx,fy,minD,maxD); return {x:p.x,y:p.y,n:'Adres'}; }
function sqBlockFront(bi,bj){ var r=ringOf(bi,bj), cands=[[(r.x0+r.x1)/2,r.y1],[(r.x0+r.x1)/2,r.y0],[r.x0,(r.y0+r.y1)/2],[r.x1,(r.y0+r.y1)/2]], best=null,bd=1e9; cands.forEach(function(c){ if(!sqOk(c[0],c[1])) return; var d=dist(c[0],c[1],pl.x,pl.y); if(d<bd){bd=d;best={x:c[0],y:c[1]};} }); return best||{x:(r.x0+r.x1)/2,y:r.y1}; }
function sqCam(c){ return c?{cam:{x:(c.x*2+pl.x)/3,y:(c.y*2+pl.y)/3}}:{}; }
function sqTalk(lines,cb){ // konuşan yan karaktere kamera çevrilsin
  lines=lines.map(function(L){ if(L[2]&&L[2].cam) return L; var c=SQC[L[0]]; if(c&&!c.inCar&&dist(c.x,c.y,pl.x,pl.y)<700){ var o={}; if(L[2]) for(var q in L[2]) o[q]=L[2][q]; o.cam=sqCam(c).cam; return [L[0],L[1],o]; } return L; });
  showDialog(lines,cb); }
function sqHere(t,r,maxSp){ var v=pl.veh; return dist(pl.x,pl.y,t.x,t.y)<(r||70)&&(!v||sqSpd(v)<(maxSp||40)); }
function sqParked(type,x,y,a,col){ var v=makeVeh(type,x,y,a||0,col); v.keep=true; v.sqCar=true; return v; }
function sqRel(v){ if(!v) return; v.keep=false; v.sqCar=false; v.deco=null; if(v.driver==='npc'&&v.ai&&!v.dead){ v.goal=null; v.ai.cruise=rnd(130,190); v.halt=false; } }
function sqRacer(type,x,y,a,col,cruise){ var v=makeVeh(type,x,y,a,col); reAttachAI(v); v.ai.cruise=cruise; v.keep=true; v.sqCar=true; return v; }
function sqUnstick(v,dt,g,cr){ if(!v||v.dead||v.halt||v._stalled||v.driver!=='npc'){ if(v) v._st=0; return; } if(sqSpd(v)<30) v._st=(v._st||0)+dt; else v._st=0; if(v._st<2.5||onScreen(v.x,v.y,80)) return;
  var i=clamp(Math.round((v.x/T-1.5)/BP),0,13), j=clamp(Math.round((v.y/T-1.5)/BP),0,12), gi=clamp(Math.round((g.x/T-1.5)/BP),0,13), gj=clamp(Math.round((g.y/T-1.5)/BP),0,12), a=0;
  if(i!==gi){ i+=gi>i?1:-1; a=gi>i-1?0:PI; } else if(j!==gj){ j+=gj>j?1:-1; a=gj>=j?PI/2:-PI/2; }
  var goal=v.goal; v.x=nodeX(i); v.y=nodeY(j); v.vx=v.vy=0; v.a=a; reAttachAI(v); v.ai.cruise=cr; v.goal=goal; chooseNext(v); v._st=0; }
function sqHour(){ return window.gameHour?gameHour():12; }
// yol arkadaşı: yürürken peşinden gelir, arabaya yanaşınca biner, inince iner
function sqComp(c,dt,onlyVeh){ if(!c) return;
  if(c.inCar){ var v=c.veh; if(!v||v.dead||pl.veh!==v){ c.inCar=false; c.veh=null; var b=v||pl; c.x=b.x+18; c.y=b.y+14; if(!freeR(c.x,c.y)){ var s=randomSidewalkPoint(b.x,b.y,0,140); c.x=s.x; c.y=s.y; } } else { c.x=v.x; c.y=v.y; } return; }
  var d=dist(c.x,c.y,pl.x,pl.y);
  if(pl.veh&&d<95&&sqSpd(pl.veh)<70&&(!onlyVeh||pl.veh===onlyVeh)){ c.inCar=true; c.veh=pl.veh; sfx('door'); return; }
  if(d>900){ var s2=randomSidewalkPoint(pl.x,pl.y,40,160); c.x=s2.x; c.y=s2.y; return; }
  if(d>34&&!pl.veh||pl.veh&&d>60){ var a=atan2(pl.y-c.y,pl.x-c.x), sp=d>160?170:110; c.a=a; c.ph+=dt*10; c.state='walk'; var nx=c.x+cos(a)*sp*dt, ny=c.y+sin(a)*sp*dt; if(freeR(nx,c.y)) c.x=nx; if(freeR(c.x,ny)) c.y=ny; }
  else c.state='idle'; }
function sqTimeStr(s){ s=max(0,Math.ceil(s)); return floor(s/60)+':'+('0'+s%60).slice(-2); }

// ---------- karakterleri dünyaya yerleştir ----------
var sqDugun=null, sqHurda=null;
function sqInit(){
  for(var k in SQC) delete SQC[k];
  var p;
  p=sqSpot(7,5,'s',-60); sqMk('sq_rasim',p.x,p.y);
  p=sqSpot(2,8,'n'); sqMk('sq_nur',p.x,p.y);
  p=sqSpot(10,3,'s',40); sqMk('sq_selin',p.x,p.y);
  p=sqSpot(2,4,'e'); sqMk('sq_kemal',p.x,p.y);
  p=sqSpot(8,9,'n',-40); sqMk('sq_hans',p.x,p.y);
  p=sqSpot(11,7,'w'); sqMk('sq_hayri',p.x,p.y);
  p=sqSpot(6,7,'e',30); sqMk('sq_burak',p.x,p.y);
  p=sqSpot(3,10,'s'); sqMk('sq_deniz',p.x,p.y);
  var ps=(window.PIER_XY&&PIER_XY.sahil)||{x:70.5*T,y:112.5*T}; sqMk('sq_yusuf',ps.x-34,ps.y-8); SQC.sq_yusuf.fishing=true;
  var g=placeBuilding(null,9,4,'Saray Düğün Salonu'); if(g){ g.place='dugun'; var f=frontOf(g); sqDugun={x:f.x,y:f.y,n:'Saray Düğün Salonu'}; } else sqDugun=sqSpot(9,4,'n');
  sqMk('sq_oguz',sqDugun.x+20,sqDugun.y+6);
  p=sqSpot(10,10,'n'); sqHurda={x:p.x,y:p.y-T*1.4,n:'Şükrü Hurda'}; sqMk('sq_sukru',p.x+22,p.y);
}
window.onBoot.push(sqInit);

// ---------- kayıt ----------
function sqSave(){ try{ localStorage.setItem(SQ_KEY,JSON.stringify({done:sq.done,jobs:sq.jobs,flags:sq.flags,earned:sq.earned})); }catch(e){} }
function sqLoad(){ try{ var d=JSON.parse(localStorage.getItem(SQ_KEY)||'null'); if(!d) return false; sq.done=d.done||{}; sq.jobs=d.jobs||{}; sq.flags=d.flags||{}; sq.earned=d.earned||0; return true; }catch(e){ return false; } }
function sqReset(){ sq.done={}; sq.jobs={}; sq.flags={}; sq.earned=0; sq.active=null; sq.ring=null; sq.callT=200; try{ localStorage.removeItem(SQ_KEY); }catch(e){} }
sqLoad();
window.onBoot.push(function(){
  var o=window.afterNewWorld;
  window.afterNewWorld=function(){ var ng=!!window.__newGame, had=false; try{ had=!!localStorage.getItem(window.SAVE_KEY||'yeditepe_save_v2'); }catch(e){}
    if(o) o(); if(ng||!had) sqReset(); else sqLoad(); };
});

// ---------- görevler ----------
var SQ_IDLE={
  sq_rasim:['Kırk iki yıl direksiyon. Belim de taksimetre gibi: her dönemeçte bir tık.','Eskiden bu caddede üç araba vardı. Biri benimdi.','Navigasyon "sağa dön" diyor. Kızım, ben bu yolu sen doğmadan biliyordum.'],
  sq_nur:['Evde on bir kedi var, on ikincisi kapıda bekliyor. Kalbim hayır demiyor.','Mamaya zam gelmiş. Ben yemeyeyim, onlar yesin.','Paşa beni sabah beşte uyandırıyor. Alarm almadım yirmi yıldır.'],
  sq_selin:['Işık çok güzel şu an, çekilmeyen her saniye kayıp.','Takipçim 48 bin. Annem hâlâ "ne iş yapıyorsun" diyor.','Bu kafenin kahvesi kötü ama fincanı çok fotojenik.'],
  sq_kemal:['Ben kötü adam değilim. Ben sadece hatırlatırım.','Senet kâğıt, ama üstündeki imza namus.','Herkes "ayın beşinde" der. Ayın beşi hiç gelmez.'],
  sq_hans:['Pardon... Döner nerede? Yani... iyi döner?','Bu şehirde herkes "hemen şurası" diyor. Şurası çok uzak.','Ben Türkçe kurs aldım. Üç ay. "Hesap lütfen" çok iyi biliyorum.'],
  sq_hayri:['Muhtarlık seçimini iki oyla kazandım. Biri annemdi.','Sokak lambası yanmıyor diye beni arıyorlar. Belediyeyi arayın!','Mahalle bir aile. Kavgalı ama aile.'],
  sq_burak:['Kırk dakika dediler, yirmide götürdüm. Bahşiş: "Kolay gelsin".','Yağmurda teslimat yaparsan puan iki kat. Ama ıslanırsın da iki kat.','Bu mahallenin bütün kapı şifrelerini biliyorum. Söylemem tabii.'],
  sq_deniz:['Arabayı ben yapmadım, ben sadece hissettim.','Trafik ışığı yeşil yanınca ilk kalkan benim. Kural bu.','Annem hâlâ servis şoförü olduğumu sanıyor.'],
  sq_yusuf:['Balık tutmak sabırdır. Satmak ayrı sabır.','Martılar benim balığımı benden iyi tanır.','Bu iskelede elli yıl geçti. Deniz değişmedi, fiyatlar değişti.'],
  sq_oguz:['Düğünler hep böyle mi stresli? Yoksa sadece benimki mi?','Kayınpederim bana "damat" demiyor, "o çocuk" diyor.','Takım elbiseyi kiraladım. Ter lekesi yapmamam lazım. Terliyorum.'],
  sq_sukru:['Her hurdanın bir hikayesi var. Çoğu "fren tutmadı" diye başlar.','Bana getir, kilosuna bakarım. Kalbine değil.','Bu kaporta bir zamanlar birinin gururuydu.']
};
function sqAvail(Q){ if(sq.done[Q.k]) return false; if(window.story&&!story.done&&story.stage<1) return false; return true; }
function sqOpen(Q){ return !Q.when||Q.when(); }
var SQ=[
// 1) Taksici Rasim Amca — Son Sefer
{k:'rasim',giver:'sq_rasim',title:'Son Sefer',area:'Merkez Mahallesi',reward:700,rep:6,unlock:'Rasim Amca arada VIP müşteri paslar (telefon)',
 short:'Emekli taksici Rasim Amca, taksisini yarın teslim ediyor. Son bir tur: anıların olduğu üç durak. Sarsmadan sür.',
 intro:[['sq_rasim',"Evlat, gel bir dakika. Yarın plakayı teslim ediyorum. Kırk iki yıl bu taksiyle... Gözüm artık geceyi seçmiyor."],['sq_rasim',"Son bir tur atmak istiyorum ama direksiyona ben geçmeyeyim. Sen sür, ben arkada oturayım. Hayatımda ilk defa."],['sen',"Nereye gidiyoruz?"],['sq_rasim',"Üç durak. Acele yok. Yalnız yavaş sür, çarpma. Bu araba benden yaşlı değil ama benden daha çok yorgun."]],
 outro:[['sq_rasim',"Sağ ol evlat. Kırk iki yıldır müşterilere 'iyi yolculuklar' derim. İlk defa biri bana dedi."],['sq_rasim',"Al şu taksimetreyi... Yok, durun. Sen seç bakalım.",{opts:[{t:'Hatıra olarak taksimetreyi al',fn:function(){ sq.flags.taksimetre=true; toast('Hatıra: Rasim Amca\'nın taksimetresi',3); },next:[['sq_rasim',"Kırk iki yılın sayısı içinde. Arada aç bak; 'tık tık' diye kalbim atar."]]},{t:'Sende kalsın Amca',fn:function(){ repChange('Merkez Mahallesi',4); },next:[['sq_rasim',"Haklısın. Torunuma veririm, ne olduğunu sorar, ben de bütün gün anlatırım."]]}]}],['sq_rasim',"Bir müşterim olursa seni ararım. Kibar insanlar. Çoğu."]],
 start:function(A){ var c=SQC.sq_rasim, ln=sqLane(c); A.taxi=sqParked('taksi',ln.x,ln.y,ln.a); A.phase=0; A.comfort=100; A.stops=[];
   var hs=sqBlockFront(6,5); A.stops.push({x:hs.x,y:hs.y,n:'Devlet Hastanesi',line:"1979. İlk müşterim hamile bir kadındı. Hastaneye yetiştirdik. Kız oldu, adını 'Taksi' koyacaklardı... Şaka şaka, Elif koydular."});
   var pa=sqBld(/Pastane|Tatlıcı|Simit/,c.x,c.y,400,2600); A.stops.push({x:pa.x,y:pa.y,n:pa.n,line:"Saniye'yle burada tanıştık. Ben ekler aldım, o da benim eklerimi aldı. Kırk yıl hep öyle gitti. Allah rahmet eylesin."});
   var sp=(window.PIER_XY&&PIER_XY.sahil)||{x:70.5*T,y:112.5*T}; A.stops.push({x:sp.x,y:sp.y-T*3,n:'Sahil',line:"Gün batımına bak. Kapat taksimetreyi evlat. Bu tur benden."}); A.i=0; A.hold=0; A.lh=A.taxi.hp; },
 upd:function(A,dt){ var c=SQC.sq_rasim, v=A.taxi; if(v.dead) return 'Taksi yandı. Rasim Amca bir süre konuşamadı.';
   sqComp(c,dt,v); if(c.inCar&&pl.veh===v){ if(v.hp<A.lh){ A.comfort-=(A.lh-v.hp)*1.4; if(A.lh-v.hp>3) storyCall('sq_rasim',pick(["Evlat! Belim!","O kaldırım yirmi yıldır orada, kaçmadı.","Yavaş! Ben artık yaylı değilim."]),2.5); } var s=sqSpd(v); if(s>340){ A.comfort-=dt*7; if(!A.fastT||A.fastT<time){ A.fastT=time+6; storyCall('sq_rasim',pick(["Bu hızla gidersek anılara değil, hastaneye gideriz.","Yavaşla evlat, acelemiz yok. Hiç olmadı."]),3); } } }
   A.lh=v.hp; A.bar={l:'Rasim Amca\'nın keyfi',v:A.comfort/100,c:A.comfort>50?'#f1c40f':'#e74c3c'};
   if(A.comfort<=0) return "Rasim Amca: 'Durdur evlat. Ben buradan yürürüm.'";
   if(!c.inCar){ A.tgt=pl.veh===v?c:v; A.obj=pl.veh===v?'Rasim Amca\'yı al (yanına yanaş)':'Rasim Amca\'nın taksisine bin'; return null; }
   if(A.i>=A.stops.length){ var hm={x:c.hx,y:c.hy,n:'Rasim Amca\'nın köşesi'}; A.tgt=hm; A.obj='Rasim Amca\'yı köşesine bırak'; if(sqHere(hm,90,25)) return 'win'; return null; }
   var st=A.stops[A.i]; st.n=st.n; A.tgt=st; A.obj=(A.i+1)+'. durak: '+st.n+' (dur ve bekle)';
   if(sqHere(st,110,25)){ A.hold+=dt; A.bar2={l:'Bekle',v:A.hold/2,c:'#74b9ff'}; if(A.hold>=2){ storyCall('sq_rasim',st.line,7); A.i++; A.hold=0; A.bar2=null; A.comfort=min(100,A.comfort+10); sfx('ok'); } } else { A.hold=0; A.bar2=null; }
   return null; },
 done:function(A,win){ var c=SQC.sq_rasim; sqHome('sq_rasim'); if(A.taxi){ sqRel(A.taxi); if(pl.veh!==A.taxi) A.taxi.keep=false; } }},

// 2) Kedici Nur Teyze — Kayıp Kediler
{k:'nur',giver:'sq_nur',title:'Paşa, Pamuk ve Zeytin',area:'Değirmenbahçe',reward:320,rep:6,unlock:'Mahallenin kedileri sana artık kaçmadan bakıyor',
 short:'Nur Teyze\'nin üç kedisi kapı açık kalınca kaçmış. Bul, yavaşça yaklaş, eve getir.',
 intro:[['sq_nur',"Evladım, bir saniye! Kapıyı kargocu açık bırakmış, üç tanesi fırlamış. Paşa, Pamuk, Zeytin."],['sq_nur',"Paşa turuncu, şişman. Pamuk beyaz, korkak. Zeytin siyah... Zeytin her yerdedir, balıkçının önüne bak önce."],['sq_nur',"Koşarak gitme sakın, kaçarlar. Yavaş yaklaş, eğil, adını söyle. Ben bacaklarım yüzünden gidemiyorum."]],
 outro:[['sq_nur',"Paşa! Sana kaç kere dedim, kapı açık diye dışarı çıkılmaz!"],['sq_nur',"Pamuk titriyor, kuzum. Zeytin'in ağzında hamsi kokusu var, belli ki iyi vakit geçirmiş."],['sq_nur',"Al evladım, bu zarfı. İçine kek koymadım, para koydum. Keki yarın yaparım, gel ye."]],
 start:function(A){ var c=SQC.sq_nur; A.cats=[]; var defs=[['Paşa','#e67e22'],['Pamuk','#f5f5f5'],['Zeytin','#2c2c2c']];
   defs.forEach(function(d,i){ var p; if(i===2){ var b=sqBld(/Balık|Balıkçı/,c.x,c.y,250,1800); p=b; } else p=randomSidewalkPoint(c.x,c.y,300+i*200,800+i*300);
     var a=spawnAnimal('cat',p.x+rnd(-14,14),p.y+rnd(-10,10)); a.col=d[1]; a.sqName=d[0]; a.sqCat=true; a.state='sit'; a.t=20; A.cats.push(a); }); },
 upd:function(A,dt){ var c=SQC.sq_nur, left=0, got=0;
   A.cats.forEach(function(a){ if(animals.indexOf(a)<0) animals.push(a); if(a.got){ got++; a.follow=999; if(pl.veh){ a.hidden=true; a.x=pl.veh.x; a.y=pl.veh.y; } else if(a.hidden){ a.hidden=false; a.x=pl.x+rnd(-14,14); a.y=pl.y+12; } } else left++; });
   if(!left){ A.tgt={x:c.x,y:c.y,n:'Nur Teyze'}; A.obj='Kedileri Nur Teyze\'ye götür ('+got+'/3)'; if(dist(pl.x,pl.y,c.x,c.y)<60&&!pl.veh) return 'win'; return null; }
   var best=null,bd=1e9; A.cats.forEach(function(a){ if(a.got) return; var d=dist(a.x,a.y,pl.x,pl.y); if(d<bd){bd=d;best=a;} });
   A.tgt={x:best.x,y:best.y,n:best.sqName}; A.obj='Kedileri bul: '+got+'/3 · yavaş yaklaş, koşma';
   if(best.sqName==='Zeytin'&&bd<600&&!A.zc){ A.zc=1; storyCall('sq_nur',"Zeytin balıkçıdadır. Adam her gün 'son kez' deyip hamsi veriyor. Yirmi yıldır son kez.",5.5); }
   return null; },
 marks:function(A){ return A.cats.filter(function(a){ return !a.got; }); },
 done:function(A,win){ A.cats.forEach(function(a){ a.follow=0; a.sqCat=false; var i=animals.indexOf(a); if(win&&i>=0) animals.splice(i,1); }); if(win) sq.flags.kedi=true; }},

// 3) Influencer Selin — Viral Olmalı
{k:'selin',giver:'sq_selin',title:'Viral Olmalı',area:'Yeşiltepe',reward:450,rep:5,unlock:'Cıvıl\'da biraz daha tanınıyorsun',
 short:'Selin içerik istiyor: kameranın önünden hızlı bir geçiş ve arka koltuktan çekilmiş bir drift. Telefonu çatlamasın.',
 intro:[['sq_selin',"Merhaba! Ben Selin, @selinsokakta. Duymuşsundur. Duymadın mı? Olsun, bugün duyacaksın."],['sq_selin',"Bir 'şehirde hız' içeriği çekeceğim. Ben şu köşede kayıttayım, sen arabayla önümden hızlı geç. Gerçekten hızlı. Annem izliyor, ayıp olmasın."],['sen',"Polis?"],['sq_selin',"Sadece bir geçiş. Sonra arkaya binip drift çekeceğiz. Sakın kaza yapma, telefon kiralık değil ama taksitli."]],
 outro:[['sq_selin',"Bak bak bak! İzlenme artıyor! Yorumlarda 'şoför kim' diyorlar."],['sq_selin',"Seni etiketleyeyim mi, yoksa yüzünü bulanıklaştırayım mı?",{opts:[{t:'Etiketle, tanınayım',fn:function(){ if(window.fame!==undefined) fame+=4; if(window.civilPost) civilPost('@selinsokakta','Bugünkü şoförüm Yeditepe\'nin en sakin adamı sandım. Değilmiş. Midem hâlâ ikinci virajda. 🎥 #drift #yeditepe',{likes:4200,good:true}); },next:[['sq_selin',"Etiketledim! Yarın sokakta 'sen o değil misin' diyecekler. Alışırsın."]]},{t:'Bulanıklaştır, gizli kalayım',fn:function(){ addMoney(150,pl.x,pl.y-20); if(window.civilPost) civilPost('@selinsokakta','Gizemli şoförümüz kimliğini saklamak istedi. Ben de saygı duydum. Ama araba çok hızlıydı. 🎥 #yeditepe',{likes:2100,good:true}); },next:[['sq_selin',"Gizemli şoför! Bu daha iyi tuttu bile. Al, sponsor parasından payın."]]}]}]],
 start:function(A){ var c=SQC.sq_selin; A.phase=0; A.drift=0; var ln=sqLane(c); A.cam={x:ln.x,y:ln.y,n:'Selin\'in kamerası'}; A.lh=null; },
 upd:function(A,dt){ var c=SQC.sq_selin, v=pl.veh;
   if(A.phase===0){ A.tgt=A.cam; A.obj=v?'Kameranın önünden hızlı geç (en az 300)':'Bir araba bul'; A.bar=null;
     if(v){ var s=sqSpd(v), d=dist(v.x,v.y,A.cam.x,A.cam.y); A.bar={l:'Hız '+floor(s)+' / 300',v:s/300,c:s>=300?'#2ecc71':'#fd79a8'};
       if(d<80&&!A.near){ A.near=1; if(s>=300){ A.phase=1; storyCall('sq_selin',"EVET! Bu harika oldu! Dur, arkaya biniyorum, ikinci sahne.",4); sfx('ok'); for(var i=0;i<6;i++) addPart(c.x,c.y-10,rnd(-30,30),rnd(-60,-20),0.5,3,'#ffffff',0); } else storyCall('sq_selin',pick(["Yavaş! Bunu annem de yapar. Bir daha.","Bu hız değil, bu park manevrası. Tekrar!"]),3.5); }
       if(d>160) A.near=0; }
     return null; }
   if(A.phase===1){ sqComp(c,dt); if(!c.inCar){ A.tgt=c; A.obj='Selin\'i arabaya al'; A.bar=null; return null; } A.phase=2; A.lh=v.hp; }
   if(A.phase===2){ sqComp(c,dt); if(!c.inCar){ A.tgt=c; A.obj='Selin indi, onu geri al'; return null; } var s2=sqSpd(v), slip=abs(angDiff(v.a,atan2(v.vy,v.vx)));
     if(v.hp<A.lh-6){ A.dmg=(A.dmg||0)+(A.lh-v.hp); storyCall('sq_selin',pick(["Telefon! Telefon uçtu!","Bu kısmı keseriz, sorun yok... sorun var aslında."]),2.5); } A.lh=v.hp;
     if(A.dmg>60) return "Selin: 'Telefonum çatladı. Çekim iptal, hikâye bitti.'";
     if(s2>170&&slip>0.38){ A.drift+=dt; if(!A.dc||A.dc<time){ A.dc=time+2.5; vehSay(v,pick(['Aaaa!','Çekiyorum çekiyorum!','Bu tutar!']),1.4); } }
     A.bar={l:'Drift görüntüsü',v:A.drift/3,c:'#fd79a8'}; A.tgt=null; A.obj='Arka koltuk çekimi: drift yap (el freni + direksiyon)';
     if(A.drift>=3){ A.phase=3; storyCall('sq_selin',"Tamam tamam, yeter! Midem içerikle doldu. Beni kafeye geri bırak.",4); } return null; }
   sqComp(c,dt); var hm={x:c.hx,y:c.hy,n:'Selin\'in kafesi'}; A.tgt=hm; A.obj='Selin\'i Yeşiltepe\'deki kafesine bırak'; A.bar=null; if(c.inCar&&sqHere(hm,100,30)) return 'win'; return null; },
 draw:function(A){ if(A.phase===0&&A.cam){ ctx.strokeStyle='rgba(253,121,168,.85)'; ctx.lineWidth=3; ctx.setLineDash([8,6]); ctx.beginPath(); ctx.arc(A.cam.x,A.cam.y,80,0,TAU); ctx.stroke(); ctx.setLineDash([]); } },
 done:function(A){ sqHome('sq_selin'); }},

// 4) Senetçi Kemal — Senet Günü
{k:'kemal',giver:'sq_kemal',title:'Senet Günü',area:'Eski Çarşı',reward:600,rep:3,unlock:'Kemal\'den tahsilat işi alabilirsin',
 short:'Kemal üç senet tahsil etmek istiyor: kırtasiyeci, kaçak Tuncay ve Saniye Teyze. Hangisine nasıl davranacağın sana kalmış.',
 intro:[['sq_kemal',"Delikanlı. Bana yardım et, ben de sana. Üç senet var, üçü de 'ayın beşi' dedi. Bugün ayın yirmisi."],['sq_kemal',"Kırtasiyeci öder, sadece utanıyor. Tuncay kaçar, o hep kaçar. Saniye Teyze... ona sen git. Ben gidemiyorum, yüzüme bakıyor."],['sen',"Zor kullanmak yok, değil mi?"],['sq_kemal',"Ben tefeci değilim, hatırlatıcıyım. Kimseyi hastanelik etme. Hastaneden para çıkmıyor."]],
 outro:[['sq_kemal',"Hesap tamam mı bakalım..."]],
 start:function(A){ var c=SQC.sq_kemal; A.step=0; A.got=0;
   A.d1=sqBld(/Kırtasiye|Kitabevi|Bakkal|Kuruyemiş/,c.x,c.y,250,1400); var d2=sqBld(/Pide|Börek|Döner|Kebap/,c.x,c.y,400,1600,[A.d1.n]); A.d2={x:d2.x,y:d2.y,n:'Tuncay ('+d2.n+')'}; var s3=randomSidewalkPoint(c.x,c.y,500,1200); A.d3={x:s3.x,y:s3.y,n:'Saniye Teyze'}; },
 upd:function(A,dt){ var c=SQC.sq_kemal;
   if(A.step===0){ A.tgt=A.d1; A.obj='1/3 · '+A.d1.n+' (yaya git)'; if(sqHere(A.d1,46)&&!pl.veh){ A.step=-1; showDialog([['_',A.d1.n+'. Tezgâhın arkasında gözlüklü bir adam, defter düzeltiyor.'],['sen',"Kemal gönderdi."],['sq_banka',"Biliyorum, biliyorum. Al, iki yüz elli. Ona söyle: faiz diye bir şey var ama vicdan diye de bir şey var."]],function(){ A.got+=250; A.step=1; floatText(pl.x,pl.y-20,'+₺250 (Kemal\'in)','#ffd23f'); }); } return null; }
   if(A.step===1){ A.tgt=A.d2; A.obj='2/3 · Tuncay\'ı bul'; if(dist(pl.x,pl.y,A.d2.x,A.d2.y)<220){ var p=spawnStoryPed(A.d2.x+rnd(-20,20),A.d2.y+10,{role:'runner',faction:'none',hp:60}); p.name='Kaçak Tuncay'; p.col='#00b894'; p.pants='#2d3436'; say(p,'Kemal mi gönderdi?! Ben yokum!',2.5); A.run=p; A.step=2; A.rt=0; } return null; }
   if(A.step===2){ var p=A.run; A.rt+=dt; A.tgt=p; A.obj='2/3 · Tuncay\'ı yakala (yaya, yanına kadar)';
     if(p.state==='dead') return "Tuncay'ı hastanelik ettin. Kemal: 'Ben para istedim, olay değil.'";
     if(dist(p.x,p.y,pl.x,pl.y)>1100) return 'Tuncay kayıplara karıştı. Yine.';
     if(p.gaveUp||(!pl.veh&&dist(p.x,p.y,pl.x,pl.y)<24)){ storyRelease(p); p.state='talk'; p.talkT=3; A.step=-1; showDialog([['_','Tuncay nefes nefese duvara yaslanıyor.'],['sen',"Kemal'in senedi."],['_',"'Tamam! Tamam! Kartla olur mu? Olmaz mı? Peki, nakit. Üç yüz. Ama bir dakika, bir daha say. Evet, üç yüz.'"]],function(){ A.got+=300; A.step=3; floatText(pl.x,pl.y-20,'+₺300 (Kemal\'in)','#ffd23f'); A.run=null; }); }
     return null; }
   if(A.step===3){ if(!SQC.sq_saniye){ sqMk('sq_saniye',A.d3.x,A.d3.y,true); } var s=SQC.sq_saniye; A.tgt={x:s.x,y:s.y,n:'Saniye Teyze'}; A.obj='3/3 · Saniye Teyze (yaya)';
     if(sqHere(s,46)&&!pl.veh){ A.step=-1; var canPay=money>=400; sqTalk([['sq_saniye',"Hoş geldin evladım. Kemal'den geldin, biliyorum. Otur, çay koyayım."],['sq_saniye',"Emekli maaşı gelince öderim dedim. Maaş geldi, ilaç parası çıktı, elektrik çıktı... Dört yüz lira kaldı bende, o da kira için."],['sen',"...",{opts:[{t:'Senedi tahsil et (₺400)',fn:function(){ A.choice='press'; A.got+=400; },next:[['sq_saniye',"Al evladım. Sen de işini yapıyorsun. Çayını içmeden gitme ama."]]},{t:canPay?'Borcunu ben öderim (₺400)':'Borcunu ben öderim (paran yetmiyor)',fn:function(){ if(money>=400){ money-=400; A.choice='pay'; A.got+=400; } else { A.choice='tear'; } },next:[['sq_saniye',"Olmaz öyle şey... Ama... Allah senden razı olsun. Annene selam söyle, iyi yetiştirmiş."]]},{t:'Kemal\'le ben konuşurum',fn:function(){ A.choice='tear'; },next:[['sq_saniye',"Kemal kötü çocuk değil aslında. Annesi benim komşumdu. Söyle ona, bayramda elimi öpmeye gelsin, o zaman konuşuruz."]]}]}]],function(){ A.step=4; }); }
     return null; }
   if(A.step===4){ A.tgt={x:c.x,y:c.y,n:'Senetçi Kemal'}; A.obj='Kemal\'e dön · topladığın: '+fmtMoney(A.got); if(sqHere(c,50)&&!pl.veh) return 'win'; }
   return null; },
 outroFn:function(A){ var t=A.choice;
   if(t==='press'){ A.reward=600; A.rep=-4; return [['sq_kemal',"Hepsi tamam. Saniye Teyze de mi ödedi? ...Peki."],['sq_kemal',"Al payını. Gece uyuyabilecek misin? Ben uyuyamıyorum zaten, alışkınım."]]; }
   if(t==='pay'){ A.reward=650; A.rep=8; return [['sq_kemal',"Saniye Teyze ödemiş, hem de tam. Nasıl yani? Sen mi verdin?"],['sq_kemal',"...Neyse. Payın bu, üstüne de bir şey koydum. Kimseye söyleme, adım çıkmasın iyi adama."]]; }
   A.reward=300; A.rep=7; return [['sq_kemal',"Saniye Teyze'nin senedi? Ne demek 'bayramda elini öp'?"],['sq_kemal',"Annem de aynısını söylerdi... Peki. Bu senede 'ödenmiştir' yazıyorum. Ben mi yazdım bunu? Yaşlanıyorum."],['sq_kemal',"Payın az ama helal. Git hadi, gözüm yaşarmadan."]]; },
 done:function(A){ if(A.run) storyRelease(A.run); sqDrop('sq_saniye'); }},

// 5) Turist Hans — Kayıp Turist
{k:'hans',giver:'sq_hans',title:'Martı Nerede?',area:'Sahil Mahallesi',reward:350,rep:5,unlock:'Turistler artık sana yol soruyor',
 short:'Hans otelinin yolunu kaybetmiş ama önce iki yeri görmek istiyor. Yanından ayırma, fotoğraf çektir, Otel Martı\'ya bırak.',
 intro:[['sq_hans',"Entschuldigung... Pardon! Ben... kayıp. Otel adı 'Martı'. Martı nedir? Kuş mu? Burada bütün kuşlar martı!"],['sq_hans',"Ama önce cami görmek istiyorum. Ve çarşı. Rehber kitap 'mutlaka' diyor. Kitap çok şey diyor."],['sen',"Peşimden gel. Arabaya binersek daha çabuk."],['sq_hans',"Sehr gut! Ama yavaş lütfen. Ben Almanya'da otobanda da yavaş giderim."]],
 outro:[['sq_hans',"Otel Martı! Martı burada! Gerçekten kuş var, çatıda. Mükemmel."],['sq_hans',"Bu fotoğraflar... Annem 'çok güzel ama sen yoksun' diyecek. Bir de beraber çekelim."],['sq_hans',"Bahşiş! Avro ama... Burada avroyu herkes seviyor, değil mi? Danke, Freund."]],
 start:function(A){ var c=SQC.sq_hans; A.stops=[]; var m=sqBlockFront(9,2); A.stops.push({x:m.x,y:m.y,n:'Yeditepe Camii',line:"Çok güzel! Ayakkabı çıkarmak lazım, biliyorum. Çoraplarım... bugün uyumlu değil. Dışarıdan çekeyim."});
   var bz=sqBlockFront(3,6); A.stops.push({x:bz.x,y:bz.y,n:'Kapalı Çarşı',line:"Adam bana bir halı gösterdi, 'sana özel fiyat' dedi. Herkese özel fiyat diyor, ben duydum. Ama çay verdi, çok kibar."});
   if(dist(c.x,c.y,A.stops[1].x,A.stops[1].y)<dist(c.x,c.y,A.stops[0].x,A.stops[0].y)) A.stops.reverse();
   var o=sqBld(/Otel/,c.x,c.y,0,9000); A.hotel={x:o.x,y:o.y,n:o.n}; A.i=0; A.hold=0; A.lost=0; },
 upd:function(A,dt){ var c=SQC.sq_hans; sqComp(c,dt);
   var d=dist(c.x,c.y,pl.x,pl.y); if(d>500&&!c.inCar){ A.lost+=dt; A.obj='Hans geride kaldı! Yanına dön'; A.tgt=c; if(A.lost>25) return 'Hans yine kayboldu. Bu sefer otobüse binmiş.'; return null; } A.lost=0;
   var st=A.i<A.stops.length?A.stops[A.i]:A.hotel; A.tgt=st; A.obj=(A.i<A.stops.length?('Hans\'ı gezdir: '+st.n+' ('+(A.i+1)+'/2)'):('Hans\'ı otele bırak: '+st.n));
   if(sqHere(st,120,30)&&dist(c.x,c.y,st.x,st.y)<160){ A.hold+=dt; A.bar2={l:'Fotoğraf',v:A.hold/1.5,c:'#ffeaa7'};
     if(A.hold>=1.5){ A.hold=0; A.bar2=null; if(A.i>=A.stops.length) return 'win'; storyCall('sq_hans',st.line,6.5); sfx('ok'); cam.flash=(cam.flash||0); for(var k=0;k<10;k++) addPart(c.x,c.y,rnd(-40,40),rnd(-40,40),0.25,3,'#ffffff',0); A.i++; } } else { A.hold=0; A.bar2=null; }
   return null; },
 done:function(A,win){ sqHome('sq_hans'); if(win){ addMoney(120,pl.x,pl.y-36); } }},

// 6) Muhtar Hayri — Mahalle Dertleri
{k:'hayri',giver:'sq_hayri',title:'Muhtarın Bir Günü',area:'Çınaraltı',reward:500,rep:10,unlock:'Muhtar arada duyuru işi verir (telefon)',
 short:'Çöp kamyonunun yolunu kesen arabayı otoparka çek, iki komşunun ceviz ağacı kavgasını çöz, duyuruları panolara as.',
 intro:[['sq_hayri',"Gel evladım, gel. Muhtarlık dediğin üç şeydir: dert, dert, bir de mühür."],['sq_hayri',"Bir: biri arabasını çöp kamyonunun önüne park etmiş, anahtarı da üstünde bırakmış. Kendisi 'beş dakika' diye berbere girmiş. İki saat oldu."],['sq_hayri',"İki: Ali Bey'le Ayten Hanım yine ceviz ağacına kavga ediyor. Üç: su kesintisi duyurusu, panolara. Ben gidersem 'muhtar da hep geziyor' derler."]],
 outro:[['sq_hayri',"Kamyon geçti, komşular barıştı, duyurular asıldı. Bugün mahalle on yaş gençleşti, ben beş yaş yaşlandım."],['sq_hayri',"Al, bu muhtarlık bütçesinden değil, benim cebimden. Fiş isteme."]],
 start:function(A){ var c=SQC.sq_hayri; A.step=0; var s=randomSidewalkPoint(c.x,c.y,200,450), ln=sqLane(s); A.car=sqParked('araba',ln.x,ln.y,ln.a,'#b2bec3'); A.truck=sqParked('kamyonet',ln.x-cos(ln.a)*90,ln.y-sin(ln.a)*90,ln.a,'#27ae60'); vehSay(A.truck,'Bu araba kimin?!',4);
   var op=randomNodePoint(A.car.x,A.car.y,350,700); A.park={x:op.x+LANE*1.6,y:op.y+LANE*1.6,n:'Otopark'}; var np=randomSidewalkPoint(c.x,c.y,350,800); A.kav={x:np.x,y:np.y,n:'Ceviz ağacı'};
   A.pano=[]; for(var k=0;k<4;k++){ var q=randomSidewalkPoint(c.x,c.y,250,1000); A.pano.push({x:q.x,y:q.y,n:'Pano',ok:false}); } A.T=100; },
 upd:function(A,dt){ var c=SQC.sq_hayri;
   if(A.step===0){ if(A.car.dead) return 'Arabayı yaktın. Sahibi berberden çıktı, sakalı yarım.'; if(pl.veh!==A.car){ A.tgt=A.car; A.tgt.n='Yolu kesen araba'; A.obj='1/3 · Yolu kesen arabaya bin'; return null; }
     A.tgt=A.park; A.obj='1/3 · Arabayı otoparka çek'; if(dist(A.car.x,A.car.y,A.park.x,A.park.y)<70&&sqSpd(A.car)<25){ A.step=1; sfx('ok'); storyCall('sq_hayri',"Sahibi aradı: 'Arabam nerede?' dedi. 'Otoparkta, hayatında ilk defa' dedim.",5); if(A.truck){ vehSay(A.truck,'Nihayet!',2); A.truck.keep=false; } } return null; }
   if(A.step===1){ if(!SQC.sq_ali){ sqMk('sq_ali',A.kav.x-16,A.kav.y,true); sqMk('sq_ayten',A.kav.x+16,A.kav.y,true); SQC.sq_ali.a=0; SQC.sq_ayten.a=PI; }
     A.tgt=A.kav; A.obj='2/3 · Ceviz ağacı kavgası (yaya git)';
     if(sqHere(A.kav,60)&&!pl.veh){ A.step=-1; sqTalk([['sq_ayten',"Muhtar mı gönderdi seni? Bak evladım, bu adamın ağacının yaprakları her sonbahar benim balkonuma düşüyor!"],['sq_ali',"Ağaç benim değil, Allah'ın! Yaprak da rüzgârın! Ceviz düşünce toplamayı biliyorsun ama Ayten Hanım!"],['sq_ayten',"Ceviz balkona düşüyorsa benim cevizimdir!"],['sen',"Bir dakika...",{opts:[{t:'Ağacı budatalım, ikiniz de rahat edin',fn:function(){ A.kc=1; },next:[['sq_ali',"Budatalım... Peki. Ama babam dikti bu ağacı, usta dikkatli kessin."],['sq_ayten',"Ben de çay koyarım ustaya. Kavga ettik diye insanlığı bırakmadık."]]},{t:'Yaprağı Ali Bey süpürsün, cevizi Ayten Hanım toplasın',fn:function(){ A.kc=2; },next:[['sq_ayten',"...Bu adil. Cevizden de ona bir kese yaparım, ağzı tatlansın."],['sq_ali',"Süpürgem var zaten. Kırk yıldır süpürüyorum, ilk defa biri teşekkür edecek."]]}]}]],function(){ A.step=2; A.T=100; }); }
     return null; }
   if(A.step===2){ var left=A.pano.filter(function(p){ return !p.ok; }); A.T-=dt; A.bar={l:'Duyuru süresi '+sqTimeStr(A.T),v:A.T/100,c:'#81ecec'}; if(A.T<=0) return 'Su kesildi, duyuru yetişmedi. Mahalle muhtarlığa yürüdü.';
     left.forEach(function(p){ if(dist(pl.x,pl.y,p.x,p.y)<60){ p.ok=true; sfx('ok'); floatText(p.x,p.y-14,'Duyuru asıldı','#81ecec'); } });
     left=A.pano.filter(function(p){ return !p.ok; }); if(!left.length){ A.step=3; A.bar=null; return null; }
     var b=null,bd=1e9; left.forEach(function(p){ var d=dist(p.x,p.y,pl.x,pl.y); if(d<bd){bd=d;b=p;} }); A.tgt=b; A.obj='3/3 · Duyuruları as: '+(4-left.length)+'/4'; return null; }
   if(A.step===3){ A.tgt={x:c.x,y:c.y,n:'Muhtar Hayri'}; A.obj='Muhtar\'a dön'; if(sqHere(c,60,30)) return 'win'; }
   return null; },
 draw:function(A){ if(A.step===2) A.pano.forEach(function(p){ if(p.ok) return; ctx.fillStyle='#795548'; ctx.fillRect(p.x-2,p.y-16,4,16); ctx.fillStyle='#ecf0f1'; ctx.fillRect(p.x-9,p.y-26,18,12); ctx.strokeStyle='rgba(129,236,236,.8)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(p.x,p.y,24+sin(time*4)*3,0,TAU); ctx.stroke(); });
   if(A.step===0&&A.park){ ctx.strokeStyle='rgba(129,236,236,.8)'; ctx.lineWidth=2.5; ctx.setLineDash([6,5]); ctx.strokeRect(A.park.x-40,A.park.y-30,80,60); ctx.setLineDash([]); ctx.fillStyle='rgba(129,236,236,.85)'; ctx.font='bold 18px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('P',A.park.x,A.park.y); } },
 marks:function(A){ return A.step===2?A.pano.filter(function(p){ return !p.ok; }):[]; },
 done:function(A){ sqDrop('sq_ali'); sqDrop('sq_ayten'); if(A.car&&pl.veh!==A.car) sqRel(A.car); if(A.truck) A.truck.keep=false; }},

// 7) Paket Burak — Kurye Düellosu
{k:'burak',giver:'sq_burak',title:'Kurye Düellosu',area:'Merkez Mahallesi',reward:400,rep:4,unlock:'Burak\'tan kurye işi alabilirsin',
 short:'Rakip kurye Burak meydan okuyor: aynı restorandan iki paket, iki adres. Önce teslim eden kazanır. Yedek motor ondan.',
 intro:[['sq_burak',"Sen şu her işe koşan çocuksun, değil mi? Ben Burak. Bu mahallede paket bendense, ben paketim."],['sq_burak',"Bir iddia: aynı restorandan iki sipariş çıkıyor, adresler yan yana. Önce teslim eden kazanır. Al, yedek motor; adil olsun."],['sen',"Kural var mı?"],['sq_burak',"Kural mı? Müşteri beş yıldız verirse kural yok. Hadi, motor ısındı."]],
 outro:[['sq_burak',"Hah! Kurye dediğin böyle olur. Ben virajda yavaşladım, o kadar... Tamam, sen hızlıydın."],['sq_burak',"Yarın yine. Bu sefer yağmurda. İş istersen gel, bende sipariş çok, vakit az."]],
 start:function(A){ var c=SQC.sq_burak, ln=sqLane(c); A.moto=sqParked('motor',ln.x,ln.y,ln.a,'#e17055'); var r=sqBld(/Kebap|Döner|Pide|Börek|Lokanta/,c.x,c.y,500,1100); A.rest={x:r.x,y:r.y,n:r.n}; var ad=randomSidewalkPoint(r.x,r.y,1300,1900); A.addr={x:ad.x,y:ad.y,n:'Teslimat adresi'};
   var bl=sqLane({x:c.x+30,y:c.y}); A.bv=sqRacer('motor',bl.x+(bl.a?0:LANE),bl.y+(bl.a?LANE:0),bl.a,'#d63031',280); A.bv.goal={x:A.rest.x,y:A.rest.y,r:30}; chooseNext(A.bv); SQC.sq_burak.inCar=true; A.phase=0; A.bt=0; },
 upd:function(A,dt){ var v=A.bv;
   if(v.dead||stalled(v)){ if(!A.st){ A.st=1; storyCall('sq_burak',"Ayıp! ...Ama kurye savaşında her şey mubah, haklısın. Teslim et bakalım.",4.5); if(!v.dead) stallCar(v); } }
   else if(A.bphase!==2){ var g=A.bphase===1?A.addr:A.rest; sqUnstick(v,dt,g,280); v.goal.x=g.x; v.goal.y=g.y; if(dist(v.x,v.y,g.x,g.y)<150){ if(!A.bphase){ A.bphase=1; A.bt=time+4; v.halt=true; vehSay(v,'Paketi aldım! Görüşürüz!',2.5); } else { A.bphase=2; } } if(A.bphase===1&&time>A.bt&&v.halt){ v.halt=false; v.goal={x:A.addr.x,y:A.addr.y,r:30}; chooseNext(v); } }
   if(A.bphase===2) return "Burak teslim etti, müşteri beş yıldız verdi. 'Yarın yine' dedi, sırıtarak.";
   if(A.phase===0){ A.tgt=A.rest; A.obj='Restorana git, paketi al: '+A.rest.n; if(sqHere(A.rest,70,40)){ A.phase=1; sfx('ok'); floatText(pl.x,pl.y-20,'Paket alındı','#fab1a0'); } return null; }
   A.tgt=A.addr; A.obj='Paketi teslim et — Burak\'tan önce!'; var dB=dist(v.x,v.y,A.addr.x,A.addr.y), dP=dist(pl.x,pl.y,A.addr.x,A.addr.y); A.bar={l:dP<dB?'Öndesin':'Burak önde',v:clamp(0.5+(dB-dP)/1600,0,1),c:dP<dB?'#2ecc71':'#e17055'};
   if(sqHere(A.addr,70,40)) return 'win'; return null; },
 marks:function(A){ return A.bv&&!A.bv.dead?[A.bv]:[]; },
 draw:function(A){ var v=A.bv; if(v&&!v.dead){ ctx.fillStyle='rgba(0,0,0,.55)'; ctx.font='bold 9px system-ui'; var w=ctx.measureText('Paket Burak').width+8; rr(ctx,v.x-w/2,v.y-30,w,12,5); ctx.fill(); ctx.fillStyle='#fab1a0'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('Paket Burak',v.x,v.y-23.5); } },
 done:function(A){ SQC.sq_burak.inCar=false; sqHome('sq_burak'); if(A.bv){ A.bv.keep=false; if(!A.bv.dead&&A.bv.driver==='npc') sqRel(A.bv); } if(A.moto&&pl.veh!==A.moto) A.moto.keep=false; }},

// 8) Drift Deniz — Kuzenin Arabası (gece yarışlarının arka sokağı)
{k:'deniz',giver:'sq_deniz',title:'Kuzenin Arabası',area:'Eski Liman',reward:900,rep:6,unlock:'Deniz: "Gece yarışlarında senin adını söyleyeceğim." (Sahil Yolu, 21:00 sonrası)',
 short:'Deniz, kuzeninin arabasını bahiste Turbo Kenan\'a kaptırdı. Arabayı Kenan\'ın limandaki garajından al, peşindekileri ekip çizdirmeden getir.',
 intro:[['sq_deniz',"Sen yenisin. Herkes yeni başlar, çoğu da yeni bırakır."],['sq_deniz',"Dün gece Turbo Kenan'a bahiste kaybettim. Kendi arabamı değil... kuzenimin arabasını. Kuzenim bilmiyor. Pazar günü düğünde soracak."],['sen',"Ne istiyorsun?"],['sq_deniz',"Araba Kenan'ın garajında, Eski Liman'da. Anahtar kontakta; Kenan kimsenin cesaret edemeyeceğini sanıyor. Al getir. Adamları kovalar, trafikte kaybet. Çizdirme, kaportacı da kuzenim."]],
 outro:[['sq_deniz',"Bu o! Ayna yerinde, jant yerinde, kuzenimin tespihi bile yerinde."],['sq_deniz',"Kenan şimdi 'bahis bahistir' diye ağlar. Bahis bahistir ama araba kuzenin. Bu mahallede kural bu."],['sq_deniz',"Gece Sahil Yolu'nda yarışlar var, 21:00'den sonra. Gelirsen adını söylerim. Ama bu sefer kendi arabanla."]],
 start:function(A){ var best=null,bd=1e9; for(var i=1;i<=3;i++) for(var j=10;j<=12;j++){ var x=nodeX(i)+T*2.6, y=nodeY(j)+LANE*0.5, d=dist(x,y,pl.x,pl.y); if(d>900&&d<bd&&tget(floor(x/T),floor(y/T))===ROAD){ bd=d; best={x:x,y:y}; } } if(!best) best={x:nodeX(2)+T*2.6,y:nodeY(11)+LANE*0.5};
   A.car=sqParked('spor',best.x,best.y,0,'#0984e3'); A.car.n='Kuzenin arabası'; A.men=[]; for(var k=0;k<2;k++){ var s2=randomSidewalkPoint(best.x,best.y,30,120); var p=spawnStoryPed(s2.x,s2.y,{role:'idle',faction:'none',hp:50}); p.name='Kenan\'ın adamı'; p.col='#d63031'; p.pants='#111'; A.men.push(p); }
   A.phase=0; A.lost=0; A.ch=[]; A.lh=A.car.hp; },
 upd:function(A,dt){ var v=A.car, c=SQC.sq_deniz; if(v.dead) return 'Kuzenin arabası yandı. Deniz Pazar günü düğüne gitmeyecek.';
   if(A.phase===0){ A.tgt=v; A.obj='Eski Liman: kuzenin arabasına bin'; if(!A.warn&&dist(pl.x,pl.y,v.x,v.y)<260){ A.warn=1; A.men.forEach(function(p){ say(p,pick(['Kenan Abi\'nin arabası bu, bakma bile.','Yürü git, burada izlenecek bir şey yok.']),3); }); }
     if(pl.veh===v){ A.phase=1; A.men.forEach(function(p){ say(p,'Kenan Abi! Arabayı alıyorlar!',2.5); storyRelease(p); }); storyCall('sq_deniz',"Aldın mı?! Kenan'ın adamları arabaya atladı, iki tane. Ekip onları, sonra bana gel.",5);
       for(var k=0;k<2;k++){ var h=spawnStoryCar(k?'suv':'spor',380,700,k?'#2d3436':'#d63031',k?270:300); h.goal={x:pl.x,y:pl.y,r:0}; chooseNext(h); A.ch.push(h); } } return null; }
   if(pl.veh!==v){ A.out=(A.out||0)+dt; A.tgt=v; A.obj='Kuzenin arabasına geri bin!'; if(A.out>20) return 'Arabayı bırakıp gittin. Kenan\'ın adamları geri götürdü.'; } else A.out=0;
   if(v.hp<A.lh-5&&!A.ct||v.hp<A.lh-5&&A.ct<time){ A.ct=time+5; storyCall('sq_deniz',pick(["Kaporta! Kuzenim her çiziği ezbere bilir!","O ses neydi? Söyleme, bilmek istemiyorum."]),3); } A.lh=v.hp;
   if(A.phase===1){ var act=A.ch.filter(function(h){ return !h.dead&&!h._stalled; }), near=0;
     act.forEach(function(h){ if(stalled(h)){ stallCar(h); return; } h.goal.x=pl.x; h.goal.y=pl.y; h.halt=false; if(dist(h.x,h.y,pl.x,pl.y)<650) near++; });
     if(!near) A.lost+=dt; else A.lost=max(0,A.lost-dt*0.5); A.bar={l:'Takipçileri ek',v:A.lost/6,c:'#74b9ff'}; A.tgt=null; A.obj='Kenan\'ın adamlarını ek (uzaklaş ya da durdur)';
     if(A.lost>=6||!act.length){ A.phase=2; A.bar=null; A.ch.forEach(function(h){ if(!h.dead&&!h._stalled) relCar(h); }); storyCall('sq_deniz',"Kenan aradı, küfretti. Demek ektin. Gel, eski iskelenin oradayım.",4.5); } return null; }
   var hm={x:c.x,y:c.y,n:'Drift Deniz'}; A.tgt=hm; A.obj='Arabayı Deniz\'e getir'; A.bar={l:'Kaporta',v:v.hp/v.P.hp,c:v.hp>v.P.hp*0.5?'#74b9ff':'#e17055'};
   if(sqHere(hm,110,30)&&pl.veh===v){ A.bonus=v.hp<v.P.hp*0.5?-300:0; return 'win'; } return null; },
 marks:function(A){ return (A.ch||[]).filter(function(h){ return !h.dead&&!h._stalled; }); },
 done:function(A,win){ (A.men||[]).forEach(storyRelease); (A.ch||[]).forEach(function(h){ if(!h.dead) relCar(h); }); if(A.car){ if(win&&pl.veh===A.car) exitVehicle(true); A.car.keep=false; if(win){ A.car.owned=false; } } if(win&&A.bonus) toast('Kaporta parası kesildi: '+fmtMoney(-A.bonus),3); }},

// 9) Balıkçı Yusuf Dede — Taze Balık
{k:'yusuf',giver:'sq_yusuf',title:'Taze Balık',area:'Sahil Mahallesi',reward:380,rep:6,unlock:'Yusuf Dede\'nin selamı var: lokantalarda indirim yüzü',
 short:'Yusuf Dede\'nin sabah avı üç lokantaya gidecek. Buz eriyor: tazelik bitmeden ve kasaları ezmeden ulaştır.',
 intro:[['sq_yusuf',"Hayırlı işler evlat. Bak, kasalar hazır. Üç lokantaya gidecek, oğlan bugün askerlik yoklamasına gitti."],['sq_yusuf',"Buz koydum ama buz da balık gibi: zamanla gidiyor. Bir de sarsma, levrek ezilirse fiyatı yarıya iner. Lokantacı fark eder, müşteri etmez ama."],['sen',"Arabaya yükleyelim."],['sq_yusuf',"Elli yıldır bu iskelede balık tutarım. Denizden çok beklemeyi öğrendim. Sen beklemeyi öğrenme, yetiştir."]],
 outro:[['sq_yusuf',"Üç lokanta da aradı, 'Yusuf Dede balık yine taze' demişler. Yine. Sanki eskiden bayatmış gibi."],['sq_yusuf',"Al evlat. Para bu, bir de akşamlık iki istavrit. Kızart, limon sık, bir de çay demle. Dünya o zaman güzel."]],
 start:function(A){ var c=SQC.sq_yusuf; A.crate={x:c.x+30,y:c.y-T*1.2,n:'Balık kasaları'}; A.phase=0; A.fresh=100; A.stops=[]; var used=[], from={x:c.x,y:c.y};
   for(var k=0;k<3;k++){ var b=sqBld(/Balık|Lokanta|Kebap|Pide|Döner|Börek/,from.x,from.y,350,1400,used); used.push(b.n); A.stops.push({x:b.x,y:b.y,n:b.n}); from=b; } A.i=0; A.lh=null; A.pay=0; },
 upd:function(A,dt){ var v=pl.veh;
   if(A.phase===0){ A.tgt=A.crate; A.obj=v?'Kasaları yüklemek için iskeleye yanaş':'Araç bul, iskeleye yanaş'; if(v&&sqHere(A.crate,110,30)){ A.phase=1; A.veh=v; A.lh=v.hp; sfx('ok'); floatText(pl.x,pl.y-20,'Kasalar yüklendi','#a5d8ff'); } return null; }
   if(pl.veh!==A.veh){ A.tgt=A.veh; A.obj='Kasalar arabada! Geri dön'; if(A.veh.dead) return 'Araba yandı, balıklar ızgara oldu. Erken.'; } else {
     if(A.veh.hp<A.lh){ var d=A.lh-A.veh.hp; A.fresh-=d*0.9; if(d>4) storyCall('sq_yusuf',pick(["Levrekler! Levrekler ezildi!","Evlat, kasalar uçuyor, sen de yavaş uç."]),2.5); } A.lh=A.veh.hp;
     var st=A.stops[A.i]; A.tgt=st; A.obj='Teslimat '+(A.i+1)+'/3: '+st.n;
     if(sqHere(st,90,25)){ A.i++; var p=floor(40+A.fresh*0.8); A.pay+=p; addMoney(p,pl.x,pl.y-20); sfx('ok'); storyCall('sq_yusuf',pick(["Lokantacı: 'Yusuf Dede'nin balığı mı? Bakmadan alırım.'","Lokantacı kasayı kokladı, gülümsedi, hiçbir şey demedi. En iyi övgü budur.","Lokantacı: 'Dünkünden iyi.' Dün de bu adam getirmişti."]),4.5); if(A.i>=3) return 'win'; } }
   A.fresh-=dt*0.62; A.bar={l:'Tazelik',v:A.fresh/100,c:A.fresh>40?'#a5d8ff':'#e17055'}; if(A.fresh<=0) return 'Buz eridi, balık kokmaya başladı. Kediler mutlu, Yusuf Dede değil.';
   return null; },
 draw:function(A){ if(A.phase===0&&A.crate){ ctx.fillStyle='#5d8aa8'; for(var k=0;k<3;k++){ ctx.fillRect(A.crate.x-14+k*10,A.crate.y-6-(k%2)*4,9,9); } } },
 done:function(A){}},

// 10) Damat Oğuz — Düğün Krizi
{k:'oguz',giver:'sq_oguz',title:'Düğün Krizi',area:'Yeşiltepe',reward:850,rep:8,unlock:'Düğünde halay başı oldun (ve bunu herkes çekti)',
 short:'Gelin arabası yolda kaldı, nikah memuru bekliyor. Gelini kuaförden al, yüzükleri unutma, süsleri dökmeden salona yetiştir.',
 intro:[['sq_oguz',"Abi, kardeşim, birader! Ne dersen. Gelin arabasının şoförü 'kahve içip geliyorum' dedi, telefonu kapalı. Araba kuaförün önünde, anahtarı üstünde."],['sq_oguz',"Ebru kuaförde, saçı bitti, sabrı bitiyor. Nikah memuru iki düğün daha kıyacak, bize on dakika ayırmış."],['sen',"Yüzükler sende mi?"],['sq_oguz',"Tabii ki bende. Ceketin cebinde. Ceket... Ceket annemde. Tamam, önce Ebru, ben annemi ararım. Lütfen. Kayınpederim zaten beni sevmiyor."]],
 outro:[['sq_ebru',"Saçım bozuldu mu? Bozulmadı. Tamam. Nefes alıyorum. Nefes alıyorum."],['sq_oguz',"Yetiştik! Nikah memuru 'evet' dedi, Ebru 'evet' dedi, ben 'evet' derken sesim çatallandı. Herkes çekti tabii."],['sq_oguz',"Kayınpederim bana ilk defa gülümsedi. Sanırım seni ben sandı. Al, bu düğün takısından. Annem 'hak etti' dedi, annem kimseye öyle demez."]],
 start:function(A){ var c=SQC.sq_oguz; var k=sqBld(/Kuaför|Berber/,c.x,c.y,600,2200); A.kua={x:k.x,y:k.y,n:k.n}; var ln=sqLane(k); A.car=sqParked('araba',ln.x,ln.y,ln.a,'#f5f6fa'); A.car.deco=1; sqMk('sq_ebru',k.x+14,k.y+6,true);
   var an=sqBld(/Simit|Pastane|Çiçekçi/,k.x,k.y,300,1300,[k.n]); A.anne={x:an.x,y:an.y,n:an.n+' (Oğuz\'un annesi)'}; A.step=0; A.T=240; A.deco=100; A.lh=A.car.hp; },
 upd:function(A,dt){ var v=A.car, e=SQC.sq_ebru; if(v.dead) return 'Gelin arabası yandı. Ebru: "Bu bir işaret."';
   if(A.step>0){ A.T-=dt; A.bar={l:'Nikaha '+sqTimeStr(A.T),v:A.T/240,c:A.T>60?'#ffeaa7':'#e74c3c'}; if(A.T<=0) return 'Nikah memuru diğer düğüne geçti. Ebru bir hafta konuşmadı.'; }
   if(pl.veh===v){ if(v.hp<A.lh){ A.deco-=(A.lh-v.hp)*1.3; if(A.lh-v.hp>4) storyCall('sq_ebru',pick(["Çiçekler! ÇİÇEKLER!","Ben bu arabadan inince gelin olacağım, hurda değil!","Kurdele uçtu! Bir kurdele daha uçtu!"]),2.5); } A.bar2={l:'Gelin arabası süsleri',v:A.deco/100,c:'#fd79a8'}; } A.lh=v.hp;
   if(A.deco<=0) return 'Süsler döküldü, arabada sadece "Just Married" yazısının "Just"ı kaldı.';
   if(A.step===0){ if(pl.veh!==v){ A.tgt=v; v.n='Gelin arabası'; A.obj='Kuaförün önündeki gelin arabasına bin'; return null; } A.step=1; }
   if(A.step===1){ sqComp(e,dt,v); if(!e.inCar){ A.tgt={x:e.x,y:e.y,n:'Gelin Ebru'}; A.obj='Gelini al (yanına yanaş)'; return null; } A.step=2; sqTalk([['sq_ebru',"Sen kimsin? Şoför nerede? Oğuz mu gönderdi? Tamam, sür. Konuşma. Sür."]],function(){ storyCall('sq_oguz',"Annem aradı! Yüzükler ondaymış, ceketle beraber. "+A.anne.n.replace(' (Oğuz\'un annesi)','')+"'nın önünde bekliyor!",6); }); return null; }
   sqComp(e,dt,v);
   if(A.step===2){ A.tgt=A.anne; A.obj='Yüzükleri al: '+A.anne.n; if(sqHere(A.anne,90,30)&&e.inCar){ A.step=3; sfx('ok'); floatText(pl.x,pl.y-20,'Yüzükler alındı','#ffd23f'); storyCall('sq_anne',"Al oğlum, yüzükler burada. Oğuz'a söyle, ceketi de giysin, üşür.",4.5); } return null; }
   A.tgt=sqDugun; A.obj='Gelini salona yetiştir: '+sqDugun.n; if(sqHere(sqDugun,100,30)&&e.inCar) return 'win'; return null; },
 draw:function(A){},
 done:function(A,win){ sqDrop('sq_ebru'); if(A.car){ A.car.deco=win?2:null; sqRel(A.car); } if(win&&window.civilPost) civilPost('@ebru_oguz_evleniyor','Gelin arabamız son anda yetişti! Şoförümüz kimdi bilmiyoruz ama halayı o çekti 💍',{likes:860,good:true}); }},

// 11) Hurdacı Şükrü — Hurdanın Hikayesi
{k:'sukru',giver:'sq_sukru',title:'Hurdanın Hikayesi',area:'Sahil Mahallesi',reward:300,rep:4,unlock:'Hasarlı arabaları Şükrü\'nün hurdalığına satabilirsin',
 short:'Şükrü hurda arıyor. Yarı yarıya hasarlı bir araba getir — çalıntı olmasın, olmasın yani, sormaz ama.',
 intro:[['sq_sukru',"Gel bakalım. Ben Şükrü. Bu hurdalık babamdan kaldı, babama da dedemden. Dedem at arabası söküyordu."],['sq_sukru',"Bana yarısı ezilmiş bir araba getir. Ne kadar ezik, o kadar iyi. Ama yanmış olmasın, yanmışın kilosu düşük."],['sen',"Nereden bulayım?"],['sq_sukru',"Bu şehirde mi? Bir saat trafikte dur, kendiliğinden ezilir."]],
 outro:[['sq_sukru',"Ohoo. Ön tampon gitmiş, kaput bükülmüş, radyo hâlâ çalıyor. Arabesk de çalıyor. Tam hurda."],['sq_sukru',"Bundan sonra hasarlı ne getirirsen al. Kilosuna bakarım, kalbine değil."]],
 start:function(A){ A.tgt=sqHurda; },
 upd:function(A,dt){ var v=pl.veh; A.tgt=sqHurda; if(!v){ A.obj='Hasarlı bir araba bul (yarıdan fazla hasar)'; A.bar=null; return null; } var h=v.hp/v.P.hp; A.bar={l:'Hasar: %'+floor((1-h)*100)+' (en az %50)',v:clamp((1-h)/0.5,0,1),c:h<=0.5?'#2ecc71':'#bcaaa4'};
   A.obj=h<=0.5?'Arabayı hurdalığa getir':'Araba yeterince hasarlı değil (%50)'; if(h<=0.5&&sqHere(sqHurda,110,30)){ var vv=v; exitVehicle(true); vv.dead=true; vv.keep=false; var i=vehicles.indexOf(vv); if(i>=0) vehicles.splice(i,1); return 'win'; } return null; },
 draw:function(A){}, done:function(A){}}
];
var SQ_BY={}; SQ.forEach(function(Q){ SQ_BY[Q.k]=Q; Q.side=true; });

// ---------- tekrar edilebilir işler ----------
var SQ_VIP=[['İş insanı Tarık Bey',"Toplantıya geç kaldım ama geç kalmış gibi görünmek istemiyorum. Anlıyor musun?"],['Emekli Hakim Nevzat Bey',"Kırk yıl kürsüde oturdum. Şimdi arka koltukta oturuyorum. Sallama lütfen."],['Şarkıcı Derya (kimse tanımıyor)',"Belki tanırsınız... 'Yalnız Martı' benim. Tanımadınız. Olsun."],['Doktor Aylin Hanım',"Nöbetten çıktım, otuz saat. Uyursam uyandırmayın, sadece varınca dürtün."]];
var SQ_JOBS={
 kurye:{t:'Kurye işi',who:'sq_burak',need:'burak',start:function(A){ var r=sqBld(/Kebap|Döner|Pide|Börek|Lokanta|Simit|Pastane/,pl.x,pl.y,250,900); A.rest={x:r.x,y:r.y,n:r.n}; var a=randomSidewalkPoint(r.x,r.y,700,1600); A.addr={x:a.x,y:a.y,n:'Müşteri adresi'}; A.phase=0; A.lim=25+dist(r.x,r.y,a.x,a.y)/150; A.T=A.lim+20; },
  upd:function(A,dt){ A.T-=dt; A.bar={l:'Süre '+sqTimeStr(A.T),v:A.T/(A.lim+20),c:A.T>15?'#fab1a0':'#e74c3c'}; if(A.T<=0) return 'Sipariş soğudu, müşteri iptal etti.';
   if(A.phase===0){ A.tgt=A.rest; A.obj='Paketi al: '+A.rest.n; if(sqHere(A.rest,70,40)){ A.phase=1; sfx('ok'); } return null; }
   A.tgt=A.addr; A.obj='Paketi teslim et'; if(sqHere(A.addr,70,40)){ A.pay=floor(90+A.lim*3+A.T*4); return 'win'; } return null; }},
 vip:{t:'VIP transfer',who:'sq_rasim',need:'rasim',start:function(A){ var c=pick(SQ_VIP); A.cn=c[0]; A.cl=c[1]; var s=randomSidewalkPoint(pl.x,pl.y,300,800); A.pick={x:s.x,y:s.y,n:A.cn}; var d=randomSidewalkPoint(s.x,s.y,1100,2000); A.drop={x:d.x,y:d.y,n:'Varış noktası'}; A.phase=0; A.comfort=100; },
  upd:function(A,dt){ var v=pl.veh;
   if(A.phase===0){ A.tgt=A.pick; A.obj=v?'Müşteriyi al: '+A.cn:'VIP müşteri için bir araba bul'; if(v&&sqHere(A.pick,80,30)){ A.phase=1; A.veh=v; A.lh=v.hp; storyCall({n:A.cn,col:'#2c3e50',skin:'#e0ac85',hair:'#555',style:'short',tc:'#dfe6e9'},A.cl,5); } return null; }
   if(pl.veh!==A.veh) return 'Müşteriyi arabada bırakıp indin. Taksi çağırdı, sana bir yıldız verdi.';
   if(v.hp<A.lh) A.comfort-=(A.lh-v.hp)*1.5; A.lh=v.hp; if(sqSpd(v)>360) A.comfort-=dt*6; A.bar={l:'Müşteri memnuniyeti',v:A.comfort/100,c:A.comfort>50?'#81ecec':'#e74c3c'}; if(A.comfort<=0) return 'Müşteri: "Burada ineyim. Hayır, kalsın, yürürüm."';
   A.tgt=A.drop; A.obj='Müşteriyi bırak'; if(sqHere(A.drop,90,25)){ A.pay=floor(120+A.comfort*2.2); return 'win'; } return null; }},
 tahsilat:{t:'Tahsilat',who:'sq_kemal',need:'kemal',start:function(A){ var s=randomSidewalkPoint(pl.x,pl.y,400,1000); A.d={x:s.x,y:s.y,n:'Borçlu'}; A.phase=0; A.run=Math.random()<0.5; },
  upd:function(A,dt){ if(A.phase===0){ A.tgt=A.d; A.obj='Borçluyu bul'; if(dist(pl.x,pl.y,A.d.x,A.d.y)<200){ var p=A.run?spawnStoryPed(A.d.x,A.d.y,{role:'runner',faction:'none',hp:50}):spawnStoryPed(A.d.x,A.d.y,{role:'idle',faction:'none',hp:50}); p.name=pick(['Borçlu Cengiz','Borçlu Sinan','Borçlu Erol']); A.p=p; A.phase=1; if(A.run) say(p,pick(['Yine mi Kemal!','Ben burada değilim!']),2); } return null; }
   var p=A.p; A.tgt=p; A.obj=A.run?'Kaçıyor! Yakala (yaya)':'Borçluyla konuş (yaya, yanına git)'; if(p.state==='dead') return 'Borçlu hastanelik. Kemal: "Bu benim işim değil."'; if(dist(p.x,p.y,pl.x,pl.y)>1100) return 'Borçlu kayboldu.';
   if(p.gaveUp||(!pl.veh&&dist(p.x,p.y,pl.x,pl.y)<26)){ say(p,pick(['Tamam, al! Ayın beşi diyecektim ama...','Kemal\'e söyle, faizden konuşmayalım.','Al, ama makbuz istiyorum.']),3); storyRelease(p); A.pay=floor(rnd(140,260)); return 'win'; } return null; },
  done:function(A){ if(A.p) storyRelease(A.p); }},
 duyuru:{t:'Muhtarlık duyurusu',who:'sq_hayri',need:'hayri',start:function(A){ A.pano=[]; for(var k=0;k<4;k++){ var q=randomSidewalkPoint(pl.x,pl.y,250,1000); A.pano.push({x:q.x,y:q.y,n:'Pano',ok:false}); } A.T=110; },
  upd:function(A,dt){ A.T-=dt; A.bar={l:'Süre '+sqTimeStr(A.T),v:A.T/110,c:'#81ecec'}; if(A.T<=0) return 'Duyurular yetişmedi.'; A.pano.forEach(function(p){ if(!p.ok&&dist(pl.x,pl.y,p.x,p.y)<60){ p.ok=true; sfx('ok'); } });
   var left=A.pano.filter(function(p){ return !p.ok; }); if(!left.length){ A.pay=floor(110+A.T*2); return 'win'; } var b=null,bd=1e9; left.forEach(function(p){ var d=dist(p.x,p.y,pl.x,pl.y); if(d<bd){bd=d;b=p;} }); A.tgt=b; A.obj='Duyuruları as: '+(4-left.length)+'/4'; return null; },
  draw:function(A){ SQ_BY.hayri.draw({step:2,pano:A.pano}); }, marks:function(A){ return A.pano.filter(function(p){ return !p.ok; }); }}
};
for(var _j in SQ_JOBS){ SQ_JOBS[_j].k=_j; SQ_JOBS[_j].job=true; SQ_JOBS[_j].side=true; SQ_JOBS[_j].title=SQ_JOBS[_j].t; }
function sqJobFor(who){ for(var k in SQ_JOBS){ var J=SQ_JOBS[k]; if(J.who===who&&sq.done[J.need]) return J; } return null; }

// ---------- başlat / bitir ----------
function sqStart(k,retry){ var Q=SQ_BY[k]; if(!Q||curM()) return; storyFail=null;
  var go=function(){ var c=SQC[Q.giver]; if(retry&&c&&dist(pl.x,pl.y,c.x,c.y)>220){ if(pl.veh) exitVehicle(true); var ox=c.x+26, oy=c.y+12; if(!freeR(ox,oy)){ var s=randomSidewalkPoint(c.x,c.y,20,90); ox=s.x; oy=s.y; } pl.x=ox; pl.y=oy; cam.x=ox; cam.y=oy; }
    var A={def:Q,k:k,obj:'',tgt:null,t:0}; sq.active=A; try{ Q.start(A); }catch(e){ console.warn(e); sq.active=null; toast('Yan görev başlatılamadı.',2); return; } storyWin=null; toast((retry?'TEKRAR: ':'YAN GÖREV: ')+Q.title,2.5); sfx('ok'); };
  if(retry) go(); else sqTalk(Q.intro,go); }
function sqStartJob(k){ var J=SQ_JOBS[k]; if(!J||curM()) return; storyFail=null; var A={def:J,k:k,obj:'',tgt:null,t:0}; sq.active=A; try{ J.start(A); }catch(e){ console.warn(e); sq.active=null; return; } toast('İŞ: '+J.t,2.2); sfx('ok'); }
function sqEnd(win,why){ var A=sq.active; if(!A) return; var Q=A.def; sq.active=null; try{ if(Q.done) Q.done(A,win); }catch(e){ console.warn(e); }
  if(Q.job){ if(win){ var p=A.pay||100; addMoney(p,pl.x,pl.y-20); sq.earned+=p; sq.jobs[Q.k]=(sq.jobs[Q.k]||0)+1; if(window.gainXP) gainXP(25+p/10); storyWin={M:{title:Q.t+' #'+sq.jobs[Q.k],reward:p,side:true},t:0}; sqSave(); }
    else { storyFail={M:{title:Q.t,side:true},why:why||'',t:0,retry:function(){ sqStartJob(Q.k); }}; sfx('hit'); } return; }
  if(win){ var lines=Q.outroFn?Q.outroFn(A):Q.outro;
    sqTalk(lines,function(){ var rw=max(0,(A.reward!==undefined?A.reward:Q.reward)+(A.bonus||0)), rp=A.rep!==undefined?A.rep:Q.rep; addMoney(rw,pl.x,pl.y-20); if(rp) repChange(Q.area,rp); if(window.gainXP) gainXP(80+rw/6); sq.done[Q.k]=Date.now(); sq.earned+=rw;
      storyWin={M:{title:Q.title,reward:rw,rep:rp,area:Q.area,unlock:Q.unlock,side:true},t:0}; sqSave(); if(window.saveGame) saveGame(); }); }
  else { storyFail={M:{title:Q.title,side:true},why:why||'',t:0,retry:function(){ sqStart(Q.k,true); }}; sfx('hit'); } }
updHooks.push(function(dt){
  for(var k in SQC){ var c=SQC[k]; if(c.sayT>0){ c.sayT-=dt; if(c.sayT<=0) c.say=null; } if(!c.inCar&&c.state!=='walk'){ var d=dist(pl.x,pl.y,c.x,c.y); if(d<110) c.a=atan2(pl.y-c.y,pl.x-c.x); else if(c.fishing) c.a=PI/2; } }
  var A=sq.active; if(!A) return; if(pl.dead>0){ sqEnd(false,'Hastanelik oldun'); return; }
  A.t+=dt; var r=null; try{ r=A.def.upd(A,dt); }catch(e){ console.warn(e); r='Bir şeyler ters gitti'; }
  if(r==='win') sqEnd(true); else if(r) sqEnd(false,r);
});

// ---------- etkileşim ----------
interactProviders.push(function(){ var A=sq.active; if(!A||!A.cats||pl.veh) return null;
  for(var i=0;i<A.cats.length;i++){ var a=A.cats[i]; if(a.got||a.hidden) continue; if(dist(a.x,a.y,pl.x,pl.y)<34) return {label:'Kucağına al: '+a.sqName,pri:12,x:a.x,y:a.y,fn:(function(a){ return function(){ a.got=true; a.follow=999; a.state='idle'; a.say=pick(['Mrrr...','Miyav (tamam)','...']); a.sayT=2; sfx('ok'); }; })(a)}; }
  return null; });
interactProviders.push(function(){
  if(pl.veh||dlg||window.storyFerry) return null; var AM=curM();
  for(var k in SQC){ var c=SQC[k]; if(c.inCar||c.temp) continue; if(dist(pl.x,pl.y,c.x,c.y)>42) continue;
    var Q=null; SQ.forEach(function(q){ if(q.giver===k) Q=q; });
    if(!AM&&Q&&sqAvail(Q)){ if(sqOpen(Q)) return {label:'Yan görev: '+Q.title,pri:11,x:c.x,y:c.y,fn:(function(Q){ return function(){ sqStart(Q.k); }; })(Q)};
      return {label:'Konuş ('+Q.whenTxt+')',pri:5,x:c.x,y:c.y,fn:(function(c,Q){ return function(){ sqSay(c,Q.whenLine||'Şimdi olmaz, sonra uğra.',4); }; })(c,Q)}; }
    var J=sqJobFor(k); if(!AM&&J) return {label:'İş al: '+J.t,pri:9,x:c.x,y:c.y,fn:(function(J,c){ return function(){ sqSay(c,pick(['Tamam, adres telefonunda.','Hadi bakalım, zaman işliyor.','Bu seferki kolay. Kolay dediğime bakma.']),2.5); sqStartJob(J.k); }; })(J,c)};
    return {label:'Konuş',pri:4,x:c.x,y:c.y,fn:(function(c){ return function(){ sqSay(c,pick(SQ_IDLE[c.key]||['Selam!']),3.5); }; })(c)}; }
  // hurdalık: her zaman açık (Şükrü'nün görevi bittiyse)
  return null; });
interactProviders.push(function(){
  if(!pl.veh||!sq.done.sukru||curM()||!sqHurda) return null; var v=pl.veh; if(dist(v.x,v.y,sqHurda.x,sqHurda.y)>120||sqSpd(v)>30) return null; var h=v.hp/v.P.hp; if(h>0.6||v.owned||v.type==='polis') return null;
  var val=floor(({spor:900,suv:650,araba:420,taksi:380,kamyonet:500,motor:260,dolmus:520,otobus:800,ambulans:600}[v.type]||400)*(0.45+(1-h)*0.3));
  return {label:'Hurdaya sat ₺'+val,pri:8,x:v.x,y:v.y,fn:function(){ exitVehicle(true); v.dead=true; v.keep=false; var i=vehicles.indexOf(v); if(i>=0) vehicles.splice(i,1); addMoney(val,pl.x,pl.y-20); sq.earned+=val; sq.jobs.hurda=(sq.jobs.hurda||0)+1; sqSave(); sqSay(SQC.sq_sukru,pick(['Kilosu iyi, kalbi kırık. Tam benlik.','Bunun hikâyesini sormayacağım. Sormuyorum.','Radyosu çalışıyor mu? Çalışıyor. Ona ayrıca on lira.']),3.5); }}; });

// ---------- telefon: gelen aramalar ----------
var SQ_FLAVOR=[
 {who:'sq_banka',txt:'Bilinmeyen numara arıyor...',lines:["Merhabalar, size özel kredi kartı kampanyamız var, ilk yıl aidatsız...","Kapatmayın! İkinci yıl da... şey... konuşuruz."]},
 {who:'sq_annen',txt:'Annen arıyor...',lines:["Oğlum yemek yedin mi? Gazetede bir çocuk gördüm, sana benziyordu, ama daha zayıftı.","Kendine dikkat et. Bir de pazar günü gel, dolma yaptım."]},
 {who:'sq_banka',txt:'Bilinmeyen numara arıyor...',lines:["Ayşe? Ayşe orada mı? ...Ayşe değil misiniz? Sesiniz çok benziyor.","Pardon. Ama Ayşe'yi görürseniz söyleyin, kek tarifini istiyorum."]},
 {who:'sq_annen',txt:'Annen arıyor...',lines:["Teyzenin oğlu bankada müdür olmuş. Ben bir şey demiyorum, sadece söylüyorum.","Sen de bir şey ol oğlum. Ne olursan ol, ama bir şey ol."]}
];
function sqOffers(){ var o=[];
  if(sq.done.rasim) o.push({who:'sq_rasim',txt:'Rasim Amca arıyor...',ask:"Evlat, kibar bir müşterim var. Benim bacağım tutmuyor, sen götürür müsün? Yavaş sür ama.",job:'vip'});
  if(sq.done.burak) o.push({who:'sq_burak',txt:'Paket Burak arıyor...',ask:"Bende iki sipariş çakıştı. Birini sen al, bahşiş senin. Soğumadan ama!",job:'kurye'});
  if(sq.done.kemal) o.push({who:'sq_kemal',txt:'Senetçi Kemal arıyor...',ask:"Bir 'ayın beşi' daha var. Yakınındaymış. Nazik ol, ama ol.",job:'tahsilat'});
  if(sq.done.hayri) o.push({who:'sq_hayri',txt:'Muhtar Hayri arıyor...',ask:"Evladım, yine su kesintisi. Dört pano, yarım saat. Muhtarlık sana dua eder.",job:'duyuru'});
  if(window.npcPhoneOffers) try{ o=o.concat(npcPhoneOffers()); }catch(e){}
  return o; }
function sqRingRect(){ var w=min(400,W-40), h=52, x=W/2-w/2, y=H*0.29; return {x:x,y:y,w:w,h:h,ok:{x:x+w-176,y:y+9,w:78,h:34},no:{x:x+w-90,y:y+9,w:80,h:34}}; }
function sqRingStart(){ var offers=sqOffers(); var c=(offers.length&&Math.random()<0.75)?pick(offers):pick(SQ_FLAVOR); sq.ring={c:c,t:0}; tone(880,0.12,'sine',0.04); setTimeout(function(){ tone(880,0.12,'sine',0.04); },220); }
function sqAnswer(yes){ var R=sq.ring; sq.ring=null; if(!R) return; var c=R.c;
  if(!yes){ if(c.job) sq.missed++; return; }
  if(c.fn){ storyCall(c.who,c.ask,4); c.fn(); return; }
  if(c.job){ storyCall(c.who,c.ask,5); sqStartJob(c.job); }
  else c.lines.forEach(function(l){ storyCall(c.who,l,4.5); }); }
updHooks.push(function(dt){ if(!started||dlg||curM()||pl.dead>0||window.__inInterior) { if(sq.ring&&(curM()||dlg)) sq.ring=null; return; }
  if(window.story&&!story.done&&story.stage<1) return;
  if(sq.ring){ sq.ring.t+=dt; if(floor(sq.ring.t*1.4)!==floor((sq.ring.t-dt)*1.4)) tone(880,0.1,'sine',0.03); if(sq.ring.t>12){ var c=sq.ring.c; sq.ring=null; toast('Cevapsız arama: '+faceDef(c.who).n,2.5); } return; }
  if(heat>=1) return; sq.callT-=dt; if(sq.callT<=0){ sq.callT=rnd(180,300); sqRingStart(); } });
uiTaps.unshift(function(x,y){ if(!sq.ring||dlg||menuUI||civilOpen) return false; var R=sqRingRect(); if(inRect(x,y,R.ok)){ sqAnswer(true); return true; } if(inRect(x,y,R.no)){ sqAnswer(false); return true; } return false; });
window.addEventListener('keydown',function(e){ if(!sq.ring||dlg) return; if(e.key==='y'||e.key==='Y'){ sqAnswer(true); } else if(e.key==='n'||e.key==='N'){ sqAnswer(false); } });
function sqDrawRing(){ var R=sq.ring; if(!R||dlg||menuUI||civilOpen) return; var B=sqRingRect(), c=R.c, sh=sin(R.t*30)*(R.t%1.4<0.5?2:0);
  ctx.save(); ctx.translate(sh,0); ctx.fillStyle='rgba(14,20,32,.94)'; rr(ctx,B.x,B.y,B.w,B.h,14); ctx.fill(); ctx.strokeStyle='#2ecc71'; ctx.lineWidth=2; rr(ctx,B.x,B.y,B.w,B.h,14); ctx.stroke();
  if(window.drawFace){ ctx.save(); ctx.beginPath(); ctx.arc(B.x+26,B.y+26,17,0,TAU); ctx.clip(); ctx.fillStyle='#2d3436'; ctx.fillRect(B.x+8,B.y+8,36,36); drawFace(c.who,B.x+26,B.y+28,15); ctx.restore(); }
  ctx.fillStyle='#fff'; ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; var tt='📞 '+c.txt; while(ctx.measureText(tt).width>B.w-236&&tt.length>8) tt=tt.slice(0,-2); ctx.fillText(tt,B.x+50,B.y+26);
  ctx.fillStyle='#2ecc71'; rr(ctx,B.ok.x,B.ok.y,B.ok.w,B.ok.h,14); ctx.fill(); ctx.fillStyle='#e74c3c'; rr(ctx,B.no.x,B.no.y,B.no.w,B.no.h,14); ctx.fill();
  ctx.fillStyle='#fff'; ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText((isTouch?'':'Y · ')+'Aç',B.ok.x+B.ok.w/2,B.ok.y+B.ok.h/2+1); ctx.fillText((isTouch?'':'N · ')+'Reddet',B.no.x+B.no.w/2,B.no.y+B.no.h/2+1); ctx.restore(); }

// ---------- çizim ----------
worldMidHooks.push(function(vis){
  var AM=curM(), A=sq.active;
  for(var k in SQC){ var c=SQC[k]; if(c.inCar||!vis(c.x-30,c.y-30,60,60)) continue; var st=c.state; var PXO=window.PX&&PX.isOn; if(!PXO){ drawPed(c); c.state=st; }
    if(c.fishing){ ctx.strokeStyle='#5d4037'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(c.x+4,c.y+4); ctx.lineTo(c.x+8,c.y+34); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=0.8; ctx.beginPath(); ctx.moveTo(c.x+8,c.y+34); ctx.lineTo(c.x+10,c.y+58+sin(time*2)*2); ctx.stroke(); }
    if(PXO) continue;
    ctx.fillStyle='rgba(0,0,0,.55)'; ctx.font='bold 9px system-ui,sans-serif'; var w=ctx.measureText(c.name).width+8; rr(ctx,c.x-w/2,c.y+15,w,12,5); ctx.fill(); ctx.fillStyle=c.tc; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(c.name,c.x,c.y+21.5);
    if(!AM&&!c.temp){ var Q=null; SQ.forEach(function(q){ if(q.giver===k) Q=q; }); var mk=null, col='#74b9ff';
      if(Q&&sqAvail(Q)){ mk=sqOpen(Q)?'?':'☾'; if(!sqOpen(Q)) col='#636e72'; } else if(sqJobFor(k)){ mk='₺'; col='#2ecc71'; }
      if(mk){ var y=c.y-36+sin(time*4+c.hx)*3; ctx.fillStyle=col; ctx.strokeStyle='#000'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(c.x,y,10,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fff'; ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(mk,c.x,y+1); } } }
  // kedi adları
  if(A&&A.cats) A.cats.forEach(function(a){ if(a.hidden||a.got&&pl.veh||!vis(a.x-30,a.y-30,60,60)||A.tgt&&A.tgt.n===a.sqName&&!a.got) return; ctx.fillStyle='rgba(0,0,0,.55)'; ctx.font='bold 9px system-ui'; var w2=ctx.measureText(a.sqName).width+8; rr(ctx,a.x-w2/2,a.y-22,w2,12,5); ctx.fill(); ctx.fillStyle='#d2b4de'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(a.sqName,a.x,a.y-15.5); });
  // gelin arabası süsleri
  for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(!v.deco||v.dead||!vis(v.x-40,v.y-40,80,80)) continue; ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a); ctx.strokeStyle='#ff6b9a'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-v.L/2+4,-v.Wd/2+2); ctx.lineTo(v.L/2-4,v.Wd/2-2); ctx.moveTo(-v.L/2+4,v.Wd/2-2); ctx.lineTo(v.L/2-4,-v.Wd/2+2); ctx.stroke(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(v.L/2-8,0,4,0,TAU); ctx.fill(); ctx.fillStyle='#ff6b9a'; ctx.beginPath(); ctx.arc(v.L/2-8,0,2,0,TAU); ctx.fill(); if(v.deco===1){ ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=1; for(var q=0;q<3;q++){ ctx.beginPath(); ctx.moveTo(-v.L/2,-3+q*3); ctx.lineTo(-v.L/2-12-sin(time*8+q)*3,-4+q*4); ctx.stroke(); } } ctx.restore(); }
});
worldTopHooks.push(function(vis){ for(var k in SQC){ var c=SQC[k]; if(c.say&&!c.inCar&&vis(c.x-80,c.y-80,160,160)) bubble(c.x,c.y-22,c.say,'#fff'); } });
mmHooks.push(function(P,dot,mx0,my0,ms){ if(curM()) return;
  var av=SQ.filter(function(Q){ return SQC[Q.giver]&&sqAvail(Q); }).sort(function(a,b){ var A=SQC[a.giver],B=SQC[b.giver]; return dist(A.x,A.y,pl.x,pl.y)-dist(B.x,B.y,pl.x,pl.y); }).slice(0,3);
  SQ.forEach(function(Q){ var c=SQC[Q.giver]; if(!c) return; if(sqAvail(Q)&&av.indexOf(Q)<0){ dot(c.x,c.y,1.8,'#74b9ff'); return; } if(sqAvail(Q)){ var q=P(c.x,c.y), qx=clamp(q[0],mx0+6,mx0+ms-6), qy=clamp(q[1],my0+6,my0+ms-6); ctx.fillStyle=sqOpen(Q)?'#74b9ff':'#636e72'; ctx.beginPath(); ctx.arc(qx,qy,4.5,0,TAU); ctx.fill(); ctx.strokeStyle='#000'; ctx.lineWidth=1.2; ctx.stroke(); ctx.fillStyle='#000'; ctx.font='bold 7px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('?',qx,qy+0.5); } else if(sqJobFor(Q.giver)) dot(c.x,c.y,2.4,'#2ecc71'); });
  if(sq.done.sukru&&sqHurda) dot(sqHurda.x,sqHurda.y,2.4,'#bcaaa4'); });
window.onBoot.push(function(){ hudHooks.push(function(){ sqDrawRing(); }); });

