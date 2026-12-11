// gunluk.js — günlük döngü: "Muhtar'ın Listesi" (her oyun günü 3 küçük iş) + sabah "Dünün Özeti" kartı.
(function(){
var KEY='ys_gunluk_v1';
var POOL=[
 {k:'taksi',n:[2,3],t:'{n} taksi yolcusu taşı',r:120},
 {k:'simit',n:[1,2],t:'{n} simit teslimatı yap',r:90},
 {k:'selam',n:[3,5],t:'{n} komşuya selam ver',r:70},
 {k:'kedi',n:[1,1],t:'Bir sokak kedisini besle',r:60},
 {k:'satici',n:[1,2],t:'Seyyar satıcıdan {n} kez alışveriş yap',r:60},
 {k:'amb',n:[2,3],t:'Ambulansla {n} hasta yetiştir',r:160},
 {k:'cay',n:[1,1],t:'Saklı bir çay bardağı bul',r:100},
 {k:'otobus',n:[1,1],t:'Bir otobüs seferini tamamla',r:140},
 {k:'temiz',n:[1,1],t:'Gün boyu aranmadan dolaş (06–22)',r:110}
];
var D={day:-1,tasks:[],bonus:false,earn:0,maxStar:0,hist:null};
function load(){ try{ var s=JSON.parse(localStorage.getItem(KEY)||'null'); if(s) D=s; }catch(e){} }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(D)); }catch(e){} }
function rollDay(){
  var prev=D.day>=0?{day:D.day,earn:D.earn,maxStar:D.maxStar,done:D.tasks.filter(function(t){return t.c>=t.n;}).length,tot:D.tasks.length}:null;
  var r=mulberry(dayCount*7919+13), pool=POOL.slice(), tasks=[];
  if(window.ACH===undefined) pool=pool.filter(function(p){return p.k!=='cay';});
  while(tasks.length<3&&pool.length){ var i=floor(r()*pool.length), P=pool.splice(i,1)[0]; var n=P.n[0]+floor(r()*(P.n[1]-P.n[0]+1)); tasks.push({k:P.k,n:n,c:0,t:P.t.replace('{n}',n),r:P.r+n*15}); }
  D={day:dayCount,tasks:tasks,bonus:false,earn:0,maxStar:0,hist:prev,clean:true}; save();
  if(prev&&started){ summaryT=9; }
  if(started&&window.civilPost) civilPost('@muhtarlik','Günaydın Yeditepe! Bugünün listesi: '+tasks.map(function(t){return t.t;}).join(' • '));
}
window.dailyInc=function(k,n){ if(D.day!==dayCount) return; for(var i=0;i<D.tasks.length;i++){ var t=D.tasks[i]; if(t.k===k&&t.c<t.n){ t.c=min(t.n,t.c+(n||1)); if(t.c>=t.n){ addMoney(t.r,pl.x,pl.y-30); if(window.gainXP) gainXP(20); toast('Muhtar\'ın listesi: "'+t.t+'" tamam! +'+fmtMoney(t.r),3); checkBonus(); } save(); return; } } };
function checkBonus(){ if(D.bonus) return; if(D.tasks.every(function(t){return t.c>=t.n;})){ D.bonus=true; addMoney(300,pl.x,pl.y-40); for(var k in rep) repChange(k,3); toast('Listenin hepsi bitti! Muhtar: "Böyle gençler lazım bu mahalleye." +₺300',4); if(window.unlock) unlock('muhtar'); if(window.civilPost) civilPost('@muhtarlik','Bugünün listesini bitiren bir hemşehrimiz var. Teşekkürler!'); } }
if(window.ACH) ACH.push(['muhtar','Muhtarın Takdiri','Muhtar\'ın günlük listesini bitir',0]);
// sayaçlar: görev bitişlerini gözle
var lastMission=null, lastMoney=0, busWas=false, cupN=-1;
window.addEventListener('ys_catfed',function(){ dailyInc('kedi'); });
updHooks.push(function(dt){
  if(!started) return;
  if(D.day!==dayCount) rollDay();
  if(lastMission&&!mission&&money>lastMoney){ dailyInc(lastMission.kind==='taksi'?'taksi':'simit'); }
  lastMission=mission; if(money>lastMoney) D.earn+=money-lastMoney; lastMoney=money;
  D.maxStar=max(D.maxStar,floor(heat));
  var h=gameHour(); if(heat>=1&&h>=6&&h<22) D.clean=false; if(D.clean&&h>=22&&h<22.2) { dailyInc('temiz'); D.clean=false; }
  var bj=!!window.busJob; if(busWas&&!bj&&money>0) {} busWas=bj;
  if(window.sec&&sec.cups){ var c=Object.keys(sec.cups).length; if(cupN>=0&&c>cupN) dailyInc('cay'); cupN=c; }
  if(summaryT>0) summaryT-=dt;
});
// otobüs seferi bitince transit.js toast atar; toast'u dinle (hafif bağ)
var _t=window.toast; window.toast=function(t,d){ if(/^Sefer tamam!/.test(t)) dailyInc('otobus'); return _t(t,d); };
var summaryT=0;
hudHooks.push(function(){
  if(summaryT<=0||!D.hist) return; var a=min(1,summaryT,9-summaryT+0.0001)*1; var h=D.hist, w=min(300,W*0.4), x=W-w-78-insR, y=104;
  ctx.save(); ctx.globalAlpha=min(1,summaryT); ctx.fillStyle='rgba(10,18,28,.82)'; rr(ctx,x,y,w,84,12); ctx.fill(); ctx.strokeStyle='#ffd23f'; ctx.lineWidth=1.5; rr(ctx,x,y,w,84,12); ctx.stroke();
  txt('☀ Dünün özeti — Gün '+h.day,x+12,y+16,13,'#ffd23f','left');
  txt('Kazanç: '+fmtMoney(h.earn)+'   •   En yüksek aranma: '+(h.maxStar?'★'.repeat(h.maxStar):'yok'),x+12,y+38,12,'#fff','left');
  txt('Muhtar\'ın listesi: '+h.done+'/'+h.tot+(h.done===h.tot?'  ✓ tamam':''),x+12,y+58,12,'#cfe3f2','left'); ctx.restore();
});
window.muhtarMenu=function(){ var it=D.tasks.map(function(t){ return {t:(t.c>=t.n?'✓ ':'')+t.t,d:t.c+'/'+t.n+' • ödül '+fmtMoney(t.r),dis:true}; }); it.push({t:'Hepsi biterse',d:'+₺300 ve mahallede itibar',dis:true}); openMenu({title:'Muhtar\'ın Listesi',sub:'Gün '+dayCount+' — her sabah yenilenir',items:it,col:'#ffd23f'}); };
window.onBoot.push(function(){ load(); });
window.gunlukDbg={get D(){return D;},rollDay:rollDay};
})();

