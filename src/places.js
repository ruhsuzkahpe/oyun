// ===== Yeditepe Sokakları — mekanlar: berber, kıyafetçi, galerici, boyacı, garaj, emlak, gelir =====
'use strict';
var places=[], props=[], owned={garage:[],props:{}}, kasa=0, lastIncomeH=-1;
// ---------- genel menü arayüzü ----------
var menuUI=null;
function openMenu(m){ menuUI=m; paused=true; m.scroll=0; if(window.held){ held.attack=held.enter=held.run=false; } stick=null; }
function closeMenu(){ var m=menuUI; menuUI=null; paused=false; if(m&&m.onClose) m.onClose(); }
function menuLayout(){ var m=menuUI, w=min(W*0.7,560), rowH=40, vis=min(m.items.length,floor((H-120)/rowH)); var h=78+vis*rowH+16; return {x:W/2-w/2,y:H/2-h/2,w:w,h:h,rowH:rowH,vis:vis,close:{x:W/2+w/2-42,y:H/2-h/2+8,w:34,h:34}}; }
uiTaps.unshift(function(x,y){
  if(!menuUI) return false; var L=menuLayout(), m=menuUI;
  if(x<L.x||x>L.x+L.w||y<L.y||y>L.y+L.h||inRect(x,y,L.close)){ closeMenu(); return true; }
  var ry=y-(L.y+70); if(ry<0) return true; var idx=floor(ry/L.rowH);
  if(idx===L.vis-1&&m.items.length>L.vis&&m.scroll+L.vis<m.items.length){ m.scroll=min(m.items.length-L.vis,m.scroll+L.vis-1); return true; }
  if(idx===0&&m.scroll>0){ m.scroll=max(0,m.scroll-(L.vis-1)); return true; }
  var it=m.items[m.scroll+idx]; if(it&&!it.dis) menuPick(it); return true;
});
function menuPick(it){ var price=it.price||0; if(price>money){ m_flash('Paran yetmiyor! ('+fmtMoney(price)+')'); sfx('hit'); return; } if(price>0){ money-=price; sfx('cash'); } var r=it.fn&&it.fn(); var m=menuUI; if(r!==false&&it.closeAfter) closeMenu(); else if(m&&menuUI===m&&m.rebuild){ var sc=m.scroll; m.rebuild(); if(menuUI){ menuUI.scroll=min(sc,max(0,menuUI.items.length-1)); } } if(typeof saveGame==='function') saveGame(); }
var mFlashT=0, mFlashTxt='';
function m_flash(t){ mFlashTxt=t; mFlashT=1.6; }
window.addEventListener('keydown',function(e){ if(!menuUI) return; var k=e.key; if(k==='Escape'){ closeMenu(); return; } var n=parseInt(k,10); if(n>=1&&n<=9){ var it=menuUI.items[menuUI.scroll+n-1]; if(it&&!it.dis) menuPick(it); } if(k==='ArrowDown') menuUI.scroll=min(max(0,menuUI.items.length-5),menuUI.scroll+1); if(k==='ArrowUp') menuUI.scroll=max(0,menuUI.scroll-1); });
hudHooks.push(function(){
  if(mFlashT>0) mFlashT-=1/60;
  if(!menuUI) return; var m=menuUI, L=menuLayout();
  ctx.fillStyle='rgba(0,0,0,.55)'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(22,28,40,.97)'; rr(ctx,L.x,L.y,L.w,L.h,16); ctx.fill(); ctx.strokeStyle=m.col||'#ffcc00'; ctx.lineWidth=2.5; rr(ctx,L.x,L.y,L.w,L.h,16); ctx.stroke();
  ctx.textBaseline='middle'; ctx.textAlign='left'; ctx.fillStyle=m.col||'#ffcc00'; ctx.font='bold 20px system-ui,sans-serif'; ctx.fillText(m.title,L.x+18,L.y+24);
  ctx.fillStyle='#b8c6d6'; ctx.font='12px system-ui,sans-serif'; ctx.fillText(m.sub||'',L.x+18,L.y+48);
  ctx.fillStyle='#7CFC7C'; ctx.font='bold 14px system-ui,sans-serif'; ctx.textAlign='right'; ctx.fillText(fmtMoney(money),L.x+L.w-52,L.y+24);
  ctx.fillStyle='#fff'; ctx.font='bold 22px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('✕',L.close.x+17,L.close.y+16);
  for(var i=0;i<L.vis;i++){ var idx=m.scroll+i, it=m.items[idx]; if(!it) break; var ry=L.y+70+i*L.rowH;
    var more=(i===L.vis-1&&m.items.length>L.vis&&m.scroll+L.vis<m.items.length), less=(i===0&&m.scroll>0);
    ctx.fillStyle=i%2?'rgba(255,255,255,.04)':'rgba(255,255,255,.08)'; rr(ctx,L.x+10,ry+2,L.w-20,L.rowH-4,8); ctx.fill();
    ctx.textAlign='left'; if(more||less){ ctx.fillStyle='#9fd8ff'; ctx.font='bold 13px system-ui,sans-serif'; ctx.fillText(more?'▼ Daha fazla':'▲ Yukarı',L.x+22,ry+L.rowH/2); continue; }
    if(it.ikon&&window.ikonCiz) ikonCiz(ctx,it.ikon,L.x+32,ry+L.rowH/2,34,it.dis?0.5:1);
    if(it.sw){ ctx.fillStyle=it.sw; ctx.beginPath(); ctx.arc(L.x+30,ry+L.rowH/2,11,0,TAU); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.stroke(); }
    var tx=L.x+(it.sw||it.ikon?54:22); ctx.fillStyle=it.dis?'#6b7785':'#fff'; ctx.font='bold 14px system-ui,sans-serif'; ctx.fillText((isTouch?'':(i+1)+'. ')+it.t,tx,ry+L.rowH/2-(it.d?7:0));
    if(it.d){ ctx.fillStyle='#93a4b8'; ctx.font='11px system-ui,sans-serif'; ctx.fillText(it.d,tx,ry+L.rowH/2+9); }
    ctx.textAlign='right'; ctx.font='bold 14px system-ui,sans-serif'; ctx.fillStyle=it.dis?'#6b7785':(it.price>money?'#ff6b6b':'#7CFC7C'); ctx.fillText(it.ptxt||(it.price?fmtMoney(it.price):''),L.x+L.w-22,ry+L.rowH/2); }
  if(mFlashT>0){ ctx.fillStyle='#ff6b6b'; ctx.font='bold 14px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(mFlashTxt,W/2,L.y+L.h-8); }
});
// ---------- mekan seçimi ----------
function placeBuilding(pref,bi,bj,newName){
  var best=null,bd=1e9;
  for(var i=0;i<buildings.length;i++){ var b=buildings[i]; if(!b.name||b.kind==='fountain'||b.place||b.prop||specials[floor(b.x/T/BP)+','+floor(b.y/T/BP)]) continue;
    var d=dist(b.x/T/BP,b.y/T/BP,bi+0.5,bj+0.5); if(pref&&b.name.indexOf(pref)>=0) d-=100; if(b.name.indexOf('Apt')>=0) d+=3; if(d<bd){bd=d;best=b;} }
  if(best&&newName) best.name=newName; return best;
}
var PLACE_DEFS=[
  {k:'cay',pref:'Çay Ocağı',bi:4,bj:5,name:'Hüseyin\'in Çay Ocağı',col:'#c0392b'},
  {k:'berber',pref:'Berber',bi:5,bj:4,name:'Kırık Makas',col:'#e74c3c'},
  {k:'kiyafet',pref:null,bi:7,bj:6,name:'Moda Yeditepe',col:'#9b59b6'},
  {k:'galeri',pref:null,bi:8,bj:5,name:'Galerici Nuri',col:'#f39c12'},
  {k:'boyaci',pref:null,bi:5,bj:6,name:'Usta Boya & Tamir',col:'#16a085'},
  {k:'garaj',pref:null,bi:6,bj:6,name:'Garajın',col:'#3498db'},
  {k:'silahci',pref:null,bi:2,bj:7,name:'Avcı Malzemeleri',col:'#7f8c8d'},
  {k:'emlak',pref:null,bi:7,bj:4,name:'Tapu & Emlak Ofisi',col:'#27ae60'}
];
function initPlaces(){
  PLACE_DEFS.forEach(function(D){ var b=placeBuilding(D.pref,D.bi,D.bj,D.name); if(!b) return; b.place=D.k; var f=frontOf(b); places.push({k:D.k,b:b,x:f.x,y:f.y,name:D.name,col:D.col}); });
  // satılık dükkanlar
  var cands=buildings.filter(function(b){ return b.name&&!b.place&&b.name.indexOf('Apt')<0&&b.kind!=='fountain'&&!specials[floor(b.x/T/BP)+','+floor(b.y/T/BP)]; });
  var rng=mulberry(777); cands.sort(function(a,b){ return (a.seed||0)-(b.seed||0); });
  var used={}; for(var i=0;i<cands.length&&props.length<10;i++){ var b=cands[i], key=floor(b.x/T/BP)+','+floor(b.y/T/BP); if(used[key]) continue; used[key]=1;
    var dname=districtAt(b.x,b.y), mul={'Yeşiltepe':1.6,'Sahil Mahallesi':1.4,'Merkez Mahallesi':1.3,'Eski Çarşı':1,'Çınaraltı':1.1,'Değirmenbahçe':0.8,'Eski Liman':0.7,'Sanayi':0.75,'Yenişehir':1.8}[dname]||1;
    var price=Math.round((1500+rng()*2500)*mul/100)*100, inc=Math.round(price*0.03/5)*5; b.prop=true;
    var f=frontOf(b); props.push({id:props.length,b:b,x:f.x,y:f.y,price:price,inc:inc,name:b.name,d:dname}); }
}
window.onBoot.push(initPlaces);
function placeNear(r){ if(pl.veh) return null; for(var i=0;i<places.length;i++){ var P=places[i]; if(dist(pl.x,pl.y,P.x,P.y)<r) return P; } return null; }
// ---------- menüler ----------
var HAIRS=[['short','Kısa kesim'],['bald','Sıfır numara'],['long','Uzun saç'],['bun','Topuz'],['kasket','Kasket'],['cap','Şapka']];
var HCOLS=[['#1b1b1b','Siyah'],['#5a3a22','Kahve'],['#b08850','Kumral'],['#e8d38a','Sarı'],['#a33a1e','Kızıl'],['#d9d9d9','Kır'],['#2e86de','Mavi (cesur)']];
var SHIRTS=[['#d62828','Kırmızı tişört'],['#1d3557','Lacivert gömlek'],['#2a9d8f','Yeşil polo'],['#f4a261','Turuncu eşofman'],['#ffffff','Beyaz gömlek'],['#111111','Siyah deri ceket'],['#ffd166','Sarı yağmurluk'],['#8e44ad','Mor kazak'],['#e5989b','Pembe gömlek']];
var PANTSL=[['#2c3e50','Kot'],['#111','Siyah kumaş'],['#7f8c8d','Gri eşofman'],['#5d4037','Kahve kadife'],['#e9e3d5','Bej keten']];
function lookChanged(){ if(heat>=1){ heat=max(0,heat-1.2); toast('Kılık değiştirdin! Polis seni tanımakta zorlanıyor.',2.5); } }
function berberMenu(){ var items=[];
  HAIRS.forEach(function(h){ items.push({t:h[1],price:15,dis:plLook.style===h[0],ptxt:plLook.style===h[0]?'Mevcut':null,fn:function(){ plLook.style=h[0]; lookChanged(); m_flash(pick(['Kemal Usta: Çok yakıştı!','Kemal Usta: Ayna yalan söylemez!','Kemal Usta: Aynen böyle kalsın.'])); }}); });
  HCOLS.forEach(function(h){ items.push({t:'Boya: '+h[1],sw:h[0],price:20,fn:function(){ plLook.hair=h[0]; lookChanged(); m_flash('Kemal Usta: Renk tuttu maşallah!'); }}); });
  items.push({t:'Sinek kaydı tıraş',price:10,d:'+10 can, +itibar',fn:function(){ pl.hp=min(100,pl.hp+10); repChange(districtAt(pl.x,pl.y),1); m_flash('Kemal Usta: Kolonya da sıkalım mı? Sıktım bile.'); }});
  openMenu({title:'Kırık Makas',sub:'"Biraz alalım mı abi? Alalım."',items:items,col:'#e74c3c',rebuild:berberMenu});
}
function kiyafetMenu(){ var items=[];
  SHIRTS.forEach(function(s){ items.push({t:s[1],sw:s[0],price:35,dis:plLook.shirt===s[0],ptxt:plLook.shirt===s[0]?'Üstünde':null,fn:function(){ plLook.shirt=s[0]; lookChanged(); m_flash('Satıcı: Sana özel indirim yaptım, söyleme kimseye.'); }}); });
  PANTSL.forEach(function(s){ items.push({t:'Pantolon: '+s[1],sw:s[0],price:25,fn:function(){ plLook.pants=s[0]; lookChanged(); }}); });
  items.push({t:'Atkı',sw:'#c0392b',price:15,d:'Kışlık şıklık',fn:function(){ plLook.scarfOn=!plLook.scarfOn; }});
  openMenu({title:'Moda Yeditepe',sub:'Kıyafet değiştir — arananken polis seni zor tanır',items:items,col:'#9b59b6',rebuild:kiyafetMenu});
}
var CARS_FOR_SALE=[['motor','Motosiklet',600],['sahan','Şahan 1.6 (klasik yerli)',750],['araba','Aile arabası',900],['hatch','Bosfor Hatch 6',1800],['taksi','Emekli taksi',1100],['kamyonet','Kamyonet',1500],['suv','Cip',2600],['spor','Spor araba',4500],['super','Furia V12 (süper)',14000]];
function galeriSpot(P){ var b=P.b, bi=floor((b.x+1)/T/BP), bj=floor((b.y+1)/T/BP), r=ringOf(bi,bj);
  if(abs(P.y-r.y0)<2) return {x:P.x,y:r.y0-1.0*T,a:PI}; if(abs(P.y-r.y1)<2) return {x:P.x,y:r.y1+1.0*T,a:0}; if(abs(P.x-r.x0)<2) return {x:r.x0-1.0*T,y:P.y,a:-PI/2}; return {x:r.x1+1.0*T,y:P.y,a:PI/2}; }
function spawnOwnedCar(type,col,mods,P){ var s=galeriSpot(P); for(var i=0;i<vehicles.length;i++){ var o=vehicles[i]; if(!o.dead&&dist(o.x,o.y,s.x,s.y)<50&&o.driver!=='player'){ if(o.owned) { s.x+=cos(s.a)*60; s.y+=sin(s.a)*60; } else { vehicles.splice(i,1); i--; } } }
  if(!VT[type]) type='araba'; var v=makeVeh(type,s.x,s.y,s.a,col); v.owned=true; v.mods=mods||{}; applyMods(v); return v; }
function applyMods(v){ var m=v.mods||{}; if(m.turbo&&!v._turbo){ v._turbo=1; v.P=Object.assign({},v.P,{maxv:v.P.maxv*1.15,acc:v.P.acc*1.2}); } if(m.zirh&&!v._zirh){ v._zirh=1; v.hp*=1.6; v.P=Object.assign({},v.P,{hp:v.P.hp*1.6}); } }
function galeriMenu(P){ var items=CARS_FOR_SALE.filter(function(c){return VT[c[0]];}).map(function(c){ return {t:c[1],d:'Azami hız '+Math.round(VT[c[0]].maxv/4)+' km/s · Dayanıklılık '+VT[c[0]].hp,price:c[2],closeAfter:true,fn:function(){ var v=spawnOwnedCar(c[0],null,{},P); toast('Hayırlı olsun! '+c[1]+' kapının önünde.',3); if(window.civilPost&&c[2]>=2500) civilPost('@galerici_nuri','Bugün bir müşterimiz '+c[1].toLowerCase()+' aldı. Bereketli olsun! 🚗',{good:true}); }}; });
  openMenu({title:'Galerici Nuri',sub:'"Bu araba değil abi, bu duygu. Kilometresi? Az. Ne kadar az? Az işte."',items:items,col:'#f39c12'});
}
var PAINTS=[['#c0392b','Ateş kırmızı'],['#111','Gece siyahı'],['#ecf0f1','İnci beyaz'],['#2980b9','Boğaz mavisi'],['#27ae60','Fıstık yeşili'],['#f1c40f','Limon sarısı'],['#8e44ad','Patlıcan moru'],['#e67e22','Turuncu']];
function boyaciMenu(){ var v=nearestVehForShop(); if(!v){ toast('Aracını dükkanın önüne getir.',2.5); return; }
  var items=[{t:'Tamir et',d:'Hasar: %'+Math.round(100-100*v.hp/v.P.hp),price:v.hp<v.P.hp?60:0,dis:v.hp>=v.P.hp,ptxt:v.hp>=v.P.hp?'Sağlam':null,fn:function(){ v.hp=v.P.hp; v.dirt=0; v.sprite=null; m_flash('Usta: Kaportayı düzelttim, sigortaya söyleme.'); }},
    {t:'Yıkama',price:10,fn:function(){ v.dirt=0; m_flash('Pırıl pırıl!'); }}];
  PAINTS.forEach(function(p){ items.push({t:'Boya: '+p[1],sw:p[0],price:80,fn:function(){ v.color=p[0]; v.sprite=null; if(v===pl.veh&&heat>=1){ heat=max(0,heat-1.5); toast('Yeni renk! Polis aracını tanımıyor.',2.5); } m_flash('Usta: Kurusun diye beklemeye gerek yok, sihirli boya.'); }}); });
  items.push({t:'Turbo',d:'+%15 hız, daha seri kalkış',price:900,dis:!!(v.mods&&v.mods.turbo),ptxt:v.mods&&v.mods.turbo?'Takılı':null,fn:function(){ v.mods=v.mods||{}; v.mods.turbo=1; applyMods(v); }});
  items.push({t:'Zırh kaplama',d:'+%60 dayanıklılık',price:1400,dis:!!(v.mods&&v.mods.zirh),ptxt:v.mods&&v.mods.zirh?'Takılı':null,fn:function(){ v.mods=v.mods||{}; v.mods.zirh=1; applyMods(v); }});
  items.push({t:'Komik korna',d:'"Dıt dıt dıdıdıt" melodisi',price:50,dis:!!(v.mods&&v.mods.korna),fn:function(){ v.mods=v.mods||{}; v.mods.korna=1; }});
  openMenu({title:'Usta Boya & Tamir',sub:'Araç: '+(VTNAME[v.type]||v.type),items:items,col:'#16a085',rebuild:boyaciMenu});
}
var VTNAME=window.VTNAME||{araba:'Aile arabası',taksi:'Taksi',polis:'Polis aracı',dolmus:'Dolmuş',spor:'Spor araba',suv:'Cip',kamyonet:'Kamyonet',motor:'Motosiklet',otobus:'Otobüs',ambulans:'Ambulans',hatch:'Bosfor Hatch 6',super:'Furia V12',sahan:'Şahan 1.6'};
function nearestVehForShop(){ if(pl.veh) return pl.veh; var best=null,bd=140; for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v.dead||v.driver==='npc') continue; var d=dist(v.x,v.y,pl.x,pl.y); if(d<bd){bd=d;best=v;} } return best; }
function garajMenu(P){ var items=[]; var v=nearestVehForShop();
  if(v&&!v.dead&&owned.garage.length<4&&v.type!=='polis'&&v.type!=='ambulans') items.push({t:'Aracı garaja koy',d:(VTNAME[v.type]||v.type)+' — kaydedilir, kaybolmaz',closeAfter:true,fn:function(){ if(pl.veh===v) exitVehicle(true); owned.garage.push({type:v.type,col:v.color,mods:v.mods||{}}); var i=vehicles.indexOf(v); if(i>=0) vehicles.splice(i,1); toast('Araç garaja kondu.',2); }});
  owned.garage.forEach(function(g,idx){ items.push({t:'Çıkar: '+(VTNAME[g.type]||g.type),sw:g.col,d:(g.mods.turbo?'Turbo ':'')+(g.mods.zirh?'Zırh':''),closeAfter:true,fn:function(){ owned.garage.splice(idx,1); spawnOwnedCar(g.type,g.col,g.mods,P); toast('Aracın kapıda.',2); }}); });
  if(!items.length) items.push({t:'Garaj boş',d:'Yakındaki aracını getirip buraya koyabilirsin (4 yer)',dis:true});
  openMenu({title:'Garajın',sub:'Kayıtlı araçlar: '+owned.garage.length+'/4',items:items,col:'#3498db'});
}
function emlakMenu(){ var items=props.map(function(pr){ var own=!!owned.props[pr.id]; return {t:pr.name+' ('+pr.d+')',d:own?'Senin · saatlik gelir '+fmtMoney(pr.inc):'Saatlik gelir '+fmtMoney(pr.inc),price:own?0:pr.price,dis:own,ptxt:own?'Sahibi sensin':null,fn:function(){ buyProp(pr); }}; });
  openMenu({title:'Tapu & Emlak Ofisi',sub:'Dükkan al, her oyun saati kira topla. Kasa: '+fmtMoney(kasa),items:items,col:'#27ae60',rebuild:emlakMenu});
}
function buyProp(pr){ owned.props[pr.id]=1; toast(pr.name+' artık senin! Her saat '+fmtMoney(pr.inc)+' gelir.',3.5); sfx('ok'); repChange(pr.d,4); if(window.civilPost) civilPost('@'+pr.name.toLowerCase().replace(/[^a-zçğıöşü]/g,'').slice(0,12)+'_esnaf','Dükkanımızın yeni sahibi geldi. Hayırlı olsun, kirayı artırmasın inşallah 🙏'); }
function cayMenu(){ var items=[{t:'Bir çay',price:3,d:'+8 can, sohbet',fn:function(){ pl.hp=min(100,pl.hp+8); m_flash(pick(['Hüseyin Abi: Çay demli, dert demsiz olsun.','Hüseyin Abi: Bardak ince belli, hayat ince ayar.','Hüseyin Abi: İkinciyi söylemeden getiririm.'])); }},
  {t:'Tavla oyna',price:10,d:'Kazanırsan ₺25',fn:function(){ if(Math.random()<.45){ addMoney(25); m_flash('Kazandın! Rasim Amca: "Zar senin, şans benim değil bugün."'); } else m_flash('Kaybettin. Rasim Amca: "Gençler hep aceleci."'); }},
  {t:'Dedikodu dinle',price:0,d:'Şehirde neler oluyor?',fn:function(){ m_flash(pick(['"Beton Bülent çarşıyı yıkacakmış diyorlar."','"Kartal Rıza\'nın çocukları yine simitçiye bulaşmış."','"Galerici Nuri\'nin arabası çalınmış."','"Gece midyeci zengin oldu, kimse inanmıyor."','"Liman tarafında gece kaçak sigara indiriyorlarmış."'])); }}];
  if(window.storyCayItems) items=storyCayItems().concat(items);
  openMenu({title:'Hüseyin\'in Çay Ocağı',sub:'"Otur evlat, bir çay iç, sonra konuşuruz."',items:items,col:'#c0392b'});
}
function silahciMenu(){ if(window.weaponShopItems){ openMenu({title:'Avcı Malzemeleri',sub:'"Avcılık için abi, sadece avcılık için."',items:weaponShopItems(),col:'#95a5a6',rebuild:silahciMenu}); return; }
  openMenu({title:'Avcı Malzemeleri',sub:'Şu an kapalı.',items:[{t:'Mermi (12)',price:40,fn:function(){ pl.ammo+=12; }}],col:'#95a5a6'}); }
