// sade.js — mobil "sade arayüz": ekrana düşen bildirim/afiş kalabalığını azaltır, mini haritaya dokununca büyük harita açılır.
// Ayarlar → "Sade arayüz" ile kapatılabilir (dokunmatikte varsayılan açık, masaüstünde kapalı).
(function(){ var G=window;
G.hudQuiet=function(){ var s=G.settings||{}; if(s.sadeArayuz===false) return false; if(s.sadeArayuz===true) return true; return !!G.isTouch; };
// 1) Ortam bildirimleri ekrana düşmesin (zaten Haber7 / telefona gidiyorlar): trafik, kaza, ipucu, takvim süsleri
var AMB=/^(🚦|🚧|📱 Telefonun|📰|🌧|☔|🌫|🎄|🎆|🌙 |🏮|🇹🇷 |Sabah trafiği|Akşam trafiği)/;
G.NOTIF_LOG=G.NOTIF_LOG||[]; var _lastLog='';
function logN(t,q){ t=String(t||''); if(!t||t===_lastLog) return; _lastLog=t; G.NOTIF_LOG.unshift({t:t,at:G.clockStr?clockStr():'',q:!!q}); if(G.NOTIF_LOG.length>80) G.NOTIF_LOG.length=80; G.__notifNew=(G.__notifNew||0)+(q?1:0); }
var _t=G.toast; G.toast=function(t,d){ var q=G.hudQuiet()&&AMB.test(String(t||'')); logN(t,q); if(q){ G.__quietN=(G.__quietN||0)+1; return; } return _t.apply(this,arguments); };
// 2) Tepe/semt afişi: mobilde büyük afiş yok (semt adı durum kartında zaten yazıyor)
G.onBoot.push(function(){ if(G.hudQuiet()) G.__noBanner=true; });
// 3) İtibar satırı yalnızca değişince (5 sn) — durum kartı küçülür
G.repRecent=function(){ var r=0; try{ r=Math.floor(G.repGet?repGet(districtAt(pl.x,pl.y)):0); }catch(e){} var now=G.time||0; if(G.__repV===undefined){ G.__repV=r; G.__repT=-99; } if(r!==G.__repV){ G.__repV=r; G.__repT=now; } return now-G.__repT<5; };
// 4) Mini haritaya dokun → büyük harita (telefon Harita uygulaması)
G.onBoot.push(function(){ if(!G.uiTaps) return; uiTaps.unshift(function(x,y){ if(!G.started||G.menuUI||G.__inInterior||(G.__interiors&&__interiors.INT)) return false; if(!G.mmSize||!G.MMY) return false; var ms=mmSize(), x0=10+(G.insL||0), y0=MMY();
    if(x>=x0-4&&x<=x0+ms+4&&y>=y0-4&&y<=y0+ms+4){ if(G.PHX&&PHX.open){ PHX.open('harita'); if(G.sfx) try{ sfx('tick'); }catch(e){} return true; } } return false; }); });
// 5) Ayarlar'a anahtar
G.onBoot.push(function(){ var _sm=G.settingsMenu; if(typeof _sm!=='function') return; G.settingsMenu=function(){ _sm.apply(this,arguments); var M=G.menuUI; if(M&&M.title==='Ayarlar'&&!M.items.some(function(i){ return i.__sade; })){ var on=G.hudQuiet();
    M.items.splice(1,0,{__sade:1,t:'Sade arayüz: '+(on?'Açık':'Kapalı'),d:'Mobilde trafik/ipucu bildirimleri ve büyük semt afişleri gizlenir',fn:function(){ settings.sadeArayuz=!on; G.__noBanner=!on; if(G.saveSettings) saveSettings(); G.settingsMenu(); }}); } }; });
})();
