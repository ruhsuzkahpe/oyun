// pix_more.js — piksel sanat ek katmanı: şantiye + kule vinç, vapur/tekne sprite'ları + köpük izi, ek sokak eşyaları.
(function(){ var G=window, PX=G.PX; if(!PX) return; var C=PX.C, shd=PX.shd, mix=PX.mix, PB=PX.PB, hsh=PX.hsh, S=PX.S, pack=PX.pack, rgb=PX.rgb;
function A(c,a){ var q=rgb(C(c)); return pack(q[0],q[1],q[2],a); }
// ---------------- şantiye (inşaat alanı) ----------------
var prevB=PX.buildBuilding;
PX.buildBuilding=function(b,mode){ if(b.kind==='insaat') return insaat(b,mode); return prevB(b,mode); };
function insaat(b,mode){ var Wu=Math.round(b.w*S/2)*2, Hu=Math.round(b.h*S/2)*2, TOP=160, SW=Wu+Hu+8, SH=TOP+(Wu+Hu)/2+8, pb=new PB(SW,SH), em=new PB(SW,SH), TT=TOP, night=mode&1, snow=!!(mode&2);
  var prog=Math.max(0,Math.min(1,b.prog===undefined?0.55:b.prog)), done=prog>=1;
  function sx(rx,ry,z){ return Hu+rx-ry; } function sy(rx,ry,z){ return TT+(rx+ry)/2-(z||0); }
  function P(rx,ry,z,c,E){ var u=Math.round(sx(rx,ry)), v=Math.round(sy(rx,ry,z)); pb.p(u,v,c); if(E&&night) em.p(u,v,E); }
  function box(rx,ry,z,a,bb,h,top,lf,rt,edge){ PX.box(pb,Math.round(sx(rx,ry)),Math.round(sy(rx,ry,z)),a,bb,h,top,lf,rt,edge); }
  var rx,ry,z,k;
  // zemin: kızıl toprak, taş, lastik izi
  for(var s2=0;s2<(Wu+Hu)*2;s2++) for(var t=0;t<Wu*2;t++){ rx=t/2; ry=s2/2-rx; if(ry<0||ry>=Hu) continue; var fx=Math.floor(rx), fy=Math.floor(ry), h=hsh(fx,fy,b.seed||5), c;
    c=h<0.55?C('#8c4b3e'):h<0.85?C('#82443a'):C('#97584a'); if(hsh(fx>>2,fy>>2,8)<0.12) c=C('#7a3f35'); if(h>0.985) c=C('#b8866e'); else if(h<0.012) c=C('#5e3029');
    if(ry>Hu*0.55&&(Math.abs(rx-43)<1||Math.abs(rx-52)<1)) c=C('#6c372e'); // lastik izi
    if(snow&&hsh(fx,fy,33)<0.8) c=mix(c,C('#eef3f8'),0.8);
    pb.p(Hu+rx-ry,TT+(rx+ry)/2,c); }
  // arka çitler (iç yüz)
  function fence(x0,y0,x1,y1,gate){ var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0)); for(var i=0;i<=n;i++){ var fx=x0+(x1-x0)*i/n, fy=y0+(y1-y0)*i/n, post=i%8===0, sideX=(y0===y1);
      if(gate&&fx>gate[0]&&fx<gate[1]){ if(i%2===0) P(fx,fy,1,C('#3a3a3a')); P(fx,fy,4,(Math.floor(fx/3)%2)?C('#f0c330'):C('#262626')); P(fx,fy,5,(Math.floor(fx/3)%2)?C('#d9ab22'):C('#1a1a1a')); continue; }
      for(z=0;z<9;z++){ var col=z>=7?C('#2f62b0'):z===6?C('#22488a'):C('#e9edf0'); if(z<6&&(i%8===4)) col=C('#d7dde2'); if(post) col=z>=7?C('#1e3f78'):C('#a7b0b8'); if(!sideX) col=shd(col,0.86); if(snow&&z===8) col=C('#f7fafc'); P(fx,fy,z,col); } } }
  fence(0,0,Wu-1,0); fence(0,0,0,Hu-1);
  // betonarme iskelet (ilerlemeye göre kat sayısı)
  var bx=8, by=8, BA=44, BB=36, FH=12, n=Math.max(1,Math.round(1+prog*4)), gray=C('#b9bcbf'), gl=C('#a3a7ab'), gr=C('#878b90');
  for(var f=0;f<n;f++){ var zf=f*FH, top=snow?C('#eef3f8'):C('#c9cccf');
    box(bx,by,zf,BA,BB,2,top,gl,gr,C('#6f7378'));
    if(!(f===n-1&&!done)){ // dolgu duvarlar + kolonlar
      if(f<n-2||done){ for(rx=bx;rx<bx+BA;rx++) for(z=zf+2;z<zf+FH;z++){ var win=(rx-bx)%11>3&&(rx-bx)%11<8&&z>zf+4&&z<zf+FH-2; var br=(z%3===0)?C('#c7b39a'):((Math.floor((rx+(Math.floor(z/3)%2)*2)/4))%2?C('#b55a3c'):C('#a8502f')); if(done) br=z%4===0?C('#d9cdb8'):C('#ece2cf'); P(rx,by+BB,z,win?(done&&night?C('#ffd98a'):C('#2a2522')):br,win&&done?C('#ffd98a'):0); }
        for(ry=by;ry<by+BB;ry++) for(z=zf+2;z<zf+FH;z++){ var win2=(ry-by)%9>2&&(ry-by)%9<6&&z>zf+4&&z<zf+FH-2; var br2=(z%3===0)?C('#b09c84'):((Math.floor((ry+(Math.floor(z/3)%2)*2)/4))%2?C('#9a4c33'):C('#8e4429')); if(done) br2=z%4===0?C('#c4b8a3'):C('#d6ccb9'); P(bx+BA,ry,z,win2?C('#221e1b'):br2); } }
      var cols=[]; for(var ci=0;ci<4;ci++) for(var cj=0;cj<3;cj++) cols.push([bx+ci*(BA-2)/3,by+cj*(BB-2)/2]); cols.sort(function(p,q){ return p[0]+p[1]-q[0]-q[1]; });
      if(!(f<n-2||done)) cols.forEach(function(q){ box(Math.round(q[0]),Math.round(q[1]),zf+2,2,2,FH-2,gray,gl,gr); });
    } else { // en üst: filiz demirleri + kalıp
      for(var ci2=0;ci2<4;ci2++) for(var cj2=0;cj2<3;cj2++){ var qx=Math.round(bx+ci2*(BA-2)/3), qy=Math.round(by+cj2*(BB-2)/2); for(z=zf+2;z<zf+7;z++){ P(qx,qy,z,C('#8a4a2a')); P(qx+1,qy,z+1,C('#a65a32')); } }
      box(bx+14,by+10,zf+2,10,8,3,C('#c9a066'),C('#b08a52'),C('#8f6e40')); // kalıp tahtası yığını
    } }
  var topZ=n*FH;
  // iskele + yeşil file (ön-sol cephe)
  for(rx=bx;rx<=bx+BA;rx+=8) for(z=0;z<Math.min(topZ,(n-1)*FH+6);z++) P(rx,by+BB+3,z,C('#c6cacf'));
  for(z=6;z<topZ;z+=6) for(rx=bx;rx<=bx+BA;rx++){ P(rx,by+BB+3,z,C('#b88a4a')); }
  for(rx=bx;rx<bx+BA;rx++) for(z=2;z<Math.min(topZ,(n-1)*FH+6);z++){ if(rx<bx+18&&!done){ if((rx+z)%2===0) P(rx,by+BB+4,z,A('#2f8a4a',150)); } }
  // malzeme: moloz, demir, yeşil çuval paleti, betoniyer, seyyar tuvalet, şantiye ofisi
  function pile(cx,cy,R,cl){ for(var y2=-R;y2<=R;y2+=0.5) for(var x2=-R;x2<=R;x2+=0.5){ var r2=Math.sqrt(x2*x2+y2*y2); if(r2>R) continue; var hz=Math.round((R-r2)*0.8+hsh(Math.round(x2*2),Math.round(y2*2),cx)*1.5); var lit=(x2+y2)<0; P(cx+x2,cy+y2,hz,shd(cl[Math.floor(hsh(Math.round(x2*2),Math.round(y2*2),cy)*cl.length)],lit?1.1:0.85)); } }
  pile(18,70,6,[C('#6e655c'),C('#8a7f74'),C('#5a524a'),C('#a39a8e')]); pile(62,84,5,[C('#8a7f74'),C('#6e655c'),C('#4e4740')]);
  box(12,55,0,2,6,1,C('#7a5a3a'),C('#6a4a2a'),C('#4a3420')); box(32,55,0,2,6,1,C('#7a5a3a'),C('#6a4a2a'),C('#4a3420')); for(k=0;k<8;k++) for(rx=9;rx<38;rx++) P(rx,56+(k%4),2+(k>>2),(k+rx)%5===0?C('#6e7378'):(k%2?C('#9aa0a6'):C('#b98060')));
  box(30,62,0,6,6,2,C('#9a7b52'),C('#7e6442'),C('#5f4a30')); box(30,62,2,6,6,3,C('#3f8a4f'),C('#357a44'),C('#2a6036')); box(38,64,0,6,6,2,C('#9a7b52'),C('#7e6442'),C('#5f4a30')); box(38,64,2,6,6,3,C('#3f8a4f'),C('#357a44'),C('#2a6036'));
  box(62,52,0,9,6,3,C('#5a5e63'),C('#4a4e53'),C('#363a3f')); P(62,58,0,C('#1a1a1a')); P(70,58,0,C('#1a1a1a')); for(k=0;k<8;k++){ var rr2=k<4?2+k*0.6:4.4-(k-4)*0.7; for(var aa=0;aa<12;aa++){ var an=aa/12*Math.PI*2; P(66+Math.cos(an)*rr2*0.7+k*0.35,55+Math.sin(an)*rr2*0.7,4+k*0.8,(Math.cos(an)>0.2?C('#c0661a'):(aa%3?C('#e67e22'):C('#f39c4a')))); } }
  box(86,52,0,4,4,9,C('#3a7ad0'),C('#2f66b0'),C('#24508c')); box(86,46,0,4,4,9,C('#3a7ad0'),C('#2f66b0'),C('#24508c'));
  box(76,66,0,14,7,9,C('#e9ecef'),C('#d4d8dc'),C('#a9aeb4'),C('#6b7178')); for(k=0;k<3;k++){ P(80+k,73,4,C('#5a8ab8'),C('#ffd98a')); P(80+k,73,5,C('#5a8ab8'),C('#ffd98a')); } P(86,73,2,C('#7a5a3a')); P(86,73,3,C('#7a5a3a')); P(86,73,4,C('#7a5a3a'));
  // ön çitler + kapı + tabela
  fence(Wu-1,0,Wu-1,Hu-1); fence(0,Hu-1,Wu-1,Hu-1,[38,58]);
  for(rx=8;rx<38;rx++) for(z=9;z<17;z++) P(rx,Hu-1,z,(z===9||z===16||rx===8||rx===37)?C('#1e3f78'):C('#f4f6f8'));
  P(10,Hu-1,8,C('#555')); P(35,Hu-1,8,C('#555'));
  PX.microText('ŞANTİYE',function(x,y){ P(9+x,Hu-1,15-y,C('#d23a2a')); });
  pb.outline(0.42);
  // ---- kule vinç (dış çizgiden sonra, kafes boşlukları açık kalsın) ----
  var mx=74, my=30, MH=Math.max(topZ+52,96), u0=Math.round(sx(mx,my)), v0=Math.round(sy(mx,my,0)), Y=C('#f2b630'), Yd=C('#c98a1c'), Yk=C('#8a5a10');
  PX.box(pb,u0,v0,8,8,4,C('#a7aaad'),C('#8d9094'),C('#6f7377'),C('#55585c'));
  for(z=4;z<MH;z++){ var vv=v0+4-z; for(var dx=-3;dx<=3;dx++){ var edge=dx===-3||dx===0||dx===3, bar=(z%6===0), dg=((z+dx+30)%6===0)||((z-dx+30)%6===0);
      if(edge||bar||dg) pb.p(u0+dx,vv,edge?(dx<0?Y:dx===0?Yd:Yk):(dx<0?Y:Yd)); } }
  var jz=MH+4, jv=v0+4-MH; // döner kısım + kabin
  PX.box(pb,u0+1,jv,5,5,4,C('#f5c84a'),Y,Yd,Yk); pb.r(u0+3,jv-3,3,3,C('#4a7aa0')); pb.p(u0+3,jv-3,C('#9fd0f0'));
  // bom (−x yönünde) ve karşı ağırlık kolu (+x)
  var L1=66, L2=22;
  function jp(d,dz){ return [u0-d, jv-2-d/2-dz]; } // d: mesafe (rx azalır)
  for(var d=-L2;d<=L1;d++){ var p0=jp(d,0), p1=jp(d,4), tri=Math.abs(((d%8)+8)%8-4); pb.p(p0[0],Math.round(p0[1]),Yd); pb.p(p0[0],Math.round(p0[1])+1,Yk); if(d>=0){ pb.p(p1[0],Math.round(p1[1])-1,Y); pb.p(p1[0],Math.round(p1[1]),Y); var pz=jp(d,tri); pb.p(pz[0],Math.round(pz[1]),Y); } else { var p2=jp(d,1); pb.p(p2[0],Math.round(p2[1]),Yd); } }
  for(d=-L2;d<=-L2+7;d++){ for(var zz=1;zz<5;zz++){ var pc=jp(d,-zz); pb.p(pc[0],Math.round(pc[1]),zz%2?C('#9a9ea2'):C('#7d8185')); } }
  // tepe (A çerçeve) + gergi halatları
  var apx=u0+1, apy=jv-20; for(k=0;k<16;k++){ pb.p(apx,jv-4-k,Yd); } var tip=jp(L1,4), cw=jp(-L2,1); pb.line(apx,apy,tip[0],Math.round(tip[1]),C('#5a5a5a')); pb.line(apx,apy,cw[0],Math.round(cw[1]),C('#5a5a5a'));
  // araba + kanca + yük
  var tr=jp(46,0), hy=Math.round(sy(bx+BA/2,my,topZ+10)); pb.r(tr[0]-2,Math.round(tr[1])+1,4,2,C('#555')); for(var yy=Math.round(tr[1])+3;yy<hy;yy++) pb.p(tr[0],yy,C('#3a3a3a'));
  PX.box(pb,tr[0]+3,hy,6,6,4,C('#c46a4a'),C('#b55a3c'),C('#8e4429'),C('#5e2c1c')); pb.p(tr[0],hy-1,C('#f0c330'));
  if(night){ em.p(apx,apy-1,C('#ff3030')); em.p(apx+1,apy-1,C('#ff6060')); var tp=jp(L1,5); em.p(tp[0],Math.round(tp[1]),C('#ff3030')); em.r(u0-2,v0+4-Math.round(MH*0.45),3,2,C('#fff4c8')); }
  if(snow){ for(d=0;d<=L1;d+=1){ var ps=jp(d,5); if(hsh(d,1,2)<0.6) pb.p(ps[0],Math.round(ps[1]),C('#f4f8fb')); } }
  return {c:pb.canvas(),e:night?em.canvas():null,ox:Hu,oy:TOP,w:SW,h:SH}; }
