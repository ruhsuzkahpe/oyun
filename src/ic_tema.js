// ic_tema.js — mevcut iç mekânların (Kulüp Martı, Kahvehane Yıldız, Arka Oda) piksel temaları + yeni oyunlar (Poker) + pist dansçıları.
(function(){ var G=window; if(!G.ICP) return; var TH=ICP.TH, R=ICP.R, X=ICP.X, Y=ICP.Y, sh=ICP.sh;
// ---------- KULÜP MARTI ----------
TH.kulup={wall:'#1c1230',wall2:'#120a20',pat:'brick',floor:'#0e0a16',fpat:'tile',gloss:0.3,amb:'#8a7ab0',wains:14,
  walls:[{k:'neon',t:'KULÜP MARTI',x:480,y:14,col:'#ff3df0',s:2},{k:'poster',x:120,y:22,w:20,h:26,col:'#3a1a5a',col2:'#ff5fc8',t:'DJ'},{k:'poster',x:225,y:20,w:18,h:24,col:'#1a3a5a',col2:'#3dd6ff'},
    {k:'shelf',x:16,y:20,w:40,h:34,fill:'bottle'},{k:'neon',t:'BAR',x:115,y:8,col:'#3dd6ff',s:1},{k:'speakerw',x:300,y:18,w:12,h:18},{k:'speakerw',x:640,y:18,w:12,h:18},
    {k:'neon',t:'VIP',x:820,y:16,col:'#ffd23f',s:2},{k:'curtain',x:705,y:30,w:30,col:'#5a1030'},{k:'door',x:880,y:34,w:16,col:'#2a1a1a',t:'WC',tc:'#3dd6ff'},{k:'window',x:20,y:12,w:0,h:0}],
  lights:[{x:180,w:24,col:'#ff3df0'},{x:480,w:40,col:'#3dd6ff'},{x:780,w:24,col:'#ffd23f'}],
  dance:function(S){ return S.df; },
  items:[{k:'bar',x:70,y:130,w:36,d:330,h:16,top:'#2a1a3a',front:'#1a0e24',led:'#3dd6ff'},{k:'stool',x:124,y:170},{k:'stool',x:124,y:250},{k:'stool',x:124,y:330},{k:'stool',x:124,y:410},
    {k:'dj',x:390,y:18,w:180,d:64},{k:'speaker',x:330,y:18,w:48,d:58,h:38},{k:'speaker',x:582,y:18,w:48,d:58,h:38},
    {k:'glass',x:700,y:18,w:6,d:232,h:16},{k:'glass',x:700,y:244,w:90,d:6,h:16},{k:'glass',x:850,y:244,w:92,d:6,h:16},{k:'rope',x:790,y:244,w:60,d:6,cond:function(){ return !(G.__interiors&&false); }},
    {k:'sofa',x:880,y:40,w:44,d:170,col:'#5a1030'},{k:'sofa',x:730,y:28,w:140,d:30,col:'#5a1030'},{k:'table',x:820,y:130,w:60,d:40,top:'#1a1a22',front:'#101016',on:'bottle',ice:true,lamp:true},
    {k:'sofa',x:880,y:320,w:44,d:110,col:'#2a1a4a'},{k:'sofa',x:880,y:460,w:44,d:110,col:'#2a1a4a'},{k:'table',x:833,y:373,w:46,d:46,top:'#1a1a22',front:'#101016',on:'bottle',lamp:true},{k:'table',x:833,y:513,w:46,d:46,top:'#1a1a22',front:'#101016',on:'bottle',lamp:true},
    {k:'bar',x:200,y:572,w:120,d:28,h:14,top:'#2a2a30',front:'#1a1a22'},{k:'podium',x:205,y:226,w:60,d:40,col:'#ff3df0'},{k:'podium',x:690,y:226,w:60,d:40,col:'#3dd6ff'}],
  extra:function(S,L){ // podyum dansçıları (kostümlü, sahne şovu — imalı, 18+ mekânda)
    if(S._podDone) return; S._podDone=true; var I=G.__interiors.X; S.solids.push({x:205,y:226,w:60,h:40},{x:690,y:226,w:60,h:40}); /* podyumlar pistin iki yanında: mobilde HUD'un altında kalmasın */
    [[235,242,'#ff3df0','Dansçı Lara'],[720,242,'#3dd6ff','Dansçı Mira']].forEach(function(q){ var n=I.mkNpc({name:q[3],x:q[0],y:q[1],col:q[2],pants:'#111',male:false,style:'long',hair:q[2]==='#ff3df0'?'#1a0a12':'#e8d070',dance:2.2,da:Math.PI/2,staff:true,glowCol:q[2]}); n.podium=true; S.npcs.push(n); });
    S.acts.push({label:'Dansçıya bahşiş (₺50)',r:46,pri:3.5,at:function(){ var P=G.__interiors.INT.p; return Math.abs(P.x-720)+Math.abs(P.y-242)<Math.abs(P.x-235)+Math.abs(P.y-242)?{x:720,y:290}:{x:235,y:290}; },fn:function(){ var P=G.__interiors.INT.p, n=S.npcs.filter(function(q){ return q.podium; }).sort(function(a,b){ return Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y); })[0];
      if(!I.pay(50)){ toast('Paran yetmiyor.',2); return; } I.rs('chip'); I.npcSay(n,['Teşekkürler yakışıklı, sahne senin için!','Bir alkış da sen ver!','DJ, şu şarkıyı bir daha!'][Math.floor(Math.random()*3)],3); if(G.rep2) rep2('gece',1,'Kulüpte bahşiş bıraktın'); }});
    S.beat=0; },
  beams:function(c,S,T,cx,cy){ // dönen spot ışıkları
    c.globalCompositeOperation='lighter'; [[235,'rgba(255,90,230,.16)'],[720,'rgba(80,220,255,.16)']].forEach(function(q){ var u=X(q[0])-cx, yb=Y(226)-cy-30, yt=6-cy; c.fillStyle=q[1]; c.beginPath(); c.moveTo(u-3,yt); c.lineTo(u+3,yt); c.lineTo(u+16,yb+12); c.lineTo(u-16,yb+12); c.closePath(); c.fill(); }); /* podyum spotları */ for(var i=0;i<3;i++){ var u=X([200,480,760][i])-cx, a=Math.sin(T*0.9+i*2.1)*0.6, col=['rgba(255,61,240,.10)','rgba(61,214,255,.10)','rgba(255,210,63,.09)'][i]; c.fillStyle=col; c.beginPath(); c.moveTo(u-2,6-cy); c.lineTo(u+2,6-cy); c.lineTo(u+Math.sin(a)*160+26,240-cy); c.lineTo(u+Math.sin(a)*160-26,240-cy); c.closePath(); c.fill(); } c.globalCompositeOperation='multiply'; }};
// ---------- KAHVEHANE YILDIZ ----------
TH.kahve={wall:'#d8c8a0',wall2:'#4a6a4a',pat:'wood',floor:'#6a4a2e',fpat:'wood',gloss:0.12,amb:'#d8c0a0',wains:26,
  walls:[{k:'frame',x:380,y:12,w:16,h:20,face:true},{k:'tr',x:340,y:16,w:16,h:11},{k:'flag',x:440,y:14,w:22,h:12,col:'#c8102e',col2:'#f4b03e'},{k:'tv',x:560,y:12,w:30,h:18},{k:'clock',x:250,y:18},
    {k:'menu',x:40,y:8,w:46,h:30,lines:['ÇAY 10','KAHVE 25','OKEY','TAVLA']},{k:'shelf',x:100,y:12,w:44,h:24,fill:'jar'},{k:'window',x:640,y:14,w:40,h:24},{k:'window',x:180,y:14,w:30,h:22},{k:'door',x:690,y:30,w:18,col:'#5a3a22',t:'ARKA',tc:'#ff6a6a'}],
  lights:[{k:'bulb',x:250,len:14,col:'#ffd27a'},{k:'bulb',x:420,len:14,col:'#ffd27a'},{k:'bulb',x:590,len:14,col:'#ffd27a'},{k:'bulb',x:100,len:10,col:'#ffd27a'}],
  items:null, extra:function(S,L){ L.push({k:'bar',x:16,y:16,w:180,d:46,h:15,top:'#8a5a34',front:'#5a3a1e',items:[[50,40,'semaver'],[90,30,'cay'],[100,34,'cay'],[110,30,'cay'],[160,36,'kasa']]});
    var on=['okey','tavla','cay','okey','kart','tavla']; S.tables.forEach(function(t,i){ L.push({k:'table',x:t[0],y:t[1],w:52,d:52,h:8,top:'#9a7048',front:'#5a3a1e',cloth:i%2?'#3a7a4a':null,on:on[i]}); L.push({k:'chairs',x:t[0]-30,y:t[1]-30,n:1,col:'#7a4a24'}); L.push({k:'chairs',x:t[0]+30,y:t[1]-30,n:1,col:'#7a4a24'}); });
    L.push({k:'plant',x:30,y:480},{k:'plant',x:730,y:300},{k:'bigtv',x:740,y:200,h:0}); }};
// ---------- ARKA ODA (kumarhane) ----------
TH.kumar={wall:'#3a0d12',wall2:'#1d0a0c',pat:'damask',floor:'#4a0f18',floor2:'#6a1a24',fpat:'carpet',gloss:0.05,amb:'#8a5a50',wains:18,
  walls:[{k:'neon',t:'ŞANS',x:470,y:12,col:'#ff3d3d',s:3},{k:'frame',x:200,y:14,w:22,h:16,bg:'#2a5a3a'},{k:'frame',x:650,y:14,w:22,h:16,bg:'#5a2a3a'},{k:'door',x:760,y:22,w:22,col:'#1a0b05',t:'VEDAT',tc:'#d4af37'},
    {k:'neon',t:'BLACKJACK',x:225,y:44,col:'#2ecc71',s:1},{k:'neon',t:'RULET',x:470,y:44,col:'#ffd23f',s:1},{k:'neon',t:'SLOT',x:860,y:30,col:'#d060ff',s:1},{k:'shelf',x:30,y:22,w:30,h:24,fill:'bottle'},{k:'neon',t:'MERDİVEN',x:60,y:52,col:'#d6c3a0',s:1}],
  lights:[{k:'pend',x:225,len:22,col:'#ffd890',shade:'#1a4a2a'},{k:'pend',x:470,len:22,col:'#ffd890',shade:'#1a4a2a'},{k:'pend',x:680,len:22,col:'#9ad0ff',shade:'#1a2a4a'},{k:'pend',x:420,len:26,col:'#ffd890',shade:'#5a2a10'}],
  items:[{k:'bj',x:150,y:110,w:150,d:70,t:'3:2'},{k:'rulet',x:380,y:150,w:180,d:100},{k:'tavlaT',x:370,y:420,w:100,d:60},{k:'kasa',x:680,y:528,w:170,d:24},{k:'poker',x:600,y:300,w:160,d:80},
    {k:'slot',x:836,y:110,w:48,d:56},{k:'slot',x:836,y:190,w:48,d:56},{k:'slot',x:836,y:270,w:48,d:56},{k:'slot',x:836,y:350,w:48,d:56},{k:'slot',x:836,y:430,w:48,d:56},
    {k:'sofa',x:30,y:80,w:80,d:40,col:'#5a1e1e'},{k:'sofa',x:30,y:140,w:80,d:40,col:'#5a1e1e'},{k:'chairs',x:400,y:290,n:1,col:'#3a1a0a'},{k:'chairs',x:520,y:290,n:1,col:'#3a1a0a'},
    {k:'box',x:16,y:520,w:90,d:60,h:4,top:'#2b1a10',front:'#1a0e08'}],
  extra:function(S,L){ if(S._pk) return; S._pk=true; var I=G.__interiors.X; S.solids.push({x:600,y:300,w:160,h:80});
    S.pokerD=I.mkNpc({name:'Krupiye Ece',x:680,y:290,col:'#111',pants:'#111',male:false,style:'long',face:Math.PI/2,staff:true}); S.npcs.push(S.pokerD);
    [[620,392],[740,392]].forEach(function(q){ S.npcs.push(I.mkNpc({x:q[0],y:q[1],face:-Math.PI/2,sit:true,col:['#2c3e50','#5a1e1e'][q[0]>700?1:0],style:'short'})); });
    S.acts.push({label:'Poker masası',x:680,y:396,r:48,pri:4,fn:function(){ startPoker(); }}); }};
// ---------- POKER (5 kart çekme, krupiyeye karşı) ----------
var HN=['Yüksek kart','Per','Döper','Üçlü','Kent','Floş','Full','Kare','Floş kent','Royal floş'];
function evalHand(h){ var r=h.map(function(c){ return c.r===1?14:c.r; }).sort(function(a,b){ return b-a; }), s=h.map(function(c){ return c.s; }), cnt={}, i;
  r.forEach(function(v){ cnt[v]=(cnt[v]||0)+1; }); var groups=Object.keys(cnt).map(function(k){ return [cnt[k],+k]; }).sort(function(a,b){ return b[0]-a[0]||b[1]-a[1]; });
  var fl=s.every(function(q){ return q===s[0]; }), uniq=groups.length===5, st=uniq&&(r[0]-r[4]===4), wheel=uniq&&r[0]===14&&r[1]===5; if(wheel){ st=true; r=[5,4,3,2,1]; }
  var cat=st&&fl?(r[0]===14?9:8):groups[0][0]===4?7:(groups[0][0]===3&&groups[1][0]===2)?6:fl?5:st?4:groups[0][0]===3?3:(groups[0][0]===2&&groups[1][0]===2)?2:groups[0][0]===2?1:0;
  var key=[cat].concat(st?[r[0]]:groups.map(function(g){ return g[1]; })); return {cat:cat,key:key}; }
function cmp(a,b){ for(var i=0;i<Math.max(a.key.length,b.key.length);i++){ var d=(a.key[i]||0)-(b.key[i]||0); if(d) return d; } return 0; }
var PAY=[0,1,1,2,3,4,6,10,25,50]; // ek ödeme (kazanınca bahis×(1+...)) — krupiye en az "Per" ile açar
function dealerDraw(h,deck){ var e=evalHand(h), keep; if(e.cat>=4) return; var r=h.map(function(c){ return c.r===1?14:c.r; }), cnt={}; r.forEach(function(v){ cnt[v]=(cnt[v]||0)+1; });
  keep=h.map(function(c,i){ return cnt[r[i]]>1||(e.cat===0&&r[i]>=13); }); for(var i=0;i<5;i++) if(!keep[i]) h[i]=deck.pop(); }
function startPoker(){ var I=G.__interiors.X, B={ph:'bet',bet:50,deck:I.newDeck(),p:[],d:[],hold:[0,0,0,0,0],msg:'Ante seç, "Dağıt"a dokun. Krupiye en az Per ile açar.',net:0};
  function deal(){ if(!I.pay(B.bet)){ toast('Paran yetmiyor.',2); return; } if(B.deck.length<20) B.deck=I.newDeck(); B.p=[]; B.d=[]; for(var i=0;i<5;i++){ B.p.push(B.deck.pop()); B.d.push(B.deck.pop()); } B.hold=[0,0,0,0,0]; B.ph='draw'; B.msg='Tutacağın kartlara dokun, sonra "Kart değiştir". Elin: '+HN[evalHand(B.p).cat]; I.rs('card'); }
  function draw(){ for(var i=0;i<5;i++) if(!B.hold[i]) B.p[i]=B.deck.pop(); dealerDraw(B.d,B.deck); I.rs('card'); B.ph='call'; B.msg='Elin: '+HN[evalHand(B.p).cat]+'. Devam (bahis ×2) ya da çekil?'; }
  function show(call){ var pe=evalHand(B.p), de=evalHand(B.d), ret=0; B.ph='done';
    if(!call){ B.msg='Çekildin. Ante krupiyede.'; B.net=-B.bet; }
    else if(!I.pay(B.bet)){ B.msg='Devam için paran yetmedi, çekildin.'; B.net=-B.bet; }
    else { var tot=B.bet*2; if(de.cat<1){ ret=B.bet*2+B.bet; B.msg='Krupiye açamadı ('+HN[de.cat]+'). Ante 1:1, devam iade.'; }
      else { var c=cmp(pe,de); if(c>0){ ret=tot+B.bet+B.bet*(1+PAY[pe.cat]); B.msg='KAZANDIN! '+HN[pe.cat]+' > '+HN[de.cat]+(PAY[pe.cat]>1?' (bonus ×'+PAY[pe.cat]+')':''); } else if(c===0){ ret=tot; B.msg='Berabere. Bahisler iade.'; } else B.msg='Kaybettin: '+HN[de.cat]+' > '+HN[pe.cat]; }
      B.net=ret-tot; } if(ret) I.gain(ret); I.rs(B.net>0?'win':B.net<0?'lose':'chip'); I.kumResult(B.net); }
  I.openOV({close:I.closeOV,tap:function(x,y){ if(B.ph!=='draw'||!B._cr) return; for(var i=0;i<5;i++){ var q=B._cr[i]; if(x>=q[0]&&x<=q[0]+q[2]&&y>=q[1]&&y<=q[1]+q[3]){ B.hold[i]=!B.hold[i]; I.rs('tick'); } } },
    draw:function(){ var P=I.ovPanel('Poker — Krupiye Ece','#3d9cff'), cw=Math.min(54,P.w/12,P.h*0.17), ch=cw*1.4, cx=P.x+P.w/2, i;
      ctx.fillStyle='#14507a'; ctx.fillRect(P.x+14,P.y+42,P.w-28,P.h-110);
      I.label('Krupiye'+(B.ph==='done'?' — '+HN[evalHand(B.d).cat]:''),P.x+28,P.y+56,12,'#cfe8ff','left');
      for(i=0;i<B.d.length;i++) I.drawCard(cx-5*(cw+6)/2+i*(cw+6),P.y+64,cw,ch,B.d[i],B.ph!=='done');
      var py=P.y+P.h-ch-78; I.label('Sen'+(B.p.length?' — '+HN[evalHand(B.p).cat]:''),P.x+28,py-10,12,'#cfe8ff','left'); B._cr=[];
      for(i=0;i<B.p.length;i++){ var x=cx-5*(cw+6)/2+i*(cw+6), y=py-(B.hold[i]?8:0); I.drawCard(x,y,cw,ch,B.p[i],false,!!B.hold[i]); if(B.hold[i]) I.label('TUT',x+cw/2,y+ch+8,10,'#ffd23f'); B._cr.push([x,y,cw,ch]); }
      I.label(B.msg,cx,P.y+64+ch+14,12,'#ffe9a0'); var by=P.y+P.h-54;
      if(B.ph==='bet'||B.ph==='done'){ I.chipRow(P.x+20,by,[25,50,100,250],B.bet,function(v){ B.bet=v; },'#3d7cff'); I.ovBtn(P.x+P.w-150,by-4,130,42,B.ph==='done'?'Yeni el':'Dağıt','#1e6fb8',deal,B.bet>G.money); }
      else if(B.ph==='draw'){ I.ovBtn(P.x+P.w/2-90,by-4,180,42,'Kart değiştir','#1e6fb8',draw); }
      else if(B.ph==='call'){ I.ovBtn(P.x+P.w/2-200,by-4,190,42,'Devam (₺'+B.bet+')','#1e8449',function(){ show(true); },G.money<B.bet); I.ovBtn(P.x+P.w/2+10,by-4,160,42,'Çekil','#a04000',function(){ show(false); }); } } }); }
G.__poker={eval:evalHand,cmp:cmp,start:startPoker};
})();

