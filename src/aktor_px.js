/* Yeditepe Sokakları — piksel modda hikâye/yan görev/görev karakterlerinin isim etiketleri, baş üstü işaretleri ve hedef oku.
   (Karakterlerin kendisi pix_render.js'te piksel yaya olarak çizilir.) Ekran uzayında, tam çözünürlükte çizilir. */
(function(){ var G=window; if(!G.PX) return; PX.labelHooks=PX.labelHooks||[];
var INK='#1b1424';
function font(n){ return n+'px '+(G.PXFONT||'monospace'); }
function chip(x,y,ch,col,fg){ var s=Math.max(2,Math.round((PX.K||3)*0.75)), w=7*s, h=8*s; x=Math.round(x-w/2); y=Math.round(y);
  ctx.fillStyle=INK; ctx.fillRect(x-s,y-s,w+2*s,h+2*s); ctx.fillStyle=col; ctx.fillRect(x,y,w,h); ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(x,y,w,s);
  ctx.fillStyle=INK; ctx.fillRect(x+w/2-s,y+h+s,2*s,s); // kuyruk
  ctx.font=font(Math.round(h*0.95)); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=fg||INK; ctx.fillText(ch,x+w/2,y+h/2+s*0.6); }
function label(x,y,t,col){ ctx.font=font(11); ctx.textAlign='center'; ctx.textBaseline='middle'; var w=Math.ceil(ctx.measureText(t).width)+8; x=Math.round(x); y=Math.round(y);
  ctx.fillStyle='rgba(27,20,36,.78)'; ctx.fillRect(x-w/2,y-7,w,14); ctx.fillStyle=col||'#fff'; ctx.fillText(t,x,y+0.5); }
function headY(c){ var p=w2s(c.x,c.y); return [p[0],p[1]-(PX.K||3)*21]; }
var BOB=function(o){ return Math.floor(((G.time||0)*3+(o||0)))%2*2; };
G.pxActorMarks=[]; // başka modüller: {o:actor, ch:'!', col:'#e74c3c'} ekleyebilir (kare başı temizlenir)
PX.labelHooks.push(function(){ if(G.__ride) return; var A=G.curM?curM():null, list=[], k, c;
  if(G.SC) for(k in SC){ c=SC[k]; if(!c||c.gone||c.inCar||c.noWorld) continue; var mk=null; if(!A&&G.storyGiver&&storyGiver()===k) mk=['!','#ffd23f']; list.push([c,mk]); }
  if(G.SQC&&G.SQ) for(k in SQC){ c=SQC[k]; if(!c||c.inCar||c.hidden) continue; var m2=null; if(!A&&!c.temp){ var Q=null; SQ.forEach(function(q){ if(q.giver===k) Q=q; }); if(Q&&sqAvail(Q)) m2=sqOpen(Q)?['?','#74b9ff']:['z','#8395a7']; else if(sqJobFor(k)) m2=['₺','#2ecc71']; } list.push([c,m2]); }
  if(G.pxExtraPeds) pxExtraPeds.forEach(function(p){ if(p&&!p.hidden&&p.name) list.push([p,p.mark||null]); });
  G.pxActorMarks.forEach(function(m){ if(m&&m.o) list.push([m.o,[m.ch||'!',m.col||'#e74c3c'],1]); });
  for(var i=0;i<list.length;i++){ c=list[i][0]; var d=dist(c.x,c.y,pl.x,pl.y), mk2=list[i][1]; if(!onScreen(c.x,c.y,60)) continue; var h=headY(c), b=BOB(c.hx||i);
    if(c.name&&(d<300||mk2)&&!list[i][2]) label(h[0],h[1]-4,c.name,c.tc||'#fff');
    if(mk2) chip(h[0],h[1]-(c.name&&!list[i][2]?32:22)-b,mk2[0],mk2[1]); }
  // görev hedefi: zıplayan ok + ad
  if(A&&A.tgt&&onScreen(A.tgt.x,A.tgt.y,40)){ var t=A.tgt, p=w2s(t.x,t.y), s=Math.max(2,Math.round((PX.K||3)*0.75)), by=p[1]-(t.state!==undefined||t.P?(PX.K||3)*24:(PX.K||3)*10)-s*8-BOB(0)*s/2;
    for(var r=0;r<5;r++){ ctx.fillStyle=INK; ctx.fillRect(Math.round(p[0]-(5-r)*s-s),Math.round(by+r*s-s),(5-r)*2*s+2*s,s*2); }
    for(r=0;r<5;r++){ ctx.fillStyle=r<2?'#ffe27a':'#ffd23f'; ctx.fillRect(Math.round(p[0]-(5-r)*s+s),Math.round(by+r*s),Math.max(s,(5-r)*2*s-2*s),s); }
    if(t.n) label(p[0],by-s*4,t.n,'#ffd23f'); }
});
})();