// ---------------- vapur / tekne ----------------
var BC={};
function boatSprite(kind,dir,night){ var key=kind+dir+(night?1:0); if(BC[key]) return BC[key];
  var big=kind==='vapur', a=big?62:28, b=big?16:10, TOP=big?34:20, pb=new PB(a+b+10,TOP+(a+b)/2+8), em=new PB(pb.w,pb.h), ox=b+5, oy=TOP;
  function bx(x,y,z,aa,bb,h,top,lf,rt,edge){ PX.box(pb,Math.round(ox+x-y),Math.round(oy+(x+y)/2-z),aa,bb,h,top,lf,rt,edge); }
  function P(x,y,z,c){ pb.p(Math.round(ox+x-y),Math.round(oy+(x+y)/2-z),c); }
  function E(x,y,z,c){ em.p(Math.round(ox+x-y),Math.round(oy+(x+y)/2-z),c); }
  var W=C('#eef0ec'), Wl=C('#dfe2de'), Wr=C('#b9bdb8'), N=C('#1f2f4a'), R=C('#c0392b'), nose=big?9:6, i;
  var hx0=dir>0?0:nose, hx1=dir>0?a-nose:a; // gövde gövdesi (burun hariç)
  bx(hx0,0,0,hx1-hx0,b,3,N,N,shd(N,0.8)); bx(hx0,0,3,hx1-hx0,b,1,R,R,shd(R,0.8)); bx(hx0,0,4,hx1-hx0,b,big?3:2,C('#b99a6e'),W,Wr,C('#8d9094'));
  for(i=0;i<nose;i++){ var nb=Math.max(2,Math.round(b*(1-i/nose))), off=Math.round((b-nb)/2), xx=dir>0?a-nose+i:nose-1-i; bx(xx,off,0,1,nb,3,N,N,shd(N,0.8)); bx(xx,off,3,1,nb,1,R,R,shd(R,0.8)); bx(xx,off,4,1,nb,big?3:2,C('#b99a6e'),W,Wr); }
  var dz=big?7:6;
  if(big){ bx(10,2,dz,a-22,b-4,7,C('#d8dcd8'),W,Wr,C('#7d8185')); for(i=12;i<a-12;i+=3){ P(i,b-2,dz+3,C('#3a6ea8')); P(i,b-2,dz+4,C('#4f86c0')); E(i,b-2,dz+3,C('#ffd98a')); E(i,b-2,dz+4,C('#ffe6a8')); }
    for(i=4;i<b-3;i+=3){ P(a-12,i,dz+3,C('#2f5f94')); E(a-12,i,dz+3,C('#ffd98a')); }
    bx(17,3,dz+7,a-36,b-6,5,C('#cfd3cf'),C('#f4f2ea'),C('#c4c7c2'),C('#7d8185')); for(i=19;i<a-19;i+=3){ P(i,b-3,dz+9,C('#3a6ea8')); E(i,b-3,dz+9,C('#ffd98a')); }
    var bridge=dir>0?a-26:14; bx(bridge,4,dz+12,8,b-8,3,C('#e8eae6'),C('#f4f2ea'),C('#c4c7c2')); for(i=0;i<8;i+=2) P(bridge+i,b-4,dz+13,C('#22364f'));
    var fx2=dir>0?22:a-28; bx(fx2,6,dz+12,4,4,9,C('#1a1a1a'),C('#f4e9d0'),C('#d8ccb0')); bx(fx2,6,dz+16,4,4,2,C('#1a1a1a'),R,shd(R,0.8)); bx(fx2,6,dz+19,4,4,2,C('#1a1a1a'),C('#222'),C('#111'));
    for(i=0;i<a;i+=10) P(i,b,dz-1,C('#ff9a3a')); // can simidi
  } else { var cx0=dir>0?6:10; bx(cx0,2,dz,12,b-4,5,C('#e4e6e2'),W,Wr,C('#7d8185')); for(i=cx0+2;i<cx0+11;i+=3){ P(i,b-2,dz+2,C('#3a6ea8')); E(i,b-2,dz+2,C('#ffd98a')); } bx(cx0+3,3,dz+5,4,b-6,4,C('#ddd'),C('#cfd3cf'),C('#aaa')); P(cx0+4,3,dz+12,C('#d23a3a')); for(i=0;i<4;i++) P(cx0+4,4,dz+8+i,C('#888')); }
  pb.outline(0.45); var o={c:pb.canvas(),e:em.canvas(),ox:ox,oy:oy,L:a/S,Wd:b/S}; BC[key]=o; return o; }
