// ===== cami.js — Yeditepe Camii iç mekânı + CUMA NAMAZI + küçük mezarlık =====
// Her gün 05:00–23:00 açık: sessizce oturup dinlenmek (huzur). CUMA 11:45–14:30 arası: cemaat saf tutar, İmam Yusuf Hoca
// minberde hutbe/vaaz okur (komşuluk, sabır, emanet, temizlik...), oyuncu saflara katılabilir. Saygılı ve sade bir gösterim.
(function(){ var G=window, IN=G.__interiors; if(!IN||!IN.X) return; var I=IN.X, DEFS=IN.DEFS, PI=Math.PI;
function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function hr(){ return G.gameHour?gameHour():12; }
function friday(){ if(G.settings&&settings.gercekSaat===false) return (G.dayCount||0)%7===4; return new Date().getDay()===5; }
function cumaVakti(){ var h=hr(); return friday()&&h>=11.75&&h<14.5; }
G.cumaVakti=cumaVakti;
/* vakit namazları: ezan okunduktan sonraki 25 dk cemaatle kılınır (İmam Yusuf Hoca kıldırır) */
function vakit(){ if(cumaVakti()) return null; var E=G.ezanBugun&&ezanBugun(); if(!E) return null; var h=hr(); for(var i=0;i<E.length;i++){ var e=E[i]; if(e.k==='gunes') continue; if(h>=e.h&&h<e.h+25/60) return e.n; } return null; }
G.vakitNamazi=vakit;
var NAMAZ=['Allahu ekber.','(Kıyam... cemaat imama uyuyor.)','Semiallahu limen hamideh.','Allahu ekber.','(Secde. Halının kokusu, sessizlik.)','Esselamü aleyküm ve rahmetullah.'];
var VAAZ=[
 ['Muhterem cemaat, komşusu açken tok yatan bizden değildir.','Bu hafta bir kapı çalın; bir tabak çorba, bir selam yeter.','Mahallemizin bereketi, birbirimizi sormamızdadır.'],
 ['Kıymetli kardeşlerim, sabır acıdır ama meyvesi tatlıdır.','Trafikte de sabır, kuyrukta da sabır. Korna sabrın düşmanıdır.','Öfkeyle kalkan zararla oturur.'],
 ['Aziz cemaat, emanete hıyanet edilmez.','Size bırakılan bir söz, bir para, bir sır emanettir.','Esnafımız terazisini doğru tutsun, müşterimiz hakkını helal etsin.'],
 ['Değerli kardeşlerim, temizlik imandandır.','Sokağımızın çöpü de bizim, denizimizin plastiği de.','Sahile gidenler gelirken poşetlerini geri getirsin.'],
 ['Muhterem müminler, gençlerimiz emanetimizdir.','Onları dinleyin, kırmadan konuşun. Telefonu bırakıp göz göze bakın.','Bir gence vakit ayırmak, bir ömre yatırımdır.'],
 ['Kıymetli cemaat, yetimi, yaşlıyı, yalnızı unutmayalım.','Bu mahallede hiç kimse kapısı çalınmadan bayram etmemeli.','Hayırlı cumalar, Allah kabul etsin.']];
// ---------- iç mekân eşyaları (piksel) ----------
function regIK(){ var P=G.ICP; if(!P||!P.IK||P.IK.mihrab) return; var X=P.X, Y=P.Y, R=P.R, sh=P.sh, INK='#1b1424';
  P.IK.mihrab=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u-17,v-46,34,46,INK); R(c,u-16,v-45,32,45,'#2f6a7a'); for(var j=0;j<45;j+=4) for(var i=(j/4%2)*3;i<32;i+=6) R(c,u-16+i,v-45+j,2,2,'#4fa3b3');
    R(c,u-10,v-38,20,38,'#c9a24a'); R(c,u-8,v-34,16,34,'#7a5a20'); R(c,u-6,v-30,12,30,'#3a2a10'); R(c,u-10,v-41,20,3,'#e8c86a'); R(c,u-6,v-44,12,3,'#e8c86a'); R(c,u-2,v-46,4,2,'#e8c86a'); if(e) R(e,u-6,v-30,12,4,'rgba(255,220,140,.25)'); };
  P.IK.minber=function(c,e,o){ var u=X(o.x), v=Y(o.y); for(var s=0;s<6;s++){ R(c,u-14+s*4,v-4-s*4,6,4+s*4,s%2?'#8a6a3a':'#9a7a4a'); R(c,u-14+s*4,v-4-s*4,6,1,'#c9a46a'); } R(c,u+8,v-34,10,30,'#7a5a2a'); R(c,u+7,v-36,12,2,INK); R(c,u+9,v-44,8,8,'#2f6a7a'); R(c,u+12,v-50,2,6,'#c9a24a'); R(c,u+12,v-51,2,1,'#ffe08a'); };
  P.IK.kursu=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u-8,v-14,16,14,INK); R(c,u-7,v-13,14,13,'#8a6a3a'); R(c,u-7,v-13,14,2,'#c9a46a'); R(c,u-4,v-17,8,3,'#5a3a1a'); };
  P.IK.saf=function(c,e,o){ var y=Y(o.y), x0=X(o.x0), x1=X(o.x1); R(c,x0,y,x1-x0,1,'rgba(232,200,106,.55)'); };
  P.IK.avize=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u,v-60,1,20,'#c9a24a'); for(var i=0;i<12;i++){ var a=i/12*PI*2, xx=Math.round(u+Math.cos(a)*16), yy=Math.round(v-40+Math.sin(a)*5); R(c,xx,yy,2,2,'#ffe8a0'); if(e) R(e,xx-1,yy-1,4,4,'rgba(255,230,160,.5)'); } };
  P.IK.raf=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u-16,v-20,32,20,INK); R(c,u-15,v-19,30,19,'#6a4a2a'); for(var j=0;j<2;j++) for(var i=0;i<7;i++){ R(c,u-14+i*4,v-17+j*9,3,7,['#2f6a3a','#7a1a1a','#1f3a6a','#c9a24a'][(i+j)%4]); } };
}
DEFS.cami={id:'cami',name:'Yeditepe Camii',icon:'🕌',col:'#4fa3b3',glow:'rgba(120,200,220,1)',music:null,quiet:true,
  isOpen:function(){ var h=hr(); return h>=5&&h<23; },
  doorLabel:function(){ var vk=vakit(); return cumaVakti()?'Yeditepe Camii · CUMA':vk?'Yeditepe Camii · '+vk+' namazı':'Yeditepe Camii'; },
  doorTry:function(){ if(!this.isOpen()){ toast('Cami gece kapalı. Kapıda not: "Sabah namazında buluşalım."',2.8); return; } I.enterInterior('cami'); setTimeout(function(){ toast('Ayakkabılarını çıkardın, rafa koydun. Sessiz ol, burası huzur yeri.',3.2); },700); },
  build:function(){ regIK(); var W2=760, H2=460, cuma=cumaVakti(), vk=vakit();
    var S={w:W2,h:H2,pad:16,npcs:[],solids:[],acts:[],zoom:1,spawn:{x:380,y:H2-40}};
    S.exit={x:380,y:H2-18,label:'Dışarı çık',fn:function(){ I.exitInterior(); }};
    S.px={wall:'#efe6d2',wall2:'#2f6a7a',pat:'tile',floor:'#8a1f2a',floor2:'#c9a24a',fpat:'carpet',gloss:0.1,amb:'#f0e6d8',wains:22,
      walls:[{k:'window',x:120,y:16,w:26,h:30},{k:'window',x:220,y:16,w:26,h:30},{k:'window',x:540,y:16,w:26,h:30},{k:'window',x:640,y:16,w:26,h:30},{k:'frame',x:300,y:20,w:30,h:18,bg:'#2f5a3a'},{k:'frame',x:450,y:20,w:30,h:18,bg:'#2f5a3a'},{k:'clock',x:690,y:24}],
      lights:[{k:'pend',x:250,len:22,col:'#fff0c8',shade:'#c9a24a'},{k:'pend',x:510,len:22,col:'#fff0c8',shade:'#c9a24a'}],
      items:[{k:'mihrab',x:380,y:16,solid:false},{k:'minber',x:470,y:44,solid:false},{k:'kursu',x:290,y:40,solid:false},{k:'avize',x:380,y:230,solid:false},{k:'raf',x:690,y:420,solid:false}].concat([120,190,260,330,400].map(function(y){ return {k:'saf',x0:60,x1:700,y:y,solid:false}; }))};
    S.solids.push({x:340,y:0,w:80,h:30},{x:440,y:0,w:60,h:50});
    S.imam=I.mkNpc({name:'İmam Yusuf Hoca',x:cuma?470:vk?380:300,y:cuma?20:vk?62:70,col:'#f3efe6',pants:'#3a3540',style:'kasket',hair:'#f3efe6',face:PI/2,staff:true,beard:1});
    S.npcs.push(S.imam);
    if(cuma){ for(var r=0;r<4;r++) for(var k=0;k<9;k++){ if(Math.random()<0.18) continue; var x=110+k*62+(r%2)*8, y=130+r*68; if(Math.abs(x-380)<30&&r===3) continue;
        S.npcs.push(I.mkNpc({x:x,y:y,sit:true,face:-PI/2,col:pk(['#f3efe6','#5a6e8a','#3a3540','#2c3e50','#7f8c8d','#6d5a43','#e8e0d0']),pants:pk(['#2c3e50','#3a3540','#5a5a5a']),style:pk(['kasket','bald','short','short']),hair:pk(['#d9d9d9','#2a1a10','#5a3a22','#1b1b1b']),male:true,cemaat:1})); } }
    else if(vk){ S.imam.face=-PI/2; var nR=(vk==='Akşam'||vk==='Yatsı')?2:1; for(var r2=0;r2<nR;r2++) for(var k2=0;k2<8;k2++){ if(Math.random()<0.35) continue; var x2=150+k2*62+(r2%2)*8, y2=130+r2*68; if(Math.abs(x2-380)<30) continue;
        S.npcs.push(I.mkNpc({x:x2,y:y2,sit:true,face:-PI/2,col:pk(['#f3efe6','#5a6e8a','#3a3540','#2c3e50','#7f8c8d','#6d5a43']),pants:pk(['#2c3e50','#3a3540','#5a5a5a']),style:pk(['kasket','bald','short']),hair:pk(['#d9d9d9','#2a1a10','#1b1b1b']),male:true,cemaat:1})); } }
    else { S.npcs.push(I.mkNpc({x:200,y:300,sit:true,face:-PI/2,col:'#5a6e8a',style:'kasket',hair:'#d9d9d9',male:true}),I.mkNpc({x:560,y:220,sit:true,face:-PI/2,col:'#3a3540',style:'bald',male:true})); }
    S.vk=vk; S.ni=0; S.nt=2;
    S.cuma=cuma; S.vi=Math.floor(Math.random()*VAAZ.length); S.vt=3; S.vline=0;
    S.acts.push({label:cuma?'Saflara katıl (Cuma namazı)':vk?'Cemaate katıl ('+vk+' namazı)':'Sessizce otur, dinlen',x:380,y:330,r:60,pri:4.5,fn:function(){ katil(S); }});
    S.acts.push({label:'İmam Yusuf Hoca',r:44,pri:3.6,at:function(){ return S.imam; },fn:function(){ if(G.__imamMenu) __imamMenu(); else toast('Hoca: "Hoş geldin evlat. Hayırlı olsun."',2.6); }});
    S.acts.push({label:'Sadaka kutusu (₺20)',x:690,y:400,r:40,pri:3.2,fn:function(){ if(money<20){ toast('Cebinde 20 yok. Niyetin yeter.',2.2); return; } money-=20; if(G.repChange) repChange(districtAt(pl.x,pl.y),1); toast('Kutuya bıraktın. Kimse görmedi; zaten görmemesi gerekiyordu.',2.8); }});
    S.update=function(dt){ if(S.vk&&!S.cuma){ S.imam.namaz=true; S.nt-=dt; if(S.nt<=0){ S.imam.say=NAMAZ[S.ni%NAMAZ.length]; S.imam.sayT=3.6; S.ni++; S.nt=S.ni%NAMAZ.length===0?14:4.2; } return; } if(!S.cuma) return; S.vt-=dt; if(S.vt<=0){ var L=VAAZ[S.vi]; if(S.vline<L.length){ S.imam.say=L[S.vline]; S.imam.sayT=5.2; S.vline++; S.vt=5.8; } else { S.vi=(S.vi+1)%VAAZ.length; S.vline=0; S.vt=9; } } };
    S.sub=function(){ return S.cuma?'Cuma · Hutbe: İmam Yusuf Hoca':S.vk?S.vk+' namazı · İmam Yusuf Hoca kıldırıyor':'Sessiz · 05:00–23:00'; };
    return S; }};
