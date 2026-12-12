// insan.js — Hazır çizilmiş karakter sayfaları (gorsel/kar_*.png): oyuncu, sokaktaki insanlar, iç mekân personeli.
// Her sayfa 4 satır (ön, sola, sağa, arka) × 5 kare (duruş + 4 yürüme). Bazı sayfalar geniş (kestaneci arabası, saz, süpürge).
// Oyuncu + sıradan erkek/kız/genç/amca/teyze/futbolcu kıyafet-saç-ten renkleriyle boyanır (kar_*_s.png sınıf haritası).
// Erkek gövdesinde ek animasyonlar: koşma, yumruk, düşme, oturma. İmam vakit namazında kıyam-rükû-secde yapar.
// Sayfalar yüklenemezse ya da eski karakter seçiliyse eski (koddan çizilen) karakterler kullanılır.
(function(){ var G=window, PX=G.PX; if(!PX) return;
var M=null, SRC={}, ready=false;
function img(src){ return new Promise(function(res){ var i=new Image(); i.onload=function(){ res(i); }; i.onerror=function(){ res(null); }; i.src=src; }); }
function px(i){ var c=document.createElement('canvas'); c.width=i.width; c.height=i.height; var g=c.getContext('2d'); g.drawImage(i,0,0); return g.getImageData(0,0,c.width,c.height); }
fetch('gorsel/kar.json').then(function(r){ return r.json(); }).then(function(m){ M=m;
  return Promise.all(Object.keys(m).map(function(k){ return Promise.all([img('gorsel/kar_'+k+'.png'),img('gorsel/kar_'+k+'_s.png')]).then(function(a){ if(a[0]&&a[1]) SRC[k]={a:px(a[0]),s:px(a[1]),fw:m[k].fw||22,fh:m[k].fh||33}; }); })); })
  .then(function(){ ready=!!(SRC.erkek&&SRC.kiz); }).catch(function(){ ready=false; });
function rgb(h){ if(!h||h[0]!=='#') return null; if(h.length===4) h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]; var n=parseInt(h.slice(1,7),16); return [n>>16&255,n>>8&255,n&255]; }
var RECOLOR={erkek:1,kiz:1,genc:1,amca:1,teyze:1,futbolcu:1,erkek_kos:1,erkek_yum:1,erkek_dus:1,erkek_otur:1}, OVL={erkek:1,kiz:1,genc:1,erkek_kos:1,erkek_yum:1,erkek_dus:1,erkek_otur:1};
var CACHE=new Map();
/* bir görünüm için boyanmış sayfa (tek tuval) */
function build(kind,L){ var S=SRC[kind], m=M[kind], W=S.a.width, H=S.a.height, FW=S.fw, FH=S.fh, src=S.a.data, cls=S.s.data, ref=m.ref||{};
  var c=document.createElement('canvas'); c.width=W; c.height=H; var g=c.getContext('2d'), out=g.createImageData(W,H), d=out.data; d.set(src);
  if(RECOLOR[kind]&&L){
    var T={1:rgb(L.skin),2:rgb(L.style==='bald'?L.skin:(L.style==='scarf'&&L.scarf?L.scarf:L.hair)),3:rgb(L.top),4:rgb(L.bot),7:rgb(L.hat),8:rgb(L.scarf)}, R={1:ref.skin,2:ref.hair,3:ref.shirt,4:ref.pants,7:ref.hat,8:ref.scarf};
    for(var i=0;i<src.length;i+=4){ if(!src[i+3]) continue; var k=Math.round(cls[i]/30), t=T[k], rf=R[k]; if(!t||!rf) continue;
      var lum=0.3*src[i]+0.59*src[i+1]+0.11*src[i+2], f=Math.max(0.3,Math.min(1.25,lum/rf)); d[i]=Math.min(255,t[0]*f); d[i+1]=Math.min(255,t[1]*f); d[i+2]=Math.min(255,t[2]*f); }
    /* şapka / kasket / boyun atkısı: başın üstüne birkaç piksel */
    var hat=OVL[kind]&&(L.style==='cap'||L.style==='kasket')?rgb(L.style==='cap'?(L.capCol||'#c0392b'):'#5a4a3a'):null, nk=OVL[kind]&&L.scarfOn?rgb(L.scarf||'#c0392b'):null;
    if((hat||nk)&&m.fr) for(var r=0;r<4;r++) for(var cc=0;cc<5;cc++){ var F=m.fr[r*5+cc], ox=cc*FW, oy=r*FH, y, x, j; if(!F) continue;
      if(hat){ for(y=F.ht;y<F.ht+3;y++) for(x=F.hx0;x<=F.hx1;x++){ j=((oy+y)*W+ox+x)*4; if(!d[j+3]) continue; var sh=y===F.ht?1.15:y===F.ht+2?0.8:1; d[j]=hat[0]*sh; d[j+1]=hat[1]*sh; d[j+2]=hat[2]*sh; }
        var by=F.ht+3, bx0=F.hx0-(r===1?2:r===0?1:0), bx1=F.hx1+(r===2?2:r===0?1:0); if(L.style==='cap'&&r!==3) for(x=bx0;x<=bx1;x++){ if(x<0||x>=FW) continue; j=((oy+by)*W+ox+x)*4; if(r===0&&x>F.hx0&&x<F.hx1) continue; d[j]=hat[0]*0.7; d[j+1]=hat[1]*0.7; d[j+2]=hat[2]*0.7; d[j+3]=255; } }
      if(nk){ for(y=F.neck;y<F.neck+2;y++) for(x=0;x<FW;x++){ j=((oy+y)*W+ox+x)*4; if(!d[j+3]||Math.round(cls[j]/30)!==3) continue; d[j]=nk[0]; d[j+1]=nk[1]; d[j+2]=nk[2]; } } } }
  g.putImageData(out,0,0); return {c:c,mc:null}; }
function mirror(e){ if(e.mc) return e.mc; var c=document.createElement('canvas'); c.width=e.c.width; c.height=e.c.height; var g=c.getContext('2d'); g.translate(c.width,0); g.scale(-1,1); g.drawImage(e.c,0,0); return e.mc=c; }
function sheet(kind,L){ var key=RECOLOR[kind]?kind+'|'+L.top+'|'+L.bot+'|'+L.hair+'|'+L.skin+'|'+L.style+'|'+(L.scarfOn?L.scarf:'')+'|'+(L.style==='scarf'?L.scarf:'')+'|'+(L.capCol||''):kind, e=CACHE.get(key);
  if(!e){ e=build(kind,L); CACHE.set(key,e); if(CACHE.size>220) CACHE.delete(CACHE.keys().next().value); } return e; }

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
  if(p.kid) return fem?'cocukkiz':null;
  if(p.cop) return h<0.7?'polis2':'polis';
  if(p.medic) return fem?'hemsire':'doktor';
  if(p.thief) return 'kapusonlu';
  if(p.musician==='saz') return 'sazci';
  if(p.vendor==='kestane') return 'kestane';
  if(p.vendor) return fem?'teyze':(p.vendor==='cay'?'garson':'esnaf');
  if(p.fbi!==undefined&&p.side!==undefined) return 'futbolcu';
  if(p.podium) return 'sarkici';
  if(G.__intId==='spor'&&!p.staff) return fem?'kiz':(h<0.55?'sporcu':'esofman');
  if(p.gang) return h<0.45?'kapusonlu':h<0.85?'esofman':'mafya';
  var old=p.age==='yasli'||GREY.test(lk.hair||''), jk=(p.res&&p.res.jk)||p.job||'';
  if(old) return fem?(h<0.8?'teyze':'tesettur'):(h<0.34?'emekli':h<0.67?'amca':'dede');
  if(fem){ if(jk==='hemsire') return 'hemsire'; if(lk.style==='scarf') return 'tesettur'; if(jk==='turist') return 'platin'; return h<0.13?'platin':h<0.2?'tesettur':'kiz'; }
  switch(jk){
    case 'garson': return 'garson'; case 'kurye': return 'kurye'; case 'hemsire': return 'doktor'; case 'berber': return 'eczaci'; case 'balikci': return 'balikci'; case 'turist': return 'turist';
    case 'usta': case 'isci': return h<0.4?'tamirci':h<0.8?'insaatci':'copcu';
    case 'esnaf': return h<0.45?'esnaf':h<0.7?'kasap':'erkek';
    case 'sporcu': return h<0.6?'sporcu':'esofman';
    case 'ogrenci': return h<0.35?'genc':h<0.55?'esofman':'erkek';
  }
  return h<0.12?'genc':h<0.2?'esofman':h<0.225?'dedektif':h<0.245?'asker':'erkek'; }
