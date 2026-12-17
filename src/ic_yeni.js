// ic_yeni.js — 9 yeni iç mekân (ortak motor: interiors.js DEFS + ic_pix.js piksel çizici):
// Ocakbaşı (kebapçı), Karakol, Sığınak, İnternet Kafe, Oto Tamirci, Hastane Acil, Plakçı, Pastane, Balıkçı.
(function(){ var G=window; var IN=G.__interiors; if(!IN||!IN.X) return; var I=IN.X, DEFS=IN.DEFS, PI=Math.PI;
function ri(a,b){ return a+Math.floor(Math.random()*(b-a+1)); } function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function ST(){ var D=G.DN; if(!D) return {}; if(!D.ic) D.ic={sig:false,ekip:[],zula:0,kan:-9,teyze:0,plak:0,muhbir:0,cemal:0}; return D.ic; }
function dirty(){ if(G.dnDirty) dnDirty(); }
function INT(){ return IN.INT; }
function heal(n){ pl.hp=Math.min(100,pl.hp+n); }
function say(n,s,d){ I.npcSay(n,s,d||3.2); }
function chatter(S,dt,rate,lines,filter){ S.npcs.forEach(function(n){ if((!filter||filter(n))&&!n.say&&Math.random()<dt*rate) say(n,pk(lines),2.8); }); }
function seatNpc(x,y,o){ o=o||{}; o.x=x; o.y=y; o.sit=o.sit!==false; o.face=o.face===undefined?-PI/2:o.face; o.col=o.col||pk(['#2c3e50','#7f8c8d','#5a1e1e','#4a6274','#6d5a43','#3a6a4a','#8a3a5a']); o.style=o.style||pk(['short','bald','kasket','long']); return I.mkNpc(o); }
function homeSpot(){ var L=(G.POI&&POI.home&&POI.home.length)?POI.home:null; if(!L) return {x:pl.x+600,y:pl.y+300}; var best=null; for(var k=0;k<20;k++){ var p=pk(L), d=dist(p.x,p.y,pl.x,pl.y); if(d>700&&d<2600){ best=p; break; } } return best||pk(L); }
// zaman baskılı teslimat işi (tekrar dene / ipucu / pişmanlık için ortak)
function deliverJob(o){ if(G.mission){ toast('Önce elindeki işi bitir.',2.4); return false; } var B=o.to||homeSpot(), dn=districtAt(B.x,B.y), tl=o.tl||Math.round(40+dist(pl.x,pl.y,B.x,B.y)/110), v0=null;
  mission={kind:'is',title:o.title+' → '+dn,tx:B.x,ty:B.y,rad:60,time:tl,total:tl,reward:o.pay,veh:null,offT:0,onDone:function(){ var left=mission?0:0, hp1=pl.veh?pl.veh.hp:null, pay=o.pay, msg=o.who+': "Eline sağlık!"';
      if(o.fragile&&o._dmg>=o.fragile){ pay=Math.round(pay*0.4); msg=o.who+': "'+o.broken+'"'; if(G.rep2) rep2('esnaf',-1,o.title+': hasarlı teslim'); }
      else { if(G.rep2) rep2('esnaf',2,o.title+' teslim'); }
      addMoney(pay,pl.x,pl.y-20); toast(msg+' +'+fmtMoney(pay),3.4); if(G.olayYaz) olayYaz('is',o.title+' teslim edildi ('+dn+')'); if(o.done) o.done(pay); }};
  o._dmg=0; if(o.fragile){ var lastHp=null, hk=function(dt){ if(!G.mission||mission.title.indexOf(o.title)!==0){ var ix=updHooks.indexOf(hk); if(ix>=0) updHooks.splice(ix,1); return; } var v=pl.veh; if(v){ if(lastHp!==null&&v.hp<lastHp-0.5){ o._dmg+=lastHp-v.hp; if(o._dmg>=o.fragile&&!o._warn){ o._warn=true; toast(o.warn||'Kutu devrildi galiba...',2.6); } } lastHp=v.hp; } else lastHp=null; }; updHooks.push(hk); }
  if(G.PHX&&PHX.setWP) PHX.setWP(B.x,B.y); toast(o.start||('İş kabul: '+dn+'. Süre: '+tl+' sn'),3.2); return true; }
G.deliverJob=deliverJob; /* imam, Hüseyin Abi çay işi vb. dışarıdan da kullanır */
// ---------- kapı yerleşimi: binanın GÖRÜNEN (güney/doğu) yüzü ----------
function visDoor(id,b){ var bi=Math.floor((b.x+1)/T/BP), bj=Math.floor((b.y+1)/T/BP), r=ringOf(bi,bj), cx=b.x+b.w/2, cy=b.y+b.h/2;
  var c=[[cx,r.y1,b.y+b.h],[r.x1,cy,b.x+b.w]], best=null, bd=1e9; c.forEach(function(p,i){ var d=i===0?Math.abs(p[1]-p[2]):Math.abs(p[0]-p[2]); if(d<bd){ bd=d; best=p; } });
  var Dd={id:id,b:b,x:Math.max(r.x0,Math.min(r.x1,best[0])),y:Math.max(r.y0,Math.min(r.y1,best[1]))}; IN.DOORS.push(Dd); DEFS[id].door=Dd; return Dd; }
IN.visDoor=visDoor;
function placeAt(id,name,boxes,nearWater){ for(var i=0;i<boxes.length;i++){ var q=boxes[i], b=I.pickBuilding(q[0],q[1],q[2],q[3],name,nearWater); if(b) return visDoor(id,b); } return null; }
function special(kind){ return buildings.filter(function(b){ return b.kind===kind; })[0]; }
function mk(id,o){ o.id=id; o.isOpen=o.isOpen||function(){ return o.hours?I.hourIn(o.hours[0],o.hours[1]):true; }; o.doorLabel=o.doorLabel||function(){ return o.isOpen()?o.name:o.name+' ('+(o.hours?(o.hours[0]<10?'0':'')+o.hours[0]+':00':'kapalı')+')'; };
  o.doorTry=o.doorTry||function(){ if(!o.isOpen()){ toast(o.closedMsg||(o.name+' şu an kapalı. Açılış: '+(o.hours[0]<10?'0':'')+o.hours[0]+':00'),2.8); return; } I.enterInterior(id); }; DEFS[id]=o; return o; }
function room(w,h,o){ var S={w:w,h:h,pad:16,npcs:[],solids:[],acts:[],zoom:1,spawn:o.spawn||{x:70,y:h-40}}; S.exit={x:(o.exitX||60),y:h-18,label:'Dışarı çık',fn:function(){ I.exitInterior(); }}; S.px=o.px; (o.px.items||[]).forEach(function(it){ if(it.solid!==false&&it.w&&it.d&&IKS[it.k]) S.solids.push({x:it.x-(it.k==='table'?it.w/2:0),y:it.y-(it.k==='table'?it.d/2:0),w:it.w,h:it.d}); }); return S; }
var IKS={box:1,bar:1,table:1,sofa:1,slot:1,bj:1,rulet:1,poker:1,kasa:1,tavlaT:1,dj:1,speaker:1,podium:1,glass:1,grill:1,vitrine:1,ice:1,desk:1,pcdesk:1,bed:1,bench:1,lift:1,crate:1,locker:1,maptable:1,fridge:1,gramofon:1,bins:1,tank:1};

// =============== 1) OCAKBAŞI ADANALI HÜSNÜ ===============
var KEBAP=[{n:'Adana kebap (acılı)',p:180,h:45,s:'"Acısı yerinde, közü yerinde. Afiyet olsun!"'},{n:'Urfa kebap',p:180,h:45,s:'"Acısız ama gönlü geniş."'},{n:'Lahmacun + ayran',p:95,h:25,s:'"İnce hamur, bol maydanoz, limonu sık!"'},{n:'Çöp şiş',p:150,h:35,s:'"Kuzu, dünden marine."'},{n:'Künefe',p:120,h:18,s:'"Peyniri uzar uzar. Sıcak sıcak."'},{n:'Ayran (köpüklü)',p:25,h:6,s:'"Bakır taştan."'},{n:'Çay',p:10,h:3,s:'"Tavşan kanı."'}];
mk('kebap',{name:'Kebapçı Celal',icon:'🍢',col:'#ff7a1a',glow:'rgba(255,130,40,1)',music:'arabesk',hours:[11,2],build:function(){
  var S=room(760,460,{px:{wall:'#c8a070',wall2:'#6a3a1e',pat:'brick',floor:'#5a4a40',fpat:'tile',gloss:0.1,amb:'#d0b090',wains:22,
    walls:[{k:'neon',t:'ADANALI HÜSNÜ',x:400,y:6,col:'#ff7a1a',s:2},{k:'menu',x:40,y:12,w:52,h:44,lines:['MENÜ','ADANA 180','URFA 180','LAHMACUN 95','KÜNEFE 120','AYRAN 25']},{k:'frame',x:200,y:14,w:20,h:16,face:true},{k:'tr',x:240,y:16,w:16,h:11},
      {k:'shelf',x:560,y:12,w:60,h:24,fill:'jar'},{k:'window',x:660,y:14,w:46,h:26},{k:'poster',x:120,y:16,w:18,h:22,col:'#8a1a1a',col2:'#f4b03e',t:'ADANA'},{k:'clock',x:290,y:18}],
    lights:[{k:'bulb',x:180,len:16,col:'#ffd27a'},{k:'bulb',x:360,len:16,col:'#ffd27a'},{k:'bulb',x:560,len:16,col:'#ffd27a'}],
    items:[{k:'grill',x:300,y:44,w:200,d:46},{k:'vitrine',x:530,y:40,w:120,d:40,fill:'meat'},{k:'fridge',x:680,y:24,w:50,d:30,h:30,t:'AYRAN'},
      {k:'table',x:180,y:240,w:64,d:44,top:'#e8e0d0',front:'#8a5a34',cloth:'#c8302a',on:'kebap'},{k:'table',x:380,y:240,w:64,d:44,top:'#e8e0d0',front:'#8a5a34',cloth:'#c8302a',on:'kebap'},{k:'table',x:580,y:240,w:64,d:44,top:'#e8e0d0',front:'#8a5a34',cloth:'#c8302a'},
      {k:'table',x:180,y:360,w:64,d:44,top:'#e8e0d0',front:'#8a5a34',cloth:'#c8302a'},{k:'table',x:380,y:360,w:64,d:44,top:'#e8e0d0',front:'#8a5a34',cloth:'#c8302a',on:'kebap'},{k:'table',x:580,y:360,w:64,d:44,top:'#e8e0d0',front:'#8a5a34',cloth:'#c8302a',on:'kebap'},
      {k:'plant',x:40,y:300},{k:'plant',x:730,y:420}]}});
  S.husnu=I.mkNpc({name:'Celal Usta',x:400,y:32,col:'#f3f3f3',pants:'#222',style:'bald',width:1.3,face:PI/2,staff:true,job:'esnaf'});
  S.ali=I.mkNpc({name:'Garson Ali',x:300,y:150,col:'#f3f3f3',pants:'#111',style:'short',staff:true}); S.npcs.push(S.husnu,S.ali);
  [[150,220],[210,220],[380,220],[350,340],[410,340],[580,340],[610,220]].forEach(function(q,i){ if(i!==6||Math.random()<0.5) S.npcs.push(seatNpc(q[0],q[1])); });
  S.acts.push({label:'Celal Usta: sipariş',x:400,y:110,r:56,pri:4,fn:function(){ openMenu({title:'Kebapçı Celal',sub:'"Gel abi buyur, otur! Közün başında ne istersen."',col:'#ff7a1a',items:KEBAP.map(function(k){ return {t:k.n,d:'+'+k.h+' can',price:k.p,closeAfter:true,fn:function(){ order(S,k); }}; }).concat(sellFish())}); }});
  S.acts.push({label:'Garson Ali: paket servis işi',r:40,pri:3.5,at:function(){ return S.ali; },fn:function(){ openMenu({title:'Garson Ali',sub:'"Kuryemiz motoru devirdi abi. Sıcak sıcak götürür müsün? Soğursa müşteri bahşiş vermez."',col:'#ff7a1a',items:[{t:'Paket götür',d:'Zamana karşı: soğumadan teslim et',closeAfter:true,fn:function(){ var P=ri(90,160); deliverJob({title:'Paket kebap',who:'Müşteri',pay:P,start:'Ali: "Adres haritada. Kebap soğumadan yetiş!"',done:function(){ if(G.smsGel) smsGel('Garson Ali','Müşteri memnun kalmış abi, eline sağlık. Akşam yine gel.'); }}); I.exitInterior(); }},{t:'Şimdi değil',closeAfter:true,fn:function(){}}]}); }});
  regMealIK(); S.update=function(dt){ mealTick(S,dt); var a=S.ali; if(!a.going&&!a.busy&&Math.random()<dt*0.25){ I.npcGo(a,pk([180,380,580]),pk([300,420,190]),55); } if(S.serve&&!a.busy){ a.busy=true; I.npcGo(a,INT().p.x+14,INT().p.y-6,90); a.onArrive=function(){ say(a,'Buyur abi, '+S.serve.n.toLowerCase()+'! Afiyet olsun.',3); heal(S.serve.h); toast('+'+S.serve.h+' can',1.6); S.serve=null; a.busy=false; }; }
    if(Math.random()<dt*0.08&&!S.husnu.say) say(S.husnu,pk(['Közü harlandır oğlum!','Kıyma zırhla çekilir, makineyle değil.','Bir Adana, bir Urfa, iki ayran!','Gel abi buyur, Adana kebap ye!']),3);
    chatter(S,dt,0.012,['Usta bugün de döktürmüş.','Acı biber var mı?','Hesabı ben ödüyorum, ısrar etme!','Lahmacunu dürüp yiyeceksin.'],function(n){ return n.sit; }); };
  S.sub=function(){ return 'Közde: Adana, Urfa, çöp şiş'; }; return S; }});
function order(S,k){ if(S.meal&&S.meal.ph!=='done'){ toast('Önce önündekini bitir abi.',2); return; } say(S.husnu,k.s,3); if(G.rep2&&Math.random()<0.4) rep2('esnaf',1,'Celal Usta\'da yemek'); startMeal(S,k); }
/* ---- masaya oturup yemek: oturma → garson tabağı getirir → lokma lokma yeme (porsiyon azalır, buhar tüter) → kalkmak için yürü ---- */
var BITES=['Mmm... köz kokusu!','Acısı tam kıvamında.','Lavaşı da bandırayım.','Ayran şart.','Usta eline sağlık!','Bir lokma daha...'];
function startMeal(S,k){ var P=INT().p, tb=null; (S.px.items||[]).forEach(function(it){ if(it.k==='table'&&it.x===580&&it.y===240) tb=it; }); if(!tb){ heal(k.h); toast('+'+k.h+' can',1.6); return; }
  S.npcs.forEach(function(n){ if(n.sit&&Math.abs(n.x-552)<20&&Math.abs(n.y-216)<14) n.hidden=true; });
  S.meal={k:k,tb:tb,ph:'goto',t:0,fx:P.x,fy:P.y,sx:552,sy:216,frac:1,bite:0,healed:0}; tb.meal=S.meal; }
function mealTick(S,dt){ var M=S.meal; if(!M) return; var P=INT().p, a=S.ali; M.t+=dt;
  if(M.ph!=='done'&&M.ph!=='up'){ if(M.ph==='goto'){ var q=Math.min(1,M.t/0.6); P.x=M.fx+(M.sx-M.fx)*q; P.y=M.fy+(M.sy-M.fy)*q; if(q>=1){ M.ph='wait'; M.t=0; P.sit=true; P.a=Math.PI/2; a.busy=true; I.npcGo(a,604,206,90); a.onArrive=function(){ M.ph='eat'; M.t=0; M.plate=true; say(a,'Buyur abi, '+M.k.n.toLowerCase()+'. Afiyet olsun!',3); a.busy=false; I.npcGo(a,300,150,55); }; } }
    else { P.x=M.sx; P.y=M.sy; P.sit=true; P.a=Math.PI/2; } P.moving=false; }
  if(M.ph==='wait'&&M.t>9){ a.onArrive&&a.onArrive(); a.onArrive=null; }
  if(M.ph==='eat'){ var dur=Math.max(5,M.k.h/7), nb=Math.floor(M.t/1.15); if(nb>M.bite){ M.bite=nb; var hh=Math.round(M.k.h/Math.ceil(dur/1.15)); heal(hh); M.healed+=hh; if(nb%2===1){ P.say=pk(BITES); P.sayT=1.6; } if(G.sfx&&Math.random()<0.6) try{ sfx('pickup'); }catch(e){} if(Math.random()<0.45&&!S.husnu.say) say(S.husnu,pk(['Nasıl, beğendin mi?','Közü ayrı bir lezzet verir.','Acı istersen söyle!']),2.4); }
    M.frac=Math.max(0,1-M.t/dur); if(M.t>=dur){ M.ph='done'; M.t=0; M.frac=0; if(M.healed<M.k.h) heal(M.k.h-M.healed); toast(M.k.n+' bitti. Afiyet olsun! +'+M.k.h+' can · Kalkmak için yürü',3.2); } }
  if(M.ph==='done'){ P.sit=true; var c=G.getCtl(); if(c.mx||c.my){ M.ph='up'; M.t=0; P.sit=false; P.y=M.sy+30; } else { P.x=M.sx; P.y=M.sy; P.moving=false; } }
  if(M.ph==='up'&&M.t>2.5){ M.tb.meal=null; S.meal=null; S.npcs.forEach(function(n){ n.hidden=false; }); } }
function regMealIK(){ var ICP=G.ICP; if(!ICP||!ICP.IK||ICP.IK.__meal) return; ICP.IK.__meal=1; var X=ICP.X, Y=ICP.Y, R=ICP.R, T0=ICP.IK.table;
  ICP.IK.table=function(c,e,o){ T0(c,e,o); var M=o.meal; if(!M||!M.plate) return; var d=o.d||40, yy=Y(o.y-d/2)+2, u=X(M.sx)+1, f=M.frac, T=G.time||0, k=(M.k.n||'').toLowerCase();
    /* tabak + gölge */ R(c,u-7,yy+3,15,1,'rgba(0,0,0,.25)'); R(c,u-7,yy,15,3,'#f4f1ea'); R(c,u-6,yy-1,13,1,'#ffffff'); R(c,u-7,yy+2,15,1,'#c9c3b6');
    if(f>0.02){ var n=Math.max(1,Math.round(9*f)); if(k.indexOf('künefe')>=0){ R(c,u-3,yy-1,Math.max(1,Math.round(7*f)),2,'#e89a2c'); R(c,u-2,yy-1,Math.max(1,Math.round(5*f)),1,'#3e8a3a'); }
      else if(k.indexOf('çay')===0||k.indexOf('ayran')===0){ }
      else { R(c,u-5,yy,11,1,'#e9d7a6'); /* lavaş */ R(c,u-5+Math.round(9-n)/2,yy-1,n,1,'#7a2e12'); for(var i=0;i<n;i+=2) R(c,u-5+Math.round((9-n)/2)+i,yy-1,1,1,'#a8481e'); /* kebap */ if(f>0.4){ R(c,u+4,yy-1,1,1,'#d8322a'); R(c,u+5,yy,1,1,'#3e9a3a'); R(c,u-6,yy,1,1,'#3e9a3a'); } }
      if(f>0.35){ for(var s2=0;s2<3;s2++){ var ph=(T*0.9+s2*0.33)%1; c.globalAlpha=0.55*(1-ph); R(c,u-2+s2*2+Math.round(Math.sin(T*3+s2)),yy-3-Math.round(ph*6),1,1,'#ffffff'); } c.globalAlpha=1; } }
    /* ayran bardağı */ R(c,u+9,yy-4,3,5,'#e8eef2'); R(c,u+9,yy-4,3,1,'#ffffff'); R(c,u+12,yy-3,1,3,'rgba(255,255,255,.4)');
    /* el: tabaktan ağza (lokma ritmi) */ if(M.ph==='eat'){ var cy=(M.t%1.15)/1.15, up=cy<0.5?cy*2:(1-cy)*2, hx=u-2, hy=Math.round(yy-1-up*9); R(c,hx,hy,2,2,'#e0ac85'); if(up<0.3) R(c,hx+2,hy,2,1,'#c9c9c9'); } }; }

function sellFish(){ var D=G.DN, f=D&&D.inv.filter(function(i){ return i.cat==='balik_kasa'; })[0]; if(!f) return []; var h=gameHour(); return [{t:'Celal Usta\'ya kasa balık sat',d:h<14?'Akşam balık menüsü için: '+fmtMoney(f.base*1.5):'Öğleden sonra ilgilenmez: '+fmtMoney(Math.round(f.base*0.8)),closeAfter:true,fn:function(){ var p=h<14?Math.round(f.base*1.5):Math.round(f.base*0.8); invDel(f.id); addMoney(p,pl.x,pl.y-20); toast('Celal Usta: "'+(h<14?'Taze taze! Akşam balık ızgara yazarım tahtaya.':'Bu saatte balık mı olur abi... neyse alayım.')+'" +'+fmtMoney(p),3.2); if(G.rep2) rep2('esnaf',2,'Celal Usta\'ya balık sattın'); }}]; }
// kapıdaki çığırtkan: "Gel abi buyur Adana kebap ye!"
var TOUT=['Gel abi buyur, Adana kebap ye!','Abi buyur, közde Adana! Acılı mı acısız mı?','Gel kardeşim, lahmacun fırından yeni çıktı!','Abla buyrun, aile salonumuz var!','Abi bir ayran ikram, otur iki dakika!'];
var tout={x:0,y:0,t:0,s:null,id:7777,col:'#f3f3f3',pants:'#222',style:'short',job:'esnaf',job:'esnaf',a:PI/2};
G.updHooks.push(function(dt){ var D=DEFS.kebap, d=D&&D.door; if(!d||INT()) return; tout.x=d.x+16; tout.y=d.y+4; var near=dist(pl.x,pl.y,d.x,d.y)<190&&D.isOpen(); tout.t-=dt;
  if(near&&tout.t<=0){ tout.s=pk(TOUT); tout.t=4.5; if(Math.random()<0.5&&G.sfx) try{ sfx('tick'); }catch(e){} } if(!near) tout.s=null; });
G.worldTopHooks.push(function(){ var D=DEFS.kebap, d=D&&D.door; if(!d||!tout.s||tout.t<1) return; if(G.bubble) bubble(tout.x,tout.y-30,tout.s); });
G.onBoot.push(function(){ if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,x0,y0,x1,y1){ var D=DEFS.kebap, d=D&&D.door; if(!d||!D.isOpen()) return; if(tout.x<x0||tout.x>x1||tout.y<y0||tout.y>y1) return; push(tout.x,tout.y,6,{draw:function(ax,ex,u,v){ var sp=PX.pedSprite(PX.pedLook(tout),0,tout.s?(Math.floor(G.time*4)%2):0,false); ax.drawImage(sp,Math.round(u)-8,Math.round(v)-25); }}); }); });

