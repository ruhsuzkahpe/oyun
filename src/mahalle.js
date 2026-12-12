/* Yeditepe Sokakları — Madde 3: mahalle tipleri ve dünya hayatı.
   Polis tipleri (rüşvetçi/dürüst/yardımsever), balkon gözlemcisi, dedikoducu teyze, boş gezen, ailevi sorunlu baba, eski tanıdık,
   yağmurda şemsiye + sığınma, araba üstünde kedi + esnafın mama kabı, asker uğurlama / sünnet konvoyu / cenaze,
   düğün yol kesmede "para ya da dayak", araç süslerinin pikseli, sevgili sistemi.
   Kayıt: localStorage 'yeditepe_mah_v1'. */
(function(){ var G=window, KEY='yeditepe_mah_v1';
var M=G.MAH={sv:null,aile:0,eski:{},aylakT:0,cenaze:0};
try{ var s0=JSON.parse(localStorage.getItem(KEY)||'null'); if(s0) for(var k in s0) M[k]=s0[k]; }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(M)); }catch(e){} }
function talk(l,cb){ if(G.showDialog) showDialog(l,cb); }
function near(o,r){ return o&&dist(pl.x,pl.y,o.x,o.y)<(r||44); }
function rep(c,v,why){ if(G.rep2) rep2(c,v,why); }
function mem(t,big){ if(G.olayYaz) olayYaz('mah',t,{big:!!big}); }
function hr(){ return G.__mahHour!=null?G.__mahHour:gameHour(); }
function day(){ return G.dayCount||0; }
function R(c,col,x,y,w,h){ c.fillStyle=col; c.fillRect(x,y,w,h); }
function face(p,col){ return {n:p.name||'Yabancı',col:p.col||col||'#888',skin:p.skin||'#e0ac85',hair:p.hair||'#333',style:p.style==='long'?'long':p.style==='bald'?'bald':'short',tc:'#ffd166'}; }
function hash(s){ var h=0; s=String(s); for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h); }
function shopB(){ return buildings.filter(function(b){ return b.name&&!b.place&&b.kind!=='fountain'&&!/Apt|Hastane|Emniyet|Okul|Cami|Stad|Belediye|Karakol|Lise|Şantiye/.test(b.name); }); }
function aptB(){ return buildings.filter(function(b){ return b.kind!=='fountain'&&!b.place&&(!b.name||/Apt/.test(b.name))&&b.w>=60; }); }
function inRing(b,a,c){ var f=frontOf(b), d=dist(f.x,f.y,pl.x,pl.y); return d>=a&&d<=c; }
function busy(){ return !G.started||(G.curM&&curM())||G.mission||(G.sahneOn&&sahneOn())||G.dlg; }
var LATER=[]; function later(t,f){ LATER.push({t:t,f:f}); }
updHooks.push(function(dt){ for(var i=LATER.length-1;i>=0;i--){ LATER[i].t-=dt; if(LATER[i].t<=0){ var f=LATER[i].f; LATER.splice(i,1); try{ f(); }catch(e){} } } });

// =============== 1) POLİS TİPLERİ ===============
var PT=['rusvet','durust','yardim'], PTN={rusvet:'Rüşvetçi',durust:'Dürüst',yardim:'Yardımsever'};
function copTip(p){ if(!p.ptip) p.ptip=PT[(p.id||hash(p.x|0))%3]; return p.ptip; }
interactProviders.push(function(){ if(pl.veh||busy()) return null; var best=null, bd=40; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(!p.cop||p.state==='dead'||p.inCar) continue; var d=dist(p.x,p.y,pl.x,pl.y); if(d<bd){ bd=d; best=p; } } if(!best) return null; var p=best;
  return {label:'Polisle konuş',pri:5.5,x:p.x,y:p.y,fn:function(){ copTalk(p); }}; });
function copTalk(p){ var t=copTip(p), nm=p.cname||(p.cname='Memur '+pick(['Kadir','Hakan','Serdar','Levent','Oğuz','Erkan'])); p.name=nm+' ('+PTN[t]+')'; var F=face(p,'#1f3a5f'), h=G.heat||0;
  if(t==='rusvet'){ var fee=Math.max(150,Math.round(h*250)); talk([[F,h>=1?'Bak sen... Seni bir yerden tanıyorum. Merkezde dosyan kabarık.':'Ne var genç? Ehliyet, ruhsat... Her şey yolunda mı?'],[F,h>=1?'Ama ben anlayışlı biriyim. Çay parası diyelim, '+fmtMoney(fee)+'.':'Bu civarda işler karışık. Bir "bağış" yaparsan seni hiç görmemiş olurum.',{opts:[
    {t:'Öde ('+fmtMoney(fee)+')',fn:function(){ if(money<fee){ toast('Paran yetmiyor.',2); return; } money-=fee; sfx('cash'); heat=Math.max(0,heat-1.5); rep('polis',-3,'Rüşvetçi polise para verdin'); rep('yeralti',2,'Rüşvetle iş çözdün'); mem('Rüşvetçi bir memura '+fmtMoney(fee)+' verdin; dosya "kayboldu".'); toast('Memur cüzdanını cebine koydu. Aranma azaldı.',2.6); }},
    {t:'Reddet',fn:function(){ say(p,'Peki. Sonra ağlama.',2); if(h>=1) heat=Math.min(5,heat+0.5); }}]}]]); }
  else if(t==='durust'){ talk([[F,'Kolay gelsin. Bir sorun mu var?'],['sen','Memur bey...',{opts:[
    {t:'"Şu işi kapatsak? Bir çay parası..." (rüşvet teklif et)',fn:function(){ talk([[F,'Ne dedin sen? Rüşvet mi? Bu üniformanın bir onuru var!']],function(){ heat=Math.min(5,(heat||0)+1.5); rep('polis',-6,'Dürüst polise rüşvet teklif ettin'); toast('Dürüst memur seni kayda geçirdi! Aranma arttı.',2.6); }); }},
    {t:'"Mahallede kapkaç arttı, haberiniz olsun."',fn:function(){ talk([[F,'Sağ ol. Öyle vatandaşlar olsa işimiz kolaylaşır. Not aldım.']],function(){ rep('polis',3,'Dürüst polise yardımcı oldun'); }); }},
    {t:'Bir şey yok, iyi nöbetler',fn:function(){}}]}]]); }
  else { talk([[F,'Merhaba! Yolunu mu kaybettin? Yeditepe\'nin sokakları labirent gibidir.'],[F,pl.hp<70?'Yüzün gözün kan içinde, gel şu yarayı bir sarayım.':'Bak, bir sorun olursa çekinme. 155 değil, direkt bana gel.']],function(){ if(pl.hp<70){ pl.hp=Math.min(100,pl.hp+30); toast('Memur yaranı sardı (+30 can).',2.4); } rep('polis',1,'Yardımsever polisle sohbet'); if(G.smartHintNow) try{ smartHintNow(); }catch(e){} }); } }

// =============== 2) BALKON GÖZLEMCİSİ ===============
// bazı apartmanlarda pencere/balkonda oturan teyze-amca: laf atar, olay görürse polise ihbar eder (tanık)
var BAL=[]; function balkonlar(){ if(BAL.length) return BAL; aptB().forEach(function(b){ if(hash(b.x+'_'+b.y)%5===0){ var se=hash(b.y)%2, f=se?{x:b.x+b.w*0.35,y:b.y+b.h+3}:{x:b.x+b.w+3,y:b.y+b.h*0.4}; BAL.push({b:b,x:f.x,y:f.y,h:24+hash(b.x)%3*12,n:pick(['Saniye Teyze','Hayriye Teyze','Şükrü Amca','Nadide Teyze','Cemil Amca']),f:hash(b.y)%2,cd:0}); } }); return BAL; }
var BAL_LINES=['Oğlum yavaş sür, çocuk var burada!','Kimin oğlusun sen? Annen biliyor mu bu saatte dışarıda olduğunu?','Ay ay ay, gene mi kavga!','Şu arabayı oraya park etme, kapımın önü!','Hava da soğudu, üstüne bir şey al!','Ben her şeyi görüyorum ha, ona göre!'];
updHooks.push(function(dt){ if(!G.started) return; var L=balkonlar(); for(var i=0;i<L.length;i++){ var B=L[i]; if(B.cd>0){ B.cd-=dt; continue; } var d=dist(B.x,B.y,pl.x,pl.y); if(d>220) continue;
  var spd=pl.veh?Math.hypot(pl.veh.vx,pl.veh.vy):0, h=hr(); if(h<7||h>=23) continue;
  if(pl.veh&&spd>260&&d<160){ B.say='Oğlum yavaş sür! Plakanı aldım!'; B.sayT=3; B.cd=60; if(Math.random()<0.15){ heat=Math.min(5,(heat||0)+0.25); toast(B.n+' plakanı polise ihbar etti!',2.4); } }
  else if((G.heat||0)>=1&&d<150){ B.say='Alo, polis mi? Burada şüpheli biri var!'; B.sayT=3; B.cd=90; heat=Math.min(Math.max(heat,1.6),heat+0.15); toast(B.n+' balkondan polisi aradı!',2.2); }
  else if(Math.random()<dt*0.12){ B.say=pick(BAL_LINES); B.sayT=3.2; B.cd=30; } } });
