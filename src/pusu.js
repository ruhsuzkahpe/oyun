/* Yeditepe Sokakları — "GÖLGE DEFTER": 9 bölümlük sinematik ana zincir (özgün; mahalle dramı / yeraltı gerilimi tonu).
   sahne.js: sinema şeritleri, müzik vuruşları, ağır çekim. Her aşama bir kontrol noktası: başarısızlıkta 2 sn'de oradan devam.
   2 dk ilerleme yoksa akıllı ipucu oku (bu zincir + hikâye + yan görevler). Pişmanlık anı. Zaman baskısı. Kayıt: 'yeditepe_pusu_v1'. */
(function(){ var G=window; var KEY='yeditepe_pusu_v1';
var hyp=function(a,b){ return Math.sqrt(a*a+b*b); };
var PZ=G.PZ={stage:0,done:false,ch:{},active:null,fail:null,seen:{}};
try{ var s0=JSON.parse(localStorage.getItem(KEY)||'null'); if(s0){ PZ.stage=s0.stage|0; PZ.done=!!s0.done; PZ.ch=s0.ch||{}; PZ.seen=s0.seen||{}; } }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify({stage:PZ.stage,done:PZ.done,ch:PZ.ch,seen:PZ.seen})); }catch(e){} }
// ---------- karakterler ----------
var LOOK={
  pz_sedat:{n:'Sedat Dayı',col:'#4e342e',pants:'#212121',hair:'#e0e0e0',style:'kasket',skin:'#d7a37b',width:1.22,tc:'#ffcc80',mus:'#eeeeee',age:'yasli'},
  pz_rustem:{n:'Sarraf Rüstem',col:'#283593',pants:'#1a1a1a',hair:'#3e2723',style:'bald',skin:'#e0ac85',width:1.15,tc:'#9fa8da',glasses:1,mus:'#3e2723'},
  pz_nazli:{n:'Çiçekçi Nazlı',col:'#ad1457',pants:'#37474f',hair:'#5d2e0c',style:'long',skin:'#f1c9a5',width:0.98,tc:'#f48fb1'},
  pz_vahap:{n:'Vahap',col:'#37474f',pants:'#263238',hair:'#1b1b1b',style:'short',skin:'#c68e63',width:1.2,tc:'#b0bec5',mus:'#1b1b1b'},
  pz_ferda:{n:'Komiser Ferda',col:'#1e3a5f',pants:'#1e2a38',hair:'#2b1d12',style:'bun',skin:'#f1c9a5',width:1.0,tc:'#90caf9'},
  pz_tilki:{n:'Tilki Necmi',col:'#bf360c',pants:'#212121',hair:'#8d4a1f',style:'bald',skin:'#e0ac85',width:1.0,tc:'#ff8a65',beard:1},
  pz_selim:{n:'Kara Selim',col:'#111111',pants:'#111111',hair:'#111',style:'short',skin:'#d7a37b',width:1.3,tc:'#e57373',mus:'#111',tie:'#7f0000'}
};
for(var k0 in LOOK) if(G.SC_DEF&&!SC_DEF[k0]) SC_DEF[k0]=LOOK[k0];
var ACT={}; G.pxExtraPeds=G.pxExtraPeds||[];
function actor(k,x,y){ var D=LOOK[k], p=ACT[k]; if(!p){ p={key:k,a:PI/2,ph:0,state:'idle',hp:100,age:D.age||'orta',male:!(D.style==='long'||D.style==='bun'),pz:1}; for(var q in D) p[q]=D[q]; p.name=D.n; ACT[k]=p; pxExtraPeds.push(p); } p.x=x; p.y=y; p.hx=x; p.hy=y; p.hidden=false; p.inCar=false; p.veh=null; p.state='idle'; return p; }
function drop(k){ var p=ACT[k]; if(!p) return; var i=pxExtraPeds.indexOf(p); if(i>=0) pxExtraPeds.splice(i,1); delete ACT[k]; }
function aSay(c,t,d){ if(c){ c.say=t; c.sayT=d||3; } }
function walk(c,x,y,sp,dt){ var d=dist(c.x,c.y,x,y); if(d<4){ c.state='idle'; return true; } var a=atan2(y-c.y,x-c.x), st=Math.min(d,sp*dt), nx=c.x+cos(a)*st, ny=c.y+sin(a)*st; c.a=a; c.ph+=dt*10; c.state='walk'; if(freeR(nx,ny)||c.ghost){ c.x=nx; c.y=ny; } else { if(freeR(nx,c.y)) c.x=nx; else if(freeR(c.x,ny)) c.y=ny; else { c.x=nx; c.y=ny; } } return false; }
updHooks.push(function(dt){ for(var k in ACT){ var c=ACT[k]; if(c.sayT>0){ c.sayT-=dt; if(c.sayT<=0) c.say=null; } if(c.inCar){ var v=c.veh; if(v&&!v.dead){ c.x=v.x; c.y=v.y; c.hidden=true; } } } });
worldMidHooks.push(function(vis){ if(G.PX&&PX.isOn) return; for(var k in ACT){ var c=ACT[k]; if(c.hidden||c.inCar||!vis(c.x-30,c.y-30,60,60)) continue; var st=c.state; drawPed(c); c.state=st; } });
worldTopHooks.push(function(vis){ for(var k in ACT){ var c=ACT[k]; if(c.say&&!c.hidden&&!c.inCar&&vis(c.x-80,c.y-80,160,160)) bubble(c.x,c.y-22,c.say,'#fff'); } });
// yol arkadaşı (araçta yanında oturur)
function comp(c,dt){ if(!c) return; if(c.inCar){ var v=c.veh; if(!v||v.dead||pl.veh!==v){ c.inCar=false; c.hidden=false; c.veh=null; var b=v||pl; var s=randomSidewalkPoint(b.x,b.y,0,120)||{x:b.x+20,y:b.y}; c.x=s.x; c.y=s.y; } return; }
  var d=dist(c.x,c.y,pl.x,pl.y); if(pl.veh&&d<100&&hyp(pl.veh.vx,pl.veh.vy)<80){ c.inCar=true; c.veh=pl.veh; c.hidden=true; sfx('door'); return; }
  if(d>900){ var s2=randomSidewalkPoint(pl.x,pl.y,40,160); if(s2){ c.x=s2.x; c.y=s2.y; } return; }
  if(d>36&&!pl.veh||pl.veh&&d>60) walk(c,pl.x,pl.y,d>160?170:110,dt); else c.state='idle'; }
// ---------- yerler ----------
var L=null;
function visFront(b){ var bi=floor((b.x+1)/T/BP), bj=floor((b.y+1)/T/BP), r=ringOf(bi,bj), cx=b.x+b.w/2, cy=b.y+b.h/2; var c=[[cx,r.y1],[r.x1,cy],[cx+T,r.y1],[r.x1,cy+T]];
  for(var i=0;i<c.length;i++){ var t=tget(floor(c[i][0]/T),floor(c[i][1]/T)); if((t===SIDE||t===PLAZA)&&freeR(c[i][0],c[i][1])) return {x:c[i][0],y:c[i][1]}; } return frontOf(b); }
function bFront(re,near,minD,maxD){ var best=null,bd=1e12; for(var i=0;i<buildings.length;i++){ var b=buildings[i]; if(!b.name||!re.test(b.name)) continue; var f=visFront(b), d=near?dist(f.x,f.y,near.x,near.y):0; if(minD&&d<minD||maxD&&d>maxD) continue; if(d<bd){ bd=d; best={x:f.x,y:f.y,n:b.name}; } } return best; }
function locs(){ if(L) return L; L={};
  L.kahve=bFront(/Kahvehane Yıldız/)||bFront(/Kahve/,pl)||{x:1488,y:1980,n:'Kahvehane'};
  var cands=buildings.filter(function(b){ if(!b.name||b.place||b.kind==='fountain'||/Apt/.test(b.name)) return false; var f=frontOf(b); var d=dist(f.x,f.y,L.kahve.x,L.kahve.y); return d>900&&d<1700&&districtAt(f.x,f.y)==='Eski Çarşı'; });
  var rb=cands[0]; L.rustem=rb?(function(){ var f=visFront(rb); return {x:f.x,y:f.y,n:'Sarraf Rüstem · '+rb.name}; })():(function(){ var s=sideSpot(L.kahve.x,L.kahve.y,900,1400); return {x:s.x,y:s.y,n:'Sarraf Rüstem'}; })();
  L.nazli=bFront(/Çiçekçi/,L.kahve)||{x:1488,y:2400,n:'Çiçekçi'};
  L.emniyet=bFront(/Emniyet/)||{x:1920,y:1550,n:'Emniyet'};
  L.hosp={x:HOSPXY.x,y:HOSPXY.y,n:'Şifa Hastanesi'};
  var pe=(G.PIER_XY&&PIER_XY.eski)||{x:29.5*T,y:112.5*T}; L.iskele={x:pe.x,y:pe.y-T*1.2,n:'Eski İskele'};
  var lv=null; for(var t0=0;t0<30&&!lv;t0++){ var c0=randomSidewalkPoint(pe.x+rnd(-200,350),pe.y-rnd(200,420),0,200); if(c0&&dist(c0.x,c0.y,pe.x,pe.y)<620&&dist(c0.x,c0.y,pe.x,pe.y)>220) lv=c0; } lv=lv||{x:pe.x+200,y:pe.y-300}; L.liman={x:lv.x,y:lv.y,n:'Konteyner gölgesi'};
  var gp=(G.galPlace&&galPlace())||{x:3744,y:2328}; var vs=null; for(var t=0;t<30;t++){ var c=randomSidewalkPoint(gp.x,gp.y,200,700); if(c&&dist(c.x,c.y,L.hosp.x,L.hosp.y)>700&&dist(c.x,c.y,L.kahve.x,L.kahve.y)>900){ vs=c; break; } } vs=vs||{x:gp.x+300,y:gp.y}; L.vahap={x:vs.x,y:vs.y,n:'Vahap\'ın oto yıkaması'};
  L.depo=bFront(/Bodrum Depo/)||sideSpot(600,2800,0,300); L.depo.n='Bodrum Depo';
  return L; }
