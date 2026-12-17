// yolculuk.js — (1) Rota yapay zekâsı: herhangi bir trafik aracına hedef ver, normal trafik kurallarıyla (şerit, ışık, sıkışma) oraya sürsün.
// (2) Taksi7 v2: hedef seç → 3 teklif (sarı taksi / konfor / paylaşımlı dolmuş), yoğun saat-yağmur-maç-gece tarifesi, şoför gerçekten trafikte gelir,
//     binersin, taksimetre işler, şoför konuşur, "Bas abi", "Burada in", "Hızlı geç"; varışta ödeme + puan + bahşiş.
// (3) Yemek7 v2: restoranlar (açık/kapalı saatleri, puan, menü, sepet) → onay → hazırlanıyor → kurye motorla restorandan gerçekten yola çıkar,
//     canlı takip, "aşağı iner misin abi", geç kalırsa soğuk yemek + kupon; puan + bahşiş.
(function(){ var G=window; if(!G.PHX) return;
var PI=Math.PI;
function ri(a,b){ return a+Math.floor(Math.random()*(b-a+1)); } function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function cl(v,a,b){ return v<a?a:v>b?b:v; }
// ================= (1) ROTA YAPAY ZEKÂSI =================
function nodeOf(x,y){ return [cl(Math.round((x/T-1.5)/BP),0,13),cl(Math.round((y/T-1.5)/BP),0,12)]; }
function firstDir(ni,nj,d,gi,gj){ if(ni===gi&&nj===gj) return -1; var seen={}, Q=[], h=0; var o=nodeChoices(ni,nj,d); for(var k=0;k<o.length;k++){ var dd=o[k], a=ni+DX[dd], b=nj+DY[dd]; var key=(a*13+b)*4+dd; if(seen[key]) continue; seen[key]=1; Q.push([a,b,dd,dd]); }
  while(h<Q.length){ var q=Q[h++]; if(q[0]===gi&&q[1]===gj) return q[3]; var o2=nodeChoices(q[0],q[1],q[2]); for(var m=0;m<o2.length;m++){ var e=o2[m], x=q[0]+DX[e], y=q[1]+DY[e], kk=(x*13+y)*4+e; if(seen[kk]) continue; seen[kk]=1; Q.push([x,y,e,q[3]]); } } return -1; }
var cn0=G.chooseNext;
G.chooseNext=function(v){ var ai=v.ai, g=ai&&ai.goal; if(g&&!(v.mode==='chase')){ var avoid=G.roadClosed||null;
    if(ai.ni===g.i&&ai.nj===g.j){ // hedef düğümdeyiz: hedef noktaya en yakın kola dön
      var o=nodeChoices(ai.ni,ai.nj,ai.d), best=o[0], bd=1e9; o.forEach(function(dd){ var mx=(nodeX(ai.ni)+nodeX(ai.ni+DX[dd]))/2, my=(nodeY(ai.nj)+nodeY(ai.nj+DY[dd]))/2, dz=dist(mx,my,g.x,g.y); if(dz<bd){ bd=dz; best=dd; } }); ai.nd=best; return; }
    var d=firstDir(ai.ni,ai.nj,ai.d,g.i,g.j); if(d>=0&&!(avoid&&avoid(ai.ni,ai.nj,d))){ ai.nd=d; return; } }
  return cn0(v); };
// araca hedef ver (trafik yapay zekâsı ile sürer). Araç zaten yoldaysa ai korunur.
G.carGoal=function(v,x,y,cruise){ if(!v.ai) return false; var n=nodeOf(x,y); v.ai.goal={i:n[0],j:n[1],x:x,y:y,min:1e9}; if(cruise) v.ai.cruise=cruise; return true; };
// hedefe vardı mı? (yakın ya da en yakın noktayı geçip uzaklaşıyor)
G.carArrived=function(v){ var g=v.ai&&v.ai.goal; if(!g) return false; var d=dist(v.x,v.y,g.x,g.y); if(d<g.min) g.min=d; return d<80||(d<260&&d>g.min+40); };
G.carStop=function(v){ if(v.ai) v.ai.goal=null; v.ai=null; v.inp.thr=0; v.inp.str=0; v.inp.hb=1; v.mode='script'; };
G.carResume=function(v,cruise){ var n=nodeOf(v.x,v.y), d=Math.round((((v.a%(2*PI))+2*PI)%(2*PI))/(PI/2))%4; v.mode='patrol'; v.ai={ni:cl(n[0]+DX[d],0,13),nj:cl(n[1]+DY[d],0,12),d:d,nd:d,cruise:cruise||rnd(130,190)}; if(!nodeValid(v.ai.ni,v.ai.nj)){ v.ai.ni=n[0]; v.ai.nj=n[1]; } chooseNext(v); v.inp.hb=0; };
// oyuncudan uzakta, yolda yeni araç (görünmeden gelsin)
G.spawnCarAway=function(type,col,minN,maxN){ return G.spawnCarNear(type,col,pl.x,pl.y,minN,maxN); };
G.spawnCarNear=function(type,col,x0,y0,minN,maxN){ var pn=nodeOf(x0,y0); for(var t=0;t<40;t++){ var i=cl(pn[0]+ri(-maxN,maxN),0,13), j=cl(pn[1]+ri(-maxN,maxN),0,12), md=Math.abs(i-pn[0])+Math.abs(j-pn[1]); if(md<minN||md>maxN+1) continue; var d=ri(0,3); if(!nodeValid(i-DX[d],j-DY[d])) continue;
    var v=makeVeh(type,0,0,0,col); placeOnRoad(v,i,j,d,0.4); v.driver='npc'; v.mode='patrol'; v.keep=true; return v; } return null; };
// durdurulmuş script araçlarının fren tutması (game.js driver null değilse girdiyi sıfırlamaz)
updHooks.push(function(){ for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.mode==='script'&&v.driver==='npc'&&!v.ai){ v.inp.thr=0; v.inp.str=0; v.inp.hb=1; } } });

