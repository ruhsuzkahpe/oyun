// spor.js — Demir Spor Salonu: koşu bandı, bench press, dambıl, barfiks, kum torbası. PT Burak program yazar, form düzeltir, tavsiye verir.
// Kazanımlar kalıcı: GÜÇ (yumruk hasarı ↑) ve KONDİSYON (koşu hızı ↑). Günde verim azalır (aşırı antrenman yok). Saat 06:00–24:00 açık.
(function(){ var G=window, IN=G.__interiors; if(!IN||!IN.X) return; var I=IN.X, DEFS=IN.DEFS, PI=Math.PI;
function pk(a){ return (G.pick||function(x){ return x[Math.floor(Math.random()*x.length)]; })(a); }
function hr(){ return G.gameHour?gameHour():12; }
var SP={guc:0,kond:0,gun:-1,setGun:0,pt:-1}; try{ var sv=JSON.parse(localStorage.getItem('ys_spor')||'null'); if(sv) for(var k in sv) SP[k]=sv[k]; }catch(e){}
function save(){ try{ localStorage.setItem('ys_spor',JSON.stringify(SP)); }catch(e){} }
function gun(){ return G.dayCount||0; }
G.sporDbg=SP;
G.gucMul=function(){ return 1+Math.min(60,SP.guc)/100; };          // en çok +%60 yumruk
G.kondMul=function(){ return 1+Math.min(40,SP.kond)/400; };         // en çok +%10 koşu hızı
function kazan(tip,miktar){ if(SP.gun!==gun()){ SP.gun=gun(); SP.setGun=0; } SP.setGun++; var verim=SP.setGun<=4?1:SP.setGun<=7?0.5:0.15, pt=SP.pt===gun()?1.6:1, m=miktar*verim*pt; SP[tip]=Math.round((SP[tip]+m)*10)/10; save(); return {m:m,verim:verim}; }
function seviye(v){ return v<8?'Çaylak':v<20?'Düzenli':v<35?'Formda':v<50?'Kaslı':'Demir Yumruk'; }
// ---------- piksel eşyalar ----------
function regIK(){ var P=G.ICP; if(!P||!P.IK||P.IK.sporBand) return; var X=P.X, Y=P.Y, R=P.R, box3=P.box3, sh=P.sh, glow=P.glow, INK='#120c18';
  P.IK.sporBand=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,5,'#2a2a30','#1a1a20'), u=Math.round((b.x0+b.x1)/2); for(var i=b.x0+2;i<b.x1-2;i+=3) R(c,i,b.yt+1,1,b.yb-b.yt-6,'#3a3a44'); R(c,b.x1-6,b.yt-18,2,18,'#555'); R(c,b.x1-10,b.yt-22,10,6,INK); R(c,b.x1-9,b.yt-21,8,4,'#3dd6ff'); R(e,b.x1-9,b.yt-21,8,4,'rgba(60,210,255,.5)'); };
  P.IK.sporBench=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u-14,v-6,28,4,'#2a2a30'); R(c,u-14,v-7,28,1,'#c0392b'); R(c,u-12,v-2,2,4,'#555'); R(c,u+10,v-2,2,4,'#555'); R(c,u-16,v-16,2,12,'#777'); R(c,u+14,v-16,2,12,'#777'); R(c,u-22,v-15,44,1,'#bbb'); R(c,u-24,v-19,4,9,INK); R(c,u+20,v-19,4,9,INK); R(c,u-23,v-18,2,7,'#444'); R(c,u+21,v-18,2,7,'#444'); };
  P.IK.sporDambil=function(c,e,o){ var b=box3(c,o.x,o.y,o.w,o.d,6,'#3a3a44','#26262c'); for(var i=0;i<6;i++){ var u=b.x0+4+i*Math.floor((b.x1-b.x0-8)/6), s=2+(i>>1); R(c,u,b.yt-4,s,4,INK); R(c,u+s,b.yt-3,3,2,'#999'); R(c,u+s+3,b.yt-4,s,4,INK); } };
  P.IK.sporBarfiks=function(c,e,o){ var u=X(o.x), v=Y(o.y); R(c,u-16,v-44,2,44,'#666'); R(c,u+14,v-44,2,44,'#666'); R(c,u-16,v-44,32,2,'#aaa'); R(c,u-18,v-1,6,2,INK); R(c,u+12,v-1,6,2,INK); };
  P.IK.sporTorba=function(c,e,o){ var u=X(o.x), v=Y(o.y), sw=Math.round(Math.sin((G.time||0)*3+o.x)*(o.hit>0?2:0.6)); R(c,u,v-52,1,12,'#888'); R(c,u-5+sw,v-40,10,26,INK); R(c,u-4+sw,v-39,8,24,'#8a1f1f'); R(c,u-4+sw,v-39,2,24,'#a83232'); R(c,u-4+sw,v-30,8,2,'#111'); R(c,u-4,v-1,8,2,'rgba(0,0,0,.3)'); };
  P.IK.sporAyna=function(c,e,o){ var x0=X(o.x), x1=X(o.x+o.w), y=16; R(c,x0-1,y-1,x1-x0+2,20,INK); R(c,x0,y,x1-x0,18,'#6f8fa3'); R(c,x0+3,y+2,3,14,'rgba(255,255,255,.35)'); R(c,x0+10,y+2,1,14,'rgba(255,255,255,.2)'); };
  P.IK.sporMat=function(c,e,o){ var x0=X(o.x), x1=X(o.x+o.w), y0=Y(o.y), y1=Y(o.y+o.d); R(c,x0,y0,x1-x0,y1-y0,'#2b3a4a'); for(var i=x0;i<x1;i+=8) R(c,i,y0,1,y1-y0,'#22303d'); };
}
var BURAK_TAV=['Isınmadan ağırlığa dokunma, sakatlanırsın kral.','Nefesi tutma! İterken ver, indirirken al.','Protein önemli ama Celal Usta\'nın dürümü protein değil abi.','Kardiyo yapmayan bacak günü kaçırır, bacak günü kaçıran hayatı kaçırır.','Aynaya bakıp poz vermek set sayılmaz.','Su iç. Çay su değildir, Hüseyin abiye de söyledim.','Uyku = kas. Gece 3\'e kadar Cıvıl\'da gezme.','Form her şeydir. Ağırlığı egon değil kasın kaldırsın.','Haftada üç gün yeter, her gün gelip makineye sarılma.','Barfikste sallanma, sirk değil burası.','Kum torbasına vururken bileğini düz tut, yoksa kırılır.','Bench\'te kalçanı kaldırma, köprü kurmuyoruz.','Bugün yorgunsan hafif çalış, hiç gelmemekten iyidir.','Koşu bandında telefona bakma, geçen hafta biri uçtu.'];
var GYM_NPC=['Abi bu bench boş mu?','§Lan bugün göğüs günü, kol günü değil!','Bir set daha... bir set daha...','Aynanın önünden çekilir misin abi, poz veriyorum.','Protein tozum bitti, Burak hocaya bak.','§Ulan bacak günü yine mi geldi?','Bu salonda klima hiç çalışmıyor.','Hocam bu makine nasıl kullanılıyor?','Geçen ay 60 kaldırıyordum, şimdi 80!','Kreatin içip çay mı içilir?'];
function cikis(){ I.exitInterior(); }
DEFS.spor={id:'spor',name:'Demir Spor Salonu',icon:'🏋️',col:'#e74c3c',glow:'rgba(240,90,70,1)',music:'pop',
  isOpen:function(){ var h=hr(); return h>=6; },
  doorLabel:function(){ return this.isOpen()?'Demir Spor Salonu':'Spor Salonu (06:00)'; },
  doorTry:function(){ if(!this.isOpen()){ toast('Salon kapalı. Kapıda: "Burak hoca 06:00\'da burada. Geç kalan şınav çeker."',3); return; } I.enterInterior('spor'); },
  build:function(){ regIK(); var W2=760, H2=460;
    var S={w:W2,h:H2,pad:16,npcs:[],solids:[],acts:[],zoom:1,spawn:{x:380,y:H2-40}};
    S.exit={x:380,y:H2-18,label:'Dışarı çık',fn:cikis};
    S.px={wall:'#3a3f4a',wall2:'#c0392b',pat:'concrete',floor:'#2a2d33',floor2:'#3a3d44',fpat:'concrete',gloss:0.25,amb:'#e8eef4',wains:16,
      walls:[{k:'clock',x:690,y:22}],
      lights:[{k:'pend',x:180,len:14,col:'#f0f6ff',shade:'#222'},{k:'pend',x:380,len:14,col:'#f0f6ff',shade:'#222'},{k:'pend',x:580,len:14,col:'#f0f6ff',shade:'#222'}],
      items:[{k:'sporAyna',x:240,y:2,w:280,solid:false},{k:'sporMat',x:300,y:300,w:160,d:90,solid:false,zb:-9999},
        {k:'sporBand',x:60,y:60,w:70,d:40},{k:'sporBand',x:60,y:140,w:70,d:40},{k:'sporBench',x:300,y:150,solid:false},{k:'sporBench',x:460,y:150,solid:false},
        {k:'sporDambil',x:600,y:60,w:110,d:30},{k:'sporBarfiks',x:660,y:250,solid:false},{k:'sporTorba',x:180,y:320,solid:false},{k:'sporTorba',x:560,y:330,solid:false}]};
    S.solids.push({x:60,y:60,w:70,h:40},{x:60,y:140,w:70,h:40},{x:600,y:60,w:110,h:30});
    S.burak=I.mkNpc({name:'PT Burak',x:420,y:250,col:'#e74c3c',pants:'#111',style:'short',hair:'#1b1b1b',face:PI/2,staff:true,beard:1});
    S.npcs.push(S.burak);
    S.npcs.push(I.mkNpc({x:95,y:150,col:'#2c3e50',pants:'#333',style:'cap',male:true}),I.mkNpc({x:620,y:110,col:'#8e44ad',pants:'#222',style:'long',hair:'#1b1b1b'}),I.mkNpc({x:530,y:360,col:'#27ae60',pants:'#222',style:'bald',male:true}));
    S.update=function(dt){ S.npcs.forEach(function(n){ if(n!==S.burak&&!n.say&&Math.random()<dt*0.05){ n.say=lafT(n,pk(GYM_NPC)); n.sayT=2.6; } }); if(!S.burak.say&&Math.random()<dt*0.03){ S.burak.say=pk(['Hadi hadi, son iki tekrar!','Sırtını düz tut!','Nefes, nefes!','Güzel! Böyle devam!']); S.burak.sayT=2.4; } };
    function egz(label,x,y,a,tip,mik,lines,npc,hold,sit,anim){ S.acts.push({label:label,x:x,y:y,r:44,pri:4,fn:function(){ var I2=IN.INT; if(!I2) return;
      if(SP.gun===gun()&&SP.setGun>=9){ toast('Burak: "Bugünlük yeter kral. Kas dinlenirken büyür. Yarın gel."',3); return; }
      oturStart({x:x,y:y,a:a,dur:9,sit:!!sit,hold:hold||null,anim:anim||null,lines:lines,npc:npc,doneMsg:'Set bitti',end:function(){ var r=kazan(tip,mik); var lb=tip==='guc'?'Güç':'Kondisyon'; toast(lb+' +'+r.m.toFixed(1)+' ('+seviye(SP[tip])+')'+(r.verim<1?' · yorgunluk: verim düştü':'')+(SP.pt===gun()?' · PT programı ×1.6':''),3); if(G.repChange&&Math.random()<0.2) repChange(districtAt(pl.x,pl.y),0.5); }}); }}); }
    egz('Koşu bandı (kondisyon)',95,110,PI/2,'kond',2.2,['Hhh... hhh...','Bir kilometre daha!','Bacaklar yanıyor!','Kulaklıkta arabesk, adımlar hızlı.'],['Telefona bakma, uçarsın!','Ritmi koru!']);
    egz('Bench press (güç)',300,165,-PI/2,'guc',2.0,['Bir... iki... üç...','Hhhh! Son tekrar!','Göğüs yanıyor!'],['Spot atayım mı?','Kalçanı kaldırma!'],null,true);
    egz('Dambıl (güç)',640,110,PI/2,'guc',1.6,['Pazı, pazı!','Hadi bir set daha.','Bu dambıl kaç kilo ya?'],['Sallamadan kaldır!','Aynada kendine aşık olma!'],null,false,'dambil');
    egz('Şınav (kondisyon)',470,392,0,'kond',1.5,['Bir... iki... üç...','Göğüs yere değsin!','Kollar titriyor!'],['Belini düz tut!','Kalçan havada kalmasın!'],null,false,'sinav');
    egz('Barfiks (güç + kondisyon)',660,265,-PI/2,'guc',1.4,['Yukarı... yukarı!','Kollar titriyor!','Bir tane daha!'],['Sallanma!','Çeneni bara değdir!']);
    egz('Kum torbası (güç + kondisyon)',180,345,-PI/2,'kond',1.6,['Pat! Pat! Pat!','Sol, sağ, sol!','Kroşe!'],['Bileğini düz tut!','Ayakların dans etsin!'],'eldiven',false,'yumruk');
    S.acts.push({label:'PT Burak',r:46,pri:3.8,at:function(){ return S.burak; },fn:function(){ burakMenu(); }});
    S.sub=function(){ return 'Güç '+SP.guc.toFixed(1)+' · Kondisyon '+SP.kond.toFixed(1)+' · '+seviye(Math.max(SP.guc,SP.kond)); };
    return S; }};