// =============== 2) YEDİTEPE KARAKOLU ===============
mk('karakol',{name:'Yeditepe Karakolu',icon:'🚓',col:'#3d7cff',glow:'rgba(60,120,255,1)',music:'telsiz',hours:null,isOpen:function(){ return true; },build:function(){
  var S=room(820,480,{px:{wall:'#b8c0b0',wall2:'#4a5a6a',pat:'tile',floor:'#7a7a72',fpat:'checker',floor2:'#9a9a90',gloss:0.15,amb:'#c0c8d0',wains:24,
    walls:[{k:'frame',x:420,y:10,w:18,h:22,face:true},{k:'tr',x:380,y:14,w:20,h:13},{k:'board',x:470,y:20,w:46,h:30,n:7,t:'ARANANLAR'},{k:'clock',x:330,y:20},{k:'neon',t:'POLİS',x:410,y:44,col:'#3d7cff',s:1},
      {k:'window',x:250,y:16,w:30,h:22},{k:'shelf',x:640,y:14,w:60,h:30,fill:'file'},{k:'door',x:770,y:26,w:22,col:'#3a4a5a',t:'KOMİSER',tc:'#ffd23f'},{k:'poster',x:540,y:20,w:18,h:24,col:'#2a4a8a',col2:'#f3f3f3',t:'155'}],
    lights:[{x:120,w:30},{x:410,w:34},{x:700,w:30}],
    items:[{k:'cell',x:16,y:20,w:210,d:150},{k:'bench',x:40,y:70,w:120,d:20,col:'#5a5a60'},{k:'desk',x:300,y:170,w:220,d:40,mon:true,papers:true,t:'NÖBETÇİ',top:'#7a6a5a',front:'#3a4a6a'},
      {k:'glass',x:600,y:16,w:6,d:190,h:30},{k:'desk',x:650,y:70,w:130,d:40,mon:true,papers:true,top:'#6a4a2a',front:'#4a2e18'},{k:'bench',x:300,y:400,w:180,d:22,col:'#8a6a3a'},{k:'locker',x:540,y:20,w:50,d:22,h:34,n:2},{k:'plant',x:780,y:430},{k:'drum',x:250,y:60,col:'#3a5a8a'}]}});
  S.solids.push({x:16,y:150,w:210,h:20});
  S.memur=I.mkNpc({name:'Memur Hakan',x:410,y:150,col:'#2a3a6a',pants:'#1a2a4a',style:'short',face:PI/2,staff:true,cop:true});
  S.riza=I.mkNpc({name:'Komiser Rıza',x:715,y:56,col:'#3a3a4a',pants:'#2a2a30',style:'bald',width:1.2,face:PI/2,staff:true,hair:'#9a9a9a'});
  S.cemal=I.mkNpc({name:'Sarhoş Cemal',x:100,y:84,col:'#6a5a3a',style:'kasket',sit:true,face:PI/2,staff:true});
  S.npcs.push(S.memur,S.riza,S.cemal,seatNpc(330,402,{face:-PI/2}),seatNpc(440,402,{face:-PI/2,style:'long',male:false}));
  S.acts.push({label:'Nöbetçi Memur Hakan',x:410,y:236,r:52,pri:4,fn:function(){ memurMenu(S); }});
  S.acts.push({label:'Komiser Rıza',x:715,y:130,r:46,pri:4,fn:function(){ komiserMenu(S); }});
  S.acts.push({label:'Nezarethane: Cemal',x:120,y:186,r:44,pri:3.5,fn:function(){ cemalTalk(S); }});
  S.acts.push({label:'Aranıyor panosu / sicil',x:390,y:380,r:40,pri:2.5,fn:sicilMenu});
  S.update=function(dt){ if(Math.random()<dt*0.05&&!S.cemal.say) say(S.cemal,pk(['Memur bey ben masumum... biraz da şarkı söyledim.','Bana bir çay söyleyin, anlatacaklarım var.','Bir sır vereyim mi? Yok, vermem. Çay gelirse veririm.']),3);
    if(Math.random()<dt*0.03&&!S.memur.say) say(S.memur,pk(['Sıra numarası alın lütfen.','Telsiz: "Merkez, Çınaraltı\'nda trafik kazası."','Kimlik fotokopisi yanınızda mı?']),3);
    chatter(S,dt,0.01,['Bisikletim çalındı, üç gündür buradayım.','Komşum gece davul çalıyor, şikâyetim var.','Cüzdanımı bulan olmuş, almaya geldim.'],function(n){ return n.sit&&!n.staff; }); };
  S.sub=function(){ return 'Polis itibarın: '+(G.rep2Get?rep2Get('polis'):0); }; return S; }});
