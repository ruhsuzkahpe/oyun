/* Yeditepe Sokakları — görevsiz organik olaylar + 2 dakikalık fırsat olayları + haritasız gizem zinciri ("Kayıp Tapular").
   events.js EVENT_DEFS'e eklenir (aynı zamanlayıcı, HUD kenar işareti, etkileşim). Sonuçlar kalıcı: ORG hafızası (indirim, küs esnaf, borçlu taksici).
   Kayıt: localStorage 'yeditepe_org_v1'. */
(function(){ var G=window; var KEY='yeditepe_org_v1';
var ORG=G.ORG={disc:{},kus:{},taksi:0,giz:0,gizT:{},done:{}};
try{ var s0=JSON.parse(localStorage.getItem(KEY)||'null'); if(s0) for(var k in s0) ORG[k]=s0[k]; }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(ORG)); }catch(e){} }
var hyp=function(a,b){ return Math.sqrt(a*a+b*b); };
function near(o,r){ return o&&dist(pl.x,pl.y,o.x,o.y)<(r||44); }
function rep(c,v,why){ if(G.rep2) rep2(c,v,why); if(c==='mahalle'||!G.rep2){ } }
function mem(t,big){ if(G.olayYaz) olayYaz('org',t,{big:!!big}); }
function bldNear(x,y,minD,maxD){ var c=buildings.filter(function(b){ if(!b.name||b.place||b.kind==='fountain'||/Apt|Hastane|Emniyet|Okul|Cami|Stad|Belediye|Karakol|Lise|Şantiye/.test(b.name)) return false; var f=frontOf(b), d=dist(f.x,f.y,x,y); return d>=minD&&d<=maxD; }); if(!c.length) return null; var b=pick(c), f=frontOf(b); return {x:f.x,y:f.y,n:b.name}; }
function talk(lines,cb){ if(G.showDialog) showDialog(lines,cb); }
function ring(x,y,a,b){ for(var t=0;t<300;t++){ var an=Math.random()*6.2832, r=a+Math.random()*(b-a), px=x+Math.cos(an)*r, py=y+Math.sin(an)*r, tx=Math.floor(px/T), ty=Math.floor(py/T); if(tx<1||ty<1||tx>MW-2||ty>MH-2) continue; if(tget(tx,ty)===SIDE) return {x:(tx+.5)*T,y:(ty+.5)*T}; } return randomSidewalkPoint(x,y,a,b*2); }
function evNr(a,b){ return ring(pl.x,pl.y,a,b); }
var D=EVENT_DEFS; if(G.SC_DEF&&!SC_DEF.ic) SC_DEF.ic={n:'İç ses',col:'#546e7a',skin:'#cfd8dc',hair:'#90a4ae',style:'short',tc:'#b0bec5'};
function W(p){ return {n:p.name||'Yabancı',col:p.col||'#888',skin:p.skin||'#e0ac85',hair:p.hair||'#333',style:p.style==='long'?'long':p.style==='bald'?'bald':'short',tc:'#ffd166'}; }
// ---------- 1) taksici seni çağırır: unutulan çanta sahibine ----------
D.taksici={w:0.9,ok:function(h){ return h>=7&&h<24; },start:function(E){ var pt=evNr(170,400); if(!pt) return false; var ln=G.sqLane?sqLane(pt):{x:pt.x+T,y:pt.y,a:0}; var tv=makeVeh('taksi',ln.x,ln.y,ln.a,'#f1c40f'); tv.driver=null; tv.keep=true; tv.locked=true; E.tv=tv;
    var p=evPed(pt.x,pt.y,{col:'#f1c40f',pants:'#333',style:'kasket',name:'Taksici '+pick(['Hamdi','Rıfat','Selo','Cengiz'])}); E.p=p; E.name='Taksici el sallıyor'; E.T=110; E.ph=0; return true; },
  upd:function(E,dt){ var p=E.p; if(!alive(p)) return false; E.T-=dt;
    if(E.ph===0){ if(Math.random()<dt*0.4) say(p,pick(['Abi! Abi bakar mısın!','Delikanlı, bir dakika!','Hişt! Sana diyorum!']),2.2); return E.T>0; }
    if(E.ph===1){ var o=E.own; if(!alive(o)) return false; var oa=o.wa||(o.wa=rnd(0,TAU)); var nx=o.x+cos(oa)*38*dt, ny=o.y+sin(oa)*38*dt; if(freeR(nx,ny)){ o.x=nx; o.y=ny; o.a=oa; o.ph+=dt*8; } else o.wa=rnd(0,TAU); E.T2-=dt; if(near(o,40)&&!pl.veh){ E.ph=2; addMoney(E.rw,pl.x,pl.y-20); say(o,'Çantam! İçinde tez dosyam vardı! Allah razı olsun!',3); ORG.taksi++; save(); rep('ulasim',3,'Taksicinin unutulan çantasını sahibine yetiştirdin'); repChange(districtAt(pl.x,pl.y),3); mem('Taksicinin unutulan çantasını sahibine yetiştirdin.'); E.T=6; } else if(E.T2<=0){ toast('Çantanın sahibi kalabalıkta kayboldu.',2.5); mem('Taksicinin emanet çantasını sahibine yetiştiremedin.'); return false; } return true; }
    return E.T>0; },
  end:function(E){ evRelease(E.p); if(E.tv){ E.tv.keep=false; E.tv.locked=false; } if(E.own){ evRelease(E.own); } },
  marker:function(E){ return E.ph===1?E.own:E.ph===0?E.p:null; },
  act:function(E){ if(E.ph!==0||pl.veh||!near(E.p,46)) return null; return {label:'Taksiciyi dinle',pri:6,x:E.p.x,y:E.p.y,fn:function(){ var p=E.p;
    talk([[W(p),'Az önce bir öğrenci kız indi, bu çantayı unuttu! Ben durağı bırakamam, sıradayım.'],[W(p),'Şu tarafa yürüdü, mavi montlu. Yetiştirirsen hem sevap hem benden bir yolculuk bedava!'],['sen','Ver bakalım.']],function(){
      var pt=ring(pl.x,pl.y,260,480)||{x:pl.x+300,y:pl.y}; var o=evPed(pt.x,pt.y,{col:'#2e86de',style:'long',male:false,name:'Öğrenci Zeynep'}); E.own=o; E.ph=1; E.T2=75; E.rw=40+rndi(0,30); E.name='Çantayı sahibine yetiştir'; toast('Mavi montlu öğrenciyi bul (haritada yok, gözünle ara).',3); }); }}; } };
