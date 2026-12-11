// ===== Otobüs seferi (yan iş) & vapur hattı =====
'use strict';
var busDepot=null, busStops=[], busJob=null, PIERS=[];
function initTransit(){
  var b=placeBuilding(null,5,7,'Otobüs Garajı'); if(b){ b.place='otobus'; var f=frontOf(b); busDepot={x:f.x,y:f.y,b:b,P:{x:f.x,y:f.y,b:b}}; places.push({k:'otobusg',b:b,x:f.x,y:f.y,name:'Otobüs Garajı',col:'#e67e22'}); }
  var blocks=[[5,4],[7,4],[9,4],[9,6],[7,6],[5,6],[3,5]]; blocks.forEach(function(q,i){ var r=ringOf(q[0],q[1]); busStops.push({x:(r.x0+r.x1)/2,y:r.y0,n:pick(['Çınar','Meydan','Lale','Hal','Pazar','Lise','Çarşı','Sahil','Hastane','Karakol'])+' Durağı',i:i}); });
  [[29.5,112.5,'Eski Liman İskelesi'],[70.5,112.5,'Sahil İskelesi'],[101.5,112.5,'Doğu İskelesi'],[NBX*BP+4.5,41.5,'Sanayi İskelesi'],[NBX*BP+4.5,81.5,'Yenişehir İskelesi']].forEach(function(p){ PIERS.push({x:p[0]*T,y:p[1]*T,n:p[2]}); });
}
window.onBoot.push(initTransit);
PLACE_ICON.otobusg='🚌';
function ensureBus(){ if(!busDepot||!VT.otobus) return null; for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.type==='otobus'&&!v.dead&&v.depotBus) return v; } var v2=spawnOwnedCar('otobus','#2e86de',{},busDepot.P); v2.owned=false; v2.keep=true; v2.depotBus=true; return v2; }
updHooks.push(function(){ if(busDepot&&dist(pl.x,pl.y,busDepot.x,busDepot.y)<500&&!busJob&&!(pl.veh&&pl.veh.depotBus)) { if(!vehicles.some(function(v){ return v.depotBus&&!v.dead; })) ensureBus(); } });
interactProviders.push(function(){
  if(pl.veh&&pl.veh.type==='otobus'&&!busJob&&abs(pl.veh.vx)+abs(pl.veh.vy)<30) return {label:'Sefer başlat',pri:8,x:pl.x,y:pl.y,fn:startBusJob};
  if(!pl.veh){ for(var i=0;i<PIERS.length;i++){ var P=PIERS[i]; if(dist(pl.x,pl.y,P.x,P.y)<50) return {label:'Vapur ₺5',pri:8,x:P.x,y:P.y,fn:(function(P){ return function(){ ferryMenu(P); }; })(P)}; } }
  return null;
});
function startBusJob(){ var start=0,bd=1e9; busStops.forEach(function(s,i){ var d=dist(s.x,s.y,pl.x,pl.y); if(d<bd){bd=d;start=i;} }); busJob={i:(start+1)%busStops.length,n:0,total:6,earn:0,wait:0,pax:rndi(3,9),T:75}; toast('Otobüs seferi başladı! 6 durak. Durağa yaklaş, dur ve yolcu al.',3.5); sfx('ok'); }
var BUS_PAX=['Şoför bey, arka kapı!','İnecek var!','Kartım geçmedi, sonra basarım.','Biraz klima açar mısın?','Ayakta kalanlar arkaya ilerlesin!','Şoför bey bu otobüs Kadıköy\'e... ay pardon, yanlış şehir.','Bir dakika, annem de geliyor!','Bozuk para yok, 200\'lük var.'];
updHooks.push(function(dt){
  if(!busJob) return; var J=busJob, v=pl.veh;
  if(!v||v.type!=='otobus'){ J.off=(J.off||0)+dt; if(J.off>15){ toast('Sefer iptal: otobüsü terk ettin.',2.5); busJob=null; } return; } J.off=0;
  J.T-=dt; if(J.T<=0){ toast('Sefer gecikti, yolcular şikayetçi! Sefer bitti. Kazanç: '+fmtMoney(J.earn),3); busJob=null; return; }
  var s=busStops[J.i], d=dist(v.x,v.y,s.x,s.y), sp=sqrt(v.vx*v.vx+v.vy*v.vy);
  if(d<95&&sp<25){ J.wait+=dt; if(J.wait>2){ var n=rndi(1,5), fare=n*12; addMoney(fare,v.x,v.y-20); J.earn+=fare; J.n++; J.wait=0; sfx('cash'); if(window.vehSay) vehSay(v,pick(BUS_PAX),2.6);
      for(var k=0;k<n;k++) addPart(s.x+rnd(-10,10),s.y+rnd(-6,6),(v.x-s.x)*0.8,(v.y-s.y)*0.8,0.6,3,'#ffd166');
      if(J.n>=J.total){ var bonus=120; addMoney(bonus,v.x,v.y-36); toast('Sefer tamam! Bonus '+fmtMoney(bonus)+' · Toplam '+fmtMoney(J.earn+bonus),3.5); if(window.gainXP) gainXP(60); busJob=null; if(window.saveGame) saveGame(); return; }
      J.i=(J.i+1)%busStops.length; J.T=min(90,J.T+40); toast('Sonraki: '+busStops[J.i].n,1.8); } }
  else J.wait=max(0,J.wait-dt);
});
worldMidHooks.push(function(vis){
  for(var i=0;i<busStops.length;i++){ var s=busStops[i]; if(!vis(s.x-30,s.y-30,60,60)) continue; var act=busJob&&busJob.i===i;
    ctx.fillStyle='rgba(0,0,0,.2)'; ctx.fillRect(s.x-16,s.y-4,34,10); ctx.fillStyle='#2c3e50'; ctx.fillRect(s.x-18,s.y-7,34,9); ctx.fillStyle='rgba(160,210,255,.55)'; ctx.fillRect(s.x-16,s.y-5,30,5);
    ctx.fillStyle=act?'#ffd23f':'#2e86de'; ctx.beginPath(); ctx.arc(s.x+20,s.y-6,5,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 6px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('D',s.x+20,s.y-5.5);
    if(act){ ctx.strokeStyle='rgba(255,210,63,.9)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(s.x,s.y-T*0.9,60+sin(time*4)*5,0,TAU); ctx.stroke(); } }
  for(i=0;i<PIERS.length;i++){ var P=PIERS[i]; if(!vis(P.x-30,P.y-30,60,60)) continue; ctx.fillStyle='#0b5394'; rr(ctx,P.x-14,P.y-9,28,16,4); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 9px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('⚓',P.x,P.y-1); }
});
mmHooks.push(function(P,dot){ if(busJob){ var s=busStops[busJob.i]; dot(s.x,s.y,4.5,(floor(time*3)%2)?'#ffd23f':'#fff'); } PIERS.forEach(function(p){ dot(p.x,p.y,2.6,'#9fd8ff'); }); });
hudHooks.push(function(){ if(!busJob||window.dlg||menuUI) return; var s='🚌 Sefer: '+busStops[busJob.i].n+' · '+busJob.n+'/'+busJob.total+' · '+Math.ceil(busJob.T)+' sn · '+fmtMoney(busJob.earn); ctx.font='bold 13px system-ui,sans-serif'; var w=ctx.measureText(s).width+22; ctx.fillStyle='rgba(20,60,110,.8)'; rr(ctx,W/2-w/2,H-58,w,22,11); ctx.fill(); ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(s,W/2,H-46.5);
  var st=busStops[busJob.i], sc=w2s(st.x,st.y); if(sc[0]<20||sc[0]>W-20||sc[1]<20||sc[1]>H-20){ var a=atan2(sc[1]-H/2,sc[0]-W/2), ep=edgePos(a), ex=ep[0], ey=ep[1]; ctx.save(); ctx.translate(ex,ey); ctx.rotate(a); ctx.fillStyle='#2e86de'; ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(16,0); ctx.lineTo(-9,-11); ctx.lineTo(-9,11); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } });
// ---- vapur ----
var ferry=null;
function ferryMenu(P){ var it=PIERS.filter(function(Q){ return Q!==P; }).map(function(Q){ return {t:Q.n,d:'Yaklaşık '+Math.round(dist(P.x,P.y,Q.x,Q.y)/T/3)+' dk · martı manzaralı',price:5,closeAfter:true,fn:function(){ if(heat>=3){ m_flash('İskelede polis var! Önce aranmayı düşür.'); money+=5; return false; } startFerry(P,Q); }}; });
  openMenu({title:'Vapur İskelesi — '+P.n,sub:'Vapura bin, şehrin öbür ucuna geç. (Arananken aranma 1 yıldız düşer)',items:it,col:'#0b5394'}); }
function startFerry(P,Q){ ferry={P:P,Q:Q,t:0,D:4.5}; paused=true; if(window.civilPost&&Math.random()<.4) civilPost(pick(CIV_HANDLES),pick(['Vapurda martıya simit attım, simidi kaptı, teşekkür bile etmedi.','Vapurda çay + simit = terapi.','Vapurda biri bağlama çalıyor, herkes eşlik ediyor 😍'])); }
hudHooks.push(function(){ if(!ferry) return; ferry.t+=1/60; var k=ferry.t/ferry.D, a=k<0.15?k/0.15:k>0.85?(1-k)/0.15:1;
  ctx.fillStyle='rgba(14,52,92,'+a+')'; ctx.fillRect(0,0,W,H);
  if(a>0.6){ var bx=W*0.15+W*0.7*k, by=H*0.55; ctx.fillStyle='#0a2440'; for(var q=0;q<40;q++){ var sx=q*W/40, sh=20+((q*37)%50); ctx.fillRect(sx,by+10-sh,W/40+1,sh); if(q%9===4){ ctx.fillRect(sx+W/80-2,by+10-sh-40,4,40); ctx.beginPath(); ctx.arc(sx+W/80,by+10-sh,12,PI,0); ctx.fill(); } }
    ctx.fillStyle='#2d72ab'; ctx.fillRect(0,by+10,W,H); for(var i=0;i<12;i++){ ctx.strokeStyle='rgba(255,255,255,.25)'; ctx.beginPath(); var wx=(i*97+ferry.t*40)%W; ctx.moveTo(wx,by+30+i%3*20); ctx.lineTo(wx+30,by+30+i%3*20); ctx.stroke(); }
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(bx-70,by); ctx.lineTo(bx+70,by); ctx.lineTo(bx+55,by+18); ctx.lineTo(bx-60,by+18); ctx.fill(); ctx.fillStyle='#c0392b'; ctx.fillRect(bx-70,by-2,140,4); ctx.fillStyle='#ecf0f1'; ctx.fillRect(bx-45,by-20,80,20); ctx.fillStyle='#34495e'; for(i=0;i<7;i++) ctx.fillRect(bx-40+i*11,by-15,7,7); ctx.fillStyle='#222'; ctx.fillRect(bx+5,by-34,10,14); ctx.fillStyle='rgba(200,200,200,.6)'; ctx.beginPath(); ctx.arc(bx+10-ferry.t*8%20,by-42,6,0,TAU); ctx.fill();
    for(i=0;i<5;i++){ var gx=bx-90+i*45+sin(ferry.t*3+i)*12, gy=by-60-i%2*20+cos(ferry.t*4+i)*6; ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(gx-7,gy); ctx.quadraticCurveTo(gx-3,gy-5,gx,gy); ctx.quadraticCurveTo(gx+3,gy-5,gx+7,gy); ctx.stroke(); }
    ctx.fillStyle='#fff'; ctx.font='bold 18px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('⛴ '+ferry.P.n+' → '+ferry.Q.n,W/2,H*0.22); ctx.font='13px system-ui,sans-serif'; ctx.fillText(['Çaycı: "Çaylar tazeee!"','Martılar simidini kollıyor...','Boğaz rüzgarı yüzüne vuruyor.'][floor(ferry.t/1.6)%3],W/2,H*0.3); }
  if(ferry.t>=ferry.D*0.5&&!ferry.moved){ ferry.moved=true; if(pl.veh) exitVehicle(true); pl.x=ferry.Q.x; pl.y=ferry.Q.y-T*1.2; cam.x=pl.x; cam.y=pl.y; clockMin+=20; if(heat>=1) heat=max(0,heat-1); }
  if(ferry.t>=ferry.D){ ferry=null; paused=false; toast('İskeleye vardın.',2); }
});