function lafT(n,t){ return G.lafTemizle?lafTemizle(n,t):String(t).replace(/^§/,''); }
function burakMenu(){ var items=[
   {t:'Tavsiye iste',d:'Burak hoca bilgi dağıtır, bedava',closeAfter:true,fn:function(){ var S=IN.INT&&IN.INT.S; if(S&&S.burak){ S.burak.say=pk(BURAK_TAV); S.burak.sayT=5; } }},
   {t:'Kişisel program yazdır (₺150)',d:SP.pt===gun()?'Bugün programın var: kazanımlar ×1.6':'Bugünkü tüm setlerde kazanım ×1.6',price:150,dis:SP.pt===gun(),closeAfter:true,fn:function(){ if(money<150){ toast('Burak: "Para yoksa şınav var. Yere yat, 20 tane!"',2.8); return; } money-=150; SP.pt=gun(); save(); toast('Burak: "Program hazır! Bugün bench, barfiks, torba. Isınmayı unutma."',3.2); }},
   {t:'Form kontrolü',d:'Burak duruşunu düzeltir (+0.5 güç)',closeAfter:true,fn:function(){ if(SP.formGun===gun()){ toast('Burak: "Bugün kontrol ettik ya, gayet iyisin."',2.4); return; } SP.formGun=gun(); SP.guc+=0.5; save(); toast('Burak: "Dirsekler içeride, sırt düz... İşte böyle! Bak şimdi kas çalışıyor."',3.2); }},
   {t:'Durumum ne hocam?',d:'Güç '+SP.guc.toFixed(1)+' · Kondisyon '+SP.kond.toFixed(1),closeAfter:true,fn:function(){ var m=Math.max(SP.guc,SP.kond); toast('Burak: "'+(m<8?'Daha yolun başındasın ama gelmen bile başarı.':m<20?'Düzenli geliyorsun, belli oluyor!':m<35?'Formdasın kral, mahallede kimse sana bulaşamaz.':'Sen artık benden fazla biliyorsun abi.')+'" (Yumruk +%'+Math.round((gucMul()-1)*100)+', koşu +%'+Math.round((kondMul()-1)*100)+')',4); }}];
  if(G.openMenu) openMenu({title:'🏋️ PT Burak',sub:'"Bahane yok, tekrar var."',items:items}); }
// kapı
G.onBoot.push(function(){ try{ var b=I.pickBuilding(13,0,14,12,'Demir Spor Salonu')||I.pickBuilding(0,0,13,12,'Demir Spor Salonu'); if(b&&IN.visDoor){ IN.visDoor('spor',b); if(G.places) places.push({k:'spor',b:b,x:DEFS.spor.door.x,y:DEFS.spor.door.y,name:'Demir Spor Salonu',col:'#e74c3c'}); } }catch(e){ console.warn('spor kapı',e); } });
})();