function lane(p){ return G.sqLane?sqLane(p):{x:p.x+T,y:p.y,a:0}; }
// ---------- düşmanlar ----------
var BARK=['Selim Abi selam söyledi!','Defteri ver, git!','Yanlış mahalle, yanlış zaman.','Kaç bakalım, kaç!','Gölge her yerde.'];
var GIVE=['Tamam! Ben sadece şoförüm!','Bırakıyorum, bırakıyorum!','Selim Abi beni öldürür...'];
function goon(x,y,armed,o){ o=o||{}; var p=spawnStoryPed(x,y,{armed:armed,hp:o.hp||50,faction:'golge'}); p.col=pick(['#1c1c1c','#2b2b2b','#3e2723']); p.pants='#151515'; p.style=pick(['bald','short','cap']); p.capCol='#111'; p.hair='#111'; p.name='Gölge adamı'; p.barks=BARK; p.giveLines=GIVE; if(o.idle) p.role='idle'; return p; }
function nearSpot(x,y,a,b){ for(var t=0;t<40;t++){ var ang=rnd(0,TAU), r=rnd(a,b), px=x+cos(ang)*r, py=y+sin(ang)*r, tt=tget(floor(px/T),floor(py/T)); if((tt===SIDE||tt===PLAZA||tt===PARK||tt===ROAD)&&freeR(px,py)) return {x:px,y:py}; } return sideSpot(x,y,a,b); }
function alive(p){ return p&&p.state!=='dead'&&!p.gaveUp&&peds.indexOf(p)>=0&&p.hp>0; }
function relPed(p){ if(!p) return; if(G.storyRelease) storyRelease(p); else p.keep=false; }
function relV(v){ if(!v) return; v.keep=false; v.hunter=false; v.storyCar=false; if(v.ai) v.ai.goal=null; if(v.driver==='npc'&&!v.ai&&!v.dead&&G.carResume) carResume(v,150); }
function carAt(type,p,col,a){ var ln=lane(p), v=makeVeh(type,ln.x,ln.y,a!==undefined?a:ln.a,col); v.keep=true; v.storyCar=true; return v; }
function npcCar(type,p,col,cruise){ var v=carAt(type,p,col); v.driver='npc'; reAttachAI(v); v.ai.cruise=cruise||170; return v; }
function ensureCar(A,typ){ if(pl.veh&&!pl.veh.dead) return pl.veh; var near=null; for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(!v.dead&&!v.driver&&dist(v.x,v.y,pl.x,pl.y)<160){ near=v; break; } } if(near) return near; var v2=carAt(typ||'araba',{x:pl.x,y:pl.y},'#455a64'); v2.owned=true; A.cars.push(v2); return v2; }
// ---------- bölümler ----------
function cm(o){ return {x:o.x,y:o.y}; }
function intro(n,title,lines,extra){ var st=[{fade:1,d:0.5},{fn:function(){},fade:0,d:0.3},{title:'GÖLGE DEFTER',sub:'Bölüm '+n+' · '+title,d:2.6,sting:n===1?'ney':'gerilim'}]; (extra||[]).forEach(function(e){ st.push(e); }); lines.forEach(function(l){ var o={say:[LOOK[l[0]]?LOOK[l[0]].n:(l[0]==='sen'?'Sen':l[0]),l[1],LOOK[l[0]]?LOOK[l[0]].tc:'#7CFC7C']}; if(l[2]) o.cam=l[2]; if(l[3]) o.sting=l[3]; st.push(o); }); return st; }
function says(lines){ return lines.map(function(l){ var o={say:[LOOK[l[0]]?LOOK[l[0]].n:(l[0]==='sen'?'Sen':l[0]==='ic'?'İç ses':l[0]),l[1],LOOK[l[0]]?LOOK[l[0]].tc:(l[0]==='ic'?'#b0bec5':'#7CFC7C')]}; if(l[2]) o.cam=l[2]; if(l[3]) o.sting=l[3]; if(l[4]) o.slow=l[4]; return o; }); }
var CH=[
 {t:'Çay Ocağında Teklif', giver:'pz_sedat', at:function(){ return locs().kahve; }, money:350, rep:['esnaf',3],
  intro:function(){ var K=locs().kahve; return intro(1,'Çay Ocağında Teklif',[['pz_sedat','Otur evlat. Çayın demi, adamın sözü gibidir; ya tutar ya tutmaz.',cm(K)],['pz_sedat','Bu zarfı Sarraf Rüstem\'e götür. Kimseye gösterme, kimseyle konuşma.'],['sen','İçinde ne var Dayı?'],['pz_sedat','Bir isim listesi. Bu şehirde kimin kime borçlu olduğu. Rüstem kepengi on dakikaya indirir, acele et.'],['pz_sedat','Bir de... arkana bak. Bu aralar gölgeler uzun.',null,'gerilim']]); },
  ph:[
   {obj:'Zarfı Sarraf Rüstem\'e götür', hint:'Sarı ok ve harita rotası Rüstem\'in dükkânını gösteriyor. Arabayla daha hızlı.', start:function(A){ var R=locs().rustem; actor('pz_rustem',R.x,R.y); A.T=150; },
    upd:function(A,dt){ var R=ACT.pz_rustem; A.T-=dt; A.tgt={x:R.x,y:R.y,n:'Sarraf Rüstem'}; A.bar={l:'Rüstem kepenk indiriyor · '+Math.ceil(A.T)+' sn',v:A.T/150,c:A.T>40?'#f1c40f':'#e74c3c'}; if(A.T<=0) return 'Rüstem kepengi indirdi, zarf elinde kaldı.'; if(dist(pl.x,pl.y,R.x,R.y)<60&&(!pl.veh||hyp(pl.veh.vx,pl.veh.vy)<50)) return 'next'; } },
   {obj:'Kuyruğu ek: siyah SUV\'dan uzaklaş', hint:'Ara sokaklara dal, SUV\'la aranı aç. 700 m+ uzakta 6 sn kal.', ck:true,
    start:function(A){ var R=ACT.pz_rustem||actor('pz_rustem',locs().rustem.x,locs().rustem.y); aSay(R,'Zarf bende. Ama dikkat... köşedeki SUV seni bekliyordu.',4); sfx('cash'); var v=G.spawnCarAway?spawnCarAway('suv','#111111',2,3):null; if(!v){ v=npcCar('suv',sideSpot(pl.x,pl.y,500,800),'#111111',200); } v.keep=true; v.storyCar=true; v.stuckMax=2.5; v.ai.cruise=215; A.tail=v; A.cars.push(v); A.far=0; ensureCar(A); toast('Bir SUV seni takip ediyor! Onu ek.',3); G.sting('pusu'); },
    upd:function(A,dt){ var v=A.tail; if(!v||v.dead) return 'next'; if(A.pt%1.2<dt) carGoal(v,pl.x,pl.y,215); var d=dist(v.x,v.y,pl.x,pl.y); if(d>700) A.far+=dt; else A.far=Math.max(0,A.far-dt*2); A.tgt=null; A.marks=[v]; A.bar={l:d>700?'Kuyruk ekiliyor…':'Siyah SUV peşinde · '+Math.round(d/T*10)+' m',v:A.far/6,c:'#74b9ff'}; if(A.far>=6) return 'next'; if(stalled(v)) return 'next'; } },
   {obj:'Sedat Dayı\'ya dön', hint:'Kahvehane Yıldız\'a dön.', start:function(A){ if(A.tail) relV(A.tail); }, upd:function(A){ var K=locs().kahve; A.tgt={x:K.x,y:K.y,n:'Sedat Dayı'}; if(dist(pl.x,pl.y,K.x,K.y)<70&&(!pl.veh||hyp(pl.veh.vx,pl.veh.vy)<40)) return 'win'; } }
  ],
  outro:function(){ return says([['pz_sedat','Kuyruk mu? Demek dosya doğru yerde. Liste Rüstem\'deyse rahat uyurum.',cm(ACT.pz_sedat)],['pz_sedat','Yarın limanda bir görüşmem var. Beni sen götüreceksin. Kimseye söyleme. Vahap\'a bile.']]); } },
 {t:'Pusu', giver:'pz_sedat', at:function(){ return locs().kahve; }, money:600, rep:['yeralti',4],
  intro:function(){ var K=locs().kahve; return intro(2,'Pusu',[['pz_sedat','Araban var mı evlat? Yoksa yürüyerek mi gideceğiz, ben bu yaşta?',cm(K)],['pz_sedat','Eski İskele\'de Selim\'in adamıyla konuşacağım. Barış teklifi. Belki.'],['sen','Belki?'],['pz_sedat','Bu şehirde kesin olan tek şey simidin fiyatının artması.']]); },
  ph:[
   {obj:'Bir araca bin, Sedat Dayı\'yı al', hint:'Yakındaki park etmiş arabaya bin, Dayı\'nın yanına yanaş.', start:function(A){ var K=locs().kahve; var c=ACT.pz_sedat||actor('pz_sedat',K.x,K.y); c.inCar=false; c.hidden=false; A.car=ensureCar(A); },
    upd:function(A,dt){ var c=ACT.pz_sedat; comp(c,dt); A.tgt=pl.veh?(c.inCar?null:{x:c.x,y:c.y,n:'Sedat Dayı'}):{x:A.car.x,y:A.car.y,n:'Araba'}; if(c.inCar){ aSay(c,'Bismillah. Yavaş sür, ben eski kafalıyım.',3); return 'next'; } } },
   {obj:'Dayı\'yı Eski İskele\'ye götür', hint:'Rota sahile iniyor; Eski Liman\'a doğru sür.', comp:'pz_sedat',
    start:function(A){ A.ambush=false; A.d0=dist(pl.x,pl.y,locs().iskele.x,locs().iskele.y); },
    upd:function(A,dt){ var c=ACT.pz_sedat, I=locs().iskele; comp(c,dt); A.tgt={x:I.x,y:I.y,n:'Eski İskele'}; if(!c.inCar){ A.obj='Dayı\'yı arabaya geri al'; A.tgt={x:c.x,y:c.y,n:'Sedat Dayı'}; } else A.obj='Dayı\'yı Eski İskele\'ye götür'; var d=dist(pl.x,pl.y,I.x,I.y); if(c.inCar&&(d<Math.max(700,A.d0*0.45))) return 'next'; } },
   {obj:'PUSU! Saldırganları püskürt', hint:'Arabadan inip siper al ya da üzerlerine sür. Kaçan sayılır.', comp:'pz_sedat', ck:true,
    start:function(A){ var c=ACT.pz_sedat; if(pl.veh){ c.inCar=true; c.veh=pl.veh; c.hidden=true; } A.g=[]; var a=pl.veh?pl.veh.a:pl.a; var fx=pl.x+cos(a)*230, fy=pl.y+sin(a)*230;
      var b1=carAt('kamyonet',{x:fx,y:fy},'#212121',a+PI/2); b1.driver=null; A.cars.push(b1); var b2=carAt('suv',{x:fx+cos(a+PI/2)*60,y:fy+sin(a+PI/2)*60},'#111',a+PI/2+0.4); b2.driver=null; A.cars.push(b2);
      for(var i=0;i<5;i++){ var s=nearSpot(fx,fy,40,200); var p=goon(s.x,s.y,i<3); A.g.push(p); A.ents.push(p); }
      G.sahne([{title:'PUSU!',d:1.5,sting:'pusu',slow:[2.4,0.3]},{say:['Sedat Dayı','Eğil evlat! Selim barış istememiş!','#ffcc80'],d:2.2}],null,{free:true}); if(G.cam) cam.shake=12; },
    upd:function(A,dt){ var c=ACT.pz_sedat; comp(c,dt); var left=A.g.filter(alive); A.marks=left; A.tgt=left[0]||null; A.obj='PUSU! Saldırganları püskürt: '+left.length+' kaldı'; if(!left.length) return 'next'; } },
   {obj:'Dayı vuruldu! Hastaneye yetiştir', hint:'Kırmızı çarpı değil, beyaz H: Şifa Hastanesi. Hız kes, kaza yapma.', comp:'pz_sedat', ck:true,
    start:function(A){ var c=ACT.pz_sedat; A.pulse=100; aSay(c,'Ah... omzum... Önemli değil, sür evlat.',3); G.sting('kalp'); A.ch=null; var v=G.spawnCarAway?spawnCarAway('suv','#111',2,3):null; if(v){ v.keep=true; v.storyCar=true; v.hunter=true; v.ai.cruise=210; A.cars.push(v); A.ch=v; } },
    upd:function(A,dt){ var c=ACT.pz_sedat, H2=locs().hosp; comp(c,dt); A.pulse-=dt*(c.inCar?0.95:1.6); if(A.ch&&!A.ch.dead&&A.pt%1.5<dt) carGoal(A.ch,pl.x,pl.y,210); A.tgt={x:H2.x,y:H2.y,n:'Şifa Hastanesi'}; if(!c.inCar){ A.tgt={x:c.x,y:c.y,n:'Sedat Dayı'}; A.obj='Dayı\'yı arabaya al!'; } else A.obj='Dayı vuruldu! Hastaneye yetiştir'; A.bar={l:'Dayı\'nın nabzı',v:A.pulse/100,c:A.pulse>45?'#e74c3c':'#ff7675'}; if(A.pulse<=0) return 'Dayı yolda kan kaybetti.'; if(c.inCar&&dist(pl.x,pl.y,H2.x,H2.y)<110&&pl.veh&&hyp(pl.veh.vx,pl.veh.vy)<60) return 'win'; } }
  ],
  done:function(A){ var c=ACT.pz_sedat; if(c){ c.inCar=false; c.hidden=true; } },
  outro:function(){ return says([['Hemşire','Sedye! Çabuk! Kurşun omuzdan girmiş, şanslı.',cm(locs().hosp)],['ic','Barış teklifi diye çağırıp kurşun sıktılar. Görüşmeyi bilen üç kişi vardı: Dayı, ben... ve Vahap.',null,'huzun']]); } },
 {t:'Hastane Koridoru', giver:'pz_vahap', at:function(){ var H2=locs().hosp; return {x:H2.x+60,y:H2.y+10}; }, money:500, rep:['mahalle',5],
  intro:function(){ return intro(3,'Hastane Koridoru',[['pz_vahap','Dayı ameliyatta. Selim\'in adamları bitirmeye gelecek, biliyorum.',cm(locs().hosp)],['pz_vahap','Ben arka kapıyı tutuyorum, sen ön kapıyı. Doktorlar işini bitirene kadar kimse girmeyecek.'],['sen','Sen nereden biliyorsun geleceklerini?'],['pz_vahap','...Sokak konuşur. Hadi, vakit yok.',null,'gerilim']]); },
  ph:[
   {obj:'Hastane kapısını savun', hint:'Kapıya yaklaşanları önce vur. Dalgalar arasında can paketi var.', start:function(A){ A.T=100; A.door=100; A.wave=0; A.nx=3; A.g=[]; var H2=locs().hosp; pickups.push({x:H2.x+40,y:H2.y+30,t:'hp',amt:35,active:true,respawn:0}); },
    upd:function(A,dt){ var H2=locs().hosp; A.T-=dt; A.nx-=dt; if(A.nx<=0&&A.T>8){ A.wave++; A.nx=24; var n=2+A.wave; for(var i=0;i<n;i++){ var s=sideSpot(H2.x,H2.y,420,640); var p=goon(s.x,s.y,i<A.wave); p.tgt={x:H2.x,y:H2.y}; A.g.push(p); A.ents.push(p); } toast(A.wave+'. dalga geliyor!',2.4); G.sting('pusu'); }
      var left=A.g.filter(alive), at=0; left.forEach(function(p){ if(dist(p.x,p.y,H2.x,H2.y)<70) at++; }); A.door-=at*dt*4; A.marks=left; A.tgt={x:H2.x,y:H2.y,n:'Ön kapı'};
      A.bar={l:'Ameliyat · '+Math.max(0,Math.ceil(A.T))+' sn',v:1-A.T/100,c:'#74b9ff'}; A.bar2={l:'Kapı',v:A.door/100,c:A.door>40?'#2ecc71':'#e74c3c'}; if(A.door<=0) return 'Adamlar içeri girdi.'; if(A.T<=0){ left.forEach(function(p){ p.state='flee'; p.storyAI=false; p.fear=9; p.tx=pl.x; p.ty=pl.y; }); return 'win'; } } }
  ],
  outro:function(){ return says([['Doktor','Ameliyat iyi geçti. Yaşlı kurt, bu sefer de kurtardı.',cm(locs().hosp)],['pz_vahap','Ben Dayı\'nın yanında kalırım. Sen git dinlen.'],['ic','Arka kapıdan kimse gelmedi. Hiç kimse. Tuhaf.',null,'gerilim']]); } },
 {t:'Defterin İzi', giver:'pz_nazli', at:function(){ return locs().nazli; }, money:450, rep:['esnaf',4],
  intro:function(){ var N=locs().nazli; return intro(4,'Defterin İzi',[['pz_nazli','Sedat Dayı\'nın adamı sensin değil mi? Gül alacak gibi dur, bakan var.',cm(N)],['pz_nazli','Pusudan önceki gece Tilki Necmi buradan çelenk aldı. Kime? \"Henüz ölmeyen birine\" dedi.'],['pz_nazli','Her öğlen buradan geçer. Takip et ama yakına girme; Tilki arkasını kollar.'],['sen','Ne kadar yakına?'],['pz_nazli','Gölgesine basma, yeter.']]); },
  ph:[
   {obj:'Tilki Necmi\'yi uzaktan takip et', hint:'Arada 10–40 m bırak. Arkasına döndüğünde uzak dur.', start:function(A){ var N=locs().nazli; var p=randomSidewalkPoint(N.x,N.y,120,200)||N; var c=actor('pz_tilki',p.x,p.y); c.ghost=true; A.path=footPath(c.x,c.y,9); A.wi=0; A.sus=0; A.lost=0; A.look=0; A.lookT=rnd(8,12); },
    upd:function(A,dt){ var c=ACT.pz_tilki, w=A.path[A.wi]; if(A.look>0){ A.look-=dt; c.state='idle'; c.a=atan2(pl.y-c.y,pl.x-c.x); } else if(w&&walk(c,w.x,w.y,58,dt)){ A.wi++; } A.lookT-=dt; if(A.lookT<=0){ A.look=2.2; A.lookT=rnd(9,14); aSay(c,pick(['...','Hm?','Biri mi var?']),1.6); }
      var d=dist(pl.x,pl.y,c.x,c.y); if(d<90) A.sus+=dt*30; else if(A.look>0&&d<230&&(pl._moving||pl.veh)) A.sus+=dt*26; else A.sus=Math.max(0,A.sus-dt*6); if(d>440) A.lost+=dt; else A.lost=0;
      A.tgt={x:c.x,y:c.y,n:A.look>0?'Tilki bakıyor!':'Tilki Necmi'}; A.bar={l:'Şüphe',v:A.sus/100,c:A.sus>60?'#e74c3c':'#f1c40f'}; A.bar2=A.lost>0?{l:'Gözden kaybediyorsun',v:1-A.lost/6,c:'#74b9ff'}:null;
      if(A.sus>=100){ aSay(c,'Sen! Seni gördüm!',2); return 'Tilki seni fark etti, kaçtı.'; } if(A.lost>=6) return 'Tilki\'yi kaybettin.'; if(A.wi>=A.path.length) return 'next'; } },
   {obj:'Gözetle: işaretli yerde kıpırdamadan bekle', hint:'Sarı noktada dur. Kıpırdarsan sayaç sıfırlanır.', ck:true,
    start:function(A){ var c=ACT.pz_tilki; var v=actor('pz_vahap',c.x+26,c.y+8); v.a=PI; c.a=0; A.vp=randomSidewalkPoint(c.x,c.y,150,230)||{x:c.x+180,y:c.y}; A.st=0; aSay(c,'Yaşlı kurt hastanede. Sıra deftere geldi.',4); },
    upd:function(A,dt){ var c=ACT.pz_tilki, v=ACT.pz_vahap; A.tgt={x:A.vp.x,y:A.vp.y,n:'Gözetleme yeri'}; var at=dist(pl.x,pl.y,A.vp.x,A.vp.y)<40&&!pl.veh; if(at&&!pl._moving) A.st+=dt; else if(at) A.st=Math.max(0,A.st-dt*3); A.bar={l:'Dinleniyor…',v:A.st/6,c:'#a29bfe'};
      if(A.st>1&&!A.s1){ A.s1=1; aSay(v,'Dayı\'nın defteri sarrafta değil. Liman deposunda.',4); } if(A.st>3.5&&!A.s2){ A.s2=1; aSay(c,'Bu gece teslim alırız. Selim bizzat gelecek.',4); }
      if(A.st>=6){ G.sahne(says([['ic','Vahap. Dayı\'nın sağ kolu. Hastanede \"arka kapıyı ben tutarım\" diyen Vahap.',cm(v),'gerilim',[1.5,0.4]]]),null,{free:true}); return 'win'; } } }
  ],
  done:function(){ drop('pz_tilki'); drop('pz_vahap'); },
  outro:function(){ return says([['pz_nazli','Yüzün bembeyaz olmuş. Kimi gördün?',cm(locs().nazli)],['sen','Kimseye söyleme Nazlı. Bu gece limana gideceğim.']]); } },
 {t:'Liman Gecesi', giver:'pz_nazli', at:function(){ return locs().nazli; }, money:700, rep:['yeralti',5],
  intro:function(){ return intro(5,'Liman Gecesi',[['pz_nazli','Limana gideceksen şu feneri al. Yakma ama, sadece kötü günler için.',cm(locs().nazli)],['ic','Liman. Deniz kokusu, mazot kokusu... ve bir yalan kokusu.',null,'gerilim']]); },
  ph:[
   {obj:'Liman\'da konteyner gölgesine gizlen', hint:'Son 30 metreyi yürü; araba sesi onları uyarır.', start:function(A){ var Lm=locs().liman; A.dealX=Lm.x-220; A.dealY=Lm.y+160; actor('pz_vahap',A.dealX,A.dealY); actor('pz_tilki',A.dealX+30,A.dealY+4).ghost=true; ACT.pz_vahap.a=0; ACT.pz_tilki.a=PI; A.car=carAt('suv',{x:A.dealX+60,y:A.dealY+40},'#111'); A.car.driver=null; A.cars.push(A.car); },
    upd:function(A){ var Lm=locs().liman; A.tgt={x:Lm.x,y:Lm.y,n:'Konteyner gölgesi'}; var d=dist(pl.x,pl.y,Lm.x,Lm.y); if(pl.veh&&d<300){ A.obj='Arabadan in, yürü — motor sesi duyulur!'; } else A.obj='Liman\'da konteyner gölgesine gizlen'; if(d<45&&!pl.veh) return 'next'; } },
   {obj:'Kıpırdamadan izle', hint:'Dur ve bekle. Kıpırdarsan fark edilirsin.', ck:true, start:function(A){ A.st=0; var v=ACT.pz_vahap; G.sahne(says([['Vahap','Defter depoda. Anahtar bende. Yaşlı kurt hâlâ bana güveniyor.',cm(v),'gerilim'],['Tilki Necmi','Selim Abi memnun kalacak. Ya o yeni çocuk?'],['Vahap','O çocuk... zararsız. Yarın Dayı\'yla beraber gömeriz.']]),null,{}); },
    upd:function(A,dt){ if(G.sahneOn&&sahneOn()) return; if(!pl._moving&&!pl.veh) A.st+=dt; else A.st+=dt*0.2; A.bar={l:'Gizlen…',v:A.st/2,c:'#a29bfe'}; if(A.st>=2) return 'next'; } },
   {obj:'Fark edildin! Limandan sağ çık', hint:'Konteynerleri siper al, limandan uzaklaş (130 m+).', ck:true,
    start:function(A){ var v=ACT.pz_vahap; aSay(ACT.pz_tilki,'Orada biri var! Fenerleri yakın!',3); G.sting('vurus'); G.slowmo(1.6,0.35); A.g=[]; for(var i=0;i<5;i++){ var s=nearSpot(pl.x,pl.y,170,300); var p=goon(s.x,s.y,i<3); A.g.push(p); A.ents.push(p); } if(v){ v.hidden=true; } if(ACT.pz_tilki) ACT.pz_tilki.hidden=true; if(A.car){ A.car.driver='npc'; reAttachAI(A.car); A.car.ai.cruise=220; } A.ox=pl.x; A.oy=pl.y; },
    upd:function(A){ var d=Math.min(dist(pl.x,pl.y,A.ox,A.oy),dist(pl.x,pl.y,locs().iskele.x,locs().iskele.y)); A.marks=A.g.filter(alive); A.tgt=null; A.bar={l:'Limandan uzaklaş · '+Math.round(Math.max(0,1100-d)/T*10)+' m',v:Math.min(1,d/1100),c:'#2ecc71'}; if(d>1100) return 'win'; } }
  ],
  done:function(){ drop('pz_vahap'); drop('pz_tilki'); },
  outro:function(){ return says([['ic','Kalbim hâlâ göğsümü dövüyor. Vahap. Yirmi yıl Dayı\'nın ekmeğini yedi.',null,'huzun'],['ic','Bunu Dayı\'ya ben söylemeliyim. Başkasından duymamalı.']]); } },
 {t:'İhanet', giver:'pz_sedat', at:function(){ return locs().kahve; }, money:800, rep:['yeralti',6],
  intro:function(){ var K=locs().kahve; return intro(6,'İhanet',[['pz_sedat','Hastaneden kaçtım, çay doktordan iyi gelir. Yüzün neden öyle?',cm(K)],['sen','Dayı... limanda Vahap\'ı gördüm. Selim\'in adamlarıyla.'],['pz_sedat','...',null,'huzun'],['pz_sedat','Yirmi yıl. Düğününde sağdıcı bendim. Oğluna ismimi koydu.'],['pz_sedat','Getir onu bana evlat. Canlı. Ne diyeceğini kendi ağzından duymak istiyorum.']]); },
  ph:[
   {obj:'Vahap\'ın oto yıkamasına git', hint:'Galericinin oradaki oto yıkama. Araçla git.', start:function(A){ var V=locs().vahap; var c=actor('pz_vahap',V.x,V.y); A.vc=carAt('suv',V,'#263238'); A.vc.driver=null; A.cars.push(A.vc); ensureCar(A); },
    upd:function(A){ var V=locs().vahap; A.tgt={x:V.x,y:V.y,n:'Vahap'}; if(dist(pl.x,pl.y,V.x,V.y)<320) return 'next'; } },
   {obj:'Vahap kaçıyor! Arabasını durdur', hint:'Arabasına çarp ya da lastiklerine ateş et. %40\'ın altına indir.', ck:true,
    start:function(A){ var c=ACT.pz_vahap; if(c) c.hidden=true; var v=A.vc; if(!v||v.dead){ v=A.vc=carAt('suv',locs().vahap,'#263238'); A.cars.push(v); } v.driver='npc'; reAttachAI(v); v.ai.cruise=235; v.keep=true; v.storyCar=true; v.stuckMax=2.5; A.wp=null; A.lost=0; ensureCar(A); aSay(c,'Lan! Dayı mı gönderdi seni?!',2); G.sting('vurus'); },
    upd:function(A,dt){ var v=A.vc; if(!A.wp||dist(v.x,v.y,A.wp.x,A.wp.y)<220||A.pt%9<dt){ A.wp=randomNodePoint(v.x,v.y,900,1700); carGoal(v,A.wp.x,A.wp.y,235); } var d=dist(pl.x,pl.y,v.x,v.y); if(d>1400) A.lost+=dt; else A.lost=0; var hp=v.hp/v.P.hp; A.marks=[v]; A.tgt={x:v.x,y:v.y,n:'Vahap'}; A.bar={l:'Vahap\'ın arabası',v:(hp-0.42)/0.58,c:'#e67e22'}; A.bar2=A.lost>0?{l:'Kaçıyor!',v:1-A.lost/8,c:'#74b9ff'}:null; if(A.lost>=8) return 'Vahap kaçtı.'; if(v.dead||stalled(v)) return 'win'; } }
  ],
  done:function(A,win){ if(win&&A.vc){ stallCar(A.vc); var c=ACT.pz_vahap||actor('pz_vahap',A.vc.x,A.vc.y); c.hidden=false; c.x=A.vc.x+24; c.y=A.vc.y+16; } },
  outro:function(A){ var c=ACT.pz_vahap; return says([['pz_vahap','Tamam! Tamam... Bitti. Vur istersen.',c?cm(c):null,'vurus',[2,0.3]],['sen','Neden Vahap?'],['pz_vahap','Yirmi yıl \"Vahap çay getir\", \"Vahap kapıyı tut\". Selim bana kendi mahallemi verecekti.'],['pz_vahap','Kızımın okul taksiti... borcum... Neyse. Ne fark eder.']]); },
  next:true },
 {t:'Seçim', giver:null, at:function(){ return pl; }, money:500, rep:null,
  intro:function(){ return [{title:'GÖLGE DEFTER',sub:'Bölüm 7 · Seçim',d:2.4,sting:'kalp'}]; },
  choose:true,
  ph:[
   {obj:'Kararını ver', start:function(A){ var c=ACT.pz_vahap; showDialog([['pz_vahap','Polise verirsen Selim beni içeride bulur. Dayı\'ya götürürsen... Dayı affetmez.'],['sen','Karar benim.',{opts:[{t:'Komiser Ferda\'ya teslim et (kanun)',fn:function(){ PZ.ch.vahap='polis'; }},{t:'Sedat Dayı\'ya götür (mahalle)',fn:function(){ PZ.ch.vahap='dayi'; }}]}]],function(){ A.chosen=true; }); },
    upd:function(A){ if(A.chosen) return 'next'; } },
   {obj:'', ck:true, comp:'pz_vahap', start:function(A){ var c=ACT.pz_vahap||actor('pz_vahap',pl.x+20,pl.y); A.car=ensureCar(A); A.pol=PZ.ch.vahap==='polis'; if(A.pol){ for(var i=0;i<2;i++){ var v=G.spawnCarAway?spawnCarAway('suv','#111',2,4):null; if(v){ v.keep=true; v.storyCar=true; v.hunter=true; v.ai.cruise=205; A.cars.push(v); } } toast('Selim\'in adamları Vahap\'ı kurtarmaya geliyor!',3); } else { crime(2); toast('Vahap bağırıyor, biri polisi aradı!',3); } },
    upd:function(A,dt){ var c=ACT.pz_vahap, D=A.pol?locs().emniyet:locs().kahve; comp(c,dt); A.cars.forEach(function(v){ if(v.hunter&&!v.dead&&A.pt%1.5<dt) carGoal(v,pl.x,pl.y,205); }); if(!c.inCar){ A.obj='Vahap\'ı arabaya al'; A.tgt=pl.veh?{x:c.x,y:c.y,n:'Vahap'}:{x:A.car.x,y:A.car.y,n:'Araba'}; return; } A.obj=A.pol?'Vahap\'ı Emniyet Müdürlüğü\'ne götür':'Vahap\'ı Sedat Dayı\'ya götür'; A.tgt={x:D.x,y:D.y,n:A.pol?'Emniyet':'Kahvehane Yıldız'}; if(dist(pl.x,pl.y,D.x,D.y)<110&&pl.veh&&hyp(pl.veh.vx,pl.veh.vy)<60) return 'win'; } }
  ],
  done:function(A,win){ if(!win) return; var c=ACT.pz_vahap; if(c){ c.inCar=false; c.hidden=true; } if(PZ.ch.vahap==='polis'){ var E=locs().emniyet; actor('pz_ferda',E.x,E.y); rep2('polis',10,'Vahap\'ı polise teslim ettin'); rep2('yeralti',-8,'Vahap\'ı polise teslim ettin'); heat=0; } else { rep2('yeralti',10,'Vahap\'ı Dayı\'ya götürdün'); rep2('polis',-6,'Vahap\'ı Dayı\'ya götürdün'); } },
  outro:function(){ if(PZ.ch.vahap==='polis') return says([['pz_ferda','Vahap Kaya. Selim\'in defterinde adı var mı, yakında öğreniriz.',cm(locs().emniyet)],['pz_ferda','Sedat Dayı bunu sevmeyecek. Ama doğrusu buydu. Kartım sende, lazım olursa.'],['ic','Dayı\'nın mesajı geldi: \"Kanun da bir mahalledir evlat. Ama orada kimse çay ikram etmez.\"']]);
    return says([['pz_sedat','Gel Vahap. Otur. Çayını iç. Son çayın gibi iç.',cm(locs().kahve),'huzun'],['pz_sedat','Sen git evlat. Bundan sonrası iki eski dost arasında.']]); },
  after:function(){ if(PZ.ch.vahap==='dayi') later(9,function(){ G.pismanlik('Vahap\'ı bir daha gören olmadı. Kızı her akşam okul çıkışı babasını bekliyor, kapının önünde.',{rep:['mahalle',-4],key:'vahap'}); }); } },
 {t:'Sarrafın Kasası', giver:'pz_rustem', at:function(){ return locs().rustem; }, money:900, rep:['esnaf',6],
  intro:function(){ var R=locs().rustem; return intro(8,'Sarrafın Kasası',[['pz_rustem','Kasa! Kasamı boşalttılar! Tilki Necmi, kırmızı arabayla limana gidiyor!',cm(R)],['pz_rustem','Dayı\'nın listesinin aslı oradaydı. Selim\'e ulaşırsa bu şehirde dürüst esnaf kalmaz.'],['sen','Yetişirim.'],['pz_rustem','Ondan önce varmalısın! Teknesi iskelede.',null,'gerilim']]); },
  ph:[
   {obj:'Tilki\'den önce Eski İskele\'ye var', hint:'Kestirme: GPS rotası. Ya da arabasına çarpıp durdur.', ck:true,
    start:function(A){ var R=locs().rustem, I=locs().iskele; ensureCar(A,'spor'); var v=spawnCarNear('spor','#c62828',R.x,R.y,1,2); if(!v){ var p=randomNodePoint(R.x,R.y,200,450); v=makeVeh('spor',p.x,p.y,0,'#c62828'); v.driver='npc'; reAttachAI(v); } v.keep=true; v.storyCar=true; v.stuckMax=2.2; A.cars.push(v); A.tv=v; carGoal(v,I.x,I.y,215); A.d0=Math.max(1,dist(v.x,v.y,I.x,I.y)); A.p0=Math.max(1,dist(pl.x,pl.y,I.x,I.y)); G.sting('vurus'); },
    upd:function(A,dt){ var v=A.tv, I=locs().iskele; if(A.pt%6<dt&&!v.dead) carGoal(v,I.x,I.y,215); var dt2=dist(v.x,v.y,I.x,I.y), dp=dist(pl.x,pl.y,I.x,I.y); A.tgt={x:I.x,y:I.y,n:'Eski İskele'}; A.marks=[v]; A.bar={l:'Sen',v:1-dp/A.p0,c:'#2ecc71'}; A.bar2={l:'Tilki',v:1-dt2/A.d0,c:'#e74c3c'};
      if(v.dead||stalled(v)){ A.stopped=true; return 'next'; } if(dp<140) return 'next'; if(dt2<150) return 'Tilki defteri tekneye yükledi.'; } },
   {obj:'İskelede Tilki ve adamlarını indir', hint:'Silahlı olanları önce indir.', ck:true,
    start:function(A){ var I=locs().iskele; if(A.tv&&!A.tv.dead){ stallCar(A.tv); } A.g=[]; var t=goon(I.x+30,I.y-40,true,{hp:80}); t.name='Tilki Necmi'; t.col='#bf360c'; t.style='bald'; t.hair='#8d4a1f'; A.g.push(t); A.ents.push(t); for(var i=0;i<3;i++){ var s=nearSpot(I.x,I.y,50,190); var p=goon(s.x,s.y,i===0); A.g.push(p); A.ents.push(p); } say(t,A.stopped?'Arabamı mahvettin! Ödeyeceksin!':'Çocuk! Defter benim!',3); },
    upd:function(A){ var left=A.g.filter(alive); A.marks=left; A.tgt=left[0]||null; A.obj='İskelede Tilki ve adamlarını indir: '+left.length; if(!left.length) return 'win'; } }
  ],
  outro:function(){ return says([['ic','Islak bir deri kapak. İçinde yüzlerce isim. Muhtarlar, müteahhitler, iki komiser... ve Sedat Dayı.',null,'gerilim'],['ic','Dayı\'nın adı da var. Hem de ilk sayfada.']]); } },
 {t:'Gölge Defter', giver:'pz_sedat', at:function(){ return locs().kahve; }, money:2000, rep:['mahalle',10], final:true,
  intro:function(){ var K=locs().kahve; return intro(9,'Gölge Defter',[['pz_sedat','Defter sende. Biliyorum, okudun. Adım ilk sayfada.',cm(K)],['pz_sedat','Gençken ben de yazdım o deftere. Sonra yazmayı bıraktım; silmeyi beceremedim.'],['pz_sedat','Selim Eski İskele\'de bekliyor. Defteri istiyor. Beni de.'],['sen','Birlikte gidiyoruz.'],['pz_sedat','Öyleyse sür evlat. Bu sefer kimse çay ısmarlamayacak.',null,'ney']]); },
  ph:[
   {obj:'Dayı\'yla Eski İskele\'ye git', hint:'Dayı\'yı arabaya al, sahile in.', comp:'pz_sedat', start:function(A){ var K=locs().kahve; var c=ACT.pz_sedat||actor('pz_sedat',K.x,K.y); c.hidden=false; A.car=ensureCar(A); },
    upd:function(A,dt){ var c=ACT.pz_sedat, I=locs().iskele; comp(c,dt); if(!c.inCar){ A.obj='Dayı\'yı arabaya al'; A.tgt=pl.veh?{x:c.x,y:c.y,n:'Sedat Dayı'}:{x:A.car.x,y:A.car.y,n:'Araba'}; return; } A.obj='Dayı\'yla Eski İskele\'ye git'; A.tgt={x:I.x,y:I.y,n:'Eski İskele'}; if(dist(pl.x,pl.y,I.x,I.y)<200) return 'next'; } },
   {obj:'Hesaplaşma', ck:true, start:function(A){ var I=locs().iskele, c=ACT.pz_sedat; if(pl.veh){ exitVehicle(true); } c.inCar=false; c.hidden=false; c.x=pl.x+22; c.y=pl.y+10; var S=actor('pz_selim',I.x,I.y-10); S.a=PI/2; A.g=[]; for(var i=0;i<5;i++){ var ang=-PI/2+(i-2)*0.5; var p=goon(I.x+cos(ang+PI)*70+(i-2)*30,I.y+40+Math.abs(i-2)*10,i<3,{idle:true}); A.g.push(p); A.ents.push(p); }
      G.sahne(says([['pz_selim','Sedat. Yaşlandın. Yanındaki de kim, torunun mu?',cm(S),'gerilim'],['pz_sedat','Defter burada Selim. Ama sana değil.'],['pz_selim','Herkesin bir fiyatı var. Senin fiyatın da o defterde yazıyor.'],['sen','Benimki yazmıyor.',null,null,[1.5,0.4]]]),function(){ A.qte={t:0,ok:null}; },{}); },
    upd:function(A,dt){ var Q=A.qte; if(!Q) return; Q.t+=dt/(G.timeScale||1); A.obj='Vur\'a bas: halka YEŞİL olunca!'; if(Q.ok!==null){ Q.after=(Q.after||0)+dt/(G.timeScale||1); if(Q.after>1.4) return 'next'; } else if(Q.t>3.4){ Q.ok=false; pl.hp=Math.max(10,pl.hp-35); G.sting('vurus'); toast('Selim daha hızlıydı! Yaralandın.',2.4); } } },
   {obj:'Selim\'in adamlarını indir', hint:'Dayı arkanda. Siper al, birer birer.', ck:true, comp:'pz_sedat', start:function(A){ var S=ACT.pz_selim; if(A.qte&&A.qte.ok){ if(S) S.hidden=true; } else if(S){ S.hidden=true; } if(!A.g||!A.g.some(alive)){ A.g=[]; var I=locs().iskele; for(var i=0;i<5;i++){ var s=nearSpot(I.x,I.y,50,190); var p=goon(s.x,s.y,i<3); A.g.push(p); A.ents.push(p); } } A.g.forEach(function(p){ p.role='attack'; }); },
    upd:function(A,dt){ var left=A.g.filter(alive); A.marks=left; A.tgt=left[0]||null; A.obj='Selim\'in adamlarını indir: '+left.length; if(!left.length) return 'next'; } },
   {obj:'Defterin kaderi', start:function(A){ G.sahne(says([['pz_sedat','Bitti evlat. Selim kaçtı ama adamları dağıldı. Defter senin elinde.',cm(locs().iskele),'ney'],['pz_sedat','Yakarsan benim adım da yanar. Saklarsan bu şehir senin avucunda.']]),function(){ showDialog([['sen','Defter...',{opts:[{t:'🔥 Yak — herkesin günahı denize',fn:function(){ PZ.ch.defter='yak'; }},{t:'🗝️ Sakla — güç bende kalsın',fn:function(){ PZ.ch.defter='sakla'; }}]}]],function(){ A.chosen=true; }); },{}); },
    upd:function(A){ if(A.chosen) return 'win'; } }
  ],
  outro:function(){ var yak=PZ.ch.defter==='yak'; var I=locs().iskele; var s=[{fade:0,d:0.1}];
    if(yak) s=s.concat([{title:'',d:0.1,fn:function(){ for(var i=0;i<40;i++) addPart(pl.x+rnd(-8,8),pl.y+rnd(-8,8),rnd(-30,30),rnd(-90,-20),1.4,rnd(2,5),pick(['#ffb74d','#ff7043','#ffe082']),0); G.sting('zafer'); }},{say:['Sedat Dayı','Hafifledim evlat. Kırk yıllık yük, iki dakikada kül.','#ffcc80'],cam:cm(I)},{say:['İç ses','Kâğıt yanar. İsimler bir süre daha kokar. Ama yeni defter açılmadı; şimdilik.','#b0bec5']}]);
    else s=s.concat([{say:['Sedat Dayı','Demek sen de yazacaksın. Allah yardımcın olsun evlat; ben yapamadım.','#ffcc80'],cam:cm(I),sting:'huzun'}]);
    s=s.concat([{fade:1,d:1.2},{title:'GÖLGE DEFTER',sub:'Son',d:3,fade:1},{say:['Yeditepe Gazetesi',yak?'\"Eski İskele\'de esrarengiz yangın: rüşvet ağı belgeleri kül oldu\"':'\"Kara Selim şehri terk etti; yerini kimin alacağı merak konusu\"','#ecf0f1'],d:3.4},{say:['Sedat Dayı',PZ.ch.vahap==='polis'?'Vahap mahkemede her şeyi anlatmış. Belki de doğrusu buydu.':'Vahap\'ın kızına okul taksiti gönderdim. Kimden geldiğini bilmesin.','#ffcc80'],d:3.4},{fade:0,d:1}]); return s; },
  after:function(){ if(PZ.ch.defter==='sakla') later(6,function(){ G.pismanlik('Defter cebinde ağırlaşıyor. Bu şehirde artık herkes sana gülümsüyor; kimse gözlerini görmüyor.',{rep:['mahalle',-6],key:'defter'}); }); } }
];
// ---------- ayak yolu (kaldırım düğümleri) ----------
function footPath(x,y,n){ var i=clamp(Math.round((x/T-1.5)/BP),0,13), j=clamp(Math.round((y/T-1.5)/BP),0,12), out=[], o=T*2.1, dirs=[[1,0],[-1,0],[0,1],[0,-1]], last=-1; var sx=x<nodeX(i)?-1:1, sy=y<nodeY(j)?-1:1;
  for(var k=0;k<n;k++){ var opts=[]; for(var d=0;d<4;d++){ if((d^1)===last) continue; var ni=i+dirs[d][0], nj=j+dirs[d][1]; if(ni<0||ni>13||nj<0||nj>12) continue; var px=nodeX(ni)+sx*o, py=nodeY(nj)+sy*o, t=tget(floor(px/T),floor(py/T)); if(t===SIDE||t===PLAZA||t===PARK) opts.push([d,ni,nj,px,py]); } if(!opts.length) break; var c=pick(opts); last=c[0]; i=c[1]; j=c[2]; out.push({x:c[3],y:c[4]}); }
  if(!out.length) out.push(randomSidewalkPoint(x,y,300,500)||{x:x+300,y:y}); return out; }
