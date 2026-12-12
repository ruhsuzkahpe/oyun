// esya.js — el çizimi sokak eşyaları, ağaçlar, lambalar (gorsel/esya_1/2.png). PX.esya(ad) → {c,c2,e,e2,ox,oy,ox2,oy2}
// Ağaç: mevsime göre (bahar pembe, yaz yeşil, güz turuncu, kış karlı/çıplak), servi, lamba (gece yanar), bank, çöp, durak, büfe, çeşme...
(function(){ var G=window, PX=G.PX; if(!PX) return;
var M=null, I1=null, I2=null, E1=null, E2=null, ok=false, C={};
function img(s){ return new Promise(function(r){ var i=new Image(); i.onload=function(){ r(i); }; i.onerror=function(){ r(null); }; i.src=s; }); }
fetch('gorsel/esya.json').then(function(r){ return r.json(); }).then(function(m){ M=m; return Promise.all(['esya_1.png','esya_2.png','esya_1_e.png','esya_2_e.png'].map(function(f){ return img('gorsel/'+f); })); })
  .then(function(a){ I1=a[0]; I2=a[1]; E1=a[2]; E2=a[3]; ok=!!(M&&I1&&I2); }).catch(function(){});
function cut(I,r){ var c=document.createElement('canvas'); c.width=r[2]; c.height=r[3]; c.getContext('2d').drawImage(I,r[0],r[1],r[2],r[3],0,0,r[2],r[3]); return c; }
PX.esya=function(n){ if(!ok) return null; var s=C[n]; if(s!==undefined) return s; var m=M[n]; if(!m){ C[n]=null; return null; } var a=m['1'], b=m['2'];
  s={c:cut(I1,a),c2:cut(I2,b),ox:a[4],oy:a[5],ox2:b[4],oy2:b[5],e:null,e2:null}; if(m.e&&E1&&E2){ s.e=cut(E1,a); s.e2=cut(E2,b); } C[n]=s; return s; };
PX.esyaOk=function(){ return ok; };
function h(x,y){ var n=Math.sin(x*12.9898+y*78.233)*43758.5453; return n-Math.floor(n); }
/* ağaç türü: eski kodla aynı karma (cam/servi/yaprak), mevsime göre el çizimi */
PX.agacAd=function(t){ if(t.palm||t.kind==='palm') return 'servi'; var se=PX.season?PX.season():'yaz', hh=h(Math.floor(t.x),Math.floor(t.y)), snow=PX.snowK>0.3, k=hh<0.3?'cam':hh<0.42?'servi':'yaprak';
  if(k==='servi') return 'servi'; if(k==='cam') return snow?'agac_karli':'agac_yesil';
  var alt=h(t.y,t.x)<0.5; if(snow||se==='kis') return alt?'agac_karli':'mev_kis'; if(se==='bahar') return alt?'agac_pembe':'mev_bahar'; if(se==='guz') return alt?'agac_sari':'mev_guz'; return alt?'agac_yesil':'mev_yaz'; };
var PMAP={bank:['bank_demir','bank_beton'],cop:['cop_kova','konteyner_yesil','cop_kova'],durak:['durak'],gazete:['gazete_bufe'],cesme:['cesme','su_sebil'],bufe:['bufe'],koni:['koni'],bariyer:['bariyer_sari','su_bariyer'],
  saksi:['saksi','saksi_agac'],cicek:['cicek'],bolar:['bolar_sari','bolar_tas'],elektrik:['direk'],izgara:['izgara','rogar'],reklam:['reklam','bilgi'],posta:['telefon'],otomat:['telefon'],kasa:['konteyner_mavi'],kulube:['gazete_bufe'],yangin:['hidrant'],babalik:['bolar_tas','bolar_sari'],cayocak:['cay_ocagi'],scooter:['bisiklet_park']};
PX.esyaProp=function(k,x,y){ var L=PMAP[k]; if(!L) return null; return L[Math.floor(h(x,y)*L.length)%L.length]; };
})();