function memurMenu(S){ var h=Math.floor(G.heat||0), items=[];
  if(h>=3){ say(S.memur,'Bir dakika... sen aranmıyor muydun? EKİP!',3); setTimeout(function(){ if(INT()) I.exitInterior(function(){ crime(1); toast('Karakolda tanındın! Kaç!',3); }); },1500); return; }
  if(G.heat>0){ var c=300*Math.ceil(G.heat); items.push({t:'İfade ver, cezanı öde',d:'Aranma seviyesi sıfırlanır. Tutanak tutulur.',price:c,closeAfter:true,fn:function(){ heat=0; if(G.rep2) rep2('polis',2,'Karakolda ifade verip cezanı ödedin'); if(G.olayYaz) olayYaz('polis','Karakolda ifade verdin, '+fmtMoney(c)+' ceza ödedin'); say(S.memur,'Tamam, imzala şurayı. Bir daha görmeyeyim.',3); }});
    items.push({t:'Rüşvet teklif et',d:'Hakan dürüst biridir... ya da değildir?',closeAfter:true,fn:function(){ if(Math.random()<0.25){ if(!I.pay(150)){ toast('Paran yok.',2); return; } heat=0; say(S.memur,'Ben bir şey görmedim. Sen de görmedin.',3); if(G.rep2){ rep2('yeralti',2,'Memura rüşvet'); } if(G.olayYaz) olayYaz('polis','Memur Hakan\'a rüşvet verdin'); } else { say(S.memur,'Bu bir rüşvet teklifi mi?! Kayda geçiyorum!',3); crime(1); if(G.rep2) rep2('polis',-5,'Memura rüşvet teklif ettin'); } }}); }
  items.push({t:'Çete şikâyeti yap',d:'Polis +, yeraltı −. Günde bir.',closeAfter:true,fn:function(){ var s=ST(); if(s.sik===G.dayCount){ say(S.memur,'Bugün zaten bir dilekçe verdin.',2.6); return; } s.sik=G.dayCount; dirty(); if(G.rep2){ rep2('polis',3,'Çeteyi ihbar ettin'); rep2('yeralti',-4,'Muhbirlik dedikodusu'); } say(S.memur,'Dilekçeni aldım. Ekipler bakacak.',3); if(G.haber) haber('Karakola ihbar: çete operasyonu sinyali','Vatandaş ihbarı üzerine ekipler harekete geçti.','Asayiş'); }});
  items.push({t:'Kayıp eşya sor',d:'',closeAfter:true,fn:function(){ say(S.memur,pk(['Bir şemsiye, bir takma diş, bir de... martı tüyü var. Senin mi?','Kayıp defterinde adın yok. Şanslısın.']),3.4); }});
  openMenu({title:'Memur Hakan',sub:G.heat>0?'"Hakkında tutanak var. Ya ödersin ya da konuşuruz."':'"Buyrun, ne için geldiniz?"',col:'#3d7cff',items:items}); }
function komiserMenu(S){ var r=G.rep2Get?rep2Get('polis'):0, s=ST();
  if(r<8){ say(S.riza,'Seni tanımıyorum evlat. Temiz kal, sonra konuşuruz. (Polis itibarı 8+)',3.4); return; }
  openMenu({title:'Komiser Rıza',sub:'"Mahallede gözüm kulağım ol. Karşılığını alırsın."',col:'#3d7cff',items:[{t:'Muhbirlik görevi',d:'Şüpheli yeri gözetle, Kamera ile kanıt topla',closeAfter:true,fn:function(){ if(G.mission){ toast('Önce elindeki işi bitir.',2); return; }
      var cs=buildings.filter(function(b){ return b.kind==='containers'; }), b=cs.length?pk(cs):null, x=b?b.x+b.w/2:pl.x+500, y=b?b.y+b.h+40:pl.y;
      mission={kind:'is',title:'Muhbirlik: şüpheli konteyner',tx:x,ty:y,rad:70,time:240,total:240,reward:400,veh:null,offT:0,onDone:function(){ addMoney(400,pl.x,pl.y-20); s.muhbir++; dirty(); if(G.rep2){ rep2('polis',5,'Komiser Rıza\'ya kanıt'); rep2('yeralti',-5,'Muhbir diye fısıldıyorlar'); } if(G.defterYaz) defterYaz('ipucu','Konteyner limanda: gece kamyonla gelen kasalar, plakası kayıtsız. Rıza\'ya bildirdim.'); toast('Kanıt toplandı. Rıza: "Aferin evlat." +₺400',3.4); }};
      if(G.PHX&&PHX.setWP) PHX.setWP(x,y); toast('Rıza: "Limandaki konteynerlere bak. Kimseye görünme."',3.4); I.exitInterior(); }},{t:'Sohbet',closeAfter:true,fn:function(){ say(S.riza,pk(['Otuz yıldır bu mahalledeyim. Herkes birbirini tanır, kimse bir şey görmez.','Vedat\'ın arka odası... biliyorum. Zamanı gelecek.','Bayramda bile nöbetteyim. Çay içer misin?']),3.6); }}]}); }
function cemalTalk(S){ var s=ST(); if(!s.cemal){ s.cemal=1; dirty(); say(S.cemal,'Sana bir şey diyeyim... Eski Liman\'da gece yarısı yedi numaralı konteynerde ışık yanıyor. Kimse bilmiyor sanıyor!',4.2); if(G.defterYaz) defterYaz('ipucu','Sarhoş Cemal: Eski Liman, 7 numaralı konteyner, gece yarısı ışık.','cemal7'); toast('Defter\'e ipucu eklendi.',2.4); }
  else say(S.cemal,pk(['Çay gelmedi daha!','Ben buradan çıkınca sana rakı ısmarlayacağım. Söz.','Memur bey benim kankam aslında. Değil mi Hakan?']),3); }
function sicilMenu(){ var D=G.DN, L=(D&&D.olay||[]).filter(function(o){ return o.k==='polis'||o.k==='suc'||o.k==='kovalamaca'; }).slice(0,8), items=L.map(function(o){ return {t:o.x,d:o.t,closeAfter:false,fn:function(){}}; });
  if(!items.length) items.push({t:'Sicilin temiz görünüyor.',d:'Şimdilik.',fn:function(){}}); openMenu({title:'Sicil kaydın',sub:'Aranma: '+Math.floor(G.heat||0)+' yıldız · Polis itibarı '+(G.rep2Get?rep2Get('polis'):0),col:'#3d7cff',items:items}); }

