// ===== Kayıt, ilerleme (seviye/yetenek), ayarlar =====
'use strict';
var SAVE_KEY='yeditepe_save_v2', SET_KEY='yeditepe_settings_v1';
var prog={xp:0,lvl:1,pts:0,surus:0,nisan:0,dayanik:0};
var settings={ses:true,ctl:1,kalite:'oto'};
var skillAim=0;
function xpNeed(l){ return 120+l*80; }
function gainXP(n){ n=Math.round(n); prog.xp+=n; floatText(pl.x,pl.y-30,'+'+n+' XP','#9fd8ff'); while(prog.xp>=xpNeed(prog.lvl)){ prog.xp-=xpNeed(prog.lvl); prog.lvl++; prog.pts++; toast('SEVİYE '+prog.lvl+'! Yetenek puanı kazandın (≡ menü → Yetenekler)',3.5); sfx('ok'); pl.hp=min(maxHP(),pl.hp+30); } }
function maxHP(){ return 100+prog.dayanik*15; }
eventListeners.push(function(kind,x,y,sev,byPlayer,victim){ if(byPlayer&&victim&&victim.thief) gainXP(25); if(byPlayer&&victim&&victim.gang&&kind==='kill') gainXP(12); });
// görev/olay xp: mevcut ödül çağrıları üzerinden
var _addMoneyXP=0; updHooks.push(function(dt){
  skillAim=prog.nisan;
  gripMul*=1+prog.surus*0.05;
  if(pl.veh&&pl.veh.driver==='player'&&prog.surus>0&&!pl.veh._sk){ pl.veh._sk=1; pl.veh.P=Object.assign({},pl.veh.P,{maxv:pl.veh.P.maxv*(1+prog.surus*0.04),acc:pl.veh.P.acc*(1+prog.surus*0.05)}); }
  if(!pl.dead&&pl.hp<maxHP()&&prog.dayanik>0) pl.hp=min(maxHP(),pl.hp+dt*0.4*prog.dayanik);
});
// koşu hızı bonusu (dayanıklılık): oyuncu hareketine ek itme
updHooks.push(function(dt){ if(pl.veh||pl.dead||!prog.dayanik) return; var m=pl._moving; if(!m) return; var k=prog.dayanik*0.06; var nx=pl.x+cos(pl.a)*125*(ctlRunning?1.7:1)*k*dt, ny=pl.y+sin(pl.a)*125*(ctlRunning?1.7:1)*k*dt; if(freeR(nx,ny)){ pl.x=nx; pl.y=ny; } });
// ---------- kayıt ----------
function saveGame(){ try{
  var d={v:2,t:Date.now(),money:money,story:window.story?{stage:window.story.stage,done:window.story.done}:null,rep:rep,fame:fame,look:plLook,owned:owned,turf:turf,gangRel:gangRel,gu:gangsUnlocked,clock:clockMin,day:dayCount,
    weps:pl.weps,ammoW:pl.ammoW,armor:pl.armor,wep:pl.wep,prog:prog,pos:pl.veh?null:{x:pl.x,y:pl.y}};
  var js=JSON.stringify(d); try{ var prev=localStorage.getItem(SAVE_KEY); if(prev&&prev.length>20){ JSON.parse(prev); localStorage.setItem(SAVE_KEY+'_yedek',prev); } }catch(_){} localStorage.setItem(SAVE_KEY,js); return true; }catch(e){ return false; } }