updHooks.push(function(dt){ BAL.forEach(function(B){ if(B.sayT>0){ B.sayT-=dt; if(B.sayT<=0) B.say=null; } }); });
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,x0,y0,x1,y1){ var h=hr(); if(h<7||h>=23||!BAL.length) return; for(var i=0;i<BAL.length;i++){ var B=BAL[i]; if(B.x<x0-30||B.x>x1+30||B.y<y0-30||B.y>y1+30) continue; if(!B._o) B._o={draw:drawBal(B)}; push(B.x,B.y+1,3,B._o); } });
function drawBal(B){ return function(c,e,u,v,night){ var y=v-B.h, s=B.f; // korkuluk + figür
  R(c,'#1b1424',u-8,y-11,16,13); R(c,'#3a2f45',u-7,y-10,14,10); // pencere boşluğu
  R(c,night?'#ffd98a':'#6e7f96',u-6,y-9,12,8); // perde/ışık
  R(c,s?'#8e44ad':'#c0392b',u-3,y-6,6,5); R(c,'#e0ac85',u-2,y-9,4,3); R(c,s?'#ecf0f1':'#5d4037',u-2,y-10,4,1); // teyze/amca
  R(c,'#1b1424',u-8,y-2,16,1); for(var k=-7;k<8;k+=3) R(c,'#1b1424',u+k,y-4,1,3); R(c,'#9aa5b1',u-8,y-5,16,1); // korkuluk
  if(night&&e){ e.globalCompositeOperation='source-over'; e.fillStyle='rgba(255,210,130,.85)'; e.fillRect(u-6,y-9,3,8); e.fillRect(u+3,y-9,3,8); e.fillRect(u-3,y-9,6,1); } }; }
if(G.PX&&PX.labelHooks) PX.labelHooks.push(function(){ for(var i=0;i<BAL.length;i++){ var B=BAL[i]; if(!B.say) continue; var s=w2s(B.x,B.y); var K=PX.K||2; bubble(s[0],s[1]-(B.h+14)*K-4,B.say); } });
function bubble(x,y,t){ ctx.save(); ctx.font='bold 11px system-ui,sans-serif'; var w=Math.min(220,ctx.measureText(t).width+14); ctx.fillStyle='rgba(255,255,255,.94)'; ctx.fillRect(Math.round(x-w/2),Math.round(y-18),Math.round(w),18); ctx.fillStyle='#1b1424'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(t,x,y-9,210); ctx.restore(); }

// =============== 3) MAHALLE TİPLERİ: dedikoducu, boş gezen, ailevi sorunlu, eski tanıdık ===============
var TIP={}; G.pxExtraPeds=G.pxExtraPeds||[];
function tipPed(k,o){ var p=TIP[k]; if(!p){ p={key:k,a:Math.PI/2,ph:0,state:'idle',hp:100,pz:1,male:o.male!==false}; for(var q in o) p[q]=o[q]; TIP[k]=p; pxExtraPeds.push(p); } return p; }
function place(p,b,dx,dy){ var f=frontOf(b); p.x=f.x+(dx||0); p.y=f.y+(dy||0); p.hx=p.x; p.hy=p.y; p.hidden=false; p.b=b; }
function hideTip(k){ var p=TIP[k]; if(p) p.hidden=true; }
var SPOT={}; function freeOfStory(b){ var f=frontOf(b); if(G.SC) for(var k in SC){ var c=SC[k]; if(c&&c.x&&dist(c.x,c.y,f.x,f.y)<110) return false; } if(G.SQC) for(var q in SQC){ var d=SQC[q]; if(d&&d.x&&dist(d.x,d.y,f.x,f.y)<90) return false; } return true; }
function spotFor(k,list,salt){ if(SPOT[k]) return SPOT[k]; list=list.filter(freeOfStory); if(!list.length) return null; SPOT[k]=list[hash(k+salt)%list.length]; return SPOT[k]; }
// görünürlük: gündüz yerlerinde dururlar
updHooks.push(function(){ if(!G.started||(G.fN||0)%20) return; var h=hr();
  var nb=spotFor('nebahat',aptB(),'x'); if(nb){ var p=tipPed('nebahat',{name:'Dedikoducu Nebahat',col:'#8e24aa',pants:'#4a148c',hair:'#9e9e9e',style:'bun',skin:'#e8b796',age:'yasli',male:false,tc:'#f8bbd0'}); if(h>=9&&h<20){ if(p.hidden!==false) place(p,nb,10,6); } else p.hidden=true; }
  var bs=G.decor&&decor.filter(function(d){ return d.t==='bench'; }); var bn=bs&&bs.length?bs[hash('bayram')%bs.length]:null; if(bn){ var a=tipPed('bayram',{name:'Boş Gezen Bayram',col:'#795548',pants:'#3e2723',hair:'#212121',style:'short',skin:'#d7a37b',mus:'#212121',tc:'#ffe0b2'}); if(h>=10&&h<23){ if(a.hidden!==false){ a.x=bn.x; a.y=bn.y+4; a.hx=a.x; a.hy=a.y; a.hidden=false; } } else a.hidden=true; }
  var kb=spotFor('kemal',shopB().filter(function(b){ return /Kahve|Çay|Lokanta|Kıraathane/.test(b.name); }),'k'); if(kb&&M.aile<3){ var c=tipPed('kemal',{name:'Kemal Bey (dertli)',col:'#455a64',pants:'#263238',hair:'#bdbdbd',style:'short',skin:'#d7a37b',age:'orta',mus:'#757575',tc:'#cfd8dc'}); if(h>=8&&h<22) { if(c.hidden!==false) place(c,kb,-12,8); } else c.hidden=true; }
});
var NEB=['Duydun mu, {a} esnafı kirayı ödeyemiyormuş. Kapatacakmış diyorlar.','Geçen gece sahilde iki araba yarışmış, biri denize az kalsın uçuyordu!','Muhtarın oğlu nişanlanmış, kız tarafı pek razı değilmiş ama...','Kahvede bir yabancı varmış, herkese senin adını soruyormuş. Ben bir şey demedim ha!','{a} sahibiyle {b} sahibi küsmüş. Selamı bile kesmişler.'];
interactProviders.push(function(){ if(pl.veh||busy()) return null; var best=null,bd=42; for(var k in TIP){ var p=TIP[k]; if(p.hidden||p.gone||k==='emre') continue; var d=dist(p.x,p.y,pl.x,pl.y); if(d<bd){ bd=d; best=p; } } if(!best) return null; var p=best;
  return {label:'Konuş: '+p.name,pri:6.2,x:p.x,y:p.y,fn:function(){ ({nebahat:nebahat,bayram:bayram,kemal:kemal,eski:eskiTalk}[p.key]||function(){})(p); }}; });
function rumors(){ var out=[]; try{ var D=G.DN; if(D&&D.haber&&D.haber.length) D.haber.slice(0,3).forEach(function(h){ if(h&&h.t) out.push('Gazetede okudum: "'+h.t+'". Ama asıl hikâyeyi ben biliyorum...'); }); }catch(e){}
  try{ var L=G.DN&&DN.olay; if(L&&L.length) L.slice(0,4).forEach(function(o){ if(o&&o.text&&/sen|Sen/.test(o.text)) out.push('Senin hakkında da konuşuyorlar: '+o.text.replace(/^Sen /,'Bu delikanlı ').replace(/n\.$/,'.')+' Doğru mu?'); }); }catch(e){}
  if(M.relLog&&M.relLog.length) out.unshift('Duydun mu? '+M.relLog[0].t); var S=shopB(); var a=S.length?pick(S).name:'bakkal', b=S.length?pick(S).name:'manav'; out.push(pick(NEB).replace('{a}',a).replace('{b}',b)); return out; }
