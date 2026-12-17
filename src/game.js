/* Yeditepe Sokakları — çekirdek (harita, fizik, AI, HUD). Global kapsam; sonraki dosyalar genişletir. */
// ---------- yardımcılar ----------
var PI=Math.PI, TAU=PI*2, abs=Math.abs, min=Math.min, max=Math.max, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, floor=Math.floor, atan2=Math.atan2, ceil=Math.ceil, round=Math.round, pow=Math.pow, hypot=Math.hypot, sign=Math.sign, tan=Math.tan;
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function lerp(a,b,t){return a+(b-a)*t;}
function rnd(a,b){return a+Math.random()*(b-a);}
function rndi(a,b){return floor(rnd(a,b+1));}
function pick(a){return a[floor(Math.random()*a.length)];}
function angDiff(a,b){var d=(b-a)%TAU; if(d>PI)d-=TAU; if(d<-PI)d+=TAU; return d;}
function dist(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return sqrt(dx*dx+dy*dy);}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash2(x,y){var h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296;}
function fmtMoney(n){return '₺'+String(floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');}

// ---------- harita ----------
var T=48, BP=9, NBX=15, NBY=12, MW=144, MH=126, NBX0=13 /* eski dünya genişliği: doğuya 2 blok (Sanayi + Yenişehir) eklendi */, WW=MW*T, WH=MH*T;
var GRASS=0,ROAD=1,SIDE=2,BLDG=3,WATER=4,PARK=5,PLAZA=6,PIER=7;
var SOLID=[0,0,0,1,1,0,0,0];
var gripMul=1, updHooks=[], hudHooks=[], paused=false, uiTaps=[], worldMidHooks=[], worldTopHooks=[], lightPts=[], mmHooks=[];
function aiDrive(v,dt){ aiDriveCore(v,dt); }
var tiles=new Uint8Array(MW*MH);
function tget(x,y){ if(x<0||y<0||x>=MW||y>=MH) return BLDG; return tiles[y*MW+x]; }
function tsolid(x,y){ return SOLID[tget(x,y)]===1; }
var buildings=[], trees=[], decor=[], standList=[];
var HOSP={bi:6,bj:5};
var specials={'6,5':'hospital','9,2':'mosque','3,6':'bazaar','10,8':'stadium','7,3':'meydan','4,3':'police',
 '2,1':'park','11,1':'park','5,8':'park','8,10':'park','1,9':'park','12,5':'park','6,0':'park','9,6':'park',
 '0,11':'port','1,11':'port','2,11':'port','11,11':'shipyard','5,5':'insaat',
 '13,1':'sanayi','14,3':'sanayi','13,4':'sanayi','14,0':'sanayi','14,7':'park','13,7':'meydan2','14,9':'park','13,5':'mezarlik','14,8':'konser'};
var SHOPS=["Simitçi Hasan","Hacı Nuri Kebap","Çınar Çay Ocağı","Yıldız Eczanesi","Boğaz Balık","Mavi Manav","Kırık Makas","Lale Pastanesi","Güneş Kırtasiye","Tombul Börek","Anadolu Market","Bakkal Cemal","Dönerci Mahmut","Kahve Durağı","Çiçekçi Gül","Tatlıcı Nazmi","Kuaför Elif","Gıda Pazarı","Usta Tamir","Ada Kitabevi","Lokanta Yeditepe","Hamam Sultan","Pide Salonu","Kuruyemişçi Ali","Otel Martı","Yeditepe Bankası"];
var HSTREET=["Kuzey Cd.","Gülhane Cd.","Atatürk Bulvarı","Çiçek Sk.","Papatya Sk.","İstiklal Cd.","Cumhuriyet Cd.","Hürriyet Cd.","Bağdat Cd.","Lale Sk.","Martı Sk.","Deniz Cd.","Sahil Yolu"];
var VSTREET=["Batı Cd.","Çınar Sk.","Fatih Cd.","Yeditepe Cd.","Menekşe Sk.","Zeytin Sk.","Barış Cd.","Gazi Cd.","Cami Sk.","Ihlamur Sk.","Şehitler Cd.","Kıyı Cd.","Liman Cd.","Sanayi Cd.","Rezidans Bulvarı","Doğu Sahil Yolu"];
function districtAt(px,py){
  var bi=floor(px/T/BP), bj=floor(py/T/BP);
  if(bj>=9) return bi<=3?"Eski Liman":"Sahil Mahallesi";
  if(bi>=NBX0) return bj<=4?"Sanayi":"Yenişehir";
  if(bi<=4&&bj<=5) return "Eski Çarşı";
  if(bi>=9&&bj<=5) return "Yeşiltepe";
  if(bi<=4) return "Değirmenbahçe";
  if(bi>=10) return "Çınaraltı";
  return "Merkez Mahallesi";
}
function streetAt(px,py){
  var tx=floor(px/T), ty=floor(py/T);
  if(tget(tx,ty)!==ROAD) return '';
  if(ty%BP<3) return HSTREET[min(12,floor(ty/BP))];
  if(tx%BP<3) return VSTREET[min(VSTREET.length-1,floor(tx/BP))];
  return '';
}
var ROOFS=['#c4553a','#b5472f','#d9a066','#e6c27a','#9fb8c9','#c9a0b4','#8fb08a','#d7d0c0','#e8a87c','#b9c4d6','#d98b6a','#a1887f'];
function setRect(x,y,w,h,t){ for(var j=0;j<h;j++)for(var i=0;i<w;i++){ if(x+i>=0&&y+j>=0&&x+i<MW&&y+j<MH) tiles[(y+j)*MW+x+i]=t; } }
function addBuilding(tx,ty,tw,th,o){
  o.x=tx*T;o.y=ty*T;o.w=tw*T;o.h=th*T; o.solid=o.solid!==false;
  if(o.solid) setRect(tx,ty,tw,th,BLDG);
  buildings.push(o); return o;
}
function genMap(){
  var x,y;
  for(y=0;y<MH;y++)for(x=0;x<MW;x++){
    var mx=x%BP,my=y%BP,t;
    if(y>=112||x>=NBX*BP+4) t=WATER;
    else if(mx<3||my<3) t=ROAD;
    else if(mx===3||mx===8||my===3||my===8) t=SIDE;
    else t=PLAZA;
    tiles[y*MW+x]=t;
  }
  // iskeleler
  setRect(28,112,3,7,PIER); setRect(69,112,3,9,PIER); setRect(100,112,3,5,PIER); setRect(NBX*BP+4,40,5,3,PIER); setRect(NBX*BP+4,80,6,3,PIER);
  var rng=mulberry(20261209);
  var shopI=floor(rng()*SHOPS.length);
  for(var pass=0;pass<2;pass++){ if(pass===1) rng=mulberry(20261211); /* yeni doğu blokları ayrı tohumla: eski şehir birebir aynı kalır */
  for(var bj=0;bj<NBY;bj++)for(var bi=(pass?NBX0:0);bi<(pass?NBX:NBX0);bi++){
    var ox=bi*BP+4, oy=bj*BP+4; // 4x4 iç alan
    var sp=specials[bi+','+bj];
    if(sp==='park'){
      setRect(ox,oy,4,4,PARK);
      for(var k=0;k<9;k++){ var tO={x:(ox+0.3+rng()*3.4)*T,y:(oy+0.3+rng()*3.4)*T,r:14+rng()*10,c:rng()<.5?'#2f7a3a':'#3b8f45'}; if(k<5) trees.push(tO); } /* sade: parkta 5 ağaç (rng sırası korunur) */
      decor.push({t:'path',x:ox*T,y:(oy+1.5)*T,w:4*T,h:T});
      decor.push({t:'path',x:(ox+1.5)*T,y:oy*T,w:T,h:4*T});
      decor.push({t:'bench',x:(ox+0.5)*T,y:(oy+1.3)*T});decor.push({t:'bench',x:(ox+3.0)*T,y:(oy+2.4)*T});
      if(rng()<.5) decor.push({t:'pond',x:(ox+2.7)*T,y:(oy+0.7)*T,r:20});
      continue;
    }
    if(sp==='hospital'){
      addBuilding(ox,oy,4,3,{kind:'hospital',name:'Şifa Hastanesi',col:'#f4f6f8'});
      setRect(ox,oy+3,4,1,PLAZA); continue;
    }
    if(sp==='police'){
      addBuilding(ox,oy,4,3,{kind:'police',name:'Emniyet Müdürlüğü',col:'#2b4a7a'});
      setRect(ox,oy+3,4,1,PLAZA); continue;
    }
    if(sp==='mosque'){
      addBuilding(ox,oy,4,3,{kind:'mosque',name:'Yeditepe Camii',col:'#cfd8dc'});
      setRect(ox,oy+3,4,1,PLAZA); decor.push({t:'sadirvan',x:(ox+2)*T,y:(oy+3.5)*T}); continue;
    }
    if(sp==='bazaar'){ addBuilding(ox,oy,4,4,{kind:'bazaar',name:'Kapalı Çarşı',col:'#b5472f'}); continue; }
    if(sp==='stadium'){ addBuilding(ox,oy,4,4,{kind:'stadium',name:'Yeditepe Stadı',col:'#6aa84f'}); continue; }
    if(sp==='meydan'){
      setRect(ox,oy,4,4,PLAZA);
      addBuilding(ox+1,oy+1,2,2,{kind:'fountain',name:'',col:'#6ec1e4'});
      decor.push({t:'bench',x:(ox+0.4)*T,y:(oy+0.5)*T});decor.push({t:'bench',x:(ox+3.3)*T,y:(oy+3.4)*T});
      for(var q=0;q<4;q++) trees.push({x:(ox+(q%2?3.5:0.5))*T,y:(oy+(q<2?3.5:0.5))*T,r:15,c:'#3b8f45'});
      continue;
    }
    if(sp==='port'){ addBuilding(ox,oy,4,4,{kind:'containers',name:bi===1?'Eski Liman':'',col:'#888',seed:bi*7+bj}); continue; }
    if(sp==='sanayi'){ var nm=['Sanayi Sitesi A Blok','Oto Sanayi','Kaynakçı Rıfat','Lastikçi Bayram','Torna Atölyesi','Mobilyacı Hamdi'][(bi*3+bj)%6]; addBuilding(ox,oy,4,2,{kind:'flat',name:nm,col:'#7f8c8d',seed:bi*13+bj,sanayi:1}); addBuilding(ox,oy+2,2,2,{kind:'flat',name:'',col:'#95a5a6',seed:bi*17+bj,sanayi:1}); setRect(ox+2,oy+2,2,2,PLAZA); decor.push({t:'table',x:(ox+2.6)*T,y:(oy+3.2)*T}); continue; }
    if(sp==='mezarlik'){ setRect(ox,oy,4,4,PARK); continue; }
    if(sp==='konser'){ setRect(ox,oy,4,4,PLAZA); continue; }
    if(sp==='meydan2'){ setRect(ox,oy,4,4,PLAZA); addBuilding(ox+1,oy+1,2,2,{kind:'fountain',name:'',col:'#6ec1e4'}); decor.push({t:'bench',x:(ox+0.4)*T,y:(oy+0.5)*T}); decor.push({t:'bench',x:(ox+3.3)*T,y:(oy+3.4)*T}); for(var q2=0;q2<4;q2++) trees.push({x:(ox+(q2%2?3.5:0.5))*T,y:(oy+(q2<2?3.5:0.5))*T,r:15,c:'#3b8f45'}); continue; }
    if(sp==='shipyard'){ addBuilding(ox,oy,4,2,{kind:'containers',name:'Tersane',col:'#888',seed:99}); setRect(ox,oy+2,4,2,PLAZA); continue; }
    // normal bloklar
    var r=rng(), pat;
    var sh=function(){ shopI=(shopI+1+floor(rng()*3))%SHOPS.length; return SHOPS[shopI]; };
    var mk=function(tx,ty,tw,th,shop){
      var tiled=rng()<.45;
      var b={kind:tiled?'tiled':'flat',col:pick2(rng,ROOFS),name:shop?sh():(rng()<.15?pick2(rng,['Gül Apt.','Lale Apt.','Çınar Apt.','Mutlu Apt.','Deniz Apt.']):''),seed:floor(rng()*1000),side:floor(rng()*4)};
      addBuilding(tx,ty,tw,th,b);
    };
    if(r<.30){ mk(ox,oy,4,4,rng()<.5); }
    else if(r<.52){ mk(ox,oy,2,4,true); mk(ox+2,oy,2,4,rng()<.6); }
    else if(r<.70){ mk(ox,oy,4,2,true); mk(ox,oy+2,4,2,rng()<.5); }
    else if(r<.85){ mk(ox,oy,2,2,true); mk(ox+2,oy,2,2,rng()<.5); mk(ox,oy+2,2,2,rng()<.5); mk(ox+2,oy+2,2,2,true); }
    else { mk(ox,oy,4,3,true); setRect(ox,oy+3,4,1,PLAZA); decor.push({t:'table',x:(ox+1)*T,y:(oy+3.5)*T});decor.push({t:'table',x:(ox+2.6)*T,y:(oy+3.5)*T}); }
    // sokak ağaçları
    if(rng()<.5) trees.push({x:(ox-0.5)*T,y:(oy+1.5+rng()*1.5)*T,r:11,c:'#3b8f45'});
  } }
  // şantiye: 5,5 bloğundaki sıradan binayı kaldır, yerine inşaat alanı (rng sırası bozulmaz)
  for(var qi=buildings.length-1;qi>=0;qi--){ var bq=buildings[qi]; if(specials[floor(bq.x/T/BP)+','+floor(bq.y/T/BP)]==='insaat'&&(bq.kind==='flat'||bq.kind==='tiled')) buildings.splice(qi,1); }
  addBuilding(5*BP+4,5*BP+4,4,4,{kind:'insaat',name:'Kültür Merkezi Şantiyesi',col:'#8c4b3e',seed:55});
  // taksi durakları & simit tezgahları (kaldırım köşeleri)
  var taxi=[[6,5,0,1],[2,2,1,1],[10,2,0,1],[2,8,1,0],[10,9,0,0],[7,9,1,1],[4,0,0,1]];
  taxi.forEach(function(s){ standList.push({kind:'taksi',x:(s[0]*BP+(s[2]?8:3)+0.5)*T,y:(s[1]*BP+(s[3]?8:3)+0.5)*T,cool:0}); });
  var simit=[[5,5,1,0],[8,1,0,0],[1,4,0,1],[11,4,1,1],[4,10,1,0],[9,8,0,1]];
  simit.forEach(function(s){ standList.push({kind:'simit',x:(s[0]*BP+(s[2]?8:3)+0.5)*T,y:(s[1]*BP+(s[3]?8:3)+0.5)*T,cool:0}); });
}
function pick2(rng,a){return a[floor(rng()*a.length)];}
// uygun yürünebilir
function walkableTile(t){ return t===SIDE||t===PARK||t===PLAZA||t===PIER; }
function isZebra(tx,ty){
  if(tget(tx,ty)!==ROAD) return false;
  var mx=tx%BP,my=ty%BP;
  return (my<3&&(mx===3||mx===8)&&mx>=3) || (mx<3&&(my===3||my===8)&&my>=3);
}
// yol grafiği
function nodeValid(i,j){ return i>=0&&i<=NBX&&j>=0&&j<=NBY; }
var DX=[1,0,-1,0], DY=[0,1,0,-1];
var LANE=0.7*T;
function nodeX(i){return (i*BP+1.5)*T;} function nodeY(j){return (j*BP+1.5)*T;}
function laneOff(d){ // sağ şerit
  return d===0?[0,LANE]:d===1?[-LANE,0]:d===2?[0,-LANE]:[LANE,0];
}
genMap();

// ---------- tuval & durum ----------
var cv=document.getElementById('c'), ctx=cv.getContext('2d',{alpha:false});
var insL=0,insR=0,W=800,H=400,RS=1,rsMax=min(window.devicePixelRatio||1,1.5),rsCur=min(rsMax,((navigator.hardwareConcurrency||4)<=4||('ontouchstart' in window))?1.25:1.5), costEMA=8, adjN=0;
var ROT=false;
function readInsets(){ try{ var d=document.getElementById('insets'); var cs=getComputedStyle(d); if(ROT){ insL=parseFloat(cs.paddingTop)||0; insR=parseFloat(cs.paddingBottom)||0; } else { insL=parseFloat(cs.paddingLeft)||0; insR=parseFloat(cs.paddingRight)||0; } window.insB=ROT?0:(parseFloat(cs.paddingBottom)||0); window.insT=ROT?0:(parseFloat(cs.paddingTop)||0); }catch(e){} }
// dikey telefonda oyunu 90° yan yatır: ekran (sx,sy) -> oyun (sy, innerWidth-sx)
function scr2g(cx,cy){ return ROT?{x:cy,y:window.innerWidth-cx}:{x:cx,y:cy-(window.topOff||0)}; }
// dikey telefonda çentik payı: tuval çentiğin altından başlar; mini harita üst çubuğun altına iner
/* tam ekranda tarayıcının 'çıkış' ipucu alt-ortayı kapatır: kritik arayüzü yukarı al */
function botSafe(){ return (document.fullscreenElement||document.webkitFullscreenElement)?58:0; }
function isPortraitUI(){ return H>W*1.05; }
function mmSize(){ return isPortraitUI()?clamp(W*0.24,84,118):clamp(min(W,H)*0.27,84,132); }
function MMY(){ return isPortraitUI()?46:10; }
function applyRot(){ var iw=window.innerWidth, ih=window.innerHeight; ROT=false; /* dikey ekranda gerçek dikey arayüz (eski 90° döndürme kapatıldı) */ document.body.classList.toggle('rot',ROT);
  ['c','menu'].forEach(function(id){ var el=document.getElementById(id); if(!el) return; if(ROT){ el.style.width=ih+'px'; el.style.height=iw+'px'; el.style.transformOrigin='0 0'; el.style.transform='translateX('+iw+'px) rotate(90deg)'; } else { el.style.width=''; el.style.height=''; el.style.transform=''; } }); }
function resize(){ window._needRR=true; /* tuval temizlendi: aynı karede yeniden çiz (siyah kare yanıp sönmesin) */
  applyRot(); readInsets(); var vh=(window.visualViewport&&!ROT)?Math.round(visualViewport.height):window.innerHeight; if(!(vh>100)||vh>window.innerHeight+4) vh=window.innerHeight; if(!(vh>100)) vh=Math.max(200,document.documentElement.clientHeight||320); W=ROT?window.innerHeight:window.innerWidth; H=ROT?window.innerWidth:vh; var to=(!ROT&&H>W*1.05)?(window.insT||0):0; window.topOff=to; if(!(W>100)) W=Math.max(320,document.documentElement.clientWidth||480); H-=to; if(to>0){ cv.style.top=to+'px'; cv.style.height=H+'px'; } else { cv.style.top=''; cv.style.height=''; } RS=(window.PX&&PX.isOn)?(rsCur>=1.45?1.5:1):rsCur; while(W*RS*H*RS>8e6&&RS>0.5) RS-=0.1;
  cv.width=Math.max(2,floor(W*RS)); cv.height=Math.max(2,floor(H*RS));
  layoutButtons();
  var rot=document.getElementById('rotate'); if(rot) rot.style.display='none';
}
var started=false, paused=false, time=0;
var cam={x:0,y:0,zoom:1,shake:0,tx:0,ty:0};
var pl={x:0,y:0,a:0,hp:100,veh:null,ammo:0,run:0,walk:0,atk:0,punch:0,dead:0,hurt:0,r:7};
var money=0, heat=0, unseen=0, mission=null, msgs=[], floats=[], parts=[], bullets=[], skids=[], pickups=[];
var vehicles=[], peds=[], standByKind={};
var toastT=0, toastTxt='', distT=0, distTxt='', distLast='';
var HOSPXY={x:(HOSP.bi*BP+5)*T, y:(HOSP.bj*BP+7.5)*T};
try{ money=parseInt(localStorage.getItem('ys_money')||'0',10)||0; }catch(e){}

// ---------- sesler ----------
var actx=null;
function initAudio(){ try{ if(!actx){ var AC=window.AudioContext||window.webkitAudioContext; if(AC){ try{ actx=new AC({latencyHint:'playback'}); }catch(_){ actx=new AC(); } } } /* büyük ses tamponu: işlemci yoğunken cızırtı/çıtırtı olmasın */ if(actx&&actx.state==='suspended') actx.resume(); }catch(e){} }
function tone(f,d,type,vol,slide){
  if(!actx||window.muted) return; try{
    var o=actx.createOscillator(), g=actx.createGain(); o.type=type||'square'; o.frequency.value=f;
    if(slide) o.frequency.linearRampToValueAtTime(f*slide,actx.currentTime+d);
    g.gain.value=vol||0.05; g.gain.linearRampToValueAtTime(0.0001,actx.currentTime+d);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime+d);
  }catch(e){}
}
var lastSfx={};
function sfx(n){
  var now=performance.now(); if(lastSfx[n]&&now-lastSfx[n]<90) return; lastSfx[n]=now;
  if(n==='horn'){ tone(380,0.25,'square',0.05); tone(480,0.25,'square',0.04); }
  else if(n==='punch') tone(120,0.12,'sine',0.12,0.5);
  else if(n==='shot') tone(700,0.12,'sawtooth',0.05,0.3);
  else if(n==='cash'){ tone(880,0.08,'square',0.04); setTimeout(function(){tone(1320,0.12,'square',0.04);},80); }
  else if(n==='crash') tone(90,0.25,'sawtooth',0.1,0.4);
  else if(n==='boom') tone(60,0.6,'sawtooth',0.18,0.3);
  else if(n==='hit') tone(200,0.1,'square',0.06,0.6);
  else if(n==='ok'){ tone(660,0.1,'triangle',0.06); setTimeout(function(){tone(990,0.2,'triangle',0.06);},110); }
}

// ---------- araç türleri ----------
var VT={
  taksi:{L:44,W:22,maxv:400,acc:520,brake:900,turn:2.7,grip:7,hp:110,mass:1,col:'#f5c518'},
  araba:{L:42,W:22,maxv:420,acc:540,brake:900,turn:2.8,grip:7,hp:100,mass:1,col:'#2980b9',randCol:true},
  dolmus:{L:64,W:26,maxv:320,acc:380,brake:800,turn:2.0,grip:7.5,hp:170,mass:2,col:'#eeeee6'},
  polis:{L:44,W:22,maxv:450,acc:600,brake:950,turn:2.9,grip:7,hp:170,mass:1.2,col:'#1f3a6e'}
};
var CARCOL=['#c0392b','#2980b9','#27ae60','#8e44ad','#ecf0f1','#34495e','#d35400','#95a5a6','#e67e22','#16a085','#b03a6e'];
var PEDPOOL=[], VEHPOOL=[], POOLSTAT={pedNew:0,pedReuse:0,vehNew:0,vehReuse:0};
function poolFree(P,o,cap){ if(!o||o._pooled||P.length>=cap) return; for(var k in o){ if(k!=='inp') o[k]=undefined; } o._pooled=time; P.push(o); }
function poolTake(P){ if(P.length&&time-P[0]._pooled>15){ var o=P.shift(); o._pooled=undefined; if(P===PEDPOOL) POOLSTAT.pedReuse++; else POOLSTAT.vehReuse++; return o; } if(P===PEDPOOL) POOLSTAT.pedNew++; else POOLSTAT.vehNew++; return null; }
function makeVeh(type,x,y,a,color){
  var P=VT[type];
  var v=poolTake(VEHPOOL), inp=v&&v.inp; if(!v) v={}; if(!inp||typeof inp!=='object') inp={}; inp.thr=0; inp.str=0; inp.hb=0;
  v.type=type; v.P=P; v.x=x; v.y=y; v.a=a; v.vx=0; v.vy=0; v.L=P.L; v.Wd=P.W; v.color=color||(window.modelCol&&modelCol(type))||(P.randCol?pick(CARCOL):P.col); v.hp=P.hp; v.dirt=Math.random()*0.5;
  v.ai=null; v.driver=null; v.inp=inp; v.burning=0; v.dead=false; v.sleep=false; v.stuck=0; v.blocked=0; v.ignore=0; v.rev=0; v.mode='park';
  v.hornT=0; v.impactT=0; v.deployed=0; v.sprite=null; v.steerVis=0; v.id=Math.random(); v.diva=false; v._dvChk=0; v.distract=0; v._lhp=undefined;
  vehicles.push(v); return v;
}
var spriteCache={};
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function shade(hex,k){
  var n=parseInt(hex.slice(1),16), r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  r=clamp(floor(r*k),0,255);g=clamp(floor(g*k),0,255);b=clamp(floor(b*k),0,255);
  return 'rgb('+r+','+g+','+b+')';
}
function carSprite(v){
  var key=v.type+v.color; if(spriteCache[key]) return spriteCache[key];
  var S=3, L=v.L, Wd=v.Wd, pad=6;
  var c=document.createElement('canvas'); c.width=(L+pad*2)*S; c.height=(Wd+pad*2)*S;
  var g=c.getContext('2d'); g.scale(S,S); g.translate(c.width/2/S,c.height/2/S);
  // gölge
  g.fillStyle='rgba(0,0,0,0.28)'; rr(g,-L/2+2,-Wd/2+3,L,Wd,6); g.fill();
  var col=v.color;
  g.fillStyle=col; rr(g,-L/2,-Wd/2,L,Wd,6); g.fill();
  g.lineWidth=1; g.strokeStyle=shade(col.length===7?col:'#888888',0.55); g.stroke();
  if(v.type==='polis'){
    g.fillStyle='#f2f4f7'; g.fillRect(-L*0.28,-Wd/2+0.5,L*0.40,Wd-1);
    g.fillStyle='#1f3a6e'; g.fillRect(-L*0.12,-Wd/2+0.5,3,Wd-1);
  }
  if(v.type==='dolmus'){
    g.fillStyle='#2a5db0'; g.fillRect(-L/2+3,-1.5,L-6,3);
    g.fillStyle='#2b3a4a';
    for(var i=0;i<4;i++){ g.fillRect(-L/2+10+i*10,-Wd/2+2,7,3); g.fillRect(-L/2+10+i*10,Wd/2-5,7,3); }
    g.fillStyle='#f5c518'; g.fillRect(L/2-9,-4,3,8);
  } else {
    // cam ve tavan
    g.fillStyle='#26364a'; rr(g,L*0.06,-Wd/2+2,L*0.17,Wd-4,2); g.fill(); // ön cam
    rr(g,-L*0.34,-Wd/2+2,L*0.10,Wd-4,2); g.fill(); // arka cam
    g.fillStyle=shade(col.length===7?col:'#888888',1.12); rr(g,-L*0.22,-Wd/2+2.5,L*0.27,Wd-5,3); g.fill();
    if(v.type==='taksi'){
      g.fillStyle='#111'; for(var k=0;k<5;k++){ g.fillRect(-L*0.30+k*4.5,-Wd/2+0.5,2.2,1.6); g.fillRect(-L*0.30+k*4.5+2.2,Wd/2-2.1,2.2,1.6);}
      g.fillStyle='#fff7c2'; g.fillRect(-4,-4,7,8); g.strokeStyle='#222'; g.strokeRect(-4,-4,7,8);
    }
  }
  // farlar
  g.fillStyle='#fff6b0'; g.fillRect(L/2-2.5,-Wd/2+1.5,2.5,4); g.fillRect(L/2-2.5,Wd/2-5.5,2.5,4);
  g.fillStyle='#e02020'; g.fillRect(-L/2,-Wd/2+1.5,2,4); g.fillRect(-L/2,Wd/2-5.5,2,4);
  spriteCache[key]=c; return c;
}

// ---------- çarpışma yardımcıları ----------
function circleTiles(cx,cy,r,cb){ // katı karolarla daire çarpışması; cb(nx,ny,pen) çağırır
  var x0=floor((cx-r)/T),x1=floor((cx+r)/T),y0=floor((cy-r)/T),y1=floor((cy+r)/T);
  var res=null;
  for(var ty=y0;ty<=y1;ty++)for(var tx=x0;tx<=x1;tx++){
    if(!tsolid(tx,ty)) continue;
    var px=clamp(cx,tx*T,tx*T+T), py=clamp(cy,ty*T,ty*T+T);
    var dx=cx-px, dy=cy-py, d2=dx*dx+dy*dy;
    if(d2<r*r){
      var d=sqrt(d2), nx,ny,pen;
      if(d<0.001){ nx=cx-(tx*T+T/2); ny=cy-(ty*T+T/2); var l=sqrt(nx*nx+ny*ny)||1; nx/=l; ny/=l; pen=r; }
      else { nx=dx/d; ny=dy/d; pen=r-d; }
      cb(nx,ny,pen); cx+=nx*pen; cy+=ny*pen;
    }
  }
}
function los(x0,y0,x1,y1){
  var d=dist(x0,y0,x1,y1), n=Math.ceil(d/20);
  for(var i=1;i<n;i++){ var t=i/n; if(tsolid(floor(lerp(x0,x1,t)/T),floor(lerp(y0,y1,t)/T))) return false; }
  return true;
}
function vehCircles(v){
  var c=cos(v.a),s=sin(v.a), r=v.Wd/2+1, o=v.L/2-r;
  return [[v.x+c*o,v.y+s*o,r],[v.x,v.y,r],[v.x-c*o,v.y-s*o,r]];
}

// ---------- efektler ----------
var PPOOL=[]; /* nesne havuzu: parçacıklar yeniden kullanılır (GC dalgalanması yok) */
function addPart(x,y,vx,vy,life,size,col,grow){ if(parts.length>260) return; var p=PPOOL.pop()||{}; p.x=x; p.y=y; p.vx=vx; p.vy=vy; p.life=life; p.max=life; p.size=size; p.col=col; p.grow=grow||0; parts.push(p); }
function sparks(x,y,n){ for(var i=0;i<n;i++){ var a=rnd(0,TAU),s=rnd(40,160); addPart(x,y,cos(a)*s,sin(a)*s,rnd(.15,.35),2,'#ffd23f',-4); } }
function floatText(x,y,txt,col){ floats.push({x:x,y:y,t:0,txt:txt,col:col||'#fff'}); }
var toastQ=[];
function toast(t,d){ d=min(d||2.4,3.6); if(toastT>0.7&&toastTxt!==t){ if(toastQ.length&&toastQ[toastQ.length-1][0]===t) return; toastQ.push([t,d]); if(toastQ.length>3) toastQ.shift(); toastT=min(toastT,1.6); return; } toastTxt=t; toastT=d; }
function toastBand(t,y,size,alpha){ ctx.save(); ctx.globalAlpha=alpha; ctx.font='bold '+size+'px system-ui,sans-serif'; var maxW=W-28-insL-insR, L=[t];
  if(ctx.measureText(t).width+28>maxW){ if(size>14) size=max(14,floor(size*0.82)); ctx.font='bold '+size+'px system-ui,sans-serif'; var ws=t.split(' '), cur=''; L=[]; ws.forEach(function(w){ var n=cur?cur+' '+w:w; if(ctx.measureText(n).width+28>maxW&&cur){ L.push(cur); cur=w; } else cur=n; }); if(cur) L.push(cur); }
  var w=0; L.forEach(function(l){ w=max(w,ctx.measureText(l).width+28); }); w=min(maxW+8,w); var lh=size+6, h=size+12+(L.length-1)*lh; var UR=window.VARLIK&&VARLIK.hazir('ui'); if(UR){ /* anlatım/bildirim: el çizimi rulo (tek satır) ya da kart (çok satır) */ if(L.length===1) VARLIK.nine(ctx,'ui','rulo',W/2-w/2-26,y-h/2-9,w+52,h+18,34,22); else VARLIK.nine(ctx,'ui','kart',W/2-w/2-10,y-h/2-10,w+20,h+20,26,14); }
  else { ctx.fillStyle='rgba(8,16,26,.62)'; rr(ctx,W/2-w/2,y-h/2,w,h,min(h/2,(size+12)/2)); ctx.fill(); } ctx.restore(); ctx.globalAlpha=alpha;
  for(var i=0;i<L.length;i++) txt(L[i],W/2,y-(L.length-1)*lh/2+i*lh,size,UR?'#3a2414':'#fff','center',UR?false:undefined); ctx.globalAlpha=1; }
function addMoney(n,x,y){ money+=n; if(x!==undefined) floatText(x,y,'+'+fmtMoney(n),'#7CFC7C'); sfx('cash'); if(!moneySaveT) moneySaveT=setTimeout(function(){ moneySaveT=0; try{localStorage.setItem('ys_money',String(floor(money)));}catch(e){} },2000); }
var moneySaveT=0;

// ---------- suçlar / aranma ----------
/* DENGE: polis ve tanık baskısı (2026-12 yumuşatma). Küçük olaylar (ihbar, itişme, kaldırım) daha az aranma yazar;
   ağır suçlar (gasp, öldürme, soygun) yine en az 1 yıldız getirir. Kaybolma: görünmeyince daha çabuk düşer, daha az devriye gelir. */
var DENGE={kucuk:0.5, gorus:380, sakinBekle:3, sakinHiz:0.28, devriye:[0,1,1,2,2,3], ilkUyari:7, devriyeAra:3.2, heli:5, barikat:4, kelepce:2.8};
function crime(amount,cap){ if(pl.dead) return; if(amount>0&&amount<1) amount*=DENGE.kucuk; if(amount>0) window.__crimeT=time; var before=floor(heat), h0=heat; if(heat<1&&heat+amount>=1) window.__heatT0=time; /* aranma yeni başladı: polis önce uyarır, hemen saldırmaz */ heat=min(5.99,heat+amount); if(cap!=null) heat=min(heat,max(h0,cap)); /* küçük suçlar (fiske, ihbar) aranmayı en fazla 1 yıldıza çıkarır */ unseen=0; if(floor(heat)>before) { toast('Aranma seviyesi: '+'★'.repeat(floor(heat)),2); } }
function policeNear(r,needLos){
  for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.type==='polis'&&!v.dead&&v.driver!=='player'){ var d=dist(v.x,v.y,pl.x,pl.y); if(d<r&&(!needLos||d<150||los(v.x,v.y,pl.x,pl.y))) return true; } }
  for(i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop&&p.state!=='dead'){ var d2=dist(p.x,p.y,pl.x,pl.y); if(d2<r&&(!needLos||d2<150||los(p.x,p.y,pl.x,pl.y))) return true; } }
  return false;
}

