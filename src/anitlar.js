// anitlar.js — büyük simgeler (sözde-3B): Yeditepe Stadı (kademeli tribün, ışık direkleri, maç geceleri seyirci/skor/uğultu),
// Kapalı Çarşı (kurşun kubbeler, kemerli kapılar), Asırlık Çınar (Yeşiltepe–Çınaraltı sınırında dev ağaç + çay bahçesi).
(function(){
var AN=window.AN={st:null,bz:null,cn:null,match:null};
function P(x,y,h){ return proj(x,y,h); }
// ---------------- kurulum ----------------
window.onBoot.push(function(){
  for(var i=0;i<buildings.length;i++){ var b=buildings[i]; if(b.kind==='stadium') AN.st=b; if(b.kind==='bazaar') AN.bz=b; }
  if(AN.st) stPrep(AN.st);
  var ox=12*BP+4, oy=5*BP+4, cx=(ox+2)*T, cy=(oy+2)*T; // park 12,5
  for(i=trees.length-1;i>=0;i--) if(dist(trees[i].x,trees[i].y,cx,cy)<95) trees.splice(i,1);
  for(i=decor.length-1;i>=0;i--){ var d=decor[i]; if(d.t==='pond'&&dist(d.x,d.y,cx,cy)<100) decor.splice(i,1); }
  AN.cn={x:cx,y:cy,lobes:[],spots:[],tables:[]};
  var r=mulberry(8812);
  for(i=0;i<9;i++){ var a=i/9*TAU+r()*0.4, d2=i===0?0:30+r()*26; AN.cn.lobes.push({x:i===0?0:cos(a)*d2,y:i===0?0:sin(a)*d2,r:i===0?54:34+r()*12,h:112+r()*24}); }
  for(i=0;i<70;i++){ var a2=r()*TAU, d3=r()*78; AN.cn.spots.push({x:cos(a2)*d3,y:sin(a2)*d3,r:3+r()*6,k:r()}); }
  [[-62,-40],[58,-46],[-66,42],[64,40],[0,70]].forEach(function(q,k){ AN.cn.tables.push({x:cx+q[0],y:cy+q[1],n:2+(k%2),sit:k!==4}); });
  if(window.sahneProp) sahneProp.add('cinar_buyuk',cx,cy+70,{src:'esya',key:'cinar'}); /* piksel görünümde el çizimi Asırlık Çınar + çay bahçesi */
});
// ---------------- STADYUM ----------------
var SEG=44;
function sup(c,n){ return (c<0?-1:1)*Math.pow(Math.abs(c),2/n); }
function stPrep(b){ var C={x:b.x+b.w/2,y:b.y+b.h/2}, rx=b.w/2-6, ry=b.h/2-6, ring=[];
  for(var k=0;k<SEG;k++){ var a=k/SEG*TAU; ring.push([sup(cos(a),4.2),sup(sin(a),4.2)]); }
  // kademeler: dış (yüksek) → iç (alçak)
  var tiers=[]; for(var t=0;t<=5;t++) tiers.push({s:0.93-t*0.05,h:44-t*7});
  var crowd=[], r=mulberry(4401);
  for(t=0;t<5;t++) for(k=0;k<SEG;k++) for(var q=0;q<3;q++){ var u=(k+r())/SEG*TAU, ss=lerp(tiers[t].s,tiers[t+1].s,0.3+r()*0.4), hh=lerp(tiers[t].h,tiers[t+1].h,0.5);
    crowd.push({x:C.x+sup(cos(u),4.2)*rx*ss,y:C.y+sup(sin(u),4.2)*ry*ss,h:hh,c:r()<0.62?(r()<0.5?'#1abc9c':'#f4f4f4'):(r()<0.5?'#e7d2b0':'#2c3e50'),ph:r()*TAU,away:Math.abs(u-PI*1.0)<0.5}); }
  var masts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(m){ return {x:C.x+m[0]*(rx+2),y:C.y+m[1]*(ry+2)}; });
  AN.S={b:b,C:C,rx:rx,ry:ry,ring:ring,tiers:tiers,crowd:crowd,masts:masts};
}
function rp(S,k,s,h){ var p=S.ring[(k+SEG)%SEG]; return P(S.C.x+p[0]*S.rx*s,S.C.y+p[1]*S.ry*s,h); }
function ringPath(S,s,h,rev){ for(var k=0;k<=SEG;k++){ var kk=rev?SEG-k:k, p=rp(S,kk,s,h); if(k===0) ctx.moveTo(p[0],p[1]); else ctx.lineTo(p[0],p[1]); } }
function lightsOn(){ var m=clockMin, M=AN.match; if(nightK<0.12&&!(weather.fog>0.4)) return 0; if(M&&m>=18*60&&m<23*60) return 1; return 0.6; } /* stadyum gece boyunca ışıklı (piksel sprite da gece hep aydınlık) */
function drawStadium(b){ var S=AN.S; if(!S) return; var C=S.C, i, k, t;
  // dış önlük (beton)
  ctx.fillStyle='#8d949b'; ctx.beginPath(); ringPath(S,1.04,0); ctx.fill();
  // saha
  ctx.fillStyle='#3f8f37'; ctx.beginPath(); ringPath(S,0.68,6); ctx.fill();
  var p0=P(C.x-S.rx*0.56,C.y-S.ry*0.42,6), p1=P(C.x+S.rx*0.56,C.y+S.ry*0.42,6), pw=p1[0]-p0[0], ph=p1[1]-p0[1];
  for(i=0;i<8;i++){ ctx.fillStyle=i%2?'#4a9a3f':'#43913a'; ctx.fillRect(p0[0]+pw*i/8,p0[1],pw/8+0.5,ph); }
  ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=1.6; ctx.strokeRect(p0[0],p0[1],pw,ph);
  var mx=(p0[0]+p1[0])/2, my=(p0[1]+p1[1])/2; ctx.beginPath(); ctx.moveTo(mx,p0[1]); ctx.lineTo(mx,p1[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(mx,my,ph*0.17,0,TAU); ctx.stroke();
  ctx.strokeRect(p0[0],my-ph*0.28,pw*0.14,ph*0.56); ctx.strokeRect(p1[0]-pw*0.14,my-ph*0.28,pw*0.14,ph*0.56);
  ctx.fillStyle='#fff'; ctx.fillRect(p0[0]-3,my-ph*0.08,3,ph*0.16); ctx.fillRect(p1[0],my-ph*0.08,3,ph*0.16);
  // maç: oyuncular
  var M=AN.match; if(M&&M.ph===1){ for(i=0;i<14;i++){ var u=hash2(i,3), vv=hash2(i,9), bx=mx+(sin(time*0.6+i*1.7)*0.3+(u-0.5)*0.6)*pw*0.9, by=my+(cos(time*0.5+i*2.3)*0.25+(vv-0.5)*0.5)*ph*0.9; ctx.fillStyle=i<7?'#1abc9c':'#c0392b'; ctx.fillRect(bx-1.5,by-1.5,3,3); }
    ctx.fillStyle='#fff'; ctx.fillRect(mx+sin(time*0.9)*pw*0.3-1,my+sin(time*1.3)*ph*0.25-1,2,2); }
  // tribün kademeleri (içten dışa)
  for(t=4;t>=0;t--){ var A=S.tiers[t], B=S.tiers[t+1];
    for(k=0;k<SEG;k++){ var a0=rp(S,k,A.s,A.h), a1=rp(S,k+1,A.s,A.h), b1=rp(S,k+1,B.s,B.h), b0=rp(S,k,B.s,B.h);
      var sec=(k>>2)%2, col=t%2?(sec?'#178f78':'#1a9d84'):(sec?'#d9dde0':'#c9ced2'); if((k>=SEG*0.45&&k<=SEG*0.55)) col=t%2?'#a83a32':'#b9443b';
      ctx.fillStyle=col; quad(a0[0],a0[1],a1[0],a1[1],b1[0],b1[1],b0[0],b0[1]); ctx.fill(); }
    ctx.strokeStyle='rgba(0,0,0,.25)'; ctx.lineWidth=1; ctx.beginPath(); ringPath(S,B.s,B.h); ctx.stroke(); }
  // seyirci
  var cr=AN.match?(AN.match.ph>=0&&AN.match.ph<=2?1:0):(clockMin>10*60&&clockMin<17*60?0.12:0);
  if(cr>0){ var jump=AN.match&&AN.match.cheer>0; var n=S.crowd.length;
    for(i=0;i<n;i++){ var c=S.crowd[i]; if(cr<1&&hash2(i,1)>cr) continue; var hh=c.h+(jump?Math.max(0,sin(time*9+c.ph))*3:0), q=P(c.x,c.y,hh); ctx.fillStyle=c.c; ctx.fillRect(q[0]-1.3,q[1]-1.3,2.6,2.6); } }
  // üst çember + çatı saçağı
  ctx.fillStyle='#b9c0c6'; ctx.beginPath(); ringPath(S,1.0,46); ringPath(S,0.93,44,true); ctx.fill('evenodd');
  ctx.fillStyle='rgba(225,232,238,.78)'; ctx.beginPath(); for(k=Math.round(SEG*0.66);k<=Math.round(SEG*0.84);k++){ var o=rp(S,k,1.0,60); if(k===Math.round(SEG*0.66)) ctx.moveTo(o[0],o[1]); else ctx.lineTo(o[0],o[1]); }
  for(k=Math.round(SEG*0.84);k>=Math.round(SEG*0.66);k--){ var o2=rp(S,k,0.8,62); ctx.lineTo(o2[0],o2[1]); } ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(80,90,100,.6)'; ctx.stroke();
  // dış cephe (kameraya bakan)
  for(k=0;k<SEG;k++){ var w0=S.ring[k], w1=S.ring[(k+1)%SEG], X0=C.x+w0[0]*S.rx, Y0=C.y+w0[1]*S.ry, X1=C.x+w1[0]*S.rx, Y1=C.y+w1[1]*S.ry, nx=(Y1-Y0), ny=-(X1-X0);
    if(nx*(cam.x-(X0+X1)/2)+ny*(cam.y-(Y0+Y1)/2)<=0) continue;
    var A0=P(X0,Y0,0), A1=P(X1,Y1,0), B1=P(X1,Y1,46), B0=P(X0,Y0,46), L=0.72+0.22*clamp((-nx*0.6-ny*0.8)/Math.hypot(nx,ny)*0.5+0.5,0,1);
    ctx.fillStyle=shade('#9aa3ab',L); quad(A0[0],A0[1],A1[0],A1[1],B1[0],B1[1],B0[0],B0[1]); ctx.fill();
    var m1=P(X0,Y0,30), m2=P(X1,Y1,30), m3=P(X1,Y1,38), m4=P(X0,Y0,38); ctx.fillStyle=k%2?'#14806b':'#1a9d84'; quad(m1[0],m1[1],m2[0],m2[1],m3[0],m3[1],m4[0],m4[1]); ctx.fill();
    if(k%2===0){ ctx.strokeStyle='rgba(0,0,0,.18)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(A0[0],A0[1]); ctx.lineTo(B0[0],B0[1]); ctx.stroke(); } }
  // skor tabelası (doğu ucunda, çatı hizasında yatay dev ekran)
  var sc=P(C.x+S.rx*0.86,C.y,78); ctx.fillStyle='#4b535a'; ctx.fillRect(sc[0]-3,sc[1]+8,6,10); ctx.fillStyle='#101418'; rr(ctx,sc[0]-30,sc[1]-13,60,26,3); ctx.fill(); ctx.strokeStyle='#5d656c'; ctx.lineWidth=1.5; ctx.stroke();
  ctx.font='bold 8.5px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#ffcf4a';
  ctx.fillText(M?('MRT '+M.a+'-'+M.b+' '+M.opp.k):'MARTISPOR',sc[0],sc[1]-5); ctx.fillStyle='#7fe3ff'; ctx.fillText(M?(M.ph===1?M.min+'\'':M.ph===0?'19:30':'MAÇ SONU'):'YEDİTEPE',sc[0],sc[1]+6);
  // ışık direkleri
  var on=lightsOn();
  for(i=0;i<4;i++){ var ms=S.masts[i], q0=P(ms.x,ms.y,0), q1=P(ms.x,ms.y,165); ctx.strokeStyle='#5d656c'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(q0[0],q0[1]); ctx.lineTo(q1[0],q1[1]); ctx.stroke();
    ctx.save(); ctx.translate(q1[0],q1[1]); ctx.rotate(atan2(C.y-ms.y,C.x-ms.x)+PI/2); ctx.fillStyle='#2b3035'; ctx.fillRect(-13,-6,26,12);
    ctx.fillStyle=on?'#fffbe0':'#9aa4ad'; for(var r2=0;r2<2;r2++)for(var c2=0;c2<5;c2++) ctx.fillRect(-11.5+c2*4.8,-4.5+r2*5,3.6,3.6); ctx.restore(); }
}
var _db3=window.drawBuilding3D;
window.drawBuilding3D=function(b){
  if(b.kind==='stadium'&&AN.S){ drawStadium(b); return; }
  _db3(b);
  if(b.kind==='bazaar') drawBazaar(b);
};
// ---------------- KAPALI ÇARŞI ----------------
var domeSpr=null;
function mkDome(){ domeSpr=mkCanvas(64,64); var g=domeSpr.getContext('2d'), gr=g.createRadialGradient(24,22,2,32,32,31); gr.addColorStop(0,'#e3e8ec'); gr.addColorStop(0.45,'#a8b0b6'); gr.addColorStop(1,'#5d656b'); g.fillStyle=gr; g.beginPath(); g.arc(32,32,30,0,TAU); g.fill();
  g.strokeStyle='rgba(40,46,52,.35)'; g.lineWidth=1.2; for(var k=0;k<8;k++){ g.beginPath(); g.moveTo(32,32); g.lineTo(32+cos(k*PI/4)*30,32+sin(k*PI/4)*30); g.stroke(); } g.beginPath(); g.arc(32,32,30,0,TAU); g.stroke(); }
function dome(x,y,h0,r,hd){ var b0=P(x,y,h0), t0=P(x,y,h0+hd); ctx.fillStyle='#8b6e55'; ctx.beginPath(); ctx.arc(b0[0],b0[1],r*1.05,0,TAU); ctx.fill();
  var cx=(b0[0]+t0[0])/2, cy=(b0[1]+t0[1])/2; ctx.drawImage(domeSpr,cx-r,cy-r,r*2,r*2); ctx.fillStyle='#d4af37'; ctx.beginPath(); ctx.arc(t0[0],t0[1],r>20?2.6:1.6,0,TAU); ctx.fill(); }
function drawBazaar(b){ if(!domeSpr) mkDome(); var h=b.h3, i, j;
  var r0=P(b.x,b.y,h), r1=P(b.x+b.w,b.y+b.h,h), rw=r1[0]-r0[0], rh=r1[1]-r0[1]; // eski çatı lekelerini ört: kiremit şeritler
  for(i=0;i<8;i++){ ctx.fillStyle=i%2?'#b95a3d':'#a24a30'; ctx.fillRect(r0[0]+3+i*(rw-6)/8,r0[1]+3,(rw-6)/8+0.5,rh-6); }
  for(j=0;j<4;j++)for(i=0;i<4;i++){ if((i===1||i===2)&&(j===1||j===2)) continue; dome(b.x+(i+0.5)*b.w/4,b.y+(j+0.5)*b.h/4,h,b.w/8-4,12); }
  dome(b.x+b.w/2,b.y+b.h/2,h+6,b.w/4-6,26);
  // kemerli kapılar
  var x0=b.x,y0=b.y,x1=b.x+b.w,y1=b.y+b.h, cx=cam.x, cy=cam.y;
  function gate(ax,ay,bx,by){ var A0=P(ax,ay,0), B0=P(bx,by,0), A1=P(ax,ay,20), B1=P(bx,by,20), M=P((ax+bx)/2,(ay+by)/2,27);
    ctx.fillStyle='#3a2418'; ctx.beginPath(); ctx.moveTo(A0[0],A0[1]); ctx.lineTo(A1[0],A1[1]); ctx.quadraticCurveTo(M[0],M[1],B1[0],B1[1]); ctx.lineTo(B0[0],B0[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#e3c98f'; ctx.lineWidth=2; ctx.stroke(); }
  var mx=(x0+x1)/2, my=(y0+y1)/2;
  if(cy>y1) gate(mx-14,y1,mx+14,y1); if(cy<y0) gate(mx-14,y0,mx+14,y0); if(cx<x0) gate(x0,my-14,x0,my+14); if(cx>x1) gate(x1,my-14,x1,my+14);
}
// ---------------- ASIRLIK ÇINAR ----------------
groundHooks.push(function(vis){ var N=AN.cn; if(!N||!vis(N.x-160,N.y-160,320,320)) return; if(window.PX&&PX.isOn&&PX.esya&&PX.esya('cinar_buyuk')) return; var i,j;
  ctx.fillStyle='rgba(12,26,12,.32)'; ctx.beginPath(); ctx.ellipse(N.x+26,N.y+20,98,86,0,0,TAU); ctx.fill();
  ctx.fillStyle='rgba(190,170,130,.35)'; ctx.beginPath(); ctx.ellipse(N.x,N.y,92,86,0,0,TAU); ctx.fill(); // çakıl zemin
  // semaver kulübesi
  ctx.fillStyle='#7b4a2a'; ctx.fillRect(N.x+76,N.y-14,22,28); ctx.fillStyle='#c0392b'; ctx.fillRect(N.x+74,N.y-17,26,6); ctx.fillStyle='#c8ccd0'; ctx.beginPath(); ctx.arc(N.x+87,N.y+3,5,0,TAU); ctx.fill();
  var day=clockMin>7*60&&clockMin<23*60;
  for(i=0;i<N.tables.length;i++){ var t=N.tables[i];
    ctx.fillStyle='rgba(0,0,0,.2)'; ctx.beginPath(); ctx.arc(t.x+2,t.y+2,8,0,TAU); ctx.fill(); ctx.fillStyle='#e9ecef'; ctx.beginPath(); ctx.arc(t.x,t.y,8,0,TAU); ctx.fill(); ctx.strokeStyle='#9aa'; ctx.lineWidth=1; ctx.stroke();
    for(j=0;j<t.n;j++){ var a=j/t.n*TAU+i, sx=t.x+cos(a)*14, sy=t.y+sin(a)*14; ctx.fillStyle='#b5651d'; ctx.fillRect(sx-3,sy-3,6,6);
      if(day&&t.sit){ // oturan amcalar
        var sip=(sin(time*0.8+i*2+j*3)>0.93); ctx.fillStyle=['#5d6d7e','#7f6a4f','#34495e','#6d4c41'][(i+j)%4]; ctx.beginPath(); ctx.ellipse(sx,sy,5,6,a,0,TAU); ctx.fill();
        ctx.fillStyle=['#c9c9c9','#e0a98a','#8b6b4a'][(i*3+j)%3]; ctx.beginPath(); ctx.arc(sx-cos(a)*1.5,sy-sin(a)*1.5,3.4,0,TAU); ctx.fill();
        if(sip){ ctx.fillStyle='#b5451b'; ctx.fillRect(sx-cos(a)*5-1,sy-sin(a)*5-1,2.4,2.4); } } }
    ctx.fillStyle='#b5451b'; ctx.fillRect(t.x-3,t.y-1,2,2.4); ctx.fillRect(t.x+1.5,t.y-2,2,2.4);
    if(i===1){ ctx.fillStyle='#6b3e1f'; ctx.fillRect(t.x-5,t.y-4,10,8); ctx.fillStyle='#f2e6c9'; ctx.fillRect(t.x-4,t.y-3,3.5,6); ctx.fillRect(t.x+0.5,t.y-3,3.5,6); } // tavla
  }
});
var _cinAlpha=1;
function drawCinar(N){ var under=dist(pl.x,pl.y,N.x,N.y)<95; _cinAlpha+=((under?0.32:0.97)-_cinAlpha)*0.12; var i;
  // gövde (benekli kabuk)
  var b0=P(N.x,N.y,0), b1=P(N.x,N.y,92); ctx.lineCap='round'; ctx.strokeStyle='#8a8170'; ctx.lineWidth=17; ctx.beginPath(); ctx.moveTo(b0[0],b0[1]); ctx.lineTo(b1[0],b1[1]); ctx.stroke();
  ctx.strokeStyle='#c9c0a6'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(b0[0]-3,b0[1]-2); ctx.lineTo(b1[0]-3,b1[1]-2); ctx.stroke();
  [[0.9,0.3],[-0.7,0.8],[0.2,-1]].forEach(function(d){ var e=P(N.x+d[0]*46,N.y+d[1]*46,108); ctx.strokeStyle='#7d7463'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(b1[0],b1[1]); ctx.lineTo(e[0],e[1]); ctx.stroke(); }); ctx.lineCap='butt';
  ctx.globalAlpha=_cinAlpha;
  for(var pass=(_cinAlpha<0.6?2:0);pass<3;pass++) for(i=0;i<N.lobes.length;i++){ var L=N.lobes[i], c=P(N.x+L.x,N.y+L.y,L.h+(pass*6));
    ctx.fillStyle=pass===0?'#24561f':pass===1?'#2f6f28':'#3f8a32'; ctx.beginPath(); ctx.arc(c[0]-pass*4,c[1]-pass*4,L.r*(1-pass*0.22),0,TAU); ctx.fill(); }
  if(_cinAlpha>0.6) for(i=0;i<N.spots.length;i++){ var s=N.spots[i], q=P(N.x+s.x,N.y+s.y,136); ctx.fillStyle=s.k<0.5?'rgba(20,60,20,.35)':'rgba(140,200,90,.3)'; ctx.beginPath(); ctx.arc(q[0],q[1],s.r,0,TAU); ctx.fill(); }
  ctx.globalAlpha=1;
  if(_cinAlpha>0.8){ var tg=P(N.x,N.y,175); ctx.font='bold 11px system-ui,sans-serif'; var w=ctx.measureText('Asırlık Çınar').width+10; ctx.fillStyle='rgba(15,22,30,.72)'; rr(ctx,tg[0]-w/2,tg[1]-9,w,17,6); ctx.fill(); ctx.fillStyle='#d8ffb0'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('Asırlık Çınar',tg[0],tg[1]); }
}
window.overlayHooks=window.overlayHooks||[];
if(!window.drawOverlays){ window.drawOverlays=function(vis){ for(var i=0;i<overlayHooks.length;i++) overlayHooks[i](vis); }; }
overlayHooks.push(function(vis){ var N=AN.cn; if(N&&vis(N.x-200,N.y-200,400,400)) drawCinar(N); });
// gövde çarpışması
updHooks.push(function(dt){ var N=AN.cn; if(!N) return; var o=pl.veh||pl, R=pl.veh?30:15, d=dist(o.x,o.y,N.x,N.y);
  if(d<R&&d>0.01){ var a=atan2(o.y-N.y,o.x-N.x); o.x=N.x+cos(a)*R; o.y=N.y+sin(a)*R; if(pl.veh){ var sp=Math.hypot(pl.veh.vx||0,pl.veh.vy||0); if(sp>120){ toast(pick(['Çınar 400 yaşında. Senin araban 4 dakika daha.','Ağaç kımıldamadı bile.','Çay bahçesinden alkış geldi. İronik olanından.']),2.5); } if(pl.veh.vx!==undefined){ pl.veh.vx*=-0.3; pl.veh.vy*=-0.3; } if(pl.veh.speed!==undefined) pl.veh.speed*=-0.3; } if(!pl.veh){ pl.x=o.x; pl.y=o.y; } } });
var OVER=['"Emekli maaşı yatmış. Bakkala borcu ödedim, cebimde yine bakkal kaldı."','"Oğlan yazılımcı oldu. Ne iş yaptığını hâlâ bilmiyoruz ama telefonu hep elinde."','"Bu ağaç Osmanlı\'yı gördü, Cumhuriyeti gördü, bizim muhtarı da görüyor. Sabırlı ağaç."','"Dünkü maçta hakem bizi yaktı. Hayır izlemedim, ama biliyorum."','"Kira yine artmış. Ev sahibi \'piyasa böyle\' diyor. Piyasa kim, bir tanışalım."','"Doktor tuzu kes dedi. Çayı kesmedi, dikkat ettim."','"Gençler çınarın altında fotoğraf çekiyor, bizi kadrajdan çıkarıyorlar. Biz manzarayız evladım."'];
var CARV=['Gövdede: "A.K. + S.T. 1994" — kalbin yarısı kabukla kapanmış.','Gövdede: "Burada 2009\'da kimse yoktu — Cem". Cem\'in olduğu belli.','Gövdede: "Sevgi baki, kira fani."','Gövdede küçük bir levha: "Ağaca yazı yazmayın. — Muhtarlık". Levhanın üstüne de yazılmış.','Gövdede: "Yeditepe Martıspor şampiyon olacak 1988". Olmadı.'];
interactProviders.push(function(){ var N=AN.cn; if(!N||pl.veh||dist(pl.x,pl.y,N.x,N.y)>80) return null;
  var night=clockMin<7*60||clockMin>=23*60;
  if(night) return {label:'Gövdedeki yazıları oku',pri:3,x:N.x,y:N.y,fn:function(){ toast(pick(CARV),4); }};
  return {label:'Çınar altında çay (₺10)',pri:3,x:N.x,y:N.y,fn:function(){ if(money<10){ toast('Ocakçı: "Hesap yazarım ama defter de doldu."',3); return; } money-=10; pl.hp=Math.min(100,pl.hp+8); clockMin+=10; sfx&&sfx('ok');
    toast('Çay demli. Yan masadan: '+pick(OVER),4.5); if(Math.random()<0.18) setTimeout(function(){ toast(pick(CARV),3.5); },4800); }};
});
mmHooks.push(function(Pm,dot){ if(AN.cn) dot(AN.cn.x,AN.cn.y,3,'#3f8a32'); if(AN.S) dot(AN.S.C.x,AN.S.C.y,AN.match&&AN.match.ph===1?3.4:2.4,AN.match&&AN.match.ph===1&&(time*2)%1<0.5?'#1abc9c':'#d9dde0'); });
// ---------------- MAÇ GECESİ ----------------
var OPP=[{n:'Karadere Gücü',k:'KRD'},{n:'Dereboyu SK',k:'DRB'},{n:'Kumluk Demirspor',k:'KDS'},{n:'Yokuşbaşı Gençlik',k:'YGŞ'},{n:'Tepeüstü Belediyespor',k:'TBS'}];
function matchDay(){ return dayCount%3===1; }
var roarNode=null;
function crowdAudio(lvl){ if(!actx||window.muted) return; try{
  if(!roarNode){ var n=actx.sampleRate*2, buf=actx.createBuffer(1,n,actx.sampleRate), d=buf.getChannelData(0), l=0; for(var i=0;i<n;i++){ l=(l+0.08*(Math.random()*2-1))/1.08; d[i]=l*4; }
    var s=actx.createBufferSource(); s.buffer=buf; s.loop=true; var f=actx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=520; f.Q.value=0.6; var g=actx.createGain(); g.gain.value=0; s.connect(f); f.connect(g); g.connect(actx.destination); s.start(); roarNode={s:s,g:g}; }
  roarNode.g.gain.setTargetAtTime(lvl*(window.sfxVol!==undefined?sfxVol:1),actx.currentTime,0.25); }catch(e){} }
updHooks.push(function(dt){ if(!AN.S) return; var m=clockMin, M=AN.match;
  if(matchDay()&&m>=17*60&&m<23*60&&!M){ var o=OPP[dayCount%OPP.length]; M=AN.match={opp:o,a:0,b:0,ph:0,min:0,cheer:0,day:dayCount}; if(m>=19*60+40&&m<21*60+15) M.ph=1; else if(m>=21*60+15){ M.ph=2; M.min=90; M.a=dayCount%3; M.b=(dayCount>>1)%2; } }
  if(M&&(M.day!==dayCount&&m>=6*60)){ AN.match=null; crowdAudio(0); return; }
  if(!M){ if(roarNode) crowdAudio(0); return; }
  var d=dist(pl.x,pl.y,AN.S.C.x,AN.S.C.y), near=clamp(1-(d-150)/900,0,1);
  M.cheer=Math.max(0,M.cheer-dt);
  if(M.ph===0&&m>=19*60+30){ M.ph=1; M.min=0; if(near>0.2) toast('Yeditepe Stadı: Martıspor – '+M.opp.n+' maçı başladı!',3); }
  if(M.ph===1){ var nm=floor((m-(19*60+30))*1.0); if(nm>45&&nm<60) nm=45; else if(nm>=60) nm=nm-15; if(nm>M.min){ M.min=nm;
      if(Math.random()<0.03){ M.a++; M.cheer=6; if(near>0.05) toast('GOOOL! Martıspor '+M.a+'-'+M.b+' '+M.opp.k+' — tribünler yıkılıyor!',3); if(near>0.6) cam.shake=Math.max(cam.shake,3); }
      else if(Math.random()<0.024){ M.b++; if(near>0.05) toast('Deplasman golü... Stattan derin bir "ıııh" sesi yükseliyor. '+M.a+'-'+M.b,3); } }
    if(M.min>=90){ M.ph=2; var res=M.a>M.b?'kazandı':M.a<M.b?'kaybetti':'berabere kaldı';
      civilPost('@MartısporTaraftar',M.a>M.b?'Martıspor '+M.a+'-'+M.b+' kazandı! Bu gece Çınaraltı\'nda korna serbest (değil, muhtar uyardı).':M.a<M.b?'Yine '+M.a+'-'+M.b+'. Hakem, çim, rüzgâr, Merkür retrosu. Bizden kaynaklı değil.':'Berabere '+M.a+'-'+M.b+'. Ne sevinebildik ne üzülebildik, Martıspor klasiği.',{good:M.a>=M.b});
      if(near>0.2) toast('Maç bitti: Martıspor '+res+' ('+M.a+'-'+M.b+'). Taraftar çıkıyor.',3.5); fansOut(M.a-M.b); } }
  var lvl=(M.ph===1?0.05+(M.cheer>0?0.14:0):M.ph===0&&m>18*60+30?0.025:0)*near*near; crowdAudio(lvl);
});
function fansOut(diff){ if(typeof makePed!=='function') return; var S=AN.S, gates=[[0,1.15],[0,-1.15],[1.15,0],[-1.15,0]];
  var L=diff>0?['Şampiyon Martıspor!','Bu sene bizim sene!','Hakem bile bizi tutamadı!']:diff<0?['Seneye...','Ben dedim ilk yarı oyuncu değişsin diye.','Bilet parasına yazık.']:['Bir puan bir puandır.','Bunu da kazanamadık, kaybetmedik de.'];
  for(var i=0;i<12;i++){ var g=gates[i%4], x=S.C.x+g[0]*S.rx+rnd(-20,20), y=S.C.y+g[1]*S.ry+rnd(-20,20); var tt=tget(floor(x/T),floor(y/T)); if(tt!==SIDE&&tt!==PLAZA&&tt!==PARK&&tt!==ROAD) continue;
    try{ var p=makePed(x,y,false); if(!p) continue; p.style='scarf'; p.scarf=i%2?'#1abc9c':'#f4f4f4'; if(typeof pickDest==='function') pickDest(p); if(peds.indexOf(p)<0) peds.push(p); if(i%3===0&&typeof say==='function') say(p,pick(L),3); }catch(e){} } }
// ---------------- ışıklar ----------------
extraLightHooks.push(function(l,S,z){ var A=AN.S; if(!A||(window.PX&&PX.isOn)) return; var on=lightsOn(); if(!on||dist(cam.x,cam.y,A.C.x,A.C.y)>1400) return;
  var c=S(A.C.x,A.C.y), r=170*z; l.globalAlpha=0.95*on; l.drawImage(lightSpr,c[0]-r,c[1]-r,r*2,r*2);
  for(var i=0;i<4;i++){ var m=A.masts[i], q=proj(m.x,m.y,165), s=S(q[0],q[1]), r2=36*z; l.drawImage(lightSpr,s[0]-r2,s[1]-r2,r2*2,r2*2); } l.globalAlpha=1; });
postLightHooks.push(function(vis){ var A=AN.S; if(!A||(window.PX&&PX.isOn)) return; /* piksel görünümde projektörler sprite'ın ışık katmanında */ var on=lightsOn(); if(!on||!vis(A.b.x-300,A.b.y-300,A.b.w+600,A.b.h+600)) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(var i=0;i<4;i++){ var m=A.masts[i], q=proj(m.x,m.y,165); ctx.globalAlpha=0.55*on; var g=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],42); g.addColorStop(0,'rgba(255,252,225,1)'); g.addColorStop(0.3,'rgba(255,245,200,.45)'); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(q[0],q[1],42,0,TAU); ctx.fill();
    ctx.globalAlpha=0.07*on; var c=proj(A.C.x,A.C.y,6); ctx.fillStyle='#fffbe0'; ctx.beginPath(); ctx.moveTo(q[0],q[1]); var a=atan2(c[1]-q[1],c[0]-q[0]); ctx.lineTo(c[0]+cos(a+1.4)*60,c[1]+sin(a+1.4)*60); ctx.lineTo(c[0]+cos(a-1.4)*60,c[1]+sin(a-1.4)*60); ctx.closePath(); ctx.fill(); }
  ctx.restore(); });
// piksel görünüm: saha ışığı havuzu (eski vektör parlamaları yerine)
updHooks.push(function(){ var A=AN.S; if(!A||!(window.PX&&PX.isOn)) return; var on=lightsOn(); if(!on) return; lightPts.push({x:A.C.x,y:A.C.y,r:110,a:0.25*on}); var b=A.b; if(b){ var m=36; lightPts.push({x:b.x-m,y:b.y+b.h/2,r:90,a:0.5*on},{x:b.x+b.w+m,y:b.y+b.h/2,r:90,a:0.5*on},{x:b.x+b.w/2,y:b.y-m,r:90,a:0.5*on},{x:b.x+b.w/2,y:b.y+b.h+m,r:90,a:0.5*on}); } });
window.anitDbg={AN:AN,matchDay:matchDay,lightsOn:lightsOn};
})();

