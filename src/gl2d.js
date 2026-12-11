// gl2d.js — EKRAN KARTI ÇİZİCİSİ (WebGL). Piksel dünyanın çizim tamponlarını (sanat, ışık yayan, ışık havuzu) ekran kartında tutar.
// Oyun kodu hiç değişmeden çalışsın diye Canvas2D'nin kullanılan kısmını taklit eder:
//  • drawImage / fillRect / clearRect / saydamlık / karışım modları / dönüşümler → doğrudan ekran kartında, toplu (birkaç çizim çağrısı).
//  • Bütün sprite'lar büyük "görsel sayfalarına" (atlas) bir kez yüklenir; değişmedikçe tekrar yüklenmez (hazır görsel).
//  • Yol/metin/gradyan gibi nadir işlemler küçük bir yardımcı tuvalde çizilip yalnız değişen bölgesi yüklenir (sıra korunur).
// Bir sorun olursa (destek yok, bağlam kaybı, hata) oyun kendiliğinden eski Canvas2D çizimine döner.
(function(){ var G=window;
var GL=null, canvas=null, prog=null, U={}, VB=null, IB=null, MAXQ=4096, LAYERS=[];
var cur={tex:null,blend:'',target:null,lin:false,gtex:null,gblend:'',glin:null}, WHITE=null, PAGES=[], PAGE=2048, ENT=new WeakMap(), BIG=new WeakMap(), stats={draws:0,quads:0,uploads:0,fb:0}, failed=false, lost=false;
/* ---- tuval sürüm sayacı: bir tuvale çizilince sürümü artar → atlastaki kopyası tazelenir ---- */
function installVer(){ if(installVer.done) return; installVer.done=1; var M=['fillRect','clearRect','strokeRect','fill','stroke','drawImage','putImageData','fillText','strokeText','reset'];
  [G.CanvasRenderingContext2D,G.OffscreenCanvasRenderingContext2D].forEach(function(K){ if(!K) return; var P=K.prototype; M.forEach(function(m){ var f=P[m]; if(typeof f!=='function'||f.__v) return; var w=function(){ var c=this.canvas; if(c) c.__v=(c.__v|0)+1; return f.apply(this,arguments); }; w.__v=1; P[m]=w; }); });
  try{ var d=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'width'), d2=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'height');
    if(d&&d.set) Object.defineProperty(HTMLCanvasElement.prototype,'width',{get:d.get,set:function(v){ this.__v=(this.__v|0)+1; d.set.call(this,v); },configurable:true});
    if(d2&&d2.set) Object.defineProperty(HTMLCanvasElement.prototype,'height',{get:d2.get,set:function(v){ this.__v=(this.__v|0)+1; d2.set.call(this,v); },configurable:true}); }catch(e){} }
