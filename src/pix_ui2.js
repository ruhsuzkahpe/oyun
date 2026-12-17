// pix_ui2.js — piksel konuşma balonları, piksel GPS rotası, piksel toplanabilirler, piksel görev halkası.
(function(){
var G=window;
function on(){ return G.PX&&PX.isOn; }
function kk(){ return PX.calcK?PX.calcK():3; }
// ---------- konuşma balonu (köşeleri basamaklı, 1 birim koyu çerçeve, basamaklı kuyruk) ----------
var WC={};
function wrapPx(t,maxw){ var k=t+'|'+maxw; if(WC[k]) return WC[k]; var ws=t.split(' '), L=[], cur=''; for(var i=0;i<ws.length;i++){ var s=cur?cur+' '+ws[i]:ws[i]; if(ctx.measureText(s).width>maxw&&cur){ L.push(cur); cur=ws[i]; } else cur=s; } if(cur) L.push(cur); var w=0; for(i=0;i<L.length;i++) w=Math.max(w,ctx.measureText(L[i]).width); var n=0; for(var q in WC) n++; if(n>300) WC={}; return (WC[k]={lines:L,w:Math.ceil(w)}); }
function pxBubble(x,y,t,col){
  var p=w2s(x,y); ctx.save(); ctx.setTransform(RS,0,0,RS,0,0);
  var u=2, K=kk(); ctx.font="12px 'Pixelify Sans',system-ui,sans-serif"; ctx.textAlign='center'; ctx.textBaseline='top';
  var wr=wrapPx(t,132), bw=Math.ceil((wr.w+14)/u)*u, bh=wr.lines.length*14+8, cx=Math.round(p[0]/u)*u, bx=cx-Math.round(bw/2/u)*u, by=Math.round((p[1]-bh-4*K-6)/u)*u;
  var ink='#1b1a22';
  if(PX.nine&&PX.ui&&PX.ui('balon_govde')&&(!col||/^#?fff(fff)?$/i.test(col)||/255,\s*255,\s*255/.test(col))){ /* el çizimi konuşma balonu (9 dilim + kuyruk) */
    var pw=bw+8, ph=bh+6, px0=cx-Math.round(pw/2), py0=by-3; ctx.imageSmoothingEnabled=true; ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(px0+3,py0+4,pw,ph);
    var dus=/^[(…]|^\.\.\./.test(t||''); if(dus){ PX.nine(ctx,'dusunce',px0-6,py0-6,pw+12,ph+12,34,12); } else PX.nine(ctx,'balon_govde',px0,py0,pw,ph,16,8); var kq=dus?null:PX.ui('balon_kuyruk'); if(kq){ var kw=14, kh=Math.round(kw*kq.r[3]/kq.r[2]); ctx.drawImage(kq.i,kq.r[0],kq.r[1],kq.r[2],kq.r[3],cx-kw/2,py0+ph-3,kw,kh); }
    ctx.fillStyle='#3a2414'; for(var i2=0;i2<wr.lines.length;i2++) ctx.fillText(wr.lines[i2],cx,by+4+i2*14); ctx.restore(); return; }
  function body(ox,oy,c){ ctx.fillStyle=c; ctx.fillRect(bx+ox+u,by+oy,bw-2*u,bh); ctx.fillRect(bx+ox,by+oy+u,bw,bh-2*u); ctx.fillRect(cx+ox-3*u,by+oy+bh,6*u,u); ctx.fillRect(cx+ox-2*u,by+oy+bh+u,4*u,u); ctx.fillRect(cx+ox-u,by+oy+bh+2*u,2*u,u); }
  ctx.fillStyle='rgba(0,0,0,.28)'; ctx.fillRect(bx+u*2,by+u*2,bw,bh);
  // çerçeve: 1 birim genişletilmiş koyu gövde
  ctx.fillStyle=ink; ctx.fillRect(bx,by-u,bw,bh+2*u); ctx.fillRect(bx-u,by,bw+2*u,bh); ctx.fillRect(cx-4*u,by+bh,8*u,2*u); ctx.fillRect(cx-3*u,by+bh+u,6*u,2*u); ctx.fillRect(cx-2*u,by+bh+2*u,4*u,2*u);
  body(0,0,col||'#fff');
  // üst parlama + alt gölge şeridi
  ctx.fillStyle='rgba(255,255,255,.55)'; ctx.fillRect(bx+2*u,by+u,bw-4*u,u);
  ctx.fillStyle='rgba(0,0,0,.10)'; ctx.fillRect(bx+u,by+bh-u,bw-2*u,u);
  ctx.fillStyle=ink; for(var i=0;i<wr.lines.length;i++) ctx.fillText(wr.lines[i],cx,by+4+i*14);
  ctx.restore(); }
G.onBoot.push(function(){ var b=G.bubble; if(!b) return; var o=b._o||b; var nb=function(x,y,t,col){ if(on()) return pxBubble(x,y,t,col); return o.apply(this,arguments); }; if(b._dq) b._o=nb; else G.bubble=nb; });
// ---------- GPS: sanat tamponunda piksel noktalar + akan ok başları ----------
G.onBoot.push(function(){ var o=G.drawGPS; if(!o||!G.KRdbg) return; });
PX.drawGPSPx=function(P,ax){ if(!P||P.length<2) return; ax.save(); ax.setTransform(1,0,0,1,0,0);
  var Q0=new Path2D(), Q1=new Path2D(), Q2=new Path2D(), Q3=new Path2D(), aw=ax.canvas.width, ah=ax.canvas.height;
  var step=18, off=(G.time*36)%step, tot=0, cnt=0, pl0x=pl.veh?pl.veh.x:pl.x, pl0y=pl.veh?pl.veh.y:pl.y;
  for(var i=1;i<P.length&&cnt<220;i++){ var x0=P[i-1][0], y0=P[i-1][1], x1=P[i][0], y1=P[i][1], L=Math.hypot(x1-x0,y1-y0); if(L<1) continue; var dx=(x1-x0)/L, dy=(y1-y0)/L;
    var s0=((off-tot)%step+step)%step;
    for(var s=s0; s<L&&cnt<220; s+=step){ var wx=x0+dx*s, wy=y0+dy*s; cnt++; if((wx-pl0x)*(wx-pl0x)+(wy-pl0y)*(wy-pl0y)<26*26) continue;
      var u=PX.ax(wx,wy), v=PX.ay(wx,wy), big=(Math.round((tot+s-off)/step)%4===0);
      if(u<-4||v<-4||u>aw+4||v>ah+4) continue;
      Q0.rect(u-2,v-1,4,3); Q0.rect(u-1,v-2,2,5); (big?Q1:Q2).rect(u-1,v-1,2,2); if(big) Q3.rect(u-1,v-1,1,1); }
    tot+=L; }
  ax.fillStyle='#0b2a52'; ax.fill(Q0); ax.fillStyle='#bfe6ff'; ax.fill(Q1); ax.fillStyle='#3aa0ff'; ax.fill(Q2); ax.fillStyle='#ffffff'; ax.fill(Q3);
  ax.restore(); };
// ---------- toplanabilirler ----------
function shadow(c,u,v,w){ c.fillStyle='rgba(0,0,0,.28)'; c.fillRect(u-w,v,w*2,2); c.fillRect(u-w+1,v-1,w*2-2,4); }
PX.drawPickupPx=function(p,c){ if(!p.active) return; var u=PX.ax(p.x,p.y), v=PX.ay(p.x,p.y), b=Math.round(Math.sin(G.time*3+p.x)*1.5), y=v-6+b;
  if((p.t==='cash'||p.t==='hp')&&PX.fxOk&&PX.fxOk()){ c.fillStyle='rgba(0,0,0,.25)'; c.fillRect(u-4,v,9,2); PX.fx(p.t==='cash'?'para':'kalp',0,p.x,p.y,4+b*0.5,0.55,1,false); return; }
  c.save(); c.setTransform(1,0,0,1,0,0); shadow(c,u,v,5);
  if(p.t==='hp'){ // ilk yardım çantası
    c.fillStyle='#1b1a22'; c.fillRect(u-6,y-5,12,10); c.fillStyle='#f4f1ea'; c.fillRect(u-5,y-4,10,8); c.fillStyle='#cfc8bb'; c.fillRect(u-5,y+2,10,2); c.fillStyle='#d6283a'; c.fillRect(u-1,y-3,2,6); c.fillRect(u-3,y-1,6,2); c.fillStyle='#1b1a22'; c.fillRect(u-2,y-7,4,2); }
  else if(p.t==='ammo'){ // fişek kutusu
    c.fillStyle='#1b1a22'; c.fillRect(u-6,y-4,12,9); c.fillStyle='#5b6b2e'; c.fillRect(u-5,y-3,10,7); c.fillStyle='#46531f'; c.fillRect(u-5,y+2,10,2); c.fillStyle='#e8c25a'; for(var i=-1;i<=1;i++){ c.fillRect(u+i*3-1,y-7,2,4); c.fillStyle='#b8862a'; c.fillRect(u+i*3-1,y-7,2,1); c.fillStyle='#e8c25a'; } c.fillStyle='#d9d2a0'; c.fillRect(u-3,y-1,6,1); }
  else { // ₺ deste
    c.fillStyle='#1b1a22'; c.fillRect(u-7,y-4,14,8); c.fillStyle='#3e9a52'; c.fillRect(u-6,y-3,12,6); c.fillStyle='#2c7a3c'; c.fillRect(u-6,y+1,12,2); c.fillStyle='#a6e3a0'; c.fillRect(u-6,y-3,12,1); c.fillStyle='#f6f3c8'; c.fillRect(u-1,y-2,2,4); c.fillRect(u-2,y-1,4,1); c.fillStyle='#c84a3a'; c.fillRect(u-2,y-4,4,8); c.fillStyle='#3e9a52'; c.fillRect(u-1,y-2,2,4); c.fillStyle='#f6f3c8'; c.fillRect(u-1,y-2,1,4); c.fillRect(u-1,y-1,3,1); }
  var tw=(G.time*2+p.x*0.1)%3; if(tw<0.25){ c.fillStyle='#fff'; c.fillRect(u+4,y-7,1,3); c.fillRect(u+3,y-6,3,1); }
  c.restore(); };
// ---------- görev halkası: iso elips piksel kesik halka + zıplayan ok ----------
PX.drawMissionPx=function(m,c){ var col=m.kind==='taksi'?'#ffd23f':'#ff7a3c', dk=m.kind==='taksi'?'#7a5a10':'#7a2a10'; c.save(); c.setTransform(1,0,0,1,0,0);
  var u=PX.ax(m.tx,m.ty), v=PX.ay(m.tx,m.ty), r=Math.max(10,m.rad*PX.S*1.41)*(1+Math.sin(G.time*5)*0.06), N=32;
  for(var i=0;i<N;i++){ if(((i+Math.floor(G.time*8))%4)===3) continue; var a=i/N*Math.PI*2, x=Math.round(u+Math.cos(a)*r), y=Math.round(v+Math.sin(a)*r*0.5); c.fillStyle=dk; c.fillRect(x-1,y,3,2); c.fillStyle=col; c.fillRect(x-1,y-1,3,2); }
  var b=Math.round(Math.abs(Math.sin(G.time*4))*4), ay=v-26-b; c.fillStyle='#1b1a22'; c.fillRect(u-4,ay-1,8,6); c.fillRect(u-6,ay+4,12,2); c.fillRect(u-4,ay+6,8,2); c.fillRect(u-2,ay+8,4,2);
  c.fillStyle=col; c.fillRect(u-3,ay,6,5); c.fillRect(u-5,ay+4,10,1); c.fillRect(u-3,ay+5,6,2); c.fillRect(u-1,ay+7,2,2); c.fillStyle='#fff6c8'; c.fillRect(u-3,ay,1,4);
  c.restore(); };
})();
// ---------- piksel joystick: basamaklı halka + 4 yön oku + tutamak ----------
PX.drawJoy=function(bx0,by0,kx,ky,R,active){ var c=ctx, d=PX.pxDisc; c.save();
  c.globalAlpha=active?0.85:0.6; c.fillStyle='rgba(0,0,0,.35)'; d(c,bx0+2,by0+3,R); c.fill();
  c.fillStyle='#1b1a22'; d(c,bx0,by0,R+2); c.fill(); c.fillStyle='#6c7a8c'; d(c,bx0,by0,R); c.fill(); c.fillStyle='rgba(18,26,40,.92)'; d(c,bx0,by0,R-4); c.fill();
  c.fillStyle='rgba(255,255,255,.08)'; d(c,bx0,by0,R*0.62); c.fill();
  var s=Math.max(2,Math.round(R/16)); c.fillStyle='#cfe3f2';
  function tri(x,y,dx,dy){ for(var i=0;i<3;i++){ var w=(3-i)*2-1; for(var j=-(w>>1);j<=(w>>1);j++){ c.fillRect(Math.round(x+dx*i*s+(dy?j*s:0)),Math.round(y+dy*i*s+(dx?j*s:0)),s,s); } } }
  var o=R*0.78; tri(bx0-s/2,by0-o,0,-1); tri(bx0-s/2,by0+o-s,0,1); tri(bx0-o,by0-s/2,-1,0); tri(bx0+o-s,by0-s/2,1,0);
  c.globalAlpha=active?1:0.85; var kr=R*0.42; c.fillStyle='rgba(0,0,0,.35)'; d(c,kx+2,ky+3,kr); c.fill(); c.fillStyle='#1b1a22'; d(c,kx,ky,kr+2); c.fill(); c.fillStyle='#e8eef5'; d(c,kx,ky,kr); c.fill(); c.fillStyle='#aebccb'; d(c,kx+1,ky+2,kr*0.8); c.fill(); c.fillStyle='#f6fbff'; d(c,kx-1,ky-1,kr*0.72); c.fill();
  c.fillStyle='#ffffff'; c.fillRect(Math.round(kx-kr*0.45),Math.round(ky-kr*0.5),Math.max(2,Math.round(kr*0.3)),Math.max(2,Math.round(kr*0.18)));
  c.restore(); };
/* el çizimi joystick (gorsel/ui.png): taban + topuz */
(function(){ var G=window, PX=G.PX; if(!PX) return; var ctx0=null;
(function(){ var _j=PX.drawJoy; if(_j&&!_j._ui) { PX.drawJoy=function(bx,by,kx,ky,R,act){ if(!PX.ui||!PX.ui('joy_taban')) return _j.apply(this,arguments); var c=G.ctx; c.save(); c.globalAlpha=act?0.95:0.72; c.imageSmoothingEnabled=true;
  var D=Math.round(R*2.15); PX.uiDraw(c,'joy_taban',bx-D/2,by-D/2,D,D); var d=Math.round(R*0.95); PX.uiDraw(c,'joy_topuz',kx-d/2,ky-d/2,d,d); c.restore(); }; PX.drawJoy._ui=1; PX.drawJoy._hc=1; } })();
})();