// ---------- araç fiziği ----------
function stepVehicle(v,dt){
  var c=cos(v.a), s=sin(v.a), P=v.P, inp=v.inp;
  var vf=v.vx*c+v.vy*s, vl=-v.vx*s+v.vy*c;
  var thr=inp.thr, st=inp.str, hb=inp.hb;
  if(v.burning>0) thr*=0.5;
  if(thr>0){ if(vf<0) vf+=thr*P.brake*dt; else vf+=thr*P.acc*(1-clamp(vf/P.maxv,0,1))*dt; }
  else if(thr<0){ if(vf>0) vf+=thr*P.brake*dt; else vf+=thr*P.acc*0.6*(1-clamp(-vf/(P.maxv*0.35),0,1))*dt; }
  else { var dr=140*dt; if(abs(vf)<dr) vf=0; else vf-=(vf>0?1:-1)*dr; }
  vf*=(1-0.12*dt);
  if(hb){ var h=330*dt; if(abs(vf)<h) vf=0; else vf-=(vf>0?1:-1)*h; }
  var sp=abs(vf)/P.maxv;
  var grip=(hb?1.5:(P.grip-sp*1.6))*gripMul; if(v.assist&&!hb&&v.driver==='player') grip=max(grip,P.grip*0.9)*1.7; // kolay sürüş: daha az kayma
  vl*=Math.exp(-grip*dt);
  var isP=v.driver==='player', sf=clamp(abs(vf)/(isP?38:60),0,1)*(vf>=0?1:-1);
  if(isP&&!hb){ var Rmin=(v.L||42)*0.95; sf=Math.min(1,abs(vf)/(Rmin*P.turn*1.22))*(vf>=0?1:-1); if(v.assist) st*=1-0.28*clamp(sp,0,1); } /* oyuncu: dönüş hızı = hız / en küçük dönüş yarıçapı (gerçek araba); yüksek hızda direksiyon biraz yumuşar, telefonda savrulma olmaz */
  var turn=P.turn*(1-(isP?0.18:0.3)*clamp(sp,0,1))*(hb?1.35:1)*(isP?1.22:1); /* oyuncu: daha keskin dönüş, düşük hızda bile çevik, yüksek hızda az kayıp */
  if(isP){ v.strS=(v.strS||0)+(st-(v.strS||0))*Math.min(1,dt*14); st=v.strS; } /* direksiyon yumuşatma: titremesiz ama gecikmesiz */
  var da=st*turn*sf*dt;
  v.vx=c*vf-s*vl; v.vy=s*vf+c*vl;
  v.a+=da; v.steerVis=lerp(v.steerVis,st,0.3);
  v.x+=v.vx*dt; v.y+=v.vy*dt;
  v.fwd=vf; v.lat=vl;
  // patinaj izi
  if(abs(vl)>55&&abs(vf)>60&&v.driver){ skid(v); }
  // yanıyorsa duman
  if(v.burning>0){ v.burning-=dt; if(!window.fxBoom&&Math.random()<dt*30) addPart(v.x+rnd(-6,6),v.y+rnd(-6,6),rnd(-15,15),rnd(-30,-10),rnd(.6,1.1),rnd(5,9),'rgba(40,40,40,.6)',8); if(v.burning<=0) explode(v); }
  else if(v.hp<35&&Math.random()<dt*8) addPart(v.x,v.y,rnd(-10,10),rnd(-30,-10),.7,4,'rgba(90,90,90,.55)',6);
  // karo çarpışması
  var cs=vehCircles(v);
  for(var i=0;i<cs.length;i++){
    circleTiles(cs[i][0],cs[i][1],cs[i][2],function(nx,ny,pen){
      v.x+=nx*pen; v.y+=ny*pen;
      var vn=v.vx*nx+v.vy*ny;
      if(vn<0){
        v.vx-=(1.25)*vn*nx; v.vy-=(1.25)*vn*ny; var imp=-vn;
        v.vx*=0.985; v.vy*=0.985;
        crashImpact(v,imp,cs[i][0]-nx*cs[i][2],cs[i][1]-ny*cs[i][2]);
      }
    });
  }
  v.x=clamp(v.x,10,WW-10); v.y=clamp(v.y,10,WH-10);
}
function crashImpact(v,imp,px,py){
  if(imp>70){ sparks(px,py,floor(imp/40)); }
  if(imp>130&&v.impactT<=0){
    v.impactT=0.25; var dmg=(imp-110)*0.22; v.hp-=dmg; sfx('crash'); if(window.npcEvent) npcEvent('crash',v.x,v.y,1,v.driver==='player');
    if(v.driver==='player'){ cam.shake=min(10,cam.shake+imp/50); pl.hp-=max(0,(imp-190)*0.08); pl.hurt=0.3; if(v.type==='polis') crime(0.0); }
    if(v.hp<=0&&!v.burning&&!v.dead){ v.burning=3.2; }
  }
}
function skid(v){
  while(skids.length>260) skids.shift();
  var c=cos(v.a),s=sin(v.a), rx=v.x-c*v.L*0.32, ry=v.y-s*v.L*0.32, px=-s*v.Wd*0.38, py=c*v.Wd*0.38;
  if(v._sk){ skids.push({x0:v._sk[0],y0:v._sk[1],x1:rx+px,y1:ry+py}); skids.push({x0:v._sk[2],y0:v._sk[3],x1:rx-px,y1:ry-py}); }
  v._sk=[rx+px,ry+py,rx-px,ry-py]; v._skT=0.08;
}
function explode(v){
  v.dead=true; if(window.npcEvent) npcEvent('boom',v.x,v.y,3,v.lastHit==='player'||pl.veh===v); sfx('boom'); cam.shake=max(cam.shake,12);
  var i; v.wreckFire=rnd(7,11); if(window.fxBoom) fxBoom(v.x,v.y); else for(i=0;i<26;i++){ var a=rnd(0,TAU),s=rnd(30,220); addPart(v.x,v.y,cos(a)*s,sin(a)*s,rnd(.4,.9),rnd(5,11),'#ff9f1c',-6); }
  if(pl.veh===v){ pl.hp-=60; pl.hurt=.5; exitVehicle(true); }
  else if(dist(v.x,v.y,pl.x,pl.y)<90&&!pl.veh){ pl.hp-=40; pl.hurt=.5; }
  for(i=0;i<peds.length;i++){ var p=peds[i]; if(p.state!=='dead'&&dist(p.x,p.y,v.x,v.y)<90) hurtPed(p,200,v.x,v.y,v.lastHit==='player'); }
  for(i=0;i<vehicles.length;i++){ var o=vehicles[i]; if(o!==v&&!o.dead&&dist(o.x,o.y,v.x,v.y)<80){ o.hp-=60; if(o.hp<=0&&!o.burning) o.burning=2.5; } }
  if(mission&&mission.veh===v) failMission('Araç yandı!');
}
function vehVeh(dt){
  var aw=[]; for(var z=0;z<vehicles.length;z++){ var q=vehicles[z]; if(!q.sleep&&!q.dead&&(q.driver||q.vx*q.vx+q.vy*q.vy>4||dist(q.x,q.y,pl.x,pl.y)<700)) aw.push(q); }
  var n=aw.length;
  for(var i=0;i<n;i++){ var a=aw[i];
    for(var j=i+1;j<n;j++){ var b=aw[j];
      var dx=b.x-a.x, dy=b.y-a.y, lim=(a.L+b.L)/2+4; if(dx*dx+dy*dy>lim*lim) continue; if(a._hook||b._hook) continue; /* çekiciye bağlı araç */
      var aMov=(a.vx*a.vx+a.vy*a.vy)>4||a.driver, bMov=(b.vx*b.vx+b.vy*b.vy)>4||b.driver; if(!aMov&&!bMov) continue;
      var ca=vehCircles(a), cb=vehCircles(b), done=false;
      for(var p=0;p<3&&!done;p++)for(var q=0;q<3&&!done;q++){
        var x1=ca[p],x2=cb[q], ddx=x2[0]-x1[0], ddy=x2[1]-x1[1], rr2=x1[2]+x2[2], d2=ddx*ddx+ddy*ddy;
        if(d2<rr2*rr2){
          var d=sqrt(d2)||0.01, nx=ddx/d, ny=ddy/d, pen=rr2-d;
          var ma=a.P.mass*(a.driver?1:2.5), mb=b.P.mass*(b.driver?1:2.5), tm=ma+mb;
          a.x-=nx*pen*mb/tm; a.y-=ny*pen*mb/tm; b.x+=nx*pen*ma/tm; b.y+=ny*pen*ma/tm;
          var rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
          if(rv<0){
            var jimp=-(1.35)*rv/(1/ma+1/mb);
            a.vx-=nx*jimp/ma; a.vy-=ny*jimp/ma; b.vx+=nx*jimp/mb; b.vy+=ny*jimp/mb;
            var imp=-rv;
            if(imp>90){ sparks((x1[0]+x2[0])/2,(x1[1]+x2[1])/2,4); }
            if(imp>120){
              if(a.impactT<=0){ a.impactT=.3; a.hp-=(imp-100)*0.2; if(a.hp<=0&&!a.burning) a.burning=3; }
              if(b.impactT<=0){ b.impactT=.3; b.hp-=(imp-100)*0.2; if(b.hp<=0&&!b.burning) b.burning=3; }
              sfx('crash');
              var pv=a.driver==='player'?a:(b.driver==='player'?b:null);
              if(pv){ cam.shake=min(10,cam.shake+imp/60); pl.hp-=max(0,(imp-200)*0.06); var o=pv===a?b:a; o.lastHit='player'; if(o.type==='polis') crime(0.5); }
            }
          }
          done=true;
        }
      }
    }
  }
}