// ---------- çalıştırıcı ----------
function avail(){ if(PZ.done||PZ.active) return null; if(G.story&&!story.done&&story.stage<1) return null; var M=CH[PZ.stage]; return M; }
function giverActor(){ var M=avail(); if(!M||!M.giver) return null; var p=M.at(); var a=ACT[M.giver]; if(!a||a.hidden){ a=actor(M.giver,p.x,p.y); } return a; }
function start(i,retry){ var M=CH[i]; if(!M||PZ.active) return; var A={def:M,idx:i,pz:1,obj:'',tgt:null,t:0,ph:0,ents:[],cars:[],lp:time,best:1e9}; PZ.fail=null;
  var go=function(){ PZ.active=A; beginPhase(A,0); toast('GÖLGE DEFTER · Bölüm '+(i+1)+': '+M.t,2.6); };
  if(retry) go(); else G.sahne(M.intro(),go); }
function beginPhase(A,i,isRetry){ var P=A.def.ph[i]; PZ.log=PZ.log||[]; PZ.log.push((A.idx+1)+'.'+i+(isRetry?'R':'')+'@'+Math.round(time)); A.ph=i; A.P=P; A.pt=0; A.bar=A.bar2=null; A.marks=null; A.obj=P.obj; A.lp=time; A.best=1e9; A.hintShown=false;
  if(P.ck!==false||i===0) A.ck={i:i,x:pl.x,y:pl.y,car:pl.veh?pl.veh.type:null,comp:P.comp&&ACT[P.comp]&&ACT[P.comp].inCar}; try{ P.start&&P.start(A); }catch(e){ console.warn('pusu start',e); } }
