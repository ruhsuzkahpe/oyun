'use strict';
// takvim.js — gerçek İstanbul takvimi: Ramazan (mahya, iftar topu, davulcu, iftar trafiği, teravih), bayramlar (şeker toplayan çocuklar,
// kapalı esnaf, arefe kalabalığı), yılbaşı (bina ışıkları, meydan çamı, piyango, geri sayım + havai fişek), resmî bayramlar (bayraklar,
// 10 Kasım 09:05 saygı duruşu), parodi derbileri (gerçek fikstür tarihleriyle), maç gecesi şehre etkisi, semt pazarları, konserler,
// mahalle düğünleri, festivaller. Ajanda'ya yaklaşan etkinlikleri verir (takvimYakin). Kayıt 'ys_takvim'.
(function(){
var G=window, KEY='ys_takvim', VER=1;
var TK={v:VER,takim:null,bilet:[],cek:{},res:{},seen:{},bah:{},sor:0};
try{ var o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o&&typeof o==='object') for(var k in o) TK[k]=o[k]; }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(TK)); }catch(e){} }
G.TK=TK;
var H3=3*3600e3, MIN=60e3, HR=3600e3, DAY=864e5;
function NOW(){ return Date.now()+(G.__tkOff||0); } /* test: G.__tkOff ile takvim ileri/geri alınır */
function tsOf(y,m,d,h,mi){ return Date.UTC(y,m-1,d,h||0,mi||0)-H3; }
function ist(ts){ var d=new Date((ts===undefined?NOW():ts)+H3); return {y:d.getUTCFullYear(),mo:d.getUTCMonth()+1,d:d.getUTCDate(),wd:d.getUTCDay(),h:d.getUTCHours(),mi:d.getUTCMinutes(),s:d.getUTCSeconds(),key:d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate()}; }
function dayStart(ts){ var n=ist(ts); return tsOf(n.y,n.mo,n.d); }
function hm(ts){ var n=ist(ts); return ('0'+n.h).slice(-2)+':'+('0'+n.mi).slice(-2); }
function rr(a,b){ return a+Math.random()*(b-a); } function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function hs(s){ var h=2166136261; s=String(s); for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0); }
function rng(seed){ var a=seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
// ================= dini günler (Diyanet; 2026-2027 resmî liste, 2028-2029 hesap ±1 gün) =================
var DINI=[['ramazan',2026,2,19,3,19],['rbayram',2026,3,20,3,22],['kbayram',2026,5,27,5,30],
  ['ramazan',2027,2,8,3,8],['rbayram',2027,3,9,3,11],['kbayram',2027,5,16,5,19],
  ['ramazan',2028,1,28,2,25],['rbayram',2028,2,26,2,28],['kbayram',2028,5,5,5,8],
  ['ramazan',2029,1,16,2,13],['rbayram',2029,2,14,2,16],['kbayram',2029,4,24,4,27]];
function dini(ts){ var t0=dayStart(ts), out={}; for(var i=0;i<DINI.length;i++){ var D=DINI[i], s=tsOf(D[1],D[2],D[3]), e=tsOf(D[1],D[4],D[5]); if(t0>=s&&t0<=e) out[D[0]]=Math.round((t0-s)/DAY)+1; if(D[0]!=='ramazan'&&t0===s-DAY) out.arefe=D[0]; } return out; }
// ================= resmî günler =================
function resmi(n){ var md=n.mo*100+n.d; if(md===429||md===1029||md===519||md===830||md===423) return {k:'bayrak',n:{429:'',1029:'Cumhuriyet Bayramı',519:'Gençlik ve Spor Bayramı',830:'Zafer Bayramı',423:'Ulusal Egemenlik ve Çocuk Bayramı'}[md]}; if(md===1110) return {k:'10kasim',n:'10 Kasım'}; return null; }
function yilbasi(n){ return (n.mo===12&&n.d>=1)||(n.mo===1&&n.d<=6); }
// ================= kulüpler (parodi) + derbi fikstürü =================
var KL={GLT:{n:'Galatepe Aslanları',k:'GLT',s:'Galatepe',c1:'#f4b400',c2:'#c0392b'},FNR:{n:'Fenertepe Kanaryaları',k:'FNR',s:'Fenertepe',c1:'#f4d03f',c2:'#1f3a93'},BST:{n:'Beşiktepe Kartalları',k:'BŞT',s:'Beşiktepe',c1:'#f5f5f5',c2:'#1b1b1b'},KRD:{n:'Karadere Gücü',k:'KRD',s:'Karadere',c1:'#7b1e3a',c2:'#5ab4e8'},MRT:{n:'Martıspor',k:'MRT',s:'Martıspor',c1:'#1abc9c',c2:'#f4f4f4'}};
G.KULUP=KL;
// 2026-27: TFF'nin açıkladığı gerçek derbi tarihleri (ilk 4 kesin), ikinci yarı tarihleri TFF açıklayana dek tahmini
var FIX=[[2026,10,19,20,0,'KRD','BST',1],[2026,10,26,21,30,'GLT','FNR',1],[2026,11,30,21,0,'BST','GLT',1],[2026,12,13,19,0,'FNR','KRD',1],
  [2027,1,24,19,0,'BST','FNR',0],[2027,2,7,20,0,'GLT','KRD',0],[2027,3,14,19,0,'BST','KRD',0],[2027,3,21,19,0,'FNR','GLT',0],[2027,4,25,19,0,'GLT','BST',0],[2027,5,2,19,0,'KRD','FNR',0],[2027,5,9,20,0,'FNR','BST',0],[2027,5,16,19,0,'KRD','GLT',0]];
var PAIRS=[['GLT','FNR'],['BST','GLT'],['FNR','KRD'],['KRD','BST'],['FNR','BST'],['GLT','KRD']];
function derbiler(){ if(derbiler.c) return derbiler.c; var L=FIX.map(function(f){ return {ts:tsOf(f[0],f[1],f[2],f[3],f[4]),h:f[5],a:f[6],kesin:!!f[7]}; });
  // 2027-28 ve sonrası: Ağustos–Mayıs arası her 3. pazar 19:00 (TFF fikstürü çıkınca tablo güncellenir)
  for(var y=2027;y<=2029;y++){ var t=tsOf(y,8,20,19,0), n=0; while(ist(t).wd!==0) t+=DAY; for(;t<tsOf(y+1,5,25);t+=21*DAY){ var p=PAIRS[n%6], sw=Math.floor(n/6)%2; L.push({ts:t,h:sw?p[1]:p[0],a:sw?p[0]:p[1],kesin:false}); n++; } }
  L.sort(function(a,b){ return a.ts-b.ts; }); L.forEach(function(m){ m.id='d'+m.ts; }); derbiler.c=L; return L; }
function sim(m){ if(m._s) return m._s; var R=rng(hs(m.id+m.h+m.a)), g=[], la=m.h==='MRT'?1.5:1.35, lb=1.1;
  function pois(l){ var L=Math.exp(-l), k=0, p=1; do{ k++; p*=R(); }while(p>L&&k<9); return k-1; }
  var a=pois(la), b=pois(lb), i; for(i=0;i<a;i++) g.push({m:1+Math.floor(R()*90),t:'h'}); for(i=0;i<b;i++) g.push({m:1+Math.floor(R()*90),t:'a'}); g.sort(function(x,y){ return x.m-y.m; });
  var sc=['Kara Fırtına','Uzun Kemal','Rüzgâr Ali','Sağ Bek Recep','Kafa Cemil','Topuk Mert','Firikikçi Orhan','Jokey Sami','Tünel Hakan']; g.forEach(function(q){ q.w=sc[Math.floor(R()*sc.length)]; });
  m._s={a:a,b:b,g:g}; return m._s; }
function canliDk(m,now){ var r=(now-m.ts)/MIN; if(r<0) return -1; if(r<=45) return Math.floor(r); if(r<60) return 45; if(r<=105) return Math.floor(r-15); return 91; }
function skor(m,dk){ var S=sim(m), a=0, b=0; S.g.forEach(function(q){ if(q.m<=dk){ if(q.t==='h') a++; else b++; } }); return [a,b]; }
G.takvimDerbi=function(now){ now=now||NOW(); var L=derbiler(); for(var i=0;i<L.length;i++){ var m=L[i]; if(now>=m.ts-4*HR&&now<m.ts+(105+240)*MIN) return m; } return null; };
// ================= semt pazarı, konser, düğün, festival =================
var PAZAR={'Sahil Mahallesi':1,'Merkez Mahallesi':2,'Eski Çarşı':3,'Yeşiltepe':4,'Değirmenbahçe':5,'Çınaraltı':6,'Eski Liman':0};
var GUNN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
var BUYUK={4:'Perşembe Pazarı',6:'Cumartesi Pazarı'}; G.pazarBuyuk=BUYUK;
function pazarBugun(n){ var o=[]; if(BUYUK[n.wd]) o.push(BUYUK[n.wd]); for(var d in PAZAR) if(PAZAR[d]===n.wd) o.push(d); return o; }
var BANDS=['Grup Yokuşbaşı','Vapur Düdüğü Orkestrası','Simit & Çay Trio','Martı Sesleri','Kanto Kızları','Gece Dolmuşu','Tepeüstü Rock','Arabesk Dalgası'];
function konserGun(n){ return n.wd===5||n.wd===6; }
function festival(n){ var md=n.mo*100+n.d; if(md===505||md===506) return {k:'hidrellez',n:'Hıdrellez Şenliği',d:'Çınaraltı\'nda ateş yakılır, üstünden atlanır, dilekler gül dalına asılır.'};
  if(n.mo===4&&n.d<=20) return {k:'lale',n:'Lale Günleri',d:'Parklar rengârenk; çay bahçeleri dolu.'}; if(n.mo===11&&n.d>=15||n.mo===12&&n.d<=10) return {k:'hamsi',n:'Hamsi Şenliği',d:'Eski Liman\'da tezgâhlar, balıkçıda hamsi indirimi.'};
  if(n.mo===10&&n.d>=10&&n.d<=16) return {k:'film',n:'Yeditepe Film Günleri',d:'Açık hava sineması, patlamış mısır kokusu.'}; return null; }
// ================= Ajanda: yaklaşanlar =================
G.takvimYakin=function(gun){ gun=gun||14; var now=NOW(), out=[], t0=dayStart(now);
  derbiler().forEach(function(m){ if(m.ts>now-2*HR&&m.ts<now+gun*DAY){ var H=KL[m.h], A=KL[m.a]; out.push({t:'⚽ DERBİ: '+H.s+' – '+A.s,d:(m.kesin?'Gerçek fikstür tarihi':'Tarih kesinleşmedi')+(TK.takim&&(TK.takim===m.h||TK.takim===m.a)?' · senin takımın!':''),when:m.ts}); } });
  for(var i=0;i<Math.min(gun,10);i++){ var ts=t0+i*DAY+12*HR, n=ist(ts), di=dini(ts);
    if(di.ramazan===1) out.push({t:'🌙 Ramazan başlıyor',d:'İlk sahur gece, mahya yanar, davulcu çıkar',when:t0+i*DAY});
    if(di.arefe) out.push({t:'Arefe — bayram hazırlığı',d:'Çarşı kalabalık, baklava kuyruğu',when:t0+i*DAY+9*HR});
    if(di.rbayram===1||di.kbayram===1) out.push({t:(di.rbayram?'Ramazan':'Kurban')+' Bayramı',d:'Şeker toplayan çocuklar, kapalı esnaf, bayramlaşma',when:t0+i*DAY+8*HR});
    pazarBugun(n).forEach(function(d){ out.push({t:'🧺 '+d+(/Pazarı$/.test(d)?'':' semt pazarı'),d:GUNN[n.wd]+' pazarı · 07:30–18:30',when:t0+i*DAY+7.5*HR,x:pazarYeri(d)&&pazarYeri(d).cx,y:pazarYeri(d)&&pazarYeri(d).cy}); });
    if(konserGun(n)){ var kb=BANDS[hs(n.key)%BANDS.length]; out.push({t:'🎸 Konser: '+kb,d:'Sahil sahnesi · 20:30',when:t0+i*DAY+20.5*HR,x:SAHNE&&SAHNE.x,y:SAHNE&&SAHNE.y}); }
    if(n.wd===6||n.wd===0){ var aile=['Kocabaş','Yıldırım','Demirci','Topal','Şekerci','Kaymak','Bıyıklı'][hs(n.key+'d')%7]; out.push({t:'💍 '+aile+' ailesinin düğünü',d:'Akşam konvoy geçer, yol kesmeye hazır ol',when:t0+i*DAY+19*HR}); }
    var f=festival(n); if(f&&(i===0||festival(ist(ts-DAY))===null||festival(ist(ts-DAY)).k!==f.k)) out.push({t:'🎉 '+f.n,d:f.d,when:t0+i*DAY+10*HR});
    var r=resmi(n); if(r&&r.n) out.push({t:'🇹🇷 '+r.n,d:r.k==='10kasim'?'09:05\'te şehir bir dakika durur':'Binalar bayraklarla donanır',when:t0+i*DAY+(r.k==='10kasim'?9*HR+5*MIN:9*HR)});
    if(n.mo===12&&n.d===31) out.push({t:'🎆 Yılbaşı gecesi',d:'Meydanda geri sayım, havai fişek, piyango çekilişi',when:t0+i*DAY+23*HR+59*MIN}); }
  return out; };
G.TKdbg={derbiler:derbiler,sim:sim,dini:dini,ist:ist,tsOf:tsOf,skor:skor,canliDk:canliDk};
// ================= dünya yerleri =================
var PAZ={}, SAHNE=null, ATES=null, MEYDAN=null, CAMI=null, CAY=null;
function blkTiles(bi,bj){ var o=[]; for(var ty=bj*9+4;ty<=bj*9+7;ty++) for(var tx=bi*9+4;tx<=bi*9+7;tx++) o.push(tget(tx,ty)); return o; }
function openBlock(d,avoid){ var best=null; for(var bj=0;bj<13;bj++) for(var bi=0;bi<13;bi++){ var cx=(bi*9+6)*T, cy=(bj*9+6)*T; if(districtAt(cx,cy)!==d) continue; var tl=blkTiles(bi,bj), ok=tl.filter(function(t){ return t===PARK||t===PLAZA; }).length; if(ok<14) continue; if(avoid&&avoid.some(function(a){ return a&&Math.abs(a.x-cx)<300&&Math.abs(a.y-cy)<300; })) continue; var sc=ok+hs(d+bi+'_'+bj)%5; if(!best||sc>best.sc) best={sc:sc,x:cx,y:cy,bi:bi,bj:bj}; } return best; }
function pazarYeri(d){ if(PAZ[d]!==undefined) return PAZ[d]; var big=/Pazarı$/.test(d); if(big){ var P0=pazarAlani(); if(P0){ PAZ[d]={st:P0.st,cx:P0.cx,cy:P0.cy,d:d,big:true}; return PAZ[d]; } } var cand=[]; for(var bj=0;bj<13;bj++) for(var bi=0;bi<NBX;bi++){ var ty=bj*9+3, ok=true; if(districtAt((bi*9+6)*T,(bj*9+6)*T)!==d) continue; for(var tx=bi*9+3;tx<=bi*9+8;tx++){ if(tget(tx,ty)!==SIDE){ ok=false; break; } } if(ok) cand.push({bi:bi,bj:bj}); }
  if(!cand.length) return PAZ[d]=null; var c=cand[hs(d)%cand.length], ty=c.bj*9+3, st=[]; for(var k=0;k<6;k++) st.push({x:(c.bi*9+3.5+k)*T,y:(ty+0.55)*T,v:(k+hs(d))%4});
  return PAZ[d]={st:st,cx:(c.bi*9+6)*T,cy:(ty+0.5)*T,d:d}; }
G.pazarYeri=pazarYeri;
// büyük pazar alanı: Merkez'de sabit bir blok kenarı, 11 sık tezgâh (Perşembe + Cumartesi aynı alan)
var PALAN=null; function pazarAlani(){ if(PALAN!==null) return PALAN; var cand=[]; for(var bj=0;bj<13;bj++) for(var bi=0;bi<13;bi++){ var ty=bj*9+3, ok=true; if(districtAt((bi*9+6)*T,(bj*9+6)*T)!=='Merkez Mahallesi') continue; for(var tx=bi*9+3;tx<=bi*9+8;tx++){ if(tget(tx,ty)!==SIDE){ ok=false; break; } } if(ok) cand.push({bi:bi,bj:bj}); }
  if(!cand.length) return PALAN=false; var c=cand[(hs('buyukpazar')+1)%cand.length], ty=c.bj*9+3, st=[]; for(var k=0;k<11;k++) st.push({x:(c.bi*9+3.3+k*0.52)*T,y:(ty+0.55)*T,v:k%4,big:1}); return PALAN={st:st,cx:(c.bi*9+6)*T,cy:(ty+0.5)*T}; }
G.pazarAlani=pazarAlani;
onBoot.push(function(){ try{ SAHNE=openBlock('Sahil Mahallesi')||openBlock('Merkez Mahallesi'); ATES=openBlock('Çınaraltı',[SAHNE,G.AN&&AN.cn])||openBlock('Yeşiltepe',[SAHNE]); var f=buildings.filter(function(b){ return b.kind==='fountain'; })[0]; if(f) MEYDAN={x:f.x+f.w/2,y:f.y+f.h/2,b:f}; CAMI=buildings.filter(function(b){ return b.kind==='mosque'; })[0]||null; CAY=(G.places||[]).filter(function(p){ return p.k==='cay'; })[0]||null; for(var d in PAZAR) pazarYeri(d); }catch(e){} });
// ================= anlık durum =================
var S={n:null,di:{},yb:false,res:null,derbi:null,ezan:null,iftar:0,imsak:0,t:0};
function durum(){ var now=NOW(); S.now=now; S.n=ist(now); S.di=dini(now); S.yb=yilbasi(S.n); S.res=resmi(S.n); S.derbi=G.takvimDerbi(now); S.fest=festival(S.n); S.pazar=pazarBugun(S.n); S.konser=konserGun(S.n)&&S.n.h*60+S.n.mi>=20*60+15&&S.n.h<24;
  var E=G.ezanGun?ezanGun(now):null; if(E){ var ak=E.filter(function(e){ return e.k==='aksam'; })[0], im=E.filter(function(e){ return e.k==='imsak'; })[0], ya=E.filter(function(e){ return e.k==='yatsi'; })[0]; var sh=0; S.iftar=ak?ak.ts+sh:0; S.imsak=im?im.ts+sh:0; S.yatsi=ya?ya.ts+sh:0; } }
G.takvimDurum=function(){ if(!S.n) durum(); return S; };
// ================= süsler (bina sprite'larına) =================
PX.decoKey=function(b){ if(!S.n) return ''; var k=''; if(S.di.ramazan&&b.kind==='mosque') k+='r'; if(S.yb&&b.kind!=='mosque'&&b.kind!=='stadium'&&b.kind!=='containers'&&b.kind!=='insaat'&&b.kind!=='fountain') k+='y';
  if(S.res&&(S.res.k==='bayrak'||S.res.k==='10kasim')&&(b.kind==='flat'||b.kind==='tiled'||b.kind==='police'||b.kind==='hospital')&&hs(b.x+'_'+b.y)%3!==0) k+=S.res.k==='10kasim'?'h':'t';
  var M=S.derbi; if(M&&!k&&(b.kind==='flat'||b.kind==='tiled')&&hs(b.x+'|'+b.y)%4===0&&NOW()>M.ts-4*HR) k+='f'+(hs(b.y+'f'+b.x)%2?M.h:M.a); return k; };
function cloneCv(c){ var n=document.createElement('canvas'); n.width=c.width; n.height=c.height; if(c) n.getContext('2d').drawImage(c,0,0); return n; }
function topEdge(c){ var w=c.width, h=c.height, d=c.getContext('2d').getImageData(0,0,w,h).data, top=new Int16Array(w); for(var x=0;x<w;x++){ top[x]=-1; for(var y=0;y<h;y++){ if(d[(y*w+x)*4+3]>120){ top[x]=y; break; } } } return top; }
var BULB=['#ff4d4d','#ffd23f','#4dd2ff','#7dff6a','#ff7ae0','#ffffff'];
PX.decorate=function(b,mode,sp,xk){ if(!sp||!sp.c) return sp; var c=cloneCv(sp.c), g=c.getContext('2d'), e=sp.e?cloneCv(sp.e):null, eg, night=mode&1;
  function E(){ if(!e){ e=document.createElement('canvas'); e.width=c.width; e.height=c.height; } eg=e.getContext('2d'); return eg; }
  var top=null;
  if(xk.indexOf('y')>=0){ top=top||topEdge(sp.c); E(); var n=0; for(var x=2;x<c.width-2;x+=3){ var y=top[x]; if(y<0) continue; var col=BULB[(n++)%BULB.length]; g.fillStyle='#2a2230'; g.fillRect(x-1,y,3,1); g.fillStyle=col; g.fillRect(x,y+1,1,1); if(night){ eg.fillStyle=col; eg.fillRect(x,y+1,1,1); } }
    // cephe boyunca sarkan ışık şeritleri
    for(var s=0;s<3;s++){ var x0=Math.floor(c.width*(0.2+s*0.3)), yy=top[x0]; if(yy<0) continue; for(var k=0;k<22;k+=2){ var yk=yy+3+k, xk2=x0+((k>>1)%2); if(yk>=c.height) break; var cc=BULB[(s+k)%BULB.length]; g.fillStyle=cc; g.fillRect(xk2,yk,1,1); if(night){ eg.fillStyle=cc; eg.fillRect(xk2,yk,1,1); } } } }
  if(xk.indexOf('t')>=0||xk.indexOf('h')>=0||xk[0]==='f'){ var yarim=xk.indexOf('h')>=0; top=top||topEdge(sp.c); var cols=xk[0]==='f'&&KL[xk.slice(1)]?[KL[xk.slice(1)].c1,KL[xk.slice(1)].c2]:null; var nf=0;
    for(var x2=Math.floor(c.width*0.25);x2<c.width*0.8&&nf<2;x2+=Math.floor(c.width*0.3)){ var y2=top[x2]; if(y2<0) continue; var fy=y2+6; g.fillStyle='#3a3540'; g.fillRect(x2,fy-1,1,13); if(yarim){ g.fillRect(x2,fy-7,1,6); fy+=4; } /* 10 Kasım: yarıya indirilmiş bayrak */
      if(cols){ g.fillStyle=cols[0]; g.fillRect(x2+1,fy,9,3); g.fillStyle=cols[1]; g.fillRect(x2+1,fy+3,9,3); }
      else { g.fillStyle='#e30a17'; g.fillRect(x2+1,fy,11,7); g.fillStyle='#ffffff'; g.fillRect(x2+3,fy+2,2,3); g.fillRect(x2+4,fy+1,2,1); g.fillRect(x2+4,fy+5,2,1); g.fillStyle='#e30a17'; g.fillRect(x2+4,fy+2,2,3); g.fillStyle='#ffffff'; g.fillRect(x2+7,fy+3,1,1); g.fillRect(x2+6,fy+3,1,1); g.fillRect(x2+8,fy+3,1,1); g.fillRect(x2+7,fy+2,1,1); g.fillRect(x2+7,fy+4,1,1); }
      nf++; } }
  if(xk.indexOf('r')>=0&&b.kind==='mosque'){ top=top||topEdge(sp.c); var tops=[]; for(var x3=0;x3<c.width;x3++) if(top[x3]>=0) tops.push([top[x3],x3]); tops.sort(function(a,q){ return a[0]-q[0]; });
    var m1=tops[0], m2=null; for(var i=1;i<tops.length;i++){ if(Math.abs(tops[i][1]-m1[1])>30&&tops[i][0]<m1[0]+40){ m2=tops[i]; break; } }
    if(m1&&m2){ var A1=m1[1]<m2[1]?m1:m2, B1=m1[1]<m2[1]?m2:m1, xa=A1[1], xb=B1[1], ya=A1[0]+16, yb2=B1[0]+16; E(); var span=xb-xa, txt=span>110?'HOŞ GELDİN RAMAZAN':span>70?'ON BİR AYIN SULTANI':'RAMAZAN';
      if(PX.textW&&PX.textW(txt)>span-10) txt=PX.textW('RAMAZAN')<span-10?'RAMAZAN':'AMİN';
      function ly(t){ return Math.round(ya+(yb2-ya)*t+Math.sin(t*Math.PI)*5); }
      for(var x4=xa+3;x4<=xb-3;x4++){ var t=(x4-xa)/span; g.fillStyle='#4a4038'; g.fillRect(x4,ly(t),1,1); if(x4%3===0){ g.fillStyle=night?'#ffe08a':'#cdbb8a'; g.fillRect(x4,ly(t)+1,1,1); if(night){ eg.fillStyle='#ffe9a0'; eg.fillRect(x4,ly(t)+1,1,1); } } }
      var tw=PX.textW?PX.textW(txt):txt.length*4, tx0=Math.round((xa+xb)/2-tw/2), ty0=ly(0.5)+4; if(PX.microText) PX.microText(txt,function(px,py){ var lc=tx0+Math.floor(px/4)*4+1, yy=ty0+py+Math.round(ly((lc-xa)/span)-ly(0.5)); g.fillStyle=night?'#fff1b8':'#d8c89a'; g.fillRect(tx0+px,yy,1,1); if(night){ eg.fillStyle='#fff3c0'; eg.fillRect(tx0+px,yy,1,1); } });
      } }
  return {c:c,e:e||sp.e,ox:sp.ox,oy:sp.oy,w:sp.w,h:sp.h}; };
// süs anahtarı değişince sprite'lar kendiliğinden yeniden kurulur (bSprite anahtarı decoKey içerir)
// ================= piksel eşyalar =================
var INK='#1b1424';
function stallSpr(v){ var AW=[['#e8434f','#ffffff'],['#2f7fd1','#ffffff'],['#f4b03e','#7a3e20'],['#3fae3f','#f3e6c8']][v], PR=[['#e8434f','#c0392b','#3fae3f'],['#f4a020','#ffd23f','#e8701a'],['#3fae3f','#7a2a6a','#2f8a2f'],['#f3e6c8','#d9b67a','#a0d860']][v];
  return PX.spr('tk_stall'+v,26,24,function(r,L){ r(2,10,1,13,'#5a4630'); r(23,10,1,13,'#5a4630'); for(var i=0;i<24;i+=4){ r(1+i,3,4,6,AW[0]); r(3+i,3,2,6,AW[1]); } r(1,8,24,1,'#00000033'); r(0,9,26,1,AW[0]);
    r(3,14,20,5,'#8a6844'); r(3,14,20,1,'#a88a5a'); r(3,19,20,4,'#6b4a2e'); for(var k=0;k<9;k++){ r(4+k*2,12+(k%2),2,2,PR[k%3]); } r(5,11,1,1,'#ffffff55'); r(16,11,2,1,'#ffffff55');
    r(21,16,4,6,'#c8a165'); r(21,16,4,1,'#e0c08a'); r(1,17,4,5,'#c8a165'); r(2,15,2,2,PR[1]); }); }
function stageSpr(){ return PX.spr('tk_stage',70,54,function(r,L){ r(4,34,62,12,'#2a2230'); r(4,34,62,2,'#4a3d5c'); r(6,46,58,6,'#1b1424'); for(var i=0;i<6;i++) r(8+i*10,47,6,3,'#33293e');
    r(3,4,2,32,'#7a8290'); r(65,4,2,32,'#7a8290'); r(3,3,64,3,'#9aa3ad'); for(var k=5;k<65;k+=4) r(k,4,1,1,'#55606a');
    var LC=['#ff4d4d','#4dd2ff','#ffd23f','#ff7ae0','#7dff6a']; for(var j=0;j<5;j++){ r(10+j*12,6,4,3,'#20242a'); L(11+j*12,8,2,1,LC[j]); }
    r(6,22,7,12,'#14101c'); r(7,24,5,4,'#3a3540'); r(7,29,5,4,'#3a3540'); r(57,22,7,12,'#14101c'); r(58,24,5,4,'#3a3540'); r(58,29,5,4,'#3a3540');
    L(20,10,30,6,'#2a1a3a'); if(PX.microText) PX.microText('KONSER',function(x,y){ L(24+x,11+y,1,1,'#ffd23f'); }); }); }
function treeSpr(f){ return PX.spr('tk_tree'+f,34,62,function(r,L){ var G2=['#1f5a32','#2a7a42','#17482a']; for(var y=8;y<54;y++){ var w=Math.floor(2+(y-8)*0.32+((y%8)<3?0:-1)); r(17-w,y,w*2+1,1,G2[(y>>2)%3]); r(17-w,y,2,1,'#123a22'); }
    r(15,54,5,6,'#5a3a22'); r(11,58,13,4,'#a8322a'); r(11,58,13,1,'#d0504a'); for(var i=0;i<26;i++){ var yy=12+Math.floor(i*1.6), ww=Math.floor(2+(yy-8)*0.32), xx=17+Math.round(Math.sin(i*2.1)*(ww-1)), col=BULB[(i+f)%BULB.length]; if((i+f)%2) L(xx,yy,1,1,col); else r(xx,yy,1,1,'#3a3a3a'); }
    for(var g=0;g<4;g++) r(12+g*3,48-g*10,6-g,1,'#f4d03f'); L(16,2,3,3,'#ffe066'); L(17,0,1,7,'#ffe066'); L(14,3,7,1,'#ffe066'); L(15,1,1,1,'#fff6c8'); L(19,5,1,1,'#fff6c8'); }); }
function fireSpr(f){ return PX.spr('tk_fire2'+f,32,36,function(r,L){ // çatılmış kütükler + taş halka + büyük alev
  r(3,29,26,4,'#4a4a52'); r(5,28,22,1,'#6a6a72'); r(1,31,4,3,'#5a5a62'); r(27,31,4,3,'#5a5a62'); r(6,33,20,2,'#3a3a42');
  r(5,25,22,3,'#5a3a22'); r(7,23,18,2,'#7a4a2a'); r(9,21,4,8,'#6a4024'); r(19,21,4,8,'#6a4024'); r(14,20,4,9,'#7a4a2a'); r(5,26,22,1,'#2a1a10');
  var F=['#fff6b0','#ffd23f','#ffb43c','#ff6a2a','#d8321a'];
  for(var y=2;y<26;y++){ var w=Math.floor((y-2)*0.42+(Math.sin(y*1.3+f*2.1)>0?1:0)); if(y>21) w=Math.min(w,9); var sh=Math.round(Math.sin(y*0.6+f*1.7)*1.2);
    for(var x=-w;x<=w;x++){ var d=Math.abs(x)/(w+1)*0.9+((26-y)/26)*0.65; L(16+x+sh,y,1,1,F[Math.min(4,Math.floor(d*3.1))]); } }
  L(15+(f%2),0,1,2,'#ffb43c'); L(11-(f%2),5,1,1,'#ffd23f'); L(21+(f%2),7,1,1,'#ff8a3c'); });
}
function davulSpr(b){ return PX.spr('tk_dav'+b,13,24,function(r,L){ // göğüste davul + tokmak + fes
  r(4,0,4,3,'#b0182a'); r(5,0,1,1,'#1b1b1b'); r(4,3,4,1,'#5a0a14');
  r(2,11,9,7,'#c0392b'); r(2,11,9,1,'#f3e6c8'); r(2,17,9,1,'#f3e6c8'); r(1,12,1,5,'#e8d8b0'); r(11,12,1,5,'#d8c8a0'); for(var i=0;i<4;i++){ r(3+i*2,12+(i%2),1,4,'#f3e6c8'); } r(2,10,1,2,'#3a2a1a'); r(10,10,1,2,'#3a2a1a');
  if(b){ r(0,7,2,1,'#6a4a2a'); r(0,6,1,2,'#3a2a1a'); r(11,13,2,1,'#6a4a2a'); } else { r(0,12,2,1,'#6a4a2a'); r(0,11,1,2,'#3a2a1a'); r(11,9,2,1,'#6a4a2a'); r(12,8,1,1,'#3a2a1a'); } }); }
function piyangoSpr(){ return PX.spr('tk_piy',22,30,function(r,L){ r(3,12,16,14,'#c0392b'); r(3,12,16,2,'#e05a4a'); r(4,15,14,9,'#f3e6c8'); for(var i=0;i<5;i++) r(5+i*3,16,2,7,['#ffd23f','#7ad66a','#5ab4e8','#ff7aa8','#f4b03e'][i]); r(10,0,2,12,'#5c6370'); L(4,2,14,7,'#ffd23f'); if(PX.microText) PX.microText('PİYANGO',function(x,y){ r(5+x/2|0,4+y/2|0,1,1,'#7a1a10'); }); r(4,26,3,4,'#2a2a2a'); r(15,26,3,4,'#2a2a2a'); }); }
var BAND=[], CROWD=[], SELL=[], LBL=[];
function xped(arr,x,y,o){ var p={x:x,y:y,a:Math.PI/2,ph:Math.random()*4,state:'idle',hp:100,id:Math.random(),col:o.col||pk(['#c0392b','#2980b9','#27ae60','#8e44ad','#f39c12','#16a085','#d35400']),pants:o.pants||pk(['#2c3e50','#34495e','#3b3b4f','#5a4a3a']),hair:o.hair,skin:o.skin||pk(['#e0ac85','#c68c5e','#f1c27d']),scarf:o.scarf||null,kid:!!o.kid,tk:1}; G.pxExtraPeds=G.pxExtraPeds||[]; pxExtraPeds.push(p); arr.push(p); return p; }
function clearX(arr){ if(!arr.length) return; G.pxExtraPeds=(G.pxExtraPeds||[]).filter(function(p){ return arr.indexOf(p)<0; }); arr.length=0; }
G.pxExtraPeds=G.pxExtraPeds||[];
var VIS={pazar:null,konser:false,ates:false,agac:false,piy:false};
PX.itemHooks=PX.itemHooks||[];
PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ var i, st;
  function inV(x,y){ return x>=wx0-60&&x<=wx1+60&&y>=wy0-60&&y<=wy1+60; }
  if(DAV&&DAV.tkDav&&DAV.state!=='dead'&&inV(DAV.x,DAV.y)){ if(!DAV._dvo) DAV._dvo={draw:function(ax,ex,u,v,night){ var b=Math.floor((G.time||0)/0.21)%2; PX.blitS(ax,ex,davulSpr(b),u,v,night,6,20); }}; push(DAV.x,DAV.y+3,6,DAV._dvo); }
  if(VIS.pazar){ VIS.pazar.forEach(function(P){ for(i=0;i<P.st.length;i++){ st=P.st[i]; if(!inV(st.x,st.y)) continue; if(!st._o) st._o={draw:function(ax,ex,u,v,night,o){ PX.pshadow(ax,u,v,12); PX.blitS(ax,ex,stallSpr(o.v),u,v,night,13,23); },v:st.v}; push(st.x,st.y,10,st._o); } }); }
  if(VIS.konser&&SAHNE&&inV(SAHNE.x,SAHNE.y)){ if(!SAHNE._o) SAHNE._o={draw:function(ax,ex,u,v,night){ PX.blitS(ax,ex,stageSpr(),u,v,night,35,50); if(night){ var t=G.time||0; ex.globalCompositeOperation='lighter'; for(var j=0;j<3;j++){ var a=Math.sin(t*1.3+j*2)*0.5; ex.fillStyle=['rgba(255,80,80,.25)','rgba(80,200,255,.25)','rgba(255,220,80,.25)'][j]; ex.beginPath(); ex.moveTo(u-20+j*20,v-44); ex.lineTo(u-30+j*20+a*30,v+10); ex.lineTo(u-14+j*20+a*30,v+10); ex.fill(); } ex.globalCompositeOperation='source-over'; } }}; push(SAHNE.x,SAHNE.y-60,30,SAHNE._o); }
  if(VIS.ates&&ATES&&inV(ATES.x,ATES.y)){ if(!ATES._o) ATES._o={draw:function(ax,ex,u,v,night){ var f=Math.floor((G.time||0)*8)%3; PX.blitS(ax,ex,fireSpr(f),u,v,night,16,32); if(!night){ } }}; push(ATES.x,ATES.y,16,ATES._o); }
  if(VIS.agac&&MEYDAN&&inV(MEYDAN.x,MEYDAN.y)){ if(!MEYDAN._o) MEYDAN._o={draw:function(ax,ex,u,v,night){ var f=Math.floor((G.time||0)*1.6)%2; PX.pshadow(ax,u,v,12); PX.blitS(ax,ex,treeSpr(f),u,v,night,17,61); }}; push(MEYDAN.x+80,MEYDAN.y+80,14,MEYDAN._o); }
  if(VIS.piy&&MEYDAN&&inV(MEYDAN.x,MEYDAN.y)){ if(!MEYDAN._p) MEYDAN._p={draw:function(ax,ex,u,v,night){ PX.pshadow(ax,u,v,9); PX.blitS(ax,ex,piyangoSpr(),u,v,night,11,29); }}; push(MEYDAN.x-90,MEYDAN.y+70,8,MEYDAN._p); }
});
// havai fişek + iftar topu dumanı (sanat pikselinde)
var FW=[], SMK=[], FL=[];
worldTopHooks.push(function(vis){ if(!SMK.length||!(G.PX&&PX.isOn)) return; var c=ctx, i; c.save(); c.setTransform(1,0,0,1,0,0);
  for(i=0;i<SMK.length;i++){ var s=SMK[i], u=PX.ax(s.x,s.y), v=PX.ay(s.x,s.y)-s.z, a=Math.max(0,1-s.t/s.L); c.fillStyle=s.big?'rgba('+(120+Math.round(s.t*14))+','+(116+Math.round(s.t*14))+','+(112+Math.round(s.t*14))+','+(0.85*a).toFixed(2)+')':'rgba(230,226,220,'+(0.7*a).toFixed(2)+')'; var r=Math.round((s.big?3:2)+s.t*(s.big?4:3)); c.fillRect(u-r,v-r,r*2,r*2); c.fillRect(u-r-1,v-r+1,r*2+2,r*2-2); }
  c.restore(); });
