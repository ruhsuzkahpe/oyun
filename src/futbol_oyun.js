// futbol_oyun.js — piksel penaltı / serbest vuruş mini oyunu + piksel maç ekranı (üstten saha, 7'ye 7).
// Dokun-kaydır: yön + güç (hız) + falso (eğri çizgi). PC: fareyle sürükle ya da ←→↑↓ nişan, Boşluk basılı: güç, A/D: falso.
// Kaleci yapay zekâsı vuruştan önce ağırlığını bir tarafa verir (ipucu); iyi kaleciler bazen çalım atar, oyuncunun alışkanlığını hatırlar.
(function(){ var G=window;
var FAM="'Pixelify Sans',system-ui,sans-serif";
function cl(v,a,b){ return v<a?a:v>b?b:v; } function rr(a,b){ return a+Math.random()*(b-a); } function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function lab(s,x,y,sz,col,al,sh){ var c=ctx; c.font='bold '+sz+'px '+FAM; c.textAlign=al||'center'; c.textBaseline='middle'; if(sh!==false){ c.fillStyle='rgba(0,0,0,.75)'; c.fillText(s,x+1,y+2); } c.fillStyle=col; c.fillText(s,x,y); }
var A=document.createElement('canvas'), ax=A.getContext('2d'); var aw=0, ah=0, K=3;
function R(x,y,w,h,col){ ax.fillStyle=col; ax.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
function night(){ var h=G.istNow?istNow().h:12; return h>=18||h<7; }
// ---------------- ses ----------------
function sbo(){ var R=G.__radio, A=R&&R.A; return A?A.sfx:null; }
function crowd(v,d){ if(!G.actx||G.muted) return; var o=sbo(); if(o&&G.SB&&SB.play((d||1)>1.3?'stad':'tezahurat',o,Math.max(0.2,Math.min(0.8,(v||0.1)*4)))) return; try{ var n=Math.floor(actx.sampleRate*d), b=actx.createBuffer(1,n,actx.sampleRate), q=b.getChannelData(0); for(var i=0;i<n;i++){ var e=i<n*0.1?i/(n*0.1):1-(i-n*0.1)/(n*0.9); q[i]=(Math.random()*2-1)*e*e; } var s=actx.createBufferSource(); s.buffer=b; var f=actx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=900; f.Q.value=0.6; var g=actx.createGain(); g.gain.value=v; s.connect(f); f.connect(g); g.connect(actx.destination); s.start(); }catch(e){} }
function kick(){ var o=sbo(); if(o&&G.SB&&SB.play('top',o,0.6,1+(Math.random()-0.5)*0.1)) return; if(G.tone){ tone(120,0.09,'square',0.06,0.4); tone(60,0.12,'sine',0.08,0.5); } }
function whistle(n){ var o=sbo(); if(o&&G.SB&&SB.has('duduk')){ n=n||1; for(var i=0;i<n;i++) SB.play(n>=3&&i===n-1?'duduk_uzun':'duduk',o,0.55,1,i*0.32); return; } if(!G.tone) return; for(var i=0;i<(n||1);i++) setTimeout(function(){ tone(2900,0.22,'square',0.03); tone(3100,0.22,'square',0.02); },i*300); }
G.fbSes={crowd:crowd,kick:kick,whistle:whistle};
// ---------------- piksel parçalar ----------------
function look(col,col2,skin,keeper){ return {_t:'fb'+col+col2+(keeper?'k':''),skin:skin||'#e0ac85',shirt:col,pants:col2||'#1d1d28',hair:'#2a1a10',style:0}; }
function spr(lk,face,fr){ return PX.pedSprite(lk,face,fr||0,false); }
function ball(x,y,r){ x=Math.round(x); y=Math.round(y); if(r<=1.6){ R(x-1,y-1,2,2,'#f4f4f4'); R(x,y,1,1,'#1a1a1a'); return; } R(x-2,y-3,4,6,'#111'); R(x-3,y-2,6,4,'#111'); R(x-2,y-2,4,4,'#f8f8f8'); R(x-1,y-1,2,2,'#1a1a1a'); R(x+1,y-2,1,1,'#ffffff'); }
// ---------------- PENALTI / SERBEST VURUŞ ----------------
var SH=null; // aktif atış
function shotGeom(){ var hz=Math.round(ah*0.36), gw=Math.max(80,Math.round(Math.min(aw*0.46,ah*1.15))), gh=Math.round(gw*0.34), gx=Math.round(aw/2-gw/2), gy=hz+Math.round(ah*0.08); return {hz:hz,gw:gw,gh:gh,gx:gx,gy:gy,gb:gy+gh,bx:Math.round(aw/2+(SH&&SH.kind==='fk'?SH.off*aw*0.18:0)),by:Math.round(ah-16)}; }
G.fbShot=function(o,cb){ // o: {kind:'pen'|'fk', kal:0..1 (kaleci becerisi), sut:0..1 (oyuncu), forma:[c1,c2], rakip:[c1,c2], rakipAd, baslik}
  SH={o:o,kind:o.kind||'pen',kal:cl(o.kal==null?0.5:o.kal,0,1),sut:cl(o.sut==null?0.6:o.sut,0,1),cb:cb,ph:'aim',t:0,path:[],aimX:0,aimY:0.45,pow:0,curve:0,charge:-1,res:null,off:o.kind==='fk'?(Math.random()<0.5?-1:1)*rr(0.3,1):0,kx:0,kd:0,lean:0,tells:null,hint:''};
  // kaleci kararı: hangi tarafa atlayacak + ipucu (dürüst / çalım)
  var mem=G.fbMem=G.fbMem||[]; var lft=mem.filter(function(v){ return v<-0.25; }).length, rgt=mem.filter(function(v){ return v>0.25; }).length;
  var pL=0.42+(lft-rgt)*0.08*SH.kal, pC=0.16, r=Math.random(); SH.kd=r<pC?0:(r<pC+cl(pL,0.2,0.75)*(1-pC)?-1:1);
  var honest=Math.random()<(0.78-SH.kal*0.38); SH.tell=SH.kd===0?(Math.random()<0.5?0:(Math.random()<0.5?-1:1)):(honest?SH.kd:-SH.kd); SH.honest=honest;
  if(SH.kind==='fk'){ var wn=3+Math.round(SH.kal*2); SH.wall={n:wn}; }
  G.paused=true; window.paused=true; SH.t0=performance.now(); whistle(1); };
G.fbActive=function(){ return !!SH||!!MC; };
function shootNow(){ if(!SH||SH.ph!=='aim') return; var S=SH; var p=S.pow, sk=S.sut;
  var spread=0.05+(1-sk)*0.12+Math.max(0,p-1)*0.28; var bx=S.aimX+S.curve*0.9+rr(-spread,spread), by=S.aimY+rr(-spread,spread)*0.8+Math.max(0,p-1.02)*1.2;
  if(p<0.35) by=Math.min(by,0.15);
  S.bx=bx; S.by=Math.max(0,by); S.ph='fly'; S.t=0; S.dur=cl(0.75-p*0.3,0.32,0.7); kick();
  (G.fbMem=G.fbMem||[]).push(S.aimX); if(G.fbMem.length>4) G.fbMem.shift();
  // sonuç
  var res='gol', ax0=Math.abs(bx);
  if(S.by>1.04||ax0>1.04) res='aut'; else if(S.by>0.96&&S.by<=1.04&&ax0<1) res='direk'; else if(ax0>0.96&&ax0<=1.04) res='direk';
  if(res==='gol'&&S.kind==='fk'){ var g=shotGeom(); var startX=(g.bx-aw/2)/(g.gw/2); var atW=startX+(bx-startX)*0.42-S.curve*0.55, hW=S.by*0.5+(p<0.85?0.32:0.08); var ww=S.wall.n*0.11, wc=startX*0.55; if(Math.abs(atW-wc)<ww&&hW<0.62) res='baraj'; S.wallHit=res==='baraj'; }
  if(res==='gol'){ var reach=0.30+S.kal*0.26-(p-0.6)*0.35-(S.by>0.75?0.08:0); if(p<0.45) reach+=0.35; var kc=S.kd*0.6;
    if(S.kd===0){ if(Math.abs(bx)<0.22+S.kal*0.12) res='kurtardi'; } else if(Math.abs(bx-kc)<reach) res='kurtardi'; }
  S.res=res; }
function kRenk(a,b){ function h(c){ c=(c||'#000').replace('#',''); return [parseInt(c.substr(0,2),16),parseInt(c.substr(2,2),16),parseInt(c.substr(4,2),16)]; } function d(x,y){ x=h(x); y=h(y); return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2]); } var L=['#ff7a1a','#e84393','#e8c13a','#9b59b6']; for(var i=0;i<L.length;i++) if(d(L[i],a)>160&&d(L[i],b)>160) return L[i]; return L[0]; }
function shotUpd(dt){ var S=SH; S.t+=dt; if(S.ph==='aim'){ // kaleci ağırlık verir (ipucu)
    var tt=(performance.now()-S.t0)/1000; S.lean=tt>0.8?S.tell*Math.min(1,(tt-0.8)*1.2)*(0.6+0.4*Math.sin(tt*5)):0; if(tt>1.2&&!S.hint&&S.tell!==0) S.hint=S.tell<0?'Kaleci sola ağırlık veriyor...':'Kaleci sağa ağırlık veriyor...';
    if(S.charge>=0){ S.charge=Math.min(1.35,S.charge+dt*0.9); S.pow=S.charge; }
    if(S.keys){ var k=S.keys; S.aimX=cl(S.aimX+((k.r?1:0)-(k.l?1:0))*dt*1.4,-1.25,1.25); S.aimY=cl(S.aimY+((k.u?1:0)-(k.d?1:0))*dt*1.1,0,1.25); S.curve=cl(S.curve+((k.cr?1:0)-(k.cl?1:0))*dt*0.8,-0.45,0.45); }
    return; }
  if(S.ph==='fly'){ if(S.t>=S.dur){ S.ph='res'; S.t=0; var R0=S.res; if(R0==='gol'){ crowd(0.18,2.2); if(G.tone){ tone(523,0.15,'triangle',0.05); setTimeout(function(){ tone(784,0.3,'triangle',0.05); },150); } } else if(R0==='direk'){ if(G.tone) tone(1800,0.25,'triangle',0.05,0.7); crowd(0.08,1.2); } else crowd(0.06,1); } return; }
  if(S.ph==='res'&&S.t>1.9){ var cb=S.cb, r=S.res; SH=null; G.paused=false; window.paused=false; if(cb) try{ cb(r==='gol',r); }catch(e){ if(G.ysErr) ysErr(e,'fbShot cb'); } } }
function drawShot(){ var S=SH, g=shotGeom(), nt=night(), i, j, t=performance.now()/1000;
  // gökyüzü + mahalle siluetleri
  R(0,0,aw,g.hz,nt?'#0e1430':'#8ec9ee'); if(!nt){ R(0,g.hz-14,aw,14,'#b8def4'); }
  for(i=0;i<aw;i+=14){ var bh=10+((i*37)%23); R(i,g.hz-bh-6,13,bh+6,nt?'#1c2140':'#9aa6b4'); for(j=g.hz-bh-2;j<g.hz-6;j+=4) for(var q=i+2;q<i+12;q+=4) if(((q*7+j*13)%5)<2) R(q,j,2,2,nt?'#ffd27a':'#cfe4f2'); }
  // projektör direkleri
  [aw*0.08,aw*0.92].forEach(function(px){ R(px-1,4,2,g.hz,'#4a505a'); R(px-7,2,14,5,'#2a2f38'); for(var k=0;k<3;k++) R(px-6+k*4,3,3,3,nt?'#fffbe0':'#c8ccd0'); if(nt){ ax.globalAlpha=0.18; R(px-16,0,32,14,'#fff6c0'); ax.globalAlpha=1; } });
  // tel çit + seyirciler
  R(0,g.hz-4,aw,6,'#3a4a3a'); for(i=0;i<aw;i+=3) R(i,g.hz-14,1,12,'rgba(200,210,200,.35)'); R(0,g.hz-14,aw,1,'#8a949a');
  for(i=4;i<aw;i+=9){ if(((i*13)%7)<3) continue; var hc=['#e0ac85','#c68c5e','#f1c27d'][(i>>2)%3]; R(i,g.hz-9,3,3,hc); R(i-1,g.hz-6,5,4,['#c0392b','#2980b9','#f4b03e','#27ae60','#eee'][(i>>1)%5]); }
  // çim (perspektif şeritler)
  for(j=g.hz+2;j<ah;j++){ var band=Math.floor(Math.pow((j-g.hz)/(ah-g.hz),0.7)*9)%2; R(0,j,aw,1,band?(nt?'#2f7a3a':'#3f9a46'):(nt?'#2a6e34':'#37903f')); }
  R(0,g.hz+1,aw,1,'#e8efe8'); // kale çizgisi
  // ceza sahası (perspektif)
  var bxw=g.gw*1.9, ty=g.gb+2; ax.fillStyle='rgba(240,245,240,.85)'; var x0=aw/2-g.gw*0.95, x1=aw/2+g.gw*0.95, X0=aw/2-g.gw*1.55, X1=aw/2+g.gw*1.55, yb=Math.round(g.gb+(ah-g.gb)*0.55);
  for(j=g.hz+1;j<=yb;j++){ var f=(j-g.hz)/(yb-g.hz); R(x0+(X0-x0)*f,j,1,1,'#e8efe8'); R(x1+(X1-x1)*f,j,1,1,'#e8efe8'); } R(X0,yb,X1-X0,1,'#e8efe8');
  R(aw/2-1,Math.round(g.gb+(ah-g.gb)*0.66),3,2,'#f4f8f4'); // penaltı noktası
  // kale: file + direkler
  var gx=g.gx, gy=g.gy, gw=g.gw, gh=g.gh; var rip=(S.ph==='res'&&S.res==='gol')?Math.max(0,1-S.t*1.5):0;
  R(gx+3,gy-4,gw-6,gh+4,'rgba(220,230,235,.10)'); for(i=gx+2;i<gx+gw-2;i+=3){ var dx=rip?Math.round(Math.sin((i-gx)*0.6+t*30)*rip*2):0; R(i+dx,gy-3,1,gh+3,'rgba(235,240,245,.45)'); } for(j=gy-3;j<gy+gh;j+=3) R(gx+2,j,gw-4,1,'rgba(235,240,245,.38)');
  R(gx-1,gy-2,gw+2,3,'#fafafa'); R(gx-1,gy-2,3,gh+3,'#fafafa'); R(gx+gw-2,gy-2,3,gh+3,'#fafafa'); R(gx-1,gy+1,gw+2,1,'#b8c0c8');
  // kaleci
  var kl=look(S.o.rakip?S.o.rakip[0]:'#2a2a2a',S.o.rakip?S.o.rakip[1]:'#111',null,true); kl.shirt=S.o.kaleciRenk||kRenk(S.o.forma&&S.o.forma[0],S.o.rakip&&S.o.rakip[0]); kl._t='fbk'+kl.shirt;
  var ks=spr(kl,0,0), kw=ks.width, khh=ks.height, kxc=aw/2, kyb=g.gb;
  var dive=0; if(S.ph==='fly'||S.ph==='res'){ var dt2=(S.ph==='fly'?S.t:S.dur+S.t); dive=cl((dt2-0.08)/0.35,0,1); }
  var kxo=S.kd*dive*gw*0.36+S.lean*3, kyo=0; if(S.kd!==0&&dive>0){ kyo=-Math.sin(dive*Math.PI)*gh*0.25*(S.by>0.5?1.5:0.8); }
  ax.save(); ax.translate(Math.round(kxc+kxo),Math.round(kyb+kyo)); if(S.kd!==0&&dive>0) ax.rotate(S.kd*dive*Math.PI/2*0.9); else if(S.lean) ax.rotate(S.lean*0.12); ax.drawImage(ks,Math.round(-kw/2),-khh); ax.restore();
  // baraj
  if(S.kind==='fk'){ var wy=Math.round(g.gb+(g.by-g.gb)*0.42), wc=aw/2+(g.bx-aw/2)*0.55, rl=look(S.o.rakip?S.o.rakip[0]:'#c0392b',S.o.rakip?S.o.rakip[1]:'#111'); var rs=spr(rl,0,0), jump=(S.ph==='fly'&&S.t<0.4)?Math.round(Math.sin(S.t/0.4*Math.PI)*4):0;
    for(i=0;i<S.wall.n;i++){ var wx=Math.round(wc-(S.wall.n-1)*rs.width*0.42+i*rs.width*0.84); ax.drawImage(rs,Math.round(wx-rs.width/2),wy-rs.height-jump); } S._wy=wy; }
  // top + uçuş
  var bx0=g.bx, by0=g.by-3, ex=aw/2+S.bx*gw/2, ey=g.gb-(S.by||0)*gh;
  var shooter=look(S.o.forma?S.o.forma[0]:'#e74c3c',S.o.forma?S.o.forma[1]:'#fff'), ss=spr(shooter,1,0);
  var sxo=(S.ph==='aim')?-12:-6; ax.drawImage(ss,Math.round(bx0+sxo-ss.width/2),Math.round(g.by-ss.height+4));
  if(S.ph==='aim'){ ball(bx0,by0,3); // nişan
    var axp=aw/2+S.aimX*gw/2, ayp=g.gb-S.aimY*gh; if(S.keys||S.drag){ var cc=Math.floor(t*6)%2?'#ffd23f':'#fff'; R(axp-3,ayp,2,1,cc); R(axp+2,ayp,2,1,cc); R(axp,ayp-3,1,2,cc); R(axp,ayp+2,1,2,cc); }
    if(S.drag&&S.path.length>1){ ax.fillStyle='rgba(255,255,255,.55)'; for(i=0;i<S.path.length;i+=2){ var pp=S.path[i]; R(pp[0]/K,pp[1]/K,1,1,'rgba(255,255,255,.6)'); } } }
  else { var tt=S.ph==='fly'?cl(S.t/S.dur,0,1):1; var stopT=1; if(S.res==='kurtardi') stopT=0.93; if(S.res==='baraj') stopT=0.42; if(S.res==='direk') stopT=0.98; var u=Math.min(tt,stopT);
    var lx=bx0+(ex-bx0)*u+S.curve*Math.sin(Math.PI*u)*(-gw*0.32), ly=by0+(ey-by0)*u-Math.sin(Math.PI*u)*(6+S.pow*8), rad=3-1.6*u;
    if(S.ph==='res'){ var rt=S.t; if(S.res==='kurtardi'||S.res==='baraj'||S.res==='direk'){ lx+=rt*(S.res==='direk'?-30:S.kd*-12)*(1-rt*0.3); ly+=rt*28-rt*rt*6; rad=1.8; } if(S.res==='gol'){ ly=Math.min(g.gb-1,ly+rt*8); rad=1.4; } if(S.res==='aut'){ ly-=rt*10; lx+=(S.bx>0?1:-1)*rt*14; } }
    R(lx-2,Math.max(ly+3,g.gb-1)-0,4,1,'rgba(0,0,0,.25)'); ball(lx,ly,rad); }
  // gece ışık parlaması
  if(nt){ ax.globalAlpha=0.07; R(0,g.hz,aw,ah-g.hz,'#fff6d0'); ax.globalAlpha=1; } }
function drawShotHud(){ var S=SH, g=shotGeom(); var s=K;
  if(S.o.baslik) lab(S.o.baslik,W/2,22,15,'#ffd23f');
  if(S.ph==='aim'){ var touch=G.isTouch||('ontouchstart' in window); lab(touch?'Kaleye doğru kaydır: hız = güç, eğri çiz = falso':'Fareyle sürükle · ya da ←→↑↓ nişan, BOŞLUK basılı tut = güç, A/D = falso',W/2,H-18,12,'#ffffff');
    if(S.hint) lab(S.hint,W/2,44,13,'#9fe0ff'); if(S.kind==='fk') lab('Serbest vuruş: barajın üstünden ya da yanından falsolu vur',W/2,S.hint?62:44,12,'#ffe9a8');
    if(S.charge>=0||S.keys){ var bw=Math.min(220,W*0.4), bx=W/2-bw/2, by=H-46; ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(bx-2,by-2,bw+4,12); var pw=cl(S.pow/1.35,0,1); ctx.fillStyle=S.pow>1.05?'#e8434f':S.pow>0.6?'#7ad66a':'#f4b03e'; ctx.fillRect(bx,by,bw*pw,8); ctx.fillStyle='#fff'; ctx.fillRect(bx+bw*(1.05/1.35),by-2,1,12); lab('GÜÇ',bx-24,by+4,11,'#fff'); if(Math.abs(S.curve)>0.03) lab('Falso '+(S.curve<0?'◀':'▶'),bx+bw+40,by+4,11,'#ffe9a8'); } }
  if(S.ph==='res'){ var m={gol:'GOOOL!',kurtardi:'KURTARDI!',aut:'AUT! Dışarı...',direk:'DİREK!',baraj:'BARAJDAN DÖNDÜ!'}[S.res], c=S.res==='gol'?'#7CFC7C':'#ff8a8a'; var sc=1+Math.max(0,0.4-S.t)*1.2; lab(m,W/2,H*0.42,Math.round(34*sc),c);
    if(S.res==='kurtardi') lab(S.honest?'Kaleci ipucunu dürüst verdi, sen ters köşeye vuramadın.':'Kaleci çalım attı! Ağırlığı öbür taraftaydı.',W/2,H*0.42+34,12,'#fff'); if(S.res==='gol'&&S.tell!==0&&Math.sign(S.bx)===-S.tell) lab('Ters köşe! İpucunu iyi okudun.',W/2,H*0.42+34,12,'#fff'); } }
// ---------------- MAÇ EKRANI (üstten piksel saha) ----------------
var MC=null;
G.fbMac=function(o,cb){ // o:{biz:{ad,r1,r2,guc,kal}, rak:{ad,r1,r2,guc,kal}, sut, baslik, firsat:[{dk,kind:'pen'|'fk'|'auto'|'rakip'}]}
  var dots=[]; for(var s=0;s<2;s++) for(var i=0;i<7;i++){ var hx=s?0.55+((i%3)*0.14):0.45-((i%3)*0.14); if(i===0) hx=s?0.95:0.05; dots.push({s:s,i:i,hx:hx,hy:i===0?0.5:0.18+((i*0.27)%0.7),x:0,y:0}); }
  dots.forEach(function(d){ d.x=d.hx; d.y=d.hy; });
  MC={o:o,cb:cb,dk:0,sk:[0,0],dots:dots,ball:{x:0.5,y:0.5,tx:0.5,ty:0.5},own:0,t:0,ev:(o.firsat||[]).slice().sort(function(a,b){ return a.dk-b.dk; }),log:['Hakem düdüğü çaldı, maç başladı!'],wait:0,gols:[]};
  G.paused=true; window.paused=true; whistle(1); };
function macLog(s){ MC.log.unshift(s); if(MC.log.length>3) MC.log.length=3; }
function macUpd(dt){ var M=MC; if(M.shot) return; if(M.wait>0){ M.wait-=dt; if(M.wait<=0&&M.end){ var cb=M.cb, sk=M.sk.slice(), gl=M.gols; MC=null; G.paused=false; window.paused=false; if(cb) try{ cb(sk,gl); }catch(e){ if(G.ysErr) ysErr(e,'fbMac cb'); } } return; }
  M.t+=dt; var dkPrev=M.dk; M.dk=Math.min(50,M.t*50/62);
  if(Math.floor(dkPrev)<25&&M.dk>=25){ macLog('İlk yarı bitti: '+M.sk[0]+'-'+M.sk[1]+'. Çay molası!'); whistle(2); }
  // top hareketi
  var B=M.ball; B.x+=(B.tx-B.x)*Math.min(1,dt*3.2); B.y+=(B.ty-B.y)*Math.min(1,dt*3.2); if(Math.hypot(B.tx-B.x,B.ty-B.y)<0.03){ if(Math.random()<0.18) M.own=1-M.own; var dir=M.own?-1:1; B.tx=cl(B.x+dir*rr(0.05,0.2),0.08,0.92); B.ty=cl(B.y+rr(-0.2,0.2),0.12,0.88); }
  M.dots.forEach(function(d){ var att=d.s===M.own; var tx=d.i===0?d.hx:cl(d.hx+(B.x-0.5)*0.6+(att?(d.s?-0.08:0.08):0),0.05,0.95), ty=d.i===0?cl(0.5+(B.y-0.5)*0.3,0.35,0.65):cl(d.hy+(B.y-0.5)*0.45,0.08,0.92); d.x+=(tx-d.x)*Math.min(1,dt*1.6); d.y+=(ty-d.y)*Math.min(1,dt*1.6); });
  // fırsatlar
  if(M.ev.length&&M.dk>=M.ev[0].dk){ var e=M.ev.shift(), o=M.o;
    if(e.kind==='rakip'){ var save=Math.random()<0.35+o.biz.kal*0.4; macLog(e.dk+"' "+o.rak.ad+' atağı... '+(save?'Kalecimiz '+(o.biz.kaleci||'')+' kurtardı!':'GOL! '+o.rak.ad+' buldu.')); if(!save){ M.sk[1]++; crowd(0.05,1); } else crowd(0.08,1); B.tx=save?0.15:0.03; B.ty=0.5; M.own=1; }
    else if(e.kind==='auto'){ var sc=Math.random()<0.25+o.biz.sut*0.35; macLog(e.dk+"' "+(e.kim||'Arkadaşın')+' vurdu... '+(sc?'GOOOL!':'az farkla dışarı.')); if(sc){ M.sk[0]++; M.gols.push({dk:e.dk,kim:e.kim||'?'}); crowd(0.15,1.6); } B.tx=sc?0.97:0.9; B.ty=0.5; M.own=0; }
    else { M.shot=true; macLog(e.dk+"' "+(e.kind==='pen'?'PENALTI! Topun başına sen geçiyorsun.':'Serbest vuruş! Topun başında sen varsın.')); whistle(1);
      setTimeout(function(){ G.fbShot({kind:e.kind,kal:o.rak.kal,sut:o.sut,forma:[o.biz.r1,o.biz.r2],rakip:[o.rak.r1,o.rak.r2],baslik:o.biz.ad+' '+M.sk[0]+'-'+M.sk[1]+' '+o.rak.ad+'  ·  '+e.dk+"'"},function(gol){ if(!MC) return; MC.shot=false; G.paused=true; window.paused=true; if(gol){ MC.sk[0]++; MC.gols.push({dk:e.dk,kim:'Sen'}); macLog(e.dk+"' GOOOL! Sen attın!"); } else macLog(e.dk+"' Olmadı... Seyirci elleriyle başını tutuyor."); }); },650); } }
  if(M.dk>=50&&!M.end){ M.end=true; M.wait=2.6; whistle(3); macLog('Maç bitti: '+M.o.biz.ad+' '+M.sk[0]+'-'+M.sk[1]+' '+M.o.rak.ad); } }
function drawMac(){ var M=MC, o=M.o, nt=night(); var pw=Math.min(aw-12,Math.round((ah-34)*1.7)), ph=Math.round(pw/1.7), px=Math.round(aw/2-pw/2), py=Math.round(ah/2-ph/2)+6, i;
  R(0,0,aw,ah,nt?'#141a28':'#5a6a5a'); for(i=0;i<aw;i+=3) R(i,py-6,1,ph+12,'rgba(200,210,200,.18)');
  for(i=0;i<pw;i+=8) R(px+i,py,8,ph,(i/8)%2?(nt?'#2a6e34':'#37903f'):(nt?'#2f7a3a':'#3f9a46'));
  var L='#e8efe8'; R(px,py,pw,1,L); R(px,py+ph-1,pw,1,L); R(px,py,1,ph,L); R(px+pw-1,py,1,ph,L); R(px+pw/2,py,1,ph,L);
  for(i=0;i<24;i++){ var a=i/24*Math.PI*2; R(px+pw/2+Math.cos(a)*ph*0.16,py+ph/2+Math.sin(a)*ph*0.16,1,1,L); }
  var bw=Math.round(pw*0.13), bh=Math.round(ph*0.5); R(px,py+ph/2-bh/2,bw,1,L); R(px,py+ph/2+bh/2,bw,1,L); R(px+bw,py+ph/2-bh/2,1,bh,L); R(px+pw-bw,py+ph/2-bh/2,bw,1,L); R(px+pw-bw,py+ph/2+bh/2,bw,1,L); R(px+pw-bw,py+ph/2-bh/2,1,bh,L);
  R(px-3,py+ph/2-8,3,16,'#fafafa'); R(px+pw,py+ph/2-8,3,16,'#fafafa');
  M.dots.forEach(function(d){ var x=Math.round(px+d.x*pw), y=Math.round(py+d.y*ph), c=d.s?o.rak.r1:o.biz.r1, c2=d.s?o.rak.r2:o.biz.r2; if(d.i===0) c='#e8c13a'; R(x-1,y-5,3,3,'#e0ac85'); R(x-2,y-2,5,3,c); R(x-1,y+1,3,2,c2); R(x-2,y+3,5,1,'rgba(0,0,0,.3)'); });
  var B=M.ball; ball(px+B.x*pw,py+B.y*ph-1,1.5);
  if(nt){ [[px-6,py-6],[px+pw+6,py-6],[px-6,py+ph+6],[px+pw+6,py+ph+6]].forEach(function(q){ R(q[0]-2,q[1]-2,4,4,'#fffbe0'); ax.globalAlpha=0.08; R(q[0]-20,q[1]-20,40,40,'#fff6c0'); ax.globalAlpha=1; }); } }
function drawMacHud(){ var M=MC, o=M.o; ctx.fillStyle='rgba(10,8,18,.85)'; var w=Math.min(W-20,420); ctx.fillRect(W/2-w/2,6,w,30); ctx.fillStyle=o.biz.r1; ctx.fillRect(W/2-w/2,6,6,30); ctx.fillStyle=o.rak.r1; ctx.fillRect(W/2+w/2-6,6,6,30);
  lab(o.biz.ad,W/2-40,21,13,'#fff','right'); lab(M.sk[0]+' - '+M.sk[1],W/2,21,17,'#ffd23f'); lab(o.rak.ad,W/2+40,21,13,'#fff','left'); lab(Math.floor(M.dk)+"'",W/2+w/2-14,21,11,'#9fe0ff','right');
  for(var i=0;i<M.log.length;i++){ ctx.globalAlpha=1-i*0.3; lab(M.log[i],W/2,H-18-i*17,i?11:13,i?'#ddd':'#fff'); } ctx.globalAlpha=1; if(o.baslik) lab(o.baslik,W/2,46,11,'#ffe9a8'); }
// ---------------- çizim + giriş ----------------
var lastT=performance.now();
function hook(){ /* __intHUD menuUI: iç mekânda ve evde de çizilsin */ if(!SH&&!MC) return; var nw=performance.now(), dt=Math.min(0.05,(nw-lastT)/1000); lastT=nw;
  try{ if(SH) shotUpd(dt); else if(MC) macUpd(dt); }catch(e){ if(G.ysErr) ysErr(e,'futbol_oyun'); SH=null; MC=null; G.paused=false; window.paused=false; return; }
  if(!SH&&!MC) return;
  K=Math.max(2,Math.round(Math.min(W/230,H/128))); var nw2=Math.ceil(W/K), nh2=Math.ceil(H/K); if(nw2!==aw||nh2!==ah){ aw=A.width=nw2; ah=A.height=nh2; }
  ax.setTransform(1,0,0,1,0,0); ax.globalAlpha=1; ax.imageSmoothingEnabled=false;
  if(SH) drawShot(); else drawMac();
  if(!FULL&&G.topHudHooks&&!G.__inInterior&&!G.__homeIn) return; /* dünyada üst katmanda (topHudHooks) basılır */
  ctx.save(); ctx.setTransform(RS,0,0,RS,0,0); ctx.imageSmoothingEnabled=false; ctx.drawImage(A,0,0,aw*K,ah*K); if(SH) drawShotHud(); else drawMacHud(); ctx.restore(); }
var FULL=false;
/* tam ekran sahnede alttaki dünyayı/iç mekânı hiç çizme (mobilde kare süresi yarıya iner) */
G.onBoot.push(function(){ setTimeout(function(){ var r0=G.render; G.render=function(){ if((SH||MC)&&aw>0){ ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#0d1020'; ctx.fillRect(0,0,cv.width,cv.height); FULL=true; try{ hook(); } finally { FULL=false; } return; } return r0.apply(this,arguments); }; },0); });
G.onBoot.push(function(){ hudHooks.push(hook); if(G.topHudHooks) topHudHooks.push(function(){ /* üstte tekrar: HUD'un üstünde kalsın */ if((SH||MC)&&!G.__inInterior){ ctx.save(); ctx.setTransform(RS,0,0,RS,0,0); ctx.imageSmoothingEnabled=false; ctx.drawImage(A,0,0,aw*K,ah*K); if(SH) drawShotHud(); else drawMacHud(); ctx.restore(); } }); });
function gp(e){ var p=G.scr2g?scr2g(e.clientX,e.clientY):{x:e.clientX,y:e.clientY}; var u=G.hudU||1; if(u>1){ p={x:p.x*u,y:p.y*u}; } return p; }
uiTaps.unshift(function(){ return !!(SH||MC); });
function aimFrom(S){ var g=shotGeom(), P=S.path, a=P[0], b=P[P.length-1]; var sx=a[0]/K, sy=a[1]/K, ex=b[0]/K, ey=b[1]/K, dx=ex-sx, dy=ey-sy, len=Math.hypot(dx,dy);
  if(dy>-4) return false; // aşağı/çok kısa
  // hedef: çizginin uzantısının kale düzlemine (kale ortası yüksekliği) ulaştığı nokta
  var ty=ey; if(ey>g.gb){ var k=(g.gb-g.gh*0.15-sy)/dy; ex=sx+dx*k; ty=g.gb-g.gh*0.15; }
  S.aimX=cl((ex-aw/2)/(g.gw/2),-1.4,1.4); S.aimY=cl((g.gb-ty)/g.gh,0,1.5);
  var dur=Math.max(0.06,(P[P.length-1][2]-P[0][2])/1000), sp=len*K/dur; S.pow=cl(sp/(H*2.3),0.2,1.4);
  var mx=0; for(var i=1;i<P.length-1;i++){ var qx=P[i][0]/K-sx, qy=P[i][1]/K-sy; var cr=(qx*dy-qy*dx)/(len||1); if(Math.abs(cr)>Math.abs(mx)) mx=cr; } S.curve=cl(-mx/(len||1)*1.6,-0.45,0.45); return true; }
document.addEventListener('pointerdown',function(e){ if(!SH||SH.ph!=='aim') return; var p=gp(e); SH.drag=true; SH.path=[[p.x,p.y,performance.now()]]; },true);
document.addEventListener('pointermove',function(e){ if(!SH||!SH.drag) return; var p=gp(e); SH.path.push([p.x,p.y,performance.now()]); if(SH.path.length>60) SH.path.splice(1,1); if(SH.path.length>2) aimFrom(SH); },true);
document.addEventListener('pointerup',function(e){ if(!SH||!SH.drag) return; var p=gp(e); SH.path.push([p.x,p.y,performance.now()]); SH.drag=false; if(aimFrom(SH)) shootNow(); else SH.path=[]; },true);
window.addEventListener('keydown',function(e){ if(!SH||SH.ph!=='aim') return; var k=e.key.toLowerCase(); SH.keys=SH.keys||{}; if(k==='arrowleft') SH.keys.l=1; if(k==='arrowright') SH.keys.r=1; if(k==='arrowup') SH.keys.u=1; if(k==='arrowdown') SH.keys.d=1; if(k==='a') SH.keys.cl=1; if(k==='d') SH.keys.cr=1; if(k===' '&&SH.charge<0){ SH.charge=0; } e.preventDefault(); e.stopPropagation(); },true);
window.addEventListener('keyup',function(e){ if(!SH) return; var k=e.key.toLowerCase(); if(!SH.keys) return; if(k==='arrowleft') SH.keys.l=0; if(k==='arrowright') SH.keys.r=0; if(k==='arrowup') SH.keys.u=0; if(k==='arrowdown') SH.keys.d=0; if(k==='a') SH.keys.cl=0; if(k==='d') SH.keys.cr=0; if(k===' '&&SH.charge>=0&&SH.ph==='aim'){ SH.pow=Math.max(0.25,SH.charge); SH.charge=-1; shootNow(); } },true);
G.FBOdbg={SH:function(){ return SH; },MC:function(){ return MC; },shoot:function(ax0,ay0,pow,cv){ if(!SH) return; SH.aimX=ax0; SH.aimY=ay0; SH.pow=pow; SH.curve=cv||0; shootNow(); },skip:function(){ if(SH){ SH.ph='res'; SH.t=5; } }};
})();

