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
/* ---- Harita: sade görünüm ----
   Haritada yalnız simgeler; yazı yalnız seçili yerde (ya da bir kategori seçiliyse o kategoride, çakışmadan).
   Sağ/alt panel: kategori sekmeleri + yakından uzağa TÜM mekânlar (dokun → rota). Haritada simgeye dokunmak da seçer. */
var TABS=[['Hepsi',null],['Mekân',['Mekân']],['Dükkân',['Dükkân']],['Kamu',['Kamu']],['Ulaşım',['Ulaşım']],['Diğer',['Hikâye','Simge','Pazar','Arsa']]];
var MP={tab:0,page:0,cache:null,ct:0,rows:[],tabs:[],btns:[],chips:[]};
function getP(){ var now=performance.now(); if(!MP.cache||now-MP.ct>3000){ MP.cache=pois(); MP.ct=now; } return MP.cache; }
function inTab(q){ var t=TABS[MP.tab][1]; return !t||t.indexOf(q.cat)>=0; }
function KRo(){ var X=G.KRdbg; return X&&X.KR?X.KR():null; }
function selPoi(){ var K=KRo(); if(!K||!K.wp) return null; var L=getP(), best=null, bd=40; for(var i=0;i<L.length;i++){ var d=Math.hypot(L[i].x-K.wp.x,L[i].y-K.wp.y); if(d<bd){ bd=d; best=L[i]; } } return best; }
function route(q){ var K=KRo(), X=G.KRdbg; if(!K) return; K.wp={x:q.x,y:q.y}; if(X.GPS) X.GPS.key=''; if(G.sfx) sfx('ok'); }
function chip(x,y,ic,col,big){ var r=big?8:6; ctx.fillStyle='#14101c'; ctx.fillRect(x-r-1,y-r-1,2*r+2,2*r+2); ctx.fillStyle=col; ctx.fillRect(x-r,y-r,2*r,2*r); ctx.fillStyle='rgba(255,255,255,.25)'; ctx.fillRect(x-r,y-r,2*r,3); ctx.font=(big?11:9)+'px system-ui,"Noto Color Emoji",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#14101c'; ctx.fillText(ic,x,y+0.5); }
function tag(x,y,t,col,fs,placed,B){ var w=ctx.measureText(t).width+10, h=fs+7, c=[[x+11,y-h/2],[x-11-w,y-h/2],[x-w/2,y-11-h],[x-w/2,y+11]];
  for(var i=0;i<c.length;i++){ var r={x:c[i][0],y:c[i][1],w:w,h:h}, ok=r.x>B.x+2&&r.x+w<B.x+B.w-2&&r.y>B.y+2&&r.y+h<B.y+B.h-2; for(var j=0;ok&&j<placed.length;j++){ var p=placed[j]; if(r.x<p.x+p.w+3&&r.x+r.w+3>p.x&&r.y<p.y+p.h+2&&r.y+r.h+2>p.y) ok=false; }
    if(ok){ placed.push(r); ctx.fillStyle='rgba(20,16,28,.92)'; ctx.fillRect(r.x,r.y,w,h); ctx.fillStyle=col; ctx.fillRect(r.x,r.y,3,h); ctx.fillStyle='#fff6e0'; ctx.textAlign='left'; ctx.fillText(t,r.x+6,r.y+h/2+0.5); return true; } } return false; }
G.onBoot.push(function(){ var X=G.KRdbg; if(!X||!G.PX||!PX.bigMapDraw) return; var oD=PX.bigMapDraw;
  PX.bigMapDraw=function(B){ var P=oD.apply(this,arguments); try{ labels(B,P); }catch(e){} return P; }; });
function labels(B,P){ var L=getP(), sel=selPoi(), placed=[], fs=B.w>420?12:11; MP.chips=[]; ctx.save(); ctx.beginPath(); ctx.rect(B.x,B.y,B.w,B.h); ctx.clip();
  var pts=[]; L.forEach(function(q){ if(!inTab(q)&&q!==sel) return; var p=P(q.x,q.y), o={q:q,x:Math.round(p[0]),y:Math.round(p[1])}; if(o.x<B.x-8||o.x>B.x+B.w+8||o.y<B.y-8||o.y>B.y+B.h+8) return; pts.push(o); MP.chips.push(o); });
  pts.forEach(function(o){ if(o.q!==sel) chip(o.x,o.y,o.q.ic,o.q.col,false); });
  ctx.font='bold '+fs+'px system-ui,sans-serif'; ctx.textBaseline='middle';
  if(sel){ var so=pts.filter(function(o){ return o.q===sel; })[0]; if(so){ chip(so.x,so.y,sel.ic,sel.col,true); tag(so.x,so.y,sel.n,sel.col,fs,placed,B); } }
  if(MP.tab>0){ pts.sort(function(a,b){ return Math.hypot(a.q.x-pl.x,a.q.y-pl.y)-Math.hypot(b.q.x-pl.x,b.q.y-pl.y); }); var n=0; for(var i=0;i<pts.length&&n<8;i++){ if(pts[i].q===sel) continue; if(tag(pts[i].x,pts[i].y,pts[i].q.n,pts[i].q.col,fs-1,placed,B)) n++; } }
  ctx.restore(); }
