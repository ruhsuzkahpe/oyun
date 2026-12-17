// insan.js — Hazır çizilmiş karakter sayfaları (gorsel/kar_*.png): oyuncu, sokaktaki insanlar, iç mekân personeli.
// Her sayfa 4 satır (ön, sola, sağa, arka) × 5 kare (duruş + 4 yürüme). Bazı sayfalar geniş (kestaneci arabası, saz, süpürge).
// Oyuncu + sıradan erkek/kız/genç/amca/teyze/futbolcu kıyafet-saç-ten renkleriyle boyanır (kar_*_s.png sınıf haritası).
// Erkek gövdesinde ek animasyonlar: koşma, yumruk, düşme, oturma. İmam vakit namazında kıyam-rükû-secde yapar.
// Sayfalar yüklenemezse ya da eski karakter seçiliyse eski (koddan çizilen) karakterler kullanılır.
(function(){ var G=window, PX=G.PX; if(!PX) return;
var M=null, SRC={}, ready=false, M2=null, SRC2={};
function img(src){ return new Promise(function(res){ var i=new Image(); i.onload=function(){ res(i); }; i.onerror=function(){ res(null); }; i.src=src; }); }
function px(i){ var c=document.createElement('canvas'); c.width=i.width; c.height=i.height; var g=c.getContext('2d'); g.drawImage(i,0,0); return g.getImageData(0,0,c.width,c.height); }
fetch('gorsel/kar.json').then(function(r){ return r.json(); }).then(function(m){ M=m;
  return Promise.all(Object.keys(m).map(function(k){ return Promise.all([img('gorsel/kar_'+k+'.png'),img('gorsel/kar_'+k+'_s.png')]).then(function(a){ if(a[0]&&a[1]) SRC[k]={a:px(a[0]),s:px(a[1]),fw:m[k].fw||22,fh:m[k].fh||33}; }); })); })
  .then(function(){ ready=!!(SRC.erkek&&SRC.kiz); }).catch(function(){ ready=false; });
/* 2 kat çözünürlük (HD katman) */
fetch('gorsel/kar2.json').then(function(r){ return r.json(); }).then(function(m){ M2=m;
  return Promise.all(Object.keys(m).map(function(k){ return Promise.all([img('gorsel/kar2_'+k+'.png'),img('gorsel/kar2_'+k+'_s.png')]).then(function(a){ if(a[0]&&a[1]) SRC2[k]={a:px(a[0]),s:px(a[1]),fw:m[k].fw,fh:m[k].fh}; }); })); }).catch(function(){});
function rgb(h){ if(!h||h[0]!=='#') return null; if(h.length===4) h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]; var n=parseInt(h.slice(1,7),16); return [n>>16&255,n>>8&255,n&255]; }
var RECOLOR={erkek:1,kiz:1,genc:1,amca:1,teyze:1,futbolcu:1,erkek_kos:1,erkek_yum:1,erkek_dus:1,erkek_otur:1}, OVL={erkek:1,kiz:1,genc:1,erkek_kos:1,erkek_yum:1,erkek_dus:1,erkek_otur:1};
var CACHE=new Map();
/* bir görünüm için boyanmış sayfa (tek tuval) */
function build(kind,L,hi){ var S=hi?SRC2[kind]:SRC[kind], m=hi?M2[kind]:M[kind], Q=(m&&m.sc)||1, W=S.a.width, H=S.a.height, FW=S.fw, FH=S.fh, src=S.a.data, cls=S.s.data, ref=m.ref||{};
  var c=document.createElement('canvas'); c.width=W; c.height=H; var g=c.getContext('2d'), out=g.createImageData(W,H), d=out.data; d.set(src);
  if(RECOLOR[kind]&&L){
    var T={1:rgb(L.skin),2:rgb(L.style==='bald'?L.skin:(L.style==='scarf'&&L.scarf?L.scarf:L.hair)),3:rgb(L.top),4:rgb(L.bot),7:rgb(L.hat),8:rgb(L.scarf)}, R={1:ref.skin,2:ref.hair,3:ref.shirt,4:ref.pants,7:ref.hat,8:ref.scarf};
    for(var i=0;i<src.length;i+=4){ if(!src[i+3]) continue; var k=Math.round(cls[i]/30), t=T[k], rf=R[k]; if(!t||!rf) continue;
      var lum=0.3*src[i]+0.59*src[i+1]+0.11*src[i+2], f=Math.max(0.3,Math.min(1.25,lum/rf)); d[i]=Math.min(255,t[0]*f); d[i+1]=Math.min(255,t[1]*f); d[i+2]=Math.min(255,t[2]*f); }
    /* şapka / kasket / boyun atkısı: başın üstüne birkaç piksel */
    var hat=OVL[kind]&&(L.style==='cap'||L.style==='kasket')?rgb(L.style==='cap'?(L.capCol||'#c0392b'):'#5a4a3a'):null, nk=OVL[kind]&&L.scarfOn?rgb(L.scarf||'#c0392b'):null;
    if((hat||nk)&&m.fr) for(var r=0;r<4;r++) for(var cc=0;cc<5;cc++){ var F=m.fr[r*5+cc], ox=cc*FW, oy=r*FH, y, x, j; if(!F) continue;
      if(hat){ for(y=F.ht;y<F.ht+3*Q;y++) for(x=F.hx0;x<=F.hx1;x++){ j=((oy+y)*W+ox+x)*4; if(!d[j+3]) continue; var sh=y<F.ht+Q?1.15:y>=F.ht+2*Q?0.8:1; d[j]=hat[0]*sh; d[j+1]=hat[1]*sh; d[j+2]=hat[2]*sh; }
        var bx0=F.hx0-(r===1?2*Q:r===0?Q:0), bx1=F.hx1+(r===2?2*Q:r===0?Q:0); if(L.style==='cap'&&r!==3) for(var by=F.ht+3*Q;by<F.ht+4*Q;by++) for(x=bx0;x<=bx1;x++){ if(x<0||x>=FW) continue; j=((oy+by)*W+ox+x)*4; if(r===0&&x>F.hx0+Q&&x<F.hx1-Q) continue; d[j]=hat[0]*0.7; d[j+1]=hat[1]*0.7; d[j+2]=hat[2]*0.7; d[j+3]=255; } }
      if(nk){ for(y=F.neck;y<F.neck+2*Q;y++) for(x=0;x<FW;x++){ j=((oy+y)*W+ox+x)*4; if(!d[j+3]||Math.round(cls[j]/30)!==3) continue; d[j]=nk[0]; d[j+1]=nk[1]; d[j+2]=nk[2]; } } } }
  g.putImageData(out,0,0); return {c:c,mc:null}; }
function mirror(e){ if(e.mc) return e.mc; var c=document.createElement('canvas'); c.width=e.c.width; c.height=e.c.height; var g=c.getContext('2d'); g.translate(c.width,0); g.scale(-1,1); g.drawImage(e.c,0,0); return e.mc=c; }
function sheet(kind,L,hi){ var key=(hi?'2|':'')+(RECOLOR[kind]?kind+'|'+L.top+'|'+L.bot+'|'+L.hair+'|'+L.skin+'|'+L.style+'|'+(L.scarfOn?L.scarf:'')+'|'+(L.style==='scarf'?L.scarf:'')+'|'+(L.capCol||''):kind), e=CACHE.get(key);
  if(!e){ e=build(kind,L,hi); CACHE.set(key,e); if(CACHE.size>220) CACHE.delete(CACHE.keys().next().value); } return e; }

/* ---------- kim hangi sayfayı giyer ---------- */
var GREY=/^#(d9d9d9|9a9a9a|ddd|dddddd|cfcfcf|f3efe6|ffffff|c8c8c8|e0e0e0|bdbdbd|aaaaaa|ccc|cccccc)$/i;
var NAMEMAP=[[/Hoca|İmam/,'imam'],[/^Dr\.|Doktor/,'doktor'],[/Hemşire/,'hemsire'],[/^PT /,'sporcu'],[/Garson|Çaycı|Krupiye Sinan/,'garson'],[/Komiser/,'sivil'],[/^Memur /,'memur'],
  [/Reis\b|Balıkçı/,'balikci'],[/Tefeci/,'mafya'],[/Patron/,'patron'],[/Koruma|Kapıcı/,'esofman'],[/Zarcı/,'kapusonlu'],[/^Emekli /,'dede'],[/Necmi/,'emekli'],[/Teyze/,'teyze'],
  [/Bekir Usta|Çırak Emre|Tamirci/,'tamirci'],[/Celal Usta|Çırak Yusuf|Kebapçı|Aşçı/,'asci'],[/Kemal Usta|Berber|Eczacı/,'eczaci'],[/Dansçı/,'sarkici'],[/Kestaneci/,'kestane'],[/^(Simitçi|Manav|Midyeci) /,'esnaf'],[/Kurye/,'kurye'],[/Plakçı/,'genc']];
function hv(p,n){ var x=Math.sin(((p.id||0)*1000+(n||0)*7.13)*12.9898)*43758.5453; return x-Math.floor(x); }
function isFemale(p,lk){ if(p.male===false) return true; if(p.male===true) return false; var s=lk.style; return s==='long'||s==='bun'||s==='scarf'||s==='uzun'; }
function kindOf(p,lk){ var k=p.hdKind; if(k) return SRC[k]?k:null; var nm=p.name||'', i, h=hv(p);
  for(i=0;i<NAMEMAP.length;i++) if(NAMEMAP[i][0].test(nm)) return NAMEMAP[i][1];
  var fem=isFemale(p,lk);
  if(p.kid) return fem?(h<0.5?'cocukkiz':'kizcocuk2'):(SRC.oglan?'oglan':null);
  if(p.cop) return h<0.7?'polis2':'polis';
  if(p.medic) return fem?'hemsire':'doktor';
  if(p.thief) return 'kapusonlu';
  if(p.musician==='saz') return 'sazci';
  if(p.vendor==='kestane') return 'kestane';
  if(p.vendor) return fem?'teyze':(p.vendor==='cay'?'garson':'esnaf');
  if(p.fbi!==undefined&&p.side!==undefined) return 'futbolcu';
  if(p.podium) return 'sarkici';
  if(G.__intId==='spor'&&!p.staff) return fem?'kiz':(h<0.55?'sporcu':'esofman');
  if(p.gang) return h<0.3?'kapusonlu':h<0.5?'esofman':h<0.65?'deri':h<0.8?'sapkali':'mafya';
  var old=p.age==='yasli'||GREY.test(lk.hair||''), jk=(p.res&&p.res.jk)||p.job||'';
  if(old) return fem?(h<0.45?'teyze':h<0.8?'nine':'tesettur'):(h<0.25?'emekli':h<0.5?'amca':h<0.75?'dede2':'dede');
  if(fem){ if(jk==='hemsire') return 'hemsire'; if(lk.style==='scarf') return 'tesettur'; if(jk==='turist') return 'platin'; return h<0.08?'platin':h<0.13?'tesettur':h<0.2?'goth':h<0.27?'sarisin':h<0.34?'tesettur2':h<0.43?'uzunsac':h<0.47?'punk':h<0.55?'trenckot':'kiz'; }
  switch(jk){
    case 'garson': return 'garson'; case 'kurye': return 'kurye'; case 'hemsire': return 'doktor'; case 'berber': return 'eczaci'; case 'balikci': return 'balikci'; case 'turist': return h<0.5?'turist':'polo';
    case 'usta': case 'isci': return h<0.4?'tamirci':h<0.8?'insaatci':'copcu';
    case 'esnaf': return h<0.45?'esnaf':h<0.7?'kasap':'erkek';
    case 'sporcu': return h<0.6?'sporcu':'esofman';
    case 'ogrenci': return h<0.3?'genc':h<0.45?'esofman':h<0.65?'sapkali':'erkek';
  }
  return h<0.08?'genc':h<0.13?'esofman':h<0.14?'asker':h<0.22?'esofmanli':h<0.3?'deri':h<0.38?'sapkali':h<0.46?'gomlekli':h<0.5?'polo':h<0.53?'taraftar':'erkek'; }
function lookOf(p,isPl){ if(isPl){ var L=G.plLook||{}; return {skin:L.skin,hair:L.hair,top:L.shirt,bot:L.pants,style:L.style,scarf:L.scarf,scarfOn:L.scarfOn}; }
  var lk=PX.pedLook(p); return {skin:lk.skin,hair:lk.hair,top:lk.col,bot:lk.pants,style:lk.style,scarf:lk.scarf,scarfOn:false,capCol:null,_lk:lk}; }
/* yön: ekran açısı → satır (0 ön, 1 sola, 2 sağa, 3 arka); arka satırı sola giderken aynalanır */
function rowOf(a,raw){ var sa=(!raw&&G.isoAng)?isoAng(a):a, c=Math.cos(sa), s=Math.sin(sa); if(s<-0.3) return c<0?-3:3; if(c<-0.42) return 1; if(c>0.42) return 2; return 0; }
var NAMAZ=[[0,6],[1,3],[0,2],[2,3],[3,2],[2,3],[3,4]], NT=23;
function namazCol(){ var t=((G.time||0)%NT), i; for(i=0;i<NAMAZ.length;i++){ if(t<NAMAZ[i][1]) return NAMAZ[i][0]; t-=NAMAZ[i][1]; } return 0; }
function pick(kind,L,r,col,scale,oy){ var S=SRC[kind]; if(!S) return null; var e=sheet(kind,L), mir=r<0; r=Math.abs(r); var FW=S.fw, FH=S.fh, sc=scale||1, cc=mir?4-col:col;
  var o={c:mir?mirror(e):e.c, sx:cc*FW, sy:r*FH, w:FW, h:FH, dw:Math.round(FW*sc), dh:Math.round(FH*sc), oy:oy||0};
  var S2=SRC2[kind]; if(S2&&(!G.PX.hdOn||PX.hdOn())){ var e2=sheet(kind,L,true); o.c2=mir?mirror(e2):e2.c; o.sx2=cc*S2.fw; o.sy2=r*S2.fh; o.w2=S2.fw; o.h2=S2.fh; o.dw2=Math.round(S2.fw*sc); o.dh2=Math.round(S2.fh*sc); }
  return o; }
function off(){ return !ready||(G.settings&&settings.eskiKarakter); }
function small(k){ return k==='cocukkiz'||k==='sunnet'; }
G.insanHD={ ok:function(){ return !off(); },
  /* p: kişi, isPl: oyuncu mu, a: yön, moving: yürüyor mu, fr: yürüme karesi, raw: açı zaten ekran açısı (iç mekân), sit: oturuyor */
  frame:function(p,isPl,a,moving,fr,raw,sit){ if(off()) return null; var L=lookOf(p,isPl), kind=isPl?((L.style==='long'||L.style==='bun')?'kiz':'erkek'):kindOf(p,L._lk);
    if(!kind||!SRC[kind]) return null;
    if(kind==='futbolcu'){ L.top=p.col||L.top; L.bot=p.pants||L.bot; }
    var r=rowOf(a,raw), col=moving?(((fr|0)%4)+4)%4+1:0, sc=small(kind)?0.74:1, q=isPl?G.pl:p;
    if(kind==='imam'&&p.namaz&&SRC.imam_namaz) return pick('imam_namaz',L,r,namazCol(),1,0);
    if(isPl&&kind==='erkek'&&G.__inInterior&&G.oturDbg){ var st=oturDbg.st(); if(st&&st.ph==='act'&&st.o&&st.o.anim){ var tt=(G.time||0), an=st.o.anim;
      if(an==='dambil'&&SRC.erkek_spor) return pick('erkek_spor',L,2,[0,1,2,1,0,3,3,0][Math.floor(tt*2.2)%8]);
      if(an==='sinav'&&SRC.erkek_spor) return pick('erkek_spor',L,r===1||r===-3?-1:1,[0,1,2,1][Math.floor(tt*2.6)%4]);
      if(an==='yumruk'&&SRC.erkek_yum) return pick('erkek_yum',L,r,[1,2,3,4][Math.floor(tt*5)%4]); } }
    if(kind==='erkek'&&q){
      var pun=q.punch||0, atk=isPl?(q.atk||0):0;
      if(pun>0&&SRC.erkek_yum) return pick('erkek_yum',L,r,pun>0.08?2:3);
      if(atk>0&&SRC.erkek_yum) return pick('erkek_yum',L,r,4);
      if(!isPl&&p.state==='fight'&&SRC.erkek_yum) return pick('erkek_yum',L,r,((G.time||0)*2+(p.id||0)*3)%2<1?0:1);
      var run=isPl?(moving&&((G.held&&held.run)||(G.keys&&keys.shift))):(moving&&(p.state==='flee'||p.state==='run'||p.state==='chase'));
      if(run&&SRC.erkek_kos) return pick('erkek_kos',L,r,col||1);
      if(sit&&SRC.erkek_otur) return pick('erkek_otur',L,r,3,1,1);
    }
    if(sit){ var o=pick(kind,L,r,0,sc,0); o.h-=9; o.dh=Math.round(o.h*sc); o.oy=-2; if(o.c2){ o.h2-=18; o.dh2=Math.round(o.h2*sc); } return o; }
    return pick(kind,L,r,col,sc,0); },
  /* yerde yatan: erkek gövdesinde düşme animasyonu, diğerlerinde ön karenin yatırılmışı */
  dead:function(p){ if(off()) return null; var L=lookOf(p,false), kind=kindOf(p,L._lk); if(!kind||!SRC[kind]) return null;
    var r=rowOf(p.a||0,false);
    if(kind==='erkek'&&SRC.erkek_dus){ var f=Math.min(4,Math.floor((p.die||0)/0.13)); return pick('erkek_dus',L,r,f); }
    var o=pick(kind,L,0,0,small(kind)?0.74:1); o.rot=true; return o; },
  dbg:function(){ return {ready:ready,kinds:Object.keys(SRC),cache:CACHE.size}; }, kindOf:function(p){ return kindOf(p,PX.pedLook(p)); } };

/* ---------- kestaneci (akşamüstü seyyar) ---------- */
if(G.VENDOR_ITEM) VENDOR_ITEM.kestane={n:'Kestane',c:8,hp:14};
if(G.VENDOR_CALL) VENDOR_CALL.kestane=['Kestaneee! Közde sıcak kestane!','Kestane kebap, cebini ısıtır!','Mis gibi kestane, gel abi gel!'];

/* ---------- mahalle sahneleri: düğün fotoğrafı (gelin + damat) ve sünnet çocuğu ---------- */
var SC={t:90+Math.random()*120, list:[]};
var DUGUN=['Gülümseyin! Bir, iki, üç...','Damat biraz daha yaklaş, ayıp değil!','Ömür boyu mutluluklar!','Gelin hanım çok güzel olmuş maşallah!'], SUNNET=['Maşallah aslanım, erkek oldun!','Bugün onun günü, harçlığını eksik etmeyin!','Davul zurna akşama!'];
function scenePed(x,y,o){ var n0=peds.length, p=makePed(x,y,false); if(peds.length===n0) peds.push(p); for(var k in o) p[k]=o[k]; p.state='talk'; p.talkT=999; p.keep=true; p.pers='sakin'; p.vendor=null; p.gang=null; return p; }
function startScene(force){ if(!G.randomSidewalkPoint||!G.makePed||!G.peds) return; var h=G.gameHour?gameHour():12; if(!force&&(h<11||h>19)) return;
  var w=randomSidewalkPoint(pl.x,pl.y,force?120:220,force?200:380); if(!w) return; var x=w.x, y=w.y, L=[], kind=force||(Math.random()<0.6?'dugun':'sunnet');
  if(kind==='dugun'){ L.push(scenePed(x,y,{hdKind:'gelin',male:false,a:Math.PI/2,name:'Gelin'})); L.push(scenePed(x+14,y+2,{hdKind:'damat',male:true,a:Math.PI/2,name:'Damat'}));
    L.push(scenePed(x+7,y+34,{male:Math.random()<0.5,a:-Math.PI/2,name:'Fotoğrafçı'})); L.push(scenePed(x-16,y+16,{male:false,age:'yasli',a:0})); }
  else { L.push(scenePed(x,y,{hdKind:'sunnet',male:true,kid:true,a:Math.PI/2,name:'Sünnet çocuğu'})); L.push(scenePed(x-14,y-2,{male:true,a:Math.PI/2})); L.push(scenePed(x+14,y-2,{male:false,a:Math.PI/2})); }
  var key='sc'+Math.random(); SC.list.push({k:kind,L:L,T:100,sT:2,key:key}); if(G.sahneDugun) try{ sahneDugun(key,x,y,kind); }catch(e){} }
if(G.updHooks) updHooks.push(function(dt){ if(!G.started||!G.pl) return;
  if(!pl.veh&&!G.__inInterior){ SC.t-=dt; if(SC.t<=0){ SC.t=260+Math.random()*240; if(SC.list.length<1) startScene(SC.force); SC.force=null; } }
  for(var i=SC.list.length-1;i>=0;i--){ var s=SC.list[i], A=s.k==='dugun'?DUGUN:SUNNET; s.T-=dt; s.sT-=dt;
    if(s.sT<=0&&s.L[0]&&peds.indexOf(s.L[0])>=0){ s.sT=5+Math.random()*4; var who=s.L[(Math.random()*s.L.length)|0]; if(who&&!who.say&&G.say) say(who,A[(Math.random()*A.length)|0],2.8); }
    if(s.T<=0){ s.L.forEach(function(p){ p.keep=false; p.talkT=0; p.state='walk'; p.path=null; }); if(s.key&&G.sahneProp) sahneProp.clear(s.key); SC.list.splice(i,1); } } });
G.insanSahne=function(k){ SC.t=0; SC.force=k||'dugun'; };

/* ---------- itfaiye: yanıp hurdaya dönen aracın başına gelir, enkazı söndürür ---------- */
var ITF={cd:0,list:[],chk:0}, ITF_L=['Çekilin! Geri durun!','Hortumu aç, hortumu!','Kimse yaralı mı?','Bu arabayı kim bu hale getirdi ya?','Söndü, söndü. Dağılın artık.'];
if(G.updHooks) updHooks.push(function(dt){ if(!G.started||!G.pl||!G.vehicles) return; ITF.cd-=dt; ITF.chk-=dt;
  if(ITF.chk<=0&&ITF.cd<=0&&!G.__inInterior){ ITF.chk=1; for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(!v.dead||v._itf||v.type==='tekne'||v.type==='jetski') continue; if(Math.hypot(v.x-pl.x,v.y-pl.y)>520) continue; v._itf=1; ITF.cd=80; ITF.list.push({v:v,t:7,L:null,T:0}); if(G.sahneItfaiye) try{ sahneItfaiye('itf'+Math.random(),v); }catch(e){} break; } }
  for(var j=ITF.list.length-1;j>=0;j--){ var o=ITF.list[j];
    if(!o.L){ o.t-=dt; if(o.t<=0){ o.L=[]; for(var k=0;k<2;k++){ var a=Math.random()*6.28, p=scenePed(o.v.x+Math.cos(a)*26,o.v.y+Math.sin(a)*26,{hdKind:'itfaiye',male:true,name:'İtfaiyeci'}); p.a=Math.atan2(o.v.y-p.y,o.v.x-p.x); o.L.push(p); } if(G.say) say(o.L[0],'İtfaiye! Çekilin, söndürüyoruz!',2.6); o.T=26; o.sT=3; } continue; }
    o.T-=dt; o.sT-=dt; if(o.sT<=0){ o.sT=4+Math.random()*3; var w=o.L[(Math.random()*2)|0]; if(w&&G.say&&!w.say) say(w,ITF_L[(Math.random()*ITF_L.length)|0],2.4); }
    if(Math.random()<dt*18&&G.addPart) addPart(o.v.x+(Math.random()-0.5)*14,o.v.y+(Math.random()-0.5)*10,(Math.random()-0.5)*20,-25-Math.random()*20,0.9,6,'rgba(220,230,240,.55)',8);
    if(o.T<=0){ o.L.forEach(function(p){ p.keep=false; p.talkT=0; p.state='walk'; p.path=null; }); ITF.list.splice(j,1); } } });

