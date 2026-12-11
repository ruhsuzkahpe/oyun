// telefon2.js — telefonun yeni uygulamaları (Mesajlar, Haber7, İlanlar, Ajanda, İtibar, Fotoğraf, Defter), piksel uygulama simgeleri,
// rozetler, bilinmeyen numaralar / iş teklifleri / kendi ilanına gelen teklifler, pazarlık. Veriler dunya.js (DN) içinde kalıcı.
(function(){
var G=window; if(!G.PHX||!G.DN) return; var X=PHX, PH=X.PH, FAM="'Pixelify Sans',system-ui,sans-serif";
function rows(R,L,y0,rh){ X.rows(R,L,y0,rh); }
function pm(t){ X.pmsg(t); }
function rnd2(a,b){ return a+Math.random()*(b-a); } function ri(a,b){ return Math.floor(rnd2(a,b+1)); } function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
function istDate(){ var n=G.istNow?istNow():null; return n; }
var AYL=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'], GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
G.trTarih=function(ts){ var d=new Date((ts||Date.now())+3*3600e3); return d.getUTCDate()+' '+AYL[d.getUTCMonth()]+' '+d.getUTCFullYear()+' '+GUN[d.getUTCDay()]; };
function hhmm(ts){ var d=new Date(ts+3*3600e3); return ('0'+d.getUTCHours()).slice(-2)+':'+('0'+d.getUTCMinutes()).slice(-2); }
// ================= piksel simgeler =================
var DRAW={
 harita:function(r){ r(2,4,10,7,'#f3e6c8'); r(5,4,1,7,'#d8c69e'); r(8,4,1,7,'#d8c69e'); r(2,8,10,1,'#9aa3ad'); r(9,4,3,3,'#5ab4e8'); r(4,1,4,4,'#e8434f'); r(5,5,2,2,'#e8434f'); r(5,2,2,1,'#ffffff'); },
 rehber:function(r){ r(3,2,8,10,'#f3e6c8'); r(3,2,2,10,'#c0392b'); r(7,4,2,2,'#3a2d48'); r(6,7,4,2,'#3a2d48'); r(6,10,4,1,'#d8c69e'); },
 civil:function(r){ r(4,6,6,4,'#ffffff'); r(8,4,3,3,'#ffffff'); r(11,5,1,1,'#f4b03e'); r(9,5,1,1,'#1b1424'); r(3,5,3,2,'#cfe9fb'); r(2,8,2,1,'#ffffff'); r(5,10,1,2,'#f4b03e'); r(8,10,1,2,'#f4b03e'); },
 banka:function(r){ var c='#f3e6c8'; r(6,1,2,1,c); r(4,2,6,1,c); r(2,3,10,2,c); r(3,5,1,5,c); r(5,5,1,5,c); r(8,5,1,5,c); r(10,5,1,5,c); r(2,10,10,2,c); r(6,6,2,3,'#f4b03e'); },
 emlak:function(r){ var c='#e8434f'; r(6,1,2,1,c); r(5,2,4,1,c); r(4,3,6,1,c); r(3,4,8,1,c); r(2,5,10,1,c); r(3,6,8,6,'#f3e6c8'); r(6,8,2,4,'#8a5a3a'); r(4,7,1,2,'#5ab4e8'); r(9,7,1,2,'#5ab4e8'); r(9,2,1,2,'#9aa3ad'); },
 taksi:function(r){ r(4,4,6,2,'#f4c430'); r(2,6,10,4,'#f4c430'); r(5,5,2,1,'#9fd8ff'); r(8,5,1,1,'#9fd8ff'); r(6,3,2,1,'#ffffff'); r(2,8,10,1,'#3a2d48'); r(2,7,1,1,'#fff6c8'); r(3,10,2,2,'#14101c'); r(9,10,2,2,'#14101c'); r(11,2,2,3,'#e8434f'); },
 yemek:function(r){ r(2,10,10,2,'#ffffff'); r(1,7,12,1,'#9aa3ad'); r(2,5,2,3,'#7a3e20'); r(5,5,2,3,'#a3522c'); r(8,5,2,3,'#7a3e20'); r(11,5,1,3,'#3fae3f'); r(3,9,8,1,'#e8434f'); r(5,3,1,2,'#ffffff'); r(8,2,1,2,'#ffffff'); },
 kamera:function(r){ r(2,5,10,7,'#2a2035'); r(4,4,3,1,'#2a2035'); r(5,6,4,4,'#9fd8ff'); r(6,7,2,2,'#1b1424'); r(10,6,1,1,'#f4b03e'); r(2,5,10,1,'#4a3d5c'); r(5,6,1,1,'#ffffff'); },
 foto:function(r){ r(3,2,8,10,'#ffffff'); r(4,3,6,6,'#5ab4e8'); r(8,4,1,1,'#ffd23f'); r(4,7,6,2,'#3f8a4f'); r(6,6,2,1,'#3f8a4f'); r(4,10,4,1,'#cfd8e3'); },
 ilan:function(r){ r(2,2,10,7,'#f3e6c8'); r(3,3,6,1,'#3a2d48'); r(3,5,8,1,'#9aa3ad'); r(3,7,5,1,'#9aa3ad'); r(9,2,2,2,'#e8434f'); r(6,9,2,3,'#8a6844'); },
 haber:function(r){ r(2,3,10,8,'#ffffff'); r(3,4,8,2,'#1b1424'); r(3,7,3,3,'#9aa3ad'); r(7,7,4,1,'#9aa3ad'); r(7,9,4,1,'#9aa3ad'); r(10,1,3,3,'#ffd23f'); },
 ajanda:function(r){ r(2,3,10,9,'#ffffff'); r(2,3,10,3,'#e8434f'); r(4,2,1,2,'#3a2d48'); r(9,2,1,2,'#3a2d48'); [[3,7],[5,7],[7,7],[9,7],[3,9],[5,9]].forEach(function(p){ r(p[0],p[1],1,1,'#9aa3ad'); }); r(7,9,3,2,'#f4b03e'); },
 itibar:function(r){ var S=['....#....','...###...','#########','.#######.','..#####..','.###.###.','.##...##.']; for(var j=0;j<7;j++) for(var i=0;i<9;i++) if(S[j][i]==='#') r(2+i+0.5|0,3+j,1,1,j<2?'#ffe08a':'#f4b03e'); },
 defter:function(r){ r(3,2,8,10,'#2f3b6b'); r(5,3,5,8,'#f3e6c8'); r(6,5,3,1,'#9aa3ad'); r(6,7,3,1,'#9aa3ad'); [3,5,7,9].forEach(function(y){ r(2,y,2,1,'#cfd8e3'); }); r(11,3,1,7,'#f4c23e'); r(11,10,1,1,'#3a2d48'); },
 mesaj:function(r){ r(2,3,10,6,'#ffffff'); r(3,2,8,1,'#ffffff'); r(3,9,2,1,'#ffffff'); r(3,10,1,1,'#ffffff'); r(4,5,1,1,'#7a8290'); r(6,5,1,1,'#7a8290'); r(8,5,1,1,'#7a8290'); },
 futbol:function(r){ r(3,3,8,8,'#f4f4f4'); r(2,4,10,6,'#f4f4f4'); r(4,2,6,10,'#f4f4f4'); r(6,5,2,2,'#1b1424'); r(3,7,2,2,'#1b1424'); r(9,7,2,2,'#1b1424'); r(5,10,4,1,'#1b1424'); r(6,2,2,1,'#1b1424'); r(4,4,1,1,'#ffffff'); },
 ihale:function(r){ var c='#f3e6c8'; r(2,3,10,2,c); r(6,1,2,2,c); r(3,5,1,5,c); r(5,5,1,5,c); r(8,5,1,5,c); r(10,5,1,5,c); r(2,10,10,2,c); r(6,6,2,3,'#e8434f'); },
 bildirim:function(r){ var c='#ffd23f'; r(5,2,4,1,c); r(4,3,6,1,c); r(3,4,8,5,c); r(2,9,10,1,c); r(6,10,2,2,'#f3e6c8'); r(4,4,1,3,'#fff1a8'); r(10,1,3,3,'#e8434f'); },
 ayar:function(r){ var c='#cfd8e3'; r(4,4,6,6,c); [[6,2],[6,10],[2,6],[10,6],[3,3],[9,3],[3,9],[9,9]].forEach(function(p){ r(p[0],p[1],2,2,c); }); r(6,6,2,2,'#55606a'); }
};
var IC={};
function iconCv(id){ if(IC[id]) return IC[id]; var c=document.createElement('canvas'); c.width=14; c.height=14; var g=c.getContext('2d'); var t=document.createElement('canvas'); t.width=14; t.height=14; var tg=t.getContext('2d');
  (DRAW[id]||DRAW.ayar)(function(x,y,w,h,col){ tg.fillStyle=col; tg.fillRect(x,y,w,h); });
  var d=tg.getImageData(0,0,14,14).data; g.fillStyle='#14101c'; for(var y=0;y<14;y++) for(var x=0;x<14;x++){ if(d[(y*14+x)*4+3]) continue; var nb=false; for(var k=0;k<4&&!nb;k++){ var nx=x+[1,-1,0,0][k], ny=y+[0,0,1,-1][k]; if(nx>=0&&ny>=0&&nx<14&&ny<14&&d[(ny*14+nx)*4+3]) nb=true; } if(nb) g.fillRect(x,y,1,1); }
  g.drawImage(t,0,0); IC[id]=c; return c; }
function shade(hex,k){ var n=parseInt(hex.slice(1),16), r=Math.min(255,(n>>16&255)*k|0), gg=Math.min(255,(n>>8&255)*k|0), b=Math.min(255,(n&255)*k|0); return 'rgb('+r+','+gg+','+b+')'; }
X.icon=function(id,x,y,s,bg){ var u=s/14, c=ctx; c.save(); c.imageSmoothingEnabled=false;
  c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(x+u,y+2*u,s,s-u); c.fillStyle='#14101c'; c.fillRect(x+u,y,s-2*u,s); c.fillRect(x,y+u,s,s-2*u);
  c.fillStyle=bg; c.fillRect(x+2*u,y+u,s-4*u,s-2*u); c.fillRect(x+u,y+2*u,s-2*u,s-4*u);
  c.fillStyle=shade(bg,1.25); c.fillRect(x+2*u,y+u,s-4*u,u); c.fillStyle=shade(bg,0.78); c.fillRect(x+2*u,y+s-2*u,s-4*u,u);
  c.drawImage(iconCv(id),x,y,s,s); c.restore(); };
X.badge=function(app){ if(app==='bildirim'){ var b=G.__notifNew||0; return b?(b>9?'9+':b):0; } var n=G.dnUnread?dnUnread(app):0; return n?(n>9?'9+':n):0; };
// ================= Bildirimler: telefona gelen her şey + sade arayüzün sakladığı ortam bildirimleri =================
X.ext.bildirim=function(R,y0){ G.__notifNew=0; var L=[], tab=PH.tab||'hepsi', N=(G.NOTIFS||[]), T=(G.NOTIF_LOG||[]);
  var list=[]; if(tab!=='olay') N.forEach(function(n){ list.push({k:'m',t:n.from,d:n.text,at:n.at,col:n.col}); }); if(tab!=='mesaj') T.forEach(function(n){ list.push({k:'o',t:n.t,at:n.at,q:n.q}); });
  if(!list.length) L.push({t:'Bildirim yok',d:'Sessiz bir gün. Tadını çıkar.',h:56,dis:true});
  list.slice(0,60).forEach(function(n){ if(n.k==='m') L.push({t:n.t,d:n.d,right:n.at,rc:'#8a94a6',h:54,dl:2,draw:function(b){ ctx.fillStyle=n.col||'#ffd23f'; ctx.fillRect(b.x,b.y+5,3,b.h-10); }});
    else L.push({t:n.t,right:n.at,rc:'#8a94a6',h:n.t.length>34?50:36,tc:n.q?'#55606a':'#222',draw:function(b){ ctx.fillStyle=n.q?'#9aa3ad':'#3fa7d6'; ctx.fillRect(b.x,b.y+5,3,b.h-10); }}); });
  rows(R,L,y0+30,40); if(X.tabs){ var tb=X.tabs(R,y0,[['hepsi','Hepsi'],['mesaj','Mesajlar'],['olay','Olaylar']],tab,function(k){ PH.tab=k; PH.scroll=0; }); PH.rows=PH.rows.concat(tb); } };
// ================= Fotoğraf =================
var FK='ys_foto', FOTOS=[]; try{ FOTOS=JSON.parse(localStorage.getItem(FK)||'[]'); }catch(e){ FOTOS=[]; }
var IMG={}; function img(src){ if(IMG[src]) return IMG[src]; var i=new Image(); i.src=src; IMG[src]=i; return i; }
X.onPhoto=function(cv){ try{ var w=200, h=Math.round(cv.height/cv.width*w), t=document.createElement('canvas'); t.width=w; t.height=h; t.getContext('2d').drawImage(cv,0,0,w,h); var u=t.toDataURL('image/jpeg',0.72);
  FOTOS.unshift({u:u,t:G.clockStr?clockStr():'',d:G.trTarih?trTarih():'',loc:districtAt(pl.x,pl.y),hill:G.hillAt?hillAt(pl.x,pl.y).n:'',lk:0}); if(FOTOS.length>12) FOTOS.length=12; localStorage.setItem(FK,JSON.stringify(FOTOS)); DN.unread.foto=(DN.unread.foto||0)+1; }catch(e){} };
X.ext.foto=function(R,y0){ var L=[];
  var fi=(typeof PH.sel==='string'&&PH.sel[0]==='f')?+PH.sel.slice(1):-1; if(fi>=0&&FOTOS[fi]){ var F=FOTOS[fi], i=fi;
    L.push({h:R.w*0.62+10,col:'transparent',t:'',draw:function(b){ var im=img(F.u); ctx.fillStyle='#14101c'; ctx.fillRect(b.x-2,b.y-2,b.w+4,b.h+4); if(im.complete&&im.width){ ctx.imageSmoothingEnabled=false; ctx.drawImage(im,b.x,b.y,b.w,b.h); } }});
    L.push({t:F.hill+' · '+F.loc,d:F.d+' '+F.t+(F.lk?' · ♥ '+F.lk:''),h:48});
    L.push({t:'Cıvıl\'da paylaş',d:F.lk?'Zaten paylaşıldı':'Ünün artar, beğeniler gelir',right:F.lk?'✓':'›',dis:!!F.lk,fn:function(){ var lk=ri(6,30)+Math.floor((G.fame||0)*6); F.lk=lk; if(G.civilPost) civilPost('Sen',pk(['Bugün ','Şu ışığa bak: ','Yeditepe\'den selamlar, ','Filtresiz: '])+F.hill+' #yeditepe',{likes:lk}); G.fame=Math.min(100,(G.fame||0)+0.6); localStorage.setItem(FK,JSON.stringify(FOTOS)); pm('Paylaşıldı. '+lk+' beğeni, iki tane "abi ne güzel".'); }});
    L.push({t:'İndir',right:'⬇',fn:function(){ try{ var a=document.createElement('a'); a.href=F.u; a.download='yeditepe_'+(i+1)+'.jpg'; document.body.appendChild(a); a.click(); a.remove(); }catch(e){} }});
    L.push({t:'Sil',right:'✕',rc:'#c0392b',fn:function(){ FOTOS.splice(i,1); localStorage.setItem(FK,JSON.stringify(FOTOS)); PH.sel=null; pm('Silindi. Anılar kalır.'); }});
    return rows(R,L,y0,46); }
  if(!FOTOS.length){ L.push({t:'Galeri boş',d:'Kamera uygulamasıyla çek; burada saklanır, Cıvıl\'da paylaşırsın.',h:64,dl:2}); L.push({t:'Kamerayı aç',right:'›',fn:function(){ X.launch('kamera'); }}); return rows(R,L,y0,46); }
  var cols=3, gw=(R.w-20-8)/cols, gh=gw*0.75+4, n=FOTOS.length;
  for(var r0=0;r0<Math.ceil(n/cols);r0++) (function(r0){ L.push({h:gh+6,col:'transparent',t:'',draw:function(b){ for(var k=0;k<cols;k++){ var j=r0*cols+k; if(j>=n) break; var F=FOTOS[j], x=b.x+k*(gw+4), im=img(F.u); ctx.fillStyle='#14101c'; ctx.fillRect(x-1,b.y-1,gw+2,gh-2); if(im.complete&&im.width){ ctx.imageSmoothingEnabled=false; ctx.drawImage(im,x,b.y,gw,gh-4); } if(F.lk){ ctx.fillStyle='rgba(20,14,28,.75)'; ctx.fillRect(x,b.y+gh-16,30,12); ctx.fillStyle='#ff7aa8'; ctx.font='10px '+FAM; ctx.textAlign='left'; ctx.fillText('♥'+F.lk,x+3,b.y+gh-10); } } },
    fn:function(){ var b=PH.rows.filter(function(q){ return q.r===L[r0]; })[0]; var k=b?Math.floor((PH.lastTap.x-b.x)/(gw+4)):0; var j=r0*cols+Math.max(0,Math.min(cols-1,k)); if(j<n){ PH.sel='f'+j; PH.scroll=0; } }}); })(r0);
  L.push({t:FOTOS.length+' / 12 fotoğraf',d:'Eskiler otomatik silinir. Yer yok, anı çok.',col:'transparent',tc:'#777'});
  rows(R,L,y0,46); };
// ================= Haber7 =================
var CATC={'Şehir':'#5ab4e8','Spor':'#7ad66a','Polis':'#e8434f','Ekonomi':'#f4b03e','Hava':'#9fd8ff','Magazin':'#ff7aa8','Belediye':'#c8a165','Takvim':'#a66be8'};
X.ext.haber=function(R,y0){ var L=[]; if(PH.sel){ var N=DN.news.filter(function(n){ return n.id===PH.sel; })[0]; if(N){ L.push({t:N.t,d:N.c+' · '+N.at+(N.d!==(G.dayCount||0)?' · '+((G.dayCount||0)-N.d)+' gün önce':''),h:70,dl:2,tc:'#111',col:'rgba(184,48,42,.10)'}); var w=G.civWrap?civWrap(N.b,R.w-44,'12px system-ui,sans-serif'):[N.b]; L.push({t:'',h:w.length*15+18,col:'transparent',draw:function(b){ ctx.fillStyle='#222'; ctx.font='12px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='top'; for(var i=0;i<w.length;i++) ctx.fillText(w[i],b.x+10,b.y+6+i*15); }}); L.push({t:'Cıvıl\'da paylaş',right:'›',fn:function(){ if(G.civilPost) civilPost('Sen','"'+N.t+'" — Haber7. Yorum yok. (Var aslında.)',{likes:ri(2,14)}); pm('Paylaşıldı.'); }}); } return rows(R,L,y0,46); }
  if(!DN.news.length) L.push({t:'Henüz haber yok',d:'Şehir sakin. Şimdilik.',h:56});
  DN.news.slice(0,30).forEach(function(n){ L.push({t:n.t,d:n.c+' · '+n.at,h:54,draw:function(b){ ctx.fillStyle=CATC[n.c]||'#999'; ctx.fillRect(b.x,b.y+4,3,b.h-8); },fn:function(){ PH.sel=n.id; PH.scroll=0; }}); });
  rows(R,L,y0,54); };
// ================= İtibar =================
function bar(b,v,col){ var x=b.x+10, w=b.w-20, y=b.y+b.h-12; ctx.fillStyle='rgba(0,0,0,.18)'; ctx.fillRect(x,y,w,6); var m=x+w/2; ctx.fillStyle=col; if(v>=0) ctx.fillRect(m,y,w/2*v/100,6); else ctx.fillRect(m+w/2*v/100,y,-w/2*v/100,6); ctx.fillStyle='#14101c'; ctx.fillRect(m,y-1,1,8); }
X.ext.itibar=function(R,y0){ var L=[]; L.push({t:'Şehir seni nasıl görüyor?',d:'Her çevre ayrı hatırlar. Biri sever, öbürü dosya açar.',h:54,col:'transparent',tc:'#555'});
  var md=districtAt(pl.x,pl.y), mv=Math.round(G.repGet?repGet(md):0); L.push({t:'Mahalleli · '+md,right:repLabel(mv)+' '+(mv>0?'+':'')+mv,rc:mv>=0?'#27ae60':'#c0392b',h:52,draw:function(b){ bar(b,mv,'#7ad66a'); }});
  ['esnaf','yeralti','polis','gece','ulasim'].forEach(function(c){ var C=REPC[c], v=Math.round(DN.rep[c]||0); L.push({t:C.n,right:repLabel(v)+' '+(v>0?'+':'')+v,rc:v>=0?'#27ae60':'#c0392b',h:52,draw:function(b){ bar(b,v,C.c); }}); });
  L.push({t:'Semtlere göre mahalle itibarı',col:'transparent',tc:'#555',h:34});
  ['Eski Çarşı','Merkez Mahallesi','Yeşiltepe','Değirmenbahçe','Çınaraltı','Eski Liman','Sahil Mahallesi','Sanayi','Yenişehir'].forEach(function(d){ var v=Math.round(G.repGet?repGet(d):0); L.push({t:d,right:(v>0?'+':'')+v,rc:v>=0?'#27ae60':'#c0392b',h:40,draw:function(b){ bar({x:b.x+b.w*0.45,y:b.y-2,w:b.w*0.38,h:b.h},v,'#7ad66a'); }}); });
  L.push({t:'Son değişiklikler',col:'transparent',tc:'#555',h:34});
  if(!DN.repLog.length) L.push({t:'Henüz kimse seni konuşmuyor',h:40,tc:'#777'});
  DN.repLog.slice(0,14).forEach(function(e){ var C=REPC[e.c]||REPC.mahalle; L.push({t:(e.v>0?'▲ ':'▼ ')+C.n+' '+(e.v>0?'+':'')+e.v,d:e.w+' · '+e.t,h:48,tc:e.v>0?'#1e8449':'#c0392b'}); });
  rows(R,L,y0,46); };
// ================= Defter =================
var DCAT=[['hepsi','Hepsi'],['ipucu','İpucu'],['kisi','Kişi'],['soz','Söz/Borç'],['not','Not']];
function tabs(R,y,list,cur,set){ var n=list.length, w=(R.w-20)/n, out=[]; for(var i=0;i<n;i++){ var x=R.x+10+i*w, on=list[i][0]===cur; ctx.fillStyle=on?'#3a2d48':'rgba(0,0,0,.07)'; ctx.fillRect(Math.round(x)+1,y,Math.round(w)-2,24); ctx.fillStyle=on?'#ffd23f':'#333'; ctx.font='bold 11px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; var t=list[i][1]; while(ctx.measureText(t).width>w-4&&t.length>3) t=t.slice(0,-1); ctx.fillText(t,x+w/2,y+12); (function(k){ out.push({x:x,y:y,w:w,h:24,r:{fn:function(){ set(k); PH.scroll=0; }}}); })(list[i][0]); } return out; }
X.tabs=tabs;
X.ext.defter=function(R,y0){ var cur=PH.tab||'hepsi', L=[]; var E=DN.defter.filter(function(e){ return cur==='hepsi'||e.c===cur; });
  if(!E.length) L.push({t:cur==='ipucu'?'İpucu yok':'Boş sayfa',d:cur==='ipucu'?'Şehirde garip bir şey görürsen buraya kendiliğinden yazılır.':'Yaşadıkça dolacak. Kalemi kuzenden aldın, geri vermedin.',h:64,dl:2});
  E.slice(0,40).forEach(function(e){ var w=G.civWrap?civWrap(e.x,R.w-44,'11px system-ui,sans-serif'):[e.x]; var lab={ipucu:'🔎 İpucu',kisi:'👤 Kişi',soz:'🤝 Söz/Borç',not:'✎ Not'}[e.c]||'✎'; L.push({t:lab+' · '+e.t,d:'\u200b',h:30+w.length*14,tc:'#5a3e1b',col:'rgba(244,176,62,.12)',draw:function(b){ ctx.fillStyle='#222'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='top'; for(var i=0;i<w.length;i++) ctx.fillText(w[i],b.x+10,b.y+22+i*14); }}); });
  rows(R,L,y0+30,46); var tb=tabs(R,y0,DCAT,cur,function(k){ PH.tab=k; }); PH.rows=PH.rows.concat(tb); };
// ================= Ajanda =================
X.ext.ajanda=function(R,y0){ var L=[], nw=Date.now(); L.push({t:trTarih(nw),d:'İstanbul · '+(G.clockStr?clockStr():''),h:52,col:'rgba(122,63,174,.12)'});
  var EZ=G.ezanBugun?ezanBugun():null; if(EZ){ var nx=EZ.filter(function(e){ return e.ts>nw; })[0]; L.push({t:'Ezan vakitleri'+(EZ.src?' · '+EZ.src:''),col:'transparent',tc:'#555',h:30});
    EZ.forEach(function(e){ var nxt=nx===e; L.push({t:e.n,right:hhmm(e.ts)+(nxt?'  ◀ '+Math.max(0,Math.round((e.ts-nw)/60000))+' dk':''),rc:nxt?'#7a3fae':'#333',h:34,col:nxt?'rgba(122,63,174,.16)':undefined}); }); }
  var up=(G.takvimYakin?takvimYakin(30):[]).concat(DN.ajanda.filter(function(a){ return !a.when||a.when>nw-3600e3; }).map(function(a){ return {t:a.t,d:a.d,when:a.when,x:a.x,y:a.y}; })).sort(function(a,b){ return (a.when||0)-(b.when||0); });
  L.push({t:'Yaklaşanlar',col:'transparent',tc:'#555',h:30});
  if(!up.length) L.push({t:'Takvim boş',d:'Halı saha, ihale, divan, randevu... hepsi buraya düşer.',h:52});
  up.slice(0,20).forEach(function(a){ var dd=a.when?Math.round((a.when-nw)/864e5):0; L.push({t:a.t,d:(a.when?(dd<=0?'Bugün '+hhmm(a.when):dd===1?'Yarın':dd+' gün sonra')+' · ':'')+(a.d||''),h:52,right:a.x?'📍':'',fn:a.x?function(){ X.setWP(a.x,a.y); pm('Rota çizildi.'); }:null}); });
  rows(R,L,y0,46); };
// ================= Mesajlar =================
X.ext.mesaj=function(R,y0){ var L=[];
  if(PH.sel){ var th=DN.sms.filter(function(s){ return s.from===PH.sel; })[0]; if(!th){ PH.sel=null; return; } th.new=false;
    L.push({t:th.unk?(th.num||'Bilinmeyen numara'):th.from,d:th.unk?'Kayıtlı değil. Açmalı mı, açmamalı mı?':(th.num||''),h:48,col:'rgba(34,152,90,.12)'});
    th.m.forEach(function(m){ var w=G.civWrap?civWrap(m.x,R.w*0.62,'12px system-ui,sans-serif'):[m.x], bw=0; ctx.font='12px system-ui,sans-serif'; w.forEach(function(l){ bw=Math.max(bw,ctx.measureText(l).width); }); bw+=18;
      L.push({t:'',h:w.length*15+26,col:'transparent',draw:function(b){ var me=m.me, x=me?b.x+b.w-bw:b.x, hh=w.length*15+10; ctx.fillStyle=me?'#5ab4e8':'#ffffff'; ctx.fillRect(x,b.y,bw,hh); ctx.fillStyle='rgba(0,0,0,.15)'; ctx.fillRect(x,b.y+hh,bw,2); ctx.fillStyle=me?'#fff':'#222'; ctx.font='12px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='top'; for(var i=0;i<w.length;i++) ctx.fillText(w[i],x+9,b.y+5+i*15); ctx.fillStyle='#888'; ctx.font='9px system-ui'; ctx.textAlign=me?'right':'left'; ctx.fillText(m.t+(m.ch?' · '+m.ch:''),me?x+bw:x,b.y+hh+3); }});
      if(G.smsHasAct(m)) m.an.forEach(function(a,i){ L.push({t:a,right:'›',col:'rgba(34,152,90,.18)',h:40,fn:function(){ smsGel(th.from,a,{me:true}); smsAct(m,i); }}); }); });
    var r=rows(R,L,y0,46); return r; }
  if(!DN.sms.length) L.push({t:'Mesaj yok',d:'Kimse yazmıyor. Annen hariç, o da arıyor zaten.',h:56});
  DN.sms.forEach(function(th){ var last=th.m[th.m.length-1]||{x:''}; L.push({t:(th.new?'● ':'')+(th.unk?(th.num||'Bilinmeyen'):th.from),d:(last.me?'Sen: ':'')+last.x,h:54,tc:th.new?'#1e8449':'#111',right:last.t||'',rc:'#888',fn:function(){ PH.sel=th.from; PH.scroll=0; }}); });
  rows(R,L,y0,54); };
// ================= İlanlar (al-sat, 2. el araç, iş, kendi ilanın) =================
var MODELS=[['Şahap 1.6 Hatıra','araba',38000],['Kartal SLX Emektar','araba',42000],['Doğan Turbo (turbo yok)','araba',47000],['Murat Dörtlü Efsane','araba',33000],['Boğaz GT Coupé','spor',96000],['Fener Pick-up','kamyonet',58000],['Tepe Hatchback','araba',52000],['Vapur Station Wagon','araba',45000]];
var ESYA=[['Gramofon (1958)','antika',900],['Bakır cezve takımı','antika',260],['Osmanlıca tabela','antika',1400],['Tüplü TV (çalışıyor, renkler çalışmıyor)','elektronik',180],['Yeditepe X3 telefon (kutulu)','elektronik',1500],['Oyun konsolu (2 kol)','elektronik',2200],['Kasa lüfer (sabah)','balik',650],['Kasa hamsi','balik',300],['Plak koleksiyonu (arabesk)','plak',700],['Bisiklet (vitesli)','spor',950]];
// bölgeye göre fiyat çarpanı: kim neyi sever?
var PF={'Eski Çarşı':{antika:1.35,elektronik:0.95,balik:1.0,plak:1.2},'Merkez Mahallesi':{elektronik:1.15},'Yeşiltepe':{antika:1.25,elektronik:1.2,spor:1.2},'Değirmenbahçe':{antika:0.8,elektronik:0.85},'Çınaraltı':{plak:1.15,antika:1.1},'Eski Liman':{balik:0.75,antika:0.9},'Sahil Mahallesi':{balik:1.3,spor:1.1}};
G.esyaFiyat=function(cat,base,d){ var f=(PF[d]||{})[cat]||1; return Math.round(base*f/10)*10; };
var SELLERS=['Hüsnü Usta','Ayten Abla','Kerim (öğrenci)','Emekli Yüzbaşı Celal','Gülsüm Hanım','Bekir (tamirci)','Sevda (taşınıyor)','Rıfat Amca','Taner (acil satılık)'];
var DIST=['Eski Çarşı','Merkez Mahallesi','Yeşiltepe','Değirmenbahçe','Çınaraltı','Eski Liman','Sahil Mahallesi','Sanayi','Yenişehir'];
function seedRng(s){ return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
var LST=null, LSTk='';
function listings(){ var k=Math.floor(Date.now()/(30*60e3)); if(LST&&LSTk===k) return LST; LSTk=k; var r=seedRng(k*7919+13), bought=DN.bought||{};
  var cars=[]; for(var i=0;i<5;i++){ var m=MODELS[Math.floor(r()*MODELS.length)], d=DIST[Math.floor(r()*DIST.length)], yr=1984+Math.floor(r()*30), km=Math.floor(60+r()*340)*1000, cond=r(), pr=Math.round(m[2]*(0.6+cond*0.6)*(yr>2000?1.3:1)/500)*500;
    cars.push({id:'c'+k+'_'+i,k:'arac',n:m[0]+' '+yr,type:m[1],p:pr,km:km,cond:cond,d:d,s:SELLERS[Math.floor(r()*SELLERS.length)],mood:0.4+r()*0.5,note:pk2(r,['Hanımın arabası, sadece pazar çıktı.','Boyası orijinal, kaportası hatıralı.','Motor yeni yapıldı (2009\'da).','Acil! Askere gidiyorum.','Takas olur, dolmuş hariç.','Klima var, çalışmıyor ama var.']),sold:!!bought['c'+k+'_'+i]}); }
  var es=[]; for(i=0;i<6;i++){ var e=ESYA[Math.floor(r()*ESYA.length)], d2=DIST[Math.floor(r()*DIST.length)], p=Math.round(esyaFiyat(e[1],e[2],d2)*(0.7+r()*0.45)/10)*10; es.push({id:'e'+k+'_'+i,k:'esya',n:e[0],cat:e[1],base:e[2],p:p,d:d2,s:SELLERS[Math.floor(r()*SELLERS.length)],mood:0.3+r()*0.6,sold:!!bought['e'+k+'_'+i]}); }
  var jobs=[]; for(i=0;i<3;i++){ var a=DIST[Math.floor(r()*DIST.length)], b=DIST[Math.floor(r()*DIST.length)]; if(a===b) b=DIST[(DIST.indexOf(a)+3)%DIST.length]; var tp=pk2(r,[['Koli teslimatı','Nakliyeci Rıfat'],['Pasta teslimatı (devrilmesin)','Pastane Gül'],['Evrak yetiştir','Avukat Nermin'],['Kasa balık yetiştir','Balıkçı Dursun']]); jobs.push({id:'j'+k+'_'+i,k:'is',n:tp[0]+': '+a+' → '+b,from:a,to:b,who:tp[1],pay:ri(120,320),tl:ri(70,140),done:!!bought['j'+k+'_'+i]}); }
  LST={cars:cars,es:es,jobs:jobs}; return LST; }
function pk2(r,a){ return a[Math.floor(r()*a.length)]; }
var DCEN={}; function distPoint(d){ if(DCEN[d]) return DCEN[d]; var best=null; for(var t=0;t<400;t++){ var x=(2+Math.random()*(MW-6))*T, y=(2+Math.random()*(MH-16))*T; if(districtAt(x,y)!==d) continue; var q=X.nearRoad(x,y); if(q){ best=q; break; } } DCEN[d]=best||{x:pl.x,y:pl.y}; return DCEN[d]; }
function markBought(id){ DN.bought=DN.bought||{}; DN.bought[id]=1; dnDirty(); var ks=Object.keys(DN.bought); if(ks.length>60) delete DN.bought[ks[0]]; }
// pazarlık: teklif oranı, satıcı keyfi, esnaf itibarı, çarşı ağzı
function haggle(L,frac){ if(L.angry){ pm(L.s+': "Ben sana son fiyatı söyledim kardeşim."'); return null; }
  var esn=(DN.rep.esnaf||0)/100, carsi=L.d==='Eski Çarşı'?0.08:0, p=Math.max(0.03,Math.min(0.95,L.mood*(1.6-(1-frac)*4.2)+esn*0.25+carsi)); var ok=Math.random()<p;
  if(ok){ var np=Math.round(L.p*frac/10)*10; pm(L.s+': '+pk(['"Hadi bereketli olsun, '+fmtMoney(np)+'."','"Sen de iyi adama benziyorsun. Tamam."','"Evin ekmeği olsun, ver bakalım."'])); L.p=np; L.haggled=1; if(G.rep2) rep2('esnaf',1,'Kibar pazarlık: '+L.n); return np; }
  L.mood-=0.25; if(L.mood<0.15||frac<0.75){ L.angry=1; L.p=Math.round(L.p*1.05/10)*10; pm(L.s+': '+pk(['"Yok artık! Fiyat %5 arttı, inadına."','"Sen beni dolandırmaya mı geldin?"'])); if(G.rep2) rep2('esnaf',-1,'Fazla pazarlık: '+L.n); }
  else pm(L.s+': '+pk(['"Biraz daha yukarı gel, anlaşırız."','"O paraya ancak kapı kolu veririm."','"Abi ben de çocuk okutuyorum."'])); return null; }
function buyCar(L){ if(money<L.p){ pm('Bakiye yetersiz. Banka kredisi "Banka" uygulamasında.'); return; } money-=L.p; L.sold=true; markBought(L.id); var P0=distPoint(L.d), s=X.roadSpot(P0.x,P0.y)||{x:P0.x,y:P0.y,a:0};
  var v=makeVeh(VT[L.type]?L.type:'araba',s.x,s.y,s.a||0); v.owned=true; v.keep=true; v.hp=Math.round(v.P.hp*(0.55+L.cond*0.45)); v.dirt=1-L.cond; X.setWP(s.x,s.y);
  smsGel(L.s,'Anahtar kontakta, ruhsat torpidoda. '+L.d+'\'deyim, haritaya işaret koydum. Güle güle kullan, yavaş sür, '+pk(['frenini sev.','arkadan vurulmaz o.','yağını unutma.']),{num:'0532 '+ri(100,999)+' '+ri(10,99)+' '+ri(10,99)});
  if(G.olayYaz) olayYaz('alsat',L.s+'\'dan '+L.n+' aldın ('+fmtMoney(L.p)+')'); if(G.defterYaz) defterYaz('not','2. el araç: '+L.n+' — '+L.d+'\'de seni bekliyor.'); pm('Hayırlı olsun! Rota çizildi.'); }
function buyItem(L){ if(money<L.p){ pm('Bakiye yetersiz.'); return; } money-=L.p; L.sold=true; markBought(L.id); invAdd({n:L.n,cat:L.cat,base:L.base,paid:L.p,from:L.d}); pm('Aldın! Envanter: İlanlar → Benim. Başka semtte daha pahalıya satılır.'); if(G.olayYaz) olayYaz('alsat',L.n+' aldın ('+fmtMoney(L.p)+', '+L.d+')'); }
function startJob(J){ if(G.mission){ pm('Önce elindeki işi bitir.'); return; } var A=distPoint(J.from), B=distPoint(J.to); J.done=true; markBought(J.id);
  mission={kind:'is',title:J.n,tx:A.x,ty:A.y,rad:60,time:J.tl+dist(pl.x,pl.y,A.x,A.y)/120,total:J.tl+dist(pl.x,pl.y,A.x,A.y)/120,reward:J.pay,veh:null,offT:0,onDone:function(){ toast('Paketi aldın. Şimdi '+J.to+'! '+J.who+' bekliyor.',3); mission={kind:'is',title:J.n+' (teslim)',tx:B.x,ty:B.y,rad:60,time:J.tl,total:J.tl,reward:J.pay,veh:null,offT:0,onDone:function(){ addMoney(J.pay,pl.x,pl.y-20); toast(J.who+': "Tam vaktinde! Al bakalım '+fmtMoney(J.pay)+'."',3); if(G.rep2) rep2('esnaf',2,'İş teslim: '+J.who); if(G.olayYaz) olayYaz('is',J.who+' için '+J.n+' yaptın'); }}; }};
  X.close(); toast('İş kabul! Önce paketi al: '+J.from,3); }
function sellOptions(it,isCar){ var base=isCar?it.val:esyaFiyat(it.cat,it.base,districtAt(pl.x,pl.y)); return [[0.85,'Hızlı sat'],[1.0,'Piyasa'],[1.25,'Sabırlı']].map(function(o){ return {f:o[0],t:o[1],p:Math.round(base*o[0]/10)*10}; }); }
function carVal(g){ var b={spor:90000,kamyonet:52000,dolmus:60000,taksi:44000,araba:40000}[g.type]||38000; return Math.round(b*(g.classic?2.5:1)*0.55/500)*500; }
X.ext.ilan=function(R,y0){ var cur=PH.tab||'arac', LS=listings(), L=[];
  if(PH.sel&&PH.sel.k){ var S=PH.sel;
    if(S.k==='arac'||S.k==='esya'){ L.push({t:S.n,d:S.k==='arac'?(S.km/1000).toFixed(0)+' bin km · '+S.d+' · Satıcı: '+S.s:S.d+' · Satıcı: '+S.s,h:62,dl:2,col:'rgba(217,138,30,.14)'}); if(S.note) L.push({t:'"'+S.note+'"',h:44,tc:'#555'});
      if(S.k==='arac'){ var cnd=S.cond>0.7?'İyi':S.cond>0.4?'Orta':'Yorgun'; L.push({t:'Durum',right:cnd,rc:'#555'}); }
      else { var here=districtAt(pl.x,pl.y); L.push({t:'Senin semtinde ('+here+') satış değeri',right:'~'+fmtMoney(esyaFiyat(S.cat,S.base,here)),rc:'#555',h:44}); }
      L.push({t:'Fiyat',right:fmtMoney(S.p),rc:'#c0392b'});
      if(S.sold) L.push({t:'Satıldı',dis:true});
      else { L.push({t:'Fiyatına al',right:fmtMoney(S.p),col:'rgba(39,174,96,.16)',fn:function(){ S.k==='arac'?buyCar(S):buyItem(S); }});
        if(!S.haggled) [[0.9,'%10 indirim iste'],[0.8,'%20 indirim iste'],[0.7,'"Abi son fiyat?" (%30)']].forEach(function(o){ L.push({t:o[1],right:fmtMoney(Math.round(S.p*o[0]/10)*10),rc:'#d98a1e',fn:function(){ haggle(S,o[0]); }}); }); }
      return rows(R,L,y0,46); }
    if(S.k==='sat'){ var it=S.it, opts=sellOptions(it,S.car); L.push({t:'İlan ver: '+it.n,d:'Teklifler Mesajlar\'a gelir. Yüksek fiyat = yavaş, pazarlıkçı alıcı.',h:58,dl:2});
      opts.forEach(function(o){ L.push({t:o.t,right:fmtMoney(o.p),fn:function(){ DN.ilan.push({id:it.id,n:it.n,p:o.p,f:o.f,car:!!S.car,gi:S.gi,t0:Date.now(),off:0}); dnDirty(); PH.sel=null; PH.tab='benim'; pm('İlan yayında! Cıvıl\'da da paylaşıldı.'); if(G.civilPost) civilPost('Sen','SATILIK: '+it.n+' — '+fmtMoney(o.p)+'. Ciddi alıcılar. "Son fiyat?" yazan engellenir.',{likes:ri(1,9)}); }}); });
      return rows(R,L,y0,46); } }
  if(cur==='arac') LS.cars.forEach(function(c){ L.push({t:c.n,d:(c.km/1000|0)+' bin km · '+c.d,right:c.sold?'Satıldı':fmtMoney(c.p),rc:c.sold?'#999':'#c0392b',h:54,fn:function(){ PH.sel=c; PH.scroll=0; }}); });
  if(cur==='esya') LS.es.forEach(function(c){ L.push({t:c.n,d:c.d+' · '+({antika:'Antika',elektronik:'Elektronik',balik:'Balık',plak:'Plak',spor:'Spor'}[c.cat]||''),right:c.sold?'Satıldı':fmtMoney(c.p),rc:c.sold?'#999':'#c0392b',h:54,fn:function(){ PH.sel=c; PH.scroll=0; }}); });
  if(cur==='is'){ LS.jobs.forEach(function(j){ L.push({t:j.n,d:j.who+' · '+j.tl+' sn içinde',right:j.done?'Alındı':fmtMoney(j.pay),rc:j.done?'#999':'#27ae60',h:54,dis:j.done,fn:function(){ startJob(j); }}); }); if(G.ihaleIlanlari) ihaleIlanlari().forEach(function(r){ L.push(r); }); }
  if(cur==='benim'){ L.push({t:'Yayındaki ilanların',col:'transparent',tc:'#555',h:30}); if(!DN.ilan.length) L.push({t:'Yok',d:'Aşağıdan bir şey seç, ilan ver.',h:46});
    DN.ilan.forEach(function(a){ L.push({t:a.n,d:Math.round((Date.now()-a.t0)/60000)+' dk · '+a.off+' teklif',right:fmtMoney(a.p),h:50,fn:function(){ DN.ilan=DN.ilan.filter(function(q){ return q!==a; }); dnDirty(); pm('İlan kaldırıldı.'); }}); });
    L.push({t:'Envanter (satılabilir)',col:'transparent',tc:'#555',h:30}); if(!DN.inv.length) L.push({t:'Eşya yok',d:'"Eşya" sekmesinden ucuza al, başka semtte sat.',h:46});
    DN.inv.forEach(function(it){ var listed=DN.ilan.some(function(q){ return q.id===it.id; }); L.push({t:it.n,d:'Alış '+fmtMoney(it.paid)+' · '+it.from,right:listed?'İlanda':'İlan ver ›',rc:listed?'#999':'#d98a1e',h:50,dis:listed,fn:function(){ PH.sel={k:'sat',it:it}; PH.scroll=0; }}); });
    if(G.owned&&owned.garage.length){ L.push({t:'Garajdaki araçlar',col:'transparent',tc:'#555',h:30}); owned.garage.forEach(function(g,gi){ if(!g._id) g._id='g'+(DN.seq++); var it={id:g._id,n:(g.classic?'Klasik ':'')+({spor:'Spor araba',kamyonet:'Kamyonet',araba:'Otomobil',taksi:'Eski taksi',dolmus:'Dolmuş'}[g.type]||g.type),val:carVal(g)}; var listed=DN.ilan.some(function(q){ return q.id===it.id; }); L.push({t:it.n,d:'Piyasa ~'+fmtMoney(it.val),right:listed?'İlanda':'İlan ver ›',rc:listed?'#999':'#d98a1e',h:50,dis:listed,fn:function(){ PH.sel={k:'sat',it:it,car:true,gi:g._id}; PH.scroll=0; }}); }); } }
  rows(R,L,y0+30,46); var tb=tabs(R,y0,[['arac','2. El Araç'],['esya','Eşya'],['is','İş'],['benim','Benim']],cur,function(k){ PH.tab=k; PH.sel=null; }); PH.rows=PH.rows.concat(tb); };
// kendi ilanına teklif yağar (ve "son fiyat?" yazanlar)
var BUYERS=['Alıcı Mert','Koleksiyoncu Saffet','Esnaf Yaşar','Öğrenci Deniz','Hacı Abi','Bilinmeyen alıcı','Turist Hans (Türkçe öğreniyor)'];
setInterval(function(){ if(!G.started||!DN.ilan.length) return; var nw=Date.now(); DN.ilan.forEach(function(a){ var wait=(a.f>1.1?150:a.f<0.9?35:75)*1000; if(nw-a.t0<wait*(a.off+1)*0.6||Math.random()>0.5) return; a.off++;
  var b=pk(BUYERS), fr=a.f>1.1?rnd2(0.78,0.98):a.f<0.9?rnd2(0.95,1.0):rnd2(0.85,1.0), op=Math.round(a.p*fr/10)*10, lowball=Math.random()<0.25;
  if(lowball){ smsGel(b,pk(['Son fiyat? (Mesajın tamamı bu.)','Abi '+fmtMoney(Math.round(a.p*0.4/10)*10)+' versem? Öğrenciyim.','Takas olur mu? Elimde bir kedi var.']),{unknown:true}); return; }
  smsGel(b,a.n+' için '+fmtMoney(op)+' veriyorum. '+pk(['Hemen gelir alırım.','Nakit, elden.','Bugün olursa iyi olur.']),{unknown:b.indexOf('Bilinmeyen')===0,acts:[{t:'Kabul ('+fmtMoney(op)+')',fn:function(){ sold(a,op,b); }},{t:'Reddet',fn:function(){}}]}); }); dnDirty(); },15000);
function sold(a,price,who){ if(DN.ilan.indexOf(a)<0){ smsGel(who,'Satılmış galiba? Neyse, hayırlı olsun.'); return; } DN.ilan=DN.ilan.filter(function(q){ return q!==a; });
  if(a.car){ var gi=-1; owned.garage.forEach(function(g,i){ if(g._id===a.id) gi=i; }); if(gi<0){ smsGel(who,'Araba yokmuş? Dalga mı geçiyorsun?'); return; } owned.garage.splice(gi,1); if(G.saveGame) saveGame(); } else { if(!DN.inv.some(function(i){ return i.id===a.id; })){ smsGel(who,'Eşya yok mu? Tamam ya.'); return; } invDel(a.id); }
  addMoney(price,pl.x,pl.y-20); smsGel(who,pk(['Para hesabına geçti. Eyvallah!','Aldım, teşekkürler. Ailene selam.','Tamamdır. Bir dahakine indirim yaparsın artık.'])); if(G.olayYaz) olayYaz('alsat',a.n+' sattın: '+fmtMoney(price)+' ('+who+')'); if(G.rep2) rep2('esnaf',1,'Dürüst satış: '+a.n); }
// ================= bilinmeyen numaralar, iş teklifleri, mesajla başlayan olaylar =================
var lastU=Date.now();
function unknownEvent(){ var r=Math.random();
  if(r<0.35){ var p=G.randomSidewalkPoint?randomSidewalkPoint(pl.x,pl.y,500,1200):null; if(!p) return; var amt=ri(120,380);
    smsGel('?',pk(['Sana bir borcum vardı. ','Kimseye söyleme. ','Merak etme, temiz. '])+districtAt(p.x,p.y)+'\'de bir çöp kutusunun dibine bıraktım. Konumu açarsan görürsün.',{unknown:true,acts:[{t:'Konumu aç',fn:function(){ pickups.push({x:p.x,y:p.y,t:'cash',amt:amt,life:300,active:true}); X.setWP(p.x,p.y); defterYaz('ipucu','Bilinmeyen numara para bıraktı: '+districtAt(p.x,p.y)+'. Kim? Neden?','unk_para'); }},{t:'Engelle',fn:function(){}}]}); return; }
  if(r<0.6){ smsGel('?',pk(['Kemal sen misin? Yarın kahvede, unutma.','Annem sana söyledi mi? Akşama dolma var.','Yanlış numara herhalde ama sesinden tanıdım. Kimsin?','Aracınızın kaskosu bitmek üzere! (Hangi araç? Bilmiyoruz.)']),{unknown:true,acts:[{t:'"Yanlış numara"',fn:function(){ setTimeout(function(){ smsGel('?','Peki. Yine de dolma var, gel istersen.',{unknown:true}); },6000); }}]}); return; }
  var who=pk(['Nakliyeci Rıfat','Fırıncı Halil','Çiçekçi Nur','Tamirci Bekir']), a=pk(DIST), b=pk(DIST.filter(function(d){ return d!==a; })), pay=ri(150,340), tl=ri(80,130);
  smsGel(who,'Usta acil iş var: '+a+'\'dan alıp '+b+'\'ya götür. '+tl+' saniyede yetişirse '+fmtMoney(pay)+'. Var mısın?',{acts:[{t:'Varım',fn:function(){ startJob({id:'sms'+Date.now(),n:'Acil iş: '+a+' → '+b,from:a,to:b,who:who,pay:pay,tl:tl}); }},{t:'Şimdi olmaz',fn:function(){}}]}); }
setInterval(function(){ if(!G.started||G.paused&&!PH.open) return; if(Date.now()-lastU>rnd2(5,9)*60e3){ lastU=Date.now(); try{ unknownEvent(); }catch(e){} } },20000);
// ================= Haber7 akışı (şehir yaşıyor) =================
var lastN=0, heatHi=0, heatPlace='';
function hillN(){ var h=G.HILLS?pk(Object.keys(HILLS).map(function(k){ return HILLS[k].n; })):'Kubbetepe'; return h; }
function cityNews(){ var w=G.weatherLabel?weatherLabel():'Açık', h=hillN(), T2=[
  ['Şehir',h+'\'de kayıp kedi bulundu, sahibi "o beni buldu" diyor','Mahalleli üç gün aradı, kedi dördüncü gün kendi geldi. "Aç kalınca evi hatırladı" yorumları yapıldı.'],
  ['Ekonomi','Simit fiyatı yine konuşuluyor','Simitçi Cemal: "Susam ithal, gülüşüm yerli." Fiyat bu hafta sabit, ama ayran zamlandı.'],
  ['Belediye',h+' yolunda asfalt çalışması','Ekipler sabah 9\'da başladı, 9.15\'te çay molası verdi. Sürücüler alternatif güzergâh kullanmalı.'],
  ['Hava','Bugün hava: '+w,(w==='Karlı'?'Tepelerde yollar kaygan. Zincirsiz araçla Martıtepe yokuşu tavsiye edilmez.':w.indexOf('Yağ')>=0?'Şemsiyeni al, simitçiler naylon örtüyü çıkardı.':'Çay bahçeleri dolu, martılar huzursuz.')],
  ['Magazin','Cıvıl fenomeni yine '+h+'\'de çekim yaptı','Takipçiler "bu mekân neresi" diye sordu. Mekân sahibi: "Kahvehane, 40 yıldır burada."'],
  ['Spor','Mahalle ligi: '+pk(['Çınaraltı Gençlik','Liman Spor','Simittepe Güneşi','Değirmen Yıldızları'])+' farklı kazandı','Maç sonunda iki taraf da hakemi suçladı. Hakem kendini suçlamadı.'],
  ['Şehir','Vapur seferlerinde '+pk(['5','10','15'])+' dakika gecikme','Kaptan: "Martılar yolu kesti." Yolcular simit attı, gecikme arttı.'],
  ['Polis','Karakolda "kayıp bisiklet" vakası çözüldü','Bisiklet, sahibinin kendi bahçesinde bulundu. Komiser Nail: "Her vaka bizim için önemlidir."']];
  var n=pk(T2); haber(n[1],n[2],n[0],{push:Math.random()<0.35}); }
updHooks.push(function(dt){ if(!G.started) return; var hv=G.heat||0; if(hv>=3&&heatHi<3){ heatPlace=districtAt(pl.x,pl.y); } if(hv>heatHi) heatHi=hv; if(hv<0.5&&heatHi>=3){ var hp=heatPlace||districtAt(pl.x,pl.y); haber(hp+'\'de kovalamaca: şüpheli izini kaybettirdi','Görgü tanıkları "film gibiydi" dedi. Polis '+Math.floor(heatHi)+' yıldızlık arama sonrası çevrede kontrol noktaları kurdu. Esnaf tedirgin.','Polis'); if(G.olayYaz) olayYaz('polis',hp+'\'de polisten kaçtın',{big:heatHi>=4}); if(G.rep2) rep2('polis',-3,'Kovalamacadan kaçtın ('+hp+')'); heatHi=0; } if(hv<0.5) heatHi=Math.min(heatHi,hv);
  if(Date.now()-lastN>rnd2(3,6)*60e3){ lastN=Date.now(); try{ cityNews(); }catch(e){} } });
G.onBoot.push(function(){ if(!DN.news.length){ haber('Yeditepe\'de yeni gün','Simitçiler tezgâhı kurdu, martılar sıraya girdi. Haber7 her şeyi yazar.','Şehir',{push:false}); cityNews(); } lastN=Date.now(); });
})();