function cleanup(A,keepWorld){ A.ents.forEach(function(p){ if(peds.indexOf(p)>=0&&p.state!=='dead'){ if(!onScreen(p.x,p.y,40)){ var k=peds.indexOf(p); peds.splice(k,1); } else relPed(p); } }); A.ents=[]; A.cars.forEach(function(v){ if(v===pl.veh){ v.keep=false; v.storyCar=false; return; } if(!onScreen(v.x,v.y,60)&&!v.owned){ var k=vehicles.indexOf(v); if(k>=0) vehicles.splice(k,1); } else relV(v); }); A.cars=[]; }
function finish(A,win,why){ var M=A.def; PZ.active=null; PZ.log=PZ.log||[]; PZ.log.push((A.idx+1)+(win?' WIN':' FAIL:'+why)+'@'+Math.round(time));
  if(!win){ PZ.fail={A:A,why:why,t:0}; G.sting('huzun'); G.slowmo(1.2,0.4); return; }
  try{ M.done&&M.done(A,true); }catch(e){ console.warn(e); } cleanup(A);
  var steps=M.outro?M.outro(A):[]; G.sahne(steps.concat([{fn:function(){},d:0.1}]),function(){ addMoney(M.money,pl.x,pl.y-20); if(M.rep&&G.rep2) rep2(M.rep[0],M.rep[1],'Gölge Defter: '+M.t); if(G.gainXP) gainXP(150+M.money/5); PZ.stage=A.idx+1; if(M.final) PZ.done=true; save();
    if(G.defterYaz) defterYaz('Gölge Defter','Bölüm '+(A.idx+1)+' · '+M.t+' — tamam.'+(PZ.ch.vahap&&A.idx===6?' Vahap: '+(PZ.ch.vahap==='polis'?'polise teslim':'Dayı\'ya götürüldü')+'.':'')+(PZ.ch.defter&&M.final?' Defter: '+(PZ.ch.defter==='yak'?'yakıldı':'saklandı')+'.':''),'pz'+A.idx);
    if(G.olayYaz) olayYaz('pusu','Gölge Defter: '+M.t,{big:A.idx>=5});
    if(G.civilPost&&A.idx===1) civilPost('@yeditepe_gazetesi','Eski İskele yolunda silahlı saldırı! Yaralı yaşlı adam hastaneye kaldırıldı. Tanıklar \"genç bir sürücü kurşunların arasından geçti\" diyor.');
    if(G.civilPost&&M.final) civilPost('@yeditepe_gazetesi',PZ.ch.defter==='yak'?'Eski İskele\'de şafak vakti yangın. Kül olan belgelerin \"gölge defter\" olduğu konuşuluyor.':'Kara Selim şehri terk etti. Kulislerde yeni bir ismin konuşulduğu iddia ediliyor.');
    G.storyWin=window.storyWin={M:{title:'Gölge Defter · '+M.t,reward:M.money,rep:M.rep?M.rep[1]:0,area:M.rep?{esnaf:'Esnaf',yeralti:'Yeraltı',polis:'Polis',mahalle:'Mahalle'}[M.rep[0]]:'',unlock:CH[A.idx+1]?'Sıradaki: '+CH[A.idx+1].t:'Zincir tamamlandı'},t:0,bonus:0};
    try{ M.after&&M.after(); }catch(e){} if(M.next&&CH[A.idx+1]) later(0.6,function(){ start(A.idx+1); }); }); }
