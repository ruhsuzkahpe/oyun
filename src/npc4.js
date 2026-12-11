/* npc4.js — Mahalleli: kalıcı sakinler (ev, iş, rutin), hafıza, ilişki, dedikodu, aile/arkadaş bağları,
   küçük hayat olayları ve "tanışma kartı". Mevcut kancalarla çalışır (pickDest/hurtPed/lookChanged/startConvo sarmalanır).
   Kayıt: localStorage 'yeditepe_npc_v1'. Dışa açık: window.npcRes, npcFriendsTab, npcPhoneOffers, npcDbg. */
(function(){
'use strict';
var NK='yeditepe_npc_v1', PER_D=44, MAXMAT=14;
var DISTS=['Eski Çarşı','Merkez Mahallesi','Değirmenbahçe','Yeşiltepe','Çınaraltı','Eski Liman','Sahil Mahallesi','Sanayi','Yenişehir'];
var SURN=['Yılmaz','Kaya','Demir','Şahin','Çelik','Yıldız','Aydın','Öztürk','Arslan','Doğan','Kılıç','Aslan','Çetin','Kara','Koç','Kurt','Özdemir','Polat','Tekin','Güneş','Ateş','Bulut','Keskin','Uçar','Erdem','Sarı','Akın','Turan'];
var KIDM=['Emir','Yusuf','Ege','Mert','Kerem','Arda','Alp','Çınar'], KIDF=['Zeynep','Elif','Defne','Asya','Nehir','Ada','Ela','Duru'];
var JOB={ // ad, genel iş (sokak.js uyumu), saatler
  ogretmen:['Öğretmen','memur',8,16], hemsire:['Hemşire','memur',7,17], memur:['Memur','memur',9,17], sofor:['Dolmuşçu','isci',7,19], usta:['İnşaat ustası','isci',7,17],
  garson:['Garson','isci',11,22], kasiyer:['Kasiyer','isci',9,18], kurye:['Kurye','isci',11,21], evden:['Evden çalışıyor','evden',10,15], emekli:['Emekli','emekli',9,12],
  ogrenci:['Üniversite öğrencisi','ogrenci',10,15], okul:['İlkokul öğrencisi','ogrenci',8,15], esnaf:['Esnaf','esnaf',8,20], balikci:['Balıkçı','isci',5,12], berber:['Berber','esnaf',9,20]};
var PERSN={korkak:'Ürkek',sinirli:'Sinirli',merakli:'Meraklı',sakin:'Sakin',geveze:'Geveze',vatandas:'Kuralcı'};
var RES=[], RBY={}, MAT=[], NS=null, dirty=false, inited=false;
function blank(){ return {r:{},rum:[],ev:[],err:[],debt:[],gone:{},gen:{},ov:{},stats:{},day:0,desc:null,rid:1}; }
NS=blank();
// ---------- kimlik üretimi (deterministik) ----------
function rng(seed){ return mulberry(seed); }
function rp(r,a){ return a[floor(r()*a.length)]; }
function shopTitle(n){ var m=/^(Simit|Berber|Bakkal|Kuaför|Çiçekçi|Kuruyemişçi|Dönerci|Tatlıcı|Lokanta|Eczane|Manav|Pastane|Kırtasiye|Market|Kitabevi|Kahve|Pide|Börek|Balık|Hamam|Otel|Banka|Gıda)/i.exec(n.replace(/^[^ ]+ (?=(Eczanesi|Manav|Pastanesi|Kırtasiye|Börek|Market|Kitabevi|Balık))/,''));
  if(/Eczane/.test(n)) return 'Eczacı'; if(/Manav/.test(n)) return 'Manav'; if(/Pastane/.test(n)) return 'Pastacı'; if(/Kırtasiye/.test(n)) return 'Kırtasiyeci'; if(/Börek/.test(n)) return 'Börekçi'; if(/Market|Gıda/.test(n)) return 'Marketçi';
  if(/Kitabevi/.test(n)) return 'Kitapçı'; if(/Balık/.test(n)) return 'Balıkçı'; if(/Kebap|Döner/.test(n)) return 'Kebapçı'; if(/Berber/.test(n)) return 'Berber'; if(/Kuaför/.test(n)) return 'Kuaför'; if(/Bakkal/.test(n)) return 'Bakkal';
  if(/Simit/.test(n)) return 'Simitçi'; if(/Çay|Kahve/.test(n)) return 'Kahveci'; if(/Lokanta|Pide/.test(n)) return 'Aşçı'; if(/Çiçek/.test(n)) return 'Çiçekçi'; if(/Kuruyemiş/.test(n)) return 'Kuruyemişçi'; if(/Tatlı/.test(n)) return 'Tatlıcı'; return 'Esnaf'; }
// Türkçe ek: ek(w,'gen'|'acc'|'dat'|'loc'|'abl') → "Emine'nin", "Mahallesi'nde", "Murat'ın"
function ek(w,t){ var lw=w.toLocaleLowerCase('tr'), m=lw.match(/[aeıioöuü](?=[^aeıioöuü]*$)/), v=m?m[0]:'e', back='aıou'.indexOf(v)>=0&&!/(kemal|celal|saat|alkol|rol)$/.test(lw), last=lw.slice(-1), vw='aeıioöuü'.indexOf(last)>=0, poss=/(s[ıiuü]|altı|pazarı|eczanesi)$/.test(lw), hard='fstkçşhp'.indexOf(last)>=0;
  var i4={a:'ı',ı:'ı',o:'u',u:'u',e:'i',i:'i',ö:'ü',ü:'ü'}[v], a2=back?'a':'e', buf=poss?'n':'';
  if(t==='gen') return w+"'"+(vw?'n':'')+i4+'n'; if(t==='acc') return w+"'"+(vw?(poss?'n':'y'):'')+i4; if(t==='dat') return w+"'"+(vw?(poss?'n':'y'):'')+a2;
  if(t==='loc') return w+"'"+(poss?'n':'')+(hard&&!poss?'t':'d')+a2; if(t==='locki') return ek(w,'loc')+'ki'; return w; }
var SP={};
function spots(){ SP={};
  DISTS.forEach(function(d){ SP[d]={home:[],shop:[],work:[],fun:[]}; });
  buildings.forEach(function(b){ var f=frontOf(b), d=districtAt(f.x,f.y); if(!SP[d]) return; var sk=/^(hospital|police|mosque|bazaar|stadium|containers|fountain)$/.test(b.kind); if(b.kind==='fountain'||b.kind==='stadium') return;
    if(b.name&&!sk&&!/Apt/.test(b.name)) SP[d].shop.push({x:f.x,y:f.y,n:b.name}); else if(!sk&&(!b.name||/Apt/.test(b.name))) SP[d].home.push({x:f.x,y:f.y}); else SP[d].work.push({x:f.x,y:f.y,n:b.name}); });
  ['cay','park','sahil','meydan','mosque','pier','bazaar'].forEach(function(k){ (POI[k]||[]).forEach(function(p){ var d=districtAt(p.x,p.y); if(SP[d]) SP[d].fun.push({x:p.x,y:p.y,k:k==='mosque'||k==='bazaar'||k==='pier'?k==='pier'?'sahil':'park':k,sit:!!(p.table||p.bench)}); }); });
  DISTS.forEach(function(d){ var S=SP[d]; if(!S.home.length) S.home=S.shop.slice(); if(!S.work.length) S.work=S.shop.slice(); if(!S.fun.length) S.fun=S.home.slice(0,6).map(function(h){ return {x:h.x,y:h.y,k:'park'}; }); }); }
function mkPerson(r,d,id,o){ var male=o.male!==undefined?o.male:r()<0.5, age=o.age||rp(r,['genc','orta','orta','orta','yasli']);
  var R={id:id,d:d,male:male,age:age,kid:!!o.kid,fam:o.fam,ties:[],sur:o.sur};
  R.first=o.kid?(male?rp(r,KIDM):rp(r,KIDF)):(male?rp(r,NAMES_M):rp(r,NAMES_F)); R.full=R.first+' '+R.sur;
  R.yas=o.kid?6+floor(r()*6):age==='genc'?19+floor(r()*9):age==='orta'?29+floor(r()*28):62+floor(r()*20);
  R.pers=o.kid?'merakli':wpick(PERS,PERS_W); var S=SP[d];
  var jk=o.kid?'okul':age==='yasli'?(r()<0.85?'emekli':'esnaf'):age==='genc'?rp(r,['ogrenci','ogrenci','garson','kasiyer','kurye']):rp(r,['esnaf','esnaf','esnaf','ogretmen','hemsire','memur','sofor','usta','evden','berber']);
  if(d==='Eski Liman'&&!o.kid&&age!=='genc'&&r()<0.3) jk='balikci';
  R.jk=jk; var J=JOB[jk]; R.job=J[0]; R.gjob=J[1]; R.ws=J[2]+floor(r()*2)*0.5; R.we=J[3]+floor(r()*2)*0.5; R.wake=jk==='balikci'?4.5:6+r()*2; R.sleep=R.age==='yasli'?21.5+r():22.5+r()*1.5;
  if(jk==='esnaf'||jk==='berber'){ var bs=S.shop.filter(function(x){ return /Berber|Kuaför/.test(x.n); }); if(jk==='berber'&&!bs.length) jk='esnaf'; var pool=jk==='berber'?bs:S.shop, sh=pool.length?pool[floor(r()*pool.length)]:null; if(sh){ R.work={x:sh.x,y:sh.y}; R.shop=sh.n; R.jk=jk; R.job=jk==='berber'?(/Kuaför/.test(sh.n)?'Kuaför':'Berber'):shopTitle(sh.n); R.job2=sh.n; } }
  if(!R.work){ var w=jk==='hemsire'?{x:HOSPXY.x,y:HOSPXY.y}:jk==='balikci'?(POI.pier.length?POI.pier[floor(r()*POI.pier.length)]:S.work[0]):S.work[floor(r()*S.work.length)]||S.home[0]; R.work={x:w.x,y:w.y}; }
  var fn=S.fun[floor(r()*S.fun.length)]; R.fun={x:fn.x,y:fn.y,k:fn.k,sit:fn.sit};
  R.col=rp(r,SHIRT); R.skin=rp(r,SKIN); R.hair=age==='yasli'?(r()<0.7?'#d9d9d9':'#9a9a9a'):rp(r,HAIRC); R.pants=rp(r,PANTS); R.width=0.92+r()*0.3;
  if(male) R.style=age==='yasli'&&r()<0.5?'kasket':rp(r,['short','short','bald','cap','long']); else { R.style=rp(r,['long','bun','scarf','short','long']); if(R.style==='scarf') R.scarf=rp(r,['#8e44ad','#c0392b','#16a085','#d35400','#2c3e50','#e8b4c8']); }
  if(o.kid) R.style=male?'short':'long'; if(age==='yasli'&&r()<0.3) R.acc='cane';
  var ad=age==='yasli'?(male?' Amca':' Teyze'):age==='orta'?(male?' Abi':' Abla'):'';
  R.nick=o.kid?R.first:jk==='usta'?R.first+' Usta':jk==='garson'||jk==='kurye'||jk==='kasiyer'?R.first+ad:(R.jk==='emekli'?R.first+ad:(R.job==='Öğretmen'?'Öğretmen '+R.first+(male?' Bey':' Hanım'):(R.job==='Esnaf'||R.job==='Evden çalışıyor'||R.job==='Kasiyer'||R.job==='Memur'||R.job==='Üniversite öğrencisi'?R.first+ad:R.job+' '+R.first)));
  return R; }
function genRes(){ RES=[]; RBY={}; spots(); var r=rng(9081726), id=0;
  DISTS.forEach(function(d,di){ var S=SP[d], n=0, hh=0;
    while(n<PER_D){ var h=S.home[floor(r()*S.home.length)], sur=rp(r,SURN), t=r(), fam='f'+di+'_'+(hh++), mem=[];
      var hj={x:h.x+(r()-0.5)*14,y:h.y};
      if(t<0.3){ mem.push(mkPerson(r,d,id++,{sur:sur,fam:fam})); }
      else if(t<0.58){ var a=mkPerson(r,d,id++,{sur:sur,fam:fam,male:true,age:r()<0.75?'orta':'yasli'}), b=mkPerson(r,d,id++,{sur:sur,fam:fam,male:false,age:a.age}); a.sp=b.id; b.sp=a.id; mem.push(a,b); }
      else if(t<0.9){ var p1=mkPerson(r,d,id++,{sur:sur,fam:fam,male:true,age:'orta'}), p2=mkPerson(r,d,id++,{sur:sur,fam:fam,male:false,age:'orta'}); p1.sp=p2.id; p2.sp=p1.id; mem.push(p1,p2); var nk=1+(r()<0.4?1:0); for(var k=0;k<nk;k++){ var c=mkPerson(r,d,id++,{sur:sur,fam:fam,kid:true}); c.par=[p1.id,p2.id]; mem.push(c); } }
      else { var g=mkPerson(r,d,id++,{sur:sur,fam:fam,age:'yasli'}); mem.push(g); }
      mem.forEach(function(R){ R.home={x:hj.x,y:hj.y}; RES.push(R); RBY[R.id]=R; n++; });
      mem.forEach(function(R){ mem.forEach(function(Q){ if(Q!==R) R.ties.push({id:Q.id,k:Q.id===R.sp?'eş':R.kid&&!Q.kid?(Q.male?'babası':'annesi'):!R.kid&&Q.kid?(Q.male?'oğlu':'kızı'):'akraba'}); }); });
    }
    // arkadaş grupları (aynı akşam mekânı)
    var ad=RES.filter(function(R){ return R.d===d&&!R.kid; });
    for(var g2=0;g2<6;g2++){ var grp=[]; for(var k2=0;k2<3;k2++){ var q=ad[floor(r()*ad.length)]; if(grp.indexOf(q)<0) grp.push(q); } var fs=grp[0].fun; grp.forEach(function(R){ R.fun=fs; grp.forEach(function(Q){ if(Q!==R&&!R.ties.some(function(t){ return t.id===Q.id; })) R.ties.push({id:Q.id,k:'arkadaşı'}); }); }); }
  });
  RES.forEach(applyOv); }
function applyOv(R){ var o=NS.ov[R.id]; if(o){ if(o.home) R.home={x:o.home[0],y:o.home[1]}; if(o.d) R.dmoved=o.d; if(o.shop) R.newShop=o.shop; }
  var g=NS.gen[R.id]; if(g&&!R._g){ R._g=g; var r=rng(5150+R.id*31+g*977), Q=mkPerson(r,R.d,R.id,{sur:rp(r,SURN),fam:'n'+R.id+'_'+g}); for(var k in Q) if(k!=='home') R[k]=Q[k]; R.ties=[]; R.sp=null; R.par=null; R.fam='n'+R.id+'_'+g; R.newcomer=true; } }
// ---------- durum (kayıtlı) ----------
function st(R){ return NS.r[R.id]||(NS.r[R.id]={f:0,met:0,mem:[]}); }
function fOf(R){ var s=NS.r[R.id]; return s?s.f:0; }
function gone(R){ return NS.gone[R.id]!==undefined&&!(NS.gen[R.id]>(NS.goneGen&&NS.goneGen[R.id]||0)); }
function relLbl(f){ return f>=75?'Can dostu':f>=45?'Dost':f>=15?'Ahbap':f>-15?'Tanıdık':f>-50?'Küs':'Düşman'; }
function relCol(f){ return f>=45?'#2ecc71':f>=15?'#9be7a4':f>-15?'#dfe6e9':f>-50?'#f6b26b':'#e74c3c'; }
var MEMT={hit:['Ona vurdun',-25],carhit:['Ona arabayla çarptın',-30],robbed:['Dükkânını soydun',-45],saw_shot:['Yanında silah sıktığını gördü',-8],saw_kill:['Birini öldürdüğünü gördü',-20],saw_hurt:['Birini dövdüğünü gördü',-5],
  reckless:['Yanından makas atarak geçtin',-3],killed_tie:['Yakınını öldürdün',-80],hurt_tie:['Yakınını hırpaladın',-20],help_thief:['Kapkaççıyı yakaladığını gördü',10],tip:['Ona bahşiş verdin',6],chat:['Sohbet ettiniz',2],
  tea:['Birlikte çay içtiniz',4],tavla:['Tavla attınız',3],ride:['Onu arabayla gezdirdin',5],loan_paid:['Borcunu zamanında ödedin',8],loan_late:['Borcunu geciktirdin',-20],wedding:['Düğününe geldin',20],hosp:['Hastanede ziyaretine geldin',18],
  moving:['Taşınırken yardım ettin',14],opening:['Dükkân açılışına geldin',8],baby:['Bebeği için hediye getirdin',12],saved:['Ona saldıranı durdurdun',15],hidden:['Polisten saklanmana yardım etti',-6],fought:['Senin için kavgaya girdi',4],
  ambush_lost:['Hesaplaştınız, ödeştiniz',20],noshow:['Davetine gelmedin',-6],greet:['Selamını aldı',1]};
function remember(R,k,extra){ var s=st(R), M=MEMT[k]; if(!M) return; var dd=dayCount; if(k==='chat'||k==='greet'){ if(s['d_'+k]===dd) return; s['d_'+k]=dd; }
  if(k==='tip'){ s.tipN=s.tipD===dd?(s.tipN||0)+1:1; s.tipD=dd; if(s.tipN>2) return; }
  var dv=M[1]; if(dv<0&&s.f>60) dv*=0.6; s.f=clamp(s.f+dv,-100,100); if(k!=='greet'&&k!=='chat'||!s.mem.length||s.mem[0][0]!==k) s.mem.unshift([k,dd]); if(s.mem.length>6) s.mem.length=6; s.met=s.met||(dv>0?1:s.met); dirty=true;
  if(R.ped&&(dv<=-20)){ R.ped.mood=-1; } }
function whenTxt(d){ var n=dayCount-d; return n<=0?'bugün':n===1?'dün':n+' gün önce'; }
// ---------- rutin ----------
function slot(R){ var h=gameHour(), wd=(dayCount%7)<5; if(gone(R)) return {k:'gone'};
  if(R.hosp&&R.hosp>=dayCount) return {k:'hosp'};
  if(h<R.wake||h>=R.sleep) return {k:'home',x:R.home.x,y:R.home.y};
  if((wd||R.jk==='esnaf'||R.jk==='berber'||R.jk==='garson'||R.jk==='sofor'||R.jk==='balikci')&&h>=R.ws&&h<R.we&&R.jk!=='emekli') return {k:R.jk==='esnaf'||R.jk==='berber'?'shopfront':'work',x:R.work.x,y:R.work.y};
  if(R.kid){ var par=R.par&&RBY[R.par[1]]; var hb=hash2(R.id,dayCount*24+floor(h)); return hb<0.5?{k:'park',x:R.fun.x,y:R.fun.y}:{k:'home',x:R.home.x,y:R.home.y}; }
  var hv=hash2(R.id*7+3,dayCount*24+floor(h/2)); if(h>=17&&h<21||R.jk==='emekli'||hv<0.55) return {k:R.fun.k||'park',x:R.fun.x,y:R.fun.y,sit:R.fun.sit}; return {k:'home',x:R.home.x,y:R.home.y}; }
function jit(R,s){ var a=hash2(R.id,3)*TAU, m=s.k==='shopfront'?8:s.sit?0:18; return {x:s.x+cos(a)*m,y:s.y+sin(a)*m*0.5}; }
// ---------- sahneye çıkar / kaldır ----------
function materialize(R,s,walkIn){ var q=jit(R,s), x=q.x, y=q.y;
  if(walkIn){ var w=randomSidewalkPoint(q.x,q.y,180,320); x=w.x; y=w.y; }
  var n0=peds.length, p=makePed(x,y,false); if(peds.length===n0) peds.push(p);
  p.res=R; p.keep=true; p.name=R.full; p.male=R.male; p.age=R.kid?'genc':R.age; p.kid=R.kid; p.job=R.gjob; p.pers=R.pers; p.col=R.col; p.skin=R.skin; p.hair=R.hair; p.pants=R.pants; p.width=R.width; p.style=R.style; p.scarf=R.scarf; p.acc=R.acc||null; p.id=(R.id*0.6180339)%1; p.sp=R.kid?52:R.age==='yasli'?30:40;
  R.ped=p; R.sk=s.k; MAT.push(R);
  if(walkIn){ p.state='walk'; p.dest={x:q.x,y:q.y}; p.destKind=kindOf(s); p.path=buildPath(p.x,p.y,q.x,q.y); p.pi=0; }
  else { p.state='act'; p.actT=rnd(25,60); p.path=null; p.dest={x:q.x,y:q.y}; p.destKind=kindOf(s); if(s.k==='cay'){ p.tea=true; p.sit=!!s.sit||Math.random()<0.5; } else if(s.sit) p.sit=true; if(s.k==='shopfront') p.a=PI/2; }
  return p; }
function kindOf(s){ return s.k==='shopfront'?'stand':s.k==='work'?'work':s.k==='home'?'home':s.k==='cay'?'cay':s.k==='sahil'?'sahil':'park'; }
function dematerialize(R){ var p=R.ped; R.ped=null; var i=MAT.indexOf(R); if(i>=0) MAT.splice(i,1); if(!p) return; p.res=null; p.keep=false; var j=peds.indexOf(p); if(j>=0&&p.state!=='dead') peds.splice(j,1); }
var matT=0;
function matTick(dt){ matT-=dt; if(matT>0) return; matT=0.5; var vr=viewRadius(), R0=vr+260, R1=vr+700;
  for(var i=MAT.length-1;i>=0;i--){ var R=MAT[i], p=R.ped;
    if(!p||peds.indexOf(p)<0){ R.ped=null; MAT.splice(i,1); continue; }
    if(p.state==='dead'){ onDeath(R,p); R.ped=null; MAT.splice(i,1); continue; }
    var d=dist(p.x,p.y,pl.x,pl.y); if(d>R1&&!p.ally&&!p.amb&&!p.hang) { dematerialize(R); continue; }
    if(p.state==='inside'&&d>R0&&!p.hang){ dematerialize(R); continue; }
    var s=slot(R); if(s.k!==R.sk){ R.sk=s.k; if(s.k==='gone'||s.k==='hosp'){ dematerialize(R); continue; } if(!p.ally&&!p.hang&&(p.state==='act'||p.state==='inside'||p.state==='walk')){ p.state='walk'; p.sit=false; p.tea=false; p.path=null; } } }
  if(MAT.length>=MAXMAT) return;
  var cand=[]; for(var k=0;k<RES.length;k++){ var Q=RES[k]; if(Q.ped) continue; var s2=slot(Q); if(s2.k==='home'||s2.k==='gone'||s2.k==='hosp') continue; var d2=dist(s2.x,s2.y,pl.x,pl.y); if(d2<R0&&!onScreen(s2.x,s2.y,50)) cand.push([d2,Q,s2]); }
  cand.sort(function(a,b){ return a[0]-b[0]; });
  for(var c=0;c<cand.length&&MAT.length<MAXMAT;c++) materialize(cand[c][1],cand[c][2],false); }
// pickDest: sakinler rutine göre gider
var _pickDest=null;
function resPick(p){ var R=p.res, s=slot(R); if(s.k==='gone'||s.k==='hosp'){ p.dest=null; p.path=[[p.x+20,p.y]]; p.pi=0; return; }
  var q=jit(R,s); if(p.kidOf&&p.kidOf.ped&&p.kidOf.ped.state!=='inside'){ q={x:p.kidOf.ped.x+10,y:p.kidOf.ped.y+8}; }
  if(dist(p.x,p.y,q.x,q.y)<26){ p.state='act'; p.actT=rnd(20,45); p.path=null; p.dest=q; if(s.k==='home'){ p.state='inside'; p.actT=rnd(40,120); } else if(s.k==='cay'){ p.tea=true; p.sit=!!s.sit||Math.random()<0.5; } else if(s.sit) p.sit=true; if(s.k==='shopfront') p.a=PI/2; return; }
  p.dest=q; p.destKind=kindOf(s); p.path=buildPath(p.x,p.y,q.x,q.y); p.pi=0; }
// ---------- ölüm, yaralanma, tanık ----------
var lastHitBy={};
function tiesOf(R){ return R.ties.map(function(t){ return [RBY[t.id],t.k]; }).filter(function(x){ return x[0]&&!gone(x[0]); }); }
function onDeath(R,p){ if(gone(R)) return; NS.gone[R.id]=dayCount; (NS.goneGen||(NS.goneGen={}))[R.id]=NS.gen[R.id]||0; var byP=p._byPl; dirty=true;
  tiesOf(R).forEach(function(x){ var Q=x[0]; if(byP) remember(Q,'killed_tie'); var s=st(Q); s.grief=dayCount; s.griefOf=R.first;
    if(Q.ped&&Q.ped.state!=='dead'&&dist(Q.ped.x,Q.ped.y,p.x,p.y)<500){ var qp=Q.ped; qp.state='talk'; qp.talkT=4; qp.a=atan2(p.y-qp.y,p.x-qp.x); say(qp,(x[1]==='eş'?R.first+'! ':'')+pick([R.first+'! Hayır!','Ambulans! Biri ambulans çağırsın!','Ne yaptın sen?!']),3.5);
      if(byP&&qp.pers==='sinirli'&&!qp.kid){ qp.state='fight'; qp.actT=16; } else if(byP){ setTimeout(function(){ if(qp.state!=='dead'){ qp.state='call'; qp.actT=4; } },1600); } } });
  if(byP){ rumor('kill',districtAt(p.x,p.y),ek(R.full,'acc')+' öldürmüş',false,witnessesAt(p.x,p.y,320)); NS.stats.kill=(NS.stats.kill||0)+1; }
  if(window.civilPost&&Math.random()<0.7) civilPost('@'+R.d.split(' ')[0].toLowerCase()+'_haber',R.d+': '+R.yas+' yaşındaki '+R.full+' hayatını kaybetti. Komşuları: "Herkese selam veren biriydi."',{likes:rndi(40,200)}); }
function witnessesAt(x,y,r){ var w=[]; for(var i=0;i<MAT.length;i++){ var p=MAT[i].ped; if(p&&p.state!=='dead'&&p.state!=='inside'&&dist(p.x,p.y,x,y)<r) w.push(MAT[i]); }
  for(var k=0;k<RES.length;k++){ var R=RES[k]; if(R.ped||w.length>12) continue; var s=slot(R); if(s.k!=='home'&&s.x!==undefined&&dist(s.x,s.y,x,y)<r*0.8) w.push(R); } return w; }
function wrapHurt(){ var oH=window.hurtPed; window.hurtPed=function(p,dmg,sx,sy,byPlayer){ var R=p&&p.res, alive=p&&p.state!=='dead';
    if(R&&alive&&byPlayer){ p._byPl=true; var k=(pl.veh&&dist(pl.veh.x,pl.veh.y,p.x,p.y)<70)?'carhit':'hit'; if(!lastHitBy[R.id]||lastHitBy[R.id]<time-15){ lastHitBy[R.id]=time; remember(R,k); NS.stats.hit=(NS.stats.hit||0)+1;
      tiesOf(R).forEach(function(x){ remember(x[0],'hurt_tie'); var q=x[0].ped; if(q&&q.state!=='dead'&&!q.kid&&dist(q.x,q.y,p.x,p.y)<350){ say(q,pick([ek(R.first,'dat')+' dokunma!','Ne yapıyorsun?! O benim '+(x[1]==='eş'?'eşim':x[1]==='arkadaşı'?'arkadaşım':'ailem')+'!']),3); if(q.pers==='sinirli'||q.pers==='geveze'&&x[1]==='eş'){ q.state='fight'; q.actT=12; } else { q.state='call'; q.actT=4.5; } } });
      if(p.kid){ for(var i=0;i<peds.length;i++){ var w=peds[i]; if(w!==p&&!w.cop&&w.state!=='dead'&&dist(w.x,w.y,p.x,p.y)<220){ w.state='call'; w.actT=3.5; say(w,'Çocuğa mı vuruyorsun?! Polis!',3); break; } } crime(1.2); } } }
    var r=oH.apply(this,arguments); if(R&&alive&&p.state==='dead'){ if(byPlayer) p._byPl=true; onDeath(R,p); } return r; }; }
// ---------- dedikodu ----------
var KINDTXT={shot:'silah sıkmış',kill:'birini vurmuş',hurt:'birini dövmüş',jack:'birinin arabasını almış',crash:'kaza yapmış',boom:'bir arabayı patlatmış'};
function rumor(k,d,txt,good,knowers){ var now=dayCount*1440+clockMin; for(var i=0;i<NS.rum.length;i++){ var o=NS.rum[i]; if(o.k===k&&o.d===d&&now-o.t<240){ knowers.forEach(function(R){ if(o.kn.indexOf(R.id)<0) o.kn.push(R.id); }); return o; } }
  var R={id:NS.rid++,k:k,d:d,t:now,txt:txt,good:good,kn:knowers.map(function(R){ return R.id; }),rep:0}; NS.rum.unshift(R); if(NS.rum.length>8) NS.rum.length=8; dirty=true; return R; }
function knows(R,ru){ return ru.kn.indexOf(R.id)>=0; }
function tell(A,B,ru){ if(knows(B,ru)||gone(B)) return false; ru.kn.push(B.id); if(ru.anon){ dirty=true; return true; } var s=st(B); var fr=s.f>50;
  if(ru.good) s.f=clamp(s.f+2,-100,100); else s.f=clamp(s.f-(fr?1:3),-100,100);
  if(abs(ru.rep)<3){ var dv=ru.good?0.25:-0.25; ru.rep+=dv; repChange(B.d,dv); } dirty=true; return true; }
var gosT=0, gosVis=[];
function gossipTick(dt){ gosT-=dt; if(gosT>0) return; gosT=2.5; var now=dayCount*1440+clockMin;
  NS.rum=NS.rum.filter(function(r){ return now-r.t<1440*4; });
  NS.rum.forEach(function(ru){ var kn=ru.kn; if(!kn.length||kn.length>140) return;
    for(var n=0;n<2;n++){ var A=RBY[kn[floor(Math.random()*kn.length)]]; if(!A||gone(A)) continue; var B=null;
      if(Math.random()<0.5&&A.ties.length){ B=RBY[pick(A.ties).id]; } else { var sa=slot(A); for(var t=0;t<6&&!B;t++){ var Q=RES[floor(Math.random()*RES.length)]; if(Q===A) continue; var sq2=slot(Q); if(Q.d===A.d&&sq2.k!=='home'&&sa.k!=='home'&&dist(sq2.x||0,sq2.y||0,sa.x||0,sa.y||0)<400||Q.d===A.d&&Math.random()<0.15) B=Q; } }
      if(!B) continue; if(A.ped&&B.ped&&dist(A.ped.x,A.ped.y,B.ped.x,B.ped.y)<160&&A.ped.state!=='inside'&&B.ped.state!=='inside') gossipScene(A,B,ru); else tell(A,B,ru); } }); }
var GOS_ANON=['Duydun mu? {t}.','Bak aramızda kalsın: {t}.','{dl} herkes aynı şeyi konuşuyor: {t}.'];
var GOS_A=['Duydun mu? Bizim yeni çocuk {t}.','Bak sana bir şey söyleyeceğim ama aramızda: {t}.','{dl} biri {t}, herkes onu konuşuyor.'], GOS_B_BAD=['Yok artık!','Ben zaten baştan beri söylüyordum.','Allah korusun. Kapıyı kilitleyeyim bari.'], GOS_B_GOOD=['Helal olsun, aferin.','Bak işte, gençlerden de umut var.','Annesi kim acaba, gidip tebrik edelim.'];
function gossipScene(A,B,ru){ var a=A.ped,b=B.ped; if(a.state==='talk'||b.state==='talk'||a.say||b.say) { tell(A,B,ru); return; }
  if(dist(a.x,a.y,b.x,b.y)>60){ b.dest={x:a.x+16,y:a.y}; b.path=buildPath(b.x,b.y,a.x+16,a.y); b.pi=0; b.state='walk'; tell(A,B,ru); return; }
  [a,b].forEach(function(p){ p.prevState=p.state==='act'?'walk':p.state; p.state='talk'; p.talkT=5.5; }); a.a=atan2(b.y-a.y,b.x-a.x); b.a=a.a+PI;
  say(a,pick(ru.anon?GOS_ANON:GOS_A).replace('{t}',ru.txt).replace('{dl}',ek(ru.d,'loc')),2.6); setTimeout(function(){ if(b.state!=='dead') say(b,pick(ru.good?GOS_B_GOOD:GOS_B_BAD),2.4); },2600);
  gosVis.push({a:a,b:b,t:5,good:ru.good}); tell(A,B,ru); }
// ---------- oyuncunun lakabı ----------
function pNick(){ var s=NS.stats; if((s.kill||0)>=3||(s.rob||0)>=2) return 'Belalı'; if((s.thief||0)>=2) return 'Mahallenin Bekçisi'; if((s.reck||0)>=10) return 'Hız Delisi'; if((s.tip||0)>=6) return 'Eli Açık'; if(window.story&&story.done) return 'Gazetedeki Çocuk'; if((window.fame||0)>8) return 'Cıvıl Ünlüsü'; return null; }
// ---------- selamlaşma / tepkiler ----------
var SHIRTN={}; function shirtName(c){ if(window.SHIRTS) for(var i=0;i<SHIRTS.length;i++) if(SHIRTS[i][0]===c) return SHIRTS[i][1].toLocaleLowerCase('tr'); return 'renkli'; }
function greetLine(R,p){ var s=st(R), f=s.f, nk=pNick(), nm=nk&&f>10?nk:(f>40?'kardeşim':null), h=gameHour(); if(window.krOutfitLine&&!pl.veh&&f>-20&&Math.random()<0.18){ var ol=krOutfitLine(); if(ol) return ol; }
  if(s.grief&&dayCount-s.grief<3) return pick(['Kusura bakma, bugün konuşacak halim yok.',s.griefOf+' gitti... Hâlâ inanamıyorum.']);
  if(f<=-50) return pick(['Sen yine mi buradasın?','Unuttum mu sandın? Unutmadım.','Yolumdan çekil.']);
  if(f<=-15) return pick(['Hmph.','(Başını çevirdi.)','Senin yüzünden hâlâ belim ağrıyor.']);
  if(pl.veh){ var t=pl.veh.type; if(t==='polis') return 'Polis arabasında ne işin var senin?!'; if(f>15&&t==='spor') return 'Bu araba senin mi? Vergisi ne kadar, söyle de içim yansın.'; if(f>15&&t==='taksi') return 'Taksiciliğe mi başladın? Beni de Merkez\'e bırakırsın bir ara.'; return null; }
  if(s.met&&s.lo&&s.lo!==plLook.shirt&&f>-15){ s.lo=plLook.shirt; return R.pers==='sinirli'?'Bu '+shirtName(plLook.shirt)+' sana gitmemiş, söyleyeyim.':'Aa, '+shirtName(plLook.shirt)+' mi aldın? Yakışmış.'; }
  s.lo=plLook.shirt;
  var ru=NS.rum.filter(function(r){ return knows(R,r); })[0]; if(ru&&s.met&&s.rr!==ru.id&&Math.random()<0.5){ s.rr=ru.id; return ru.good?'Duydum, '+ru.txt.replace(/^.*?(mış|miş|muş|müş)$/,'$&')+' diyorlar. Aferin!':'Duydum ne yaptığını. '+(f>40?'Sana yakıştıramadım.':'Uzak dur benden.'); }
  if(s.met&&s.ls&&s.ls<dayCount) { var gap=dayCount-s.ls; if(gap===1) return (nm?nm.charAt(0).toLocaleUpperCase('tr')+nm.slice(1)+'! ':'')+'Dün de görmüştüm seni!'; if(gap>3) return 'Nerelerdesin? '+gap+' gündür görmüyorum!'; }
  if(!s.met&&(window.fame||0)>6&&Math.random()<0.5) return pick(['Sen Cıvıl\'daki değil misin?','Seni bir yerden tanıyorum... Haberlerde miydin?']);
  if(nm&&f>10) return pick(['Selam '+nm+'!','Ooo '+nm+', hoş geldin!',nm.charAt(0).toLocaleUpperCase('tr')+nm.slice(1)+', çay içer misin?']);
  if(h<10) return pick(['Günaydın!','Hayırlı sabahlar.']); if(h>=20) return pick(['İyi akşamlar.','Hayırlı akşamlar.']); return null; }
var grT=0, reckT=0;
function socialTick(dt){ grT-=dt; reckT-=dt;
  if(reckT<=0){ reckT=0.25; if(pl.veh&&Math.hypot(pl.veh.vx,pl.veh.vy)>320) for(var i=0;i<MAT.length;i++){ var R=MAT[i], p=R.ped; if(!p||p.state==='inside'||p.state==='dead') continue; if(dist(p.x,p.y,pl.veh.x,pl.veh.y)<48&&(!R.rk||R.rk<time-90)){ R.rk=time; remember(R,'reckless'); NS.stats.reck=(NS.stats.reck||0)+1; say(p,pick(['Yavaş! Burada çocuk var!','Ehliyeti kim verdi buna?!','Az kalsın!']),2.2); p.a=atan2(pl.y-p.y,pl.x-p.x); } } }
  if(grT>0) return; grT=1;
  for(var j=0;j<MAT.length;j++){ var Q=MAT[j], q=Q.ped; if(!q||q.say||q.state==='inside'||q.state==='dead'||q.state==='fight'||q.state==='flee') continue; var d=dist(q.x,q.y,pl.x,pl.y), s=st(Q);
    if(d<120&&!pl.veh) { if(s.met) { if(s.ls!==dayCount&&(!Q.gt||Q.gt<time-45)){ Q.gt=time; var l=greetLine(Q,q); if(l){ say(q,l,3); q.a=atan2(pl.y-q.y,pl.x-q.x); } s.ls=dayCount; dirty=true; } }
      else if((!Q.gt||Q.gt<time-90)&&Math.random()<0.25){ Q.gt=time; var l2=greetLine(Q,q); if(l2) say(q,l2,2.6); } }
    else if(d<110&&pl.veh&&Math.hypot(pl.veh.vx,pl.veh.vy)<60&&s.met&&(!Q.gt||Q.gt<time-60)){ Q.gt=time; var l3=greetLine(Q,q); if(l3) say(q,l3,3); } }
  // aile birlikte yürür: çocuk ebeveyni izler
  for(var k=0;k<MAT.length;k++){ var C=MAT[k]; if(!C.kid||!C.ped) continue; var par=null; (C.par||[]).forEach(function(id){ var P=RBY[id]; if(P&&P.ped&&P.ped.state!=='inside'&&dist(P.ped.x,P.ped.y,C.ped.x,C.ped.y)<500) par=P; }); C.ped.kidOf=par;
    if(par&&C.ped.state==='walk'&&dist(C.ped.x,C.ped.y,par.ped.x,par.ped.y)>40){ C.ped.path=[[par.ped.x+10,par.ped.y+10]]; C.ped.pi=0; C.ped.sp=60; } } }
// ---------- tanık tarifi → polis ----------
function describe(){ NS.desc={shirt:plLook.shirt,hair:plLook.hair,style:plLook.style,veh:pl.veh?{type:pl.veh.type,col:pl.veh.color,id:pl.veh.id}:null,t:time,used:{}}; }
function descTick(){ var D=NS.desc; if(!D) return; if(heat<0.5&&time-D.t>30){ NS.desc=null; return; } if(heat<1) return;
  if(D.veh&&!D.used.veh&&pl.veh&&pl.veh.id!==D.veh.id){ D.used.veh=1; heat=max(0.2,heat-0.9); toast('Tanıklar '+vehName(D.veh.type)+' tarif etmişti. Araç değiştirdin: aranma azaldı.',3); }
  if(D.veh&&!D.used.foot&&!pl.veh){ D.used.foot=1; heat=max(0.2,heat-0.35); } }
function vehName(t){ return {spor:'spor bir araba',suv:'siyah bir cip',taksi:'bir taksi',araba:'bir araba',motor:'bir motor',kamyonet:'bir kamyonet',polis:'bir polis arabası',dolmus:'bir dolmuş',otobus:'bir otobüs',ambulans:'bir ambulans'}[t]||'bir araç'; }
function wrapLook(){ var o=window.lookChanged; if(!o) return; window.lookChanged=function(){ var D=NS.desc, had=heat; o.apply(this,arguments); if(D&&had>=1&&!D.used.look&&(plLook.shirt!==D.shirt||plLook.hair!==D.hair||plLook.style!==D.style)){ D.used.look=1; heat=max(0,heat-0.6); toast('Tanıklar "'+shirtName(D.shirt)+' giyen biri" diye tarif etmişti. Artık o değilsin.',3.2); } }; }
// ---------- olay dinleyici ----------
var R_EV={shot:420,boom:520,kill:300,hurt:200,crash:160,jack:220};
function onEvent(kind,x,y,sev,byPlayer,victim){ if(!inited) return;
  if(victim&&victim.thief&&byPlayer){ var w=witnessesAt(x,y,260); w.forEach(function(R){ remember(R,'help_thief'); }); NS.stats.thief=(NS.stats.thief||0)+1; rumor('thief',districtAt(x,y),'kapkaççıyı yakalamış',true,w); return; }
  if(!byPlayer) return; var r=R_EV[kind]||200, wit=witnessesAt(x,y,r); if(!wit.length) return;
  var mk={shot:'saw_shot',kill:'saw_kill',hurt:'saw_hurt'}[kind]; if(mk) wit.forEach(function(R){ if(victim&&victim.res===R) return; remember(R,mk); });
  if(kind!=='crash') { rumor(kind,districtAt(x,y),KINDTXT[kind]||'olay çıkarmış',false,wit); describe(); }
  // dost tanıklar polisi aramaz
  wit.forEach(function(R){ var p=R.ped; if(p&&p.state==='call'&&fOf(R)>=45){ p.state='film'; p.actT=3; say(p,pick(['Ben bir şey görmedim.','Görmedim, duymadım.']),2.5); } }); }
var robW=null;
function robTick(){ var S=window.sokakDbg, rb=S&&S.robbing; if(rb&&rb!==robW){ robW=rb; var s=rb.s; NS.stats.rob=(NS.stats.rob||0)+1; var w=witnessesAt(s.x,s.y,260); RES.forEach(function(R){ if(R.shop&&R.work&&dist(R.work.x,R.work.y,s.x,s.y)<90){ remember(R,'robbed'); w.push(R); } }); rumor('rob',districtAt(s.x,s.y),(s.bank?'bankayı':ek(s.b.name,'acc'))+' soymuş',false,w); describe(); } if(!rb) robW=null; }
// ---------- arkadaşlık: yardım, kavga, pusu ----------
var allyT=0;
function allyTick(dt){ allyT-=dt;
  for(var i=0;i<MAT.length;i++){ var R=MAT[i], p=R.ped; if(!p||!p.ally) continue; var a=p.ally;
    if(a.state==='dead'||a.state==='flee'||peds.indexOf(a)<0||p.state==='dead'||p.hp<10){ p.ally=null; p.state='walk'; p.path=null; if(p.state!=='dead') say(p,pick(['Bir daha bulaşmasın sana.','Tamam, gitti. İyi misin?']),2.5); continue; }
    p.state='talk'; p.talkT=1; var d=dist(p.x,p.y,a.x,a.y), an=atan2(a.y-p.y,a.x-p.x); p.a=an; if(d>18){ p.ph+=dt*10; pedMoveFree(p,cos(an)*125*dt,sin(an)*125*dt); }
    p.atkT=(p.atkT||0)-dt; if(d<24&&p.atkT<=0){ p.atkT=0.85; p.punch=0.15; sfx('punch'); hurtPed(a,9,p.x,p.y,false); } if(p.punch>0) p.punch-=dt; }
  if(allyT>0) return; allyT=1; var foes=peds.filter(function(q){ return q.state!=='dead'&&!q.res&&(q.state==='fight'&&dist(q.x,q.y,pl.x,pl.y)<260||q.att&&q.stage===1||q.aggro>0&&q.gang&&dist(q.x,q.y,pl.x,pl.y)<260); });
  var foesR=MAT.filter(function(R){ return R.ped&&R.ped.state==='fight'; }).map(function(R){ return R.ped; }); foes=foes.concat(foesR);
  if(!foes.length) return;
  MAT.forEach(function(R){ var p=R.ped; if(!p||p.ally||R.kid||p.state==='dead'||p.state==='inside'||fOf(R)<60||R.pers==='korkak'||R.age==='yasli'||p.state==='fight') return; if(dist(p.x,p.y,pl.x,pl.y)>420) return;
    var f=foes.filter(function(q){ return q!==p; })[0]; if(!f) return; p.ally=f; remember(R,'fought'); say(p,pick(['Benim arkadaşıma mı bulaşıyorsun?!','Dur, geliyorum!','Bu mahallede kimse yalnız değildir!']),2.6); }); }
var ambT=240;
function ambushTick(dt){ if(pl.veh||pl.dead||(window.curM&&curM())||window.dlg) return; ambT-=dt; if(ambT>0) return; ambT=rnd(200,380);
  var en=RES.filter(function(R){ return !gone(R)&&!R.kid&&R.age!=='yasli'&&fOf(R)<=-50&&R.pers!=='korkak'&&!R.ped&&!(R.hosp>=dayCount); }); if(!en.length) return;
  var R=pick(en), s=st(R); if(s.amb===dayCount) return; s.amb=dayCount; var pt=randomSidewalkPoint(pl.x,pl.y,260,400);
  var p=materialize(R,{k:'park',x:pt.x,y:pt.y},false); p.state='fight'; p.actT=22; p.amb=true; p.hp=40; var m=s.mem.filter(function(x){ return MEMT[x[0]]&&MEMT[x[0]][1]<0; })[0];
  say(p,m?pick([MEMT[m[0]][0].replace(/^Ona /,'Bana ').replace('Yakınını','Yakınımı').replace('Dükkânını','Dükkânımı')+', '+whenTxt(m[1])+'. Unuttun mu?','Hesaplaşma zamanı. '+whenTxt(m[1]).replace(/^./,function(c){ return c.toLocaleUpperCase('tr'); })+' olanı ben unutmadım!']):'Seninle bir hesabımız var!',3.6);
  R.ambP=p; }
function ambushResolve(){ MAT.forEach(function(R){ var p=R.ped; if(!p||!p.amb) return; if(p.state==='flee'||p.hp<14){ p.amb=false; p.state='flee'; p.fear=5; p.tx=pl.x; p.ty=pl.y; var s=st(R); s.f=-30; s.mem.unshift(['ambush_lost',dayCount]); dirty=true; say(p,'Tamam! Tamam... ödeştik. Bir daha karşıma çıkma.',3); }
  else if(p.state!=='fight'&&p.state!=='dead'){ p.amb=false; } }); }
// ---------- hayat olayları ----------
var EVN={tasinma:1,acilis:1,dugun:1,hastane:1,bebek:1,yeni:1};
function handle(R){ return '@'+R.first.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g,'')+'_'+R.sur.toLocaleLowerCase('tr').slice(0,4)+(R.id%90+10); }
function dayTick(){ if(NS.day===dayCount) return; var first=!NS.day; NS.day=dayCount; dirty=true;
  // borç vadesi
  NS.debt.forEach(function(D){ var R=RBY[D.id]; if(R&&!D.late&&dayCount>D.due){ D.late=1; remember(R,'loan_late'); if(window.storyCall) storyCall(faceObj(R),'Bak, '+fmtMoney(D.amt)+' meselesi... Üç gün dedin, bugün '+(dayCount-D.due+3)+'. gün. Ayıp oluyor.',5); } });
  NS.err=NS.err.filter(function(E){ if(E.until<dayCount){ var R=RBY[E.id]; if(R&&E.k==='dugun') remember(R,'noshow'); return false; } return true; });
  if(first) return; var n=1+(Math.random()<0.5?1:0); for(var i=0;i<n;i++) lifeEvent(); }
function friendsPool(min){ return RES.filter(function(R){ return !gone(R)&&!R.kid&&fOf(R)>=min&&!(R.hosp>=dayCount); }); }
function addErr(E){ NS.err=NS.err.filter(function(x){ return !(x.id===E.id&&x.k===E.k); }); NS.err.push(E); if(NS.err.length>6) NS.err.shift(); }
function lifeEvent(force){ var kinds=['tasinma','acilis','dugun','hastane','bebek','yeni'], k=force||pick(kinds), d=districtAt(pl.x,pl.y);
  var near=RES.filter(function(R){ return !gone(R)&&!R.kid&&!(R.hosp>=dayCount); }), fr=friendsPool(25), cand=fr.length&&Math.random()<0.7?fr:near; if(!cand.length) return null; var R=pick(cand), s=st(R);
  if(k==='tasinma'){ var D2=pick(DISTS.filter(function(x){ return x!==R.d; })), h=pick(SP[D2].home); NS.ov[R.id]=NS.ov[R.id]||{}; var old={x:R.home.x,y:R.home.y}; NS.ov[R.id].home=[h.x,h.y]; R.home={x:h.x,y:h.y};
    if(window.civilPost) civilPost(handle(R),'Kolileri taşıdık, yeni evde ilk çay! Artık '+ek(D2,'loc')+'yız. Kırk koli, bir kanepe, sıfır sinir... şaka, çok sinir.',{likes:rndi(10,90)});
    if(s.f>=25){ addErr({id:R.id,k:'moving',x:h.x,y:h.y,until:dayCount+1,txt:R.nick+' taşınıyor: '+ek(D2,'locki')+' yeni evine uğra'}); if(window.storyCall) storyCall(faceObj(R),'Taşındık! Bir uğrarsan iki koli taşırız, sonra börek var. '+D2+', haritaya işaretledim.',5); } }
  else if(k==='acilis'){ var nm=pick([ek(R.first,'gen')+' Mantı Evi',R.first+' Usta Tamir',R.sur+' Şarküteri','Köşe Fırın '+R.first,R.first+'\'s Coffee (yerli malı)']); NS.ov[R.id]=NS.ov[R.id]||{}; NS.ov[R.id].shop=nm; R.newShop=nm; R.openD=dayCount;
    if(window.civilPost) civilPost(handle(R),'Bugün '+nm+' açıldı! İlk gün herkese çay bizden. Kira yüksek ama hayal daha yüksek.',{likes:rndi(20,150),good:true});
    addErr({id:R.id,k:'opening',x:R.work.x,y:R.work.y,until:dayCount+2,txt:'Açılış: '+nm}); }
  else if(k==='dugun'){ if(s.f<20) return null; var hall=window.sqDugun||POI.meydan[0]||{x:HOSPXY.x+120,y:HOSPXY.y}; addErr({id:R.id,k:'dugun',x:hall.x,y:hall.y,from:19,to:23.9,until:dayCount+1,day:dayCount+1,txt:R.nick+' seni düğüne çağırdı: yarın 19:00–24:00 (₺100 takı)'});
    if(window.storyCall) storyCall(faceObj(R),'Yarın akşam düğün var, '+(R.male?'kardeşimin':'kuzenimin')+'. Gelmezsen kırılırım. Takı zorunlu değil... ama annem bakıyor.',6); }
  else if(k==='hastane'){ R.hosp=dayCount+2; NS.ov[R.id]=NS.ov[R.id]||{}; NS.ov[R.id].hosp=R.hosp; if(R.ped) dematerialize(R);
    if(s.f>=15){ addErr({id:R.id,k:'hosp',x:HOSPXY.x,y:HOSPXY.y,until:dayCount+2,txt:R.nick+' hastanede, ziyaret et'}); if(window.storyCall){ var sp=R.sp&&RBY[R.sp]; storyCall(sp?faceObj(sp):faceObj(R),sp?R.first+' hastanede. Safra kesesi. Doktor "iyi olacak" dedi ama bir uğrarsan çok sevinir.':'Hastanedeyim, safra kesesi. Çorba berbat ama hemşireler iyi.',5.5); } }
    else if(window.civilPost) civilPost(handle(R),'Hastaneden selamlar. Serum takılı ama morali bozmuyoruz. #geçmişolsun',{likes:rndi(15,70)}); }
  else if(k==='bebek'){ var C=R.sp&&RBY[R.sp]; if(!C||RES.some(function(Q){ return Q.par&&Q.par.indexOf(R.id)>=0; })) return null;
    if(window.civilPost) civilPost(handle(R),'Ailemize yeni biri katıldı! 3 kilo 200 gram. Babaannesi "bana benziyor" dedi, anneannesi itiraz etti.',{likes:rndi(60,300),good:true});
    if(s.f>=20) addErr({id:R.id,k:'baby',x:R.home.x,y:R.home.y,until:dayCount+2,txt:ek(R.nick,'gen')+' bebeği oldu, hediye götür (₺50)'}); }
  else if(k==='yeni'){ var G=RES.filter(gone)[0]; if(!G) return null; NS.gen[G.id]=(NS.gen[G.id]||0)+1; delete NS.gone[G.id]; G._g=0; applyOv(G); if(window.civilPost) civilPost(handle(G),'Merhaba '+G.d+'! Yeni taşındık. Kapıya poğaça bıraktım, sahibi çıkmazsa yiyin.',{likes:rndi(10,60)}); R=G; }
  dirty=true; return {k:k,R:R}; }
function errTick(){ var A=window.curM&&curM(); for(var i=NS.err.length-1;i>=0;i--){ var E=NS.err[i], R=RBY[E.id]; if(!R){ NS.err.splice(i,1); continue; }
    if(dist(pl.x,pl.y,E.x,E.y)>70||(pl.veh&&Math.hypot(pl.veh.vx,pl.veh.vy)>40)) continue;
    if(E.k==='dugun'){ var h=gameHour(); if(dayCount!==E.day||h<E.from){ if(!E.tw||E.tw<time-20){ E.tw=time; toast('Düğün yarın akşam. Salon şimdilik boş, garsonlar sandalye diziyor.',2.5); } continue; } if(money<100){ if(!E.tw||E.tw<time-20){ E.tw=time; toast('Takı için ₺100 lazım. Eli boş gidilmez.',2.5); } continue; } money-=100; remember(R,'wedding'); repChange(R.d,3); toast('Düğünde takını taktın. '+R.nick+' seni herkese tanıttı, halay başına çektiler, kaçamadın.',3.5); if(window.civilPost) civilPost(handle(R),'Düğüne gelen herkese teşekkürler! Özellikle halayı bozmadan çeken komşumuza 💃',{likes:rndi(40,200),good:true}); }
    else if(E.k==='hosp'){ remember(R,'hosp'); toast(R.nick+' seni görünce doğruldu: "Çiçek getirmedin ama gelmen yeter."',3.5); }
    else if(E.k==='moving'){ remember(R,'moving'); addMoney(0); pl.hp=min(window.maxHP?maxHP():100,pl.hp+15); toast('Üç koli, bir buzdolabı, iki börek. '+R.nick+' çok sevindi.',3.5); }
    else if(E.k==='opening'){ remember(R,'opening'); pl.hp=min(window.maxHP?maxHP():100,pl.hp+10); toast(R.newShop+' açılışında ilk çayı sen içtin. "Uğurlu müşteri" dediler.',3.5); }
    else if(E.k==='baby'){ if(money<50){ if(!E.tw||E.tw<time-20){ E.tw=time; toast('Bebek hediyesi için ₺50 lazım.',2.5); } continue; } money-=50; remember(R,'baby'); toast('Hediyeyi bıraktın. Bebek ağladı, sen gidince sustu. Tesadüf.',3.5); }
    sfx('ok'); NS.err.splice(i,1); dirty=true; } }
// ---------- yüz / kart ----------
function faceObj(R){ return {n:R.nick,skin:R.skin,hair:R.hair,col:R.col,style:R.style==='bun'||R.style==='scarf'?'long':R.style,tc:relCol(fOf(R)),mus:R.male&&R.age!=='genc'&&!R.kid&&(R.id%3===0)?R.hair:null,glasses:R.job==='Öğretmen'||R.job==='Kitapçı'||R.job==='Eczacı'?1:0}; }
function mood(R){ var s=st(R), h=gameHour(); if(R.hosp>=dayCount) return ['🤒','Hastanede']; if(s.grief&&dayCount-s.grief<3) return ['😢','Yasta']; if(s.f<=-50) return ['😠','Sana öfkeli'];
  if(R.openD&&dayCount-R.openD<3) return ['😄','Dükkân açtığı için heyecanlı']; if(weather.rain>0.4) return ['🌧','Islanmış, biraz huysuz']; if(h<8) return ['😴','Uykulu']; if(h>=21) return ['🥱','Yorgun']; if(R.pers==='sinirli') return ['😤','Gergin, ama hep böyle'];
  return pick?(hash2(R.id,dayCount)<0.7?['🙂','Keyfi yerinde']:['😐','Dalgın']):['🙂','']; }
var card=null;
function openCard(R){ card={R:R,t:0,msg:null,mt:0}; paused=true; if(window.stick!==undefined) stick=null; if(window.held){ held.attack=held.enter=held.run=false; } var s=st(R); if(R.ped&&dist(R.ped.x,R.ped.y,pl.x,pl.y)<70){ var p=R.ped; p.a=atan2(pl.y-p.y,pl.x-p.x); if(p.state==='walk'||p.state==='act'){ p.prevState='walk'; p.state='talk'; p.talkT=4; } } }
function closeCard(){ card=null; paused=!!(window.dlg||window.menuUI||window.civilOpen||window.storyLogOpen); }
function near(R,r){ return R.ped&&R.ped.state!=='inside'&&dist(R.ped.x,R.ped.y,pl.x,pl.y)<(r||70)&&!pl.veh; }
function cmsg(t){ if(!card) return; card.msg=t; card.mt=4; }
function cardActions(R){ var s=st(R), f=s.f, A=[], nr=near(R), today=dayCount, debt=NS.debt.filter(function(D){ return D.id===R.id; })[0];
  if(!nr){ A.push({t:pl.veh?'Arabadan in, yanına git':'Yanına git',dis:true}); if(f>=45&&!R.kid) A.push({t:'☎ Çağır',fn:function(){ callFriend(R); closeCard(); }}); return A; }
  if(!s.met) A.push({t:'👋 Tanış',fn:function(){ s.met=1; s.f=max(s.f,0); remember(R,'greet'); s.ls=dayCount; cmsg(intro(R)); if(window.dailyInc) dailyInc('selam'); }});
  else A.push({t:'💬 Sohbet',fn:function(){ remember(R,'chat'); cmsg(chatLine(R)); }});
  if(R.kid){ A.push({t:'🍬 Şeker ver',fn:function(){ remember(R,'chat'); cmsg(pick(['Annem yabancıdan şeker alma dedi... Ama sen yabancı değilsin, değil mi?','Teşekkürler! Bunu kardeşime vermeyeceğim.'])); }}); return A; }
  A.push({t:'💸 Bahşiş ₺20',dis:money<20,fn:function(){ if(money<20) return; money-=20; sfx('cash'); remember(R,'tip'); NS.stats.tip=(NS.stats.tip||0)+1; cmsg(f<-15?'...Bununla mı barışacağız? Neyse, alırım.':pick(['Gerek yoktu ama... sağ ol.','Ooo, bayram mı? Eyvallah.','Bunu çocuğun okul servisine koyarım.'])); }});
  if(f>=25&&s.teaD!==today) A.push({t:'🍵 Çay iç (₺6)',dis:money<6,fn:function(){ if(money<6) return; money-=6; s.teaD=today; remember(R,'tea'); pl.hp=min(window.maxHP?maxHP():100,pl.hp+15); cmsg(teaLine(R)); }});
  if(f>=35&&s.tavD!==today) A.push({t:'🎲 Tavla at',fn:function(){ s.tavD=today; remember(R,'tavla'); var win=Math.random()<0.5; var bet=20; if(win){ addMoney(bet); cmsg(pick(['Zarlar sende bugün. Yarın rövanş!','Mars olmadım ya, ona şükrediyorum.'])); } else { money=max(0,money-bet); cmsg(pick(['Düşeş! Düşeş! Gördün mü? ₺20 bende.','Tavla akıl oyunu evlat... bir de şans. Çoğunlukla şans.'])); } }});
  if(f>=35&&s.tipsD!==today) A.push({t:'🗞 Kulis',fn:function(){ s.tipsD=today; cmsg(tipLine(R)); }});
  if(f>=45&&heat>=1&&s.hideD!==today) A.push({t:'🚪 Beni sakla',fn:function(){ s.hideD=today; remember(R,'hidden'); heat=0; window.unseen=0; pl.x=R.home.x; pl.y=R.home.y; cam.x=pl.x; cam.y=pl.y; toast(R.nick+' seni evinde sakladı. Polis kapıdan döndü. "Bir daha olmasın."',3.5); closeCard(); }});
  if(debt) A.push({t:'💰 Borcu öde '+fmtMoney(debt.amt),dis:money<debt.amt,fn:function(){ if(money<debt.amt) return; money-=debt.amt; NS.debt.splice(NS.debt.indexOf(debt),1); if(!debt.late) remember(R,'loan_paid'); cmsg(debt.late?'Geç oldu ama güç olmadı. Neyse.':'Zamanında getirdin. Sana bir daha da veririm.'); }});
  else if(f>=50&&!NS.debt.length) A.push({t:'🤝 Borç iste',fn:function(){ var amt=Math.round((100+f*4)/50)*50; NS.debt.push({id:R.id,amt:amt,due:dayCount+3}); addMoney(amt); cmsg('Al, '+fmtMoney(amt)+'. Üç gün içinde getir; senet yok, ama hafızam var.'); }});
  if(f>=45&&pl.veh===null&&s.rideD!==today&&!(window.curM&&curM())) A.push({t:'🚗 Tur atalım',fn:function(){ s.rideD=today; startRide(R); closeCard(); }});
  return A; }
function intro(R){ var j=R.job2?R.job+' — '+R.job2:R.job; return pick(['Ben '+R.first+'. '+j+'. Buralarda herkes beni "'+R.nick+'" diye bilir.','Memnun oldum, '+R.first+'. '+(R.jk==='emekli'?'Emekliyim, yani en yoğun insan benim.':j+'. Sen de mi yenisin buralarda?')]); }
var CHAT={korkak:['Bu aralar sokaklar biraz tekin değil. Sen de dikkat et.','Dün gece bir ses duydum, sabaha kadar uyuyamadım. Kediymiş.'],sinirli:['Bu belediye kaldırımı üç kere yaptı, üçü de yamuk!','Komşunun arabası yine benim yerime park etmiş. Sabrediyorum.'],
  merakli:['Sen ne iş yapıyorsun tam olarak? Herkes farklı bir şey söylüyor.','Şu köşeye yeni biri taşınmış, gördün mü? Gizemli tip.'],sakin:['Çay demlendi mi, dünya yerinde demektir.','Acele eden bu şehirde hep geç kalır.'],
  geveze:['Dur sana anlatayım: kuzenimin düğününde gelin kaçtı. Sonra döndü. Çantasını unutmuş.','Bizim bakkal zam yapmış, ama söyleme, ben de oradan almaya devam ediyorum.'],vatandas:['Çöpler yine 8\'den önce çıkarılmış. Ben not aldım.','Yaya geçidinden geçmek bu kadar zor olmamalı.']};
function chatLine(R){ var s=st(R); if(s.grief&&dayCount-s.grief<3) return s.griefOf+' olmadan bu sokak çok sessiz.'; var l=CHAT[R.pers]||CHAT.sakin; var m=s.mem[0]; if(m&&MEMT[m[0]][1]>=8&&Math.random()<0.4) return MEMT[m[0]][0].replace('Ona ','Bana ')+', '+whenTxt(m[1])+'. Unutmam.';
  if(R.jk==='emekli'&&Math.random()<0.4) return 'Ben senin yaşındayken bu sahil boştu. Şimdi her yer kafe, kahve 90 lira.'; if(R.jk==='ogrenci'&&Math.random()<0.4) return 'Vize haftası. Uyumadım, sadece göz kapaklarımı dinlendirdim.'; return pick(l); }
function teaLine(R){ return pick(['İnce belli bardak, tavşan kanı. Başka türlüsü çay değil.','Çayı demlemek sabır ister, içmek muhabbet.','Şekersiz içiyorum artık. Doktor dedi. Doktoru da sevmiyorum.']); }
function tipLine(R){ var t=Math.random(), en=RES.filter(function(Q){ return !gone(Q)&&fOf(Q)<=-50; });
  if(en.length&&t<0.35){ var E=pick(en); return E.full+' senin için atıp tutuyormuş. '+E.d+' tarafında dikkatli ol.'; }
  var v=null,bd=1e9; vehicles.forEach(function(q){ if(!q.driver&&!q.dead&&(q.type==='spor'||q.type==='suv')){ var d=dist(q.x,q.y,pl.x,pl.y); if(d<bd&&d>150){ bd=d; v=q; } } });
  if(v&&t<0.7){ if(window.storyPing!==undefined) storyPing={x:v.x,y:v.y,t:25}; return 'Şurada sahibi tatile giden birinin '+(v.type==='spor'?'spor arabası':'cipi')+' duruyor. Ben söylemedim tabii. (Haritada yeşil işaret)'; }
  var ev=NS.err.filter(function(E){ return E.id!==R.id; })[0]; if(ev) return 'Duydun mu? '+ev.txt+'.';
  return pick(['Akşamüstü Sahil Yolu\'nda çevirme oluyor, ehliyetin yanında olsun.','Hüseyin Abi\'nin ocağında çay hâlâ 10 lira, zam gelmeden git.','Kapalı Çarşı\'da cuma günleri esnaf pazarlığa daha açık. Ben söyledim deme.']); }
// arkadaşı çağır → gelir, takılırsınız
function callFriend(R){ if(R.ped&&dist(R.ped.x,R.ped.y,pl.x,pl.y)<500){ R.ped.hang=true; R.ped.state='walk'; R.ped.path=[[pl.x+18,pl.y+6]]; R.ped.pi=0; toast(R.nick+': "Geliyorum, iki dakika."',2.5); return; }
  if(MAT.length>=MAXMAT+2){ toast(R.nick+' meşgul, sonra arayacakmış.',2); return; } var s=st(R); if(s.callD===dayCount&&s.callN>=2){ toast(R.nick+': "Bugün iki kere görüştük, biraz da evde oturayım."',2.6); return; } s.callN=s.callD===dayCount?(s.callN||0)+1:1; s.callD=dayCount;
  var pt=randomSidewalkPoint(pl.x,pl.y,220,380), p=materialize(R,{k:'park',x:pt.x,y:pt.y},false); p.state='walk'; p.hang=true; p.path=[[pl.x+18,pl.y+6]]; p.pi=0; p.sp=60; if(window.storyCall) storyCall(faceObj(R),pick(['Tamam, geliyorum. Çay sende.','Yoldayım. Bu sefer tavlada yenilmeyeceğim.','Beş dakikaya oradayım. Türk beş dakikası.']),3.5); }
function hangTick(){ MAT.forEach(function(R){ var p=R.ped; if(!p||!p.hang) return; var d=dist(p.x,p.y,pl.x,pl.y); if(d>34&&p.state!=='talk'){ p.state='walk'; p.path=[[pl.x+18,pl.y+6]]; p.pi=0; } if(d<=40&&!card&&!window.dlg&&!window.menuUI){ p.hang=false; p.state='talk'; p.talkT=6; p.a=atan2(pl.y-p.y,pl.x-p.x); say(p,pick(['Geldim! Ne yapıyoruz?','Hah, buradasın. Çay mı, tavla mı?']),2.5); openCard(R); } if(d>900) p.hang=false; }); }
// arabayla tur
var ride=null;
function startRide(R){ ride={R:R,t:0,ok:0,rk:0}; toast(R.nick+' arabaya binecek: bir araç bul ve yanına yanaş.',3); }
function rideTick(dt){ if(!ride) return; var R=ride.R, p=R.ped; ride.t+=dt; if(ride.t>240||gone(R)){ ride=null; return; }
  if(!ride.in){ if(p&&pl.veh&&dist(p.x,p.y,pl.veh.x,pl.veh.y)<90&&Math.hypot(pl.veh.vx,pl.veh.vy)<50){ ride.in=pl.veh; var j=peds.indexOf(p); if(j>=0) peds.splice(j,1); toast(R.first+' bindi. Şehri gezdirin bakalım.',2.2); } return; }
  var v=ride.in; if(pl.veh!==v||v.dead){ endRide(); return; } var sp=Math.hypot(v.vx,v.vy); if(sp>90) ride.ok+=dt; if(sp>380){ ride.rk+=dt; if(ride.rk>2&&!ride.warn){ ride.warn=1; if(window.storyCall) storyCall(faceObj(R),'Yavaş! Ben daha evlenmedim.',2.5); } }
  if(ride.ok>40&&!ride.done){ ride.done=1; remember(R,'ride'); if(window.storyCall) storyCall(faceObj(R),pick(['Bu şehri arabadan görmek başka. Yürürken hep çukurlara bakıyorum.','Radyoyu aç, şu şarkı benim gençliğim.']),4); } if(ride.done&&ride.ok>55) endRide(); }
function endRide(){ var R=ride.R, v=ride.in||pl; if(ride.rk>4){ var s=st(R); s.f=clamp(s.f-4,-100,100); } if(R.ped){ var x=(v.x||pl.x)+22, y=(v.y||pl.y)+14; if(!freeR(x,y)){ var q=randomSidewalkPoint(x,y,0,120); x=q.x; y=q.y; } R.ped.x=x; R.ped.y=y; R.ped.state='walk'; R.ped.path=null; if(peds.indexOf(R.ped)<0) peds.push(R.ped); say(R.ped,ride.done?'Sağ ol, iyi geldi!':'Burada ineyim ben.',2.5); } ride=null; }
// ---------- telefon (sidequests.js halkasına teklif) ----------
window.npcPhoneOffers=function(){ var fr=friendsPool(45).filter(function(R){ var s=st(R); return s.callD!==dayCount; }); if(!fr.length) return []; var R=pick(fr);
  return [{who:faceObj(R),txt:R.nick+' arıyor...',ask:pick(['Müsait misin? Çay içelim, anlatacaklarım var.','Canım sıkıldı, bir tavla atalım mı?','Yakınındayım galiba, uğrayayım mı?']),fn:function(){ callFriend(R); }}]; };
// ---------- dokunma: kart ----------
function cardRect(){ var w=min(W-24-insL-insR,600), h=min(H-24,300); return {x:W/2-w/2,y:H/2-h/2,w:w,h:h,close:{x:W/2+w/2-44,y:H/2-h/2+6,w:38,h:34}}; }
function btnRects(n){ var C=cardRect(), cols=min(3,n), bw=(C.w*0.56-12-(cols-1)*8)/cols, bh=36, x0=C.x+C.w*0.44, y0=C.y+C.h-12-(Math.ceil(n/cols))*(bh+8)+8, R=[]; for(var i=0;i<n;i++) R.push({x:x0+(i%cols)*(bw+8),y:y0+floor(i/cols)*(bh+8),w:bw,h:bh}); return R; }
function tapCard(x,y){ var C=cardRect(); if(x<C.x||x>C.x+C.w||y<C.y||y>C.y+C.h||inRect(x,y,C.close)){ closeCard(); return true; }
  var A=cardActions(card.R), B=btnRects(A.length); for(var i=0;i<A.length;i++) if(inRect(x,y,B[i])&&!A[i].dis&&A[i].fn){ A[i].fn(); sfx('ok'); dirty=true; return true; } return true; }
function s2w(x,y){ return window.scr2w?scr2w(x,y):{x:(x-W/2)/cam.zoom+cam.x,y:(y-H/2)/cam.zoom+cam.y}; }
function tapWorld(x,y){ if(!started||paused||window.dlg||window.menuUI||window.civilOpen||window.storyLogOpen) return false;
  if(x<W*0.5&&y>H*0.42) return false; // joystick bölgesi
  if(window.btn){ var bs=['attack','enter','run','act']; for(var i=0;i<bs.length;i++){ var b=btn[bs[i]]; if(b&&dist(x,y,b.x,b.y)<b.r*1.5) return false; } }
  if(y<64) return false; var w=s2w(x,y), best=null, bd=26/cam.zoom;
  for(var k=0;k<MAT.length;k++){ var p=MAT[k].ped; if(!p||p.state==='inside'||p.state==='dead') continue; var d=dist(p.x,p.y,w.x,w.y); if(d<bd){ bd=d; best=MAT[k]; } }
  if(!best) return false; openCard(best); return true; }
window.onBoot.push(function(){ uiTaps.unshift(function(x,y){ if(card) return tapCard(x,y); return tapWorld(x,y); }); });
window.addEventListener('keydown',function(e){ if(!card) return; if(e.key==='Escape'){ closeCard(); return; } var n=parseInt(e.key,10); if(n>=1&&n<=9){ var A=cardActions(card.R); var a=A[n-1]; if(a&&!a.dis&&a.fn){ a.fn(); dirty=true; } } });
interactProviders.push(function(){ if(pl.veh||card) return null; var best=null,bd=38; for(var i=0;i<MAT.length;i++){ var p=MAT[i].ped; if(!p||p.state==='inside'||p.state==='dead'||p.state==='fight'||p.state==='flee'||p.amb) continue; var d=dist(p.x,p.y,pl.x,pl.y); if(d<bd){ bd=d; best=MAT[i]; } }
  if(!best) return null; var s=st(best); return {label:s.met?'Konuş: '+best.first:'Tanış',pri:3,x:best.ped.x,y:best.ped.y,fn:function(){ openCard(best); }}; });
function wrapDraw(t,x,y,mw,lh,font,col,maxL){ var L=civWrap(t,mw,font); ctx.font=font; ctx.fillStyle=col; for(var i=0;i<L.length&&i<(maxL||9);i++) ctx.fillText(L[i],x,y+i*lh); return y+min(L.length,maxL||9)*lh; }
function drawCard(){ if(!card) return; var R=card.R, s=st(R), C=cardRect(), f=s.f, met=s.met; card.t+=1/60; if(card.mt>0) card.mt-=1/60;
  ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(0,0,W,H); ctx.fillStyle='rgba(18,24,36,.97)'; rr(ctx,C.x,C.y,C.w,C.h,16); ctx.fill(); ctx.strokeStyle=relCol(f); ctx.lineWidth=2.5; rr(ctx,C.x,C.y,C.w,C.h,16); ctx.stroke();
  var fx=C.x+14, fy=C.y+14, fw=min(92,C.w*0.17), fh=fw*1.1; ctx.save(); rr(ctx,fx,fy,fw,fh,10); ctx.clip(); ctx.fillStyle=shade(R.col,0.45); ctx.fillRect(fx,fy,fw,fh); if(window.drawFace) drawFace(faceObj(R),fx+fw/2,fy+fh*0.52,fw*0.36); ctx.restore();
  var tx=fx+fw+12; ctx.textAlign='left'; ctx.textBaseline='alphabetic'; ctx.fillStyle='#fff'; ctx.font='bold 17px system-ui,sans-serif'; ctx.fillText(met?R.full:'Tanımadığın biri',tx,C.y+32);
  ctx.fillStyle='#b2bec3'; ctx.font='13px system-ui,sans-serif'; ctx.fillText(met?'"'+R.nick+'" · '+R.yas+' yaş':(R.kid?'Çocuk':R.age==='yasli'?'Yaşlıca':'Yetişkin'),tx,C.y+51);
  ctx.fillStyle='#dfe6e9'; ctx.fillText((R.job2&&met?R.job+' · '+R.job2:R.job)+(met?' · '+R.d:''),tx,C.y+69);
  var M=mood(R); ctx.fillText(M[0]+' '+M[1]+(met?' · '+(PERSN[R.pers]||''):''),tx,C.y+87);
  // ilişki çubuğu
  var bx=tx, by=C.y+98, bw=min(220,C.w*0.42-fw-20); ctx.fillStyle='rgba(255,255,255,.1)'; rr(ctx,bx,by,bw,10,5); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(bx+bw/2-1,by,2,10); var v=clamp(f/100,-1,1); ctx.fillStyle=relCol(f); if(v>=0) rr(ctx,bx+bw/2,by+1,bw/2*v,8,4); else rr(ctx,bx+bw/2*(1+v),by+1,-bw/2*v,8,4); ctx.fill();
  ctx.fillStyle=relCol(f); ctx.font='bold 13px system-ui,sans-serif'; ctx.fillText(relLbl(f)+' ('+(f>0?'+':'')+Math.round(f)+')',bx,by+26);
  // aile / bağlar
  var y=C.y+fh+40, lx=C.x+14, mw=C.w*0.44-26; ctx.font='12px system-ui,sans-serif';
  if(met){ var tl=R.ties.filter(function(t){ return t.k!=='arkadaşı'; }).slice(0,3).map(function(t){ var Q=RBY[t.id]; return Q?(t.k.charAt(0).toLocaleUpperCase('tr')+t.k.slice(1))+': '+Q.first+(gone(Q)?' (rahmetli)':''):''; }).filter(Boolean).join(' · ');
    var frs=R.ties.filter(function(t){ return t.k==='arkadaşı'; }).map(function(t){ return RBY[t.id]&&RBY[t.id].first; }).filter(Boolean).slice(0,3).join(', ');
    y=wrapDraw((tl||'Yalnız yaşıyor.')+(frs?' · Arkadaşları: '+frs:''),lx,y,mw,15,'12px system-ui,sans-serif','#a29bfe',3)+4;
    ctx.fillStyle='#ffd23f'; ctx.font='bold 12px system-ui,sans-serif'; ctx.fillText('Seninle ilgili hatırladıkları',lx,y+2); y+=18;
    if(!s.mem.length) y=wrapDraw('Henüz bir şey yok. Bir selam, bir çay...',lx,y,mw,15,'12px system-ui,sans-serif','#b2bec3',1);
    s.mem.slice(0,3).forEach(function(m){ var T=MEMT[m[0]]; if(!T) return; y=wrapDraw((T[1]>=0?'＋ ':'－ ')+T[0]+' ('+whenTxt(m[1])+')',lx,y,mw,15,'12px system-ui,sans-serif',T[1]>=0?'#9be7a4':'#ff9f9f',1); });
    var ru=NS.rum.filter(function(r){ return knows(R,r); })[0]; if(ru&&y<C.y+C.h-20) wrapDraw('💬 Duymuş: '+ru.txt,lx,y+2,mw,15,'12px system-ui,sans-serif','#81ecec',2); }
  else wrapDraw('Tanışmadınız. '+(near(R)?'"Tanış" de, belki bir çay ısmarlar.':'Yanına gidip konuşabilirsin.'),lx,y,mw,15,'12px system-ui,sans-serif','#b2bec3',3);
  // yanıt balonu
  var rx=C.x+C.w*0.44, ry=C.y+118, rw=C.w*0.56-14; if(card.msg&&card.mt>0){ ctx.fillStyle='rgba(255,255,255,.95)'; var Lm=civWrap(card.msg,rw-20,'14px system-ui,sans-serif'), rh=min(4,Lm.length)*18+14; rr(ctx,rx,ry,rw,rh,10); ctx.fill(); ctx.fillStyle='#1d1d1d'; ctx.font='14px system-ui,sans-serif'; for(var i=0;i<Lm.length&&i<4;i++) ctx.fillText(Lm[i],rx+10,ry+22+i*18); }
  else if(!card.msg){ var ex=NS.err.filter(function(E){ return E.id===R.id; })[0], db=NS.debt.filter(function(D){ return D.id===R.id; })[0]; ctx.fillStyle='#b2bec3'; ctx.font='12px system-ui,sans-serif'; if(ex) wrapDraw('📌 '+ex.txt,rx,ry+14,rw,15,'12px system-ui,sans-serif','#ffeaa7',2); if(db) ctx.fillText('Borcun: '+fmtMoney(db.amt)+(db.late?' — GECİKTİ':' · son gün: '+(db.due-dayCount)+' gün'),rx,ry+50); }
  var A=cardActions(R), B=btnRects(A.length); A.forEach(function(a,i){ var r=B[i]; ctx.fillStyle=a.dis?'rgba(255,255,255,.08)':'rgba(46,204,113,.9)'; rr(ctx,r.x,r.y,r.w,r.h,12); ctx.fill(); ctx.fillStyle=a.dis?'#7f8c8d':'#06260f'; ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; var t=(isTouch?'':(i+1)+'. ')+a.t; while(ctx.measureText(t).width>r.w-8&&t.length>4) t=t.slice(0,-2); ctx.fillText(t,r.x+r.w/2,r.y+r.h/2+1); });
  ctx.fillStyle='#fff'; ctx.font='bold 22px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('✕',C.close.x+19,C.close.y+17); ctx.textBaseline='alphabetic'; }
// ---------- dünya çizimi ----------
function drawWorld(vis){
  for(var i=0;i<MAT.length;i++){ var R=MAT[i], p=R.ped; if(!p||p.state==='inside'||p.state==='dead'||!vis(p.x-40,p.y-40,80,80)) continue; var s=NS.r[R.id]; if(!s||!s.met) continue; var d=dist(p.x,p.y,pl.x,pl.y); if(d>110) continue;
    var f=s.f, col=relCol(f); ctx.globalAlpha=clamp((110-d)/40,0,1); ctx.font='bold 9px system-ui,sans-serif'; var nm=(f>=45?'♥ ':f<=-50?'✖ ':'')+R.first, w=ctx.measureText(nm).width+8; ctx.fillStyle='rgba(0,0,0,.5)'; rr(ctx,p.x-w/2,p.y+13,w,12,5); ctx.fill(); ctx.fillStyle=col; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(nm,p.x,p.y+19.5); ctx.globalAlpha=1; }
  for(var g=gosVis.length-1;g>=0;g--){ var G=gosVis[g]; G.t-=1/60; if(G.t<=0||G.a.state==='dead'){ gosVis.splice(g,1); continue; } var mx=(G.a.x+G.b.x)/2, my=(G.a.y+G.b.y)/2-30+sin(time*3)*2; if(!vis(mx-20,my-20,40,40)) continue; ctx.globalAlpha=min(1,G.t); ctx.fillStyle=G.good?'#2ecc71':'#e67e22'; ctx.beginPath(); ctx.arc(mx,my,9,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 11px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(G.good?'★':'!',mx,my+0.5); ctx.globalAlpha=1; }
  NS.err.forEach(function(E){ if(!vis(E.x-40,E.y-40,80,80)) return; var y=E.y-30+sin(time*4)*3; ctx.fillStyle='#ffeaa7'; ctx.strokeStyle='#000'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(E.x,y,10,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#000'; ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText({dugun:'💍',hosp:'+',moving:'📦',opening:'★',baby:'🍼'}[E.k]||'!',E.x,y+1); });
  RES.forEach(function(R){ if(!R.newShop||!R.openD||dayCount-R.openD>3||!vis(R.work.x-60,R.work.y-40,120,80)) return; ctx.fillStyle='#c0392b'; ctx.font='bold 10px system-ui'; var t='YENİ AÇILDI: '+R.newShop, w=ctx.measureText(t).width+12; rr(ctx,R.work.x-w/2,R.work.y-46,w,15,4); ctx.fill(); ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(t,R.work.x,R.work.y-38); }); }
// dedikodu HUD: bulunduğun semtte yayılan söylenti
var _gosK='', _gosT=0;
function drawGossipHUD(){ if(card||window.dlg||window.menuUI) return; var d=districtAt(pl.x,pl.y), ru=null; for(var i=0;i<NS.rum.length;i++){ var r=NS.rum[i]; if(r.d===d||r.kn.length>8){ ru=r; break; } } if(!ru) return; var rk=ru.txt+'|'+d; var _gn=performance.now(); if(rk!==_gosK){ _gosK=rk; _gosT=_gn+6000; } var _gl=(_gosT-_gn)/1000; if(_gl<=0) return; if(_gl<1) ctx.globalAlpha=_gl;
  var n=ru.kn.length, ms=mmSize(), x=10+insL, y=MMY()+ms+(window.PX&&PX.isOn?76:60), t='💬 '+(ru.good?'Hakkında iyi laflar: ':'Dedikodu: ')+'"'+ru.txt+'" · '+n+' kişi duydu'; ctx.font='bold 11px system-ui,sans-serif'; var w=min(W*0.4,ctx.measureText(t).width+14);
  ctx.fillStyle='rgba(0,0,0,.45)'; rr(ctx,x,y-9,w,18,9); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.rect(x,y-9,w,18); ctx.clip(); ctx.fillStyle=ru.good?'#9be7a4':'#ffb27a'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(t,x+7,y+0.5); ctx.restore(); ctx.globalAlpha=1; }
// ---------- Tanıdıklar sekmesi (story.js görev defteri çağırır) ----------
function knownList(){ return RES.filter(function(R){ var s=NS.r[R.id]; return s&&(s.met||abs(s.f)>=10); }).sort(function(a,b){ return fOf(b)-fOf(a); }); }
window.npcFriendsTab={
  rows:function(L){ var list=knownList(), rh=40; return {list:list.slice(0,max(1,floor((L.h-74)/rh))),rh:rh}; },
  draw:function(L){ var Rw=this.rows(L); if(!Rw.list.length){ ctx.fillStyle='#b2bec3'; ctx.font='13px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('Henüz kimseyle tanışmadın. Mahallelilere dokun ya da yanlarına gidip "Tanış" de.',W/2,L.y+L.h/2); return; }
    Rw.list.forEach(function(R,j){ var ry=L.y+52+j*Rw.rh, f=fOf(R), s=slot(R); ctx.fillStyle=j%2?'rgba(255,255,255,.03)':'rgba(255,255,255,.07)'; rr(ctx,L.x+12,ry+1,L.w-24,Rw.rh-2,8); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(L.x+32,ry+Rw.rh/2,15,0,TAU); ctx.clip(); ctx.fillStyle=shade(R.col,0.45); ctx.fillRect(L.x+14,ry,36,Rw.rh); if(window.drawFace) drawFace(faceObj(R),L.x+32,ry+Rw.rh/2+2,13); ctx.restore();
      ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle='#fff'; ctx.font='bold 13px system-ui,sans-serif'; ctx.fillText(R.nick,L.x+54,ry+13); ctx.fillStyle='#b2bec3'; ctx.font='11px system-ui,sans-serif'; ctx.fillText(R.job+' · '+(gone(R)?'rahmetli':s.k==='hosp'?'hastanede':s.k==='home'?'evde ('+districtAt(R.home.x,R.home.y)+')':districtAt(s.x,s.y)),L.x+54,ry+28);
      ctx.fillStyle=relCol(f); ctx.font='bold 12px system-ui,sans-serif'; ctx.fillText(relLbl(f),L.x+L.w*0.55,ry+Rw.rh/2);
      if(f>=45&&!gone(R)&&s.k!=='hosp'){ var b={x:L.x+L.w-118,y:ry+5,w:96,h:Rw.rh-10}; ctx.fillStyle='#2ecc71'; rr(ctx,b.x,b.y,b.w,b.h,b.h/2); ctx.fill(); ctx.fillStyle='#06260f'; ctx.textAlign='center'; ctx.fillText('☎ Çağır',b.x+b.w/2,b.y+b.h/2+1); } }); },
  tap:function(x,y,L){ var Rw=this.rows(L), j=floor((y-(L.y+52))/Rw.rh); if(j<0||j>=Rw.list.length) return; var R=Rw.list[j]; if(x>L.x+L.w-124&&fOf(R)>=45&&!gone(R)){ callFriend(R); if(window.closeStoryLog) closeStoryLog(); } else { var s=slot(R); if(s.x!==undefined&&window.storyPing!==undefined){ storyPing={x:s.k==='home'?R.home.x:s.x,y:s.k==='home'?R.home.y:s.y,t:20}; toast(R.nick+': '+(s.k==='home'?'evde':districtAt(s.x,s.y))+' (haritada yeşil işaret)',2.5); } } }
};
// ---------- kayıt ----------
function save(){ try{ localStorage.setItem(NK,JSON.stringify(NS)); dirty=false; }catch(e){} }
function load(){ try{ var d=JSON.parse(localStorage.getItem(NK)||'null'); if(d&&d.r){ NS=blank(); for(var k in d) NS[k]=d[k]; return true; } }catch(e){} return false; }
var svT=20;
// ---------- kurulum ----------
window.onBoot.push(function(){
  load(); genRes(); RES.forEach(function(R){ var o=NS.ov[R.id]; if(o&&o.hosp) R.hosp=o.hosp; });
  var pD=window.pickDest; window.pickDest=function(p){ if(p&&p.res) return resPick(p); return pD.apply(this,arguments); };
  wrapHurt(); wrapLook();
  var oSC=window.startConvo; if(oSC) window.startConvo=function(a,b){ if(a.res&&b.res){ var ru=NS.rum.filter(function(r){ return knows(a.res,r)!==knows(b.res,r); })[0]; if(ru){ var A=knows(a.res,ru)?a.res:b.res, B=A===a.res?b.res:a.res; gossipScene(A,B,ru); return; } } return oSC.apply(this,arguments); };
  eventListeners.push(onEvent);
  var oA=window.afterNewWorld; window.afterNewWorld=function(){ var ng=!!window.__newGame, had=false; try{ had=!!localStorage.getItem(window.SAVE_KEY||'yeditepe_save_v2'); }catch(e){} if(oA) oA();
    if(ng||!had){ NS=blank(); try{ localStorage.removeItem(NK); }catch(e){} MAT.slice().forEach(dematerialize); RES.forEach(function(R){ R.hosp=0; R.newShop=null; R.openD=0; R._g=0; R.newcomer=false; }); genRes(); } NS.day=NS.day||dayCount; };
  var oS=window.saveGame; if(oS) window.saveGame=function(){ var r=oS.apply(this,arguments); save(); return r; };
  document.addEventListener('visibilitychange',function(){ if(document.hidden) save(); });
  hudHooks.push(function(){ drawGossipHUD(); drawCard(); });
  inited=true; });
updHooks.push(function(dt){ if(!inited||!started) return; if(card){ return; }
  matTick(dt); socialTick(dt); gossipTick(dt); allyTick(dt); ambushTick(dt); ambushResolve(); descTick(); robTick(); hangTick(); rideTick(dt);
  if(floor(time)!==floor(time-dt)){ dayTick(); errTick(); } svT-=dt; if(svT<=0){ svT=20; if(dirty) save(); } });
worldMidHooks.push(function(vis){ if(inited) drawWorld(vis); });
mmHooks.push(function(P,dot){ if(!inited) return; NS.err.forEach(function(E){ dot(E.x,E.y,3,'#ffeaa7'); }); var n=0; for(var i=0;i<MAT.length&&n<10;i++){ var R=MAT[i]; if(R.ped&&fOf(R)>=45){ dot(R.ped.x,R.ped.y,2.2,'#2ecc71'); n++; } } });
window.npcRes=function(){ return RES; };
// başka dosyalar için: mahallede dedikodu başlat (anon: oyuncuya bağlanmadan)
window.npcGossip=function(txt,d,good,anon){ var kn=RES.filter(function(R){ return R.d===d&&!gone(R); }); kn=kn.sort(function(){ return Math.random()-0.5; }).slice(0,8); if(!kn.length) return null; var ru=rumor('x'+Math.random().toString(36).slice(2,6),d,txt,!!good,kn); ru.anon=!!anon; return ru; };
window.npcDbg={NS:function(){ return NS; },MAT:function(){ return MAT; },st:st,slot:slot,lifeEvent:lifeEvent,remember:remember,rumor:rumor,openCard:openCard,closeCard:closeCard,card:function(){ return card; },save:save,callFriend:callFriend,gone:gone,cardActions:cardActions,witnessesAt:witnessesAt,tapWorld:tapWorld,genRes:genRes,get RES(){ return RES; }};
})();