// sıkışma kırıcı: hedefli araç 7 sn kımıldamazsa motor/taksi gibi aradan sıyrılır (ekrandaysa), ekran dışındaysa bir sonraki kavşağa atlar
updHooks.push(function(dt){ for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(!v.ai||!v.ai.goal||v.dead) continue; var sp=Math.hypot(v.vx,v.vy);
    if(v._gh>0){ v._gh-=dt; var lane=laneOff(v.ai.d), tx=nodeX(v.ai.ni)+lane[0], ty=nodeY(v.ai.nj)+lane[1], dx=tx-v.x, dy=ty-v.y, dd=Math.hypot(dx,dy)||1; if(dd<20){ v._gh=0; continue; } v.x+=dx/dd*110*dt; v.y+=dy/dd*110*dt; v.a=Math.atan2(dy,dx); v.vx=dx/dd*60; v.vy=dy/dd*60; continue; }
    if(sp<8) v._stk=(v._stk||0)+dt; else v._stk=0;
    if(v._stk>(v.stuckMax||7)&&!(v.stuckMax&&dist(v.x,v.y,pl.x,pl.y)<230)){ v._stk=0; var on=G.onScreen?onScreen(v.x,v.y,60):dist(v.x,v.y,cam.x,cam.y)<700; if(on){ v._gh=2.5; if(G.sfx&&dist(v.x,v.y,pl.x,pl.y)<500) sfx('horn'); } else { var ai=v.ai; placeOnRoad(v,ai.ni,ai.nj,ai.d,0.85); v.ai.goal=ai.goal; } } } });
// ================= ortak tarife =================
function hr(){ return G.gameHour?gameHour():12; }
function surge(){ var h=hr(), m=1, why=[]; var dow=new Date().getDay(); var wk=dow>0&&dow<6;
  if(wk&&((h>=7.5&&h<9.5)||(h>=17.5&&h<19.5))){ m*=1.4; why.push('yoğun saat'); }
  var wl=G.weatherLabel?weatherLabel():''; if(/Yağmur|Sağanak|Kar/.test(wl)){ m*=1.25; why.push(wl.toLowerCase()); }
  if(G.AN&&AN.match&&AN.match.on){ m*=1.3; why.push('maç çıkışı'); } else if(G.__interiors&&__interiors.match){ try{ var mt=__interiors.match(); if(mt&&mt.live){ m*=1.3; why.push('maç gecesi'); } }catch(e){} }
  if(h<6||h>=24){ m*=1.5; why.push('gece tarifesi'); }
  return {m:Math.round(m*100)/100,why:why}; }
function plates(){ return '34 YT '+ri(100,9899); }
function money2(v){ return '₺'+(Math.round(v*10)/10).toFixed(1).replace('.',','); }

// ================= (2) TAKSİ7 =================
var DRV=[{n:'Cemal',r:4.3,t:'Hızlı ama konuşkan',l:['Abi bu saatte trafik yok, uçarız. (Trafik var.)','Ben otuz yıldır bu yolları biliyorum, navigasyon bana sorar.','Şu kavşağı belediye yaptı, ben olsam döner kavşak yapardım.','Futbol mu? Sorma abi, sorma. Dün gece uyumadım.']},
 {n:'Hülya',r:4.9,t:'Dikkatli, kemer uyarısı yapar',l:['Kemerini tak canım, annen gibi söylüyorum.','Kızım üniversitede, ben de taksiyle okutuyorum. Gurur duyuyorum.','Yavaş gidiyorum ama sağ salim gideriz.','Şu yağmurda herkes taksi çağırıyor, bugün bereketli.']},
 {n:'Sabri',r:3.9,t:'Klima bozuk, radyo arabesk',l:['Klimayı açayım mı? Açmayayım, bozuk zaten.','Bu şarkı benim hikâyem abi. Dinle bak, ikinci kıtada ağlıyorum.','Bozuk para var mı? Yok mu? Olsun, bir şey diyemem.','Benim kayınbirader de taksici, o daha kötü kullanır.']},
 {n:'Nihat',r:4.6,t:'Emekli öğretmen, tarih anlatır',l:['Bu yokuşun adı eskiden başkaymış. Hikâyesini anlatayım mı? Anlatıyorum.','Yedi tepe dediler ama sekizinci tepeyi kimse saymaz. HUS HUS diyorlar oraya.','Ben bu şehri atlı tramvaydan beri bilirim. Yalan, o kadar yaşlı değilim.','Gençler hep acele ediyor. Varacağın yer kaçmaz evladım.']},
 {n:'Dursun',r:4.1,t:'Karadenizli, her şeyi bilir',l:['Ula uşağum, bu yol kestirmedur, inan bana.','Hamsiyi bilmeyen deniz bilmez, deniz bilmeyen de yol bilmez.','Ben burada taksiye başlamadan önce kaptandum. Gemi gibi sürerum.','Trafik dedüğün dalga gibi uşağum, bekleyeceksun.']}];
var RIDE={st:null};
function dests(){ var L=[], add=function(n,x,y,ic){ if(dist(pl.x,pl.y,x,y)<300) return; L.push({n:n,x:x,y:y,ic:ic||'📍'}); }, K=PHX.KR();
  if(K.wp) add('Haritadaki işaret',K.wp.x,K.wp.y,'📍'); var HB=PHX.HB(); for(var id in K.homes){ var h=HB[id]; if(h) add('Evim',h.x,h.y,'🏠'); }
  if(G.mission&&mission&&mission.tx!==undefined) add('Görev hedefi',mission.tx,mission.ty,'⭐');
  var I=G.__interiors; if(I&&I.DOORS) I.DOORS.forEach(function(d){ var D=I.DEFS[d.id]; if(D) add(D.name,d.x,d.y,D.icon||'🚪'); });
  if(G.places) places.forEach(function(Q){ add(Q.name,Q.x,Q.y,'🏪'); }); if(G.HOSPXY) add('Şifa Hastanesi',HOSPXY.x,HOSPXY.y,'🏥');
  if(G.tepeler&&tepeler.length) tepeler.forEach(function(t){ if(t.cx) add(t.n+' (meydan)',t.cx,t.cy,'⛰'); });
  L.sort(function(a,b){ return dist(pl.x,pl.y,a.x,a.y)-dist(pl.x,pl.y,b.x,b.y); }); return L; }