function boatKind(o){ if(!o._pk){ var i=boats.indexOf(o); o._pk=(o.big||i===3||i===5)?'vapur':'tekne'; if(o._pk==='vapur'&&Math.abs(o.vx)<22) o.vx=(o.vx<0?-1:1)*24; } return o._pk; }
PX.drawBoat=function(o,ax,ex,AXf,AYf,night){ var dir=o.vx<0?-1:1, bk=boatKind(o), hs=PX.aracOzel&&PX.aracOzel(bk==='vapur'?'_vapur':'tekne',dir>0?0:Math.PI,false);
  if(hs){ var bu=Math.round(AXf(o.x,o.y)), bv=Math.round(AYf(o.x,o.y))+Math.round(Math.sin(G.time*1.6+o.x*0.01)*0.6), u0=bu-hs.ox, v0=bv-hs.oy; ax.drawImage(hs.c,u0,v0);
    if(hs.c2) PX.hdPut(hs.c2,bu*2-hs.ox2,bv*2-hs.oy2,u0,v0,hs.c.width,hs.c.height);
    if(night){ ex.globalCompositeOperation='destination-out'; ex.drawImage(hs.c,u0,v0); ex.globalCompositeOperation='source-over'; if(hs.e) ex.drawImage(hs.e,u0,v0); }
    if(bk==='vapur'){ var fu=bu-dir*6, fv=v0+8; for(var k=0;k<6;k++){ var t=((G.time*0.5+k/6)%1); ax.fillStyle='rgba('+(night?'90,90,100,':'200,200,205,')+(0.6*(1-t)).toFixed(2)+')'; var r2=1+Math.round(t*3); ax.fillRect(Math.round(fu-dir*t*14-t*6)-r2,Math.round(fv-t*16)-r2,r2*2,r2*2); } }
    return; }
  var sp=boatSprite(bk,dir,night), u=Math.round(AXf(o.x-sp.L/2,o.y-sp.Wd/2))-sp.ox, v=Math.round(AYf(o.x-sp.L/2,o.y-sp.Wd/2))-sp.oy;
  var bob=Math.round(Math.sin(G.time*1.6+o.x*0.01)*0.6); v+=bob; ax.drawImage(sp.c,u,v);
  if(night){ ex.globalCompositeOperation='destination-out'; ex.drawImage(sp.c,u,v); ex.globalCompositeOperation='source-over'; ex.drawImage(sp.e,u,v); }
  if(sp.L>80){ // baca dumanı
    var fxw=o.x+(dir>0?-sp.L*0.5+48:sp.L*0.5-52), fu=AXf(fxw,o.y), fv=AYf(fxw,o.y)-30; for(var k=0;k<6;k++){ var t=((G.time*0.5+k/6)%1); ax.fillStyle='rgba('+(night?'90,90,100,':'200,200,205,')+(0.6*(1-t)).toFixed(2)+')'; var r2=1+Math.round(t*3); ax.fillRect(Math.round(fu-dir*t*14-t*6)-r2,Math.round(fv-t*16)-r2,r2*2,r2*2); } } };
