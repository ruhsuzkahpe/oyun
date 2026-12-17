// ===== diyalog2.js — sinematik karşılıklı diyalog =====
// Konuşan karakter SOLDAN, sen SAĞDAN çıkarsın: iki büyük piksel portre, aktif konuşan öne çıkar, balon kuyruğu konuşana bakar.
// Seçenekler senin tarafında (sağ) cevap kartları olarak çıkar; seçenek {t, fn, next, tag:'+Güven', tagc:'#7CFC7C', mem:'Heyet bunu hatırlayacak'}.
(function(){
var G=window;
var PC=document.createElement('canvas'); PC.width=60; PC.height=72; var px=PC.getContext('2d');
var OC=document.createElement('canvas'); OC.width=60; OC.height=72; var ox=OC.getContext('2d');
var memFx=null, slide={l:0,r:0,lw:null};
function other(){ if(!dlg) return null; var L=dlg.lines, i, k;
  for(i=dlg.i;i>=0;i--){ k=L[i]&&L[i][0]; if(k&&k!=='sen'&&k!=='ic'&&k!=='_') return k; }
  for(i=dlg.i+1;i<L.length;i++){ k=L[i]&&L[i][0]; if(k&&k!=='sen'&&k!=='ic'&&k!=='_') return k; } return null; }
// yüzü küçük tuvale çiz → koyu kontur → büyüterek (bulanıksız) bas: oyunun piksel diliyle aynı
function portrait(who,x,y,w,h,act,flip,talkT){ var c=G.ctx, sv=ctx;
  px.setTransform(1,0,0,1,0,0); px.clearRect(0,0,60,72);
  G.ctx=px; ctx=px; try{ if(!(G.VARLIK&&VARLIK.portre(px,who,talkT?'konusuyor':'notr',0,0,60,72))) drawFace(who,30,31+(talkT?Math.round(Math.sin(talkT*30)*0.7):0),21); }catch(e){} ctx=sv; G.ctx=sv;
  ox.setTransform(1,0,0,1,0,0); ox.clearRect(0,0,60,72); ox.globalCompositeOperation='source-over';
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ ox.drawImage(PC,d[0],d[1]); }); ox.globalCompositeOperation='source-in'; ox.fillStyle='#0b0d14'; ox.fillRect(0,0,60,72); ox.globalCompositeOperation='source-over'; ox.drawImage(PC,0,0);
  var D=faceDef(who), col=D.tc||'#ddd';
  c.save(); c.globalAlpha*=act?1:0.55;
  // kart
  var UI_=(G.VARLIK&&VARLIK.hazir('ui')); if(UI_){ PX.panel(x,y,w,h,shade(col,act?0.42:0.25)); c.save(); c.beginPath(); c.rect(x+6,y+6,w-12,h-12); c.clip(); } else {
  c.fillStyle='rgba(10,14,24,.92)'; rr(c,x,y,w,h,10); c.fill();
  var g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,shade(col,act?0.55:0.3)); g.addColorStop(1,'rgba(8,10,18,1)'); c.save(); rr(c,x+3,y+3,w-6,h-6,8); c.clip(); c.fillStyle=g; c.fillRect(x,y,w,h); }
  var sc=Math.max(2,Math.floor(Math.min((w-8)/60,(h-6)/62))); var iw=60*sc, ih=72*sc, ix=Math.round(x+w/2-iw/2), iy=Math.round(y+h-ih+sc*6);
  c.imageSmoothingEnabled=false; c.save(); if(flip){ c.translate(ix+iw,0); c.scale(-1,1); c.drawImage(OC,0,iy,iw,ih); } else c.drawImage(OC,ix,iy,iw,ih); c.restore(); c.restore();
  if(!UI_){ c.strokeStyle=act?col:'rgba(255,255,255,.18)'; c.lineWidth=act?3:1.5; rr(c,x,y,w,h,10); c.stroke(); }
  // isim plakası
  var nm=D.n||who; c.font='bold 13px system-ui,sans-serif'; var nw=Math.min(w+30,c.measureText(nm).width+20), nx=flip?x+w-nw+8:x-8, ny=y-12;
  if(UI_){ VARLIK.nine(c,'ui','plaka',nx,ny-2,nw,26,22,8); c.fillStyle=act?'#3a2414':'#6b5a48'; } else { c.fillStyle=act?col:'#3a4152'; rr(c,nx,ny,nw,22,6); c.fill(); c.fillStyle=act?'#0b0d14':'#cfd6e2'; } c.textAlign='center'; c.textBaseline='middle'; c.fillText(nm,nx+nw/2,ny+11.5);
  c.restore(); }