function lookOf(p,isPl){ if(isPl){ var L=G.plLook||{}; return {skin:L.skin,hair:L.hair,top:L.shirt,bot:L.pants,style:L.style,scarf:L.scarf,scarfOn:L.scarfOn}; }
  var lk=PX.pedLook(p); return {skin:lk.skin,hair:lk.hair,top:lk.col,bot:lk.pants,style:lk.style,scarf:lk.scarf,scarfOn:false,capCol:null,_lk:lk}; }
/* yön: ekran açısı → satır (0 ön, 1 sola, 2 sağa, 3 arka); arka satırı sola giderken aynalanır */
function rowOf(a,raw){ var sa=(!raw&&G.isoAng)?isoAng(a):a, c=Math.cos(sa), s=Math.sin(sa); if(s<-0.3) return c<0?-3:3; if(c<-0.42) return 1; if(c>0.42) return 2; return 0; }
var NAMAZ=[[0,6],[1,3],[0,2],[2,3],[3,2],[2,3],[3,4]], NT=23;
function namazCol(){ var t=((G.time||0)%NT), i; for(i=0;i<NAMAZ.length;i++){ if(t<NAMAZ[i][1]) return NAMAZ[i][0]; t-=NAMAZ[i][1]; } return 0; }
function pick(kind,L,r,col,scale,oy){ var S=SRC[kind]; if(!S) return null; var e=sheet(kind,L), mir=r<0; r=Math.abs(r); var FW=S.fw, FH=S.fh, sc=scale||1;
  return {c:mir?mirror(e):e.c, sx:(mir?4-col:col)*FW, sy:r*FH, w:FW, h:FH, dw:Math.round(FW*sc), dh:Math.round(FH*sc), oy:oy||0}; }