function katil(S){ if(!G.oturDbg){ toast('Saflara katıldın.',2); return; } var I2=IN.INT; if(!I2) return; var P=I2.p;
  var o={x:380,y:330,a:-PI/2,dur:S.cuma?22:S.vk?16:12,lines:S.cuma?['...','(Hutbeyi dinliyorsun)','Âmin.']:S.vk?['Allahu ekber...','(Rükû... secde...)','Esselamü aleyküm ve rahmetullah.']:['...','(Sessizlik. Uzaktan bir güvercin.)','Huzur.'],npc:[],healRate:S.cuma?1.5:2,
    doneMsg:S.cuma?'Namaz kılındı. Cemaat birbirine "hayırlı cumalar" diyor.':S.vk?(S.vk+' namazı kılındı. Yusuf Hoca: "Allah kabul etsin."'):'İçin rahatladı.',end:function(){ if(G.heat>0) heat=Math.max(0,heat-1); if(G.repChange) repChange(districtAt(pl.x,pl.y),S.cuma?3:1); if(S.cuma){ S.npcs.forEach(function(n){ if(n.cemaat&&Math.random()<0.4){ n.say=pk(['Hayırlı cumalar.','Allah kabul etsin.','Cumanız mübarek olsun.']); n.sayT=3; } }); if(G.civilPost&&Math.random()<0.4) civilPost('@yeditepe_camii','Bugünkü hutbemiz: komşuluk ve sabır. Katılan tüm cemaatimize teşekkür ederiz. Hayırlı cumalar. 🕌',{likes:420,good:true}); } }};
  if(G.oturStart){ oturStart(o); return; } toast('Saflara katıldın.',2); }