function fareEst(d,mult){ var km=d/T/10; return 15+km*12*mult; }
function makeOffers(dest){ var d=dist(pl.x,pl.y,dest.x,dest.y)*1.3, s=surge(), ds=DRV.slice().sort(function(){ return Math.random()-0.5; });
  return [{cls:'Sarı Taksi',type:'taksi',col:'#f1c40f',m:1*s.m,dr:ds[0],eta:ri(25,55),d:d,ic:'🚕'},{cls:'Konfor · siyah',type:'suv',col:'#1c1c22',m:1.65*s.m,dr:ds[1],eta:ri(40,80),d:d,ic:'🚙',lux:true},{cls:'Paylaşımlı dolmuş',type:'dolmus',col:'#f3f3f3',m:0.6*s.m,dr:ds[2],eta:ri(20,45),d:d,ic:'🚐',share:true}]; }
function book(o){ if((G.heat||0)>=3){ PHX.pmsg('Hiçbir şoför kabul etmiyor. Peşinde polis varken kimse plakasını yakmak istemez.'); return; }
  var v=G.spawnCarAway(o.type,o.col,2,4); if(!v){ PHX.pmsg('Yakında araç yok, bir daha dene.'); return; } v.color=o.col; v.taksi7=true; v.ai.cruise=o.lux?170:150;
  var c=PHX.roadSpot(pl.x,pl.y)||{x:pl.x,y:pl.y}; G.carGoal(v,c.x,c.y); RIDE={st:'geliyor',o:o,v:v,plate:plates(),t:0,dest:RIDE.dest,fare:0,km:0,w:0};
  PHX.pmsg(o.dr.n+' kabul etti. '+o.cls+' yolda.'); if(G.notify) notify('Taksi7',o.dr.n+' yolda · '+RIDE.plate,'#f1c40f','taksi'); }
function cancelRide(why){ var v=RIDE.v; if(v){ v.keep=false; v.taksi7=false; if(!v.ai) G.carResume(v); if(v.ai) v.ai.goal=null; } if(RIDE.st==='yolculuk') endRideMode(); RIDE={st:null}; if(why) toast(why,3); }
function rideFareLive(){ return 15+RIDE.km*12*RIDE.o.m+RIDE.w*0.25; }
function startRide(){ var v=RIDE.v; RIDE.st='yolculuk'; RIDE.km=0; RIDE.w=0; RIDE.t=0; RIDE.lx=v.x; RIDE.ly=v.y; RIDE.chatT=2; RIDE.stops=RIDE.o.share?ri(1,2):0; RIDE.stopT=0; RIDE.fast=false;
  G.__ride=true; if(!v.ai) G.carResume(v,RIDE.o.lux?180:160); G.carGoal(v,RIDE.dest.x,RIDE.dest.y); stick=null; if(G.held){ held.attack=held.enter=held.run=false; }
  RIDE.say=[RIDE.o.dr.n,pk(['Hoş geldiniz. '+RIDE.dest.n+', değil mi?','Buyurun abi. Nereye? Tamam, gördüm, uygulamada yazıyor.','Kemerinizi takın lütfen, '+RIDE.dest.n+' yolu yokuşlu.']),3.5]; if(G.sfx) sfx('door'); }
function endRideMode(){ G.__ride=false; }
function arrive(skipped){ var v=RIDE.v, f=Math.round(rideFareLive()); if(skipped){ f=Math.round(fareEst(dist(pl.x,pl.y,RIDE.dest.x,RIDE.dest.y)*1.3,RIDE.o.m)+RIDE.km*12*RIDE.o.m); }
  var paid=Math.min(money,f); money-=paid; endRideMode(); var nx=v.x+Math.cos(v.a+PI/2)*28, ny=v.y+Math.sin(v.a+PI/2)*28; if(G.freeR&&!freeR(nx,ny)){ nx=v.x-Math.cos(v.a+PI/2)*28; ny=v.y-Math.sin(v.a+PI/2)*28; } pl.x=nx; pl.y=ny; cam.x=pl.x; cam.y=pl.y;
  if(G.rep2) rep2('ulasim',1,'Taksi7 yolculuğu'); if(G.olayYaz) olayYaz('taksi',RIDE.o.dr.n+' ile '+RIDE.dest.n+' yolculuğu ('+fmtMoney(paid)+')');
  if(G.KRdbg||true){ var K=PHX.KR(); if(K.wp&&dist(K.wp.x,K.wp.y,RIDE.dest.x,RIDE.dest.y)<5) K.wp=null; }
  var o=RIDE.o, dr=o.dr; RIDE.st='puan'; var it=[5,4,3,2,1].map(function(s){ return {t:'★★★★★'.slice(0,s)+'☆☆☆☆☆'.slice(0,5-s)+(s===5?'  Mükemmel':s===1?'  Berbat':''),closeAfter:true,fn:function(){ dr.r=Math.round((dr.r*9+s)/10*10)/10; toast(s>=4?dr.n+': "Eyvallah! Yine bekleriz."':dr.n+': "Hmm. Neyse, hayırlı işler."',2.6); }}; });
  it.push({t:'Bahşiş bırak ₺10 + 5 yıldız',price:10,closeAfter:true,fn:function(){ dr.r=Math.min(5,dr.r+0.05); if(G.rep2) rep2('ulasim',1,'Taksiciye bahşiş'); toast(dr.n+': "Allah razı olsun! Kartımı alın, gece de çalışırım."',3); }});
  openMenu({title:'Vardın · '+RIDE.dest.n,sub:'Taksimetre: '+fmtMoney(f)+(paid<f?' (eksik ödedin: '+fmtMoney(f-paid)+' — şoför söylendi)':'')+' · Şoför '+dr.n+' ('+dr.r+'★)',col:'#f1c40f',items:it});
  var vv=RIDE.v; RIDE={st:null}; if(vv){ vv.taksi7=false; vv.keep=false; G.carResume(vv); } }
