// realtime.js — gerçek İstanbul saati (varsayılan), kararlı hava etiketi, konum etiketi histerezisi
(function(){
var G=window;
G.realClockOn=function(){ return !(G.settings&&settings.gercekSaat===false); };
// İstanbul = UTC+3 (yaz saati yok)
G.istNow=function(){ var d=new Date(Date.now()+3*3600e3); return {y:d.getUTCFullYear(),mo:d.getUTCMonth()+1,d:d.getUTCDate(),h:d.getUTCHours(),mi:d.getUTCMinutes(),s:d.getUTCSeconds(),wd:d.getUTCDay(),key:d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate()}; };
var lastKey=0;
function syncClock(){ if(!G.realClockOn()||G.__vitrin) return; var n=istNow(); clockMin=n.h*60+n.mi+n.s/60; if(lastKey&&n.key!==lastKey) dayCount++; lastKey=n.key; nightK=clamp(darknessAt(gameHour())/0.5,0,1); }
G.syncClock=syncClock;
updHooks.push(function(){ syncClock(); });
setInterval(syncClock,1000);
G.onBoot.push(syncClock);
// hava etiketi = gerçekte görünen etki
G.weatherLabel=function(){ var w=weather; if(w.type==='kar'||w.snow>0.2) return 'Karlı'; if(w.rain>0.75) return 'Sağanak'; if(w.rain>0.18) return 'Yağmurlu'; if(w.fog>0.5) return 'Sisli'; if(w.clouds>0.42) return 'Bulutlu'; return 'Açık'; };
// konum etiketi: yeni bölge/sokakta 1.5 sn kalınca değişir
var L={d:'',s:'',cd:'',cs:'',t:0};
G.stableLoc=function(dt){ var d=districtAt(pl.x,pl.y), s=streetAt(pl.x,pl.y)||''; if(!L.d){ L.d=d; L.s=s; }
  if(d!==L.d||s!==L.s){ if(d!==L.cd||s!==L.cs){ L.cd=d; L.cs=s; L.t=0; } L.t+=(dt===undefined?1/60:dt); if(L.t>1.5){ L.d=d; L.s=s; } } else { L.cd=d; L.cs=s; L.t=0; }
  return L; };
updHooks.push(function(dt){ G.stableLoc(dt); });
})();