function hasSave(){ try{ return !!localStorage.getItem(SAVE_KEY); }catch(e){ return false; } }
function loadGame(){ try{ var s=localStorage.getItem(SAVE_KEY), d=null; try{ d=s?JSON.parse(s):null; if(d&&typeof d!=='object') d=null; }catch(pe){ d=null; } if(!d){ try{ var b=localStorage.getItem(SAVE_KEY+'_yedek'); d=b?JSON.parse(b):null; if(d&&window.toast) setTimeout(function(){ toast('Kayıt bozuktu, son sağlam yedekten devam ediliyor.',4); },1500); }catch(be){ d=null; } } if(!d) return false; d.v=d.v||1; if(d.v<2){ d.prog=d.prog||{}; d.v=2; }
  money=d.money||0; if(window.story&&d.story){ window.story.stage=d.story.stage||0; window.story.done=!!d.story.done; } for(var k in d.rep) rep[k]=d.rep[k]; fame=d.fame||0; if(d.look) for(k in d.look) plLook[k]=d.look[k];
  if(d.owned){ owned.garage=d.owned.garage||[]; owned.props=d.owned.props||{}; } if(d.turf) for(k in d.turf) turf[k]=d.turf[k]; if(d.gangRel) for(k in d.gangRel) gangRel[k]=d.gangRel[k]; gangsUnlocked=!!d.gu;
  if(d.clock!==undefined) clockMin=d.clock; if(d.day) dayCount=d.day; if(d.weps) pl.weps=d.weps; if(d.ammoW) pl.ammoW=d.ammoW; pl.armor=d.armor||0; pl.wep=d.wep&&pl.weps[d.wep]?d.wep:'yumruk'; syncAmmo();
  if(d.prog) for(k in d.prog) prog[k]=d.prog[k];
  if(d.pos&&!tsolid(floor(d.pos.x/T),floor(d.pos.y/T))){ pl.x=d.pos.x; pl.y=d.pos.y; cam.x=pl.x; cam.y=pl.y; }
  if(window.story&&window.story.done&&window.SC&&SC.bulent) SC.bulent.gone=true;
  return true; }catch(e){ console.warn('load fail',e); return false; } }
function afterNewWorld(){ if(window.__newGame){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} return; } if(loadGame()) toast('Kayıt yüklendi. Hoş geldin geri!',3); }
var _saveT=30; updHooks.push(function(dt){ _saveT-=dt; if(_saveT<=0){ _saveT=30; saveGame(); } });
window.addEventListener('pagehide',function(){ if(started) saveGame(); });
document.addEventListener('visibilitychange',function(){ if(document.hidden&&started) saveGame(); });
// ---------- ayarlar ----------
function loadSettings(){ try{ var s=JSON.parse(localStorage.getItem(SET_KEY)||'null'); if(s) for(var k in s) settings[k]=s[k]; }catch(e){} if(settings.gorunum==='ust') settings.gorunum='piksel'; if(!settings.fpsV3){ settings.fpsV3=1; settings.fpsCap=null; settings.gpu=false; } if(!settings.gpuV4){ settings.gpuV4=1; if(settings.gpu===false) settings.gpu=null; } /* bir kez: ekran kartı otomatiğe (telefonda açık) */ /* bir kez: kare hızı otomatiğe, ekran kartı kapalıya */ /* üstten görünüm kaldırıldı: oyun her zaman 2.5D */ applySettings(); }
function saveSettings(){ try{ localStorage.setItem(SET_KEY,JSON.stringify(settings)); }catch(e){} }
function applySettings(){ window.muted=!settings.ses; window.ctlScale=settings.ctl; if(settings.kalite==='dusuk'){ rsMax=1; rsCur=1; } else if(settings.kalite==='yuksek'){ rsMax=min(window.devicePixelRatio||1,2); rsCur=rsMax; } else { rsMax=min(window.devicePixelRatio||1,1.5); rsCur=min(rsCur,rsMax); } if(started) resize(); else layoutButtons&&0; if(window.radioApplyMute) radioApplyMute(); }
window.onBoot.push(loadSettings);
/* sade ayarlar: sık kullanılanlar üstte; ince ayarlar 'Gelişmiş', ilerleme ekranları 'Oyun' alt menüsünde (hiçbir ayar kaldırılmadı) */
function settingsMenu(){ var it=[
  {t:'Ses: '+(settings.ses?'Açık':'Kapalı'),fn:function(){ settings.ses=!settings.ses; applySettings(); saveSettings(); }},
  {t:'Sürüş: '+((window.DRV_NAMES||{})[settings.surusMod||'direksiyon']||settings.surusMod),d:'Dokunmatik sürüş: direksiyon / kolay / klasik / eğim',fn:function(){ if(window.cycleDrvMode) cycleDrvMode(); else { settings.surusMod=settings.surusMod==='klasik'?'kolay':'klasik'; saveSettings(); } }},
  {t:'Kontrol boyutu: '+({0.85:'Küçük',1:'Normal',1.2:'Büyük'}[settings.ctl]||'Normal'),fn:function(){ settings.ctl=settings.ctl===1?1.2:settings.ctl===1.2?0.85:1; applySettings(); saveSettings(); }},
  {t:'İsmin: '+((window.plAd&&plAd())||'—'),d:'Mahallede sana bu isimle seslenirler',closeAfter:true,fn:function(){ if(window.isimDegistir) isimDegistir(); }},
  {t:'🎮 Oyun ›',d:'Görevler listesi, yetenekler, başarımlar, kayıt',closeAfter:true,fn:function(){ setTimeout(settingsOyun,0); }},
  {t:'⚙️ Gelişmiş ›',d:'Grafik, kare hızı, saat, titreşim, ayak sesi, argo...',closeAfter:true,fn:function(){ setTimeout(settingsAdv,0); }}];
  if(window.radioMenuItem) it.splice(1,0,radioMenuItem()); if(window.muzikMenuItem) it.splice(2,0,muzikMenuItem());
  openMenu({title:'Ayarlar',sub:'Yeditepe Sokakları',items:it,col:'#9fd8ff',rebuild:settingsMenu}); }
