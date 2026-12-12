// pix_props2.js — piksel-izometrik eşyalar (derinlik sıralı): taksi durağı + simit arabası, trafik ışıkları (gece yanan lamba),
// iç mekân kapıları (neon tabela, açık/kapalı kepenk), kiralık/satılık ev tabelaları, kediler/köpekler/güvercinler, en yakın araç halkası.
(function(){
var G=window, PX=G.PX; if(!PX||!PX.itemHooks&&false) return; PX.itemHooks=PX.itemHooks||[];
var INK='#1b1424', SC={};
function dkn(h){ if(!h||h[0]!=='#') return '#555'; if(h.length===4) h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]; var n=parseInt(h.slice(1),16); return 'rgb('+((n>>16&255)*0.72|0)+','+((n>>8&255)*0.72|0)+','+((n&255)*0.72|0)+')'; }
function spr(key,w,h,fn,outline){ if(SC[key]) return SC[key]; var c=document.createElement('canvas'); c.width=w+2; c.height=h+2; var g=c.getContext('2d'); var t=document.createElement('canvas'); t.width=w+2; t.height=h+2; var tg=t.getContext('2d');
  var e=null, eg=null; function r(x,y,ww,hh,col){ tg.fillStyle=col; tg.fillRect(x+1,y+1,ww,hh); } function L(x,y,ww,hh,col){ if(!e){ e=document.createElement('canvas'); e.width=w+2; e.height=h+2; eg=e.getContext('2d'); } eg.fillStyle=col; eg.fillRect(x+1,y+1,ww,hh); tg.fillStyle=col; tg.fillRect(x+1,y+1,ww,hh); }
  fn(r,L,tg); if(outline!==false){ var d=tg.getImageData(0,0,w+2,h+2).data, W2=w+2, H2=h+2; g.fillStyle=INK; for(var y=0;y<H2;y++) for(var x=0;x<W2;x++){ if(d[(y*W2+x)*4+3]>40) continue; if((x+1<W2&&d[(y*W2+x+1)*4+3]>40)||(x>0&&d[(y*W2+x-1)*4+3]>40)||(y+1<H2&&d[((y+1)*W2+x)*4+3]>40)||(y>0&&d[((y-1)*W2+x)*4+3]>40)) g.fillRect(x,y,1,1); } }
  g.drawImage(t,0,0); SC[key]={c:c,e:e,w:w+2,h:h+2}; return SC[key]; }
PX.spr=function(k,w,h,fn,o){ return spr(k,w,h,fn,o); }; PX.blitS=function(ax,ex,s,u,v,night,ox,oy){ blit(ax,ex,s,u,v,night,ox,oy); }; PX.pshadow=function(ax,u,v,w){ shadow(ax,u,v,w); };
function blit(ax,ex,s,u,v,night,ox,oy){ ax.drawImage(s.c,u-ox,v-oy); if(night){ ex.globalCompositeOperation='destination-out'; ex.drawImage(s.c,u-ox,v-oy); if(s.e){ ex.globalCompositeOperation='source-over'; ex.drawImage(s.e,u-ox,v-oy); } } }
function shadow(ax,u,v,w){ ax.fillStyle='rgba(0,0,0,.28)'; ax.fillRect(u-w,v-1,w*2,3); ax.fillRect(u-w+2,v-2,w*2-4,5); }
function txt(put,t,x,y,col){ PX.microText(t,function(px,py){ put(x+px,y+py,1,1,col); }); }
// ---------- duraklar ----------
function taxiStand(){ return spr('taksi',22,30,function(r,L){ r(10,8,2,22,'#5c6370'); r(10,8,1,22,'#7d8594'); // direk
  L(3,1,16,8,'#f4c430'); r(3,8,16,1,'#b8901a'); txt(function(x,y,w,h,c){ r(x,y,w,h,c); },'TAKSİ',2+2,3,INK); // tabela
  r(1,20,8,8,'#d8d2c4'); r(1,20,8,2,'#f4c430'); r(2,23,3,3,'#9fd8ff'); L(2,23,3,1,'#cfefff'); r(6,23,2,5,'#6b4a2e'); // kulübe
  r(13,24,8,2,'#8a6844'); r(13,26,1,3,'#5c4630'); r(20,26,1,3,'#5c4630'); }); } // bank
function simitCart(){ return spr('simit',22,22,function(r,L){ r(2,10,18,8,'#c0392b'); r(2,10,18,1,'#e05a4a'); r(2,17,18,1,'#8e2a20'); // gövde
  r(3,3,16,7,'#cfe7f3'); r(3,3,16,1,'#ffffff'); L(4,4,14,1,'#fff6d8'); // camlı kasa
  for(var i=0;i<4;i++) for(var j=0;j<2;j++){ r(4+i*4,5+j*2,3,2,'#b9772f'); r(5+i*4,5+j*2,1,1,'#7a4518'); } // simitler
  r(1,2,20,1,'#d8d2c4'); r(4,18,4,4,'#2a2a2a'); r(5,19,2,2,'#888'); r(15,18,4,4,'#2a2a2a'); r(16,19,2,2,'#888'); r(20,12,2,1,'#5c6370'); r(21,12,1,6,'#5c6370'); txt(function(x,y,w,h,c){ r(x,y,w,h,c); },'SİMİT',4,12,'#fff6c8'); }); }
PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ if(!G.standList) return; for(var i=0;i<standList.length;i++){ var s=standList[i]; if(s.x<wx0||s.x>wx1+40||s.y<wy0||s.y>wy1+40) continue; if(!s._pxi) s._pxi={x:s.x+18,y:s.y+18,s:s,draw:drawStand}; push(s._pxi.x,s._pxi.y,8,s._pxi); } });
function drawStand(ax,ex,u,v,night,o){ var s=o.s; if(s.kind!=='taksi'&&PX.esya&&PX.drawEsya){ var es=PX.esya(s.kind==='kestane'?'kestane_araba':'simit_araba'); if(es){ shadow(ax,u,v,9); PX.drawEsya(es,u,v,night); return; } } var sp=s.kind==='taksi'?taxiStand():simitCart(); shadow(ax,u,v,9); blit(ax,ex,sp,u,v,night,Math.round(sp.w/2),sp.h-1);
  if(s.cool>0){ ax.fillStyle='rgba(20,14,28,.7)'; ax.fillRect(u-6,v-sp.h-6,12,5); } }
