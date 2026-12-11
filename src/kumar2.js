// kumar2.js — Arka Oda: tam ekran BLACKJACK (Krupiye Nur) ve SLOT ("Şanslı Martı" kabini). Rulet kalitesinde, yatay/dikey uyumlu.
// interiors.js'teki startBJ/startSlots bu dosya yüklüyse G.ysBJ/G.ysSlot'a devreder. Motor: __interiors.X (openOV, pay, gain, rs, kumResult, label).
(function(){ var G=window; var IN=G.__interiors; if(!IN||!IN.X) return; var I=IN.X, PI=Math.PI, TAU=PI*2;
function fm(n){ return G.fmtMoney?fmtMoney(n):'₺'+n; }
function rrect(x,y,w,h,r){ var c=G.ctx; c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function btn(O,x,y,w,h,txt,col,fn,dis,big){ var c=G.ctx; O.btns.push({x:x,y:y,w:w,h:h,fn:fn,dis:dis,t:txt});
  c.fillStyle='rgba(0,0,0,.45)'; rrect(x,y+3,w,h,7); c.fill(); var g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,dis?'#4a4d58':col[0]); g.addColorStop(1,dis?'#33353d':col[1]); c.fillStyle=g; rrect(x,y,w,h,7); c.fill();
  c.strokeStyle=dis?'rgba(255,255,255,.1)':'rgba(255,240,200,.5)'; c.lineWidth=1; rrect(x+0.5,y+0.5,w-1,h-1,7); c.stroke(); I.label(txt,x+w/2,y+h/2+0.5,big?16:12.5,dis?'#9a9caa':(col[2]||'#fff'),'center'); }
var FC=null, FW=0, FH=0, FCOL='';
function felt(w,h,a,b){ if(FC&&FW===w&&FH===h&&FCOL===a) return FC; var c=document.createElement('canvas'); c.width=w; c.height=h; var g=c.getContext('2d'), gr=g.createRadialGradient(w*0.5,h*0.42,h*0.1,w*0.5,h*0.42,Math.max(w,h)*0.75); gr.addColorStop(0,a); gr.addColorStop(1,b); g.fillStyle=gr; g.fillRect(0,0,w,h);
  g.globalAlpha=0.06; g.fillStyle='#000'; for(var y=0;y<h;y+=4) for(var x=(y/4)%2*2;x<w;x+=4) g.fillRect(x,y,1,1); g.globalAlpha=1; FC=c; FW=w; FH=h; FCOL=a; return c; }
var CHIPS=[{v:10,c:'#e8e8ee',s:'#3a6ad8'},{v:25,c:'#2f9a52',s:'#f2f2f2'},{v:100,c:'#1b1b22',s:'#d9b24a'},{v:500,c:'#7a2bb8',s:'#f2d24a'},{v:1000,c:'#d8a21b',s:'#7a1010'}];
function chip(x,y,r,v,sel){ var q=CHIPS[0]; CHIPS.forEach(function(k){ if(v>=k.v) q=k; }); var c=G.ctx; c.fillStyle='rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x+1,y+2,r,r*0.92,0,0,TAU); c.fill(); c.fillStyle=q.c; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.fillStyle=q.s;
  for(var i=0;i<6;i++){ var a=i*TAU/6; c.beginPath(); c.arc(x,y,r,a-0.16,a+0.16); c.arc(x,y,r*0.72,a+0.16,a-0.16,true); c.closePath(); c.fill(); } c.fillStyle=q.c; c.beginPath(); c.arc(x,y,r*0.6,0,TAU); c.fill(); if(sel){ c.strokeStyle='#fff6c8'; c.lineWidth=2; c.beginPath(); c.arc(x,y,r+3,0,TAU); c.stroke(); }
  I.label(v>=1000?(v/1000)+'K':String(v),x,y+0.5,Math.max(8,Math.round(r*0.62)),q.c==='#e8e8ee'||q.c==='#d8a21b'?'#111':'#fff','center'); }
// ---------------- KART ÇİZİMİ (piksel-temiz, büyük indeks, takım simgesi) ----------------
var SUIT=['♠','♥','♦','♣'], RN=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function card(x,y,w,h,cd,hidden,glow,flip){ var c=G.ctx; c.save(); var sx=flip===undefined?1:Math.abs(Math.cos(flip*PI)); c.translate(x+w/2,y); c.scale(Math.max(0.02,sx),1); c.translate(-w/2,0); var back=hidden||(flip!==undefined&&flip<0.5);
  c.fillStyle='rgba(0,0,0,.4)'; rrect(3,4,w,h,7); c.fill();
  if(back){ c.fillStyle='#8a1c2b'; rrect(0,0,w,h,7); c.fill(); c.strokeStyle='#f2e6c8'; c.lineWidth=2; rrect(3,3,w-6,h-6,5); c.stroke(); c.fillStyle='rgba(242,230,200,.25)'; for(var yy=8;yy<h-6;yy+=6) for(var xx=8+(yy/6%2)*3;xx<w-6;xx+=6) c.fillRect(xx,yy,2,2); c.fillStyle='#f2e6c8'; c.font='bold '+Math.round(w*0.32)+'px Georgia,serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('Y',w/2,h/2+1); }
  else { c.fillStyle='#fbf8ef'; rrect(0,0,w,h,7); c.fill(); c.strokeStyle=glow?'#ffd23f':'rgba(0,0,0,.25)'; c.lineWidth=glow?3:1; rrect(0.5,0.5,w-1,h-1,7); c.stroke(); var red=cd.s===1||cd.s===2, col=red?'#c8102e':'#14141c';
    c.fillStyle=col; c.textAlign='left'; c.textBaseline='top'; c.font='bold '+Math.round(w*0.3)+'px Georgia,serif'; c.fillText(RN[cd.r],w*0.1,h*0.06); c.font=Math.round(w*0.24)+'px system-ui,"Segoe UI Symbol",sans-serif'; c.fillText(SUIT[cd.s],w*0.1,h*0.06+w*0.32);
    c.textAlign='center'; c.textBaseline='middle'; if(cd.r>10){ c.fillStyle=red?'rgba(200,16,46,.12)':'rgba(20,20,28,.1)'; rrect(w*0.24,h*0.24,w*0.52,h*0.52,4); c.fill(); c.fillStyle=col; c.font='bold '+Math.round(w*0.36)+'px Georgia,serif'; c.fillText(RN[cd.r],w/2,h/2+1); }
    else { c.font=Math.round(w*(cd.r===1?0.62:0.46))+'px system-ui,"Segoe UI Symbol",sans-serif'; c.fillText(SUIT[cd.s],w/2,h*0.56); } }
  c.restore(); }
function newDeck(n){ var d=[]; for(var k=0;k<(n||4);k++) for(var s=0;s<4;s++) for(var r=1;r<=13;r++) d.push({r:r,s:s}); for(var i=d.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=d[i]; d[i]=d[j]; d[j]=t; } return d; }
function val(h){ var v=0,a=0; h.forEach(function(c){ v+=c.r>=10?10:c.r===1?11:c.r; if(c.r===1) a++; }); while(v>21&&a>0){ v-=10; a--; } return v; }
function soft(h){ var v=0,a=0; h.forEach(function(c){ v+=c.r>=10?10:c.r===1?11:c.r; if(c.r===1) a++; }); while(v>21&&a>0){ v-=10; a--; } return a>0&&v<=21; }
var NUR=['"Kart dağıtmak benim işim, kazanmak senin şansın."','"Masada acele eden kaybeder, sakin ol."','"On altıda çekmek cesaret ister. Ya da cahillik."','"Krupiye hep 17\'de durur. Ben de öyle."','"Bu masada üç kişi zengin oldu. Biri bendim, şaka şaka."'];
// ================= BLACKJACK =================
G.ysBJ=function(){ var B={ph:'bet',bet:0,chip:25,last:50,deck:newDeck(4),p:[],d:[],anim:[],msg:'Fiş seç, masaya bahis koy.',net:0,t:0,nur:NUR[Math.floor(Math.random()*NUR.length)],stats:{w:0,l:0},dbl:false,O:null};
  function dealTo(h,hidden){ if(B.deck.length<20) B.deck=newDeck(4); var c=B.deck.pop(); c.hid=!!hidden; c.ft=0; h.push(c); I.rs('card'); }
  function addBet(v){ if(B.ph==='done'){ reset(); } if(B.ph!=='bet') return; if(B.bet+v>5000){ B.msg='Masa limiti ₺5.000.'; return; } if(!I.pay(v)){ B.msg='Bu fiş için paran yetmiyor.'; return; } B.bet+=v; I.rs('chip'); }
  function clearBet(){ if(B.ph!=='bet') return; I.gain(B.bet); B.bet=0; }
  function reset(){ B.ph='bet'; B.p=[]; B.d=[]; B.net=0; B.dbl=false; B.msg='Fiş seç, masaya bahis koy.'; B.bet=0; }
  function deal(){ if(B.ph==='done'){ var lb=B.last; reset(); if(!I.pay(lb)){ B.msg='Aynı bahis için paran yok.'; return; } B.bet=lb; }
    if(B.ph!=='bet'||B.bet<=0){ B.msg='Önce bahis koy.'; return; } B.last=B.bet; B.ph='deal'; B.q=[[B.p,0],[B.d,0],[B.p,0],[B.d,1]]; B.qt=0; B.msg='Kartlar dağıtılıyor...'; }
  function hit(){ if(B.ph!=='play') return; dealTo(B.p); var v=val(B.p); if(v>21){ B.ph='dealer'; B.dt=0.6; } else if(v===21){ stand(); } }
  function stand(){ if(B.ph!=='play') return; B.ph='dealer'; B.dt=0.5; B.d.forEach(function(c){ if(c.hid){ c.hid=false; c.ft=0; I.rs('card'); } }); }
  function dbl(){ if(B.ph!=='play'||B.p.length!==2) return; if(!I.pay(B.bet)){ B.msg='İkiye katlamak için paran yok.'; return; } B.bet*=2; B.dbl=true; dealTo(B.p); B.ph='dealer'; B.dt=0.7; B.d.forEach(function(c){ c.hid=false; c.ft=0; }); }
  function settle(){ var pv=val(B.p), dv=val(B.d), pbj=pv===21&&B.p.length===2, dbj=dv===21&&B.d.length===2, ret=0;
    if(pv>21){ B.msg='Battın ('+pv+').'; } else if(pbj&&!dbj){ ret=Math.round(B.bet*2.5); B.msg='BLACKJACK! 3:2 ödeme.'; } else if(dbj&&!pbj){ B.msg='Krupiyede blackjack.'; }
    else if(dv>21){ ret=B.bet*2; B.msg='Krupiye battı ('+dv+')! Kazandın.'; } else if(pv>dv){ ret=B.bet*2; B.msg='Kazandın! '+pv+' – '+dv; } else if(pv===dv){ ret=B.bet; B.msg='Berabere ('+pv+'). Bahis iade.'; } else B.msg='Kaybettin. '+pv+' – '+dv;
    I.gain(ret); B.net=ret-B.bet; if(B.net>0) B.stats.w++; else if(B.net<0) B.stats.l++; I.rs(B.net>0?'win':B.net<0?'lose':'chip'); B.ph='done'; B.dt=0; try{ I.kumResult(B.net); }catch(e){}
    if(pbj&&!dbj&&B.bet>=500&&G.epicMoment) epicMoment('BLACKJACK!','₺'+B.bet+' bahisle 21','#ffd23f');
    B.nur=B.net>0?'"Şansın açık bu gece. Ama şans da yorulur."':B.net<0?NUR[Math.floor(Math.random()*NUR.length)]:'"Ne sen kazandın ne ben. Çay söyleyelim."'; }
  I.openOV(B.O={close:function(){ if(B.ph==='bet'&&B.bet) I.gain(B.bet); else if(B.ph==='play'||B.ph==='deal'||B.ph==='dealer'){ /* oyundan kaçış: bahis masada kalır */ } I.closeOV(); },
    upd:function(dt){ B.t+=dt; B.p.concat(B.d).forEach(function(c){ c.ft=Math.min(1,(c.ft||0)+dt*3.2); });
      if(B.ph==='deal'){ B.qt-=dt; if(B.qt<=0&&B.q.length){ var q=B.q.shift(); dealTo(q[0],q[1]); B.qt=0.32; } if(!B.q.length&&B.qt<=0){ B.ph='play'; B.msg='Kart mı, dur mu?'; if(val(B.p)===21) stand(); } }
      else if(B.ph==='dealer'){ B.dt-=dt; if(B.dt<=0){ if(val(B.p)<=21&&(val(B.d)<17)){ dealTo(B.d); B.dt=0.55; } else settle(); } } },
    draw:function(){ var c=G.ctx, W=G.W, H=G.H, iL=G.insL||0, iR=G.insR||0, iT=G.insT||0, iB=G.insB||0, por=H>W, O=B.O;
      c.drawImage(felt(Math.ceil(W),Math.ceil(H),'#11603a','#062a18'),0,0);
      // masa yayı + yazılar
      var cx=W/2, ay=por?H*0.5:H*0.52, ar=Math.min(W*0.46,H*(por?0.42:0.62)); c.strokeStyle='rgba(240,232,200,.5)'; c.lineWidth=2; c.beginPath(); c.arc(cx,ay-ar*0.55,ar,0.18*PI,0.82*PI); c.stroke();
      if(por||H>520){ c.fillStyle='rgba(240,232,200,.55)'; c.font='bold '+Math.round(Math.min(15,W*0.03))+'px Georgia,serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('BLACKJACK 3:2 ÖDER',cx,ay+ar*0.18); c.font=Math.round(Math.min(11,W*0.022))+'px Georgia,serif'; c.fillText('Krupiye 17\'de durur · Sigorta yok · İkiye katla: ilk iki kartta',cx,ay+ar*0.18+16); }
      // üst bar
      c.fillStyle='rgba(0,0,0,.4)'; c.fillRect(0,0,W,40+iT); I.label('BLACKJACK',14+iL,20+iT,18,'#d9b24a','left'); if(W>=560) I.label('Krupiye Nur · Arka Oda',128+iL,21+iT,11,'#cfe8d6','left','');
      I.label(fm(Math.floor(G.money)),W-58-iR,20+iT,15,'#7cf09a','right'); btn(O,W-46-iR,7+iT,36,26,'✕',['#5a2a2a','#3a1616'],O.close,false);
      // krupiye
      var cw=Math.round(Math.min(por?W*0.17:H*0.15,78)), ch=Math.round(cw*1.4), dy=46+iT+(por?28:8);
      nurDraw(c,cx-(por?0:cw*3.4),dy+(por?0:ch*0.2),Math.min(cw*0.9,52),por);
      var hx=function(n,i){ var sp=Math.min(cw*0.72,(W-40)/Math.max(n,1)); return cx-((n-1)*sp)/2-cw/2+i*sp; };
      B.d.forEach(function(cd,i){ card(hx(B.d.length,i),dy+(por?60:0),cw,ch,cd,cd.hid,false,cd.ft<1?cd.ft:undefined); });
      if(B.d.length){ var dvv=B.d.some(function(x){ return x.hid; })?'?':val(B.d); pill(c,cx,dy+(por?60:0)+ch+12,'Krupiye: '+dvv,dvv>21?'#c0392b':'#14141c'); }
      var py=por?H*0.52:dy+ch+28; B.p.forEach(function(cd,i){ card(hx(B.p.length,i),py,cw,ch,cd,false,B.ph==='done'&&B.net>0,cd.ft<1?cd.ft:undefined); });
      if(B.p.length){ var pv=val(B.p); pill(c,cx,py+ch+12,'Sen: '+(soft(B.p)&&pv<21?(pv-10)+'/'+pv:pv),pv>21?'#c0392b':pv===21?'#b7950b':'#14141c'); }
      // bahis alanı
      var by=por?py+ch+42:py-34, bxx=por?cx:cx+Math.min(W*0.32,cw*4.2); c.strokeStyle='rgba(240,232,200,.6)'; c.lineWidth=2; c.beginPath(); c.arc(bxx,por?by+18:by+ch*0.9,24,0,TAU); c.stroke(); if(B.bet){ var st=Math.min(5,Math.ceil(B.bet/100)); for(var k=0;k<st;k++) chip(bxx,(por?by+18:by+ch*0.9)-k*3,18,B.bet>=1000?1000:B.bet>=500?500:B.bet>=100?100:B.bet>=25?25:10,false); I.label(fm(B.bet),bxx,(por?by+18:by+ch*0.9)+34,12,'#fff6c8','center'); }
      // mesaj + Nur
      var my=por?H-iB-150:H-iB-96; c.fillStyle='rgba(0,0,0,.45)'; rrect(cx-Math.min(W*0.42,280),my,Math.min(W*0.84,560),40,10); c.fill(); I.label(B.msg,cx,my+14,14,B.ph==='done'?(B.net>0?'#7CFC7C':B.net<0?'#ff8a8a':'#fff'):'#fff','center'); I.label(B.nur,cx,my+31,10.5,'#cfe8d6','center','');
      // alt bar
      var bh=por?96:50, yb=H-iB-bh; c.fillStyle='rgba(0,0,0,.5)'; c.fillRect(0,yb,W,bh+iB);
      var row1=yb+(por?8:8), cr=Math.min(17,(Math.min(W,520)*0.42)/CHIPS.length/2.4);
      if(B.ph==='bet'||B.ph==='done'){ CHIPS.forEach(function(q,i){ var x=14+iL+cr+i*(cr*2+8), y=row1+cr+2; chip(x,y,cr,q.v,q.v===B.chip); O.btns.push({x:x-cr,y:y-cr,w:cr*2,h:cr*2,fn:function(){ B.chip=q.v; addBet(q.v); }}); });
        var bx=por?14+iL:14+iL+CHIPS.length*(cr*2+8)+10, by2=por?row1+cr*2+12:row1; var bw=por?(W-28-iL-iR-16)/3:88;
        btn(O,bx,by2,bw,34,'Temizle',['#555b6e','#3a3f4d'],clearBet,B.ph!=='bet'||!B.bet); btn(O,bx+bw+8,by2,bw,34,B.ph==='done'?'Aynı bahis':'Dağıt',['#e2b13c','#9a7414','#1b1407'],deal,B.ph==='bet'&&!B.bet,true);
        if(!por) I.label('Fişe dokun: masaya ekle',bx+2*bw+30,row1+17,11,'#cfe8d6','left','');
        else btn(O,bx+2*(bw+8),by2,bw,34,'Yeni el',['#2f6db5','#1d4478'],reset,B.ph!=='done'); }
      else if(B.ph==='play'){ var n=3, bw2=por?(W-28-iL-iR-16)/3:Math.min(150,(W-40)/3-10), x0=por?14+iL:cx-(bw2*3+16)/2; btn(O,x0,row1,bw2,por?44:34,'Kart çek',['#2f9a52','#1d6b37'],hit,false,true); btn(O,x0+bw2+8,row1,bw2,por?44:34,'Dur',['#c0392b','#7a1f16'],stand,false,true); btn(O,x0+2*(bw2+8),row1,bw2,por?44:34,'İkiye katla',['#7a2bb8','#4a1677'],dbl,B.p.length!==2||G.money<B.bet,true); }
      else I.label('Krupiye oynuyor...',cx,row1+17,13,'#cfe8d6','center');
      I.label('G '+B.stats.w+' · K '+B.stats.l,W-14-iR,yb-10,11,'#cfe8d6','right','');
    }});
  };
function pill(c,x,y,t,bg){ c.font='bold 12px system-ui,sans-serif'; var w=c.measureText(t).width+18; c.fillStyle=bg; rrect(x-w/2,y-10,w,20,10); c.fill(); c.strokeStyle='rgba(255,240,200,.5)'; c.lineWidth=1; rrect(x-w/2,y-10,w,20,10); c.stroke(); I.label(t,x,y,12,'#fff','center'); }
function nurDraw(c,x,y,s,por){ if(!G.drawFace||por) return; var sv=G.ctx; c.save(); try{ drawFace({n:'Nur',col:'#1b1b22',skin:'#f1c9a5',hair:'#2a1a10',style:'long',tc:'#ffd166',tie:'#c8102e'},x,y+s*0.5,s*0.5); }catch(e){} c.restore(); I.label('Krupiye Nur',x,y+s*1.18,10,'#ffd166','center',''); }

// ================= SLOT: "Şanslı Martı" =================
var SYM=[{n:'Simit',w:6,p:4,draw:function(c,x,y,s){ px(c,x,y,s,['..ooooo..','.oo...oo.','oo.....oo','o...a...o','oo.....oo','.oo...oo.','..ooooo..'],{o:'#c27b2c',a:'#7a4518'},'#e3a24f'); }},
 {n:'Çay',w:5,p:6,draw:function(c,x,y,s){ px(c,x,y,s,['..ggggg..','..grrrg..','..grrrg..','...grg...','..grrrg..','.ggggggg.','sssssssss'],{g:'#dfeffc',r:'#b5451b',s:'#c9a24a'}); }},
 {n:'Martı',w:4,p:10,draw:function(c,x,y,s){ px(c,x,y,s,['.........','ww.....ww','.www.www.','..wwyww..','...www...','....k....','.........'],{w:'#f4f4f4',y:'#ffb31a',k:'#2a2a2a'}); }},
 {n:'Nazar',w:3,p:20,draw:function(c,x,y,s){ px(c,x,y,s,['..bbbbb..','.bbwwwbb.','bbwlllwbb','bbwlklwbb','bbwlllwbb','.bbwwwbb.','..bbbbb..'],{b:'#1f5fd1',w:'#f4f4f4',l:'#7fc8ff',k:'#0b0b0f'}); }},
 {n:'Çan',w:2,p:40,draw:function(c,x,y,s){ px(c,x,y,s,['....y....','...yyy...','..yyyyy..','..yyyyy..','.yyyyyyy.','yyyyyyyyy','....o....'],{y:'#ffd23f',o:'#b8860b'}); }},
 {n:'7',w:1,p:100,draw:function(c,x,y,s){ px(c,x,y,s,['rrrrrrr..','rrrrrrr..','....rr...','...rr....','..rr.....','..rr.....','..rr.....'],{r:'#e8283c'}); }}];
function px(c,x,y,s,rows,pal,ring){ var u=s/9; if(ring){ } for(var j=0;j<rows.length;j++) for(var i=0;i<9;i++){ var k=rows[j][i]; if(k==='.'||!pal[k]) continue; c.fillStyle='#14101c'; c.fillRect(Math.round(x+i*u-1),Math.round(y+j*u+u-1),Math.ceil(u)+2,Math.ceil(u)+2); } for(j=0;j<rows.length;j++) for(i=0;i<9;i++){ var k2=rows[j][i]; if(k2==='.'||!pal[k2]) continue; c.fillStyle=pal[k2]; c.fillRect(Math.round(x+i*u),Math.round(y+j*u+u),Math.ceil(u),Math.ceil(u)); } }
var SW=0; SYM.forEach(function(s){ SW+=s.w; });
function roll(){ var r=Math.random()*SW; for(var i=0;i<SYM.length;i++){ r-=SYM[i].w; if(r<=0) return i; } return 0; }
G.ysSlot=function(){ var M={bet:25,reels:[[roll(),roll(),roll()],[roll(),roll(),roll()],[roll(),roll(),roll()]],off:[0,0,0],spd:[0,0,0],stopAt:[0,0,0],ph:'idle',t:0,msg:'Kolu çek ya da ÇEVİR\'e bas!',win:0,lever:0,lines:[],auto:0,jack:IN.IS.jack||5000,O:null};
  function spin(){ if(M.ph==='spin') return; if(!I.pay(M.bet)){ M.msg='Bu bahis için paran yetmiyor.'; M.auto=0; return; } M.jack+=Math.round(M.bet*0.1); IN.IS.jack=M.jack; M.ph='spin'; M.t=0; M.lever=1; M.lines=[]; M.win=0; M.msg='Dönüyor...'; for(var i=0;i<3;i++){ M.spd[i]=22+i*2; M.stopAt[i]=1.1+i*0.45; M.res=M.res||[]; M.res[i]=[roll(),roll(),roll()]; } I.rs('chip'); }
  function settle(){ var R=M.reels, win=0, L=[]; var LINES=[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]];
    LINES.forEach(function(ln,li){ var a=R[0][ln[0]], b=R[1][ln[1]], c=R[2][ln[2]]; if(a===b&&b===c){ win+=M.bet*SYM[a].p/(li===0?1:2); L.push(li); } else if(li===0&&((a===0&&b===0)||(b===0&&c===0))){ win+=Math.round(M.bet*1.5); L.push(li); } });
    var jp=R[0][1]===5&&R[1][1]===5&&R[2][1]===5; if(jp){ win+=M.jack; M.jack=5000; IN.IS.jack=M.jack; }
    win=Math.round(win); I.gain(win); M.win=win; M.lines=L; var net=win-M.bet; try{ I.kumResult(net); }catch(e){}
    M.msg=jp?'JACKPOT!!! +'+fm(win):win?'Kazandın: +'+fm(win):['Olmadı.','Bir daha?','Makine güldü sanki.','Yakındı!','Martı simidi kaptı.'][Math.floor(Math.random()*5)]; I.rs(win>M.bet?'win':win?'chip':'lose');
    if(jp&&G.epicMoment){ epicMoment('JACKPOT!','Üç yedi · Arka Oda sallandı','#ffd23f'); if(G.civilPost) civilPost('@arka_oda_sizinti','Biri az önce Şanslı Martı\'da JACKPOT vurdu! Makine üç dakika çaldı, kimse duramadı. 🎰',{likes:3300}); }
    M.ph='idle'; if(M.auto>0){ M.auto--; M.autoT=0.9; } }
  I.openOV(M.O={close:function(){ I.closeOV(); },
    upd:function(dt){ M.lever=Math.max(0,M.lever-dt*2.5); if(M.autoT>0){ M.autoT-=dt; if(M.autoT<=0&&M.auto>=0&&M.ph==='idle') spin(); }
      if(M.ph==='spin'){ M.t+=dt; var allStop=true; for(var i=0;i<3;i++){ if(M.t<M.stopAt[i]){ allStop=false; M.off[i]+=M.spd[i]*dt; if(M.off[i]>=1){ M.off[i]-=1; M.reels[i].unshift(roll()); M.reels[i].pop(); } } else if(M.spd[i]>0){ M.spd[i]=0; M.off[i]=0; M.reels[i]=M.res[i].slice(); I.rs('tick'); } } if(allStop&&M.t>M.stopAt[2]+0.15) settle(); } },
    draw:function(){ var c=G.ctx, W=G.W, H=G.H, iL=G.insL||0, iR=G.insR||0, iT=G.insT||0, iB=G.insB||0, por=H>W, O=M.O;
      c.drawImage(felt(Math.ceil(W),Math.ceil(H),'#3a1450','#0e0518'),0,0);
      for(var k=0;k<24;k++){ var on=(Math.floor(M.t*8+k+(G.time||0)*6))%3===0; c.fillStyle=on?'#ffd23f':'#5a3a12'; c.fillRect((k/24)*W+6,44+iT,6,6); c.fillRect((k/24)*W+6,H-iB-(por?110:62),6,6); }
      c.fillStyle='rgba(0,0,0,.4)'; c.fillRect(0,0,W,40+iT); I.label('ŞANSLI MARTI',14+iL,20+iT,18,'#ffd23f','left'); if(W>=560) I.label('3 makara · 5 çizgi · ilerleyen jackpot',150+iL,21+iT,11,'#e6ccff','left','');
      I.label(fm(Math.floor(G.money)),W-58-iR,20+iT,15,'#7cf09a','right'); btn(O,W-46-iR,7+iT,36,26,'✕',['#5a2a2a','#3a1616'],O.close,false);
      // kabin
      var cw=por?Math.min(W-40,360):Math.min(W*0.5,H*0.95), chh=cw*0.62, cx=por?W/2-cw/2:W/2-cw/2-30, cy=por?110+iT:58+iT;
      c.fillStyle='#14101c'; rrect(cx-8,cy-8,cw+16,chh+16,16); c.fill(); var g=c.createLinearGradient(0,cy,0,cy+chh); g.addColorStop(0,'#c0392b'); g.addColorStop(1,'#6b1010'); c.fillStyle=g; rrect(cx,cy,cw,chh,12); c.fill();
      c.fillStyle='#ffd23f'; rrect(cx+cw*0.2,cy-22,cw*0.6,30,8); c.fill(); c.fillStyle='#14101c'; c.font='bold '+Math.round(Math.min(15,cw*0.045))+'px system-ui'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('JACKPOT '+fm(M.jack),cx+cw/2,cy-7);
      var rw=(cw-48)/3, rh=chh-34, rx=cx+16, ry=cy+18, s=Math.min(rw*0.62,rh/3*0.78);
      for(var i=0;i<3;i++){ var x=rx+i*(rw+8); c.fillStyle='#fbf8ef'; rrect(x,ry,rw,rh,8); c.fill(); c.save(); rrect(x,ry,rw,rh,8); c.clip();
        var cell=rh/3, o=M.off[i]*cell; for(var j=-1;j<3;j++){ var si=j<0?roll():M.reels[i][j]; if(j<0&&M.ph!=='spin') continue; var yy=ry+j*cell+o; if(M.ph==='spin'&&M.spd[i]>0){ c.globalAlpha=0.75; } SYM[si===undefined?0:si].draw(c,x+rw/2-s/2,yy+cell/2-s*0.45-s/9,s); c.globalAlpha=1; }
        var sh=c.createLinearGradient(0,ry,0,ry+rh); sh.addColorStop(0,'rgba(0,0,0,.35)'); sh.addColorStop(0.25,'rgba(0,0,0,0)'); sh.addColorStop(0.75,'rgba(0,0,0,0)'); sh.addColorStop(1,'rgba(0,0,0,.35)'); c.fillStyle=sh; c.fillRect(x,ry,rw,rh); c.restore(); }
      var LN=[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]], LC=['#ffd23f','#7fc8ff','#7CFC7C','#ff7aa8','#c39bd3'];
      M.lines.forEach(function(li){ var ln=LN[li]; c.strokeStyle=LC[li]; c.lineWidth=4; c.globalAlpha=0.6+0.4*Math.sin((G.time||0)*10); c.beginPath(); for(var q=0;q<3;q++){ var px2=rx+q*(rw+8)+rw/2, py2=ry+(ln[q]+0.5)*(rh/3); if(q) c.lineTo(px2,py2); else c.moveTo(px2,py2); } c.stroke(); c.globalAlpha=1; });
      // kol
      var lx=cx+cw+18, ly=cy+chh*0.15, la=M.lever; if(!por){ c.fillStyle='#8a8a92'; c.fillRect(lx,ly+chh*0.1,10,chh*0.6); var kx=lx+5, ky=ly+(la*chh*0.55); c.strokeStyle='#c0c0c8'; c.lineWidth=5; c.beginPath(); c.moveTo(kx,ly+chh*0.4); c.lineTo(kx,ky); c.stroke(); c.fillStyle='#e8283c'; c.beginPath(); c.arc(kx,ky,13,0,TAU); c.fill(); c.fillStyle='rgba(255,255,255,.4)'; c.beginPath(); c.arc(kx-4,ky-4,4,0,TAU); c.fill();
      O.btns.push({x:lx-16,y:ly-16,w:44,h:chh*0.8,fn:spin}); }
      // mesaj
      var my=cy+chh+16; I.label(M.msg,cx+cw/2,my+10,15,M.win?'#7CFC7C':'#fff','center');
      if(por){ var ty0=my+34; SYM.forEach(function(sy,k2){ var col=k2%2, row=Math.floor(k2/2), xx=cx+col*(cw/2)+8, yy=ty0+row*30; sy.draw(c,xx,yy-8,18); I.label('×'+sy.p+(k2===5?' + JP':''),xx+26,yy+6,12,'#fff','left',''); }); }
      // ödeme tablosu (yan)
      if(!por){ var tx=lx+46, ty=cy; c.fillStyle='rgba(0,0,0,.4)'; rrect(tx,ty,Math.max(120,W-iR-tx-14),chh,10); c.fill(); I.label('ÖDEMELER (orta çizgi)',tx+10,ty+14,11,'#ffd23f','left',''); SYM.forEach(function(sy,k2){ var yy2=ty+30+k2*((chh-40)/SYM.length); sy.draw(c,tx+10,yy2-8,18); I.label('×3 = ×'+sy.p+(k2===5?' + JACKPOT':''),tx+34,yy2+6,11,'#fff','left',''); }); }
      // alt bar
      var bh=por?100:52, yb=H-iB-bh; c.fillStyle='rgba(0,0,0,.5)'; c.fillRect(0,yb,W,bh+iB); var BETS=[10,25,100,500], cr=16;
      BETS.forEach(function(v,k3){ var x=14+iL+cr+k3*(cr*2+8), y=yb+8+cr+2; chip(x,y,cr,v,v===M.bet); O.btns.push({x:x-cr,y:y-cr,w:cr*2,h:cr*2,fn:function(){ if(M.ph!=='spin') M.bet=v; }}); });
      var bx=por?14+iL:14+iL+BETS.length*(cr*2+8)+12, by=por?yb+50:yb+8, bw=por?(W-28-iL-iR-8)/2:120;
      btn(O,bx,by,bw,36,M.ph==='spin'?'Dönüyor...':'ÇEVİR ('+fm(M.bet)+')',['#e2b13c','#9a7414','#1b1407'],spin,M.ph==='spin',true);
      btn(O,bx+bw+8,by,bw,36,M.auto>0?'Oto: '+M.auto+' (durdur)':'Oto ×10',['#2f6db5','#1d4478'],function(){ if(M.auto>0){ M.auto=0; } else { M.auto=9; spin(); } },false);
    }});
  };
})();