function ok(){ return !!GL&&!lost&&!failed; }
function sh(type,src){ var s=GL.createShader(type); GL.shaderSource(s,src); GL.compileShader(s); if(!GL.getShaderParameter(s,GL.COMPILE_STATUS)) throw new Error(GL.getShaderInfoLog(s)); return s; }
function init(){ if(GL||failed) return ok(); try{ installVer();
    canvas=document.createElement('canvas'); canvas.width=8; canvas.height=8;
    var o={alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance',desynchronized:false};
    GL=canvas.getContext('webgl',o)||canvas.getContext('experimental-webgl',o); if(!GL){ failed=true; return false; }
    canvas.addEventListener('webglcontextlost',function(e){ e.preventDefault(); lost=true; G.__glLost=true; },false);
    var vs='attribute vec2 p;attribute vec2 t;attribute vec4 c;uniform vec2 r;varying vec2 vt;varying vec4 vc;void main(){vec2 q=p/r*2.0-1.0;gl_Position=vec4(q.x,-q.y,0.0,1.0);vt=t;vc=c;}';
    var fs='precision mediump float;uniform sampler2D s;varying vec2 vt;varying vec4 vc;void main(){gl_FragColor=texture2D(s,vt)*vc;}';
    prog=GL.createProgram(); GL.attachShader(prog,sh(GL.VERTEX_SHADER,vs)); GL.attachShader(prog,sh(GL.FRAGMENT_SHADER,fs)); GL.linkProgram(prog); if(!GL.getProgramParameter(prog,GL.LINK_STATUS)) throw new Error('link');
    GL.useProgram(prog); U.r=GL.getUniformLocation(prog,'r'); U.p=GL.getAttribLocation(prog,'p'); U.t=GL.getAttribLocation(prog,'t'); U.c=GL.getAttribLocation(prog,'c');
    VB=GL.createBuffer(); GL.bindBuffer(GL.ARRAY_BUFFER,VB); GL.bufferData(GL.ARRAY_BUFFER,MAXQ*4*20,GL.DYNAMIC_DRAW);
    GL.enableVertexAttribArray(U.p); GL.vertexAttribPointer(U.p,2,GL.FLOAT,false,20,0); GL.enableVertexAttribArray(U.t); GL.vertexAttribPointer(U.t,2,GL.FLOAT,false,20,8); GL.enableVertexAttribArray(U.c); GL.vertexAttribPointer(U.c,4,GL.UNSIGNED_BYTE,true,20,16);
    var idx=new Uint16Array(MAXQ*6); for(var i=0;i<MAXQ;i++){ idx[i*6]=i*4; idx[i*6+1]=i*4+1; idx[i*6+2]=i*4+2; idx[i*6+3]=i*4; idx[i*6+4]=i*4+2; idx[i*6+5]=i*4+3; }
    IB=GL.createBuffer(); GL.bindBuffer(GL.ELEMENT_ARRAY_BUFFER,IB); GL.bufferData(GL.ELEMENT_ARRAY_BUFFER,idx,GL.STATIC_DRAW);
    GL.pixelStorei(GL.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); GL.enable(GL.BLEND); GL.disable(GL.DEPTH_TEST);
    var mx=GL.getParameter(GL.MAX_TEXTURE_SIZE)||2048; PAGE=Math.min(2048,mx);
    WHITE=newTex(1,1,new Uint8Array([255,255,255,255]));
    return true; }catch(e){ console.warn('GL2D kapalı:',e); failed=true; GL=null; return false; } }
function newTex(w,h,data){ var t=GL.createTexture(); GL.bindTexture(GL.TEXTURE_2D,t); GL.texParameteri(GL.TEXTURE_2D,GL.TEXTURE_MIN_FILTER,GL.NEAREST); GL.texParameteri(GL.TEXTURE_2D,GL.TEXTURE_MAG_FILTER,GL.NEAREST); GL.texParameteri(GL.TEXTURE_2D,GL.TEXTURE_WRAP_S,GL.CLAMP_TO_EDGE); GL.texParameteri(GL.TEXTURE_2D,GL.TEXTURE_WRAP_T,GL.CLAMP_TO_EDGE);
  GL.texImage2D(GL.TEXTURE_2D,0,GL.RGBA,w,h,0,GL.RGBA,GL.UNSIGNED_BYTE,data||null); t.w=w; t.h=h; cur.gtex=null; return t; }
/* ---- atlas (görsel sayfaları): raf yerleştirme ---- */
function newPage(){ var p={tex:newTex(PAGE,PAGE,null),x:6,y:1,rowH:4,epoch:(PAGES.length?PAGES[PAGES.length-1].epoch+1:1),used:0}; GL.bindTexture(GL.TEXTURE_2D,p.tex); GL.texSubImage2D(GL.TEXTURE_2D,0,0,0,4,4,GL.RGBA,GL.UNSIGNED_BYTE,new Uint8Array(64).fill(255)); cur.gtex=null; p.tex.page=p; PAGES.push(p); return p; }
function alloc(w,h){ var W2=w+2, H2=h+2; for(var i=0;i<PAGES.length;i++){ var p=PAGES[i]; if(p.x+W2>PAGE){ p.x=1; p.y+=p.rowH; p.rowH=0; } if(p.y+H2<=PAGE&&p.x+W2<=PAGE){ var r={p:p,x:p.x+1,y:p.y+1,ep:p.epoch}; p.x+=W2; if(H2>p.rowH) p.rowH=H2; p.used++; return r; } }
  if(PAGES.length<5){ newPage(); return alloc(w,h); }
  // dolu: en eski sayfayı sıfırla (içindeki kayıtlar geçersiz olur, gerekince yeniden yüklenir)
  flushAll(); var old=PAGES.shift(); old.x=6; old.y=1; old.rowH=4; old.used=0; old.epoch=PAGES[PAGES.length-1].epoch+1; PAGES.push(old); return alloc(w,h); }
function texFor(src){ // → {tex,u0,v0,u1,v1,w,h}
  if(src.__gl){ flushL(src.__gl); return src.__gl.ent(); }
  var w=src.width|0, h=src.height|0; if(!w||!h) return null; var v=src.__v|0;
  if(w>512||h>512){ var b=BIG.get(src); if(!b||b.w!==w||b.h!==h){ if(b) GL.deleteTexture(b.tex); b={tex:newTex(w,h,null),w:w,h:h,v:-1,u0:0,v0:0,u1:1,v1:1}; BIG.set(src,b); }
    if(b.v!==v){ if(b.v!==-1) flushAll(); GL.bindTexture(GL.TEXTURE_2D,b.tex); GL.texSubImage2D(GL.TEXTURE_2D,0,0,0,GL.RGBA,GL.UNSIGNED_BYTE,src); cur.gtex=null; b.v=v; stats.uploads++; } return b; }
  var e=ENT.get(src); if(e&&(e.w!==w||e.h!==h||e.r.ep!==e.r.p.epoch)) e=null;
  if(!e){ var r=alloc(w,h); e={r:r,w:w,h:h,v:-1,tex:r.p.tex,u0:r.x/PAGE,v0:r.y/PAGE,u1:(r.x+w)/PAGE,v1:(r.y+h)/PAGE}; ENT.set(src,e); }
  if(e.v!==v){ if(e.v!==-1) flushAll(); GL.bindTexture(GL.TEXTURE_2D,e.tex); GL.texSubImage2D(GL.TEXTURE_2D,0,e.r.x,e.r.y,GL.RGBA,GL.UNSIGNED_BYTE,src); cur.gtex=null; e.v=v; stats.uploads++; }
  return e; }
/* ---- katmanlar (ekran kartında çizim hedefleri) ---- */
function Layer(w,h,isScreen){ this.width=w; this.height=h; this.screen=!!isScreen; this.__gl=this; this.buf=new ArrayBuffer(MAXQ*4*20); this.F32=new Float32Array(this.buf); this.U32=new Uint32Array(this.buf); this.nq=0; this.tex=null; this.blend='source-over'; this.lin=false; this.add=false; LAYERS.push(this); if(!isScreen){ this.rt=newTex(w,h,null); this.fb=GL.createFramebuffer(); GL.bindFramebuffer(GL.FRAMEBUFFER,this.fb); GL.framebufferTexture2D(GL.FRAMEBUFFER,GL.COLOR_ATTACHMENT0,GL.TEXTURE_2D,this.rt,0); GL.bindFramebuffer(GL.FRAMEBUFFER,null); cur.target=null; }
  this._e={tex:this.rt,w:w,h:h,u0:0,v0:1,u1:1,v1:0,layer:true}; }
Layer.prototype.ent=function(){ return this._e; };
Layer.prototype.getContext=function(){ return this.ctx||(this.ctx=new Ctx(this)); };
function bindTarget(L){ if(cur.target===L) return; cur.target=L; GL.bindFramebuffer(GL.FRAMEBUFFER,L.screen?null:L.fb); GL.viewport(0,0,L.width,L.height); GL.uniform2f(U.r,L.width,L.height); }
var BL={'source-over':[1,0x0303],'destination-out':[0,0x0303],'lighter':[1,1],'multiply':[0x0306,0x0303],'copy':[1,0],'screen':[1,0x0301],'destination-in':[0,0x0302],'source-atop':[0x0304,0x0303]};
function want(L,t,blend,lin){ /* bu katmanın kuyruğu farklı doku/karışım bekliyorsa önce boşalt */ if(L.nq&&(L.tex!==t||L.blend!==blend||L.lin!==lin)) flushL(L); L.tex=t; L.blend=blend; L.lin=lin; if(L.nq>=MAXQ) flushL(L); }
function flushL(L){ if(!L.nq) return; bindTarget(L); if(cur.gblend!==L.blend){ cur.gblend=L.blend; var b=BL[L.blend]||BL['source-over']; GL.blendFunc(b[0],b[1]); }
  if(cur.gtex!==L.tex||cur.glin!==L.lin){ cur.gtex=L.tex; cur.glin=L.lin; GL.bindTexture(GL.TEXTURE_2D,L.tex); var f=L.lin?GL.LINEAR:GL.NEAREST; GL.texParameteri(GL.TEXTURE_2D,GL.TEXTURE_MIN_FILTER,f); GL.texParameteri(GL.TEXTURE_2D,GL.TEXTURE_MAG_FILTER,f); }
  GL.bufferSubData(GL.ARRAY_BUFFER,0,L.F32.subarray(0,L.nq*20)); GL.drawElements(GL.TRIANGLES,L.nq*6,GL.UNSIGNED_SHORT,0); stats.draws++; stats.quads+=L.nq; L.nq=0; }
function flushAll(){ for(var i=0;i<LAYERS.length;i++) if(LAYERS[i].nq) flushL(LAYERS[i]); }
function flush(){ flushAll(); }
function quad(L,m,x0,y0,x1,y1,u0,v0,u1,v1,col){ var F32=L.F32, U32=L.U32, o=L.nq*20, a=m[0],b=m[1],c=m[2],d=m[3],e=m[4],f=m[5];
  F32[o]=a*x0+c*y0+e; F32[o+1]=b*x0+d*y0+f; F32[o+2]=u0; F32[o+3]=v0; U32[o+4]=col;
  F32[o+5]=a*x1+c*y0+e; F32[o+6]=b*x1+d*y0+f; F32[o+7]=u1; F32[o+8]=v0; U32[o+9]=col;
  F32[o+10]=a*x1+c*y1+e; F32[o+11]=b*x1+d*y1+f; F32[o+12]=u1; F32[o+13]=v1; U32[o+14]=col;
  F32[o+15]=a*x0+c*y1+e; F32[o+16]=b*x0+d*y1+f; F32[o+17]=u0; F32[o+18]=v1; U32[o+19]=col; L.nq++; }
/* ---- renk ayrıştırma (önbellekli) ---- */
var CC=new Map(), pc=null;
function parseCol(s){ var r=CC.get(s); if(r!==undefined) return r; if(!pc){ var c=document.createElement('canvas'); c.width=c.height=1; pc=c.getContext('2d',{willReadFrequently:true}); }
  var out=null; if(typeof s==='string'){ pc.clearRect(0,0,1,1); pc.fillStyle='#000'; pc.fillStyle=s; var fs=pc.fillStyle; var m;
    if(fs[0]==='#'){ out=[parseInt(fs.substr(1,2),16),parseInt(fs.substr(3,2),16),parseInt(fs.substr(5,2),16),1]; }
    else if((m=/rgba?\(([^)]+)\)/.exec(fs))){ var p=m[1].split(',').map(parseFloat); out=[p[0],p[1],p[2],p.length>3?p[3]:1]; } }
  if(CC.size>4000) CC.clear(); CC.set(s,out); return out; }