function nebahat(p){ var F=face(p), r=rumors(), bad=(G.heat||0)>=1||(G.ORG&&ORG.bagTook); talk([[F,'Gel evladım gel, otur şöyle. Kimseye söyleme ama...'],[F,r[0]],[F,r[1]||pick(NEB).replace('{a}','fırın').replace('{b}','kasap')],[F,bad?'Bir de senin hakkında bir şeyler duydum... Neyse, benim ağzım sıkıdır. (Değildir.)':'Sen iyi çocuksun, herkese öyle anlatıyorum.']],function(){ if(bad&&G.repChange) repChange(districtAt(pl.x,pl.y),-1); else if(G.repChange) repChange(districtAt(pl.x,pl.y),1); }); }
var GOZ=0; function bayram(p){ var F=face(p); talk([[F,'Ooo, hoş geldin. Ben burada otururum, her şeyi görürüm. Kim gelir kim gider...'],[F,'İstersen gözcülük yaparım. Polis yaklaşırsa ıslık çalarım. Beş dakikası ₺30.',{opts:[
  {t:'Tamam, gözcü ol (₺30)',fn:function(){ if(money<30){ toast('Paran yetmiyor.',2); return; } money-=30; sfx('cash'); GOZ=300; toast('Bayram 5 dakika gözcülük yapacak.',2.4); }},
  {t:'Sadece sohbet',fn:function(){ talk([[F,pick(['Bu mahallede 40 yıldır oturuyorum, 3 belediye başkanı değişti, bu bank değişmedi.','İş mi? Ben emekliyim. Neyden emekli? Çalışmaktan emekli olmak istedim, oldum.','Şu karşıdaki apartmanın 3. katı var ya, orada bir şeyler dönüyor. Benden duymuş olma.'])]]); }}]}]]); }
updHooks.push(function(dt){ if(GOZ<=0) return; GOZ-=dt; if((G.heat||0)<=0) return; for(var i=0;i<peds.length;i++){ var c=peds[i]; if(c.cop&&c.state!=='dead'&&dist(c.x,c.y,pl.x,pl.y)<300){ if(!c._goz){ c._goz=1; toast('🔔 Bayram ıslık çaldı: polis geliyor!',2.2); if(G.sfx) sfx('horn'); } } } if(GOZ<=0) toast('Bayram\'ın gözcülüğü bitti.',1.8); });
// ailevi sorunlu: oğlu eve gelmiyor — haritasız arama (ipucu: konuşmadan)
var OGUL=null;
function kemal(p){ var F=face(p); if(M.aile===0){ talk([[F,'Evladım, bir dakikan var mı? Oğlum Emre iki gündür eve gelmiyor. Annesi yataklara düştü.'],[F,'Telefonu kapalı. Arkadaşları "internet kafede ya da sahildeki banklarda takılır" diyor.'],['sen','Bakarım Kemal Bey.',{opts:[{t:'Bulup getiririm',fn:function(){ M.aile=1; save(); ogulKur(); if(G.defterYaz) defterYaz('Mahalle','Kemal Bey\'in oğlu Emre iki gündür kayıp. İnternet kafe ya da sahildeki banklar.','aile1'); toast('Defter\'e not düştün: Emre\'yi bul.',2.6); }},{t:'Şu an işim var',fn:function(){}}]}]]); }
  else if(M.aile===1) talk([[F,'Bulamadın mı? İnternet kafe... ya da sahil. Allah rızası için.']]);
  else if(M.aile===2) talk([[F,'Emre geldi mi? Getirdin mi?! ']]);
  else talk([[F,'Oğlumu getirdin ya, sana ömür boyu borçluyum. Kapımız sana her zaman açık.']]); }
function ogulKur(){ var cand=shopB().filter(function(b){ return /İnternet|Kafe|Cafe|Oyun/.test(b.name); }); var b=cand.length?cand[hash('emre')%cand.length]:null; var pt=b?frontOf(b):null; if(!pt){ var bs=(G.decor||[]).filter(function(d){ return d.t==='bench'; }); var bn=bs[hash('emre2')%Math.max(1,bs.length)]; pt=bn?{x:bn.x,y:bn.y+4}:{x:pl.x+800,y:pl.y}; }
  OGUL=tipPed('emre',{name:'Emre',col:'#1565c0',pants:'#263238',hair:'#3e2723',style:'short',skin:'#e0ac85',age:'genc',tc:'#90caf9'}); OGUL.x=pt.x+8; OGUL.y=pt.y+6; OGUL.hidden=false; OGUL.follow=false; }
interactProviders.push(function(){ if(!OGUL||OGUL.hidden||OGUL.follow||pl.veh||!near(OGUL,40)) return null; return {label:'Emre ile konuş',pri:6.5,x:OGUL.x,y:OGUL.y,fn:function(){ var F=face(OGUL); talk([[F,'Babam mı gönderdi? Gitmem! Sürekli bağırıyor, beni hiç anlamıyor.'],['sen','...',{opts:[
  {t:'"Annen hasta, seni bekliyor." (vicdan)',fn:function(){ talk([[F,'Annem mi? ...Hasta mı? Tamam. Gidelim. Ama sen de gel, babam bağırmasın.']],function(){ OGUL.follow=true; M.aile=2; save(); toast('Emre seni takip ediyor — Kemal Bey\'e götür.',2.6); }); }},
  {t:'"Gel, yolda bir dürüm ısmarlayayım." (₺40)',fn:function(){ if(money<40){ toast('Paran yetmiyor.',2); return; } money-=40; OGUL.follow=true; M.aile=2; save(); talk([[F,'Dürüm mü? ...Tamam abi, ikna oldum.']]); }}]}]]); }}; });
updHooks.push(function(dt){ if(!OGUL||!OGUL.follow||OGUL.hidden) return; var d=dist(OGUL.x,OGUL.y,pl.x,pl.y); if(d>34){ var a=Math.atan2(pl.y-OGUL.y,pl.x-OGUL.x), s=Math.min(d-30,(d>200?320:150)*dt); OGUL.x+=Math.cos(a)*s; OGUL.y+=Math.sin(a)*s; OGUL.a=a; OGUL.ph+=dt*9; OGUL.vx=0.001; } else OGUL.vx=0;
  if(pl.veh&&d>40){ OGUL.x=pl.x; OGUL.y=pl.y; }
  var K=TIP.kemal; if(K&&!K.hidden&&dist(OGUL.x,OGUL.y,K.x,K.y)<60){ OGUL.follow=false; M.aile=3; save(); var F=face(K); talk([[F,'Emre! Oğlum! ...Gel buraya.'],[face(OGUL),'Baba... Özür dilerim.'],[F,'Ben de özür dilerim evladım. Çok bağırdım.'],[F,'Sana nasıl teşekkür etsem bilmem. Al şunu, az ama helal. Bir de: bir gün başın sıkışırsa bizim ev senin evin.']],function(){ addMoney(250,pl.x,pl.y-20); rep('mahalle',6,'Kemal Bey\'in oğlunu eve getirdin'); mem('Kemal Bey\'in kayıp oğlu Emre\'yi bulup eve getirdin.',true); if(G.defterYaz) defterYaz('Tanıdık','Kemal Bey ve oğlu Emre — barıştırdım. "Kapımız sana açık."','aile3'); OGUL.hidden=true; K.name='Kemal Bey'; }); } });
// eski tanıdık: günde en fazla bir kez, rastgele bir yerde seni tanır
var eT=200; updHooks.push(function(dt){ if(busy()||pl.veh) return; eT-=dt; if(eT>0) return; eT=rnd(240,420); if(M.eskiDay===day()||Math.random()>0.5) return; var pt=null; for(var t=0;t<40&&!pt;t++){ var a=Math.random()*6.28, r=rnd(70,130), x=pl.x+Math.cos(a)*r, y=pl.y+Math.sin(a)*r; if(G.freeR&&freeR(x,y)) pt={x:x,y:y}; } if(!pt) return;
  M.eskiDay=day(); save(); var who=pick([['Hüso','askerden','Hakkari\'de nöbet tutardık'],['Cengo','liseden','okulun duvarından kaçardık'],['Aydın','eski mahalleden','top oynardık arsada'],['Tayfun','ilk işyerinden','oto sanayide çırak']]);
  var p=tipPed('eski',{name:who[0]+' ('+who[1]+')',col:pick(['#00695c','#6d4c41','#283593']),pants:'#212121',hair:'#212121',style:pick(['short','kasket']),skin:'#d7a37b',mus:'#212121',tc:'#a5d6a7'}); p.x=pt.x; p.y=pt.y; p.hidden=false; p.w=who; p.gone=false; p.T=60; say(p,'Lan! Sen misin? '+who[0]+'! '+who[1].replace('den','')+'!',3); toast('Biri sana el sallıyor: eski tanıdık!',2.4); });