function settingsOyun(){ var it=[
  {t:'‹ Geri',closeAfter:true,fn:function(){ setTimeout(settingsMenu,0); }},
  {t:'Muhtar\'ın Listesi',d:'Bugünün 3 küçük işi',closeAfter:true,fn:function(){ if(window.muhtarMenu) setTimeout(muhtarMenu,0); }},
  {t:'Yetenekler',d:'Seviye '+prog.lvl+' · '+prog.pts+' puan · XP '+prog.xp+'/'+xpNeed(prog.lvl),closeAfter:true,fn:function(){ setTimeout(skillMenu,0); }},
  {t:'Başarımlar',d:'Gizli olanlar dahil',closeAfter:true,fn:function(){ if(window.achMenu) setTimeout(achMenu,0); }},
  {t:'Durum',d:(window.story&&window.MISSIONS?'Hikaye '+story.stage+'/'+MISSIONS.length+' · ':'')+'Mülk '+Object.keys(owned.props).length+' · Bölge '+Object.keys(turf).filter(function(k){return turf[k]==='crew';}).length,dis:true},
  {t:'Oyunu kaydet',fn:function(){ m_flash(saveGame()?'Kaydedildi!':'Kaydedilemedi'); }}];
  openMenu({title:'Oyun',sub:'İlerleme ve kayıt',items:it,col:'#9fd8ff',rebuild:settingsOyun}); }