function btn(r,t,bg,fg){ ctx.fillStyle='#0c0a12'; ctx.fillRect(r.x,r.y+2,r.w,r.h); ctx.fillStyle=bg; ctx.fillRect(r.x,r.y,r.w,r.h); ctx.fillStyle='rgba(255,255,255,.12)'; ctx.fillRect(r.x,r.y,r.w,2); ctx.fillStyle=fg||'#fff6e0'; ctx.font='bold 11.5px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; var tt=t; while(ctx.measureText(tt).width>r.w-8&&tt.length>3) tt=tt.slice(0,-2); ctx.fillText(tt,r.x+r.w/2,r.y+r.h/2+0.5); }
function dstr(q){ var d=Math.round(Math.hypot(q.x-pl.x,q.y-pl.y)/T*10); return d>=1000?(d/1000).toFixed(1)+' km':d+' m'; }
/* karakter.js drawMapApp bu fonksiyonu yan panel için çağırır (piksel harita açıkken) */
G.haritaSide=function(S,tg){ var X=G.KRdbg, K=KRo(); if(!X||!K||S.w<80) return false; MP.rows=[]; MP.tabs=[]; MP.btns=[]; MP.prev=MP.next=null;
  var y=S.y, sel=selPoi(), por=H>W;
  // 1) hedef satırı
  ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.font='bold 13px system-ui,sans-serif'; ctx.fillStyle='#f3e6c8';
  var head=tg?(tg.k==='wp'?(sel?'📍 '+sel.n:'📍 İşaret'):'⭐ Görev hedefi'):'Bir yer seç ya da haritaya dokun';
  while(ctx.measureText(head).width>S.w-4&&head.length>4) head=head.slice(0,-2); ctx.fillText(head,S.x,y+8);
  if(tg){ ctx.font='11px system-ui,sans-serif'; ctx.fillStyle='#9fb0c4'; ctx.fillText(dstr(tg)+' · '+districtAt(tg.x,tg.y),S.x,y+24); }
  y+=tg?36:24;
  // 2) sekmeler
  var cols=S.w>=330?6:3, gap=4, tw=(S.w-gap*(cols-1))/cols, th=22;
  TABS.forEach(function(t,i){ var r={x:Math.round(S.x+(i%cols)*(tw+gap)),y:Math.round(y+Math.floor(i/cols)*(th+gap)),w:Math.round(tw),h:th,i:i}; MP.tabs.push(r); var on=MP.tab===i; ctx.fillStyle=on?'#f4b03e':'#2c2540'; ctx.fillRect(r.x,r.y,r.w,r.h); ctx.fillStyle=on?'#14101c':'#cfc3e6'; ctx.font='bold 11px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(t[0],r.x+r.w/2,r.y+th/2+0.5); });
  y+=Math.ceil(TABS.length/cols)*(th+gap)+2;
  // 3) alt düğmeler
  var bb=[]; var hm=X.HB&&K.home&&X.HB[K.home]; if(hm) bb.push(['🏠 Evim','#2f6d8f',function(){ route({x:hm.x,y:hm.y}); }]); if(K.wp) bb.push(['✕ İşareti sil','#a8326e',function(){ K.wp=null; if(X.GPS) X.GPS.key=''; }]); bb.push(['Kapat','#3a3448',function(){ X.closePhone(); }]);
  var bh=30, byy=S.y+S.h-bh, bw=(S.w-gap*(bb.length-1))/bb.length; bb.forEach(function(b,i){ var r={x:Math.round(S.x+i*(bw+gap)),y:byy,w:Math.round(bw),h:bh,fn:b[2]}; MP.btns.push(r); btn(r,b[0],b[1]); });
  // 4) liste (yakından uzağa, sayfalı)
  var Lr={x:S.x,y:y,w:S.w,h:byy-6-y}, L=getP().filter(inTab).sort(function(a,c){ return Math.hypot(a.x-pl.x,a.y-pl.y)-Math.hypot(c.x-pl.x,c.y-pl.y); }), rh=28, pagerH=22, per=Math.max(1,Math.floor((Lr.h-pagerH-2)/rh)), pages=Math.max(1,Math.ceil(L.length/per));
  if(L.length<=Math.floor(Lr.h/rh)){ per=Math.max(1,Math.floor(Lr.h/rh)); pages=1; }
  MP.page=Math.max(0,Math.min(pages-1,MP.page));
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(Lr.x,Lr.y,Lr.w,Lr.h);
  L.slice(MP.page*per,MP.page*per+per).forEach(function(q,i){ var r={x:Lr.x+2,y:Lr.y+2+i*rh,w:Lr.w-4,h:rh-3,q:q}; MP.rows.push(r); var on=sel===q; ctx.fillStyle=on?'rgba(244,176,62,.28)':(i%2?'rgba(255,255,255,.04)':'rgba(255,255,255,.08)'); ctx.fillRect(r.x,r.y,r.w,r.h); if(on){ ctx.fillStyle='#f4b03e'; ctx.fillRect(r.x,r.y,3,r.h); }
    chip(r.x+13,r.y+r.h/2,q.ic,q.col,false); var ds=dstr(q); ctx.font='11px system-ui,sans-serif'; var dw=ctx.measureText(ds).width; ctx.textAlign='left'; ctx.fillStyle='#fff6e0'; ctx.font='bold 12px system-ui,sans-serif'; var t=q.n, mw=r.w-dw-38; if(ctx.measureText(t).width>mw){ while(ctx.measureText(t+'…').width>mw&&t.length>4) t=t.slice(0,-1); t+='…'; } ctx.fillText(t,r.x+26,r.y+r.h/2+0.5); ctx.textAlign='right'; ctx.fillStyle='#9fb0c4'; ctx.font='11px system-ui,sans-serif'; ctx.fillText(ds,r.x+r.w-6,r.y+r.h/2+0.5); });
  if(!L.length){ ctx.fillStyle='#9fb0c4'; ctx.font='12px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('Bu kategoride yer yok.',Lr.x+Lr.w/2,Lr.y+24); }
  if(pages>1){ var py=Lr.y+Lr.h-pagerH; MP.prev={x:Lr.x+2,y:py,w:70,h:pagerH-2}; MP.next={x:Lr.x+Lr.w-72,y:py,w:70,h:pagerH-2}; btn(MP.prev,'‹ Önceki',MP.page>0?'#3a3150':'#221d2e',MP.page>0?'#f3e6c8':'#5b5470'); btn(MP.next,'Sonraki ›',MP.page<pages-1?'#3a3150':'#221d2e',MP.page<pages-1?'#f3e6c8':'#5b5470'); ctx.fillStyle='#9fb0c4'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText((MP.page+1)+' / '+pages,Lr.x+Lr.w/2,py+pagerH/2); }
  return true; };
function mapTap(x,y){ var X=G.KRdbg; if(!X||!X.PH||!X.PH.open||X.PH.app!=='harita'||!G.PX||!PX.bigMapGeom||!PX.isOn) return false; var i;
  for(i=0;i<MP.tabs.length;i++) if(inRect(x,y,MP.tabs[i])){ MP.tab=MP.tabs[i].i; MP.page=0; if(G.sfx) sfx('tick'); return true; }
  for(i=0;i<MP.btns.length;i++) if(inRect(x,y,MP.btns[i])){ MP.btns[i].fn(); if(G.sfx) sfx('tick'); return true; }
  if(MP.prev&&inRect(x,y,MP.prev)){ MP.page--; return true; } if(MP.next&&inRect(x,y,MP.next)){ MP.page++; return true; }
  for(i=0;i<MP.rows.length;i++){ var r=MP.rows[i]; if(inRect(x,y,r)){ route(r.q); return true; } }
  // haritada simgeye dokunma → o yeri seç
  var best=null, bd=14; for(i=0;i<MP.chips.length;i++){ var c=MP.chips[i], d=Math.hypot(c.x-x,c.y-y); if(d<bd){ bd=d; best=c; } } if(best){ route(best.q); return true; }
  return false; }
G.onBoot.push(function(){ uiTaps.unshift(mapTap); });
G.haritaDbg=MP;
})();