G.postLightHooks=G.postLightHooks||[];
/* havai fişek ışıktan sonra çizilir: gece karanlığında parlak kalır */
postLightHooks.push(function(vis){ if((!FW.length&&!FL.length)||!(G.PX&&PX.isOn)) return; var c=ctx, i; c.save(); c.setTransform(1,0,0,1,0,0);
  for(i=FL.length-1;i>=0;i--){ var fl=FL[i]; fl.t+=1/60; if(fl.t>0.5){ FL.splice(i,1); continue; } var fu=PX.ax(fl.x,fl.y), fv=PX.ay(fl.x,fl.y)-20, fr=Math.round(6+fl.t*30); c.globalAlpha=1-fl.t*2; c.fillStyle='#fff3c0'; c.fillRect(fu-fr,fv-fr/2,fr*2,fr); c.fillStyle='#ffb43c'; c.fillRect(fu-fr/2,fv-fr/4,fr,fr/2); c.globalAlpha=1; }
  for(i=0;i<FW.length;i++){ var f=FW[i], u2=PX.ax(f.x,f.y), v2=PX.ay(f.x,f.y);
    if(f.ph===0){ c.fillStyle='#fff6c8'; c.fillRect(u2,Math.round(v2-f.z*0.5),1,2); c.fillStyle='rgba(255,200,120,.5)'; c.fillRect(u2,Math.round(v2-f.z*0.5)+2,1,4); c.fillStyle='rgba(255,160,80,.25)'; c.fillRect(u2,Math.round(v2-f.z*0.5)+6,1,4); }
    else { c.globalCompositeOperation='lighter'; var k=f.t/f.L, n=f.n, cy0=v2-f.z*0.5, rr2=f.r*(1-Math.pow(1-Math.min(1,k*1.6),3)), dr=k*k*14;
      if(k<0.18){ c.globalAlpha=(0.18-k)/0.18*0.5; c.fillStyle=f.c; var gr=Math.round(f.r*0.7); c.fillRect(u2-gr,Math.round(cy0)-gr/2,gr*2,gr); c.fillStyle='#fff6d8'; c.fillRect(u2-3,Math.round(cy0)-2,6,4); }
      for(var j=0;j<n;j++){ var ang=j/n*Math.PI*2+(f.sp||0), ca=Math.cos(ang), sa=Math.sin(ang)*0.8; c.fillStyle=j%3?f.c:f.c2;
        for(var q=0;q<3;q++){ var rq=rr2*(1-q*0.12), px=Math.round(u2+ca*rq), py=Math.round(cy0+sa*rq+dr*(1+q*0.15)); c.globalAlpha=Math.max(0,(1-k)*(1-q*0.3)); var sz=(q===0&&k<0.55)?2:1; c.fillRect(px,py,sz,sz); }
        if(k>0.6&&((j*7+Math.floor(f.t*20))%5===0)){ c.globalAlpha=Math.max(0,1-k)*1.4; c.fillStyle='#ffffff'; c.fillRect(Math.round(u2+ca*rr2*1.05),Math.round(cy0+sa*rr2*1.05+dr*1.2),1,1); } }
      c.globalAlpha=1; c.globalCompositeOperation='source-over'; } }
  c.restore(); });