function L(){ var por=H>W, ph=Math.min(por?W*0.36:H*0.46,190), pw=Math.round(ph*0.84), m=10;
  var lx=insL+m, rx=W-insR-m-pw, py=H-ph-10;
  var bx=lx+pw+12, bw=rx-12-bx, bh=Math.min(122,H*0.3), by=H-bh-14;
  if(bw<260){ bx=insL+m; bw=W-insL-insR-2*m; by=py-bh-8; }
  return {lx:lx,rx:rx,py:py,pw:pw,ph:ph,bx:bx,by:by,bw:bw,bh:bh}; }
G.dlgBox=function(){ var l=L(); return {x:l.bx,y:l.by,w:l.bw,h:l.bh,skip:{x:l.bx+l.bw-80,y:l.by-34,w:76,h:28}}; };
G.dlgOptRects=function(n){ var l=L(), w=Math.min(380,Math.max(240,l.bw*0.78)), h=Math.min(40,(l.by-12-(H*0.1))/n-6), R=[]; h=Math.max(30,h); for(var k=0;k<n;k++) R.push({x:l.bx+l.bw-w,y:l.by-10-(n-k)*(h+6),w:w,h:h}); return R; };
var oPick=G.dlgPick; G.dlgPick=function(k){ var Ln=dlgLine(), o=Ln&&Ln[2]&&Ln[2].opts&&Ln[2].opts[k]; if(o&&(o.mem||o.tag)) memFx={t:0,s:o.mem||'',tag:o.tag||'',c:o.tagc||'#ffd23f'}; if(G.haptic) try{ haptic(12); }catch(e){} return oPick(k); };
// diyalog açıkken oyun kontrollerini ve tost bandını gizle (sinematik, karışıklık yok)
G.onBoot.push(function(){ var oB=G.drawBtn; if(oB) G.drawBtn=function(){ if(G.dlg||G.__fullOV||G.civilOpen||(G.__interiors&&G.__interiors.OV)||(G.KRdbg&&KRdbg.PH&&KRdbg.PH.open)) return; return oB.apply(this,arguments); };
  var oW=G.drawWheelCtl; if(oW) G.drawWheelCtl=function(){ if(G.dlg||G.__fullOV||G.civilOpen||(G.__interiors&&G.__interiors.OV)||(G.KRdbg&&KRdbg.PH&&KRdbg.PH.open)) return; return oW.apply(this,arguments); };
  if(G.PX&&PX.drawJoy){ var oJ=PX.drawJoy; PX.drawJoy=function(){ if(G.dlg||G.__fullOV||G.civilOpen||(G.__interiors&&G.__interiors.OV)||(G.KRdbg&&KRdbg.PH&&KRdbg.PH.open)) return; return oJ.apply(this,arguments); }; }
  var oT=G.toastBand; if(oT) G.toastBand=function(){ if(G.dlg) return; return oT.apply(this,arguments); }; });