PX.drawWake=function(o,ax,AXf,AYf,night){ var dir=o.vx<0?-1:1, k=boatKind(o), L=k==='vapur'?124:56, Wd=k==='vapur'?32:20, sx0=o.x-dir*L/2, n=k==='vapur'?70:36, len=k==='vapur'?320:150, t0=G.time;
  for(var i=0;i<n;i++){ var t=i/n, d=t*len, spread=Wd*0.45+d*0.28; var fl=hsh(i,Math.floor(t0*5+i*0.37),7); if(fl>0.8-t*0.4) continue; var al=(1-t)*0.85;
    ax.fillStyle=night?'rgba(150,170,200,'+(al*0.6).toFixed(2)+')':'rgba(245,250,255,'+al.toFixed(2)+')';
    for(var s=-1;s<=1;s+=2){ var wx=sx0-dir*d, wy=o.y+s*spread; ax.fillRect(Math.round(AXf(wx,wy)),Math.round(AYf(wx,wy)),t<0.3?2:1,1); }
    if(d<len*0.35){ var cw=o.y+(hsh(i,Math.floor(t0*8),3)-0.5)*Wd*0.7, cx=sx0-dir*d*0.9; ax.fillRect(Math.round(AXf(cx,cw)),Math.round(AYf(cx,cw)),2,1); } }
  // pruva dalgası
  var bx0=o.x+dir*L/2; ax.fillStyle=night?'rgba(150,170,200,.5)':'rgba(255,255,255,.85)'; for(var j=-3;j<=3;j++){ var by=o.y+j*Wd*0.18; ax.fillRect(Math.round(AXf(bx0+dir*(2-Math.abs(j))*2,by)),Math.round(AYf(bx0,by))+1,1,1); } };