// =============== 3) SIĞINAK ===============
mk('siginak',{name:'Sığınak',icon:'🛡️',col:'#7ad66a',glow:'rgba(120,220,100,1)',music:'rap',hours:null,isOpen:function(){ return true; },doorLabel:function(){ return ST().sig?'Sığınak':'Kiralık depo (₺2.500)'; },
  doorTry:function(){ var s=ST(); if(s.sig){ I.enterInterior('siginak'); return; } openMenu({title:'Kiralık bodrum depo',sub:'"Kapı çelik, komşu sağır, bekçi bende. Aylık değil, ömürlük. Nakit."',col:'#7ad66a',items:[{t:'Kirala ve sığınak yap',d:'Planlama, ekip, zula, uyku',price:2500,closeAfter:true,fn:function(){ s.sig=true; dirty(); toast('Sığınak artık senin! İçeride planlama masası seni bekliyor.',3.4); if(G.olayYaz) olayYaz('mulk','Değirmenbahçe\'de bodrum sığınak kiraladın'); if(G.defterYaz) defterYaz('not','Sığınak: Değirmenbahçe bodrum. Zula ve ekip burada.'); }},{t:'Vazgeç',closeAfter:true,fn:function(){}}]}); },
  build:function(){ var S=room(700,440,{px:{wall:'#5a5a58',wall2:'#3a3a3a',pat:'concrete',floor:'#4a4a48',fpat:'concrete',gloss:0.06,amb:'#a8a090',wains:0,oil:[[400,380]],
    walls:[{k:'board',x:300,y:12,w:60,h:34,n:9,t:'PLAN'},{k:'tv',x:120,y:20,w:26,h:16},{k:'shelf',x:470,y:14,w:50,h:24,fill:'box'},{k:'poster',x:220,y:18,w:16,h:22,col:'#2a2a2a',col2:'#7ad66a'},{k:'ac',x:620,y:12,w:30,h:10}],
    lights:[{k:'bulb',x:340,len:20,col:'#ffe0a0'},{k:'bulb',x:140,len:16,col:'#ffe0a0'},{x:560,w:24,col:'#c8f0ff'}],
    items:[{k:'maptable',x:270,y:170,w:150,d:70},{k:'locker',x:560,y:24,w:110,d:26,h:38,n:3,guns:true},{k:'sofa',x:40,y:50,w:130,d:36,col:'#4a3a2a'},{k:'crate',x:600,y:330,w:50,d:40,h:14},{k:'crate',x:620,y:290,w:36,d:30,h:10},
      {k:'box',x:40,y:300,w:110,d:60,h:5,top:'#5a6a7a',front:'#3a4a5a'},{k:'drum',x:200,y:420,col:'#6a2a2a'},{k:'drum',x:225,y:416,col:'#2a5a3a'},{k:'fridge',x:460,y:40,w:40,d:26,h:26},{k:'bigtv',x:105,y:110,h:0}]}});
  S.acts.push({label:'Planlama masası',x:345,y:260,r:56,pri:4,fn:planMenu});
  S.acts.push({label:'Silah dolabı',x:615,y:80,r:50,pri:4,fn:dolapMenu});
  S.acts.push({label:'Zula (para sakla)',x:95,y:380,r:44,pri:3.5,fn:zulaMenu});
  S.acts.push({label:'Kanepede uyu',x:105,y:110,r:44,pri:3.5,fn:uyu});
  S.acts.push({label:'Ekip',x:480,y:110,r:44,pri:3,fn:ekipMenu});
  var s=ST(); (s.ekip||[]).forEach(function(e,i){ S.npcs.push(I.mkNpc({name:e.n,x:180+i*90,y:330,col:e.col,style:e.st,face:-PI/2,staff:true})); });
  S.update=function(dt){ chatter(S,dt,0.02,['Plan sağlam abi, ben hazırım.','Polis frekansını dinliyorum, sessiz.','Bu iş bitince Bodrum\'a gidiyorum.','Çay koyayım mı reis?'],function(n){ return n.staff; }); };
  S.sub=function(){ return 'Zula: '+fmtMoney(ST().zula||0)+' · Ekip: '+(ST().ekip||[]).length+'/3'; }; return S; }});
function planMenu(){ var V=G.vurgunDbg, items=[];
  if(V&&V.menu) items.push({t:'Büyük İş: Merkez Şube',d:'Kasacı Rıza\'nın planı — hazırlık zinciri',closeAfter:true,fn:function(){ V.menu(); }});
  items.push({t:'Belediye ihaleleri',d:G.ihaleMenu?'Teklif ver, işi kap':'Yakında',dis:!G.ihaleMenu,closeAfter:!!G.ihaleMenu,fn:function(){ if(G.ihaleMenu) ihaleMenu(); else if(G.toast) toast('Belediye ihaleleri yakında açılıyor.',2); }});
  var D=G.DN, ip=(D&&D.defter||[]).filter(function(x){ return x.c==='ipucu'; }).slice(0,4); ip.forEach(function(x){ items.push({t:'İpucu: '+x.x.slice(0,46)+(x.x.length>46?'…':''),d:x.t,fn:function(){}}); });
  if(!items.length) items.push({t:'Masada henüz plan yok.',d:'Kahvehanenin arka odasında birileri büyük iş arıyor.',fn:function(){}});
  openMenu({title:'Planlama masası',sub:'Harita, iğneler, kırmızı ip. Her iş burada başlar.',col:'#7ad66a',items:items}); }
function dolapMenu(){ var items=[]; if(G.weapons||G.giveAmmo||G.WPN){}
  items.push({t:'Cephane ikmali',d:'Elindeki silaha tam şarjör',price:250,closeAfter:true,fn:function(){ var ok=false; try{ if(G.refillAmmo){ refillAmmo(); ok=true; } else if(G.pl&&pl.ammo!==undefined){ pl.ammo=Math.max(pl.ammo||0,60); ok=true; } else if(G.WS&&WS.ammo){ for(var k in WS.ammo) WS.ammo[k]=Math.max(WS.ammo[k],60); ok=true; } }catch(e){} toast(ok?'Şarjörler dolu.':'Önce silahçıdan bir silah al.',2.4); if(!ok) return false; }});
  items.push({t:'Çelik yelek',d:'Bir sonraki çatışmada +30 can',price:600,closeAfter:true,fn:function(){ pl.hp=Math.min(130,pl.hp+30); toast('Yelek giyildi.',2); }});
  openMenu({title:'Silah dolabı',sub:'Kilidin şifresi: annenin doğum günü. Tahmin edilemez.',col:'#7ad66a',items:items}); }
function zulaMenu(){ var s=ST(); openMenu({title:'Zula',sub:'Burada saklanan para ölünce/yakalanınca gitmez. Şu an: '+fmtMoney(s.zula||0),col:'#7ad66a',items:[500,2000,'hepsi'].map(function(v){ var n=v==='hepsi'?Math.floor(money):v; return {t:'Sakla: '+(v==='hepsi'?'hepsi ('+fmtMoney(n)+')':fmtMoney(n)),dis:money<n||n<=0,closeAfter:true,fn:function(){ if(money<n) return false; money-=n; s.zula=(s.zula||0)+n; dirty(); toast('Zulaya kondu.',1.6); }}; }).concat([{t:'Hepsini çek ('+fmtMoney(s.zula||0)+')',dis:!(s.zula>0),closeAfter:true,fn:function(){ addMoney(s.zula,pl.x,pl.y-20); s.zula=0; dirty(); }}])}); }
function uyu(){ var h=gameHour(), to=h>=6&&h<18?20:8; I.fadeTo(function(){ var cur=clockMin, tgt=to*60, add=(tgt-cur+1440)%1440; clockMin=tgt; if(clockMin<cur) dayCount++; pl.hp=100; toast('Uyudun. Saat '+(to<10?'0':'')+to+':00. Can doldu.',3); },'Zzz...',0.6); }
var EKIP=[{n:'Şoför Tayfun',d:'Kovalamacada direksiyon ustası',p:1500,col:'#2a4a6a',st:'short'},{n:'Elektrikçi Nevzat',d:'Alarm ve kamera işleri',p:2000,col:'#6a5a2a',st:'kasket'},{n:'Kabadayı Sedat',d:'Kapı tutar, kavga ayırır',p:1800,col:'#1a1a1a',st:'bald'},{n:'Hacker Elif',d:'İhale portalı, şifreler',p:2500,col:'#5a2a6a',st:'long'}];
function ekipMenu(){ var s=ST(); s.ekip=s.ekip||[]; openMenu({title:'Ekip ('+s.ekip.length+'/3)',sub:'İşler ve ihaleler için güvenilir adamlar. Bir kere ödersin, sonra paydan alırlar.',col:'#7ad66a',items:EKIP.map(function(e){ var has=s.ekip.some(function(q){ return q.n===e.n; });
  return {t:(has?'✓ ':'')+e.n,d:e.d,price:has?0:e.p,dis:has||s.ekip.length>=3,closeAfter:true,fn:function(){ s.ekip.push({n:e.n,col:e.col,st:e.st}); dirty(); toast(e.n+' ekibe katıldı. Sığınağa uğradığında burada olacak.',3); if(G.olayYaz) olayYaz('ekip',e.n+' ekibine katıldı'); }}; })}); }

// =============== 4) BYTE İNTERNET KAFE ===============
mk('netcafe',{name:'Byte İnternet Kafe',icon:'🖥️',col:'#3dd6ff',glow:'rgba(60,210,255,1)',music:'rap',hours:[10,3],build:function(){
  var S=room(760,440,{px:{wall:'#1a2440',wall2:'#10162a',pat:'tile',floor:'#1e1e2a',fpat:'tile',gloss:0.2,amb:'#7080b0',wains:12,
    walls:[{k:'neon',t:'BYTE NET',x:380,y:8,col:'#3dd6ff',s:2},{k:'poster',x:120,y:16,w:22,h:28,col:'#5a1a1a',col2:'#ffd23f',t:'CS'},{k:'poster',x:170,y:18,w:20,h:26,col:'#1a3a5a',col2:'#7ad66a',t:'LOL'},{k:'poster',x:560,y:16,w:22,h:28,col:'#3a1a5a',col2:'#ff5fc8',t:'FIFA'},
      {k:'menu',x:640,y:12,w:56,h:30,lines:['SAAT 10 TL','ÇAY 10','ENERJİ 40','TOST 50']},{k:'clock',x:300,y:30},{k:'ac',x:470,y:14,w:30,h:10},{k:'speakerw',x:230,y:20,w:10,h:14}],
    lights:[{x:200,w:24,col:'#a0e0ff'},{x:520,w:24,col:'#a0e0ff'}],
    items:[{k:'pcdesk',x:120,y:110,w:220,d:30,n:4},{k:'pcdesk',x:400,y:110,w:220,d:30,n:4},{k:'pcdesk',x:120,y:250,w:220,d:30,n:4},{k:'pcdesk',x:400,y:250,w:220,d:30,n:4},
      {k:'bar',x:600,y:350,w:130,d:34,h:15,top:'#2a2a34',front:'#1a1a24',led:'#3dd6ff',items:[[640,365,'kasa'],[700,365,'kahve']]},{k:'fridge',x:690,y:40,w:40,d:26,h:30,t:'COLA'},{k:'plant',x:40,y:420}]}});
  S.tolga=I.mkNpc({name:'Kafeci Tolga',x:665,y:340,col:'#2a2a2a',style:'long',face:PI/2,staff:true}); S.npcs.push(S.tolga);
  var kids=[[150,160],[205,160],[315,160],[430,160],[485,160],[595,160],[150,300],[260,300],[430,300],[540,300]], taken=[];
  kids.forEach(function(q,i){ if(i===8) return; var n=seatNpc(q[0],q[1],{face:-PI/2,col:pk(['#e84393','#0984e3','#2d3436','#d63031','#00b894']),style:pk(['short','long'])}); n.kid=true; S.npcs.push(n); });
  S.acts.push({label:'Boş bilgisayar (₺10/saat)',x:430,y:314,r:46,pri:4,fn:pcMenu});
  S.acts.push({label:'Kafeci Tolga',x:665,y:400,r:46,pri:3.5,fn:function(){ openMenu({title:'Kafeci Tolga',sub:'"Kulaklık ₺5 ekstra. Klavyeye çay dökersen yandın."',col:'#3dd6ff',items:[{t:'Çay',price:10,closeAfter:true,fn:function(){ heal(3); }},{t:'Enerji içeceği',d:'Bir süre daha hızlı koşarsın',price:40,closeAfter:true,fn:function(){ heal(5); G.__enerjiT=(G.time||0)+120; toast('Kalbin pır pır. 2 dk hızlısın.',2.4); }},{t:'Kaşarlı tost',price:50,closeAfter:true,fn:function(){ heal(15); }}]}); }});
  S.update=function(dt){ chatter(S,dt,0.03,['Abi bir saat daha yaz!','Lag var lag!','Ulti bende, bekleyin!','Annem aradı, kapatıyorum... şaka.','Kim aldı benim kulaklığı?','GG kolay.'],function(n){ return n.kid; }); };
  S.sub=function(){ return 'Saat ₺10 · Turnuva ödülü ₺300'; }; return S; }});