// ---------- trafik ışıkları ----------
var LC={r:'#ff3b30',y:'#ffcc00',g:'#34c759'};
function sigSpr(l){ return spr('sig_'+l,7,26,function(r,L){ r(3,8,1,18,'#4a505a'); r(2,24,3,2,'#3a3f48'); r(1,0,5,9,'#20242a'); r(1,0,5,1,'#3a3f48'); ['r','y','g'].forEach(function(k,i){ if(k===l) L(2,1+i*3,3,2,LC[k]); else r(2,1+i*3,3,2,'#3a3f44'); }); }); }
PX.sigPx=true;
PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ var T2=G.TRF; if(!T2) return; var SIG=T2.SIG, o=1.5*T+10; for(var n=0;n<SIG.length;n++){ var s=SIG[n]; if(s.x<wx0-120||s.x>wx1+120||s.y<wy0-120||s.y>wy1+120) continue;
  if(!s._pxi){ s._pxi=[[s.x-o,s.y+o,0],[s.x+o,s.y-o,0],[s.x-o,s.y-o,1],[s.x+o,s.y+o,1]].map(function(c){ return {x:c[0],y:c[1],ax2:c[2],s:s,draw:drawSig}; }); } for(var k=0;k<4;k++) push(s._pxi[k].x,s._pxi[k].y,4,s._pxi[k]); } });
