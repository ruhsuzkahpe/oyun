// pix_hud.js — piksel-izometrik mini harita (dünya ile aynı iso yön, yollar/binalar/su/park, 3B kat yükseklikli binalar, tepe adları),
// telefon Harita uygulaması için büyük piksel harita, okunur sol HUD kartı (saat/hava, semt, itibar). Yalnızca piksel görünümde.
(function(){
var G=window, PX=G.PX; if(!PX) return;
function on(){ return PX.isOn; }
var FAM="'Pixelify Sans',system-ui,sans-serif";
// ---------- iso harita tuvali ----------
var MAPS={}, PAD=6;
function hsh2(x,y){ var h=(x*374761393+y*668265263)|0; h=(h^(h>>>13))*1274126177|0; return ((h^(h>>>16))>>>0)/4294967296; }
function rgb(h){ var n=parseInt(h.slice(1),16); return [n>>16&255,n>>8&255,n&255]; }
function mix(a,b,t){ return [a[0]+(b[0]-a[0])*t|0,a[1]+(b[1]-a[1])*t|0,a[2]+(b[2]-a[2])*t|0]; }
function sh(c,k){ return [Math.min(255,c[0]*k)|0,Math.min(255,c[1]*k)|0,Math.min(255,c[2]*k)|0]; }
var HCEN=null;
function hillCenters(){ if(HCEN) return HCEN; HCEN=[]; if(!G.hillAt) return HCEN; var acc=new Map();
  for(var y=0;y<MH;y+=2) for(var x=0;x<MW;x+=2){ if(tiles[y*MW+x]===WATER) continue; var h=hillAt((x+0.5)*T,(y+0.5)*T); var a=acc.get(h); if(!a){ a={h:h,x:0,y:0,n:0}; acc.set(h,a); } a.x+=x; a.y+=y; a.n++; }
  acc.forEach(function(a){ if(a.n>3) HCEN.push({h:a.h,tx:a.x/a.n+1,ty:a.y/a.n+1}); }); return HCEN; }
function buildMap(TW){ var snow=PX.snowK>0.3?1:0, key=TW+'_'+snow; if(MAPS[key]) return MAPS[key];
  var TH=TW/2, HM=Math.round(TW*2), N=MW+MH+PAD*2, cw=Math.ceil(N*TW/2), chh=Math.ceil(N*TH/2)+HM, OX=(MH+PAD)*TW/2, OY=PAD*TH+HM;
  var cv=document.createElement('canvas'); cv.width=cw; cv.height=chh; var g=cv.getContext('2d'), im=g.createImageData(cw,chh), d=im.data;
  var C={sea:rgb('#2a5f93'),sea2:rgb('#3f7cb4'),foam:rgb('#bfe2f5'),road:rgb('#4b4f5b'),road2:rgb('#5a5f6c'),line:rgb('#a99a5a'),side:rgb(snow?'#dfe3e8':'#a89f8c'),side2:rgb(snow?'#cfd5dc':'#968d7b'),
    grass:rgb(snow?'#eef2f6':'#4c8a3a'),grass2:rgb(snow?'#dde4ec':'#5a9a44'),park:rgb(snow?'#e6ecf2':'#3c7a33'),park2:rgb(snow?'#d3dbe4':'#4a8b3d'),plaza:rgb(snow?'#e8e4dc':'#c9b993'),plaza2:rgb(snow?'#d8d2c6':'#b8a780'),pier:rgb('#8a6844'),pier2:rgb('#6e5133'),bl:rgb('#3a3640')};
  function tt(x,y){ return (x<0||y<0||x>=MW||y>=MH)?WATER:tiles[y*MW+x]; }
  var hc=G.hillAt?[]:null;
  for(var py=0;py<chh;py++) for(var px=0;px<cw;px++){ var a=(px+0.5-OX)/(TW/2), b=(py+0.5-OY)/(TH/2), fx=(a+b)/2, fy=(b-a)/2, tx=Math.floor(fx), ty=Math.floor(fy), t=tt(tx,ty), c, n=hsh2(px,py);
    var ux=fx-tx, uy=fy-ty;
    if(t===WATER){ var near=tt(tx-1,ty)!==WATER||tt(tx+1,ty)!==WATER||tt(tx,ty-1)!==WATER||tt(tx,ty+1)!==WATER; c=near&&n<0.55?C.foam:((py%3===0&&((px+(py>>1)*5)%13)<3)?C.sea2:C.sea); }
    else if(t===ROAD){ c=n<0.12?C.road2:C.road; var mx=((tx%BP)+BP)%BP, my=((ty%BP)+BP)%BP, hr=my<3, vr=mx<3;
      if(hr&&!vr&&my===1&&Math.abs(uy-0.5)<0.16&&(Math.floor(fx*2)%2===0)) c=C.line; else if(vr&&!hr&&mx===1&&Math.abs(ux-0.5)<0.16&&(Math.floor(fy*2)%2===0)) c=C.line;
      if((tt(tx,ty-1)!==ROAD&&uy<0.12)||(tt(tx,ty+1)!==ROAD&&uy>0.88)||(tt(tx-1,ty)!==ROAD&&ux<0.12)||(tt(tx+1,ty)!==ROAD&&ux>0.88)) c=C.road2; }
    else if(t===SIDE) c=((tx+ty)&1)?C.side2:C.side;
    else if(t===PLAZA) c=((Math.floor(fx*2)+Math.floor(fy*2))&1)?C.plaza2:C.plaza;
    else if(t===PIER) c=(Math.floor(fx*3)&1)?C.pier2:C.pier;
    else if(t===PARK) c=n<0.3?C.park2:C.park;
    else if(t===BLDG) c=C.bl;
    else c=n<0.25?C.grass2:C.grass;
    // tepe sınırı: noktalı açık çizgi
    if(t!==WATER&&G.hillAt&&(px+py)%3===0){ var h0=hillAt(fx*T,fy*T); if(hillAt((fx+0.35)*T,fy*T)!==h0||hillAt(fx*T,(fy+0.35)*T)!==h0) c=mix(c,rgb(h0.c),0.75); }
    var o=(py*cw+px)*4; d[o]=c[0]; d[o+1]=c[1]; d[o+2]=c[2]; d[o+3]=255; }
  function put(px,py,c){ px|=0; py|=0; if(px<0||py<0||px>=cw||py>=chh) return; var o=(py*cw+px)*4; d[o]=c[0]; d[o+1]=c[1]; d[o+2]=c[2]; d[o+3]=255; }
  function P(tx,ty){ return [(tx-ty)*TW/2+OX,(tx+ty)*TH/2+OY]; }
  // park ağaçları
  var tr1=rgb(snow?'#cfdbe3':'#2c5e26'), tr2=rgb(snow?'#ffffff':'#5fa64a'), tr0=rgb('#1e3a1a');
  for(var y=0;y<MH;y++) for(var x=0;x<MW;x++){ var t0=tiles[y*MW+x]; if((t0===PARK&&hsh2(x,y)<0.45)||(t0===GRASS&&hsh2(x,y)<0.12)){ var q=P(x+0.5,y+0.5), s=TW>=6?1:0; put(q[0],q[1]+1,tr0); for(var j=-1-s;j<=0;j++) for(var i=-1-s;i<=1+s;i++) if(Math.abs(i)+Math.abs(j+0.5)<2+s) put(q[0]+i,q[1]+j-1,tr1); put(q[0]-1,q[1]-2-s,tr2); } }
  // binalar: kat kat yükselen iso kutular (arkadan öne)
  var bs=buildings.slice().sort(function(A,B){ return (A.x+A.w+A.y+A.h)-(B.x+B.w+B.y+B.h); });
  var wl=rgb(snow?'#d9d2c4':'#d8c8a8'), wr=rgb(snow?'#a79f92':'#a8977a'), win=rgb('#34405a'), winL=rgb('#ffd98a');
  bs.forEach(function(bd){ var x0=bd.x/T+0.12, y0=bd.y/T+0.12, x1=(bd.x+bd.w)/T-0.12, y1=(bd.y+bd.h)/T-0.12; if(x1<=x0||y1<=y0) return;
    var roof=rgb(bd.col||'#c4553a'), hz=bd.kind==='stadium'?Math.round(TW*0.8):Math.max(2,Math.min(HM,Math.round((bd.h3||60)/T*TW*0.55)));
    if(snow&&bd.kind!=='stadium') roof=mix(roof,[245,248,252],0.75);
    var a=P(x0,y0), b=P(x1,y0), c2=P(x1,y1), e=P(x0,y1), minx=Math.floor(e[0]), maxx=Math.ceil(b[0]), miny=Math.floor(a[1])-hz, maxy=Math.ceil(c2[1]), bx=c2[0];
    for(var dz=0;dz<=hz;dz++) for(var py=Math.max(0,Math.floor(a[1])-dz);py<=Math.min(chh-1,maxy-dz);py++) for(var px=Math.max(0,minx);px<=Math.min(cw-1,maxx);px++){
      var aa=(px+0.5-OX)/(TW/2), bb=(py+dz+0.5-OY)/(TH/2), fx=(aa+bb)/2, fy=(bb-aa)/2; if(fx<x0||fx>x1||fy<y0||fy>y1) continue; var col;
      if(dz===hz){ col=roof; if(fx-x0<0.25||fy-y0<0.25) col=sh(roof,1.18); else if(x1-fx<0.2||y1-fy<0.2) col=sh(roof,0.85);
        if(bd.kind==='hospital'&&Math.abs(fx-(x0+x1)/2)<0.4&&Math.abs(fy-(y0+y1)/2)<1.0||bd.kind==='hospital'&&Math.abs(fy-(y0+y1)/2)<0.4&&Math.abs(fx-(x0+x1)/2)<1.0) col=[214,40,58];
        if(bd.kind==='mosque'&&Math.hypot(fx-(x0+x1)/2,fy-(y0+y1)/2)<0.9) col=[160,184,196];
        if(bd.kind==='stadium'&&fx-x0>0.8&&x1-fx>0.8&&fy-y0>0.8&&y1-fy>0.8) col=((Math.floor(fx*1.5))&1)?[86,160,70]:[100,176,80]; }
      else { var left=px<bx; col=left?wl:wr; if(dz>0&&dz<hz-1&&dz%3===1&&px%2===0) col=win; if(bd.kind==='stadium') col=left?[70,110,170]:[52,84,140]; }
      var o=(py*cw+px)*4; d[o]=col[0]; d[o+1]=col[1]; d[o+2]=col[2]; d[o+3]=255; }
    if(bd.kind==='mosque'){ var mc=P((x0+x1)/2,(y0+y1)/2); for(var k=0;k<HM;k++){ put(mc[0]+Math.round((x1-x0)*TW/4),mc[1]-hz-k,[230,236,240]); } } });
  g.putImageData(im,0,0);
  var M={cv:cv,TW:TW,TH:TH,OX:OX,OY:OY,HM:HM,w:cw,h:chh,P:function(wx,wy){ return [(wx-wy)/T*TW/2+OX,(wx+wy)/T*TH/2+OY]; },inv:function(px,py){ var a=(px-OX)/(TW/2), b=(py-OY)/(TH/2); return {x:(a+b)/2*T,y:(b-a)/2*T}; }};
  MAPS[key]=M; return M; }
PX.isoMap=buildMap;
/* başlık ekranında ön ısıtma: kar durumu ilk kareyle aynı olsun diye PX.snowK geçici ayarlanır */
PX.prewarmMap=function(snow){ var s0=PX.snowK; PX.snowK=snow?0.85:0; try{ buildMap(6); }catch(e){} PX.snowK=s0; };
// ---------- piksel noktalar / ikonlar ----------
function pdot(x,y,r,c){ var s=Math.max(3,Math.round(r*1.5)); x=Math.round(x-s/2); y=Math.round(y-s/2); ctx.fillStyle='#14101c'; ctx.fillRect(x-1,y-1,s+2,s+2); ctx.fillStyle=c; ctx.fillRect(x,y,s,s); ctx.fillStyle='rgba(255,255,255,.45)'; ctx.fillRect(x,y,Math.max(1,s>>1),1); }
function lbl(t,x,y,sz,col){ ctx.font='700 '+sz+'px '+FAM; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.lineWidth=3; ctx.strokeStyle='rgba(16,12,24,.9)'; ctx.strokeText(t,x,y); ctx.fillStyle=col; ctx.fillText(t,x,y); }
function isoArrow(cx,cy,a,s){ var dx=Math.cos(a)-Math.sin(a), dy=(Math.cos(a)+Math.sin(a))/2, an=Math.atan2(dy,dx); ctx.save(); ctx.translate(Math.round(cx),Math.round(cy)); ctx.rotate(an);
  ctx.fillStyle='#14101c'; ctx.beginPath(); ctx.moveTo(s+2,0); ctx.lineTo(-s*0.75-1,s*0.85+1.5); ctx.lineTo(-s*0.3,0); ctx.lineTo(-s*0.75-1,-s*0.85-1.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.moveTo(s,0); ctx.lineTo(-s*0.7,s*0.75); ctx.lineTo(-s*0.3,0); ctx.lineTo(-s*0.7,-s*0.75); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#e8434f'; ctx.beginPath(); ctx.moveTo(s,0); ctx.lineTo(-s*0.3,0); ctx.lineTo(-s*0.7,-s*0.75); ctx.closePath(); ctx.fill(); ctx.restore(); }
function hospIcon(x,y,s){ x=Math.round(x); y=Math.round(y); ctx.fillStyle='#14101c'; ctx.fillRect(x-s-1,y-s-1,2*s+2,2*s+2); ctx.fillStyle='#fff'; ctx.fillRect(x-s,y-s,2*s,2*s); ctx.fillStyle='#d6283a'; var w=Math.max(1,Math.round(s/2)); ctx.fillRect(x-w,y-s+1,2*w,2*s-2); ctx.fillRect(x-s+1,y-w,2*s-2,2*w); }
function gpsPx(P,x0,y0,w,h){ if(!G.GPS||!GPS.path||GPS.path.length<2) return; var step=4, off=(G.time*10)%step, acc=0;
  for(var i=1;i<GPS.path.length;i++){ var a=P(GPS.path[i-1][0],GPS.path[i-1][1]), b=P(GPS.path[i][0],GPS.path[i][1]), L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(L<0.5) continue;
    for(var s=((off-acc)%step+step)%step;s<L;s+=step){ var x=Math.round(a[0]+(b[0]-a[0])*s/L), y=Math.round(a[1]+(b[1]-a[1])*s/L); if(x<x0-3||y<y0-3||x>x0+w+3||y>y0+h+3) continue; ctx.fillStyle='#0b2a52'; ctx.fillRect(x-2,y-2,4,4); ctx.fillStyle='#5ac8ff'; ctx.fillRect(x-1,y-1,2,2); }
    acc+=L; } }
// tepe adları: çakışmayı önleyerek, mini haritada oyuncunun üstüne binmeden
function hillLabels(P,x0,y0,w,h,fz,mini){ var hcs=hillCenters(), boxes=[]; if(mini) boxes.push([x0+w/2-9,y0+h/2-9,x0+w/2+9,y0+h/2+9]); /* yer simgeleriyle çakışmasın */ if(G.places) places.forEach(function(Q){ var q=P(Q.x,Q.y), z=mini?5:13; if(q[0]>x0-z&&q[0]<x0+w+z&&q[1]>y0-z&&q[1]<y0+h+z) boxes.push([q[0]-z,q[1]-z,q[0]+z,q[1]+z]); }); ctx.font='700 '+fz+'px '+FAM;
  for(var i=0;i<hcs.length;i++){ var q=P(hcs[i].tx*T,hcs[i].ty*T), nm=mini?hcs[i].h.n.toLocaleUpperCase('tr'):hcs[i].h.n, tw=ctx.measureText(nm).width, qx=q[0], qy=q[1];
    if(q[0]<x0-20||q[0]>x0+w+20||q[1]<y0-6||q[1]>y0+h+6) continue; qx=Math.max(x0+tw/2+3,Math.min(x0+w-tw/2-3,qx)); qy=Math.max(y0+8,Math.min(y0+h-8,qy));
    var oy0=qy, ox0=qx; for(var tries=0;tries<14;tries++){ var bb=[qx-tw/2-2,qy-fz/2-1,qx+tw/2+2,qy+fz/2+1], hit=false; for(var j=0;j<boxes.length;j++){ var o=boxes[j]; if(bb[0]<o[2]&&bb[2]>o[0]&&bb[1]<o[3]&&bb[3]>o[1]){ hit=true; break; } } if(!hit) break; var k=(tries>>1)+1; if(tries<8){ qy=oy0+(tries%2?-1:1)*(fz+4)*k; qx=ox0; } else { qy=oy0; qx=ox0+(tries%2?-1:1)*(tw/2+16)*(k-3); } qx=Math.max(x0+tw/2+3,Math.min(x0+w-tw/2-3,qx)); qy=Math.max(y0+8,Math.min(y0+h-8,qy)); }
    boxes.push([qx-tw/2-2,qy-fz/2-1,qx+tw/2+2,qy+fz/2+1]); lbl(nm,qx,qy,fz,hcs[i].h.c); } }
// ---------- mini harita ----------
var _mm=G.drawMinimap, streetT=0, lastSt='';
G.drawMinimap=function(){ if(!on()) return _mm.apply(this,arguments); if(!G.tiles||!buildings.length) return _mm.apply(this,arguments);
  var M=buildMap(6), ms=Math.round(mmSize()), mx0=Math.round(10+insL), my0=Math.round(MMY()), fx=pl.veh?pl.veh.x:pl.x, fy=pl.veh?pl.veh.y:pl.y, c=M.P(fx,fy), sx=Math.round(c[0]-ms/2), sy=Math.round(c[1]-ms/2);
  PX.panel(mx0-4,my0-4,ms+8,ms+8,'#2a5f93');
  ctx.save(); ctx.beginPath(); ctx.rect(mx0,my0,ms,ms); ctx.clip(); ctx.fillStyle='#2a5f93'; ctx.fillRect(mx0,my0,ms,ms); ctx.imageSmoothingEnabled=false;
  var s0x=Math.max(0,sx), s0y=Math.max(0,sy), s1x=Math.min(M.w,sx+ms), s1y=Math.min(M.h,sy+ms); if(s1x>s0x&&s1y>s0y) ctx.drawImage(M.cv,s0x,s0y,s1x-s0x,s1y-s0y,mx0+(s0x-sx),my0+(s0y-sy),s1x-s0x,s1y-s0y);
  function P(wx,wy){ var q=M.P(wx,wy); return [mx0+q[0]-sx,my0+q[1]-sy]; }
  function dot(wx,wy,r,col){ var p=P(wx,wy); if(p[0]<mx0-6||p[1]<my0-6||p[0]>mx0+ms+6||p[1]>my0+ms+6) return; pdot(p[0],p[1],r,col); }
  // tepe adları
  gpsPx(P,mx0,my0,ms,ms);
  var hp=P(HOSPXY.x,HOSPXY.y-2*T); hospIcon(hp[0],hp[1],4);
  standList.forEach(function(s){ dot(s.x,s.y,2.6,s.kind==='taksi'?'#ffd23f':'#ff7a3c'); });
  for(var k=0;k<vehicles.length;k++){ var v=vehicles[k]; if(v.type==='polis'&&!v.dead&&!v.sleep&&v.driver!=='player') dot(v.x,v.y,3,(Math.floor(time*4)%2)?'#ff3030':'#3a7bff'); }
  for(k=0;k<peds.length;k++){ var p=peds[k]; if(p.cop&&p.state!=='dead') dot(p.x,p.y,2,'#6aa0ff'); }
  G._mmM=M; G._mmS=[sx,sy,mx0,my0,ms]; G._mmPx=1; for(var mh=0;mh<mmHooks.length;mh++){ try{ mmHooks[mh](P,dot,mx0,my0,ms); }catch(e){} } G._mmPx=0;
  if(G.mission){ var m=P(mission.tx,mission.ty), qx=Math.max(mx0+6,Math.min(mx0+ms-6,m[0])), qy=Math.max(my0+6,Math.min(my0+ms-6,m[1])); pdot(qx,qy,4.5,(Math.floor(time*3)%2)?'#fff':'#ffd23f'); }
  hillLabels(P,mx0,my0,ms,ms-16,9,true);
  isoArrow(mx0+ms/2,my0+ms/2,pl.veh?pl.veh.a:pl.a,6);
  // sokak adı: haritanın alt şeridinde
  var st=G.streetAt?streetAt(fx,fy):''; if(st){ lastSt=st; streetT=2; } else streetT-=1/60;
  if(streetT>0&&lastSt){ ctx.globalAlpha=Math.min(1,streetT*2); ctx.font='700 10px '+FAM; ctx.fillStyle='rgba(16,12,24,.8)'; ctx.fillRect(mx0,my0+ms-14,ms,14); ctx.fillStyle='#f3e6c8'; ctx.textAlign='center'; ctx.textBaseline='middle'; var tt=lastSt; while(ctx.measureText(tt).width>ms-8&&tt.length>4) tt=tt.slice(0,-2); ctx.fillText(tt,mx0+ms/2,my0+ms-6.5); ctx.globalAlpha=1; }
  ctx.restore();
  // pusula: K (kuzey = dünya -y) yönü
  var nx=mx0+ms-9, ny=my0+9; ctx.fillStyle='#14101c'; ctx.fillRect(nx-7,ny-7,14,14); ctx.fillStyle='#f3e6c8'; ctx.fillRect(nx-6,ny-6,12,12); ctx.font='700 10px '+FAM; ctx.fillStyle='#c0392b'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('K',nx,ny+1);
  return ms; };
// ---------- net piksel rakamlar (5x7 bit eşlem): saat ve para her boyutta okunur ----------
var DG={'0':'01110100011001110101110011000101110','1':'00100011000010000100001000010001110','2':'01110100010000100010001000100011111','3':'11110000010000101110000010000111110','4':'00010001100101010010111110001000010','5':'11111100001111000001000011000101110','6':'00110010001000011110100011000101110','7':'11111000010001000100010000100001000','8':'01110100011000101110100011000101110','9':'01110100011000101111000010001001100'};
var DGN={':':[0,0,1,0,1,0,0],'.':[0,0,0,0,0,0,1],',':[0,0,0,0,0,1,1],'-':[0,0,0,1,0,0,0]};
function dgW(ch){ return DG[ch]?5:DGN[ch]?1:ch==='+'?3:ch===' '?3:0; }
PX.digitsW=function(t,sc){ var w=0; for(var i=0;i<t.length;i++){ var cw=dgW(t[i]); if(cw) w+=(cw+1)*sc; } return Math.max(0,w-sc); };
/* önbellekli: her metin bir kez küçük tuvale çizilir, sonra tek drawImage (eskiden her piksel ayrı fillRect → karede yüzlerce çağrı) */
var DGC=new Map();
PX.digits=function(t,x,y,sc,col,align,sh){ var w=PX.digitsW(t,sc), k=t+'|'+sc+'|'+col+'|'+(sh===false?0:1), e=DGC.get(k);
  if(!e){ var o=Math.max(1,Math.floor(sc/2)), cv2=document.createElement('canvas'); cv2.width=w+o+1; cv2.height=7*sc+o+1; var oc=ctx; ctx=cv2.getContext('2d'); try{ digitsRaw(t,0,3.5*sc,sc,col,'left',sh); } finally { ctx=oc; } e={c:cv2}; DGC.set(k,e); if(DGC.size>80) DGC.delete(DGC.keys().next().value); }
  var dx=Math.round(align==='right'?x-w:align==='center'?x-w/2:x), dy=Math.round(y-3.5*sc); ctx.drawImage(e.c,dx,dy); return w; };
function digitsRaw(t,x,y,sc,col,align,sh){ var c=ctx, w=PX.digitsW(t,sc); x=Math.round(align==='right'?x-w:align==='center'?x-w/2:x); y=Math.round(y-3.5*sc);
  for(var pass=sh===false?1:0;pass<2;pass++){ c.fillStyle=pass?col:'rgba(10,8,16,.85)'; var o=pass?0:Math.max(1,Math.floor(sc/2)), cx=x;
    for(var i=0;i<t.length;i++){ var ch=t[i], g=DG[ch], cw=dgW(ch); if(!cw) continue;
      if(g){ for(var r=0;r<7;r++) for(var q=0;q<5;q++) if(g.charCodeAt(r*5+q)===49) c.fillRect(cx+q*sc+o,y+r*sc+o,sc,sc); }
      else if(DGN[ch]){ var a=DGN[ch]; for(r=0;r<7;r++) if(a[r]) c.fillRect(cx+o,y+r*sc+o,sc,sc); }
      else if(ch==='+'){ c.fillRect(cx+sc+o,y+2*sc+o,sc,3*sc); c.fillRect(cx+o,y+3*sc+o,3*sc,sc); }
      cx+=(cw+1)*sc; } }
  return w; }
// ---------- sol HUD kartı: saat + hava, semt, itibar ----------
var WI={'Açık':'sun','Bulutlu':'cloud','Yağmurlu':'rain','Sağanak':'rain','Sisli':'fog','Karlı':'snow'};
function wIcon(k,x,y){ var c=ctx; x=Math.round(x); y=Math.round(y); var nk=G.nightK||0;
  if(k==='sun'){ c.fillStyle=nk>0.5?'#e6e2c8':'#f4c23e'; c.fillRect(x-3,y-4,6,8); c.fillRect(x-4,y-3,8,6); if(nk>0.5){ c.fillStyle=PX.UI.panel; c.fillRect(x,y-4,4,5); } else { c.fillRect(x-1,y-7,2,2); c.fillRect(x-1,y+5,2,2); c.fillRect(x-7,y-1,2,2); c.fillRect(x+5,y-1,2,2); } return; }
  c.fillStyle=k==='snow'?'#ffffff':'#cfd8e3'; c.fillRect(x-6,y-2,12,5); c.fillRect(x-3,y-5,6,3); c.fillRect(x+1,y-4,4,2);
  if(k==='rain'){ c.fillStyle='#5ab4e8'; for(var i=0;i<3;i++) c.fillRect(x-5+i*4,y+5+(i%2)*2,1,3); }
  if(k==='snow'){ c.fillStyle='#e8f4ff'; for(i=0;i<3;i++){ c.fillRect(x-5+i*4,y+6+(i%2)*2,2,2); } }
  if(k==='fog'){ c.fillStyle='rgba(220,230,240,.8)'; c.fillRect(x-7,y+5,14,1); c.fillRect(x-5,y+8,12,1); } }
function fitFont(t,mw,sz,w8,mn){ mn=mn||10; ctx.font=w8+' '+sz+'px '+FAM; while(ctx.measureText(t).width>mw&&sz>mn){ sz--; ctx.font=w8+' '+sz+'px '+FAM; } if(ctx.measureText(t).width>mw){ while(ctx.measureText(t+'…').width>mw&&t.length>3) t=t.slice(0,-1); t+='…'; } return t; }
PX.statusCard=function(){ var ms=mmSize(), x=Math.round(10+insL-4), y=Math.round(MMY()+ms+8), w=Math.round(ms+8), q=G.hudQuiet&&hudQuiet()&&!(G.repRecent&&repRecent()), h=q?38:52; /* küçük kart: saat (net piksel rakam) + hava, semt; itibar yalnız değişince */ PX.panel(x,y,w,h,'rgba(30,22,42,.9)');
  var c=ctx; c.save(); c.textBaseline='middle'; c.textAlign='left';
  var t=clockStr(), wl=G.weatherLabel?weatherLabel():''; var tw=PX.digits(t,x+7,y+11,2,PX.UI.cream,'left'), ez=G.ezanNext?G.ezanNext():null;
  if(ez&&(ez.on||ez.dk<=15)){ var et=fitFont(ez.on?'🕌 '+ez.n:'🕌 '+ez.saat,w-(tw+16),10,'700'); c.fillStyle=ez.on?'#9fe6b0':'#ffe08a'; c.fillText(et,x+7+tw+6,y+11); } /* ezana 15 dk kala: hava yerine ezan vakti */
  else { wIcon(WI[wl]||'sun',x+7+tw+11,y+10); var wt=fitFont(wl,w-(tw+32),11,'400',11); c.fillStyle=PX.UI.gold; c.fillText(wt,x+7+tw+20,y+11); }
  var SL=G.stableLoc?stableLoc(0):null, dn=SL?SL.d:districtAt(pl.x,pl.y);
  c.fillStyle='rgba(255,255,255,.12)'; c.fillRect(x+5,y+21,w-10,1);
  var dt=fitFont(dn,w-12,13,'700',11); c.fillStyle='#ffffff'; c.fillText(dt,x+7,y+30);
  var r=Math.floor(G.repGet?repGet(districtAt(pl.x,pl.y)):0), lb=r>30?'Sevilen':r>10?'Tanınan':r<-30?'Korkulan':r<-10?'Şüpheli':'Yabancı';
  if(!q){ var it=fitFont('İtibar: '+lb+' ('+(r>0?'+':'')+r+')',w-12,11,'400',11); c.fillStyle=r>10?'#9dff9d':r<-10?'#ff9d9d':'#cfe3f2'; c.fillText(it,x+7,y+43); }
  c.restore(); return h; };
PX.statusCardH=function(){ return 52+8; };
// ---------- telefon Harita: büyük piksel harita ----------
PX.bigMapGeom=function(R){ var por=isPortraitUI(), aw=por?R.w-24:R.w*0.68, ah=por?Math.min(R.h*0.6,R.h-200):R.h-58, Mx=buildMap(4), M6=buildMap(6), use, sc, ox=0, oy=0, w, h;
  if(por){ use=M6; sc=1; w=Math.round(Math.min(aw,use.w)); h=Math.round(Math.min(ah,use.h)); var c=use.P(pl.veh?pl.veh.x:pl.x,pl.veh?pl.veh.y:pl.y); ox=Math.round(Math.max(0,Math.min(use.w-w,c[0]-w/2))); oy=Math.round(Math.max(0,Math.min(use.h-h,c[1]-h/2))); }
  else { use=M6.w<=aw&&M6.h<=ah?M6:Mx; sc=Math.min(aw/use.w,ah/use.h); if(sc>=1) sc=Math.floor(sc); w=Math.round(use.w*sc); h=Math.round(use.h*sc); }
  var x=Math.round(R.x+12+(por?(aw-w)/2:0)), y=Math.round(R.y+46);
  return {M:use,sc:sc,ox:ox,oy:oy,x:x,y:y,w:w,h:h,side:por?{x:R.x+12,y:y+h+10,w:R.w-24,h:R.h-(y+h+10-R.y)-10}:{x:x+w+14,y:y,w:R.x+R.w-(x+w+14)-12,h:h}}; };
PX.bigMapDraw=function(B){ var M=B.M; ctx.save(); PX.panel(B.x-4,B.y-4,B.w+8,B.h+8,'#2a5f93'); ctx.beginPath(); ctx.rect(B.x,B.y,B.w,B.h); ctx.clip(); ctx.imageSmoothingEnabled=B.sc<1; ctx.drawImage(M.cv,B.ox,B.oy,B.w/B.sc,B.h/B.sc,B.x,B.y,B.w,B.h); ctx.imageSmoothingEnabled=false;
  function P(wx,wy){ var q=M.P(wx,wy); return [B.x+(q[0]-B.ox)*B.sc,B.y+(q[1]-B.oy)*B.sc]; }
  gpsPx(P,B.x,B.y,B.w,B.h);
  if(G.places) places.forEach(function(Q){ var q=P(Q.x,Q.y); pdot(q[0],q[1],3,Q.col); });
  for(var id in (G.HBpub||{})){ }
  var hp=P(HOSPXY.x,HOSPXY.y); hospIcon(hp[0],hp[1],4);
  var tg=G.gpsTarget?gpsTarget():null; if(tg){ var tq=P(tg.x,tg.y), col=tg.k==='wp'?'#e84393':'#ffd23f', tx=Math.round(tq[0]), ty=Math.round(tq[1]); ctx.fillStyle='#14101c'; ctx.fillRect(tx-5,ty-15,10,10); ctx.fillRect(tx-2,ty-6,4,6); ctx.fillStyle=col; ctx.fillRect(tx-4,ty-14,8,8); ctx.fillRect(tx-1,ty-6,2,5); ctx.fillStyle='#fff'; ctx.fillRect(tx-1,ty-12,2,2); }
  hillLabels(P,B.x,B.y,B.w,B.h,B.w>420?13:11,false);
  var pp=P(pl.veh?pl.veh.x:pl.x,pl.veh?pl.veh.y:pl.y); isoArrow(pp[0],pp[1],pl.veh?pl.veh.a:pl.a,7);
  ctx.restore(); return P; };
PX.bigMapP=function(B,wx,wy){ var q=B.M.P(wx,wy); return [B.x+(q[0]-B.ox)*B.sc,B.y+(q[1]-B.oy)*B.sc]; };
PX.bigMapInv=function(B,x,y){ return B.M.inv((x-B.x)/B.sc+B.ox,(y-B.y)/B.sc+B.oy); };
})();