// ---------- AI: trafik ----------
function nodeChoices(ni,nj,d){
  var o=[]; for(var dd=0;dd<4;dd++){ if(dd===(d+2)%4) continue; if(nodeValid(ni+DX[dd],nj+DY[dd])) o.push(dd); }
  if(!o.length) o.push((d+2)%4); return o;
}
function chooseNext(v){
  var ai=v.ai, o=nodeChoices(ai.ni,ai.nj,ai.d);
  if(v.mode==='chase'&&o.length>1){
    var best=o[0],bd=1e9;
    for(var k=0;k<o.length;k++){ var dd=o[k], nx=nodeX(ai.ni+DX[dd]), ny=nodeY(ai.nj+DY[dd]); var dd2=dist(nx,ny,pl.x,pl.y); if(dd2<bd){bd=dd2;best=dd;} }
    ai.nd=Math.random()<0.12?pick(o):best;
  } else {
    // düz gitmeyi tercih et
    ai.nd=(o.indexOf(ai.d)>=0&&Math.random()<0.5)?ai.d:pick(o);
  }
}
function placeOnRoad(v,ni,nj,d,frac){ // (ni,nj) hedef düğüm; frac: önceki düğüme olan uzaklık oranı 0..1
  var pn=[ni-DX[d],nj-DY[d]], lane=laneOff(d);
  var x0=nodeX(pn[0])+lane[0], y0=nodeY(pn[1])+lane[1], x1=nodeX(ni)+lane[0], y1=nodeY(nj)+lane[1];
  v.x=lerp(x0,x1,frac); v.y=lerp(y0,y1,frac); v.a=d*PI/2;
  v.ai={ni:ni,nj:nj,d:d,nd:d,cruise:rnd(130,200)}; chooseNext(v);
}
function randomRoadSpawn(minD,maxD){
  for(var t=0;t<40;t++){
    var ang=rnd(0,TAU), dd=rnd(minD,maxD); var px=pl.x+cos(ang)*dd, py=pl.y+sin(ang)*dd;
    var i=clamp(Math.round((px/T-1.5)/BP),0,13), j=clamp(Math.round((py/T-1.5)/BP),0,12);
    var d=rndi(0,3), ni=i+DX[d], nj=j+DY[d];
    if(!nodeValid(ni,nj)) continue;
    var p={ni:ni,nj:nj,d:d,frac:rnd(0.1,0.9)};
    var lane=laneOff(d); var x=lerp(nodeX(i),nodeX(ni),p.frac)+lane[0], y=lerp(nodeY(j),nodeY(nj),p.frac)+lane[1];
    var dp=dist(x,y,pl.x,pl.y); if(dp<minD*0.9||dp>maxD*1.4) continue; if(started&&!window.seedPeds&&onScreen(x,y,50)) continue;
    // başka araç yakın mı
    var ok=true; for(var k=0;k<vehicles.length;k++){ var o=vehicles[k]; if(!o.dead&&dist(o.x,o.y,x,y)<70){ok=false;break;} }
    if(!ok) continue;
    p.i=i;p.j=j; return p;
  }
  return null;
}
function spawnTraffic(minD,maxD,type){
  var p=randomRoadSpawn(minD,maxD); if(!p) return null;
  if(!type) type=pickTrafficType();
  var v=makeVeh(type,0,0,0); v.driver='npc'; v.mode=type==='polis'?'patrol':'drive';
  placeOnRoad(v,p.ni,p.nj,p.d,p.frac); v.ai.cruise=type==='polis'?160:(type==='dolmus'?150:rnd(130,200));
  var vv=v; vv.vx=cos(v.a)*v.ai.cruise*0.8; vv.vy=sin(v.a)*v.ai.cruise*0.8; return v;
}
var _awakeV=[];
function aiDriveCore(v,dt){
  var ai=v.ai, inp=v.inp, c=cos(v.a), s=sin(v.a);
  var chase=(v.type==='polis'&&heat>=1);
  if(chase&&v.mode!=='chase'){ v.mode='chase'; }
  if(!chase&&v.mode==='chase'){ v.mode='patrol'; }
  var vf=v.vx*c+v.vy*s;
  var tx,ty,vd=ai.cruise;
  var pdist=dist(v.x,v.y,pl.x,pl.y);
  var direct=false;
  if(v.mode==='chase'){
    vd=VT.polis.maxv*0.84;
    if(pdist<520&&los(v.x,v.y,pl.x,pl.y)){ direct=true; var lead=pl.veh?0.35:0; tx=pl.x+(pl.veh?pl.veh.vx:0)*lead; ty=pl.y+(pl.veh?pl.veh.vy:0)*lead;
      if(!pl.veh&&pdist<130){ vd=0; if(!v.deployed&&abs(vf)<60) deployCops(v); } else if(pdist<90) vd=VT.polis.maxv*0.5; }
  }
  if(!direct){
    var d=ai.d, lane=laneOff(d), nx=nodeX(ai.ni)+lane[0], ny=nodeY(ai.nj)+lane[1];
    var along=(d===0)?nx-v.x:(d===1)?ny-v.y:(d===2)?v.x-nx:v.y-ny;
    if(along<55){ // düğüme vardık
      ai.d=ai.nd; ai.ni+=DX[ai.d]; ai.nj+=DY[ai.d]; if(!nodeValid(ai.ni,ai.nj)){ ai.ni-=DX[ai.d]; ai.nj-=DY[ai.d]; ai.d=(ai.d+2)%4; ai.ni+=DX[ai.d]; ai.nj+=DY[ai.d]; }
      chooseNext(v); d=ai.d; lane=laneOff(d); nx=nodeX(ai.ni)+lane[0]; ny=nodeY(ai.nj)+lane[1];
      along=(d===0)?nx-v.x:(d===1)?ny-v.y:(d===2)?v.x-nx:v.y-ny;
    }
    if(d===0||d===2){ ty=ny; tx=v.x+(d===0?1:-1)*90; } else { tx=nx; ty=v.y+(d===1?1:-1)*90; }
    if(ai.nd!==ai.d&&along<150) vd=min(vd,v.mode==='chase'?170:105);
  }
  // engel
  /* araç-araç: önündekine çarpma + kavşakta sağdan gelene yol ver (kilitlenmeyi kırarken bile içinden geçme) */
  var vblk=false; if(v.mode!=='chase'){ var vvx=v.vx||0, vvy=v.vy||0;
    var AV=_awakeV.length?_awakeV:vehicles; for(var i0=0;i0<AV.length&&!vblk;i0++){ var o0=AV[i0]; if(o0===v||o0.dead||o0.sleep||o0.type==='boat') continue; var dx0=o0.x-v.x, dy0=o0.y-v.y, dd0=dx0*dx0+dy0*dy0; if(dd0>22500) continue;
      var fx0=dx0*c+dy0*s, fy0=-dx0*s+dy0*c; if(fx0>0&&fx0<(v.L+o0.L)/2+8&&abs(fy0)<(v.Wd+o0.Wd)/2+2){ vblk=true; break; }
      if(vf>40){ var ovx=o0.vx||0, ovy=o0.vy||0; for(var tt=0.35;tt<=1.05;tt+=0.35){ var ex0=(o0.x+ovx*tt)-(v.x+vvx*tt), ey0=(o0.y+ovy*tt)-(v.y+vvy*tt); if(ex0*ex0+ey0*ey0<Math.pow((v.L+o0.L)*0.42,2)){ var cross=abs(Math.cos(v.a)*Math.cos(o0.a)+Math.sin(v.a)*Math.sin(o0.a))<0.5; if(cross&&(v.yieldT||0)<1.6&&(fy0>0||o0.driver==='player')){ vblk=true; v.yieldT=(v.yieldT||0)+dt; } break; } } } } }
  if(vblk){ vd=0; v.blocked=(v.blocked||0)+dt*0.5; } else if(v.yieldT) v.yieldT=max(0,v.yieldT-dt*0.5);
  if(v.ignore>0) v.ignore-=dt; else {
    var brakeD=34+max(0,vf)*0.55, blocked=false, i;
    var AV2=_awakeV.length?_awakeV:vehicles; for(i=0;i<AV2.length&&!blocked;i++){ var o=AV2[i]; if(o===v||o.dead||o.sleep) continue; if(o.driver==='player'&&v.mode==='chase') continue;
      var dx=o.x-v.x, dy=o.y-v.y; if(dx*dx+dy*dy>14400) continue;
      var fx=dx*c+dy*s, fy=-dx*s+dy*c; var hw=(o.Wd+v.Wd)/2+(o.driver&&o.driver!=='npc'?4:3);
      if(fx>0&&fx<brakeD+o.L/2&&abs(fy)<hw+2) blocked=true; }
    if(!blocked&&!direct){
      {
        if(!pl.veh&&!pl.dead){ var dx2=pl.x-v.x,dy2=pl.y-v.y,fx2=dx2*c+dy2*s,fy2=-dx2*s+dy2*c; if(v.mode!=='chase'&&fx2>0&&fx2<85+vf*0.3&&abs(fy2)<22) blocked=true; }
        for(i=0;i<peds.length&&!blocked;i++){ var p=peds[i]; if(p.state==='dead'||p.cop) continue; var ex=p.x-v.x,ey=p.y-v.y; if(ex*ex+ey*ey>12100) continue; var f3=ex*c+ey*s,g3=-ex*s+ey*c; if(f3>0&&f3<70+vf*0.3&&abs(g3)<20) blocked=true; }
      }
    }
    if(blocked){ vd=0; v.blocked+=dt; if(v.blocked>3.2){ v.ignore=2.2; v.blocked=0; } } else v.blocked=max(0,v.blocked-dt);
  }
  var da=angDiff(v.a,atan2(ty-v.y,tx-v.x));
  var st=clamp(da*2.4,-1,1), thr=clamp((vd-vf)/70,-1,1);
  if(abs(da)>1.0&&vd>0) thr=min(thr,0.35);
  // sıkışma
  if(v.rev>0){ v.rev-=dt; thr=-1; st=-st; }
  else if(vd>0&&abs(vf)<14&&thr>0.2){ v.stuck+=dt; if(v.stuck>1.1){ v.rev=0.9; v.stuck=0; if(direct) v.ignore=1; } } else v.stuck=max(0,v.stuck-dt);
  inp.thr=thr; inp.str=st; inp.hb=(vd===0&&abs(vf)<20)?1:0;
}

// ---------- yayalar ----------
var SKIN=['#f1c9a5','#e0ac85','#c68e63','#8d5a3b','#f5d6b8'];
var SHIRT=['#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6','#1abc9c','#ecf0f1','#e67e22','#34495e','#d35c8a'];
function pedWalkable(x,y){ var tx=floor(x/T),ty=floor(y/T),t=tget(tx,ty); return walkableTile(t)||(t===ROAD&&isZebra(tx,ty)); }
function makePed(x,y,cop){
  var d=floor(rnd(0,4))*PI/2;
  var p=poolTake(PEDPOOL); if(!p) p={}; /* nesne havuzu: uzakta silinen yayalar karantinadan sonra yeniden kullanılır */
  p.x=x; p.y=y; p.a=d; p.dir=d; p.sp=rnd(28,52); p.hp=cop?60:30; p.state='walk'; p.col=cop?'#24407a':pick(SHIRT); p.skin=pick(SKIN); p.hair=pick(['#222','#4a2e1b','#8a6b3a','#ddd','#111']);
  p.t=rnd(1,4); p.ph=rnd(0,6); p.cop=!!cop; p.fear=0; p.atkT=0; p.shootT=rnd(0.5,1.5); p.die=0; p.tx=0; p.ty=0;
  peds.push(p); return p;
}
function spawnPed(minD,maxD){
  for(var t=0;t<30;t++){
    var ang=rnd(0,TAU),dd=rnd(minD,maxD),x=pl.x+cos(ang)*dd,y=pl.y+sin(ang)*dd;
    var tx=floor(x/T),ty=floor(y/T),tt=tget(tx,ty);
    if(tt===SIDE||tt===PARK||tt===PLAZA){ return makePed(x,y,false); }
  }
  return null;
}
var _sdT=0; function G_toastSD(){ if(time-_sdT<6) return false; _sdT=time; return true; }
function hurtPed(p,dmg,sx,sy,byPlayer){
  if(p.state==='dead') return;
  /* meşru müdafaa: sana ilk o saldırdıysa (son 20 sn) suç sayılmaz / az sayılır */ var selfDef=byPlayer&&!p.cop&&(p.state==='fight'||(p._sd&&time-p._sd<20)); if(selfDef) p._sd=time;
  p.hp-=dmg;
  if(p.hp<=0){
    p.state='dead'; p.die=0; sfx('hit'); if(window.npcEvent) npcEvent('kill',p.x,p.y,selfDef?2:3,byPlayer&&!selfDef,p); if(selfDef&&G_toastSD()) toast('Meşru müdafaa: o başlattı, sen bitirdin.',2.2);
    if(p.cop){ if(byPlayer) crime(1.0); addMoney(rndi(20,60),p.x,p.y-10); }
    else { if(byPlayer) crime(p.thief?0.5:selfDef?0.3:(pl.wep&&pl.wep!=='yumruk'?1.0:0.8)); var n=rndi(10,45); pickups.push({x:p.x,y:p.y,t:'cash',amt:n,life:45,active:true}); }
    for(var i=0;i<6;i++) addPart(p.x,p.y,rnd(-60,60),rnd(-60,60),.5,3,'#b3202a',-3);
  } else {
    p.state='flee'; p.fear=rnd(4,7); p.tx=sx; p.ty=sy; sfx('hit'); var kd=max(1,dist(p.x,p.y,sx,sy)); p.kx=(p.x-sx)/kd*min(220,dmg*9); p.ky=(p.y-sy)/kd*min(220,dmg*9); if(window.npcEvent) npcEvent('hurt',p.x,p.y,1,byPlayer&&!selfDef,p);
    if(byPlayer&&!p.thief&&!selfDef) crime(p.cop?1.0:0.4,p.cop?null:1.6);
  }
}
function freeR(x,y){ return !tsolid(floor((x+4)/T),floor(y/T))&&!tsolid(floor((x-4)/T),floor(y/T))&&!tsolid(floor(x/T),floor((y+4)/T))&&!tsolid(floor(x/T),floor((y-4)/T)); }
function pedMove(p,dx,dy){
  var f=(p.cop||p.state==='flee'||!pedWalkable(p.x,p.y))?freeR:pedWalkableR;
  var nx=p.x+dx, ny=p.y+dy, ok=true;
  if(!f(nx,p.y)){ nx=p.x; ok=false; }
  if(!f(nx,ny)){ ny=p.y; ok=false; }
  p.x=nx; p.y=ny; return ok;
}
function pedWalkableR(x,y){ return pedWalkable(x+4,y)&&pedWalkable(x-4,y)&&pedWalkable(x,y+4)&&pedWalkable(x,y-4); }
function updatePedCore(p,dt){
  if(p.state==='dead'){ p.die+=dt; return; }
  p.ph+=dt*8;
  if(p.cop){
    var d=dist(p.x,p.y,pl.x,pl.y);
    if(p.resp&&heat<1&&window.copRespond&&copRespond(p,dt)) return; /* sana saldırana müdahale */
    if(pl.dead||heat<1){ // dağıl
      p.sp=40; p.t-=dt; if(p.t<=0){p.dir=floor(rnd(0,4))*PI/2;p.t=rnd(1,3);} pedMove(p,cos(p.dir)*p.sp*dt,sin(p.dir)*p.sp*dt); p.a=p.dir; return;
    }
    var tx=pl.veh?pl.veh.x:pl.x, ty=pl.veh?pl.veh.y:pl.y;
    var dm=d; if(window.policeGoal&&unseen>1.5&&!los(p.x,p.y,tx,ty)){ var PG=policeGoal(p); tx=PG.x; ty=PG.y; dm=dist(p.x,p.y,tx,ty); }
    var a=atan2(ty-p.y,tx-p.x); p.a=a; var sp=dm<d?95:125;
    if(dm>20){ var ok=pedMove(p,cos(a)*sp*dt,sin(a)*sp*dt); if(!ok){ pedMove(p,0,sin(a)*sp*dt*1.0); pedMove(p,cos(a)*sp*dt,0);} }
    p.atkT-=dt;
    var grace=time-(window.__heatT0||-99)<DENGE.ilkUyari; /* 1 yıldız: yalnız yakalamaya çalışır (kelepçe); 2+ yıldızda ve uyarı süresi bitince coplar */
    if(d<26&&p.atkT<=0&&!pl.dead&&heat>=2&&!grace){ p.atkT=1.4; pl.hp-=3; pl.hurt=.25; sfx('punch'); cam.shake=max(cam.shake,2); } else if(d<60&&p.atkT<=0&&!pl.dead){ p.atkT=2.5; if(!p.say&&window.say) say(p,pick(['Dur! Polis!','Eller görünsün!','Yere yat, yere!','Kıpırdama!']),1.8); }
    p.shootT-=dt;
    if(heat>=4&&!grace&&dm===d&&d<300&&d>60&&p.shootT<=0&&los(p.x,p.y,tx,ty)){ p.shootT=rnd(1.8,2.6); var aa=a+rnd(-0.2,0.2); bullets.push({x:p.x,y:p.y,vx:cos(aa)*520,vy:sin(aa)*520,life:0.7,from:'c',dmg:3}); sfx('shot'); }
    return;
  }
  if(p.state==='flee'){
    p.fear-=dt; if(p.fear<=0){ p.state='walk'; return; }
    var fa=atan2(p.y-p.ty,p.x-p.tx); var sp2=150, ok2=pedMove(p,cos(fa)*sp2*dt,sin(fa)*sp2*dt);
    if(!ok2){ p.dir=fa+rnd(-1.6,1.6); pedMove(p,cos(p.dir)*sp2*dt,sin(p.dir)*sp2*dt); }
    p.a=fa; p.ph+=dt*8; return;
  }
  // gezinti
  p.t-=dt;
  var ok3=pedMove(p,cos(p.dir)*p.sp*dt,sin(p.dir)*p.sp*dt);
  if(!ok3||p.t<=0){
    var ntx=floor(p.x/T),nty=floor(p.y/T), onRoad=tget(ntx,nty)===ROAD;
    p.t=rnd(2,6);
    if(!onRoad||!ok3){
      var tries=0, nd;
      do{ nd=floor(rnd(0,4))*PI/2; tries++; var ax=p.x+cos(nd)*14, ay=p.y+sin(nd)*14; if(pedWalkableR(ax,ay)&&(abs(angDiff(nd,p.dir))<3||tries>5)) break; }while(tries<8);
      p.dir=nd;
    }
  }
  p.a=p.dir;
}
function drawPed(p){
  var x=p.x,y=p.y;
  ctx.save(); ctx.translate(x,y);
  if(p.state==='dead'){
    ctx.rotate(p.a); ctx.globalAlpha=clamp(1-(p.die-8)/2,0,1);
    ctx.fillStyle='rgba(120,0,0,.45)'; ctx.beginPath(); ctx.arc(0,0,9,0,TAU); ctx.fill();
    ctx.fillStyle=p.col; ctx.beginPath(); ctx.ellipse(0,0,8,4.5,0,0,TAU); ctx.fill();
    ctx.fillStyle=p.skin; ctx.beginPath(); ctx.arc(8,0,3.4,0,TAU); ctx.fill();
    ctx.restore(); return;
  }
  ctx.rotate(p.a);
  var sw=sin(p.ph)*(p.state==='flee'||p.cop?4:2.5);
  ctx.fillStyle='rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(1,2,6,8,0,0,TAU); ctx.fill();
  ctx.fillStyle='#222'; ctx.fillRect(sw-2,-5,4,3); ctx.fillRect(-sw-2,2,4,3);
  ctx.fillStyle=p.col; ctx.beginPath(); ctx.ellipse(0,0,4.6,7.3,0,0,TAU); ctx.fill();
  ctx.fillStyle=p.skin; ctx.beginPath(); ctx.arc(1,0,3.8,0,TAU); ctx.fill();
  ctx.fillStyle=p.cop?'#101c3a':p.hair; ctx.beginPath(); ctx.arc(0,0,3.8,PI*0.5,PI*1.5); ctx.fill();
  if(p.cop){ ctx.fillStyle='#fff'; ctx.fillRect(2,-1,2,2); }
  ctx.restore();
}