function drawSig(ax,ex,u,v,night,o){ var bk=G.trfBrokenAny?G.trfBrokenAny(o.s):(G.trfBroken&&G.trfBroken(o.s)); var l=bk?(o.s._brk==='off'?'off':(Math.floor(G.time*2)%2?'y':'off')):T_light(o.s,o.ax2); var hs=PX.esya&&PX.esya(l==='off'?'isik_kirmizi':{r:'isik_kirmizi',y:'isik_sari',g:'isik_yesil'}[l]); if(hs&&PX.drawEsya&&l!=='off'){ PX.drawEsya(hs,u,v,night); if(night){ ex.globalCompositeOperation='lighter'; ex.globalAlpha=0.6; ex.fillStyle=LC[l]; ex.fillRect(u-1,v-hs.oy+({r:3,y:9,g:15}[l]),6,5); ex.globalAlpha=1; ex.globalCompositeOperation='source-over'; } return; } var sp=sigSpr(l); blit(ax,ex,sp,u,v,night,4,26); if(night&&l!=='off'){ ex.globalCompositeOperation='lighter'; ex.globalAlpha=0.5; ex.fillStyle=LC[l]; ex.fillRect(u-4,v-27+({r:1,y:4,g:7}[l]),9,4); ex.globalAlpha=1; ex.globalCompositeOperation='source-over'; } }
function T_light(s,a){ return G.TRF.lightFor(s,a); }
// ---------- iç mekân kapıları ----------
PX.doorsPx=true;
function doorSpr(D,open){ var key='door_'+D.id+(open?1:0); return spr(key,30,30,function(r,L){ var col=D.col||'#ff5fc8';
  r(7,12,16,18,'#2a2230'); r(8,13,14,17,open?'#3a2a18':'#5a5f68'); if(open){ L(9,14,12,15,'#ffcf7a'); r(9,14,12,2,'#f0a848'); r(14,20,2,9,'#3a2a18'); } else { for(var y=14;y<29;y+=2) r(8,y,14,1,'#474b52'); }
  r(5,10,20,2,'#3a3f48'); // saçak
  // neon tabela
  r(0,0,30,9,'#14101c'); var nm=(D.short||D.name||'').toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ ]/g,'').split(' ')[0].slice(0,7), tw=nm.length*4-1, x0=Math.max(1,Math.round(15-tw/2));
  txt(open?L:r,nm,x0,2,open?col:'#6a6470'); if(open){ L(1,0,28,1,col); L(1,8,28,1,col); } }); }
PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ var I=G.__interiors; if(!I||!I.DOORS) return; for(var i=0;i<I.DOORS.length;i++){ var d=I.DOORS[i]; if(d.x<wx0-60||d.x>wx1+60||d.y<wy0-60||d.y>wy1+60) continue; if(!d._pxi) d._pxi={x:d.x,y:d.y,d:d,draw:drawDoor}; push(d.x,d.y+6,6,d._pxi); } });
function drawDoor(ax,ex,u,v,night,o){ var I=G.__interiors, D=I.DEFS[o.d.id]; if(!D) return; var open=D.isOpen?D.isOpen():true, sp=doorSpr(D,open); blit(ax,ex,sp,u,v,night,15,30);
  // kapı önü halkası (girilebilir)
  var pu=Math.floor(G.time*4)%2; ax.fillStyle=open?D.col:'#8a8f98'; for(var k=0;k<12;k++){ if((k+pu)%2) continue; var a=k/12*Math.PI*2; ax.fillRect(Math.round(u+Math.cos(a)*11),Math.round(v+3+Math.sin(a)*5),2,1); }
  if(night&&open){ ex.globalCompositeOperation='lighter'; ex.globalAlpha=0.25; ex.fillStyle=D.col; ex.fillRect(u-16,v-31,32,11); ex.globalAlpha=1; ex.globalCompositeOperation='source-over'; } }
// ---------- ev kapıları (kiralık/satılık tabela) ----------
PX.homesPx=true;
function homeSpr(state){ return spr('home_'+state,18,22,function(r,L){ r(8,9,2,13,'#8a6844'); r(8,9,1,13,'#a8865e');
  var bg=state==='own'?'#4fc3f7':'#ffffff', fg=state==='own'?'#14324a':'#c0392b'; r(0,0,18,10,bg); r(0,9,18,1,'#9aa3ad');
  txt(function(x,y,w,h,c){ r(x,y,w,h,c); },state==='own'?'EVİM':state==='kira'?'KİRA':'SATIŞ',state==='own'?2:1,2,fg); }); }
PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ var X=G.PHX; if(!X||!X.HB) return; var HB=X.HB(); for(var id in HB){ var d=HB[id]; if(d.x<wx0-40||d.x>wx1+40||d.y<wy0-40||d.y>wy1+40) continue; if(!d._pxi) d._pxi={x:d.x+16,y:d.y+16,id:id,draw:drawHome}; push(d._pxi.x,d._pxi.y,4,d._pxi); } });
function drawHome(ax,ex,u,v,night,o){ var X=G.PHX, own=X.hasHome(o.id), H=X.HM(o.id), st=own?'own':(H&&H.rent?'kira':'satis'), sp=homeSpr(st); shadow(ax,u,v,4); blit(ax,ex,sp,u,v,night,9,21);
  if(night&&own){ ex.globalCompositeOperation='lighter'; ex.globalAlpha=0.3; ex.fillStyle='#4fc3f7'; ex.fillRect(u-9,v-22,18,10); ex.globalAlpha=1; ex.globalCompositeOperation='source-over'; } }
