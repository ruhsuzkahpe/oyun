// online.js — Online mod: en fazla 4 kişilik oda (lobi). Oda kur → 4 haneli kod → arkadaşın kodla katılır.
// Aynı şehirde birbirinizi görürsünüz (yürüme/araba), isim etiketi, sohbet balonu, mini haritada nokta, el sallama, arkadaşın yanına git.
// Sunucu: Cloudflare Worker + Durable Object (worker.js, /ws?r=KOD). Hikâye modu aynen kalır; online, aynı oyunun üstüne eklenir.
(function(){ var G=window;
var ON={ws:null,kod:'',id:'',durum:'kapali',R:{},sendT:0,retry:0,elle:false,log:[],lastLook:''};
G.ONLINE=ON;
var HARF='ABCDEFGHJKLMNPRSTUVYZ23456789';
function yeniKod(){ var s=''; for(var i=0;i<4;i++) s+=HARF[Math.floor(Math.random()*HARF.length)]; return s; }
function adim(){ return (G.plAd&&plAd())||'Oyuncu'; }
function bakis(){ var L=G.plLook||{}; return {col:L.shirt,pants:L.pants,hair:L.hair,skin:L.skin,style:L.style,scarf:L.scarf||null}; }
function t(s,d){ try{ if(G.toast) toast(s,d||2.4); }catch(e){} }
function gonder(o){ var w=ON.ws; if(w&&w.readyState===1){ try{ w.send(JSON.stringify(o)); }catch(e){} } }
function url(kod){ return (location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?r='+encodeURIComponent(kod); }

// ---------------- bağlantı ----------------
function baglan(kod,cb){ kapat(true); ON.kod=kod; ON.durum='baglaniyor'; ON.elle=false; var ws, bitti=false;
  try{ ws=new WebSocket(url(kod)); }catch(e){ ON.durum='kapali'; if(cb) cb('Bağlantı kurulamadı.'); return; }
  ON.ws=ws; var zt=setTimeout(function(){ if(!bitti){ bitti=true; try{ ws.close(); }catch(e){} ON.durum='kapali'; if(cb) cb('Sunucuya ulaşılamadı. İnternetini kontrol et.'); } },8000);
  ws.onopen=function(){ gonder({t:'merhaba',ad:adim(),look:bakis()}); };
  ws.onmessage=function(ev){ var m; try{ m=JSON.parse(ev.data); }catch(e){ return; }
    if(m.t==='dolu'){ if(!bitti){ bitti=true; clearTimeout(zt); ON.durum='kapali'; ON.elle=true; if(cb) cb('Oda dolu (en fazla 4 kişi).'); } return; }
    if(m.t==='hos'){ ON.id=m.id; ON.durum='acik'; ON.retry=0; (m.uyeler||[]).forEach(function(u){ uye(u); }); if(!bitti){ bitti=true; clearTimeout(zt); if(cb) cb(null); } return; }
    mesaj(m); };
  ws.onclose=function(){ if(ON.ws!==ws) return; ON.ws=null; if(!bitti){ bitti=true; clearTimeout(zt); ON.durum='kapali'; if(cb) cb('Bağlantı kapandı.'); return; }
    if(ON.elle){ ON.durum='kapali'; return; } ON.durum='kopuk';
    if(ON.retry<5){ var d=[1000,2000,4000,6000,9000][ON.retry++]; t('Online bağlantı koptu, yeniden bağlanıyor…',2); setTimeout(function(){ if(ON.durum==='kopuk') baglan(ON.kod,function(err){ if(err&&ON.durum!=='acik'){ ON.durum='kopuk'; } else t('Tekrar bağlandın.',1.6); }); },d); }
    else { ON.durum='kapali'; t('Online bağlantı koptu. Menüden tekrar katılabilirsin.',3); temizle(); } };
  ws.onerror=function(){}; }
function kapat(sessiz){ ON.elle=true; var w=ON.ws; ON.ws=null; if(w){ try{ w.close(1000,'cikis'); }catch(e){} } ON.durum='kapali'; temizle(); if(!sessiz) t('Odadan çıktın. Hikâye modunda devam.',2.4); hudGuncelle(); }
function temizle(){ for(var id in ON.R){ var r=ON.R[id]; if(r.p){ var i=(G.pxExtraPeds||[]).indexOf(r.p); if(i>=0) pxExtraPeds.splice(i,1); } } ON.R={}; }
function uye(u){ if(!u||!u.id||u.id===ON.id) return null; var r=ON.R[u.id];
  if(!r){ r=ON.R[u.id]={id:u.id,ad:u.ad||'Oyuncu',x:0,y:0,a:0,tx:0,ty:0,ta:0,m:0,v:null,i:'',seen:0,say:'',sayT:0,el:0,p:null,gv:null,o:null,ilk:true};
    var p={key:'on'+u.id,x:-9999,y:-9999,a:Math.PI/2,ph:0,state:'idle',hp:100,pz:1,id:0.123+Object.keys(ON.R).length*0.17,noTip:true,hidden:true,online:true};
    r.p=p; G.pxExtraPeds=G.pxExtraPeds||[]; pxExtraPeds.push(p); }
  r.ad=String(u.ad||r.ad).slice(0,16); if(u.look){ var L=u.look, p2=r.p; p2.col=L.col; p2.pants=L.pants; p2.hair=L.hair; p2.skin=L.skin; p2.style=L.style; p2.scarf=L.scarf; p2._plk=null; }
  hudGuncelle(); return r; }
function mesaj(m){
  if(m.t==='geldi'){ var yeni=!ON.R[m.id]; uye(m); if(yeni){ t('👋 '+String(m.ad||'Biri')+' odaya katıldı!',2.6); if(G.sfx) try{ sfx('ok'); }catch(e){} } return; }
  if(m.t==='gitti'){ var r=ON.R[m.id]; if(r){ t(r.ad+' odadan ayrıldı.',2.2); var i=(G.pxExtraPeds||[]).indexOf(r.p); if(i>=0) pxExtraPeds.splice(i,1); delete ON.R[m.id]; hudGuncelle(); } return; }
  if(m.t==='d'){ var q=ON.R[m.id]||uye({id:m.id,ad:'Oyuncu'}); if(!q) return; q.tx=+m.x||0; q.ty=+m.y||0; q.ta=+m.a||0; q.m=m.m?1:0; q.r=m.r?1:0; q.i=String(m.i||''); q.v=m.v||null; q.seen=performance.now();
    if(q.ilk||Math.hypot(q.tx-q.x,q.ty-q.y)>500){ q.x=q.tx; q.y=q.ty; q.a=q.ta; q.ilk=false; } return; }
  if(m.t==='yaz'){ var s=String(m.m||'').slice(0,140), ad=String(m.ad||'?'); if(m.id===ON.id){ ON.benSay=s; ON.benSayT=6; } else { var q2=ON.R[m.id]; if(q2){ q2.say=s; q2.sayT=6; } }
    ON.log.unshift({ad:ad,m:s,ben:m.id===ON.id}); if(ON.log.length>30) ON.log.length=30; if(m.id!==ON.id){ if(G.sfx) try{ sfx('ok'); }catch(e){} } logCiz(); return; }
  if(m.t==='el'){ var q3=ON.R[m.id]; if(q3){ q3.el=2.2; q3.say=m.k==='dans'?'💃 Dans ediyor!':'👋 Selam!'; q3.sayT=2.2; } return; } }

// ---------------- her kare: gönder + ara değerle ----------------
function intId(){ var I=G.__interiors&&__interiors.INT; return I&&I.D?(I.D.id||'ic'):(G.__homeIn?'ev':''); }
/* gönderim zamanlayıcıyla: menü açıkken (oyun duraklıyken) de konum gider, arkadaşın seni kaybetmez */
setInterval(function(){ if(ON.durum!=='acik'||!G.started||!G.pl) return; { var v=pl.veh, x=v?v.x:pl.x, y=v?v.y:pl.y;
    var o={t:'d',x:Math.round(x),y:Math.round(y),a:Math.round((v?v.a:pl.a||0)*100)/100,m:(v?Math.hypot(v.vx||0,v.vy||0)>8:pl._moving)?1:0,r:G.ctlRunning?1:0,i:intId()};
    if(v) o.v={t:v.type,c:v.color,L:v.L|0,W:v.Wd|0}; gonder(o);
    var lk=JSON.stringify(bakis()); if(lk!==ON.lastLook){ if(ON.lastLook) gonder({t:'merhaba',ad:adim(),look:bakis()}); ON.lastLook=lk; } } },120);
G.updHooks&&updHooks.push(function(dt){ if(ON.durum!=='acik'&&ON.durum!=='kopuk') return; dt=dt||1/30;
  if(ON.benSayT>0) ON.benSayT-=dt;
  var now=performance.now(), k=Math.min(1,dt*9), benIc=intId();
  for(var id in ON.R){ var r=ON.R[id], p=r.p; if(r.sayT>0) r.sayT-=dt; if(r.el>0) r.el-=dt;
    r.x+=(r.tx-r.x)*k; r.y+=(r.ty-r.y)*k; var da=((r.ta-r.a+Math.PI*3)%(Math.PI*2))-Math.PI; r.a+=da*Math.min(1,dt*10);
    var gor=!r.i&&!benIc&&now-r.seen<6000&&r.seen>0; p.x=r.x; p.y=r.y; p.a=r.a; p.hidden=!gor||!!r.v; p.state=r.m?'walk':'idle'; if(r.m) p.ph=(p.ph||0)+dt*(r.r?12:8);
    if(r.el>0&&!r.m){ p.a=Math.PI/2; }
    if(r.v){ var gv=r.gv||(r.gv={driver:'on',hp:100,dead:false,dirt:0,vx:0,vy:0}); gv.type=r.v.t; gv.color=r.v.c; gv.L=r.v.L||42; gv.Wd=r.v.W||22; gv.x=r.x; gv.y=r.y; gv.a=r.a; } r.vGor=gor&&!!r.v; } });
// araç: dünya sıralı çizime eklenir (gerçek araç listesine girmez → yapay zekâ/çarpışma karışmaz)
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,wx0,wy0,wx1,wy1){ for(var id in ON.R){ var r=ON.R[id]; if(!r.vGor||!r.gv) continue; if(r.x<wx0-80||r.x>wx1+80||r.y<wy0-80||r.y>wy1+80) continue;
  if(!r.o) r.o={big:true,draw:function(ax,ex,u,v,night,o){ var sp=PX.vehSprite(o.r.gv); if(sp) ax.drawImage(sp.c,u-sp.ox,v-sp.oy); },r:r}; r.o.x=r.x; r.o.y=r.y; push(r.x,r.y,Math.max(r.gv.L,r.gv.Wd)/2,r.o); } });
// isim etiketi + sohbet balonu (ekran uzayı)
function kutu(tx,x,y,col,bg,fz){ ctx.font='bold '+fz+'px "Pixelify Sans",system-ui,sans-serif'; var w=Math.ceil(ctx.measureText(tx).width)+10, h=fz+6; x=Math.round(x-w/2); y=Math.round(y-h);
  ctx.fillStyle=bg; ctx.fillRect(x,y,w,h); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(x,y+h,w,2); ctx.fillStyle=col; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(tx,x+w/2,y+h/2+1); return y; }
function sar(s,n){ if(s.length<=n) return [s]; var w=s.split(' '), L=[], c=''; for(var i=0;i<w.length;i++){ if((c+' '+w[i]).trim().length>n&&c){ L.push(c); c=w[i]; } else c=(c+' '+w[i]).trim(); } if(c) L.push(c); return L.slice(0,3); }
function balon(s,x,y){ var L=sar(s,26); for(var i=L.length-1;i>=0;i--){ y=kutu(L[i],x,y,'#1e1630','rgba(255,246,224,.95)',11)-1; } return y; }
function etiketler(){ if(ON.durum==='kapali'||!G.w2s||intId()) return; ctx.save(); ctx.setTransform(RS,0,0,RS,0,0);
  for(var id in ON.R){ var r=ON.R[id]; if(!(r.vGor||(r.p&&!r.p.hidden))) continue; var s=w2s(r.x,r.y); if(s[0]<-60||s[0]>W+60||s[1]<-60||s[1]>H+80) continue; var z=(G.cam&&cam.zoom)||1, top=s[1]-(r.v?26:40)*z;
    var y=kutu('🌐 '+r.ad,s[0],top,'#bff4ff','rgba(10,40,60,.82)',11); if(r.sayT>0&&r.say) balon(r.say,s[0],y-3); }
  if(ON.benSayT>0&&ON.benSay){ var v=pl.veh, s2=w2s(v?v.x:pl.x,v?v.y:pl.y), z2=(G.cam&&cam.zoom)||1; balon(ON.benSay,s2[0],s2[1]-(v?28:44)*z2); }
  ctx.restore(); }
G.onBoot&&onBoot.push(function(){ if(G.PX){ PX.labelHooks=PX.labelHooks||[]; PX.labelHooks.push(etiketler); } });
// mini harita: arkadaşlar camgöbeği
if(G.mmHooks) mmHooks.push(function(P,dot){ if(ON.durum==='kapali') return; for(var id in ON.R){ var r=ON.R[id]; if(r.seen>0) dot(r.x,r.y,3.8,(Math.floor((G.time||0)*2)%2)?'#35e0ff':'#e8fbff'); } });

// ---------------- DOM arayüz: üstte oda çipi, sohbet kutusu ----------------
var FAM='"Pixelify Sans",system-ui,sans-serif';
function dur(el){ ['touchstart','touchend','touchmove','pointerdown','mousedown','keydown','keyup'].forEach(function(ev){ el.addEventListener(ev,function(e){ e.stopPropagation(); },{passive:true}); }); }
var CHIP=null, LOGD=null, SOH=null;
function hudKur(){ if(CHIP) return; CHIP=document.createElement('div'); CHIP.style.cssText='position:fixed;z-index:9000;top:170px;left:calc(env(safe-area-inset-left) + 10px);display:none;gap:6px;align-items:center;font-family:'+FAM+';font-size:13px;color:#e8fbff;user-select:none';
  CHIP.innerHTML='<div id="onBil" style="background:rgba(10,40,60,.88);border:2px solid #35e0ff;padding:4px 9px;cursor:pointer;white-space:nowrap"></div><button id="onYaz" style="font:inherit;font-size:15px;background:#35e0ff;color:#0a2838;border:0;padding:4px 10px;cursor:pointer">💬</button>';
  document.body.appendChild(CHIP); dur(CHIP); CHIP.querySelector('#onBil').onclick=function(){ menu(); }; CHIP.querySelector('#onYaz').onclick=function(){ sohbetAc(); }; (function sohbetSimge(){ var u=window.VARLIK&&VARLIK.url('ui','ik_sohbet'); var bt=CHIP.querySelector('#onYaz'); if(u){ bt.innerHTML='<img src="'+u+'" style="width:26px;height:26px;image-rendering:pixelated;display:block">'; bt.style.background='transparent'; bt.style.padding='0'; } else setTimeout(sohbetSimge,800); })();
  LOGD=document.createElement('div'); LOGD.style.cssText='position:fixed;z-index:8999;top:calc(env(safe-area-inset-top) + 40px);left:50%;transform:translateX(-50%);display:none;flex-direction:column;align-items:center;gap:2px;pointer-events:none;font-family:'+FAM+';font-size:12px';
  document.body.appendChild(LOGD); }
function hudGuncelle(){ hudKur(); var acik=ON.durum!=='kapali'&&G.started, ds=acik?'flex':'none'; if(CHIP.style.display!==ds) CHIP.style.display=ds; if(!acik){ LOGD.style.display='none'; return; }
  try{ var tp=(typeof MMY==='function'&&typeof mmSize==='function')?Math.round(MMY()+mmSize()+(isPortraitUI&&isPortraitUI()?70:56)):170; if(CHIP._tp!==tp){ CHIP._tp=tp; CHIP.style.top=tp+'px'; } }catch(e){} var n=1+Object.keys(ON.R).length, yz='🌐 ODA '+ON.kod+' · '+n+'/4'+(ON.durum==='kopuk'?' · bağlanıyor…':''); if(CHIP._yz!==yz){ CHIP._yz=yz; CHIP.querySelector('#onBil').textContent=yz; } }
var logT=null; function logCiz(){ hudKur(); if(!G.started) return; LOGD.innerHTML=''; ON.log.slice(0,3).forEach(function(l,i){ var d=document.createElement('div'); d.style.cssText='background:rgba(10,14,22,.78);padding:2px 8px;color:'+(l.ben?'#ffe9a8':'#e8fbff')+';opacity:'+(1-i*0.25)+';max-width:70vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'; d.textContent=l.ad+': '+l.m; LOGD.appendChild(d); }); LOGD.style.display='flex'; clearTimeout(logT); logT=setTimeout(function(){ LOGD.style.display='none'; },7000); }
function sohbetAc(){ if(SOH) return; SOH=document.createElement('div'); SOH.style.cssText='position:fixed;z-index:99990;left:0;right:0;bottom:0;padding:10px calc(env(safe-area-inset-right) + 10px) calc(env(safe-area-inset-bottom) + 10px) calc(env(safe-area-inset-left) + 10px);background:rgba(8,6,14,.9);display:flex;gap:8px;font-family:'+FAM;
  SOH.innerHTML='<input id="onIn" maxlength="140" autocomplete="off" placeholder="Odaya yaz…" style="flex:1;font:16px system-ui,sans-serif;padding:10px;border:2px solid #35e0ff;background:#e8fbff;color:#0a2838"><button id="onEl" style="font:inherit;font-size:18px;border:0;background:#3a3150;color:#fff;padding:0 12px">👋</button><button id="onGon" style="font:inherit;font-size:15px;border:0;background:#35e0ff;color:#0a2838;padding:0 14px">Gönder</button><button id="onKap" style="font:inherit;font-size:15px;border:0;background:#3a3150;color:#fff;padding:0 12px">✕</button>';
  document.body.appendChild(SOH); dur(SOH); var inp=SOH.querySelector('#onIn'); setTimeout(function(){ try{ inp.focus(); }catch(e){} },50);
  function yolla(){ var s=String(inp.value||'').trim().slice(0,140); if(s) gonder({t:'yaz',m:s}); inp.value=''; kapa(); }
  function kapa(){ if(SOH){ try{ document.body.removeChild(SOH); }catch(e){} SOH=null; } }
  SOH.querySelector('#onGon').onclick=yolla; SOH.querySelector('#onKap').onclick=kapa; SOH.querySelector('#onEl').onclick=function(){ selam('el'); kapa(); };
  inp.addEventListener('keydown',function(e){ if(e.key==='Enter') yolla(); if(e.key==='Escape') kapa(); }); }
function selam(k){ gonder({t:'el',k:k}); ON.benSay=k==='dans'?'💃':'👋 Selam!'; ON.benSayT=2; }
function yaninaGit(r){ if(intId()){ t('Önce dışarı çık.',2); return; } if(r.i){ t(r.ad+' şu an içeride, çıkınca gidebilirsin.',2.4); return; } if(pl.veh){ t('Araçtan in, sonra taksiyle gidersin.',2.2); return; }
  if(G.money!==undefined&&money<20){ t('Taksi için ₺20 lazım.',2); return; } if(G.money!==undefined) money-=20; pl.x=r.x+24; pl.y=r.y+12; if(G.cam){ cam.x=pl.x; cam.y=pl.y; } t('🚕 Taksi seni '+r.ad+'\'in yanına bıraktı (₺20).',2.6); }
function menu(){ if(!G.openMenu) return; var items=[];
  items.push({t:'💬 Sohbet yaz',d:'Odadaki herkes görür',closeAfter:true,fn:function(){ setTimeout(sohbetAc,50); }});
  items.push({t:'👋 El salla',closeAfter:true,fn:function(){ selam('el'); }}); items.push({t:'💃 Dans et',closeAfter:true,fn:function(){ selam('dans'); }});
  for(var id in ON.R){ (function(r){ items.push({t:'🚕 '+r.ad+'\'in yanına git (₺20)',d:r.i?'Şu an içeride':'Haritada camgöbeği nokta',closeAfter:true,fn:function(){ yaninaGit(r); }}); })(ON.R[id]); }
  items.push({t:'📋 Oda kodunu paylaş: '+ON.kod,d:'Arkadaşın ana ekranda ONLİNE → Koda katıl',closeAfter:true,fn:function(){ var s='Yeditepe Sokakları\'nda odama gel! Oda kodu: '+ON.kod+' '+location.origin; try{ if(navigator.share) navigator.share({text:s}); else if(navigator.clipboard) navigator.clipboard.writeText(s).then(function(){ t('Kod kopyalandı.',1.6); }); }catch(e){} }});
  items.push({t:'🚪 Odadan çık',d:'Hikâye modunda tek başına devam',closeAfter:true,fn:function(){ kapat(false); }});
  openMenu({title:'🌐 Online · Oda '+ON.kod,sub:(1+Object.keys(ON.R).length)+'/4 kişi · '+Object.keys(ON.R).map(function(k){ return ON.R[k].ad; }).concat(['sen']).join(', '),col:'#35e0ff',items:items}); }
G.onlineMenu=menu;
setInterval(function(){ if(CHIP) hudGuncelle(); },1000);

// ---------------- ana ekran: HİKÂYE / ONLİNE ----------------
/* butona basıldığı anda (dokunma izni varken) tam ekran + ses başlat: bağlantı bekledikten sonra tarayıcı izin vermiyor,
   tam ekran olmayınca adres çubuğu açılıp kapandıkça ekran yeniden boyutlanıyor → takılma ve ses çıtırtısı */
function hazirla(){ try{ if(G.initAudio) initAudio(); }catch(e){} try{ var el=document.documentElement, rf=el.requestFullscreen||el.webkitRequestFullscreen; if(rf&&!document.fullscreenElement&&!document.webkitFullscreenElement){ var pr=rf.call(el,{navigationUI:'hide'}); if(pr&&pr.catch) pr.catch(function(){}); } }catch(e){} try{ if(screen.orientation&&screen.orientation.lock) screen.orientation.lock('landscape').catch(function(){}); }catch(e){} }
function lobi(){ var ov=document.createElement('div'); ov.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(8,6,14,.86);display:flex;align-items:center;justify-content:center;font-family:'+FAM;
  ov.innerHTML='<div style="background:#14202e;border:3px solid #35e0ff;box-shadow:0 0 0 3px #062030,0 8px 0 3px #0a4a6a;padding:16px 18px 14px;width:min(88vw,360px);color:#e8fbff;text-align:center">'+
   '<div style="font-size:20px;color:#35e0ff;margin-bottom:4px">🌐 Online</div><div id="lbAlt" style="font-size:13px;opacity:.85;margin-bottom:12px">Arkadaşlarınla aynı şehirde (en fazla 4 kişi)</div>'+
   '<div id="lbAna"><button id="lbKur" style="width:100%;font:inherit;font-size:17px;padding:11px;border:0;background:#35e0ff;color:#0a2838;margin-bottom:8px">Oda kur</button>'+
   '<div style="display:flex;gap:8px"><input id="lbKod" maxlength="4" autocomplete="off" placeholder="KOD" style="flex:1;min-width:0;font:20px system-ui,sans-serif;letter-spacing:4px;text-transform:uppercase;padding:9px;border:2px solid #35e0ff;background:#e8fbff;color:#0a2838;text-align:center"><button id="lbKat" style="flex:1;font:inherit;font-size:16px;border:0;background:#ffd23f;color:#3b1d00">Koda katıl</button></div></div>'+
   '<div id="lbMsj" style="min-height:18px;font-size:13px;color:#ff9a9a;margin-top:10px"></div><button id="lbIpt" style="font:inherit;font-size:14px;padding:8px 16px;border:0;background:#3a3150;color:#fff;margin-top:4px">Vazgeç</button></div>';
  document.body.appendChild(ov); dur(ov); var msj=ov.querySelector('#lbMsj'), kod=ov.querySelector('#lbKod');
  function bekle(s){ msj.style.color='#bff4ff'; msj.textContent=s; ov.querySelector('#lbKur').disabled=true; ov.querySelector('#lbKat').disabled=true; }
  function hata(s){ msj.style.color='#ff9a9a'; msj.textContent=s; ov.querySelector('#lbKur').disabled=false; ov.querySelector('#lbKat').disabled=false; }
  function gir(){ try{ document.body.removeChild(ov); }catch(e){} G.onlineMod=true; var b=document.getElementById('startBtn'); if(G.started){ hudGuncelle(); return; } if(b) b.click(); setTimeout(function(){ hudGuncelle(); t('🌐 Oda '+ON.kod+' · kodu arkadaşlarına söyle! Üstteki çipe dokun: menü.',4); },900); }
  ov.querySelector('#lbKur').onclick=function(){ hazirla(); var k=yeniKod(); bekle('Oda kuruluyor…'); baglan(k,function(err){ if(err) return hata(err); if(Object.keys(ON.R).length){ kapat(true); ov.querySelector('#lbKur').onclick(); return; } gir(); }); };
  ov.querySelector('#lbKat').onclick=function(){ hazirla(); var k=String(kod.value||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(k.length!==4) return hata('4 haneli oda kodunu yaz.'); bekle('Odaya bağlanıyor…'); baglan(k,function(err){ if(err) return hata(err); if(!Object.keys(ON.R).length){ kapat(true); return hata('Bu kodla açık oda yok. Kodu kontrol et.'); } gir(); }); };
  kod.addEventListener('keydown',function(e){ if(e.key==='Enter') ov.querySelector('#lbKat').onclick(); });
  ov.querySelector('#lbIpt').onclick=function(){ if(ON.durum!=='acik') kapat(true); try{ document.body.removeChild(ov); }catch(e){} }; }
G.onlineLobi=lobi;
(function(){ var sb=document.getElementById('startBtn'); if(!sb) return; var d=document.createElement('div'); d.innerHTML='<button class="big" id="onlineBtn" style="background:#35e0ff;color:#0a2838">🌐 ONLİNE</button>'; sb.parentNode.parentNode.insertBefore(d,sb.parentNode.nextSibling);
  d.querySelector('#onlineBtn').addEventListener('click',function(e){ e.preventDefault(); if(G.plAd&&!plAd()&&!navigator.webdriver&&G.isimDegistir){ G.isimDegistir(); var iv=setInterval(function(){ if(plAd()){ clearInterval(iv); lobi(); } },300); return; } lobi(); }); })();
G.ONdbg={baglan:baglan,kapat:kapat,R:function(){ return ON.R; },menu:menu,lobi:lobi};
})();