function pack(r,g,b,a){ /* önçarpımlı, little-endian RGBA */ a=a<0?0:a>1?1:a; return ((a*255+.5)|0)<<24|((b*a+.5)|0)<<16|((g*a+.5)|0)<<8|((r*a+.5)|0); }
/* ---- yardımcı 2D tuval (nadir işlemler için) ---- */
var FB=null, fbx=null, fbDirty=null, fbComp='source-over', fbTex=null;
function fbFor(w,h){ if(!FB||FB.width<w||FB.height<h){ FB=document.createElement('canvas'); FB.width=Math.max(w,FB?FB.width:0); FB.height=Math.max(h,FB?FB.height:0); fbx=FB.getContext('2d',{willReadFrequently:true}); fbDirty=null; } return fbx; }
/* ---- Canvas2D taklidi ---- */
var PROPS=['fillStyle','strokeStyle','lineWidth','lineJoin','lineCap','miterLimit','font','textAlign','textBaseline','shadowColor','shadowBlur','shadowOffsetX','shadowOffsetY','lineDashOffset','direction','filter'];
function Ctx(L){ this.canvas=L; this.L=L; this.m=[1,0,0,1,0,0]; this.stack=[]; this.globalAlpha=1; this.globalCompositeOperation='source-over'; this.imageSmoothingEnabled=false;
  this.fillStyle='#000'; this.strokeStyle='#000'; this.lineWidth=1; this.lineJoin='miter'; this.lineCap='butt'; this.miterLimit=10; this.font='10px sans-serif'; this.textAlign='start'; this.textBaseline='alphabetic';
  this.shadowColor='rgba(0,0,0,0)'; this.shadowBlur=0; this.shadowOffsetX=0; this.shadowOffsetY=0; this.lineDashOffset=0; this.direction='inherit'; this.filter='none'; this._dash=[]; this._pb=null; }