// ---------- hayvanlar ----------
PX.animalsPx=true;
function catSpr(col,fr,pose){ return spr('cat_'+col+fr+pose,12,9,function(r){ var dk=dkn(col);
  if(pose==='sleep'){ r(2,4,8,4,col); r(1,5,2,3,col); r(8,3,3,3,col); r(8,2,1,1,col); r(10,2,1,1,col); r(9,5,1,1,'#2a1a10'); r(2,7,6,1,dk); return; }
  r(2,3,7,3,col); r(2,5,7,1,dk); // gövde
  r(8,0,3,3,col); r(8,0,1,1,col); r(10,0,1,1,col); r(8,-0,1,1,col); r(9,1,1,1,'#3a5a20'); r(11,2,1,1,'#f0a0a0'); // baş
  r(0,1+(fr?1:0),2,1,col); r(1,2,1,2,col); // kuyruk
  var a=fr?1:0; r(3-a,6,1,2,dk); r(5+a,6,1,2,dk); r(7-a,6,1,2,dk); r(8+a,6,1,2,dk); }); }
function dogSpr(col,fr,pose,small){ var s=small?0:1; return spr('dog_'+col+fr+pose+s,14,11,function(r){ var dk=dkn(col);
  if(pose==='sleep'){ r(2,6,9,4,col); r(9,5,4,4,col); r(10,4,2,1,dk); r(12,7,1,1,'#222'); r(1,7,2,2,col); return; }
  r(2,3,8+s,4,col); r(2,6,8+s,1,dk); r(9+s,0,4,4,col); r(9+s,0,1,3,dk); r(13+s-1,2,1,1,'#222'); r(11+s,1,1,1,'#222'); r(0,2-(fr?1:0),2,1,col); r(1,3,1,1,col);
  var a=fr?1:0; r(3-a,7,1,3,dk); r(5+a,7,1,3,dk); r(8-a,7,1,3,dk); r(9+s+a-1,7,1,3,dk); }); }