updHooks.push(function(dt){ var p=TIP.eski; if(!p||p.hidden) return; p.T-=dt; if(p.T<=0){ p.hidden=true; return; } var d=dist(p.x,p.y,pl.x,pl.y); if(d>40&&d<300&&!p.talked){ var a=Math.atan2(pl.y-p.y,pl.x-p.x); p.x+=Math.cos(a)*70*dt; p.y+=Math.sin(a)*70*dt; p.a=a; p.ph+=dt*8; p.vx=0.001; } else p.vx=0; });
function eskiTalk(p){ var F=face(p), w=p.w; p.talked=true; talk([[F,'Yıllar oldu be! Hatırladın mı, '+w[2]+'?'],[F,'Bak ben şimdi '+pick(['oto sanayide dükkan açtım','taksi plakası aldım','belediyede çalışıyorum','kendi tır\'ımı aldım'])+'. Bir şeye ihtiyacın olursa çekinme.',{opts:[
  {t:'Bir çay içelim (dertleş)',fn:function(){ pl.hp=Math.min(100,pl.hp+15); talk([[F,'Eski günler be... Al bu numaramı. Başın sıkışırsa ara, bir iyilik borcum var.']],function(){ M.eski[w[0]]=day(); save(); if(G.defterYaz) defterYaz('Tanıdık',w[0]+' — '+w[1]+'. Bir iyilik borcu var.','eski_'+w[0]); toast(w[0]+' bir iyilik borcu sözü verdi.',2.4); p.T=4; }); }},
  {t:'Borç iste (₺300)',fn:function(){ talk([[F,'Hiç düşünme, al. Ne zaman olursa öde.']],function(){ addMoney(300,pl.x,pl.y-20); M.borc=(M.borc||0)+300; save(); later(600,function(){ if(G.notify) notify(w[0],'Kardeş o 300\'ü ne zaman verirsin? Acelesi yok ama... biraz var.','#a5d6a7','sms'); }); p.T=4; }); }},
  {t:'Acelem var, sonra görüşürüz',fn:function(){ p.T=3; }}]}]]); }
// iyilik borcu: aranırken eski tanıdık bir kez yardım eder (aracını saklar → aranma düşer)
updHooks.push(function(){ if((G.heat||0)<3) return; var k=Object.keys(M.eski||{})[0]; if(!k||M.eskiUsed===day()) return; M.eskiUsed=day(); delete M.eski[k]; save(); later(4,function(){ heat=Math.max(0,heat-1.5); if(G.notify) notify(k,'Duydum başın belada. Arka sokaktaki garajın kapısını açtım, bir süre orada kal. İyilik borcum ödendi.','#a5d6a7','sms'); }); });

// =============== 4) YAĞMUR: şemsiye + saçak altına sığınma ===============
var rT=0; updHooks.push(function(dt){ rT-=dt; if(rT>0||!G.weather) return; rT=1; var r=weather.rain||0; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.state==='dead'||p.ev) continue;
  if(r>0.3&&!p.acc&&(p.id||0)%3===1) p.acc='umbrella';
  if(r>0.55&&p.acc!=='umbrella'&&p.state==='walk'&&!p.shel&&Math.random()<0.05){ var b=null,bd=160; for(var j=0;j<buildings.length;j++){ var B=buildings[j]; if(!B.name) continue; var f=frontOf(B), d=dist(f.x,f.y,p.x,p.y); if(d<bd){ bd=d; b=f; } } if(b){ p.shel=1; p.path=[[b.x+rnd(-10,10),b.y+3]]; p.pi=0; say(p,pick(['Şu yağmur bir dinse!','Sırılsıklam oldum!','Saçak altına girelim!','Şemsiyeyi evde unuttum yine!']),2.4); } }
  if(p.shel&&r<0.3) p.shel=0; } });

// =============== 5) KEDİLER: araba üstünde uyuyan kedi + esnafın mama kabı ===============
var cT=3; updHooks.push(function(dt){ if(!G.animals) return; cT-=dt;
  for(var i=0;i<animals.length;i++){ var a=animals[i]; if(!a.onCar) continue; var v=a.onCar; if(vehicles.indexOf(v)<0||Math.hypot(v.vx,v.vy)>8||v.driver||pl.veh===v||dist(a.x,a.y,pl.x,pl.y)<26){ a.onCar=null; a.z=0; a.state='run'; a.t=1.5; if(dist(a.x,a.y,pl.x,pl.y)<120) a.say='Mrrrav!', a.sayT=1.2; continue; } a.x=v.x+3; a.y=v.y+3; a.z=26; a.state='sleep'; a.t=5; }
  if(cT>0) return; cT=4; var on=animals.filter(function(a){ return a.onCar; }).length; if(on>=2) return;
  var cats=animals.filter(function(a){ return a.kind==='cat'&&!a.onCar&&!a.follow&&a.state!=='run'; }); if(!cats.length) return;
  var parked=vehicles.filter(function(v){ return !v.driver&&!v.dead&&pl.veh!==v&&Math.hypot(v.vx,v.vy)<2&&dist(v.x,v.y,pl.x,pl.y)<500&&dist(v.x,v.y,pl.x,pl.y)>120; }); if(!parked.length) return;
  var v=pick(parked), a=cats[0]; a.onCar=v; });
// esnafın mama kabı: dükkan önünde kap + etrafında kediler; esnaf sabah/akşam mama koyar
var KAP=[]; function kaplar(){ if(KAP.length) return KAP; shopB().forEach(function(b){ if(hash(b.name)%6===0){ var f=frontOf(b); KAP.push({x:f.x+14,y:f.y+6,n:b.name,full:0}); } }); return KAP; }
var kT=2; updHooks.push(function(dt){ if(!G.started||!G.animals) return; kT-=dt; if(kT>0) return; kT=3; var h=hr(); kaplar().forEach(function(K){ var d=dist(K.x,K.y,pl.x,pl.y); if(d>520) return; var meal=(h>=8&&h<10)||(h>=18&&h<20)||(K.full>0); if(meal&&!K.cats){ K.cats=[]; var n=1+hash(K.n)%2; for(var i=0;i<n;i++){ var c=spawnAnimal('cat',K.x+rnd(-16,16),K.y+rnd(4,12)); c.state='idle'; c.t=60; c.kap=K; K.cats.push(c); } if(d<240) toast(K.n+' esnafı kedilere mama koydu.',1.8); } if(K.cats){ K.cats.forEach(function(c){ if(animals.indexOf(c)>=0&&!c.follow&&dist(c.x,c.y,K.x,K.y)>22){ c.x+= (K.x-c.x)*0.3; c.y+=(K.y+8-c.y)*0.3; } }); if(!meal) K.cats=null; } if(K.full>0) K.full-=3; }); });
interactProviders.push(function(){ if(pl.veh||busy()) return null; for(var i=0;i<KAP.length;i++){ var K=KAP[i]; if(near(K,30)) return {label:K.full>0?'Kap dolu':'Kediler için mama koy (₺5)',pri:3.2,x:K.x,y:K.y,fn:function(){ if(K.full>0) return; if(money<5){ toast('Paran yetmiyor.',2); return; } money-=5; K.full=240; K.cats=null; toast('Kabı doldurdun. Kediler koşa koşa geliyor!',2.2); if(G.repChange) repChange(districtAt(pl.x,pl.y),1); if(G.ORG&&G.ORG.disc) {} }}; } return null; });
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,x0,y0,x1,y1){ for(var i=0;i<KAP.length;i++){ var K=KAP[i]; if(K.x<x0-20||K.x>x1+20||K.y<y0-20||K.y>y1+20) continue; if(!K._o) K._o={draw:function(K){ return function(c,e,u,v){ R(c,'#1b1424',u-4,v-3,8,3); R(c,'#1e88e5',u-3,v-3,6,2); if(K.full>0||K.cats) R(c,'#a1887f',u-2,v-3,4,1); }; }(K)}; push(K.x,K.y,2,K._o); } });

// =============== 6) ARAÇ SÜSLERİ (piksel): gelin, bayrak, sünnet ===============
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,x0,y0,x1,y1){ for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(!v.deco||v.dead||v.x<x0-40||v.x>x1+40||v.y<y0-40||v.y>y1+40) continue; if(!v._dk) v._dk={v:v,draw:drawDeco}; push(v.x,v.y+3,8,v._dk); } });
function drawDeco(c,e,u,v,night,o){ var V=o.v, t=G.time||0, w=Math.floor(t*6)%2, y=v-17;
  if(V.deco==='gelin'){ R(c,'#1b1424',u-7,y-3,14,4); R(c,'#ffffff',u-6,y-2,12,2); R(c,'#ff6b9a',u-2,y-3,4,3); R(c,'#ffd166',u-1,y-2,2,1); R(c,'#ffffff',u-9+w,y+1,3,1); R(c,'#ffffff',u+6-w,y+1,3,1); R(c,'#ff6b9a',u-11,y+2+w,2,4); R(c,'#ff6b9a',u+9,y+2+(1-w),2,4); }
  else if(V.deco==='bayrak'||V.deco==='asker'){ R(c,'#1b1424',u+4,y-12,1,12); R(c,'#1b1424',u+5,y-13,10,8); R(c,'#e30a17',u+5,y-12+w,9,6); R(c,'#ffffff',u+7,y-11+w,2,4); R(c,'#e30a17',u+8,y-10+w,1,2); R(c,'#ffffff',u+10,y-10+w,1,1); if(V.deco==='asker'){ R(c,'#1b1424',u-9,y-10,1,10); R(c,'#1b1424',u-8,y-11,8,7); R(c,'#e30a17',u-8,y-10+(1-w),7,5); R(c,'#ffffff',u-7,y-9+(1-w),2,3); } }
  else if(V.deco==='sunnet'){ R(c,'#1b1424',u-8,y-3,16,4); R(c,'#64b5f6',u-7,y-2,14,2); R(c,'#ffd54f',u-1,y-6,3,4); R(c,'#ffd54f',u-6,y-4-w,2,2); R(c,'#e1f5fe',u+4,y-5+w,3,3); R(c,'#ffffff',u-10,y+1,2,4+w); R(c,'#64b5f6',u+8,y+1,2,4+(1-w)); }
  else if(V.deco==='cenaze'){ R(c,'#1b1424',u-7,y-2,14,4); R(c,'#1b5e20',u-6,y-1,12,2); R(c,'#ffd54f',u-1,y-1,2,1); } }