// ---------- oyuncu ----------
function nearestVeh(r){
  var best=null,bd=r;
  for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.dead||v.driver==='player') continue; var d=dist(v.x,v.y,pl.x,pl.y); if(d<bd){bd=d;best=v;} }
  return best;
}
function enterVehicle(v){ if(window.dlg) return;
  if(v.driver==='npc'){
    var p=makePed(v.x-sin(v.a)*(v.Wd/2+8),v.y+cos(v.a)*(v.Wd/2+8),false); p.state='flee'; p.fear=7; p.tx=pl.x; p.ty=pl.y;
    crime(v.type==='polis'?2:1); toast('Araç gasbettin!',1.8); if(window.npcEvent) npcEvent('jack',v.x,v.y,2,true); if(window.onCarjack) onCarjack(v,p);
  } else if(v.type==='polis'){ crime(1.5); }
  else if(policeNear(450)){ crime(1); }
  pl.veh=v; v.driver='player'; v.ai=null; v.mode='player'; v.sleep=false; v.inp.thr=0;v.inp.str=0;
  pl.x=v.x; pl.y=v.y;
}
function exitVehicle(force){
  var v=pl.veh; if(!v) return;
  var c=cos(v.a),s=sin(v.a), off=v.Wd/2+14, cand=[[-s*off,c*off],[s*off,-c*off],[-c*(v.L/2+12),-s*(v.L/2+12)],[c*(v.L/2+12),s*(v.L/2+12)],[0,0]];
  var px=v.x,py=v.y;
  for(var i=0;i<cand.length;i++){ var x=v.x+cand[i][0],y=v.y+cand[i][1]; if(freeR(x,y)){px=x;py=y;break;} }
  pl.x=px;pl.y=py; pl.a=v.a+PI/2;
  v.driver=null; v.mode='park'; v.inp.thr=0;v.inp.str=0;v.inp.hb=1; v.parkedT=0; if(!v.owned) v.abandoned=true;
  pl.veh=null;
}
function doAttack(){
  if(pl.veh){ var v=pl.veh; if(v.hornT<=0){ v.hornT=0.35; sfx('horn');
      for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='walk'&&!p.cop&&dist(p.x,p.y,v.x,v.y)<110){ p.state='flee';p.fear=2.5;p.tx=v.x;p.ty=v.y; } } }
    return; }
  if(pl.atk>0) return;
  if(pl.ammo>0){
    pl.atk=0.22; pl.ammo--; sfx('shot'); if(window.npcEvent) npcEvent('shot',pl.x,pl.y,2,true);
    var a=pl.a, best=null, bd=1e9;
    for(var i2=0;i2<peds.length;i2++){ var q=peds[i2]; if(q.state==='dead'||q.state==='inside') continue; var d=dist(q.x,q.y,pl.x,pl.y); if(d>380) continue; var ad=abs(angDiff(pl.a,atan2(q.y-pl.y,q.x-pl.x))); if(ad<0.5&&d*(1+ad)<bd&&los(pl.x,pl.y,q.x,q.y)){bd=d*(1+ad);best=q;} }
    if(best) a=atan2(best.y-pl.y,best.x-pl.x);
    bullets.push({x:pl.x+cos(a)*12,y:pl.y+sin(a)*12,vx:cos(a)*760,vy:sin(a)*760,life:0.6,from:'p',dmg:20});
    addPart(pl.x+cos(a)*14,pl.y+sin(a)*14,0,0,0.06,7,'#fff2a0',0);
    pl.a=a; if(policeNear(450)) crime(0.15);
  } else {
    pl.atk=0.38; pl.punch=0.16; sfx('punch');
    for(var k=0;k<peds.length;k++){ var p2=peds[k]; if(p2.state==='dead'||p2.state==='inside') continue; var d2=dist(p2.x,p2.y,pl.x,pl.y); if(d2<34&&abs(angDiff(pl.a,atan2(p2.y-pl.y,p2.x-pl.x)))<1.1){ hurtPed(p2,(p2.cop?9:16)*(window.gucMul?gucMul():1),pl.x,pl.y,true); sparks(p2.x,p2.y,3); } }
  }
}
function killPlayerCheck(){
  plDamageGov(1/60);
  if(pl.hp<=0&&!pl.dead){ pl.dead=3.4; if(pl.veh) exitVehicle(true); mission&&failMission('Hayatını kaybettin'); sfx('boom'); }
}
function respawn(){
  // Ölüm cezası: hastane faturası (₺150 + paranın %8'i, en çok ₺2.500) + taşıdığın mermilerin yarısı "kayboldu"
  var fee=min(money,min(2500,150+floor(money*0.08))); money-=fee; pl.hp=100; pl.dead=0; pl.x=HOSPXY.x; pl.y=HOSPXY.y; pl.a=PI/2; heat=0; unseen=0; pl.armor=0;
  var lostA=0; if(pl.ammoW){ for(var k in pl.ammoW){ var h2=floor((pl.ammoW[k]||0)/2); lostA+=h2; pl.ammoW[k]-=h2; } if(window.syncAmmo) syncAmmo(); }
  peds=peds.filter(function(p){return !p.cop;}); cam.x=pl.x; cam.y=pl.y; if(window.seedAround) seedAround();
  var quip=pick(['Hemşire: "Bir dahaki sefere kask, olur mu?"','Dr. Nihal: "Sigortan yok dediler, kartla mı ödersin?"','Refakatçi teyze: "Geçmiş olsun evladım, çorba getirdim."','Görevli: "Eşyalarının bir kısmı ambulansta kalmış galiba."']);
  toast('Şifa Hastanesi\'nde uyandın. Fatura: '+fmtMoney(fee)+(lostA>0?' • '+lostA+' mermi kayıp':''),4); toast(quip,3.5);
  try{localStorage.setItem('ys_money',String(floor(money)));}catch(e){}
}
function updatePlayer(dt,ctl){
  if(pl.dead>0){ pl.dead-=dt; if(pl.dead<=0) respawn(); return; }
  pl.atk=max(0,pl.atk-dt); pl.punch=max(0,pl.punch-dt); pl.hurt=max(0,pl.hurt-dt);
  if(ctl.enter){
    if(pl.veh) exitVehicle(); else { var v=nearestVeh(72); if(v) enterVehicle(v); }
  }
  if(pl.veh){
    var v2=pl.veh, inp=v2.inp;
    var thr=-ctl.my, st=ctl.mx;
    if(abs(ctl.mx)<0.12) st=0; if(abs(ctl.my)<0.12) thr=0;
    // Kolay sürüş (dokunmatik varsayılan): araç joystick yönüne döner, gaz = itme miktarı
    if(drvMode()==='oklar'&&wheelMode()){ /* oklar: basılı tutunca direksiyon yumuşakça kilide gider, hızlıyken daha az kırılır; bırakınca toplanır */ var fsp=abs(v2.vx*cos(v2.a)+v2.vy*sin(v2.a)), lim=WHEEL_LOCK*clamp(1.05-fsp/900,0.55,1), tg=wheel.held?(wheel.dir||0)*lim:0; wheel.rot+=(tg-wheel.rot)*min(1,dt*(wheel.held?6.5:9)); }
    if(wheelMode()){ /* direksiyon: tam kilit ~86° (eskisi 137°), merkezde hassas tepki */ var wr=drvMode()==='egim'?tilt.g*1.35:wheel.rot/WHEEL_LOCK; wr=clamp(wr,-1,1); st=(abs(wr)<0.02?0:Math.sign(wr)*Math.pow(abs(wr),0.9)); /* tam kilit artık ~57° çevirmede */
      if(held.gas) thr=1; else if(held.brake) thr=-1; else if(!keys['w']&&!keys['s']&&!keys['arrowup']&&!keys['arrowdown']) thr=0; }
    else if(stick&&!(window.settings&&settings.surusMod==='klasik')){ var smag=sqrt(ctl.mx*ctl.mx+ctl.my*ctl.my);
      if(smag<0.15){ thr=0; st=0; } else { var tgt=atan2(ctl.my,ctl.mx), da=angDiff(v2.a,tgt), fwd=v2.vx*cos(v2.a)+v2.vy*sin(v2.a);
        if(abs(da)<2.2){ st=clamp(da*2.4,-1,1); thr=smag*(abs(da)>1.2?0.55:1); if(fwd<-30) st=-st; }
        else if(fwd>70){ thr=-1; st=0; }
        else { thr=smag*0.6; st=da>0?1:-1; } } }
    inp.thr=thr; inp.str=st; inp.hb=ctl.hb?1:0; v2.assist=(isTouch||window.__forceTouch)&&drvMode()!=='klasik';
    // direksiyon bırakılınca kendiliğinden toplanır; düz giderken şerit asistanı aracı yol eksenine hizalar
    if(!wheel.held) wheel.rot*=Math.exp(-6*dt); /* bırakınca direksiyon kendiliğinden toplanır */
    if(v2.assist&&!ctl.hb&&abs(st)<0.06&&!wheel.held&&!(abs(ctl.mx)>0.12)){ /* şerit yardımı yalnız direksiyon bırakılınca: küçük düzeltmelerle savaşmasın */ var fw=v2.vx*cos(v2.a)+v2.vy*sin(v2.a); if(fw>50){ var ax=Math.round(v2.a/(PI/2))*(PI/2), dd=angDiff(v2.a,ax); if(abs(dd)<0.25) v2.a+=dd*min(1,1.6*dt); } }
    pl.x=v2.x; pl.y=v2.y; pl.a=v2.a;
    if(ctl.attack) doAttack();
    if(v2.hornT>0) v2.hornT-=dt;
  } else {
    var mag=sqrt(ctl.mx*ctl.mx+ctl.my*ctl.my);
    var sp=ctl.run?215*(window.kondMul?kondMul():1):125;
    if(mag>0.12){
      var m=min(1,mag); var ang=atan2(ctl.my,ctl.mx);
      pl.a=ang; pl.x+=cos(ang)*sp*m*dt; pl.y+=sin(ang)*sp*m*dt; pl.walk+=dt*(ctl.run?14:9);
    }
    // katı karolar
    circleTiles(pl.x,pl.y,pl.r,function(nx,ny,pen){ pl.x+=nx*pen; pl.y+=ny*pen; });
    // araçlar
    for(var i=0;i<vehicles.length;i++){ var v3=vehicles[i]; if(v3.dead||v3.sleep) continue; if(dist(v3.x,v3.y,pl.x,pl.y)>v3.L) continue;
      var cs=vehCircles(v3);
      for(var k=0;k<3;k++){ var dx=pl.x-cs[k][0],dy=pl.y-cs[k][1],d=sqrt(dx*dx+dy*dy),rr0=cs[k][2]+pl.r;
        if(d<rr0){ var n1=d>0.01?dx/d:1, n2=d>0.01?dy/d:0; pl.x+=n1*(rr0-d); pl.y+=n2*(rr0-d);
          var spd=sqrt(v3.vx*v3.vx+v3.vy*v3.vy);
          if(spd>80&&pl.hurt<=0){ pl.hp-=spd*0.1; pl.hurt=0.4; sfx('hit'); cam.shake=max(cam.shake,5); pl.x+=v3.vx*0.04; pl.y+=v3.vy*0.04; if(v3.driver==='player'){} }
        } }
    }
    pl.x=clamp(pl.x,10,WW-10); pl.y=clamp(pl.y,10,WH-10);
    if(ctl.attack) doAttack();
  }
  killPlayerCheck();
}

// ---------- araç/yaya çarpışması ----------
function vehHits(dt){
  for(var i=0;i<vehicles.length;i++){
    var v=vehicles[i]; if(v.dead||v.sleep) continue;
    var spd=sqrt(v.vx*v.vx+v.vy*v.vy); if(spd<60) continue;
    var cs=null;
    for(var j=0;j<peds.length;j++){ var p=peds[j]; if(p.state==='dead'||p.state==='inside') continue;
      var dx=p.x-v.x,dy=p.y-v.y; if(dx*dx+dy*dy>(v.L*v.L)) { continue; }
      if(!cs) cs=vehCircles(v);
      for(var k=0;k<3;k++){ if(dist(p.x,p.y,cs[k][0],cs[k][1])<cs[k][2]+6){
          var byP=v.driver==='player'; hurtPed(p,spd*0.3,v.x,v.y,byP);
          p.x+=v.vx*0.05; p.y+=v.vy*0.05; if(p.state==='dead') {p.a=atan2(v.vy,v.vx);} else {p.state='flee';p.fear=6;p.tx=v.x;p.ty=v.y;}
          if(byP) { v.lastHit='player'; cam.shake=max(cam.shake,3); }
          break; } }
      if(v.driver==='player'&&spd>150&&p.state==='walk'&&!p.cop&&dx*dx+dy*dy<4900){ p.state='flee';p.fear=2.5;p.tx=v.x;p.ty=v.y; }
    }
  }
}
function updateBullets(dt){
  for(var i=bullets.length-1;i>=0;i--){
    var b=bullets[i]; b.life-=dt; b.x+=b.vx*dt; b.y+=b.vy*dt; var kill=b.life<=0;
    if(!kill&&tsolid(floor(b.x/T),floor(b.y/T))){ kill=true; sparks(b.x,b.y,3); }
    if(!kill&&b.from==='p'){
      for(var j=0;j<peds.length;j++){ var p=peds[j]; if(p.state==='dead'||p.state==='inside') continue; if(dist(p.x,p.y,b.x,b.y)<10){ hurtPed(p,b.dmg,b.x-b.vx*0.1,b.y-b.vy*0.1,true); kill=true; break; } }
      if(!kill) for(j=0;j<vehicles.length;j++){ var v=vehicles[j]; if(v.dead||v.driver==='player') continue; if(dist(v.x,v.y,b.x,b.y)<v.L/2){ v.hp-=4; v.lastHit='player'; if(v.hp<=0&&!v.burning) v.burning=3; if(v.type==='polis') crime(0.5); if(v.driver==='npc') { v.ai&&(v.ai.cruise=min(260,v.ai.cruise*1.4)); } sparks(b.x,b.y,2); kill=true; break; } }
    } else if(!kill&&b.from==='c'){
      if(!pl.dead&&dist(pl.x,pl.y,b.x,b.y)<(pl.veh?16:10)){ pl.hp-=b.dmg*(pl.veh?0.5:1); pl.hurt=0.25; kill=true; sfx('hit'); }
    }
    if(kill) bullets.splice(i,1);
  }
}
function deployCops(v){
  v.deployed=1; var n=0; for(var i=0;i<peds.length;i++) if(peds[i].cop&&peds[i].state!=='dead') n++;
  for(i=0;i<2&&n<6;i++,n++){ var p=makePed(v.x+rnd(-22,22),v.y+rnd(-22,22),true); p.a=v.a; }
}

// ---------- aranma sistemi ----------
var spawnT=0, popT=0;
function updateWanted(dt){
  var stars=floor(heat);
  if(heat>0){
    var seen=policeNear(DENGE.gorus,true);
    if(seen&&stars>0) unseen=0; else unseen+=dt;
    if(unseen>(stars>0?DENGE.sakinBekle:2)){
      heat-=(stars>0?DENGE.sakinHiz:0.12)*dt*(window.szDecayMul?szDecayMul():1);
      if(heat<1&&stars>=1){ heat=0; toast('Polisten kurtuldun!',2.5); sfx('ok'); }
      else if(floor(heat)<stars) toast('Aranma seviyesi düştü',1.6);
    }
    if(heat<0) heat=0;
  }
  stars=floor(heat);
  if(stars>0){
    spawnT-=dt;
    var want=DENGE.devriye[stars], cnt=0;
    for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.type==='polis'&&!v.dead&&v.driver==='npc') cnt++; }
    if(cnt<want&&spawnT<=0){ var vr=viewRadius(); var nv=spawnTraffic(vr+40,vr+700,'polis'); spawnT=2.2; if(nv) nv.mode='chase'; spawnT=DENGE.devriyeAra; }
  } else {
    for(i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop&&p.state!=='dead'&&dist(p.x,p.y,pl.x,pl.y)>500) p.hp=-1; }
  }
}
function onScreen(x,y,m){ m=m||60; var hw=W/cam.zoom/2+m, hh=H/cam.zoom/2+m; return Math.abs(x-cam.x)<hw&&Math.abs(y-cam.y)<hh; }
function viewRadius(){ var vw=W/cam.zoom, vh=H/cam.zoom; return sqrt(vw*vw+vh*vh)/2; }