// Taksi7 uygulaması
PHX.ext.taksi=function(R,y0){ var L=[];
  if(!RIDE.st){ if(!RIDE.dest){ var s=surge(); L.push({t:'Nereye gidiyoruz?',d:s.m>1.01?'Tarife ×'+s.m.toFixed(2)+' ('+s.why.join(', ')+')':'Normal tarife · Açılış ₺15 · km ₺12',dc:s.m>1.01?'#c0392b':'#555',col:'rgba(241,196,15,.22)',h:58});
      dests().slice(0,24).forEach(function(q){ var dd=dist(pl.x,pl.y,q.x,q.y)*1.3; L.push({t:q.ic+' '+q.n,d:(dd/T/10).toFixed(1)+' km · '+(G.districtAt?districtAt(q.x,q.y):''),right:'~'+fmtMoney(Math.round(fareEst(dd,s.m))),fn:function(){ RIDE.dest=q; RIDE.offers=makeOffers(q); PHX.PH.scroll=0; }}); }); }
    else { var q=RIDE.dest; L.push({t:'‹ Hedef: '+q.n,d:'Değiştirmek için dokun',col:'rgba(241,196,15,.22)',fn:function(){ RIDE.dest=null; RIDE.offers=null; }});
      (RIDE.offers||[]).forEach(function(o){ L.push({t:o.ic+' '+o.cls+' · '+o.dr.n+' '+o.dr.r+'★',d:o.dr.t+' · '+Math.ceil(o.eta/60*2)/2+' dk'+(o.share?' · yolda başka yolcu alır':''),dl:2,right:fmtMoney(Math.round(fareEst(o.d,o.m))),h:64,fn:function(){ book(o); }}); });
      L.push({t:'Tahmini ücret; taksimetre trafikte beklemeyi de sayar.',col:'transparent',tc:'#777',h:34}); } }
  else if(RIDE.st==='geliyor'||RIDE.st==='bekliyor'){ var v=RIDE.v, d=dist(v.x,v.y,pl.x,pl.y);
    L.push({t:RIDE.st==='geliyor'?(RIDE.o.ic+' '+RIDE.o.dr.n+' yolda'):(RIDE.o.ic+' '+RIDE.o.dr.n+' seni bekliyor!'),right:RIDE.st==='geliyor'?'~'+Math.max(1,Math.round(d/120))+' sn':'',d:RIDE.plate+' · '+RIDE.o.cls+' · '+RIDE.o.dr.r+'★ · '+Math.round(d/T*10)+' m',h:62,col:'rgba(241,196,15,.22)'});
    L.push({t:'📞 Şoförü ara',fn:function(){ PHX.pmsg(RIDE.o.dr.n+': "'+pk(['Geliyorum abi, ışıktayım.','Konum biraz kaydı, sağda mısınız solda mı?','İki dakika abi. Gerçek iki dakika, taksici iki dakikası değil.','Simitçinin önündeyim, el sallayın.'])+'"'); }});
    L.push({t:'İptal et',right:RIDE.t>20?'₺5':'Ücretsiz',rc:'#c0392b',fn:function(){ if(RIDE.t>20) money=Math.max(0,money-5); cancelRide(); PHX.pmsg('İptal ettin. Şoför "hayırlısı" dedi. Sesinden belli değildi.'); }}); }
  else if(RIDE.st==='yolculuk'){ L.push({t:'Yolculuk sürüyor',d:'Taksimetre '+money2(rideFareLive()),h:58}); }
  PHX.rows(R,L,y0,52); };
// güncelleme
updHooks.push(function(dt){ if(!RIDE.st||RIDE.st==='puan') return; var v=RIDE.v; RIDE.t+=dt;
  if(!v||v.dead||vehicles.indexOf(v)<0||v.hp<v.P.hp*0.25){ cancelRide(RIDE.st==='yolculuk'?'Taksi kullanılamaz hâle geldi! Şoför: "Sigorta bunu karşılar mı acaba..."':'Taksi gelemedi (kaza/arıza). Taksi7 ücret almadı.'); return; }
  if(RIDE.st==='geliyor'){ var c=v.ai&&v.ai.goal; if(c&&dist(c.x,c.y,pl.x,pl.y)>220){ var s=PHX.roadSpot(pl.x,pl.y); if(s) G.carGoal(v,s.x,s.y); }
    if(G.carArrived(v)||dist(v.x,v.y,pl.x,pl.y)<110){ G.carStop(v); RIDE.st='bekliyor'; RIDE.w=0; if(G.sfx) sfx('horn'); if(G.notify) notify('Taksi7',RIDE.o.dr.n+' geldi! '+RIDE.plate+' · '+RIDE.o.cls,'#f1c40f','taksi'); toast(RIDE.o.ic+' '+RIDE.o.dr.n+' geldi, kornaya bastı. Taksiye yaklaş.',3); }
    if(RIDE.t>240) cancelRide('Şoför trafikte sıkıştı, iptal etti. Taksi7 özür diliyor (ücret yok).'); }
  else if(RIDE.st==='bekliyor'){ RIDE.w+=dt; if(RIDE.w>120){ money=Math.max(0,money-10); cancelRide(RIDE.o.dr.n+' bekledi bekledi, gitti. Bekleme ücreti ₺10.'); } else if(RIDE.w>45&&!RIDE.honk2){ RIDE.honk2=1; if(G.sfx) sfx('horn'); toast(RIDE.o.dr.n+' tekrar korna çaldı. Komşu balkondan baktı.',2.4); } }
  else if(RIDE.st==='yolculuk'){ var c2=Math.cos(v.a), s2=Math.sin(v.a); pl.x=v.x-c2*(v.L/2+2); pl.y=v.y-s2*(v.L/2+2); pl.vx=0; pl.vy=0; pl._moving=false; stick=null;
    var mv=dist(v.x,v.y,RIDE.lx,RIDE.ly); RIDE.km+=mv/T/10; RIDE.lx=v.x; RIDE.ly=v.y; var sp=Math.hypot(v.vx,v.vy); if(sp<15) RIDE.w+=dt;
    RIDE.chatT-=dt; if(RIDE.chatT<=0){ RIDE.chatT=ri(9,15); var l=pk(RIDE.o.dr.l); if(sp<15&&RIDE.w>8&&Math.random()<0.5) l=pk(['Bu trafik böyle abi, akşamları felç.','Şu öndekine bak, sinyal vermeden döndü!','Korna çalayım mı? Çaldım bile.']); RIDE.say=[RIDE.o.dr.n,l,4]; }
    if(RIDE.say){ RIDE.say[2]-=dt; if(RIDE.say[2]<=0) RIDE.say=null; }
    if(RIDE.o.share&&RIDE.stops>0&&v.ai&&RIDE.t>12&&Math.random()<dt*0.04){ RIDE.stops--; G.carStop(v); RIDE.stopT=3.5; RIDE.say=['Yolcu',pk(['Müsait bir yerde inecek var!','Şoför bey, ben burada ineyim.','Bir kişi daha alır mısınız? Sıkışırız.']),3]; }
    if(RIDE.stopT>0){ RIDE.stopT-=dt; if(RIDE.stopT<=0){ G.carResume(v,150); G.carGoal(v,RIDE.dest.x,RIDE.dest.y); } }
    if((G.heat||0)>=2&&!RIDE.kick){ RIDE.kick=1; G.carStop(v); toast(RIDE.o.dr.n+': "Abi ben bu işe karışmam! İn lütfen, para da istemem."',3.4); RIDE.km=0; RIDE.w=0; RIDE.dest={n:'Yol kenarı',x:v.x,y:v.y}; arrive(false); return; }
    if(v.ai&&G.carArrived(v)){ G.carStop(v); if(G.sfx) sfx('cash'); arrive(false); } } });
