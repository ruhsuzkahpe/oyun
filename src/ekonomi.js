/* Yeditepe Sokakları — Madde 4: yaşayan ekonomi.
   Her dükkânın sağlığı (müşteri, mahalle itibarı, olaylar), haftalık kira artışı, kapanan / devren kiralık dükkânlar,
   el değiştiren işletmeler (çelenkli açılış), çete haracı yüzünden kepenk (oyuncu kovalayabilir), ortaklık + günlük kâr payı,
   oyuncunun mahallede iyilikleri bölgeyi canlandırır. Kayıt: localStorage 'yeditepe_eko_v1'. */
(function(){ var G=window, KEY='yeditepe_eko_v1';
var E=G.EKO={s:{},day:-1,ort:{},log:[]};
try{ var s0=JSON.parse(localStorage.getItem(KEY)||'null'); if(s0) for(var k in s0) E[k]=s0[k]; }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(E)); }catch(e){} }
function R(c,col,x,y,w,h){ c.fillStyle=col; c.fillRect(x,y,w,h); }
function hash(s){ var h=0; s=String(s); for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h); }
var PUB=/Apt|Hastane|Emniyet|Okul|Cami|Stad|Belediye|Karakol|Lise|Şantiye|Banka|Holding|Gazetesi|Garaj|Depo|Salonu|Tapu|Çarşı|Otel|Hamam/;
var LIST=null; function shops(){ if(LIST) return LIST; LIST=[]; buildings.forEach(function(b){ if(!b.name||b.place||b.kind==='fountain'||PUB.test(b.name)) return; var f=frontOf(b); var id=b.name+'@'+Math.round(b.x/10); b._eko=id; LIST.push({id:id,b:b,n:b.name,x:f.x,y:f.y,d:districtAt(f.x,f.y)}); if(!E.s[id]) E.s[id]={h:55+hash(id)%35,kira:Math.round((3000+hash(id)%5000)/100)*100,st:'acik',sahip:null,t:0}; }); return LIST; }
G.ekoShop=function(b){ shops(); return b&&b._eko?E.s[b._eko]:null; };
function ilk(n){ return n.split(' ')[0]; }
var SAHIP=['Yaşar Bey','Nurten Hanım','Kürt Mehmet','Rizeli Temel','Saffet Usta','Ayten Abla','Bayram Usta','Sevda Hanım','Cemil Usta','Hatice Teyze'];
function haber(t,b,kat){ if(G.haber) try{ G.haber(t,b,kat||'Ekonomi',{key:'eko'+hash(t)}); }catch(e){} }
function log(t){ E.log.unshift({t:t,d:G.dayCount||0}); if(E.log.length>30) E.log.length=30; if(G.olayYaz) olayYaz('eko',t,{}); }
// ---- günlük tik ----
function tick(){ var L=shops(), d=G.dayCount||0, closed=0, opened=0, msgs=[];
  L.forEach(function(S){ var st=E.s[S.id]; var rep=G.repGet?repGet(S.d):0; var olay=(G.ORG&&ORG.olDay===d-1)?(ORG.ol||0):0;
    var drift=(rep*0.05)+(Math.random()*10-5)-olay*2-(st.kira>7000?2:0)+(E.ort[S.id]?2:0); st.h=Math.max(0,Math.min(100,st.h+drift));
    if(d%7===0&&st.st==='acik'){ st.kira=Math.round(st.kira*(1.03+Math.random()*0.05)/100)*100; }
    if(st.st==='acik'&&st.h<18&&Math.random()<0.6){ st.st='devren'; st.t=d; closed++; msgs.push(S.n); log(S.n+' kepenk kapattı: "Kira '+fmtMoney(st.kira)+' oldu, müşteri yok." Camda DEVREN KİRALIK yazısı.'); if(E.ort[S.id]){ if(G.notify) notify(S.n,'Ortak, kötü haber: kepengi indiriyoruz. Sermayeni kurtarmak için bir el atarsan belki döneriz...','#e67e22','sms'); } }
    else if(st.st==='devren'&&d-st.t>=2&&(Math.random()<0.35+rep*0.004)){ st.st='acik'; st.h=55; st.sahip=SAHIP[hash(S.id+d)%SAHIP.length]; st.yeni=d; opened++; log(S.n+' el değiştirdi: yeni sahibi '+st.sahip+'. Kapıda çelenkler, "Hayırlı olsun!"'); }
    else if(st.st==='harac'&&d-st.t>=3){ st.st='devren'; st.t=d; log(S.n+' haraç yüzünden tamamen kapandı.'); } });
  // çete haracı: liman/çarşı semtlerinde ara sıra bir dükkân haraç yüzünden kapanır (oyuncu kurtarabilir)
  var weak=L.filter(function(S){ var st=E.s[S.id]; return st.st==='acik'&&/Liman|Çarşı/.test(S.d||''); }); if(weak.length&&Math.random()<0.5){ var S=weak[hash('h'+d)%weak.length], st=E.s[S.id]; st.st='harac'; st.t=d; log(S.n+' çete haracı yüzünden kepenk indirdi. Kapıda iki kabadayı bekliyor.'); haber('Haraç korkusu: '+S.n+' kepenk indirdi','Esnaf "her hafta biri geliyor" diyor. Polis "şikâyet yok" diyor.','Asayiş'); }
  if(closed) haber('Esnaf zor günde: '+closed+' dükkân kapandı',msgs.slice(0,3).join(', ')+(msgs.length>3?' ve diğerleri':'')+'. Kiralar bu hafta yine arttı.');
  if(opened) haber('Mahallede yeni açılışlar','Kapanan '+opened+' dükkân yeni sahipleriyle açıldı. Çelenkler kapıda.');
  // ortaklık kâr payı
  var top=0, det=[]; for(var id in E.ort){ var o=E.ort[id], st2=E.s[id]; if(!st2) continue; var pay=st2.st==='acik'?Math.round(o.yat*0.05*(st2.h/70)):0; top+=pay; o.top=(o.top||0)+pay; det.push(id.split('@')[0]+' '+fmtMoney(pay)); }
  if(top>0){ money+=top; if(G.notify) notify('Ortaklıklar','Günlük kâr payın: '+fmtMoney(top)+' ('+det.join(', ')+')','#2ecc71','sms'); }
  E.day=d; save(); return {closed:closed,opened:opened,pay:top}; }
