// adalet.js — adil polis: sana saldırana polis müdahale eder; küçük olaylarda (fiske, ihbar yağmuru) aranma şişmez.
// - Tanıkların polisi araması: yalnız sen gerçekten suç işlediysen (son 25 sn) ve 30 sn'de bir kez sayılır.
// - Biri sana saldırıyorsa ve sen aranmıyorsan: yakındaki memur koşup saldırganı gözaltına alır; memur yoksa biri polisi arar, memur gelir.
// - Saldırgana karşılık vermek meşru müdafaa (game.js hurtPed) — suç sayılmaz.
(function(){ var G=window, CD=0, lastSpawn=-99, callCD=-99, tipT=-99;
G.__callOK=function(){ if(time-(G.__crimeT||-99)>25) return false; if(time-callCD<30) return false; callCD=time; return true; };
function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function arrest(c,t){ t.arrested=true; t.state='flee'; t.fear=0.6; t.actT=0; say(t,pk(['Tamam abi tamam!','Ben bir şey yapmadım!','Bırak kolumu ya!','Pardon memur bey...']),2); say(c,pk(['Gözaltındasın!','Yürü bakalım karakola!','Ellerini arkaya koy!']),2.2);
  if(G.sfx) sfx('ok'); toast('👮 Polis sana saldıranı gözaltına aldı.',2.6);
  setTimeout(function(){ var i=peds.indexOf(t); if(i>=0){ t.state='inside'; t.actT=1e9; t.x=-99999; t.y=-99999; } },1400); }
G.copRespond=function(c,dt){ var t=c.resp; if(!t||t.state==='dead'||t.arrested||t.state==='inside'||(t.state!=='fight'&&!(t._sd&&time-t._sd<6))){ c.resp=null; c._sh=0; return false; }
  var d=dist(c.x,c.y,t.x,t.y), a=atan2(t.y-c.y,t.x-c.x); c.a=a; c.dir=a; c.ph+=dt*4;
  if(d>18){ var ok=pedMove(c,cos(a)*135*dt,sin(a)*135*dt); if(!ok){ pedMove(c,0,sin(a)*135*dt); pedMove(c,cos(a)*135*dt,0); } }
  if(!c._sh){ c._sh=1; say(c,pk(['Polis! Dur! Bırak onu!','Hey! Ne oluyor orada?!','Dağılın! Polis!']),2.2); }
  if(d<26) arrest(c,t); return true; };
function ring(r){ for(var k=0;k<14;k++){ var a=Math.random()*Math.PI*2, x=pl.x+Math.cos(a)*r, y=pl.y+Math.sin(a)*r; if(G.pedWalkable&&pedWalkable(x,y)) return {x:x,y:y}; } return null; }
updHooks.push(function(dt){ CD-=dt||0.033; if(CD>0) return; CD=0.5; if(heat>=1||pl.dead||G.__inInterior||!G.started) return;
  var att=null, ad=1e9, i, p;
  for(i=0;i<peds.length;i++){ p=peds[i]; if(p.cop||p.arrested||p.state!=='fight') continue; var d=dist(p.x,p.y,pl.x,pl.y); if(d<500&&d<ad){ att=p; ad=d; } }
  if(!att) return; att._ft=(att._ft||0)+0.5;
  if(att._ft===1&&time-tipT>120){ tipT=time; toast('🛡️ Sana saldırıyor: karşılık verirsen meşru müdafaa, suç sayılmaz.',3); }
  if(att._ft<2) return;
  for(i=0;i<peds.length;i++){ p=peds[i]; if(p.resp===att) return; } /* zaten bir memur geliyor */
  var cop=null, cd=750; for(i=0;i<peds.length;i++){ p=peds[i]; if(!p.cop||p.state==='dead'||p.resp) continue; var d2=dist(p.x,p.y,att.x,att.y); if(d2<cd){ cd=d2; cop=p; } }
  if(cop){ cop.resp=att; return; }
  if(att._ft>=5&&time-lastSpawn>40){ var q=ring(340)||ring(240); if(!q) return; lastSpawn=time; var c=makePed(q.x,q.y,true); c.resp=att; toast('☎ Biri polisi aradı: "Adamı dövüyorlar!" Memur geliyor.',2.6); } });
G.adaletDbg={att:function(){ return peds.filter(function(p){ return p.state==='fight'; }).length; }};
})();