// ---------- 2) esnaf yardım ister: sıkışan kepenk / su basan dükkân ----------
D.esnafyardim={w:1,ok:function(h){ return h>=7&&h<22; },start:function(E){ var b=bldNear(pl.x,pl.y,150,460); if(!b) return false; var p=evPed(b.x,b.y,{col:pick(['#795548','#455a64','#8d6e63']),style:'short',name:'Esnaf '+pick(['Ziya','Kerim','Necati','Halit'])+' ('+b.n+')'}); E.p=p; E.b=b; E.k=pick(['kepenk','su','kasa']); E.name={kepenk:'Esnafın kepengi sıkıştı',su:'Dükkânı su bastı',kasa:'Esnaf ağır kasayı kaldıramıyor'}[E.k]; E.T=120; E.prog=0; E.help=false; return true; },
  upd:function(E,dt){ var p=E.p; if(!alive(p)) return false; E.T-=dt; if(!E.help&&Math.random()<dt*0.35) say(p,{kepenk:'Bu kepenk de hep bugün mü sıkışır?!',su:'Su basıyor! Birisi yardım etsin!',kasa:'Ah belim... şu kasa...'}[E.k],2.4); if(E.help&&E.prog>0) E.prog=Math.max(0,E.prog-dt*6);
    if(E.done){ E.T=Math.min(E.T,4); } return E.T>0; },
  end:function(E){ evRelease(E.p); },
  marker:function(E){ return E.done?null:E.p; },
  act:function(E){ if(E.done||pl.veh||!near(E.p,46)) return null; return {label:(E.prog>0?'Devam et ('+Math.round(E.prog)+'%)':{kepenk:'Kepengi zorla',su:'Suyu boşalt',kasa:'Kasayı kaldır'}[E.k]),pri:6,x:E.p.x,y:E.p.y,fn:function(){ E.help=true; E.prog+=19+rnd(0,6); sfx('punch'); if(G.cam) cam.shake=2;
    if(E.prog>=100){ E.done=true; var nm=E.b.n; ORG.disc[nm]=1; save(); say(E.p,'Sen olmasan ne yapardım! Bu dükkân sana ömür boyu indirimli!',3.2); addMoney(15,pl.x,pl.y-20); rep('esnaf',4,nm+' esnafına yardım ettin'); repChange(districtAt(pl.x,pl.y),2); if(G.defterYaz) defterYaz('İyilik',nm+': kepenk/su derdinde yardım ettim. Ömür boyu %15 indirim sözü.','disc_'+nm); mem(nm+' esnafına yardım ettin; ömür boyu indirim kazandın.'); } }}; } };
// ---------- 3) karıştırılma: biri seni başkası sanır ----------
var NAMES=['Murat','Serkan','Tolga','Emre','Barış'];
D.karistir={w:0.8,ok:function(h){ return h>=9&&h<23.5; },start:function(E){ if(pl.veh) return false; var pt=ring(pl.x,pl.y,140,260); if(!pt) return false; var p=evPed(pt.x,pt.y,{col:pick(['#6d4c41','#37474f','#558b2f']),style:pick(['bald','kasket','short']),name:'?'}); var sb=bldNear(pt.x,pt.y,0,520); E.shop=sb&&sb.name; p.name=(E.shop?E.shop+' — ':'Komşu ')+pick(['Rıza','Adem','Fikret','Hayri']); E.p=p; E.nm=pick(NAMES); E.name='Biri seni tanıdı(!)'; E.T=60; E.ph=0; return true; },
  upd:function(E,dt){ var p=E.p; if(!alive(p)) return false; E.T-=dt; if(E.ph===0){ var a=atan2(pl.y-p.y,pl.x-p.x); p.a=a; p.x+=cos(a)*95*dt; p.y+=sin(a)*95*dt; p.ph+=dt*10; if(Math.random()<dt*0.6) say(p,E.nm.toUpperCase()+'! '+E.nm+' dur!',2); if(near(p,36)){ E.ph=1; p.state='talk'; p.talkT=999; E.T=40; startTalk(E); } } return E.T>0||!!G.dlg; },
  end:function(E){ evRelease(E.p); (E.fr||[]).forEach(function(q){ q.ev=false; }); } };
function startTalk(E){ var p=E.p, who=W(p), nm=E.nm;
  talk([[who,nm+'! Oğlum üç aydır neredesin? Borcunu unuttun mu?'],[who,'Annen her gün dükkâna gelip seni soruyor. Bir de o motor... o motoru ne yaptın?'],['sen','Ben...',{opts:[
    {t:'"Ben '+nm+' değilim." (gerçeği söyle)',next:[[who,'Değil misin? ... Hakikaten değilsin. Burnun farklı. Kusura bakma evlat, gözlük evde kaldı.'],[who,'Ama bak, '+nm+'\'ı görürsen söyle: '+(E.shop||'dükkân')+' seni bekliyor de!']],fn:function(){ repChange(districtAt(pl.x,pl.y),1); mem(nm+' sanıldın; gerçeği söyledin, adam utanıp özür diledi.'); }},
    {t:'Oyuna gel: "Kusura bakma abi, bu hafta öderim."',next:[[who,'Bu hafta! Hep bu hafta! Al şu ₺50\'yi de annene ilaç al bari, sonra konuşuruz.'],['ic','Başkasının borcunu üstlenip parasını aldın. Bu şehirde böyle şeyler unutulmaz.']],fn:function(){ addMoney(50,pl.x,pl.y-20); ORG.kus[E.shop||p.name]=1; save(); E.later=true; mem(nm+' sanıldın, oyuna geldin, ₺50 aldın. Gerçek '+nm+' bir gün öğrenecek.'); }},
    {t:'Kaç',next:[[who,'Kaçıyor! Tutun şunu! Ahmet, Cemil! '+nm+' kaçıyor!']],fn:function(){ E.fr=[]; for(var i=0;i<2;i++){ var s=ring(pl.x,pl.y,90,200); if(!s) continue; var q=makePed(s.x,s.y,false); q.state='fight'; q.aggro=12; q.fightT=8; q.tx=pl.x; q.ty=pl.y; say(q,'Dur bakalım '+nm+'!',2); E.fr.push(q); } if(G.crime) crime(0.5); mem(nm+' sanıldın, kaçtın; mahalleli peşine düştü.'); }}]}]],function(){ E.T=Math.min(E.T,3); }); }