/* ---------- Eşiyok: oyuna ilk girişte karşılayan, oyunu anlatan gizemli adam ---------- */
var ES_KEY='ys_esiyok_v1', ESF={n:'Eşiyok',col:'#c8b48a',pants:'#2b2b2b',skin:'#e0ac85',hair:'#3a2a1a',style:'short',tc:'#ffd23f',sun:1};
function esiyokSoyle(){ var ad=(G.plAd&&plAd())||'', A=ad||'yabancı', E=ESF, p=null;
  try{ var w=G.randomSidewalkPoint?randomSidewalkPoint(pl.x,pl.y,26,60):null; p=scenePed(w?w.x:pl.x+30,w?w.y:pl.y+10,{hdKind:'dedektif',male:true,name:'Eşiyok'}); p.a=Math.atan2(pl.y-p.y,pl.x-p.x); }catch(e){}
  var hayat=[[E,"Kumarhanede rulet döner. Kim kazanır, kim kaybeder... Kasanın kime ait olduğunu bilsen şaşırırsın."],
    [E,"Ezan okununca camiye git. Yusuf İmam cemaatle namaz kıldırır. Saflarda kimin yanında durduğuna dikkat et."],
    [E,"Gece Kulüp Martı'da takıl. Müzik yüksek, ışıklar loş. İnsanlar orada gündüz söylemediklerini söyler."],
    [E,"Sahile in, olta at. Balık tutan adam her şeyi görür ama kimse ondan şüphelenmez. Bunu aklında tut."],
    [E,"Demir Spor'da PT Burak'la çalış. Bu şehirde güçlü olmak işine yarayacak, ne zaman olduğunu sonra anlarsın."],
    [E,"Mahalle seni izliyor. İyilik yaparsan kapılar açılır, kötülük yaparsan polis yıldızları yanar. Ama bil ki bazı kapılar sadece karanlıkta açılır."]];
  /* kısa intro (4 satır): kontrol 10 sn içinde oyuncuda. Uzun konuşma (sorular, şehir ipuçları) ilk görev sırasında ikinci buluşmaya ve bilinmeyen numara mesajlarına dağıtıldı */
  G.__esUzun=[[E,"Görevlerin bir hikâye anlatacak. Hikâyenin sonunda kimin iyi, kimin kötü olduğuna sen karar vereceksin. Ya da sana öyle olduğunu düşündürecekler.",{opts:[
      {t:'Görevler dışında ne yapabilirim?',next:hayat.concat([['sen',"Peki sana nasıl ulaşacağım?"],[E,"Ulaşamazsın. Biz seni buluruz."]])},
      {t:'Biz mi? Kimsiniz siz?',next:[[E,"Sorulara cevap vermek benim işim değil. Sormak senin işin. Doğru soruları sorarsan cevaplar kendiliğinden gelir."],[E,"Rulet, cami, kulüp, balık, spor... Şehir sana ne isterse onu sunar. Sen sadece gözlerini açık tut."],[E,"Bir dahaki sefere sen beni aramayacaksın. Biz seni buluruz."]]}]}],
    [E,"Hoşça kal, "+(ad||"yabancı")+". Bu konuşma hiç yaşanmadı."]];
  G.__esMesaj=["Yeditepe haritada küçük görünür ama her sokağın altında başka bir sokak vardır.","Hüseyin Abi'yi dinle. Ama her söylediğine inanma."].concat(hayat.map(function(h){ return h[1]; }));
  var L=[[E,(ad||"Yabancı")+". Dosyanda eski bir isim yazıyor, neyse. Bana Eşiyok derler."],
    ['sen',"Ne dosyası? Sen kimsin?"],
    [E,"Şimdilik önemli değil. Hüseyin Abi seni bekliyor, sarı ünlemi takip et. Görevlerin ondan başlar."],
    [E,"Telefonun cebinde. Bilinmeyen numara ararsa aç. Biz seni buluruz."]];
  showDialog(L,function(){ try{ localStorage.setItem(ES_KEY,'1'); }catch(e){} if(p){ p.keep=false; p.talkT=0; p.state='walk'; p.path=null; setTimeout(function(){ var i=peds.indexOf(p); if(i>=0&&Math.hypot(p.x-pl.x,p.y-pl.y)>60) peds.splice(i,1); },9000); }
    if(G.toast) toast('Döndüğünde Eşiyok yoktu. Yerde yarısı yanmış bir dosya kâğıdı duruyordu: "Gözlem altında."',3.6); if(G.hedefKarti) setTimeout(function(){ hedefKarti(); },400); ES2.t=240; ES2.mt=55; }); }