function wrap(t,w,f){ return civWrap(t,w,f); }
G.drawDialog=function(){
  var dt=1/60, now=performance.now(); if(G._dlgLast) dt=clamp((now-_dlgLast)/1000,0,0.1)||1/60; G._dlgLast=now;
  if(!storyLogOpen&&!storyFerry) drawStoryCall(dt);
  dlgLB=clamp(dlgLB+(dlg?dt*3:-dt*3),0,1);
  if(dlgLB>0){ var bh0=H*0.075*dlgLB; ctx.fillStyle='#000'; ctx.fillRect(0,0,W,bh0); ctx.fillRect(0,H-bh0,W,bh0); }
  if(memFx){ memFx.t+=dt; if(memFx.t>2.6) memFx=null; }
  if(dlg&&dlg.lines[dlg.i]&&dlg.lines[dlg.i][0]!=='_'){ var vg=ctx.createRadialGradient(W/2,H*0.38,Math.min(W,H)*0.25,W/2,H*0.5,Math.max(W,H)*0.75); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.62)'); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H); var lg=ctx.createLinearGradient(0,H*0.5,0,H); lg.addColorStop(0,'rgba(0,0,0,0)'); lg.addColorStop(1,'rgba(0,0,0,.55)'); ctx.fillStyle=lg; ctx.fillRect(0,H*0.5,W,H*0.5); }
  if(!dlg){ slide.l=slide.r=0; drawMem(); return; } dlg.t+=dt; var Ln=dlg.lines[dlg.i]; if(!Ln) return; var who=Ln[0], text=Ln[1];
  var ct=dlgCamTarget(Ln); if(ct&&!storyFerry){ var k=Math.min(1,dt*2.2); cam.x+=(ct.x-cam.x)*k; cam.y+=(ct.y-cam.y)*k; cam.zoom+=((H/380)-cam.zoom)*Math.min(1,dt*1.2); }
  if(who==='_'){ ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(0,0,W,H); var n0=Math.min(text.length,Math.floor(dlg.t*40)), f='italic 20px Georgia,serif', Ls=wrap(text.slice(0,n0),Math.min(W-80,560),f);
    ctx.fillStyle='#f5e6c8'; ctx.font=f; ctx.textAlign='center'; ctx.textBaseline='middle'; for(var q=0;q<Ls.length;q++) ctx.fillText(Ls[q],W/2,H/2-(Ls.length-1)*13+q*26);
    ctx.fillStyle='rgba(245,230,200,.35)'; ctx.fillRect(W/2-40,H/2+Ls.length*13+10,80,1);
    ctx.fillStyle='rgba(255,255,255,'+(0.35+0.3*Math.sin(time*5))+')'; ctx.font='11px system-ui,sans-serif'; ctx.fillText((isTouch?'Dokun':'Boşluk')+' ▶',W/2,H-26); drawMem(); return; }
  var l=L(), oth=other(), me=who==='sen'||who==='ic', talking=Math.floor(dlg.t*55)<text.length;
  if(oth!==slide.lw){ slide.lw=oth; slide.l=0; } slide.l=Math.min(1,slide.l+dt*5); slide.r=Math.min(1,slide.r+dt*5);
  var eL=1-Math.pow(1-slide.l,3), eR=1-Math.pow(1-slide.r,3);
  // portreler
  if(oth){ var ax=l.lx-(1-eL)*(l.pw+40), s1=me?0.92:1, w1=l.pw*s1, h1=l.ph*s1; portrait(oth,ax,l.py+(l.ph-h1),w1,h1,!me,false,!me&&talking?dlg.t:0); }
  var bxp=l.rx+(1-eR)*(l.pw+40), s2=me?1:0.92, w2=l.pw*s2, h2=l.ph*s2; portrait('sen',bxp+(l.pw-w2),l.py+(l.ph-h2),w2,h2,me,true,me&&talking?dlg.t:0);
  // balon
  var D=faceDef(who), col=D.tc||'#ddd', bx=l.bx, by=l.by, bw=l.bw, bh=l.bh;
  if((G.VARLIK&&VARLIK.hazir('ui'))){ PX.panel(bx,by,bw,bh,'#22170f'); } else {
  ctx.save(); ctx.fillStyle='rgba(14,19,30,.97)'; rr(ctx,bx,by,bw,bh,14); ctx.fill(); ctx.restore();
  ctx.strokeStyle=col; ctx.lineWidth=2.5; rr(ctx,bx,by,bw,bh,14); ctx.stroke(); }
  var n=Math.min(text.length,Math.floor(dlg.t*55)); if(talking&&Math.floor(dlg.t*55)%4===0&&Math.floor((dlg.t-dt)*55)%4!==0&&text[n-1]!==' ') tone(me?520:(D.mus||D.beard?300:420)+((n*37)%60),0.025,'triangle',0.012);
  var fs=bw<330?14:15, F=fs+'px system-ui,sans-serif', lines=wrap(text.slice(0,n),bw-32,F); ctx.fillStyle='#f4f6fb'; ctx.font=F; ctx.textAlign=me?'right':'left'; ctx.textBaseline='top';
  var maxL=Math.floor((bh-30)/(fs+5)); for(var i=0;i<lines.length&&i<maxL;i++) ctx.fillText(lines[i],me?bx+bw-16:bx+16,by+14+i*(fs+5));
  var O=dlgOpts(); if(O){ var R=dlgOptRects(O.length); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(0,0,W,R[0].y-8>0?0:0);
    O.forEach(function(o,k){ var r=R[k], a=Math.min(1,Math.max(0,(dlg.t*55-text.length)/10-k*0.4)), dx=(1-a)*40; ctx.save(); ctx.globalAlpha=a;
      if((G.VARLIK&&VARLIK.hazir('ui'))){ PX.panel(r.x+dx,r.y,r.w,r.h,'#2a1c12'); var bs=Math.min(26,r.h-10); VARLIK.ciz(ctx,'ui','btn_sari',r.x+dx+5,r.y+r.h/2-bs/2,bs,bs); ctx.fillStyle='#3a2414'; } else {
      ctx.fillStyle='rgba(18,26,42,.97)'; rr(ctx,r.x+dx,r.y,r.w,r.h,10); ctx.fill(); ctx.strokeStyle='#ffd23f'; ctx.lineWidth=2; rr(ctx,r.x+dx,r.y,r.w,r.h,10); ctx.stroke();
      ctx.fillStyle='#ffd23f'; rr(ctx,r.x+dx+6,r.y+6,22,r.h-12,6); ctx.fill(); ctx.fillStyle='#14161f'; } ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(String(k+1),r.x+dx+17,r.y+r.h/2+1);
      ctx.font='bold 10.5px system-ui,sans-serif'; var tgw=o.tag?ctx.measureText(o.tag).width+22:0; var tw=r.w-46-tgw, f2='bold 12.5px system-ui,sans-serif', t2=wrap(o.t,tw,f2); ctx.fillStyle='#fff6d6'; ctx.font=f2; ctx.textAlign='left';
      if(t2.length>1&&r.h>=34){ ctx.fillText(t2[0],r.x+dx+36,r.y+r.h/2-7); ctx.fillText(t2[1]+(t2.length>2?'…':''),r.x+dx+36,r.y+r.h/2+8); } else ctx.fillText(t2[0]+(t2.length>1?'…':''),r.x+dx+36,r.y+r.h/2+1);
      if(o.tag){ ctx.font='bold 10.5px system-ui,sans-serif'; var gw=ctx.measureText(o.tag).width+12; if((G.VARLIK&&VARLIK.hazir('ui'))) VARLIK.nine(ctx,'ui','plaka',r.x+dx+r.w-gw-10,r.y+r.h/2-11,gw+4,22,22,7); else { ctx.fillStyle=o.tagc||'#7CFC7C'; rr(ctx,r.x+dx+r.w-gw-8,r.y+r.h/2-9,gw,18,9); ctx.fill(); } ctx.fillStyle='#10131b'; ctx.textAlign='center'; ctx.fillText(o.tag,r.x+dx+r.w-gw/2-8,r.y+r.h/2+1); }
      ctx.restore(); });
    ctx.fillStyle='rgba(255,210,63,.9)'; ctx.font='bold 11px system-ui,sans-serif'; ctx.textAlign='right'; ctx.textBaseline='bottom'; ctx.fillText('CEVABIN',R[0].x+R[0].w,R[0].y-4); }
  else { ctx.fillStyle='rgba(255,255,255,'+(0.4+0.4*Math.sin(time*6+dlg.t*6))+')'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign=me?'left':'right'; ctx.textBaseline='alphabetic'; ctx.fillText((dlg.i+1)+'/'+dlg.lines.length+'  '+(isTouch?'Dokun':'Boşluk')+' ▶',me?bx+14:bx+bw-14,by+bh-9); }
  if(dlg.lines.length>1&&!dlg.lines.some(function(L2){ return L2[2]&&L2[2].opts; })){ var S=dlgBox().skip; if((G.VARLIK&&VARLIK.hazir('ui'))) PX.panel(S.x,S.y,S.w,S.h); else { ctx.fillStyle='rgba(16,22,34,.88)'; rr(ctx,S.x,S.y,S.w,S.h,8); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.2)'; ctx.lineWidth=1; rr(ctx,S.x,S.y,S.w,S.h,8); ctx.stroke(); } ctx.fillStyle='#cfd8e3'; ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('Atla ⏭',S.x+S.w/2,S.y+S.h/2+1); }
  drawMem(); };
function drawMem(){ if(!memFx) return; var a=Math.min(1,memFx.t*5,(2.6-memFx.t)*2), y=H*0.12+(1-a)*-10; ctx.save(); ctx.globalAlpha=a; ctx.font='bold 13px system-ui,sans-serif';
  var s=(memFx.tag?memFx.tag+'  ':'')+(memFx.s||''), w=ctx.measureText(s).width+28; if((G.VARLIK&&VARLIK.hazir('ui'))) VARLIK.nine(ctx,'ui','serit',W/2-w/2-24,y-8,w+48,44,40,18); else { ctx.fillStyle='rgba(10,12,20,.9)'; rr(ctx,W/2-w/2,y,w,28,14); ctx.fill(); ctx.strokeStyle=memFx.c; ctx.lineWidth=2; rr(ctx,W/2-w/2,y,w,28,14); ctx.stroke(); }
  ctx.fillStyle=(G.VARLIK&&VARLIK.hazir('ui'))?'#3a2414':memFx.c; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(s,W/2,y+14.5); ctx.restore(); }
})();