// ---------- 4) büyüyen kavga ----------
D.buyukavga={w:0.8,ok:function(){ return true; },start:function(E){ var pt=evNr(200,420); if(!pt) return false; E.c={x:pt.x,y:pt.y}; E.g=[evPed(pt.x-12,pt.y,{col:'#c0392b',name:'Kırmızı formalı'}),evPed(pt.x+12,pt.y,{col:'#2980b9',name:'Mavi formalı'})]; E.lv=0; E.t=0; E.name='Tartışma büyüyor'; E.T=120; E.calm=0; return true; },
  upd:function(E,dt){ E.t+=dt; E.T-=dt; var al=E.g.filter(alive); if(!al.length) return false; al.forEach(function(p,i){ var a=atan2(E.c.y-p.y,E.c.x-p.x)+(i%2?1.2:-1.2); p.a=a+PI/2; if(Math.random()<dt*(0.25+E.lv*0.15)) say(p,pick(FIGHT_LINES),1.8); if(E.lv>=2&&Math.random()<dt*0.8){ p.punch=0.15; sfx('punch'); } });
    if(E.calm>=100){ if(!E.ok){ E.ok=true; al.forEach(function(p){ p.state='walk'; p.ev=false; say(p,pick(['Tamam abi, senin hatırına.','Neyse, maç bitti zaten.','Çay içelim gel, boş ver.']),2.4); }); rep('mahalle',4,'Büyüyen kavgayı ayırdın'); repChange(districtAt(pl.x,pl.y),3); mem('Büyüyen bir kavgayı ayırdın; iki taraf da sana teşekkür etti.'); } return false; }
    var lvl=E.t>60?3:E.t>38?2:E.t>18?1:0; if(lvl>E.lv){ E.lv=lvl; var n=lvl===3?2:2; for(var k=0;k<n;k++){ var s=ring(E.c.x,E.c.y,40,120)||E.c; E.g.push(evPed(s.x,s.y,{col:k%2?'#c0392b':'#2980b9'})); } toast(lvl===1?'Tartışmaya başkaları da katıldı!':lvl===2?'Yumruklar konuşuyor! Kavga büyüyor!':'Mahalle ikiye bölündü! Polis yolda.',2.6); if(lvl===3){ if(G.olayYaz) olayYaz('kavga','Mahallede kırmızılar ve maviler arasında büyük kavga çıktı.',{big:true}); if(G.haber) haber('Formalar yüzünden mahalle kavgası','Kırmızı ve mavi formalılar arasında başlayan tartışma meydan kavgasına döndü. Esnaf kepenk indirdi.','Asayiş',{key:'kavga'+(G.dayCount||0)}); olayInc('büyüyen kavga'); save(); } }
    return E.T>0; },
  end:function(E){ E.g.forEach(function(p){ if(alive(p)){ p.ev=false; if(p.state==='talk'){ p.state='walk'; p.talkT=0; } } }); },
  marker:function(E){ return E.c; },
  act:function(E){ if(E.ok||pl.veh||dist(pl.x,pl.y,E.c.x,E.c.y)>60) return null; return {label:'Araya gir, sakinleştir'+(E.calm>0?' ('+Math.round(E.calm)+'%)':''),pri:7,x:E.c.x,y:E.c.y,fn:function(){ if(!E.asked){ E.asked=1; tarafSor(E); return; } var r=G.repGet?repGet(districtAt(pl.x,pl.y)):0; E.calm+=(E.lv>=2?14:24)+Math.max(0,r)*0.25; say(pl,pick(['Abiler, bir dakika!','Ayıp ayıp, bayram değil seyran değil!','Hadi herkes bir çay içsin!']),1.6); if(E.lv>=2&&Math.random()<0.3){ pl.hp-=6; pl.hurt=0.2; toast('Kalabalıkta bir yumruk da sana geldi!',1.6); } }}; } };
// ---------- 5) fırsat: kaçan simit arabası ----------
D.simitaraba={w:0.8,ok:function(h){ return h>=7&&h<20; },start:function(E){ var pt=evNr(240,420); if(!pt) return false; E.c={x:pt.x,y:pt.y,vx:0,vy:0}; var a=rnd(0,TAU); E.c.vx=cos(a)*70; E.c.vy=sin(a)*70; E.o=evPed(pt.x-40,pt.y,{col:'#ecf0f1',style:'short',name:'Simitçi Yaşar'}); E.name='Simit arabası yokuştan kaçıyor!'; E.T=40; E.got=false; return true; },
  upd:function(E,dt){ E.T-=dt; var c=E.c; if(!E.got){ var nx=c.x+c.vx*dt, ny=c.y+c.vy*dt; if(freeR(nx,ny)){ c.x=nx; c.y=ny; } else { c.vx=-c.vx*0.8+rnd(-30,30); c.vy=-c.vy*0.8+rnd(-30,30); } var sp=hyp(c.vx,c.vy); if(sp<150){ c.vx*=1+dt*0.25; c.vy*=1+dt*0.25; } if(Math.random()<dt*2) floats.push({x:c.x,y:c.y-8,t:0,txt:'○',col:'#d4a056'});
      var o=E.o; if(alive(o)){ var a=atan2(c.y-o.y,c.x-o.x); o.x+=cos(a)*60*dt; o.y+=sin(a)*60*dt; o.a=a; o.ph+=dt*10; if(Math.random()<dt*0.7) say(o,pick(['Arabam! Simitlerim!','Tutun şunu!','Frenini yaptıramadım ki!']),1.8); }
      if(near(c,30)&&!pl.veh){ E.got=true; c.vx=c.vy=0; addMoney(25,pl.x,pl.y-20); pl.hp=Math.min(100,pl.hp+10); rep('esnaf',3,'Simitçinin kaçan arabasını yakaladın'); repChange(districtAt(pl.x,pl.y),2); if(alive(E.o)) say(E.o,'Yaşa! Al şu iki simit senin, bir de çay borcum olsun!',3); mem('Yokuştan kaçan simit arabasını yakaladın.'); E.T=5; } }
    if(E.T<=0&&!E.got){ toast('Simit arabası devrildi, simitler kedilere kaldı.',2.4); } return E.T>0; },
  end:function(E){ evRelease(E.o); }, marker:function(E){ return E.got?null:E.c; } };