function fwLaunch(x,y){ var o=rr(-160,160); FW.push({x:x+o+rr(40,170),y:y-o+rr(40,170),z:0,vz:rr(170,240),ph:0,t:0,L:rr(1.1,1.6),r:rr(16,30),n:28+Math.floor(Math.random()*14),sp:Math.random(),c:pk(BULB),c2:pk(BULB)}); }
function boom(vol,low){ if(!G.actx||G.muted) return; try{ var n=actx.sampleRate*1.2, buf=actx.createBuffer(1,n,actx.sampleRate), d=buf.getChannelData(0); for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,low?2.2:4); var s=actx.createBufferSource(); s.buffer=buf; var f=actx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=low?260:1400; var g=actx.createGain(); g.gain.value=vol*(G.sfxVol!==undefined?sfxVol:1); s.connect(f); f.connect(g); g.connect(actx.destination); s.start(); }catch(e){} }
function drum(vol,hi){ if(!G.actx||G.muted||vol<0.01) return; try{ var t=actx.currentTime, o=actx.createOscillator(), g=actx.createGain(); o.type='sine'; o.frequency.setValueAtTime(hi?190:95,t); o.frequency.exponentialRampToValueAtTime(hi?120:48,t+0.18); g.gain.setValueAtTime(vol*(G.sfxVol!==undefined?sfxVol:1),t); g.gain.exponentialRampToValueAtTime(0.001,t+(hi?0.12:0.3)); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t+0.35); }catch(e){} }
function horn(vol){ if(!G.actx||G.muted||vol<0.01) return; try{ var t=actx.currentTime, o=actx.createOscillator(), o2=actx.createOscillator(), g=actx.createGain(); o.type='square'; o2.type='square'; o.frequency.value=392; o2.frequency.value=494; g.gain.setValueAtTime(vol*0.25*(G.sfxVol!==undefined?sfxVol:1),t); g.gain.setValueAtTime(0.0001,t+0.32); o.connect(g); o2.connect(g); g.connect(actx.destination); o.start(t); o2.start(t); o.stop(t+0.34); o2.stop(t+0.34); }catch(e){} }
G.tkHorn=horn; G.tkBoom=boom;
// ================= takım seçimi =================
function takimSor(){ if(TK.takim||!G.smsGel) return; TK.sor=NOW(); save();
  var acts=['GLT','FNR','BST','KRD'].map(function(k){ return {t:KL[k].s,fn:function(){ TK.takim=k; save(); smsGel('Kuzen Sinan',k==='KRD'?'Karadere mi? Abi sen İstanbul\'da Karadere tutan tek adamsın, saygı duyuyorum.':KL[k].s+'! Tamam, derbi akşamı formanı giy. Kahvede yer tuttum.',{}); if(G.rep2) rep2('mahalle',1,'Takımını söyledin: '+KL[k].s); }}; });
  acts.push({t:'Sadece Martıspor',fn:function(){ TK.takim='MRT'; save(); smsGel('Kuzen Sinan','Mahalle takımı aşkı başka. Martıspor maçında statta buluşuruz.',{}); }});
  smsGel('Kuzen Sinan','Abi derbi haftası geliyor, kahvede herkes soruyor: sen hangi takımdandın?',{acts:acts}); }
