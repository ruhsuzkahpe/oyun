// ev_iso.js — Ev içi artık 2.5D (mekânlarla aynı piksel-izometrik iç mekân motoru, ic_pix.js).
// karakter.js homeRender → G.evIsoRender(HOME, dekor). Eşyalar, etkileşim noktaları ve kayıt değişmez; yalnız görünüm.
(function(){ var G=window;
var TIER=[
  {wall:'#7d7366',wall2:'#5a5248',pat:'brick',floor:'#5e5044',fpat:'concrete',gloss:0.05,ambD:'#c8bca8',ambN:'#5a5a78',light:'bulb'},
  {wall:'#d8c9ae',wall2:'#8a6a4a',pat:'wood',floor:'#8a6440',fpat:'wood',gloss:0.12,ambD:'#f0e4d0',ambN:'#6a6a8c',light:'pend'},
  {wall:'#e6dccb',wall2:'#5a7a8a',pat:'panel',floor:'#a07a50',fpat:'wood',gloss:0.18,ambD:'#fff4e4',ambN:'#70709a',light:'pend'},
  {wall:'#f2ede4',wall2:'#b89a5a',pat:'damask',floor:'#c9a46b',floor2:'#e0c48a',fpat:'checker',gloss:0.3,ambD:'#fffaf0',ambN:'#7a78a8',light:'pend'}];
function ICP(){ return G.ICP; }
function regIK(){ var I=ICP(); if(!I||I.IK.evGardirop) return; var IK=I.IK, R=I.R, sh=I.sh, X=I.X, Y=I.Y, box3=I.box3, glow=I.glow, INK='#120c18';
  IK.evGardirop=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,34,sh(o.col,0.12),o.col), m=Math.round((b.x0+b.x1)/2); R(c,m,b.yf+1,1,33,INK); R(c,m-3,b.yf+15,2,4,'#d4af37'); R(c,m+2,b.yf+15,2,4,'#d4af37'); R(c,b.x0+2,b.yf+2,1,30,'rgba(255,255,255,.12)'); };
  IK.evKasa=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,18,'#5a6068','#3e434a'), u=Math.round((b.x0+b.x1)/2); R(c,u-3,b.yf+5,6,6,'#2a2e33'); R(c,u-2,b.yf+6,4,4,'#bbbbbb'); R(c,u,b.yf+7,1,2,INK); R(c,b.x1-3,b.yf+4,1,8,'#9aa3ad'); };
  IK.evRaf=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,7,'#8a6440',o.col||'#6a4a2a'), n=Math.min(o.n||0,10), i; R(c,b.x0+2,b.yf+7,2,6,'#4a2e18'); R(c,b.x1-4,b.yf+7,2,6,'#4a2e18');
    for(i=0;i<n;i++){ var u=b.x0+3+i*Math.max(4,Math.floor((b.x1-b.x0-6)/10)), col=['#d4af37','#c0c0c0','#cd7f32'][i%3]; R(c,u,b.yt-6,3,4,col); R(c,u+1,b.yt-2,1,2,col); R(c,u-1,b.yt-1,5,1,sh(col,-0.3)); R(e,u,b.yt-6,1,1,'rgba(255,240,180,.6)'); } };
  IK.evTv=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,8,'#3a2a20','#2a1c14'), u=Math.round((b.x0+b.x1)/2), w=Math.max(20,b.x1-b.x0-4), v=b.yt-16, on=Math.floor((G.time||0)*2)%2, col=on?'#5aa0ff':'#ffc078';
    R(c,u-w/2-1,v-1,w+2,16,INK); R(c,u-w/2,v,w,14,'#0a0a10'); R(c,u-w/2+1,v+1,w-2,12,col); R(c,u-w/2+2,v+2,(w-4)>>1,2,'rgba(255,255,255,.35)'); R(e,u-w/2+1,v+1,w-2,12,on?'rgba(90,160,255,.45)':'rgba(255,190,120,.4)'); glow(e,u,v+6,w*0.8,col,0.3);
    if(o.konsol){ R(c,u-5,b.yf+2,10,3,'#222'); R(c,u+3,b.yf+3,1,1,'#3dff6a'); } };
  IK.evYatak=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,8,'#f3efe6','#7a5a3a'), bl=o.blanket||'#c0392b'; R(c,b.x0-1,b.yt-10,3,b.yb-b.yt+10,'#6a4a2e'); R(c,b.x0+2,b.yt+1,Math.max(6,Math.round((b.x1-b.x0)*0.22)),Math.max(3,b.yb-b.yt-10),'#ffffff');
    var bx=b.x0+Math.round((b.x1-b.x0)*0.32); R(c,bx,b.yt,b.x1-bx,b.yb-b.yt-8,bl); R(c,bx,b.yt,b.x1-bx,1,sh(bl,0.3)); R(c,bx,b.yf,b.x1-bx,6,sh(bl,-0.25)); R(c,bx-1,b.yt,1,b.yb-b.yt-2,sh(bl,-0.4)); };
  IK.evMasa=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,12,'#a07a50','#6a4a2e'), u=Math.round((b.x0+b.x1)/2); R(c,u-7,b.yt-9,14,9,INK); R(c,u-6,b.yt-8,12,7,'#2d3436'); R(c,u-5,b.yt-7,10,5,'#78c8ff'); R(e,u-5,b.yt-7,10,5,'rgba(120,200,255,.4)'); R(c,u-8,b.yt-1,16,1,'#9aa3ad'); };
  IK.evHali=function(c,e,o){ var x0=X(o.x), x1=X(o.x+o.w), y0=Y(o.y), y1=Y(o.y+o.d); R(c,x0,y0,x1-x0,y1-y0,'#8e2b2b'); R(c,x0+2,y0+1,x1-x0-4,1,'#e9c46a'); R(c,x0+2,y1-2,x1-x0-4,1,'#e9c46a'); R(c,x0+2,y0+1,1,y1-y0-2,'#e9c46a'); R(c,x1-3,y0+1,1,y1-y0-2,'#e9c46a');
    for(var i=x0+6;i<x1-6;i+=6) R(c,i,Math.round((y0+y1)/2),2,1,'#e9c46a'); };
  IK.evAbajur=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u,v-12,1,12,'#5a4a3a'); R(c,u-3,v-1,7,1,'#5a4a3a'); R(c,u-4,v-17,9,6,INK); R(c,u-3,v-16,7,4,'#f6e7c1'); R(e,u-3,v-16,7,4,'rgba(255,230,170,.8)'); glow(e,u,v-14,30,'#ffd27a',0.55*Math.max(0.3,G.nightK||0)); };
  IK.evKitap=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,30,'#5c4033','#4a3226'), i, j; for(j=0;j<3;j++){ R(c,b.x0+1,b.yf+2+j*10+8,b.x1-b.x0-2,1,'#3a2416'); for(i=b.x0+2;i<b.x1-2;i+=2) R(c,i,b.yf+3+j*10,1,7,['#c0392b','#2980b9','#27ae60','#f1c40f','#8e44ad','#e67e22'][(i+j*3)%6]); } };
  IK.evKedi=function(c,e,o){ var ct=o.cat; if(!ct) return; var u=X(ct.x), v=Y(ct.y), f=Math.cos(ct.a||0)<0?-1:1, t=G.time||0, st=ct.mv?(Math.floor(t*8)%2):0; R(c,u-4,v,9,1,'rgba(0,0,0,.35)');
    R(c,u-4,v-5,8,4,'#b5813d'); R(c,u+(f>0?3:-6),v-8,4,4,'#b5813d'); R(c,u+(f>0?3:-6),v-9,1,1,'#b5813d'); R(c,u+(f>0?6:-3),v-9,1,1,'#b5813d'); R(c,u+(f>0?5:-5),v-7,1,1,INK); R(c,u-3,v-1,1,1+st,'#7a5223'); R(c,u+2,v-1,1,2-st,'#7a5223');
    R(c,u+(f>0?-6:4),v-6+Math.round(Math.sin(t*4)),2,1,'#b5813d'); R(c,u-2,v-5,1,4,'#7a5223'); R(c,u+1,v-5,1,4,'#7a5223'); };
  IK.evKapi=function(c,e,o){ var x0=X(o.x-22), x1=X(o.x+22), y=Y(o.y); R(c,x0,y-2,x1-x0,4,'#5d4037'); R(c,x0+1,y-1,x1-x0-2,1,'#8a6a4a'); R(c,x0,y-3,x1-x0,1,'rgba(255,215,64,.8)'); R(e,x0,y-3,x1-x0,1,'rgba(255,215,64,.6)'); };
}
// pencere (duvarda): gündüz gökyüzü, gece şehir; bodrum katında kaldırımdan geçen ayaklar
function windowFx(c,e,S,T){ var I=ICP(), X=I.X, R=I.R, n=G.nightK||0, tier=S.Hm.tier, wx=X(S.w*0.36), ww=Math.max(14,X(S.w*0.5)-wx), y=tier===0?6:12, h=tier===0?12:24;
  R(c,wx-2,y-2,ww+4,h+4,'#f3efe6'); R(c,wx-1,y-1,ww+2,h+2,'#120c18');
  var sky=n>0.5?'#0d1b3a':n>0.15?'#5a6a9a':'#8ecfff'; R(c,wx,y,ww,h,sky);
  if(tier===0){ R(c,wx,y+h-4,ww,4,'#6a6a6a'); for(var f=0;f<3;f++){ var fx=wx+Math.floor(((T*18)+f*37)%(ww+10))-6; if(fx>wx-4&&fx<wx+ww){ R(c,Math.max(wx,fx),y+h-9,3,5,'#2a2a30'); R(c,Math.max(wx,fx+5),y+h-9,3,5,'#2a2a30'); R(c,Math.max(wx,fx),y+h-4,4,1,'#111'); } } }
  else { if(n<=0.5){ R(c,wx+3,y+h-7,ww-6,7,tier>=2?'#2d7fc1':'#9aa3ad'); R(c,wx+ww-9,y+3,4,4,'#fff6c8'); } else { for(var i=0;i<ww;i+=3){ var q=Math.sin(i*7.1)*43758.5; q-=Math.floor(q); var bh=4+Math.floor(q*(h-6)); R(c,wx+i,y+h-bh,3,bh,'#131f3c'); if(q>0.45){ R(c,wx+i+1,y+h-bh+2,1,1,'#ffd27a'); R(e,wx+i+1,y+h-bh+2,1,1,'#ffd27a'); } } } }
  R(c,wx+Math.floor(ww/2),y,1,h,'#f3efe6'); R(c,wx,y+Math.floor(h/2),ww,1,'#f3efe6');
  if(n<0.4) R(e,wx,y,ww,h,'rgba(200,230,255,.18)'); }