// binme
interactProviders.push(function(){ if(RIDE.st!=='bekliyor'||pl.veh) return null; var v=RIDE.v; if(dist(pl.x,pl.y,v.x,v.y)>90) return null; return {label:'Taksiye bin ('+RIDE.o.dr.n+')',pri:9,x:v.x,y:v.y,fn:startRide}; });
// taksi7 aracına "Bin" ile gasp girişimi yerine yolcu olarak binilsin
var ev0=G.enterVehicle; G.enterVehicle=function(v){ if(v&&v.taksi7&&RIDE.v===v){ if(RIDE.st==='bekliyor') startRide(); return; } return ev0.apply(this,arguments); };
// mini harita + dünyada işaret
mmHooks.push(function(P,dot){ if(RIDE.st&&RIDE.v) dot(RIDE.v.x,RIDE.v.y,3.4,'#f1c40f'); if(RIDE.st==='yolculuk'&&RIDE.dest) dot(RIDE.dest.x,RIDE.dest.y,3.6,'#ff4757'); if(FO.st==='yolda'&&FO.v) dot(FO.v.x,FO.v.y,3.4,'#e67e22'); });
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push){ var v=(RIDE.st==='bekliyor'&&RIDE.v)||(FO.st==='kapida'&&FO.v); if(!v) return; push(v.x,v.y+2,6,{draw:function(c,e,u,w){ var b=Math.floor((G.time||0)*3)%2; c.fillStyle='#1b1424'; c.fillRect(u-3,w-30-b,7,7); c.fillStyle=RIDE.v===v?'#f1c40f':'#e67e22'; c.fillRect(u-2,w-29-b,5,5); c.fillRect(u,w-23-b,1,3); }}); });
// yolculuk arayüzü (normal arayüz gizli)
function rbtn(i,n){ var narrow=W-insL-insR<640, bw=narrow?(W-insL-insR-20-(n-1)*8)/n:150, bh=42; if(narrow) return {x:insL+10+i*(bw+8),y:H-bh-Math.min(H*0.12,70)-10,w:bw,h:bh}; return {x:W-insR-12-bw,y:H-Math.min(H*0.12,70)-12-(n-i)*(bh+8),w:bw,h:bh}; }
G.cineAdd({on:function(){ return RIDE.st==='yolculuk'; },
  hud:function(){ G.letterbox(0.55); var w=Math.min(W-20,460), x=(W-w)/2, y=Math.min(H*0.12,70)*0.55+6; if(G.PX&&PX.panel) PX.panel(x,y,w,60,'rgba(14,20,34,.92)','#f1c40f');
    ctx.textBaseline='top'; ctx.textAlign='left'; ctx.font="bold 13px 'Pixelify Sans',system-ui"; ctx.fillStyle='#f1c40f'; ctx.fillText('TAKSİMETRE',x+12,y+8); ctx.font="bold 22px 'Pixelify Sans',system-ui"; ctx.fillStyle='#ff5a4a'; ctx.fillText(money2(rideFareLive()),x+12,y+26);
    ctx.textAlign='right'; ctx.font="12px 'Pixelify Sans',system-ui"; ctx.fillStyle='#f3e6c8'; var v=RIDE.v, dl=dist(v.x,v.y,RIDE.dest.x,RIDE.dest.y); ctx.fillText('→ '+RIDE.dest.n,x+w-12,y+9); ctx.fillText(RIDE.km.toFixed(1)+' km · kalan '+(dl/T/10).toFixed(1)+' km'+(RIDE.w>5?' · bekleme '+Math.round(RIDE.w)+' sn':''),x+w-12,y+27); ctx.fillStyle='#9fd8ff'; ctx.fillText(RIDE.o.cls+' · '+RIDE.o.dr.n+' '+RIDE.o.dr.r+'★ · '+RIDE.plate,x+w-12,y+43);
    if(RIDE.say) G.cineSub(RIDE.say[0],RIDE.say[1],'#f1c40f');
    var B=['Bas abi! (₺20)','Burada in','⏩ Hızlı geç']; for(var i=0;i<3;i++) G.cineBtn(rbtn(i,3),B[i],i===0?'#e8434f':i===1?'#f3e6c8':'#7ad66a'); },
  tap:function(x,y){ for(var i=0;i<3;i++){ if(G.cineIn(x,y,rbtn(i,3))){ var v=RIDE.v;
        if(i===0){ if(RIDE.fast){ toast(RIDE.o.dr.n+': "Zaten basıyorum abi, uçak değil bu!"',2); return true; } if(money<20){ toast('Para yetmiyor.',2); return true; } money-=20; RIDE.fast=true; if(v.ai) v.ai.cruise=270; RIDE.say=[RIDE.o.dr.n,RIDE.o.dr.n==='Hülya'?'Peki ama kemeri sıkı tut, polis görürse sen anlatırsın!':'Tamam abi, tut kendini! Şimdi görürsün taksiciliği!',3]; if(G.sfx) sfx('horn'); }
        else if(i===1){ G.carStop(v); RIDE.dest={n:'Yol kenarı ('+(G.districtAt?districtAt(v.x,v.y):'')+')',x:v.x,y:v.y}; arrive(false); }
        else { var dd=RIDE.dest; var go=function(){ var s=PHX.nearRoad(dd.x,dd.y)||dd; v.x=s.x; v.y=s.y; v.vx=v.vy=0; if(G.clockMin!==undefined&&!(G.settings&&settings.gercekSaat)) clockMin+=Math.min(30,dist(pl.x,pl.y,dd.x,dd.y)/T*0.2); G.carStop(v); arrive(true); }; go(); toast('🚕 '+pk(['Şoför kestirmeden gitti. Gerçekten kestirmeymiş!','Radyoda arabesk, sen camdan şehri izledin...','"Bozuk yok mu abi?" Vardınız.']),3); }
        return true; } } return true; } });

