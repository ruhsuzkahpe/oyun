// rulet.js — Arka Oda: tam ekran Avrupa ruleti (gerçek masa düzeni, fiş koyma, dönen çark + top, geçmiş, geri al / tekrarla).
// interiors.js'teki startRoulette() bu dosya yüklüyse G.ysRulet()'e devreder. Ortak motor: __interiors.X (openOV, pay, gain, rs, kumResult, label).
(function(){ var G=window; var IN=G.__interiors; if(!IN||!IN.X) return; var I=IN.X, PI=Math.PI, TAU=PI*2;
var WHEEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var REDS={1:1,3:1,5:1,7:1,9:1,12:1,14:1,16:1,18:1,19:1,21:1,23:1,25:1,27:1,30:1,32:1,34:1,36:1};
function isRed(n){ return !!REDS[n]; }
var C={felt:'#0e5a35',felt2:'#0a4429',line:'rgba(240,232,200,.85)',gold:'#d9b24a',gold2:'#8a6a1e',red:'#b3121f',red2:'#7a0c15',blk:'#17171b',blk2:'#050507',grn:'#0b8a44',wood:'#6b3d1e',wood2:'#3e2210',ink:'#0b0b0f'};
var CHIPS=[{v:10,c:'#e8e8ee',s:'#3a6ad8'},{v:25,c:'#2f9a52',s:'#f2f2f2'},{v:100,c:'#1b1b22',s:'#d9b24a'},{v:500,c:'#7a2bb8',s:'#f2d24a'},{v:1000,c:'#d8a21b',s:'#7a1010'}];
function chipOf(v){ var c=CHIPS[0]; CHIPS.forEach(function(q){ if(v>=q.v) c=q; }); return c; }
function kf(v){ return v>=1000?(v/1000).toFixed(v%1000?1:0)+'K':String(v); }
function fm(n){ return G.fmtMoney?fmtMoney(n):'₺'+n; }
/* ---- bahis tanımları: anahtar → [ödeme çarpanı (stake dahil), kazanır mı] ---- */
var BETS={}; for(var n=0;n<=36;n++) (function(n){ BETS['n'+n]=[36,function(r){ return r===n; }]; })(n);
[1,2,3].forEach(function(k){ BETS['c'+k]=[3,function(r){ return r>0&&(r-k)%3===0; }]; BETS['d'+k]=[3,function(r){ return r>=(k-1)*12+1&&r<=k*12; }]; });
BETS.lo=[2,function(r){ return r>=1&&r<=18; }]; BETS.hi=[2,function(r){ return r>=19; }]; BETS.even=[2,function(r){ return r>0&&r%2===0; }]; BETS.odd=[2,function(r){ return r%2===1; }];
BETS.red=[2,function(r){ return r>0&&isRed(r); }]; BETS.black=[2,function(r){ return r>0&&!isRed(r); }];
/* ---- statik çark görseli (bir kez çizilir, sonra döndürülür) ---- */
var WC=null, WCR=0;
function wheelArt(R){ R=Math.round(R); if(WC&&WCR===R) return WC; var D=R*2+8, c=document.createElement('canvas'); c.width=c.height=D; var g=c.getContext('2d'), o=D/2, seg=TAU/37, i;
  var gr=g.createRadialGradient(o,o,R*0.7,o,o,R+4); gr.addColorStop(0,C.wood); gr.addColorStop(0.6,'#8a5228'); gr.addColorStop(1,C.wood2); g.fillStyle=gr; g.beginPath(); g.arc(o,o,R+4,0,TAU); g.fill(); /* ahşap dış çember */
  g.strokeStyle=C.gold; g.lineWidth=2; g.beginPath(); g.arc(o,o,R*0.9,0,TAU); g.stroke(); g.strokeStyle='rgba(0,0,0,.45)'; g.lineWidth=1; g.beginPath(); g.arc(o,o,R*0.9+2,0,TAU); g.stroke();
  var r0=R*0.6, r1=R*0.88; /* cepler */
  for(i=0;i<37;i++){ var n2=WHEEL[i], a0=-PI/2+(i-0.5)*seg, a1=a0+seg; g.fillStyle=n2===0?C.grn:isRed(n2)?C.red:C.blk; g.beginPath(); g.arc(o,o,r1,a0,a1); g.arc(o,o,r0,a1,a0,true); g.closePath(); g.fill();
    g.strokeStyle=C.gold; g.lineWidth=1; g.beginPath(); g.moveTo(o+Math.cos(a0)*r0,o+Math.sin(a0)*r0); g.lineTo(o+Math.cos(a0)*r1,o+Math.sin(a0)*r1); g.stroke(); /* altın bölmeler */
    var ma=a0+seg/2; g.save(); g.translate(o+Math.cos(ma)*(r1-R*0.085),o+Math.sin(ma)*(r1-R*0.085)); g.rotate(ma+PI/2); g.fillStyle='#fff'; g.font='bold '+Math.max(7,Math.round(R*0.085))+'px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(n2),0,0); g.restore();
    g.fillStyle='rgba(0,0,0,.28)'; g.beginPath(); g.arc(o,o,r0+R*0.08,a0,a1); g.arc(o,o,r0,a1,a0,true); g.closePath(); g.fill(); } /* cep dibi gölgesi (topun oturduğu halka) */
  g.strokeStyle=C.gold; g.lineWidth=2; g.beginPath(); g.arc(o,o,r0,0,TAU); g.stroke();
  var cg=g.createRadialGradient(o-R*0.12,o-R*0.12,R*0.05,o,o,r0); cg.addColorStop(0,'#a8703a'); cg.addColorStop(0.7,C.wood); cg.addColorStop(1,C.wood2); g.fillStyle=cg; g.beginPath(); g.arc(o,o,r0-1,0,TAU); g.fill(); /* koni */
  for(i=0;i<8;i++){ var a=i*TAU/8; g.strokeStyle='rgba(255,220,150,.12)'; g.beginPath(); g.moveTo(o,o); g.lineTo(o+Math.cos(a)*(r0-2),o+Math.sin(a)*(r0-2)); g.stroke(); }
  g.fillStyle=C.gold; for(i=0;i<4;i++){ var a2=i*PI/2; g.save(); g.translate(o,o); g.rotate(a2); g.fillRect(-R*0.025,-R*0.3,R*0.05,R*0.24); g.beginPath(); g.arc(0,-R*0.3,R*0.045,0,TAU); g.fill(); g.restore(); } /* altın haç kol */
  var tg=g.createRadialGradient(o-2,o-2,1,o,o,R*0.1); tg.addColorStop(0,'#fff3c0'); tg.addColorStop(1,C.gold2); g.fillStyle=tg; g.beginPath(); g.arc(o,o,R*0.1,0,TAU); g.fill();
  WC=c; WCR=R; return c; }
/* ---- çuha deseni ---- */
var FC=null, FW=0, FH=0;
function felt(w,h){ if(FC&&FW===w&&FH===h) return FC; var c=document.createElement('canvas'); c.width=w; c.height=h; var g=c.getContext('2d'); var gr=g.createRadialGradient(w*0.6,h*0.45,h*0.1,w*0.6,h*0.45,Math.max(w,h)*0.8); gr.addColorStop(0,'#13704a'); gr.addColorStop(1,'#062a19'); g.fillStyle=gr; g.fillRect(0,0,w,h);
  g.globalAlpha=0.05; g.fillStyle='#000'; for(var y=0;y<h;y+=4) for(var x=(y/4)%2*2;x<w;x+=4) g.fillRect(x,y,1,1); g.globalAlpha=1; FC=c; FW=w; FH=h; return c; }
function chipDraw(x,y,r,v,sel){ var q=chipOf(v), ctx=G.ctx; ctx.fillStyle='rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x+1,y+2,r,r*0.92,0,0,TAU); ctx.fill();
  ctx.fillStyle=q.c; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); ctx.fillStyle=q.s; for(var i=0;i<6;i++){ var a=i*TAU/6; ctx.beginPath(); ctx.arc(x,y,r,a-0.16,a+0.16); ctx.arc(x,y,r*0.72,a+0.16,a-0.16,true); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(x,y,r*0.62,0,TAU); ctx.stroke(); ctx.fillStyle=q.c; ctx.beginPath(); ctx.arc(x,y,r*0.6,0,TAU); ctx.fill();
  if(sel){ ctx.strokeStyle='#fff6c8'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,y,r+3,0,TAU); ctx.stroke(); }
  I.label(kf(v),x,y+0.5,Math.max(8,Math.round(r*0.62)),q.c==='#e8e8ee'||q.c==='#d8a21b'?'#111':'#fff','center'); }
function rrect(x,y,w,h,r){ var ctx=G.ctx; ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function btn(R,x,y,w,h,txt,col,fn,dis,big){ var ctx=G.ctx; R.O.btns.push({x:x,y:y,w:w,h:h,fn:fn,dis:dis,t:txt});
  ctx.fillStyle='rgba(0,0,0,.45)'; rrect(x,y+2,w,h,6); ctx.fill(); var gr=ctx.createLinearGradient(0,y,0,y+h); gr.addColorStop(0,dis?'#4a4d58':col[0]); gr.addColorStop(1,dis?'#33353d':col[1]); ctx.fillStyle=gr; rrect(x,y,w,h,6); ctx.fill();
  ctx.strokeStyle=dis?'rgba(255,255,255,.1)':'rgba(255,240,200,.45)'; ctx.lineWidth=1; rrect(x+0.5,y+0.5,w-1,h-1,6); ctx.stroke(); I.label(txt,x+w/2,y+h/2+0.5,big?15:12,dis?'#9a9caa':(col[2]||'#fff'),'center'); }

G.ysRulet=function(){ var R={chip:25,bets:{},last:null,undo:[],ph:'bet',wa:0,ba:0,br:1,t:0,res:null,hist:(IN.IS.rHist||[]).slice(0,10),msg:'Bahislerinizi yapın.',win:0,pulse:0,O:null};
  function total(){ var s=0; for(var k in R.bets) s+=R.bets[k]; return s; }
  function place(k){ if(R.ph==='res'){ R.ph='bet'; R.res=null; R.msg='Bahislerinizi yapın.'; } if(R.ph!=='bet') return; if(total()+R.chip>20000){ R.msg='Masa limiti ₺20.000.'; return; } if(!I.pay(R.chip)){ R.msg='Bu fiş için paran yetmiyor.'; return; } R.bets[k]=(R.bets[k]||0)+R.chip; R.undo.push([k,R.chip]); I.rs('chip'); }
  function undo(){ if(R.ph!=='bet'||!R.undo.length) return; var u=R.undo.pop(); R.bets[u[0]]-=u[1]; if(R.bets[u[0]]<=0) delete R.bets[u[0]]; I.gain(u[1]); I.rs('chip'); }
  function clear(){ if(R.ph!=='bet') return; I.gain(total()); R.bets={}; R.undo=[]; }
  function repeat(){ if(R.ph==='res'){ R.ph='bet'; R.res=null; } if(R.ph!=='bet'||!R.last) return; var need=0; for(var k in R.last) need+=R.last[k]; if(need>G.money){ R.msg='Tekrar için '+fm(need)+' lazım.'; return; } for(var k2 in R.last){ I.pay(R.last[k2]); R.bets[k2]=(R.bets[k2]||0)+R.last[k2]; R.undo.push([k2,R.last[k2]]); } I.rs('chip'); }
  function spin(){ if(R.ph!=='bet'||total()<=0) return; R.ph='spin'; R.t=0; R.res=Math.floor(Math.random()*37); R.idx=WHEEL.indexOf(R.res); R.w0=R.wa; R.b0=R.ba; R.msg='Sinan: "Bahisler kapandı."'; R.last=JSON.parse(JSON.stringify(R.bets)); R.undo=[];
    R.wf=R.w0+TAU*(2+Math.random()); R.bf=R.wf+(R.idx*TAU/37); while(R.bf>R.b0-TAU*5) R.bf-=TAU; }
  function settle(){ var n=R.res, win=0, stake=total(); for(var k in R.bets){ var B=BETS[k]; if(B&&B[1](n)) win+=R.bets[k]*B[0]; } I.gain(win); var net=win-stake; R.win=win; R.net=net;
    R.msg=(net>0?'Kazandın! +'+fm(net):net<0?'Kaybettin −'+fm(-net):'Başa baş'); I.rs(net>0?'win':'lose'); try{ I.kumResult(net); }catch(e){}
    R.hist.unshift(n); R.hist.length=Math.min(R.hist.length,10); IN.IS.rHist=R.hist.slice(); try{ I.isave(); }catch(e){} R.won={}; for(var k3 in R.bets){ var B3=BETS[k3]; if(B3&&B3[1](n)) R.won[k3]=1; } R.shown=R.bets; R.bets={}; }
  var ease=function(u){ return 1-Math.pow(1-u,3); };
  I.openOV(R.O={close:function(){ if(R.ph==='bet') I.gain(total()); I.closeOV(); },
    upd:function(dt){ R.pulse+=dt; if(R.ph==='spin'){ R.t+=dt; var u=Math.min(1,R.t/5.6), e=ease(u), eb=1-Math.pow(1-u,2.2); R.wa=R.w0+(R.wf-R.w0)*e; R.ba=R.b0+(R.bf-R.b0)*eb;
        R.br=u<0.62?1:(u<0.8?1-(u-0.62)/0.18*0.19:0.81+Math.max(0,Math.sin((u-0.8)*40)*0.05*(1-u)*5)); if(Math.floor(R.t*14)!==Math.floor((R.t-dt)*14)&&u>0.55&&u<0.97) I.rs('tick');
        if(u>=1){ R.ph='res'; R.ba=R.wf+(R.idx*TAU/37); R.br=0.81; settle(); } } else if(R.ph==='bet'){ R.wa+=dt*0.25; R.ba=R.wa+(R.idx!==undefined?R.idx*TAU/37:0); } },
    draw:function(){ var ctx=G.ctx, W=G.W, H=G.H, iL=G.insL||0, iR=G.insR||0, iT=G.insT||0, iB=G.insB||0, port=H>W;
      ctx.drawImage(felt(Math.ceil(W),Math.ceil(H)),0,0); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(0,0,W,40+iT);
      I.label('RULET',14+iL,20+iT,18,C.gold,'left'); if(W>=560) I.label('Krupiye Sinan · Avrupa ruleti (tek sıfır)',92+iL,21+iT,11,'#cfe8d6','left','');
      I.label(fm(Math.floor(G.money)),W-58-iR,20+iT,15,'#7cf09a','right'); btn(R,W-46-iR,7+iT,36,26,'✕',['#5a2a2a','#3a1616'],R.O.close,false);
      /* yerleşim */ var top=48+iT, bot=H-((port||W<700)?102:58)-iB, wheelD, wx, wy, tx, ty, tw, th;
      if(!port){ wheelD=Math.min(bot-top-6,W*0.34); wx=12+iL+wheelD/2; wy=top+(bot-top)/2; tx=wx+wheelD/2+14; tw=W-iR-12-tx; th=Math.min(bot-top-30,tw*0.42); ty=top+((bot-top-30)-th)/2; }
      else { wheelD=Math.min(W*0.62,(bot-top)*0.42); wx=W/2; wy=top+wheelD/2+4; tx=10+iL; tw=W-iL-iR-20; ty=wy+wheelD/2+40; th=Math.min(bot-ty-6,tw*0.5); }
      /* çark */ var Rw=wheelD/2-4; ctx.save(); ctx.translate(wx,wy); ctx.fillStyle='rgba(0,0,0,.45)'; ctx.beginPath(); ctx.arc(3,5,Rw+5,0,TAU); ctx.fill(); ctx.rotate(R.wa); var art=wheelArt(Rw); ctx.drawImage(art,-art.width/2,-art.height/2); ctx.restore();
      var bra=Rw*0.94*R.br-(R.br<1?Rw*0.04:0), bx=wx+Math.cos(R.ba-PI/2)*bra, by=wy+Math.sin(R.ba-PI/2)*bra; if(R.ph!=='bet'||R.res!==null){ ctx.fillStyle='rgba(0,0,0,.4)'; ctx.beginPath(); ctx.arc(bx+1,by+2,Math.max(3,Rw*0.04),0,TAU); ctx.fill(); var bg=ctx.createRadialGradient(bx-1,by-1,0.5,bx,by,Math.max(3,Rw*0.045)); bg.addColorStop(0,'#fff'); bg.addColorStop(1,'#bfc4cc'); ctx.fillStyle=bg; ctx.beginPath(); ctx.arc(bx,by,Math.max(3,Rw*0.045),0,TAU); ctx.fill(); }
      if(R.ph==='res'){ var rn=R.res, rc=rn===0?C.grn:isRed(rn)?C.red:C.blk; ctx.fillStyle='rgba(0,0,0,.6)'; rrect(wx-34,wy-20,68,40,8); ctx.fill(); ctx.fillStyle=rc; rrect(wx-30,wy-16,60,32,6); ctx.fill(); I.label(String(rn),wx,wy+1,22,'#fff','center'); }
      /* geçmiş */ var hy=port?ty-28:ty+th+12, hx=tx; I.label('SON:',hx,hy+9,10,'#cfe8d6','left',''); R.hist.slice(0,10).forEach(function(n,i){ var cx=hx+34+i*20; ctx.fillStyle=n===0?C.grn:isRed(n)?C.red:C.blk; ctx.beginPath(); ctx.arc(cx,hy+9,8,0,TAU); ctx.fill(); if(i===0){ ctx.strokeStyle=C.gold; ctx.lineWidth=1.5; ctx.stroke(); } I.label(String(n),cx,hy+9.5,9,'#fff','center'); });
      /* masa: 0 | 12x3 sayı | 2:1 ; düzineler ; dış bahisler */ var cw=tw/14, ch=th/5, x0=tx, y0=ty, pul=0.5+0.5*Math.sin(R.pulse*6), shown=R.ph==='res'?R.shown:R.bets;
      function cell(k,x,y,w,h,fill,txt,tcol,rot){ ctx.fillStyle=fill; ctx.fillRect(x,y,w,h); ctx.strokeStyle=C.line; ctx.lineWidth=1; ctx.strokeRect(Math.round(x)+0.5,Math.round(y)+0.5,Math.round(w)-1,Math.round(h)-1);
        if(R.ph==='res'&&((k==='n'+R.res)||(R.won&&R.won[k]))){ ctx.strokeStyle='rgba(255,226,120,'+(0.5+pul*0.5)+')'; ctx.lineWidth=3; ctx.strokeRect(x+2,y+2,w-4,h-4); }
        if(txt){ if(rot){ ctx.save(); ctx.translate(x+w/2,y+h/2); ctx.rotate(-PI/2); I.label(txt,0,0,Math.min(13,h*0.36),tcol||'#fff','center'); ctx.restore(); } else I.label(txt,x+w/2,y+h/2+0.5,Math.max(9,Math.min(14,Math.min(w,h)*0.42)),tcol||'#fff','center'); }
        if(shown&&shown[k]) chipDraw(x+w/2+(txt&&w>h*1.6?w*0.28:0),y+h/2,Math.max(7,Math.min(w,h)*0.3),shown[k]);
        R.O.btns.push({x:x,y:y,w:w,h:h,fn:function(){ place(k); },dis:false,t:k}); }
      ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(x0-3,y0-3,tw+6,th+6); ctx.strokeStyle=C.gold; ctx.lineWidth=2; ctx.strokeRect(x0-3,y0-3,tw+6,th+6);
      cell('n0',x0,y0,cw,ch*3,C.grn,'0','#fff');
      for(var col=0;col<12;col++) for(var row=0;row<3;row++){ var num=col*3+(3-row); cell('n'+num,x0+cw*(col+1),y0+ch*row,cw,ch,isRed(num)?C.red:C.blk,String(num),'#fff'); }
      for(var r2=0;r2<3;r2++) cell('c'+(3-r2),x0+cw*13,y0+ch*r2,cw,ch,'rgba(0,0,0,.18)','2:1','#f0e6c0');
      for(var d=0;d<3;d++) cell('d'+(d+1),x0+cw*(1+d*4),y0+ch*3,cw*4,ch,'rgba(0,0,0,.12)',(d+1)+'. 12','#f0e6c0');
      var OUT=[['lo','1-18'],['even','ÇİFT'],['red',''],['black',''],['odd','TEK'],['hi','19-36']];
      OUT.forEach(function(o,i){ var x=x0+cw*(1+i*2), y=y0+ch*4; cell(o[0],x,y,cw*2,ch,'rgba(0,0,0,.12)',o[1],'#f0e6c0'); if(o[0]==='red'||o[0]==='black'){ var mx=x+cw, my=y+ch/2, s=Math.min(cw*0.7,ch*0.38); ctx.fillStyle=o[0]==='red'?C.red:C.blk; ctx.beginPath(); ctx.moveTo(mx,my-s); ctx.lineTo(mx+s*1.4,my); ctx.lineTo(mx,my+s); ctx.lineTo(mx-s*1.4,my); ctx.closePath(); ctx.fill(); ctx.strokeStyle='#f0e6c0'; ctx.lineWidth=1; ctx.stroke(); if(shown&&shown[o[0]]) chipDraw(mx,my,Math.max(7,Math.min(cw,ch)*0.3),shown[o[0]]); } });
      /* alt çubuk: fişler + eylemler (dar/dikey ekranda iki satır) */ var two=port||W<700, by2=H-(two?94:50)-iB; ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(0,by2-6,W,H-by2+6);
      var cr=Math.min(17,(Math.min(W,520)*0.42)/CHIPS.length/2.4); CHIPS.forEach(function(q,i){ var cx=14+iL+cr+i*(cr*2+8), cy=by2+19; chipDraw(cx,cy,cr,q.v,q.v===R.chip); R.O.btns.push({x:cx-cr,y:cy-cr,w:cr*2,h:cr*2,fn:function(){ R.chip=q.v; I.rs('chip'); },dis:false,t:'chip'}); });
      var tot=R.ph==='res'?0:total(), ax2=14+iL+CHIPS.length*(cr*2+8)+8; I.label('Masada: '+fm(tot),ax2,by2+12,12,C.gold,'left'); I.label(R.msg,ax2,by2+30,11,R.ph==='res'?(R.net>0?'#7cf09a':'#ffb0a8'):'#e8f4ea','left','');
      if(R.ph==='res') I.label('Yeni bahis: masaya dokun · Tekrarla: aynı bahisler',tx,hy+(port?-12:26),10,'#cfe8d6','left','');
      var row=two?by2+44:by2+2, bxr=W-iR-12, bh=34, spinW=two?Math.min(120,(W-iL-iR-24)*0.3):110, bw=two?((W-iL-iR-24)-spinW-18)/3:Math.min(84,(W-iR-ax2-200)/3);
      btn(R,bxr-spinW,row,spinW,bh,R.ph==='spin'?'Dönüyor…':'ÇEVİR',['#f2cf5b','#b8901e','#2a1a00'],spin,R.ph!=='bet'||total()<=0,true);
      if(bw>=54){ btn(R,bxr-spinW-6-bw,row,bw,bh,'Tekrarla',['#2e6a8a','#1a4258'],repeat,R.ph==='spin'||!R.last); btn(R,bxr-spinW-12-bw*2,row,bw,bh,'Temizle',['#5a4a3a','#3a2e22'],clear,R.ph!=='bet'||total()<=0); btn(R,bxr-spinW-18-bw*3,row,bw,bh,'Geri al',['#4a4a5a','#2e2e3a'],undo,R.ph!=='bet'||!R.undo.length); }
      if(R.ph==='res'&&R.net>0){ var fy=wy-Rw*0.2-Math.min(30,R.pulse*0)*1; I.label('+'+fm(R.net),wx,wy+Rw*0.62,18,'#7cf09a','center'); } } }); };
})();
