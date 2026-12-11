// his.js — "oyun hissi": vuruşta kısa hit-stop + yönlü sarsıntı, yayaların geri savrulması,
// düşük canda kırmızı nabız, hasar yönü göstergesi, titreşim (Android, ayarlardan kapatılabilir).
(function(){
function vib(ms){ try{ if(window.settings&&settings.titresim===false) return; if(navigator.vibrate) navigator.vibrate(ms); }catch(e){} }
window.vib=vib;
eventListeners.push(function(kind,x,y,sev,byPlayer,victim){
  if(!byPlayer) return;
  if(kind==='hurt'||kind==='kill'){ hitStop=max(hitStop,kind==='kill'?0.07:0.045); cam.shake=max(cam.shake,kind==='kill'?5:3.2); vib(kind==='kill'?28:14); }
});
// geri savrulma: hurtPed p.kx/p.ky bırakır; burada uygulanır ve söner
updHooks.push(function(dt){
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(!p.kx&&!p.ky) continue;
    var mx=p.kx*dt, my=p.ky*dt; if(window.pedMoveFree) pedMoveFree(p,mx,my); else { p.x+=mx; p.y+=my; }
    var k=Math.pow(0.0015,dt); p.kx*=k; p.ky*=k; if(Math.abs(p.kx)+Math.abs(p.ky)<6){ p.kx=0; p.ky=0; } }
});
// oyuncu hasarı: yön + titreşim
var lastHp=100, hurtDirs=[], lowPulse=0;
updHooks.push(function(dt){
  if(pl.dead){ lastHp=pl.hp; hurtDirs.length=0; return; }
  if(pl.hp<lastHp-0.5){ var dmg=lastHp-pl.hp; vib(min(40,8+dmg*2));
    // en yakın tehdit yönünü bul (ateş eden/vuran)
    var best=null,bd=260; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.state==='dead') continue; if(!(p.state==='fight'||p.cop||p.aggro>0||p.att)) continue; var d=dist(p.x,p.y,pl.x,pl.y); if(d<bd){bd=d;best=p;} }
    if(best) hurtDirs.push({a:atan2(best.y-pl.y,best.x-pl.x),t:1});
    if(hurtDirs.length>4) hurtDirs.shift(); }
  lastHp=pl.hp;
  for(var j=hurtDirs.length-1;j>=0;j--){ hurtDirs[j].t-=dt*1.3; if(hurtDirs[j].t<=0) hurtDirs.splice(j,1); }
  lowPulse+=dt;
});
hudHooks.push(function(){
  if(!started||pl.dead) return;
  var mhp=window.maxHP?maxHP():100, k=pl.hp/mhp;
  if(k<0.35){ var a=min(0.85,(0.45-k*0.9)/0.35*(0.6+0.3*Math.sin(lowPulse*(k<0.15?9:5)))); var g=ctx.createRadialGradient(W/2,H/2,min(W,H)*0.22,W/2,H/2,max(W,H)*0.62); g.addColorStop(0,'rgba(160,0,0,0)'); g.addColorStop(1,'rgba(170,0,10,'+a.toFixed(3)+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  for(var i=0;i<hurtDirs.length;i++){ var h=hurtDirs[i], R=min(W,H)*0.36; ctx.save(); ctx.translate(W/2+Math.cos(h.a)*R,H/2+Math.sin(h.a)*R); ctx.rotate(h.a); ctx.globalAlpha=h.t*0.8; ctx.fillStyle='#ff3b30'; ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(-6,-13); ctx.lineTo(-2,0); ctx.lineTo(-6,13); ctx.closePath(); ctx.fill(); ctx.restore(); }
});
})();

