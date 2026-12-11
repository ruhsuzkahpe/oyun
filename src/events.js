// ===== Yeditepe Sokakları — sokak olayları, öfkeli sürücüler, konvoylar, ambulans =====
'use strict';
var RAGE=['Kardeşim çeksene arabayı!','Ehliyeti kim verdi buna?!','Yol senin babanın mı?','Bir korna çalayım da gör!','Ya sabır ya sabır...','Hadi be hadi!','Sağa çek de konuşalım!','Bu trafik beni öldürecek.','Uyuma uyuma, yeşil yandı!'];
var RAGE_OUT=['İn aşağı! İn bakalım!','Sen benim arabama mı vurdun?!','Sigortan var mı senin?!','Bak bak, çiziği gördün mü?!','Seni görmezden gelirim sanma!','Ben bu yolları kırk yıldır kullanıyorum!'];
var RAGE_BACK=['Neyse, bugün iyiliğime denk geldin.','Allah\'a havale ediyorum seni!','Sabah sabah... ay akşam akşam!','Ben daha fazla sinirlenmeyeyim.'];
var ARGUE_A=['Sen bana arkadan vurdun!','Sinyal vermedin ama!','Benim arabam yeni, yeni!','Tutanak tutacağız!','Kaskom var benim, kasko!','Telefonla konuşuyordun, gördüm!'];
var ARGUE_B=['Ani fren yaptın!','Ne sinyali, senin farın yanmıyor!','Benimki de yeni sayılır, 98 model!','Tut tutanağı, korkan yok!','Ben otuz yıllık şoförüm!','Ben navigasyona bakıyordum!'];
var COP_STOP=[['Memur','İyi akşamlar, ehliyet ruhsat lütfen.'],['Sürücü','Memur bey, kemeri az önce çıkardım, park edecektim.'],['Memur','Park yeri iki sokak geride kaldı ama.'],['Sürücü','Bu arabanın bir huyu var memur bey.'],['Memur','Hız sınırını da kendi kendine mi aştı?'],['Sürücü','Simit soğumasın diye acele ettim...'],['Memur','Cezayı yazıyorum, simit de sıcak kalsın.']];
var WED_LINES=['Gelin geliyooor!','Düüüt düüüt!','Allah mesut etsin!','Kız tarafı önde, erkek tarafı arkada!','Çiftetelli var mı?','Dur dur, takı töreni bitmeden yol yok!'];
var FAN_CHANTS=['Şampiyon Boğazspor!','En büyük Boğaz, başka büyük yok!','Hakem nerede, gözlük nerede!','Bu sene bizim sene!','Ooo ooo Boğazspor!','Kupa geliyor kupa!'];
var ELECT=['Sevgili Yeditepeliler! Her mahalleye bir çay ocağı!','Halis Vaatçi\'ye oy verin, metro kapınıza gelsin!','Bol Vaat Partisi: Vaat bizden, umut sizden!','Simit fiyatları sabitlenecek! Belki.','Trafik sorununu çözeceğiz! Nasıl mı? Seçimden sonra açıklarız.','Her durağa kapalı bekleme yeri!'];
var MUSIC_LINES=['Bu şarkı Yeditepe\'ye gelsin...','Bir bahşiş, bir tebessüm!','Saz konuşur, insan dinler.','İstek parça alırız abi!'];
var FIGHT_LINES=['Sen kime bakıyorsun?!','Sıramı aldın!','O park yeri benimdi!','Takımına laf ettin!','Bana öyle bakma!','Tut beni tut, vuracağım!'];
var KID_LINES=['Hehe, simit benim!','Yakalayamazsın amca!','Çok acıktım ama!'];
var SIMITCI_CHASE=['Gel buraya velet!','Simidimi geri getir!','Bak babana söylerim!','Ah belim, ah...'];

