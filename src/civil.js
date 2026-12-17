// ===== Cıvıl — şehrin sosyal medya uygulaması (kurgusal) =====
'use strict';
var civilPosts=[], civilUnread=0, civilOpen=false, civilScroll=0, civilNote=null, civilNoteT=0, civilAmbT=40, lastCrimeKind=null, fame=0;
var CIV_HANDLES=['meraklı_ayşe','yeditepeli_34','simitsever','kedici_nur','trafikte_ömür','sahil_cemo','emekli_rasim','gece_kuşu','dolmuşçu_yaşar','çaycı_hasan','öğrenci_ece','martı_gözlemcisi','kasketli_veli','mahalle_muhtarı_değil','foto_deniz'];
var CIV_TPL={
  jack:['Adam güpegündüz arabayı aldı gitti!! {d} neresi burası?','Biri arabadan şoförü indirip bindi, dizi çekimi sandım.','{s} üzerinde araba gasbı! Kimse bir şey demedi, ben de demedim.'],
  shot:['{s} tarafında silah sesleri! Evden çıkmayın.','Patlama mı havai fişek mi anlamadım, ama koştum.','{d} artık eskisi gibi değil...'],
  kill:['Gözümün önünde oldu, hâlâ titriyorum. {s}','Ambulans çağırın! {d}','{d} eskiden ne sakin yerdi...'],
  crash:['Biri arabayla resmen uçtu. Ehliyeti sınavsız mı aldı?','{s} kavşağında kaza, trafik kilit!','Kaporta sesi geldi, çay bardağım titredi.'],
  boom:['ARABA PATLADI!! {d} film seti mi?','Bum diye bir ses, sonra alev! Herkes iyi mi?','Patlamayı videoya aldım, 4K değil ama.'],
  hurt:['Biri yumruk yumruğa kavga ediyor, {s}','Sokakta dövüş! Kimse ayırmıyor.']
};
var CIV_AMB=['Trafik yine kilit. Dolmuşta doğum günümü kutladık.','Simit 5 lira olmuş, kimse bir şey demiyor.','Kedi yine arabamın üstünde uyuyor, kaldırmaya kıyamadım.','Martı simidimi kaptı, uçarken bana baktı. Saygısız.','Beton Bülent çarşıya AVM yapacakmış. Çarşı esnafı ayakta!','Vapur kaçtı, ben de kaçtım hayattan.','Çay ocağındaki Hüseyin Abi yine siyaset konuşuyor.','Bugün otobüs tam zamanında geldi. Hasta mıyım?','Gece gece köpekler korosu. Sabah konserim var arkadaşlar.','{d} sahilde gün batımı. Filtre yok.','Berber "biraz alalım" dedi, kel kaldım.','Kayıp: gri tekir, adı Paşa. Görenler mama versin, getirmesin, zaten dönüyor.','Mahallede biri sabah 7\'de matkapla duvar deliyor. Kimsin sen?','Evden çalışıyorum ama ev benden çalışıyor.','Komşu teyze yine balkondan sepet sarkıttı, ekmek aldım.','Taksici "yol yapımı var" dedi, 3 tur attık.'];
var CIV_CMT=['Polis nerede?','{d}\'de normal bir salı.','Video titriyor kardeşim.','Plakayı çeksene abi!','Konum?','Yine mi {d}...','Benim kuzen de görmüş.','Hahaha','Kanka bu sen misin?','Ses çok kötü.','Allah korusun.','Fake bu.','Dizi çekimi bence.','Ben oradaydım!!','Kaydet kaydet!','Ekşi\'de konu açıldı bile.'];
var CIV_GOODCMT=['Helal olsun!','Hala iyi insanlar var.','Bu kişiye bir çay ısmarlanmalı.','Ağladım şu an.','Mahallenin gururu!'];
var _bags={};
function bagPick(k,arr){ var b=_bags[k]; if(!b||!b.length){ b=_bags[k]=arr.slice().sort(function(){return Math.random()-.5;}); } return b.pop(); }
function civTime(){ var m=floor(clockMin)%1440; return (m/60|0)+':'+('0'+(m%60)).slice(-2); }
function civFill(t,x,y){ return t.replace(/\{d\}/g,districtAt(x||pl.x,y||pl.y)).replace(/\{s\}/g,streetAt(x||pl.x,y||pl.y)); }
function civilPost(author,text,opt){
  opt=opt||{}; var good=!!opt.good;
  var likes=opt.likes||rndi(3,40)+floor(fame*rnd(5,25)), cm=[];
  var n=rndi(1,3); for(var i=0;i<n;i++) cm.push({a:'@'+pick(CIV_HANDLES),t:civFill(pick(good?CIV_GOODCMT:CIV_CMT))});
  var P={a:author.charAt(0)==='@'?author:'@'+author,t:text,likes:likes,tm:civTime(),cm:cm,player:!!opt.player,col:opt.col||pick(['#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6','#1abc9c','#e67e22'])};
  civilPosts.unshift(P); if(civilPosts.length>40) civilPosts.pop();
  if(!civilOpen){ civilUnread++; civilNote=P; civilNoteT=3; }
  if(window.sfx) tone(1400,0.05,'sine',0.025);
  return P;
}
eventListeners.push(function(kind,x,y,sev,byPlayer){ if(byPlayer){ lastCrimeKind={k:kind,x:x,y:y,t:time}; } });
function civilFromFilm(p){
  var lc=lastCrimeKind, k=(lc&&time-lc.t<20)?lc.k:'crash'; var tp=CIV_TPL[k]||CIV_TPL.crash;
  fame+=({kill:1,boom:1,shot:0.6,jack:0.5}[k]||0.2);
  var handle=(p.name||'anonim').toLowerCase().replace(/[^a-zçğıöşü]/g,'')+'_'+rndi(1,99);
  var P=civilPost(handle,civFill(pick(tp),p.x,p.y)+(fame>4&&Math.random()<.5?' Yine o adam!!':''),{likes:rndi(20,300)+floor(fame*40)});
  if(fame>6&&Math.random()<.4) P.cm.push({a:'@yeditepe_haber',t:'Şehrin gizemli kişisi yine iş başında. Kim bu adam?'});
}
// günlük ambiyans paylaşımları
updHooks.push(function(dt){
  if(civilNoteT>0) civilNoteT-=dt;
  civilAmbT-=dt; if(civilAmbT<=0){ civilAmbT=rnd(55,110); civilPost(pick(CIV_HANDLES),civFill(bagPick('amb',CIV_AMB))); }
  fame=max(0,fame-dt*0.002);
  // tanınma
  if(fame>2.5&&Math.random()<dt*0.05){ for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.say||p.state!=='walk'||p.vendor) continue; if(dist(p.x,p.y,pl.x,pl.y)<90){ say(p,pick(['Sen Cıvıl\'daki adamsın!','Abi bir selfie?','Videonu izledim, efsanesin! Ya da korkunç.','Annem seni Cıvıl\'da gördü!','Takip ediyorum seni, bilesin.']),3); if(p.pers==='korkak'){ p.state='flee'; p.fear=3; p.tx=pl.x; p.ty=pl.y; } break; } } }
});
function civilAmbient(kind){ if(kind==='rage') civilPost(pick(CIV_HANDLES),pick(['Trafikte biri arabadan inip bağırmaya başladı. Yeditepe klasiği.','Korna sesinden kulaklarım çınlıyor.'])); }
// ---- arayüz ----
function civBtnRect(){ return {x:W/2-44,y:6,w:88,h:28}; }
function inRect(x,y,r){ return x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h; }
var civPhone=null;
function civToggle(o){ civilOpen=(o===undefined)?!civilOpen:o; paused=civilOpen; if(civilOpen){ civilUnread=0; civilScroll=0; civilNoteT=0; } if(window.held){ held.attack=held.enter=held.run=false; } stick=null; }
uiTaps.push(function(x,y){
  if(!started) return false;
  if(civilOpen){ return civTap(x,y); }
  if(inRect(x,y,civBtnRect())){ civToggle(true); return true; }
  return false;
});
window.addEventListener('keydown',function(e){ var k=(e.key||'').toLowerCase(); if(!started) return; if(k==='c') civToggle(); else if(civilOpen&&(k==='arrowdown'||k==='s')) CV.sy+=80; else if(civilOpen&&(k==='arrowup'||k==='w')) CV.sy=Math.max(0,CV.sy-80); else if(civilOpen&&k==='escape') civToggle(false); });
cv.addEventListener('mousedown',function(e){ for(var u=0;u<uiTaps.length;u++) { var q=scr2g(e.clientX,e.clientY); if(uiTaps[u](q.x,q.y)) return; } });
function civBird(x,y,s,col){ if(window.VARLIK&&VARLIK.hazir('telefon')){ var z=Math.round(18*s); VARLIK.ciz(ctx,'telefon','app_civil',x-z/2,y-z/2,z,z); return; } ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.fillStyle=col||'#fff'; ctx.beginPath(); ctx.ellipse(0,1,6,4.5,0,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(5,-3,3.2,0,TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(7.5,-3.5); ctx.lineTo(11,-2.5); ctx.lineTo(7.5,-1.5); ctx.fill(); ctx.beginPath(); ctx.moveTo(-5,0); ctx.lineTo(-10,-4); ctx.lineTo(-7,2); ctx.fill(); ctx.restore(); }
function civWrap(t,maxw,font){ ctx.font=font; var w=t.split(' '),L=[],c=''; for(var i=0;i<w.length;i++){ var tt=c?c+' '+w[i]:w[i]; if(ctx.measureText(tt).width>maxw&&c){ L.push(c); c=w[i]; } else c=tt; } if(c) L.push(c); return L; }
hudHooks.push(function(){
  if(!started) return;
  var r=civBtnRect();
  ctx.fillStyle='rgba(18,24,38,.72)'; rr(ctx,r.x,r.y,r.w,r.h,14); ctx.fill(); ctx.strokeStyle='#1da1f2'; ctx.lineWidth=1.5; rr(ctx,r.x,r.y,r.w,r.h,14); ctx.stroke();
  civBird(r.x+18,r.y+r.h/2,1.05,'#5cc8ff'); ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle='#fff'; ctx.fillText('Cıvıl',r.x+32,r.y+r.h/2+1);
  if(civilUnread>0){ ctx.fillStyle='#ff3b5c'; ctx.beginPath(); ctx.arc(r.x+r.w-4,r.y+4,8,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 10px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(civilUnread>9?'9+':civilUnread,r.x+r.w-4,r.y+4.5); }
  if(fame>1){ ctx.font='10px system-ui,sans-serif'; ctx.fillStyle='#9fd8ff'; ctx.textAlign='center'; ctx.fillText('Ün: '+'★'.repeat(min(5,Math.ceil(fame/2))),W/2,r.y+r.h+9); }
  // bildirim
  if(civilNoteT>0&&civilNote&&!civilOpen&&!(window.hudQuiet&&hudQuiet()&&!civilNote.imp)){ /* sade tek satır bildirim hapı (sade arayüzde yalnız sayaç) */ var a=clamp(min(civilNoteT,3-civilNoteT)*3,0,1); ctx.globalAlpha=a; var por=H>W*1.05, ms=window.mmSize?mmSize():120;
    var nw=por?min(W-ms-30-insR,300):min(W*0.36,300), nh=26, nx=por?insL+ms+20:W/2-nw/2, ny=por?(window.MMY?MMY():46)+ms-nh-2:(pl.veh?H-76:H-38-(window.insB||0)*0.6)-(window.botSafe&&!por?botSafe():0);
    ctx.font='12px system-ui,sans-serif'; var s=civilNote.a+': '+civilNote.t; while(ctx.measureText(s).width>nw-40&&s.length>8) s=s.slice(0,-2); if(s.length<(civilNote.a+': '+civilNote.t).length) s+='…';
    ctx.fillStyle='rgba(12,20,30,.78)'; rr(ctx,nx,ny,nw,nh,13); ctx.fill(); civBird(nx+14,ny+13,0.75,'#4cc3ff'); ctx.fillStyle='#e9f3fb'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(s,nx+28,ny+13.5); ctx.globalAlpha=1; }
  if(!civilOpen) return;
});


// ================= Cıvıl v2: koyu piksel tema, sürükleyerek kaydırma, sekmeler, piksel avatarlar, kendi paylaşımın =================
var CV={sy:0,vy:0,drag:null,tab:0,L:null,ph:null,h:0,comp:false};
function civHash(s){ var h=0; for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h); }
var AVC=document.createElement('canvas'); AVC.width=28; AVC.height=28; var avx=AVC.getContext('2d'), AVK={};
function civAvSec(h){ var n=(h||'').toLowerCase(); if(/polis|emniyet|komiser|bekçi/.test(n)) return 'av_polis'; if(/taksi|şoför|sofor|dolmuş/.test(n)) return 'av_taksici'; if(/dede|amca|hacı|emekli/.test(n)) return 'av_dede';
  if(/kebap|fırın|firin|esnaf|usta|bakkal|manav|celal/.test(n)) return 'av_esnaf'; if(/kedi|pati|mama/.test(n)) return 'av_kedili'; var A=['av_bereli','av_kulaklik','av_gozluklu','av_kedili','av_esnaf','av_dede']; return A[civHash(h)%A.length]; }
function civAvatar(handle,col,x,y,r){ if(window.VARLIK&&VARLIK.hazir('civil')){ VARLIK.sigdir(ctx,'civil',civAvSec(handle),x-r,y-r,r*2,r*2); return; } var k=handle; if(!AVK[k]){ var h=civHash(handle), c=document.createElement('canvas'); c.width=28; c.height=28; var g=c.getContext('2d');
    var sk=['#f1c9a5','#e0ac85','#c68e63','#8d5a3b'][h%4], hr=['#1b1b1b','#3b2416','#8a6b3a','#d9d9d9','#c0392b','#e8d38a'][(h>>3)%6], st=['short','long','bald','kasket','cap'][(h>>6)%5];
    var sv=ctx; ctx=g; try{ if(window.drawFace) drawFace({skin:sk,hair:hr,col:col,style:st,glasses:(h>>9)%5===0,mus:(h>>11)%4===0?hr:null,capCol:col},14,13,10); }catch(e){} ctx=sv; AVK[k]=c; }
  ctx.save(); ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.clip(); ctx.fillStyle=shade(col,0.45); ctx.fillRect(x-r,y-r,r*2,r*2); ctx.imageSmoothingEnabled=false; ctx.drawImage(AVK[k],x-r,y-r,r*2,r*2); ctx.restore(); ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.stroke(); }
var CTABS=['Akış','Senin hakkında','Gündem'];
function civTrends(){ var m={}; civilPosts.forEach(function(P){ (P.t.match(/#[\wçğıöşüÇĞİÖŞÜ]+/g)||[]).forEach(function(t){ m[t]=(m[t]||0)+P.likes; }); }); var a=Object.keys(m).sort(function(x,y){ return m[y]-m[x]; }); return a.slice(0,8).map(function(t){ return [t,m[t]]; }); }
function civList(){ if(CV.tab===1) return civilPosts.filter(function(P){ return P.player||P.good||/sen|delikanlı|çocuk|biri |kahraman|hırsız/i.test(P.t); }); return civilPosts; }
function civLayout(){ var por=H>W, w=por?Math.min(W-16,460):Math.min(460,Math.max(340,W*0.5)), h=H-16-(por?0:0), x=W/2-w/2, y=8; return {x:x,y:y,w:w,h:h,close:{x:x+w-46,y:y+10,w:36,h:32},tabs:{x:x+10,y:y+52,w:w-20,h:30},feed:{x:x+8,y:y+90,w:w-16,h:h-90-56},post:{x:x+12,y:y+h-48,w:w-24,h:38}}; }
function civDraw(){ var L=civLayout(); CV.L=L; civPhone=L; var now=performance.now(), dt=Math.min(0.05,(now-(CV.lt||now))/1000); CV.lt=now;
  if(!CV.drag){ CV.sy+=CV.vy*dt; CV.vy*=Math.pow(0.04,dt); } CV.sy=Math.max(0,Math.min(Math.max(0,CV.h-L.feed.h+20),CV.sy));
  ctx.fillStyle='rgba(4,6,12,.66)'; ctx.fillRect(0,0,W,H);
  // gövde
  ctx.fillStyle='#07090f'; rr(ctx,L.x-5,L.y-5,L.w+10,L.h+10,22); ctx.fill(); ctx.fillStyle='#10151f'; rr(ctx,L.x,L.y,L.w,L.h,18); ctx.fill(); ctx.strokeStyle='#1da1f2'; ctx.lineWidth=2; rr(ctx,L.x,L.y,L.w,L.h,18); ctx.stroke();
  // başlık
  civBird(L.x+28,L.y+27,1.6,'#5cc8ff'); ctx.fillStyle='#f4f8fb'; ctx.font='900 21px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('Cıvıl',L.x+48,L.y+26);
  ctx.fillStyle='#7f93a8'; ctx.font='11px system-ui,sans-serif'; ctx.fillText('Yeditepe gündemi · '+civTime()+(fame>1?'  ·  Ün '+'★'.repeat(Math.min(5,Math.ceil(fame/2))):''),L.x+110,L.y+27);
  ctx.fillStyle='#1b2433'; rr(ctx,L.close.x,L.close.y,L.close.w,L.close.h,9); ctx.fill(); ctx.fillStyle='#dfe7ef'; ctx.font='bold 16px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('✕',L.close.x+L.close.w/2,L.close.y+L.close.h/2+1);
  // sekmeler
  var tw=L.tabs.w/3; CTABS.forEach(function(t,i){ var x=L.tabs.x+i*tw, on=CV.tab===i; ctx.fillStyle=on?'#f4f8fb':'#7f93a8'; ctx.font=(on?'bold ':'')+'12.5px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(t,x+tw/2,L.tabs.y+L.tabs.h/2); if(on){ ctx.fillStyle='#1da1f2'; rr(ctx,x+tw/2-22,L.tabs.y+L.tabs.h-3,44,3,2); ctx.fill(); } });
  ctx.fillStyle='#1e2734'; ctx.fillRect(L.x,L.tabs.y+L.tabs.h+2,L.w,1);
  // akış
  var F=L.feed; ctx.save(); ctx.beginPath(); ctx.rect(F.x,F.y,F.w,F.h); ctx.clip(); var y=F.y-CV.sy+4, tot=0;
  if(CV.tab===2){ var TR=civTrends(); ctx.textAlign='left'; if(!TR.length){ ctx.fillStyle='#7f93a8'; ctx.font='13px system-ui,sans-serif'; ctx.fillText('Henüz gündem yok. Bir şeyler yap, şehir konuşsun.',F.x+12,y+20); }
    TR.forEach(function(t,i){ ctx.fillStyle='#7f93a8'; ctx.font='11px system-ui,sans-serif'; ctx.fillText((i+1)+' · Yeditepe gündeminde',F.x+12,y+12); ctx.fillStyle='#f4f8fb'; ctx.font='bold 15px system-ui,sans-serif'; ctx.fillText(t[0],F.x+12,y+31); ctx.fillStyle='#7f93a8'; ctx.font='11px system-ui,sans-serif'; ctx.fillText(t[1].toLocaleString('tr-TR')+' etkileşim',F.x+12,y+48); y+=60; tot+=60; ctx.fillStyle='#1e2734'; ctx.fillRect(F.x,y-6,F.w,1); }); }
  else { var LS=civList(); if(!LS.length){ ctx.fillStyle='#7f93a8'; ctx.font='13px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(CV.tab?'Henüz senden bahseden yok. Şimdilik.':'Henüz paylaşım yok. Şehir sessiz... şimdilik.',F.x+F.w/2,y+30); }
    for(var k=0;k<LS.length;k++){ var P=LS[k], tx=F.x+52, mw=F.w-62, Ls=civWrap(P.t,mw,'13.5px system-ui,sans-serif'), hgt=34+Ls.length*18+22+Math.min(2,P.cm.length)*17+((P.img||P.img2)?Math.round(Math.min(mw,240)*0.62)+8:0)+10;
      if(y+hgt>F.y-20&&y<F.y+F.h+20){
        if(P.player){ ctx.fillStyle='rgba(29,161,242,.08)'; ctx.fillRect(F.x,y-2,F.w,hgt-4); }
        civAvatar(P.a,P.col,F.x+26,y+18,15); ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle='#f4f8fb'; ctx.font='bold 13px system-ui,sans-serif'; ctx.fillText(P.a,tx,y+10); var aw=ctx.measureText(P.a).width;
        if(P.good||P.player){ if(window.VARLIK&&VARLIK.hazir('civil')) VARLIK.ciz(ctx,'civil','i_onay',tx+aw+3,y+3,13,13); else { ctx.fillStyle='#1da1f2'; ctx.beginPath(); ctx.arc(tx+aw+9,y+10,5.5,0,TAU); ctx.fill(); } ctx.textAlign='left'; aw+=16; }
        ctx.fillStyle='#7f93a8'; ctx.font='11.5px system-ui,sans-serif'; ctx.fillText('· '+P.tm,tx+aw+8,y+10);
        ctx.fillStyle='#e6edf3'; ctx.font='13.5px system-ui,sans-serif'; ctx.textBaseline='alphabetic'; for(var i2=0;i2<Ls.length;i2++){ var line=Ls[i2]; ctx.fillStyle='#e6edf3'; var parts=line.split(/(#[\wçğıöşüÇĞİÖŞÜ]+|@[\wçğıöşüÇĞİÖŞÜ_]+)/), xx=tx; parts.forEach(function(pt){ if(!pt) return; ctx.fillStyle=/^[#@]/.test(pt)?'#5cc8ff':'#e6edf3'; ctx.fillText(pt,xx,y+32+i2*18); xx+=ctx.measureText(pt).width; }); }
        var yy=y+32+Ls.length*18-6;
        if(P.img2===undefined){ var tl=(P.t||'').toLowerCase(); P.img2=/kedi|pisi|mama/.test(tl)?'foto_kedi':/simit|çay|kahvaltı/.test(tl)?'foto_simit':/maç|gol|halı saha|stat/.test(tl)?'foto_mac':/vapur|boğaz|gün batımı|deniz|martı/.test(tl)?'foto_bogaz':null; }
        var fk=P.img?(P.img==='sea'?'foto_bogaz':'foto_'+P.img):P.img2; if(fk&&window.VARLIK){ var fw=Math.min(mw,240), fh=Math.round(fw*0.62); VARLIK.sigdir(ctx,'civil',fk,tx,yy+4,fw,fh,true); yy+=fh+8; }
        ctx.font='11.5px system-ui,sans-serif'; ctx.textBaseline='middle'; var ic=[['i_yorum',P.cm.length,'#7f93a8'],['i_rt',Math.floor(P.likes/7),'#2ecc71'],[P.liked?'i_kalp_dolu':'i_kalp',P.likes,P.liked?'#ff3b6b':'#7f93a8'],['i_kaydet','','#7f93a8']]; ic.forEach(function(q,j){ var ix=tx+j*Math.min(78,mw/3.4); if(window.VARLIK) VARLIK.ciz(ctx,'civil',q[0],ix,yy+4,16,16); ctx.fillStyle=q[2]; ctx.fillText(q[1]===''?'':(q[1]>=1000?(q[1]/1000).toFixed(1)+'B':q[1]),ix+20,yy+12); }); P._lk={x:tx+2*Math.min(78,mw/3.4)-6,y:yy+2,w:70,h:22};
        yy+=24; for(var c=0;c<P.cm.length&&c<2;c++){ ctx.fillStyle='#1e2734'; ctx.fillRect(tx,yy-1,2,14); ctx.fillStyle='#9fb0c2'; ctx.font='11.5px system-ui,sans-serif'; var ct=P.cm[c].a+'  '+P.cm[c].t; while(ctx.measureText(ct).width>mw-10&&ct.length>10) ct=ct.slice(0,-2); ctx.fillText(ct,tx+8,yy+6); yy+=17; }
        ctx.fillStyle='#1e2734'; ctx.fillRect(F.x,y+hgt-6,F.w,1); } else P._lk=null;
      y+=hgt; tot+=hgt; } }
  ctx.restore(); CV.h=tot;
  // kaydırma çubuğu
  if(CV.h>F.h){ var sh=Math.max(30,F.h*F.h/CV.h), syy=F.y+(F.h-sh)*(CV.sy/Math.max(1,CV.h-F.h)); ctx.fillStyle='rgba(127,147,168,.35)'; rr(ctx,F.x+F.w-4,syy,3,sh,2); ctx.fill(); }
  // paylaş
  var B=L.post; ctx.fillStyle='#1da1f2'; rr(ctx,B.x,B.y,B.w,B.h,19); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 14px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('✎  Bir şey cıvılda',B.x+B.w/2,B.y+B.h/2+1);
  if(CV.comp) civComposer(L); }
function civImg(kind,x,y,w,h){ ctx.save(); rr(ctx,x,y,w,h,8); ctx.clip(); var g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,kind==='boom'?'#3a1a10':'#1b2a44'); g.addColorStop(1,'#0b0f18'); ctx.fillStyle=g; ctx.fillRect(x,y,w,h);
  for(var i=0;i<8;i++){ ctx.fillStyle='rgba(255,255,255,.06)'; ctx.fillRect(x+i*w/8+2,y+h-18-((i*7)%14),w/8-4,30); }
  if(kind==='boom'){ for(i=0;i<14;i++){ ctx.fillStyle=i%2?'#ffb347':'#ff5a36'; ctx.fillRect(x+w/2-12+((i*13)%24),y+h-24-((i*11)%22),6,6); } }
  else if(kind==='sea'){ ctx.fillStyle='#ffcf7a'; ctx.fillRect(x+w*0.7,y+10,10,10); for(i=0;i<10;i++){ ctx.fillStyle='rgba(120,180,255,.5)'; ctx.fillRect(x+((i*31)%w),y+h-14+((i*5)%10),12,1); } }
  else { ctx.fillStyle='#ffd23f'; ctx.fillRect(x+w/2-3,y+h/2-8,6,12); }
  ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(x+6,y+h-16,54,12); ctx.fillStyle='#fff'; ctx.font='bold 9px system-ui'; ctx.textAlign='left'; ctx.fillText('▶ 0:'+(10+kind.length*3),x+10,y+h-9.5); ctx.restore(); }
var CPOST=[['Bugün sahilde balık tuttum, kimse inanmıyor. 🐟 #Yeditepe','sea'],['Hüseyin Abi\'nin çayı hâlâ şehrin en iyisi. Tartışmaya kapalı. ☕ #ÇarşıAyakta',null],['Trafik yine kilit, ben de yürüdüm. Sağlık olsun. 🚶',null],['Bu şehirde huzur bir bankta saklıymış. 🌊','sea'],['Beton Bülent\'e selam olsun: çarşı satılık değil. #ÇarşıAyakta',null]];
function civComposer(L){ var w=L.w-30, h=Math.min(260,L.h*0.6), x=L.x+15, y=L.y+L.h/2-h/2; ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(L.x,L.y,L.w,L.h); ctx.fillStyle='#151c28'; rr(ctx,x,y,w,h,14); ctx.fill(); ctx.strokeStyle='#1da1f2'; ctx.lineWidth=2; rr(ctx,x,y,w,h,14); ctx.stroke();
  ctx.fillStyle='#f4f8fb'; ctx.font='bold 14px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('Ne paylaşalım?',x+14,y+20); var rh=(h-46)/CPOST.length; CV.cr=[];
  CPOST.forEach(function(q,i){ var r={x:x+10,y:y+38+i*rh,w:w-20,h:rh-6}; CV.cr.push(r); ctx.fillStyle='#1d2636'; rr(ctx,r.x,r.y,r.w,r.h,9); ctx.fill(); ctx.fillStyle='#dfe7ef'; ctx.font='12px system-ui,sans-serif'; var t=q[0]; while(ctx.measureText(t).width>r.w-20&&t.length>10) t=t.slice(0,-2); ctx.fillText(t,r.x+10,r.y+r.h/2); }); }
function civTap(x,y){ var L=CV.L; if(!L){ civToggle(false); return true; }
  if(CV.comp){ var hit=-1; (CV.cr||[]).forEach(function(r,i){ if(inRect(x,y,r)) hit=i; }); if(hit>=0){ var q=CPOST[hit], P=civilPost('@sen',q[0],{player:true,likes:Math.round(5+fame*rnd(20,60)+Math.random()*30),col:'#1da1f2'}); P.img=q[1]; civilUnread=0; CV.sy=0; CV.tab=0; if(window.toast) toast('Cıvıldadın! Beğeniler gelmeye başladı.',2); } CV.comp=false; return true; }
  if(x<L.x||x>L.x+L.w||y<L.y||y>L.y+L.h||inRect(x,y,L.close)){ civToggle(false); return true; }
  if(inRect(x,y,L.tabs)){ CV.tab=Math.max(0,Math.min(2,Math.floor((x-L.tabs.x)/(L.tabs.w/3)))); CV.sy=0; return true; }
  if(inRect(x,y,L.post)){ CV.comp=true; return true; }
  if(CV.moved) return true; var LS=civList(); for(var i=0;i<LS.length;i++){ var P=LS[i]; if(P._lk&&inRect(x,y,P._lk)){ P.liked=!P.liked; P.likes+=P.liked?1:-1; if(window.tone) tone(P.liked?1200:600,0.04,'sine',0.03); return true; } }
  return true; }
function cvY(e){ var t=e.touches?e.touches[0]:e; return window.scr2g?scr2g(t.clientX,t.clientY).y:t.clientY; }
window.addEventListener('touchstart',function(e){ if(!civilOpen) return; CV.drag={y:cvY(e),sy:CV.sy,t:performance.now()}; CV.moved=false; CV.vy=0; },{passive:true});
window.addEventListener('touchmove',function(e){ if(!civilOpen||!CV.drag) return; var y=cvY(e), d=CV.drag.y-y; if(Math.abs(d)>6) CV.moved=true; var now=performance.now(), ns=CV.drag.sy+d; CV.vy=(ns-CV.sy)/Math.max(0.016,(now-CV.drag.t)/1000); CV.drag.t=now; CV.sy=ns; },{passive:true});
window.addEventListener('touchend',function(){ if(!CV.drag) return; CV.drag=null; setTimeout(function(){ CV.moved=false; },50); },{passive:true});
window.addEventListener('wheel',function(e){ if(!civilOpen) return; CV.sy+=e.deltaY; },{passive:true});
updHooks.push(function(){ try{ var X=window.KRdbg; if(X&&X.PH&&X.PH.open&&X.PH.app==='civil'){ X.closePhone(); civToggle(true); } }catch(e){} });

onBoot.push(function(){ (window.topHudHooks=window.topHudHooks||[]).push(function(){ if(!started||!civilOpen) return; ctx.save(); ctx.setTransform(RS,0,0,RS,0,0); civDraw(); ctx.restore(); }); });