updHooks.push(function(){ if(!G.started) return; var d=G.dayCount||0; if(E.day<0){ E.day=d; save(); return; } if(d!==E.day) tick(); });
// ---- menü/iç mekân: kapalı dükkân açılmaz ----
function nearShop(r){ var L=shops(), best=null, bd=r||150; for(var i=0;i<L.length;i++){ var S=L[i], dd=dist(S.x,S.y,pl.x,pl.y); if(dd<bd){ bd=dd; best=S; } } return best; }
G.onBoot.push(function(){ var om=G.openMenu; if(om) G.openMenu=function(m){ try{ if(m&&m.title&&!pl.veh){ var S=nearShop(150); if(S&&m.title.indexOf(ilk(S.n))>=0){ var st=E.s[S.id]; if(st.st!=='acik'){ toast(S.n+': '+(st.st==='harac'?'kepenk inik. Kapıda kabadayılar bekliyor.':'kepenk kapalı — camda "DEVREN KİRALIK" yazıyor.'),2.8); return; } if(st.yeni&&(G.dayCount||0)-st.yeni<3) m.sub='🎉 Yeni işletme · sahibi '+st.sahip+' · "Hayırlı olsun, açılışa özel ikram!"'; } } }catch(e){} return om.apply(this,arguments); };
  var I=G.__interiors; if(I&&I.DEFS) for(var k in I.DEFS){ (function(D){ var dt=D.doorTry; if(!dt||!D.door) return; D.doorTry=function(){ var S=null, L=shops(); for(var i=0;i<L.length;i++){ if(dist(L[i].x,L[i].y,D.door.x,D.door.y)<90&&D.name&&L[i].n.indexOf(ilk(D.name))>=0){ S=L[i]; break; } } if(S&&E.s[S.id].st!=='acik'){ toast(D.name+' kapalı: '+(E.s[S.id].st==='harac'?'haraç yüzünden kepenk inik.':'devren kiralık.'),2.6); return; } return dt.apply(this,arguments); }; })(I.DEFS[k]); } });
