// ===== Sırlar: çay bardakları, hileler, nadir olaylar, başarımlar =====
'use strict';
var SEC_KEY='yeditepe_secrets_v1';
var sec={cups:{},ach:{},cheats:false,ufoDay:-1};
function secLoad(){ try{ var s=JSON.parse(localStorage.getItem(SEC_KEY)||'null'); if(s) for(var k in s) sec[k]=s[k]; }catch(e){} }
function secSave(){ try{ localStorage.setItem(SEC_KEY,JSON.stringify(sec)); }catch(e){} }
// ---------- başarımlar ----------
var ACH=[
 ['ilksimit','İlk Simit','Bir seyyar satıcıdan alışveriş yap',0],['kapkac','Mahalle Bekçisi','Bir kapkaççıdan çantayı geri al',0],['yolkes','Yol Kesme','Düğün konvoyundan bahşiş kap',0],
 ['cay10','Çaycı Çırağı','10 çay bardağı bul',0],['cay50','Çay Ocağının Efendisi','50 çay bardağının hepsini bul',0],['emlak3','Esnaf','3 dükkan sahibi ol',0],
 ['unlu','Cıvıl Fenomeni','Ün seviyeni 10\'a çıkar',0],['bolge','Mahallenin Abisi','Bir bölgeyi ele geçir',0],['hikaye','Çarşı Bizim','Hikayeyi bitir',0],
 ['sisli','Sisli Gecenin Balıkçısı','???',1],['ufo','Gözlemci','???',1],['hayalet','1958','???',1],['sarnic','Sarnıç Kaşifi','???',1],['klasik','Klasik Tutkunu','???',1],['duvar','Duvar Okuru','???',1],['hilesiz','Dürüst Vatandaş','???',1],['kedi','Kedilerin Dostu','???',1]
];
var achNote=null, achNoteT=0;
function unlock(id){ if(sec.ach[id]) return; var a=ACH.filter(function(x){return x[0]===id;})[0]; if(!a) return; sec.ach[id]=Date.now(); secSave(); achNote=a; achNoteT=4; tone(784,0.1,'triangle',0.05); setTimeout(function(){ tone(1046,0.18,'triangle',0.05); },110); if(window.gainXP) gainXP(40); }
var ACH_DESC={sisli:'Sisli bir gece saat 3\'te iskeledeki yaşlı balıkçıyla konuş',ufo:'Denizin üstündeki ışığı yakından gör',hayalet:'Sisli gecelerde görünen eski vapuru gör',sarnic:'Şehrin altındaki sarnıcı keşfet',klasik:'Tersanedeki klasik arabaya bin',duvar:'Gizli duvar yazılarından 5\'ini oku',hilesiz:'Hikayeyi hiç hile kullanmadan bitir',kedi:'5 kediyi besle'};
// ---------- çay bardakları ----------
var CUPS=[];
function initCups(){ var r=mulberry(1958), tries=0; while(CUPS.length<50&&tries++<5000){ var tx=floor(r()*MW), ty=floor(r()*MH), t=tget(tx,ty);
    if(!(t===PARK||t===PLAZA||t===PIER||(t===SIDE&&r()<0.25))) continue; var x=(tx+0.2+r()*0.6)*T, y=(ty+0.2+r()*0.6)*T;
    if(CUPS.some(function(c){ return dist(c.x,c.y,x,y)<400; })) continue; CUPS.push({x:x,y:y,id:CUPS.length}); } }