var ES={t:2.2, done:false}; try{ ES.done=!!localStorage.getItem(ES_KEY); }catch(e){}
if(G.updHooks) updHooks.push(function(dt){ if(ES.done||!G.started||!G.pl||!G.showDialog) return; if(G.dlg||G.paused||G.__inInterior||pl.veh||G.menuUI) return; ES.t-=dt; if(ES.t>0) return; ES.done=true; esiyokSoyle(); });
G.esiyok=function(){ esiyokSoyle(); };
/* ikinci buluşma (~4 dk sonra): uzun konuşmanın soru-cevap kısmı. Arada bilinmeyen numaradan kısa mesajlar */
var ES2={t:-1,mt:-1,mi:0,done:false}; try{ ES2.done=!!localStorage.getItem('ys_esiyok2_v1'); }catch(e){}
if(G.updHooks) updHooks.push(function(dt){ if(!G.started||!G.pl||ES2.t<0) return; if(G.dlg||G.paused||G.menuUI) return;
  if(ES2.mt>0){ ES2.mt-=dt; if(ES2.mt<=0){ var M=G.__esMesaj||[]; if(ES2.mi<3&&M.length){ var m=M[ES2.mi%M.length]; ES2.mi++; if(G.notify) notify('Bilinmeyen Numara',m,'#c8b48a','mesaj'); else if(G.toast) toast('Bilinmeyen numara: '+m,3.4); ES2.mt=70; } } }
  if(ES2.done||G.__inInterior||pl.veh) return; ES2.t-=dt; if(ES2.t>0) return; ES2.done=true; try{ localStorage.setItem('ys_esiyok2_v1','1'); }catch(e){} if(!G.__esUzun) return;
  var p=null; try{ var w=G.randomSidewalkPoint?randomSidewalkPoint(pl.x,pl.y,26,60):null; p=scenePed(w?w.x:pl.x+30,w?w.y:pl.y+10,{hdKind:'dedektif',male:true,name:'Eşiyok'}); p.a=Math.atan2(pl.y-p.y,pl.x-p.x); }catch(e){}
  showDialog([[ESF,"Dedim ya. Biz seni buluruz."]].concat(G.__esUzun),function(){ if(p){ p.keep=false; p.talkT=0; p.state='walk'; p.path=null; } }); });
})();