var C=Ctx.prototype;
C.save=function(){ this.stack.push({m:this.m.slice(),a:this.globalAlpha,g:this.globalCompositeOperation,s:this.imageSmoothingEnabled,p:PROPS.map(function(k){ return this[k]; },this),d:this._dash}); };
C.restore=function(){ var s=this.stack.pop(); if(!s) return; this.m=s.m; this.globalAlpha=s.a; this.globalCompositeOperation=s.g; this.imageSmoothingEnabled=s.s; for(var i=0;i<PROPS.length;i++) this[PROPS[i]]=s.p[i]; this._dash=s.d; };
C.setTransform=function(a,b,c,d,e,f){ if(typeof a==='object'&&a){ var o=a; a=o.a; b=o.b; c=o.c; d=o.d; e=o.e; f=o.f; } else if(a===undefined){ a=1;b=0;c=0;d=1;e=0;f=0; } var m=this.m; m[0]=a; m[1]=b; m[2]=c; m[3]=d; m[4]=e; m[5]=f; };
C.resetTransform=function(){ this.setTransform(1,0,0,1,0,0); };
C.transform=function(a,b,c,d,e,f){ var m=this.m, n0=m[0]*a+m[2]*b, n1=m[1]*a+m[3]*b, n2=m[0]*c+m[2]*d, n3=m[1]*c+m[3]*d, n4=m[0]*e+m[2]*f+m[4], n5=m[1]*e+m[3]*f+m[5]; m[0]=n0; m[1]=n1; m[2]=n2; m[3]=n3; m[4]=n4; m[5]=n5; };
C.translate=function(x,y){ var m=this.m; m[4]+=m[0]*x+m[2]*y; m[5]+=m[1]*x+m[3]*y; };
C.scale=function(x,y){ var m=this.m; m[0]*=x; m[1]*=x; m[2]*=y; m[3]*=y; };
C.rotate=function(r){ var c=Math.cos(r), s=Math.sin(r); this.transform(c,s,-s,c,0,0); };
C.getTransform=function(){ var m=this.m; return (G.DOMMatrix?new DOMMatrix([m[0],m[1],m[2],m[3],m[4],m[5]]):{a:m[0],b:m[1],c:m[2],d:m[3],e:m[4],f:m[5]}); };
C.setLineDash=function(d){ this._dash=d||[]; }; C.getLineDash=function(){ return this._dash.slice(); };
C._gl=function(){ if(fbDirty) fbFlush(); };
C.drawImage=function(img,a,b,c,d,e,f,g,h){ if(!img) return; var sw=img.width|0, sh2=img.height|0; if(!sw||!sh2) return; if(img===this.L||img===this.canvas&&this.L.screen) return;
  var sx=0,sy=0,dx,dy,dw,dh; if(c===undefined){ dx=a; dy=b; dw=sw; dh=sh2; } else if(e===undefined){ dx=a; dy=b; dw=c; dh=d; } else { sx=a; sy=b; sw=c; sh2=d; dx=e; dy=f; dw=g; dh=h; }
  var al=this.globalAlpha; if(al<=0) return; this._gl(); var t=texFor(img); if(!t) return;
  var bl=this.globalCompositeOperation, A2=(al*255+.5)|0, col=A2<<24|A2<<16|A2<<8|A2;
  if(this.L.add&&bl==='destination-out'){ bl='source-over'; col=A2<<24; } /* ışık katmanı: "kes" = siyah siluet (toplu çizim bozulmasın) */
  else if(img.__gl&&img.__gl.add&&bl==='source-over'&&!this.L.add) bl='lighter'; /* siyah siluetler eklemeli karışımda görünmez */
  var lin=!!(this.imageSmoothingEnabled&&t.layer&&(dw!==sw||dh!==sh2)); want(this.L,t.tex,bl,lin);
  var iw=t.w, ih=t.h, du=(t.u1-t.u0)/iw, dv=(t.v1-t.v0)/ih;
  quad(this.L,this.m,dx,dy,dx+dw,dy+dh,t.u0+sx*du,t.v0+sy*dv,t.u0+(sx+sw)*du,t.v0+(sy+sh2)*dv,col); };