// kapı: Yeditepe Camii özel binası
G.onBoot.push(function(){ try{ var b=buildings.filter(function(b){ return b.kind==='mosque'; })[0]; if(b&&IN.visDoor) IN.visDoor('cami',b); }catch(e){ console.warn('cami kapı',e); } });
// Cuma: camiye giden cemaat (dışarıda) + duyuru
var CUMA={on:false,said:-1};
updHooks.push(function(){ var c=cumaVakti(); if(c&&!CUMA.on){ CUMA.on=true; var d=G.dayCount||0; if(CUMA.said!==d){ CUMA.said=d; if(G.notify) notify('🕌 Yeditepe Camii','Cuma namazı vakti. Hutbe: İmam Yusuf Hoca. Cemaat toplanıyor.','#4fa3b3'); } }
  if(!c&&CUMA.on) CUMA.on=false;
  if(c&&G.peds&&Math.random()<0.02){ var D=DEFS.cami&&DEFS.cami.door; if(!D) return; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.male&&!p.cop&&!p.storyAI&&p.state==='walk'&&!p.cumaGo&&Math.hypot(p.x-D.x,p.y-D.y)<700&&Math.random()<0.15){ p.cumaGo=1; p.tx=D.x; p.ty=D.y; if(p.path) p.path=null; } } } });