// ---------- 6) fırsat: kaçan kuzu ----------
D.kuzu={w:0.7,ok:function(h){ return h>=8&&h<20; },start:function(E){ var pt=evNr(220,420); if(!pt) return false; E.c={x:pt.x,y:pt.y,a:0,t:0}; var ow=ring(pt.x,pt.y,280,520)||pt; E.o=evPed(ow.x,ow.y,{col:'#6d4c41',style:'kasket',age:'yasli',name:'Kuzu sahibi Bayram Amca'}); E.name='Kaçan kuzu!'; E.T=120; E.st=0; return true; },
  upd:function(E,dt){ E.T-=dt; var c=E.c; c.t+=dt; if(E.st===0){ var d=dist(c.x,c.y,pl.x,pl.y); var a=d<120?atan2(c.y-pl.y,c.x-pl.x)+sin(c.t*3)*0.8:c.a+sin(c.t)*0.5; c.a=a; var sp=d<120?120:35; var nx=c.x+cos(a)*sp*dt, ny=c.y+sin(a)*sp*dt; if(freeR(nx,ny)){ c.x=nx; c.y=ny; } else c.a+=PI*0.7; if(Math.random()<dt*0.5) floats.push({x:c.x,y:c.y-12,t:0,txt:'Meee!',col:'#fff'});
      if(d<22&&!pl.veh){ E.st=1; toast('Kuzuyu kaptın! Sahibine götür.',2.4); sfx('ok'); } }
    else if(E.st===1){ c.x=pl.x+8; c.y=pl.y-4; if(pl.veh){ E.st=0; toast('Kuzu arabaya binmek istemedi, kaçtı!',2); } else if(near(E.o,44)){ E.st=2; addMoney(40,pl.x,pl.y-20); say(E.o,'Pamuk! Gel kızım! Evlat, bayramda kapın çalınacak, haberin olsun!',3.2); rep('mahalle',3,'Kaçan kuzuyu sahibine götürdün'); repChange(districtAt(pl.x,pl.y),3); mem('Bayram Amca\'nın kaçan kuzusu Pamuk\'u yakalayıp getirdin.'); E.T=5; } }
    return E.T>0; },
  end:function(E){ evRelease(E.o); }, marker:function(E){ return E.st===0?E.c:E.st===1?E.o:null; } };
// ---------- 7) fırsat: bozulan düğün arabası ----------
D.gelinaraba={w:0.7,ok:function(h){ return h>=11&&h<22; },start:function(E){ var pt=randomNodePoint(pl.x,pl.y,300,600); if(!pt) return false; var v=makeVeh('araba',pt.x+30,pt.y,0,'#ffffff'); v.driver=null; v.keep=true; v.deco=1; v.locked=true; E.v=v; v.hp=v.P.hp*0.5; E.dam=evPed(pt.x+30,pt.y+34,{col:'#1c1c1c',tie:'#ecf0f1',style:'short',name:'Damat Cüneyt'}); E.name='Gelin arabası bozuldu!'; E.T=130; E.st=0; E.salon=bldNear(pt.x,pt.y,900,1800)||{x:pt.x+1000,y:pt.y,n:'Düğün salonu'}; return true; },
  upd:function(E,dt){ E.T-=dt; var v=E.v; if(!v||v.dead) return false; if(E.st===0&&Math.random()<dt*0.4&&alive(E.dam)) say(E.dam,pick(['Salon saat sekizde! Gelin ağlıyor!','Bu araba babamın, bugün mü bozulacaktı!','Kim yardım eder?!']),2.4);
    if(E.st===1){ if(pl.veh===v){ if(dist(v.x,v.y,E.salon.x,E.salon.y)<120&&hyp(v.vx,v.vy)<60){ E.st=2; addMoney(150,pl.x,pl.y-20); rep('mahalle',5,'Gelini düğüne yetiştirdin'); repChange(districtAt(pl.x,pl.y),4); toast('Gelin salona yetişti! Halay başı sensin.',3); mem('Bozulan gelin arabasını tamir edip gelini düğün salonuna yetiştirdin.',true); if(G.civilPost) civilPost('@gelin_ebru_degil','Arabamız bozuldu, yabancı bir delikanlı tamir edip bizi salona yetiştirdi 💍 Yeditepe hâlâ Yeditepe!'); E.T=4; } } }
    return E.T>0; },
  end:function(E){ if(E.v){ E.v.keep=false; E.v.locked=false; } evRelease(E.dam); },
  marker:function(E){ return E.st===1?(pl.veh===E.v?E.salon:E.v):E.st===0?E.v:null; },
  act:function(E){ if(E.st!==0||pl.veh||!near(E.v,70)) return null; return {label:'Motora bak (tamir)',pri:7,x:E.v.x,y:E.v.y,fn:function(){ E.fix=(E.fix||0)+34; sfx('hit'); if(E.fix>=100){ E.st=1; E.v.hp=E.v.P.hp; E.v.locked=false; E.name='Gelini salona yetiştir: '+E.salon.n; say(E.dam,'Çalıştı! Abi sen sür, benim elim ayağım titriyor!',3); toast('Gelin arabasına bin, salona götür.',3); } else toast('Bujiyi sildin... bir daha dene ('+E.fix+'%).',1.4); }}; } };
// ---------- 8) fırsat: kaybolan çocuk ----------
D.kayipcocuk={w:0.6,ok:function(h){ return h>=9&&h<21; },start:function(E){ var pt=evNr(160,360); if(!pt) return false; E.k=evPed(pt.x,pt.y,{age:'cocuk',col:'#ff7675',style:'short',name:'Ağlayan çocuk'}); var mp=ring(pt.x,pt.y,350,650)||pt; E.m=evPed(mp.x,mp.y,{col:'#a29bfe',style:'scarf',scarf:'#6c5ce7',male:false,name:'Telaşlı anne'}); E.name='Kaybolmuş çocuk'; E.T=150; E.st=0; return true; },
  upd:function(E,dt){ E.T-=dt; var k=E.k; if(!alive(k)) return false; if(E.st===0&&Math.random()<dt*0.5) say(k,pick(['Anneciiim!','Annemi kaybettim...','Hıı hıı...']),2); if(alive(E.m)&&E.st<2&&Math.random()<dt*0.4) say(E.m,pick(['Ali! Aliii!','Çocuğumu gören var mı?!']),2);
    if(E.st===1){ var a=atan2(pl.y-k.y,pl.x-k.x), d=dist(k.x,k.y,pl.x,pl.y); if(d>26){ k.x+=cos(a)*Math.min(d,130)*dt*1.2; k.y+=sin(a)*Math.min(d,130)*dt*1.2; k.a=a; k.ph+=dt*10; } if(near(E.m,50)&&dist(k.x,k.y,E.m.x,E.m.y)<90){ E.st=2; say(E.m,'Yavrum! Nerelerdeydin! Evladım sağ ol, Allah ne muradın varsa versin!',3.2); rep('mahalle',4,'Kaybolan çocuğu annesine kavuşturdun'); repChange(districtAt(pl.x,pl.y),4); mem('Kaybolan küçük Ali\'yi annesine kavuşturdun.'); E.T=5; } }
    return E.T>0; },
  end:function(E){ evRelease(E.k); evRelease(E.m); },
  marker:function(E){ return E.st===0?E.k:E.st===1?E.m:null; },
  act:function(E){ if(E.st!==0||pl.veh||!near(E.k,40)) return null; return {label:'Çocuğa yardım et',pri:7,x:E.k.x,y:E.k.y,fn:function(){ E.st=1; say(E.k,'Elimi tutar mısın abi? Annem kırmızı... yok mor eşarplıydı.',3); E.name='Çocuğu annesine götür'; }}; } };
