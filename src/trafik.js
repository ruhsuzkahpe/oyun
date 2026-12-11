// trafik.js — sinyalize kavşaklar: trafik ışıkları, NPC araçlar kırmızıda durur, kuyruk oluşur;
// ışık direği + yanan lamba (gece parıltılı). Yayalar için yeşil adam yok (şimdilik), zebra her zaman.
(function(){
var SIG=[]; // {i,j,x,y,off}
var CYC=22; // 0-9 D-B yeşil, 9-11 D-B sarı, 11-20 K-G yeşil, 20-22 K-G sarı
function initSignals(){ SIG=[]; for(var i=1;i<=12;i++) for(var j=1;j<=11;j++){ if((i+j)%2) continue; SIG.push({i:i,j:j,x:nodeX(i),y:nodeY(j),off:((i*7+j*3)%CYC)}); } }
window.onBoot.push(initSignals);
var sigMap={}; function sigAt(i,j){ var k=i*100+j; if(sigMap[k]===undefined){ sigMap[k]=null; for(var n=0;n<SIG.length;n++) if(SIG[n].i===i&&SIG[n].j===j){ sigMap[k]=SIG[n]; break; } } return sigMap[k]; }
// eksen 0 = doğu-batı (d 0/2), 1 = kuzey-güney (d 1/3). dönüş: 'g','y','r'
window.TRF={get SIG(){ return SIG; },lightFor:function(s,a){ return lightFor(s,a); }};
function lightFor(s,axis){ var t=(time+s.off)%CYC; if(axis===0) return t<9?'g':t<11?'y':'r'; return t<11?'r':t<20?'g':t<22?'y':'r'; }
window.lightFor=lightFor; window.sigAt=sigAt;
var _ad=window.aiDrive;
window.aiDrive=function(v,dt){
  _ad(v,dt);
  var ai=v.ai; if(!ai||v.mode==='chase'||v.siren||v.follow||v.halt||v.suspect||v.racer) return;
  var s=sigAt(ai.ni,ai.nj); if(!s) return; if(window.trfBroken&&trfBroken(s)) return; /* bozuk ışık: trafik2 dur-bak-geç uygular */
  var d=ai.d, axis=d%2, L=lightFor(s,axis); if(L==='g'){ v.redWait=0; return; }
  var c=cos(v.a), sn=sin(v.a), vf=v.vx*c+v.vy*sn;
  var along=(d===0)?s.x-v.x:(d===1)?s.y-v.y:(d===2)?v.x-s.x:v.y-s.y;
  var stopAt=1.5*T+14, need=stopAt+12+max(0,vf)*vf/(2*700);
  if(along<stopAt-6||along>need+40) return; // çizgiyi geçti ya da çok uzak
  if(L==='y'&&along<stopAt+max(0,vf)*0.45) return; // sarıda duramayacak kadar yakın: geç
  var gap=along-stopAt; v.inp.thr=gap<6?(vf>4?-1:0):clamp((gap*1.2-vf)/60,-1,0.6); v.inp.hb=(vf<18&&gap<10)?1:0;
  v.redWait=(v.redWait||0)+dt; v.blocked=min(v.blocked,0.8);
};
// kırmızıda bekleyen aracın arkasındaki kuyruk: kornaya basmasın / içinden geçmesin
updHooks.push(function(dt){
  for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.driver!=='npc'||!v.ai||v.blocked<1) continue; var s=sigAt(v.ai.ni,v.ai.nj); if(!s||(window.trfBroken&&trfBroken(s))) continue; if(lightFor(s,v.ai.d%2)!=='g'&&dist(v.x,v.y,s.x,s.y)<380) v.blocked=min(v.blocked,0.9); }
});
// ---------- çizim ----------
var COLS={r:'#ff3b30',y:'#ffcc00',g:'#34c759'};
function drawHead(x,y,a,L){ var p=proj(x,y,46);
  ctx.strokeStyle='#2b2f33'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(p[0],p[1]); ctx.stroke();
  ctx.save(); ctx.translate(p[0],p[1]); ctx.rotate(a); ctx.scale(1.3,1.3); ctx.fillStyle='#1d2124'; rr(ctx,-4.5,-11,9,22,2.5); ctx.fill();
  var ys={r:-6.5,y:0,g:6.5}; ['r','y','g'].forEach(function(k){ ctx.fillStyle=k===L?COLS[k]:'#3a3f44'; ctx.beginPath(); ctx.arc(0,ys[k],2.6,0,TAU); ctx.fill(); });
  ctx.restore();
  if(nightK>0.1){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.35+nightK*0.35; var g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],16); g.addColorStop(0,COLS[L]); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(p[0],p[1],16,0,TAU); ctx.fill(); ctx.restore(); }
}
worldMidHooks.push(function(vis){
  var o=1.5*T+10;
  for(var n=0;n<SIG.length;n++){ var s=SIG[n]; if(!vis(s.x-110,s.y-110,220,220)) continue;
    var ew=lightFor(s,0), ns=lightFor(s,1);
    // durma çizgileri
    ctx.fillStyle='rgba(255,255,255,0.75)';
    ctx.fillRect(s.x-o-3,s.y+4,5,1.5*T-8); ctx.fillRect(s.x+o-2,s.y-1.5*T+4,5,1.5*T-8);
    ctx.fillRect(s.x-1.5*T+4,s.y-o-3,1.5*T-8,5); ctx.fillRect(s.x+4,s.y+o-2,1.5*T-8,5);
    // başlıklar (sağ köşede, gelen trafiğe dönük)
    if(window.PX&&PX.isOn&&PX.sigPx) continue;
    drawHead(s.x-o,s.y+o,PI/2,ew); drawHead(s.x+o,s.y-o,-PI/2,ew);
    drawHead(s.x-o,s.y-o,0,ns); drawHead(s.x+o,s.y+o,PI,ns);
  }
});
})();