// ---------- görevler ----------
function randomNodePoint(fromX,fromY,minD,maxD){
  for(var t=0;t<60;t++){
    var i=rndi(0,13), j=rndi(0,12), x=nodeX(i), y=nodeY(j), d=dist(x,y,fromX,fromY);
    if(d>=minD&&d<=maxD) return {x:x,y:y};
  }
  return {x:nodeX(6),y:nodeY(6)};
}
function randomSidewalkPoint(fromX,fromY,minD,maxD){
  for(var t=0;t<200;t++){
    var tx=rndi(1,MW-2),ty=rndi(1,MH-2); if(tget(tx,ty)!==SIDE) continue;
    var x=(tx+.5)*T,y=(ty+.5)*T,d=dist(x,y,fromX,fromY); if(d>=minD&&d<=maxD) return {x:x,y:y};
  }
  return {x:(59.5)*T,y:(53.5)*T};
}
var PAX=['Ahmet Amca','Ayşe Hanım','Mehmet Abi','Zeynep','Hasan Usta','Elif Hanım','Kemal Bey','Fatma Teyze'];
var SIMIT_CUST=['Kahve Diyarı','Çay Ocağı','İş Hanı','Okul','Karakol kantini','Kırık Makas','Terzi Saim'];
function standHint(txt){ if(toastT<=0.5) toast(txt,2.2); }
function updateStands(dt){
  for(var i=0;i<standList.length;i++){
    var s=standList[i]; s.cool=max(0,s.cool-dt);
    if(mission||s.cool>0||pl.dead) continue;
    if(dist(s.x,s.y,pl.x,pl.y)<46){
      if(s.kind==='taksi'){
        if(!pl.veh){ standHint('Yolcu bekliyor! Bir araca binip durağa gel.'); continue; }
        if(pl.veh.type==='polis'){ standHint('Yolcu polis arabasına binmez!'); continue; }
        if(sqrt(pl.veh.vx*pl.veh.vx+pl.veh.vy*pl.veh.vy)>160){ standHint('Yavaşla, yolcu binecek!'); continue; }
        var dst=randomNodePoint(s.x,s.y,700,2300), dd=dist(dst.x,dst.y,s.x,s.y), who=pick(PAX);
        var bonus=pl.veh.type==='taksi'?1.3:1;
        mission={kind:'taksi',stand:s,tx:dst.x,ty:dst.y,rad:80,time:(dd/135+26)*(window.trafikZorluk?trafikZorluk():1),total:(dd/135+26)*(window.trafikZorluk?trafikZorluk():1),reward:floor((90+dd*0.1)*bonus),veh:pl.veh,offT:0,
          title:'Taksi: '+who+' → '+districtAt(dst.x,dst.y)};
        s.cool=30; toast(who+' bindi: "'+pick(['Abi acelem var!','Hadi çabuk, geç kalıyorum.','Boğaz manzarasına doğru, abi.','Yavaş git, midem bulanıyor.'])+'"',3.2);
        sfx('ok');
      } else {
        var dp=randomSidewalkPoint(s.x,s.y,450,1700), dd2=dist(dp.x,dp.y,s.x,s.y), cust=pick(SIMIT_CUST);
        mission={kind:'simit',stand:s,tx:dp.x,ty:dp.y,rad:48,time:(dd2/105+30)*(window.trafikZorluk?trafikZorluk():1),total:(dd2/105+30)*(window.trafikZorluk?trafikZorluk():1),reward:floor(60+dd2*0.09),veh:null,offT:0,
          title:'Simit teslimatı: '+cust+' ('+districtAt(dp.x,dp.y)+')'};
        s.cool=30; toast('Sıcak simitler hazır! Dağıtıma çık.',2.6); sfx('ok');
      }
    }
  }
}
var taxiStreak=0, taxiLastT=-999;
function failMission(why){ if(!mission) return; if(mission.kind==='taksi') taxiStreak=0; toast('Görev başarısız: '+why,3); if(mission.stand) mission.stand.cool=15; mission=null; }
function updateMission(dt){
  if(!mission) return;
  mission.time-=dt;
  if(mission.time<=0){ failMission('Süre doldu'); return; }
  if(mission.kind==='taksi'){
    if(!pl.veh){ mission.offT+=dt; if(mission.offT>12){ failMission('Yolcuyu bıraktın'); return; } } else mission.offT=0;
    if(pl.veh&&pl.veh.dead){ failMission('Araç yandı'); return; }
  }
  var d=dist(pl.x,pl.y,mission.tx,mission.ty);
  if(d<mission.rad){
    if(mission.onDone){ var m0=mission; mission=null; m0.onDone(); return; }
    if(mission.kind==='taksi'){
      if(pl.veh&&sqrt(pl.veh.vx*pl.veh.vx+pl.veh.vy*pl.veh.vy)<130){ taxiStreak=(time-taxiLastT<120)?taxiStreak+1:1; taxiLastT=time; var h0=gameHour(), mul=(taxiStreak>=3?1.5:1)*((h0>=22||h0<5)?1.3:1); var r=floor((mission.reward+floor(mission.time*1.5))*mul); addMoney(r,pl.x,pl.y-20); toast('Yolcu indi! Kazanç: '+fmtMoney(r)+(taxiStreak>=3?'  (seri x'+taxiStreak+')':'')+((h0>=22||h0<5)?'  • gece tarifesi':''),3); mission.stand.cool=12; mission=null; }
    } else { var r2=mission.reward+floor(mission.time*1.2); addMoney(r2,pl.x,pl.y-20); toast('Simitler teslim edildi! Kazanç: '+fmtMoney(r2),3); mission.stand.cool=12; mission=null; }
  }
}

// ---------- toplanabilirler & nüfus ----------
function initPickups(){
  var rng=mulberry(777), n=0;
  while(n<34){
    var tx=floor(rng()*MW), ty=floor(rng()*MH), t=tget(tx,ty);
    if(t!==SIDE&&t!==PLAZA&&t!==PARK) continue;
    var r=rng(); pickups.push({x:(tx+.5)*T,y:(ty+.5)*T,t:r<.4?'hp':r<.7?'ammo':'cash',amt:r<.4?35:r<.7?24:rndi(80,240),active:true,respawn:0,stat:true}); n++;
  }
}
function updatePickups(dt){
  for(var i=pickups.length-1;i>=0;i--){
    var p=pickups[i];
    if(!p.active){ p.respawn-=dt; if(p.respawn<=0) p.active=true; continue; }
    if(!p.stat){ p.life-=dt; if(p.life<=0){ pickups.splice(i,1); continue; } }
    if(pl.dead) continue;
    if(dist(p.x,p.y,pl.x,pl.y)<(pl.veh?30:22)){
      if(p.t==='hp'){ if(pl.hp>=100) continue; pl.hp=min(100,pl.hp+p.amt); floatText(pl.x,pl.y-14,'+Can','#ff7a90'); sfx('ok'); }
      else if(p.t==='ammo'){ pl.ammo+=p.amt; floatText(pl.x,pl.y-14,'+'+p.amt+' mermi','#ffd23f'); sfx('ok'); }
      else addMoney(p.amt,pl.x,pl.y-14);
      if(p.stat){ p.active=false; p.respawn=70; } else pickups.splice(i,1);
    }
  }
}
function managePop(dt){
  popT-=dt; if(popT>0) return; popT=0.35;
  var vr=viewRadius(), npcCnt=0, i;
  for(i=vehicles.length-1;i>=0;i--){
    var v=vehicles[i], d=dist(v.x,v.y,pl.x,pl.y);
    if(v.dead){ v.deadT=(v.deadT||0)+0.35; if(v.deadT>14) vehicles.splice(i,1); continue; }
    if(v.driver==='npc'){
      if(d>max(1800,vr+1200)&&!(mission&&mission.veh===v)&&!v.owned&&!v.keep){ vehicles.splice(i,1); if(v!==pl.veh) poolFree(VEHPOOL,v,40); continue; }
      npcCnt++;
    }
    if(v.abandoned&&v.driver===null&&!v.owned&&!v.keep&&d>max(2200,vr+1500)&&!(mission&&mission.veh===v)){ vehicles.splice(i,1); continue; }
    v.sleep=(v.driver===null)&&d>1300&&(v.vx*v.vx+v.vy*v.vy)<4;
  }
  var tries=0; while(npcCnt<(window.trafficTarget?(window.fxBudget===false?Math.min(28,trafficTarget):trafficTarget):(window.fxBudget===false?18:(isTouch?16:30)))&&tries<3){ if(spawnTraffic(vr*0.75,vr+700)) npcCnt++; tries++; }
  var walkers=0;
  for(i=peds.length-1;i>=0;i--){
    var p=peds[i];
    if(p.state==='dead'&&p.die>10&&!p.keepBody){ peds.splice(i,1); continue; }
    if(p.cop&&p.state!=='dead'&&p.hp<=0){ peds.splice(i,1); continue; }
    if(dist(p.x,p.y,pl.x,pl.y)>vr+1000&&!p.cop&&!p.keep){ peds.splice(i,1); if(!p.res&&!p.storyAI) poolFree(PEDPOOL,p,80); continue; }
    if(!p.cop&&p.state!=='dead'&&p.state!=='inside') walkers++;
  }
  tries=0; var busy=/Çarşı|Merkez|Sahil/.test(districtAt(pl.x,pl.y))?1.35:1; while(walkers<(window.fxBudget===false?38:(isTouch?32:66))*busy*(window.pedDensity?pedDensity():1)&&tries<5){ if(spawnPed(vr*0.85,vr+550)) walkers++; tries++; }
}
function spawnParked(){
  var rng=mulberry(4242);
  function park(x,y,a){ var type=pickParkType(rng); var col=VT[type].randCol?CARCOL[floor(rng()*CARCOL.length)]:null; var v=makeVeh(type,x,y,a,col); v.mode='park'; v.sleep=false; }
  for(var j=0;j<=12;j++)for(var i=0;i<=NBX-1;i++){
    for(var k=0;k<3;k++){
      if(rng()<.3) park((i*BP+4.5+1.35*k)*T,(j*BP+0.26)*T,PI);
      if(rng()<.3) park((i*BP+4.5+1.35*k)*T,(j*BP+3-0.26)*T,0);
    }
  }
  for(var i2=0;i2<=13;i2++)for(var j2=0;j2<=11;j2++){
    for(var k2=0;k2<3;k2++){
      if(rng()<.3) park((i2*BP+0.26)*T,(j2*BP+4.5+1.35*k2)*T,PI/2);
      if(rng()<.3) park((i2*BP+3-0.26)*T,(j2*BP+4.5+1.35*k2)*T,-PI/2);
    }
  }
  // başlangıç araçları (hastane önü)
  vehicles=vehicles.filter(function(v){ return dist(v.x,v.y,HOSPXY.x,HOSPXY.y)>260; });
  var t=makeVeh('taksi',(HOSP.bi*BP+6.2)*T,(HOSP.bj*BP+4+0.26)*T+ (BP-4)*T -0,PI); // yol üst kenarı
  t.y=((HOSP.bj+1)*BP+0.26)*T; t.mode='park';
  var c=makeVeh('araba',(HOSP.bi*BP+7.4)*T,((HOSP.bj+1)*BP+0.26)*T,PI,'#c0392b'); c.mode='park';
}
// ---------- tekne dekoru ----------
var boats=[];
for(var bq=0;bq<7;bq++) boats.push({x:rnd(0,WW),y:(122.3+rnd(0,3))*T,vx:(Math.random()<.5?1:-1)*rnd(10,30),big:bq===0});

// ---------- girdi ----------
var keys={}, isTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
var stick=null, held={attack:false,enter:false,run:false,gas:false,brake:false}, ids={}, enterEdge=false, btn={};
// direksiyon: araçta sol tarafta döndürülen simit + sağda gaz/fren pedalları (dokunmatik varsayılan)
var wheel={id:null,rot:0,ang0:0,rot0:0,cx:0,cy:0,R:60}, tilt={on:false,g:0}, WHEEL_LOCK=Math.PI*1.5; /* direksiyon parmakla birebir döner; tam kilit 270° (sağ-sol toplam 540°, gerçek araç gibi 1,5 tur) */
function drvMode(){ var m=window.settings&&settings.surusMod; return m||'direksiyon'; }
function wheelMode(){ var m=drvMode(); return !!pl.veh&&(isTouch||window.__forceTouch)&&(m==='direksiyon'||m==='egim'||m==='oklar'); }
function layoutButtons(){
  var r=clamp(min(W,H)*0.095,30,52)*(window.ctlScale||1);
  var ib=(window.insB||0)*0.7, ax=W-insR-r*1.3-14, ay=H-r*1.3-12-ib;
  /* sağ küme: Vur köşede, Bin solunda, Koş üstünde, etkileşim çaprazda — aralar en az 0.3r */
  btn={r:r,
    attack:{x:ax,y:ay,r:r*1.12},
    enter:{x:ax-r*2.5,y:ay+r*0.15,r:r},
    run:{x:ax,y:ay-r*2.45,r:r*0.95}};
  btn.R=clamp(min(W,H)*0.15,42,70);
  btn.sx=btn.R+34+insL; btn.sy=H-btn.R-30-ib;
  btn.gas=null; btn.brake=null;
  if(wheelMode()){ var pw=r*1.3, gh=r*2.5, bh=r*1.8, gx=W-insR-10-pw, by=H-ib-10;
    btn.gas={x:gx,y:by-gh,w:pw,h:gh}; btn.brake={x:gx-pw-14,y:by-bh,w:pw,h:bh};
    btn.attack={x:gx+pw/2,y:by-gh-r*0.95,r:r*0.72};
    btn.enter={x:btn.brake.x+pw/2,y:by-bh-r*0.95,r:r*0.78};
    btn.run={x:btn.brake.x-r*1.05,y:by-r*0.9,r:r*0.82};
    wheel.R=clamp(min(W,H)*0.2,56,96)*(window.ctlScale||1); wheel.cx=wheel.R+26+insL; wheel.cy=H-wheel.R-16-ib; }
}
function inRect(x,y,b,pad){ pad=pad||8; return b&&x>=b.x-pad&&x<=b.x+b.w+pad&&y>=b.y-pad&&y<=b.y+b.h+pad; }
function tpos(t){ return scr2g(t.clientX,t.clientY); }
function onTouchStart(e){
  if(!started) return;
  e.preventDefault(); initAudio();
  for(var i=0;i<e.changedTouches.length;i++){
    var t=e.changedTouches[i], tp=tpos(t), x=tp.x, y=tp.y, hit=null;
    var ut=false; for(var u=0;u<uiTaps.length&&!ut;u++) ut=uiTaps[u](x,y); if(ut) continue; if(paused) continue;
    ['attack','enter','run'].forEach(function(n){ var b=btn[n]; if(dist(x,y,b.x,b.y)<b.r*1.3) hit=n; });
    if(!hit&&btn.gas){ if(inRect(x,y,btn.gas)) hit='gas'; else if(inRect(x,y,btn.brake)) hit='brake'; }
    if(hit){ held[hit]=true; ids[t.identifier]=hit; if(hit==='enter') enterEdge=true; }
    else if(wheelMode()&&drvMode()==='oklar'&&wheel.id===null&&x<W*0.5&&y>H*0.24){ wheel.id=t.identifier; wheel.held=true; wheel.dir=x<wheel.cx?-1:1; }
    else if(wheelMode()&&drvMode()==='direksiyon'&&wheel.id===null&&x<W*0.5&&y>H*0.24){ wheel.id=t.identifier; wheel.ang0=atan2(y-wheel.cy,x-wheel.cx); wheel.rot0=wheel.rot; wheel.held=true; wheel.lx=x; }
    else if(!stick&&!wheelMode()&&x<W*0.55&&y>H*0.24){ stick={id:t.identifier,ox:x,oy:y,cx:x,cy:y}; }
  }
}
function onTouchMove(e){
  if(!started) return; e.preventDefault();
  for(var i=0;i<e.changedTouches.length;i++){ var t=e.changedTouches[i]; if(stick&&t.identifier===stick.id){ var tp=tpos(t); stick.cx=tp.x; stick.cy=tp.y; }
    if(wheel.id===t.identifier&&drvMode()==='oklar'){ var to=tpos(t); wheel.dir=to.x<wheel.cx?-1:1; continue; }
    if(wheel.id===t.identifier){ var tq=tpos(t), a=atan2(tq.y-wheel.cy,tq.x-wheel.cx), d=angDiff(wheel.ang0,a); wheel.ang0=a; /* simit parmağı birebir takip eder (gerçek direksiyon gibi) */
      // merkeze çok yakın dokunuşta açı gürültülü: yatay sürükleme ile de çevrilebilir
      var rr0=dist(tq.x,tq.y,wheel.cx,wheel.cy); if(rr0<wheel.R*0.35){ d=(tq.x-(wheel.lx===undefined?tq.x:wheel.lx))/wheel.R*WHEEL_LOCK; } wheel.lx=tq.x; wheel.rot=clamp(wheel.rot+d,-WHEEL_LOCK,WHEEL_LOCK); } } /* merkeze yakın: yatay sürükleme çevirir */
}
function onTouchEnd(e){
  if(!started) return; e.preventDefault();
  for(var i=0;i<e.changedTouches.length;i++){ var t=e.changedTouches[i];
    if(stick&&t.identifier===stick.id) stick=null;
    if(wheel.id===t.identifier){ wheel.id=null; wheel.held=false; }
    if(ids[t.identifier]){ held[ids[t.identifier]]=false; delete ids[t.identifier]; } }
}
document.addEventListener('touchstart',onTouchStart,{passive:false});
document.addEventListener('touchmove',onTouchMove,{passive:false});
document.addEventListener('touchend',onTouchEnd,{passive:false});
document.addEventListener('touchcancel',onTouchEnd,{passive:false});
document.addEventListener('gesturestart',function(e){e.preventDefault();});
document.addEventListener('contextmenu',function(e){e.preventDefault();});
window.addEventListener('keydown',function(e){
  var k=e.key.toLowerCase(); if(k===' ') k='space';
  if(!keys[k]&&(k==='e'||k==='enter')) enterEdge=true;
  keys[k]=true; if(['arrowup','arrowdown','arrowleft','arrowright','space'].indexOf(k)>=0) e.preventDefault();
});
window.addEventListener('keyup',function(e){ var k=e.key.toLowerCase(); if(k===' ') k='space'; keys[k]=false; });
function getCtl(){
  var mx=0,my=0;
  if(stick){ var dx=stick.cx-stick.ox, dy=stick.cy-stick.oy, len=sqrt(dx*dx+dy*dy), R=btn.R; if(len>1){ var m=min(1,len/R); mx=dx/len*m; my=dy/len*m; } }
  var kx=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0), ky=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0);
  if(kx||ky){ var l=sqrt(kx*kx+ky*ky); mx=kx/l; my=ky/l; }
  var sh=keys['shift'], sp=keys['space'];
  var c={mx:mx,my:my,run:held.run||sh,hb:held.run||sh||(sp&&pl.veh),attack:held.attack||keys['f']||keys['j']||(sp&&!pl.veh),enter:enterEdge};
  enterEdge=false; return c;
}