function pcMenu(){ if(!I.pay(10)){ toast('₺10 lazım.',2); return; } var items=[];
  items.push({t:'e-İhale: Belediye portalı',d:G.ihaleMenu?'Açık ihaleler, teklif ver':'Yakında',dis:!G.ihaleMenu,closeAfter:!!G.ihaleMenu,fn:function(){ if(G.ihaleMenu) ihaleMenu(); else if(G.toast) toast('e-İhale portalı yakında açılıyor.',2); }});
  items.push({t:'Refleks turnuvası (₺50 giriş)',d:'Kafedeki çocuklara karşı: kazanırsan ₺300',closeAfter:true,fn:function(){ if(!I.pay(50)){ toast('Giriş ₺50.',2); return false; } reflexGame(); }});
  items.push({t:'Cıvıl\'da gönderi paylaş',d:'Takipçi kazan (mahalle itibarı +)',closeAfter:true,fn:function(){ var s=ST(); if(s.civT===G.dayCount){ toast('Bugün zaten paylaştın, spam olur.',2.4); return; } s.civT=G.dayCount; dirty(); if(G.rep2) rep2('mahalle',2,'Cıvıl paylaşımın beğenildi'); toast('Gönderin '+ri(40,400)+' beğeni aldı!',2.6); }});
  items.push({t:'e-Devlet: sicil sorgula',d:'Polis kaydın',closeAfter:true,fn:sicilMenu});
  items.push({t:'Haber7 oku',closeAfter:true,fn:function(){ if(G.PHX&&PHX.launch){ PHX.open&&PHX.open(); PHX.launch('haber'); } }});
  openMenu({title:'Bilgisayar #7',sub:'Masaüstünde 40 tane "yeni klasör". Klasik.',col:'#3dd6ff',items:items}); }
function reflexGame(){ var R={ph:'wait',t:1.5+Math.random()*2.5,round:0,score:0,opp:0,msg:'Ekran YEŞİL olunca dokun! (5 tur)',rt:0};
  I.openOV({close:function(){ I.closeOV(); },upd:function(dt){ if(R.ph==='wait'){ R.t-=dt; if(R.t<=0){ R.ph='go'; R.rt=0; R.oppT=0.22+Math.random()*0.25; } } else if(R.ph==='go'){ R.rt+=dt; if(R.rt>R.oppT){ R.opp++; R.msg='Rakip daha hızlıydı ('+Math.round(R.oppT*1000)+' ms).'; next(); } } },
    tap:function(){ if(R.ph==='wait'){ R.opp++; R.msg='Erken bastın! Tur rakibin.'; I.rs('lose'); next(); } else if(R.ph==='go'){ R.score++; R.msg='Süper! '+Math.round(R.rt*1000)+' ms'; I.rs('win'); next(); } else if(R.ph==='done') I.closeOV(); },
    draw:function(){ var P=I.ovPanel('Refleks Turnuvası','#3dd6ff'); ctx.fillStyle=R.ph==='go'?'#2ecc71':R.ph==='done'?'#2a2035':'#8a1a2a'; ctx.fillRect(P.x+20,P.y+46,P.w-40,P.h-100);
      I.label(R.ph==='go'?'ŞİMDİ!':R.ph==='done'?(R.score>R.opp?'KAZANDIN! +₺300':'Kaybettin. Çocuklar gülüyor.'):'Bekle...',P.x+P.w/2,P.y+P.h/2-10,28,'#fff'); I.label(R.msg,P.x+P.w/2,P.y+P.h/2+28,13,'#ffe9a0');
      I.label('Sen '+R.score+' — '+R.opp+' Rakip · Tur '+Math.min(5,R.round+1)+'/5',P.x+P.w/2,P.y+P.h-34,14,'#cfe8ff'); }});
  function next(){ R.round++; if(R.round>=5||R.score>=3||R.opp>=3){ R.ph='done'; if(R.score>R.opp){ I.gain(300); if(G.rep2) rep2('mahalle',1,'İnternet kafe turnuvası'); } return; } R.ph='wait'; R.t=1.2+Math.random()*2.5; } }

// =============== 5) BEKİR USTA OTO TAMİR ===============
mk('tamirci',{name:'Bekir Usta Oto Tamir',icon:'🔧',col:'#f4b03e',glow:'rgba(255,190,60,1)',music:'halk',hours:[8,21],build:function(){
  var S=room(820,480,{px:{wall:'#4a5058',wall2:'#2a2e34',pat:'concrete',floor:'#3a3c40',fpat:'concrete',gloss:0.22,amb:'#a8a8b8',wains:0,oil:[[410,260],[300,330],[560,400]],
    walls:[{k:'neon',t:'BEKİR USTA',x:180,y:8,col:'#f4b03e',s:2},{k:'tools',x:60,y:22,w:70,h:30},{k:'rolldoor',x:580,y:14,w:110,col:'#5a6270'},{k:'shelf',x:400,y:14,w:60,h:30,fill:'tool'},{k:'poster',x:330,y:18,w:18,h:24,col:'#c8a020',col2:'#1a1a1a',t:'YAĞ'},{k:'clock',x:510,y:20},{k:'tools',x:720,y:24,w:60,h:28}],
    lights:[{x:200,w:40},{x:420,w:40},{x:650,w:40}],
    items:[{k:'lift',x:300,y:160,w:230,d:60,car:'#2a8a8a',spark:true},{k:'tires',x:80,y:250,n:5},{k:'tires',x:110,y:262,n:3},{k:'drum',x:720,y:300,col:'#c8302a'},{k:'drum',x:745,y:310,col:'#2a6a9a'},
      {k:'desk',x:60,y:60,w:150,d:36,top:'#6a5a4a',front:'#4a3a2a',papers:true},{k:'locker',x:230,y:24,w:50,d:22,h:34,n:2},{k:'crate',x:640,y:400,w:44,d:36,h:12}]}});
  S.solids.push({x:300,y:160,w:230,h:60});
  S.bekir=I.mkNpc({name:'Bekir Usta',x:250,y:230,col:'#2a4a7a',pants:'#2a4a7a',style:'kasket',width:1.2,face:0,staff:true,hair:'#5a5a5a'});
  S.emre=I.mkNpc({name:'Çırak Emre',x:420,y:236,col:'#2a4a7a',pants:'#2a4a7a',style:'short',face:-PI/2,staff:true}); S.npcs.push(S.bekir,S.emre);
  S.acts.push({label:'Bekir Usta: arabam',x:250,y:270,r:50,pri:4,fn:function(){ ustaMenu(S); }});
  S.acts.push({label:'Çırak Emre',x:420,y:280,r:40,pri:3,fn:function(){ say(S.emre,pk(['Usta "anahtar 13" diyor, ben 12 veriyorum. Her gün.','Abi şu arabanın balatası bitmiş, sesinden belli.','Bir gün kendi dükkânımı açacağım. "Emre Usta". Güzel değil mi?']),3.4); }});
  S.update=function(dt){ if(Math.random()<dt*0.05&&!S.bekir.say) say(S.bekir,pk(['Emre! Kriko!','Bu motoru Japon yapmış, Bekir tamir eder.','Yağını değiştirmezsen motor sana küser.']),3); };
  S.sub=function(){ return 'Tamir · Boya · Hurda alımı'; }; return S; }});
function ustaMenu(S){ var v=nearCar(), items=[];
  if(v){ var mx=(v.P&&v.P.hp)||100, dmg=Math.max(0,mx-v.hp), c=Math.max(50,Math.round(dmg*4/10)*10);
    items.push({t:'Tamir et',d:dmg<1?'Araç zaten sapasağlam':'Hasar %'+Math.round(dmg/mx*100)+' — kaporta + motor',price:dmg<1?0:c,dis:dmg<1,closeAfter:true,fn:function(){ v.hp=mx; v.dead=false; v.smoke=0; v.dmgVis=0; toast('Bekir Usta: "Sıfır gibi oldu. Bir dahakine kaldırıma dikkat."',3); if(G.rep2) rep2('esnaf',1,'Bekir Usta\'da tamir'); }});
    if(G.boyaciMenu) items.push({t:'Modifiye / boya',d:'Sanayi menüsü: boya, jant, motor',closeAfter:true,fn:function(){ setTimeout(function(){ boyaciMenu(); },60); }});
    if(!v.owned) items.push({t:'Hurdaya sat (soru sorulmaz)',d:'Araç senin değil gibi... Bekir görmezden gelir.',closeAfter:true,fn:function(){ var p=Math.round(((v.P&&v.P.hp)||100)*6+ri(200,600)); addMoney(p,pl.x,pl.y-20); v.dead=true; v.gone=true; try{ var ix=vehicles.indexOf(v); if(ix>=0) vehicles.splice(ix,1); }catch(e){} if(G.rep2){ rep2('yeralti',2,'Çalıntı aracı hurdaya sattın'); rep2('polis',-1,null); } toast('Bekir: "Ben bir şey görmedim. Parçalarını yarına kadar dağıtırız." +'+fmtMoney(p),3.6); }}); }
  else items.push({t:'Önce arabanı kapının önüne getir.',d:'Dükkân kapısına 15 metre yakın olmalı.',fn:function(){}});
  items.push({t:'Hurda işi al',d:'İstenen tipte bir araç getir, iyi para',closeAfter:true,fn:function(){ var tp=pk(['spor','kamyonet','taksi']); var nm={spor:'spor araba',kamyonet:'kamyonet',taksi:'taksi'}[tp]; ST().hurda=tp; dirty(); if(G.defterYaz) defterYaz('is','Bekir Usta '+nm+' istiyor. Kapıya getir, "Hurdaya sat" de. Ekstra +₺800.','hurda'); toast('Bekir: "Bana bir '+nm+' lazım. Nereden bulduğunu sormam."',3.4); }});
  openMenu({title:'Bekir Usta',sub:v?'Kapıda: '+(v.name||v.type||'araç')+(v.owned?' (senin)':''):'"Araba nerede evlat? Ben sihirbaz değilim."',col:'#f4b03e',items:items}); }
function nearCar(){ var D=DEFS.tamirci.door, best=null, bd=260; if(!D||!G.vehicles) return null; vehicles.forEach(function(v){ if(v.dead||v.boat) return; var d=dist(v.x,v.y,D.x,D.y); if(d<bd){ bd=d; best=v; } }); if(best&&ST().hurda&&best.type===ST().hurda&&!best.owned){ best._hurdaBonus=true; } return best; }