// ================= (3) YEMEK7 =================
var RST=[{id:'kebap',n:'Kebapçı Celal',cat:'Kebap · Ocakbaşı',r:4.7,h:[11,24],prep:[25,40],menu:[['Adana dürüm',90,30,'acılı, soğanlı'],['Urfa porsiyon',140,40,'lavaş + közlenmiş biber'],['Lahmacun (2 adet)',70,22,'limon + maydanoz'],['Ayran',15,4,'köpüklü']],ic:'🍢'},
 {id:'pastane',n:'Gül Pastanesi',cat:'Tatlı · Pasta',r:4.8,h:[7,22],prep:[10,20],menu:[['Fıstıklı baklava (porsiyon)',90,20,'sabah açıldı'],['Profiterol',70,16,'çikolata sosu bol'],['Su böreği',60,18,'tepsiden yeni'],['Türk kahvesi',35,6,'lokumlu']],ic:'🍰'},
 {id:'balikci',n:'Dursun Reis',cat:'Balık ekmek · Deniz',r:4.5,h:[10,21],prep:[20,30],menu:[['Balık ekmek',60,22,'soğanlı limonlu'],['Hamsi tava',120,32,'mısır unlu'],['Midye dolma (10)',80,18,'limonlu'],['Şalgam',15,3,'acılı']],ic:'🐟'},
 {id:'pide',n:'Karadeniz Pide Salonu',cat:'Pide · Fırın',r:4.4,h:[10,23],prep:[20,35],menu:[['Kıymalı pide',100,30,'yumurtalı'],['Kaşarlı pide',95,28,'bol kaşar'],['Karışık pide',120,34,'sucuk + kıyma + kaşar'],['Ayran',15,4,'']],ic:'🫓'},
 {id:'corba',n:'Gece Çorbacısı',cat:'Çorba · İşkembe',r:4.2,h:[22,30],prep:[8,15],menu:[['Mercimek çorbası',50,18,'limon + pul biber'],['İşkembe',80,22,'sarımsaklı sirkeli'],['Kelle paça',110,30,'sabaha karşı ilaç']],ic:'🍲'},
 {id:'cigkofte',n:'Çiğköfteci Ali Usta',cat:'Çiğköfte · Dürüm',r:4.3,h:[10,26],prep:[8,14],menu:[['Çiğköfte dürüm',45,16,'nar ekşili'],['Mega dürüm',70,22,'göbek marul + turşu'],['Şalgam',15,3,'acılı']],ic:'🌯'}];
function rOpen(r){ var h=hr(); return r.h[1]>24?(h>=r.h[0]||h<r.h[1]-24):(h>=r.h[0]&&h<r.h[1]); }
function rPos(r){ var I=G.__interiors, d=I&&I.DEFS[r.id]&&I.DEFS[r.id].door; if(d) return {x:d.x,y:d.y}; if(!r._p){ var b=buildings.filter(function(q){ return q.name&&!q.place&&q.kind!=='fountain'; }); var q=b[Math.abs((r.id.charCodeAt(0)*31+r.id.length*7))%b.length]; var f=frontOf(q); r._p={x:f.x,y:f.y}; } return r._p; }
var FO={st:null}, CART=null;
function dfee(r){ var p=rPos(r), d=dist(p.x,p.y,pl.x,pl.y); return Math.round(8+d/T/10*4); }
function promise(r){ var p=rPos(r); return Math.round((r.prep[0]+r.prep[1])/2+dist(p.x,p.y,pl.x,pl.y)*1.3/150+20); }
function order(){ var r=CART.r, sum=0, heal=0, names=[]; CART.it.forEach(function(q){ sum+=q[1]*q.n; heal+=q[2]*q.n; names.push(q.n+'× '+q[0]); }); var fee=dfee(r), tot=sum+fee;
  if(money<tot){ PHX.pmsg('Bakiye yetersiz. Kartın "yetersiz bakiye" diye ağladı.'); return; } money-=tot;
  FO={st:'onay',r:r,t:0,heal:heal,names:names,tot:tot,prep:ri(r.prep[0],r.prep[1]),prom:promise(r),cour:pk(['Oğuz','Mert','Serkan','Burak','Emre']),plate:plates(),T:0};
  CART=null; PHX.pmsg('Sipariş alındı! '+r.n+' onaylıyor...'); if(G.notify) notify('Yemek7',r.n+': sipariş alındı ('+fmtMoney(tot)+')','#e67e22','yemek'); }