var TCOL={kirmizi:'#c0392b',mavi:'#2980b9'}, TNM={kirmizi:'Kırmızılar',mavi:'Maviler'};
function tarafSor(E){ talk([['ic','Kırmızı formalılar bir yanda, maviler öbür yanda. Herkes sana bakıyor.',{opts:[
  {t:'Araya gir, sakinleştir',fn:function(){ E.calm+=20; say(pl,'Abiler, bir dakika! Ayıp!',1.6); }},
  {t:'Kırmızılara katıl',fn:function(){ tarafTut(E,'kirmizi'); }},
  {t:'Mavilere katıl',fn:function(){ tarafTut(E,'mavi'); }}]}]]); }
function tarafTut(E,c){ var o=c==='kirmizi'?'mavi':'kirmizi'; ORG.taraf={c:c,d:G.dayCount||0}; save(); E.ok=true; E.T=Math.min(E.T,25);
  E.g.forEach(function(p){ if(!alive(p)) return; if(p.col===TCOL[o]){ p.ev=false; p.state='fight'; p.actT=10; say(p,'Sen de mi onlardansın?!',1.8); } else { say(p,'Helal be! '+TNM[c]+' seni unutmaz!',2); } });
  rep('mahalle',-2,'Mahalle kavgasında taraf tuttun'); if(G.mem) mem('Mahalle kavgasında '+TNM[c].toLowerCase()+' tarafını tuttun. '+TNM[o]+' bunu unutmayacak.',true); if(G.defterYaz) defterYaz('Mahalle',TNM[c]+' tarafını tuttum. Artık mahalle ikiye bölündü: '+TNM[c].toLowerCase()+' dost, '+TNM[o].toLowerCase()+' düşman.','taraf'); toast(TNM[c]+' tarafını tuttun — mahallede artık iki grup var.',3); }
// taraf tuttuktan sonra: sokakta iki grup (dost selam, düşman laf atar / saldırır)
var tarT=60; updHooks.push(function(dt){ if(!ORG.taraf||!G.started||pl.veh||G.curM()) return; tarT-=dt; if(tarT>0) return; tarT=rnd(70,140); var c=ORG.taraf.c, o=c==='kirmizi'?'mavi':'kirmizi';
  var p=null; for(var i=0;i<peds.length;i++){ var q=peds[i]; if(q.cop||q.ev||q.state!=='walk'||q.kid||q.age==='yasli') continue; var d=dist(q.x,q.y,pl.x,pl.y); if(d>50&&d<150){ p=q; break; } } if(!p) return;
  if(Math.random()<0.55){ p.col=TCOL[c]; say(p,pick(['Bizim çocuk! Selamün aleyküm!','O gün yanımızdaydın, unutmadık.','Çay bizden, '+TNM[c].toLowerCase()+' seni sever.']),2.6); }
  else { p.col=TCOL[o]; say(p,pick(['Sen o kavgada '+TNM[c].toLowerCase()+'dan değil miydin?','Bu sokak '+TNM[o].toLowerCase()+'ın, yolunu değiştir.','Bir daha karşıma çıkma!']),2.6); if(Math.random()<0.3){ p.state='fight'; p.actT=8; } } });
// ---------- arabada bırakılmış çanta (araca binince) ----------
G.onBoot.push(function(){ var ev=G.enterVehicle; G.enterVehicle=function(v){ var r=ev.apply(this,arguments); try{ if(v&&!v.owned&&!v._bagChk&&!G.curM()&&!G.mission){ v._bagChk=1; var _bt=(G.dayCount||0)*1440+(G.clockMin||0), _n=ORG.bagN||0; /* seyrek: günde en fazla 1, ilk 3 seferden sonra daha da nadir */ if(_bt-(ORG.bagT||-1e9)>1440&&Math.random()<(_n<3?0.03:0.012)) ORG.bagT=_bt, ORG.bagN=_n+1, save(), later(1.2,function(){ if(pl.veh===v) bagFound(v); }); } }catch(e){} return r; }; });
var LATER=[]; function later(t,f){ LATER.push({t:t,f:f}); } updHooks.push(function(dt){ for(var i=LATER.length-1;i>=0;i--){ LATER[i].t-=dt; if(LATER[i].t<=0){ var f=LATER[i].f; LATER.splice(i,1); try{ f(); }catch(e){} } } });
var BAG=null;
function bagFound(v){ var amt=rndi(3,9)*100; talk([['ic','Arka koltukta deri bir çanta... İçinde bir tomar para ('+fmtMoney(amt)+') ve bir kartvizit: \"Av. Nevin Akça\".'],['ic','Ne yapsam?',{opts:[
  {t:'Kartvizitteki adrese götür',fn:function(){ var b=bldNear(pl.x,pl.y,700,1600)||{x:pl.x+800,y:pl.y,n:'Adres'}; BAG={k:'sahip',to:b,amt:amt,T:240}; toast('Çantayı '+b.n+' önüne götür.',3); }},
  {t:'Emniyete teslim et',fn:function(){ var E=buildings.filter(function(b){ return /Emniyet|Karakol/.test(b.name||''); }).map(function(b){ var f=frontOf(b); return {x:f.x,y:f.y,n:b.name}; }).sort(function(a,b){ return dist(a.x,a.y,pl.x,pl.y)-dist(b.x,b.y,pl.x,pl.y); })[0]; BAG={k:'polis',to:E||{x:pl.x+600,y:pl.y,n:'Karakol'},amt:amt,T:300}; toast('Çantayı karakola götür.',3); }},
  {t:'Parayı al, çantayı at',fn:function(){ addMoney(amt,pl.x,pl.y-20); ORG.bagTook=(ORG.bagTook||0)+1; save(); mem('Arabada bulduğun çantadaki parayı aldın.'); if(G.defterYaz) defterYaz('Vicdan','Bir çantadaki '+fmtMoney(amt)+'\'yi aldım. Kartvizitte bir avukatın adı vardı.'); later(40,function(){ if(G.notify) notify('Bilinmeyen numara','Arabada unuttuğum çantayı gören olduysa... İçinde annemin ameliyat parası vardı. Lütfen.','#e74c3c','sms'); }); }}]}]]); }