// ================= maç sonrası şehir =================
var AFT=null; // {w:kazanan|null, l:kaybeden|null, mine:'win'|'lose'|'draw'|null, until, conv, kav, t}
var WIN_L=['Şampiyon biziz!','Bu gece kimse uyumuyor!','Korna serbest, muhtar da bizden!','Bir tur daha atalım meydana!','Çaylar benden bu gece!'];
var LOSE_L=['Hakem satıldı, belli.','Bu takım bana yaramıyor artık.','Kimse konuşmasın benimle bu akşam.','Ah o penaltı, ah...','Seneye... hep seneye.'];
var TEASE=['Ooo kimleri görüyorum, yenilen takımın taraftarı!','Bu akşam formanı çıkarsan iyi olur abi.','Üzülme, seneye belki olur.'];
function tag(k){ return '@'+KL[k].s.replace(/\s/g,'')+'Tribün'; }
function sonrasi(w,l,mineK,title){ var mine=mineK?(w?(mineK===w?'win':'lose'):'draw'):null; AFT={w:w,l:l,mine:mine,until:NOW()+3*HR,conv:0,kav:0,t:2};
  if(w){ var C=KL[w]; toast('🎉 '+C.s+' kazandı! '+(mine==='win'?'Senin takımın! Çay ocağında çaylar bu gece bedava, esnaf indirimde.':mine==='lose'?'Senin takımın kaybetti... sokakta laf yiyeceksin.':'Galibiyet konvoyu sokaklarda.'),4.2);
    if(G.haber) haber(title,(mine==='win'?'Hüseyin\'in Çay Ocağı "maç şerefine" çayları bedava dağıtıyor; esnaf yüzde on indirimde. ':'')+C.s+' taraftarı gece yarısına kadar korna çaldı; '+(l?KL[l].s+' taraftarı sessizce dağıldı.':''),'Spor');
    if(G.civilPost){ civilPost(tag(w),pk(WIN_L)+' #'+C.k,{good:true,likes:40+Math.floor(Math.random()*200)}); if(l) civilPost(tag(l),pk(LOSE_L)+' #'+KL[l].k,{good:false}); }
    if(G.rep2){ if(mine==='win') rep2('mahalle',1,'Maç gecesi sevinci: '+C.s); } }
  else { toast('Berabere! Kimse tam sevinemedi, kimse tam üzülemedi.',3.5); if(G.haber) haber(title,'Kahvelerde "bir puan bir puandır" sesleri.','Spor'); }
  if(G.olayYaz) olayYaz('mac',title+(w?' — '+KL[w].s+' kazandı':' — berabere'),{big:!!mine}); }
G.tkSonrasi=sonrasi;
// bedava çay + esnaf indirimi (kazandıysan)
onBoot.push(function(){ var om=G.openMenu; if(om&&!om._tk){ G.openMenu=function(m){ try{ if(AFT&&AFT.mine==='win'&&NOW()<AFT.until&&m&&/çay/i.test(m.title||'')&&m.items) m.items.forEach(function(it){ if(/çay/i.test(it.t)&&it.price>0&&!it._tk){ it._tk=1; it.price=0; it.t+=' — BEDAVA (maç şerefine)'; } }); }catch(e){} return om.apply(this,arguments); }; G.openMenu._tk=1; }
  var od=G.orgDiscount; G.orgDiscount=function(n){ var r=od?od(n):1; if(AFT&&AFT.mine==='win'&&NOW()<AFT.until) r*=0.9; if(S.di&&(S.di.rbayram||S.di.kbayram)) r*=0.95; return r; }; });