function theme(S,D){ var t=TIER[S.Hm.tier]||TIER[0], F=S.F, w=S.w, h=S.h, nAch=G.sec&&sec.ach?Object.keys(sec.ach).length:0;
  var walls=[]; if(D.tablo) walls.push({k:'frame',x:w*0.75,y:10,w:24,h:16,bg:'#4a90c2'});
  walls.push({k:'clock',x:w*0.62,y:14});
  var lights=[]; for(var i=1;i<=(S.Hm.tier>=2?3:2);i++) lights.push({k:t.light,x:w*i/((S.Hm.tier>=2?3:2)+1),len:t.light==='bulb'?10:12,col:'#ffd27a',shade:'#3a5a6a'});
  return {wall:t.wall,wall2:t.wall2,pat:t.pat,floor:t.floor,floor2:t.floor2,fpat:t.fpat,gloss:t.gloss,wains:18,walls:walls,lights:lights,
    ambFn:function(){ var n=G.nightK||0; if(n<0.15) return t.ambD; return D.abajur?'#9a8a80':t.ambN; },
    floorFx:function(c,e,S2,T){ windowFx(c,e,S2,T); },
    items:null, extra:function(S2,L){
      if(D.hali) L.push({k:'evHali',x:w*0.3,y:h*0.55,w:w*0.36,d:h*0.28,zb:-9999});
      L.push({k:'evYatak',x:F.bed.x,y:F.bed.y,w:F.bed.w,d:F.bed.h,blanket:S2.Hm.tier>=2?'#1d3557':'#c0392b'});
      L.push({k:'evGardirop',x:F.ward.x,y:F.ward.y,w:F.ward.w,d:F.ward.h,col:'#6d4c33'});
      L.push({k:'evKasa',x:F.safe.x,y:F.safe.y,w:F.safe.w,d:F.safe.h});
      L.push({k:'evRaf',x:F.shelf.x,y:F.shelf.y,w:F.shelf.w,d:F.shelf.h,n:nAch});
      L.push({k:'evMasa',x:F.desk.x,y:F.desk.y,w:F.desk.w,d:F.desk.h});
      L.push({k:'fridge',x:F.fridge.x,y:F.fridge.y,w:F.fridge.w,d:F.fridge.h,h:30});
      L.push({k:'evTv',x:F.tv.x,y:F.tv.y,w:F.tv.w,d:F.tv.h,konsol:!!D.konsol});
      if(D.koltuk) L.push({k:'sofa',x:F.tv.x-6,y:F.tv.y+44,w:F.tv.w+12,d:24,col:'#6a1b4d'});
      if(D.bitki){ L.push({k:'plant',x:S2.pad+10,y:h*0.45}); L.push({k:'plant',x:w-S2.pad-14,y:h-40}); }
      if(D.abajur) L.push({k:'evAbajur',x:F.bed.x+F.bed.w+12,y:F.bed.y+12});
      if(D.kitaplik) L.push({k:'evKitap',x:S2.pad+2,y:h*0.3,w:18,d:60});
      if(D.plak) L.push({k:'gramofon',x:F.desk.x-40,y:F.desk.y+4,w:30,d:26});
      if(D.akvaryum) L.push({k:'tank',x:w*0.55,y:h*0.3,w:60,d:22,h:18});
      L.push({k:'evKapi',x:S2.exit.x,y:h-6,zb:-9998});
      L.push(S2._catIt={k:'evKedi',x:0,y:0,cat:null}); } }; }
G.evIsoRender=function(HOME,D){ var I=ICP(); if(!I||!G.PX||!PX.isOn) return false; regIK(); var S=HOME.S; if(!S.npcs) S.npcs=[];
  var key=JSON.stringify(D)+'|'+(G.sec&&sec.ach?Object.keys(sec.ach).length:0);
  if(S._evKey!==key){ S._evKey=key; S.px=theme(S,D); S._items=null; S._pxbg=null; }
  if(S._items===null||S._items===undefined){ S._items=null; }
  var INT={S:S,p:HOME.p,D:{id:'ev'}}; if(S._ci===undefined){ S._ci=INT; } INT=S._ci; INT.p=HOME.p;
  I.render(INT,0);
  var ci=S._catIt; if(ci){ ci.cat=S.cat||null; if(S.cat){ ci.x=S.cat.x; ci.y=S.cat.y; } else { ci.x=-999; ci.y=-999; } }
  return true; };
})();