function inDoors(){ return G.isInside&&isInside(); }
function deliverFood(atDoor){ var late=FO.T>FO.prom+45, h=late?Math.round(FO.heal*0.55):FO.heal; pl.hp=Math.min(G.maxHP?maxHP():100,pl.hp+h); if(G.sfx) sfx('ok');
  toast((atDoor?'Kapı çaldı! ':'')+'Kurye '+FO.cour+': "'+(late?'Abi kusura bakma, trafik... Biraz soğudu galiba.':'Afiyet olsun abi! Sıcak sıcak.')+'" (+'+h+' can)',3.4);
  if(late){ money+=10; if(G.notify) notify('Yemek7','Geciken sipariş için ₺10 iade edildi. Özür dileriz.','#e67e22','yemek'); }
  if(G.olayYaz) olayYaz('yemek',FO.r.n+' siparişi '+(late?'geç ve soğuk ':'')+'geldi');
  var r=FO.r, cour=FO.cour; var it=[5,4,3,2,1].map(function(s){ return {t:'★★★★★'.slice(0,s)+'☆☆☆☆☆'.slice(0,5-s),closeAfter:true,fn:function(){ r.r=Math.round((r.r*19+s)/20*10)/10; }}; });
  it.push({t:'Kuryeye bahşiş ₺10',price:10,closeAfter:true,fn:function(){ if(G.repChange&&G.districtAt) repChange(districtAt(pl.x,pl.y),0.5); toast('Kurye '+cour+': "Eyvallah abi! Bir dahakine soğan bol."',2.6); }});
  setTimeout(function(){ openMenu({title:'Afiyet olsun! · '+r.n,sub:'Sipariş: '+FO.names.join(', ')+' · Puan ver',col:'#e67e22',items:it}); var v=FO.v; FO={st:null}; if(v){ v.keep=false; v.taksi7=false; G.carResume(v,190); } },atDoor?50:900); FO.st='bitti'; }
/* menü görselleri: el çizimi (gorsel/yemek.png). Çizimi olmayan yemek pembe kare + [VARLIK EKSİK] yemek/y_<ad> */
function yemekGorsel(n){ var t=(n||'').toLowerCase(); if(/adana|urfa|dürüm|kebap/.test(t)&&!/çiğköfte|mega/.test(t)) return 'y_adana'; if(/döner|mega dürüm/.test(t)) return 'y_doner'; if(/lahmacun/.test(t)) return 'y_lahmacun'; if(/ayran/.test(t)) return 'y_ayran';
  if(/baklava/.test(t)) return 'y_baklava'; if(/kahve/.test(t)) return 'y_kahve'; if(/çay/.test(t)) return 'y_cay'; if(/simit/.test(t)) return 'y_simit'; if(/balık|hamsi/.test(t)) return 'y_balik'; if(/köfte/.test(t)&&!/çiğ/.test(t)) return 'y_kofte'; if(/sütlaç|muhallebi/.test(t)) return 'y_sutlac'; if(/kola|gazoz/.test(t)) return 'y_kola';
  var m={'profiterol':'y_profiterol','su böreği':'y_su_boregi','midye':'y_midye','şalgam':'y_salgam','pide':'y_pide','mercimek':'y_mercimek','işkembe':'y_iskembe','kelle':'y_kelle_paca','çiğköfte':'y_cigkofte'}; for(var k in m) if(t.indexOf(k)>=0) return m[k]; return 'y_'+t.replace(/[^a-zçğıöşü]+/g,'_'); }
G.yemekGorsel=yemekGorsel;
PHX.ext.yemek=function(R,y0){ var L=[];
  if(FO.st&&FO.st!=='bitti'){ var lbl={onay:'Restoran onaylıyor',hazir:'Hazırlanıyor',yolda:'Kurye yolda',kapida:'Kurye kapıda!'}[FO.st]||'';
    var eta=Math.max(0,Math.round(FO.prom-FO.T)), prog=FO.st==='hazir'?Math.min(1,FO.t/FO.prep):FO.st==='onay'?0.05:1;
    L.push({t:FO.r.ic+' '+lbl,right:FO.st==='kapida'?'🛵':eta>0?'~'+eta+' sn':'gecikti',d:FO.r.n+' · '+FO.names.join(', '),dl:2,h:66,col:'rgba(230,126,34,.2)'});
    var steps=['onay','hazir','yolda','kapida'], si=steps.indexOf(FO.st); L.push({t:steps.map(function(s,i){ return (i<=si?'●':'○')+['Onay','Mutfak','Yolda','Kapı'][i]; }).join('  '),col:'transparent',tc:'#555',h:34});
    if(FO.st==='hazir') L.push({t:'Mutfak: '+Math.round(prog*100)+'%',d:pk(['Ocakbaşında közler harlandı.','Usta "iki dakika" dedi.','Paketleniyor...']),h:50});
    if(FO.st==='yolda'||FO.st==='kapida'){ var dd=dist(FO.v.x,FO.v.y,pl.x,pl.y); L.push({t:'🛵 Kurye '+FO.cour+' · '+FO.plate,d:Math.round(dd/T*10)+' m uzakta'+(FO.T>FO.prom?' · GECİKİYOR':''),dc:FO.T>FO.prom?'#c0392b':'#555',h:54});
      L.push({t:'📞 Kuryeyi ara',fn:function(){ PHX.pmsg('Kurye '+FO.cour+': "'+pk(['Abi geliyorum, ışıktayım.','Konum zıplıyor abi, apartmanın adı ne?','Aşağı iner misiniz? Motoru bırakamam, çalarlar.','Paket sıcak abi, merak etme. Yüzde doksan.'])+'"'); }}); }
    PHX.rows(R,L,y0,48); return; }
  if(CART){ var r=CART.r, sum=0; CART.it.forEach(function(q){ sum+=q[1]*q.n; });
    L.push({t:'‹ '+r.ic+' '+r.n,d:r.cat+' · '+r.r+'★ · teslimat '+fmtMoney(dfee(r))+' · ~'+Math.round(promise(r)/60*2)/2+' dk',col:'rgba(230,126,34,.2)',h:58,fn:function(){ CART=null; }});
    r.menu.forEach(function(m){ var q=CART.it.filter(function(z){ return z[0]===m[0]; })[0]; L.push({ic:['yemek',yemekGorsel(m[0])],icw:52,h:60,t:m[0]+(q?'  ×'+q.n:''),d:'+'+m[2]+' can'+(m[3]?' · '+m[3]:''),right:fmtMoney(m[1]),rc:q?'#e67e22':undefined,fn:function(){ if(q) q.n++; else { var z=m.slice(); z.n=1; CART.it.push(z); } }}); });
    if(CART.it.length){ L.push({t:'🗑 Sepeti boşalt',fn:function(){ CART.it=[]; }}); L.push({t:'✅ Siparişi ver',right:fmtMoney(sum+dfee(r)),d:'Ürünler '+fmtMoney(sum)+' + teslimat '+fmtMoney(dfee(r)),h:58,col:'rgba(46,204,113,.2)',fn:order}); }
    PHX.rows(R,L,y0,48); return; }
  L.push({t:'Yemek7 · Ne yesek?',d:inDoors()?'Kapına gelir. Kurye zili çalar.':'Kurye bulunduğun yere gelir, aşağı inmeyi unutma.',col:'transparent',tc:'#555',h:52});
  RST.forEach(function(r){ var o=rOpen(r); L.push({ic:['yemek',yemekGorsel(r.menu[0][0])],icw:48,t:r.n,h:58,dl:1,d:(o?r.cat.split(' · ')[0]+' · '+r.r+'★ · ~'+Math.round(promise(r)/60*2)/2+' dk':'KAPALI · açılış '+(r.h[0]%24<10?'0':'')+(r.h[0]%24)+':00'),dc:o?'#555':'#c0392b',right:o?fmtMoney(dfee(r))+' ›':'',rc:'#e67e22',fn:function(){ if(!o){ PHX.pmsg(r.n+' şu an kapalı.'); return; } CART={r:r,it:[]}; PHX.PH.scroll=0; }}); });
  PHX.rows(R,L,y0,52); };