// ================= Ramazan: davulcu =================
var DAV=null;
function yakinKaldirim(x,y,a,b){ var cx=Math.floor(x/T), cy=Math.floor(y/T), R=Math.ceil(b/T), best=[]; for(var ty=cy-R;ty<=cy+R;ty++) for(var tx=cx-R;tx<=cx+R;tx++){ if(tget(tx,ty)!==SIDE) continue; var px=(tx+.5)*T, py=(ty+.5)*T, d=dist(px,py,x,y); if(d>=a&&d<=b) best.push({x:px,y:py}); } return best.length?best[Math.floor(Math.random()*best.length)]:null; }
function davulcu(){ var pt=yakinKaldirim(pl.x,pl.y,70,150); if(!pt) return null; var p=makePed(pt.x,pt.y,false); if(!p) return null; if(peds.indexOf(p)<0) peds.push(p); p.keep=true; p.col='#7a1a2a'; p.pants='#1b1b1b'; p.name='Davulcu Rıfat'; p.tkDav=true; p.sp=34; p._plk=null; return p; }
var MANI=['Davulumun sesine, uyan uyan sahura!','Bu gece kadir gecesi, açılır göğün kapısı...','Ey cemaat uyanın, sahur vakti geldi!','Ramazan ayı geldi, gönüller nur doldu!','Kalk kalk sahura, geçmesin vakit!'];
var dvT=0;
function davUpd(dt){ var on=S.di.ramazan&&S.imsak&&S.now>S.imsak-150*MIN&&S.now<S.imsak-20*MIN; if(S.di.rbayram===1&&S.n.h>=9&&S.n.h<13) on=true;
  if(!on){ if(DAV){ DAV.keep=false; DAV.tkDav=false; DAV=null; } return; }
  if(!DAV||peds.indexOf(DAV)<0||DAV.state==='dead'){ DAV=davulcu(); if(DAV&&!TK.seen['dav'+S.n.key]){ TK.seen['dav'+S.n.key]=1; save(); toast(S.di.rbayram?'Davulcu bayram bahşişine çıkmış: "Bayramınız mübarek!"':'🥁 Davulcu sokakta: sahura kalkın!',3); } return; }
  var d=dist(DAV.x,DAV.y,pl.x,pl.y); if(d>1400){ DAV.x=pl.x+rr(-300,300); DAV.y=pl.y+rr(-300,300); var sp=yakinKaldirim(pl.x,pl.y,200,360); if(sp){ DAV.x=sp.x; DAV.y=sp.y; } }
  dvT-=dt; if(dvT<=0){ dvT=0.42; var vol=Math.max(0,0.5-d/1600); var b=(Math.floor((G.time||0)/0.42))%4; drum(vol,b===1||b===3); if(Math.random()<0.02) DAV.say=pk(MANI), DAV.sayT=3.5; } }
interactProviders.push(function(){ if(!DAV||pl.veh||dist(pl.x,pl.y,DAV.x,DAV.y)>60) return null; var k='bah'+S.n.key; if(TK.bah[k]) return null; return {label:'Davulcuya bahşiş (₺20)',pri:4,x:DAV.x,y:DAV.y,fn:function(){ if(money<20){ toast('Bahşişe bile yetmiyor...',2); return; } money-=20; TK.bah[k]=1; save(); DAV.say='Allah razı olsun, bereketli olsun!'; DAV.sayT=3; if(G.rep2) rep2('mahalle',2,'Davulcuya bahşiş'); if(G.npcWitness) try{ npcWitness('bahsis',DAV.x,DAV.y); }catch(e){} }}; });
// ================= Ramazan: iftar topu + trafik =================
function isoVis(x,y,top){ if(!(G.PX&&PX.isOn&&PX.K)) return onScreen(x,y,-40); var u=PX.ax(x,y), v=PX.ay(x,y), aw=W/PX.K, ah=H/PX.K; return u>aw*0.25&&u<aw*0.8&&v>ah*(top?0.3:0.35)&&v<(top?ah*0.55:ah*0.85); }
function iftarTopu(){ var hx=CAMI?CAMI.x+CAMI.w+60:pl.x+300, hy=CAMI?CAMI.y+10:pl.y-200; if(!isoVis(hx,hy)){ var CND=[[-120,-200],[-60,-140],[0,-120],[-160,-100],[60,-60]]; for(var ci=0;ci<CND.length;ci++){ if(isoVis(cam.x+CND[ci][0],cam.y+CND[ci][1],1)){ hx=cam.x+CND[ci][0]; hy=cam.y+CND[ci][1]; break; } } } /* top tepeden atılır; uzaktaysan ufukta duman görünür */ for(var i=0;i<34;i++) SMK.push({x:hx+rr(-16,16),y:hy+rr(-16,16),z:rr(4,30),t:rr(0,0.8),L:rr(5,8),vz:rr(5,12),big:1}); FL.push({x:hx,y:hy,t:0});
  var d=dist(pl.x,pl.y,hx,hy); boom(Math.max(0.15,0.9-d/3000),true); cam.shake=Math.max(cam.shake||0,d<1500?4:2); toast('💥 İftar topu atıldı! Afiyet olsun.',3.2);
  for(var k=0;k<peds.length;k++){ var p=peds[k]; if(p.state==='walk'&&dist(p.x,p.y,pl.x,pl.y)<500&&Math.random()<0.25){ p.say=pk(['Top atıldı, hadi eve!','Hurma nerede hurma?','Pideyi unuttum!','Allah kabul etsin.']); p.sayT=3; p.sp=Math.max(p.sp||40,80); } }
  if(G.haber) haber('İftar topu atıldı ('+hm(S.iftar)+')','Sokaklar bir anda boşaldı; fırınların önündeki pide kuyruğu da dağıldı.','Takvim',{push:false,key:'iftar'+S.n.key}); }
var IFT_V=['Çekil kardeşim, iftara yetişeceğim!','Pide soğuyacak, pide!','Oruçluyum, sinirimi bozma!','Beş dakika kaldı, beş!','Ezana yetişelim abi!'];
function iftarUpd(dt){ if(!S.di.ramazan||!S.iftar) return; var r=(S.now-S.iftar)/MIN, kk=S.n.key;
  if(r>-31&&r<-29&&!TK.seen['i30'+kk]){ TK.seen['i30'+kk]=1; save(); toast('İftara 30 dakika: yollar kilitlenmeye başladı, fırınlarda pide kuyruğu.',3.2); }
  if(r>=0&&r<2&&!TK.seen['top'+kk]){ TK.seen['top'+kk]=1; save(); iftarTopu(); }
  if(r>-45&&r<0){ var n=0; for(var i=0;i<vehicles.length;i++) if(vehicles[i].driver==='npc') n++; if(n<44&&Math.random()<dt*3&&G.spawnTraffic) spawnTraffic(viewRadius()*0.7,viewRadius()+500);
    if(Math.random()<dt*0.5){ var v=null, bd=600; for(var j=0;j<vehicles.length;j++){ var q=vehicles[j]; if(q.driver!=='npc') continue; var dd=dist(q.x,q.y,pl.x,pl.y); if(dd<bd){ bd=dd; v=q; } } if(v){ if(G.vehSay) vehSay(v,pk(IFT_V),2.4); else { v.say=pk(IFT_V); v.sayT=2.4; } horn(Math.max(0,0.35-bd/2000)); } } } }
// ezan / iftar yoğunluğu: yaya ve trafik çarpanı
onBoot.push(function(){ var od=G.pedDensity; if(!od||od._tk) return; G.pedDensity=function(){ var k=od(); if(!S.n) return k; var r=S.di.ramazan&&S.iftar?(S.now-S.iftar)/MIN:999;
  if(r>-45&&r<0) k*=1.25; else if(r>=0&&r<40) k*=0.3; if(S.derbi){ var m=canliDk(S.derbi,S.now); if(m>=0&&m<=90) k*=0.6; } if(S.di.arefe&&/Çarşı/.test(districtAt(pl.x,pl.y))) k*=1.35; if(SAYGI) k*=1; return k; }; G.pedDensity._tk=1; });
// ================= bayram: şeker toplayan çocuklar, kapalı esnaf =================
var KIDS=[], kidT=0, KIDL=['Bayramınız mübarek olsun abi! Şeker var mı?','İyi bayramlar! Elinizi öpebilir miyim?','Abi harçlık, harçlık!','Bayramın mübarek amca!'];
function kidUpd(dt){ var on=(S.di.rbayram||S.di.kbayram)&&S.n.h>=9&&S.n.h<19&&!pl.veh;
  KIDS=KIDS.filter(function(p){ if(!on||peds.indexOf(p)<0||p.state==='dead'||dist(p.x,p.y,pl.x,pl.y)>1500){ p.keep=false; return false; } return true; });
  if(!on) return; kidT-=dt; if(kidT<=0&&KIDS.length<3){ kidT=rr(20,40); var pt=G.randomSidewalkPoint?randomSidewalkPoint(pl.x,pl.y,160,320):null; if(pt){ var n=1+Math.floor(Math.random()*3); for(var i=0;i<n&&KIDS.length<4;i++){ var p=makePed(pt.x+rr(-12,12),pt.y+rr(-12,12),false); if(!p) continue; if(peds.indexOf(p)<0) peds.push(p); p.kid=true; p.keep=true; p.col=pk(['#ff7aa8','#ffd23f','#5ab4e8','#7ad66a','#ff8a3a']); p.pants=pk(['#2c3e50','#8e44ad','#1f6aa5']); p._plk=null; p.tkKid={paid:false,t:0}; KIDS.push(p); } } }
  for(var j=0;j<KIDS.length;j++){ var q=KIDS[j], K=q.tkKid, d=dist(q.x,q.y,pl.x,pl.y); if(K.paid){ continue; } if(d<220&&d>30){ q.dir=Math.atan2(pl.y-q.y,pl.x-q.x); q.t=0.6; q.sp=75; q.state='walk'; } if(d<60){ K.t+=dt; if(!K.said){ K.said=1; q.say=pk(KIDL); q.sayT=3.2; } if(K.t>18){ K.paid=true; q.say=pk(['Cimri amca!','Hıh, bir şeker bile yok!','Annemlere söyleyeceğim!']); q.sayT=3; q.sp=60; } } } }
interactProviders.push(function(){ if(pl.veh) return null; for(var i=0;i<KIDS.length;i++){ var q=KIDS[i]; if(q.tkKid.paid||dist(pl.x,pl.y,q.x,q.y)>55) continue; return {label:'Bayram harçlığı ver (₺10)',pri:5,x:q.x,y:q.y,fn:function(){ if(money<10){ toast('Cebinde bozukluk bile yok.',2); return; } money-=10; q.tkKid.paid=true; q.say=pk(['Sağ ol abi! Bayramın mübarek!','Teşekkürler! Annem sizi sever artık.','Yaşasııın!']); q.sayT=3; if(G.rep2) rep2('mahalle',1,'Bayramda çocuklara harçlık'); try{ sfx('cash'); }catch(e){} }}; } return null; });
onBoot.push(function(){ var I=G.__interiors; if(!I||!I.DEFS) return; for(var id in I.DEFS) (function(id,D){ if(/hastane|karakol|sigin|garaj|ev/.test(id)) return; var o=D.isOpen; D.isOpen=function(){ var r=o?o.apply(this,arguments):true; if(!r) return r; if(S.di&&(S.di.rbayram===1||S.di.kbayram===1)&&S.n&&S.n.h<13&&hs(id)%2===0) return false; return r; }; })(id,I.DEFS[id]); });
// ================= yılbaşı: piyango, geri sayım, havai fişek =================
function piyNo(){ return ('000000'+Math.floor(Math.random()*1e6)).slice(-6); }
function cekilis(y){ var R=rng(hs('piyango'+y)); return ('000000'+Math.floor(R()*1e6)).slice(-6); }
function ikramiye(no,win){ if(no===win) return {p:2000000,n:'BÜYÜK İKRAMİYE'}; for(var k=5;k>=1;k--){ if(no.slice(-k)===win.slice(-k)) return {p:[0,50,500,5000,50000,250000][k],n:k===1?'amorti':'son '+k+' rakam'}; } return null; }
function piyangoKontrol(){ var n=S.n; if(!TK.bilet.length) return; var keep=[]; TK.bilet.forEach(function(b){ var drawTs=tsOf(b.y+1,1,1,0,0); if(S.now<drawTs){ keep.push(b); return; } var win=cekilis(b.y), r=ikramiye(b.no,win), pay=r?Math.round(r.p*(b.yarim?0.5:1)):0;
    if(pay){ money+=pay; toast('🎟 Piyango: '+b.no+' — '+r.n+'! +'+fmtMoney(pay),5); if(G.smsGel) smsGel('Milli Piyango Bayii','Bilet '+b.no+' '+r.n+' kazandı: '+fmtMoney(pay)+'. Hayırlı olsun! (Çekilen: '+win+')',{}); if(G.olayYaz) olayYaz('piyango','Piyangodan '+fmtMoney(pay)+' çıktı ('+b.no+')',{big:pay>=5000}); }
    else { if(G.smsGel) smsGel('Milli Piyango Bayii','Bilet '+b.no+': bu sefer olmadı. Çekilen numara '+win+'. Seneye belki!',{}); }
    if(G.haber) haber('Yılbaşı çekilişi yapıldı: büyük ikramiye '+win,'Büyük ikramiye Yeditepe\'ye çıkmadı... ya da çıktı da kimse söylemiyor.','Ekonomi',{push:false,key:'piy'+b.y}); });
  TK.bilet=keep; save(); }
