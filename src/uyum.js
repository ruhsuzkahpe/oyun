// uyum.js — dosyalar arası küçük yapıştırıcı (deployer). main.js'ten hemen önce yüklenir.
// Evde (karakter.js HOME) ya da mekân içindeyken (interiors INT) hikâye hedef oku dünya koordinatına göre ekran kenarında çıkmasın.
(function(){
window.onBoot.push(function(){
  var _ds=window.drawStoryHUD; if(typeof _ds!=='function') return;
  function inside(){ try{ return !!((window.KRdbg&&KRdbg.HOME&&KRdbg.HOME())||(window.__interiors&&__interiors.INT)); }catch(e){ return false; } }
  window.drawStoryHUD=function(){ if(!inside()||typeof window.w2s!=='function') return _ds.apply(this,arguments);
    var o=window.w2s; window.w2s=function(){ return [W/2,H/2]; }; try{ return _ds.apply(this,arguments); } finally{ window.w2s=o; } };
});
})();