updHooks.push(function(dt){ if(!BAG) return; BAG.T-=dt; if(BAG.T<=0){ toast('Çanta işi zaman aşımına uğradı.',2); BAG=null; return; } if(dist(pl.x,pl.y,BAG.to.x,BAG.to.y)<80&&(!pl.veh||hyp(pl.veh.vx,pl.veh.vy)<40)){ if(BAG.k==='sahip'){ var r=Math.round(BAG.amt*0.15); addMoney(r,pl.x,pl.y-20); toast('Av. Nevin Akça: "Ameliyat parasıydı. Bu bahşiş değil, teşekkür." (+'+fmtMoney(r)+')',3.6); rep('mahalle',5,'Bulduğun para dolu çantayı sahibine götürdün'); ORG.avukat=1; if(G.defterYaz) defterYaz('Tanıdık','Av. Nevin Akça — çantasını geri getirdim. \"Başın sıkışırsa ara\" dedi.'); mem('Arabadaki para dolu çantayı sahibine götürdün.',true); } else { toast('Komiser: "Bu devirde? Aferin evlat." Polis itibarı arttı.',3); rep('polis',6,'Bulduğun çantayı karakola teslim ettin'); heat=Math.max(0,heat-1); mem('Arabadaki çantayı karakola teslim ettin.'); } save(); BAG=null; } });
G.bagTarget=function(){ return BAG?BAG.to:null; };
// ---------- kalıcı sonuçlar: indirim, küs esnaf ----------
G.orgDiscount=function(name){ return ORG.disc[name]?0.85:1; };
function shopAt(x,y,r){ var best=null, bd=r||140; for(var i=0;i<buildings.length;i++){ var b=buildings[i]; if(!b.name) continue; var f=frontOf(b), d=dist(f.x,f.y,x,y); if(d<bd){ bd=d; best=b; } } return best; }
G.orgShopAt=shopAt;
// menü açılınca: yardım ettiğin esnafta %15 ömür boyu indirim, kandırdığın/küstüğün esnafta %20 zam + selam yok
G.onBoot.push(function(){ var om=G.openMenu; if(!om) return; G.openMenu=function(m){ try{ if(m&&m.items&&!m._org&&!pl.veh){ var b=shopAt(pl.x,pl.y,150), nm=b&&b.name; var k=0;
      if(nm&&m.title&&m.title.indexOf(nm)<0&&!(new RegExp(nm.split(' ')[0]).test(m.title))) nm=null;
      if(nm&&ORG.disc[nm]) k=0.85; else if(nm&&ORG.kus[nm]) k=1.2;
      if(k){ m._org=1; m.items.forEach(function(it){ if(it.price>0&&!it.dis){ it.price=Math.max(1,Math.round(it.price*k)); if(it.ptxt) it.ptxt=null; } }); m.sub=(k<1?'🤝 Ömür boyu %15 indirim — "Sen o gün yardım ettin, unutmam."':'😒 Selam vermedi. Fiyatlar %20 fazla — "Bizi kandıranı unutmayız."'); }
    } }catch(e){} return om.apply(this,arguments); }; });
// yanından geçince: küs esnaf başını çevirir, dost esnaf selam verir (gün başına bir kez)
var GREET={}; updHooks.push(function(dt){ if(!G.started||pl.veh||(G.fN||0)%30) return; var b=shopAt(pl.x,pl.y,70); if(!b) return; var nm=b.name; var day=G.dayCount||0; if(GREET[nm]===day) return;
  if(ORG.kus[nm]){ GREET[nm]=day; toast(nm+' sahibi seni görünce başını çevirdi. Selam yok.',2.6); }
  else if(ORG.disc[nm]){ GREET[nm]=day; toast(nm+': "Hoş geldin evlat! Çayın benden."',2.4); } });
// yardım ettiğin biri sonra sana yardım eder: Av. Nevin Akça arandığında bir yıldız düşürür (günde bir)
updHooks.push(function(){ if(!ORG.avukat||!G.started) return; var day=G.dayCount||0; if(ORG.avDay===day) return; if((G.heat||0)>=2.2){ ORG.avDay=day; save(); later(3,function(){ heat=Math.max(0,heat-1); if(G.notify) notify('Av. Nevin Akça','Arandığını duydum. Emniyette tanıdık var, biraz yumuşattım. Çanta borcum kapandı sayılmaz.','#2ecc71','sms'); }); } });
// çok olay = esnaf erken kepenk: büyüyen kavgalar ve kapkaç birikirse dükkanlar 1 gün erken kapanır
function olayInc(why){ var d=G.dayCount||0; if(ORG.olDay!==d){ ORG.olDay=d; ORG.ol=0; } ORG.ol++; save(); if(ORG.ol>=3&&(ORG.erkenKepenk||0)<=d){ ORG.erkenKepenk=d+1; save(); toast('Mahallede olaylar çoğaldı — esnaf bu akşam erken kepenk indirecek.',3.2); if(G.haber) haber('Yeditepe\'de gergin gün: esnaf 20:00\'de kepenk indiriyor ('+why+')'); } }
G.orgEarlyClose=function(){ return (ORG.erkenKepenk||0)>=(G.dayCount||0); };
function earlyShut(){ if(!G.orgEarlyClose()) return false; var h=gameHour(); return h>=20||h<7; }
G.onBoot.push(function(){ var I=G.__interiors; if(I&&I.DEFS) for(var k in I.DEFS){ (function(D){ if(!D.isOpen) return; var io=D.isOpen, dt=D.doorTry; D.isOpen=function(){ return io.call(D)&&!earlyShut(); }; if(dt) D.doorTry=function(){ if(earlyShut()&&io.call(D)){ toast(D.name+': kepenk inik. "Olaylar yüzünden erken kapattık evlat, yarın gel."',3); return; } return dt.apply(this,arguments); }; })(I.DEFS[k]); }
  var se=G.startStreetEvent; if(se) G.startStreetEvent=function(k){ var E=se.apply(this,arguments); if(E&&/kapkac|kavga|kaza/.test(E.kind)) olayInc(E.kind==='kapkac'?'kapkaç':E.kind==='kaza'?'kaza':'kavga'); return E; }; });