// =============== 7) KONVOYLAR: asker uğurlama, sünnet ===============
function convoy(E,deco,n,col){ var vr=viewRadius(), L=spawnTraffic(vr+60,vr+480,'araba'); if(!L) return false; L.deco=deco; L.leader=true; L.trail=[]; L.ai.cruise=110; if(col){ L.color=col; L.sprite=null; } E.cars=[L]; E.L=L;
  var prev=L; for(var k=1;k<=n;k++){ var x=L.x-Math.cos(L.a)*58*k, y=L.y-Math.sin(L.a)*58*k; if(tsolid(Math.floor(x/T),Math.floor(y/T))) break; var types=['araba','araba','suv','dolmus','kamyonet'].filter(function(t){ return VT[t]; }); var f=makeVeh(pick(types),x,y,L.a); f.driver='npc'; f.mode='drive'; f.follow=L; f.fIdx=k; f.fPrev=prev; f.deco=deco==='sunnet'?(k%2?'sunnet':null):'bayrak'; f.ai={ni:L.ai.ni,nj:L.ai.nj,d:L.ai.d,nd:L.ai.nd,cruise:110}; E.cars.push(f); prev=f; } return true; }
function convoyUpd(E,dt,lines,pedLines){ var L=E.L; if(!L||L.dead||vehicles.indexOf(L)<0) return false; E.hT=(E.hT||0)-dt; if(E.hT<=0){ E.hT=rnd(0.5,1.2); var c=pick(E.cars); if(c&&!c.dead){ c.hornT=0.3; if(dist(c.x,c.y,pl.x,pl.y)<500) sfx('horn'); if(Math.random()<0.4&&!c.say) vehSay(c,pick(lines),2.2); } }
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.say||p.state!=='walk'||Math.random()>dt*0.4) continue; if(dist(p.x,p.y,L.x,L.y)<120) say(p,pick(pedLines),2.2); }
  // oyuncu konvoya katılırsa (arabayla 120 px içinde 15 sn) itibar
  if(pl.veh&&dist(pl.veh.x,pl.veh.y,L.x,L.y)<170){ E.join=(E.join||0)+dt; if(pl.veh.hornT>0) E.honk=(E.honk||0)+dt; if(E.join>15&&!E.joined){ E.joined=true; return 'join'; } } E.T-=dt; return E.T>0; }
var ASKER_L=['Asker yolu gözlerim!','En büyük asker bizim asker!','Vatan sana emanet Mert!','Davul zurna nerede?!'], ASKER_P=['Allah bağışlasın, sağ salim dönsün!','Hayırlı teskereler!','Analar ağlamasın!'];
var SUN_L=['Maşallah aslanım!','Erkek oldu bizim Efe!','Sünnet düğününe herkes davetli!'], SUN_P=['Maşallah, ne tatlı şey!','Allah analı babalı büyütsün!','Bereketli olsun!'];
EVENT_DEFS.asker={w:0.6,ok:function(h){ return h>=10&&h<22; },start:function(E){ if(!convoy(E,'asker',4)) return false; E.T=90; E.name='Asker uğurlama konvoyu'; return true; },
  upd:function(E,dt){ var r=convoyUpd(E,dt,ASKER_L,ASKER_P); if(r==='join'){ rep('mahalle',3,'Asker uğurlamasına katıldın'); toast('Konvoya katıldın! Asker ailesi el sallıyor (+itibar)',2.6); if(G.civilPost) civilPost('@yeditepe_haber','Bugün mahalleden Mert askere uğurlandı. Konvoya katılan bir yabancı da korna çalıp eşlik etti!'); return true; } return r; },
  end:function(E){ (E.cars||[]).forEach(function(c){ if(c.follow) reAttachAI(c); c.leader=false; }); }, marker:function(E){ return E.L; } };
EVENT_DEFS.sunnet={w:0.5,ok:function(h){ return h>=11&&h<20; },start:function(E){ if(!convoy(E,'sunnet',3,'#ffffff')) return false; E.T=90; E.name='Sünnet konvoyu'; return true; },
  upd:function(E,dt){ var r=convoyUpd(E,dt,SUN_L,SUN_P); if(r==='join'){ addMoney(50,pl.x,pl.y-20); rep('mahalle',2,'Sünnet konvoyuna eşlik ettin'); toast('Efe\'nin babası camdan bahşiş uzattı: "Hayrına aslanım!" (+₺50)',2.8); return true; } return r; },
  end:function(E){ (E.cars||[]).forEach(function(c){ if(c.follow) reAttachAI(c); c.leader=false; }); }, marker:function(E){ return E.L; } };

// =============== 8) CENAZE: yaya alay camiye yürür; korna/hız = saygısızlık, eşlik = saygı ===============
EVENT_DEFS.cenaze={w:0.45,ok:function(h){ return h>=10&&h<17; },start:function(E){ var mq=buildings.filter(function(b){ return b.kind==='mosque'; }).sort(function(a,b){ return dist(a.x,a.y,pl.x,pl.y)-dist(b.x,b.y,pl.x,pl.y); })[0]; if(!mq) return false; var mf=frontOf(mq);
  var st=null, path=null; for(var t=0;t<120&&!path;t++){ var a=Math.random()*6.28, r=rnd(260,460), x=pl.x+Math.cos(a)*r, y=pl.y+Math.sin(a)*r, tx=Math.floor(x/T), ty=Math.floor(y/T); if(!(tx>0&&ty>0&&tx<MW-1&&ty<MH-1&&tget(tx,ty)===SIDE)) continue; st={x:(tx+.5)*T,y:(ty+.5)*T}; var P=buildPath(st.x,st.y,mf.x,mf.y); if(!P||P.length<2) continue; var L=0, px=st.x, py=st.y; P.forEach(function(q){ L+=dist(px,py,q[0],q[1]); px=q[0]; py=q[1]; }); if(L>=700&&L<=3200) path=P; } if(!path) return false; E.path=path; E.pi=0; E.trail=[]; E.g=[]; E.mq=mf;
  for(var k=0;k<8;k++){ var p=evPed(st.x,st.y,{col:k<4?'#212121':pick(['#263238','#37474f','#3e2723']),pants:'#111',style:k===2?'kasket':pick(['short','bald','short']),name:k===0?'İmam':null}); p.tabut=(k>=1&&k<=4); E.g.push(p); }
  E.x=st.x; E.y=st.y; E.T=150; E.name='Cenaze alayı'; E.res=0; E.walk=0; return true; },
  upd:function(E,dt){ var g=E.g.filter(alive); if(g.length<3) return false; var w=E.path[E.pi]; if(!w) { if(!E.done){ E.done=true; toast('Cenaze camiye ulaştı. Musalla taşında helallik isteniyor.',2.8); } E.T=Math.min(E.T,8); }
    else { var a=Math.atan2(w[1]-E.y,w[0]-E.x), d=dist(E.x,E.y,w[0],w[1]), sp=28; if(d<6) E.pi++; else { E.x+=Math.cos(a)*sp*dt; E.y+=Math.sin(a)*sp*dt; } E.a=a; }
    E.trail.unshift({x:E.x,y:E.y,a:E.a}); if(E.trail.length>400) E.trail.length=400;
    for(var i=0;i<E.g.length;i++){ var p=E.g[i]; if(!alive(p)) continue; var idx=Math.min(E.trail.length-1,Math.round((i*14+(i>4?10:0))/ (28/60) /60*2)); var tp=E.trail[Math.min(E.trail.length-1,i*16)]; if(!tp) continue; var side=(i%2?1:-1)*(p.tabut?6:9); p.x=tp.x+Math.cos((tp.a||0)+Math.PI/2)*side; p.y=tp.y+Math.sin((tp.a||0)+Math.PI/2)*side; p.a=tp.a||0; p.ph+=dt*4; p.vx=E.done?0:0.001; p.state='talk'; p.talkT=999; if(Math.random()<dt*0.05) say(p,pick(['Allah rahmet eylesin.','Mekânı cennet olsun.','İyi bilirdik...','El-Fâtiha.']),2.4); }
    var dpl=dist(E.x,E.y,pl.x,pl.y);
    if(pl.veh&&dpl<160){ var sp2=Math.hypot(pl.veh.vx,pl.veh.vy); if((pl.veh.hornT>0||sp2>220)&&!E.warned){ E.warned=true; rep('mahalle',-3,'Cenaze alayının yanından korna çalıp hızla geçtin'); say(E.g[0],'Biraz saygı evladım! Cenaze var!',3); toast('Cenazeye saygısızlık — mahalle bunu konuşacak.',2.6); } if(sp2<40) E.res+=dt; }
    else if(!pl.veh&&dpl<70){ E.walk+=dt; if(E.walk>20&&!E.ok){ E.ok=true; rep('mahalle',4,'Cenaze alayına eşlik ettin'); say(E.g[0],'Allah razı olsun evladım. Tanımazdın belki ama geldin.',3); toast('Cenazeye eşlik ettin. "Ölüye saygı, diriye borç." (+itibar)',2.8); mem('Tanımadığın birinin cenazesinde omuz verdin.'); } }
    if(E.res>4&&!E.ok&&!E.warned){ E.ok=true; rep('mahalle',2,'Cenaze geçerken durup bekledin'); toast('Aracını durdurup cenazeyi bekledin. Selam veren oldu.',2.4); }
    E.T-=dt; return E.T>0; },
  end:function(E){ E.g.forEach(function(p){ if(alive(p)){ p.tabut=false; evRelease(p); p.vx=0; } }); }, marker:function(E){ return E.g[0]; } };