interactProviders.push(function(){ if(!VIS.piy||!MEYDAN||pl.veh) return null; var x=MEYDAN.x-90, y=MEYDAN.y+70; if(dist(pl.x,pl.y,x,y)>70) return null; return {label:'Yılbaşı piyangosu',pri:4,x:x,y:y,fn:function(){ var y0=S.n.y; openMenu({title:'Milli Piyango — Yılbaşı Özel',sub:'Çekiliş 31 Aralık gece yarısı. Elinde '+TK.bilet.length+' bilet.',col:'#c0392b',items:[
  {t:'Tam bilet (₺100)',d:'Büyük ikramiye ₺2.000.000 · son 1 rakam amorti',price:100,fn:function(){ var no=piyNo(); TK.bilet.push({no:no,y:y0,yarim:false}); save(); toast('Bilet: '+no+' — "Bu bilet çıkar abi, içime doğdu!"',3); }},
  {t:'Yarım bilet (₺50)',d:'İkramiyenin yarısı',price:50,fn:function(){ var no=piyNo(); TK.bilet.push({no:no,y:y0,yarim:true}); save(); toast('Yarım bilet: '+no,2.5); }},
  {t:'Biletlerim',d:TK.bilet.map(function(b){ return b.no+(b.yarim?' (yarım)':''); }).join(', ')||'Henüz yok',fn:function(){}},
  {t:'Vazgeç',closeAfter:true,fn:function(){}}]}); }}; });
var fwT=0, cdShown=-1;
function yilbasiUpd(dt){ var n=S.n; VIS.agac=S.yb; VIS.piy=n.mo===12&&n.d>=1&&n.d<=31&&n.h>=8;
  var eve=n.mo===12&&n.d===31&&n.h>=22, newy=n.mo===1&&n.d===1&&n.h<1;
  if((eve||newy)&&MEYDAN&&CROWD.length<18&&!TK.seen['yc'+n.key]){ TK.seen['yc'+n.key]=1; for(var i=0;i<18;i++){ var a=i/18*Math.PI*2; xped(CROWD,MEYDAN.x+Math.cos(a)*rr(90,150),MEYDAN.y+Math.sin(a)*rr(90,150),{}); } }
  if(eve&&n.h===23&&n.mi===59){ var left=60-n.s; if(left<=10&&left!==cdShown){ cdShown=left; toast(left+'...',0.9); } }
  if(newy){ var mins=n.mi; fwT-=dt; if(fwT<=0){ fwT=mins<15?0.25:1.2; fwLaunch(pl.x,pl.y); /* gökyüzü her yerden görünür: oyuncunun ufkunda patlar */ }
    if(!TK.seen['ny'+n.y]){ TK.seen['ny'+n.y]=1; save(); toast('🎆 MUTLU YILLAR! '+n.y+' Yeditepe\'ye uğurlu gelsin!',5); if(G.haber) haber('Yeditepe yeni yıla meydanda girdi','Geri sayım, havai fişek, bir de ağaç dibinde kaybolan eldiven.','Şehir',{key:'ny'+n.y}); } }
  else if(!eve&&CROWD.length&&n.h>=1&&n.h<20) clearX(CROWD);
  if(n.mo===1&&n.d===1) piyangoKontrol(); }
// ================= 10 Kasım saygı duruşu =================
var SAYGI=false;
function saygiUpd(){ var n=S.n, on=n.mo===11&&n.d===10&&n.h===9&&n.mi===5; if(on&&!SAYGI){ SAYGI=true; toast('Saat 09:05. Şehir bir dakikalığına duruyor; sirenler çalıyor.',5); siren(true); if(G.haber) haber('09:05\'te Yeditepe durdu','Araçlar durdu, yayalar olduğu yerde kaldı; sirenler bir dakika boyunca çaldı.','Takvim',{push:false,key:'1110'+n.y}); }
  if(!on&&SAYGI){ SAYGI=false; siren(false); } G.__saygi=SAYGI; }
var SIR=null; function siren(on){ if(!G.actx) return; try{ if(on&&!SIR){ var o=actx.createOscillator(), g=actx.createGain(); o.type='sawtooth'; o.frequency.value=440; var l=actx.createOscillator(), lg=actx.createGain(); l.frequency.value=0.15; lg.gain.value=60; l.connect(lg); lg.connect(o.frequency); g.gain.value=0.05*(G.sfxVol!==undefined?sfxVol:1); o.connect(g); g.connect(actx.destination); o.start(); l.start(); SIR={o:o,l:l,g:g}; } if(!on&&SIR){ SIR.o.stop(); SIR.l.stop(); SIR=null; } }catch(e){} }
onBoot.push(function(){ var ad=G.aiDrive; if(ad&&!ad._tk){ G.aiDrive=function(v,dt){ if(SAYGI&&v.driver==='npc'&&v.mode!=='chase'&&!v.siren){ v.inp.thr=0; v.inp.hb=1; v.inp.str=0; return; } return ad(v,dt); }; G.aiDrive._tk=1; } });
function saygiPeds(){ if(!SAYGI) return; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.state!=='walk') continue; if(p._sp0===undefined) p._sp0=p.sp; p.sp=0; p.say=null; p.sayT=0; } }
function saygiBitir(){ for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p._sp0!==undefined){ p.sp=p._sp0||40; p._sp0=undefined; } } }
// ================= derbi gecesi =================
var DB={id:null,a:0,b:0,dk:-1,shown:{}}, jT=0;
function takimRenk(M,p){ var d=districtAt(p.x,p.y), bias={'Eski Çarşı':'GLT','Sahil Mahallesi':'FNR','Eski Liman':'BST','Merkez Mahallesi':null}[d]; var h=hs((p.id||0)+'j'); if(bias&&(bias===M.h||bias===M.a)&&h%3!==0) return bias; return h%2?M.h:M.a; }
function derbiUpd(dt){ var M=S.derbi; if(!M){ if(DB.id){ DB.id=null; } return; }
  var H=KL[M.h], A=KL[M.a], dk=canliDk(M,S.now), title=H.s+' – '+A.s;
  if(DB.id!==M.id){ DB.id=M.id; DB.dk=-1; var sc0=skor(M,Math.max(0,dk)); DB.a=sc0[0]; DB.b=sc0[1]; if(!TK.takim&&!TK.sor) takimSor();
    if(dk<0) toast('⚽ Bu akşam DERBİ: '+title+' ('+hm(M.ts)+'). Şehir formalarını giydi.',4); }
  // formalar
  jT-=dt; if(jT<=0){ jT=1; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p._tkJ===M.id||p.cop||p.res||p.storyAI||p.kid||p.tkDav) continue; p._tkJ=M.id; if(hs((p.id||0)+'x')%100<45){ var k=takimRenk(M,p); p.col=KL[k].c1; p.scarf=KL[k].c2; p._plk=null; p._tkT=k; } } }
  if(dk>=0&&dk<=90){ var sc=skor(M,dk); if(sc[0]!==DB.a||sc[1]!==DB.b){ var homeG=sc[0]>DB.a; DB.a=sc[0]; DB.b=sc[1]; var g=sim(M).g.filter(function(q){ return q.m<=dk; }).pop(); var who=homeG?H:A;
      toast('⚽ GOOOL! '+who.s+' ('+(g?g.m+'\' '+g.w:'')+') — '+H.s+' '+DB.a+'-'+DB.b+' '+A.s,4); boom(0.35,true); setTimeout(function(){ horn(0.3); },400); setTimeout(function(){ horn(0.22); },900);
      for(var j=0;j<peds.length;j++){ var q=peds[j]; if(!q._tkT||dist(q.x,q.y,pl.x,pl.y)>520) continue; q.say=q._tkT===who.k||KL[q._tkT]===who?pk(['GOOOOL!','Yıkıldı ortalık!','İşte bu beee!']):pk(['Olamaz...','Ofsayttı o!','Hakem nerede?!']); q.sayT=2.6;
        if(KL[q._tkT]===who&&Math.random()<0.3&&G.addPart) for(var z=0;z<6;z++) addPart(q.x,q.y,rr(-20,20),rr(-20,20),1.4,6,'rgba(230,40,40,.7)',2); } }
    if(dk===45&&!DB.shown.ht){ DB.shown.ht=1; toast('Devre arası: '+H.s+' '+DB.a+'-'+DB.b+' '+A.s+'. Kahvelerde çay tazelendi.',3); } }
  if(dk>90&&TK.res[M.id]===undefined){ var S2=sim(M); TK.res[M.id]=[S2.a,S2.b]; save(); var diff=S2.a-S2.b, title2='Derbi: '+H.s+' '+S2.a+'-'+S2.b+' '+A.s; toast('Maç bitti — '+title2,4);
    var w=diff>0?M.h:diff<0?M.a:null, l=diff>0?M.a:diff<0?M.h:null, mineK=TK.takim===M.h||TK.takim===M.a?TK.takim:null; sonrasi(w,l,mineK,title2); }
}
function aftUpd(dt){ if(!AFT) return; if(S.now>AFT.until){ AFT=null; return; } AFT.t-=dt;
  if(AFT.w&&!AFT.conv&&G.spawnTraffic){ AFT.conv=1; var C=KL[AFT.w]; for(var i=0;i<3;i++){ var v=spawnTraffic(380,700); if(!v) continue; v.color=i%2?C.c2:C.c1; v.sprite=null; v._tkFlag=[C.c1,C.c2]; v.keep=true; setTimeout((function(v){ return function(){ v.keep=false; v._tkFlag=null; }; })(v),120000); } }
  if(AFT.t<=0){ AFT.t=rr(2.5,6);
    if(AFT.w){ horn(0.16); var near=null, bd=500; for(var j=0;j<vehicles.length;j++){ var q=vehicles[j]; if(q.driver!=='npc') continue; var dd=dist(q.x,q.y,pl.x,pl.y); if(dd<bd){ bd=dd; near=q; } } if(near&&G.vehSay) vehSay(near,pk(WIN_L),2.6); }
    var pp=null; for(var k=0;k<peds.length;k++){ var p=peds[k]; if(p.state==='walk'&&!p.say&&!p.kid&&dist(p.x,p.y,pl.x,pl.y)<300){ pp=p; break; } }
    if(pp){ if(AFT.mine==='lose'&&Math.random()<0.45) pp.say=pk(TEASE); else if(AFT.w&&pp._tkT===AFT.l) pp.say=pk(LOSE_L); else if(AFT.w) pp.say=pk(WIN_L); else pp.say='Berabere... ne diyeyim.'; pp.sayT=3; }
    if(AFT.l&&!AFT.kav&&Math.random()<0.3&&G.startStreetEvent){ AFT.kav=1; try{ startStreetEvent('kavga'); }catch(e){} } } }