// ---------------- ek sokak eşyaları ----------------
var prevP=PX.propSprite, PC={}; PX.flushMore=function(){ PC={}; };
PX.propSprite=function(kind){ if(PC[kind]) return PC[kind]; var pb=new PB(30,40), em=null, ox=15, oy=34, B=PX.box, i;
  switch(kind){
    case 'izgara': for(var y=-3;y<=3;y++) for(var x=-6;x<=6;x++){ if(Math.abs(x)/6+Math.abs(y)/3>1) continue; var edge=Math.abs(x)/6+Math.abs(y)/3>0.75; pb.p(ox+x,oy+y,edge?C('#3a3d44'):((x+y)%2?C('#5a4636'):C('#2e2a28'))); } break;
    case 'elektrik': B(pb,ox+3,oy-3,7,4,13,C('#b8bec4'),C('#a7adb3'),C('#868c92'),C('#5d6369')); B(pb,ox-4,oy+1,6,4,10,C('#b8bec4'),C('#a7adb3'),C('#868c92'),C('#5d6369')); pb.p(ox-4,oy-6,C('#f0c330')); pb.p(ox+1,oy-9,C('#f0c330')); pb.p(ox-3,oy-6,C('#222')); break;
    case 'reklam': pb.r(ox,oy-4,1,4,C('#444')); B(pb,ox+3,oy-5,7,2,20,C('#d0d4d8'),C('#c4c8cc'),C('#999ea4')); em=new PB(30,40);
      var ad=Math.floor(Math.random()*0)+0; for(var yy=0;yy<16;yy++) for(var xx=0;xx<5;xx++){ var cc=yy<5?C('#e0473a'):yy<11?C('#f4e7c8'):C('#2a7ab0'); if(yy>=6&&yy<10&&xx>0&&xx<4) cc=C('#c0392b'); pb.p(ox-4+xx,oy-21+yy+Math.floor(xx/2),cc); em.p(ox-4+xx,oy-21+yy+Math.floor(xx/2),shd(cc,1.05)); } break;
    case 'bisiklet': for(i=0;i<3;i++){ var bx2=ox-6+i*5, by2=oy-2+Math.floor(i*2.5); pb.circ(bx2-2,by2-2,1.6,C('#2a2a2a')); pb.circ(bx2+2,by2,1.6,C('#2a2a2a')); pb.p(bx2-2,by2-2,0); pb.line(bx2-2,by2-2,bx2+2,by2,C(['#d23a3a','#2a7ab0','#2fae5a'][i])); pb.p(bx2,by2-3,C('#222')); } pb.line(ox-9,oy-1,ox+7,oy+7,C('#7d8185')); break;
    case 'cicek': B(pb,ox+8,oy-4,16,5,4,C('#6a4a32'),C('#9b9e9a'),C('#7d807c'),C('#5d605c')); for(i=0;i<22;i++){ var fx=ox-4+hsh(i,1,4)*16-hsh(i,2,4)*4, fy=oy-6+hsh(i,2,4)*5+ (fx-ox)*0.25; pb.p(fx,fy,i%4===0?C(['#e5484d','#f2cf3c','#f0e7d0','#c86ad8'][i%4===0?(i>>2)%4:0]):(i%2?C('#4f8a3a'):C('#3a6e2a'))); pb.p(fx,fy-1,i%3?C('#4f8a3a'):C('#5fa04a')); } break;
    case 'gazete': B(pb,ox+4,oy-3,8,5,9,C('#2a5c8a'),C('#3466a8'),C('#244a78'),C('#1a3050')); for(i=0;i<3;i++){ pb.r(ox-4+i*2,oy-6+i,2,3,C(['#f4f4f0','#f0d840','#f4f4f0'][i])); pb.p(ox-4+i*2,oy-5+i,C('#222')); } B(pb,ox+4,oy-12,8,5,1,C('#d23a3a'),C('#b02a20'),C('#901a14')); break;
    case 'kedievi': B(pb,ox+3,oy-2,6,5,5,C('#c99a5a'),C('#b8894a'),C('#8f6a38'),C('#5f4626')); pb.r(ox-2,oy-3,2,2,C('#2a1a10')); pb.p(ox+1,oy-9,C('#a0532f')); pb.r(ox-1,oy-9,4,1,C('#b0603a')); pb.r(ox+5,oy+3,3,1,C('#d0d4d8')); pb.p(ox+6,oy+3,C('#a0662a')); pb.r(ox+5,oy+5,3,1,C('#3a6aa8')); pb.p(ox+6,oy+5,C('#9fc4ff')); break;
    case 'bolar': for(i=0;i<3;i++){ var px=ox-5+i*5, py=oy-1+Math.floor(i*2.5); pb.r(px,py-5,2,5,C('#3a3d48')); pb.p(px,py-5,C('#6a6f80')); pb.r(px,py-4,2,1,C('#e0c050')); } break;
    case 'cesme': B(pb,ox+6,oy-3,12,6,14,C('#e7e2d4'),C('#dcd5c2'),C('#bdb5a0'),C('#8f8878')); pb.r(ox-4,oy-10,6,5,C('#c9c0aa')); pb.r(ox-3,oy-9,4,4,C('#8f8878')); pb.p(ox-1,oy-7,C('#d0b040')); pb.p(ox-1,oy-6,C('#9fd0f0')); pb.p(ox-1,oy-5,C('#9fd0f0')); B(pb,ox+6,oy-17,12,6,2,C('#9aa6b2'),C('#8a96a2'),C('#6e7a86')); break;
    case 'durak': B(pb,ox+10,oy-6,18,6,1,C('#9fc4dd'),C('#8fb4cd'),C('#6f94ad')); pb.r(ox-8,oy-17,1,16,C('#5d6369')); pb.r(ox+8,oy-8,1,14,C('#5d6369')); for(i=0;i<18;i++) pb.p(ox-9+i,oy-18+Math.floor(i/2),C('#c0392b')); B(pb,ox+6,oy-1,10,2,2,C('#7a5a3a'),C('#6a4a2a'),C('#4a3420')); em=new PB(30,40); for(var r2=0;r2<9;r2++) for(var q2=0;q2<3;q2++){ var cq=r2<3?C('#f4d03f'):C('#e8f0f4'); pb.p(ox+9+q2,oy-14+r2-Math.floor(q2/2),cq); em.p(ox+9+q2,oy-14+r2-Math.floor(q2/2),cq); } break;
    default: return prevP(kind);
  }
  pb.outline(0.42); var o={c:pb.canvas(),e:em?em.canvas():null,ox:ox,oy:oy}; PC[kind]=o; return o; };