// ---------- HAİTASIZ GİZEM ZİNCİRİ: "Kayıp Tapular" ----------
// Harita işareti yok. İpuçları Defter'e yazılır; adımlar gerçek saate bağlı (gece).
var GZ=[
 {k:'yazi',t:'Duvardaki şifre',hint:'Gece (22–05) Bodrum Depo\'nun yakınındaki duvarda parlayan bir yazı var.'},
 {k:'kepenk',t:'Kapalı dükkân',hint:'Şifre çözüldü: \"KEPENK ALTI · ÇARŞI · 3\". Eski Çarşı\'da yıllardır kapalı \"Saatçi Lütfi\" dükkânı.'},
 {k:'bodrum',t:'Terk edilmiş bodrum',hint:'Paslı anahtarda \"B-D\" yazıyor. Bodrum Depo\'nun arka kapısı?'},
 {k:'vapur',t:'Gece vapuru',hint:'Belgelerde: \"Son vapur, 23:40, Eski İskele. Yaşlı kaptan bekler.\" (22–02 arası)'},
 {k:'son',t:'Kayıp Tapular',hint:'Zincir tamamlandı.'}];
var gzSpots=null; function gz(){ if(gzSpots) return gzSpots; var dp=buildings.filter(function(b){ return /Bodrum Depo/.test(b.name||''); })[0]; var d=dp?frontOf(dp):{x:200,y:2830};
  var cand=buildings.filter(function(b){ return b.name&&!b.place&&!/Apt/.test(b.name)&&districtAt(b.x,b.y)==='Eski Çarşı'; }); var sb=cand[cand.length>3?3:0]; var sf=sb?frontOf(sb):{x:1100,y:900};
  var pe=(G.PIER_XY&&PIER_XY.eski)||{x:1416,y:5400}; gzSpots={yazi:{x:d.x+60,y:d.y},kepenk:{x:sf.x,y:sf.y,n:sb?sb.name:'Eski dükkân'},bodrum:{x:d.x,y:d.y},vapur:{x:pe.x,y:pe.y-T}}; return gzSpots; }
function hr(){ return G.gameHour?gameHour():12; }
function gzOpen(k){ var h=hr(); if(k==='yazi'||k==='kepenk'||k==='bodrum') return h>=22||h<5; if(k==='vapur') return h>=22||h<2; return false; }
G.__gizemTest=false;
interactProviders.push(function(){ if(pl.veh||ORG.giz>=4) return null; var st=GZ[ORG.giz], S=gz()[st.k]; if(!S||dist(pl.x,pl.y,S.x,S.y)>54) return null; if(!gzOpen(st.k)&&!G.__gizemTest) return null;
  var lbl={yazi:'Duvardaki yazıyı incele',kepenk:'Kepengin altına bak',bodrum:'Paslı anahtarla bodrumu aç',vapur:'Yaşlı kaptanla konuş'}[st.k];
  return {label:lbl,pri:(st.k==='vapur'?12:8),x:S.x,y:S.y,fn:function(){ gzStep(); }}; });
function gzStep(){ var st=GZ[ORG.giz];
  if(st.k==='yazi'){ talk([['ic','Duvarda fosforlu boyayla: \"NHSHQN DOWL · ÇDUÕL · 3\"'],['ic','Harfler kaymış... Her harf üç geri? \"KEPENK ALTI · ÇARŞI · 3\".']],function(){ next(); }); }
  else if(st.k==='kepenk'){ talk([['ic','Paslı kepengin altında, yağmurdan korunmuş bir teneke kutu.'],['ic','İçinde bir anahtar (\"B-D\") ve 1987 tarihli gazete kupürü: \"Yeditepe tapu dairesinde gizemli yangın — 300 dosya kül oldu.\"']],function(){ next(); }); }
  else if(st.k==='bodrum'){ talk([['ic','Bodrumda nem, küf ve... bir çelik dolap. Anahtar oturdu.'],['ic','Mühürlü dosyalar: tapu suretleri! Yangında \"kül olan\" dosyaların kopyaları. Üstlerinde aynı imza: \"T.K.\"'],['ic','En altta bir not: \"Son vapur, 23:40. Kaptan Tahsin her şeyi anlatacak.\"']],function(){ next(); if(G.sting) sting('gerilim'); }); }
  else if(st.k==='vapur'){ var S0=gz().vapur, kp=kaptan(S0); if(G.sahne) sahne([{fade:1,d:0.6},{fade:0,d:0.6},{cam:{x:(pl.x+kp.x)/2,y:(pl.y+kp.y)/2},k:2.6,d:0.1},{title:'Gece Vapuru',sub:'Kayıp Tapular',d:2.4,sting:'ney'},{say:['Kaptan Tahsin','Demek dosyaları buldun. Otuz yedi yıldır biri bulsun diye bekledim.','#a5d8ff']},{say:['Kaptan Tahsin','Tapu dairesini o gece yakan, mahalleleri çok ucuza kapatan müteahhitti: Tevfik Kalaycı. T.K.','#a5d8ff']},{say:['Kaptan Tahsin','Bu suretlerle yüzlerce aile evinin gerçek sahibi olduğunu ispatlar. Muhtarlığa götür; gerisini mahalle halleder.','#a5d8ff']},{say:['İç ses','Haritada yoktu. Kimse göstermedi. Ama şehir anlatıyordu; dinlemek gerekiyordu.','#b0bec5']}],function(){ dropKaptan(); next(); addMoney(1500,pl.x,pl.y-20); rep('mahalle',12,'Kayıp Tapular gizemini çözdün'); rep('esnaf',6,'Kayıp Tapular'); if(G.civilPost) civilPost('@yeditepe_gazetesi','37 yıllık sır çözüldü! 1987 tapu dairesi yangınının belgeleri ortaya çıktı. Yüzlerce aile evinin tapusuna kavuşuyor.'); if(G.haber) haber('37 yıllık tapu sırrı çözüldü','Tapu dairesi yangınında kaybolduğu sanılan dosyaların suretleri bir bodrumda bulundu. Muhtarlık: \"Mahallemiz adını bilmediğimiz bir gence borçlu.\"','Şehir',{key:'tapu'}); mem('Haritasız gizem: Kayıp Tapular\'ı çözdün.',true); }); }
}
var KP=null; function kaptan(S){ if(!KP){ KP={key:'gz_tahsin',name:'Kaptan Tahsin',col:'#1a237e',pants:'#212121',hair:'#eeeeee',style:'kasket',skin:'#c99a72',mus:'#eeeeee',age:'yasli',tc:'#a5d8ff',ph:0,state:'idle',hp:100,male:true,pz:1,width:1.1}; G.pxExtraPeds=G.pxExtraPeds||[]; pxExtraPeds.push(KP); }
  var a=atan2(S.y-pl.y,S.x-pl.x), bx=pl.x+cos(a)*34, by=pl.y+sin(a)*34; KP.x=bx; KP.y=by; KP.hx=bx; KP.hy=by; KP.a=atan2(pl.y-by,pl.x-bx); KP.hidden=false; pl.a=atan2(by-pl.y,bx-pl.x); return KP; }
