// Önyükleme: tüm dosyalar yüklendikten sonra çalışır
window.__ys={pl:pl,vehicles:function(){return vehicles;},peds:function(){return peds;},crime:crime,get heat(){return heat;},set heat(v){heat=v;},get money(){return money;},set money(v){money=v;},get mission(){return mission;},stands:standList,start:function(){startGame();},cam:cam,update:function(d){update(d);},render:function(){render();},HOSPXY:HOSPXY,tiles:tiles,get started(){return started;},G:window};
if(window.onBoot) for(var _bi=0;_bi<window.onBoot.length;_bi++){ try{ window.onBoot[_bi](); }catch(e){ if(window.ysErr) ysErr(e,'boot'); } } // biri patlarsa diğerleri yine kurulur (iOS siyah ekran)
resize(); requestAnimationFrame(frame);
setTimeout(function(){ try{ if(window.PX&&PX.prewarm) PX.prewarm(); }catch(e){ if(window.ysErr) ysErr(e,'prewarm'); } },250);