// ---------- yardımcılar ----------
function vehSay(v,t,d){ v.say=t; v.sayT=d||2.4; }
function reAttachAI(v){
  var d=((Math.round(v.a/(PI/2))%4)+4)%4;
  var i=clamp(Math.round((v.x/T-1.5)/BP),0,13), j=clamp(Math.round((v.y/T-1.5)/BP),0,12);
  var dot=(nodeX(i)-v.x)*DX[d]+(nodeY(j)-v.y)*DY[d];
  if(dot<20){ i+=DX[d]; j+=DY[d]; }
  if(!nodeValid(i,j)){ d=(d+2)%4; i=clamp(Math.round((v.x/T-1.5)/BP),0,13)+DX[d]; j=clamp(Math.round((v.y/T-1.5)/BP),0,12)+DY[d]; if(!nodeValid(i,j)){ i=clamp(i,0,13); j=clamp(j,0,12); } }
  v.ai={ni:i,nj:j,d:d,nd:d,cruise:rnd(130,190)}; chooseNext(v); v.driver='npc'; v.mode='drive'; v.halt=false; v.follow=null;
}
function chooseNext(v){
  var ai=v.ai, o=nodeChoices(ai.ni,ai.nj,ai.d);
  var gx=null,gy=null;
  if(v.mode==='chase'){ var PG=window.policeGoal?policeGoal(v):pl; gx=PG.x; gy=PG.y; } else if(v.goal){ gx=v.goal.x; gy=v.goal.y; }
  if(gx!==null&&o.length>1){
    var best=o[0],bd=1e9;
    for(var k=0;k<o.length;k++){ var dd=o[k], nx=nodeX(ai.ni+DX[dd]), ny=nodeY(ai.nj+DY[dd]); var dd2=dist(nx,ny,gx,gy); if(dd2<bd){bd=dd2;best=dd;} }
    ai.nd=(v.mode==='chase'&&Math.random()<0.12)?pick(o):best;
  } else ai.nd=(o.indexOf(ai.d)>=0&&Math.random()<0.5)?ai.d:pick(o);
}
// ---------- sürüş sarmalayıcı ----------
function aiDrive(v,dt){
  if(v.halt){ v.inp.thr=0; v.inp.str=0; v.inp.hb=1; return; }
  if(v.follow){ followDrive(v,dt); return; }
  aiDriveCore(v,dt);
  if(v.goal&&dist(v.x,v.y,v.goal.x,v.goal.y)<v.goal.r){ v.inp.thr=-0.6; v.inp.hb=1; if(abs(v.vx)+abs(v.vy)<15){ v.halt=true; if(v.goal.fn) v.goal.fn(v); } }
  // öfke
  if(v.blocked>1.4&&!v.say&&dist(v.x,v.y,pl.x,pl.y)<450&&Math.random()<dt*0.6){ vehSay(v,pick(RAGE),2.4); v.hornT=0.35; }
  if(v.blocked>5&&!v.raged&&pl.veh&&dist(v.x,v.y,pl.veh.x,pl.veh.y)<110&&Math.random()<dt*0.25){ startRage(v); }
}
function followDrive(v,dt){
  var L=v.follow; if(!L||L.dead||vehicles.indexOf(L)<0||L.driver!=='npc'||dist(v.x,v.y,L.x,L.y)>500){ reAttachAI(v); return; }
  var tr=L.trail, want=v.fIdx*58, acc=0, tx=L.x, ty=L.y, px=L.x, py=L.y;
  if(tr){ for(var k=tr.length-1;k>=0;k--){ acc+=dist(px,py,tr[k][0],tr[k][1]); px=tr[k][0]; py=tr[k][1]; tx=px; ty=py; if(acc>=want) break; } }
  var c=cos(v.a),s=sin(v.a), vf=v.vx*c+v.vy*s, d=dist(v.x,v.y,tx,ty);
  var ahead=v.fPrev||L, gap=dist(v.x,v.y,ahead.x,ahead.y);
  var vd=clamp(d*2.2,0,250); if(gap<50) vd=0;
  var da=angDiff(v.a,atan2(ty-v.y,tx-v.x)); if(d<8) da=angDiff(v.a,L.a);
  v.inp.str=clamp(da*2.6,-1,1); v.inp.thr=clamp((vd-vf)/60,-1,1); v.inp.hb=(vd===0&&abs(vf)<20)?1:0;
}
updHooks.push(function(dt){
  lightPts.length=0;
  for(var i=0;i<vehicles.length;i++){ var v=vehicles[i];
    if(v.sayT>0){ v.sayT-=dt; if(v.sayT<=0) v.say=null; }
    if(v.leader){ if(!v.trail) v.trail=[]; var t=v.trail, l=t[t.length-1]; if(!l||dist(l[0],l[1],v.x,v.y)>16){ t.push([v.x,v.y]); if(t.length>60) t.shift(); } }
  }
});
// ---------- öfkeli sürücü iner ----------
function startRage(v){
  if(v.driver!=='npc'||v.type==='polis'||v.type==='otobus'||v.type==='ambulans') return;
  v.raged=true; v.driver=null; v.halt=false;
  var a=v.a+PI/2, x=v.x+cos(a)*20, y=v.y+sin(a)*20; if(tsolid(floor(x/T),floor(y/T))){ x=v.x-cos(a)*20; y=v.y-sin(a)*20; }
  var p=makePed(x,y,false); p.pers='sinirli'; p.state='talk'; p.talkT=999; p.rage={v:v,t:0,phase:'out',lt:0}; p.male=true;
  say(p,pick(RAGE_OUT),2.6); sfx('horn');
  if(window.civilAmbient&&Math.random()<.3) civilAmbient('rage');
}
eventListeners.push(function(kind,x,y,sev,byPlayer){
  if(kind!=='crash'||!byPlayer||!pl.veh) return;
  for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v===pl.veh||v.driver!=='npc'||v.raged||v.impactT<=0) continue;
    if(dist(v.x,v.y,pl.veh.x,pl.veh.y)<80){ if(Math.random()<.45) startRage(v); else { vehSay(v,pick(RAGE),2.5); v.hornT=0.6; } break; } }
});
updHooks.push(function(dt){
  for(var i=peds.length-1;i>=0;i--){ var p=peds[i]; if(!p.rage) continue; var R=p.rage, v=R.v;
    if(p.state==='dead'){ p.rage=null; continue; }
    if(p.state==='flee'||p.state==='fight'){ continue; }
    R.t+=dt; R.lt-=dt;
    if(pl.veh===v&&R.phase!=='chase'){ R.phase='chase'; say(p,'ARABAMI! Hırsız var!',2.5); }
    var tx,ty;
    if(R.phase==='out'){
      tx=pl.x; ty=pl.y; var d=dist(p.x,p.y,tx,ty);
      if(!pl.veh&&d<45){ p.state='fight'; p.actT=10; p.rage=null; say(p,'Gel bakalım şimdi!',2); continue; }
      if(R.lt<=0){ R.lt=2.4; say(p,pick(RAGE_OUT),2.2); }
      if(R.t>9||d>400){ R.phase='back'; say(p,pick(RAGE_BACK),2.6); }
      if(d>36) { var a=atan2(ty-p.y,tx-p.x); p.a=a; p.ph+=dt*8; pedMoveFree(p,cos(a)*70*dt,sin(a)*70*dt); }
      else p.a=atan2(ty-p.y,tx-p.x);
    } else if(R.phase==='back'){
      if(v.dead||vehicles.indexOf(v)<0||v.driver){ p.rage=null; p.state='walk'; p.path=null; continue; }
      var d2=dist(p.x,p.y,v.x,v.y); var a2=atan2(v.y-p.y,v.x-p.x); p.a=a2; p.ph+=dt*8; pedMoveFree(p,cos(a2)*80*dt,sin(a2)*80*dt);
      if(d2<24||R.t>25){ peds.splice(i,1); reAttachAI(v); v.raged=true; }
    } else { // araba çalındı
      if(pl.veh!==v){ p.rage=null; p.state='fight'; p.actT=8; continue; }
      var a3=atan2(pl.y-p.y,pl.x-p.x); p.a=a3; p.ph+=dt*10; pedMoveFree(p,cos(a3)*130*dt,sin(a3)*130*dt);
      if(R.lt<=0){ R.lt=2; say(p,pick(['Dur! Dur dedim!','Polis! Polis!','Daha taksidi bitmedi!']),2); }
      if(R.t>14){ p.rage=null; p.state='call'; p.actT=3; }
    }
  }
});
// ---------- olay yöneticisi ----------
var streetEvents=[], evT=25, evShown={};
function evNear(minD,maxD){ return randomSidewalkPoint(pl.x,pl.y,minD,maxD); }
function evPed(x,y,o){ var p=makePed(x+rnd(-4,4),y+rnd(-4,4),false); p.state='talk'; p.talkT=999; p.ev=true; if(o) for(var k in o) p[k]=o[k]; return p; }
function evRelease(p){ if(!p||p.state==='dead') return; p.ev=false; if(p.state==='talk'){ p.state='walk'; p.talkT=0; p.path=null; } }
function alive(p){ return p&&p.state!=='dead'&&peds.indexOf(p)>=0; }
var EVENT_DEFS={
  dugun:{w:1.2,ok:function(h){ return h>=12&&h<23; },start:function(E){
    var vr=viewRadius(), L=spawnTraffic(vr+60,vr+500,'araba'); if(!L) return false;
    L.color='#f4f4f4'; L.sprite=null; L.deco='gelin'; L.leader=true; L.trail=[]; L.ai.cruise=120; E.cars=[L]; E.L=L;
    var prev=L; for(var k=1;k<=4;k++){ var x=L.x-cos(L.a)*58*k, y=L.y-sin(L.a)*58*k; if(tsolid(floor(x/T),floor(y/T))) break;
      var f=makeVeh(pick(['araba','araba','spor','suv','dolmus'].filter(function(t){return VT[t];})),x,y,L.a); f.driver='npc'; f.mode='drive'; f.follow=L; f.fIdx=k; f.fPrev=prev; f.deco='bayrak'; f.ai={ni:L.ai.ni,nj:L.ai.nj,d:L.ai.d,nd:L.ai.nd,cruise:120}; E.cars.push(f); prev=f; }
    E.T=95; E.name='Düğün konvoyu'; E.paid=false; E.blockT=0; return true; },
    upd:function(E,dt){ var L=E.L; if(!L||L.dead||vehicles.indexOf(L)<0) return false;
      E.hT=(E.hT||0)-dt; if(E.hT<=0){ E.hT=rnd(0.6,1.4); var c=pick(E.cars); if(c&&!c.dead){ c.hornT=0.3; if(dist(c.x,c.y,pl.x,pl.y)<500) sfx('horn'); if(Math.random()<.35&&!c.say) vehSay(c,pick(WED_LINES),2.2); } }
      if(Math.random()<dt*14&&dist(L.x,L.y,pl.x,pl.y)<700) addPart(L.x-cos(L.a)*18+rnd(-8,8),L.y-sin(L.a)*18+rnd(-8,8),rnd(-40,40),rnd(-40,40),1.2,2.4,pick(['#ff6b9a','#ffd166','#ffffff','#7bdff2']));
      for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.say||p.state!=='walk'||Math.random()>dt*0.4) continue; if(dist(p.x,p.y,L.x,L.y)<120) say(p,pick(['Allah tamamına erdirsin!','Maşallah, ne güzel gelin!','Bir yastıkta kocayın!','Halay nerede?']),2.4); }
      // yol kesme geleneği
      if(!pl.veh&&!E.paid){ var c2=cos(L.a),s2=sin(L.a),dx=pl.x-L.x,dy=pl.y-L.y,fx=dx*c2+dy*s2,fy=-dx*s2+dy*c2;
        if(fx>0&&fx<90&&abs(fy)<26){ L.halt=true; E.blockT+=dt; if(E.blockT>1.5){ E.paid=true; var m=rndi(5,15)*10; addMoney(m,pl.x,pl.y-16); vehSay(L,pick(['Al bakalım delikanlı, aç yolu!','Tamam tamam, bahşişin bizden!','Damat bey ödüyor, açılın!']),3); sfx('cash'); toast('Yol kesme geleneği: damat bahşiş verdi! +'+fmtMoney(m),3); repChange(districtAt(pl.x,pl.y),2); L.halt=false; } }
        else { L.halt=false; E.blockT=max(0,E.blockT-dt); } }
      else L.halt=false;
      E.T-=dt; return E.T>0; },
    end:function(E){ (E.cars||[]).forEach(function(c){ if(c.follow) reAttachAI(c); c.leader=false; if(c.halt) c.halt=false; }); } },
  taraftar:{w:1,ok:function(h){ return h>=19||h<1; },start:function(E){
    var pt=evNear(260,520); if(!pt) return false; E.x=pt.x; E.y=pt.y; E.peds=[]; E.team=Math.random()<.5?['#6c3fa0','#ffffff']:['#f28c28','#1c1c1c'];
    E.teamName=E.team[0]==='#6c3fa0'?'Boğazspor':'Liman Gücü';
    for(var k=0;k<rndi(8,12);k++){ var a=rnd(0,TAU),r=rnd(6,40),x=pt.x+cos(a)*r,y=pt.y+sin(a)*r; if(!pedWalkable(x,y)) { x=pt.x; y=pt.y; } var p=evPed(x,y,{col:k%2?E.team[0]:E.team[1],fan:true,jumpPh:rnd(0,6)}); p.pers='geveze'; E.peds.push(p); }
    E.T=70; E.name=E.teamName+' taraftarları'; E.flares=[]; for(k=0;k<3;k++) E.flares.push(E.peds[k]); return true; },
    upd:function(E,dt){ var n=0; E.speaking=E.peds.filter(function(q){return q.say;}).length; for(var i=0;i<E.peds.length;i++){ var p=E.peds[i]; if(!alive(p)||!p.ev) continue; n++; p.ph+=dt*10; p.hop=abs(sin(time*7+p.jumpPh))*3; p.a=atan2(E.y-p.y,E.x-p.x)+PI;
        if(!p.say&&E.speaking<2&&Math.random()<dt*0.18) say(p,pick(FAN_CHANTS).replace('Boğazspor',E.teamName).replace('Boğaz',E.teamName.split(' ')[0]),2.2); }
      for(i=0;i<E.flares.length;i++){ var f=E.flares[i]; if(!alive(f)) continue; lightPts.push({x:f.x,y:f.y,r:90,a:0.9}); if(Math.random()<dt*30) addPart(f.x+rnd(-3,3),f.y+rnd(-3,3),rnd(-20,20),rnd(-30,-10),0.8,rnd(2,4),Math.random()<.5?'#ff3b1f':'#ffb02e'); if(Math.random()<dt*8) addPart(f.x,f.y,rnd(-15,15),rnd(-25,-5),2.2,6,'rgba(200,200,200,.35)',8); }
      if(!E.civ&&dist(E.x,E.y,pl.x,pl.y)<300){ E.civ=true; if(window.civilPost) civilPost('@'+E.teamName.toLowerCase().replace(/[^a-zçğıöşü]/g,'')+'_taraftar','Meydandayız! '+E.teamName+' şampiyon! Kornaları duyan gelsin 📣'); }
      E.T-=dt; return E.T>0&&n>0; },
    end:function(E){ E.peds.forEach(function(p){ p.hop=0; evRelease(p); }); } },
  kapkac:{w:1.1,ok:function(h){ return h>=8&&h<23; },start:function(E){
    var pt=evNear(160,330); if(!pt) return false;
    var vic=evPed(pt.x,pt.y,{male:false,style:'scarf',scarf:'#c0392b',acc:'bag',pers:'korkak'}); vic.age='orta';
    var th=makePed(pt.x+rnd(-30,30),pt.y+rnd(-30,30),false); th.col='#222'; th.style='cap'; th.thief=true; th.pers='korkak'; th.sp=120;
    th.state='flee'; th.fear=40; th.tx=vic.x; th.ty=vic.y; th.hp=18;
    vic.acc=null; say(vic,'İmdaaat! Çantamı aldılar!',3.5); say(th,'Kaç kaç kaç!',2);
    E.vic=vic; E.th=th; E.T=60; E.name='Kapkaç'; E.phase='chase'; return true; },
    upd:function(E,dt){ var th=E.th, vic=E.vic; if(!alive(vic)) return false;
      if(E.phase==='chase'){
        if(!alive(th)||th.hp<18){ E.phase='bag'; var bx=th.x,by=th.y; E.bag={x:bx,y:by}; if(alive(th)){ th.thief=false; th.fear=8; say(th,'Tamam abi tamam! Al çantayı!',2.5); } toast('Hırsız çantayı düşürdü! Çantayı al.',2.5); }
        else { th.fear=40; if(th.state!=='flee'){ th.state='flee'; th.tx=pl.x; th.ty=pl.y; } th.tx=pl.x; th.ty=pl.y; if(dist(th.x,th.y,pl.x,pl.y)>900){ toast('Kapkaççı kaçtı...',2); return false; } }
        if(!vic.say&&Math.random()<dt*0.3) say(vic,pick(['Yakalayın şunu!','Çantamda annemin tarifi vardı!','Polis yok mu polis!']),2.4);
      } else if(E.phase==='bag'){
        if(dist(pl.x,pl.y,E.bag.x,E.bag.y)<20&&!pl.veh){ E.phase='return'; E.bag=null; toast('Çantayı sahibine geri götür.',2.5); sfx('ok'); }
      } else if(E.phase==='return'){
        if(dist(pl.x,pl.y,vic.x,vic.y)<34&&!pl.veh){ vic.acc='bag'; if(window.unlock) unlock('kapkac'); say(vic,pick(['Allah razı olsun evladım!','Sen ne iyi insansın! Al şu harçlığı.','Mahallede herkese anlatacağım seni!']),3.5); addMoney(60,pl.x,pl.y-14); repChange(districtAt(pl.x,pl.y),10); sfx('cash');
          if(window.civilPost) civilPost('@'+vic.name.toLowerCase()+'_'+rndi(10,99),'Çantamı kapkaççıdan bir delikanlı kurtardı! Hala iyi insanlar var 🙏'); return false; }
      }
      E.T-=dt; if(E.T<=0&&E.phase!=='chase') toast('Çanta sahibi gitti...',2); return E.T>0; },
    end:function(E){ evRelease(E.vic); if(alive(E.th)) E.th.thief=false; },
    marker:function(E){ if(E.phase==='chase'&&alive(E.th)) return E.th; if(E.phase==='bag') return E.bag; if(E.phase==='return') return E.vic; return null; } },
  simitHirsizi:{w:0.8,ok:function(h){ return h>=7&&h<20; },start:function(E){
    var pt=evNear(150,320); if(!pt) return false;
    var sm=evPed(pt.x,pt.y,{vendor:'simit',male:true,style:'kasket',col:'#ecf0f1'});
    var kid=evPed(pt.x+12,pt.y+6,{kid:true,male:true,style:'short',col:pick(['#e74c3c','#3498db','#f1c40f']),sp:110});
    kid.state='flee'; kid.fear=30; kid.tx=sm.x; kid.ty=sm.y; kid.thief=true; kid.hp=12;
    say(kid,pick(KID_LINES),2); say(sm,'Hey! Simidimi aldı!',2.4);
    E.sm=sm; E.kid=kid; E.T=30; E.name='Simit hırsızı'; return true; },
    upd:function(E,dt){ var sm=E.sm,kid=E.kid; if(!alive(sm)) return false;
      if(alive(kid)&&kid.thief){ kid.fear=30; kid.tx=sm.x; kid.ty=sm.y;
        var a=atan2(kid.y-sm.y,kid.x-sm.x), d=dist(kid.x,kid.y,sm.x,sm.y); sm.a=a; sm.ph+=dt*9; if(d>20&&E.T>8) pedMoveFree(sm,cos(a)*95*dt,sin(a)*95*dt);
        if(!sm.say&&Math.random()<dt*0.5) say(sm,pick(SIMITCI_CHASE),2.2);
        if(!kid.say&&Math.random()<dt*0.3) say(kid,pick(KID_LINES),2);
        if(!pl.veh&&dist(pl.x,pl.y,kid.x,kid.y)<22){ kid.thief=false; kid.state='talk'; kid.talkT=3; say(kid,'Tamam abi, özür dilerim... Çok acıkmıştım.',3); say(sm,'Sağ ol yeğenim! Al sana bedava simit. Çocuğa da bir tane...',3.5); pl.hp=min(100,pl.hp+15); repChange(districtAt(pl.x,pl.y),6); sfx('ok'); floatText(pl.x,pl.y-14,'+15 can','#ff7a90'); E.T=min(E.T,4); E.done=true; }
        if(kid.hp<12){ kid.thief=false; say(sm,'Ayıp ayıp! Çocuğa el kaldırılır mı?!',3); repChange(districtAt(pl.x,pl.y),-6); E.done=true; E.T=min(E.T,3); }
      }
      if(E.T<8&&!E.gaveUp&&!E.done){ E.gaveUp=true; say(sm,'Ah belim... Afiyet olsun velet!',3); }
      E.T-=dt; return E.T>0; },
    end:function(E){ evRelease(E.sm); if(alive(E.kid)){ E.kid.thief=false; E.kid.state='flee'; E.kid.fear=5; } },
    marker:function(E){ return (!E.done&&alive(E.kid)&&E.kid.thief)?E.kid:null; } },
  kaza:{w:1,ok:function(){ return true; },start:function(E){
    var rp=randomRoadSpawn(250,480); if(!rp) return false;
    var lane=laneOff(rp.d), x=lerp(nodeX(rp.i),nodeX(rp.ni),rp.frac)+lane[0], y=lerp(nodeY(rp.j),nodeY(rp.nj),rp.frac)+lane[1], a=rp.d*PI/2;
    var c1=makeVeh(pickParkType?pickParkType(Math.random):'araba',x,y,a+0.25), c2=makeVeh('araba',x+cos(a)*48,y+sin(a)*48,a-0.3);
    c1.hp=c1.P.hp*0.55; c2.hp=c2.P.hp*0.5; c1.impactT=0; c1.mode='park'; c2.mode='park';
    var d1=evPed(x+cos(a+PI/2)*26,y+sin(a+PI/2)*26,{pers:'sinirli'}), d2=evPed(x+cos(a+PI/2)*26+cos(a)*20,y+sin(a+PI/2)*26+sin(a)*20,{pers:'sinirli'});
    if(!pedWalkable(d1.x,d1.y)){ d1.x=x; d1.y=y+30; } if(!pedWalkable(d2.x,d2.y)){ d2.x=x+20; d2.y=y+30; }
    E.c=[c1,c2]; E.d=[d1,d2]; E.k=0; E.lt=0; E.T=45; E.name='Trafik kazası'; E.x=x; E.y=y; E.calm=false; return true; },
    upd:function(E,dt){ var a=E.d[0],b=E.d[1]; if(!alive(a)||!alive(b)) return false;
      if(Math.random()<dt*2) addPart(E.c[0].x+rnd(-6,6),E.c[0].y+rnd(-6,6),rnd(-10,10),rnd(-20,-5),1.8,5,'rgba(120,120,120,.35)',7);
      a.a=atan2(b.y-a.y,b.x-a.x); b.a=a.a+PI;
      if(!E.calm){ E.lt-=dt; if(E.lt<=0){ E.lt=2.3; E.k++; if(E.k%2) say(a,pick(ARGUE_A),2.2); else say(b,pick(ARGUE_B),2.2); }
        if(!E.called&&E.T<30){ E.called=true; var crowd=0; for(var i=0;i<peds.length&&crowd<4;i++){ var p=peds[i]; if(p.ev||p.cop||p.state!=='walk'||p.vendor) continue; if(dist(p.x,p.y,E.x,E.y)<260){ p.state='film'; p.actT=rnd(8,14); p.tx=E.x; p.ty=E.y; p.posted=true; crowd++; } } } }
      E.T-=dt; return E.T>0; },
    end:function(E){ E.d.forEach(evRelease); },
    act:function(E){ if(E.calm||pl.veh) return null; var a=E.d[0]; if(dist(pl.x,pl.y,a.x,a.y)>50&&dist(pl.x,pl.y,E.d[1].x,E.d[1].y)>50) return null;
      return {label:'Araya gir',pri:6,x:a.x,y:a.y,fn:function(){ E.calm=true; say(a,'Tamam abi, senin hatırına...',3); say(E.d[1],'Geçmiş olsun o zaman. Sigortalar halleder.',3); repChange(districtAt(pl.x,pl.y),5); sfx('ok'); E.T=min(E.T,6); }}; } },
  cevirme:{w:0.9,ok:function(){ return true; },start:function(E){
    var rp=randomRoadSpawn(260,500); if(!rp) return false;
    var lane=laneOff(rp.d), sx=lane[0]*0.45, sy=lane[1]*0.45, x=lerp(nodeX(rp.i),nodeX(rp.ni),rp.frac)+lane[0]+sx, y=lerp(nodeY(rp.j),nodeY(rp.nj),rp.frac)+lane[1]+sy, a=rp.d*PI/2;
    var car=makeVeh(pickTrafficType?pickTrafficType():'araba',x,y,a); if(car.type==='polis'||car.type==='otobus'){ car.type='araba'; car.P=VT.araba; car.L=car.P.L; car.Wd=car.P.W; car.sprite=null; }
    var cop=makeVeh('polis',x-cos(a)*60,y-sin(a)*60,a); cop.siren=true;
    var side=a+PI/2, ox=cos(side)*24, oy=sin(side)*24;
    var m=evPed(x+ox-cos(a)*10,y+oy-sin(a)*10,{col:'#24407a',style:'cap',pants:'#1a2540',hair:'#101c3a',male:true,pers:'sakin'}); m.name='Memur '+pick(NAMES_M); m.fakeCop=true;
    if(!pedWalkable(m.x,m.y)){ m.x=x+ox*0.6; m.y=y+oy*0.6; }
    var d=evPed(x+ox+cos(a)*8,y+oy+sin(a)*8,{}); if(!pedWalkable(d.x,d.y)){ d.x=x+ox*0.6+cos(a)*14; d.y=y+oy*0.6+sin(a)*14; }
    E.car=car; E.cop=cop; E.m=m; E.d=d; E.k=0; E.lt=1; E.T=COP_STOP.length*2.6+6; E.name='Polis çevirmesi'; return true; },
    upd:function(E,dt){ if(!alive(E.m)||!alive(E.d)||E.cop.dead||E.car.dead) return false; if(pl.veh===E.cop||pl.veh===E.car) return false;
      E.m.a=atan2(E.d.y-E.m.y,E.d.x-E.m.x); E.d.a=E.m.a+PI;
      E.lt-=dt; if(E.lt<=0&&E.k<COP_STOP.length){ var L=COP_STOP[E.k++]; say(L[0]==='Memur'?E.m:E.d,L[1],2.5); E.lt=2.6; }
      lightPts.push({x:E.cop.x,y:E.cop.y,r:70,a:0.5+0.4*sin(time*12)});
      E.T-=dt; return E.T>0; },
    end:function(E){ evRelease(E.m); evRelease(E.d); if(!E.car.dead&&pl.veh!==E.car&&alive(E.d)){ var i=peds.indexOf(E.d); if(i>=0) peds.splice(i,1); reAttachAI(E.car); }
      if(!E.cop.dead&&pl.veh!==E.cop&&alive(E.m)){ var j=peds.indexOf(E.m); if(j>=0) peds.splice(j,1); E.cop.siren=false; reAttachAI(E.cop); E.cop.mode='patrol'; } } },
  muzisyen:{w:1,ok:function(h){ return h>=10&&h<23.5; },start:function(E){
    var pt=evNear(180,420); if(!pt) return false;
    var p=evPed(pt.x,pt.y,{musician:pick(['saz','akordeon','darbuka']),style:pick(['long','kasket','short']),col:pick(['#5d4037','#2c3e50','#7f4f24'])});
    p.a=rnd(0,TAU); E.p=p; E.T=150; E.name='Sokak müzisyeni'; E.tipped=0; E.nT=0; E.mel=0; return true; },
    upd:function(E,dt){ var p=E.p; if(!alive(p)) return false; p.ph+=dt*2;
      if(Math.random()<dt*2) floats.push({x:p.x+rnd(-8,8),y:p.y-10,t:0,txt:pick(['♪','♫','♩']),col:'#ffe28a'});
      if(!p.say&&Math.random()<dt*0.08) say(p,pick(MUSIC_LINES),2.6);
      var d=dist(p.x,p.y,pl.x,pl.y);
      if(d<260){ E.nT-=dt; if(E.nT<=0){ E.nT=0.26; playMelodyNote(E,d); } }
      for(var i=0;i<peds.length;i++){ var q=peds[i]; if(q===p||q.ev||q.cop||q.state!=='walk'||q.vendor) continue; if(dist(q.x,q.y,p.x,p.y)<60&&Math.random()<dt*0.15){ q.state='watch'; q.actT=rnd(5,10); q.tx=p.x; q.ty=p.y; if(Math.random()<.4) say(q,pick(['Ne güzel çalıyor!','Tüylerim diken diken oldu.','Bir tane de oyun havası!']),2.4); } }
      E.T-=dt; return E.T>0; },
    end:function(E){ evRelease(E.p); E.p.musician=null; },
    act:function(E){ if(pl.veh||dist(pl.x,pl.y,E.p.x,E.p.y)>44) return null; return {label:'Bahşiş ₺5',pri:6,x:E.p.x,y:E.p.y,fn:function(){ if(money<5){ say(E.p,'Dinlemen de yeter abi.',2.5); return; } money-=5; E.tipped++; say(E.p,E.tipped>2?'Abi sen benim hayranım oldun!':'Sağ ol abi! Bu şarkı senin için!',2.6); repChange(districtAt(pl.x,pl.y),1.5); sfx('cash'); }}; } },
  kavga:{w:0.9,ok:function(){ return true; },start:function(E){
    var pt=evNear(170,380); if(!pt) return false;
    var a=evPed(pt.x,pt.y,{pers:'sinirli',male:true}), b=evPed(pt.x+20,pt.y,{pers:'sinirli',male:true});
    if(!pedWalkable(b.x,b.y)){ b.x=pt.x; b.y=pt.y+18; }
    E.a=a; E.b=b; E.T=40; E.name='Sokak kavgası'; E.lt=0; E.k=0; E.x=pt.x; E.y=pt.y; return true; },
    upd:function(E,dt){ var a=E.a,b=E.b; if(!alive(a)||!alive(b)) return false;
      a.a=atan2(b.y-a.y,b.x-a.x); b.a=a.a+PI;
      if(!E.calm){ E.lt-=dt; if(E.lt<=0){ E.lt=1.9; E.k++; var s=E.k%2?a:b; say(s,pick(FIGHT_LINES),1.8); s.punch=0.15; if(E.k>3&&Math.random()<.5){ sfx('punch'); (s===a?b:a).hurt=0.15; } }
        if(a.punch>0) a.punch-=dt; if(b.punch>0) b.punch-=dt;
        var dd=dist(a.x,a.y,b.x,b.y); if(dd>22){ pedMoveFree(a,cos(a.a)*30*dt,sin(a.a)*30*dt); } else if(dd<14){ pedMoveFree(a,-cos(a.a)*30*dt,-sin(a.a)*30*dt); }
        if(!E.crowd){ E.crowd=true; var c=0; for(var i=0;i<peds.length&&c<5;i++){ var p=peds[i]; if(p.ev||p.cop||p.state!=='walk'||p.vendor) continue; if(dist(p.x,p.y,E.x,E.y)<250){ p.state=Math.random()<.5?'film':'watch'; p.actT=rnd(8,14); p.tx=E.x; p.ty=E.y; p.posted=true; c++; if(Math.random()<.5) say(p,pick(['Ayırın şunları!','Vay vay vay...','Kayıttayım, kayıttayım!','Yapmayın kardeşim!']),2.2); } } } }
      E.T-=dt; return E.T>0; },
    end:function(E){ evRelease(E.a); evRelease(E.b); },
    act:function(E){ if(E.calm||pl.veh||dist(pl.x,pl.y,E.a.x,E.a.y)>55) return null; return {label:'Ayır',pri:6,x:E.a.x,y:E.a.y,fn:function(){ E.calm=true; say(E.a,'Peki abi, sen öyle diyorsan...',3); say(E.b,'Kusura bakma kardeşim, sinirlendim.',3); repChange(districtAt(pl.x,pl.y),5); sfx('ok'); E.T=min(E.T,5); }}; } },
  secim:{w:0.7,ok:function(h){ return h>=9&&h<21; },start:function(E){
    var vr=viewRadius(), v=spawnTraffic(vr+60,vr+400,VT.kamyonet?'kamyonet':'dolmus'); if(!v) return false;
    v.color='#f5f5f5'; v.sprite=null; v.deco='secim'; v.ai.cruise=80; E.v=v; E.T=100; E.name='Seçim aracı'; E.lt=0; return true; },
    upd:function(E,dt){ var v=E.v; if(v.dead||vehicles.indexOf(v)<0||v.driver!=='npc') return false; v.ai.cruise=80;
      E.lt-=dt; if(E.lt<=0){ E.lt=4.2; vehSay(v,pick(ELECT),3.6); if(dist(v.x,v.y,pl.x,pl.y)<450){ tone(523,0.12,'triangle',0.035); setTimeout(function(){tone(659,0.12,'triangle',0.035);},130); setTimeout(function(){tone(784,0.2,'triangle',0.035);},260); } }
      for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.say||p.state!=='walk'||Math.random()>dt*0.25) continue; if(dist(p.x,p.y,v.x,v.y)<110) say(p,pick(['Geçen seçimde de aynısını dedi.','Metro mu? Hah!','Ben oyumu çay ocağına veririm.','Kalem dağıtıyorlar mı?']),2.4); }
      E.T-=dt; return E.T>0; },
    end:function(E){ if(E.v&&!E.v.dead){ E.v.deco=null; if(E.v.ai) E.v.ai.cruise=150; } } }
};
function playMelodyNote(E,d){ if(!actx) return; var sc=E.p.musician==='darbuka'?null:[0,1,4,5,7,8,11,12]; var vol=0.03*clamp(1-d/260,0,1); if(vol<0.003) return;
  if(!sc){ tone(E.mel%4===0?90:180,0.08,'sine',vol*2,0.6); E.mel++; return; }
  var root=E.p.musician==='saz'?293.7:220; E.mel=(E.mel+rndi(-2,2)+8)%8; var f=root*Math.pow(2,sc[E.mel]/12); tone(f,0.24,E.p.musician==='saz'?'sawtooth':'square',vol*0.7); }
