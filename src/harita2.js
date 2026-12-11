// ===== harita2.js — Harita uygulamasında her dükkân/mekânın adı ve yeri + "Mekân rehberi" listesi =====
(function(){ var G=window;
var ICON={cay:'☕',berber:'✂',kiyafet:'👕',galeri:'🚗',boyaci:'🔧',garaj:'🅿',silahci:'🎯',emlak:'🏠'};
function pois(){ var L=[], seen={};
  function add(n,x,y,ic,col,cat){ if(!n||x==null) return; var k=n+'|'+Math.round(x/40)+'|'+Math.round(y/40); if(seen[k]) return; seen[k]=1; L.push({n:n,x:x,y:y,ic:ic||'•',col:col||'#f3e6c8',cat:cat||'Mekân'}); }
  var I=G.__interiors; if(I&&I.DOORS) I.DOORS.forEach(function(d){ var D=I.DEFS[d.id]; if(D&&D.id!=='kumar') add(D.name,d.x,d.y,D.icon,D.col,'Mekân'); });
  if(G.places) places.forEach(function(q){ add(q.name,q.x,q.y,ICON[q.k]||'•',q.col,'Dükkân'); });
  if(G.HOSPXY) add('Devlet Hastanesi',HOSPXY.x,HOSPXY.y,'✚','#ff6b6b','Kamu');
  if(G.gazete) add('Yeditepe Gazetesi',gazete.x,gazete.y,'📰','#ecf0f1','Kamu');
  if(G.betonHQ&&G.story&&story.stage>=6) add('Beton Holding',betonHQ.x,betonHQ.y,'🏢','#95a5a6','Hikâye');
  if(G.efeCafe) add('Bit İnternet Kafe',efeCafe.x,efeCafe.y,'💻','#55efc4','Mekân');
  if(G.SC&&SC.huseyin) add('Hüseyin Abi\'nin Çay Ocağı',SC.huseyin.x,SC.huseyin.y,'☕','#e6b980','Hikâye');
  if(G.AN&&AN.cn) add('Asırlık Çınar',AN.cn.x,AN.cn.y,'🌳','#8bc34a','Simge');
  if(G.AN&&AN.S&&AN.S.C) add('Stadyum',AN.S.C.x,AN.S.C.y,'🏟','#d9dde0','Simge');
  if(G.PIER_XY) for(var k in PIER_XY) add(PIER_XY[k].n,PIER_XY[k].x,PIER_XY[k].y,'⛴','#74b9ff','Ulaşım');
  if(G.pazarAlani){ var P=pazarAlani(); if(P) add('Pazar Alanı (Perş./Cmt.)',P.cx,P.cy,'🧺','#7cb342','Pazar'); }
  if(G.KONSER) add('Yenişehir Açıkhava (konser)',KONSER.x,KONSER.y,'🎤','#ff6fb5','Simge');
  if(G.MEZARLIK&&MEZARLIK()) add('Kabristan',MEZARLIK().x,MEZARLIK().y,'🌲','#8fae8a','Kamu');
  if(G.y2Plots) y2Plots().forEach(function(p){ add((G.Y2&&Y2.arsa[p.id]?'Bahçem':'Satılık arsa')+' · '+p.d,p.x,p.y,'🌱','#8bc34a','Arsa'); });
  (G.buildings||[]).forEach(function(b){ if(b._mt||(b.name&&/Cami/.test(b.name))){ var f=frontOf(b); add(b.name||'Cami',f.x,f.y,'🕌','#c8e6c9','Kamu'); } else if(b.name&&/Karakol|Emniyet/.test(b.name)){ var f2=frontOf(b); add(b.name,f2.x,f2.y,'🚓','#74b9ff','Kamu'); } });
  return L; }
G.haritaPOI=pois;
var MP={list:false,page:0,cache:null,ct:0};
function getP(){ var now=performance.now(); if(!MP.cache||now-MP.ct>3000){ MP.cache=pois(); MP.ct=now; } return MP.cache; }
function chip(x,y,ic,col){ ctx.fillStyle='#14101c'; ctx.fillRect(x-7,y-7,14,14); ctx.fillStyle=col; ctx.fillRect(x-6,y-6,12,12); ctx.fillStyle='rgba(255,255,255,.25)'; ctx.fillRect(x-6,y-6,12,3); ctx.font='9px system-ui,"Noto Color Emoji",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#14101c'; ctx.fillText(ic,x,y+0.5); }
// harita uygulaması çizildikten sonra etiketleri bas
G.onBoot.push(function(){ var X=G.KRdbg; if(!X||!G.PX||!PX.bigMapDraw) return; var oD=PX.bigMapDraw;
  PX.bigMapDraw=function(B){ var P=oD.apply(this,arguments); try{ labels(B,P); }catch(e){} return P; }; });
function labels(B,P){ var L=getP(), placed=[], big=B.w>420, fs=big?11:10; ctx.save(); ctx.beginPath(); ctx.rect(B.x,B.y,B.w,B.h); ctx.clip();
  var pts=L.map(function(q){ var p=P(q.x,q.y); return {q:q,x:Math.round(p[0]),y:Math.round(p[1]),d:Math.hypot(q.x-pl.x,q.y-pl.y)}; }).filter(function(o){ return o.x>B.x-10&&o.x<B.x+B.w+10&&o.y>B.y-10&&o.y<B.y+B.h+10; });
  pts.sort(function(a,b){ return a.d-b.d; });
  pts.forEach(function(o){ chip(o.x,o.y,o.q.ic,o.q.col); });
  ctx.font='bold '+fs+'px system-ui,sans-serif'; ctx.textBaseline='middle';
  pts.forEach(function(o){ var t=o.q.n, w=ctx.measureText(t).width+8, h=fs+5, cands=[[o.x+9,o.y-h/2],[o.x-9-w,o.y-h/2],[o.x-w/2,o.y-9-h],[o.x-w/2,o.y+9]];
    for(var i=0;i<cands.length;i++){ var r={x:cands[i][0],y:cands[i][1],w:w,h:h}, ok=r.x>B.x&&r.x+w<B.x+B.w&&r.y>B.y&&r.y+h<B.y+B.h; for(var j=0;ok&&j<placed.length;j++){ var p=placed[j]; if(r.x<p.x+p.w&&r.x+r.w>p.x&&r.y<p.y+p.h&&r.y+r.h>p.y) ok=false; }
      if(ok){ placed.push(r); ctx.fillStyle='rgba(20,16,28,.82)'; ctx.fillRect(r.x,r.y,w,h); ctx.fillStyle=o.q.col; ctx.fillRect(r.x,r.y,2,h); ctx.fillStyle='#f3e6c8'; ctx.textAlign='left'; ctx.fillText(t,r.x+5,r.y+h/2+0.5); break; } } });
  ctx.restore(); }
// yan panel: "Mekân rehberi" (yakından uzağa, sayfalı) — Harita açıkken hudHooks sonunda çizilir
G.onBoot.push(function(){ (G.topHudHooks=G.topHudHooks||[]).push(function(){ var X=G.KRdbg; if(!X||!X.PH||!X.PH.open||X.PH.app!=='harita'||!G.PX||!PX.bigMapGeom) return; ctx.save(); ctx.setTransform(RS,0,0,RS,0,0); drawList(); ctx.restore(); }); });
function geom(){ var R={x:insL+12,y:8,w:W-insL-insR-24,h:H-16}, B=PX.bigMapGeom(R), S=B.side; var por=H>W; return {B:B,btn:{x:S.x,y:S.y+S.h-40,w:S.w,h:36},list:{x:S.x,y:S.y,w:S.w,h:S.h-46},por:por}; }
function drawList(){ var g=geom(), b=g.btn; if(b.w<70) return;
  ctx.fillStyle=MP.list?'#f4b03e':'#3fa7d6'; rr(ctx,b.x,b.y,b.w,b.h,8); ctx.fill(); ctx.fillStyle='#14101c'; ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(MP.list?'✕ Rehberi kapat':'📋 Mekân rehberi ('+getP().length+')',b.x+b.w/2,b.y+b.h/2+1);
  if(!MP.list) return; var Lr=g.list; ctx.fillStyle='#1e1828'; ctx.fillRect(Lr.x-2,Lr.y-2,Lr.w+4,Lr.h+4); ctx.strokeStyle='#f4b03e'; ctx.lineWidth=2; ctx.strokeRect(Lr.x-2,Lr.y-2,Lr.w+4,Lr.h+4);
  var L=getP().slice().sort(function(a,c){ return Math.hypot(a.x-pl.x,a.y-pl.y)-Math.hypot(c.x-pl.x,c.y-pl.y); }), rh=32, per=Math.max(1,Math.floor((Lr.h-30)/rh)), pages=Math.ceil(L.length/per); MP.page=Math.max(0,Math.min(pages-1,MP.page)); MP.rows=[];
  L.slice(MP.page*per,MP.page*per+per).forEach(function(q,i){ var y=Lr.y+4+i*rh, r={x:Lr.x+4,y:y,w:Lr.w-8,h:rh-4,q:q}; MP.rows.push(r); ctx.fillStyle='rgba(255,255,255,.06)'; ctx.fillRect(r.x,r.y,r.w,r.h); chip(r.x+12,r.y+r.h/2,q.ic,q.col);
    var d=Math.round(Math.hypot(q.x-pl.x,q.y-pl.y)/T*10), ds=d>=1000?(d/1000).toFixed(1)+' km':d+' m'; ctx.textAlign='left'; ctx.fillStyle='#f3e6c8'; ctx.font='bold 11.5px system-ui,sans-serif'; var t=q.n; while(ctx.measureText(t).width>r.w-80&&t.length>6) t=t.slice(0,-2); ctx.fillText(t+(t!==q.n?'…':''),r.x+24,r.y+r.h/2); ctx.textAlign='right'; ctx.fillStyle='#9fb0c4'; ctx.font='11px system-ui,sans-serif'; ctx.fillText(ds,r.x+r.w-6,r.y+r.h/2); });
  var py=Lr.y+Lr.h-24; MP.prev={x:Lr.x+4,y:py,w:60,h:22}; MP.next={x:Lr.x+Lr.w-64,y:py,w:60,h:22}; [[MP.prev,'‹ Önceki',MP.page>0],[MP.next,'Sonraki ›',MP.page<pages-1]].forEach(function(q){ ctx.fillStyle=q[2]?'#3a3150':'#241e30'; ctx.fillRect(q[0].x,q[0].y,q[0].w,q[0].h); ctx.fillStyle=q[2]?'#f3e6c8':'#5b5470'; ctx.font='bold 11px system-ui'; ctx.textAlign='center'; ctx.fillText(q[1],q[0].x+q[0].w/2,q[0].y+12); });
  ctx.fillStyle='#9fb0c4'; ctx.font='10px system-ui'; ctx.textAlign='center'; ctx.fillText((MP.page+1)+'/'+pages+' · dokun: rota çiz',Lr.x+Lr.w/2,py+12); }
function mapTap(x,y){ var X=G.KRdbg; if(!X||!X.PH||!X.PH.open||X.PH.app!=='harita'||!G.PX||!PX.bigMapGeom) return false; var g=geom(); if(g.btn.w<70) return false;
  if(inRect(x,y,g.btn)){ MP.list=!MP.list; MP.page=0; sfx&&sfx('tick'); return true; }
  if(!MP.list) return false; if(MP.prev&&inRect(x,y,MP.prev)){ MP.page--; return true; } if(MP.next&&inRect(x,y,MP.next)){ MP.page++; return true; }
  for(var i=0;i<(MP.rows||[]).length;i++){ var r=MP.rows[i]; if(inRect(x,y,r)){ var K=X.KR(); K.wp={x:r.q.x,y:r.q.y}; if(X.GPS) X.GPS.key=''; if(G.toast) toast('📍 Rota: '+r.q.n,2); sfx&&sfx('ok'); return true; } }
  if(inRect(x,y,g.list)) return true; return false; }
G.onBoot.push(function(){ uiTaps.unshift(mapTap); });
})();