function pigSpr(fly,fr){ return spr('pig'+fly+fr,8,6,function(r){ if(fly){ r(2,2,4,2,'#8f96a3'); r(0,fr?0:3,3,1,'#b8bec8'); r(5,fr?0:3,3,1,'#b8bec8'); r(6,2,1,1,'#4a6b5a'); return; } r(1,2,5,3,'#8f96a3'); r(5,1,2,2,'#4a6b5a'); r(7,2,1,1,'#e0a060'); r(2,5,1,1,'#e07060'); r(4,5,1,1,'#e07060'); r(0,3,1,1,'#6b717c'); }); }
PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ if(!G.animals) return; for(var i=0;i<animals.length;i++){ var a=animals[i]; if(a.hidden||a.x<wx0||a.x>wx1+30||a.y<wy0||a.y>wy1+30) continue; if(!a._pxi) a._pxi={a:a,draw:drawAnimal}; a._pxi.x=a.x; a._pxi.y=a.y; push(a.x,a.y,3,a._pxi); } });
function drawAnimal(ax,ex,u,v,night,o){ var a=o.a, sa=G.isoAng?isoAng(a.a||0):(a.a||0), left=Math.cos(sa)<0, mv=(a.state==='walk'||a.state==='run'||a.state==='chase'||a.follow>0||a.fly>0), fr=mv?(Math.floor(G.time*(a.state==='run'||a.state==='chase'?12:7)+(a.ph||0))%2):0, z=Math.round((a.z||0)*0.5), sp, w;
  var hn=PX.hayvanKare&&PX.hayvanAd(a); if(hn&&PX.hayvanKare(hn,0,0)){ var cs=Math.cos(sa), sn=Math.sin(sa), f4=mv?(Math.floor(G.time*(a.state==='run'||a.state==='chase'?12:7)+(a.ph||0))%4+4)%4:0, row, hk, hz=0;
    if(a.kind==='pigeon'){ var fl=a.fly>0; hn=fl?hn+'_uc':hn; if(fl){ f4=(Math.floor(G.time*10+(a.ph||0))%4+4)%4; hz=Math.round(a.fly*14); } row=Math.abs(cs)>0.5?(cs<0?2:3):(sn>0?0:1); }
    else row=sn>=0?(cs>=0?0:1):(cs>=0?2:3);
    hk=PX.hayvanKare(hn,row,f4); var hw=hk.c.width, hh=hk.c.height, hu=u-(hw>>1), hv=v-z-hz-hh+1;
    if(!(a.kind==='pigeon'&&a.fly>0)) shadow(ax,u,v,Math.round(hw/3));
    ax.drawImage(hk.c,hu,hv); if(PX.hdPut) PX.hdPut(hk.c2,u*2-(hk.c2.width>>1),(v-z-hz)*2-hk.c2.height+2,hu,hv,hw,hh);
    if(night){ ex.save(); ex.globalCompositeOperation='destination-out'; ex.drawImage(hk.c,hu,hv); ex.restore(); }
    if(a.follow>0&&a.kind==='cat'){ ax.fillStyle='#d62828'; ax.fillRect(u-1,hv+4,3,1); }
    if(a.owner&&!a.mourn&&a.owner.state!=='dead'){ var ou2=PX.ax(a.owner.x,a.owner.y), ov2=PX.ay(a.owner.x,a.owner.y)-10; ax.fillStyle='rgba(60,40,20,.8)'; var n2=Math.max(1,Math.round(Math.hypot(ou2-u,ov2-v)/2)); for(var k2=0;k2<=n2;k2++){ var t2=k2/n2; ax.fillRect(Math.round(u+(ou2-u)*t2),Math.round(v-6+(ov2-v+6)*t2+Math.sin(t2*Math.PI)*3),1,1); } }
    return; }
  if(a.kind==='pigeon'){ var fly=a.fly>0?1:0; sp=pigSpr(fly,fr); v-=fly?Math.round(a.fly*14):0; }
  else if(a.kind==='cat') sp=catSpr(a.col||'#d08a3a',fr,a.state==='sleep'?'sleep':'');
  else sp=dogSpr(a.col||'#a07850',fr,a.state==='sleep'?'sleep':'',a.small);
  w=sp.w; if(!(a.kind==='pigeon'&&a.fly>0)) shadow(ax,u,v,Math.round(w/3));
  ax.save(); ax.translate(u,v-z); if(left){ ax.scale(-1,1); } ax.drawImage(sp.c,-Math.round(w/2),-sp.h+1); ax.restore();
  if(night){ ex.save(); ex.globalCompositeOperation='destination-out'; ex.translate(u,v-z); if(left) ex.scale(-1,1); ex.drawImage(sp.c,-Math.round(w/2),-sp.h+1); ex.restore(); }
  if(a.follow>0&&a.kind==='cat'){ ax.fillStyle='#d62828'; ax.fillRect(u-1,v-z-sp.h+4,3,1); }
  if(a.owner&&!a.mourn&&a.owner.state!=='dead'){ var ou=PX.ax(a.owner.x,a.owner.y), ov=PX.ay(a.owner.x,a.owner.y)-10; ax.fillStyle='rgba(60,40,20,.8)'; var n=Math.max(1,Math.round(Math.hypot(ou-u,ov-v)/2)); for(var k=0;k<=n;k++){ var t=k/n; ax.fillRect(Math.round(u+(ou-u)*t),Math.round(v-4+(ov-v+4)*t+Math.sin(t*Math.PI)*3),1,1); } } }
// ---------- en yakın araç halkası (piksel kesik iso elips, zeminde) ----------
PX.carRingPx=true;
groundHooks.push(function(){ if(!PX.isOn||pl.veh||pl.dead>0||!G.nearestVeh) return; var nv=nearestVeh(72); if(!nv) return; var A=G._pxA; ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  var u=PX.ax(nv.x,nv.y), v=PX.ay(nv.x,nv.y), rx=Math.round(nv.L*0.45*PX.S*1.2)+6, ry=Math.round(rx*0.5), N=28, ph=Math.floor(G.time*10);
  for(var i=0;i<N;i++){ if((i+ph)%4===3) continue; var an=i/N*Math.PI*2, x=Math.round(u+Math.cos(an)*rx), y=Math.round(v+Math.sin(an)*ry); ctx.fillStyle='#7a5a10'; ctx.fillRect(x-1,y,3,1); ctx.fillStyle='#ffd23f'; ctx.fillRect(x-1,y-1,3,1); }
  ctx.restore(); });
})();