worldTopHooks.push(function(vis){ if(!(G.PX&&PX.isOn)) return; var c=ctx, any=false; for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(!v._tkFlag||v.dead) continue; if(!any){ c.save(); c.setTransform(1,0,0,1,0,0); any=true; } var u=Math.round(PX.ax(v.x,v.y)), y=Math.round(PX.ay(v.x,v.y))-16, w=Math.floor((G.time||0)*6+i)%2; c.fillStyle='#3a3540'; c.fillRect(u,y-10,1,12); c.fillStyle=v._tkFlag[0]; c.fillRect(u+1,y-10,7+w,3); c.fillStyle=v._tkFlag[1]; c.fillRect(u+1,y-7,7+w,3); } if(any) c.restore(); });
// Martıspor (stat) maçının sonucu da şehri etkiler
var lastMph=-1; function martiUpd(){ var M=G.AN&&AN.match; var ph=M?M.ph:-1; if(M&&ph===2&&lastMph===1){ var diff=M.a-M.b, on=M.opp?M.opp.n:'Rakip'; KL.OPP={n:on,s:on,k:(M.opp&&M.opp.k)||'RKP',c1:'#5a5f68',c2:'#c0392b'}; sonrasi(diff>0?'MRT':diff<0?'OPP':null,diff>0?'OPP':diff<0?'MRT':null,(TK.takim==='MRT'||!TK.takim)?'MRT':null,'Martıspor '+M.a+'-'+M.b+' '+on); } lastMph=ph; }
// ================= semt pazarı =================
var PZ_L=['Gel gel, taze domates!','Kilosu on beş, sana on üç!','Çilek bal gibi abla, tadına bak!','Hepsi köyden, ilaçsız!','Son kasa, son kasa!','Pazarlık yok... ama sen olunca var!'];
var pzLbl={t:0,i:0}, pzKey='';
function pazarUpd(dt){ var mins=S.n.h*60+S.n.mi, on=mins>=7*60+30&&mins<18*60+30, L=on?S.pazar.map(pazarYeri).filter(Boolean):[]; VIS.pazar=L.length?L:null; var key=on?S.pazar.join(','):'';
  if(key!==pzKey){ pzKey=key; clearX(SELL); L.forEach(function(P){ P.st.forEach(function(st,i){ var sp=xped(SELL,st.x+rr(-4,4),st.y-30,{col:pk(['#7a5a3a','#3a6a3a','#8a2a2a','#2a4a7a']),pants:'#3a3540'}); sp.a=Math.PI/2; sp.state='idle'; sp.sell=st; if(i%2===0||P.big){ var cu=xped(SELL,st.x+rr(-8,8),st.y+rr(20,34),{}); cu.a=-Math.PI/2; cu.state='idle'; cu.cust=st; } }); }); }
  for(var i=0;i<SELL.length;i++){ var q=SELL[i]; if(q.cust){ q.ph=(q.ph||0)+dt*2; q.x=q.cust.x+Math.sin((G.time||0)*0.3+i)*14; q.state=Math.cos((G.time||0)*0.3+i)>0.3?'walk':'idle'; q.a=Math.cos((G.time||0)*0.3+i)>0?0:Math.PI; } }
  pzLbl.t-=dt; if(pzLbl.t<=0&&VIS.pazar){ pzLbl.t=rr(2.5,4); pzLbl.i=Math.floor(Math.random()*SELL.length); var sp2=SELL[pzLbl.i]; if(sp2&&sp2.sell&&dist(sp2.x,sp2.y,pl.x,pl.y)<500){ sp2.say=pk(PZ_L); sp2.sayT=2.6; } } }
interactProviders.push(function(){ if(!VIS.pazar||pl.veh) return null; for(var k=0;k<VIS.pazar.length;k++){ var P=VIS.pazar[k]; for(var i=0;i<P.st.length;i++){ var st=P.st[i]; if(dist(pl.x,pl.y,st.x,st.y+20)<56) return {label:P.big?'🧺 '+P.d:'Pazar tezgâhı',pri:P.big?6.6:4.6,x:st.x,y:st.y,fn:function(){ pazarMenu(P); }}; } } return null; });
function pazarMenu(P){ var esn=G.rep2Get?rep2Get('esnaf'):0, ind=esn>30?0.8:esn>10?0.9:1; function pr(b){ return Math.max(1,Math.round(b*ind)); }
  var sat=[]; var kv=G.Y2&&Y2.kova.length, cr=G.y2CropCount?y2CropCount():0, mul=P.big?1.3:1.1, mulC=P.big?1.25:1.05;
  if(kv) sat.push({t:'🐟 Balıklarını sat ('+kv+')',d:(P.big?'Büyük pazar fiyatı ×1.3':'Semt pazarı ×1.1')+' · ~'+fmtMoney(G.y2KovaVal?y2KovaVal(mul):0),closeAfter:true,fn:function(){ if(G.y2SellFish) y2SellFish(mul,'Balıkçı tezgâhı'); if(G.rep2) rep2('esnaf',1,'Pazarda balık sattın'); }});
  if(cr) sat.push({t:'🍅 Bahçe ürünlerini sat ('+cr+')',d:'"Köy domatesi" diye bağıran amcaya sat · ×'+mulC,closeAfter:true,fn:function(){ if(G.y2SellCrops) y2SellCrops(mulC,'Manav Hüsnü'); }});
  if(P.big) sat.push({t:'🧦 3 çift çorap',d:'"Üç çift yüz, bugüne özel elli!" · stil +0, mutluluk +10',price:pr(50),fn:function(){ toast('Çoraplar çantada. Biri kesin tek kalacak.',2.4); }},{t:'🗣 Pazarcıyla ciddi pazarlık',d:'Seçimine göre indirim ya da rezillik',closeAfter:true,fn:function(){ pazarlikSahne(); }});
  openMenu({title:P.big?'🧺 '+P.d:P.d+' pazarı',sub:(P.big?'Şehrin en büyük pazarı · 07:30–18:30 · ':GUNN[S.n.wd]+' pazarı · ')+(ind<1?'Esnaf seni tanıyor: indirimli':'Pazarlık hakkın var'),col:'#3fae3f',items:sat.concat([
   {t:'Bir kese mevsim meyvesi',d:'Can +15 · "Al abi, ikisi benden"',price:pr(15),fn:function(){ pl.hp=Math.min(100,pl.hp+15); toast('Mandalina mı, portakal mı... hepsi tatlı.',2); }},
   {t:'Simit + peynir + zeytin',d:'Can +25',price:pr(25),fn:function(){ pl.hp=Math.min(100,pl.hp+25); }},
   {t:'Bir demet çiçek',d:'Sevgiline götürürsen kalbi yumuşar',price:pr(30),fn:function(){ G.tkCicek=(G.tkCicek||0)+1; toast('Çiçek çantada. Kime vereceğin belli.',2.4); }},
   {t:'Pazarlık et',d:'Esnaf itibarına göre şansın',fn:function(){ var ok=Math.random()<0.35+Math.max(0,esn)/150; if(ok){ ind=Math.max(0.7,ind-0.1); toast('"Tamam abi, sana özel!" Fiyatlar düştü.',2.6); if(G.rep2) rep2('esnaf',1,'Pazarda tatlı pazarlık'); } else toast('"Abi bu fiyata ben alırım senden!" Olmadı.',2.6); return false; }},
   {t:'Kapat',closeAfter:true,fn:function(){}}])}); }
function pazarlikSahne(){ var F={n:'Pazarcı Recep',col:'#7a5a3a',skin:'#c68e63',hair:'#2a1a10',style:'kasket',mus:'#2a1a10',tc:'#7CFC7C'}; if(!G.showDialog) return;
  showDialog([[F,'Gel abim gel! Domates kırk, sana otuz beş! Kaç kilo?'],['sen','Otuz beş mi? Yan tezgâh yirmi beş diyor.'],[F,'Yan tezgâhınki domates değil abim, kırmızı boyalı umut!',{opts:[
    {t:'"Abi sen bizim mahalledensin, yirmi yap."',tag:'Esnaf itibarı',tagc:'#7CFC7C',fn:function(){ var e=G.rep2Get?rep2Get('esnaf'):0; if(e>5||Math.random()<0.5){ G.__pzInd=0.75; showDialog([[F,'Hadi be! Mahalleli için yirmi. Annene selam söyle.']]); if(G.rep2) rep2('esnaf',1,'Tatlı pazarlık'); } else showDialog([[F,'Mahalleli mi? İlk defa görüyorum seni abim.']]); }},
    {t:'Domatesi kokla, dramatik şekilde iç çek',tag:'Komik',tagc:'#ffd166',fn:function(){ G.__pzInd=0.85; showDialog([[F,'Ne o öyle, şiir mi okuyorsun? Tamam tamam, otuz! Bu performansa saygım var.']]); }},
    {t:'"Ben bunu Cıvıl\'a yazarım ama..."',tag:'Tehdit',tagc:'#ff7675',fn:function(){ if(Math.random()<0.4){ showDialog([[F,'Yaz abim yaz! Ben de Cıvıl\'dayım: @domates_recep, 40 bin takipçi.']]); if(G.civilPost) civilPost('@domates_recep','Bugün biri beni Cıvıl ile tehdit etti. Domates hâlâ kırk. 🍅',{likes:640}); } else { G.__pzInd=0.8; showDialog([[F,'Tamam tamam, yirmi sekiz! Yazma ama.']]); } }}]}]],function(){ if(G.__pzInd){ pl.hp=Math.min(100,pl.hp+10); toast('Bir file domatesle döndün. Can +10. Pazar ruhu bu.',2.6); G.__pzInd=0; } }); }
// ================= konser + Hıdrellez + teravih =================
var KONS={on:false,t:0}, BANDP=[{col:'#c0392b',pants:'#1b1424'},{col:'#2a2a2a',pants:'#3a3540'},{col:'#f4b03e',pants:'#1b1424'}];
function konserUpd(dt){ var on=!!(S.konser&&SAHNE); VIS.konser=on; if(on&&!KONS.on){ KONS.on=true; clearX(BAND); for(var i=0;i<16;i++){ var c=xped(BAND,SAHNE.x+rr(-70,70),SAHNE.y-10+rr(10,70),{}); c.a=-Math.PI/2; c.state=i%3?'walk':'idle'; } var bn=BANDS[hs(S.n.key)%BANDS.length]; if(dist(pl.x,pl.y,SAHNE.x,SAHNE.y)<1500) toast('🎸 Sahil sahnesinde konser başladı: '+bn,3); KONS.bn=bn; }
  if(!on&&KONS.on){ KONS.on=false; clearX(BAND); } if(!on) return; KONS.t-=dt; var d=dist(pl.x,pl.y,SAHNE.x,SAHNE.y), vol=Math.max(0,0.32-d/2400); if(KONS.t<=0){ KONS.t=0.25; var b=Math.floor((G.time||0)/0.25)%8; if(b%2===0) drum(vol,false); if(b===2||b===6) drum(vol*0.8,true); }
  for(var j=0;j<BAND.length;j++){ var q=BAND[j]; q.a=-Math.PI/2+Math.sin((G.time||0)*2+j)*0.4; } }
function atesUpd(dt){ var on=S.fest&&S.fest.k==='hidrellez'&&S.n.h>=19&&!!ATES; VIS.ates=on; if(on&&!ATES._crowd){ ATES._crowd=1; for(var i=0;i<10;i++){ var a=i/10*Math.PI*2; var c=xped(CROWD,ATES.x+Math.cos(a)*36,ATES.y+Math.sin(a)*28,{}); c.a=Math.atan2(-Math.sin(a),-Math.cos(a)); c.state=i%2?'walk':'idle'; } toast('🔥 Hıdrellez ateşi yandı! Üstünden atla, dileğini tut.',3); }
  if(!on&&ATES&&ATES._crowd){ ATES._crowd=0; clearX(CROWD); } if(on&&Math.random()<dt*2) SMK.push({x:ATES.x+rr(-6,6),y:ATES.y,z:20,t:0,L:rr(2,3),vz:rr(14,24)}); }
