// sahne_px.js — el çizimi etkinlik nesneleri (gorsel/etk_*.png): düğün, sünnet, asker uğurlama, cenaze, konser sahnesi,
// semt pazarı, yangın/itfaiye, trafik kazası, yılbaşı süsleri. Dünyaya geçici nesne olarak yerleştirilir (G.sahneProp).
(function(){ var G=window, PX=G.PX; if(!PX) return;
var M=null, I1=null, I2=null, E1=null, E2=null, ok=false, loading=false, C={};
function img(s){ return new Promise(function(r){ var i=new Image(); i.onload=function(){ r(i); }; i.onerror=function(){ r(null); }; i.src=s; }); }
function load(){ if(loading) return; loading=true; fetch('gorsel/etk.json').then(function(r){ return r.json(); }).then(function(m){ M=m; return Promise.all(['etk_1.png','etk_2.png','etk_1_e.png','etk_2_e.png'].map(function(f){ return img('gorsel/'+f); })); })
  .then(function(a){ I1=a[0]; I2=a[1]; E1=a[2]; E2=a[3]; ok=!!(M&&I1&&I2); }).catch(function(){}); }
if(G.onBoot) onBoot.push(function(){ setTimeout(load,1500); });
function cut(I,r){ var c=document.createElement('canvas'); c.width=r[2]; c.height=r[3]; c.getContext('2d').drawImage(I,r[0],r[1],r[2],r[3],0,0,r[2],r[3]); return c; }
PX.etk=function(n){ if(!ok){ load(); return null; } var s=C[n]; if(s!==undefined) return s; var m=M[n]; if(!m){ C[n]=null; return null; } var a=m['1'], b=m['2'];
  s={c:cut(I1,a),c2:cut(I2,b),ox:a[4],oy:a[5],ox2:b[4],oy2:b[5],e:null,e2:null}; if(m.e&&E1&&E2){ s.e=cut(E1,a); s.e2=cut(E2,b); } C[n]=s; return s; };
/* ---------- geçici nesneler ---------- */
var P=[];
function add(n,x,y,o){ o=o||{}; var p={n:n,x:x,y:y,key:o.key||null,ttl:o.ttl||0,mir:!!o.mir,src:o.src||null}; p.it={draw:drawP,p:p,x:x,y:y}; P.push(p); return p; }
function clear(key){ for(var i=P.length-1;i>=0;i--) if(P[i].key===key) P.splice(i,1); }
function has(key){ for(var i=0;i<P.length;i++) if(P[i].key===key) return true; return false; }
G.sahneProp={add:add,clear:clear,has:has,list:P};
/* ---------- park oyun alanları (doku.js PARKF): el çizimi kaydırak, salıncak, tahterevalli, kum havuzu, yaylı at, kauçuk zemin ---------- */
if(G.onBoot) onBoot.push(function(){ var F=G.PARKF||[]; F.forEach(function(f,i){ if(f.kind!=='oyun') return; var x=f.x, y=f.y, w=f.w, h=f.h, o={key:'park',src:'esya'}; /* oyun alanının çevresindeki ağaçları aç (çizimler ağaçlarla iç içe girmesin) */ if(G.trees) for(var ti=trees.length-1;ti>=0;ti--){ var tq=trees[ti]; if(tq.x>x-56&&tq.x<x+w+56&&tq.y>y-56&&tq.y<y+h+56) trees.splice(ti,1); }
  add(i%2?'kaucuk_yesil':'kaucuk_kirmizi',x+w*0.5,y+h*0.55,o); add('kaydirak',x+w*0.22,y+h*0.3,o); add('salincak',x+w*0.78,y+h*0.32,o);
  add(i%3?'tahterevalli':'tirmanma',x+w*0.3,y+h*0.86,o); add(i%2?'kum_havuzu':'yayli_at',x+w*0.8,y+h*0.85,o); }); });
function drawP(ax,ex,u,v,night,o){ var s=o.p.src==='esya'?(PX.esya&&PX.esya(o.p.n)):PX.etk(o.p.n); if(s&&PX.drawEsya) PX.drawEsya(s,u,v,night); }
PX.itemHooks=PX.itemHooks||[]; PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ for(var i=0;i<P.length;i++){ var p=P[i]; if(p.x<wx0-120||p.x>wx1+120||p.y<wy0-120||p.y>wy1+120) continue; push(p.x,p.y,2,p.it); } });
if(G.updHooks) updHooks.push(function(dt){ for(var i=P.length-1;i>=0;i--){ var p=P[i]; if(p.ttl>0){ p.ttl-=dt; if(p.ttl<=0) P.splice(i,1); } } });
function hr(){ return G.gameHour?gameHour():12; }
/* ---------- düğün / sünnet sahnesi (insan.js çağırır) ---------- */
G.sahneDugun=function(key,x,y,kind){ if(kind==='dugun'){ add('kemer_cicek',x+7,y-16,{key:key}); add('masa_yuvarlak',x-44,y+8,{key:key}); add('masa_uzun',x+52,y+10,{key:key}); add('davulcu',x-26,y-14,{key:key}); add('zurnaci',x-36,y-4,{key:key});
    add('balon_isik',x+34,y-22,{key:key}); add('pasta',x+40,y+30,{key:key}); add('halay',x-10,y+58,{key:key}); add('sovale',x-50,y-20,{key:key}); }
  else { add('sunnet_flama',x,y-22,{key:key}); add('davul_def',x-34,y+12,{key:key}); add('aile_balon',x+34,y+22,{key:key}); add('hediye_masa',x+24,y-12,{key:key}); add('sunnet_yatak',x-46,y-14,{key:key}); } };