// =============== 6) ŞİFA HASTANESİ ACİL ===============
mk('hastane',{name:'Şifa Hastanesi Acil',icon:'🏥',col:'#e8434f',glow:'rgba(255,80,90,1)',music:null,hours:null,isOpen:function(){ return true; },build:function(){
  var S=room(820,480,{px:{wall:'#e8eef0',wall2:'#8ab8c8',pat:'tile',floor:'#c8d0d0',fpat:'tile',gloss:0.3,amb:'#e0e8f0',wains:20,
    walls:[{k:'cross',x:120,y:14,w:16,h:16},{k:'neon',t:'ACİL',x:120,y:38,col:'#e8434f',s:1},{k:'curtain',x:470,y:16,w:40,col:'#7aa8c8'},{k:'curtain',x:590,y:16,w:40,col:'#7aa8c8'},{k:'curtain',x:710,y:16,w:40,col:'#7aa8c8'},
      {k:'poster',x:250,y:18,w:20,h:24,col:'#f3f3f3',col2:'#5ab4e8',t:'EL'},{k:'clock',x:330,y:20},{k:'board',x:360,y:22,w:40,h:24,n:5,t:'NÖBET'},{k:'window',x:180,y:16,w:28,h:20}],
    lights:[{x:150,w:40},{x:400,w:40},{x:640,w:40}],
    items:[{k:'desk',x:70,y:200,w:170,d:40,mon:true,papers:true,t:'DANIŞMA',top:'#f3f3f3',front:'#5ab4e8'},{k:'bed',x:470,y:60,w:90,d:44,iv:true,mon:true},{k:'bed',x:590,y:60,w:90,d:44,iv:true},{k:'bed',x:710,y:60,w:90,d:44,mon:true},
      {k:'chairs',x:300,y:360,n:5,dx:26,col:'#3a7ab8'},{k:'chairs',x:300,y:430,n:5,dx:26,col:'#3a7ab8'},{k:'fridge',x:40,y:40,w:44,d:26,h:30,t:'İLAÇ'},{k:'plant',x:780,y:430},{k:'box',x:560,y:300,w:80,d:40,h:12,top:'#e8e8e8',front:'#9aa3ad'}]}});
  S.selin=I.mkNpc({name:'Hemşire Selin',x:155,y:184,col:'#f3f3f3',pants:'#f3f3f3',male:false,style:'long',face:PI/2,staff:true});
  S.kemal=I.mkNpc({name:'Dr. Kemal',x:520,y:150,col:'#f8f8f8',pants:'#3a5a8a',style:'short',hair:'#7a7a7a',staff:true});
  S.nadide=I.mkNpc({name:'Nadide Teyze',x:515,y:78,col:'#8ab8d8',style:'long',male:false,age:'yasli',hair:'#e0e0e0',sit:true,face:0,staff:true});
  S.npcs.push(S.selin,S.kemal,S.nadide,I.mkNpc({x:635,y:78,col:'#8ab8d8',sit:true,face:0,staff:true,style:'bald'}));
  [[300,350],[352,350],[404,350],[326,420],[430,420]].forEach(function(q){ var n=seatNpc(q[0],q[1],{face:-PI/2}); n.bekle=true; S.npcs.push(n); });
  S.acts.push({label:'Hemşire Selin: muayene',x:155,y:262,r:50,pri:4,fn:function(){ var miss=Math.max(0,100-pl.hp), c=Math.max(0,Math.round(miss*3/10)*10); openMenu({title:'Acil Servis',sub:miss<1?'"Turp gibisiniz. Sıra bekleyenlere ayıp oluyor."':'"Tansiyon, nabız, bir de serum. Geçmiş olsun."',col:'#e8434f',items:[{t:'Muayene + tedavi',d:'Can tamamen dolar',price:c,dis:miss<1,closeAfter:true,fn:function(){ pl.hp=100; toast('Tedavi edildin. Geçmiş olsun.',2.4); }},{t:'İlk yardım çantası',d:'Canın %30 altına inince otomatik kullanılır (+40)',price:150,closeAfter:true,fn:function(){ if(G.invAdd) invAdd({n:'İlk yardım çantası',cat:'ilkyardim',base:100,paid:150}); toast('Çanta envanterde. Can azalınca kendiliğinden açılır.',3); }},
    {t:'Kan bağışı',d:'Günde bir. −15 can, mahalle ve esnaf itibarı +',closeAfter:true,fn:function(){ var s=ST(); if(s.kan===G.dayCount){ say(S.selin,'Bugün zaten verdiniz. Bir bardak ayran için, gidin.',3); return; } if(pl.hp<40){ say(S.selin,'Bu halinizle mi? Önce kendinize bakın.',3); return; } s.kan=G.dayCount; dirty(); pl.hp-=15; if(G.rep2){ rep2('mahalle',3,'Kan bağışı'); rep2('esnaf',1,null); } say(S.selin,'Bir hayat kurtardınız. Kurabiye alın!',3); if(G.olayYaz) olayYaz('iyilik','Şifa Hastanesi\'nde kan bağışladın'); }}]}); }});
  S.acts.push({label:'Nadide Teyze',x:515,y:126,r:44,pri:3.5,fn:function(){ teyze(S); }});
  S.update=function(dt){ var k=S.kemal; if(!k.going&&Math.random()<dt*0.2) I.npcGo(k,pk([515,635,755]),pk([140,160]),40);
    chatter(S,dt,0.014,['Üç saattir bekliyorum!','Sıra kimde?','Doktor bey bir bakar mısınız?','Kolum kırık sanırım. Ya da değil.','Çocuğum ateşlendi...'],function(n){ return n.bekle; }); };
  S.sub=function(){ return 'Can: '+Math.round(pl.hp)+'/100'; }; return S; }});
function teyze(S){ var s=ST(), D=G.DN, bk=D&&D.inv.filter(function(i){ return i.cat==='baklava'; })[0];
  if(s.teyze===0){ s.teyze=1; dirty(); say(S.nadide,'Evladım, torunum İstanbul\'da, gelemiyor. Canım Gül Pastanesi\'nin baklavasını çekti... Getirir misin?',4.4); if(G.defterYaz) defterYaz('is','Nadide Teyze (hastane) Gül Pastanesi\'nden baklava istiyor.','teyze'); }
  else if(s.teyze===1&&bk){ s.teyze=2; dirty(); invDel(bk.id); say(S.nadide,'Aaa! Allah razı olsun yavrum. Al şunu, dedenin saati. Bana hep şans getirdi.',4.2); addMoney(500,pl.x,pl.y-20); if(G.rep2) rep2('mahalle',5,'Nadide Teyze\'yi sevindirdin'); if(G.invAdd) invAdd({n:'Dedenin cep saati',cat:'antika',base:1200,paid:0}); if(G.defterYaz) defterYaz('is','Nadide Teyze\'ye baklava götürdüm. Bana dedenin cep saatini verdi.','teyze'); if(G.olayYaz) olayYaz('iyilik','Hastanedeki Nadide Teyze\'ye baklava götürdün',{big:true}); }
  else if(s.teyze===1) say(S.nadide,'Baklava... Gül Pastanesi\'nin olsun ama. Başkası olmaz.',3);
  else say(S.nadide,pk(['Torunum aradı, seni anlattım!','Sen iyi çocuksun, belli.','Doktor yarın taburcu diyor. Görürsün, düğünde oynarım.']),3.2); }
// ilk yardım çantası: can %30 altına inince otomatik
G.updHooks.push(function(dt){ var D=G.DN; if(!D||pl.dead||pl.hp>=30||pl.hp<=0) return; var k=D.inv.filter(function(i){ return i.cat==='ilkyardim'; })[0]; if(!k) return; invDel(k.id); pl.hp=Math.min(100,pl.hp+40); toast('İlk yardım çantası açıldı: +40 can',2.6); });

// =============== 7) PLAKÇI SABRİ ===============
var PLAK=[['Anadolu Rock Derlemesi','yaygın',60,160],['Arabesk 45\'lik','yaygın',40,120],['Kantolar 1978','yaygın',50,140],['Psikedelik Anadolu (ilk baskı)','nadir',400,900],['Bozkır Türküleri (imzalı)','nadir',500,1200],['Gece Kulübü Funk 1974','nadir',350,800],['Kayıp Master Bant — 1971','çok nadir',2500,5000]];
mk('plakci',{name:'Plakçı Sabri',icon:'💿',col:'#9b59b6',glow:'rgba(170,90,220,1)',music:'halk',hours:[11,21],build:function(){
  var S=room(700,420,{px:{wall:'#6a3a2a',wall2:'#3a2014',pat:'wood',floor:'#5a3a24',fpat:'wood',gloss:0.12,amb:'#d0a888',wains:18,
    walls:[{k:'neon',t:'PLAKÇI SABRİ',x:350,y:6,col:'#9b59b6',s:2},{k:'shelf',x:30,y:14,w:90,h:40,fill:'record'},{k:'shelf',x:500,y:14,w:150,h:40,fill:'record'},{k:'poster',x:180,y:16,w:22,h:28,col:'#c8601a',col2:'#f4d03f',t:'ROCK'},
      {k:'poster',x:230,y:18,w:20,h:26,col:'#1a3a5a',col2:'#e8434f',t:'45'},{k:'frame',x:290,y:22,w:20,h:16,bg:'#2a2a2a'},{k:'clock',x:420,y:24}],
    lights:[{k:'pend',x:180,len:18,col:'#ffc880',shade:'#6a2a5a'},{k:'pend',x:350,len:18,col:'#ffc880',shade:'#6a2a5a'},{k:'pend',x:520,len:18,col:'#ffc880',shade:'#6a2a5a'}],
    items:[{k:'bins',x:200,y:170,w:120,d:40},{k:'bins',x:380,y:170,w:120,d:40},{k:'bar',x:40,y:90,w:130,d:40,h:15,top:'#6a3a1a',front:'#4a2410',items:[[80,108,'kasa']]},{k:'gramofon',x:560,y:90,w:60,d:30},
      {k:'glass',x:540,y:250,w:130,d:90,h:30,solid:false},{k:'plant',x:40,y:380},{k:'bins',x:250,y:300,w:110,d:36}]}});
  S.solids.push({x:540,y:250,w:130,h:6},{x:540,y:250,w:6,h:90});
  S.sabri=I.mkNpc({name:'Plakçı Sabri',x:100,y:76,col:'#7a4a8a',style:'long',hair:'#c8c8c8',age:'yasli',face:PI/2,staff:true}); S.npcs.push(S.sabri, I.mkNpc({x:260,y:230,col:'#2a6a6a',face:-PI/2,style:'long',male:false}));
  S.acts.push({label:'Plak karıştır (₺80)',x:320,y:236,r:60,pri:4,fn:plakKaristir});
  S.acts.push({label:'Sabri abi: plak sat / sohbet',x:100,y:150,r:48,pri:4,fn:function(){ sabriMenu(S); }});
  S.acts.push({label:'Dinleme kabini',x:610,y:300,r:50,pri:3.5,fn:function(){ openMenu({title:'Dinleme kabini',sub:'Kulaklığı tak, dünyayı kapat.',col:'#9b59b6',items:[['halk','Bozkır türküleri'],['arabesk','Arabesk 45\'likler'],['pop','70\'ler pop'],['rap','Yeni çıkanlar: rap']].map(function(q){ return {t:q[1],closeAfter:true,fn:function(){ G.__radioForce=q[0]; toast('Kabin: '+q[1]+' çalıyor.',2); }}; })}); }});
  S.update=function(dt){ if(Math.random()<dt*0.04&&!S.sabri.say) say(S.sabri,pk(['Bu plak benden yaşlı, sen de saygı göster.','Dijital ses mi? O ses değil evlat, o veri.','O kutunun dibinde bir ilk baskı var, bulan alır.']),3.2); };
  S.sub=function(){ var D=G.DN, n=D?D.inv.filter(function(i){ return i.cat==='plak'; }).length:0; return 'Koleksiyonun: '+n+' plak'; }; return S; }});
function plakKaristir(){ if(!I.pay(80)){ toast('₺80 lazım.',2); return; } var r=Math.random(), pool=PLAK.filter(function(p){ return r<0.03?p[1]==='çok nadir':r<0.2?p[1]==='nadir':p[1]==='yaygın'; }), p=pk(pool), val=ri(p[2],p[3]);
  if(G.invAdd) invAdd({n:p[0],cat:'plak',base:val,paid:80,rar:p[1]}); toast((p[1]==='yaygın'?'Buldun: ':'VAY! '+p[1].toUpperCase()+': ')+p[0]+' (değeri ~'+fmtMoney(val)+')',3.6); I.rs(p[1]==='yaygın'?'chip':'win');
  if(p[1]!=='yaygın'){ if(G.olayYaz) olayYaz('alsat','Plakçıda '+p[1]+' plak buldun: '+p[0],{big:p[1]==='çok nadir'}); var off=Math.round(val*(1.3+Math.random()*0.4)); setTimeout(function(){ if(G.smsGel) smsGel('Koleksiyoncu Vural','Duydum ki "'+p[0]+'" sendeymiş. '+fmtMoney(off)+' veririm, nakit. Ne dersin?',{unknown:true,acts:[{t:'Sat ('+fmtMoney(off)+')',fn:function(){ var D=G.DN, it=D&&D.inv.filter(function(i){ return i.cat==='plak'&&i.n===p[0]; })[0]; if(!it){ smsGel('Koleksiyoncu Vural','Plak sende değil mi artık? Yazık.',{}); return; } invDel(it.id); addMoney(off,pl.x,pl.y-20); smsGel('Koleksiyoncu Vural','Para hesabında. Başka bulursan önce bana!',{}); }},{t:'Satmam',fn:function(){ smsGel('Koleksiyoncu Vural','Fikrin değişirse bu numara.',{}); }}]}); },45000+Math.random()*60000); } }