// ---------- çizim: harita ----------
var TCOL=['#6aa84f','#43474f','#c2bcad','#8d8d8d','#2d72ab','#62a352','#d2c7a8','#a98457'];
function drawGround(x0,y0,x1,y1){
  var last=-1, tx, ty, t;
  for(ty=y0;ty<=y1;ty++){
    for(tx=x0;tx<=x1;tx++){
      t=tget(tx,ty); if(t!==last){ ctx.fillStyle=TCOL[t]; last=t; }
      ctx.fillRect(tx*T,ty*T,T+0.8,T+0.8);
    }
  }
  // ayrıntılar
  ctx.lineWidth=1; ctx.strokeStyle='rgba(0,0,0,0.08)'; ctx.beginPath();
  for(ty=y0;ty<=y1;ty++)for(tx=x0;tx<=x1;tx++){ t=tget(tx,ty);
    if(t===SIDE||t===PLAZA||t===PIER){ ctx.moveTo(tx*T,ty*T); ctx.lineTo(tx*T+T,ty*T); ctx.moveTo(tx*T,ty*T); ctx.lineTo(tx*T,ty*T+T); }
  }
  ctx.stroke();
  var wt=time;
  for(ty=y0;ty<=y1;ty++)for(tx=x0;tx<=x1;tx++){
    t=tget(tx,ty); var px=tx*T, py=ty*T, mx=((tx%BP)+BP)%BP, my=((ty%BP)+BP)%BP;
    if(t===ROAD){
      ctx.fillStyle='#e8d36a';
      if(my===1&&mx>=3){ ctx.fillRect(px+T*0.22,py+T/2-1.5,T*0.5,3); }
      else if(mx===1&&my>=3){ ctx.fillRect(px+T/2-1.5,py+T*0.22,3,T*0.5); }
      else if(isZebra(tx,ty)){
        ctx.fillStyle='rgba(255,255,255,.85)';
        if(my<3){ for(var k=0;k<4;k++) ctx.fillRect(px+T*0.2,py+k*T/4+2,T*0.6,T/8); }
        else { for(k=0;k<4;k++) ctx.fillRect(px+k*T/4+2,py+T*0.2,T/8,T*0.6); }
      } else if(mx<3&&my<3){ /* kavşak */ }
    } else if(t===SIDE){
      ctx.fillStyle='#8c877b';
      if(tget(tx,ty-1)===ROAD) ctx.fillRect(px,py,T,3);
      if(tget(tx,ty+1)===ROAD) ctx.fillRect(px,py+T-3,T,3);
      if(tget(tx-1,ty)===ROAD) ctx.fillRect(px,py,3,T);
      if(tget(tx+1,ty)===ROAD) ctx.fillRect(px+T-3,py,3,T);
    } else if(t===PARK){
      if(hash2(tx,ty)<.35){ ctx.fillStyle='#579647'; ctx.fillRect(px+6,py+8,T-14,T-18); }
    } else if(t===WATER){
      var h=hash2(tx,ty);
      ctx.fillStyle='rgba(255,255,255,.07)'; ctx.fillRect(px,py+((tx+wt*0.5)%1)*0,T+0.8,T*0.5*0);
      if(h<.4){ ctx.fillStyle='rgba(255,255,255,.22)'; var ox=((wt*14+h*200)%T); ctx.fillRect(px+ox*0.6,py+h*T*0.9+Math.sin(wt*1.5+h*9)*2,12,2); }
      ctx.fillStyle='rgba(220,240,255,.45)';
      if(tget(tx,ty-1)!==WATER) ctx.fillRect(px,py,T,4);
      if(tget(tx,ty+1)!==WATER&&ty+1<MH) ctx.fillRect(px,py+T-4,T,4);
      if(tget(tx-1,ty)!==WATER&&tx>0) ctx.fillRect(px,py,4,T);
      if(tget(tx+1,ty)!==WATER&&tx+1<MW) ctx.fillRect(px+T-4,py,4,T);
    } else if(t===PIER){
      ctx.fillStyle='rgba(60,35,10,.25)'; for(k=0;k<4;k++) ctx.fillRect(px,py+k*T/4,T,1.5);
    }
  }
}
function drawBuildingShadow(b){ if(b.kind==='fountain') return; ctx.fillStyle='rgba(0,0,0,0.22)'; ctx.fillRect(b.x+10,b.y+10,b.w,b.h); }
function drawBuilding(b){
  var x=b.x,y=b.y,w=b.w,h=b.h,k=b.kind,i,cx=x+w/2,cy=y+h/2;
  if(k==='flat'||k==='tiled'){
    ctx.fillStyle=b.col; ctx.fillRect(x,y,w,h);
    if(k==='flat'){
      ctx.fillStyle=shade(b.col,1.1); ctx.fillRect(x+6,y+6,w-12,h-12);
      ctx.lineWidth=3; ctx.strokeStyle=shade(b.col,0.68); ctx.strokeRect(x+1.5,y+1.5,w-3,h-3);
      var n=w*h>20000?3:2;
      for(i=0;i<n;i++){ var hx=hash2(b.seed,i*3+1),hy=hash2(b.seed,i*3+2); var bx=x+12+hx*(w-40), by=y+12+hy*(h-34);
        ctx.fillStyle='#9aa3a8'; ctx.fillRect(bx,by,14,10); ctx.fillStyle='#6f787d'; ctx.fillRect(bx+2,by+2,10,2); }
      ctx.fillStyle='#c9d0d4'; ctx.beginPath(); ctx.arc(x+w-18,y+h-18,8,0,TAU); ctx.fill(); ctx.strokeStyle='#8a9399'; ctx.lineWidth=1.5; ctx.stroke();
    } else {
      var horiz=w>=h;
      ctx.fillStyle=shade(b.col,1.12);
      if(horiz) ctx.fillRect(x,y,w,h/2); else ctx.fillRect(x,y,w/2,h);
      ctx.fillStyle=shade(b.col,0.86);
      if(horiz) ctx.fillRect(x,cy,w,h/2); else ctx.fillRect(cx,y,w/2,h);
      ctx.strokeStyle='rgba(0,0,0,.13)'; ctx.lineWidth=1.2; ctx.beginPath();
      if(horiz){ for(i=9;i<w;i+=9){ ctx.moveTo(x+i,y); ctx.lineTo(x+i,y+h); } } else { for(i=9;i<h;i+=9){ ctx.moveTo(x,y+i); ctx.lineTo(x+w,y+i); } }
      ctx.stroke();
      ctx.strokeStyle=shade(b.col,0.55); ctx.lineWidth=4; ctx.beginPath();
      if(horiz){ ctx.moveTo(x,cy); ctx.lineTo(x+w,cy); } else { ctx.moveTo(cx,y); ctx.lineTo(cx,y+h); } ctx.stroke();
      ctx.lineWidth=2.5; ctx.strokeStyle=shade(b.col,0.6); ctx.strokeRect(x+1,y+1,w-2,h-2);
    }
  } else if(k==='hospital'){
    ctx.fillStyle='#f4f6f8'; ctx.fillRect(x,y,w,h); ctx.lineWidth=4; ctx.strokeStyle='#b9c3cc'; ctx.strokeRect(x+2,y+2,w-4,h-4);
    ctx.fillStyle='#e7edf2'; ctx.fillRect(x+10,y+10,w-20,h-20);
    ctx.fillStyle='#d62828'; ctx.fillRect(cx-9,cy-30,18,60); ctx.fillRect(cx-30,cy-9,60,18);
    ctx.fillStyle='#c9d3db'; ctx.beginPath(); ctx.arc(x+28,y+28,14,0,TAU); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='#fff'; ctx.font='bold 14px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#8a97a3'; ctx.fillText('H',x+28,y+29);
  } else if(k==='police'){
    ctx.fillStyle='#2b4a7a'; ctx.fillRect(x,y,w,h); ctx.fillStyle='#3a5f99'; ctx.fillRect(x+8,y+8,w-16,h-16);
    ctx.fillStyle='#e8eef7'; ctx.fillRect(x+8,cy-4,w-16,8);
    ctx.fillStyle='#d62828'; ctx.fillRect(x+w-30,y+12,14,10); ctx.fillStyle='#2f7bd6'; ctx.fillRect(x+16,y+12,14,10);
    ctx.lineWidth=3; ctx.strokeStyle='#1a2f52'; ctx.strokeRect(x+1.5,y+1.5,w-3,h-3);
  } else if(k==='mosque'){
    ctx.fillStyle='#d9d2c1'; ctx.fillRect(x,y,w,h); ctx.strokeStyle='#a79f8b'; ctx.lineWidth=3; ctx.strokeRect(x+1.5,y+1.5,w-3,h-3);
    var R=min(w,h)*0.32;
    ctx.fillStyle='#8fb0b5'; [[cx-R*1.25,cy],[cx+R*1.25,cy],[cx,cy-R*1.1],[cx,cy+R*1.1]].forEach(function(p){ ctx.beginPath(); ctx.arc(p[0],p[1],R*0.55,0,TAU); ctx.fill(); });
    ctx.fillStyle='#6f98a0'; ctx.beginPath(); ctx.arc(cx,cy,R,0,TAU); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(cx-R*0.3,cy-R*0.3,R*0.45,0,TAU); ctx.fill();
    ctx.fillStyle='#c0392b'; ctx.beginPath(); ctx.arc(cx,cy,4,0,TAU); ctx.fill();
    [[x+12,y+12],[x+w-12,y+12]].forEach(function(p){ ctx.fillStyle='#eee'; ctx.beginPath(); ctx.arc(p[0],p[1],9,0,TAU); ctx.fill(); ctx.strokeStyle='#999'; ctx.lineWidth=2; ctx.stroke(); ctx.fillStyle='#c0392b'; ctx.beginPath(); ctx.arc(p[0],p[1],4,0,TAU); ctx.fill(); });
  } else if(k==='bazaar'){
    ctx.fillStyle='#a3472f'; ctx.fillRect(x,y,w,h);
    for(i=0;i<8;i++){ ctx.fillStyle=i%2?'#b95a3d':'#92402a'; ctx.fillRect(x+i*w/8,y,w/8,h); }
    ctx.fillStyle='#b8b0a0'; [[0.25,0.3],[0.7,0.5],[0.4,0.75]].forEach(function(p){ ctx.beginPath(); ctx.arc(x+w*p[0],y+h*p[1],13,0,TAU); ctx.fill(); ctx.strokeStyle='#7f786a'; ctx.lineWidth=2; ctx.stroke(); });
    ctx.lineWidth=3; ctx.strokeStyle='#5d2a1b'; ctx.strokeRect(x+1.5,y+1.5,w-3,h-3);
  } else if(k==='stadium'){
    ctx.fillStyle='#8f98a1'; rr(ctx,x,y,w,h,50); ctx.fill();
    ctx.fillStyle='#4c9a3b'; rr(ctx,x+20,y+22,w-40,h-44,30); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=2; rr(ctx,x+28,y+30,w-56,h-60,22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx,y+30); ctx.lineTo(cx,y+h-30); ctx.stroke(); ctx.beginPath(); ctx.arc(cx,cy,16,0,TAU); ctx.stroke();
    ctx.strokeStyle='#6b737b'; ctx.lineWidth=4; rr(ctx,x+2,y+2,w-4,h-4,48); ctx.stroke();
  } else if(k==='fountain'){
    ctx.fillStyle='#d2c7a8'; ctx.fillRect(x,y,w,h);
    var r0=w/2*0.95; ctx.fillStyle='#b9b2a0'; ctx.beginPath(); ctx.arc(cx,cy,r0,0,TAU); ctx.fill();
    ctx.fillStyle='#5fb8de'; ctx.beginPath(); ctx.arc(cx,cy,r0*0.82,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx,cy,r0*(0.3+0.4*((time*0.5)%1)),0,TAU); ctx.stroke();
    ctx.fillStyle='#e8f6ff'; ctx.beginPath(); ctx.arc(cx,cy,r0*0.18,0,TAU); ctx.fill();
  } else if(k==='containers'){
    ctx.fillStyle='#77746d'; ctx.fillRect(x,y,w,h);
    var pal=['#c0392b','#2980b9','#e6a117','#27ae60','#7f8c8d','#8e44ad','#d35400'];
    for(var r=0;r<7;r++)for(var c=0;c<3;c++){ var hh=hash2(b.seed*13+r,c+5); if(hh<.12) continue;
      var cxx=x+8+c*60, cyy=y+6+r*26; ctx.fillStyle=pal[floor(hh*pal.length)%pal.length]; ctx.fillRect(cxx,cyy,54,21);
      ctx.fillStyle='rgba(0,0,0,.22)'; for(i=4;i<54;i+=7) ctx.fillRect(cxx+i,cyy,1.5,21); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=1; ctx.strokeRect(cxx,cyy,54,21); }
  }
}
function drawLabel(b){
  if(!b.name) return;
  var big=(b.kind==='hospital'||b.kind==='police'||b.kind==='mosque'||b.kind==='bazaar'||b.kind==='stadium'||b.kind==='containers');
  ctx.font=(big?'bold 15px ':'bold 12px ')+'sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  if(!b.tw||b.twb!==big){ b.tw=ctx.measureText(b.name).width+12; b.twb=big; }
  var lx=b.x+b.w/2, ly=b.y+b.h/2+(b.kind==='hospital'?42:(b.kind==='mosque'?0:0));
  if(b.kind==='flat'||b.kind==='tiled'){ ly=b.y+(b.side<2?10+ (b.h>100?8:0):b.h-14); }
  ctx.fillStyle='rgba(10,15,25,.62)'; rr(ctx,lx-b.tw/2,ly-9,b.tw,18,6); ctx.fill();
  ctx.fillStyle='#fff'; ctx.fillText(b.name,lx,ly+0.5);
}
function drawTree(t){
  ctx.fillStyle='rgba(0,0,0,.2)'; ctx.beginPath(); ctx.arc(t.x+6,t.y+7,t.r,0,TAU); ctx.fill();
  ctx.fillStyle=t.c; ctx.beginPath(); ctx.arc(t.x,t.y,t.r,0,TAU); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(t.x-t.r*0.3,t.y-t.r*0.3,t.r*0.55,0,TAU); ctx.fill();
}
function drawDecor(d){
  if(d.t==='path'){ ctx.fillStyle='#d9cfb4'; ctx.fillRect(d.x,d.y,d.w,d.h); }
  else if(d.t==='bench'){ ctx.fillStyle='#6b4423'; ctx.fillRect(d.x-10,d.y-4,20,8); ctx.fillStyle='#8a5a2e'; ctx.fillRect(d.x-10,d.y-4,20,3); }
  else if(d.t==='pond'){ ctx.fillStyle='#4aa3d6'; ctx.beginPath(); ctx.arc(d.x,d.y,d.r,0,TAU); ctx.fill(); ctx.strokeStyle='#cfe8f5'; ctx.lineWidth=2; ctx.stroke(); }
  else if(d.t==='table'){ ctx.fillStyle='rgba(0,0,0,.18)'; ctx.beginPath(); ctx.arc(d.x+4,d.y+4,14,0,TAU); ctx.fill(); ctx.fillStyle='#c0392b'; ctx.beginPath(); ctx.arc(d.x,d.y,14,0,TAU); ctx.fill(); ctx.fillStyle='#f4ece0'; for(var i=0;i<6;i+=2){ ctx.beginPath(); ctx.moveTo(d.x,d.y); ctx.arc(d.x,d.y,14,i*PI/3,(i+1)*PI/3); ctx.fill(); } }
  else if(d.t==='sadirvan'){ ctx.fillStyle='#bdb7a6'; ctx.beginPath(); ctx.arc(d.x,d.y,16,0,TAU); ctx.fill(); ctx.fillStyle='#5fb8de'; ctx.beginPath(); ctx.arc(d.x,d.y,11,0,TAU); ctx.fill(); }
}
function drawStand(s){
  var x=s.x,y=s.y, on=s.cool<=0&&!mission;
  var pulse=1+sin(time*4)*0.08;
  ctx.fillStyle=on?(s.kind==='taksi'?'rgba(255,210,63,.28)':'rgba(255,120,60,.28)'):'rgba(150,150,150,.15)';
  ctx.beginPath(); ctx.arc(x,y,38*pulse,0,TAU); ctx.fill();
  ctx.strokeStyle=on?(s.kind==='taksi'?'#ffd23f':'#ff7a3c'):'#999'; ctx.lineWidth=3; ctx.stroke();
  if(s.kind==='taksi'){
    ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(x-12,y-7,28,18);
    ctx.fillStyle='#f5c518'; ctx.fillRect(x-14,y-9,28,18); ctx.fillStyle='#111';
    for(var i=0;i<7;i++) if(i%2===0) ctx.fillRect(x-14+i*4,y-9,4,4); else ctx.fillRect(x-14+i*4,y-5,4,4);
    ctx.fillStyle='#111'; ctx.font='bold 8px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('TAKSİ',x,y+4);
  } else {
    ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(x+3,y+4,15,0,TAU); ctx.fill();
    for(var k=0;k<8;k++){ ctx.fillStyle=k%2?'#fff':'#d62828'; ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,15,k*PI/4,(k+1)*PI/4); ctx.fill(); }
    ctx.fillStyle='#8a5a2e'; ctx.beginPath(); ctx.arc(x,y,2.5,0,TAU); ctx.fill();
    ctx.fillStyle='#e0a050'; ctx.fillRect(x+10,y+8,12,7);
  }
  if(dist(x,y,pl.x,pl.y)<330){
    var t=s.kind==='taksi'?'Taksi Durağı':'Simit Tezgâhı'; ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    var tw=ctx.measureText(t).width+10; ctx.fillStyle='rgba(10,15,25,.65)'; rr(ctx,x-tw/2,y-38,tw,16,5); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillText(t,x,y-30);
  }
}
function drawPickup(p){
  if(!p.active) return;
  var bob=sin(time*3+p.x)*2, x=p.x,y=p.y+bob;
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x+2,p.y+8,8,4,0,0,TAU); ctx.fill();
  if(p.t==='hp'){ ctx.fillStyle='#e0a050'; ctx.beginPath(); ctx.arc(x,y,9,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillRect(x-5,y-1.5,10,3); ctx.fillRect(x-1.5,y-5,3,10); ctx.strokeStyle='#8a5a2e'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,y,9,0,TAU); ctx.stroke(); ctx.fillStyle='#e03c5a'; ctx.fillRect(x-5,y-1.5,10,3); ctx.fillRect(x-1.5,y-5,3,10); }
  else if(p.t==='ammo'){ ctx.fillStyle='#2b2f36'; ctx.beginPath(); ctx.arc(x,y,9,0,TAU); ctx.fill(); ctx.fillStyle='#ffd23f'; for(var i=-1;i<=1;i++) ctx.fillRect(x+i*4-1.2,y-5,2.4,10); ctx.strokeStyle='#ffd23f'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(x,y,9,0,TAU); ctx.stroke(); }
  else { ctx.fillStyle='#2e9e4f'; ctx.beginPath(); ctx.arc(x,y,9,0,TAU); ctx.fill(); ctx.strokeStyle='#bff0c8'; ctx.lineWidth=1.5; ctx.stroke(); ctx.fillStyle='#fff'; ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('₺',x,y+0.5); }
}
function drawVehicle(v){
  var sp=carSprite(v);
  ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a);
  if(v.dead){ ctx.globalAlpha=0.9; }
  ctx.drawImage(sp,-sp.width/6,-sp.height/6,sp.width/3,sp.height/3);
  if(v.type==='polis'&&!v.dead&&(v.mode==='chase'||(v.driver==='player'&&heat>0))){
    var on=floor(time*8)%2; ctx.fillStyle=on?'rgba(255,30,30,.9)':'rgba(40,110,255,.9)'; ctx.fillRect(-2,on?-8:2,5,6);
    ctx.fillStyle=on?'rgba(255,30,30,.25)':'rgba(40,110,255,.25)'; ctx.beginPath(); ctx.arc(0,on?-5:5,18,0,TAU); ctx.fill();
  }
  if(v.hornT>0){ ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(v.L/2,0,10,-0.8,0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(v.L/2,0,17,-0.7,0.7); ctx.stroke(); }
  ctx.restore();
  if((v.burning>0||(v.dead&&v.wreckFire>0))&&window.drawCarFire) drawCarFire(v);
}
function drawPlayer(){
  var x=pl.x,y=pl.y;
  ctx.save(); ctx.translate(x,y); ctx.rotate(pl.a); ctx.scale(1.22,1.22);
  var sw=sin(pl.walk)*4;
  ctx.fillStyle='rgba(255,255,255,.28)'; ctx.beginPath(); ctx.arc(0,0,13,0,TAU); ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(1,2,6,8.5,0,0,TAU); ctx.fill();
  ctx.fillStyle='#1b1b1b'; ctx.fillRect(sw-2.5,-5.5,5,3.5); ctx.fillRect(-sw-2.5,2,5,3.5);
  if(pl.punch>0){ ctx.fillStyle='#e0a98a'; ctx.beginPath(); ctx.arc(10+ (pl.punch/0.16)*3,3,3.2,0,TAU); ctx.fill(); }
  else if(pl.ammo>0){ ctx.fillStyle='#e0a98a'; ctx.beginPath(); ctx.arc(7,3.5,2.8,0,TAU); ctx.fill(); ctx.fillStyle='#222'; ctx.fillRect(8,2.2,8,2.8); }
  ctx.fillStyle=pl.hurt>0?'#ffffff':'#d62828'; ctx.beginPath(); ctx.ellipse(0,0,5,8,0,0,TAU); ctx.fill();
  ctx.fillStyle='#e0a98a'; ctx.beginPath(); ctx.arc(1,0,4.1,0,TAU); ctx.fill();
  ctx.fillStyle='#2b1d12'; ctx.beginPath(); ctx.arc(0,0,4.1,PI*0.5,PI*1.5); ctx.fill();
  ctx.restore();
}

// ---------- minimap ----------
var mmCv=null, MMS=2, MMPAD=30;
function buildMinimap(){
  mmCv=document.createElement('canvas'); var n=(MW+MMPAD*2)*MMS; mmCv.width=n; mmCv.height=n;
  var g=mmCv.getContext('2d'); g.fillStyle='#2d72ab'; g.fillRect(0,0,n,n);
  var col=['#6aa84f','#5a5e66','#cfc9b8','#9b8f86','#2d72ab','#4f9a45','#d2c7a8','#a98457'];
  for(var y=0;y<MH;y++)for(var x=0;x<MW;x++){ var t=tiles[y*MW+x]; if(t===WATER) continue; g.fillStyle=col[t]; g.fillRect((x+MMPAD)*MMS,(y+MMPAD)*MMS,MMS,MMS); }
  buildings.forEach(function(b){ var c=b.kind==='hospital'?'#fff':b.kind==='police'?'#3a5f99':(b.col||'#999'); g.fillStyle=c; g.fillRect((b.x/T+MMPAD)*MMS,(b.y/T+MMPAD)*MMS,b.w/T*MMS,b.h/T*MMS); });
}
function drawMinimap(){
  var ms=mmSize(), mx0=10+insL, my0=MMY(), span=54;
  var cxT=pl.x/T+MMPAD, cyT=pl.y/T+MMPAD, sc=ms/span;
  ctx.save();
  rr(ctx,mx0,my0,ms,ms,10); ctx.clip();
  ctx.fillStyle='#1b3a57'; ctx.fillRect(mx0,my0,ms,ms);
  var sw=span*MMS, sx=(cxT-span/2)*MMS, sy=(cyT-span/2)*MMS;
  ctx.imageSmoothingEnabled=true; ctx.drawImage(mmCv,sx,sy,sw,sw,mx0,my0,ms,ms); ctx.fillStyle='rgba(18,26,38,.38)'; ctx.fillRect(mx0,my0,ms,ms);
  function P(wx,wy){ return [mx0+((wx/T+MMPAD)-(cxT-span/2))*sc, my0+((wy/T+MMPAD)-(cyT-span/2))*sc]; }
  function dot(wx,wy,r,c){ var p=P(wx,wy); if(p[0]<mx0-6||p[1]<my0-6||p[0]>mx0+ms+6||p[1]>my0+ms+6) return; ctx.fillStyle=c; ctx.beginPath(); ctx.arc(p[0],p[1],r*0.8,0,TAU); ctx.fill(); }
  var hp=P(HOSPXY.x,HOSPXY.y-2*T); ctx.fillStyle='#fff'; ctx.fillRect(hp[0]-4,hp[1]-4,8,8); ctx.fillStyle='#d62828'; ctx.fillRect(hp[0]-1,hp[1]-3.5,2,7); ctx.fillRect(hp[0]-3.5,hp[1]-1,7,2);
  standList.forEach(function(s){ dot(s.x,s.y,2.6,s.kind==='taksi'?'#ffd23f':'#ff7a3c'); });
  for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.type==='polis'&&!v.dead&&!v.sleep&&v.driver!=='player') dot(v.x,v.y,3,(floor(time*4)%2)?'#ff3030':'#3a7bff'); }
  for(i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop&&p.state!=='dead') dot(p.x,p.y,2,'#6aa0ff'); }
  if(mission){ var q=P(mission.tx,mission.ty); var qx=clamp(q[0],mx0+6,mx0+ms-6), qy=clamp(q[1],my0+6,my0+ms-6); ctx.fillStyle=(floor(time*3)%2)?'#fff':'#ffd23f'; ctx.beginPath(); ctx.arc(qx,qy,4.5,0,TAU); ctx.fill(); ctx.strokeStyle='#000'; ctx.lineWidth=1.5; ctx.stroke(); }
  for(var mh=0;mh<mmHooks.length;mh++) mmHooks[mh](P,dot,mx0,my0,ms);
  var c0=mx0+ms/2, c1=my0+ms/2; ctx.save(); ctx.translate(c0,c1); ctx.rotate(pl.a); ctx.fillStyle='#fff'; ctx.strokeStyle='#d62828'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(-4,4.5); ctx.lineTo(-2,0); ctx.lineTo(-4,-4.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=2; rr(ctx,mx0,my0,ms,ms,10); ctx.stroke();
  return ms;
}

