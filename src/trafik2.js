// trafik2.js — canlı trafik: dolmuş durakları (in-bin, güzergâh bağırma, şerit kapatma), çift park (sollama/kuyruk),
// dörtlüleri yanık mal indiren kamyonlar (koli taşıyan işçiler), yolu kapatan kazalar (koni, polis, çekici, yeni rota),
// bağlama uygun korna + laflar, bozuk trafik ışıkları (yanıp sönen sarı/kapalı, kaos, trafik polisi),
// gerçek saate bağlı yoğun saatler (araç sayısı, görev süresi), kaldırım kısayolunun bedeli. Yalnız oyuncu yakınında simüle edilir.
(function(){ var G=window;
function rr(a,b){ return a+Math.random()*(b-a); } function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function hs(s){ var h=2166136261; s=String(s); for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function NOWMS(){ return Date.now()+(G.__tkOff||0); }
function ist(){ var d=new Date(NOWMS()+3*3600e3); return {h:d.getUTCHours(),mi:d.getUTCMinutes(),wd:d.getUTCDay(),key:d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate()}; }
function nI(x){ return Math.max(0,Math.min(13,Math.round((x/T-1.5)/BP))); } function nJ(y){ return Math.max(0,Math.min(12,Math.round((y/T-1.5)/BP))); }
// segment anahtarı: (i,j)→(i+DX[d],j+DY[d])
function segKey(i,j,d){ if(d===0) return 'h'+i+','+j; if(d===2) return 'h'+(i-1)+','+j; if(d===1) return 'v'+i+','+j; return 'v'+i+','+(j-1); }
function isRoadXY(x,y){ return tget(Math.floor(x/T),Math.floor(y/T))===ROAD; }
function segOK(i,j,d){ var a=i+DX[d], b=j+DY[d]; if(!nodeValid(i,j)||!nodeValid(a,b)) return false; var mx=(nodeX(i)+nodeX(a))/2, my=(nodeY(j)+nodeY(b))/2; return isRoadXY(mx,my)&&isRoadXY(nodeX(i)*0.75+nodeX(a)*0.25,nodeY(j)*0.75+nodeY(b)*0.25)&&isRoadXY(nodeX(i)*0.25+nodeX(a)*0.75,nodeY(j)*0.25+nodeY(b)*0.75); }
function perp(d){ var l=laneOff(d), m=Math.hypot(l[0],l[1])||1; return [l[0]/m,l[1]/m]; } // sağ taraf birim vektörü
function segPt(i,j,d,f,side){ var a=i+DX[d], b=j+DY[d], x=nodeX(i)+(nodeX(a)-nodeX(i))*f, y=nodeY(j)+(nodeY(b)-nodeY(j))*f, p=perp(d); return {x:x+p[0]*side,y:y+p[1]*side}; }
function isoVis(x,y){ if(!(G.PX&&PX.isOn&&PX.K)) return onScreen(x,y,40); var u=PX.ax(x,y), v=PX.ay(x,y), aw=W/PX.K, ah=H/PX.K; return u>-30&&u<aw+30&&v>-30&&v<ah+50; }
function near(x,y,r){ return dist(x,y,pl.x,pl.y)<r; }
function honk(v,vol){ if(!v) return; v.hornT=0.36; if(near(v.x,v.y,520)&&G.sfx) sfx('horn'); }
var TR={closed:{}, nClosed:0, rush:0, rushName:'', OBS:[], broken:[], cop:null, day:0};
G.TR2=TR;

// ================= yol kapatma → AI ve GPS yeni rota =================
var _nc=G.nodeChoices;
G.nodeChoices=function(ni,nj,d){ var o=_nc(ni,nj,d); if(!TR.nClosed||TR.towing) return o; var f=o.filter(function(dd){ return !TR.closed[segKey(ni,nj,dd)]; }); if(f.length) return f; var back=(d+2)%4; if(nodeValid(ni+DX[back],nj+DY[back])&&!TR.closed[segKey(ni,nj,back)]) return [back]; return o; };
G.gpsKapali=function(pu,pv){ if(!TR.nClosed) return false; var i=nI(pu[0]), j=nJ(pu[1]), i2=nI(pv[0]), j2=nJ(pv[1]); var d=i2>i?0:i2<i?2:j2>j?1:3; return !!TR.closed[segKey(i,j,d)]; };
function gpsYenile(){ if(G.GPS){ GPS.key=''; GPS.t=0; } }

// ================= yoğun saatler (gerçek saat) =================
function rushK(){ var n=ist(), m=n.h*60+n.mi, wk=n.wd>=1&&n.wd<=5; var k=1, nm='';
  if(wk&&m>=7*60+15&&m<9*60+45){ k=1.45; nm='Sabah trafiği'; } else if(wk&&m>=17*60&&m<19*60+45){ k=n.wd===5?1.7:1.55; nm=n.wd===5?'Cuma akşamı trafiği':'Akşam trafiği'; }
  else if(!wk&&m>=12*60&&m<19*60){ k=1.2; nm='Hafta sonu gezmesi'; } else if(m>=60&&m<6*60){ k=0.65; nm=''; }
  if(G.takvimDurum){ try{ var S=takvimDurum(); if(S.di&&S.di.ramazan&&S.iftar){ var r=(S.now-S.iftar)/60000; if(r>-50&&r<0){ k=Math.max(k,1.65); nm='İftar öncesi trafik'; } } }catch(e){} }
  return {k:k,nm:nm}; }
G.trafikZorluk=function(){ return (TR.rush>1.3?1.2:TR.rush>1.1?1.08:1)*(TR.nClosed?1.1:1); };
var rushShown='';
function rushUpd(){ var R=rushK(); TR.rush=R.k; TR.rushName=R.nm; var base=(G.fxBudget===false?20:(G.isTouch?16:30)); G.trafficTarget=Math.round(base*Math.min(G.isTouch?1.3:1.5,R.k));
  if(R.nm&&R.k>1.3&&rushShown!==R.nm+ist().key){ rushShown=R.nm+ist().key; toast('🚦 '+R.nm+' başladı: ana caddeler kilit, ara sokakları dene. Taksi süreleri uzadı.',3.4); if(G.haber) haber(R.nm+': trafik yoğunluğu %'+Math.round(R.k*55),'Kavşaklarda kuyruk, dolmuşlar dolu. Navigasyon "alternatif yok" diyor.','Trafik',{push:false,key:'rush'+rushShown}); }
}

// ================= dolmuş durakları =================
var DURAK=[], ROUTES=['Liman! Çarşı! Merkez!','Çınaraltı – Sahil, kalkıyor!','Değirmenbahçe! Yeşiltepe! Bir kişilik yer var!','Merkez – Liman, son iki kişi!','Sahil! Sahil! Arkaya doğru ilerleyelim!','Eski Çarşı aktarma, inen var mı?'];
var BIN=['Müsait bir yerde!','Şoför bey, durakta inecek var!','Arkadan bir kişi uzatır mısınız?','Bozuk var mı abi, elli lira!'];
function initDurak(){ DURAK=[]; var cand=[]; for(var i=0;i<13;i++) for(var j=0;j<=12;j++){ if(segOK(i,j,0)) cand.push([i,j,0]); } for(i=0;i<=13;i++) for(j=0;j<12;j++){ if(segOK(i,j,1)) cand.push([i,j,1]); }
  cand.sort(function(a,b){ return hs(a.join('d'))-hs(b.join('d')); }); var pickN=Math.min(26,cand.length);
  for(var k=0;k<pickN;k++){ var c=cand[k]; for(var s=0;s<2;s++){ var d=s?(c[2]+2)%4:c[2], i0=s?c[0]+DX[c[2]]:c[0], j0=s?c[1]+DY[c[2]]:c[1]; var P=segPt(i0,j0,d,0.62,1.5*T+16), L=segPt(i0,j0,d,0.62,LANE);
    if(tget(Math.floor(P.x/T),Math.floor(P.y/T))!==SIDE) continue; DURAK.push({x:P.x,y:P.y,lx:L.x,ly:L.y,d:d,i:i0,j:j0,wait:[],t:rr(0,20)}); } } }
var WAITP=[]; // durakta bekleyen sabit figürler
function xfig(x,y,o){ var p={x:x,y:y,a:o&&o.a!==undefined?o.a:Math.PI/2,ph:Math.random()*4,state:'idle',hp:100,id:Math.random(),col:(o&&o.col)||pk(['#c0392b','#2980b9','#27ae60','#8e44ad','#f39c12','#16a085','#7f8c8d']),pants:(o&&o.pants)||pk(['#2c3e50','#34495e','#3b3b4f','#5a4a3a']),skin:pk(['#e0ac85','#c68c5e','#f1c27d']),hair:pk(['#222','#4a2e1b','#ddd']),tk2:1}; G.pxExtraPeds=G.pxExtraPeds||[]; pxExtraPeds.push(p); return p; }
function rmFig(p){ if(!p) return; var i=(G.pxExtraPeds||[]).indexOf(p); if(i>=0) pxExtraPeds.splice(i,1); }
function durakUpd(dt){ for(var k=0;k<DURAK.length;k++){ var D=DURAK[k], nd=near(D.x,D.y,700);
    if(!nd){ if(D.wait.length){ D.wait.forEach(rmFig); D.wait.length=0; } continue; }
    D.t-=dt; if(D.t<=0&&D.wait.length<3){ D.t=rr(10,28); var p=xfig(D.x+rr(-14,14),D.y+rr(-6,6),{a:Math.atan2(D.ly-D.y,D.lx-D.x)}); D.wait.push(p); } } }
function dolmusUpd(v,dt){ var ai=v.ai; if(!ai||v.mode!=='drive'||v.follow||v.goal) return;
  if(v._dst){ var S=v._dst; S.t-=dt; v.halt=true; v._hz=1;
    if(!S.said&&S.t<S.T-0.6){ S.said=1; vehSay(v,pk(ROUTES),3); if(near(v.x,v.y,600)) honk(v); }
    if(!S.sw&&S.t<S.T*0.5){ S.sw=1; var D=S.D; if(D){ var nb=Math.min(D.wait.length,1+Math.floor(Math.random()*3)); for(var q=0;q<nb;q++) rmFig(D.wait.pop()); var ne=Math.floor(Math.random()*3); for(q=0;q<ne;q++){ var p=makePed(D.x+rr(-10,10),D.y+rr(-6,6),false); p.dir=p.a=D.d*Math.PI/2; p.t=rr(2,5); if(q===0&&Math.random()<0.5){ p.say='Sağ ol şoför bey!'; p.sayT=2; } } } }
    if(S.t<=0){ v._dst=null; v.halt=false; v._hz=0; v._dcool=rr(14,30); }
    return; }
  v._dcool=(v._dcool||0)-dt; if(v._dcool>0) return;
  for(var k=0;k<DURAK.length;k++){ var D=DURAK[k]; if(D.d!==ai.d) continue; var dx=D.lx-v.x, dy=D.ly-v.y; if(dx*dx+dy*dy>90*90) continue; var cc=Math.cos(v.a), ss=Math.sin(v.a), ff=dx*cc+dy*ss, gg=-dx*ss+dy*cc; if(ff<-12||ff>30||Math.abs(gg)>40) continue;
    var T0=rr(4,7); v._dst={D:D,t:T0,T:T0}; return; }
  // durak dışı: elini kaldıran yolcu için "müsait yerde" duruş
  if(Math.random()<dt*0.02&&near(v.x,v.y,500)){ var T1=rr(3,5); v._dst={D:null,t:T1,T:T1}; vehSay(v,pk(['İnecek var!','Hop, bir kişi!','Müsait yerde ineceğim dedi, burası müsait!']),2.4); } }

// ================= sabit engeller: çift park + kamyon =================
// OBS: {k:'cift'|'kamyon', v, x,y, d, until, ...}
var CIFT_L=['Çift park! Dörtlüyü yakınca her şey serbest mi?','Abi bir dakika dedin, yarım saat oldu!','Belediye nerede, zabıta nerede?','Arabanı evine park etsene!'];
var KAM_L=['Mal indiriyoruz abi, beş dakika!','Koli geliyor, çekil!','Geç geç, yer var yer!','Dikkat, ayağına düşmesin!'];
function freeSeg(minD,maxD){ var pi0=nI(pl.x), pj0=nJ(pl.y), R=Math.ceil(maxD/(BP*T))+1; for(var t=0;t<60;t++){ var i=pi0+Math.floor(rr(-R,R+1)), j=pj0+Math.floor(rr(-R,R+1)), d=Math.floor(Math.random()*4); if(!segOK(i,j,d)) continue; if(TR.closed[segKey(i,j,d)]) continue;
    var f=rr(0.32,0.68), L=segPt(i,j,d,f,LANE), dp=dist(L.x,L.y,pl.x,pl.y); if(dp<minD||dp>maxD) continue; if(isoVis(L.x,L.y)) continue;
    var bad=false; for(var k=0;k<TR.OBS.length;k++) if(dist(TR.OBS[k].x,TR.OBS[k].y,L.x,L.y)<260) bad=true; for(k=0;k<DURAK.length&&!bad;k++) if(dist(DURAK[k].lx,DURAK[k].ly,L.x,L.y)<120) bad=true; if(bad) continue;
    var V=_awakeV.length?_awakeV:vehicles; for(k=0;k<V.length&&!bad;k++) if(dist(V[k].x,V[k].y,L.x,L.y)<60) bad=true; if(bad) continue;
    return {i:i,j:j,d:d,f:f,x:L.x,y:L.y}; } return null; }
function spawnCift(){ var s=freeSeg(260,620); if(!s) return; var v=makeVeh(pk(['araba','araba','suv','taksi','kamyonet']),s.x,s.y,s.d*Math.PI/2); v.mode='park'; v.keep=true; v._hz=1; v._cift=1;
  TR.OBS.push({k:'cift',v:v,x:s.x,y:s.y,d:s.d,until:time+rr(70,130),seg:s}); }
function spawnKamyon(){ var s=freeSeg(260,620); if(!s) return; var v=makeVeh(VT.kamyonet?'kamyonet':'dolmus',s.x,s.y,s.d*Math.PI/2); v.mode='park'; v.keep=true; v._hz=1; v._kam=1; v.color=pk(['#e8e2d0','#d9d2bd','#c9d6e0']);
  var p=perp(s.d), back=[-DX[s.d],-DY[s.d]], rx=s.x+back[0]*(v.L/2+6), ry=s.y+back[1]*(v.L/2+6), door={x:rx+p[0]*(1.5*T+40-LANE),y:ry+p[1]*(1.5*T+40-LANE)};
  var W=[]; for(var n=0;n<2;n++){ var w=xfig(rx,ry,{col:'#e67e22',pants:'#2c3e50'}); w.state='walk'; w._ph=n*0.5; W.push(w); }
  TR.OBS.push({k:'kamyon',v:v,x:s.x,y:s.y,d:s.d,until:time+rr(60,100),seg:s,W:W,from:{x:rx,y:ry},to:door,lt:2}); }
function obsEnd(O){ if(O.W) O.W.forEach(rmFig); var v=O.v; if(v&&!v.dead&&vehicles.indexOf(v)>=0&&v!==pl.veh){ v._hz=0; v._cift=0; v._kam=0;
    if(near(v.x,v.y,900)&&G.reAttachAI){ v.keep=false; reAttachAI(v); v.driver='npc'; v.mode='drive'; if(O.k==='cift'&&near(v.x,v.y,500)) vehSay(v,pk(['Tamam tamam, gidiyorum!','Ekmek almıştım sadece...','Ne bağırıyorsun, iki dakika!']),2.6); }
    else { var i=vehicles.indexOf(v); if(i>=0) vehicles.splice(i,1); } } }
function obsUpd(dt){ for(var k=TR.OBS.length-1;k>=0;k--){ var O=TR.OBS[k], v=O.v;
    if(!v||v.dead||vehicles.indexOf(v)<0||v===pl.veh||v.driver==='player'||time>O.until||!near(O.x,O.y,1600)){ obsEnd(O); TR.OBS.splice(k,1); continue; }
    if(Math.hypot(v.x-O.x,v.y-O.y)>30){ obsEnd(O); TR.OBS.splice(k,1); continue; } // itildi/çarpıldı
    if(O.k==='kamyon'){ for(var n=0;n<O.W.length;n++){ var w=O.W[n]; w._ph=(w._ph+dt*0.16)%1; var ph=w._ph, f=ph<0.5?ph*2:2-ph*2; w.x=O.from.x+(O.to.x-O.from.x)*f; w.y=O.from.y+(O.to.y-O.from.y)*f; w.a=Math.atan2((O.to.y-O.from.y)*(ph<0.5?1:-1),(O.to.x-O.from.x)*(ph<0.5?1:-1)); w.box=ph<0.5; w.state='walk'; }
      O.lt-=dt; if(O.lt<=0){ O.lt=rr(6,11); if(near(O.x,O.y,450)){ var w2=pk(O.W); w2.say=pk(KAM_L); w2.sayT=2.4; } } } } }

// ================= kazalar: yol kapanır =================
var KZ=null, HOOK=[]; // {i,j,d,x,y,cars,cop,pv,cones,t,ph,tow}
function kazaBaslat(force){ if(KZ) return false; var s=null; for(var t=0;t<40&&!s;t++){ var c=freeSeg(force?200:420,force?520:900); if(c) s=c; } if(!s) return false;
  var i=s.i, j=s.j, d=s.d, C=segPt(i,j,d,0.5,0), a=d*Math.PI/2; var p=perp(d);
  var c1=makeVeh(pk(['araba','suv','taksi']),C.x+p[0]*LANE*0.6,C.y+p[1]*LANE*0.6,a+0.5), c2=makeVeh(pk(['araba','kamyonet','araba']),C.x-p[0]*LANE*0.4+DX[d]*30,C.y-p[1]*LANE*0.4+DY[d]*30,a+Math.PI-0.7);
  [c1,c2].forEach(function(c){ c.mode='park'; c.keep=true; c.hp=c.P.hp*0.4; c._wreck=1; c._hz=1; c.dirt=0.8; });
  var pv=makeVeh('polis',C.x-DX[d]*120+p[0]*LANE,C.y-DY[d]*120+p[1]*LANE,a); pv.mode='park'; pv.keep=true; pv._flash=1; pv.driver=null;
  var cones=[]; for(var e=0;e<4;e++){ var off=(e-1.5)*LANE*0.55; [-1,1].forEach(function(sg){ cones.push({x:C.x+sg*DX[d]*(92+e*6)+p[0]*off,y:C.y+sg*DY[d]*(92+e*6)+p[1]*off}); }); }
  var cop=makePed(C.x-DX[d]*100-p[0]*LANE*0.5,C.y-DY[d]*100-p[1]*LANE*0.5,true); cop.state='talk'; cop.talkT=999; cop.ev=true; cop.keep=true; cop._trf=1; cop.a=a+Math.PI;
  var d1=G.evPed?evPed(C.x+p[0]*(1.5*T+14),C.y+p[1]*(1.5*T+14),{pers:'sinirli'}):null, d2=G.evPed?evPed(C.x+p[0]*(1.5*T+14)+DX[d]*24,C.y+p[1]*(1.5*T+14)+DY[d]*24,{pers:'sinirli'}):null;
  KZ={nm:null,i:i,j:j,d:d,x:C.x,y:C.y,cars:[c1,c2],pv:pv,cop:cop,cones:cones,drv:[d1,d2],t:0,ph:0,lt:1,T:rr(95,140),k:segKey(i,j,d)};
  TR.closed[KZ.k]=1;  TR.nClosed=Object.keys(TR.closed).length; gpsYenile();
  var nm=(G.streetAt&&streetAt(C.x,C.y))||(G.districtAt?districtAt(C.x,C.y):'yol'); 
  KZ.nm=nm; toast('🚧 Kaza: '+nm+' trafiğe kapandı. Araçlar yön değiştiriyor, GPS yeni rota çiziyor.',3.6);
  if(G.haber) haber('Zincirleme kaza: '+nm+' kapalı','Polis yönlendirme yapıyor, çekici yolda. Sürücüler sigorta kâğıdı başında tartışıyor.','Trafik',{push:false,key:'kz'+Math.floor(time)});
  if(G.npcEvent){ try{ npcEvent('crash',C.x,C.y,1,false); }catch(e){} } /* görenler konuşur (bilgi yayılımı) */
  return true; }
var KZ_ARG=['Sen fren yapmadın!','Sinyal verdim ya!','Sigortan var mı senin?','Kamera kaydı var, görürüz!','Ehliyeti çekilişten mi aldın?'], COP_L=['Geri dönün, yol kapalı!','Sağdan devam, sağdan!','Durmayın, video çekmeyin, ilerleyin!','Çekici geliyor, sabır!'];
function kazaUpd(dt){ if(!KZ) return; var K=KZ; K.t+=dt;
  if(!near(K.x,K.y,2200)||K.t>K.T+60){ kazaBitir(); return; }
  K.lt-=dt; if(K.lt<=0){ K.lt=rr(2.2,3.4); if(near(K.x,K.y,500)){ var r=Math.random(); if(r<0.4&&K.cop&&alive2(K.cop)){ K.cop.say=pk(COP_L); K.cop.sayT=2.4; if(G.tone) tone(2600,0.18,'square',0.02); } else if(K.ph<2){ var dr=pk(K.drv); if(dr&&alive2(dr)){ dr.say=pk(KZ_ARG); dr.sayT=2.2; } } } }
  if(K.cars.length&&Math.random()<dt*1.5&&G.addPart) addPart(K.cars[0].x+rr(-6,6),K.cars[0].y+rr(-6,6),rr(-8,8),rr(-20,-5),1.8,5,'rgba(110,110,110,.35)',7);
  if(K.ph===0&&K.t>35){ K.ph=1; // çekici yola çıkar
    var vr=viewRadius(), tw=spawnTraffic(vr+80,vr+500,VT.kamyonet?'kamyonet':'dolmus'); if(tw){ tw.color='#f4c20d'; tw.sprite=null; tw.deco='cekici'; tw.keep=true; tw._tow=1; tw.ai.cruise=150; var gx=K.x-DX[K.d]*170, gy=K.y-DY[K.d]*170; tw.goal={x:gx,y:gy,r:110,fn:function(v){ K.ph=2; K.tt=0; vehSay(v,'Çekici geldi, açılın!',2.6); }}; K.tow=tw; } else { K.ph=2; K.tt=0; } }
  if(K.ph===1&&K.tow&&(K.tow.dead||vehicles.indexOf(K.tow)<0)) { K.ph=2; K.tt=0; }
  if(K.ph===1&&K.t>K.T){ K.ph=2; K.tt=0; } // çekici sıkıştıysa yine de temizlenir
  if(K.ph===2){ K.tt+=dt; if(K.tt>5&&K.cars.length){ var c=K.cars.pop(); K.tt=0;
      if(K.cars.length&&K.tow&&!K.tow.dead&&vehicles.indexOf(K.tow)>=0){ HOOK.push({tow:K.tow,c:c}); c._hook=1; c._hz=0; c.keep=true; if(near(K.x,K.y,500)) vehSay(K.tow,'Bağladık, çekiyoruz!',2.4); }
      else { var pp=perp(K.d); c.x=K.x+pp[0]*(1.5*T-14)+DX[K.d]*60; c.y=K.y+pp[1]*(1.5*T-14)+DY[K.d]*60; c.a=K.d*Math.PI/2; c.vx=c.vy=0; c._hz=0; c._wreck=0; c.keep=false; c.abandoned=true; var dr=K.drv[0]; if(dr&&alive2(dr)&&near(K.x,K.y,500)){ dr.say='Tamam, kenara çektim. Sigortacıyı bekliyorum.'; dr.sayT=3; } }
      if(!K.cars.length){ K.ph=3; K.tt=0; if(K.tow&&!K.tow.dead){ K.tow.halt=false; K.tow.goal=null; K.tow.ai&&(K.tow.ai.cruise=110); vehSay(K.tow,'Hadi kolay gelsin!',2.4); } } } }
  if(K.ph===3){ K.tt+=dt; if(K.tt>5){ toast('✅ Kaza yeri temizlendi, yol yeniden açıldı.',2.6); kazaBitir(); } } }
function hookUpd(){ for(var k=HOOK.length-1;k>=0;k--){ var H=HOOK[k], t=H.tow, c=H.c; if(!t||t.dead||vehicles.indexOf(t)<0||vehicles.indexOf(c)<0||c===pl.veh||!near(t.x,t.y,1700)){ var i=vehicles.indexOf(c); if(i>=0&&c!==pl.veh) vehicles.splice(i,1); if(t){ t.keep=false; t._tow=0; } HOOK.splice(k,1); continue; }
    var cs=Math.cos(t.a), sn=Math.sin(t.a), back=t.L/2+c.L/2-6; c.x=t.x-cs*back; c.y=t.y-sn*back; c.a=t.a; c.vx=t.vx; c.vy=t.vy; c.mode='park'; c.driver=null; c.inp.thr=0; c.inp.hb=0; } }
function alive2(p){ return p&&p.state!=='dead'&&peds.indexOf(p)>=0; }
function kazaBitir(){ var K=KZ; if(!K) return; K.cars.forEach(function(c){ var i=vehicles.indexOf(c); if(i>=0&&c!==pl.veh) vehicles.splice(i,1); });
  var i2=vehicles.indexOf(K.pv); if(i2>=0&&K.pv!==pl.veh) vehicles.splice(i2,1); if(K.tow&&!K.tow.dead){ var hk=HOOK.some(function(H){ return H.tow===K.tow; }); if(!hk){ K.tow.keep=false; K.tow._tow=0; } K.tow.goal=null; K.tow.halt=false; }
  if(K.cop&&alive2(K.cop)){ K.cop.ev=false; K.cop.keep=false; K.cop.state='walk'; K.cop._trf=0; } K.drv.forEach(function(p){ if(p&&G.evRelease) evRelease(p); });
  delete TR.closed[K.k]; TR.nClosed=Object.keys(TR.closed).length; gpsYenile(); KZ=null; }

// ================= bozuk trafik ışıkları + trafik polisi =================
function brokenDaily(){ var n=ist(); if(TR.day===n.key) return; TR.day=n.key; TR.broken=[]; var S=G.TRF?TRF.SIG:[]; if(!S.length) return; var h=hs('brk'+n.key);
  for(var q=0;q<3;q++){ var s=S[(h>>>(q*7))%S.length]; if(TR.broken.indexOf(s)<0){ TR.broken.push(s); s._brk=(q===2)?'off':'flash'; } } TR.cop=null; }
G.trfBroken=function(s){ return TR.broken.indexOf(s)>=0&&!s._copOn; };
G.trfBrokenAny=function(s){ return TR.broken.indexOf(s)>=0; };
var COPW=null; // trafik polisi (kavşak ortasında)
function brokenUpd(dt){ brokenDaily(); var nearest=null, nd=1e9; for(var k=0;k<TR.broken.length;k++){ var s=TR.broken[k], d=dist(s.x,s.y,pl.x,pl.y); if(d<nd){ nd=d; nearest=s; } }
  // en yakın bozuk kavşağa (ve sadece ilkine) trafik polisi gelir: ışık bozukken yön verir
  if(nearest&&nd<900&&!COPW&&!nearest._copDone&&TR.broken.indexOf(nearest)===0){ COPW=xfig(nearest.x+6,nearest.y+6,{col:'#24407a',pants:'#1b2a4a'}); COPW.cop=true; COPW._s=nearest; nearest._copOn=1; nearest._copDone=1; COPW.lt=1; }
  if(COPW){ var s2=COPW._s; if(!near(s2.x,s2.y,1400)){ rmFig(COPW); s2._copOn=0; s2._copDone=0; COPW=null; } else { var axis=Math.floor(time/9)%2; COPW.a=axis?Math.PI/2:0; COPW.lt-=dt; if(COPW.lt<=0){ COPW.lt=rr(1.6,3); if(near(s2.x,s2.y,450)){ if(G.tone){ tone(2900,0.12,'square',0.025); setTimeout(function(){ tone(2900,0.25,'square',0.025); },160); } if(Math.random()<0.4){ COPW.say=pk(['Düdüğü duymadın mı, dur!','Sen geç, sen geç! Sen bekle!','Işık bozuk ama ben bozuk değilim!','Korna çalma, sinirim bozuluyor!']); COPW.sayT=2.2; } } } } }
  // kaos: bozuk kavşak yanında rastgele korna
  for(k=0;k<TR.broken.length;k++){ var s3=TR.broken[k]; if(s3._copOn||!near(s3.x,s3.y,500)) continue; if(Math.random()<dt*0.35){ var V=_awakeV.length?_awakeV:vehicles, best=null, bd=170; for(var q=0;q<V.length;q++){ var v=V[q]; if(v.driver!=='npc') continue; var dd=dist(v.x,v.y,s3.x,s3.y); if(dd<bd){ bd=dd; best=v; } } if(best){ honk(best); if(!best.say&&Math.random()<0.5) vehSay(best,pk(['Işık yine bozuk, herkes kendi kafasına göre!','Önce ben geldim!','Sağdan gelen geçer, okulda öğretmediler mi?','Belediyeyi arayan yok mu?']),2.4); } } } }

// ================= sürüş sarmalayıcı: yol kapalı U dönüşü, bozuk kavşak, sollama, dolmuş =================
var _ad=G.aiDrive;
G.aiDrive=function(v,dt){ var ai=v.ai;
  if(ai&&TR.nClosed&&v.mode!=='chase'&&!v.follow&&!v._tow){ var d=ai.d, pi=ai.ni-DX[d], pj=ai.nj-DY[d]; if(TR.closed[segKey(pi,pj,d)]&&KZ){ var fx=(KZ.x-v.x)*Math.cos(v.a)+(KZ.y-v.y)*Math.sin(v.a); if(fx>40&&fx<320&&!v._ut){ v._ut=1; ai.ni=pi; ai.nj=pj; ai.d=(d+2)%4; ai.nd=ai.d; chooseNext(v); if(near(v.x,v.y,500)&&Math.random()<0.4) vehSay(v,pk(['Yol kapalıymış, geri dön!','Bütün gün kaza mı olur ya!','Navigasyon buradan dedi ama...']),2.4); } } else v._ut=0; }
  if(v.type==='dolmus'&&v.driver==='npc') dolmusUpd(v,dt);
  TR.towing=!!v._tow; try{ _ad(v,dt); } finally { TR.towing=false; }
  if(!ai||v.driver!=='npc'||v.halt||v.mode==='chase'||v.follow) return;
  var c=Math.cos(v.a), s=Math.sin(v.a), vf=v.vx*c+v.vy*s;
  // bozuk ışık: dur-bak-geç (ışık polisi varsa normal döngü işler)
  var sg=G.sigAt?sigAt(ai.ni,ai.nj):null; if(sg&&TR.broken.indexOf(sg)>=0&&!sg._copOn){ var along=(ai.d===0)?sg.x-v.x:(ai.d===1)?sg.y-v.y:(ai.d===2)?v.x-sg.x:v.y-sg.y, stopAt=1.5*T+14;
    if(along>stopAt-8&&along<stopAt+90){ if((v._bk||'')!==sg.i+','+sg.j){ v._bw=(v._bw||0)+dt; var need=0.6+(hs(v.id+'b')%10)/10; if(v._bw<need){ var gap=along-stopAt; v.inp.thr=gap<8?(vf>4?-1:0):Math.max(-1,Math.min(0.5,(gap-vf)/50)); v.inp.hb=(vf<15&&gap<12)?1:0; } else { v._bk=sg.i+','+sg.j; v._bw=0; } } } else if(along<stopAt-30) v._bk=null; }
  // sollama: önde duran engel (çift park, kamyon, durakta dolmuş)
  var ob=null, obf=1e9; var V=_awakeV.length?_awakeV:vehicles; for(var k=0;k<V.length;k++){ var o=V[k]; if(o===v||o.dead) continue; var still=(o.vx*o.vx+o.vy*o.vy)<25; if(!(o._cift||o._kam||(o._dst&&o.halt)||(o.driver==null&&still&&o.type!=='boat'))) continue; var dx=o.x-v.x, dy=o.y-v.y; if(dx*dx+dy*dy>160*160) continue; var f=dx*c+dy*s, g=-dx*s+dy*c; if(f>0&&f<(o.driver==null&&!o._cift&&!o._kam?(v.L+o.L)/2+40:150)&&Math.abs(g)<(v.Wd+o.Wd)/2+3&&f<obf){ obf=f; ob=o; } }
  if(ob||v._pass>0){ if(ob) v._pobj=ob; var P=v._pobj; if(!P||P.dead){ v._pass=0; return; }
    var pf=(P.x-v.x)*c+(P.y-v.y)*s; if(pf<-(P.L/2+v.L/2+10)){ v._pass=0; v._pobj=null; return; }
    // karşı şerit boş mu
    var clear=true; for(k=0;k<V.length;k++){ var q=V[k]; if(q===v||q===P||q.dead) continue; var qx=q.x-v.x, qy=q.y-v.y, qf=qx*c+qy*s, qg=-qx*s+qy*c; if(qf>-20&&qf<300&&qg<-12&&qg>-70){ var qc=Math.cos(q.a)*c+Math.sin(q.a)*s; if(qc<0.3||qf<pf+60){ clear=false; break; } } }
    if(!clear&&!v._pass){ v.inp.thr=pf<60?(vf>5?-1:0):Math.min(v.inp.thr,0.2); v.inp.hb=vf<12?1:0; v._pw=(v._pw||0)+dt; if(v._pw>2.5&&Math.random()<dt*0.5){ honk(v); if(!v.say&&near(v.x,v.y,450)) vehSay(v,pk(P._dst?['Dolmuşçu, burası durak mı?','Yolu kapattın kardeşim!']:P._kam?['Yolun ortasında mal mı indirilir?','Kamyoncu abi, birazcık!']:CIFT_L),2.4); } return; }
    v._pass=Math.max(v._pass||0,0.5); v._pw=0; v._pass-=dt*0.1; var lane=laneOff(ai.d), tx, ty; if(ai.d%2===0){ tx=v.x+DX[ai.d]*70; ty=nodeY(ai.nj)-lane[1]; } else { tx=nodeX(ai.ni)-lane[0]; ty=v.y+DY[ai.d]*70; }
    var da=angDiff(v.a,Math.atan2(ty-v.y,tx-v.x)); v.inp.str=Math.max(-1,Math.min(1,da*2.4)); v.inp.thr=Math.max(-1,Math.min(1,(110-vf)/70)); v.inp.hb=0; v.blocked=0; }
};

// ================= bağlama uygun korna: yeşilde kalkmayan oyuncu, önüne kırma =================
var ctxT=0, GRN=['Yeşil yandı abi, daha ne kadar yeşil olsun?','Renk körü müsün kardeşim?','Hadi hadi, sabah oldu!','Işık sana özel yanmıyor!'], CUT=['Sinyal ver be!','Önüme kırdın, gördün mü?!','Ehliyeti nereden aldın?','Yavaş! Burası pist değil!'];
function contextUpd(dt){ ctxT-=dt; if(ctxT>0) return; ctxT=0.4; var pv=pl.veh; if(!pv||pv.type==='boat') return; var V=_awakeV.length?_awakeV:vehicles, spd=Math.hypot(pv.vx,pv.vy);
  for(var k=0;k<V.length;k++){ var v=V[k]; if(v.driver!=='npc'||v.dead||v===pv) continue; var dx=pv.x-v.x, dy=pv.y-v.y; if(dx*dx+dy*dy>130*130) continue; var c=Math.cos(v.a), s=Math.sin(v.a), f=dx*c+dy*s, g=-dx*s+dy*c;
    // önündeki oyuncu yeşilde kalkmıyor
    if(f>0&&f<110&&Math.abs(g)<20&&spd<8&&v.ai){ var sg=G.sigAt?sigAt(v.ai.ni,v.ai.nj):null; if(sg&&TR.broken.indexOf(sg)<0&&lightFor(sg,v.ai.d%2)==='g'){ v._gw=(v._gw||0)+0.4; if(v._gw>1.6&&!v.say){ honk(v); vehSay(v,pk(GRN),2.4); v._gw=-3; } } }
    // önüne kırma: oyuncu çok yakından, hızla, aynı yöne kesti
    if(f>10&&f<70&&Math.abs(g)<18&&spd>140&&!v.say){ var cr=Math.abs(Math.cos(pv.a)*c+Math.sin(pv.a)*s); if(cr<0.85||Math.hypot(v.vx,v.vy)>spd){ honk(v); vehSay(v,pk(CUT),2.4); v.blocked=Math.max(v.blocked,0.5); } } } }

// ================= kaldırım kısayolu: bedeli var =================
var sideT=0, sideCool=0;
function sideUpd(dt){ sideCool-=dt; var v=pl.veh; if(!v||v.type==='boat'){ sideT=0; return; } var t=tget(Math.floor(v.x/T),Math.floor(v.y/T)), spd=Math.hypot(v.vx,v.vy); if(t!==SIDE||spd<70){ sideT=Math.max(0,sideT-dt); return; }
  sideT+=dt; if(sideT>0.8&&sideCool<=0){ sideCool=12; sideT=0; var n=0; for(var i=0;i<peds.length&&n<2;i++){ var p=peds[i]; if(p.cop||p.state!=='walk'||dist(p.x,p.y,v.x,v.y)>180) continue; p.say=pk(['Kaldırım senin babanın mı?!','Çocuk var burada, çocuk!','Plakasını aldım!','HUS! Yavaş!']); p.sayT=2.4; p.fear=Math.max(p.fear||0,1); n++; }
    if(G.rep2) rep2('mahalle',-1,'Kaldırımdan araba sürdün'); var copNear=false; for(i=0;i<peds.length;i++){ if(peds[i].cop&&dist(peds[i].x,peds[i].y,v.x,v.y)<380){ copNear=true; break; } } if(!copNear){ var V=vehicles; for(i=0;i<V.length;i++) if(V[i].type==='polis'&&!V[i].dead&&V[i]!==v&&dist(V[i].x,V[i].y,v.x,v.y)<420){ copNear=true; break; } }
    if(copNear&&G.crime){ crime(0.6); toast('👮 Polis kaldırımdan geçtiğini gördü!',2.2); } else if(n) toast('Kaldırım kısayolu: mahalle itibarı −1',1.8); } }

// ================= çizim: dörtlüler, polis tepe lambası, koni, durak tabelası, koli =================
var PXo=G.PX; if(PXo){ PXo.itemHooks=PXo.itemHooks||[];
  function coneSpr(){ return PX.spr('t2_cone',5,8,function(r){ r(1,0,3,7,'#f07a2a'); r(2,0,1,1,'#ffb07a'); r(1,3,3,1,'#f4f0e6'); r(0,7,5,1,'#2a2a2a'); }); }
  function durakSpr(){ return PX.spr('t2_durak',11,26,function(r,L){ r(5,8,1,18,'#5a606a'); r(4,25,3,1,'#3a3f48'); r(1,0,9,9,'#1f6fd1'); r(1,0,9,1,'#5aa0f0'); r(2,1,7,7,'#2a80e0'); L(4,2,3,1,'#ffffff'); L(3,3,1,3,'#ffffff'); L(4,6,3,1,'#ffffff'); L(7,3,1,3,'#ffffff'); r(2,10,7,4,'#f4f0e6'); r(3,11,5,1,'#1f6fd1'); r(3,12,3,1,'#1f6fd1'); }); }
  function boxSpr(){ return PX.spr('t2_box',8,14,function(r){ r(1,2,6,5,'#b98a4e'); r(1,2,6,1,'#d8ae70'); r(4,2,1,5,'#8a6234'); r(1,4,6,1,'#e8d8b0'); }); }
  PXo.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ function inV(x,y){ return x>=wx0-60&&x<=wx1+60&&y>=wy0-60&&y<=wy1+60; }
    for(var k=0;k<DURAK.length;k++){ var D=DURAK[k]; if(!inV(D.x,D.y)) continue; if(!D._o) D._o={draw:function(ax,ex,u,v,night){ PX.blitS(ax,ex,durakSpr(),u,v,night,5,26); }}; push(D.x+10,D.y,4,D._o); }
    if(KZ){ for(k=0;k<KZ.cones.length;k++){ var cn=KZ.cones[k]; if(!inV(cn.x,cn.y)) continue; if(!cn._o) cn._o={draw:function(ax,ex,u,v,night){ PX.blitS(ax,ex,coneSpr(),u,v,night,2,8); }}; push(cn.x,cn.y,3,cn._o); } }
    for(k=0;k<TR.OBS.length;k++){ var O=TR.OBS[k]; if(!O.W) continue; for(var n=0;n<O.W.length;n++){ var w=O.W[n]; if(!w.box||!inV(w.x,w.y)) continue; if(!w._bo) w._bo={draw:function(ax,ex,u,v,night){ PX.blitS(ax,ex,boxSpr(),u,v,night,4,15); }}; push(w.x,w.y+2,4,w._bo); } } });
  // ışıklar (ışık katmanı sonrası: gece parlak, gündüz de görünür)
  G.postLightHooks=G.postLightHooks||[];
  postLightHooks.push(function(){ if(!(PX.isOn)) return; var c=ctx, bl=Math.floor((G.time||0)*2.2)%2, fl=Math.floor((G.time||0)*6)%2, V=_awakeV.length?_awakeV:vehicles; c.save(); c.setTransform(1,0,0,1,0,0);
    for(var k=0;k<V.length;k++){ var v=V[k]; if(v.dead||!(v._hz||v._flash||v._tow)||!isoVis(v.x,v.y)) continue; var cs=Math.cos(v.a), sn=Math.sin(v.a), hl=v.L/2-3, hw=v.Wd/2-2;
      if(v._hz&&bl){ c.fillStyle='#ffae1a'; [[hl,hw],[hl,-hw],[-hl,hw],[-hl,-hw]].forEach(function(q){ var x=v.x+cs*q[0]-sn*q[1], y=v.y+sn*q[0]+cs*q[1]; c.fillRect(PX.ax(x,y)-1,PX.ay(x,y)-5,2,2); }); c.globalAlpha=0.25; [[hl,0],[-hl,0]].forEach(function(q){ var x=v.x+cs*q[0], y=v.y+sn*q[0]; c.fillRect(PX.ax(x,y)-5,PX.ay(x,y)-8,10,6); }); c.globalAlpha=1; }
      if(v._tow){ var u2=PX.ax(v.x,v.y), w2=PX.ay(v.x,v.y)-13; c.fillStyle=fl?'#ffb300':'#7a5200'; c.fillRect(u2-2,w2,4,2); if(fl){ c.globalAlpha=0.25; c.fillRect(u2-10,w2-4,20,10); c.globalAlpha=1; } }
      if(v._flash){ var u=PX.ax(v.x,v.y), w=PX.ay(v.x,v.y)-12; c.fillStyle=fl?'#ff2a2a':'#2a6bff'; c.fillRect(u-3,w,3,2); c.fillStyle=fl?'#2a6bff':'#ff2a2a'; c.fillRect(u+1,w,3,2); c.globalAlpha=0.22; c.fillStyle=fl?'#ff2a2a':'#2a6bff'; c.fillRect(u-14,w-5,28,12); c.globalAlpha=1; } }
    c.restore(); });
}
// minimap: kaza ve bozuk ışık
if(G.mmHooks) mmHooks.push(function(P,dot){ if(KZ) dot(KZ.x,KZ.y,4,(Math.floor(time*3)%2)?'#ff3b30':'#ffcc00'); for(var k=0;k<TR.broken.length;k++) dot(TR.broken[k].x,TR.broken[k].y,2.2,'#ffcc00'); });

// ================= ana döngü =================
var tick=0, cT=rr(20,40), kT=rr(35,60), zT=rr(90,160);
onBoot.push(function(){ try{ initDurak(); }catch(e){} });
updHooks.push(function(dt){ if(!G.started) return;
  try{ tick-=dt; if(tick<=0){ tick=1; rushUpd(); }
    durakUpd(dt); obsUpd(dt); kazaUpd(dt); hookUpd(); brokenUpd(dt); contextUpd(dt); sideUpd(dt);
    var busy=TR.rush;
    cT-=dt*busy; if(cT<=0){ cT=rr(25,50); if(TR.OBS.filter(function(o){ return o.k==='cift'; }).length<2) spawnCift(); }
    kT-=dt; if(kT<=0){ var h=ist().h; kT=rr(45,80); if(h>=7&&h<20&&TR.OBS.filter(function(o){ return o.k==='kamyon'; }).length<1) spawnKamyon(); }
    zT-=dt*(busy>1.3?1.4:1); if(zT<=0){ zT=rr(150,260); if(!KZ) kazaBaslat(false); }
  }catch(e){ if(G.ysErr) ysErr(e,'trafik2'); } });
G.trafikHaber=function(){ if(KZ) return 'TRAFİK: '+(KZ.nm||'Bir cadde')+' kaza nedeniyle kapalı. Polis yönlendirme yapıyor, alternatif güzergâh kullanın.'; if(TR.broken.length&&Math.random()<0.5){ var s=TR.broken[0]; return 'TRAFİK: '+((G.streetAt&&streetAt(s.x+80,s.y))||'Merkez')+' kavşağında trafik ışıkları arızalı. '+(s._copOn?'Trafik polisi yönlendiriyor.':'Sürücüler dikkatli olsun.'); } if(TR.rush>1.3) return 'TRAFİK: '+TR.rushName+'. Ana caddeler kilit, dolmuşlar dolu; çift park yapanlara ceza yağıyor.'; return null; };
G.T2dbg={HOOK:function(){ return HOOK; },TR:TR,kaza:function(){ return kazaBaslat(true); },KZ:function(){ return KZ; },cift:spawnCift,kamyon:spawnKamyon,DURAK:function(){ return DURAK; },bitir:kazaBitir,rush:rushK};
})();