function retry(){ var F=PZ.fail; if(!F) return; var A=F.A; PZ.fail=null; cleanup(A); if(pl.dead>0) return; var ck=A.ck||{i:0,x:pl.x,y:pl.y};
  G.__qr={t:0}; if(pl.veh) exitVehicle(true); pl.x=ck.x; pl.y=ck.y; pl.hp=Math.max(pl.hp,100); heat=0; cam.x=pl.x; cam.y=pl.y;
  if(ck.car){ var v=carAt(ck.car,{x:pl.x,y:pl.y},'#455a64'); v.owned=true; A.cars.push(v); enterVehicle(v); if(ck.comp&&ACT[A.def.ph[ck.i].comp]){ var c=ACT[A.def.ph[ck.i].comp]; c.inCar=true; c.veh=v; c.hidden=true; } }
  A.ents=[]; A.cars=A.cars||[]; PZ.active=A; beginPhase(A,ck.i,true); toast('↻ Kontrol noktası: '+(A.P.obj||A.def.t),2); }
function abandon(){ var F=PZ.fail; if(!F) return; PZ.fail=null; cleanup(F.A); for(var k in ACT){ if(k!=='pz_sedat'&&k!=='pz_rustem'&&k!=='pz_nazli') drop(k); } toast('Gölge Defter bekliyor. Verenin yanına dön.',2.5); }
// güncelleme
var LATER=[]; function later(t,fn){ LATER.push({t:t,fn:fn}); }
updHooks.push(function(dt){ for(var i=LATER.length-1;i>=0;i--){ if(dlg||(G.sahneOn&&sahneOn())) continue; LATER[i].t-=dt; if(LATER[i].t<=0){ var f=LATER[i].fn; LATER.splice(i,1); try{ f(); }catch(e){ console.warn(e); } } } });
updHooks.push(function(dt){ if(!started) return; var A=PZ.active;
  if(PZ.fail){ PZ.fail.t+=dt; }
  // görev verenler dünyada dursun
  if(!A){ var M=avail(); if(M&&M.giver){ var p=M.at(), a=ACT[M.giver]; if(!a||(a.hidden&&!a.inCar)){ a=actor(M.giver,p.x,p.y); } if(!a.inCar&&dist(a.x,a.y,p.x,p.y)>20&&dist(a.x,a.y,pl.x,pl.y)>500){ a.x=p.x; a.y=p.y; } } }
  if(!A||dlg) return; if(pl.dead>0){ cleanupDeath(A); return; }
  A.t+=dt; A.pt+=dt; var r=null; try{ r=A.P.upd(A,dt); }catch(e){ console.warn('pusu upd',e); }
  if(r==='next'){ if(A.ph+1<A.def.ph.length) beginPhase(A,A.ph+1); else finish(A,true); }
  else if(r==='win') finish(A,true); else if(typeof r==='string') { finish(A,false,r); } });