updHooks.push(function(dt){
  if(!started||pl.dead) return;
  evT-=dt;
  for(var i=streetEvents.length-1;i>=0;i--){ var E=streetEvents[i], D=EVENT_DEFS[E.kind], ok=false;
    try{ ok=D.upd(E,dt); }catch(err){ ok=false; console.warn(err); }
    if(ok&&!E.seen){ var m=D.marker?D.marker(E):null, ref=m||E.L||E.v||E.p||E.a||E.m||E.d&&E.d[0]||E; if(ref&&ref.x!==undefined&&dist(ref.x,ref.y,pl.x,pl.y)<340){ E.seen=true; toast('Yakında: '+E.name,2.2); } }
    if(!ok){ try{ D.end(E); }catch(err){} streetEvents.splice(i,1); } }
  if(evT<=0){ evT=rnd(28,55); if(streetEvents.length<2) startStreetEvent(); }
});
function startStreetEvent(kind){
  var h=gameHour();
  if(!kind){ var ks=[],ws=[]; for(var k in EVENT_DEFS){ var D=EVENT_DEFS[k]; if(!D.ok(h)) continue; if(streetEvents.some(function(e){return e.kind===k;})) continue; ks.push(k); ws.push(D.w); }
    if(!ks.length) return null; var tot=ws.reduce(function(a,b){return a+b;},0); ws=ws.map(function(w){return w/tot;}); kind=wpick(ks,ws); }
  var E={kind:kind}; if(!EVENT_DEFS[kind].start(E)) return null; streetEvents.push(E); return E;
}
interactProviders.push(function(){ var best=null; for(var i=0;i<streetEvents.length;i++){ var D=EVENT_DEFS[streetEvents[i].kind]; if(D.act){ var r=D.act(streetEvents[i]); if(r&&(!best||r.pri>best.pri)) best=r; } } return best; });
// ---------- çizim: süsler, işaretler, baloncuklar ----------
worldMidHooks.push(function(vis){
  for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(!v.deco||v.dead||!vis(v.x-50,v.y-50,100,100)) continue;
    ctx.save(); ctx.translate(v.x,v.y); ctx.rotate(v.a);
    if(v.deco==='gelin'){ // kurdele + çiçek
      ctx.strokeStyle='#ff5c8a'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(v.L*0.42,-v.Wd*0.45); ctx.lineTo(v.L*0.05,0); ctx.lineTo(v.L*0.42,v.Wd*0.45); ctx.stroke();
      ctx.fillStyle='#ff5c8a'; ctx.beginPath(); ctx.ellipse(v.L*0.12,-4,4.5,3,0.5,0,TAU); ctx.ellipse(v.L*0.12,4,4.5,3,-0.5,0,TAU); ctx.fill();
      ctx.fillStyle='#fff'; for(var k=0;k<5;k++){ ctx.beginPath(); ctx.arc(v.L*0.3+cos(k*1.26)*3,sin(k*1.26)*3,2.2,0,TAU); ctx.fill(); } ctx.fillStyle='#ffd166'; ctx.beginPath(); ctx.arc(v.L*0.3,0,1.8,0,TAU); ctx.fill();
    } else if(v.deco==='bayrak'){
      var w=sin(time*14+v.id*10)*2; ctx.strokeStyle='#ddd'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(-v.L*0.1,-v.Wd*0.5); ctx.lineTo(-v.L*0.1-10,-v.Wd*0.5-3); ctx.stroke();
      ctx.fillStyle='#e30a17'; ctx.beginPath(); ctx.moveTo(-v.L*0.1-10,-v.Wd*0.5-3); ctx.lineTo(-v.L*0.1-22,-v.Wd*0.5-5+w); ctx.lineTo(-v.L*0.1-22,-v.Wd*0.5+3+w); ctx.lineTo(-v.L*0.1-10,-v.Wd*0.5+3); ctx.fill();
    } else if(v.deco==='secim'){
      ctx.fillStyle='#ffcc00'; ctx.fillRect(-v.L*0.3,-v.Wd*0.5-1,v.L*0.5,4); ctx.fillRect(-v.L*0.3,v.Wd*0.5-3,v.L*0.5,4);
      ctx.fillStyle='#555'; ctx.beginPath(); ctx.moveTo(v.L*0.05,-3); ctx.lineTo(v.L*0.2,-7); ctx.lineTo(v.L*0.2,7); ctx.lineTo(v.L*0.05,3); ctx.fill();
      ctx.fillStyle='#e74c3c'; ctx.font='bold 7px sans-serif'; ctx.textAlign='center'; ctx.save(); ctx.rotate(PI/2); ctx.fillText('BVP',0,v.L*0.2); ctx.restore();
    }
    ctx.restore(); }
  // müzisyen çalgıları
  for(i=0;i<peds.length;i++){ var p=peds[i]; if(!p.musician||p.state==='dead'||!vis(p.x-20,p.y-20,40,40)) continue;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a);
    if(p.musician==='saz'){ ctx.fillStyle='#8b5a2b'; ctx.beginPath(); ctx.ellipse(7,3,5,4,0.3,0,TAU); ctx.fill(); ctx.strokeStyle='#5a3a1a'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(9,4); ctx.lineTo(20,-8); ctx.stroke(); }
    else if(p.musician==='akordeon'){ ctx.fillStyle='#c0392b'; ctx.fillRect(4,-7,6,14); ctx.fillStyle='#fff'; for(var q=0;q<4;q++) ctx.fillRect(5+(q%2)*2,-6+q*3.4,1.5,1.5); }
    else { ctx.fillStyle='#d4a373'; ctx.beginPath(); ctx.arc(9,0,5,0,TAU); ctx.fill(); ctx.fillStyle='#f1e3c8'; ctx.beginPath(); ctx.arc(9,0,3.6,0,TAU); ctx.fill(); }
    ctx.restore(); }
  // çanta
  for(i=0;i<streetEvents.length;i++){ var E=streetEvents[i]; if(E.bag&&vis(E.bag.x-10,E.bag.y-10,20,20)){ ctx.fillStyle='#8e2b2b'; rr(ctx,E.bag.x-5,E.bag.y-4,10,8,2); ctx.fill(); ctx.strokeStyle='#5a1a1a'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(E.bag.x,E.bag.y-4,3,PI,0); ctx.stroke(); } }
});
worldTopHooks.push(function(vis){
  for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.say&&vis(v.x-80,v.y-80,160,160)) bubble(v.x,v.y-28,v.say,'#fff6d6'); }
  for(i=0;i<streetEvents.length;i++){ var E=streetEvents[i], D=EVENT_DEFS[E.kind]; var m=D.marker?D.marker(E):null; if(!m) continue;
    var y=m.y-30+sin(time*6)*3; ctx.fillStyle='#ffcc00'; ctx.strokeStyle='#000'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(m.x,y+8); ctx.lineTo(m.x-7,y-4); ctx.lineTo(m.x+7,y-4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
});
// taraftar zıplaması & sahte polis görünümü drawPed sarmalayıcısı yerine hop'u konuma uygula
// görev oku yerine HUD'da olay işaretçisi (ekran kenarı)
hudHooks.push(function(){
  for(var i=0;i<streetEvents.length;i++){ var E=streetEvents[i], D=EVENT_DEFS[E.kind]; var m=D.marker?D.marker(E):null; if(!m) continue;
    var s=w2s(m.x,m.y); if(s[0]>20&&s[0]<W-20&&s[1]>20&&s[1]<H-20) continue;
    var a=atan2(s[1]-H/2,s[0]-W/2), ex=clamp(W/2+cos(a)*W,30,W-30), ey=clamp(H/2+sin(a)*H,30,H-30);
    ctx.save(); ctx.translate(ex,ey); ctx.rotate(a); ctx.fillStyle='#ffcc00'; ctx.strokeStyle='#000'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(-8,-9); ctx.lineTo(-8,9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
});
// ---------- ambulans: yaralıları kurtarır ----------
var amb=null, ambQueue=[];
eventListeners.push(function(kind,x,y,sev,byPlayer,victim){
  if(kind!=='kill'||!victim||victim.cop||victim.thief) return;
  if(Math.random()<0.75){ victim.keepBody=true; ambQueue.push({p:victim,t:time+rnd(5,9)}); }
});
updHooks.push(function(dt){
  if(!amb&&ambQueue.length&&time>ambQueue[0].t){
    var q=ambQueue.shift(); if(peds.indexOf(q.p)<0||dist(q.p.x,q.p.y,pl.x,pl.y)>1400){ q.p.keepBody=false; return; }
    var vr=viewRadius(), v=spawnTraffic(vr+80,vr+600,VT.ambulans?'ambulans':'dolmus'); if(!v){ ambQueue.unshift(q); q.t=time+2; return; }
    v.siren=true; v.ai.cruise=260; v.goal={x:q.p.x,y:q.p.y,r:160,fn:function(veh){ ambArrive(veh); }}; v.mode='drive'; chooseNext(v);
    amb={v:v,p:q.p,phase:'drive',t:0,medics:[]};
  }
  if(!amb) return;
  var A=amb, v=A.v; A.t+=dt;
  if(v.dead||vehicles.indexOf(v)<0||pl.veh===v||A.t>70){ if(A.p) A.p.keepBody=false; A.medics.forEach(function(m){ evRelease(m); }); amb=null; return; }
  if(A.phase==='drive'){ v.goal.x=A.p.x; v.goal.y=A.p.y; if(v.blocked>0.5){ v.hornT=0.2; } }
  else if(A.phase==='medic'){
    var allAt=true; A.medics.forEach(function(m){ if(!alive(m)) return; var d=dist(m.x,m.y,A.p.x,A.p.y); if(d>16){ allAt=false; var a=atan2(A.p.y-m.y,A.p.x-m.x); m.a=a; m.ph+=dt*9; pedMoveFree(m,cos(a)*90*dt,sin(a)*90*dt); } else m.a=atan2(A.p.y-m.y,A.p.x-m.x); });
    if(allAt){ A.cpr=(A.cpr||0)+dt; if(A.cpr>0.3&&!A.said){ A.said=true; say(A.medics[0],pick(['Nabız var! Nabız var!','Kalp masajı! Bir, iki, üç...','Dayan kardeşim, dayan!']),2.6); }
      if(A.cpr>4){ var p=A.p; if(peds.indexOf(p)>=0&&p.state==='dead'&&Math.random()<0.45){ var ix=peds.indexOf(p); peds.splice(ix,1); say(A.medics[0],'Sedyeye alalım, hastaneye yetiştiriyoruz!',3); } else if(peds.indexOf(p)>=0&&p.state==='dead'){ p.state='walk'; p.hp=20; p.die=0; p.keepBody=false; p.path=null; p.fear=0; say(p,pick(['Ah... başım dönüyor.','Annemi arayın lütfen...','Ne oldu bana?','Sağ olun, sağ olun...']),3.5); repChange(districtAt(p.x,p.y),1); }
        A.phase='back'; } }
  } else if(A.phase==='back'){
    var done=true; A.medics.forEach(function(m){ if(!alive(m)) return; var d=dist(m.x,m.y,v.x,v.y); if(d>20){ done=false; var a=atan2(v.y-m.y,v.x-m.x); m.a=a; m.ph+=dt*9; pedMoveFree(m,cos(a)*90*dt,sin(a)*90*dt); } });
    if(done||A.t>60){ A.medics.forEach(function(m){ var i=peds.indexOf(m); if(i>=0) peds.splice(i,1); }); v.goal=null; reAttachAI(v); v.ai.cruise=200; v.siren=false; amb=null; }
  }
});
function ambArrive(v){ var A=amb; if(!A||A.v!==v) return; A.phase='medic';
  for(var k=0;k<2;k++){ var m=evPed(v.x+cos(v.a+PI/2)*(k?-18:18),v.y+sin(v.a+PI/2)*(k?-18:18),{col:'#f4f4f4',pants:'#c0392b',style:'short',male:k===0,medic:true}); if(!pedWalkable(m.x,m.y)&&tsolid(floor(m.x/T),floor(m.y/T))){ m.x=v.x; m.y=v.y; } A.medics.push(m); } }
// ---------- test API ----------
window.__ysEv={start:startStreetEvent,list:function(){ return streetEvents; },defs:EVENT_DEFS,rage:startRage};