// ---------- HUD ----------
function star(cx,cy,r,fill,stroke){
  ctx.beginPath(); for(var i=0;i<10;i++){ var a=-PI/2+i*PI/5, rad=i%2?r*0.45:r; ctx.lineTo(cx+cos(a)*rad,cy+sin(a)*rad); } ctx.closePath();
  ctx.fillStyle=fill; ctx.fill(); ctx.lineWidth=1.5; ctx.strokeStyle=stroke; ctx.stroke();
}
function txt(s,x,y,size,col,align,bold){ // HUD yazı ölçeği: büyük ekranda biraz büyür, telefonda 11px altına inmez
  var FS=clamp(H/390,0.95,1.15); size=max(11,Math.round(size*FS*2)/2);
  ctx.font=(bold===false?'':'bold ')+size+'px system-ui,sans-serif'; ctx.textAlign=align||'left'; ctx.textBaseline='middle';
  if(col!=='#3a2414'){ ctx.lineWidth=Math.max(2,size/6); ctx.strokeStyle='rgba(0,0,0,.65)'; ctx.lineJoin='round'; ctx.strokeText(s,x,y); } ctx.fillStyle=col||'#fff'; ctx.fillText(s,x,y);
}
function drawBtn(b,label,sub,pressed,col){
  ctx.globalAlpha=pressed?0.85:0.5;
  ctx.fillStyle=pressed?'#ffffff':'rgba(20,30,42,1)'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,TAU); ctx.fill();
  ctx.globalAlpha=pressed?1:0.85; ctx.lineWidth=3; ctx.strokeStyle=col; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,TAU); ctx.stroke();
  ctx.globalAlpha=1; ctx.font='bold '+floor(b.r*0.36)+'px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle=pressed?'#111':'#fff'; ctx.fillText(label,b.x,b.y+(sub?-b.r*0.12:0));
  if(sub){ ctx.font=floor(b.r*0.26)+'px system-ui,sans-serif'; ctx.fillStyle=pressed?'#333':'#cfe3f2'; ctx.fillText(sub,b.x,b.y+b.r*0.3); }
}
var lastDist='', distShow=0;
function moneyHUD(RX){ if(window.PX&&PX.isOn&&PX.digits){ var mstr=fmtMoney(money).replace('₺',''), msc=H<360?2:3, mw=PX.digits(mstr,RX,22,msc,'#9dff9d','right'); ctx.font='700 '+(msc*7+3)+"px 'Pixelify Sans',system-ui,sans-serif"; ctx.textAlign='right'; ctx.textBaseline='middle'; ctx.fillStyle='rgba(10,8,16,.85)'; ctx.fillText('₺',RX-mw-3+1,23); ctx.fillStyle='#9dff9d'; ctx.fillText('₺',RX-mw-3,22); if(PX.uiDraw){ var cs=msc*7+5, tw2=ctx.measureText('₺').width; PX.uiDraw(ctx,'para',RX-mw-3-tw2-cs-3,22-cs/2,cs,cs); } }
  else txt(fmtMoney(money),RX,24,clamp(H*0.06,18,26),'#9dff9d','right'); }
function drawHUD(){
  ctx.setTransform(RS,0,0,RS,0,0); var RX=W-14-insR;
  if(pl.dead>0){ /* ölüm ekranı: HUD tamamen gizli */ var da=clamp((3.4-pl.dead)*1.5,0.35,0.92); ctx.fillStyle='rgba(0,0,0,'+da+')'; ctx.fillRect(0,0,W,H); if(da>0.3){ txt('HASTANEYE KALDIRILDIN',W/2,H/2,clamp(H*0.08,22,40),'#ff6b6b','center'); txt('Masraf: hastane faturası',W/2,H/2+clamp(H*0.08,22,40),13,'#cfd8e3','center'); } return; }
  var ms=drawMinimap();
  // para & can & yıldız
  moneyHUD(RX);
  var bw=clamp(W*0.15,90,140), bx=RX-bw, by=44;
  var uiB=window.PX&&PX.isOn&&PX.ui&&PX.ui('bar_bos');
  if(uiB){ /* el çizimi can çubuğu: ahşap-pirinç çerçeve (3 dilim) + kalp */ var fk=0.5, U=uiB.r, cap=30, fh=Math.round(55*fk), cw=Math.round(cap*fk), ix=Math.round((24-0)*fk), fx=Math.round(bx-ix), fw=Math.round(bw+ix*2), fy=Math.round(by+5-fh/2), cy0=Math.round(by+5-11*fk), ch=Math.round(22*fk), hpw=Math.round(max(0,bw*clamp(pl.hp/100,0,1)));
    ctx.drawImage(uiB.i,U[0],U[1],cap,U[3],fx,fy,cw,fh); ctx.drawImage(uiB.i,U[0]+U[2]-cap,U[1],cap,U[3],fx+fw-cw,fy,cw,fh); ctx.drawImage(uiB.i,U[0]+cap,U[1],U[2]-cap*2,U[3],fx+cw,fy,fw-cw*2,fh);
    ctx.fillStyle=pl.hp>35?'#d8323f':'#ff9a1f'; ctx.fillRect(Math.round(bx),cy0,hpw,ch); ctx.fillStyle='rgba(255,255,255,.3)'; ctx.fillRect(Math.round(bx),cy0,hpw,Math.max(1,Math.round(ch/4)));
    var hs=Math.round(fh*0.78); PX.uiDraw(ctx,'kalp',fx-hs+3,by+5-hs/2,hs,Math.round(hs*37/40)); }
  else { ctx.fillStyle='rgba(0,0,0,.55)'; rr(ctx,bx-2,by-2,bw+4,14,7); ctx.fill();
  ctx.fillStyle=pl.hp>35?'#e8344f':'#ff9a1f'; rr(ctx,bx,by,max(0,bw*clamp(pl.hp/100,0,1)),10,5); ctx.fill();
  txt('CAN',bx-6,by+5,11,'#fff','right'); }
  if(pl.ammo>0) txt('Mermi: '+pl.ammo,RX,72,13,'#ffd23f','right');
  var stars=floor(heat), sr=clamp(H*0.032,10,15), sx0=RX-sr;
  if(stars>0) for(var i=0;i<5;i++){ var on=i<stars; var blink=on&&floor(time*4)%2===0&&unseen<5; star(sx0-i*sr*2.2,pl.ammo>0?96:80,sr,on?(blink?'#fff':'#ffd23f'):'rgba(0,0,0,.35)',on?'#a36b00':'rgba(255,255,255,.35)'); }
  if(stars>0&&unseen>5&&!window.aramaDbg){ txt('Saklan...',RX,pl.ammo>0?116:100,11,'#ffd23f','right'); }
  // bölge / sokak
  var SL=window.stableLoc?stableLoc(0):null, dn=SL?SL.d:districtAt(pl.x,pl.y), sn=SL?SL.s:streetAt(pl.x,pl.y);
  if(dn!==lastDist){ lastDist=dn; distShow=3.2; }
  if(!(window.PX&&PX.isOn&&PX.statusCard)) txt(dn+(sn?' • '+sn:''),10+insL,MMY()+ms+14,12,'#fff','left',false);
  // bildirim yığını: görev çubuğu/hikâye bandının altında tek sütun
  var ny=isPortraitUI()?MMY()+mmSize()+92:(mission?104:86);
  if(distShow>0){ ctx.globalAlpha=clamp(distShow,0,1); txt(dn.toLocaleUpperCase('tr'),W/2,ny,clamp(H*0.06,18,30),'#fff','center'); ctx.globalAlpha=1; ny+=clamp(H*0.06,18,30)+10; }
  // görev paneli
  if(mission){
    var pw=clamp(W*0.42,Math.min(W-40,320),420), px=W/2-pw/2, py=window.missionPanelY?missionPanelY():8;
    var mc=mission.kind==='taksi'?'#ffd23f':'#ff7a3c';
    if(window.PX&&PX.isOn&&PX.panel) PX.panel(px,py,pw,52,'rgba(26,22,18,.92)',mc); else { ctx.fillStyle='rgba(10,20,32,.72)'; rr(ctx,px,py,pw,52,10); ctx.fill(); ctx.strokeStyle=mc; ctx.lineWidth=2; rr(ctx,px,py,pw,52,10); ctx.stroke(); }
    ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#fff';
    var title=mission.title; while(ctx.measureText(title).width>pw-16&&title.length>10) title=title.slice(0,-2); ctx.fillText(title,W/2,py+14);
    var dm=floor(dist(pl.x,pl.y,mission.tx,mission.ty)/T*10); // ~ metre (1 karo = 10 m)
    ctx.font='12px system-ui,sans-serif'; ctx.fillStyle=mc; ctx.fillText(Math.max(0,floor(mission.time))+' sn  •  '+dm+' m  •  '+fmtMoney(mission.reward),W/2,py+30);
    ctx.fillStyle='rgba(255,255,255,.15)'; ctx.fillRect(px+10,py+41,pw-20,5); ctx.fillStyle=mission.time<10?'#ff4d4d':mc; ctx.fillRect(px+10,py+41,(pw-20)*clamp(mission.time/mission.total,0,1),5);
  }
  if(toastT<=0&&toastQ.length){ var tq=toastQ.shift(); toastTxt=tq[0]; toastT=tq[1]; }
  if(window.topStackBottom){ var tsb=topStackBottom(); if(tsb&&ny<tsb+4) ny=tsb+6; }
  if(window.__bandR&&__bandR.on&&ny<__bandR.y+__bandR.h+6&&ny+40>__bandR.y) ny=__bandR.y+__bandR.h+8; /* tepe bandıyla çakışma yok */
  if(toastT>0){ toastBand(toastTxt,ny,clamp(H*0.034,12,15),clamp(toastT*2,0,1)); }
  // hız göstergesi
  if(pl.veh){
    var spd=floor(sqrt(pl.veh.vx*pl.veh.vx+pl.veh.vy*pl.veh.vy)*0.28);
    var bsf=botSafe(); txt(spd+' km/sa',W/2,H-30-bsf,16,'#fff','center');
    ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(W/2-40,H-18-bsf,80,6); ctx.fillStyle=pl.veh.hp>40?'#6ad06a':'#ff9a1f'; ctx.fillRect(W/2-40,H-18-bsf,80*clamp(pl.veh.hp/pl.veh.P.hp,0,1),6);
  }
  // dokunmatik kontroller
  if(isTouch||window.__forceTouch){
    if(wheelMode()&&window.drawWheelCtl){ drawWheelCtl(); } else {
    var R=btn.R, bx0=stick?stick.ox:btn.sx, by0=stick?stick.oy:btn.sy;
    var kx=bx0,ky=by0; if(stick){ var dx=stick.cx-stick.ox,dy=stick.cy-stick.oy,l=sqrt(dx*dx+dy*dy)||1,m=min(l,R); kx=bx0+dx/l*m; ky=by0+dy/l*m; } if(window.PX&&PX.isOn&&PX.drawJoy) PX.drawJoy(bx0,by0,kx,ky,R,!!stick); else { ctx.globalAlpha=0.4; ctx.fillStyle='#12202e'; ctx.beginPath(); ctx.arc(bx0,by0,R,0,TAU); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke();
    
    ctx.globalAlpha=0.7; ctx.fillStyle='#e8eef5'; ctx.beginPath(); ctx.arc(kx,ky,R*0.42,0,TAU); ctx.fill(); ctx.globalAlpha=1; } }
    var near=!pl.veh&&nearestVeh(72);
    drawBtn(btn.attack,pl.veh?'Korna':(pl.ammo>0?'Ateş':'Vur'),null,held.attack,'#ff5d5d');
    drawBtn(btn.enter,pl.veh?'İn':'Bin',pl.veh?null:'/ İn',held.enter||false,near?'#ffd23f':'#8fb3d1');
    drawBtn(btn.run,pl.veh?(btn.gas?'El freni':'Fren'):'Koş',null,held.run,'#6ad0ff');
  }
  // ölüm / yanıp sönme
  if(pl.hurt>0){ ctx.fillStyle='rgba(255,0,0,'+(pl.hurt*0.5)+')'; ctx.fillRect(0,0,W,H); }
  if(pl.dead>0){ var a=clamp((3.4-pl.dead)*1.5,0,0.85); ctx.fillStyle='rgba(0,0,0,'+a+')'; ctx.fillRect(0,0,W,H); if(a>0.3){ txt('HASTANEYE KALDIRILDIN',W/2,H/2,clamp(H*0.08,22,40),'#ff6b6b','center'); } }
}