// ---- haraççıları kovala: haraç dükkânının önünde iki kabadayı ----
var THUG={}; updHooks.push(function(){ if(!G.started||(G.frame||0)%15) return; shops().forEach(function(S){ var st=E.s[S.id]; if(st.st!=='harac'){ if(THUG[S.id]){ THUG[S.id].forEach(function(p){ p.ev=false; }); delete THUG[S.id]; } return; } var dd=dist(S.x,S.y,pl.x,pl.y); if(dd>500||THUG[S.id]) return; var g=[]; for(var i=0;i<2;i++){ var p=makePed(S.x+(i?14:-14),S.y+8,false); p.state='talk'; p.talkT=999; p.ev=true; p.col='#212121'; p.pants='#111'; p.style='bald'; p.name='Kabadayı'; p.harac=S.id; g.push(p); } THUG[S.id]=g; });
  for(var id in THUG){ var g=THUG[id], al=g.filter(function(p){ return p.state!=='dead'&&peds.indexOf(p)>=0&&!p.fled; }); var S=null; shops().some(function(x){ if(x.id===id){ S=x; return true; } }); if(!S) continue; if(!al.length||g.every(function(p){ return p.state==='dead'||p.state==='flee'||peds.indexOf(p)<0; })){ var st=E.s[id]; st.st='acik'; st.h=Math.min(100,st.h+30); delete THUG[id]; if(G.rep2){ rep2('esnaf',6,S.n+'\'nin haraççılarını kovdun'); rep2('yeralti',-4,'Haraççılara bulaştın'); } toast(S.n+' kepengi kaldırdı! Esnaf: "Bu iyiliğini unutmayız."',3); log(S.n+'\'nin kapısındaki haraççıları sen kovdun; dükkân yeniden açıldı.'); if(G.ORG) { ORG.disc[S.n]=1; try{ localStorage.setItem('yeditepe_org_v1',JSON.stringify(ORG)); }catch(e){} } save(); }
    else if(dist(S.x,S.y,pl.x,pl.y)<70&&!pl.veh) al.forEach(function(p){ if(p.state==='talk'&&!p._warn){ p._warn=1; say(p,pick(['Ne bakıyorsun? Yürü git.','Burası bizim, kardeş. Sen yoluna.']),2.4); } }); } });