/* ---------- itfaiye: yanan araç başında (insan.js ITF) ---------- */
G.sahneItfaiye=function(key,v){ var c=Math.cos(v.a||0), s=Math.sin(v.a||0); add('itfaiye_araci',v.x-s*60,v.y+c*60,{key:key,ttl:40}); add('su_fiskiye',v.x-s*30,v.y+c*30,{key:key,ttl:14}); add('hidrant',v.x+40,v.y-30,{key:key,ttl:40});
  add('serit_koni',v.x+c*50,v.y+s*50,{key:key,ttl:40}); add('cam_kirik',v.x+12,v.y+10,{key:key,ttl:60}); add('enkaz_parca',v.x-14,v.y+6,{key:key,ttl:60}); add('panik',v.x+s*70,v.y-c*70,{key:key,ttl:25}); };
/* ---------- olay sistemi: asker uğurlama, cenaze ---------- */
if(G.onBoot) onBoot.push(function(){ var D=G.EVENT_DEFS; if(!D) return;
  function wrap(k,fs,fe){ var d=D[k]; if(!d) return; var st=d.start, en=d.end; d.start=function(E){ var r=st.apply(this,arguments); if(r) try{ fs(E); }catch(e){} return r; }; d.end=function(E){ try{ fe(E); }catch(e){} if(en) return en.apply(this,arguments); }; }
  wrap('asker',function(E){ var L=E.L||(E.cars&&E.cars[0]); if(!L) return; var w=G.randomSidewalkPoint?randomSidewalkPoint(L.x,L.y,30,140):null, x=w?w.x:L.x+40, y=w?w.y:L.y+40, key='asker'+(E.id||Math.random());
      E._pk=key; add('asker_omuz',x,y,{key:key,ttl:120}); add('bayrakli_kalabalik',x+40,y+14,{key:key,ttl:120}); add('davulcu2',x-30,y+6,{key:key,ttl:120}); add('pankart',x+10,y-26,{key:key,ttl:120}); add('mesale',x-44,y-10,{key:key,ttl:120}); add('anne_asker',x+60,y-8,{key:key,ttl:120}); add('canta_bayrak',x-20,y+30,{key:key,ttl:120}); },
    function(E){ });
  wrap('cenaze',function(E){ var mq=buildings.filter(function(b){ return b.kind==='mosque'; }).sort(function(a,b){ return Math.hypot(a.x-pl.x,a.y-pl.y)-Math.hypot(b.x-pl.x,b.y-pl.y); })[0]; if(!mq||!G.frontOf) return; var f=frontOf(mq), key='cenaze'+Math.random(); E._pk=key;
      add('tabut',f.x,f.y,{key:key}); add('celenk',f.x-34,f.y-8,{key:key}); add('celenk',f.x+34,f.y-8,{key:key}); add('cadir',f.x+64,f.y+18,{key:key}); add('ikram_masa',f.x+64,f.y+34,{key:key}); add('defter',f.x-60,f.y+14,{key:key}); add('oturan_yasli',f.x-10,f.y+44,{key:key}); },
    function(E){ if(E._pk) clear(E._pk); });
});
/* ---------- semt pazarı: Kapalı Çarşı / Gıda Pazarı önü, 08-17 ---------- */
var PZ={on:false,t:0};
if(G.updHooks) updHooks.push(function(dt){ PZ.t-=dt; if(PZ.t>0||!G.buildings) return; PZ.t=3; var h=hr(), want=h>=8&&h<17;
  if(want&&!PZ.on){ PZ.on=true; var B=buildings.filter(function(b){ return b.kind==='bazaar'||/Gıda Pazarı/.test(b.name||''); }).slice(0,3), T=['tezgah_meyve','tezgah_sebze','tezgah_balik','tezgah_baharat','tezgah_musteri'];
    B.forEach(function(b,bi){ if(!G.frontOf) return; var f=frontOf(b), dx=(f.y>b.y+b.h-2||f.y<b.y+2)?1:0, dy=1-dx; for(var k=0;k<4;k++){ var o=(k-1.5)*52; add(T[(k+bi)%T.length],f.x+dx*o,f.y+dy*o,{key:'pazar'}); }
      add('semsiye',f.x-dx*130-dy*20,f.y-dy*130+dx*20,{key:'pazar'}); add('pazarci',f.x+dy*22,f.y+dx*22,{key:'pazar'}); add('musteriler',f.x+dx*30+dy*30,f.y+dy*30+dx*30,{key:'pazar'}); add('kasalar_terazi',f.x-dx*110,f.y-dy*110,{key:'pazar'}); add('kasalar',f.x+dx*120,f.y+dy*120,{key:'pazar'}); }); }
  else if(!want&&PZ.on){ PZ.on=false; clear('pazar'); } });
/* ---------- yılbaşı: aralık-ocak başı lambalar sarmaşıklı/ışıklı ---------- */
PX.yilbasi=function(){ var d=new Date(), m=(PX.month!==undefined)?PX.month:d.getMonth(); return m===11&&(PX.month!==undefined||d.getDate()>=10)||m===0&&(PX.month!==undefined||d.getDate()<=7); };
/* ---------- konser sahnesi ---------- */
PX.konserSahne=function(ax,ex,u,v,night,on){ var s=PX.etk('sahne'); if(!s) return false; var h1=PX.etk('hoparlor_kule'), h2=PX.etk('hoparlor_kule2'), tr=PX.etk('isik_truss'), sc=PX.etk('ses_cadiri');
  if(sc) PX.drawEsya(sc,u+70,v+60,night); PX.drawEsya(s,u,v,night); if(h1) PX.drawEsya(h1,u-56,v+10,night); if(h2) PX.drawEsya(h2,u+56,v+10,night); if(on&&tr) PX.drawEsya(tr,u,v-58,night); return true; };
})();