updHooks.push(function(dt){ if(!FO.st||FO.st==='bitti') return; FO.t+=dt; FO.T+=dt;
  if(FO.st==='onay'&&FO.t>3){ FO.st='hazir'; FO.t=0; if(G.notify) notify('Yemek7',FO.r.n+' siparişini onayladı. Hazırlanıyor.','#e67e22','yemek'); }
  else if(FO.st==='hazir'&&FO.t>FO.prep){ var p=rPos(FO.r), s=PHX.roadSpot(p.x,p.y)||p; var v=makeVeh('motor',s.x,s.y,s.a||0,'#e67e22'); var n=nodeOf(s.x,s.y), d=0, bd=1e9; for(var k=0;k<4;k++){ var a=n[0]+DX[k], b=n[1]+DY[k]; if(!nodeValid(a,b)) continue; var dz=dist(nodeX(a),nodeY(b),pl.x,pl.y); if(dz<bd){ bd=dz; d=k; } }
    placeOnRoad(v,n[0]+DX[d],n[1]+DY[d],d,0.1); if(!nodeValid(n[0]+DX[d],n[1]+DY[d])) placeOnRoad(v,n[0],n[1],d,0.5); v.driver='npc'; v.mode='patrol'; v.keep=true; v.taksi7=true; v.ai.cruise=175; var c=PHX.roadSpot(pl.x,pl.y)||{x:pl.x,y:pl.y}; G.carGoal(v,c.x,c.y);
    FO.v=v; FO.st='yolda'; FO.t=0; if(G.notify) notify('Yemek7','Kurye '+FO.cour+' yola çıktı · '+FO.plate,'#e67e22','yemek'); }
  else if(FO.st==='yolda'){ var v2=FO.v; if(!v2||v2.dead||vehicles.indexOf(v2)<0){ FO.T+=20; FO.st='hazir'; FO.t=FO.prep; return; }
    if(inDoors()&&FO.t>Math.max(8,FO.prom-FO.T)){ deliverFood(true); return; }
    var g=v2.ai&&v2.ai.goal; if(g&&dist(g.x,g.y,pl.x,pl.y)>200){ var s2=PHX.roadSpot(pl.x,pl.y); if(s2) G.carGoal(v2,s2.x,s2.y); }
    if(!v2.ai){ G.carResume(v2,175); var s3=PHX.roadSpot(pl.x,pl.y); if(s3) G.carGoal(v2,s3.x,s3.y); }
    if(G.carArrived(v2)||dist(v2.x,v2.y,pl.x,pl.y)<100){ G.carStop(v2); FO.st='kapida'; FO.t=0; if(G.sfx) sfx('horn'); if(G.notify) notify('Yemek7','Kurye '+FO.cour+': "Abi kapıdayım, aşağı iner misiniz?"','#e67e22','yemek'); } }
  else if(FO.st==='kapida'){ if(inDoors()){ deliverFood(true); return; } var v3=FO.v; if(dist(v3.x,v3.y,pl.x,pl.y)>420){ G.carResume(v3,175); var s5=PHX.roadSpot(pl.x,pl.y); if(s5) G.carGoal(v3,s5.x,s5.y); FO.st='yolda'; }
    if(FO.t>90&&!FO.w2){ FO.w2=1; if(G.notify) notify('Yemek7','Kurye '+FO.cour+': "Abi beş dakikadır bekliyorum, başka siparişim var!"','#e67e22','yemek'); }
    if(FO.t>180){ toast('Kurye bekleyemedi, siparişi kapıya bıraktı... Kedi yemiş. ₺0 iade.',3.4); var vv=FO.v; FO={st:null}; if(vv){ vv.keep=false; vv.taksi7=false; G.carResume(vv); } } } });
interactProviders.push(function(){ if(FO.st!=='kapida'||pl.veh) return null; var v=FO.v; if(dist(pl.x,pl.y,v.x,v.y)>90) return null; return {label:'Siparişi al ('+FO.r.n+')',pri:9,x:v.x,y:v.y,fn:function(){ deliverFood(false); }}; });
G.__yolculuk={RIDE:function(){ return RIDE; },FO:function(){ return FO; },book:book,startRide:startRide,makeOffers:makeOffers,dests:dests,RST:RST,setCart:function(r){ CART={r:r,it:[]}; },order:order,cart:function(){ return CART; },surge:surge};
})();

