// ===== diva.js — "Aaay ben yapmam!" DİVALAR =====
// Sokakta: parlak kıyafet, güneş gözlüğü, her köşede selfie, her şeye drama (kadın da var, erkek de).
// Direksiyonda: ön kamerada story çekerken şerit değiştirir, frene geç basar, kırmızıda geçer → şehirdeki kazaların çoğu onlardan.
// Kaza yapınca drama + Cıvıl paylaşımı; çarparsan "avukatımla görüşürsün". Gün sonu "Diva kaza raporu" haberi.
(function(){ var G=window;
function pk(a){ return a[Math.floor(Math.random()*a.length)]; }
var NM_F=['Diva Selin','Diva Melis','Diva Ecem','Diva İpek','Diva Su','Diva Lara','Diva Nil'], NM_M=['Diva Kaan','Diva Arda','Diva Efe','Diva Can','Diva Emir'];
var L_WALK=['Aaay, ben yürümem! Taksi çağırın!','Bu sokak enerjimi düşürüyor.','Işık iyi mi? Bir daha çekelim.','Kahve sade mi? Sade kahve içilmez ki!','Story atmadan adım atmam.','Kar mı yağıyor? Saçım!','Ben bunu hak etmiyorum!','Şu kaldırım fotoğrafa uygun değil.','Bu mahallede Wi-Fi yok mu ya?','Aaay martı bana baktı!','Benim enerjim yüksek, sizinki düşük.','Filtresiz çekilmem, söyleyeyim.'];
var L_BUMP=['AAAY! Sen kimsin?! Avukatımla görüşürsün!','Çantama dokundun! Bu çanta senin maaşın!','Beni gördün ve çarptın, inanılmaz!','Dur, bunu story\'e atıyorum!','Tırnağım kırıldı! TIRNAĞIM!'];
var L_CAR=['Story atıyorum, bir saniye!','Aaay ışık kırmızı mıydı?','Selfie modu açık, şerit sonra!','Bu yol çok dar, benim arabam geniş!','Navigasyon "sağ" dedi ama sol daha estetik.','Ruj sürüyorum, dokunmayın!'];
var L_CRASH=['AAAAY! Arabam! Arabamın rengi limited edition!','Benim suçum değil, yol önüme çıktı!','Telefonum düştü, ondan oldu!','Kim koydu bu arabayı buraya?!','Sigortacım nerede?!'];
var CIV_H=['@diva_selin_official','@ecem.glow','@kaan.vibes','@ipek_lux','@lara.aesthetic','@diva_kaza_raporu'];
var DV={kaza:0,gun:-1};
function makeDiva(p){ if(!p||p.cop||p.diva) return; var f=!p.male; p.diva=true; p.divaName=f?pk(NM_F):pk(NM_M); p.col=pk(['#ff4fa3','#ffd23f','#ff2e63','#b388ff','#f2f2f2','#111111','#ffb3d1']); p.pants=pk(['#1b1b22','#f2f2f2','#ff4fa3','#c9a24a']);
  p.hair=f?pk(['#f4e3a1','#ff8fc7','#1b1b1b','#c9a24a','#e8e8ee']):pk(['#1b1b1b','#f4e3a1','#6b4a2b']); p.style=f?'long':'short'; p.sp=(p.sp||40)*0.8; p.sun=1; p.divaT=Math.random()*8; }
G.onBoot.push(function(){ var oM=G.makePed; if(!oM) return; G.makePed=function(x,y,cop){ var p=oM.apply(this,arguments); try{ if(!cop&&p&&p.age!=='yasli'&&!p.vendor&&Math.random()<0.06) makeDiva(p); }catch(e){} return p; }; });
// yaya diva davranışı: selfie molası + laf
updHooks.push(function(dt){ if(!G.started) return; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(!p.diva||p.state==='dead'||p.storyAI) continue; p.divaT-=dt;
    if(p.selfie>0){ p.selfie-=dt; p.state='talk'; p.talkT=0.5; if(Math.random()<dt*1.2&&G.addPart) addPart(p.x+6,p.y-18,0,0,0.12,5,'#ffffff',0); if(p.selfie<=0){ p.state='walk'; } }
    if(p.divaT<=0){ p.divaT=7+Math.random()*10; var d=Math.hypot(p.x-pl.x,p.y-pl.y); if(d<380){ if(Math.random()<0.45){ p.selfie=2.5; say(p,pk(['*selfie* ✨','Bir daha! Yandan!','Filtre: Yeditepe Gold','Bu açı benim açım 📸']),2.2); } else say(p,pk(L_WALK),2.8); } }
    // oyuncu çarparsa (yaya) dram
    if(!pl.veh&&Math.hypot(p.x-pl.x,p.y-pl.y)<14&&G.ctlRunning&&!(p.bumpT>0)){ p.bumpT=8; say(p,pk(L_BUMP),3); if(Math.random()<0.35&&G.civilPost) civilPost(pk(CIV_H),'Bugün sokakta biri bana ÇARPTI. Özür bile dilemedi. Enerjim bozuldu, bugünlük içerik yok. 💅',{likes:200+Math.floor(Math.random()*900)}); }
    if(p.bumpT>0) p.bumpT-=dt; } });
// direksiyonda diva
function divaCar(v){ return v&&v.diva; }
G.onBoot.push(function(){ var oA=G.aiDrive; if(!oA) return; G.aiDrive=function(v,dt){ oA.apply(this,arguments); if(!v.diva||v.driver!=='npc'||!v.inp) return;
    v.dT=(v.dT||0)-dt; if(v.dT<=0){ v.dT=v.distract>0?3+Math.random()*5:2+Math.random()*4; v.distract=v.distract>0?0:1.6+Math.random()*2.4; if(v.distract>0&&Math.hypot(v.x-pl.x,v.y-pl.y)<500) G.vehSay&&vehSay(v,pk(L_CAR),2.4); }
    if(v.distract>0){ v.distract-=dt; var tt=(G.time||0)*2.2+v.id*10; v.inp.str=Math.max(-1,Math.min(1,v.inp.str+Math.sin(tt)*0.55)); if(v.inp.hb){ v.inp.hb=0; v.inp.thr=Math.max(v.inp.thr,0.35); } if(Math.random()<dt*0.3) v.inp.thr=1; }
    // kaza algısı
    if(v._lhp===undefined) v._lhp=v.hp; if(v.hp<v._lhp-6){ divaCrash(v); } v._lhp=v.hp; }; });
function divaCrash(v){ if(v.crashT>(G.time||0)) return; v.crashT=(G.time||0)+6; var d=G.dayCount||0; if(DV.gun!==d){ DV.gun=d; DV.kaza=0; } DV.kaza++; G.DIVA_KAZA=DV;
  if(Math.hypot(v.x-pl.x,v.y-pl.y)<600){ G.vehSay&&vehSay(v,pk(L_CRASH),3); }
  if(Math.random()<0.4&&G.civilPost) civilPost(pk(CIV_H),pk(['Kaza yaptım ama saçım bozulmadı, önemli olan bu 💅 #DivaDrive','Bir araba önüme çıktı ve mahvoldum. Sigortacım cevap vermiyor. #Yeditepe','Kaza anını çekemedim, çok üzgünüm. Tekrar mı yapsam? 🤳','Polis "ehliyet" dedi, ben "imza mı?" sandım. 😅']),{likes:300+Math.floor(Math.random()*2500)});
  if(DV.kaza===5&&G.haber) try{ haber('Yeditepe\'de bugünkü kazaların çoğunun sürücüsü "story çekiyordum" dedi','Trafik','Emniyet: "Direksiyonda selfie çekmeyin. Ciddiyiz. Gerçekten."'); }catch(e){} }
// trafikteki araçların bir kısmı diva kullanır (kentli modeller daha olası)
updHooks.push(function(){ for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(v._dvChk||v.driver!=='npc') continue; v._dvChk=1; if(v.type==='polis'||v.type==='otobus'||v.type==='dolmus'||v.type==='ambulans'||v.type==='taksi') continue; var pr=v.type==='super'?0.6:v.type==='spor'||v.type==='hatch'?0.22:0.08; if(Math.random()<pr){ v.diva=true; v.divaPink=Math.random()<0.4; if(v.divaPink&&(v.type==='hatch'||v.type==='araba')){ v.color='#ff6fb5'; v.sprite=null; } } } });
// diva aracı üzerinde küçük telefon ışığı (gece ön kamera parıltısı)
if(G.PX&&PX.labelHooks) PX.labelHooks.push(function(){ for(var i=0;i<vehicles.length;i++){ var v=vehicles[i]; if(!v.diva||!(v.distract>0)) continue; if(Math.hypot(v.x-pl.x,v.y-pl.y)>520) continue; if(!G.w2s) break; var p=w2s(v.x,v.y); ctx.fillStyle='rgba(180,220,255,'+(0.6+0.4*Math.sin((G.time||0)*12))+')'; ctx.fillRect(p[0]-2,p[1]-(PX.K||3)*10,4,5); ctx.fillStyle='#ff4fa3'; ctx.font='bold 9px system-ui'; ctx.textAlign='center'; ctx.fillText('🤳',p[0],p[1]-(PX.K||3)*12); } });
G.divaDbg={make:makeDiva,crash:divaCrash,st:DV};
})();