function cleanupDeath(A){ PZ.active=null; PZ.fail={A:A,why:'Yaralandın; hastanede gözünü açtın.',t:0}; }
// görev vereni etkileşim
interactProviders.push(function(){ if(PZ.active||PZ.fail||pl.veh||(G.curM&&curM())) return null; var M=avail(); if(!M||!M.giver) return null; var a=ACT[M.giver]; if(!a||a.hidden||dist(pl.x,pl.y,a.x,a.y)>70) return null; return {label:'Gölge Defter · '+M.t,pri:6,x:a.x,y:a.y,fn:function(){ start(PZ.stage); }}; });
// curM entegrasyonu (hedef çubuğu, GPS, mini harita, ipucu)
G.onBoot.push(function(){ var c0=G.curM; G.curM=function(){ return (c0&&c0())||PZ.active; };
  var sg=G.storyGiver; G.pzGiverMark=function(){ var M=avail(); return M&&M.giver?ACT[M.giver]:null; }; });
mmHooks.push(function(P,dot,mx0,my0,ms){ var a=G.pzGiverMark&&pzGiverMark(); if(a&&!PZ.active&&!(G.story&&story.active)){ var q=P(a.x,a.y), qx=clamp(q[0],mx0+6,mx0+ms-6), qy=clamp(q[1],my0+6,my0+ms-6); ctx.fillStyle=floor(time*2)%2?'#ff5252':'#b71c1c'; ctx.beginPath(); ctx.arc(qx,qy,5,0,TAU); ctx.fill(); ctx.strokeStyle='#000'; ctx.lineWidth=1.5; ctx.stroke(); ctx.fillStyle='#fff'; ctx.font='bold 8px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('!',qx,qy+0.5); }
  var A=PZ.active; if(A&&A.marks) A.marks.forEach(function(v){ if(v&&!v.dead) dot(v.x,v.y,3.2,'#e74c3c'); }); });
// baş üstü işaretleri (piksel)
updHooks.push(function(){ var m=G.pxActorMarks; if(!m) return; m.length=0; var a=G.pzGiverMark&&pzGiverMark(); if(a&&!PZ.active) m.push({o:a,ch:'!',col:'#ff5252'}); var A=PZ.active; if(A&&A.marks) A.marks.forEach(function(p){ if(p&&!p.dead&&p.state!=='dead'&&!p.L) m.push({o:p,ch:'▼',col:'#e74c3c'}); }); });
// ---------- başarısızlık kartı + 2 sn hızlı tekrar ----------
function failR(){ var w=Math.min(W-40-insL-insR,440), h=126, x=W/2-w/2, y=Math.round(H*0.24); return {x:x,y:y,w:w,h:h,re:{x:x+14,y:y+h-50,w:w*0.6-20,h:38},no:{x:x+w*0.6+2,y:y+h-50,w:w*0.4-16,h:38}}; }
hudHooks.push(function(){ var F=PZ.fail; if(F&&pl.dead<=0&&!dlg&&!(G.sahneOn&&sahneOn())){ var R=failR(), FAM="'Pixelify Sans',system-ui,sans-serif"; ctx.save(); if(G.PX&&PX.panel) PX.panel(R.x,R.y,R.w,R.h,'rgba(30,10,14,.94)','#e74c3c'); else { ctx.fillStyle='rgba(30,10,14,.94)'; ctx.fillRect(R.x,R.y,R.w,R.h); }
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#ff8a80'; ctx.font='bold 15px '+FAM; ctx.fillText('BAŞARISIZ · '+F.A.def.t,W/2,R.y+20); ctx.fillStyle='#f3e6c8'; ctx.font='13px '+FAM; ctx.fillText(F.why,W/2,R.y+44); ctx.fillStyle='#b0bec5'; ctx.font='11px '+FAM; ctx.fillText('Kontrol noktası: '+(F.A.def.ph[(F.A.ck||{i:0}).i].obj||'başlangıç'),W/2,R.y+62);
  G.cineBtn(R.re,'↻ Kontrol noktasından (R)','#e74c3c'); G.cineBtn(R.no,'Bırak','#78909c'); ctx.restore(); }
  var Q=G.__qr; if(Q){ Q.t+=1/60; var a=1-Q.t/0.6; if(a<=0) G.__qr=null; else { ctx.fillStyle='rgba(0,0,0,'+a+')'; ctx.fillRect(0,0,W,H); } }
  var A=PZ.active; if(A&&A.qte&&A.qte.ok===null){ drawQTE(A.qte); } });
uiTaps.unshift(function(x,y){ var F=PZ.fail; if(F&&pl.dead<=0&&!dlg){ var R=failR(); if(G.cineIn(x,y,R.re)){ retry(); return true; } if(G.cineIn(x,y,R.no)){ abandon(); return true; } } var A=PZ.active; if(A&&A.qte&&A.qte.ok===null){ qteHit(A.qte); return true; } return false; });
addEventListener('keydown',function(e){ if(PZ.fail&&pl.dead<=0&&!dlg&&(e.key==='r'||e.key==='R')){ retry(); } var A=PZ.active; if(A&&A.qte&&A.qte.ok===null&&(e.key===' '||e.key==='f'||e.key==='F'||e.key==='Enter')){ e.preventDefault(); qteHit(A.qte); } });
// ölüm sonrası: hastanede kart görünür, tek dokunuşla kontrol noktası
// ---------- QTE (hesaplaşma) ----------
function qteGreen(Q){ return Q.t>1.6&&Q.t<2.5; }
function qteHit(Q){ if(Q.ok!==null) return; if(qteGreen(Q)){ Q.ok=true; G.slowmo(2.2,0.25); G.sting('vurus'); var S=ACT.pz_selim; if(S){ for(var i=0;i<14;i++) addPart(S.x,S.y,rnd(-60,60),rnd(-80,0),0.8,rnd(2,4),'#b71c1c',0); aSay(S,'Hıh... Sedat... yaşlı kurt...',2.5); } toast('Selim yere düştü! Adamları saldırıyor!',2.6); } else { Q.ok=false; pl.hp=Math.max(10,pl.hp-35); G.sting('vurus'); toast('Erken davrandın! Selim kaçtı, adamları ateş açtı.',2.6); } }
function drawQTE(Q){ var cx=W/2, cy=H*0.42, r=60-Math.min(1,Q.t/2.5)*36, g=qteGreen(Q); ctx.save(); ctx.lineWidth=6; ctx.strokeStyle='#1b1424'; ctx.beginPath(); ctx.arc(cx,cy,26,0,TAU); ctx.stroke(); ctx.strokeStyle=g?'#2ecc71':'#e74c3c'; ctx.beginPath(); ctx.arc(cx,cy,r,0,TAU); ctx.stroke(); ctx.lineWidth=2; ctx.strokeStyle='#f3e6c8'; ctx.beginPath(); ctx.arc(cx,cy,26,0,TAU); ctx.stroke();
  ctx.font="bold 14px 'Pixelify Sans',system-ui"; ctx.textAlign='center'; ctx.fillStyle=g?'#7CFC7C':'#f3e6c8'; ctx.fillText(g?'ŞİMDİ!':'Bekle…',cx,cy+r+22); ctx.restore(); }
// ---------- akıllı ipucu (2 dk ilerleme yoksa) — tüm görev türleri ----------
var HINT={a:null,show:0,txt:''};
updHooks.push(function(dt){ var A=G.curM?curM():null; if(!A||dlg||(G.sahneOn&&sahneOn())){ HINT.show=0; return; } if(HINT.a!==A){ HINT.a=A; A.lp=A.lp||time; A.best=1e9; A._lastObj=A.obj; }
  if(A._lastObj!==A.obj){ A._lastObj=A.obj; A.lp=time; A.best=1e9; } if(A.tgt){ var d=dist(pl.x,pl.y,A.tgt.x,A.tgt.y); if(d<A.best-140){ A.best=d; A.lp=time; } }
  if(time-(A.lp||time)>120){ if(!A.hintShown){ A.hintShown=true; HINT.show=7; HINT.txt=(A.P&&A.P.hint)||(A.def&&A.def.short)||'Sarı ok ve GPS rotası hedefi gösteriyor.'; if(G.sting) G.sting('ney'); } } else A.hintShown=false;
  if(HINT.show>0) HINT.show-=dt; });
G.pzHintOn=function(){ var A=G.curM?curM():null; return !!(A&&A.hintShown); };
if(G.PX){ PX.labelHooks=PX.labelHooks||[]; PX.labelHooks.push(function(){ var A=G.curM?curM():null; if(!A||!A.hintShown||!G.GPS||!GPS.path) return; var P=GPS.path, s=Math.max(2,Math.round((PX.K||3)*0.6)), ph=(G.time||0)*2; var acc=0;
  for(var i=0;i+1<P.length&&i<10;i++){ var a=P[i], b=P[i+1], L2=dist(a[0],a[1],b[0],b[1]); for(var u=(40-((acc+ph*60)%40));u<L2;u+=40){ var x=a[0]+(b[0]-a[0])*u/L2, y=a[1]+(b[1]-a[1])*u/L2; if(!onScreen(x,y,10)) continue; var p=w2s(x,y), q=w2s(x+(b[0]-a[0])/L2*10,y+(b[1]-a[1])/L2*10), ang=atan2(q[1]-p[1],q[0]-p[0]); ctx.save(); ctx.translate(Math.round(p[0]),Math.round(p[1])); ctx.rotate(ang); ctx.fillStyle='#1b1424'; ctx.fillRect(-3*s,-3*s,6*s,6*s); ctx.fillStyle='#ffd23f'; ctx.fillRect(-2*s,-2*s,2*s,4*s); ctx.fillRect(0,-1*s,2*s,2*s); ctx.restore(); } acc+=L2; } }); }
hudHooks.push(function(){ if(HINT.show<=0) return; var a=Math.min(1,HINT.show,(7-HINT.show)*3), FAM="'Pixelify Sans',system-ui,sans-serif"; ctx.save(); ctx.globalAlpha=a; var w=isPortraitUI()?Math.min(W-30,560):Math.min(W-420,560), x=W/2-w/2, y=isPortraitUI()?H-300:H-112; if(G.PX&&PX.panel) PX.panel(x,y,w,44,'rgba(14,20,34,.92)','#ffd23f'); else { ctx.fillStyle='rgba(14,20,34,.92)'; ctx.fillRect(x,y,w,44); }
  ctx.fillStyle='#ffd23f'; ctx.font='bold 12px '+FAM; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('💡 İPUCU',x+12,y+13); ctx.fillStyle='#f3e6c8'; ctx.font='12px '+FAM; var L2=cineWrap(HINT.txt,w-24,'12px '+FAM); ctx.fillText(L2[0]||'',x+12,y+30); ctx.restore(); });
// ---------- pişmanlık anı ----------
var REG=null; var SATOK=(function(){ try{ var c=document.createElement('canvas'); c.width=c.height=2; var g=c.getContext('2d'); g.fillStyle='#ff0000'; g.fillRect(0,0,2,2); g.globalCompositeOperation='saturation'; g.fillStyle='#808080'; g.fillRect(0,0,2,2); var d=g.getImageData(0,0,1,1).data; return d[3]>200&&Math.abs(d[0]-d[1])<40&&d[0]>20; }catch(e){ return false; } })();
G.pismanlik=function(text,o){ o=o||{}; if(o.key){ if(PZ.seen['reg_'+o.key]) return; PZ.seen['reg_'+o.key]=1; save(); } REG={t:0,d:o.d||7,text:text}; G.slowmo(2.6,0.3); G.sting('huzun'); if(o.rep&&G.rep2) rep2(o.rep[0],o.rep[1],'Pişmanlık: '+text.slice(0,40)); if(G.defterYaz) defterYaz('Pişmanlık',text); if(G.olayYaz) olayYaz('pisman',text); };
G.cineAdd({on:function(){ return !!REG; }, hud:function(){ var k=REG.t, a=Math.min(1,k*1.5,(REG.d-k)*1.5); ctx.save(); if(SATOK){ ctx.globalCompositeOperation='saturation'; ctx.fillStyle='rgba(128,128,128,'+Math.max(0,a)+')'; ctx.fillRect(0,0,W,H); ctx.globalCompositeOperation='source-over'; } else { ctx.fillStyle='rgba(70,74,84,'+0.55*a+')'; ctx.fillRect(0,0,W,H); } ctx.fillStyle='rgba(10,12,20,'+0.28*a+')'; ctx.fillRect(0,0,W,H); ctx.restore(); G.letterbox(Math.max(0,a)); G.cineSub('İç ses',REG.text,'#b0bec5',Math.max(0,a)); },
  tap:function(){ if(REG&&REG.t>1.5) REG.t=Math.max(REG.t,REG.d-0.6); return true; } });
updHooks.push(function(dt){ if(REG){ REG.t+=dt/(G.timeScale||1); if(REG.t>=REG.d) REG=null; } });
// masum birini öldürmek (görev sırasında ya da 10 dk'da bir)
var lastReg=-1e9;
G.onBoot.push(function(){ var h0=G.hurtPed; G.hurtPed=function(p,dmg,sx,sy,byPlayer){ var was=p&&p.state!=='dead'; var r=h0.apply(this,arguments); try{ if(was&&byPlayer&&p.state==='dead'&&!p.gang&&!p.storyAI&&!p.cop&&p.faction!=='golge'&&!p.hostile){ var inM=!!(G.curM&&curM()); if(inM||time-lastReg>600){ lastReg=time; var nm=p.name||'Bir yoldan geçen'; G.pismanlik(pick([nm+' sadece eve ekmek götürüyordu. Poşetteki simitler kaldırıma saçıldı.',nm+'\'nin telefonu çalmaya devam ediyor. Ekranda \"Annem\" yazıyor.',nm+' bu sokağın kedilerine her sabah mama koyardı. Yarın sabah kimse koymayacak.']),{rep:['mahalle',-5],d:6}); } } }catch(e){} return r; }; });
// ---------- test/hata ayıklama ----------
G.__pusu={PZ:PZ,CH:CH,ACT:ACT,start:start,retry:retry,beginPhase:beginPhase,locs:locs,footPath:footPath,finish:finish,save:save,reset:function(){ PZ.stage=0; PZ.done=false; PZ.ch={}; PZ.seen={}; PZ.active=null; PZ.fail=null; save(); }};
})();