interactProviders.push(function(){ if(!VIS.ates||!ATES||pl.veh||dist(pl.x,pl.y,ATES.x,ATES.y)>70) return null; if(TK.seen['hz'+S.n.key]) return null; return {label:'Ateşin üstünden atla, dilek tut',pri:5,x:ATES.x,y:ATES.y,fn:function(){ TK.seen['hz'+S.n.key]=1; save(); pl.hp=Math.min(100,pl.hp+30); toast('Hop! Dileğin gül dalına asıldı. '+pk(['Ev mi, araba mı?','Bir de iş...','Kimseye söyleme.']),3); if(G.rep2) rep2('mahalle',1,'Hıdrellez ateşinden atladın'); }}; });
var TER=[]; function teravihUpd(){ var on=S.di.ramazan&&S.yatsi&&S.now>S.yatsi+3*MIN&&S.now<S.yatsi+50*MIN&&!!CAMI; if(on&&!TER.length){ for(var i=0;i<12;i++){ var c=xped(TER,CAMI.x+CAMI.w*0.5+rr(-60,60),CAMI.y+CAMI.h+rr(16,46),{col:pk(['#f3e6c8','#ffffff','#5a6e8a','#3a3540']),pants:'#2c3e50'}); c.a=-Math.PI/2; c.state='idle'; } } if(!on&&TER.length) clearX(TER); }
// ================= Ramazan sokak lafları =================
function ramazanLaf(dt){ if(!S.di.ramazan||Math.random()>dt*0.12) return; var r=S.iftar?(S.now-S.iftar)/MIN:999; var L=r<0&&r>-180?['Oruçluyum, ağzımı açtırma.','İftara ne kaldı?','Güllaç aldım, eve götürüyorum.']:r>=0&&r<240?['Teravihe gidiyoruz.','Doydum, kalkamıyorum.','Sahura kadar dizi var.']:['Sahurda ne yiyeceğiz?','Davulcu geçti mi?'];
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='walk'&&!p.say&&!p.kid&&dist(p.x,p.y,pl.x,pl.y)<280){ p.say=pk(L); p.sayT=3; return; } } }
function bayramLaf(dt){ if(!(S.di.rbayram||S.di.kbayram)||Math.random()>dt*0.15) return; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='walk'&&!p.say&&!p.kid&&dist(p.x,p.y,pl.x,pl.y)<260){ p.say=pk(['Bayramınız mübarek olsun!','Büyükleri ziyarete gidiyoruz.','Elini öpeyim, iyi bayramlar.','Baklava aldım, teyzeme götürüyorum.',S.di.kbayram?'Kurban bağışını derneğe verdik.':'Şeker bitti, tekrar aldım.']); p.sayT=3; return; } } }
// ================= ana döngü =================
var tick=0, wasSaygi=false;
updHooks.push(function(dt){ if(!G.started) return; tick-=dt; if(tick<=0){ tick=0.5; durum(); try{ yilbasiUpd(0.5); saygiUpd(); pazarUpd(0.5); konserUpd(0.5); atesUpd(0.5); teravihUpd(); martiUpd(); }catch(e){ if(G.ysErr) ysErr(e); } }
  if(!S.n) return;
  try{ if(VIS.ates&&ATES&&G.lightPts) lightPts.push({x:ATES.x,y:ATES.y,r:150+Math.random()*20,a:0.95}); davUpd(dt); iftarUpd(dt); kidUpd(dt); derbiUpd(dt); aftUpd(dt); ramazanLaf(dt); bayramLaf(dt); if(SAYGI) saygiPeds(); else if(wasSaygi) saygiBitir(); wasSaygi=SAYGI; }catch(e){ if(G.ysErr) ysErr(e); }
  var A=[SELL,BAND,CROWD,TER]; for(var a=0;a<A.length;a++) for(var i=0;i<A[a].length;i++){ var q=A[a][i]; if(q.sayT>0){ q.sayT-=dt; if(q.sayT<=0) q.say=null; } }
  for(var j=SMK.length-1;j>=0;j--){ var s=SMK[j]; s.t+=dt; s.z+=s.vz*dt; if(s.t>s.L) SMK.splice(j,1); }
  for(var k=FW.length-1;k>=0;k--){ var f=FW[k]; f.t+=dt; if(f.ph===0){ f.z+=f.vz*dt; f.vz-=60*dt; if(f.t>0.9){ f.ph=1; f.t=0; boom(Math.max(0,0.25-dist(pl.x,pl.y,f.x,f.y)/3000),false); } } else if(f.t>f.L) FW.splice(k,1); }
  if(SAHNE&&SAHNE._o&&!SAHNE._o.band) SAHNE._o.band=1;
});
// sahnede grup (sahne sprite'ının üstünde, platform yüksekliğinde)
var _stageDraw=null; onBoot.push(function(){ if(!SAHNE) return; SAHNE._o={draw:function(ax,ex,u,v,night){ PX.blitS(ax,ex,stageSpr(),u,v,night,35,50);
    var t=G.time||0; for(var i=0;i<3;i++){ var q=BANDP[i]; q.a=Math.PI/2; q.id=i+11; var lk=PX.pedLook(q), sp=PX.pedSprite(lk,0,Math.floor(t*6+i)%4,i===2); var bu=u-22+i*18, bv=v-44-(Math.floor(t*4+i)%2); ax.drawImage(sp,bu,bv); if(night){ ex.globalCompositeOperation='destination-out'; ex.drawImage(sp,bu,bv); ex.globalCompositeOperation='source-over'; } if(i===0){ ax.fillStyle='#8a5a2a'; ax.fillRect(bu+3,bv+13,10,3); } if(i===1){ ax.fillStyle='#3a3540'; ax.fillRect(bu+2,bv+16,12,6); ax.fillStyle='#c0c0c0'; ax.fillRect(bu+1,bv+15,3,1); ax.fillRect(bu+12,bv+15,3,1); } }
    if(night){ ex.globalCompositeOperation='lighter'; for(var j=0;j<3;j++){ var a=Math.sin(t*1.3+j*2)*0.5; ex.fillStyle=['rgba(255,80,80,.22)','rgba(80,200,255,.22)','rgba(255,220,80,.22)'][j]; ex.beginPath(); ex.moveTo(u-20+j*20,v-44); ex.lineTo(u-30+j*20+a*30,v+10); ex.lineTo(u-14+j*20+a*30,v+10); ex.fill(); } ex.globalCompositeOperation='source-over'; } }}; });
// konuşma balonları (ekstra figürler) — piksel balon
function pbub(x,y,t){ ctx.save(); ctx.font=(G.PXFONT?'12px '+PXFONT:'bold 11px system-ui'); var w=Math.min(230,ctx.measureText(t).width+14), bx=Math.round(x-w/2), by=Math.round(y-20); ctx.fillStyle='#1b1424'; ctx.fillRect(bx-1,by-1,w+2,20); ctx.fillStyle='#fff8e6'; ctx.fillRect(bx,by,w,18); ctx.fillRect(Math.round(x)-2,by+18,4,3); ctx.fillStyle='#1b1424'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(t,x,by+9.5,220); ctx.restore(); }
if(G.PX){ PX.labelHooks=PX.labelHooks||[]; PX.labelHooks.push(function(vis){ var A=[SELL,BAND,CROWD,TER], n=0; for(var a=0;a<A.length;a++) for(var i=0;i<A[a].length&&n<3;i++){ var q=A[a][i]; if(!q.say||!vis(q.x-60,q.y-60,120,120)) continue; var s=w2s(q.x,q.y), K=PX.K||2; pbub(s[0],s[1]-27*K,q.say); n++; } }); }
// canlı skor şeridi (derbi sırasında)
hudHooks.push(function(){ var M=S.derbi; if(!M||!S.n||G.menuUI||(G.PHX&&PHX.PH.open)||(G.insaatIzliyor&&insaatIzliyor())||pl.dead>0) return; var dk=canliDk(M,S.now); if(dk<0&&S.now<M.ts-90*MIN) return; if(dk>90&&S.now>M.ts+150*MIN) return;
  var H=KL[M.h], A=KL[M.a], txt=H.k+' '+(dk<0?'-':DB.a)+' : '+(dk<0?'-':DB.b)+' '+A.k, sub=dk<0?'Başlama '+hm(M.ts):dk===45?'Devre arası':dk>90?'Maç sonu':dk+'\'';
  ctx.save(); ctx.setTransform(RS,0,0,RS,0,0); var w=150, x=Math.round(W/2-w/2), pu=G.isPortraitUI&&isPortraitUI(), sy=pu&&G.MMY?MMY()+mmSize()+(PX.isOn?92:58)+(G.war?30:0):(G.war?74:44), Am=G.curM?curM():null, y=Math.round(sy+30+(Am&&Am.bar?(Am.bar2?40:20)+6:0)); if(PX.panel) PX.panel(x,y,w,30,'rgba(14,20,34,.88)','#f2b630'); else { ctx.fillStyle='rgba(14,20,34,.88)'; ctx.fillRect(x,y,w,30); }
  ctx.fillStyle=H.c1; ctx.fillRect(x+6,y+8,5,6); ctx.fillStyle=H.c2; ctx.fillRect(x+6,y+14,5,6); ctx.fillStyle=A.c1; ctx.fillRect(x+w-11,y+8,5,6); ctx.fillStyle=A.c2; ctx.fillRect(x+w-11,y+14,5,6);
  ctx.fillStyle='#fff6d8'; ctx.font=(G.PXFONT?'14px '+PXFONT:'bold 13px system-ui'); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(txt,x+w/2,y+11); ctx.fillStyle='#f4b03e'; ctx.font=(G.PXFONT?'10px '+PXFONT:'10px system-ui'); ctx.fillText(sub,x+w/2,y+23); ctx.restore(); });
// ================= açılışta: sen yokken oynanan maçlar, çekilişler =================
onBoot.push(function(){ try{ durum(); var last=(G.DN&&DN.lastSeen)||0, now=NOW(); derbiler().forEach(function(m){ var end=m.ts+105*MIN; if(end<now&&end>Math.max(last,now-10*DAY)&&TK.res[m.id]===undefined){ var Sx=sim(m); TK.res[m.id]=[Sx.a,Sx.b]; var H=KL[m.h], A=KL[m.a], w=Sx.a>Sx.b?H:Sx.a<Sx.b?A:null, mine=TK.takim===m.h||TK.takim===m.a;
      var t='Derbi: '+H.s+' '+Sx.a+'-'+Sx.b+' '+A.s; if(G.haber) haber(t,w?w.s+' taraftarı sabaha kadar korna çaldı.':'Berabere bitti, kahvelerde tartışma sürüyor.','Spor',{push:false,key:'res'+m.id}); if(G.olayYaz){ DN.olay.unshift({k:'mac',x:t+(mine?(w&&KL[TK.takim]===w?' — senin takımın kazandı!':w?' — senin takımın kaybetti.':''):''),t:'',ts:end,d:G.dayCount||0,w:0,big:mine}); } } });
    save(); if(TK.bilet.length) piyangoKontrol(); }catch(e){} });
G.TKdbg.S=S; G.TKdbg.VIS=VIS; G.TKdbg.AFT=function(){ return AFT; }; G.TKdbg.sonrasi=sonrasi; G.TKdbg.fw=function(){ for(var i=0;i<6;i++) fwLaunch(pl.x,pl.y); }; G.TKdbg.topu=iftarTopu; G.TKdbg.SAHNE=function(){ return SAHNE; }; G.TKdbg.ATES=function(){ return ATES; }; G.TKdbg.MEYDAN=function(){ return MEYDAN; }; G.TKdbg.pazarYeri=pazarYeri; G.TKdbg.takimSor=takimSor; G.TKdbg.durum=durum; G.TKdbg.TK=TK; G.TKdbg.SMK=SMK; G.TKdbg.FW=FW; G.TKdbg.DAV=function(){ return DAV; };
})();

