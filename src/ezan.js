// ezan.js — gerçek İstanbul ezan vakitleri (Diyanet yöntemi: imsak 18°, yatsı 17°, temkin: güneş −7, öğle +5, ikindi +4, akşam +7 dk)
// yerelde hesaplanır, internet varsa api.aladhan.com (yöntem 13 = Diyanet) ile güncellenir ve gün boyu saklanır.
// Gerçek ezan kaydı: ses/ezan.m4a (Wikimedia Commons "Beautiful adhan.ogg", CC0) — en yakın camiden mesafeye göre, yankılı.
(function(){
var G=window, LAT=41.0082, LNG=28.9784, R=Math.PI/180;
function sn(d){ return Math.sin(d*R); } function cs(d){ return Math.cos(d*R); } function fixh(h){ h%=24; return h<0?h+24:h; } function fixa(a){ a%=360; return a<0?a+360:a; }
function sunPos(jd){ var D=jd-2451545.0, g=fixa(357.529+0.98560028*D), q=fixa(280.459+0.98564736*D), L=fixa(q+1.915*sn(g)+0.020*sn(2*g)), e=23.439-0.00000036*D;
  var RA=Math.atan2(cs(e)*sn(L),cs(L))/R/15, decl=Math.asin(sn(e)*sn(L))/R; return {decl:decl,eqt:q/15-fixh(RA)}; }
function calc(y,m,d){ var jd=Date.UTC(y,m-1,d)/864e5+2440587.5-LNG/(15*24);
  function T(a,h){ var s=sunPos(jd+h/24), x=(-sn(a)-sn(s.decl)*sn(LAT))/(cs(s.decl)*cs(LAT)); return Math.acos(Math.max(-1,Math.min(1,x)))/R/15; }
  function noon(h){ var s=sunPos(jd+h/24); return fixh(12-s.eqt); }
  var nn=noon(12), dec=sunPos(jd+0.5).decl, asrA=-Math.atan(1/(1+Math.tan(Math.abs(LAT-dec)*R)))/R;
  var t={imsak:nn-T(18,5),gunes:nn-T(0.833,6),ogle:nn,ikindi:nn+T(asrA,15),aksam:nn+T(0.833,18),yatsi:nn+T(17,19)};
  // UTC saatleri → İstanbul (UTC+3) + Diyanet temkinleri
  var off={imsak:0,gunes:-7,ogle:5,ikindi:4,aksam:7,yatsi:0}, out={}; for(var k in t) out[k]=t[k]-LNG/15+3+off[k]/60; return out; }
var NAMES=[['imsak','İmsak'],['gunes','Güneş'],['ogle','Öğle'],['ikindi','İkindi'],['aksam','Akşam'],['yatsi','Yatsı']];
var CK='ys_ezan', cache={}; try{ cache=JSON.parse(localStorage.getItem(CK)||'{}'); }catch(e){}
function ist(){ return G.istNow?istNow():null; }
function dayTimes(n){ var key=n.key, c=cache[key]; if(c&&c.t) return {t:c.t,src:'Diyanet'}; var t=calc(n.y,n.mo,n.d); return {t:t,src:'hesap'}; }
var fetching={};
function refine(n){ var key=n.key; if(cache[key]||fetching[key]||!G.fetch) return; fetching[key]=1; var ds=('0'+n.d).slice(-2)+'-'+('0'+n.mo).slice(-2)+'-'+n.y;
  fetch('https://api.aladhan.com/v1/timings/'+ds+'?latitude='+LAT+'&longitude='+LNG+'&method=13').then(function(r){ return r.json(); }).then(function(j){ var x=j&&j.data&&j.data.timings; if(!x) return;
    function hm(s){ var p=s.split(':'); return +p[0]+(+p[1])/60; } var t={imsak:hm(x.Fajr),gunes:hm(x.Sunrise),ogle:hm(x.Dhuhr),ikindi:hm(x.Asr),aksam:hm(x.Maghrib),yatsi:hm(x.Isha)};
    var mine=calc(n.y,n.mo,n.d); if(Math.abs(mine.aksam-t.aksam)>0.5) return; // tutarsız cevap: yerel hesaba güven
    cache={}; cache[key]={t:t}; try{ localStorage.setItem(CK,JSON.stringify(cache)); }catch(e){} }).catch(function(){}); }
// bugünün vakitleri: [{k,n,h(saat),ts}]
G.ezanBugun=function(){ var n=ist(); if(!n) return null; refine(n); var D=dayTimes(n), base=Date.UTC(n.y,n.mo-1,n.d)-3*3600e3, out=NAMES.map(function(p){ var h=D.t[p[0]]; return {k:p[0],n:p[1],h:h,ts:base+h*3600e3}; }); out.src=D.src==='Diyanet'?'Diyanet':'İstanbul'; return out; };
// radio.js için: ezan okunan vakitler (güneş hariç) — oyun saati gerçek saatse gerçek vakitler
// herhangi bir günün vakitleri (takvim: Ramazan/iftar ileri tarih için)
G.ezanGun=function(ts){ var d=new Date(ts+3*3600e3), n={y:d.getUTCFullYear(),mo:d.getUTCMonth()+1,d:d.getUTCDate()}; n.key=n.y*10000+n.mo*100+n.d; var D=dayTimes(n), base=Date.UTC(n.y,n.mo-1,n.d)-3*3600e3; return NAMES.map(function(p){ var h=D.t[p[0]]; return {k:p[0],n:p[1],h:h,ts:base+h*3600e3}; }); };
G.ezanSaatleri=function(){ var E=G.ezanBugun(); if(!E) return null; return E.filter(function(e){ return e.k!=='gunes'; }).map(function(e){ return e.h; }); };
G.ezanHesap=calc;
// ---- gerçek kayıt (tembel yükleme) ----
var BUF=null, loading=false;
var EZYOK=false; G.ezanBuf=function(ac){ if(BUF) return BUF; if(!EZYOK&&!loading&&ac&&G.fetch){ loading=true; fetch('ses/ezan.m4a').then(function(r){ if(!r.ok){ EZYOK=true; throw new Error('ezan kaydı yok'); } return r.arrayBuffer(); }).then(function(ab){ return new Promise(function(res,rej){ var p=ac.decodeAudioData(ab,res,rej); if(p&&p.then) p.then(res,rej); }); }).then(function(b){ BUF=b; }).catch(function(){ loading=false; }); } return null; };
// ezana yakın (±25 dk) kaydı önceden indir
setInterval(function(){ if(BUF||!G.started||!G.actx) return; var E=G.ezanBugun(); if(!E) return; var nw=Date.now(); if(E.some(function(e){ return e.k!=='gunes'&&e.ts-nw<25*60e3&&e.ts-nw>-3*60e3; })) G.ezanBuf(actx); },20000);
// ---- ezan vakti şehir: kepenkler yarı iner, kahvede sohbet durur, akşam ezanında sokak hareketi değişir ----
var EZ={on:false,k:'',t:0,last:''}; G.EZAN=EZ;
/* oyun saati gerçek saat değilse: radio.js ile aynı sabit vakitler (oyun saatiyle) — ses ve şehir tepkisi birbirini tutsun */
var FH=[[5.75,'Sabah'],[12.9,'Öğle'],[15.9,'İkindi'],[18.35,'Akşam'],[19.85,'Yatsı']];
function realOn(){ return !!(G.realClockOn&&realClockOn()); }
function hm(h){ h=((h%24)+24)%24; var H=Math.floor(h), M=Math.floor((h-H)*60); return ('0'+H).slice(-2)+':'+('0'+M).slice(-2); }
/* sıradaki ezan: {n, saat, dk(kalan), on} — durum kartı ve telefon için */
G.ezanNext=function(){ if(EZ.on) return {n:EZ.n||'',saat:'',dk:0,on:true}; if(realOn()){ var E=G.ezanBugun(); if(!E) return null; var nw=Date.now(); for(var i=0;i<E.length;i++){ var e=E[i]; if(e.k!=='gunes'&&e.ts>nw) return {n:e.n,saat:G.hhmmTs(e.ts),dk:(e.ts-nw)/60e3,on:false}; } return null; }
  if(!G.gameHour) return null; var h=gameHour(); for(var j=0;j<FH.length;j++){ if(FH[j][0]>h) return {n:FH[j][1],saat:hm(FH[j][0]),dk:(FH[j][0]-h)*60,on:false}; } return {n:FH[0][1],saat:hm(FH[0][0]),dk:(FH[0][0]+24-h)*60,on:false}; };
G.ezanAktif=function(){ return EZ.on; };
updHooks.push(function(dt){ if(!G.started) return; var E=G.ezanBugun(); if(!E) return; var nw=Date.now(), act=null;
  if(realOn()){ for(var i=0;i<E.length;i++){ var e=E[i]; if(e.k==='gunes') continue; if(nw>=e.ts&&nw<e.ts+150e3){ act=e; break; } } }
  else if(G.gameHour){ var gh=gameHour(); for(var fi=0;fi<FH.length;fi++){ if(gh>=FH[fi][0]&&gh<FH[fi][0]+0.05){ act={k:'f'+fi,n:FH[fi][1],ts:(G.dayCount||1)*100+fi}; break; } } if(!act&&EZ.on&&EZ.t<150&&String(EZ.k).charAt(0)==='f') act={k:EZ.k,n:EZ.n,ts:EZ.ts}; }
  if(act&&!EZ.on){ EZ.on=true; EZ.k=act.k; EZ.n=act.n; EZ.ts=act.ts; EZ.t=0; if(EZ.last!==act.k+act.ts){ EZ.last=act.k+act.ts; var d=G.istNow?istNow():null;
      if(G.haber) haber(act.n+' ezanı okunuyor ('+(G.hhmmTs?hhmmTs(act.ts):'')+')',act.k==='aksam'?'Esnaf kepenkleri yarıya indirdi, kahvede sohbet yarım kaldı. Simitçiler son simitleri indirimde satıyor.':'Şehir bir an sustu. Kornalar bile kısa çaldı.','Takvim',{push:false,key:'ez'+act.ts});
      if(G.toast&&!G.paused) toast('🕌 '+act.n+' ezanı okunuyor',2.6); } }
  if(!act&&EZ.on){ EZ.on=false; }
  if(EZ.on) EZ.t+=dt;
  // sokak: ezan sırasında yayaların bir kısmı camiye yönelir, kahvedekiler susar, akşamda eve dönüş hızlanır
  if(EZ.on&&G.peds&&Math.random()<0.05){ var M=null; for(var j=0;j<buildings.length;j++){ if(buildings[j].kind==='mosque'){ M=buildings[j]; break; } }
    if(M){ for(var q=0;q<3;q++){ var p=peds[Math.floor(Math.random()*peds.length)]; if(!p||p.cop||p.state==='dead'||p.ezanGo) continue; if(dist(p.x,p.y,M.x+M.w/2,M.y+M.h)<900&&Math.random()<0.5){ p.ezanGo=1; p.tx=M.x+M.w/2+(Math.random()-0.5)*M.w*0.6; p.ty=M.y+M.h+20; if(p.target!==undefined) p.target={x:p.tx,y:p.ty}; if(G.bubble&&Math.random()<0.3) p.say=pick(['Ezan okunuyor, sonra konuşuruz.','Abdest aldım, yetişeyim.','Akşam oldu, eve dönmek lazım.','Kepengi indir oğlum, gelirim şimdi.']), p.sayT=2.5; } } } }
});
G.hhmmTs=function(ts){ var d=new Date(ts+3*3600e3); return ('0'+d.getUTCHours()).slice(-2)+':'+('0'+d.getUTCMinutes()).slice(-2); };
})();