// tabut: omuzdaki yeşil örtülü tabut pikseli (alayın ilk 4 taşıyıcısının ortasında)
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push){ for(var i=0;i<streetEvents.length;i++){ var E=streetEvents[i]; if(E.kind!=='cenaze'||!E.trail||!E.trail.length) continue; var tp=E.trail[Math.min(E.trail.length-1,40)]; if(!E._o) E._o={draw:function(c,e,u,v){ var y=v-24; R(c,'#1b1424',u-10,y-1,20,6); R(c,'#1b5e20',u-9,y,18,4); R(c,'#2e7d32',u-9,y,18,1); R(c,'#ffd54f',u-5,y+1,10,1); R(c,'#ffd54f',u-1,y,2,4); }}; push(tp.x,tp.y+2,6,E._o); } });

// =============== 9) DÜĞÜN YOL KESME: para ya da dayak ===============
G.onBoot.push(function(){ var D=EVENT_DEFS.dugun; if(!D) return; var up=D.upd; D.upd=function(E,dt){ if(!E.paid&&!pl.veh&&E.blockT>1.1&&E.dayak===undefined){ E.dayak=Math.random()<0.3; if(E.dayak){ E.paid=true; E.L.halt=true; toast('Damadın arkadaşları arabadan indi: "Yol kesmek mi? Al sana bahşiş!"',2.8); var n=0; for(var i=1;i<E.cars.length&&n<2;i++){ var c=E.cars[i]; if(!c||c.dead) continue; var p=makePed(c.x+rnd(-14,14),c.y+rnd(-14,14),false); p.col='#212121'; p.state='fight'; p.actT=9; p.name='Sağdıç'; say(p,pick(['Damadın yolunu kesen kim lan?!','Bahşiş mi istiyorsun, al bahşiş!']),2.4); n++; } later(10,function(){ if(E.L) E.L.halt=false; }); } } return up.call(this,E,dt); }; });

// =============== 10) SEVGİLİ SİSTEMİ (çoklu: en fazla 3 sevgili, yakalanma riski) ===============
// npc4 sakinlerinden yakın olduğun biriyle (dostluk ≥ 25) "çıkma teklifi"; her sevgilinin kendi buluşma planı, sevgisi ve hafızası var.
// İkinci/üçüncü sevgili = risk: buluşmada öbürü çıkagelebilir, mahalle dedikodusu kulağa gider. Yakalanma sahnesinde seçimin sonucu belirler.
// Sevgi ≥ 70: arandığında saklar (günde bir kez), buluşma +20 can.
var SVL=[['Çay Bahçesi','çay bahçesinde'],['Sahil','sahilde, bankların orada'],['Pastane','pastanede'],['Parkın','parkta, fıskiyenin yanında']];
var SVMAX=3;
if(!M.svs){ M.svs=[]; if(M.sv){ M.svs.push(M.sv); } } M.sv=null; save();
function svs(){ return M.svs; }
function svById(id){ for(var i=0;i<M.svs.length;i++) if(M.svs[i].id===id) return M.svs[i]; return null; }
function svFace(S){ var l=S.look||{}; return {n:S.n,col:l.col||'#c0392b',skin:l.skin||'#f1c9a5',hair:l.hair||'#333',style:l.style==='long'||l.style===5||l.style===6?'long':l.style==='bald'?'bald':'short',tc:'#ff80ab'}; }
function resNear(){ try{ var D=G.npcDbg; if(!D) return null; var MAT=D.MAT(), best=null, bd=46; for(var i=0;i<MAT.length;i++){ var R=MAT[i], p=R.ped; if(!p||p.state==='dead') continue; var d=dist(p.x,p.y,pl.x,pl.y); if(d<bd){ bd=d; best=R; } } return best; }catch(e){ return null; } }
function fOf(R){ try{ return G.npcDbg.st(R).f||0; }catch(e){ return 0; } }
interactProviders.push(function(){ if(pl.veh||busy()||M.svs.length>=SVMAX) return null; var R=resNear(); if(!R||!R.ped||R.age==='yasli'||R.kid||R.married||svById(R.id)) return null; if(fOf(R)<25) return null; return {label:(M.svs.length?'💘 Gizli teklif: ':'Çıkma teklif et: ')+(R.first||R.full||'?'),pri:4.6,x:R.ped.x,y:R.ped.y,fn:function(){ teklif(R); }}; });
function teklif(R){ var p=R.ped, F=face({name:R.full||R.first,col:p.col,skin:p.skin,hair:p.hair,style:p.style}), n=M.svs.length;
  var yes=function(){ var S={id:R.id,n:R.first||R.full,full:R.full||R.first,look:{col:p.col,pants:p.pants,skin:p.skin,hair:p.hair,style:p.style,male:p.male},aff:fOf(R)>=40?40:28,date:null,since:day()}; M.svs.push(S); save();
    toast('💕 Artık '+S.n+' ile birliktesiniz.'+(M.svs.length>1?' ('+M.svs.length+' sevgili — dikkat!)':''),3); mem(S.n+' ile çıkmaya başladın.'+(M.svs.length>1?' Gizli ilişki.':''),true); if(G.defterYaz) defterYaz('Kalp',S.n+' ile çıkmaya başladık.'+(M.svs.length>1?' Kimse bilmiyor. Şimdilik.':''),'sv0'+S.id); planDate(S,10); };
  var L=[['sen','Bak... Uzun zamandır söylemek istiyordum. Bir akşam çay içelim mi? Sadece ikimiz.'],[F,fOf(R)>=40?'...Ben de senin bunu ne zaman soracağını merak ediyordum. Olur.':'Hmm... Seni daha yeni tanıyorum ama... Olur, bir çay içeriz.']];
  if(n>=1){ var names=M.svs.map(function(s){ return s.n; }).join(' ve ');
    L.push([F,'Bir şey soracağım ama. Mahallede '+names+' ile görülmüşsün diyorlar. Biriyle mi birliktesin?',{opts:[
      {t:'"Yok canım, arkadaşız." (yalan)',tag:'Risk ↑',tagc:'#ff7675',mem:'Bu yalan bir gün patlayabilir',fn:function(){ yes(); }},
      {t:'"Evet. Seni üzmek istemem, vazgeçelim."',tag:'Dürüst',tagc:'#7CFC7C',mem:'Mahalle dürüstlüğünü konuşuyor',next:[[F,'...Saygı duyarım. Bunu söyleyen çok az kişi oldu.']],fn:function(){ rep('mahalle',1,'Dürüstlük'); }},
      {t:'"Evet, ama ciddi değil. Sen başkasın."',tag:'Kumar',tagc:'#ffd166',fn:function(){ if(Math.random()<0.45){ talk([[F,'Başkasıyım demek... Peki. Ama bir yalanını yakalarsam biter.']],yes); } else talk([[F,'Ciddi değil mi? O kıza da öyle mi diyorsun? Hayır, teşekkürler.']]); }}]}]);
    talk(L); return; }
  talk(L,yes); }