interactProviders.push(function(){
  var P=placeNear(40); if(P){ var fn={berber:berberMenu,kiyafet:kiyafetMenu,galeri:function(){galeriMenu(P);},boyaci:boyaciMenu,garaj:function(){garajMenu(P);},silahci:silahciMenu,emlak:emlakMenu,cay:cayMenu}[P.k];
    var lbl={berber:'Berbere gir',kiyafet:'Kıyafet',galeri:'Galeri',boyaci:'Boya & Tamir',garaj:'Garaj',silahci:'Silahçı',emlak:'Emlak',cay:'Çay Ocağı'}[P.k];
    if(fn) return {label:lbl,pri:8,x:P.x,y:P.y,fn:fn}; } /* menüsü olmayan yer (ör. otobüs garajı) yandaki kapıyı (halı saha) gölgelemesin */
  if(pl.veh){ for(var i=0;i<places.length;i++){ var Q=places[i]; if((Q.k==='boyaci'||Q.k==='garaj')&&dist(pl.x,pl.y,Q.x,Q.y)<110&&pl.veh.vx*pl.veh.vx+pl.veh.vy*pl.veh.vy<400) return {label:Q.k==='boyaci'?'Boya & Tamir':'Garaj',pri:8,x:Q.x,y:Q.y,fn:Q.k==='boyaci'?boyaciMenu:(function(Q){return function(){garajMenu(Q);};})(Q)}; } }
  for(i=0;i<props.length;i++){ var pr=props[i]; if(!pl.veh&&!owned.props[pr.id]&&dist(pl.x,pl.y,pr.x,pr.y)<34) return {label:'Satın al '+fmtMoney(pr.price),pri:7,x:pr.x,y:pr.y,fn:function(pr){ return function(){ if(money<pr.price){ toast('Paran yetmiyor: '+fmtMoney(pr.price),2); return; } money-=pr.price; buyProp(pr); if(window.saveGame) saveGame(); }; }(pr)}; }
  return null;
});
// ---------- kira geliri ----------
updHooks.push(function(dt){
  var h=floor(clockMin/60); if(lastIncomeH<0){ lastIncomeH=h; return; }
  if(h!==lastIncomeH){ lastIncomeH=h; var inc=0; for(var k in owned.props){ var pr=props[k]; if(pr) inc+=pr.inc; } if(inc>0){ money+=inc; floatText(pl.x,pl.y-26,'Kira +'+fmtMoney(inc),'#7CFC7C'); } }
});
// ---------- çizim: tabelalar & kapılar ----------
var PLACE_ICON={cay:'☕',berber:'✂',kiyafet:'👕',galeri:'🚗',boyaci:'🔧',garaj:'P',silahci:'🎯',emlak:'🏠'};
worldMidHooks.push(function(vis){
  for(var i=0;i<places.length;i++){ var P=places[i]; if(!vis(P.x-30,P.y-30,60,60)) continue;
    var pu=0.5+0.5*sin(time*3+i); ctx.fillStyle=P.col; ctx.globalAlpha=0.25+0.15*pu; ctx.beginPath(); ctx.arc(P.x,P.y,18,0,TAU); ctx.fill(); ctx.globalAlpha=1;
    ctx.strokeStyle=P.col; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(P.x,P.y,18,0,TAU); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.font='bold 14px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(PLACE_ICON[P.k]||'?',P.x,P.y+1); }
  for(i=0;i<props.length;i++){ var pr=props[i]; if(!vis(pr.x-30,pr.y-30,60,60)) continue; var own=!!owned.props[pr.id];
    ctx.fillStyle=own?'#27ae60':'#fff'; rr(ctx,pr.x-20,pr.y-8,40,14,3); ctx.fill(); ctx.strokeStyle=own?'#145a32':'#c0392b'; ctx.lineWidth=1.5; rr(ctx,pr.x-20,pr.y-8,40,14,3); ctx.stroke();
    ctx.fillStyle=own?'#fff':'#c0392b'; ctx.font='bold 8px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(own?'SENİN':'SATILIK',pr.x,pr.y-1); }
});
mmHooks.push(function(P,dot){ for(var i=0;i<places.length;i++){ var Q=places[i]; dot(Q.x,Q.y,3.2,Q.col); } for(i=0;i<props.length;i++){ if(owned.props[props[i].id]) dot(props[i].x,props[i].y,2.4,'#7CFC7C'); } });

