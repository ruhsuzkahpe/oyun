// ic_hd.js — iç mekân eşyaları el çizimi (gorsel/ic_2.png): masalar, sandalyeler, koltuklar, berber, hastane, karakol, tamirhane,
// kumarhane, kulüp, spor salonu, ev eşyaları. ic_pix.js'deki IK çizicilerini sarar; çizim yoksa eski çizim kullanılır.
(function(){ var G=window; if(!G.ICP||!ICP.IK) return; var IK=ICP.IK, X=ICP.X, Y=ICP.Y;
var M=null, I=null, ok=false, C={};
fetch('gorsel/ic.json').then(function(r){ return r.json(); }).then(function(m){ M=m; var i=new Image(); i.onload=function(){ I=i; ok=true; }; i.src='gorsel/ic_2.png'; }).catch(function(){});
/* ad + hedef genişlik (veya yükseklik) → önbellekli tuval (yüksek kaliteli küçültme, keskin kenar) */
function spr(n,tw,th){ if(!ok||!M[n]) return null; var r=M[n]['2'], k=tw?tw/(r[2]-2):th/(r[3]-2), W=Math.max(2,Math.round(r[2]*k)), H=Math.max(2,Math.round(r[3]*k)), key=n+'|'+W, s=C[key]; if(s) return s;
  var c=document.createElement('canvas'); c.width=W; c.height=H; var g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; g.drawImage(I,r[0],r[1],r[2],r[3],0,0,W,H);
  var d=g.getImageData(0,0,W,H), p=d.data; for(var i=3;i<p.length;i+=4) p[i]=p[i]>100?255:0; g.putImageData(d,0,0);
  s={c:c,ox:Math.round(W/2),oy:Math.round(H*(r[5]+1)/r[3])}; C[key]=s; if(Object.keys(C).length>300) C={}; return s; }
function put(c,s,u,v){ if(!s) return false; c.drawImage(s.c,Math.round(u-s.ox),Math.round(v-s.oy)); return true; }
function room(){ return G.__intId||''; }
function boxW(o){ return Math.max(6,X(o.x+(o.w||30))-X(o.x)); }
function fitBox(n,o){ var s=spr(n,Math.round(boxW(o)*1.08)); if(!s) return null; var hm=(Y(o.y+(o.d||30))-Y(o.y))+(o.h||14)+10; if(s.c.height>hm) s=spr(n,0,hm); return s; }
function wrapBox(k,pick){ var old=IK[k]; if(!old) return; IK[k]=function(c,e,o){ var n=pick(o); if(n&&put(c,fitBox(n,o),X(o.x+(o.w||30)/2),Y(o.y+(o.d||30)))) return; old(c,e,o); }; }
function wrapPt(k,pick,h){ var old=IK[k]; if(!old) return; IK[k]=function(c,e,o){ var n=pick(o); if(n&&put(c,spr(n,0,typeof h==='function'?h(o):h),X(o.x),Y(o.y)-(o.h&&k==='bigtv'?o.h:0))) return; old(c,e,o); }; }
/* masa: merkez koordinatlı */
(function(){ var old=IK.table; IK.table=function(c,e,o){ var w=o.w||40, d=o.d||40, r=room(), n;
    if(o.on==='cay'||o.on==='kart') n='masa_okey'; else if(o.on==='tavla') n='masa_tavla'; else if(o.on==='okey') n='masa_istaka';
    else if(/kebap|lokanta|pastane|balikci/.test(r)) n='masa_ortu'; else if(/ev|daire|villa/.test(r)) n='yemek_masasi'; else n='masa_ortu';
    if(put(c,spr(n,Math.round(X(w)*1.15)),X(o.x),Y(o.y+d/2))) return; old(c,e,o); }; })();
(function(){ var old=IK.chairs; IK.chairs=function(c,e,o){ var s=spr(room()==='kahve'?'hasir_tabure':'sandalye1',0,room()==='kahve'?13:20); if(!s){ old(c,e,o); return; } for(var i=0;i<o.n;i++) put(c,s,X(o.x+i*(o.dx||16)),Y(o.y)); }; })();
wrapPt('stool',function(){ return room()==='kahve'?'hasir_tabure3':'bar_tabure2'; },function(){ return room()==='kahve'?13:17; });
wrapBox('sofa',function(){ var r=room(); return r==='berber'?'deri_kanepe':r==='kulup'?'kose_koltuk':r==='kumar'?'chester':/villa/.test(r)?'klasik_kanepe':'kanepe'; });
wrapPt('plant',function(o){ return ((Math.round(o.x)+Math.round(o.y))%2)?'monstera':'saksi_bitki'; },20);
wrapBox('fridge',function(){ return 'icecek_dolabi'; });
wrapPt('bigtv',function(){ return 'tv_duvar'; },20);
wrapPt('barber',function(){ return 'berber_koltuk'; },24);
wrapPt('pole',function(){ return 'berber_diregi'; },24);
wrapBox('bed',function(){ var r=room(); return r==='hastane'?'hasta_yatagi':r==='siginak'?'sefil_yatak':'yatak_cift'; });
wrapBox('bench',function(){ var r=room(); return r==='spor'?'bench2':'bank_ahsap'; });
wrapBox('cell',function(){ return 'parmaklik'; });
wrapBox('desk',function(o){ var r=room(); return r==='hastane'?'resepsiyon':r==='tamirci'?'tezgah_mengene':(o.mon?null:'masa_sorgu'); });
wrapBox('locker',function(){ var r=room(); return r==='karakol'?'dosya_dolabi':'dolap_gri'; });
(function(){ var old=IK.bar; if(!old) return; IK.bar=function(c,e,o){ var it=o.items||[], n=null;
    if(it.some(function(x){ return x[2]==='semaver'; })) n='semaver2'; else if(!it.length&&(o.w||0)>=(o.d||0)&&/kumar|kulup/.test(room())) n='bar2';
    if(n&&put(c,fitBox(n,o),X(o.x+(o.w||30)/2),Y(o.y+(o.d||30)))) return; old(c,e,o); }; })();
wrapBox('tavlaT',function(){ return 'tavla_takim'; });
/* yeni4: küçük iç eşyalar */
wrapBox('gramofon',function(){ return 'gramofon2'; });
wrapBox('maptable',function(){ return 'harita_masa'; });
wrapBox('speaker',function(){ return 'hoparlor2'; });
wrapBox('tank',function(){ return 'akvaryum'; });
wrapBox('rope',function(){ return 'kadife_ip'; });
(function(){ var old=IK.kasa; if(old) IK.kasa=function(c,e,o){ old(c,e,o); put(c,spr('yazar_kasa',0,20),X(o.x+(o.w||30)*0.7),Y(o.y+(o.d||20)*0.5)); }; })();
(function(){ var old=IK.pcdesk; if(!old) return; IK.pcdesk=function(c,e,o){ var n=o.n||1, w=o.w||60, s=spr('pc_masa',Math.round(X(w/n)*0.98)); if(!s){ old(c,e,o); return; } if(s.c.height>60) s=spr('pc_masa',0,60); for(var i=0;i<n;i++) put(c,s,X(o.x+w*(i+0.5)/n),Y(o.y+(o.d||30))); }; })();
(function(){ var old=IK.bins; if(!old) return; IK.bins=function(c,e,o){ var w=o.w||40, n=Math.max(1,Math.round(w/40)), s=spr('cop_kova2',0,18); if(!s){ old(c,e,o); return; } for(var i=0;i<n;i++) put(c,s,X(o.x+w*(i+0.5)/n),Y(o.y+(o.d||20)*0.7)); }; })();
G.icDuvar=function(c,d,x,y,w,h){ var k=d.k, s=null, cx=x+(w||0)/2, cy=y+(h||0)/2;
  if(k==='clock'){ s=spr('saat_duvar',0,13); cx=x; cy=y; }
  else if(k==='frame'){ s=spr('tablo2',w+8); if(s&&s.c.height>h+12) s=spr('tablo2',0,h+12); }
  else if(k==='window'){ s=spr('pencere2',0,h+8); if(s&&s.c.width>w+16) s=spr('pencere2',w+16); }
  else if(k==='shelf'){ s=spr('raf_sise',w+4); if(s){ c.drawImage(s.c,Math.round(cx-s.c.width/2),Math.round(y+h-s.c.height+3)); return true; } }
  else if(k==='_pend'){ s=spr(/kumar|cami|villa/.test(room())?'avize2':'sarkit_lamba',0,Math.max(28,(d.len||14)+14)); if(s){ c.drawImage(s.c,Math.round(x-s.c.width/2),0); return true; } }
  else if(k==='_fluo'){ s=spr('floresan',Math.max(16,w)); if(s){ c.drawImage(s.c,Math.round(x-s.c.width/2),1); return true; } }
  else if(k==='ayna'){ s=spr('ayna2',0,h||30); }
  else if(k==='atki'){ s=spr('atki',w||34); }
  else if(k==='neonf'){ s=spr('neon_cerceve',w||44); if(s){ c.drawImage(s.c,Math.round(cx-s.c.width/2),Math.round(cy-s.c.height/2)); return true; } }
  else if(k==='_pend'||k==='_fluo'){}
  if(!s) return false; c.drawImage(s.c,Math.round(cx-s.c.width/2),Math.round(cy-s.c.height/2)); return true; };
G.icDuvarEk={berber:[{k:'ayna',x:150,y:20,w:24,h:30},{k:'ayna',x:250,y:20,w:24,h:30},{k:'ayna',x:350,y:20,w:24,h:30}],kahve:[{k:'atki',x:300,y:14,w:40,h:18}],kulup:[{k:'neonf',x:560,y:16,w:52,h:30}],netcafe:[{k:'atki',x:120,y:14,w:40,h:18}]};
G.icSpr=function(n,tw,th){ return spr(n,tw,th); };
wrapBox('rulet',function(){ return 'rulet2'; });
wrapBox('bj',function(){ return 'blackjack2'; });
wrapBox('poker',function(){ return 'poker2'; });
wrapBox('slot',function(){ return 'slot2'; });
wrapBox('dj',function(){ return 'dj2'; });
wrapBox('lift',function(){ return 'lift'; });
wrapPt('tires',function(){ return 'lastik_yigin'; },22);
wrapPt('drum',function(){ return room()==='tamirci'?'yag_bidonu':null; },22);
wrapBox('grill',function(){ return 'mangal'; });
wrapBox('vitrine',function(o){ return room()==='kebap'?'et_vitrin':null; });
wrapBox('crate',function(){ return 'tahta_kasa'; });
IK.hd=function(c,e,o){ put(c,spr(o.n,o.tw||0,o.th||0),X(o.x),Y(o.y)-(o.lift||0)); };
/* odalara el çizimi süs eşyası (duvar dibi / köşeler; ortadaki oyun alanına girmez) */
var DEC={ cami:[['mihrap',.5,.04,0,46],['minber',.64,.08,0,48],['avize_cami',.35,.22,0,26,44],['avize_cami',.65,.22,0,26,44],['rahle',.42,.1,18,0],['ayakkabilik',.92,.9,26,0],['seccade',.5,.5,60,0]],
  hastane:[['serum',.86,.12,0,30],['monitor_tibbi',.8,.12,0,26],['ilac_dolabi',.06,.06,0,32],['tibbi_araba',.72,.14,20,0],['paravan',.95,.3,34,0]],
  karakol:[['pano',.3,.03,0,24],['dosya_dolabi',.94,.06,0,30],['bank_ahsap',.12,.9,30,0]],
  berber:[['berber_ayna',.5,.04,0,34],['lavabo_koltuk',.86,.12,0,26],['berber_araba',.72,.12,0,22],['gazete_stand',.05,.6,0,20]],
  kahve:[['askilik',.96,.12,14,0],['sekerlik',.3,.05,0,14]],
  kebap:[['doner',.18,.06,0,32],['hazirlik_tezgah',.32,.07,30,0],['icecek_dolabi',.96,.08,0,32]],
  siginak:[['koliler',.08,.1,20,0],['tup_tv',.9,.08,0,20],['plastik_tabure',.82,.2,0,11],['eski_koltuk',.12,.5,0,20],['hali_kucuk',.5,.6,32,0]],
  tamirci:[['alet_panosu',.5,.02,30,0],['motor_vinc',.9,.3,0,40],['kompresor',.06,.2,24,0],['kriko',.3,.85,24,0],['aku_sarj',.08,.6,0,22],['kaynak',.94,.8,20,0],['alet_arabasi',.62,.12,0,20]],
  halisaha:[['yedek_kulube',.5,.04,40,0],['cay_ocagi',.92,.08,34,0]],
  plakci:[['gazete_stand',.92,.1,0,20],['lambader',.06,.1,0,26]],
  pastane:[['icecek_dolabi',.95,.08,0,32],['saksi_bitki',.06,.9,0,20]],
  netcafe:[['icecek_dolabi',.95,.08,0,32],['koliler',.06,.9,20,0],['pinpon',.84,.8,46,0]] };
/* spor salonu aletleri (spor.js kayıtları build sırasında yapılır → ilk dekor anında sarılır) */
function sporHD(){ if(!IK.sporBand||IK.sporBand.__hd) return;
  var w1=IK.sporBand; IK.sporBand=function(c,e,o){ if(put(c,fitBox('kosu_bandi2',o),X(o.x+(o.w||30)/2),Y(o.y+(o.d||30)))) return; w1(c,e,o); }; IK.sporBand.__hd=1;
  var w2=IK.sporBench; if(w2) IK.sporBench=function(c,e,o){ if(put(c,spr('bench2',0,30),X(o.x),Y(o.y)+4)) return; w2(c,e,o); };
  var w3=IK.sporDambil; if(w3) IK.sporDambil=function(c,e,o){ var s=spr('dambil2',Math.round(X(o.w||60)*0.9)); if(s&&s.c.height>40) s=spr('dambil2',0,40); if(put(c,s,X(o.x+(o.w||30)/2),Y(o.y+(o.d||30)))) return; w3(c,e,o); };
  var w4=IK.sporBarfiks; if(w4) IK.sporBarfiks=function(c,e,o){ if(put(c,spr('barfiks2',0,46),X(o.x),Y(o.y))) return; w4(c,e,o); };
  var w5=IK.sporTorba; if(w5) IK.sporTorba=function(c,e,o){ if(put(c,spr('kum_torbasi2',0,42),X(o.x),Y(o.y))) return; w5(c,e,o); }; }
var DEC2={kumar:[['buz_kova',.35,.55,0,16],['kokteyl',.62,.5,18,0]],kulup:[['kokteyl',.8,.3,18,0],['buz_kova',.85,.32,0,16]],karakol:[['kursu',.12,.35,0,30]]};
G.icHDdecor=function(S,L){ var r2=DEC2[room()]; if(r2&&!S._hdx2){ S._hdx2=1; var W2=S.w||760, H2=S.h||500; r2.forEach(function(d){ L.push({k:'hd',n:d[0],x:d[1]*W2,y:d[2]*H2,tw:d[3],th:d[4],lift:0,zb:0}); }); } if(room()==='spor') sporHD(); var r=DEC[room()]; if(!r||S._hdx) return; S._hdx=1; var W=S.w||760, H=S.h||500; r.forEach(function(d){ L.push({k:'hd',n:d[0],x:d[1]*W,y:d[2]*H,tw:d[3],th:d[4],lift:d[5]||0,zb:/seccade|hali|kilim|yoga/.test(d[0])?-1e5:0}); }); };
/* zemin/duvar dokuları (oda çizimlerinden) */
var DM=null, DI=null; fetch('gorsel/icdoku.json').then(function(r){ return r.json(); }).then(function(m){ DM=m; var i=new Image(); i.onload=function(){ DI=i; }; i.src='gorsel/icdoku.png'; }).catch(function(){});
G.icDokuDoldur=function(c,n,x,y,w,h,th,col){ if(!n||!DI||!DM||!DM[n]) return false; var r=DM[n], t=document.createElement('canvas'), k=th/r[3]; t.width=Math.max(2,Math.round(r[2]*k*(n[0]==='z'?1:1))); t.height=Math.max(2,Math.round(r[3]*k*(n[0]==='z'?0.62:1)));
  var g=t.getContext('2d'); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; g.drawImage(DI,r[0],r[1],r[2],r[3],0,0,t.width,t.height);
  if(col){ g.globalCompositeOperation='multiply'; g.globalAlpha=0.25; g.fillStyle=col; g.fillRect(0,0,t.width,t.height); g.globalAlpha=1; g.globalCompositeOperation='source-over'; }
  c.save(); c.fillStyle=c.createPattern(t,'repeat'); c.translate(x,y); c.fillRect(0,0,w,h); c.restore(); return true; };
G.icHD={ ok:function(){ return ok; } };
})();