C.fillRect=function(x,y,w,h){ var fs=this.fillStyle, al=this.globalAlpha; if(typeof fs!=='string'){ return this._fb('fillRect',arguments,x,y,w,h); } var cc=parseCol(fs); if(!cc){ return this._fb('fillRect',arguments,x,y,w,h); } if(al*cc[3]<=0&&this.globalCompositeOperation!=='copy') return;
  this._gl(); var bl=this.globalCompositeOperation, col=pack(cc[0],cc[1],cc[2],cc[3]*al); if(this.L.add&&bl==='destination-out'){ bl='source-over'; col=pack(0,0,0,cc[3]*al); } var tx=this.L.tex, wu=0, wv=0, wu1=1, wv1=1; if(tx&&tx.page&&!this.L.lin){ wu=1/PAGE; wv=1/PAGE; wu1=3/PAGE; wv1=3/PAGE; } else tx=WHITE; want(this.L,tx,bl,false); quad(this.L,this.m,x,y,x+w,y+h,wu,wv,wu1,wv1,col); };
C.clearRect=function(x,y,w,h){ if(fbDirty) fbFlush(); flushL(this.L); bindTarget(this.L); var m=this.m; if(m[1]===0&&m[2]===0){ var X0=m[0]*x+m[4], Y0=m[3]*y+m[5], X1=m[0]*(x+w)+m[4], Y1=m[3]*(y+h)+m[5], L=this.L; var ix=Math.max(0,Math.floor(Math.min(X0,X1))), iy=Math.max(0,Math.floor(Math.min(Y0,Y1))), ix2=Math.min(L.width,Math.ceil(Math.max(X0,X1))), iy2=Math.min(L.height,Math.ceil(Math.max(Y0,Y1))); if(ix2<=ix||iy2<=iy) return;
    var full=ix===0&&iy===0&&ix2>=L.width&&iy2>=L.height; if(!full){ GL.enable(GL.SCISSOR_TEST); GL.scissor(ix,L.height-iy2,ix2-ix,iy2-iy); } GL.clearColor(0,0,0,L.screen?1:0); GL.clear(GL.COLOR_BUFFER_BIT); if(!full) GL.disable(GL.SCISSOR_TEST); return; }
  var sv=this.globalCompositeOperation, sf=this.fillStyle, sa=this.globalAlpha; this.globalCompositeOperation='destination-out'; this.fillStyle='#000'; this.globalAlpha=1; this.fillRect(x,y,w,h); this.globalCompositeOperation=sv; this.fillStyle=sf; this.globalAlpha=sa; };
