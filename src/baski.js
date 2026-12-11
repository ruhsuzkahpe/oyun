/* Yeditepe Sokakları — zaman baskısı: sabırsız taksi yolcusu (ruh hâli → bahşiş / inip gitme), simit tazeliği (soğudukça kazanç düşer).
   (Hikâyedeki çay sıcaklığı story.js'te, Gölge Defter'deki süreler pusu.js'te.) */
(function(){ var G=window;
var PT={acele:{n:'Acelesi var',like:'hiz',L:{iyi:['Böyle devam abi, yetişiyoruz!','Bas bas, toplantıya 5 dk var!'],orta:['Abi biraz hızlı olabilir miyiz?','Saat kaç oldu ya...'],kotu:['Ben yürüsem daha erken varırdım!','Abi bu trafik ne, başka yoldan git!']}},
  korkak:{n:'Tedirgin',like:'yavas',L:{iyi:['Ne güzel sürüyorsunuz, maşallah.','Böyle sakin sakin, oh.'],orta:['Biraz yavaş lütfen, midem...','Kemerim takılı mı benim?'],kotu:['Durun! İneceğim! Allah\'ım!','Bu ne biçim sürüş, şikâyet edeceğim!']}},
  gevezek:{n:'Geveze',like:'any',L:{iyi:['Bizim damat da şoför, ama sizin gibi değil.','Bu mahallede eskiden bostan vardı biliyor musunuz?'],orta:['Klima çalışıyor mu abi?','Radyoyu biraz kısar mısın?'],kotu:['Bu yol hiç bitmeyecek galiba.','Taksimetre çok hızlı dönüyor sanki?']}}};
var last=null;
function sp(v){ return v?Math.hypot(v.vx,v.vy):0; }
updHooks.push(function(dt){ var m=G.mission; if(!m||m.onDone){ last=null; return; } if(m!==last){ last=m; m.base=m.reward; if(m.kind==='taksi'){ m.mood=100; m.ptype=pick(['acele','korkak','gevezek']); m.lineT=6; m.lhp=m.veh?m.veh.hp:0; } else if(m.kind==='simit'){ m.fresh=100; m.warned=false; } }
  if(m.kind==='taksi'){ var v=pl.veh; if(!v) return; var s=sp(v), P=PT[m.ptype], d=0;
    if(s<25) d-=2.0; if(P.like==='hiz'){ if(s>240) d+=1.6; else if(s<90) d-=1.2; } else if(P.like==='yavas'){ if(s>270) d-=4; else if(s>60&&s<200) d+=0.8; }
    if(v.hp<m.lhp-1){ m.mood-=Math.min(30,(m.lhp-v.hp)*0.5+6); if(G.vehSay) vehSay(v,pick(['Ay! Kafam!','Abi dikkat!','Sigortan var mı senin?']),2); } m.lhp=v.hp;
    m.mood=Math.max(0,Math.min(100,m.mood+d*dt)); m.lineT-=dt; if(m.lineT<=0){ m.lineT=rnd(8,13); var k=m.mood>65?'iyi':m.mood>32?'orta':'kotu'; if(G.vehSay) vehSay(v,pick(P.L[k]),3); }
    m.reward=Math.round(m.base*(0.55+0.65*m.mood/100)); if(m.mood<=0){ if(G.vehSay) vehSay(v,'Dur! Burada iniyorum! Parayı da vermiyorum!',3); failMission('Yolcu sinirlenip indi'); if(G.rep2) rep2('ulasim',-2,'Taksi yolcusu sinirlenip indi'); } }
  else if(m.kind==='simit'){ var rain=G.weather&&weather.rain>0.3?1.5:1; m.fresh=Math.max(0,m.fresh-dt*100/(m.total+25)*rain); m.reward=Math.round(m.base*(0.5+0.5*m.fresh/100));
    if(m.fresh<35&&!m.warned){ m.warned=true; toast(rain>1?'Yağmurda simitler hamurlaşıyor! Acele et.':'Simitler soğuyor! Müşteri bayat simit sevmez.',2.6); } } });
G.pressureBar=function(){ var m=G.mission; if(!m) return null; if(m.kind==='taksi'&&m.mood!==undefined){ var f=m.mood>65?'☺':m.mood>32?'😐':'☹'; return {l:'Yolcu sabrı ('+PT[m.ptype].n+') '+f+' · ₺'+m.reward,v:m.mood/100,c:m.mood>65?'#2ecc71':m.mood>32?'#f1c40f':'#e74c3c'}; } if(m.kind==='simit'&&m.fresh!==undefined) return {l:'Simit tazeliği · ₺'+m.reward,v:m.fresh/100,c:m.fresh>50?'#f39c12':'#95a5a6'}; return null; };
hudHooks.push(function(){ if(!G.started||G.dlg||G.menuUI) return; var b=G.pressureBar(); if(!b) return; var y=(G.missionPanelY?missionPanelY():8)+56, w=Math.min(260,W*0.5), x=W/2-w/2;
  ctx.save(); if(G.PX&&PX.panel) PX.panel(x,y,w,18,'rgba(20,18,26,.9)','#3b3347'); else { ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(x,y,w,18); } ctx.fillStyle=b.c; ctx.fillRect(x+3,y+3,Math.max(0,(w-6)*b.v),12); ctx.fillStyle='#fff'; ctx.font="11px 'Pixelify Sans',system-ui"; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(b.l,W/2,y+9.5); ctx.restore(); });
})();