// ---------- ana çizim ----------
function render(){
  ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#2d72ab'; ctx.fillRect(0,0,cv.width,cv.height);
  var z=cam.zoom, shx=(Math.random()-.5)*cam.shake, shy=(Math.random()-.5)*cam.shake;
  ctx.setTransform(RS*z,0,0,RS*z,RS*(W/2-cam.x*z+shx),RS*(H/2-cam.y*z+shy));
  var hw=W/2/z+20, hh=H/2/z+20, vx0=cam.x-hw, vx1=cam.x+hw, vy0=cam.y-hh, vy1=cam.y+hh, i;
  function vis(x,y,w,h){ return x<vx1&&x+w>vx0&&y<vy1&&y+h>vy0; }
  drawGround(max(0,floor(vx0/T)),max(0,floor(vy0/T)),min(MW-1,floor(vx1/T)),min(MH-1,floor(vy1/T)));
  // Kız Kulesi benzeri ada & tekneler
  var ix=50*T, iy=118*T; if(vis(ix-60,iy-60,120,120)){ ctx.fillStyle='rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(ix,iy,44,0,TAU); ctx.fill(); ctx.fillStyle='#b9b2a0'; ctx.beginPath(); ctx.arc(ix,iy,36,0,TAU); ctx.fill(); ctx.fillStyle='#e8e2d2'; ctx.fillRect(ix-13,iy-13,26,26); ctx.fillStyle='#c0392b'; ctx.beginPath(); ctx.arc(ix,iy,9,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(ix-2,iy-2,3,0,TAU); ctx.fill(); }
  for(i=0;i<boats.length;i++){ var bt=boats[i]; if(!vis(bt.x-50,bt.y-30,100,60)) continue; ctx.save(); ctx.translate(bt.x,bt.y); if(bt.vx<0) ctx.scale(-1,1);
    if(bt.big){ ctx.fillStyle='rgba(0,0,0,.2)'; rr(ctx,-44,-16,100,40,16); ctx.fill(); ctx.fillStyle='#f5f5f0'; rr(ctx,-50,-18,100,36,16); ctx.fill(); ctx.fillStyle='#d62828'; ctx.fillRect(-40,-4,70,8); ctx.fillStyle='#2a5db0'; ctx.fillRect(-26,-14,20,6); ctx.fillRect(2,-14,20,6); ctx.fillRect(-26,8,20,6); ctx.fillRect(2,8,20,6); }
    else { ctx.fillStyle='#fff'; rr(ctx,-16,-7,34,14,7); ctx.fill(); ctx.fillStyle='#2a5db0'; ctx.fillRect(-8,-4,12,8); }
    ctx.restore(); }
  ctx.fillStyle='rgba(255,255,255,0.35)';
  // izler
  ctx.strokeStyle='rgba(20,20,20,.35)'; ctx.lineWidth=3; ctx.beginPath(); for(i=0;i<skids.length;i++){ var s=skids[i]; if(s.x1<vx0||s.x1>vx1||s.y1<vy0||s.y1>vy1) continue; ctx.moveTo(s.x0,s.y0); ctx.lineTo(s.x1,s.y1); } ctx.stroke();
  for(i=0;i<decor.length;i++){ var d=decor[i]; if(vis(d.x-30,d.y-30,(d.w||0)+60,(d.h||0)+60)) drawDecor(d); }
  for(i=0;i<standList.length;i++){ var st=standList[i]; if(vis(st.x-60,st.y-60,120,120)) drawStand(st); }
  for(i=0;i<pickups.length;i++){ var pk=pickups[i]; if(vis(pk.x-12,pk.y-12,24,24)) drawPickup(pk); }
  if(mission){ var pu=1+sin(time*5)*0.1; ctx.fillStyle=mission.kind==='taksi'?'rgba(255,210,63,.3)':'rgba(255,122,60,.3)'; ctx.beginPath(); ctx.arc(mission.tx,mission.ty,mission.rad*pu,0,TAU); ctx.fill(); ctx.strokeStyle=mission.kind==='taksi'?'#ffd23f':'#ff7a3c'; ctx.lineWidth=4; ctx.stroke();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(mission.tx-8,mission.ty-12+sin(time*5)*4); ctx.lineTo(mission.tx+8,mission.ty-12+sin(time*5)*4); ctx.lineTo(mission.tx,mission.ty+2+sin(time*5)*4); ctx.fill(); }
  for(i=0;i<buildings.length;i++){ var b=buildings[i]; if(vis(b.x,b.y,b.w+12,b.h+12)) drawBuildingShadow(b); }
  for(i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='dead'&&vis(p.x-12,p.y-12,24,24)) drawPed(p); }
  for(i=0;i<peds.length;i++){ p=peds[i]; if(p.state!=='dead'&&vis(p.x-12,p.y-12,24,24)) drawPed(p); }
  for(i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(vis(v.x-40,v.y-40,80,80)) drawVehicle(v); }
  if(!pl.veh&&pl.dead<=0) drawPlayer();
  ctx.fillStyle='#ffe9a0'; for(i=0;i<bullets.length;i++){ var bu=bullets[i]; ctx.save(); ctx.translate(bu.x,bu.y); ctx.rotate(atan2(bu.vy,bu.vx)); ctx.fillStyle=bu.from==='p'?'#fff2a0':'#ff8a6a'; ctx.fillRect(-7,-1,9,2); ctx.restore(); }
  for(i=0;i<buildings.length;i++){ b=buildings[i]; if(vis(b.x,b.y,b.w,b.h)) drawBuilding(b); }
  for(i=0;i<trees.length;i++){ var tr=trees[i]; if(vis(tr.x-30,tr.y-30,60,60)) drawTree(tr); }
  for(i=0;i<buildings.length;i++){ b=buildings[i]; if(b.name&&vis(b.x,b.y,b.w,b.h)) drawLabel(b); }
  for(i=0;i<parts.length;i++){ var pa=parts[i]; var a=pa.life/pa.max; ctx.globalAlpha=clamp(a,0,1); ctx.fillStyle=pa.col; ctx.beginPath(); ctx.arc(pa.x,pa.y,max(0.5,pa.size*(pa.grow>0?(1+(1-a)*pa.grow*0.2):a)),0,TAU); ctx.fill(); } ctx.globalAlpha=1;
  for(i=0;i<floats.length;i++){ var f=floats[i]; ctx.globalAlpha=clamp(1.5-f.t,0,1); ctx.font='bold 14px system-ui,sans-serif'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='rgba(0,0,0,.7)'; ctx.strokeText(f.txt,f.x,f.y-f.t*30); ctx.fillStyle=f.col; ctx.fillText(f.txt,f.x,f.y-f.t*30); } ctx.globalAlpha=1;
  // görev oku
  if(mission&&!pl.dead){ var md=dist(pl.x,pl.y,mission.tx,mission.ty); if(md>mission.rad+90){ var ang=atan2(mission.ty-pl.y,mission.tx-pl.x), rad=(pl.veh?70:58);
      ctx.save(); ctx.translate(pl.x+cos(ang)*rad,pl.y+sin(ang)*rad); ctx.rotate(ang); ctx.fillStyle=mission.kind==='taksi'?'#ffd23f':'#ff7a3c'; ctx.strokeStyle='#000'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(-8,-10); ctx.lineTo(-3,0); ctx.lineTo(-8,10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  if(!pl.veh&&nearestVeh(72)&&pl.dead<=0){ var nv=nearestVeh(72); ctx.strokeStyle='rgba(255,210,63,.9)'; ctx.lineWidth=2.5; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.arc(nv.x,nv.y,nv.L*0.62,0,TAU); ctx.stroke(); ctx.setLineDash([]); }
  drawHUD();
}

// ---------- güncelleme ----------
var hitStop=0, _aiN=0, _aiFar2=1e12;
/* hasar dengesi: vuruştan sonra 0.5 sn yarı-dokunulmazlık, 1 yıldızda hasar yarı, tek karede en fazla 35 (patlama hariç) */
var _hpPrev=100, _iframe=0;
function plDamageGov(dt){ if(_iframe>0) _iframe-=dt; if(pl.dead){ _hpPrev=pl.hp; return; } var dmg=_hpPrev-pl.hp; if(dmg>0.01){ var k=(_iframe>0?0.3:1)*(heat<1.5?0.45:heat<2.5?0.6:heat<3.5?0.8:1); if(window.__noDmgGov) k=1; var cap=dmg>=40&&!window.__lastExplode?35:999; dmg=Math.min(dmg*k,cap); pl.hp=_hpPrev-dmg; if(dmg>2&&_iframe<=0) _iframe=0.5; } _hpPrev=pl.hp; }
function update(dt){
  if(hitStop>0){ hitStop-=dt; dt*=0.2; }
  time+=dt; window.fN=(window.fN||0)+1; /* güncelleme sayacı (periyodik kancalar için) */
  runHooks(updHooks,dt);
  var ctl=getCtl(); if(window.ISO&&(ctl.mx||ctl.my)&&(!pl.veh||(stick&&!(window.settings&&settings.surusMod==='klasik')))){ var idr=isoDir(ctl.mx,ctl.my); ctl.mx=idr[0]; ctl.my=idr[1]; }
  updatePlayer(dt,ctl);
  var i; _aiN++; var _vr=viewRadius()+160; _aiFar2=_vr*_vr; _awakeV.length=0; for(i=0;i<vehicles.length;i++){ if(!vehicles[i].sleep&&!vehicles[i].dead) _awakeV.push(vehicles[i]); }
  for(i=0;i<vehicles.length;i++){
    var v=vehicles[i]; if(v.sleep||v.dead) continue;
    v.impactT=max(0,v.impactT-dt); if(v.hornT>0&&v.driver!=='player') v.hornT-=dt;
    if(v._skT!==undefined){ v._skT-=dt; if(v._skT<0){ v._sk=null; v._skT=undefined; } }
    if(v.driver==='npc'&&v.ai){ /* ekran dışı uzak araçlar: yapay zekâ kararı 3 karede bir (performans); fizik her kare */ var ddx=v.x-pl.x, ddy=v.y-pl.y; if(ddx*ddx+ddy*ddy>_aiFar2&&((_aiN+i)%3)&&!(mission&&mission.veh===v)&&v.mode!=='chase'&&!v.siren&&!v.cop) {} else aiDrive(v,dt*((ddx*ddx+ddy*ddy>_aiFar2)?3:1)); }
    else if(v.driver===null){ v.inp.thr=0;v.inp.str=0;v.inp.hb=1; }
    if(v.driver!==null||(v.vx*v.vx+v.vy*v.vy)>0.25) stepVehicle(v,dt); else { v.vx=0;v.vy=0; }
    // NPC arabası korna
    if(v.driver==='npc'&&v.blocked>2&&Math.random()<dt*0.12){ v.hornT=0.3; if(dist(v.x,v.y,pl.x,pl.y)<500) sfx('horn'); }
  }
  vehVeh(dt); vehHits(dt);
  for(i=0;i<peds.length;i++) updatePed(peds[i],dt);
  updateBullets(dt); updateStands(dt); updateMission(dt); updatePickups(dt); updateWanted(dt); managePop(dt);
  for(i=parts.length-1;i>=0;i--){ var p=parts[i]; p.life-=dt; if(p.life<=0){ if(PPOOL.length<300) PPOOL.push(p); parts[i]=parts[parts.length-1]; parts.pop(); continue; } p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=0.96; p.vy*=0.96; }
  for(i=floats.length-1;i>=0;i--){ floats[i].t+=dt; if(floats[i].t>1.5) floats.splice(i,1); }
  for(i=0;i<boats.length;i++){ var bt=boats[i]; bt.x+=bt.vx*dt; if(bt.x>WW+100) bt.x=-100; if(bt.x<-100) bt.x=WW+100; }
  toastT=max(0,toastT-dt); distShow=max(0,distShow-dt); cam.shake=max(0,cam.shake-dt*30);
  // kamera
  var tgx=pl.x, tgy=pl.y, spd=0;
  if(pl.veh){ spd=sqrt(pl.veh.vx*pl.veh.vx+pl.veh.vy*pl.veh.vy); tgx+=pl.veh.vx*0.3; tgy+=pl.veh.vy*0.3; }
  var k=min(1,dt*(pl.veh?4.5:7)); cam.x+=(tgx-cam.x)*k; cam.y+=(tgy-cam.y)*k;
  var viewH=(pl.veh?440+min(280,spd*0.6):380); var tz=(H>W*1.05?W/(viewH*1.05):H/viewH)*(window.ISO?1.35:1); if(!isTouch&&!window.__forceTouch&&H>620) tz*=0.82; /* dikey: genişliğe göre; büyük PC ekranı: biraz yakın */ if(window.PX&&PX.isOn) cam.zoom=PX.zoom(); else cam.zoom+=(tz-cam.zoom)*min(1,dt*2.5);
}
// ---------- döngü ----------
var last=0, fpsAcc=0, fpsN=0, slowT=0, lock30=0, resumeT=0, hiddenAt=0;
// arka plandan dönünce oyun hemen akmasın: kısa geri sayım (dokununca geçer)
function drawResume(){ ctx.setTransform(RS,0,0,RS,0,0); ctx.fillStyle='rgba(8,12,20,.55)'; ctx.fillRect(0,0,W,H); var n=Math.ceil(resumeT/0.6); txt('Devam ediyoruz',W/2,H/2-30,18,'#cfd8e3','center',true); txt(String(n),W/2,H/2+14,46,'#ffd23f','center',true); txt('dokun: hemen başla',W/2,H/2+50,12,'rgba(255,255,255,.6)','center'); }
uiTaps.unshift(function(){ if(resumeT>0){ resumeT=0; return true; } return false; });
var fixAcc=0, FIXDT=1/60, slowN=0, RSMIN=min(1,rsMax);
/* telefonda varsayılan 30 FPS (pil + ısınma + kararlı kare); kullanıcı Ayarlar'dan 60 seçebilir */
var AF={on60:false,good:0,flips:0}; /* otomatik kare hızı (telefon): cihaz rahatsa 60, zorlanırsa 30 — en fazla 2 kez değişir, sonra sabit */
function capFps(){ var st=window.settings||{}; if(st.fpsCap===30) return 30; if(st.fpsCap===60) return isTouch?60:0; return isTouch?(AF.on60?60:30):0; } /* 90/120 Hz telefonlarda da sabit 30 ya da 60 (her kare eşit aralıkta) */
function autoFps(cost,fps){ var st=window.settings||{}; if(!isTouch||st.fpsCap===30||st.fpsCap===60||AF.flips>=2) return; if(!AF.on60){ if(cost<8&&fps>28.5){ if(++AF.good>=3){ AF.on60=true; AF.good=0; AF.flips++; } } else AF.good=0; } else { if(cost>14.5||fps<48){ if(++AF.good>=2){ AF.on60=false; AF.good=0; AF.flips++; } } else AF.good=0; } }
var PF={n:0,acc:0,u:0,r:0,mx:0,fps:0,uE:0,rE:0,mxS:0,t:0,hitch:0};
var GAB={ph:-1,n:0,s:[0,0]};
function gpuAB(r){ var st=window.settings||{}; if(st.gpu===true||st.gpu===false||st.gpuAuto!==undefined||!window.GL2D||!started||paused) return; if(window.__interiors&&__interiors.INT) return;
  if(GAB.ph<0){ GAB.ph=0; GAB.n=-30; window.__gpuAB=true; return; }
  GAB.n++; if(GAB.n>0) GAB.s[GAB.ph]+=r; if(GAB.n>=110){ if(GAB.ph===0){ GAB.ph=1; GAB.n=-30; window.__gpuAB=false; } else { var g=GAB.s[0]/110, c2=GAB.s[1]/110; st.gpuAuto=!GL2D.failed()&&g<=c2*1.05; st.gpuMs=[Math.round(g*10)/10,Math.round(c2*10)/10]; window.__gpuAB=undefined; try{ saveSettings(); }catch(e){} } } }
function perfRec(u,r,dt){ PF.n++; PF.acc+=dt; PF.u+=u; PF.r+=r; if(u+r>PF.mx) PF.mx=u+r; if(dt>0.07) PF.hitch++; if(PF.acc>=1){ PF.fps=PF.n/PF.acc; PF.uE=PF.u/PF.n; PF.rE=PF.r/PF.n; PF.mxS=PF.mx; PF.hS=PF.hitch; PF.n=0; PF.acc=0; PF.u=0; PF.r=0; PF.mx=0; PF.hitch=0; } }
window.perfHUD=function(){ if(!(window.settings&&settings.perfHUD)) return; ctx.save(); ctx.setTransform(RS,0,0,RS,0,0); var s=Math.round(PF.fps)+' FPS · güncelleme '+PF.uE.toFixed(1)+' ms · çizim '+PF.rE.toFixed(1)+' ms · en kötü '+Math.round(PF.mxS)+' ms · takılma '+(PF.hS||0)+' · K'+(window.PX&&PX.calcK?PX.calcK():'-')+' · '+(capFps()||60)+'Hz · '+(window.PX&&PX.gpu?'GPU':'2D');
  ctx.font='bold 10px system-ui,sans-serif'; var w=ctx.measureText(s).width+10; ctx.fillStyle='rgba(0,0,0,.7)'; ctx.fillRect(W/2-w/2,H-16-(window.insB||0),w,14); ctx.fillStyle=PF.fps<26?'#ff8080':'#9dff9d'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(s,W/2,H-9-(window.insB||0)); ctx.restore(); };
function frame(ts){
  requestAnimationFrame(frame);
  if(!started) return;
  var dt=(ts-last)/1000; last=ts; if(!(dt>0)) return; if(dt>0.1) dt=0.1;
  // otomatik kalite
  // otomatik kalite: kare *işlem* süresine göre iner VE çıkar (30 Hz/düşük güç modunu yanlış okumaz)
  var t0=performance.now();
  /* sabit adımlı döngü (1/60 sn) + biriktirici; FPS sınırı ayarı (30/60) */ var cap=capFps(); if(cap&&ts-(window._lastR||0)<1000/cap-3){ last=ts-dt*1000; return; } window._lastR=ts; if(resumeT>0) resumeT-=dt; else if(!paused){
    /* AKICILIK: her çizilen kareye tam olarak geçen süre kadar oyun ilerletilir (değişken adım, gerekirse alt adımlara bölünür).
       Eskiden sabit adım + biriktirici, telefonun kare zamanlamasındaki ufak oynamalarda bazı karelerde 0, bazılarında 2 adım atıyordu → takılır gibi görünüyordu. */
    var dd=dt; if(cap===30&&Math.abs(dd-1/30)<0.006) dd=1/30; else if(cap===60&&Math.abs(dd-1/60)<0.004) dd=1/60; dd=min(dd,0.1);
    if(cap===60){ /* 60 kare: oyun hesabı 30 Hz, aradaki kareler ara-değerlenir (robust.js) → hesap yükü yarıya iner, görüntü 60 akar */
      window.__interp60=true; var FD=1/30; fixAcc=min(fixAcc+dd,0.1); var ns2=0; while(fixAcc>=FD-0.003&&ns2<3){ try{ update(FD); }catch(e){ ysErr(e,'update'); fixAcc=0; break; } fixAcc-=FD; ns2++; } if(fixAcc<0) fixAcc=0; FIXDT=FD; window.renderAlpha=fixAcc/FD; }
    else { window.__interp60=false;
    var nst=Math.max(1,Math.ceil(dd/0.0345)), sdt=dd/nst; FIXDT=sdt; fixAcc=0;
    for(var si=0;si<nst;si++){ try{ update(sdt); }catch(e){ ysErr(e,'update'); break; } } window.renderAlpha=0; } }
  var _tU=performance.now(); try{ render(); if(resumeT>0) drawResume(); window._rErrN=0; }catch(e){ window._rErrN=(window._rErrN||0)+1; if(window._rErrN===60) ysErr({message:'Çizim sürekli hata veriyor: '+(e&&e.message),stack:e&&e.stack},'render-kalıcı'); ysErr(e,'render'); try{ ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; }catch(_){} }
  if(window.settings&&settings.perfHUD) try{ perfHUD(); }catch(_){}
  var _tE=performance.now(), cost=_tE-t0; if(cost<200) costEMA=costEMA*0.95+cost*0.05; perfRec(_tU-t0,_tE-_tU,dt); window.fxBudget=costEMA<11&&!window.fpsLow;
  // gerçek kare aralığı (raster GPU'da olduğu için JS maliyeti yetmez); 30 Hz kilidini (iOS düşük güç) yanlış okuma
  fpsAcc+=dt; fpsN++; if(dt>0.0315&&dt<0.0355) lock30++; if(fpsAcc>2){ autoFps(costEMA,fpsN/fpsAcc); var fps=fpsN/fpsAcc, locked=lock30/fpsN>0.75, capd=capFps()===30; fpsAcc=0; fpsN=0; lock30=0;
    var auto2=!window.settings||settings.kalite==='oto', slow=capd?fps<26:(fps<42&&!locked), vslow=fps<(capd?22:30); window.fpsLow=slow;
    if(auto2&&fps<14&&!window.fxLowAuto){ rsCur=RSMIN; window.fxLowAuto=true; resize(); slowN=0; }
    else if(false&&auto2&&fps<14&&time>20&&window.PX&&!PX.kBoost){ PX.kBoost=1; PX.kGood=0; slowN=0; try{ toast('Cihaz zorlanıyor: piksel boyutu büyütüldü (Ayarlar → Kalite).',3.2); }catch(_){} }
    else if(auto2&&slow&&rsCur>RSMIN+0.01){ rsCur=max(RSMIN,rsCur-(vslow?0.25:0.15)); resize(); slowN=0; }
    else if(auto2&&slow){ slowN++; /* basamak 2: ayrıntıyı kıs; basamak 3: izometrikten üstten görünüme */
      if(slowN>=2&&!window.fxLowAuto){ window.fxLowAuto=true; slowN=0; }
      else if(false&&slowN>=3&&time>20&&window.PX&&!PX.kBoost){ PX.kBoost=1; PX.kGood=0; slowN=0; try{ toast('Cihaz zorlanıyor: piksel boyutu büyütüldü (Ayarlar → Kalite).',3.2); }catch(_){} } }
    else { slowN=0; if(auto2&&!slow&&(capd?fps>29:fps>56)&&costEMA<7&&rsCur<rsMax-0.01){ rsCur=min(rsMax,rsCur+0.1); resize(); }  } }
  if(++adjN>(costEMA>20?30:90)){ adjN=0; var auto=!window.settings||settings.kalite==='oto';
    if(auto&&costEMA>13&&rsCur>RSMIN+0.01){ rsCur=max(RSMIN,rsCur-(costEMA>24?0.25:0.15)); resize(); } }
  if(window._needRR){ window._needRR=false; try{ render(); }catch(e){} }
}
function seedAround(){ // ekranı boş başlatma: görünür alana da yaya/araç koy
  window.seedPeds=true; var i; for(i=0;i<16;i++) spawnPed(40,420); for(i=0;i<34;i++) spawnPed(300,900); for(i=0;i<5;i++) spawnTraffic(150,500); window.seedPeds=false;
}
function newWorld(){
  buildMinimap(); spawnParked(); initPickups();
  pl.x=HOSPXY.x; pl.y=HOSPXY.y; pl.a=PI/2; cam.x=pl.x; cam.y=pl.y; cam.zoom=H/500;
  for(var i=0;i<16;i++) spawnTraffic(200,1200);
  seedAround();
  toast('Hoş geldin! Araca yaklaş ve "Bin" tuşuna bas. Sarı daireler: taksi durağı.',5);
  if(window.afterNewWorld) afterNewWorld();
}
function startGame(){
  initAudio();
  document.getElementById('menu').style.display='none';
  try{ var el=document.documentElement; var rf=el.requestFullscreen||el.webkitRequestFullscreen; if(rf) { var pr=rf.call(el,{navigationUI:'hide'}); if(pr&&pr.catch) pr.catch(function(){}); } }catch(e){}
  try{ if(screen.orientation&&screen.orientation.lock){ screen.orientation.lock('landscape').catch(function(){}); } }catch(e){}
  if(!started){ started=true; resize(); newWorld(); last=performance.now(); }
}
document.getElementById('startBtn').addEventListener('click',startGame);
document.getElementById('fsBtn').addEventListener('click',function(){
  try{ var el=document.documentElement; var rf=el.requestFullscreen||el.webkitRequestFullscreen; if(rf){ var pr=rf.call(el); if(pr&&pr.catch) pr.catch(function(){}); } }catch(e){}
});
window.addEventListener('resize',resize); window.addEventListener('orientationchange',function(){ setTimeout(resize,200); });
document.addEventListener('visibilitychange',function(){ last=performance.now(); if(document.hidden) hiddenAt=last; else if(started&&!paused&&!pl.dead&&last-hiddenAt>1500) resumeT=1.8; try{ if(document.hidden){ if(actx&&actx.state==='running') actx.suspend(); if(window.rAC&&rAC.suspend&&rAC!==actx) rAC.suspend(); if(started&&!paused&&window.saveGame) saveGame(); } else if(actx&&actx.state==='suspended'&&started&&!window.muted){ actx.resume(); if(window.rAC&&rAC.resume&&rAC!==actx) rAC.resume(); } }catch(e){} });
window.addEventListener('pagehide',function(){ try{ if(actx) actx.suspend(); }catch(e){} });
// hata koruması: aynı hata bir kez yazılır, en çok 4 satır, 8 sn sonra kutu kapanır; oyun döngüsü devam eder
var _errSeen={}, _errN=0, _errHide=0;
window.ysErr=function(e,where){ try{ var m=(e&&(e.message||e.reason&&e.reason.message))||String(e||'hata'), f=(e&&e.filename?e.filename.split('/').pop():'')+(e&&e.lineno?'@'+e.lineno:''), st=(e&&e.error&&e.error.stack)||(e&&e.stack)||'';
  if(!f&&st){ var mm=/([\w.-]+\.js):(\d+)/.exec(st); if(mm) f=mm[1]+'@'+mm[2]; }
  var k=m+'|'+f; if(_errSeen[k]) return; _errSeen[k]=1; _errN++; if(window.console) console.warn('[ys]',where||'',m,f,st);
  if(_errN>4) return; var d=document.getElementById('err'); if(!d) return; d.style.display='block'; d.textContent+=m+' '+f+(where?' ['+where+']':'')+'\n';
  clearTimeout(_errHide); if(where!=='render-kalıcı') _errHide=setTimeout(function(){ d.style.display='none'; d.textContent=''; },8000); }catch(_){} };
window.addEventListener('error',function(e){ ysErr(e,'global'); });
window.addEventListener('unhandledrejection',function(e){ ysErr(e.reason||e,'promise'); });
window.runHooks=function(arr,a,b,c,d,e){ for(var i=0;i<arr.length;i++){ try{ arr[i](a,b,c,d,e); }catch(err){ ysErr(err,'hook'); } } };
// (önyükleme main.js içinde)