/* nadir işlemler: yardımcı tuvalde aynı durumla çiz, değişen bölgeyi işaretle */
C._sync=function(g){ var m=this.m; g.setTransform(m[0],m[1],m[2],m[3],m[4],m[5]); g.globalAlpha=this.globalAlpha; g.globalCompositeOperation='source-over'; g.imageSmoothingEnabled=this.imageSmoothingEnabled; for(var i=0;i<PROPS.length;i++){ var k=PROPS[i]; try{ if(g[k]!==this[k]) g[k]=this[k]; }catch(e){} } if(g.setLineDash) g.setLineDash(this._dash); };
C._mark=function(x0,y0,x1,y1){ var m=this.m, xs=[m[0]*x0+m[2]*y0+m[4],m[0]*x1+m[2]*y0+m[4],m[0]*x0+m[2]*y1+m[4],m[0]*x1+m[2]*y1+m[4]], ys=[m[1]*x0+m[3]*y0+m[5],m[1]*x1+m[3]*y0+m[5],m[1]*x0+m[3]*y1+m[5],m[1]*x1+m[3]*y1+m[5]];
  var bx0=Math.min.apply(null,xs), by0=Math.min.apply(null,ys), bx1=Math.max.apply(null,xs), by1=Math.max.apply(null,ys); markAbs(this.L,bx0,by0,bx1,by1); };
function markAbs(L,bx0,by0,bx1,by1){ bx0=Math.max(0,Math.floor(bx0)-2); by0=Math.max(0,Math.floor(by0)-2); bx1=Math.min(L.width,Math.ceil(bx1)+2); by1=Math.min(L.height,Math.ceil(by1)+2); if(bx1<=bx0||by1<=by0) return;
  if(!fbDirty) fbDirty={L:L,x0:bx0,y0:by0,x1:bx1,y1:by1}; else { fbDirty.x0=Math.min(fbDirty.x0,bx0); fbDirty.y0=Math.min(fbDirty.y0,by0); fbDirty.x1=Math.max(fbDirty.x1,bx1); fbDirty.y1=Math.max(fbDirty.y1,by1); } }
