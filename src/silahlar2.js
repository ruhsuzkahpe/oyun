'use strict';
// ===================== silahlar2.js — silahlar bulunabilir: sokak sandıkları, düşmandan düşen, eski tanıdığın çantası, silahçı haritada, piksel ikonlar, bildirim şeridi =====================
(function(){ var G=window;
// ---------- piksel silah ikonları (16x10) ----------
var IC={}, ICD={
 yumruk:['....######......','...#oooooo#.....','..#oooooooo#....','..#o#o#o#oo#....','..#oooooooo#....','...#oooooo#.....','....######......'],
 terlik:['.....#######....','....#bbbbbbb#...','...#bbwwwbbbb#..','..#bbbbbbbbbb#..','..#rrrrrrrrrr#..','...##########...'],
 bicak:['..........##....','.........#ww#...','......###ww#....','.....#wwww#.....','..###ww##.......','.#kk##..........','#kk#............','.##.............'],
 sopa:['............###.','..........##ttt#','........##ttt##.','......##ttt##...','....##ttt##.....','..##tt##........','.#tt#...........','.##.............'],
 anahtar:['..##.........##.','.#gg#.......#gg#','.#g.##.....##.g#','..#gggggggggggg#','.#g.##.....##.g#','.#gg#.......#gg#','..##.........##.'],
 tabanca:['.##########.....','#kkkkkkkkkk#....','#kgggggggggk#...','.##kkk######....','...#kk#.........','...#kk#.........','....##..........'],
 pompali:['..............##','##############kk','#ttttt#kkkkkkkkk','#ttt###kgggk####','.###..#kkk#.....','......###.......'],
 makineli:['.#############..','#kkkkkkkkkkkkk#.','#kggggkkkkkkkk#.','.###kk###kk###..','...#kk#..#kk#...','...#kk#..#kk#...','....##....##....']};
var PAL={'#':'#14161c','o':'#f1c9a5','b':'#2f6fd0','w':'#e8eef4','r':'#c0392b','k':'#2b2e36','t':'#c8a165','g':'#9aa4b2'};
function icon(k){ if(IC[k]) return IC[k]; var d=ICD[k]||ICD.yumruk, c=mkCanvas(16,10), g=c.getContext('2d'); for(var y=0;y<d.length;y++) for(var x=0;x<16;x++){ var ch=d[y][x]; if(!ch||ch==='.') continue; g.fillStyle=PAL[ch]||'#fff'; g.fillRect(x,y+Math.floor((10-d.length)/2),1,1); } IC[k]=c; return c; }
G.wepIcon=icon;
G.drawWepIcon=function(k,x,y,s,col){ var c=icon(k), sc=Math.max(1,Math.round(2*s)); ctx.save(); ctx.imageSmoothingEnabled=false; if(typeof col==='string'&&col.indexOf('rgba')===0) ctx.globalAlpha=0.3;
  if(col==='#111'){ ctx.globalAlpha=1; } ctx.drawImage(c,Math.round(x-8*sc),Math.round(y-5*sc),16*sc,10*sc); ctx.restore(); };
// ---------- bildirim şeridi (telefon) ----------
var NQ=[], NCUR=null, NLT=0; G.NOTIFS=G.NOTIFS||[];
G.notifyClear=function(){ NQ.length=0; NCUR=null; G.NBANNER=null; };
G.notify=function(from,text,col,app){ if(app==='sms'&&G.smsGel){ /* SMS bildirimleri Mesajlar'a da kaydedilsin (dokununca boş ekran çıkmasın) */ smsGel(from,text,{unknown:/Bilinmeyen|Gizli/i.test(from)}); return; } var n={from:from,text:text,col:col||'#ffd23f',app:app||null,t:0,at:G.clockStr?clockStr():''}; NOTIFS.unshift(n); if(NOTIFS.length>40) NOTIFS.length=40; NQ.push(n); try{ sfx('tick'); }catch(e){} };
hudHooks.push(function(){ if(!started) return; if(G.dlg){ NLT=performance.now(); return; } /* diyalog sırasında bildirim bekler */ if(!NCUR&&NQ.length){ NCUR=NQ.shift(); NCUR.t=0; } if(!NCUR) return; var nw=performance.now(); NCUR.t+=Math.min(0.1,(nw-(NLT||nw))/1000); NLT=nw; var n=NCUR, life=6.5, a=n.t<0.25?n.t/0.25:(n.t>life-0.4?(life-n.t)/0.4:1); if(n.t>life){ NCUR=null; G.NBANNER=null; return; }
  var w=Math.min(420,W-40), h=54, x=(W-w)/2, y=Math.round(Math.min(96,H*0.2))-(1-Math.min(1,n.t/0.25))*30;
  ctx.save(); ctx.globalAlpha=Math.max(0,a); ctx.setTransform(RS,0,0,RS,0,0);
  if(G.PX&&PX.panel) PX.panel(x,y,w,h,'rgba(16,22,36,.94)',n.col); else { ctx.fillStyle='rgba(16,22,36,.94)'; ctx.fillRect(x,y,w,h); }
  G.NBANNER={x:x,y:y,w:w,h:h,n:n}; if(n.app&&G.PHX&&PHX.icon){ PHX.icon(n.app,x+8,y+12,28,n.col); } else { ctx.fillStyle=n.col; ctx.fillRect(x+12,y+12,14,22); ctx.fillStyle='#14161c'; ctx.fillRect(x+14,y+14,10,15); ctx.fillStyle='#9fd8ff'; ctx.fillRect(x+15,y+15,8,12); }
  if(n.app){ ctx.fillStyle='rgba(243,230,200,.55)'; ctx.font='10px system-ui,sans-serif'; ctx.textAlign='right'; ctx.textBaseline='top'; ctx.fillText('dokun: aç',x+w-10,y+8); }
  ctx.textAlign='left'; ctx.textBaseline='top'; ctx.font='bold 13px system-ui,sans-serif'; ctx.fillStyle=n.col; ctx.fillText(n.from+'  ·  '+n.at,x+36,y+8);
  ctx.font='12px system-ui,sans-serif'; ctx.fillStyle='#e8eef4'; var t=n.text, mw=w-48; if(ctx.measureText(t).width>mw){ var cut=t; while(cut.length>4&&ctx.measureText(cut+'…').width>mw*2) cut=cut.slice(0,-1); var sp=cut.lastIndexOf(' ',Math.floor(cut.length/2)+8); var l1=cut.slice(0,sp), l2=cut.slice(sp+1); while(l2.length>2&&ctx.measureText(l2+'…').width>mw) l2=l2.slice(0,-1); ctx.fillText(l1,x+36,y+25); ctx.fillText(l2+(l2.length<t.length-l1.length-1?'…':''),x+36,y+39); } else ctx.fillText(t,x+36,y+28);
  ctx.restore(); });
// ---------- sokak sandıkları ----------
var WC=[]; G.wepCaches=WC;
function cache(x,y,k,ammo,opt){ var c={x:x,y:y,k:k,ammo:ammo||0,active:true,resp:0,stat:!(opt&&opt.life),life:opt&&opt.life||0,gift:opt&&opt.gift}; WC.push(c); return c; }
var AMMO={tabanca:18,pompali:8,makineli:45};
onBoot.push(function(){ var r=mulberry(4242), n=0, kinds=['terlik','sopa','bicak','anahtar','sopa','tabanca','bicak','tabanca','terlik','anahtar'];
  // ara sokak köşeleri: binaya bitişik kaldırım
  var tries=0; while(n<26&&tries<4000){ tries++; var tx=floor(r()*MW), ty=floor(r()*MH); if(tget(tx,ty)!==SIDE) continue; var nb=false; for(var d=0;d<4;d++) if(tget(tx+DX[d],ty+DY[d])===BLDG){ nb=d; break; } if(nb===false) continue;
    var k=kinds[n%kinds.length]; cache((tx+0.5)*T+DX[nb]*12,(ty+0.5)*T+DY[nb]*12,k,AMMO[k]||0); n++; }
  // sabit, anlamlı yerler
  var h=buildings.filter(function(b){ return b.kind==='hospital'; })[0]; if(h) cache(h.x-30,h.y+h.h+40,'terlik');
  var s=buildings.filter(function(b){ return b.kind==='insaat'; })[0]; if(s){ cache(s.x+s.w+22,s.y+s.h*0.3,'anahtar'); cache(s.x-22,s.y+s.h*0.6,'sopa'); }
  var ports=buildings.filter(function(b){ return b.kind==='containers'; }); if(ports[0]) cache(ports[0].x+ports[0].w+20,ports[0].y+30,'pompali',AMMO.pompali); if(ports[1]) cache(ports[1].x-20,ports[1].y+ports[1].h-30,'makineli',AMMO.makineli);
});
function take(c){ var had=pl.weps[c.k]; giveWeapon(c.k,c.ammo); if(c.k!=='yumruk'&&(WEPS[c.k].melee||!had)) selectWeapon(c.k); var lbl=WEPS[c.k].n+(c.ammo?' +'+c.ammo:'');
  floatText(pl.x,pl.y-18,lbl,'#ffd23f'); try{ sfx('ok'); }catch(e){}
  if(!SV.first){ SV.first=1; save(); toast(isTouch?'Silah aldın! Sağdaki silah düğmesine dokun → çarktan seç.':'Silah aldın! 1-8 tuşları, Tab ya da fare tekeri ile değiştir.',3.6); }
  if(c.stat){ c.active=false; c.resp=600; } else c.dead=true; }
var SV={}; try{ SV=JSON.parse(localStorage.getItem('ys_silah2')||'{}'); }catch(e){} function save(){ try{ localStorage.setItem('ys_silah2',JSON.stringify(SV)); }catch(e){} }
var playT=0, dropT=0;
updHooks.push(function(dt){ if(!started) return; playT+=dt;
  for(var i=WC.length-1;i>=0;i--){ var c=WC[i]; if(c.dead){ WC.splice(i,1); continue; } if(!c.active){ c.resp-=dt; if(c.resp<=0) c.active=true; continue; } if(!c.stat){ c.life-=dt; if(c.life<=0){ WC.splice(i,1); continue; } }
    if(!pl.veh&&!pl.dead&&dist(c.x,c.y,pl.x,pl.y)<24){ take(c); if(c.gift&&G.KRdbg){ try{ KRdbg.KR().wp=null; KRdbg.GPS.key=''; }catch(e){} } } }
  // düşmandan / polisten düşen
  dropT-=dt; if(dropT<=0){ dropT=0.5; for(var j=0;j<peds.length;j++){ var p=peds[j]; if(p.state!=='dead'||p._drop) continue; p._drop=1; if(!(p.gang||p.cop||p.armed)) continue; if(Math.random()>0.6) continue;
      var k=p.cop?'tabanca':pick(['tabanca','bicak','sopa','tabanca']); cache(p.x+rnd(-8,8),p.y+rnd(-8,8),k,AMMO[k]?Math.round(AMMO[k]*0.6):0,{life:60}); } }
  // ipuçları: silahçı + eski tanıdığın çantası
  if(!SV.hint&&playT>75&&!pl.veh){ SV.hint=1; save(); toast('Silah lazımsa: haritadaki sarı 🎯 Avcı Malzemeleri ya da sokakta parlayan sandıklar.',3.6); }
  if(!SV.gift&&playT>150&&!pl.weps.tabanca&&!pl.dead){ SV.gift=1; save(); var s=buildings.filter(function(b){ return b.kind==='insaat'; })[0], gx=s?s.x+s.w*0.5:pl.x+200, gy=s?s.y+s.h+26:pl.y;
    cache(gx,gy,'tabanca',24,{gift:1,life:1e9}); notify('Kadir (eski tanıdık)','Kardeş, şantiyenin kapısına bir çanta bıraktım. Bu şehirde eli boş gezilmez. Kimseye söyleme.','#e67e22');
    try{ if(G.KRdbg){ KRdbg.KR().wp={x:gx,y:gy}; KRdbg.GPS.key=''; } }catch(e){} }
});
// haritada silahçı + hediye
mmHooks.push(function(P,dot){ if(!G.places) return; for(var i=0;i<places.length;i++){ var q=places[i]; if(q.k==='silahci') dot(q.x,q.y,3.2,'#ffd23f'); } for(i=0;i<WC.length;i++) if(WC[i].gift&&WC[i].active) dot(WC[i].x,WC[i].y,3,'#e67e22'); });
// çizim: piksel modda ekran-dik ikon + zemin halkası + ışık sütunu
function drawCaches(vis){ var t=G.time||0, i, c;
  if(G.PX&&PX.isOn){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); for(i=0;i<WC.length;i++){ c=WC[i]; if(!c.active||!vis(c.x-30,c.y-30,60,60)) continue; var u=PX.ax(c.x,c.y), v=PX.ay(c.x,c.y), b=Math.round(Math.sin(t*3+i)*1.5), ph=(t*2+i)%1;
      ctx.fillStyle='rgba(255,210,63,'+(0.55-ph*0.5).toFixed(2)+')'; var rw=4+Math.round(ph*6); ctx.fillRect(u-rw,v,rw*2,1); ctx.fillRect(u-rw+2,v-1,rw*2-4,1); ctx.fillRect(u-rw+2,v+1,rw*2-4,1);
      ctx.fillStyle='rgba(255,230,140,.22)'; ctx.fillRect(u-1,v-26,3,24); ctx.fillStyle='#3a2a1a'; ctx.fillRect(u-6,v-4,12,4); ctx.fillStyle='#6a4a2a'; ctx.fillRect(u-6,v-5,12,1);
      ctx.drawImage(icon(c.k),u-8,v-18+b); if((t*4+i)%3<0.3){ ctx.fillStyle='#fff'; ctx.fillRect(u+5,v-17+b,1,1); } }
    ctx.restore(); return; }
  for(i=0;i<WC.length;i++){ c=WC[i]; if(!c.active||!vis(c.x-30,c.y-30,60,60)) continue; ctx.save(); ctx.translate(c.x,c.y); ctx.fillStyle='rgba(255,210,63,.35)'; ctx.beginPath(); ctx.arc(0,0,14+Math.sin(t*4)*2,0,TAU); ctx.fill(); ctx.imageSmoothingEnabled=false; ctx.drawImage(icon(c.k),-16,-10,32,20); ctx.restore(); } }
worldTopHooks.push(drawCaches);
// mermi göstergesi (silah düğmesinin altında)
hudHooks.push(function(){ if(!started||pl.veh||G.menuUI||G.civilOpen||typeof wepBtn!=='function') return; var b=wepBtn(); if(WEPS[pl.wep].melee) return; ctx.save(); ctx.setTransform(RS,0,0,RS,0,0); ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='top'; var a=curAmmo(); ctx.lineWidth=3; ctx.strokeStyle='rgba(0,0,0,.8)'; ctx.strokeText(a+'',b.x,b.y+b.r+2); ctx.fillStyle=a>5?'#ffd23f':'#ff6b6b'; ctx.fillText(a+'',b.x,b.y+b.r+2); ctx.restore(); });
G.silahDbg={WC:WC,SV:SV,take:take,cache:cache};
})();
// bildirime dokun → ilgili uygulama açılır
uiTaps.unshift(function(x,y){ var B=window.NBANNER; if(!B||!B.n||!B.n.app||(window.PHX&&PHX.PH.open)) return false; if(x<B.x||x>B.x+B.w||y<B.y||y>B.y+B.h) return false; var a=B.n.app; B.n.t=99; window.NBANNER=null; if(window.krPhoneOpen){ krPhoneOpen(); if(window.PHX) PHX.launch(a); } return true; });