// ================= KÜÇÜK MEZARLIK (Yenişehir kuzeyi, servi ağaçları) =================
var MZ=null;
G.onBoot.push(function(){ try{ var bi=13, bj=5, ox=bi*BP+4, oy=bj*BP+4; if(!G.specials||specials[bi+','+bj]!=='mezarlik') return; // game.js'te özel blok
  MZ={x:(ox+2)*T,y:(oy+2)*T,x0:ox*T,y0:oy*T,stones:[]}; var r=mulberry(1453);
  for(var q=0;q<26;q++){ var sx=ox*T+20+r()*(4*T-40), sy=oy*T+24+r()*(4*T-48); if(Math.hypot(sx-MZ.x,sy-MZ.y)<30) continue; MZ.stones.push({x:sx,y:sy,v:Math.floor(r()*3)}); }
  for(var t2=0;t2<6;t2++) trees.push({x:ox*T+10+(t2%3)*(4*T-20)/2,y:oy*T+(t2<3?10:4*T-10),r:9,c:'#1f4a2a',servi:1});
  }catch(e){ console.warn('mezarlık',e); } });
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ if(!MZ||MZ.x<wx0-300||MZ.x>wx1+300||MZ.y<wy0-300||MZ.y>wy1+300) return; MZ.stones.forEach(function(s){ if(!s._o) s._o={s:s,draw:drawStone}; push(s.x,s.y,3,s._o); }); if(!MZ._g) MZ._g={draw:drawGate}; push(MZ.x0+2*T,MZ.y0+4*T-4,6,MZ._g); });
function drawStone(ax,ex,u,v,night,o){ var s=o.s, r=function(x,y,w,h,c){ ax.fillStyle=c; ax.fillRect(Math.round(u+x),Math.round(v+y),w,h); };
  r(-5,0,11,3,'rgba(0,0,0,.25)'); r(-4,-1,9,3,'#5a7a3a'); /* toprak/çimen */ if(s.v===0){ r(-2,-11,5,11,'#1b1424'); r(-1,-10,3,10,'#d8d2c4'); r(-1,-12,3,2,'#d8d2c4'); r(0,-13,1,1,'#d8d2c4'); } else if(s.v===1){ r(-2,-9,5,9,'#1b1424'); r(-1,-8,3,8,'#c9c2b4'); r(-2,-10,5,2,'#9aa3ad'); } else { r(-3,-7,7,7,'#1b1424'); r(-2,-6,5,6,'#bdb6a8'); r(-1,-7,3,1,'#bdb6a8'); }
  if(PX.snowK>0.3) r(-2,-13+(s.v*2),5,1,'#f4f6fb'); }