function planDate(S,delay){ if(!S) return; S.date=null; save(); later(delay||90,function(){ if(M.svs.indexOf(S)<0) return; var c=null; var Ls=SVL.slice(); while(Ls.length&&!c){ var o=Ls.splice(Math.floor(Math.random()*Ls.length),1)[0]; var b=buildings.find(function(b){ return b.name&&b.name.indexOf(o[0].replace('ın',''))>=0; }); var pt=b?frontOf(b):null; if(!pt){ var bs=(G.decor||[]).filter(function(d){ return d.t==='bench'; }); var bn=bs.length?bs[Math.floor(Math.random()*bs.length)]:null; if(bn) pt={x:bn.x,y:bn.y+4}; } if(pt&&dist(pt.x,pt.y,pl.x,pl.y)>300) c={n:o[0],t:o[1],x:pt.x,y:pt.y}; }
  if(!c) return planDate(S,60); S.date={x:c.x,y:c.y,n:c.n,T:300}; save(); if(G.notify) notify('💕 '+S.n,pick(['Bu akşam görüşelim mi? '+c.t+' bekliyorum, 5 dakikaya oradayım.','Canım sıkıldı... '+c.t+' buluşalım mı? Hemen gel ama!','Sana bir şey söyleyeceğim, '+c.t+'. Gelir misin?']),'#ff80ab','sms'); if(G.defterYaz) defterYaz('Kalp','Buluşma: '+c.t+' ('+S.n+').','svd'+S.id); }); }
var SVPS={}; function svPed(S){ var p=SVPS[S.id]; if(!p){ p={key:'sv'+S.id,a:Math.PI/2,ph:0,state:'idle',hp:100,pz:1}; for(var q in S.look) p[q]=S.look[q]; p.name='💕 '+S.n; p.tc='#ff80ab'; SVPS[S.id]=p; pxExtraPeds.push(p); } return p; }
function svHide(S){ var p=SVPS[S.id]; if(p) p.hidden=true; }
updHooks.push(function(dt){ for(var i=M.svs.length-1;i>=0;i--){ var S=M.svs[i], D=S.date; if(!D){ svHide(S); continue; } if(S.scene) continue; D.T-=dt; var p=svPed(S); p.x=D.x; p.y=D.y; p.hidden=false; if(Math.random()<dt*0.2&&dist(p.x,p.y,pl.x,pl.y)<200&&!p.say) say(p,pick(['Nerede kaldın?','Buradayım!','Geldin mi?']),2);
  if(D.T<=0){ S.aff-=15; S.date=null; save(); if(G.notify) notify('💔 '+S.n,pick(['Bir saat bekledim. Bir daha arama.','Gelmeyecektin madem, niye söz verdin?','Peki. Anlaşıldı.']),'#ff5252','sms'); if(S.aff<=0) ayril(S,'Beklettiğin için ayrıldınız.'); else planDate(S,240); } } });
interactProviders.push(function(){ if(pl.veh) return null; for(var i=0;i<M.svs.length;i++){ var S=M.svs[i], p=SVPS[S.id]; if(!S.date||!p||p.hidden||!near(p,40)) continue; return {label:'💕 '+S.n+' ile buluş',pri:7.5,x:p.x,y:p.y,fn:(function(S){ return function(){ buluş(S); }; })(S)}; } return null; });
var KON=[[ 'Bugün işte çok yoruldum. Sen neler yaptın?',[['"Seni düşündüm."',8],['Günün bütün maceralarını anlat',4],['"Hiç, öyle takıldım."',-3]]],
 ['Sence biz... ciddi miyiz?',[['"Benim için çok ciddisin."',10],['"Bakalım, zaman gösterecek."',0],['Konuyu değiştir',-6]]],
 ['Annem seni tanımak istiyor. Pazar kahvaltıya gelir misin?',[['"Tabii, gelirim! Çiçek de alırım."',10],['"Biraz erken değil mi?"',-4],['"Pazar maç var ama..."',-8]]],
 ['Mahallede senin hakkında bir şeyler konuşuyorlar. Doğru mu?',[['Dürüstçe anlat',6],['"Dedikodu bunlar."',1],['Sinirlen',-10]]],
 ['Telefonun hep sessizde. Kiminle yazışıyorsun?',[['Telefonu uzat: "Bak istersen."',9],['"İş arkadaşı."',-2],['"Sana ne?"',-12]]],
 ['Bir gün buradan gitsek... Deniz kenarında küçük bir ev. Ne dersin?',[['"Bahçesi de olsun, domates ekeriz."',10],['"Ben bu şehirsiz yapamam."',-2],['Gül, cevap verme',0]]]];
function tagOf(v){ return v>=8?'Sevgi ↑↑':v>0?'Sevgi ↑':v===0?'Nötr':'Sevgi ↓'; } function tagC(v){ return v>=8?'#ff80ab':v>0?'#ffc1d9':v===0?'#cfd6e2':'#ff7675'; }
function buluş(S){ var p=SVPS[S.id], F=svFace(S); var k=KON[(S.k=(S.k||0)+1)%KON.length];
  // yakalanma kontrolü: başka bir sevgili de varsa
  var others=M.svs.filter(function(o){ return o!==S; }); if(others.length){ var risk=0.12+0.08*(others.length-1), wit=null; others.forEach(function(o){ var r=risk; if(o.date&&dist(o.date.x,o.date.y,pl.x,pl.y)<700) r+=0.45; if(!wit&&Math.random()<r) wit=o; }); if(wit) return yakalandin(S,wit); }
  talk([[F,'Geldin! '+pick(['Az kalsın gidiyordum.','Tam zamanında.','Seni görünce yorgunluğum geçti.'])],[F,k[0],{opts:k[1].map(function(o){ return {t:o[0],tag:tagOf(o[1]),tagc:tagC(o[1]),fn:function(){ S.aff=Math.max(0,Math.min(100,S.aff+o[1])); afterDate(S,F,o[1]); }}; }).concat(money>=120?[{t:'Çiçek ve çikolata ver (₺120)',tag:'Sevgi ↑↑',tagc:'#ff80ab',fn:function(){ money-=120; S.aff=Math.min(100,S.aff+12); afterDate(S,F,12,true); }}]:[])}]]); }
function afterDate(S,F,v,gift){ S.date=null; S.last=day(); save(); pl.hp=Math.min(100,pl.hp+20); talk([[F,v>=8?(gift?'Çiçek mi?! ...Sen var ya. Gel buraya.':'İyi ki varsın, biliyor musun?'):v>=0?'Neyse... Güzel bir akşamdı yine de.':'Bazen seni hiç anlamıyorum.']],function(){ toast((v>=0?'💕 ':'💔 ')+S.n+' · sevgi '+Math.round(S.aff)+'/100',2.6); if(S.aff<=0) ayril(S,'Tartışma büyüdü, ayrıldınız.'); else { if(S.aff>=70&&!S.ilk70){ S.ilk70=1; save(); if(G.defterYaz) defterYaz('Kalp',S.n+': "Başın sıkışırsa bana gel, saklarım seni."','sv70'+S.id); toast('💕 '+S.n+' artık başın sıkıştığında seni saklayacak.',3); } planDate(S,360); } }); }
// ---- YAKALANMA SAHNESİ ----
function yakalandin(S,O){ var pS=SVPS[S.id], pO=svPed(O), FS=svFace(S), FO=svFace(O); S.scene=O.scene=1; if(O.date) O.date=null;
  var a=Math.random()*Math.PI*2; pO.x=pl.x+Math.cos(a)*40; pO.y=pl.y+Math.sin(a)*30; pO.hidden=false; say(pO,'SEN!',2); if(G.cam) cam.shake=Math.min(10,(cam.shake||0)+5); sfx&&sfx('hit');
  var done=function(){ S.scene=O.scene=0; svHide(O); save(); if(G.civilPost) civilPost('@yeditepe_dedikodu',pick(['Bu akşam '+(S.date?S.date.n:'sahil')+'\'de üçlü kriz! Biri bağırdı, biri ağladı, çay ocağı canlı yayın açtı. 🍿','Mahallenin en çok konuşulan ilişkisi bu akşam çöktü. Görgü tanığı simitçi: "Ben simit sattım, bir de dizi izledim."']),{likes:1200+Math.floor(Math.random()*3000)}); rep('mahalle',-2,'Aldatma skandalı'); mem('Aldatırken yakalandın: '+S.n+' ve '+O.n+'.',true); };
  talk([['_','Tam o sırada tanıdık bir ses...'],[FO,'Demek mesajlarıma bu yüzden geç dönüyorsun!'],[FS,'Bu kim?! '+O.n+' mi? Hani "kuzenim" demiştin!'],
    [FO,'Kuzen mi?! Geçen hafta bana yüzük bakıyordun!',{opts:[
      {t:'"Açıklayabilirim!"',tag:'İkisi de kızar',tagc:'#ff7675',next:[[FS,'Açıkla bakalım. Dinliyoruz.'],['sen','Şey... Bu şehirde herkes birbirine benziyor...'],[FO,'Yeter!']],fn:function(){ S.aff-=30; O.aff-=30; }},
      {t:'"Haklısınız. İkinizle de görüşüyordum."',tag:'Dürüst · biri kalabilir',tagc:'#ffd166',mem:'Dürüstlük acıttı ama bir kapı açık bıraktı',next:[[FS,'...En azından yalan söylemedin.'],[FO,'Ben gidiyorum. Bir daha arama.']],fn:function(){ O.aff=0; S.aff-=20; }},
      {t:''+O.n+'\'a: "Sizi tanıyor muyum?"',tag:'Tokat riski',tagc:'#ff5252',next:[[FO,'TANIMIYOR MUSUN?!'],['_','ŞAAAK!']],fn:function(){ O.aff=0; pl.hp=Math.max(1,pl.hp-10); pl.hurt=0.4; if(G.cam) cam.shake=Math.min(12,(cam.shake||0)+9); if(Math.random()<0.5) S.aff=0; else S.aff-=15; }},
      {t:'İkisine de çiçek uzat (₺200)',tag:'Kumar',tagc:'#c39bd3',fn:function(){ if(money>=200) money-=200; if(Math.random()<0.2){ S.aff-=10; O.aff-=10; talk([[FS,'...Bu kadar cesur olmana şaşırdım.'],[FO,'Bu sefer affediyorum. Ama ikimiz de seni izliyoruz.']]); } else { S.aff-=25; O.aff=0; talk([[FO,'Çiçeğini al, kendine dik!']]); } }}]}]],
    function(){ done(); [S,O].forEach(function(x){ if(x.aff<=0) ayril(x,x===O?'Yakalandın. '+x.n+' gitti.':'Yakalandın. '+x.n+' de gitti.'); else { x.date=null; planDate(x,400); } }); }); }