updHooks.push(function(dt){ if(pl.veh||pl.dead) return; for(var i=0;i<CUPS.length;i++){ var c=CUPS[i]; if(sec.cups[c.id]) continue; if(abs(c.x-pl.x)<16&&abs(c.y-pl.y)<16){ sec.cups[c.id]=1; secSave(); var n=Object.keys(sec.cups).length; toast('Çay bardağı bulundu! '+n+'/50',2.5); sfx('ok'); addMoney(20);
  if(n===10){ unlock('cay10'); addMoney(300); } if(n===25){ addMoney(800); toast('25 bardak! Hüseyin Abi sana özel bir şey söyledi: "Tersanede eski bir araba var, gece bak."',5); } if(n===50){ unlock('cay50'); addMoney(3000); pl.armor=100; toast('50/50! Yeditepe\'nin bütün çay bardakları sende. Hüseyin Abi gururlu.',5); } } } });
worldMidHooks.push(function(vis){ for(var i=0;i<CUPS.length;i++){ var c=CUPS[i]; if(sec.cups[c.id]||!vis(c.x-10,c.y-10,20,20)) continue; var tw=0.5+0.5*sin(time*3+i);
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(c.x+1.5,c.y+2,4,2,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(220,235,245,.85)'; ctx.beginPath(); ctx.moveTo(c.x-3,c.y-5); ctx.lineTo(c.x+3,c.y-5); ctx.lineTo(c.x+2,c.y); ctx.lineTo(c.x+3,c.y+3); ctx.lineTo(c.x-3,c.y+3); ctx.lineTo(c.x-2,c.y); ctx.closePath(); ctx.fill(); ctx.fillStyle='#b5401c'; ctx.fillRect(c.x-2.4,c.y-3,4.8,3); ctx.fillStyle='#fff'; ctx.fillRect(c.x-5,c.y+3,10,1.5);
  ctx.globalAlpha=tw*0.6; ctx.fillStyle='#fff'; ctx.fillRect(c.x+3,c.y-7,1.5,1.5); ctx.globalAlpha=1; } });
// ---------- duvar yazıları ----------
var GRAFF=[['Burada hiçbir şey yok. Gerçekten.',2,1],['C.K. ♥ A.Y. 1987',4,6],['Kaybolan vapur — 14 Kasım 1958',1,10],['Yeraltında kolonlar uyur',2,2],['Martıya simit verme, alışıyor',6,9],['Tersane gece açık',11,10],['Neşeli günler geri gelecek',7,2],['Hayat bayram olsa...',9,7],['Sıfır kilometre değil ama sıfır dert',8,5],['3\'te sis, iskelede bekle',0,9]];
var graffRead={};
function graffXY(g){ var r=ringOf(g[1],g[2]); return {x:r.x0+T*0.3,y:r.y0+T*1.6}; }
interactProviders.push(function(){ if(pl.veh) return null; for(var i=0;i<GRAFF.length;i++){ var p=graffXY(GRAFF[i]); if(dist(pl.x,pl.y,p.x,p.y)<30) return {label:'Yazıyı oku',pri:3,x:p.x,y:p.y,fn:(function(i){ return function(){ toast('Duvarda: "'+GRAFF[i][0]+'"',4); graffRead[i]=1; if(Object.keys(graffRead).length>=5) unlock('duvar'); }; })(i)}; } return null; });
worldMidHooks.push(function(vis){ for(var i=0;i<GRAFF.length;i++){ var p=graffXY(GRAFF[i]); if(!vis(p.x-30,p.y-30,60,60)) continue; ctx.save(); ctx.translate(p.x-6,p.y); ctx.rotate(-PI/2); ctx.font='italic bold 6px system-ui'; ctx.fillStyle='rgba(40,40,40,.55)'; ctx.textAlign='center'; ctx.fillText(GRAFF[i][0].slice(0,24),0,0); ctx.restore(); } });
// ---------- sisli gecenin balıkçısı ----------
var fisher={x:29.5*T,y:117.5*T,key:'fisher',name:'Yaşlı Balıkçı',col:'#4a5a5a',pants:'#2b2b2b',hair:'#d9d9d9',style:'kasket',skin:'#c68e63',width:1.1,a:PI/2,ph:0,state:'idle',age:'yasli'};
function fisherHere(){ var h=gameHour(); return h>=3&&h<4.2&&weather.type==='sis'; }
var FISHER_L=['Bu saatte burada kimse olmaz evlat. Sen de mi uyuyamadın?','1958\'de bu iskeleden bir vapur kalktı, karşıya hiç varmadı.','Sisli gecelerde hâlâ düdüğünü duyarım. Herkes rüya der.','Sarnıcı bilir misin? Parktaki demir kapak... Eskiler oradan geçerdi.','Hadi git artık. Balıklar seni sevmedi.'];
interactProviders.push(function(){ if(pl.veh||!fisherHere()) return null; if(dist(pl.x,pl.y,fisher.x,fisher.y)>40) return null; return {label:'Konuş',pri:10,x:fisher.x,y:fisher.y,fn:function(){ fisher.k=(fisher.k||0); fisher.say=FISHER_L[fisher.k%FISHER_L.length]; fisher.sayT=4.5; fisher.k++; unlock('sisli'); }}; });
// ---------- deniz ışığı (haftada bir) & hayalet vapur ----------
var ufo=null, ghost=null;
updHooks.push(function(dt){
  var h=gameHour();
  if(!ufo&&dayCount%7===3&&h>=1&&h<1.1&&sec.ufoDay!==dayCount){ sec.ufoDay=dayCount; secSave(); ufo={x:pl.x+rnd(-300,300),y:120*T,t:0}; }
  if(ufo){ ufo.t+=dt; if(ufo.t<20){ ufo.x+=sin(ufo.t*0.7)*20*dt; } else { ufo.x+=(ufo.t-20)*900*dt; ufo.y-=(ufo.t-20)*300*dt; } lightPts.push({x:ufo.x,y:ufo.y,r:120,a:0.9});
    if(dist(pl.x,pl.y,ufo.x,ufo.y)<420&&ufo.t<20) unlock('ufo');
    if(ufo.t>23){ ufo=null; if(window.civilPost) setTimeout(function(){ civilPost('@gece_kusu','Dün gece denizin üstünde bir ışık gördüm, sonra bir anda kayboldu. Helikopter değildi, ses yoktu. Gören var mı?'); },3000); } }
  if(!ghost&&weather.type==='sis'&&(h>=0&&h<4.5)&&Math.random()<dt*0.01){ ghost={x:-200,y:rnd(114,122)*T,a:0}; }
  if(ghost){ ghost.x+=60*dt; var d=dist(pl.x,pl.y,ghost.x,ghost.y); ghost.a=clamp(d<220?ghost.a-dt:ghost.a+dt*0.4,0,0.55); if(d<700&&ghost.a>0.3) unlock('hayalet');
    ghost.hT=(ghost.hT||0)-dt; if(ghost.hT<=0&&d<1200){ ghost.hT=14; tone(110,1.6,'sine',0.05); tone(138,1.6,'sine',0.03); }
    if(ghost.x>WW+300||(d<200&&ghost.a<=0.01)) ghost=null; }
});
worldTopHooks.push(function(vis){
  if(fisherHere()&&vis(fisher.x-30,fisher.y-30,60,60)){ drawPed(fisher); ctx.strokeStyle='rgba(220,220,220,.6)'; ctx.lineWidth=0.8; ctx.beginPath(); ctx.moveTo(fisher.x,fisher.y); ctx.lineTo(fisher.x+6,fisher.y+40); ctx.stroke(); if(fisher.sayT>0){ fisher.sayT-=1/60; bubble(fisher.x,fisher.y-22,fisher.say,'#e8f0f0'); } }
  if(ufo){ var g=ctx.createRadialGradient(ufo.x,ufo.y,0,ufo.x,ufo.y,40); g.addColorStop(0,'rgba(240,255,255,1)'); g.addColorStop(0.3,'rgba(160,230,255,.6)'); g.addColorStop(1,'rgba(160,230,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ufo.x,ufo.y,40,0,TAU); ctx.fill(); }
  if(ghost&&ghost.a>0.01&&vis(ghost.x-120,ghost.y-60,240,120)){ ctx.save(); ctx.globalAlpha=ghost.a; ctx.translate(ghost.x,ghost.y); ctx.fillStyle='#cfd8dc'; rr(ctx,-90,-22,180,44,18); ctx.fill(); ctx.fillStyle='#90a4ae'; ctx.fillRect(-55,-14,95,28); ctx.fillStyle='#fffde7'; for(var i=0;i<8;i++) ctx.fillRect(-50+i*11,-9,6,5); ctx.fillStyle='#37474f'; ctx.fillRect(10,-6,12,12); ctx.font='bold 9px serif'; ctx.fillStyle='rgba(60,60,60,.8)'; ctx.fillText('KARAKUŞ',-40,18); ctx.restore(); }
});
// ---------- sarnıç geçidi ----------
var HATCHES=[{x:(2*BP+4.3)*T,y:(1*BP+4.3)*T,n:'Park'},{x:(1*BP+4.3)*T,y:(9*BP+7.6)*T,n:'Eski Liman'}], sarnicFx=null;
interactProviders.push(function(){ if(pl.veh) return null; for(var i=0;i<HATCHES.length;i++){ var H=HATCHES[i]; if(dist(pl.x,pl.y,H.x,H.y)<26) return {label:'Kapağı aç',pri:9,x:H.x,y:H.y,fn:(function(i){ return function(){ sarnicFx={t:0,to:HATCHES[1-i]}; paused=true; }; })(i)}; } return null; });
worldMidHooks.push(function(vis){ HATCHES.forEach(function(H){ if(!vis(H.x-20,H.y-20,40,40)) return; ctx.fillStyle='#3d4247'; ctx.beginPath(); ctx.arc(H.x,H.y,9,0,TAU); ctx.fill(); ctx.strokeStyle='#5d6267'; ctx.lineWidth=1.2; for(var k=-6;k<=6;k+=3){ ctx.beginPath(); ctx.moveTo(H.x+k,H.y-sqrt(max(0,81-k*k))); ctx.lineTo(H.x+k,H.y+sqrt(max(0,81-k*k))); ctx.stroke(); } }); });
hudHooks.push(function(){ if(!sarnicFx) return; var S=sarnicFx; S.t+=1/60; var a=S.t<0.4?S.t/0.4:S.t>4.6?(5-S.t)/0.4:1;
  ctx.fillStyle='rgba(8,12,14,'+a+')'; ctx.fillRect(0,0,W,H);
  if(a>0.7){ for(var i=0;i<9;i++){ var x=W*0.08+i*W*0.105, sc=0.8+((i%3)*0.15); ctx.fillStyle='rgba(120,110,90,'+(0.35+0.1*(i%2))+')'; ctx.fillRect(x-8*sc,H*0.2,16*sc,H*0.55); ctx.fillStyle='rgba(150,135,110,.4)'; ctx.fillRect(x-12*sc,H*0.2,24*sc,8); }
    ctx.fillStyle='rgba(30,60,70,.6)'; ctx.fillRect(0,H*0.75,W,H*0.25); for(i=0;i<6;i++){ ctx.strokeStyle='rgba(180,220,230,.25)'; ctx.beginPath(); ctx.arc((i*173+S.t*30)%W,H*0.82,6+((S.t*20+i*7)%20),0,TAU); ctx.stroke(); }
    ctx.save(); ctx.translate(W*0.72,H*0.68); ctx.rotate(PI); ctx.fillStyle='rgba(140,130,110,.7)'; ctx.beginPath(); ctx.arc(0,0,16,0,TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle='#d7ccc8'; ctx.font='bold 16px system-ui'; ctx.textAlign='center'; ctx.fillText('Yeditepe Sarnıcı',W/2,H*0.12); ctx.font='12px system-ui'; ctx.fillText('Yüzlerce yıllık kolonlar... Köşede ters duran taş bir baş. Damlaların sesi.',W/2,H*0.12+20); }
  if(S.t>2.4&&!S.moved){ S.moved=true; pl.x=S.to.x+20; pl.y=S.to.y; cam.x=pl.x; cam.y=pl.y; if(heat>=1){ heat=max(0,heat-2); } unlock('sarnic'); }
  if(S.t>=5){ sarnicFx=null; paused=false; toast(S.to.n+' tarafında yukarı çıktın.',2.5); } });
// ---------- gizli klasik araba ----------
var classicSpot={x:(11*BP+5)*T,y:(11*BP+6.5)*T}, classicCar=null;
updHooks.push(function(){ var h=gameHour(); if(!classicCar&&(h<5||h>=23)&&dist(pl.x,pl.y,classicSpot.x,classicSpot.y)<900){ classicCar=makeVeh('araba',classicSpot.x,classicSpot.y,0,'#efe3c2'); classicCar.keep=true; classicCar.classic=true; classicCar.P=Object.assign({},VT.araba,{maxv:470,acc:600,turn:3.0}); classicCar.deco='klasik'; }
  if(classicCar&&pl.veh===classicCar){ unlock('klasik'); if(!classicCar.owned){ classicCar.owned=true; toast('"Doğan Kuşu \'76" — Yeditepe\'nin kayıp klasiği. Garajına koyabilirsin.',4.5); } }
  if(classicCar&&(classicCar.dead||vehicles.indexOf(classicCar)<0)) classicCar=null; });
worldMidHooks.push(function(vis){ var v=classicCar; if(!v||v.dead||!vis(v.x-50,v.y-50,100,100)) return; ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a); ctx.strokeStyle='rgba(200,200,210,.9)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(-v.L*0.45,-v.Wd*0.42); ctx.lineTo(v.L*0.45,-v.Wd*0.42); ctx.moveTo(-v.L*0.45,v.Wd*0.42); ctx.lineTo(v.L*0.45,v.Wd*0.42); ctx.stroke(); ctx.fillStyle='#c0392b'; ctx.fillRect(-v.L*0.05,-1,v.L*0.35,2); ctx.restore(); });
// ---------- kediler ----------
var catFed=0; window.addEventListener('ys_catfed',function(){ catFed++; if(catFed>=5) unlock('kedi'); });
// ---------- hileler: saate 5 kez dokun / klavyeden yaz ----------
var CHEATS={CAYOCAGI:function(){ pl.hp=maxHP?maxHP():100; pl.armor=100; return 'Can ve yelek doldu.'; },MEMURBEY:function(){ heat=0; return 'Aranma sıfırlandı.'; },KAPALICARSI:function(){ ['sopa','tabanca','pompali','makineli'].forEach(function(k){ giveWeapon(k,k==='sopa'?0:60); }); return 'Bütün silahlar.'; },
  YAGMURYAGIYOR:function(){ setWeather('yagmur'); return 'Yağmur.'; },GUNESLI:function(){ setWeather('acik'); return 'Güneşli.'; },SISLIGECE:function(){ setWeather('sis'); clockMin=floor(clockMin/1440)*1440+3*60; return 'Sisli gece, saat 03:00.'; },
  DOLMUSCU:function(){ var v=makeVeh('dolmus',pl.x+40,pl.y,pl.a); return 'Dolmuş geldi.'; },HARCLIK:function(){ addMoney(1000); return '+₺1000'; }};
var cheatBuf='', clockTaps=[];
function runCheat(code){ code=(code||'').toLocaleUpperCase('tr').replace(/[^A-ZÇĞİÖŞÜ]/g,'').replace(/Ç/g,'C').replace(/Ğ/g,'G').replace(/İ/g,'I').replace(/Ö/g,'O').replace(/Ş/g,'S').replace(/Ü/g,'U'); var f=CHEATS[code]; if(!f) return false; var m=f(); sec.cheats=true; secSave(); toast('Not: '+m,3); sfx('ok'); return true; }
window.addEventListener('keydown',function(e){ if(!started||e.key.length!==1) return; cheatBuf=(cheatBuf+e.key.toLocaleUpperCase('tr').replace(/İ/g,'I').replace(/Ç/g,'C').replace(/Ğ/g,'G').replace(/Ö/g,'O').replace(/Ş/g,'S').replace(/Ü/g,'U')).slice(-16); for(var k in CHEATS){ if(cheatBuf.slice(-k.length)===k){ runCheat(k); cheatBuf=''; } } });
uiTaps.push(function(x,y){ if(!started) return false; var ms=mmSize(), cy=MMY()+ms+30; if(x>8+insL&&x<160+insL&&abs(y-cy)<12){ var now=performance.now(); clockTaps=clockTaps.filter(function(t){ return now-t<3000; }); clockTaps.push(now); if(clockTaps.length>=5){ clockTaps=[]; setTimeout(function(){ var c=window.prompt('Not defteri:'); if(c) runCheat(c)||toast('...',1); },50); } return true; } return false; });
// ---------- kontrol: diğer başarımlar ----------
var _achT=0; updHooks.push(function(dt){ _achT-=dt; if(_achT>0) return; _achT=1;
  if(window.fame>=10) unlock('unlu'); if(window.owned&&Object.keys(owned.props).length>=3) unlock('emlak3'); if(window.turf){ for(var k in turf) if(turf[k]==='crew') unlock('bolge'); }
  if(window.story&&story.done){ unlock('hikaye'); if(!sec.cheats) unlock('hilesiz'); } });
// satıcı alışverişi, kapkaç, yol kesme: toast metinlerinden yakala
var _toast0=toast; toast=function(t,d){ if(/Yol kesme geleneği/.test(t)) unlock('yolkes'); _toast0(t,d); };
// ---------- arayüz: başarım bildirimi & liste ----------
hudHooks.push(function(){ if(achNoteT<=0||!achNote) return; achNoteT-=1/60; var a=clamp(min(achNoteT,4-achNoteT)*3,0,1), w=300, x=W/2-w/2, y=H*0.3-(1-a)*20; ctx.globalAlpha=a;
  ctx.fillStyle='rgba(20,22,30,.92)'; rr(ctx,x,y,w,48,12); ctx.fill(); ctx.strokeStyle='#ffd23f'; ctx.lineWidth=2; rr(ctx,x,y,w,48,12); ctx.stroke(); ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.arc(x+24,y+24,13,0,TAU); ctx.fill(); ctx.fillStyle='#222'; ctx.font='bold 14px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('★',x+24,y+25);
  ctx.textAlign='left'; ctx.fillStyle='#ffd23f'; ctx.font='bold 11px system-ui'; ctx.fillText('BAŞARIM AÇILDI',x+46,y+15); ctx.fillStyle='#fff'; ctx.font='bold 14px system-ui'; ctx.fillText(achNote[1],x+46,y+32); ctx.globalAlpha=1; });
function achMenu(){ openMenu({title:'Başarımlar',sub:Object.keys(sec.ach).length+'/'+ACH.length+' · Çay bardağı '+Object.keys(sec.cups).length+'/50',col:'#ffd23f',rebuild:achMenu,items:ACH.map(function(a){ var got=!!sec.ach[a[0]]; return {t:(got?'★ ':'☆ ')+(a[3]&&!got?'???':a[1]),d:a[3]?(got?ACH_DESC[a[0]]:'Gizli başarım'):a[2],dis:true,ptxt:got?'Açıldı':''}; })}); }
window.onBoot.push(function(){ secLoad(); initCups(); });