// ---- ortaklık ----
interactProviders.push(function(){ if(pl.veh||!G.started||(G.curM&&curM())) return null; var S=nearShop(46); if(!S) return null; var st=E.s[S.id]; if(st.st==='harac') return null;
  if(st.st==='devren') return {label:'Devral: '+S.n+' ('+fmtMoney(st.kira*3)+')',pri:3.1,x:S.x,y:S.y,fn:function(){ var c=st.kira*3; if(money<c){ toast('Devir için '+fmtMoney(c)+' gerekiyor.',2.4); return; } money-=c; st.st='acik'; st.h=60; st.sahip='Sen'; st.yeni=G.dayCount||0; E.ort[S.id]={yat:c*1.6,top:0,gun:G.dayCount||0}; save(); toast(S.n+' artık senin! Çelenkler yolda. Günlük kâr payı SMS ile gelecek.',3.2); log(S.n+'\'yi devraldın.'); if(G.rep2) rep2('esnaf',5,S.n+'\'yi kapanmaktan kurtardın'); if(G.defterYaz) defterYaz('Ekonomi',S.n+' — devraldım. Kira '+fmtMoney(st.kira)+'.','eko_'+S.id); }};
  if(E.ort[S.id]){ var o=E.ort[S.id]; return {label:'Ortaklık: '+S.n+' · sağlık %'+Math.round(st.h),pri:2.9,x:S.x,y:S.y,fn:function(){ openMenu({title:'Ortaklık — '+S.n,sub:'Yatırım '+fmtMoney(o.yat)+' · toplam kâr '+fmtMoney(o.top||0)+' · kira '+fmtMoney(st.kira)+'/ay · sağlık %'+Math.round(st.h),col:'#2ecc71',items:[{t:'Sermaye ekle (+₺1.000)',d:'Sağlık +12, kâr payı artar',price:1000,fn:function(){ o.yat+=1000; st.h=Math.min(100,st.h+12); save(); toast('Sermaye eklendi. Dükkân nefes aldı.',2); }},{t:'Vitrini yenile (₺400)',d:'Sağlık +8',price:400,fn:function(){ st.h=Math.min(100,st.h+8); save(); toast('Vitrin pırıl pırıl.',2); }}]}); }}; }
  var cost=Math.max(1500,Math.round(st.kira*0.6/100)*100); if(st.h<35) return null; return {label:'Ortak ol: '+S.n+' ('+fmtMoney(cost)+')',pri:2.9,x:S.x,y:S.y,fn:function(){ if(G.showDialog) showDialog([[{n:(st.sahip||'Dükkân sahibi'),col:'#795548',skin:'#d7a37b',hair:'#333',style:'short',tc:'#ffd166'},'Ortak mı olmak istiyorsun? Kira '+fmtMoney(st.kira)+' oldu, işler '+(st.h>65?'iyi gidiyor':'eh işte')+'. '+fmtMoney(cost)+' koyarsan her gün kârdan pay alırsın.',{opts:[{t:'Anlaştık ('+fmtMoney(cost)+')',fn:function(){ if(money<cost){ toast('Paran yetmiyor.',2); return; } money-=cost; E.ort[S.id]={yat:cost,top:0,gun:G.dayCount||0}; st.h=Math.min(100,st.h+6); save(); toast('Artık '+S.n+' ortağısın. Günlük kâr payı SMS ile gelecek.',3); log(S.n+' ile ortak oldun ('+fmtMoney(cost)+').'); if(G.rep2) rep2('esnaf',3,S.n+' ile ortaklık'); if(G.defterYaz) defterYaz('Ekonomi',S.n+' — ortaklık, '+fmtMoney(cost)+'.','eko_'+S.id); }},{t:'Düşüneyim',fn:function(){}}]}]]); }}; });
// ---- piksel: devren kiralık / haraç / çelenk ----
if(G.PX&&PX.itemHooks) PX.itemHooks.push(function(push,x0,y0,x1,y1){ var L=shops(), d=G.dayCount||0; for(var i=0;i<L.length;i++){ var S=L[i]; if(S.x<x0-30||S.x>x1+30||S.y<y0-30||S.y>y1+30) continue; var st=E.s[S.id]; var yeni=st.yeni!=null&&d-st.yeni<3&&st.st==='acik'; if(st.st==='acik'&&!yeni) continue; if(!S._o) S._o={S:S,draw:drawSign}; push(S.x,S.y+2,4,S._o); } });
function drawSign(c,e,u,v,night,o){ var st=E.s[o.S.id], d=G.dayCount||0;
  if(st.st==='devren'){ R(c,'#1b1424',u-11,v-22,22,12); R(c,'#f5f5f5',u-10,v-21,20,10); R(c,'#d32f2f',u-10,v-21,20,3); R(c,'#d32f2f',u-8,v-16,16,1); R(c,'#d32f2f',u-8,v-14,12,1); R(c,'#455a64',u-1,v-10,2,9); }
  else if(st.st==='harac'){ R(c,'#1b1424',u-10,v-18,20,8); R(c,'#ffeb3b',u-9,v-17,18,6); for(var k=-9;k<9;k+=4) R(c,'#1b1424',u+k,v-17,2,6); }
  else { for(var j=0;j<2;j++){ var x=u-10+j*20; R(c,'#1b1424',x-4,v-20,9,10); R(c,j?'#e91e63':'#ffeb3b',x-3,v-19,7,7); R(c,'#ffffff',x-1,v-17,3,3); R(c,'#2e7d32',x-3,v-13,7,1); R(c,'#5d4037',x-1,v-10,1,9); R(c,'#5d4037',x+1,v-10,1,9); } } }
updHooks.push(function(){ var m=G.pxActorMarks; if(!m) return; for(var id in THUG){ THUG[id].forEach(function(p){ if(p.state!=='dead'&&dist(p.x,p.y,pl.x,pl.y)<520) m.push({o:p,ch:'!',col:'#ff5252'}); }); } });
G.__eko={E:E,tick:tick,shops:shops,save:save};
})();

