// ux2.js — bağlama duyarlı arayüz düzeni: iç mekânda dış dünya ipuçları gösterilmez (çıkınca gösterilir),
// Cıvıl bildirim hapı iç mekânda sahneyi (dans pisti vb.) örtmez; çıkınca son bildirim gösterilir.
(function(){ var G=window;
G.isInside=function(){ try{ return !!((G.KRdbg&&KRdbg.HOME&&KRdbg.HOME())||(G.__interiors&&__interiors.INT)); }catch(e){ return false; } };
// dış dünyaya özgü ipuçları (araç, durak, GPS, sürüş, polis kaçışı...)
var OUT=/Araca yakla|"Bin"|Bin tuşu|taksi durağı|Sarı daire|direksiyon|GPS|haritada|yola çık|araçtan in|park et|korna/i;
var later=[];
var t0=G.toast;
G.toast=function(t,d){ if(G.isInside()&&OUT.test(String(t))){ if(later.length<4&&later.indexOf(t)<0) later.push(t); return; } return t0.apply(this,arguments); };
// iç mekânda (yatay) üst orta düğme grubu duvar tabelasını örtmesin: durum kartının altına, sola hizalı satır
var cb0=G.civBtnRect; if(cb0){ G.civBtnRect=function(){ if(G.__interiors&&__interiors.INT){ if(G.isPortraitUI&&isPortraitUI()) return {x:insL+8+146,y:60,w:88,h:28}; var ms=G.mmSize?mmSize():120; return {x:insL+ms+16+146,y:58,w:88,h:28}; } return cb0(); }; }
var wasIn=false, held=false;
G.onBoot.push(function(){ var r0=G.render; G.render=function(){
  var ins=G.isInside();
  if(ins){
    if(typeof toastT!=='undefined'&&toastT>0&&OUT.test(String(toastTxt))){ if(later.indexOf(toastTxt)<0) later.push(toastTxt); toastT=0; }
    if(typeof toastQ!=='undefined') for(var i=toastQ.length-1;i>=0;i--) if(OUT.test(String(toastQ[i][0]))){ var tt=toastQ[i][0]; toastQ.splice(i,1); if(later.indexOf(tt)<0) later.push(tt); }
    if(typeof civilNoteT!=='undefined'&&civilNoteT>0){ held=true; civilNoteT=0; }
  } else if(wasIn){ var q=later.splice(0); for(var j=0;j<q.length;j++) t0(q[j],3); if(held&&typeof civilNote!=='undefined'&&civilNote){ civilNoteT=3; } held=false; }
  wasIn=ins; return r0.apply(this,arguments); }; });
})();
/* oyun görevi paneli (taksi/simit/kurye): üstteki düğme sırasının altına, hikâye hedef çubuğunun yerine */
window.missionPanelY=function(){ if(!(window.PX&&PX.isOn)) return 8; return isPortraitUI()?MMY()+mmSize()+92+(window.war?30:0):(window.war?74:44); };
/* üst yığının alt kenarı (görev paneli / hikâye hedef çubuğu + ilerleme çubukları) — tepe adı bandı bunun altına iner */
window.topStackBottom=function(){ if(!(window.PX&&PX.isOn)) return 0; var y0=missionPanelY(); if(window.mission) return y0+52+(window.pressureBar&&pressureBar()?22:0); var A=window.curM?curM():null; if(A) return y0+24+(A.bar?20:0)+(A.bar2?20:0)+6; if(window.storyGiver&&storyGiver()) return y0+24; return 0; };

