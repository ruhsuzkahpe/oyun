'use strict';
// ===================== tepeler.js — Yeditepe'nin 7 tepesi + HUS HUS tepesi: giriş bandı, tepe kimliği, ağızlar (bölgeye göre konuşma) =====================
(function(){ var G=window;
var HILLS={
 simit:{n:'Simittepe',d:'carsi',c:'#e0a93a',m:'Çarşıda pazarlık etmeyen, iki kere öder.'},
 yesil:{n:'Yeşiltepe',d:'kibar',c:'#5fae45',m:'Tepeden bakan kibar konuşur, çünkü nefesi yetmez.'},
 degirmen:{n:'Değirmentepe',d:'koylu',c:'#c8a165',m:'Ustanın lafı, çırağın aklı.'},
 cinar:{n:'Çınartepe',d:'kibar',c:'#3f8a4f',m:'Çınarın gölgesi büyük, dedikodusu daha büyük.'},
 kubbe:{n:'Kubbetepe',d:'sehir',c:'#9fb8c9',m:'Kornaya basan çok, yol veren az.'},
 fener:{n:'Fenertepe',d:'liman',c:'#e74c3c',m:'Liman ağzı kaba, kalbi yumuşak.'},
 marti:{n:'Martıtepe',d:'liman',c:'#2e86c1',m:'Martı simidi kapar, insan fırsatı.'},
 sanayi:{n:'Çekiçtepe',d:'sehir',c:'#e67e22',m:'Burada her şey tamir edilir, kalpler hariç.'},
 yeni:{n:'Camtepe',d:'kibar',c:'#5dade2',m:'Kira cam gibi: şeffaf ve kırılgan.'},
 hus:{n:'HUS HUS Tepesi',d:'hus',c:'#b48ee0',m:'Burada herkes tek kelime bilir: HUS!'}
};
G.HILLS=HILLS; var HUSB={bi:11,bj:1};
function hillAt(x,y){ var bi=floor(x/T/BP), bj=floor(y/T/BP);
  if(bi===HUSB.bi&&bj===HUSB.bj) return HILLS.hus; if(bi>=(G.NBX0||13)&&bj<9) return bj<=4?HILLS.sanayi:HILLS.yeni;
  if(bj>=9) return bi<=3?HILLS.fener:HILLS.marti; if(bi<=4&&bj<=5) return HILLS.simit; if(bi>=9&&bj<=5) return HILLS.yesil; if(bi<=4) return HILLS.degirmen; if(bi>=10) return HILLS.cinar; return HILLS.kubbe; }
G.hillAt=hillAt;
// ---- giriş bandı ----
var cur=null, bT=0, bH=null, seen={}; try{ seen=JSON.parse(localStorage.getItem('ys_tepe')||'{}'); }catch(e){}
updHooks.push(function(dt){ if(!started) return; var h=hillAt(pl.veh?pl.veh.x:pl.x,pl.veh?pl.veh.y:pl.y); if(h!==cur){ var first=!cur; cur=h; if(!first||true){ bH=h; bT=G.__noBanner?0:4.2; if(G.distShow!==undefined) G.distShow=0; if(!seen[h.n]){ seen[h.n]=1; try{ localStorage.setItem('ys_tepe',JSON.stringify(seen)); }catch(e){} if(G.civilPost&&!first&&Math.random()<0.6) civilPost('Yeditepe Rehberi',h.n+': '+h.m); } } } if(bT>0){ bT-=dt; if(G.distShow!==undefined) G.distShow=0; } });
G.__bandR={on:false,y:0,h:58};
hudHooks.push(function(){ G.__bandR.on=false; if(!started||bT<=0||!bH||G.__noBand||G.menuUI||(G.PH&&PH.open)||(G.__interiors&&__interiors.INT)) return; var a=Math.min(1,bT/0.5,(4.2-bT)/0.35); if(a<=0) return; ctx.save(); ctx.setTransform(RS,0,0,RS,0,0); ctx.globalAlpha=a;
  var y=isPortraitUI&&isPortraitUI()?(MMY()+mmSize()+70):Math.round(H*0.22); if(G.topStackBottom) y=Math.max(y,topStackBottom()+6); var w=Math.min(W-30,Math.max(260,bH.m.length*6.4+40)), x=(W-w)/2, h=58; G.__bandR.on=true; G.__bandR.y=y; G.__bandR.h=h;
  if(G.PX&&PX.panel) PX.panel(x,y,w,h,'rgba(14,20,34,.86)',bH.c); else { ctx.fillStyle='rgba(14,20,34,.86)'; ctx.fillRect(x,y,w,h); }
  ctx.textAlign='center'; ctx.textBaseline='top'; ctx.font='bold 22px system-ui,sans-serif'; ctx.lineWidth=4; ctx.strokeStyle='rgba(0,0,0,.6)'; var nm='◆ '+bH.n.toLocaleUpperCase('tr')+' ◆'; ctx.strokeText(nm,W/2,y+6); ctx.fillStyle=bH.c; ctx.fillText(nm,W/2,y+6);
  ctx.font='12px system-ui,sans-serif'; ctx.fillStyle='#ffe9a8'; ctx.fillText('“'+bH.m+'”',W/2,y+36); ctx.restore(); });
// ---- ağızlar: aynı söz, tepeye göre ağız ----
var D={
 liman:{pre:['Bak kaptan, ','Ula, ','Hey gidi, ','Kaptan, '],suf:[' Hadi eyvallah!',' Liman usulü!',' Ha ha, yaz bunu!',' Balık da bunu bilir.'],rep:[[/\babi\b/gi,'kaptan']]},
 kibar:{pre:['Efendim, ','Kusura bakmayın, ','Müsaadenizle, '],suf:[' Saygılar.',' İyi günler dilerim.',' Rica ederim.'],rep:[[/\babi\b/gi,'beyefendi'],[/\blan\b/gi,'efendim']]},
 carsi:{pre:['Gel gel, ','Bak abi, ','Senin için, '],suf:[' Sana özel indirim!',' Hesabı sonra konuşuruz.',' Son fiyat bu, yemin ederim.',' Üç alana bir bedava!'],rep:[]},
 koylu:{pre:['Valla ','Hey yavrum, ','Ah be evladım, '],suf:[' Allah ne verdiyse.',' Değirmen döner, dert döner.',' Çay koyayım mı?'],rep:[]},
 sehir:{pre:['Kardeşim, ','Pardon, '],suf:[' Acelem var ama.',' Trafik yine felç.'],rep:[]},
 hus:{all:['HUS!','Hus hus hus...','Şşşt... HUS!','HUS HUS!','Hus. (fısıltıyla)','...HUS.']}
};
var _say=G.say; if(typeof _say==='function'){ G.say=function(p,txt,dur){ try{ if(p&&!p.keep&&!p.res&&!p.cop&&typeof txt==='string'&&txt.length<70){ var h=hillAt(p.x,p.y), d=D[h.d];
      if(d&&d.all){ txt=d.all[floor(Math.random()*d.all.length)]; }
      else if(d&&Math.random()<0.4){ d.rep.forEach(function(r){ txt=txt.replace(r[0],r[1]); }); if(Math.random()<0.5) txt=d.pre[floor(Math.random()*d.pre.length)]+txt.charAt(0).toLocaleLowerCase('tr')+txt.slice(1); else txt=txt.replace(/\s+$/,'')+(/[.!?…]$/.test(txt)?'':'.')+d.suf[floor(Math.random()*d.suf.length)]; } } }catch(e){} return _say(p,txt,dur); }; }
// ---- HUS HUS tepesi: gürültüye tepki, tabela ----
var husT=0;
updHooks.push(function(dt){ if(!started) return; husT-=dt; var h=hillAt(pl.x,pl.y); if(h!==HILLS.hus||husT>0) return;
  var loud=(pl.veh&&pl.veh.hornT>0.2)||(pl.atk>0&&!WEPS[pl.wep].melee)||(pl.veh&&Math.abs(pl.veh.spd||0)>300);
  if(!loud) return; husT=2.5; var n=0; for(var i=0;i<peds.length&&n<4;i++){ var p=peds[i]; if(p.state==='dead'||dist(p.x,p.y,pl.x,pl.y)>260) continue; p.a=atan2(pl.y-p.y,pl.x-p.x); _say(p,['HUSSS!','HUS HUS HUS!','HUS dedik!','Şşşşt! HUS!'][n%4],2.2); n++; } if(n) toast('HUS HUS Tepesi\'nde gürültü yapılmaz.',2); });
onBoot.push(function(){ if(!G.PX) return; var ox=(HUSB.bi*BP+4)*T, oy=(HUSB.bj*BP+4)*T; G.HUSXY={x:ox+2*T,y:oy+2*T}; });
// tabela (piksel) — eşya olarak
if(G.PX){ var prevX=PX.extraStatics; PX.extraStatics=function(STAT){ if(prevX) prevX(STAT); var ox=(HUSB.bi*BP+4)*T, oy=(HUSB.bj*BP+4)*T; STAT.push({x:ox+20,y:oy+4*T-16,t:'prop',k:'hustabela'}); STAT.push({x:ox+4*T-20,y:oy+20,t:'prop',k:'hustabela'}); };
  var prevP=PX.propSprite; PX.propSprite=function(k){ if(k!=='hustabela') return prevP(k); if(PX._hus) return PX._hus; var pb=new PX.PB(40,40), C=PX.C; pb.r(19,22,2,16,C('#5a4636')); pb.r(4,8,32,15,C('#f4efe2')); pb.r(4,8,32,1,C('#6a4fa0')); pb.r(4,22,32,1,C('#6a4fa0')); pb.r(4,8,1,15,C('#6a4fa0')); pb.r(35,8,1,15,C('#6a4fa0'));
    PX.microText('HUS HUS',function(x,y){ pb.p(7+x,10+y,C('#6a4fa0')); }); PX.microText('TEPESİ',function(x,y){ pb.p(9+x,16+y,C('#3a3a3a')); }); pb.outline(0.45); PX._hus={c:pb.canvas(),e:null,ox:20,oy:38}; return PX._hus; }; }
mmHooks.push(function(P,dot){ if(G.HUSXY) dot(HUSXY.x,HUSXY.y,2.6,'#b48ee0'); });
})();