function sabriMenu(S){ var D=G.DN, L=D?D.inv.filter(function(i){ return i.cat==='plak'; }):[]; var items=L.map(function(it){ var p=Math.round(it.base*(it.rar==='yaygın'?0.7:0.9)/10)*10; return {t:'Sat: '+it.n,d:it.rar+' — Sabri '+fmtMoney(p)+' veriyor',closeAfter:true,fn:function(){ invDel(it.id); addMoney(p,pl.x,pl.y-20); say(S.sabri,it.rar==='yaygın'?'Bunu rafa koyarım, biri alır.':'Bunu satma derdim ama... neyse, emin ellerde.',3); }}; });
  items.push({t:'Sohbet et',closeAfter:true,fn:function(){ say(S.sabri,pk(['1974\'te bu dükkânı açtığımda sokakta tek araba yoktu. Şimdi park yeri yok.','Plak dönerken iğneyi dinle. Cızırtı, zamanın sesi.','Koleksiyoncular kurt gibidir. Nadir plak bulursan telefonun susmaz.']),4); }});
  openMenu({title:'Plakçı Sabri',sub:'"Ne arıyorsun? Yoksa sen mi aranıyorsun?"',col:'#9b59b6',items:items}); }

// =============== 8) GÜL PASTANESİ ===============
var TATLI=[{n:'Fıstıklı baklava (porsiyon)',p:90,h:15},{n:'Profiterol',p:70,h:12},{n:'Ekler',p:30,h:6},{n:'Kazandibi',p:60,h:10},{n:'Türk kahvesi + lokum',p:45,h:5}];
mk('pastane',{name:'Gül Pastanesi',icon:'🍰',col:'#ff8ac8',glow:'rgba(255,140,200,1)',music:'pop',hours:[7,22],build:function(){
  var S=room(700,420,{px:{wall:'#f3d8e0',wall2:'#c87a9a',pat:'damask',floor:'#e8e0e8',floor2:'#a87a9a',fpat:'checker',gloss:0.25,amb:'#f0e0e8',wains:18,
    walls:[{k:'neon',t:'GÜL PASTANESİ',x:350,y:6,col:'#ff5fa8',s:2},{k:'menu',x:560,y:14,w:60,h:36,lines:['TATLILAR','BAKLAVA 90','PROFİTEROL 70','EKLER 30','KAZANDİBİ 60']},{k:'mirror',x:180,y:18,w:30,h:24},{k:'frame',x:470,y:18,w:20,h:16,bg:'#f8e8a0'},{k:'clock',x:250,y:22},{k:'window',x:640,y:16,w:36,h:26}],
    lights:[{k:'pend',x:150,len:16,col:'#fff0d0',shade:'#e8a0c0'},{k:'pend',x:350,len:16,col:'#fff0d0',shade:'#e8a0c0'},{k:'pend',x:550,len:16,col:'#fff0d0',shade:'#e8a0c0'}],
    items:[{k:'vitrine',x:40,y:50,w:210,d:40,fill:'cake'},{k:'vitrine',x:270,y:50,w:170,d:40,fill:'baklava'},{k:'bar',x:460,y:50,w:120,d:40,h:15,top:'#f3e8e0',front:'#c87a9a',items:[[500,70,'kahve'],[550,70,'kasa']]},
      {k:'table',x:170,y:270,w:50,d:40,top:'#f8f8f8',front:'#c8c0c8',on:'pasta'},{k:'table',x:350,y:270,w:50,d:40,top:'#f8f8f8',front:'#c8c0c8',on:'pasta'},{k:'table',x:530,y:270,w:50,d:40,top:'#f8f8f8',front:'#c8c0c8'},{k:'plant',x:660,y:390},{k:'plant',x:40,y:390}]}});
  S.gul=I.mkNpc({name:'Gül Hanım',x:300,y:36,col:'#ff8ac8',pants:'#f3f3f3',male:false,style:'long',hair:'#6a3a1a',face:PI/2,staff:true}); S.npcs.push(S.gul,seatNpc(150,252),seatNpc(375,252,{male:false,style:'long'}));
  S.acts.push({label:'Vitrin: tatlı al',x:250,y:130,r:70,pri:4,fn:function(){ openMenu({title:'Gül Pastanesi',sub:'"Bugünkü baklava sabah 5\'te açıldı. Kırk kat, el açması."',col:'#ff8ac8',items:TATLI.map(function(t){ return {t:t.n,d:'+'+t.h+' can',price:t.p,closeAfter:true,fn:function(){ heal(t.h); say(S.gul,'Afiyet olsun canım!',2.4); }}; }).concat([{t:'Paket baklava (hediyelik)',d:'Envantere: biri bekliyor olabilir...',price:250,closeAfter:true,fn:function(){ if(G.invAdd) invAdd({n:'Paket baklava',cat:'baklava',base:200,paid:250}); say(S.gul,'Kurdeleli yaptım. Kime gidiyor? Söyleme, anladım.',3); }}])}); }});
  S.acts.push({label:'Gül Hanım: pasta teslimatı',x:520,y:130,r:50,pri:3.5,fn:function(){ openMenu({title:'Pasta teslimatı',sub:'"Üç katlı düğün pastası. Çukura girersen düğün iptal, ona göre."',col:'#ff8ac8',items:[{t:'Teslimatı al',d:'Zamana karşı + aracı hasar alırsa pasta ezilir',closeAfter:true,fn:function(){ deliverJob({title:'Düğün pastası',who:'Gelin hanım',pay:ri(220,320),fragile:12,warn:'Kutudan "çıt" diye bir ses geldi... pasta!',broken:'Pastanın kreması kapağa yapışmış... Yine de sağ ol.',start:'Gül Hanım: "Yavaş sür ama geç kalma! Düğün başlıyor."'}); I.exitInterior(); }},{t:'Şimdi değil',closeAfter:true,fn:function(){}}]}); }});
  S.update=function(dt){ chatter(S,dt,0.012,['Bu profiterol rüya gibi.','Diyete yarın başlıyorum.','Bir kahve daha alabilir miyiz?'],function(n){ return n.sit; }); };
  S.sub=function(){ return 'Taze: baklava, profiterol, ekler'; }; return S; }});

// =============== 9) BALIKÇI DURSUN REİS ===============
function balikFiyat(){ var d=G.dayCount||0, h=gameHour(), m=new Date().getMonth(), L=[['Hamsi',m>=10||m<=1?80:160],['İstavrit',110],['Çipura',260],['Levrek',280],['Lüfer',m>=8&&m<=11?420:0],['Palamut',m>=8&&m<=11?220:0]];
  return L.filter(function(q){ return q[1]>0; }).map(function(q,i){ var s=Math.sin((d+1)*12.9898+i*78.233)*43758.5; s-=Math.floor(s); var p=Math.round(q[1]*(0.8+s*0.45)*(h<9?0.85:1)/5)*5; return {n:q[0],p:p}; }); }
mk('balikci',{name:'Balıkçı Dursun Reis',icon:'🐟',col:'#5ab4e8',glow:'rgba(90,180,240,1)',music:'halk',hours:[6,20],build:function(){
  var S=room(720,420,{px:{wall:'#d8e8ee',wall2:'#3a6a8a',pat:'tile',floor:'#7a8a90',fpat:'tile',gloss:0.4,amb:'#c8d8e0',wains:22,
    walls:[{k:'neon',t:'DURSUN REİS',x:360,y:6,col:'#5ab4e8',s:2},{k:'net',x:40,y:12,w:60,h:30},{k:'fishsign',x:130,y:18,w:30,h:14},{k:'board',x:560,y:16,w:50,h:30,n:6,t:'GÜNÜN'},{k:'window',x:640,y:14,w:40,h:24},{k:'clock',x:250,y:20},{k:'tr',x:470,y:18,w:18,h:12}],
    lights:[{k:'bulb',x:180,len:18,col:'#fff4d0'},{k:'bulb',x:380,len:18,col:'#fff4d0'},{k:'bulb',x:560,len:18,col:'#fff4d0'}],
    items:[{k:'ice',x:70,y:70,w:250,d:46},{k:'ice',x:350,y:70,w:200,d:46},{k:'tank',x:590,y:50,w:90,d:30,h:22},{k:'crate',x:80,y:320,w:46,d:36,h:12},{k:'crate',x:130,y:330,w:40,d:30,h:10},{k:'drum',x:640,y:340,col:'#3a6a8a'},{k:'plant',x:40,y:390}]}});
  S.dursun=I.mkNpc({name:'Dursun Reis',x:300,y:52,col:'#2a4a6a',style:'kasket',hair:'#c8c8c8',width:1.25,face:PI/2,staff:true,job:'esnaf'});
  S.cirak=I.mkNpc({name:'Çırak Yusuf',x:450,y:52,col:'#e8e8e8',style:'short',face:PI/2,staff:true}); S.npcs.push(S.dursun,S.cirak);
  S.acts.push({label:'Tezgâh: balık',x:300,y:150,r:70,pri:4,fn:function(){ tezgah(S); }});
  S.acts.push({label:'Dursun Reis: toptan kasa',x:460,y:150,r:50,pri:3.5,fn:function(){ var h=gameHour(), c=h<9?300:420; openMenu({title:'Toptan kasa',sub:'"Sabah halinden yeni geldi. Lokantacılar öğlene kadar alır, sonra para etmez."'+(h<9?' (sabah fiyatı!)':''),col:'#5ab4e8',items:[{t:'Bir kasa karışık balık',d:'Celal Usta\'ya 14:00\'ten önce sat: ~'+fmtMoney(c*1.5),price:c,closeAfter:true,fn:function(){ if(G.invAdd) invAdd({n:'Kasa balık',cat:'balik_kasa',base:c,paid:c,day:G.dayCount}); if(G.defterYaz) defterYaz('is','Kasa balık aldım ('+fmtMoney(c)+'). Öğleden önce Kebapçı Celal\'e satarsam kâr.','kasabalik'); toast('Kasa envanterde. Taze tutmak için acele et!',2.8); }},{t:'Pazarlık: "Son fiyat reis?"',closeAfter:true,fn:function(){ var r=(G.rep2Get?rep2Get('esnaf'):0); if(Math.random()<0.35+r/100){ say(S.dursun,'Hadi senin hatırına '+fmtMoney(c-60)+'. Kimseye söyleme.',3.4); if(money>=c-60){ money-=(c-60); if(G.invAdd) invAdd({n:'Kasa balık',cat:'balik_kasa',base:c,paid:c-60,day:G.dayCount}); } } else say(S.dursun,'Reis olan ben miyim sen mi? Fiyat belli evlat.',3); }}]}); }});
  S.update=function(dt){ if(Math.random()<dt*0.06&&!S.dursun.say) say(S.dursun,pk(['Taze bunlar taze! Gözüne bak, parlıyor!','Hamsi Karadeniz\'den, gönlüm İstanbul\'dan!','Lüfer mevsimi kaçmaz, kaçan pişman olur!','Temizleyelim mi abla?']),3); };
  S.sub=function(){ var f=balikFiyat()[0]; return 'Bugün '+f.n.toLowerCase()+' '+fmtMoney(f.p)+'/kg'+(gameHour()<9?' · sabah fiyatı':''); }; return S; }});
