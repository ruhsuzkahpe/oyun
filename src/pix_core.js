// pix_core.js — Yeditepe piksel-izometrik sanat motoru: tampon, palet, zemin "gölgelendiricisi", bina sprite üretici.
// Tüm sanat kodla, piksel piksel üretilir (özgün; referanslardan kopya yok). 1 dünya birimi = S sanat pikseli (2:1 izometrik).
(function(){
var G=window;
var PX=G.PX={S:0.5, HZ:0.55, K:2, ver:1, itemHooks:[]};
var S=PX.S;
// ---------- renk ----------
var _Cm={}; function C(hex){ if(typeof hex==='number') return hex; var v=_Cm[hex]; if(v!==undefined) return v; var h=hex.replace('#',''); if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; var r=parseInt(h.slice(0,2),16), g=parseInt(h.slice(2,4),16), b=parseInt(h.slice(4,6),16); return _Cm[hex]=((255<<24)|(b<<16)|(g<<8)|r)>>>0; }
function rgb(c){ return [c&255,(c>>>8)&255,(c>>>16)&255]; }
function pack(r,g,b,a){ r=r<0?0:r>255?255:r|0; g=g<0?0:g>255?255:g|0; b=b<0?0:b>255?255:b|0; return ((((a===undefined?255:a)&255)<<24)|(b<<16)|(g<<8)|r)>>>0; }
function shd(c,f){ var q=rgb(c); return pack(q[0]*f,q[1]*f,q[2]*f,c>>>24); }
function mix(a,b,t){ var p=rgb(a), q=rgb(b); return pack(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t); }
function warm(c,f){ var q=rgb(c); return pack(q[0]*f+8*(f>1?1:0),q[1]*f,q[2]*f*(f>1?0.97:1.04)); } // ışıkta sıcak, gölgede serin
function hsh(x,y,s){ var h=(x|0)*374761393+(y|0)*668265263+((s|0)*2246822519); h=(h^(h>>>13))*1274126177; h=h^(h>>>16); return (h>>>0)/4294967296; }
PX.C=C; PX.shd=shd; PX.mix=mix; PX.hsh=hsh; PX.pack=pack; PX.rgb=rgb;
// ---------- piksel tamponu ----------
function PB(w,h){ this.w=Math.max(1,w|0); this.h=Math.max(1,h|0); this.d=new Uint32Array(this.w*this.h); }
PB.prototype.p=function(x,y,c){ x=Math.round(x); y=Math.round(y); if(x<0||y<0||x>=this.w||y>=this.h) return; if((c>>>24)<255&&(c>>>24)>0){ var o=this.d[y*this.w+x]; if(o>>>24){ var a=(c>>>24)/255; c=mix(o,c|0xff000000,a); } } this.d[y*this.w+x]=c>>>0; };
PB.prototype.g=function(x,y){ x|=0;y|=0; if(x<0||y<0||x>=this.w||y>=this.h) return 0; return this.d[y*this.w+x]; };
PB.prototype.r=function(x,y,w,h,c){ for(var j=0;j<h;j++) for(var i=0;i<w;i++) this.p(x+i,y+j,c); };
PB.prototype.circ=function(cx,cy,r,c,ry){ ry=ry||r; for(var y=Math.floor(-ry);y<=ry;y++) for(var x=Math.floor(-r);x<=r;x++){ if((x*x)/(r*r+0.3)+(y*y)/(ry*ry+0.3)<=1) this.p(cx+x,cy+y,c); } };
PB.prototype.line=function(x0,y0,x1,y1,c){ var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0; for(var i=0;i<=n;i++){ var t=n?i/n:0; this.p(x0+(x1-x0)*t,y0+(y1-y0)*t,c); } };
// seçici dış çizgi: saydam pikselin dolu komşusu varsa onun koyusuyla boya (referans tarzı koyu kenar)
PB.prototype.outline=function(f,onlyBelow){ f=f||0.42; var w=this.w,h=this.h,d=this.d,o=new Uint32Array(d); for(var y=0;y<h;y++) for(var x=0;x<w;x++){ var i=y*w+x; if(d[i]>>>24) continue; var n=0; if(x>0&&(d[i-1]>>>24)===255) n=d[i-1]; else if(x<w-1&&(d[i+1]>>>24)===255) n=d[i+1]; else if(y<h-1&&(d[i+w]>>>24)===255) n=d[i+w]; else if(!onlyBelow&&y>0&&(d[i-w]>>>24)===255) n=d[i-w]; if(n) o[i]=shd(n,f)|0xff000000; } this.d=o; return this; };
PB.prototype.canvas=function(){ var c=mkCanvas(this.w,this.h), g=c.getContext('2d'), id=g.createImageData(this.w,this.h); new Uint32Array(id.data.buffer).set(this.d); g.putImageData(id,0,0); return c; };
PX.PB=PB;
// küçük izometrik kutu (prop/çatı eşyası): (ox,oy)=arka-üst köşenin tabandaki yeri; a=x boyu px, b=y boyu px, h=yükseklik px
PX.box=function(pb,ox,oy,a,b,h,top,lf,rt,edge){ var x,y,r;
  // sol yüz (güney, y=b): üst kenarı (ox-b .. ox-b+a)
  for(x=0;x<a;x++){ var vt=oy+b/2+Math.floor(x/2)-h; for(r=0;r<h;r++) pb.p(ox-b+x,vt+r,lf); }
  for(x=0;x<b;x++){ var vt2=oy+a/2+b/2-Math.floor((x+1)/2)-h; for(r=0;r<h;r++) pb.p(ox-b+a+x,vt2+r,rt); }
  // üst
  for(y=0;y<(a+b)/2+1;y++) for(x=-b;x<a;x++){ var dx=(x+2*y)/2, dy=(2*y-x)/2; if(dx>=0&&dx<a/1&&dy>=0&&dy<b/1) pb.p(ox+x,oy-h+y,top); }
  if(edge){ for(x=0;x<a;x++) pb.p(ox-b+x,oy+b/2+Math.floor(x/2)-h,edge); for(x=0;x<b;x++) pb.p(ox-b+a+x,oy+a/2+b/2-Math.floor((x+1)/2)-h,edge); }
};
// ---------- paletler ----------
var PAL={
  plaster:['#e9dcbc','#ecc9a0','#dda07a','#d8b26a','#a9c0cf','#b4cfa7','#e4b3ad','#efe9dc','#c9b6d6','#f0d58c','#cfd8dc','#e7c3a1'],
  brick:['#a9553c','#934733','#b9693f','#8a4b3a','#a35f4d'],
  apt:['#8593ad','#7f9c94','#9a8f86','#a8a0b8','#6f8796'],
  roof:['#cfc4b6','#bdb5ac','#d8cdbd','#b7b9b7','#c9bba5'],
  tile:['#c4553a','#b5472f','#c76a3c','#a9472e'],
  awn:[['#d94a3a','#f3e9d8'],['#2f7d5a','#f3e9d8'],['#3466a8','#f3e9d8'],['#e0a93a','#6b3d22'],['#7e3f8f','#f3e9d8'],['#1f8a8a','#f6e8c6'],['#c23b5a','#f6e8c6']],
  sign:['#2b5c8a','#7a2a2a','#2e6b43','#5a3b7a','#a3462a','#1f1f2e','#c28a1e']
};
PX.PAL=PAL;
function pk(a,h){ return a[Math.floor(h*a.length)%a.length]; }
// ---------- bina stili ----------
function bStyle(b){ var h1=hsh(b.x,b.y,1), h2=hsh(b.x,b.y,2), h3=hsh(b.x,b.y,3), h4=hsh(b.x,b.y,4);
  var cx=b.x/WW, cy=b.y/WH; // semte göre karakter: kuzey-batı eski taş/tuğla, liman tarafı renkli sıva, merkez apartman
  var kind=h1<0.28?'brick':(h1<0.42&&b.h3>90?'apt':'plaster'); if(cy>0.7&&h2<0.5) kind='plaster';
  var wall=C(kind==='brick'?pk(PAL.brick,h2):kind==='apt'?pk(PAL.apt,h2):pk(PAL.plaster,h2));
  var aw=pk(PAL.awn,h3), dd=b._dist||(b._dist=(G.districtAt?districtAt(b.x+b.w/2,b.y+b.h/2):'')), ov=null;
  if(dd==='Yenişehir'){ kind='apt'; wall=C(pk(['#8fb3c8','#9fc3d8','#7fa6bd','#a9c9db','#6f95ad','#b8cfdc'],h2)); ov={trim:C('#dfe9ef'),win:C(h4<0.5?'#1d3a55':'#24476a'),roof:C(pk(['#2c3e50','#34495e','#3d566e','#22313f'],h4)),tiled:false}; }
  else if(dd==='Sanayi'){ kind='plaster'; wall=C(pk(['#a8a39a','#9a958c','#b3ada2','#8f8a80','#c0b49a','#8a8f94'],h2)); aw=['#7f8c8d','#5d6d7e']; ov={trim:C('#6e6a63'),roof:C(pk(['#6e7b85','#7f8c8d','#5d6d7e','#a04030'],h4)),tiled:false,shutter:C(pk(['#7f8c8d','#95a5a6','#5d6d7e'],h3))}; }
  var R0={kind:kind, wall:wall, trim:C(kind==='brick'?'#e8dcc8':(h4<0.5?'#f4eee2':'#e6d6bd')), roof:C(b.kind==='tiled'?pk(PAL.tile,h4):pk(PAL.roof,h4)), tiled:b.kind==='tiled',
    awn1:C(aw[0]), awn2:C(aw[1]), sign:C(pk(PAL.sign,h1*7%1)), shop:!!b.name&&b.kind!=='police'&&b.kind!=='hospital', win:C(h4<0.3?'#33465f':'#3a4e66'), shutter:h2<0.25?C(pk(['#4f7f5a','#8a5a3a','#5f6f8a'],h3)):0,
    seed:Math.floor(h1*1e6)}; if(ov) for(var k in ov) R0[k]=ov[k]; return R0; }
PX.bStyle=bStyle;
var FH=13;
function floorsOf(b){ var f=Math.max(2,Math.min(6,Math.round(b.h3*PX.HZ/FH))); var dd=b._dist||(b._dist=(G.districtAt?districtAt(b.x+b.w/2,b.y+b.h/2):'')); if(dd==='Yenişehir'&&b.kind!=='fountain') return Math.min(9,f+3+(Math.floor(hsh(b.x,b.y,9)*3))); if(dd==='Sanayi') return 2; return f; }
PX.bHeightPx=function(b){ return 4+16+(floorsOf(b)-1)*FH+3; };
// ---------- bina sprite'ı ----------
// dönen: {c:canvas, ox, oy} — ox,oy: (x0,y0) dünya köşesinin (zemin) sprite içindeki pikseli. e: gece ışık (emisif) katmanı.
PX.buildBuilding=function(b,mode){ // mode: 0 gündüz, 1 gece(ışıklı pencere ayrı katmanda), snow bayrağı mode&2
  var st=b._pst||(b._pst=bStyle(b)), snow=!!(mode&2);
  var Wu=Math.max(8,Math.round(b.w*S/2)*2), Hu=Math.max(8,Math.round(b.h*S/2)*2), nf=floorsOf(b), gf=16, Ht=4+gf+(nf-1)*FH+3, TOP=26, SHL=Math.min(20,Math.round(Ht*0.3));
  var SW=Wu+Hu+SHL+2, SH=TOP+Ht+(Wu+Hu)/2+2+SHL/2;
  var pb=new PB(SW,SH), em=new PB(SW,SH), ox=Hu, oy=TOP+Ht, x, y, r, c;
  var wallL=warm(st.wall,1.0), wallR=shd(st.wall,0.72), trim=st.trim, dark=shd(st.wall,0.35);
  // gölge (doğuya, +x yönüne düşer): doğu duvarı taban çizgisi +x yönünde kaydırılır
  for(var sk=0;sk<SHL;sk++) for(x=0;x<Hu;x++){ var bv=oy+(Wu+Hu)/2-Math.floor((x+1)/2); var si=(bv+Math.floor(sk/2))*SW+Wu+x+sk; if(si>=0&&si<pb.d.length&&!pb.d[si]) pb.d[si]=0x48000000; }
  // cephe bölümleri: uzun cepheler farklı renk/pencere düzeniyle "yan yana binalar" gibi bölünür
  function segs(len,side){ var out=[], p0=0, q=0; while(p0<len){ var sl=len-p0<44?len-p0:(24+Math.floor(hsh(q,side,st.seed)*3)*8); if(len-p0-sl<16) sl=len-p0; out.push({a:p0,b:p0+sl,i:q}); p0+=sl; q++; } return out; }
  var SEG=[segs(Wu,0),segs(Hu,1)], WPAL=st.kind==='brick'?PAL.brick:st.kind==='apt'?PAL.apt:PAL.plaster;
  function segOf(side,cc){ var L=SEG[side]; for(var i=0;i<L.length;i++) if(cc<L[i].b) return L[i]; return L[L.length-1]; }
  function segWall(sg,side){ if(sg.i===0&&side===0) return st.wall; var hh=hsh(sg.i+side*7,3,st.seed); return hh<0.45?st.wall:C(pk(WPAL,hh*5%1)); }
  var shopFaces=st.noShop?[false,false]:[st.shop||hsh(1,0,st.seed)<0.55, st.shop?hsh(2,0,st.seed)<0.6:hsh(2,0,st.seed)<0.35];
  var _wg=-1;
  function face(side,cc,rr,len){ var sg=segOf(side,cc), lc=cc-sg.a, sl=sg.b-sg.a, k=side?0.74:1.0, wbase=segWall(sg,side), base=side?shd(wbase,0.74):warm(wbase,1.0), col=base;
    if(st.kind==='brick'){ var row=rr%3, off=(Math.floor(rr/3)%2)*2; if(row===2||((lc+off)%4===0&&row!==2)) col=shd(base,0.88); else if(hsh(cc,rr,st.seed)<0.07) col=shd(base,1.07); }
    else if(hsh(cc>>1,rr>>1,st.seed+sg.i)<0.05) col=shd(base,0.95);
    if(lc===0&&sg.a>0) return shd(base,0.72); // bölüm arası pilaster / yağmur borusu
    if(rr<3) return rr===0?shd(trim,k):rr===1?shd(trim,k*0.88):shd(base,0.78); // korniş
    var fromBot=Ht-1-rr;
    if(fromBot<3) return shd(base,0.62); // kaide
    var gTop=Ht-4-gf;
    if(rr>=gTop){ var gr=rr-gTop, shopHere=shopFaces[side]&&sl>=22&&(sg.i%2===0||st.shop);
      if(gr===0) return shd(trim,k*0.9);
      if(shopHere){ // tabela, tente, vitrin, kapı
        if(gr<5){ if(lc<2||lc>=sl-1) return col; var sc=sg.i?C(pk(PAL.sign,hsh(sg.i,side,st.seed))):st.sign; if(gr===1||gr===4) return shd(sc,0.7*k); if((lc%3===1)&&hsh(lc,gr,st.seed+sg.i)<0.55){ _wg=-3; return shd(C('#f6ecd0'),k); } return shd(sc,k); }
        if(gr<8){ if(lc<1||lc>=sl) return col; var aw1=sg.i?C(pk(PAL.awn,hsh(sg.i,9,st.seed))[0]):st.awn1, stp=(Math.floor((lc+1)/2)%2)?aw1:st.awn2; if(gr===7&&lc%2===1) return 0; return shd(stp,k*(gr===5?1.1:gr===7?0.8:1)); }
        var dW=4, d0=sl-dW-2, door=(lc>=d0&&lc<d0+dW);
        if(door){ if(fromBot===3) return shd(C('#c9c0b2'),k); return shd(C(sg.i%2?'#4a3426':'#2f3a44'),k*(lc===d0+dW-1?0.75:1))|0; }
        if(lc>=2&&lc<d0-1){ if(fromBot===3) return shd(trim,k*0.9); if(gr===8) return shd(C('#2a2522'),k); var gl=C('#4f6f8c'); if((lc+gr)%9===0||(lc+gr)%9===1) gl=C('#a9c6dd'); if(gr>fromBot-6+gr-0&&false) gl=0; _wg=-2; if(fromBot<6){ var it=hsh(lc>>1,0,st.seed+sg.i); gl=C(pk(['#d9b25a','#c96f4a','#79a86a','#e0d4c0','#c94a5a','#5a8ac9'],it)); } return shd(gl,k); }
        return col; }
      // konut girişi: kapı + basamak + posta kutusu
      var dc=Math.floor(sl/2)-2; if(lc>=dc&&lc<dc+4&&gr===2) {} if(lc>=dc&&lc<dc+4&&gr>=3){ if(gr===3) return shd(trim,k*0.9); if(fromBot===3) return shd(C('#c9c0b2'),k); return shd(C('#5a3e2c'),k*(lc===dc+3?0.78:1)); }
      if(lc===dc+5&&gr>=6&&gr<=8) return shd(C('#d9b030'),k);
      if(gr>=3&&gr<=fromBot-0&&fromBot>4&&((lc-3)%9<5)&&lc>2&&lc<sl-3&&!(lc>=dc-2&&lc<dc+6)){ var wi0=(lc-3)%9; if(gr===3) return shd(trim,k*0.85); if(wi0===0||wi0===4) return shd(trim,k*0.9); return shd(C('#3a4e66'),k); }
      return col; }
    // üst katlar
    var fr=(rr-3)%FH, fi=Math.floor((rr-3)/FH);
    if(fr===0&&rr>3) return shd(base,0.86); // kat silmesi
    var pitch=sg.i%2?10:9, m0=3, wi=(lc-m0)%pitch, wn=Math.floor((lc-m0)/pitch), maxWn=Math.floor((sl-m0-1)/pitch);
    if(lc<m0||wn>=maxWn) return col;
    var seedW=hsh(wn+side*31+sg.i*7,fi,st.seed), balc=fi>=0&&seedW<0.2, ac=seedW>0.84, flower=seedW>0.62&&seedW<0.72, dish=seedW>0.95;
    var W6=6, wt=2, wb=10;
    if(wi<W6&&fr>=wt&&fr<wb){ // pencere
      if(fr===wt) return shd(trim,k*0.8); // lento
      if(wi===0||wi===W6-1) return shd(trim,k*(wi===0?1.0:0.82));
      if(st.shutter&&seedW<0.5&&(wi===0||wi===W6-1)) return shd(st.shutter,k);
      var g2=st.win; if(fr===wt+1) g2=shd(trim,0.8); else if(fr===wt+2&&wi===1) g2=C('#a8bfd6'); else if(fr===wt+3&&wi===2) g2=C('#7d97b3'); else if(wi===3&&fr>wt+1) g2=shd(trim,0.7);
      if(seedW>0.4&&seedW<0.55&&fr>=wt+2&&fr<=wt+3&&wi!==3) g2=C('#ead9b2'); // perde
      if(dish&&fr>=wt+4&&fr<=wt+6&&wi>=1&&wi<=2) g2=C('#f2f2ee');
      if(wi>=1&&wi<=4&&fr>wt+1) _wg=(wn+side*31+sg.i*7)*64+fi+1; return shd(g2,k); }
    if(fr===wb&&wi>=0&&wi<W6) return shd(trim,k*0.95);   // denizlik
    if(balc&&fr>=wb-3&&fr<=wb+1&&wi>=-1&&wi<=W6){ if(fr===wb+1) return shd(trim,k*0.75); if(fr===wb-3) return shd(C('#2b2626'),k); return (lc%2)?shd(C('#2b2626'),k):(seedW<0.08&&fr===wb-2?shd(C(pk(['#e05a4a','#3a7ad0','#f0c040','#f4f0e6'],lc/9%1)),k):col); }
    if(flower&&fr===wb+1&&wi<W6) return (lc%2)?shd(C('#4f8a3a'),k):shd(C(pk(['#e0484a','#f0d040','#f39ac0'],seedW*9%1)),k);
    if(ac&&wi>=W6&&wi<pitch&&fr>=4&&fr<=7) return shd(C(fr===7?'#9aa0a2':'#dfe2e2'),k);
    return col; }
  var TT=TOP; // çatı düzlemi satırı = TOP + roof v
  // yüzler
  for(x=0;x<Wu;x++){ var vt=TT+Hu/2+Math.floor(x/2); for(r=0;r<Ht;r++){ _wg=-1; c=face(0,x,r,Wu); if(c) pb.p(x,vt+r,c); if((mode&1)&&_wg!==-1){ var lw=_wg===-2?C('#ffe2a0'):_wg===-3?C('#fff6d6'):(hsh(_wg,5,st.seed)<0.55?(hsh(_wg,6,st.seed)<0.12?C('#a6c8ff'):(hsh(_wg,7,st.seed)<0.5?C('#ffd27a'):C('#ffbe6a'))):0); if(lw) em.p(x,vt+r,lw); } } }
  for(x=0;x<Hu;x++){ var vt3=TT+(Wu+Hu)/2-Math.floor((x+1)/2); for(r=0;r<Ht;r++){ _wg=-1; c=face(1,x,r,Hu); if(c) pb.p(Wu+x,vt3+r,c); if((mode&1)&&_wg!==-1){ var lw=_wg===-2?C('#ffe2a0'):_wg===-3?C('#fff6d6'):(hsh(_wg,5,st.seed)<0.55?(hsh(_wg,6,st.seed)<0.12?C('#a6c8ff'):(hsh(_wg,7,st.seed)<0.5?C('#ffd27a'):C('#ffbe6a'))):0); if(lw) em.p(Wu+x,vt3+r,lw); } } }
  // ön köşe vurgusu
  for(r=3;r<Ht;r++) pb.p(Wu,TT+(Wu+Hu)/2+r,shd(trim,0.75));
  // çatı (piksel merkezli ters izdüşüm; kırma çatıda yükseklik kaydırması)
  var rf=snow?C('#eef3f8'):st.roof, maxRise=st.tiled?Math.min(20,Math.min(Wu,Hu)*0.4):0;
  for(var s2=0;s2<(Wu+Hu)*2;s2++) for(var t=0;t<Wu*2;t++){ var rx=t/2, ry=s2/2-rx; if(ry<0||ry>=Hu) continue; // rx+ry artan sırada (arkadan öne)
    var u=Hu+rx-ry, v=(rx+ry)/2, col2;
    if(st.tiled){ var dN=ry, dS=Hu-1-ry, dW=rx, dE=Wu-1-rx, m=Math.min(dN,dS,dW,dE), rise=Math.min(maxRise,m*0.55), fct;
      if(m===dS) fct=1.0; else if(m===dE) fct=0.72; else if(m===dW) fct=0.9; else fct=0.8;
      /* kiremit dizileri: saçağa paralel 3 piksellik sıralar (üst kenar parlak, alt kenar gölge), sıra başına kaydırılmış dikey derzler; kırma çizgileri parlak */
      var ns=(m===dS||m===dN), along=ns?rx:ry, row=Math.floor(m/3), inRow=m-row*3, joint=((Math.floor(along)+(row&1)*2)%4)===0, kf=fct;
      if(inRow<1) kf*=0.8; else if(inRow<2) kf*=1.07; if(joint&&inRow>=1) kf*=0.9;
      var hip=Math.abs(Math.min(dN,dS)-Math.min(dW,dE))<0.75&&m>1; if(hip) kf=Math.max(fct,0.95)*1.12;
      col2=shd(rf,kf); if(m<1) col2=shd(rf,0.55);
      if(snow&&m>1){ col2=shd(C('#eef3f8'),fct*(inRow<1?0.94:1)); if(hip) col2=C('#ffffff'); }
      pb.p(u,TT+v-rise,col2); continue; }
    var edgeD=Math.min(rx,ry,Wu-1-rx,Hu-1-ry);
    /* düz çatı: parapet (dış koyu kenar + parlak üst kapak), iç kenarda parapetin gölgesi (arka iki kenar), temiz yüzey + seyrek membran derzleri */
    if(edgeD<1) col2=shd(trim,0.7); else if(edgeD<2.5) col2=shd(trim,ry<2.5||rx<2.5?1.0:1.08); else if(edgeD<4.5&&(ry<4.5||rx<4.5)) col2=shd(rf,edgeD<3.5?0.74:0.86); else if(edgeD<3.5) col2=shd(rf,0.9); else { col2=rf; if((Math.floor(rx)%10===0)||(Math.floor(ry)%10===0)) col2=shd(rf,0.95); }
    pb.p(u,TT+v-(edgeD<2.5?2:0),col2); }
  // çatı eşyaları (düz çatı): klima, su deposu, güneş enerjisi, çanak anten, merdiven kulübesi, baca
  if(!st.tiled){ var n=Math.floor(Wu*Hu/500)+1;
    for(var q=0;q<n;q++){ var hq=hsh(q,7,st.seed), rx2=6+hsh(q,1,st.seed)*(Wu-16), ry2=6+hsh(q,2,st.seed)*(Hu-16), u2=Hu+rx2-ry2, v2=TT+(rx2+ry2)/2;
      if(hq<0.3){ PX.box(pb,u2,v2,4,4,4,C('#e3e3df'),C('#cfd1cf'),C('#a3a6a6'),0); pb.p(u2-1,v2-2,C('#6b6f70')); pb.p(u2+1,v2-1,C('#6b6f70')); }
      else if(hq<0.55){ // güneş enerjili su ısıtıcı (İstanbul çatılarının vazgeçilmezi)
        for(var z=0;z<5;z++) for(var z2=0;z2<8;z2++){ var pc=(z2%3===2||z===0)?C('#8fb0d8'):C('#2a4272'); pb.p(u2-4+z2,v2-z-Math.floor(z2/2)+2,pc); }
        for(z=0;z<7;z++){ pb.p(u2-3+z,v2-7-Math.floor(z/2)+2,C('#f4f4f0')); pb.p(u2-3+z,v2-6-Math.floor(z/2)+2,C('#cfd2d2')); }
        pb.p(u2-4,v2+1,C('#555')); pb.p(u2+3,v2-2,C('#555')); }
      else if(hq<0.7){ pb.circ(u2,v2-4,2.2,C('#f0f0ec')); pb.p(u2+1,v2-4,C('#b0b4b4')); pb.line(u2,v2-2,u2,v2,C('#777')); }
      else if(hq<0.82){ PX.box(pb,u2,v2,8,7,9,shd(trim,0.95),shd(st.wall,0.95),shd(st.wall,0.7),0); for(r=0;r<5;r++) pb.p(u2-7+3,v2-3-r+2,C('#5a3e2c')); }
      else { PX.box(pb,u2,v2,3,3,6,C('#8a5a48'),C('#9a6450'),C('#6e463a'),0); }
      if(snow){ pb.p(u2,v2-6,C('#f6f8fb')); } } }
  else if(hsh(9,9,st.seed)<0.5){ var cu=Hu+Wu*0.6-Hu*0.3, cv=TT+(Wu*0.6+Hu*0.3)/2-maxRise*0.6; PX.box(pb,cu,cv,3,3,8,C('#9c5e48'),C('#a66a52'),C('#74483a'),0); }
  pb.outline(0.35,false);
  var out={c:pb.canvas(), ox:ox, oy:oy, w:SW, h:SH, e:(mode&1)?em.canvas():null};
  return out; };
// ---------- zemin gölgelendiricisi: dünya noktası -> renk ----------
var GRS=[C('#6f9a4a'),C('#6a9446'),C('#77a24f'),C('#62893f')];
var ASF=C('#57505d'), ASF2=C('#5b5461'), ASF3=C('#514a57'), MARK=C('#e6dcc6'), MARKY=C('#e7c34a'), EDGE=C('#d7c3c3');
var SWK=[C('#bfae9f'),C('#b5a495'),C('#c7b8aa'),C('#b9a99b')], MORT=C('#9a8a7e'), CURB=C('#dcc8ae'), CURBD=C('#9a8670');
var PLZ=[C('#d6c4a4'),C('#cdb998'),C('#dccbad')], WAT=C('#2f6f9a'), WAT2=C('#3a82ad'), WATD=C('#245b82'), PIERC=[C('#8a6242'),C('#7c573a'),C('#966c48')];
function tt(i,j){ if(i<0||j<0||i>=MW||j>=MH) return WATER; return tiles[j*MW+i]; }
PX.tt=tt;
function vn(x,y,sc,sd){ var gx=x/sc, gy=y/sc, x0=Math.floor(gx), y0=Math.floor(gy), fx=gx-x0, fy=gy-y0; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy); var a=hsh(x0,y0,sd), b=hsh(x0+1,y0,sd), c=hsh(x0,y0+1,sd), d=hsh(x0+1,y0+1,sd); return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy; }
PX.vn=vn;
var __G1c1b20=C('#1c1b20'); var __G26242c=C('#26242c'); var __G26252a=C('#26252a'); var __G2a292e=C('#2a292e'); var __G2e2620=C('#2e2620'); var __G38363b=C('#38363b'); var __G3c4350=C('#3c4350'); var __G4a3424=C('#4a3424'); var __G4a4950=C('#4a4950'); var __G4d4c54=C('#4d4c54'); var __G55545b=C('#55545b'); var __G67666d=C('#67666d'); var __G777=C('#777'); var __G7f9a46=C('#7f9a46'); var __G8d8478=C('#8d8478'); var __G9aa4b2=C('#9aa4b2'); var __G9fd0e0=C('#9fd0e0'); var __Gad9a7c=C('#ad9a7c'); var __Gb4bdc9=C('#b4bdc9'); var __Gb8662e=C('#b8662e'); var __Gb9785a=C('#b9785a'); var __Gc5cfdb=C('#c5cfdb'); var __Gc9d2dc=C('#c9d2dc'); var __Gcdd5df=C('#cdd5df'); var __Gd5dfea=C('#d5dfea'); var __Gd6e2ee=C('#d6e2ee'); var __Gd9a23a=C('#d9a23a'); var __Gdde5ee=C('#dde5ee'); var __Gdfe7f0=C('#dfe7f0'); var __Ge5484d=C('#e5484d'); var __Ge9eff6=C('#e9eff6'); var __Geef3f8=C('#eef3f8'); var __Gf0e7d0=C('#f0e7d0'); var __Gf2cf3c=C('#f2cf3c'); var __Gf2f5f8=C('#f2f5f8'); var __Gf2f6fa=C('#f2f6fa'); var __Gf4f7fb=C('#f4f7fb'); 
/* el çizimi zemin dokuları (gorsel/zemin.png, 4x4 × 64px): 0 asfalt 1 şeritli 2 kaldırım 3 geçit 4 arnavut 5 kilit taşı 6 beton 7 çini 8 çim 9 toprak 10 çim-toprak 11 çakıl 12 deniz 13 kıyı 14 iskele 15 rıhtım */
var ZT=null, ZN=64; (function(){ if(typeof Image==='undefined') return; var im=new Image(); im.onload=function(){ try{ var c=document.createElement('canvas'); c.width=im.width; c.height=im.height; var g=c.getContext('2d'); g.drawImage(im,0,0); var d=g.getImageData(0,0,c.width,c.height).data, a=new Uint32Array(c.width*c.height);
  for(var k=0;k<a.length;k++) a[k]=pack(d[k*4],d[k*4+1],d[k*4+2]); ZT={a:a,w:c.width}; if(!(G.settings&&settings.eskiZemin)&&PX.clearChunks) PX.clearChunks(); }catch(e){} }; im.src='gorsel/zemin.png'; })();
function zt(id,fx,fy,i,j){ var hv=hsh(i,j,77), x=fx/T, y=fy/T; if(hv<0.5) x=1-x; if(hsh(i,j,78)<0.5) y=1-y; if(id===4||id===5||id===8||id===9||id===11||id===12||id===14){ if(hv>0.75){ var tq=x; x=y; y=tq; } }
  var tx=Math.min(ZN-1,Math.max(0,(x*ZN)|0)), ty=Math.min(ZN-1,Math.max(0,(y*ZN)|0)); return ZT.a[((id>>2)*ZN+ty)*ZT.w+(id&3)*ZN+tx]; }
/* el çizimi yol şeridi / kavşak / kıyı (gorsel/yol.png 384x256): RS x0 128×256 (kesit×boyuna, 263 birim periyot), RI x128 128×128, KB x256 y0 128×32 (su), KQ x256 y32 (rıhtım taşı) */
var YT=null; (function(){ if(typeof Image==='undefined') return; var im=new Image(); im.onload=function(){ try{ var c=document.createElement('canvas'); c.width=im.width; c.height=im.height; var g=c.getContext('2d'); g.drawImage(im,0,0); var d=g.getImageData(0,0,c.width,c.height).data, a=new Uint32Array(c.width*c.height);
  for(var k=0;k<a.length;k++) a[k]=pack(d[k*4],d[k*4+1],d[k*4+2]); YT={a:a,w:c.width}; if(PX.clearChunks) PX.clearChunks(); }catch(e){} }; im.src='gorsel/yol.png'; })();
function yrs(cr,al){ var x=Math.min(127,Math.max(0,(cr/144*128)|0)), y=((((al%263)+263)%263)/263*256)|0; return YT.a[Math.min(255,y)*YT.w+x]; }
function yri(x,y){ x=Math.min(127,Math.max(0,(x/144*128)|0)); y=Math.min(127,Math.max(0,(y/144*128)|0)); return YT.a[y*YT.w+128+x]; }
function ykb(along,d,q){ var x=((((along%100)+100)%100)/100*128)|0, y=Math.min(31,Math.max(0,(d/(q?14:12)*32)|0)); return YT.a[(y+(q?32:0))*YT.w+256+Math.min(127,x)]; }
PX.zeminHD=function(){ return !!ZT&&!(G.settings&&settings.eskiZemin); };
PX.ground=function(wx,wy,snow){ var i=Math.floor(wx/T), j=Math.floor(wy/T), t=tt(i,j), fx=wx-i*T, fy=wy-j*T, h=hsh(wx>>2,wy>>2,7), c, Z=ZT&&!(G.settings&&settings.eskiZemin);
  if(t===ROAD){ c=h<0.6?ASF:(h<0.85?ASF2:ASF3); var hn=hsh(wx>>1,wy>>1,3); if(hn<0.015) c=shd(c,1.12); else if(hn>0.99) c=shd(c,0.85); if(Z) c=zt(0,fx,fy,i,j);
    var vr=(i%9)<3, hr=(j%9)<3, inter=vr&&hr; var yr=Z&&YT&&(vr||hr); if(yr){ var i0y=i-(i%9), j0y=j-(j%9); c=inter?yri(wx-i0y*T,wy-j0y*T):vr?yrs(wx-i0y*T,wy):yrs(wy-j0y*T,wx); }
    // asfalt ayrıntısı: yama, çatlak, rögar, mazgal (karo başına deterministik)
    var pt=Z?1:hsh(i,j,41); if(pt<0.13){ var px0=hsh(i,j,42)*20, py0=hsh(i,j,43)*20, pw=12+hsh(i,j,44)*18, ph=10+hsh(i,j,45)*14; if(fx>px0&&fx<px0+pw&&fy>py0&&fy<py0+ph) c=(fx<px0+1||fx>px0+pw-1||fy<py0+1||fy>py0+ph-1)?__G38363b:mix(c,__G4d4c54,0.55); }
    var ck=Z?1:hsh(i,j,51); if(ck<0.22){ var ang=hsh(i,j,52)*3.14, ca=Math.cos(ang), sa=Math.sin(ang), lx=(fx-24)*ca+(fy-24)*sa, ly=(fy-24)*ca-(fx-24)*sa, wob=Math.sin(lx*0.35+ck*40)*2+Math.sin(lx*0.9)*0.7; if(Math.abs(lx)<17&&Math.abs(ly-wob)<0.7) c=shd(c,0.72); else if(lx>2&&lx<12&&Math.abs(ly-wob-(lx-2)*0.7)<0.6) c=shd(c,0.75); }
    var mh=hsh(i,j,31); if(mh<0.07){ var mdx=fx-12-hsh(i,j,32)*24, mdy=fy-12-hsh(i,j,33)*24, mr=Math.sqrt(mdx*mdx+mdy*mdy); if(mr<7.5) c=mr>6.2?__G26252a:(((Math.floor((mdx+8)/2.5)+Math.floor((mdy+8)/2.5))&1)?__G55545b:__G67666d); }
    if(hsh(i,j,61)<0.35){ var sN=tt(i,j-1)===SIDE&&fy<6, sW=tt(i-1,j)===SIDE&&fx<6, sS=tt(i,j+1)===SIDE&&fy>42, sE=tt(i+1,j)===SIDE&&fx>42; if(((sN||sS)&&fx>18&&fx<32)||((sW||sE)&&fy>18&&fy<32)){ var gd=(sN||sS)?wx:wy; c=((Math.floor(gd/1.5))&1)?__G1c1b20:__G4a4950; if((sN&&fy<1)||(sS&&fy>47)||(sW&&fx<1)||(sE&&fx>47)) c=__G2a292e; } }
    if(hsh(i,j,71)<0.1){ var odx=fx-24-hsh(i,j,72)*10, ody=fy-24; if(odx*odx*0.6+ody*ody*1.4<30*hsh(i,j,73)) c=mix(c,__G26242c,0.45); }
    // kaldırım dibi gölgesi
    if(tt(i,j-1)===SIDE&&fy<4||tt(i-1,j)===SIDE&&fx<4) c=shd(c,0.78);
    if(!inter){
      if(hr&&!vr){ var j0=j-(j%9), cy=j0*T+72; if(!yr){ if(Math.abs(wy-cy)<2&&(wx%48)<26) c=MARK; if(Math.abs(wy-(j0*T+7))<1.5||Math.abs(wy-(j0*T+137))<1.5) c=EDGE; }
        var ii=i%9; if((ii===3||ii===8)&&fx>6&&fx<42&&(wy%12)<6&&Math.abs(wy-cy)<64) c=MARK; if((ii===3&&fx<4)||(ii===8&&fx>44)) { if(Math.abs(wy-cy)<64) c=shd(MARK,0.92); } }
      if(vr&&!hr){ var i0=i-(i%9), cx=i0*T+72; if(!yr){ if(Math.abs(wx-cx)<2&&(wy%48)<26) c=MARK; if(Math.abs(wx-(i0*T+7))<1.5||Math.abs(wx-(i0*T+137))<1.5) c=EDGE; }
        var jj=j%9; if((jj===3||jj===8)&&fy>6&&fy<42&&(wx%12)<6&&Math.abs(wx-cx)<64) c=MARK; }
    } else { if(hsh(i,j,11)<0.3&&hsh(wx>>3,wy>>3,5)<0.05) c=ASF3; }
    if(snow){ var acr=-1; if(hr&&!vr) acr=wy-(j-(j%9))*T; else if(vr&&!hr) acr=wx-(i-(i%9))*T;
      /* hafif, yarı erimiş kar: şeritler temiz ve ıslak; yalnız yol kenarında ince, yamalı birikinti */
      var lf2=vn(wx,wy,44,9)*0.72+vn(wx,wy,13,19)*0.28, wetc=shd(mix(c,__G3c4350,0.25),0.88);
      if(acr>=0&&(acr<9||acr>135)&&lf2<0.55) c=lf2<0.42?(hsh(wx>>1,wy>>1,9)<0.12?__Gcdd5df:__Ge9eff6):__Gb4bdc9;
      else if(acr<0&&lf2<0.16) c=__Gb4bdc9;
      else c=wetc; }
    return c; }
  if(Z&&YT&&t!==ROAD&&t!==PIER&&t!==WATER){ var qd=99, qa=0; for(var d3=0;d3<4;d3++){ if(tt(i+DX[d3],j+DY[d3])===WATER){ var dd3=d3===0?T-fx:d3===1?T-fy:d3===2?fx:fy; if(dd3<qd){ qd=dd3; qa=(d3&1)?wx:wy; } } } if(qd<14){ var qc=ykb(qa,qd,1); return snow?mix(qc,__Gf2f5f8,0.45):qc; } }
  if(t===SIDE){ // kaldırım: döşeme taşları + bordür
    var nR=tt(i,j+1)===ROAD, sR=tt(i,j-1)===ROAD, eR=tt(i+1,j)===ROAD, wR=tt(i-1,j)===ROAD;
    var cb=(nR&&fy>43)||(sR&&fy<5)||(eR&&fx>43)||(wR&&fx<5);
    if(cb){ var edgeOuter=(nR&&fy>46)||(sR&&fy<2)||(eR&&fx>46)||(wR&&fx<2); c=edgeOuter?CURBD:CURB; if(((nR||sR)&&(Math.floor(wx/12)%2))||((eR||wR)&&(Math.floor(wy/12)%2))) c=shd(c,0.95); return snow&&vn(wx,wy,30,5)<0.5?mix(c,__Gf2f5f8,0.6):c; }
    var px=Math.floor(wx/16), py=Math.floor(wy/16)+(px%2?0.5:0), pyi=Math.floor(py); var lx=wx%16, ly=(wy+(px%2?8:0))%16;
    if(Z) c=zt(2,fx,fy,i,j); else if(lx<2||ly<2) c=MORT; else { c=SWK[Math.floor(hsh(px,pyi,1)*4)]; if(hsh(wx>>1,wy>>1,2)<0.04) c=shd(c,0.9); if(lx===2||ly===2) c=shd(c,1.06); }
    var lf=hsh(wx>>1,wy>>1,13); if(lf<0.006) c=__Gd9a23a; else if(lf<0.009) c=__Gb8662e; else if(lf<0.012) c=__G7f9a46;
    if(snow){ var sl=vn(wx,wy,40,31)*0.7+vn(wx,wy,11,33)*0.3; if(sl<0.36) c=mix(c,__Gf2f6fa,0.8); else if(sl<0.42) c=mix(c,__Gc9d2dc,0.55); else c=shd(c,0.86); }
    return c; }
  if(t===WATER){ var ns=0; for(var d=0;d<4;d++){ var q=tt(i+DX[d],j+DY[d]); if(q!==WATER){ var dd=d===0?T-fx:d===1?T-fy:d===2?fx:fy; if(dd<10) ns=Math.max(ns,1-dd/10); } }
    c=hsh(wx>>3,wy>>2,4)<0.5?WAT:WATD; if(hsh(wx>>2,wy>>1,6)<0.04) c=WAT2; if(Z) c=shd(zt(12,fx,fy,i,j),0.85); if(Z&&YT){ var kd=99, ka=0; for(var d2=0;d2<4;d2++){ var q2=tt(i+DX[d2],j+DY[d2]); if(q2!==WATER&&q2!==PIER){ var dd2=d2===0?T-fx:d2===1?T-fy:d2===2?fx:fy; if(dd2<kd){ kd=dd2; ka=(d2&1)?wx:wy; } } } if(kd<12) return shd(ykb(ka,kd,0),0.92); return c; } if(ns>0.6) c=__G9fd0e0; else if(ns>0.3) c=WAT2; return c; }
  if(t===PIER&&Z) return zt(14,fx,fy,i,j);
  if(t===PIER){ var pl2=Math.floor(wy/8); c=PIERC[Math.floor(hsh(pl2,Math.floor(wx/40),2)*3)]; if(wy%8<1.5) c=__G4a3424; if((wx%40)<2&&(wy%8)>3&&(wy%8)<5) c=__G2e2620; return c; }
  if(t===PLAZA&&Z&&!snow) return zt(4,fx,fy,i,j);
  if(t===PLAZA){ var a2=Math.floor(wx/24), b2=Math.floor(wy/24); c=PLZ[Math.floor(hsh(a2,b2,3)*3)]; if(wx%24<2||wy%24<2) c=__Gad9a7c; if(((a2+b2)%4===0)&&(wx%24)>9&&(wx%24)<15&&(wy%24)>9&&(wy%24)<15) c=__Gb9785a; if(snow){ var sp=vn(wx,wy,40,37)*0.7+vn(wx,wy,11,39)*0.3; c=sp<0.38?mix(c,__Gf2f5f8,0.75):sp<0.44?mix(c,__Gc9d2dc,0.5):shd(c,0.87); } return c; }
  if((t===GRASS||t===PARK)&&Z){ var gn=vn(wx,wy,70,23); c=zt(t===GRASS&&gn<0.33?10:8,fx,fy,i,j);
    if(snow){ var sg2=vn(wx,wy,36,41)*0.7+vn(wx,wy,10,43)*0.3; c=sg2<0.5?mix(__Geef3f8,__Gd6e2ee,hsh(wx>>3,wy>>3,2)):sg2<0.56?mix(c,__Gd6e2ee,0.5):shd(c,0.8); }
    return c; }
  if(t===GRASS||t===PARK){ c=GRS[Math.floor(hsh(wx>>3,wy>>3,1)*4)]; var g3=hsh(wx>>1,wy>>1,5); if(g3<0.05) c=shd(c,0.82); else if(g3<0.09) c=shd(c,1.12);
    if(t===PARK&&(Math.floor((wx+wy)/24)%2)) c=shd(c,1.04); // biçilmiş şerit
    var fl2=hsh(wx>>1,wy>>1,17); if(fl2<0.004) c=__Gf0e7d0; else if(fl2<0.007) c=__Ge5484d; else if(fl2<0.009) c=__Gf2cf3c;
    if(snow){ var sg=vn(wx,wy,36,41)*0.7+vn(wx,wy,10,43)*0.3; c=sg<0.5?mix(__Geef3f8,__Gd6e2ee,hsh(wx>>3,wy>>3,2)):sg<0.56?mix(c,__Gd6e2ee,0.5):shd(c,0.8); }
    return c; }
  if(t===BLDG){ return Z?zt(6,fx,fy,i,j):__G8d8478; }
  return __G777;
};
// ---------- zemin parçası (8x8 karo, sanat çözünürlüğünde) ----------
PX.CH=8; var CHA=PX.CH*T; PX.CHA=CHA;
PX.chunkJob=function(cx,cy,snow){ var Wc=CHA*S*2, Hc=CHA*S; return {cx:cx,cy:cy,snow:snow,Wc:Wc,Hc:Hc,pb:new PB(Wc,Hc+1),v:0}; };
/* süre bütçeli: endT (performance.now) dolunca satır sınırında durur; bitince true döner */
PX.chunkStep=function(j,endT){ var Wc=j.Wc, Hc=j.Hc, d=j.pb.d, w=j.pb.w, gnd=PX.ground, x0=j.cx*CHA, y0=j.cy*CHA, snow=j.snow, v=j.v;
  for(;v<=Hc;v++){ for(var u=0;u<Wc;u++){ var a=(u+0.5-Wc/2)/S, b2=2*(v+0.5)/S, dx=(a+b2)/2, dy=(b2-a)/2; if(dx<0||dy<0||dx>=CHA||dy>=CHA) continue; d[v*w+u]=gnd(x0+dx,y0+dy,snow); }
    if((v&3)===3&&performance.now()>endT){ v++; break; } }
  j.v=v; return v>Hc; };
PX.chunkFinish=function(j){ return j.pb.canvas(); };
PX.chunk=function(cx,cy,snow){ var j=PX.chunkJob(cx,cy,snow); PX.chunkStep(j,1e12); return PX.chunkFinish(j); };
})();
// ---------- mikro piksel yazı (3x5, Türkçe büyük harf) ----------
(function(){ var PX=window.PX, C=PX.C;
var F={A:'010101111101101',B:'110101110101110',C:'011100100100011','Ç':'011100100011010',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011','Ğ':'111011100101011',H:'101101111101101',I:'111010010010111','İ':'010000010010010',J:'001001001101010',K:'101110100110101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010','Ö':'101010101101010',P:'110101110100100',R:'110101110110101',S:'011100010001110','Ş':'011100010001110',T:'111010010010010',U:'101101101101111','Ü':'101000101101111',V:'101101101101010',Y:'101101010010010',Z:'111001010100111',' ':'000000000000000','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110','.':'000000000000010','-':'000000111000000','!':'010010010000010','+':'000010111010000'};
PX.glyph=function(ch){ return F[ch]||F[ch.toUpperCase()]||F[' ']; };
PX.textW=function(t){ return t.length*4-1; };
// put(x,y) çağrısıyla her dolu piksel
PX.microText=function(t,put){ t=t.toLocaleUpperCase('tr-TR'); for(var i=0;i<t.length;i++){ var g=PX.glyph(t[i]); for(var k=0;k<15;k++) if(g[k]==='1') put(i*4+(k%3),Math.floor(k/3)); } };
})();
// ---------- özel binalar ----------
(function(){ var PX=window.PX, C=PX.C, shd=PX.shd, PB=PX.PB, hsh=PX.hsh, S=PX.S;
var base=PX.buildBuilding;
function faceMap(Wu,Hu,TT){ return function(side,c,r){ return side?[Wu+c,TT+(Wu+Hu)/2-Math.floor((c+1)/2)+r]:[c,TT+Hu/2+Math.floor(c/2)+r]; }; }
PX.buildBuilding=function(b,mode){
  if(b.kind==='mosque') return mosque(b,mode);
  if(b.kind==='bazaar') return bazaar(b,mode);
  if(b.kind==='containers') return containers(b,mode);
  if(b.kind==='hospital'||b.kind==='police'){ if(!b._pst){ b._pst=PX.bStyle(b); var st=b._pst; st.shop=false; st.noShop=true; st.kind='plaster'; st.tiled=false;
      if(b.kind==='hospital'){ st.wall=C('#eef0ee'); st.trim=C('#ffffff'); st.win=C('#4a7aa0'); st.roof=C('#d9dcda'); } else { st.wall=C('#dfe3ea'); st.trim=C('#f6f7fa'); st.win=C('#33465f'); st.roof=C('#c9ccd2'); } } }
  var out=base(b,mode);
  if(b.kind==='hospital'||b.kind==='police'){ var c=out.c, g=c.getContext('2d'); var Wu=Math.max(8,Math.round(b.w*S/2)*2), Hu=Math.max(8,Math.round(b.h*S/2)*2), TT=26, fm=faceMap(Wu,Hu,TT), id=g.getImageData(0,0,c.width,c.height), d=new Uint32Array(id.data.buffer), W=c.width;
    function P(x,y,col){ x=Math.round(x); y=Math.round(y); if(x<0||y<0||x>=W||y>=c.height) return; d[y*W+x]=col; }
    var hosp=b.kind==='hospital', band=hosp?C('#d23a3a'):C('#2a4fa0'), txt=hosp?'HASTANE':'POLİS';
    for(var side=0;side<2;side++){ var len=side?Hu:Wu, tw=PX.textW(txt), c0=Math.floor((len-tw)/2)-3;
      for(var cc=c0;cc<c0+tw+6;cc++) for(var r=3;r<12;r++){ var p=fm(side,cc,r); P(p[0],p[1],(r===3||r===11)?shd(band,0.7):shd(band,side?0.8:1)); }
      PX.microText(txt,function(x,y){ var p=fm(side,c0+3+x,5+y); P(p[0],p[1],C('#ffffff')); });
      if(hosp&&side===0){ for(var k=-3;k<=3;k++){ var q=fm(0,c0-8+k,7); P(q[0],q[1],C('#d23a3a')); q=fm(0,c0-8,7+k); P(q[0],q[1],C('#d23a3a')); } } }
    if(hosp){ // çatıda helikopter pisti
      var cxr=Hu+Wu/2-Hu/2, cyr=TT+(Wu+Hu)/4; for(var a=0;a<64;a++){ var an=a/64*Math.PI*2; P(cxr+Math.cos(an)*14,cyr+Math.sin(an)*7,C('#f0d040')); }
      for(var y=-4;y<=4;y++){ P(cxr-4+Math.floor(y/2)*0,cyr+y*0.5,C('#ffffff')); P(cxr-3,cyr+y*0.5,C('#ffffff')); P(cxr+3,cyr+y*0.5,C('#ffffff')); P(cxr+4,cyr+y*0.5,C('#ffffff')); } for(var xx=-3;xx<=3;xx++) P(cxr+xx,cyr,C('#ffffff')); }
    else { for(var yy=0;yy<14;yy++) P(Hu+Wu/2,TT+(Wu)/4-yy+4,C('#cfd2d6')); P(Hu+Wu/2-1,TT+Wu/4-10,C('#3a7aff')); P(Hu+Wu/2,TT+Wu/4-10,C('#ff3a3a')); }
    g.putImageData(id,0,0); }
  return out; };
// cami: kare gövde, kemerli pencereler, merkezi kubbe + yarım kubbeler, iki minare (şerefe, kurşun külah, alem)
function mosque(b,mode){ var Wu=Math.round(b.w*S/2)*2, Hu=Math.round(b.h*S/2)*2, Ht=26, TOP=150, SW=Wu+Hu+4, SH=TOP+Ht+(Wu+Hu)/2+4, pb=new PB(SW,SH), em=new PB(SW,SH), TT=TOP, fm=faceMap(Wu,Hu,TT), x, r;
  var stone=C('#e9e2d2'), stoneR=C('#c9c0ae'), lead=C('#8e9aa6'), leadD=C('#6b7682'), gold=C('#e0b84a'), snow=!!(mode&2);
  function face(side,c,rr,len){ var k=side?0.78:1, col=shd(side?stoneR:stone,1); if(rr%4===3) col=shd(col,0.93); if(rr<2) return shd(C('#f5f0e4'),k);
    var ar=(c-3)%9, an=Math.floor((c-3)/9); if(c>=3&&c<len-3&&ar<5){ var top=6+(ar===0||ar===4?2:ar===1||ar===3?1:0); if(rr>=top&&rr<Ht-6) return shd(rr<top+2?C('#3d5f7a'):C('#2c3e52'),k); if(rr===top-1) return shd(C('#b9a98a'),k); }
    if(rr>=Ht-3) return shd(col,0.7); return col; }
  for(x=0;x<Wu;x++){ for(r=0;r<Ht;r++){ var p=fm(0,x,r); pb.p(p[0],p[1],face(0,x,r,Wu)); } }
  for(x=0;x<Hu;x++){ for(r=0;r<Ht;r++){ var q=fm(1,x,r); pb.p(q[0],q[1],face(1,x,r,Hu)); } }
  // çatı düzlemi
  for(var s2=0;s2<(Wu+Hu)*2;s2++) for(var t=0;t<Wu*2;t++){ var rx=t/2, ry=s2/2-rx; if(ry<0||ry>=Hu) continue; pb.p(Hu+rx-ry,TT+(rx+ry)/2,Math.min(rx,ry,Wu-1-rx,Hu-1-ry)<1.5?C('#f5f0e4'):C('#d9d2c2')); }
  function dome(cx,cy,R,hgt){ var ry=Math.max(3,Math.round(R*0.5)); // taban elipsi (izometrik) + yarım küre
    for(var xx=-R;xx<=R;xx++){ var e=Math.sqrt(Math.max(0,1-xx*xx/(R*R))), yb=Math.round(e*ry), yt=-Math.round(e*hgt); // alt kenar, üst kenar
      for(var y=yt;y<=yb;y++){ var nx=xx/R, ny=y<0?y/hgt:0, l=-nx*0.55-ny*0.6+0.15, col=l>0.55?C('#c9d3db'):l>0.25?C('#a8b4be'):l>-0.05?lead:leadD;
        if(Math.abs(xx)%5===0&&y<0&&y>yt+1) col=shd(col,0.9); if(y>=yb-1) col=shd(C('#e9e2d2'),xx>0?0.8:1);
        if(snow&&y<yt*0.35) col=l>0.2?C('#f4f7fa'):C('#d8e2ec'); pb.p(cx+xx,cy+y,col); } }
    for(var k=0;k<4;k++) pb.p(cx,cy-hgt-1-k,gold); pb.p(cx-1,cy-hgt-4,gold); pb.p(cx+1,cy-hgt-5,gold); }
  var cx=Hu+Wu/2-Hu/2, cy=TT+(Wu+Hu)/4; // çatı merkezi
  // kasnak (drum) + pencereler
  for(var y=0;y<8;y++) for(x=-22;x<=22;x++){ if(x*x/(22*22)+0>1) continue; pb.p(cx+x,cy-6-y+Math.round(Math.sqrt(Math.max(0,1-x*x/484))*6),(x%5===0&&y>2&&y<6)?C('#3d5f7a'):(x>8?stoneR:stone)); }
  dome(cx-30,cy+4,11,10); dome(cx+30,cy+4,11,10); dome(cx,cy+16,10,9); dome(cx,cy-8,23,24); for(var mk=0;mk<4;mk++){ var ma=[[-16,-6],[16,-6],[-16,10],[16,10]][mk]; dome(cx+ma[0]*1.6,cy+ma[1],4,5); }
  // minareler
  function minaret(mx,my){ var hgt=120; for(var y=0;y<hgt;y++){ for(var xx=-2;xx<=2;xx++) pb.p(mx+xx,my-y,xx<0?stone:xx===0?shd(stone,0.95):stoneR); if(y%12===0) pb.p(mx,my-y,C('#bfb6a4')); }
    for(var s3 of [0.55,0.8]){ var sy=my-Math.round(hgt*s3); for(xx=-4;xx<=4;xx++){ pb.p(mx+xx,sy,C('#f5f0e4')); pb.p(mx+xx,sy+1,C('#9a917f')); if(xx%2===0) pb.p(mx+xx,sy-1,C('#7a7262')); } }
    for(var y2=0;y2<16;y2++){ var w2=Math.round(2.5*(1-y2/16)); for(xx=-w2;xx<=w2;xx++) pb.p(mx+xx,my-hgt-y2,xx>0?leadD:lead); }
    for(var k=0;k<4;k++) pb.p(mx,my-hgt-16-k,gold); pb.p(mx+1,my-hgt-19,gold);
    em.p(mx,my-Math.round(hgt*0.8)-1,C('#bfe8a0')); em.p(mx-2,my-Math.round(hgt*0.8)-1,C('#bfe8a0')); em.p(mx+2,my-Math.round(hgt*0.8)-1,C('#bfe8a0')); }
  var m1=fm(0,2,0), m2=fm(1,Hu-3,0); minaret(m1[0]+1,m1[1]+2); minaret(m2[0]-1,m2[1]+2); b._mt=[[m1[0]+1,m1[1]+2-112],[m2[0]-1,m2[1]+2-112]]; /* şerefe hizası: ezan dalgası buradan */
  if(mode&1){ for(x=0;x<Wu;x+=1) for(r=6;r<Ht-6;r++){ var ar=(x-3)%9; if(x>=3&&x<Wu-3&&ar>=1&&ar<=3&&hsh(Math.floor((x-3)/9),1,5)<0.8){ var p2=fm(0,x,r); em.p(p2[0],p2[1],C('#ffcf7a')); } } }
  pb.outline(0.4); return {c:pb.canvas(),e:(mode&1)?em.canvas():null,ox:Hu,oy:TOP+Ht,w:SW,h:SH}; }
// kapalı çarşı: alçak taş gövde, çatıda kubbe ızgarası, kemerli kapı
function bazaar(b,mode){ var Wu=Math.round(b.w*S/2)*2, Hu=Math.round(b.h*S/2)*2, Ht=22, TOP=24, SW=Wu+Hu+4, SH=TOP+Ht+(Wu+Hu)/2+4, pb=new PB(SW,SH), em=new PB(SW,SH), TT=TOP, fm=faceMap(Wu,Hu,TT), x, r, snow=!!(mode&2);
  var st=C('#d9c39a'), stR=C('#b59f78');
  for(var side=0;side<2;side++){ var len=side?Hu:Wu; for(x=0;x<len;x++) for(r=0;r<Ht;r++){ var k=side?0.8:1, col=shd(r%3===2?C('#c9b088'):st,k); if((Math.floor(r/3)+Math.floor(x/4))%2&&r%3!==2) col=shd(C('#c46a4a'),k*0.9); if(r<2) col=shd(C('#efe2c4'),k);
      var mid=Math.floor(len/2); if(Math.abs(x-mid)<5&&r>4){ var dx=Math.abs(x-mid); if(r>4+Math.max(0,dx-2)) col=shd(C('#2a2420'),k); if(r===4+Math.max(0,dx-2)) col=shd(C('#efe2c4'),k); }
      var p=fm(side,x,r); pb.p(p[0],p[1],col); if((mode&1)&&Math.abs(x-mid)<4&&r>6&&r<Ht-2){ em.p(p[0],p[1],C('#ffcf7a')); } } }
  for(var s2=0;s2<(Wu+Hu)*2;s2++) for(var t=0;t<Wu*2;t++){ var rx=t/2, ry=s2/2-rx; if(ry<0||ry>=Hu) continue; pb.p(Hu+rx-ry,TT+(rx+ry)/2,C('#cdb894')); }
  for(var gy=0;gy<4;gy++) for(var gx=0;gx<4;gx++){ var rx2=Wu*(gx+0.5)/4, ry2=Hu*(gy+0.5)/4, u=Hu+rx2-ry2, v=TT+(rx2+ry2)/2, R=gx===1&&gy===1?9:6;
    for(var y=-R;y<=Math.round(R*0.45);y++) for(var xx=-R;xx<=R;xx++){ var nx=xx/R, ny=y<0?y/(R*1.0):y/(R*0.45); if(nx*nx+ny*ny>1) continue; var l=-nx*0.6-ny*0.8; var col2=l>0.4?C('#b4c0ca'):l>0?C('#8e9aa6'):C('#6b7682'); if(snow&&ny<-0.2) col2=C('#f2f6fa'); pb.p(u+xx,v+y,col2); } pb.p(u,v-R-1,C('#e0b84a')); }
  pb.outline(0.4); return {c:pb.canvas(),e:(mode&1)?em.canvas():null,ox:Hu,oy:TOP+Ht,w:SW,h:SH}; }
function containers(b,mode){ var Wu=Math.round(b.w*S/2)*2, Hu=Math.round(b.h*S/2)*2, TOP=70, SW=Wu+Hu+4, SH=TOP+(Wu+Hu)/2+4, pb=new PB(SW,SH), TT=TOP;
  for(var s2=0;s2<(Wu+Hu)*2;s2++) for(var t=0;t<Wu*2;t++){ var rx=t/2, ry=s2/2-rx; if(ry<0||ry>=Hu) continue; var c=C('#8d8f8a'); if((Math.floor(rx)%24<1)||(Math.floor(ry)%12<1)) c=C('#e0c050'); else if(hsh(Math.floor(rx/2),Math.floor(ry/2),3)<0.1) c=C('#7d7f7a'); pb.p(Hu+rx-ry,TT+(rx+ry)/2,c); }
  var CC=['#c0392b','#2e86c1','#27ae60','#d68910','#7d3c98','#1f618d','#a04000','#117a65','#b7950b'];
  for(var r=0;r<Math.floor((Hu-6)/10);r++) for(var c2=0;c2<Math.floor((Wu-6)/24);c2++){ if(hsh(c2,r,b.x)<0.15) continue; var st=1+Math.floor(hsh(c2+3,r+7,b.y)*3), rx2=4+c2*24, ry2=4+r*10;
    for(var k=0;k<st;k++){ var col=C(CC[Math.floor(hsh(c2+k,r,b.x+1)*CC.length)]); var ox=Hu+rx2-ry2, oy=TT+(rx2+ry2)/2-k*9; PX.box(pb,ox,oy,20,8,9,shd(col,1.08),col,shd(col,0.7),0);
      for(var z=0;z<20;z+=2) pb.p(ox-8+z,oy+4+Math.floor(z/2)-9+3,shd(col,0.85)); } }
  pb.outline(0.4); return {c:pb.canvas(),e:null,ox:Hu,oy:TOP,w:SW,h:SH}; }
})();
// ---------- stadyum (gece ışıklı, kademeli mavi tribünler, çatı kirişleri, projektör direkleri, bayraklar, taraftar) ----------
(function(){ var PX=window.PX, C=PX.C, shd=PX.shd, PB=PX.PB, hsh=PX.hsh, S=PX.S, prev=PX.buildBuilding;
PX.buildBuilding=function(b,mode){ if(b.kind!=='stadium') return prev(b,mode); return stadium(b,mode); };
function stadium(b,mode){ var Wu=Math.round(b.w*S/2)*2, Hu=Math.round(b.h*S/2)*2, Hw=18, TOP=64, SW=Wu+Hu+6, SH=TOP+Hw+(Wu+Hu)/2+6, pb=new PB(SW,SH), em=new PB(SW,SH), TT=TOP, x, r, night=mode&1, snow=mode&2;
  var crowd=!!(window.AN&&AN.match&&AN.match.ph>=0&&AN.match.ph<=2)||(mode&4), teal=C('#1abc9c'), white=C('#f4f4f4'), red=C('#d23a3a');
  function FP(side,c,rr){ return side?[Wu+c,TT+(Wu+Hu)/2-Math.floor((c+1)/2)+rr]:[c,TT+Hu/2+Math.floor(c/2)+rr]; }
  // dış cephe: beton + takım renkli bant + girişler + afişler
  for(var side=0;side<2;side++){ var len=side?Hu:Wu, k=side?0.76:1;
    for(x=0;x<len;x++) for(r=0;r<Hw;r++){ var col=shd(C('#d9d3c8'),k); if(r<2) col=shd(C('#f2eee6'),k); else if(r>=4&&r<7) col=shd((Math.floor(x/6)%2)?teal:white,k); else if(r>=Hw-2) col=shd(C('#8c867c'),k);
      var gate=(x%24)>=10&&(x%24)<15&&r>=9&&r<Hw-2; if(gate) col=shd(C(r===9?'#f2eee6':'#2b2a30'),k);
      var ban=(x%24)>=17&&(x%24)<22&&r>=8&&r<15; if(ban) col=shd(C(['#e05a4a','#3a7ad0','#f0c040','#7e3f8f'][Math.floor(x/24)%4]),k);
      var p=FP(side,x,r); pb.p(p[0],p[1],col); if(night&&(gate&&r>9||r===2||r===Hw-3)) em.p(p[0],p[1],gate?C('#ffd89a'):(r===Hw-3?shd(C('#ffb36b'),0.55):((Math.floor(x/12)%2)?C('#ff8ad8'):C('#7ff4ff')))); } }
  var nm='YEDİTEPE STADI'; PX.microText(nm,function(xx,yy){ var p=FP(0,Math.floor((Wu-PX.textW(nm))/2)+xx,8+yy); if(yy<5){ pb.p(p[0],p[1],C('#1b1424')); if(night) em.p(p[0],p[1],C('#9ff7e6')); } });
  // kase: çember (jant) -> mavi koltuk kademeleri -> saha
  var SWd=Math.round(Math.min(Wu,Hu)*0.24), inner=3+SWd;
  for(var s2=0;s2<(Wu+Hu)*2;s2++) for(var t=0;t<Wu*2;t++){ var rx=t/2, ry=s2/2-rx; if(ry<0||ry>=Hu) continue; var d=Math.min(rx,ry,Wu-1-rx,Hu-1-ry), z, col;
    var along=(d===ry||d===Hu-1-ry)?rx:ry, awayEnd=(rx<Wu*0.12||rx>Wu*0.88)&&Math.abs(ry-Hu/2)<Hu*0.3&&d>=3&&d<inner&&(d===rx);
    if(d<3){ z=Hw+1; col=d<1?C('#f2eee6'):C('#cfc8bc'); }
    else if(d<inner){ var dd=d-3; z=Hw-dd*(Hw-5)/SWd; var row=Math.floor(dd/1.5); var aisle=(Math.floor(along)%14)<1.5||row%5===4;
      col=aisle?C('#d8d2c6'):(row%2?C('#4a74c4'):C('#6f97dc'));
      if(crowd&&!aisle&&hsh(Math.floor(rx*2),Math.floor(ry*2),7)<0.72){ var hc=hsh(Math.floor(rx*2),Math.floor(ry*2),9); col=awayEnd?(hc<0.6?red:white):(hc<0.45?teal:hc<0.8?white:C(['#e0ac85','#c68e63','#2c3e50'][Math.floor(hc*30)%3])); } }
    else { z=4; var px=rx-inner, py=ry-inner, pw=Wu-2*inner, ph=Hu-2*inner; col=(Math.floor(px/(pw/10))%2)?C('#5fae45'):C('#53a03c'); if(snow&&!crowd) col=C('#e8eef3'); else if(snow&&(px<1.5||py<1.5||px>pw-2||py>ph-2)) col=C('#e8eef3'); /* maç günü saha temizlenir, kenarda kar yığını */
      var ln=px<1||py<1||px>pw-1.5||py>ph-1.5||Math.abs(px-pw/2)<0.6; var cr=Math.hypot(px-pw/2,(py-ph/2)); if(Math.abs(cr-ph*0.16)<0.6) ln=true;
      var bx=(px<pw*0.16||px>pw*0.84)&&Math.abs(py-ph/2)<ph*0.3; if(bx&&(Math.abs(px-pw*0.16)<0.6||Math.abs(px-pw*0.84)<0.6||Math.abs(Math.abs(py-ph/2)-ph*0.3)<0.6)) ln=true;
      if(ln) col=C('#f4f4ee'); }
    var u=Hu+rx-ry, v=TT+Hw-z+(rx+ry)/2; pb.p(u,v,col); pb.p(u,v+1,shd(col,0.9)); if(night){ var ek=z===4?0.66:(d<1?0.85:(d<3?0.4:(crowd?0.5:0.36))); if(d<1) col=C('#ffe9c8'); em.p(u,v,shd(col,ek)); em.p(u,v+1,shd(col,ek*0.88)); } }
  // kaleler
  [[inner+1,Hu/2],[Wu-inner-1,Hu/2]].forEach(function(g){ for(var yy=-4;yy<=4;yy++){ var u=Hu+g[0]-(g[1]+yy), v=TT+Hw-4+(g[0]+g[1]+yy)/2; for(var h=0;h<4;h++) pb.p(u,v-h,(Math.abs(yy)===4||h===3)?C('#ffffff'):C('rgba(255,255,255,0)')); pb.p(u,v-3,C('#ffffff')); } });
  // arka iki tribün üstünde çatı kirişi + kolonlar
  for(var q=0;q<Wu;q+=1){ var u1=Hu+q-0, v1=TT+q/2-14; pb.p(u1,v1,C('#e8d6d8')); pb.p(u1,v1+1,C('#b9a4a8')); if(night&&q%5===2){ em.p(u1,v1+1,C('#fff4d8')); em.p(u1,v1+2,0x80fff4d8); } if(q%16===0) for(var h2=0;h2<14;h2++) pb.p(u1,v1+2+h2,C('#9a8a8e')); }
  for(q=0;q<Hu;q+=1){ var u2=Hu-q, v2=TT+q/2-14; pb.p(u2,v2,C('#e8d6d8')); pb.p(u2,v2+1,C('#b9a4a8')); if(night&&q%5===2){ em.p(u2,v2+1,C('#fff4d8')); em.p(u2,v2+2,0x80fff4d8); } if(q%16===0) for(h2=0;h2<14;h2++) pb.p(u2,v2+2+h2,C('#9a8a8e')); }
  // jant üstü bayraklar
  var FLC=['#e74c3c','#3498db','#f1c40f','#2ecc71','#9b59b6','#1abc9c','#ffffff','#e67e22'];
  for(q=4;q<Wu;q+=9){ var fp=[Hu+q-(Hu-1),TT+(q+Hu-1)/2-1]; for(h2=0;h2<6;h2++) pb.p(fp[0],fp[1]-h2,C('#555')); pb.r(fp[0]+1,fp[1]-6,3,2,C(FLC[q%8])); }
  for(q=4;q<Hu;q+=9){ var fp2=[Hu+(Wu-1)-q,TT+(Wu-1+q)/2-1]; for(h2=0;h2<6;h2++) pb.p(fp2[0],fp2[1]-h2,C('#555')); pb.r(fp2[0]+1,fp2[1]-6,3,2,C(FLC[(q+3)%8])); }
  // projektör direkleri (dört köşe)
  [[0,0],[Wu-1,0],[Wu-1,Hu-1],[0,Hu-1]].forEach(function(m){ var u=Hu+m[0]-m[1], v=TT+(m[0]+m[1])/2; for(var h=0;h<52;h++){ pb.p(u,v-h,C('#7a7f88')); if(h%6===0) pb.p(u+1,v-h,C('#5a5f68')); } pb.r(u-3,v-58,7,5,C('#3a3d44')); for(var i2=0;i2<3;i2++) for(var j2=0;j2<2;j2++){ pb.p(u-2+i2*2,v-57+j2*2,C('#f4f4e0')); if(night) em.p(u-2+i2*2,v-57+j2*2,C('#ffffff')); } });
  if(night){ for(var s3=0;s3<(Wu+Hu)*2;s3+=2) for(var t2=0;t2<Wu*2;t2+=2){ var rx3=t2/2, ry3=s3/2-rx3; if(ry3<inner||ry3>=Hu-inner||rx3<inner||rx3>=Wu-inner) continue; if(hsh(rx3,ry3,3)<0.05) em.p(Hu+rx3-ry3,TT+Hw-4+(rx3+ry3)/2,0x30ffffff); } }
  pb.outline(0.4); return {c:pb.canvas(),e:night?em.canvas():null,ox:Hu,oy:TOP+Hw,w:SW,h:SH}; }
})();