C._prep=function(){ /* bu hedef/karışım için yardımcı tuvali hazırla */ if(fbDirty&&(fbDirty.L!==this.L||fbComp!==this.globalCompositeOperation)) fbFlush(); fbComp=this.globalCompositeOperation; var g=fbFor(this.L.width,this.L.height); this._sync(g); return g; };
C._fb=function(op,args,x,y,w,h){ var g=this._prep(); g[op].apply(g,args); if(op==='fillRect'||op==='strokeRect'){ var lw=op==='strokeRect'?this.lineWidth:0; this._mark(x-lw,y-lw,x+w+lw,y+h+lw); } };
function fbFlush(){ if(!fbDirty) return; var d=fbDirty, w=d.x1-d.x0, h=d.y1-d.y0; fbDirty=null; if(w<=0||h<=0) return; var img; try{ img=fbx.getImageData(d.x0,d.y0,w,h); }catch(e){ return; } fbx.setTransform(1,0,0,1,0,0); fbx.clearRect(d.x0,d.y0,w,h);
  if(!fbTex||fbTex.w<w||fbTex.h<h){ if(fbTex) GL.deleteTexture(fbTex); fbTex=newTex(Math.max(256,w),Math.max(256,h),null); }
  flushAll(); GL.bindTexture(GL.TEXTURE_2D,fbTex); GL.texSubImage2D(GL.TEXTURE_2D,0,0,0,w,h,GL.RGBA,GL.UNSIGNED_BYTE,new Uint8Array(img.data.buffer)); cur.gtex=null; stats.fb++;
  var bl=fbComp; if(d.L.add&&bl==='destination-out') bl='source-over'; want(d.L,fbTex,bl,false); quad(d.L,[1,0,0,1,0,0],d.x0,d.y0,d.x1,d.y1,0,0,w/fbTex.w,h/fbTex.h,0xffffffff); flushL(d.L); }
// not: getImageData önçarpımsız verir, texSubImage2D (ArrayBufferView) UNPACK_PREMULTIPLY ile önçarpılır.
/* yol işlemleri: yardımcı tuvalde kurulur; sınır kutusu izlenir */
['beginPath','closePath'].forEach(function(k){ C[k]=function(){ var g=this._prep(); g[k](); if(k==='beginPath') this._pb=null; }; });
function pbAdd(c,x,y,r){ r=r||0; var m=c.m, X=m[0]*x+m[2]*y+m[4], Y=m[1]*x+m[3]*y+m[5], s=Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]))*r; if(!c._pb) c._pb=[X-s,Y-s,X+s,Y+s]; else { var p=c._pb; if(X-s<p[0]) p[0]=X-s; if(Y-s<p[1]) p[1]=Y-s; if(X+s>p[2]) p[2]=X+s; if(Y+s>p[3]) p[3]=Y+s; } }
C.moveTo=function(x,y){ this._prep().moveTo(x,y); pbAdd(this,x,y); }; C.lineTo=function(x,y){ this._prep().lineTo(x,y); pbAdd(this,x,y); };
C.rect=function(x,y,w,h){ this._prep().rect(x,y,w,h); pbAdd(this,x,y); pbAdd(this,x+w,y+h); pbAdd(this,x+w,y); pbAdd(this,x,y+h); };
C.arc=function(x,y,r,a0,a1,ccw){ this._prep().arc(x,y,r,a0,a1,ccw); pbAdd(this,x,y,r); };
C.arcTo=function(x1,y1,x2,y2,r){ this._prep().arcTo(x1,y1,x2,y2,r); pbAdd(this,x1,y1,r); pbAdd(this,x2,y2,r); };
C.ellipse=function(x,y,rx,ry,rot,a0,a1,ccw){ this._prep().ellipse(x,y,rx,ry,rot,a0,a1,ccw); pbAdd(this,x,y,Math.max(rx,ry)); };
C.quadraticCurveTo=function(cx,cy,x,y){ this._prep().quadraticCurveTo(cx,cy,x,y); pbAdd(this,cx,cy); pbAdd(this,x,y); };
C.bezierCurveTo=function(a,b,c,d,x,y){ this._prep().bezierCurveTo(a,b,c,d,x,y); pbAdd(this,a,b); pbAdd(this,c,d); pbAdd(this,x,y); };
C.fill=function(a){ var g=this._prep(); g.fill.apply(g,arguments); if(a&&typeof a==='object') markAbs(this.L,0,0,this.L.width,this.L.height); else if(this._pb) markAbs(this.L,this._pb[0],this._pb[1],this._pb[2],this._pb[3]); };
C.stroke=function(a){ var g=this._prep(); g.stroke.apply(g,arguments); if(a&&typeof a==='object'){ markAbs(this.L,0,0,this.L.width,this.L.height); return; } if(this._pb){ var lw=this.lineWidth*2+2; markAbs(this.L,this._pb[0]-lw,this._pb[1]-lw,this._pb[2]+lw,this._pb[3]+lw); } };
C.clip=function(){ /* nadir: yardımcı tuvalde uygulanır (ekran kartı çizimleri kırpılmaz) */ var g=this._prep(); g.clip.apply(g,arguments); };
C.strokeRect=function(x,y,w,h){ this._fb('strokeRect',arguments,x,y,w,h); };
C.measureText=function(t){ var g=fbFor(this.L.width,this.L.height); g.font=this.font; return g.measureText(t); };
C._txt=function(op,t,x,y,mw){ var g=this._prep(); if(mw!==undefined) g[op](t,x,y,mw); else g[op](t,x,y); var w=g.measureText(t).width, fs=parseFloat((/(\d+(?:\.\d+)?)px/.exec(this.font)||[0,16])[1]), al=this.textAlign, bl=this.textBaseline;
  var x0=al==='center'?x-w/2:(al==='right'||al==='end')?x-w:x, y0=bl==='top'||bl==='hanging'?y:bl==='middle'?y-fs*0.6:bl==='bottom'||bl==='ideographic'?y-fs*1.2:y-fs; var pad=(op==='strokeText'?this.lineWidth:0)+2; this._mark(x0-pad,y0-pad,x0+w+pad,y0+fs*1.3+pad); };