function settingsAdv(){ var it=[
  {t:'‹ Geri',closeAfter:true,fn:function(){ setTimeout(settingsMenu,0); }},
  {t:'Grafik: '+({oto:'Otomatik',dusuk:'Düşük (hızlı)',yuksek:'Yüksek'}[settings.kalite]),d:'Düşük: eski telefonlar için',fn:function(){ settings.kalite=settings.kalite==='oto'?'dusuk':settings.kalite==='dusuk'?'yuksek':'oto'; applySettings(); saveSettings(); }},
  {t:'Kare hızı: '+(settings.fpsCap===30?'30 FPS (pil dostu)':settings.fpsCap===60?'60 FPS':'Otomatik ('+(capFps()===30?'şu an 30':'şu an 60')+')'),d:'Otomatik: telefon rahatsa 60, zorlanırsa 30 FPS',fn:function(){ settings.fpsCap=settings.fpsCap===undefined||settings.fpsCap===null?60:settings.fpsCap===60?30:null; saveSettings(); }},
  {t:'Ekran kartı: '+(settings.gpu===false?'Kapalı':(settings.gpu===true||window.isTouch?'Açık (otomatik)':'Kapalı (otomatik)')),d:(window.GL2D&&GL2D.failed&&GL2D.failed()?'Bu cihazda ekran kartı çalışmadı, normal çizim kullanılıyor':'Telefonda otomatik açılır; sorun olursa kapat'),fn:function(){ var onNow=settings.gpu===true||(settings.gpu!==false&&window.isTouch); settings.gpu=onNow?false:(window.isTouch?null:true); saveSettings(); if(window.PX) PX.kBoost=0; }},
  {t:'Görünüm: '+(settings.gorunum==='iso'?'İzometrik (sade)':'Piksel izometrik'),d:'Oyun her zaman 2.5D. Piksel sanat (önerilen) ↔ sade izometrik',fn:function(){ var g=settings.gorunum; settings.gorunum=(g==='iso')?'piksel':'iso'; window.isoAutoOff=false; if(window.PX){ PX.broken=false; } window.ISO=window.isoOn?isoOn():true; saveSettings(); }},
  {t:'Saat: '+(realClockOn()?'Gerçek İstanbul saati':'Hızlı oyun saati'),d:'Gerçek: gündüz/gece ve ezan gerçek saate uyar. Hızlı: 1 sn = 1 oyun dakikası',fn:function(){ settings.gercekSaat=!realClockOn(); saveSettings(); }},
  {t:'Titreşim: '+(settings.titresim===false?'Kapalı':'Açık'),d:'Vuruş/çarpma titreşimi (Android)',fn:function(){ settings.titresim=settings.titresim===false; saveSettings(); }},
  {t:'Netlik (HD katman): '+(settings.hdKatman===false?'Kapalı':'Açık'),d:'Karakter ve araçlar 2 kat net çizilir. Telefon zorlanırsa kapat',fn:function(){ settings.hdKatman=settings.hdKatman===false?true:false; saveSettings(); }},
  {t:'Bina/zemin çizimi: '+(settings.eskiBina?'Eski (sade)':'Yeni (el çizimi)'),d:'Yeni el çizimi bina ve zemin ya da eskiler',fn:function(){ settings.eskiBina=!settings.eskiBina; settings.eskiZemin=settings.eskiBina; saveSettings(); if(PX.clearChunks) PX.clearChunks(); }},
  {t:'Araç çizimi: '+(settings.eskiArac?'Eski (sade)':'Yeni (HD)'),d:'Yeni el çizimi araçlar ya da eski sade araçlar',fn:function(){ settings.eskiArac=!settings.eskiArac; saveSettings(); }},
  {t:'Karakter çizimi: '+(settings.eskiKarakter?'Eski (sade)':'Yeni (HD)'),d:'Yeni el çizimi karakterler ya da eski sade karakterler',fn:function(){ settings.eskiKarakter=!settings.eskiKarakter; saveSettings(); }},
  {t:'Ayak sesi: '+(settings.adimSesi===true?'Açık':'Kapalı'),d:'Yürürken ve koşarken adım sesi',fn:function(){ settings.adimSesi=settings.adimSesi===true?false:true; saveSettings(); }},
  {t:'Argo laflar: '+(settings.argo===false?'Kapalı':'Açık'),d:'Sokakta esprili, yer yer argolu konuşmalar (çocuklar ve imam argo konuşmaz)',fn:function(){ settings.argo=settings.argo===false?true:false; saveSettings(); }},
  {t:'Performans göstergesi: '+(settings.perfHUD?'Açık':'Kapalı'),d:'FPS ve kare süresi (ms) üstte küçük yazıyla görünür; kasma olursa ekran görüntüsü at',fn:function(){ settings.perfHUD=!settings.perfHUD; saveSettings(); }},
  {t:'Yeni oyun (kaydı sil)',d:'Dikkat: ilerleme silinir',fn:function(){ if(menuUI&&menuUI._confirm){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} location.reload(); } else { menuUI._confirm=true; m_flash('Emin misin? Tekrar dokun.'); return false; } }}];
  openMenu({title:'Gelişmiş ayarlar',sub:'Çoğu oyuncunun dokunmasına gerek yok',items:it,col:'#9fd8ff',rebuild:settingsAdv}); }