function dropKaptan(){ if(!KP) return; var i=pxExtraPeds.indexOf(KP); if(i>=0) pxExtraPeds.splice(i,1); KP=null; }
function next(){ ORG.giz++; save(); var st=GZ[ORG.giz]; if(G.defterYaz) defterYaz('Gizem','Kayıp Tapular · '+GZ[ORG.giz-1].t+' — '+(st?st.hint:'Çözüldü.'),'giz'+ORG.giz); toast(st&&st.k!=='son'?'📓 Defter\'e not düştün: '+st.t:'📓 Gizem çözüldü: Kayıp Tapular',3); if(G.sfx) sfx('ok'); }
// ilk ipucu: dedikodu/SMS ile (harita işareti yok)
updHooks.push(function(dt){ if(!G.started||ORG.giz>0||ORG.gizTip) return; if((G.time||0)<240) return; ORG.gizTip=1; save(); if(G.notify) notify('Bilinmeyen numara','Bodrum Depo\'nun duvarına bak. Gece. Yalnız gel.','#9b59b6','sms'); if(G.defterYaz) defterYaz('Gizem','Kayıp Tapular · '+GZ[0].hint,'giz0'); });
// piksel: duvardaki parlayan yazı (gece), kepenk altı ışıltı
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,x0,y0,x1,y1){ if(ORG.giz>=4) return; var st=GZ[ORG.giz], S=gz()[st.k]; if(!S||S.x<x0-40||S.x>x1+40||S.y<y0-40||S.y>y1+40) return; if(!gzOpen(st.k)&&!G.__gizemTest) return;
  push(S.x,S.y,4,{draw:function(c,e,u,w,night){ var b=Math.floor((G.time||0)*2)%2; if(st.k==='yazi'){ c.fillStyle=b?'#7CFC7C':'#3be37a'; [[0,0],[3,0],[6,1],[9,0],[12,1],[1,3],[5,3],[8,4],[11,3]].forEach(function(q){ c.fillRect(u-7+q[0],w-22+q[1],2,1); }); if(night&&e){ e.globalCompositeOperation='source-over'; e.fillStyle='rgba(124,252,124,.5)'; e.fillRect(u-8,w-23,16,6); } }
    else { c.fillStyle=b?'rgba(255,240,180,.9)':'rgba(255,240,180,.4)'; c.fillRect(u-1,w-3,2,2); if(night&&e){ e.globalCompositeOperation='source-over'; e.fillStyle='rgba(255,240,180,.35)'; e.fillRect(u-2,w-4,4,4); } } }}); });
// piksel: kaçan simit arabası + kuzu
function R(c,col,x,y,w,h){ c.fillStyle=col; c.fillRect(x,y,w,h); }
function drawCart(c,e,u,w,night){ var b=Math.floor((G.time||0)*10)%2;
  R(c,'#1b1424',u-9,w-17,18,13); R(c,'#b71c1c',u-8,w-16,16,2); R(c,'#c62828',u-8,w-8,16,3); R(c,'#8e1b1b',u-8,w-5,16,1);
  R(c,'#cfe8f0',u-8,w-14,16,6); R(c,'#a9cbd6',u-8,w-9,16,1); // cam vitrin
  ['#d4a056','#c98d3f','#d4a056','#e0b46a'].forEach(function(cl,k){ R(c,cl,u-7+k*4,w-13+(k%2),3,2); R(c,'#7a4a1c',u-6+k*4,w-12+(k%2),1,1); });
  R(c,'#1b1424',u-12,w-11,4,1); R(c,'#1b1424',u-6,w-4,4,4); R(c,'#1b1424',u+3,w-4,4,4); R(c,'#777',u-5+b,w-3,2,2); R(c,'#777',u+4+b,w-3,2,2);
  if(night&&e){ e.globalCompositeOperation='source-over'; e.fillStyle='rgba(255,236,170,.35)'; e.fillRect(u-8,w-14,16,6); } }
function drawLamb(c,e,u,w,f){ var hop=Math.floor((G.time||0)*8)%2, y=w-hop;
  R(c,'#1b1424',u-7,y-12,14,8); R(c,'#1b1424',u-8,y-11,16,6);
  R(c,'#ede1c4',u-6,y-11,12,6); R(c,'#ede1c4',u-7,y-10,14,4); R(c,'#c9b48c',u-6,y-6,12,1); R(c,'#c9b48c',u-7,y-8,1,2); R(c,'#fff6dc',u-4,y-11,3,1); R(c,'#fff6dc',u+1,y-11,2,1); R(c,'#e8742c',u-2,y-10,4,3); R(c,'#d32f2f',(f>0?u+3:u-4),y-11,2,5);
  var hx=f>0?u+5:u-9; R(c,'#1b1424',hx,y-13,5,5); R(c,'#4e342e',hx+1,y-12,3,3); R(c,'#ffffff',hx+(f>0?3:1),y-12,1,1); R(c,'#3e2723',hx+(f>0?0:4),y-14,1,2);
  R(c,'#3e2723',u-5,y-5,1,3+hop); R(c,'#3e2723',u-2,y-5,1,3); R(c,'#3e2723',u+2,y-5,1,3); R(c,'#3e2723',u+5,y-5,1,3+hop); }
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,x0,y0,x1,y1){ for(var i=0;i<streetEvents.length;i++){ var E=streetEvents[i];
  if(E.kind==='simitaraba'){ var c=E.c; push(c.x,c.y,6,{draw:drawCart}); }
  if(E.kind==='kuzu'&&E.st<2){ (function(k){ push(k.x,k.y,4,{draw:function(cx,e,u,w,n){ drawLamb(cx,e,u,w,(k.vx||1)>0?1:-1); }}); })(E.c); } } });
// sokak olayları için piksel çip (bina arkasında kalsa da görünür)
var ORGK={taksici:1,esnafyardim:1,karistir:1,buyukavga:1,simitaraba:1,kuzu:1,gelinaraba:1,kayipcocuk:1};
updHooks.push(function(){ var m=G.pxActorMarks; if(!m||!G.streetEvents) return; for(var i=0;i<streetEvents.length;i++){ var E=streetEvents[i], Df=EVENT_DEFS[E.kind]; if(!Df||!Df.marker) continue; var o=Df.marker(E); if(!o||dist(o.x,o.y,pl.x,pl.y)>520) continue; m.push({o:o,ch:ORGK[E.kind]?'?':'!',col:ORGK[E.kind]?'#ffb142':'#ff7675'}); } });
G.__org={ORG:ORG,gz:gz,gzStep:gzStep,bagFound:bagFound,GZ:GZ,save:save};
})();

