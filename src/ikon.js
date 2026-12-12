// ikon.js — el çizimi ikonlar (gorsel/ikon_2.png): balıklar/deniz ürünleri, silahlar, araba modifiye parçaları.
// G.ikonCiz(ctx,ad,merkezX,merkezY,genişlik[,saydamlık]) → çizdiyse true
(function(){ var G=window; var M=null, I=null, ok=false;
fetch('gorsel/ikon.json').then(function(r){ return r.json(); }).then(function(m){ M=m; var i=new Image(); i.onload=function(){ I=i; ok=true; }; i.src='gorsel/ikon_2.png'; }).catch(function(){});
G.ikonCiz=function(c,n,x,y,w,al){ if(!ok||!M[n]) return false; var r=M[n]['2'], h=w*r[3]/r[2]; c.save(); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; if(al!=null) c.globalAlpha*=al; c.drawImage(I,r[0],r[1],r[2],r[3],Math.round(x-w/2),Math.round(y-h/2),Math.round(w),Math.round(h)); c.restore(); return true; };
G.ikonOk=function(){ return ok; };
G.BALIK_IKON={'İstavrit':'b_istavrit','Hamsi':'b_hamsi','İstavrit sürüsü':'b_sepet','Çipura':'b_cipura','Levrek':'b_levrek','Palamut':'b_palamut','Lüfer':'b_lufer','ALTIN LÜFER':'b_lufer','Barbun':'b_barbun','Kalamar':'b_kalamar','Karides':'b_karides','Midye':'b_midye','Yengeç':'b_yengec'};
/* silah ikonları: tabanca, sopa, bıçak */
if(G.onBoot) onBoot.push(function(){ var old=G.drawWepIcon; if(!old) return; var MAP={tabanca:'s_tabanca',sopa:'s_sopa',bicak:'s_bicak'};
  G.drawWepIcon=function(k,x,y,s,col){ var n=MAP[k]; if(n&&ok){ var a=(typeof col==='string'&&col.indexOf('rgba')===0)?0.35:1; if(ikonCiz(ctx,n,x,y,32*s,a)) return; } return old.apply(this,arguments); }; });
})();