function skillMenu(){ var S=[['surus','Sürüş','Daha iyi yol tutuşu ve hız'],['nisan','Nişan','Daha geniş otomatik nişan, daha az sekme'],['dayanik','Dayanıklılık','+15 can, can yenilenmesi, hızlı koşu']];
  openMenu({title:'Yetenekler',sub:'Seviye '+prog.lvl+' · Harcanabilir puan: '+prog.pts,col:'#9fd8ff',rebuild:skillMenu,items:S.map(function(s){ return {t:s[1]+' '+'●'.repeat(prog[s[0]])+'○'.repeat(5-prog[s[0]]),d:s[2],dis:prog.pts<=0||prog[s[0]]>=5,ptxt:prog[s[0]]>=5?'Tam':(prog.pts>0?'+1':''),fn:function(){ prog.pts--; prog[s[0]]++; if(s[0]==='surus'&&pl.veh) pl.veh._sk=0; } }; })}); }
function setBtnRect(){ var r=civBtnRect(); return {x:r.x-40,y:r.y,w:32,h:28}; }
uiTaps.splice(1,0,function(x,y){ if(!started||menuUI||civilOpen||window.dlg) return false; if(inRect(x,y,setBtnRect())){ settingsMenu(); return true; } return false; });
window.addEventListener('keydown',function(e){ if(started&&!menuUI&&!window.dlg&&(e.key==='Escape'||e.key==='p')) settingsMenu(); });
hudHooks.push(function(){ if(!started||civilOpen||window.menuUI||window.dlg) return; var r=setBtnRect(); ctx.fillStyle='rgba(18,24,38,.72)'; rr(ctx,r.x,r.y,r.w,r.h,10); ctx.fill(); ctx.fillStyle='#fff'; for(var i=0;i<3;i++) ctx.fillRect(r.x+9,r.y+8+i*5.5,14,2.4); if(prog.pts>0){ ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.arc(r.x+r.w-2,r.y+3,5,0,TAU); ctx.fill(); }
  // seviye çubuğu
  var mx=W-insR-14-clamp(W*0.15,90,140)-108, y=54; ctx.fillStyle='rgba(8,14,22,.6)'; rr(ctx,mx-6,y-17,72,24,8); ctx.fill(); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(mx,y,60,4); ctx.fillStyle='#9fd8ff'; ctx.fillRect(mx,y,60*prog.xp/xpNeed(prog.lvl),4); ctx.font='bold 10px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle='#cfe8ff'; ctx.fillText('Sv '+prog.lvl,mx,y-8); });
// menü: devam/yeni
window.onBoot.push(function(){ var b=document.getElementById('startBtn'); if(!b) return; if(hasSave()){ b.textContent='DEVAM ET'; var nb=document.createElement('button'); nb.className='small'; nb.id='newBtn'; nb.textContent='Yeni oyun'; nb.style.marginTop='8px'; nb.onclick=function(){ window.__newGame=true; startGame(); }; var wrap=document.createElement('div'); wrap.appendChild(nb); b.parentNode.parentNode.insertBefore(wrap,b.parentNode.nextSibling); } });