// ---- DEDİKODU: iki+ sevgili varsa her gün küçük risk ----
updHooks.push(function(){ if(M.svs.length<2||busy()) return; var d=day(); if(M.gosD===d) return; M.gosD=d; save(); if(Math.random()>0.22) return;
  var S=M.svs[Math.floor(Math.random()*M.svs.length)], O=M.svs.filter(function(o){ return o!==S; })[0]; if(!O) return; var F=svFace(S);
  if(G.notify) notify('💬 '+S.n,'Bir şey duydum. '+O.n+' diye birinden bahsediyorlar. Arar mısın?','#ffb74d','sms');
  later(6,function(){ if(busy()||M.svs.indexOf(S)<0) return; talk([[F,'Seni '+O.n+' ile görmüşler. Teyzeler balkondan görmüş, fotoğraf bile var. Doğru mu?',{opts:[
    {t:'"Teyzeler her şeyi görür ama yanlış görür."',tag:'%55 inanır',tagc:'#ffd166',fn:function(){ if(Math.random()<0.55){ S.aff-=5; talk([[F,'...Peki. İnanıyorum. Şimdilik.']]); } else { S.aff=0; talk([[F,'Fotoğrafta yüzün net. Elveda.']],function(){ ayril(S,'Dedikodu doğru çıktı.'); }); } }},
    {t:'"Doğru. Ama bitireceğim."',tag:O.n+' gider',tagc:'#7CFC7C',fn:function(){ S.aff-=10; ayril(O,'Birini seçtin: '+S.n+'.'); }},
    {t:'"Evet, ve bitirmeyeceğim."',tag:S.n+' gider',tagc:'#ff7675',fn:function(){ ayril(S,'Açık sözlülüğün bedeli.'); }}]}]]); }); });
function ayril(S,why){ var i=M.svs.indexOf(S); if(i<0) return; mem(S.n+' ile ayrıldınız. '+why,true); if(G.defterYaz) defterYaz('Kalp',S.n+' ile ayrıldık. '+why,'svx'+S.id); toast('💔 '+why,3); M.svs.splice(i,1); save(); var p=SVPS[S.id]; if(p){ p.hidden=true; var j=pxExtraPeds.indexOf(p); if(j>=0) pxExtraPeds.splice(j,1); } delete SVPS[S.id]; }
// sevgi ≥ 70: aranırken (≥2 yıldız) günde bir kez seni saklar (her sevgili ayrı)
updHooks.push(function(){ if((G.heat||0)<2) return; for(var i=0;i<M.svs.length;i++){ var S=M.svs[i]; if(S.aff<70||S.sakla===day()) continue; S.sakla=day(); save(); later(2,function(){ heat=Math.max(0,heat-1.2); if(G.notify) notify('💕 '+S.n,'Arandığını duydum! Bizim apartmanın arka kapısı açık, polis gidene kadar bende kal.','#ff80ab','sms'); }); break; } });
G.sevgiliDbg={list:function(){ return M.svs; },add:function(n,aff){ var S={id:'t'+Math.random(),n:n,full:n,look:{col:'#c0392b',skin:'#f1c9a5',hair:'#111',style:'long',male:false},aff:aff||50,date:null,since:day()}; M.svs.push(S); save(); return S; },date:function(S){ S.date={x:pl.x+30,y:pl.y,n:'Sahil',T:300}; },bulus:function(S){ buluş(S); },caught:function(S,O){ yakalandin(S,O); }};
// =============== 11) NPC'LER ARASI İLİŞKİLER (oyuncudan bağımsız) ===============
// sakinler arasında dostluk/küslük/barışma/nişan; dedikodu ile yayılır, sokakta davranışa yansır (küsler selamlaşmaz, dostlar sohbet eder)
M.rel=M.rel||{}; M.relLog=M.relLog||[];
function rk(a,b){ return a.id<b.id?a.id+'_'+b.id:b.id+'_'+a.id; }
function relGet(a,b){ return M.rel[rk(a,b)]||0; }
function relLog(t){ M.relLog.unshift({t:t,d:day()}); if(M.relLog.length>20) M.relLog.length=20; }
var relT=45; updHooks.push(function(dt){ if(!G.started||!G.npcRes) return; relT-=dt; if(relT>0) return; relT=rnd(60,120); var RES=npcRes(); if(!RES||RES.length<4) return;
  var A=pick(RES), same=RES.filter(function(R){ return R!==A&&R.d===A.d&&!R.kid&&!A.kid; }); if(!same.length) return; var B=pick(same), k=rk(A,B), v=M.rel[k]||0, ev;
  var r=Math.random(), an=A.first, bn=B.first;
  if(v<=-40&&r<0.45){ M.rel[k]=10; ev=an+' ile '+bn+' sonunda barıştı. Kahvede kucaklaştılar, herkes alkışladı.'; }
  else if(v>=60&&r<0.25&&A.male!==B.male&&A.age!=='yasli'&&B.age!=='yasli'&&!A.married&&!B.married){ A.married=B.married=true; M.rel[k]=90; ev=an+' ile '+bn+' nişanlandı! Yüzükler takıldı, mahallede şerbet dağıtıldı.'; if(G.civilPost) civilPost('@'+an.toLowerCase()+'_'+bn.toLowerCase(),'Evet dedi! 💍 Nişanımıza gelen herkese teşekkürler.',{likes:rndi(40,200)}); }
  else if(r<0.5){ M.rel[k]=Math.min(100,v+rndi(15,30)); ev=an+' ile '+bn+(v>20?' artık kanka. Her akşam tavla oynuyorlar.':' tanıştı; aynı takımı tutuyorlarmış.'); }
  else { M.rel[k]=Math.max(-100,v-rndi(25,45)); ev=an+' ile '+bn+' '+pick(['park yeri yüzünden','borç meselesi yüzünden','maç tartışmasında','çocukların kavgası yüzünden','bir dedikodu yüzünden'])+' küstü. Selamı kestiler.'; }
  relLog(ev); save(); try{ var D=G.npcDbg; if(D&&D.rumor) D.rumor('rel'+k,A.d,ev,M.rel[k]>=0,[A,B]); }catch(e){} });
var relB=0; updHooks.push(function(dt){ relB-=dt; if(relB>0||!G.npcDbg) return; relB=2; try{ var MAT=npcDbg.MAT(); for(var i=0;i<MAT.length;i++){ var A=MAT[i], pa=A.ped; if(!pa||pa.state==='dead'||pa.say||dist(pa.x,pa.y,pl.x,pl.y)>360) continue; for(var j=i+1;j<MAT.length;j++){ var B=MAT[j], pb=B.ped; if(!pb||pb.state==='dead'||pb.say) continue; if(dist(pa.x,pa.y,pb.x,pb.y)>70) continue; var v=relGet(A,B); if(v<=-30){ say(pa,pick(['Hıh!','Görmedim say.','Bak bak, kim gelmiş...']),2); pa.a=Math.atan2(pa.y-pb.y,pa.x-pb.x); } else if(v>=30){ say(pa,pick([B.first+'! Akşam tavla var mı?','Selamün aleyküm '+B.first+'!','Nerelerdesin be '+B.first+'?']),2.2); if(Math.random()<0.6) say(pb,pick(['Aleyküm selam!','Akşam kahvede!','Buralardayım abi.']),2); } } } }catch(e){} });
G.mahRelLog=function(){ return M.relLog; };
G.__mah={relT:function(){ relT=0; },M:M,TIP:TIP,BAL:BAL,KAP:KAP,copTalk:copTalk,planDate:planDate,buluş:buluş,teklif:teklif,ogulKur:ogulKur,svPed:svPed,save:save,later:later};
})();