function tezgah(S){ var L=balikFiyat(); openMenu({title:'Dursun Reis\'in tezgâhı',sub:'Fiyatlar her gün değişir; sabah 09:00\'dan önce %15 ucuz.',col:'#5ab4e8',items:[{t:'Balık ekmek (hemen ye)',d:'+20 can',price:60,closeAfter:true,fn:function(){ heal(20); say(S.cirak,'Soğanlı, limonlu! Afiyet!',2.4); }}].concat(L.map(function(f){ return {t:f.n+' (1 kg)',d:'Envantere — başka semtte farklı fiyata satılır',price:f.p,closeAfter:true,fn:function(){ if(G.invAdd) invAdd({n:f.n+' 1 kg',cat:'balik',base:f.p,paid:f.p}); say(S.dursun,'Temizledim, buz koydum. Güle güle pişir!',2.6); }}; }))}); }

// =============== 10) BERBER KEMAL (gerçek iç mekân: koltuklar, aynalar, kolonya, bekleyenler, mahalle dedikodusu) ===============
(function(){ var IKx=G.ICP&&ICP.IK; if(!IKx) return;
  function px(x){ return Math.round(x*ICP.SX); } function py(y){ return Math.round(74+y*ICP.SY); } function F(c,x,y,w,h,col){ c.fillStyle=col; c.fillRect(x,y,w,h); }
  // dönen berber direği (kırmızı-beyaz-mavi şeritler kayar) — kapı yanında
  IKx.berberDirek=function(c,e,o){ var u=px(o.x), v=py(o.y), t=G.time||0, i; F(c,u-3,v-30,7,30,'#120c18'); F(c,u-2,v-29,5,28,'#f3f3f3');
    for(i=0;i<28;i++){ var q=(i+Math.floor(t*8))%9; if(q<3) F(c,u-2,v-29+i,5,1,'#d8263a'); else if(q>=5&&q<7) F(c,u-2,v-29+i,5,1,'#2a5ab8'); }
    F(c,u-1,v-29,1,28,'rgba(255,255,255,.55)'); F(c,u-3,v-33,7,4,'#c9c9c9'); F(c,u-3,v-2,7,3,'#c9c9c9'); F(e,u-2,v-29,5,28,'rgba(255,240,240,.18)'); };
  // kolonya + havlu tezgâhı (aynaların altı)
  IKx.berberTezgah=function(c,e,o){ var x0=px(o.x), x1=px(o.x+o.w), v=py(o.y), i; F(c,x0-1,v-9,x1-x0+2,10,'#120c18'); F(c,x0,v-8,x1-x0,3,'#e8e0d0'); F(c,x0,v-5,x1-x0,5,'#6a4a2a');
    for(i=x0+3;i<x1-3;i+=7){ var k=((i*13)%5); if(k<2){ F(c,i,v-14,3,6,'#120c18'); F(c,i,v-13,2,4,k?'#9ad8f0':'#f8e8a0'); F(c,i,v-15,2,1,'#c9c9c9'); } else if(k<4){ F(c,i,v-11,4,3,'#f3f3f3'); F(c,i,v-11,4,1,'#ffffff'); } else { F(c,i,v-12,1,4,'#c9c9c9'); F(c,i+1,v-12,2,1,'#c9c9c9'); } } };
  IKx.gazete=function(c,e,o){ var u=px(o.x), v=py(o.y); F(c,u-4,v-13,9,7,'#120c18'); F(c,u-3,v-12,7,5,'#e8e4d8'); F(c,u-2,v-11,5,1,'#5a5a5a'); F(c,u-2,v-9,3,1,'#8a8a8a'); };
})();
function berberGossip(){ var L=[], O=(G.DN&&DN.olay)||[]; for(var i=0;i<O.length&&L.length<4;i++){ var o=O[i]; if(o&&o.x&&o.k!=='is') L.push('Duydun mu? '+o.x.replace(/\.$/,'')+'... Bizim müşteri anlattı.'); }
  return L.concat(['Bu mahallede saç kesilir, haber dağılır. Ben sadece makas tutuyorum.','Eskiden traş 5 lira, çay bedavaydı. Çay hâlâ bedava, merak etme.','Muhtar yine ihale işine girmiş diyorlar, bilmem.','Sakalı bırakan da çok, kestiren de. Moda dediğin dönme dolap.']); }
mk('berber',{name:'Kırık Makas',icon:'✂',col:'#e74c3c',glow:'rgba(230,80,70,1)',music:'arabesk',hours:[8,21],build:function(){
  var S=room(680,400,{px:{wall:'#e8e0c8',wall2:'#2a5a6a',pat:'tile',floor:'#d8d0c0',floor2:'#3a3a3a',fpat:'checker',gloss:0.12,amb:'#f0e8d8',wains:20,
    walls:[{k:'neon',t:'BERBER KEMAL',x:340,y:7,col:'#ff5a4a',s:2,plate:'#22161c'},{k:'mirror',x:140,y:16,w:34,h:28},{k:'mirror',x:290,y:16,w:34,h:28},{k:'mirror',x:440,y:16,w:34,h:28},
      {k:'poster',x:30,y:16,w:22,h:30,col:'#3a6a8a',t:'MODEL'},{k:'frame',x:560,y:16,w:22,h:18,bg:'#d8c090'},{k:'clock',x:520,y:20},{k:'tr',x:610,y:18,w:18,h:12},{k:'window',x:640,y:14,w:30,h:26},{k:'tv',x:80,y:18,w:26,h:18}],
    lights:[{k:'pend',x:110,len:14,col:'#fff4e0',shade:'#c8c8c8'},{k:'pend',x:560,len:14,col:'#fff4e0',shade:'#c8c8c8'}],
    items:[{k:'berberTezgah',x:110,y:40,w:390,d:10,solid:false},{k:'barber',x:157,y:105},{k:'barber',x:307,y:105},{k:'barber',x:457,y:105},
      {k:'bench',x:60,y:300,w:150,d:22,col:'#7a3a2a'},{k:'gazete',x:120,y:300},{k:'bar',x:540,y:200,w:100,d:36,h:14,top:'#e8e0d0',front:'#2a5a6a',items:[[570,218,'kasa'],[610,218,'kahve']]},
      {k:'berberDirek',x:640,y:370,solid:false},{k:'plant',x:30,y:380},{k:'plant',x:520,y:380}]}});
  S.kemal=I.mkNpc({name:'Kemal Usta',x:330,y:118,col:'#f3f3f3',pants:'#2a2a3a',style:'kasket',hair:'#9a9a9a',width:1.15,face:PI/2,staff:true,job:'esnaf'});
  S.cirak=I.mkNpc({name:'Çırak Emre',x:220,y:200,col:'#2a5a6a',style:'short',face:0,staff:true});
  S.mus=seatNpc(457,108,{face:-PI/2,col:'#f3f3f3'}); S.npcs.push(S.kemal,S.cirak,S.mus,seatNpc(90,292),seatNpc(170,292,{style:'kasket'}));
  var cu=G.__berberCU;
  S.acts.push({label:'Koltuğa otur: saç / sakal',x:307,y:150,r:60,pri:4,fn:function(){ say(S.kemal,pk(['Buyur abi, nasıl olsun? Yanlar kısa, üst dursun mu?','Geç otur kardeşim. Önce bir yıkayalım.','Oturr. Bugün sana bir model yapacağım, mahalle konuşacak.']),3); if(cu) setTimeout(cu,500); }});
  S.acts.push({label:'Sinek kaydı tıraş + kolonya (₺25)',x:157,y:150,r:50,pri:3.6,fn:function(){ if(money<25){ toast('Para yetmiyor.',2); return; } money-=25; heal(15); if(G.repChange) repChange(districtAt(pl.x,pl.y),1); say(S.kemal,'Limon kolonyası! Kokla bak, Bursa\'dan.',2.8); toast('Sinek kaydı tıraş: +15 can, mahalle itibarı +1',2.8); }});
  S.acts.push({label:'Kemal Usta: mahallede ne var ne yok?',x:380,y:160,r:55,pri:3.4,fn:function(){ var g=berberGossip(); say(S.kemal,pk(g),4.2); if(G.defterYaz&&Math.random()<0.5) defterYaz('dedikodu','Kırık Makas: '+g[0],'berber'+(G.dayCount||0)); }});
  S.acts.push({label:'Çay söyle (₺5)',x:580,y:250,r:50,pri:3.2,fn:function(){ if(money<5){ toast('Para yetmiyor.',2); return; } money-=5; heal(5); say(S.cirak,'Çaaay! Açık mı demli mi abi? Demli getirdim.',2.6); }});
  var swT=0; S.update=function(dt){ swT+=dt; var c=S.cirak; c.x=220+Math.sin(swT*0.35)*120; c.y=210+Math.sin(swT*0.7)*14; c.a=Math.cos(swT*0.35)>0?0:PI; c.state='walk';
    if(Math.random()<dt*0.05&&!S.kemal.say) say(S.kemal,pk(berberGossip().concat(['Ense tıraşı mı, ensesiz mi?','Makas da eskidi ben de, ikimiz de keskiniz ama.','Sıradaki! Az kaldı, iki dakika. Berber iki dakikası.'])),3.4);
    chatter(S,dt,0.01,['Sıra bende mi?','Usta, kısa olsun ama fark edilmesin.','Gazetede yine zam yazıyor.'],function(n){ return n.sit&&n!==S.mus; }); };
  S.sub=function(){ return 'Saç ₺15 · Sakal ₺10 · Çay bizden'; }; return S; }});

// ---------- kapıları yerleştir + kahvehane kapısını görünen tarafa al ----------
G.onBoot.push(function(){ try{
  placeAt('kebap','Kebapçı Celal',[[0,0,4,5],[0,0,8,8]]);
  var pb=special('police'); if(pb){ visDoor('karakol',pb); }
  var hb=special('hospital'); if(hb){ visDoor('hastane',hb); }
  placeAt('siginak','Bodrum Depo',[[0,6,4,8],[0,5,5,9]]);
  placeAt('netcafe','Byte İnternet Kafe',[[5,1,8,4],[5,0,9,8]]);
  placeAt('tamirci','Bekir Usta Oto',[[10,6,13,8],[9,5,14,9]]);
  placeAt('plakci','Plakçı Sabri',[[9,0,13,5],[8,0,14,6]]);
  placeAt('pastane','Gül Pastanesi',[[5,5,8,8],[4,4,9,9]]);
  placeAt('balikci','Balıkçı Dursun',[[0,9,3,11],[0,9,6,12]],true);
  // berber: places.js'teki Kırık Makas noktası artık gerçek iç mekâna açılır; koltukta görünüm ekranı (saç/sakal) çıkar
  if(G.berberMenu&&!G.__berberCU){ G.__berberCU=G.berberMenu; G.berberMenu=function(){ if(IN.INT){ G.__berberCU(); return; } if(!DEFS.berber.isOpen()){ toast('Kırık Makas kapalı (08:00–21:00). Kepenkte not: "Sabah erkenden gel, sıra olmaz."',3); return; } I.enterInterior('berber'); }; }
  var k=DEFS.kahve&&DEFS.kahve.door; if(k&&k.b){ var bi=Math.floor((k.b.x+1)/T/BP), bj=Math.floor((k.b.y+1)/T/BP), r=ringOf(bi,bj); if(k.y<k.b.y||k.x<k.b.x){ var b=k.b, cx=b.x+b.w/2, cy=b.y+b.h/2; if(Math.abs(r.y1-(b.y+b.h))<=Math.abs(r.x1-(b.x+b.w))){ k.x=cx; k.y=r.y1; } else { k.x=r.x1; k.y=cy; } } }
}catch(e){ console.warn('ic_yeni boot',e); } });
G.__icYeni={visDoor:visDoor,deliverJob:deliverJob,balikFiyat:balikFiyat,ST:ST};
})();