function off(){ return !ready||(G.settings&&settings.eskiKarakter); }
function small(k){ return k==='cocukkiz'||k==='sunnet'; }
G.insanHD={ ok:function(){ return !off(); },
  /* p: kişi, isPl: oyuncu mu, a: yön, moving: yürüyor mu, fr: yürüme karesi, raw: açı zaten ekran açısı (iç mekân), sit: oturuyor */
  frame:function(p,isPl,a,moving,fr,raw,sit){ if(off()) return null; var L=lookOf(p,isPl), kind=isPl?((L.style==='long'||L.style==='bun')?'kiz':'erkek'):kindOf(p,L._lk);
    if(!kind||!SRC[kind]) return null;
    if(kind==='futbolcu'){ L.top=p.col||L.top; L.bot=p.pants||L.bot; }
    var r=rowOf(a,raw), col=moving?(((fr|0)%4)+4)%4+1:0, sc=small(kind)?0.74:1, q=isPl?G.pl:p;
    if(kind==='imam'&&p.namaz&&SRC.imam_namaz) return pick('imam_namaz',L,r,namazCol(),1,0);
    if(kind==='erkek'&&q){
      var pun=q.punch||0, atk=isPl?(q.atk||0):0;
      if(pun>0&&SRC.erkek_yum) return pick('erkek_yum',L,r,pun>0.08?2:3);
      if(atk>0&&SRC.erkek_yum) return pick('erkek_yum',L,r,4);
      if(!isPl&&p.state==='fight'&&SRC.erkek_yum) return pick('erkek_yum',L,r,((G.time||0)*2+(p.id||0)*3)%2<1?0:1);
      var run=isPl?(moving&&((G.held&&held.run)||(G.keys&&keys.shift))):(moving&&(p.state==='flee'||p.state==='run'||p.state==='chase'));
      if(run&&SRC.erkek_kos) return pick('erkek_kos',L,r,col||1);
      if(sit&&SRC.erkek_otur) return pick('erkek_otur',L,r,3,1,1);
    }
    if(sit){ var o=pick(kind,L,r,0,sc,0); o.h-=9; o.dh=Math.round(o.h*sc); o.oy=-2; return o; }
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
  SC.list.push({k:kind,L:L,T:100,sT:2}); }
if(G.updHooks) updHooks.push(function(dt){ if(!G.started||!G.pl) return;
  if(!pl.veh&&!G.__inInterior){ SC.t-=dt; if(SC.t<=0){ SC.t=260+Math.random()*240; if(SC.list.length<1) startScene(SC.force); SC.force=null; } }
  for(var i=SC.list.length-1;i>=0;i--){ var s=SC.list[i], A=s.k==='dugun'?DUGUN:SUNNET; s.T-=dt; s.sT-=dt;
    if(s.sT<=0&&s.L[0]&&peds.indexOf(s.L[0])>=0){ s.sT=5+Math.random()*4; var who=s.L[(Math.random()*s.L.length)|0]; if(who&&!who.say&&G.say) say(who,A[(Math.random()*A.length)|0],2.8); }
    if(s.T<=0){ s.L.forEach(function(p){ p.keep=false; p.talkT=0; p.state='walk'; p.path=null; }); SC.list.splice(i,1); } } });
G.insanSahne=function(k){ SC.t=0; SC.force=k||'dugun'; };
})();