C.fillText=function(t,x,y,mw){ this._txt('fillText',t,x,y,mw); }; C.strokeText=function(t,x,y,mw){ this._txt('strokeText',t,x,y,mw); };
C.createLinearGradient=function(){ var g=fbFor(this.L.width,this.L.height); return g.createLinearGradient.apply(g,arguments); };
C.createRadialGradient=function(){ var g=fbFor(this.L.width,this.L.height); return g.createRadialGradient.apply(g,arguments); };
C.createPattern=function(){ var g=fbFor(this.L.width,this.L.height); return g.createPattern.apply(g,arguments); };
C.isPointInPath=function(){ var g=this._prep(); return g.isPointInPath.apply(g,arguments); };
C.putImageData=function(img,x,y){ var g=this._prep(); g.setTransform(1,0,0,1,0,0); g.putImageData(img,x,y); markAbs(this.L,x,y,x+img.width,y+img.height); };
C.getImageData=function(x,y,w,h){ if(!C._gid){ C._gid=1; console.warn('GL2D getImageData',new Error().stack); } fbFlush(); flushL(this.L); bindTarget(this.L); var L=this.L, out=new ImageData(w,h), tmp=new Uint8Array(w*h*4); GL.readPixels(x,L.height-y-h,w,h,GL.RGBA,GL.UNSIGNED_BYTE,tmp);
  for(var r=0;r<h;r++){ var sr=h-1-r; out.data.set(tmp.subarray(sr*w*4,(sr+1)*w*4),r*w*4); } return out; };
/* ---- dışa açık arayüz ---- */
var SCR=null;
G.GL2D={
  on:function(){ var s=G.settings||{}; if(failed||lost) return false; if(s.gpu===false) return false; if(s.gpu!==true&&!G.isTouch) return false; /* telefonda otomatik açık; Ayarlar'dan kapatılabilir */ return init(); },
  screen:function(w,h){ if(canvas.width!==w) canvas.width=w; if(canvas.height!==h) canvas.height=h; if(!SCR||SCR.width!==w||SCR.height!==h){ if(SCR){ var i0=LAYERS.indexOf(SCR); if(i0>=0) LAYERS.splice(i0,1); } SCR=new Layer(w,h,true); SCR.ctx=null; } cur.target=null; var cx=SCR.getContext(); cx.canvas=canvas; return {canvas:canvas,ctx:cx}; },
  layer:function(w,h,add){ var L=new Layer(w,h,false); L.add=!!add; return L; },
  free:function(L){ try{ if(L&&L.rt){ GL.deleteTexture(L.rt); GL.deleteFramebuffer(L.fb); var i=LAYERS.indexOf(L); if(i>=0) LAYERS.splice(i,1); } }catch(e){} },
  flush:function(){ if(!GL) return; fbFlush(); flushAll(); },
  stats:stats, lost:function(){ return lost; }, failed:function(){ return failed; }, pages:function(){ return PAGES.length; },
  fail:function(e){ console.warn('GL2D devre dışı:',e); failed=true; }
};
})();