PX.extraStatics=function(STAT){ var near=function(x,y,r){ for(var q=0;q<STAT.length;q++){ var s=STAT[q]; if(Math.abs(s.x-x)<r&&Math.abs(s.y-y)<r) return true; } for(q=0;q<standList.length;q++){ if(Math.abs(standList[q].x-x)<40&&Math.abs(standList[q].y-y)<40) return true; } return false; };
  var add=[];
  for(var j=0;j<MH;j++) for(var i=0;i<MW;i++){ if(tiles[j*MW+i]!==SIDE) continue; var rd=[]; for(var d=0;d<4;d++) if(PX.tt(i+DX[d],j+DY[d])===ROAD) rd.push(d);
    var cx=(i+0.5)*T, cy=(j+0.5)*T;
    if(rd.length===2){ if(hsh(i,j,92)<0.6){ var bxp=cx+(DX[rd[0]]+DX[rd[1]])*16, byp=cy+(DY[rd[0]]+DY[rd[1]])*16; if(!near(bxp,byp,14)) add.push({x:bxp,y:byp,t:'prop',k:'bolar'}); } continue; }
    if(rd.length!==1) continue; var d0=rd[0]; if(isZebra(i+DX[d0],j+DY[d0])) continue;
    var h=hsh(i,j,91), x=cx+DX[d0]*15, y=cy+DY[d0]*15, k=null;
    if(h<0.30) k='agac'; else if(h<0.35) k='elektrik'; else if(h<0.40) k='reklam'; else if(h<0.44) k='bisiklet'; else if(h<0.50) k='cicek'; else if(h<0.53) k='gazete'; else if(h<0.56) k='durak'; else if(h<0.60) k='yangin'; else if(h<0.64){ k='kedievi'; x=cx-DX[d0]*14; y=cy-DY[d0]*14; }
    if(!k||near(x,y,22)) continue;
    if(k==='agac'){ add.push({x:x-0.6,y:y-0.6,t:'prop',k:'izgara'}); add.push({x:x,y:y,t:'tree',o:{x:x,y:y,r:11,street:1}}); }
    else add.push({x:x,y:y,t:'prop',k:k}); }
  // camii önüne çeşme, şantiye kapısına koniler
  for(var q=0;q<buildings.length;q++){ var b=buildings[q];
    if(b.kind==='mosque') add.push({x:b.x+b.w+20,y:b.y+b.h+30,t:'prop',k:'cesme'});
    if(b.kind==='insaat'){ for(var c=0;c<4;c++) add.push({x:b.x+80+c*14,y:b.y+b.h+12,t:'prop',k:'koni'}); add.push({x:b.x+60,y:b.y+b.h+14,t:'prop',k:'bariyer'}); add.push({x:b.x+150,y:b.y+b.h+14,t:'prop',k:'bariyer'}); } }
  for(q=0;q<add.length;q++) STAT.push(add[q]);
  PX.nStat=STAT.length; PX._stat=STAT; };
// şantiye projektörü (gece)
if(G.updHooks) updHooks.push(function(){ if((G.nightK||0)<0.2||!G.buildings) return; if(!PX._site){ PX._site=buildings.filter(function(b){ return b.kind==='insaat'; }); } PX._site.forEach(function(b){ lightPts.push({x:b.x+b.w*0.55,y:b.y+b.h*0.45,r:110,a:0.7}); }); });
})();