function drawGate(ax,ex,u,v,night){ var r=function(x,y,w,h,c){ ax.fillStyle=c; ax.fillRect(Math.round(u+x),Math.round(v+y),w,h); }; r(-20,-22,4,22,'#9aa3ad'); r(16,-22,4,22,'#9aa3ad'); r(-20,-24,40,3,'#7a8288'); r(-12,-30,24,7,'#1b1424'); r(-11,-29,22,5,'#2f5a3a'); if(PX.microText) PX.microText('KABRİSTAN',function(x,y){ r(-10+x*0.5,-28+y*0.5,1,1,'#f3e6c8'); }); }
interactProviders.push(function(){ if(!MZ||pl.veh) return null; if(Math.hypot(pl.x-MZ.x,pl.y-MZ.y)>2*T) return null; return {label:'Kabristan: Fatiha oku',pri:3,x:MZ.x,y:MZ.y,fn:function(){ toast(pk(['Bir taşın üstünde: "Hayatı mahalleye hizmetle geçti." Sessizce durdun.','Rüzgâr servilerde dolaştı. Bir süre kimse konuşmadı.','Taşta: "Çayını hep demli içerdi." Hüseyin Abi\'nin ustası olmalı.']),4); if(G.heat>0) heat=Math.max(0,heat-0.3); }}; });
G.MEZARLIK=function(){ return MZ; };
})();
