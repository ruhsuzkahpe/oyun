// hedef.js — intro biter bitmez ekranda net hedef kartı: görev adı + tek cümle hedef + mesafe (ui.png 'kart' paneli)
(function(){
var G=window, HK=null;
G.hedefKarti=function(o){ o=o||(G.storyHedef&&storyHedef()); if(!o) return; HK={o:o,t:0,kapan:false}; };
function sar(t,mw,font){ ctx.font=font; var w=String(t).split(' '),L=[],c=''; for(var i=0;i<w.length;i++){ var n=c?c+' '+w[i]:w[i]; if(ctx.measureText(n).width>mw&&c){ L.push(c); c=w[i]; } else c=n; } if(c) L.push(c); return L; }
function kutu(){ var w=Math.min(W-24,380), por=H>W, x=W/2-w/2, y=por?Math.max(64,(G.insT||0)+60):58; return {x:x,y:y,w:w}; }
if(G.uiTaps) uiTaps.unshift(function(x,y){ if(!HK||!HK.r) return false; var r=HK.r; if(x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h){ HK.kapan=true; return true; } return false; });
(G.hudHooks=G.hudHooks||[]).push(function(){ if(!HK||G.dlg||G.menuUI||G.civilOpen||(G.KRdbg&&KRdbg.PH&&KRdbg.PH.open)) return; var o=HK.o; HK.t+=1/60;
  var d=G.pl?Math.hypot(pl.x-o.x,pl.y-o.y):1e9; if(HK.t>14||d<90) HK.kapan=true; if(HK.kapan){ HK.a=(HK.a==null?1:HK.a)-0.06; if(HK.a<=0){ HK=null; return; } } else HK.a=Math.min(1,(HK.a||0)+0.08);
  var K=kutu(), FAM="'Pixelify Sans',system-ui,sans-serif", F1='700 15px '+FAM, F2='13px '+FAM, L=sar(o.hedef,K.w-40,F2).slice(0,2), h=30+20+L.length*17+24;
  ctx.save(); ctx.globalAlpha=HK.a;
  if(!(G.VARLIK&&VARLIK.nine(ctx,'ui','kart',K.x,K.y,K.w,h,26,14))){ ctx.restore(); return; }
  ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle='#8a5a2a'; ctx.font='700 11px '+FAM; ctx.fillText('YENİ GÖREV',K.x+20,K.y+20);
  ctx.fillStyle='#3a2414'; ctx.font=F1; ctx.fillText(o.baslik,K.x+20,K.y+38);
  ctx.font=F2; ctx.fillStyle='#4a3424'; for(var i=0;i<L.length;i++) ctx.fillText(L[i],K.x+20,K.y+58+i*17);
  var m=Math.round(d/(G.T||48)*10), yy=K.y+58+L.length*17+4; VARLIK.ciz(ctx,'telefon','d_konum',K.x+18,yy-8,16,16); ctx.fillStyle='#3a2414'; ctx.font='700 13px '+FAM; ctx.fillText(m>=1000?(m/1000).toFixed(1)+' km':m+' m',K.x+40,yy);
  ctx.textAlign='right'; ctx.fillStyle='#8a6a4a'; ctx.font='11px '+FAM; ctx.fillText('dokun: kapat',K.x+K.w-18,yy);
  ctx.restore(); HK.r={x:K.x,y:K.y,w:K.w,h:h}; });
})();
