// ===== Ana hikaye: "Yeditepe Ayakta" — 11 bağlantılı görev =====
// Hüseyin Abi (akıl hocası), Simitçi Cemal, Galerici Nuri, Kartal Rıza (rakip çarşı çetesi),
// Bit Efe (hacker çocuk), Komiser Naci (emekli dedektif), Beton Bülent (müteahhit) ve Muhabir Leyla.
// Ana hedef: Beton Holding'in sahte "çürük bina" raporlarıyla çarşıyı yıkmasını engellemek.
'use strict';
GANGS.beton={n:'Beton Güvenlik',col:'#1c1c1c',col2:'#dcdcdc',boss:'Beton Bülent',lines:['Burası özel mülk!','Bülent Bey misafir sevmez.','Kartını göster!']};
gangRel.beton=-100;
var STORY_KEY='yeditepe_story_v3';
var story={stage:0,active:null,done:false,log:{},cd:{},tot:{money:0,rep:0}};
var SC={}; // hikaye karakterleri (dünyada duran)
var SC_DEF={
  huseyin:{n:'Hüseyin Abi',col:'#8d6e63',pants:'#3e2723',hair:'#d9d9d9',style:'kasket',skin:'#e0ac85',width:1.25,tc:'#e6b980',mus:'#cfcfcf'},
  cemal:{n:'Simitçi Cemal',col:'#ecf0f1',pants:'#34495e',hair:'#3b2416',style:'short',skin:'#c68e63',width:1.05,tc:'#ff9f43'},
  nuri:{n:'Galerici Nuri',col:'#f39c12',pants:'#222',hair:'#1b1b1b',style:'short',skin:'#e0ac85',width:1.3,tc:'#ffd166',mus:'#1b1b1b'},
  riza:{n:'Kartal Rıza',col:'#f1c40f',pants:'#111',hair:'#111',style:'bald',skin:'#c68e63',width:1.2,tc:'#f1c40f',mus:'#1b1b1b',beard:1},
  efe:{n:'Bit Efe',col:'#2d3436',pants:'#636e72',hair:'#1b1b1b',style:'cap',skin:'#f1c9a5',width:0.92,tc:'#55efc4',glasses:1,capCol:'#00b894'},
  naci:{n:'Komiser Naci',col:'#a1887f',pants:'#4a4a4a',hair:'#bdbdbd',style:'short',skin:'#e0ac85',width:1.15,tc:'#74b9ff',mus:'#9e9e9e'},
  leyla:{n:'Muhabir Leyla',col:'#c0392b',pants:'#2c3e50',hair:'#4a2e1b',style:'long',skin:'#f1c9a5',width:1.0,tc:'#ff7675',glasses:1},
  bulent:{n:'Beton Bülent',col:'#2c2c2c',pants:'#2c2c2c',hair:'#8a6b3a',style:'short',skin:'#f1c9a5',width:1.35,tc:'#bdc3c7',tie:'#c0392b'},
  sabri:{n:'Memur Sabri',col:'#95a5a6',pants:'#34495e',hair:'#5a3a22',style:'short',skin:'#e0ac85',width:1.0,tc:'#dfe6e9',glasses:1,tie:'#2c3e50',mus:'#5a3a22',noWorld:1},
  guard:{n:'Beton Güvenlik',col:'#1c1c1c',pants:'#1c1c1c',hair:'#111',style:'bald',skin:'#e0ac85',width:1.3,tc:'#b2bec3',noWorld:1}
};
var gazete=null, betonHQ=null, efeCafe=null, naciSpot=null;
var PIER_XY={eski:{x:29.5*T,y:112.5*T,n:'Eski Liman İskelesi'},sahil:{x:70.5*T,y:112.5*T,n:'Sahil İskelesi'},dogu:{x:101.5*T,y:112.5*T,n:'Doğu İskelesi'}};
function scMk(k,x,y){ var D=SC_DEF[k], p={key:k,x:x,y:y,hx:x,hy:y,a:PI/2,ph:0,state:'idle',age:'orta',hp:100}; for(var q in D) p[q]=D[q]; p.name=D.n; if(D.style==='long'){ p.male=false; p.style='long'; } SC[k]=p; return p; }
function cayPlace(){ return places.filter(function(p){return p.k==='cay';})[0]; }
function galPlace(){ return places.filter(function(p){return p.k==='galeri';})[0]; }
function initStory(){
  var cay=cayPlace(), gal=galPlace();
  if(cay) scMk('huseyin',cay.x+22,cay.y+4); else scMk('huseyin',nodeX(4)+60,nodeY(4)+60);
  var bs=null,bd=1e9; standList.forEach(function(s){ if(s.kind==='simit'&&cay){ var d=dist(s.x,s.y,cay.x,cay.y); if(d<bd){bd=d;bs=s;} } });
  if(bs) scMk('cemal',bs.x+20,bs.y+10); else { var s0=randomSidewalkPoint(SC.huseyin.x,SC.huseyin.y,120,300); scMk('cemal',s0.x,s0.y); }
  if(gal) scMk('nuri',gal.x-24,gal.y+4); else { var s1=randomSidewalkPoint(SC.huseyin.x,SC.huseyin.y,600,1200); scMk('nuri',s1.x,s1.y); }
  var kf=flagXY('Eski Çarşı'); scMk('riza',kf.x+26,kf.y+6);
  var g=placeBuilding(null,8,3,'Yeditepe Gazetesi'); if(g){ g.place='gazete'; var f=frontOf(g); gazete={x:f.x,y:f.y}; } else gazete={x:nodeX(8)+70,y:nodeY(3)+70};
  scMk('leyla',gazete.x+18,gazete.y+6);
  var h=placeBuilding(null,11,2,'Beton Holding'); if(h){ h.place='beton'; h.h3=(h.h3||100)*1.6; h.col='#4a5568'; var f2=frontOf(h); betonHQ={x:f2.x,y:f2.y,b:h}; } else betonHQ={x:nodeX(11)+70,y:nodeY(2)+70,b:null};
  scMk('bulent',betonHQ.x+20,betonHQ.y);
  var e=placeBuilding(null,6,2,'Bit İnternet Kafe'); if(e){ e.place='netkafe'; var f3=frontOf(e); efeCafe={x:f3.x,y:f3.y}; } else efeCafe=randomSidewalkPoint(nodeX(6),nodeY(2),50,300);
  scMk('efe',efeCafe.x+16,efeCafe.y+6);
  naciSpot={x:PIER_XY.dogu.x+22,y:PIER_XY.dogu.y-6}; scMk('naci',naciSpot.x,naciSpot.y); SC.naci.fishing=true;
  storyApplyState();
}
window.onBoot.push(initStory);
function SSH(){ return window.STORY_SHIFT|0; }
// ---------- kayıt ----------
function storySave(){ try{ localStorage.setItem(STORY_KEY,JSON.stringify({v:4,stage:story.stage,done:story.done,log:story.log,tot:story.tot,missed:story.missed||{},heyet:story.heyet||0,kemal:story.kemal||''})); }catch(e){} }
function storyLoad(){ try{ var d=JSON.parse(localStorage.getItem(STORY_KEY)||'null'); if(!d) return false; story.stage=clamp(d.stage|0,0,MISSIONS.length); story.done=!!d.done; story.log=d.log||{}; story.tot=d.tot||{money:0,rep:0}; story.missed=d.missed||{}; story.heyet=d.heyet||0; story.kemal=d.kemal||'';
  if(d.v!==4&&(window.STORY_SHIFT|0)){ storyShift(d.stage|0); storySave(); } return true; }catch(e){ return false; } }
// eski (11 görevlik) kayıt: ilk görev (çay) yerine 3 yeni açılış görevi geldi → ilerleme kaydırılır, yeni görevler 'kaçırılan bölüm' olarak oynanabilir
function storyShift(old){ var S=window.STORY_SHIFT|0; if(old<1&&!story.done){ story.stage=0; return; } var L={}; for(var k in story.log){ var n=k|0; if(n>=1) L[n+S]=story.log[k]; } story.log=L;
  story.stage=story.done?MISSIONS.length:clamp(old+S,0,MISSIONS.length); story.missed={}; for(var i=0;i<=S;i++) story.missed[i]=1; }
function nextMI(){ var m=story.missed; if(m) for(var i=0;i<MISSIONS.length;i++) if(m[i]) return i; if(story.done) return -1; return story.stage; }
function storyReset(){ story.stage=0; story.done=false; story.log={}; story.missed={}; story.heyet=0; story.kemal=''; story.tot={money:0,rep:0}; story.cd={}; try{ localStorage.removeItem(STORY_KEY); }catch(e){} }
function storyApplyState(){
  if(SC.bulent) SC.bulent.gone=!!story.done;
  if(story.done){ turf['Eski Çarşı']='kartal'; gangRel.kartal=max(gangRel.kartal,40); if(betonHQ&&betonHQ.b) betonHQ.b.name='KİRALIK — eski Beton Holding'; }
  else if(story.stage>=9+SSH()) gangRel.kartal=max(gangRel.kartal,40);
  if(story.stage>=2+SSH()) gangsUnlocked=true;
}
window.onBoot.push(function(){
  var o=window.afterNewWorld;
  window.afterNewWorld=function(){
    var ng=!!window.__newGame, had=false; try{ had=!!localStorage.getItem(window.SAVE_KEY||'yeditepe_save_v2'); }catch(e){}
    var oldStage=null; if(o) o(); if(window.story&&!ng&&had) oldStage=story.stage;
    if(ng||!had){ storyReset(); }
    else if(!storyLoad()&&oldStage!==null){ // eski 7 görevlik kayıttan taşı
      var map=[0,1,2,3,4,7,9,11]; story.stage=map[clamp(oldStage|0,0,7)]; if(story.stage>=1){ story.stage+=SSH(); story.missed={}; for(var q=0;q<=SSH();q++) story.missed[q]=1; } if(story.stage>=MISSIONS.length){ story.stage=MISSIONS.length; story.done=true; } storySave(); }
    storyApplyState();
  };
});
// ---------- diyalog kutusu (sinematik: siyah bantlar, kamera konuşana döner, seçenekler, anlatıcı) ----------
// Satır biçimi: [kim, metin, {cam:{x,y}, opts:[{t:'..', fn:function(){}, next:[satırlar]}]}]; kim='_' → anlatıcı ara yazısı
var dlg=null, dlgLB=0;
function showDialog(lines,cb){ dlg={lines:lines,i:0,cb:cb,t:0}; paused=true; stick=null; held.attack=held.enter=held.run=false; dlg.cz=cam.zoom; }
function dlgFinish(){ var cb=dlg.cb; dlg=null; paused=!!(window.storyFerry||menuUI||civilOpen||storyLogOpen); if(cb) cb(); }
function dlgLine(){ return dlg&&dlg.lines[dlg.i]; }
function dlgOpts(){ var L=dlgLine(); return L&&L[2]&&L[2].opts&&floor(dlg.t*55)>=L[1].length?L[2].opts:null; }
function dlgNext(){ if(!dlg) return; if(dlg.t<0.2) return; var L=dlg.lines[dlg.i];
  if(L&&floor(dlg.t*55)<L[1].length){ dlg.t=99; return; } // önce metni tamamla
  if(L&&L[2]&&L[2].opts) return; // seçim bekleniyor
  dlg.i++; dlg.t=0; tone(700,0.03,'square',0.02); if(dlg.i>=dlg.lines.length) dlgFinish(); }
function dlgPick(k){ var L=dlgLine(), o=L[2].opts[k]; if(!o) return; sfx('ok'); if(o.next) dlg.lines=dlg.lines.slice(0,dlg.i+1).concat(o.next,dlg.lines.slice(dlg.i+1)); try{ if(o.fn) o.fn(); }catch(e){ console.warn(e); } if(!dlg) return; dlg.i++; dlg.t=0; if(dlg.i>=dlg.lines.length) dlgFinish(); }
function dlgBox(){ var bw=min(W-40-insL-insR,720), bh=min(112,H*0.32), bx=W/2-bw/2, by=H-bh-12; return {x:bx,y:by,w:bw,h:bh,skip:{x:bx+bw-78,y:by-30,w:74,h:26}}; }
function dlgOptRects(n){ var B=dlgBox(), w=min(300,B.w*0.46), h=34, R=[]; for(var k=0;k<n;k++) R.push({x:B.x+B.w-w-8,y:B.y-12-(n-k)*(h+6),w:w,h:h}); return R; }
uiTaps.unshift(function(x,y){ if(!dlg) return false; var O=dlgOpts(); if(O){ var R=dlgOptRects(O.length); for(var k=0;k<R.length;k++) if(inRect(x,y,R[k])){ dlgPick(k); return true; } return true; }
  var B=dlgBox(); if(inRect(x,y,B.skip)&&dlg.lines.length>1&&!dlg.lines.some(function(L){ return L[2]&&L[2].opts; })){ dlg.i=dlg.lines.length; dlgFinish(); return true; } dlgNext(); return true; });
window.addEventListener('keydown',function(e){ if(!dlg) return; var O=dlgOpts(); if(O){ var n=parseInt(e.key,10); if(n>=1&&n<=O.length){ e.preventDefault(); dlgPick(n-1); } return; }
  if(e.key===' '||e.key==='Enter'||e.key==='e'||e.key==='q'){ e.preventDefault(); dlgNext(); } else if(e.key==='Escape'&&!dlg.lines.some(function(L){ return L[2]&&L[2].opts; })){ dlg.i=dlg.lines.length; dlgFinish(); } });
// görev sırasında telsiz/telefon mesajı (oyunu durdurmaz)
var radioQ=[], radioCur=null;
function storyCall(who,text,dur){ radioQ.push({who:who,text:text,d:dur||4.5,t:0}); }
function drawStoryCall(dt){ if(!radioCur&&radioQ.length){ radioCur=radioQ.shift(); tone(990,0.05,'sine',0.03); setTimeout(function(){ tone(1320,0.05,'sine',0.03); },90); }
  var C=radioCur; if(!C||dlg) return; C.t+=dt; if(C.t>C.d){ radioCur=null; return; } var a=clamp(min(C.t*4,(C.d-C.t)*3),0,1), D=faceDef(C.who), w=min(400,W*0.5), h=52, x=W/2-w/2, y=H-h-66;
  ctx.globalAlpha=a; ctx.fillStyle='rgba(12,18,28,.9)'; rr(ctx,x,y,w,h,12); ctx.fill(); ctx.strokeStyle=D.tc||'#ddd'; ctx.lineWidth=2; rr(ctx,x,y,w,h,12); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(x+26,y+h/2,20,0,TAU); ctx.clip(); ctx.fillStyle=shade(D.tc||'#888888',0.4); ctx.fillRect(x,y,52,h); drawFace(C.who,x+26,y+h/2+3,19); ctx.restore();
  ctx.textAlign='left'; ctx.textBaseline='top'; ctx.fillStyle=D.tc||'#ddd'; ctx.font='bold 11px system-ui,sans-serif'; ctx.fillText('☎ '+(D.n||C.who),x+54,y+6);
  var Ls=civWrap(C.text,w-62,'12px system-ui,sans-serif'); ctx.fillStyle='#f2f2f2'; ctx.font='12px system-ui,sans-serif'; for(var i=0;i<Ls.length&&i<2;i++) ctx.fillText(Ls[i],x+54,y+21+i*14); ctx.globalAlpha=1; }
function dlgCamTarget(L){ if(L[2]&&L[2].cam) return L[2].cam; var c=SC[L[0]]; if(c&&!c.gone&&!c.inCar&&!c.noWorld&&dist(c.x,c.y,pl.x,pl.y)<700) return {x:(c.x*2+pl.x)/3,y:(c.y*2+pl.y)/3}; return null; }
function faceDef(k){ if(typeof k==='object') return k; if(k==='ic'){ var f=faceDef('sen'), o2={}; for(var q in f) o2[q]=f[q]; o2.n='(içinden)'; o2.tc='#a8d8ff'; return o2; } if(k==='sen'){ if(window.krFace) return krFace(); var o=plLook; return {skin:o.skin,hair:o.hair,col:o.shirt,style:o.style==='bald'?'bald':(o.style==='long'?'long':'short'),tc:'#7CFC7C',n:'Sen'}; } return SC_DEF[k]||{skin:'#f1c9a5',hair:'#333',col:'#888',style:'short',n:k,tc:'#ddd'}; }
function drawFace(k,x,y,r){ var D=faceDef(k); ctx.save(); ctx.translate(x,y);
  // gövde
  ctx.fillStyle=D.col; ctx.beginPath(); ctx.ellipse(0,r*0.98,r*0.95,r*0.55,0,PI,0); ctx.fill();
  if(D.tie){ ctx.fillStyle='#f5f5f5'; ctx.beginPath(); ctx.moveTo(-r*0.16,r*0.48); ctx.lineTo(r*0.16,r*0.48); ctx.lineTo(0,r*0.75); ctx.fill(); ctx.fillStyle=D.tie; ctx.beginPath(); ctx.moveTo(-r*0.08,r*0.5); ctx.lineTo(r*0.08,r*0.5); ctx.lineTo(r*0.13,r*1.0); ctx.lineTo(0,r*1.1); ctx.lineTo(-r*0.13,r*1.0); ctx.fill(); }
  if(D.style==='long'){ ctx.fillStyle=D.hair; ctx.beginPath(); ctx.ellipse(0,r*0.1,r*0.72,r*0.8,0,0,TAU); ctx.fill(); }
  ctx.fillStyle=shade(D.skin,0.9); ctx.fillRect(-r*0.16,r*0.32,r*0.32,r*0.2);
  ctx.fillStyle=D.skin; ctx.beginPath(); ctx.ellipse(0,0,r*0.56,r*0.62,0,0,TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(-r*0.56,r*0.02,r*0.1,0,TAU); ctx.arc(r*0.56,r*0.02,r*0.1,0,TAU); ctx.fill();
  // saç / şapka
  ctx.fillStyle=D.hair;
  if(D.style==='kasket'){ ctx.fillStyle='#5d4f3c'; ctx.beginPath(); ctx.ellipse(0,-r*0.42,r*0.64,r*0.3,0,PI,0); ctx.fill(); ctx.fillRect(-r*0.64,-r*0.45,r*1.28,r*0.12); ctx.fillStyle='#4a3f30'; ctx.beginPath(); ctx.ellipse(r*0.1,-r*0.36,r*0.62,r*0.1,0,0,PI); ctx.fill(); }
  else if(D.style==='cap'){ ctx.fillStyle=D.capCol||'#c0392b'; ctx.beginPath(); ctx.ellipse(0,-r*0.4,r*0.6,r*0.32,0,PI,0); ctx.fill(); ctx.fillRect(-r*0.6,-r*0.42,r*1.2,r*0.1); ctx.beginPath(); ctx.ellipse(-r*0.45,-r*0.34,r*0.42,r*0.09,0,0,TAU); ctx.fill(); }
  else if(D.style==='bere'){ ctx.fillStyle=D.capCol||'#2c3e50'; ctx.beginPath(); ctx.ellipse(0,-r*0.36,r*0.62,r*0.4,0,PI,0); ctx.fill(); ctx.fillStyle=shade(D.capCol||'#2c3e50',0.8); ctx.fillRect(-r*0.62,-r*0.4,r*1.24,r*0.12); ctx.beginPath(); ctx.arc(0,-r*0.8,r*0.1,0,TAU); ctx.fill(); }
  else if(D.style==='long'){ ctx.beginPath(); ctx.ellipse(0,-r*0.32,r*0.6,r*0.34,0,PI,0); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r*0.6,-r*0.3); ctx.quadraticCurveTo(-r*0.1,-r*0.05,r*0.2,-r*0.5); ctx.lineTo(-r*0.6,-r*0.45); ctx.fill(); }
  else if(D.style!=='bald'){ ctx.beginPath(); ctx.arc(0,-r*0.12,r*0.58,PI*1.05,PI*1.95); ctx.fill(); ctx.fillRect(-r*0.58,-r*0.2,r*0.1,r*0.22); ctx.fillRect(r*0.48,-r*0.2,r*0.1,r*0.22); }
  else { ctx.fillStyle='rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(-r*0.15,-r*0.42,r*0.18,r*0.08,-0.4,0,TAU); ctx.fill(); }
  // kaşlar, gözler
  ctx.strokeStyle=D.mus||D.hair||'#333'; ctx.lineWidth=max(1.5,r*(D.brow==='kalin'?0.085:0.05)); var bk=D.brow==='catik'?r*0.05:0; ctx.beginPath(); ctx.moveTo(-r*0.3,-r*0.15); ctx.lineTo(-r*0.1,-r*0.13+bk); ctx.moveTo(r*0.1,-r*0.13+bk); ctx.lineTo(r*0.3,-r*0.15); ctx.stroke();
  var blink=(floor(time*0.5+x)%7===0&&(time*3)%1<0.15);
  ctx.fillStyle='#222'; if(blink){ ctx.fillRect(-r*0.26,-r*0.02,r*0.12,r*0.03); ctx.fillRect(r*0.14,-r*0.02,r*0.12,r*0.03); } else { ctx.beginPath(); ctx.arc(-r*0.2,-r*0.01,r*0.06,0,TAU); ctx.arc(r*0.2,-r*0.01,r*0.06,0,TAU); ctx.fill(); }
  if(D.glasses){ ctx.strokeStyle='#222'; ctx.lineWidth=max(1.2,r*0.04); ctx.beginPath(); ctx.arc(-r*0.2,0,r*0.13,0,TAU); ctx.moveTo(r*0.33,0); ctx.arc(r*0.2,0,r*0.13,0,TAU); ctx.moveTo(-r*0.07,0); ctx.lineTo(r*0.07,0); ctx.stroke(); }
  if(D.sun){ ctx.fillStyle='rgba(15,15,20,.92)'; ctx.beginPath(); ctx.ellipse(-r*0.2,0,r*0.15,r*0.1,0,0,TAU); ctx.ellipse(r*0.2,0,r*0.15,r*0.1,0,0,TAU); ctx.fill(); ctx.strokeStyle='#111'; ctx.lineWidth=max(1.2,r*0.035); ctx.beginPath(); ctx.moveTo(-r*0.06,-r*0.02); ctx.lineTo(r*0.06,-r*0.02); ctx.moveTo(-r*0.35,-r*0.02); ctx.lineTo(-r*0.54,-r*0.04); ctx.moveTo(r*0.35,-r*0.02); ctx.lineTo(r*0.54,-r*0.04); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(-r*0.28,-r*0.06,r*0.06,r*0.03); ctx.fillRect(r*0.12,-r*0.06,r*0.06,r*0.03); }
  if(D.mark==='cil'){ ctx.fillStyle='rgba(140,80,40,.45)'; [[-0.3,0.12],[-0.22,0.17],[-0.34,0.2],[0.3,0.12],[0.22,0.17],[0.34,0.2]].forEach(function(q){ ctx.beginPath(); ctx.arc(q[0]*r,q[1]*r,r*0.022,0,TAU); ctx.fill(); }); }
  else if(D.mark==='yara'){ ctx.strokeStyle='rgba(150,70,60,.7)'; ctx.lineWidth=max(1,r*0.025); ctx.beginPath(); ctx.moveTo(r*0.26,-r*0.26); ctx.lineTo(r*0.34,r*0.12); ctx.stroke(); }
  else if(D.mark==='ben'){ ctx.fillStyle='#4a2c1a'; ctx.beginPath(); ctx.arc(-r*0.28,r*0.26,r*0.03,0,TAU); ctx.fill(); }
  ctx.fillStyle=shade(D.skin,0.82); ctx.beginPath(); ctx.ellipse(0,r*0.1,r*0.07,r*0.1,0,0,TAU); ctx.fill();
  if(D.chain){ ctx.strokeStyle='#f1c40f'; ctx.lineWidth=max(1.2,r*0.04); ctx.beginPath(); ctx.arc(0,r*0.42,r*0.3,0.35,PI-0.35); ctx.stroke(); }
  if(D.beard){ ctx.fillStyle='rgba(20,20,20,.35)'; ctx.beginPath(); ctx.ellipse(0,r*0.36,r*0.42,r*0.26,0,0,PI); ctx.fill(); }
  if(D.mus){ ctx.fillStyle=D.mus; ctx.beginPath(); ctx.ellipse(0,r*0.24,r*0.24,r*0.07,0,0,TAU); ctx.fill(); }
  ctx.strokeStyle='#5a3a22'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(0,r*0.22,r*0.16,0.25,PI-0.25); ctx.stroke();
  ctx.restore(); }
function drawDialog(){
  var dt=1/60, now=performance.now(); if(window._dlgLast) dt=clamp((now-_dlgLast)/1000,0,0.1)||1/60; window._dlgLast=now;
  if(!storyLogOpen&&!storyFerry) drawStoryCall(dt);
  dlgLB=clamp(dlgLB+(dlg?dt*3:-dt*3),0,1);
  if(dlgLB>0){ var bh0=H*0.085*dlgLB*(1-0.4*(1-dlgLB)); ctx.fillStyle='#000'; ctx.fillRect(0,0,W,bh0); ctx.fillRect(0,H-bh0,W,bh0); }
  if(!dlg) return; dlg.t+=dt; var L=dlg.lines[dlg.i]; if(!L) return; var who=L[0], text=L[1];
  var ct=dlgCamTarget(L); if(ct&&!storyFerry){ var k=min(1,dt*2.2); cam.x+=(ct.x-cam.x)*k; cam.y+=(ct.y-cam.y)*k; cam.zoom+=((H/380)-cam.zoom)*min(1,dt*1.2); }
  var B=dlgBox(), bx=B.x, by=B.y, bw=B.w, bh=B.h;
  if(who==='_'){ // anlatıcı ara yazısı
    ctx.fillStyle='rgba(0,0,0,.55)'; ctx.fillRect(0,0,W,H); var n0=min(text.length,floor(dlg.t*40)); var Ls=civWrap(text.slice(0,n0),min(W-80,560),'italic 20px Georgia,serif');
    ctx.fillStyle='#f5e6c8'; ctx.font='italic 20px Georgia,serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; for(var q=0;q<Ls.length;q++) ctx.fillText(Ls[q],W/2,H/2-(Ls.length-1)*13+q*26);
    ctx.fillStyle='rgba(255,255,255,'+(0.35+0.3*sin(time*5))+')'; ctx.font='11px system-ui,sans-serif'; ctx.fillText((isTouch?'Dokun':'Boşluk')+' ▶',W/2,H-24); return; }
  var D=faceDef(who), name=D.n||who, col=D.tc||'#ddd', fr=min(40,bh*0.36);
  ctx.fillStyle='rgba(16,22,34,.96)'; rr(ctx,bx,by,bw,bh,14); ctx.fill(); ctx.strokeStyle=col; ctx.lineWidth=2.5; rr(ctx,bx,by,bw,bh,14); ctx.stroke();
  ctx.save(); rr(ctx,bx+10,by+10,fr*2.2,bh-20,10); ctx.clip(); var g=ctx.createLinearGradient(0,by,0,by+bh); g.addColorStop(0,shade(col,0.45)); g.addColorStop(1,'rgba(10,14,22,1)'); ctx.fillStyle=g; ctx.fillRect(bx+10,by+10,fr*2.2,bh-20);
  var talking=floor(dlg.t*55)<text.length; drawFace(who,bx+10+fr*1.1,by+bh/2+fr*0.1+(talking?sin(dlg.t*30)*0.8:0),fr); ctx.restore();
  var tx=bx+fr*2.2+22; ctx.fillStyle=col; ctx.font='bold 15px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='top'; ctx.fillText(name,tx,by+11);
  var n=min(text.length,floor(dlg.t*55)); if(talking&&floor(dlg.t*55)%4===0&&floor((dlg.t-dt)*55)%4!==0&&text[n-1]!==' ') tone(who==='sen'?520:(D.mus||D.beard?300:420)+((n*37)%60),0.025,'triangle',0.012);
  var lines=civWrap(text.slice(0,n),bw-(tx-bx)-16,'15px system-ui,sans-serif');
  ctx.fillStyle='#f2f2f2'; ctx.font='15px system-ui,sans-serif'; for(var i=0;i<lines.length&&i<4;i++) ctx.fillText(lines[i],tx,by+33+i*19);
  var O=dlgOpts(); if(O){ var R=dlgOptRects(O.length); O.forEach(function(o,k){ var r=R[k]; ctx.fillStyle='rgba(20,28,44,.95)'; rr(ctx,r.x,r.y,r.w,r.h,17); ctx.fill(); ctx.strokeStyle='#ffd23f'; ctx.lineWidth=2; rr(ctx,r.x,r.y,r.w,r.h,17); ctx.stroke(); ctx.fillStyle='#ffd23f'; ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText((isTouch?'':(k+1)+'. ')+'▸ '+o.t,r.x+14,r.y+r.h/2+1); }); }
  ctx.fillStyle='rgba(255,255,255,'+(0.4+0.4*sin(time*6+dlg.t*6))+')'; ctx.font='11px system-ui,sans-serif'; ctx.textAlign='right'; ctx.textBaseline='alphabetic'; if(!O) ctx.fillText((dlg.i+1)+'/'+dlg.lines.length+'  '+(isTouch?'Dokun':'Boşluk')+' ▶',bx+bw-14,by+bh-9);
  if(dlg.lines.length>1&&!dlg.lines.some(function(L2){ return L2[2]&&L2[2].opts; })){ var S=B.skip; ctx.fillStyle='rgba(16,22,34,.85)'; rr(ctx,S.x,S.y,S.w,S.h,13); ctx.fill(); ctx.fillStyle='#cfd8e3'; ctx.font='bold 12px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('Atla ⏭',S.x+S.w/2,S.y+S.h/2+1); }
}
// ---------- hikaye NPC yapay zekası (Beton adamları, kurye, korumalar) ----------
var storyLogOpen=false, storyFerry=null, storyFail=null, storyWin=null;
function curM(){ return story.active||(window.sq&&sq.active)||null; }
function spawnStoryPed(x,y,o){ o=o||{}; var p=makePed(x,y,false); p.storyAI=true; p.keep=true; p.gang=null; p.vendor=null; p.male=true;
  p.faction=o.faction||'beton'; p.role=o.role||'attack'; p.armed=o.armed?1:0; p.hp=o.hp||45; p.hp0=p.hp; p.sp=o.sp||110;
  if(p.faction==='beton'){ p.col='#1f1f1f'; p.pants='#2b2b2b'; p.style=pick(['bald','short']); p.hair='#111'; p.name='Beton Güvenlik'; }
  p.state='talk'; p.talkT=1e9; p.shootT=rnd(0.8,1.6); p.atkT=0; p.tgt=o.tgt||null; p.wp=o.wp||null; p.wi=0; p.waitT=0; p.look=0;
  return p; }
function storyRelease(p){ if(!p) return; p.keep=false; if(p.storyAI&&p.state!=='dead'){ p.storyAI=false; p.state='flee'; p.fear=6; p.tx=pl.x; p.ty=pl.y; } p.storyAI=false; }
function storyPedAI(p,dt){
  if(p.sayT>0){ p.sayT-=dt; if(p.sayT<=0) p.say=null; }
  if(p.state!=='talk'&&!p._hurt){ p.state='talk'; p.talkT=1e9; } // başka sistemlerin (kaçma, kavga) dokunuşunu yok say
  if(p._hurt){ p._hurt=false; // vuruldu
    if(p.hp<=p.hp0*0.3&&p.role!=='runner'){ p.storyAI=false; p.gaveUp=true; p.state='flee'; p.fear=8; p.tx=pl.x; p.ty=pl.y; say(p,pick(p.giveLines||['Tamam tamam! Ben sadece maaşlı çalışanım!','Bırakıyorum abi, asgari ücrete değmez!','Bülent Bey bu kadarını söylemedi!']),2.6); return; }
    p.state='talk'; p.talkT=1e9; if(p.role==='guard'){ p.role='attack'; p.alerted=true; }
  }
  if(p.punch>0) p.punch-=dt;
  if(p.role==='guard') return; // devriye görev kodunda yönetilir
  if(p.role==='runner'){ var dr=dist(p.x,p.y,pl.x,pl.y), ar=atan2(p.y-pl.y,p.x-pl.x)+sin(time*1.3+p.ph)*0.5; p.run=(p.run||0)+dt; var sp=p.run<5?150:p.run<10?118:92; p.a=ar; p.ph+=dt*12;
    if(!pedMoveFree(p,cos(ar)*sp*dt,sin(ar)*sp*dt)){ var a2=ar+(p.turn||(p.turn=Math.random()<.5?1.2:-1.2)); pedMoveFree(p,cos(a2)*sp*dt,sin(a2)*sp*dt); } return; }
  if(p.role==='idle') return;
  // saldırı
  var t=p.tgt&&!(p.tgt.inCar)?p.tgt:null; var useEfe=t&&dist(p.x,p.y,pl.x,pl.y)>90&&dist(p.x,p.y,t.x,t.y)<dist(p.x,p.y,pl.x,pl.y)+60;
  var tx=useEfe?t.x:(pl.veh?pl.veh.x:pl.x), ty=useEfe?t.y:(pl.veh?pl.veh.y:pl.y), d=dist(p.x,p.y,tx,ty), a=atan2(ty-p.y,tx-p.x); p.a=a;
  if(pl.dead&&!useEfe) return;
  if(p.armed&&!useEfe){ if(d>200||!los(p.x,p.y,tx,ty)){ p.ph+=dt*9; pedMoveFree(p,cos(a)*95*dt,sin(a)*95*dt); } else if(d<80){ pedMoveFree(p,-cos(a)*45*dt,-sin(a)*45*dt); }
    p.shootT-=dt; if(p.shootT<=0&&d<320&&los(p.x,p.y,tx,ty)){ p.shootT=rnd(1.0,1.6); var aa=a+rnd(-0.14,0.14); bullets.push({x:p.x+cos(aa)*10,y:p.y+sin(aa)*10,vx:cos(aa)*560,vy:sin(aa)*560,life:0.65,from:'c',dmg:5}); if(d<600) sfx('shot'); addPart(p.x+cos(a)*12,p.y+sin(a)*12,0,0,0.05,6,'#fff2a0',0); } }
  else { if(d>20){ p.ph+=dt*10; pedMoveFree(p,cos(a)*p.sp*dt,sin(a)*p.sp*dt); } p.atkT-=dt;
    if(d<24&&p.atkT<=0){ p.atkT=0.9; p.punch=0.15; sfx('punch'); if(useEfe){ p.atkT=1.15; t.hp-=4; t.hurt=0.3; if(!t.say) scSay(t,pick(['Ay! Gözlüğüm!','Abi yardım et!','Laptopa dokunma!']),1.5); } else if(!pl.veh){ pl.hp-=4; pl.hurt=0.2; } } }
  if(!p.say&&Math.random()<dt*0.1) say(p,pick(p.barks||['Bülent Bey selam söyledi!','Burası şantiye alanı!','Dağılın!','Sen kimsin ya?']),1.8);
}
function scSay(c,t,d){ c.say=t; c.sayT=d||3; }
window.onBoot.push(function(){
  var oU=window.updatePed; window.updatePed=function(p,dt){ if(p.storyAI&&p.state!=='dead'&&p.state!=='inside'){ storyPedAI(p,dt); return; } oU(p,dt); };
  var oH=window.hurtPed; window.hurtPed=function(p,dmg,sx,sy,byPlayer){ if(p.storyAI&&p.state!=='dead') p._hurt=true; if(p.storyAI&&p.role==='guard'&&p.state!=='dead'&&byPlayer) dmg*=2; return oH(p,dmg,sx,sy,p.storyAI?false:byPlayer); };
});
function spawnStoryCar(type,minD,maxD,col,cruise){ var t=VT[type]?type:'araba'; var v=null; for(var k=0;k<4&&!v;k++) v=spawnTraffic(minD,maxD+k*150,t);
  if(!v){ var q=randomNodePoint(pl.x,pl.y,minD,maxD+500); v=makeVeh(t,q.x+LANE*0.5,q.y,0,col); reAttachAI(v); }
  if(col){ v.color=col; v.sprite=null; } v.keep=true; v.storyCar=true; if(cruise&&v.ai) v.ai.cruise=cruise; return v; }
function relCar(v){ if(!v) return; v.keep=false; v.goal=null; v.hunter=false; v.storyCar=false; if(!v.dead&&v.driver==='npc'&&v.ai){ v.ai.cruise=rnd(130,190); v.halt=false; } }
function smk(x,y,r){ return {x:x,y:y,r:r||40}; }
function sideSpot(x,y,a,b){ return randomSidewalkPoint(x,y,a||200,b||400)||{x:x+100,y:y}; }
function near(o,r){ return dist(pl.x,pl.y,o.x,o.y)<r; }
function stalled(v){ return v.dead||v.hp<v.P.hp*0.42; }
function stallCar(v){ if(v._stalled) return; v._stalled=true; v.goal=null; v.hunter=false; if(v.driver==='npc'){ v.driver=null; v.mode='park'; v.ai=null; } v.inp={thr:0,str:0,hb:1}; for(var i=0;i<14;i++) addPart(v.x+rnd(-10,10),v.y+rnd(-10,10),rnd(-20,20),rnd(-40,-10),1.4,rnd(3,6),'rgba(90,90,90,.7)',3); }
function plOnFoot(){ return !pl.veh&&!pl.dead; }
// ---------- yardımcı: Efe'nin peşinden gelmesi ----------
function efeFollow(dt){ var e=SC.efe; if(!e) return;
  if(pl.veh){ if(e.inCar){ e.x=pl.veh.x; e.y=pl.veh.y; return; }
    if(dist(e.x,e.y,pl.veh.x,pl.veh.y)<80){ e.inCar=true; toast('Efe arabaya bindi. "Kemer takıyorum, annem sorar."',2.4); return; } }
  else if(e.inCar){ e.inCar=false; var offs=[[18,10],[-18,10],[0,20],[0,-20],[20,-12]]; for(var i=0;i<offs.length;i++){ if(freeR(pl.x+offs[i][0],pl.y+offs[i][1])){ e.x=pl.x+offs[i][0]; e.y=pl.y+offs[i][1]; break; } } return; }
  var tx=pl.veh?pl.veh.x:pl.x, ty=pl.veh?pl.veh.y:pl.y, d=dist(e.x,e.y,tx,ty);
  if(d>34){ var a=atan2(ty-e.y,tx-e.x), sp=d>200?165:118; e.a=a; e.ph+=dt*10; e.state='walk'; var ox=e.x, oy=e.y;
    if(!pedMoveFree(e,cos(a)*sp*dt,sin(a)*sp*dt)){ var a2=a+(e.turn||1.3); pedMoveFree(e,cos(a2)*sp*dt,sin(a2)*sp*dt); }
    if(dist(ox,oy,e.x,e.y)<0.5) e.stuck=(e.stuck||0)+dt; else e.stuck=0;
    if(e.stuck>1.5){ e.turn=-(e.turn||1.3); } if(e.stuck>3.5){ var s=randomSidewalkPoint(tx,ty,40,120); if(s){ e.x=s.x; e.y=s.y; } e.stuck=0; } }
  else e.state='idle';
}
function efeTakeHits(dt){ var e=SC.efe; if(e.inCar) return; for(var i=bullets.length-1;i>=0;i--){ var b=bullets[i]; if(b.from==='c'&&dist(b.x,b.y,e.x,e.y)<10){ e.hp-=b.dmg; e.hurt=0.3; bullets.splice(i,1); } } if(e.hurt>0) e.hurt-=dt; }
// ---------- görevler ----------
var MISSIONS=[
 {giver:'huseyin',title:'Hoş Geldin Evlat',area:'Eski Çarşı',reward:100,rep:6,unlock:'Rehber: Hüseyin Abi (akıl danış)',
  short:'Hüseyin Abi\'nin çaylarını soğutmadan esnafa dağıt.',type:'Teslimat',
  intro:[['huseyin',"Gel evlat gel! Hastaneden çıkmışsın, yüzün sapsarı. Otur, bir çay iç."],['sen',"Sağ ol abi. Şehirde kimseyi tanımıyorum."],['huseyin',"Tanırsın tanırsın. Yeditepe küçük şehir, dedikodusu büyük. Çırağım bugün askere gitti, elim kolum bağlı."],['huseyin',"Şu üç çayı esnafa götür. Soğutma ama! Çay soğursa esnaf da soğur, sonra ben de soğurum."]],
  start:function(M){ var c=SC.huseyin; M.pts=[]; var used={};
    [[180,950],[150,1500],[100,3000]].forEach(function(R){ if(M.pts.length>=3) return; var cands=buildings.filter(function(b){ if(!b.name||b.place||b.kind==='fountain'||b.name.indexOf('Apt')>=0||used[b.name]) return false; var f=frontOf(b), dd=dist(f.x,f.y,c.x,c.y); return dd>=R[0]&&dd<=R[1]; }).sort(function(){ return Math.random()-.5; });
      for(var k=0;k<cands.length&&M.pts.length<3;k++){ var b=cands[k]; if(used[b.name]) continue; used[b.name]=1; var f=frontOf(b); M.pts.push({x:f.x,y:f.y,n:b.name}); } });
    while(M.pts.length<3){ var s=sideSpot(c.x,c.y,250,600); M.pts.push({x:s.x,y:s.y,n:'Mahalle esnafı'}); }
    M.pts.sort(function(a,b){ return dist(a.x,a.y,c.x,c.y)-dist(b.x,b.y,c.x,c.y); }); M.i=0; M.T=150; },
  upd:function(M,dt){ M.T-=dt; if(M.T<=0) return 'Çaylar soğudu!'; var p=M.pts[M.i]; M.tgt=p; M.obj='Çayı götür: '+p.n+' ('+(M.i+1)+'/3)'; M.bar={l:'Çay sıcaklığı',v:M.T/150,c:M.T>40?'#e67e22':'#74b9ff'};
    if(dist(pl.x,pl.y,p.x,p.y)<34&&!pl.veh){ M.i++; sfx('cash'); floatText(pl.x,pl.y-16,pick(['Eline sağlık!','Tam kıvamında!','Hüseyin\'e selam!','Bardak geri gelsin ama!']),'#ffd166'); if(M.i>=3) return 'win'; } return null; },
  draw:function(M){ if(!pl.veh){ ctx.save(); ctx.translate(pl.x,pl.y); ctx.rotate(pl.a); ctx.fillStyle='#c0c0c0'; ctx.beginPath(); ctx.arc(10,0,6,0,TAU); ctx.fill(); ctx.fillStyle='#b5451b'; for(var i=0;i<3-M.i;i++){ ctx.beginPath(); ctx.arc(8+(i%2)*4,-2+i*2,1.7,0,TAU); ctx.fill(); } ctx.restore(); } },
  outro:[['huseyin',"Aferin! Esnaf seni sevdi bile. Terzi Saim \"bu çocuk kim\" diye sordu, iyi işaret."],['huseyin',"Bir derdim var ama... Kartal Rıza'nın çocukları Simitçi Cemal'e bulaşıyor. Haraç istiyorlarmış. Bir uğrasan?"]]},
 {giver:'cemal',title:'Simit Savaşları',area:'Eski Çarşı',reward:150,rep:8,unlock:'Rehber: Simitçi Cemal (simit + çay siparişi)',
  short:'Kartal\'ın haraççılarını Cemal\'in tezgâhından kov.',type:'Dövüş',
  intro:[['cemal',"Abi hoş geldin! Hüseyin Abi gönderdi değil mi? Allah razı olsun."],['cemal',"Kartal'ın çocukları her gün gelip simitleri bedava yiyor, bir de \"koruma parası\" istiyorlar."],['cemal',"Koruma parası! Tezgâhımı kimden koruyacaklar? Martılardan mı? Martılar zaten kendi payını alıyor."],['sen',"Merak etme Cemal, konuşurum onlarla. Gerekirse yüksek sesle."]],
  start:function(M){ var c=SC.cemal; M.th=[]; for(var k=0;k<3;k++){ var p=spawnGangMember('kartal',c.x+rnd(-50,50),c.y+rnd(-40,40),false,false); p.keep=true; p.say='Simitler bizden sorulur!'; p.sayT=3; M.th.push(p); } M.agg=false; },
  upd:function(M,dt){ var c=SC.cemal, left=M.th.filter(function(p){ return p.state!=='dead'&&p.hp>15&&peds.indexOf(p)>=0&&!p.ran; });
    M.tgt=left[0]||c; M.obj='Haraççıları kov: '+left.length+' kaldı';
    if(!M.agg&&dist(pl.x,pl.y,c.x,c.y)<160){ M.agg=true; M.th.forEach(function(p){ p.aggro=30; }); say(M.th[0],'Sen de kimsin? Simit mi istiyorsun, dayak mı?',3); }
    M.th.forEach(function(p){ if(p.state!=='dead'&&p.hp<=15&&!p.ran){ p.ran=true; p.gang=null; p.state='flee'; p.fear=20; p.tx=pl.x; p.ty=pl.y; say(p,'Tamam abi! Gidiyoruz! Rıza Abi\'ye söyleyeceğim!',3); } });
    if(!left.length) return 'win'; return null; },
  done:function(M,win){ M.th.forEach(function(p){ p.keep=false; }); if(win){ gangRel.kartal=-30; gangsUnlocked=true; if(window.civilPost) civilPost('@kartal_riza','Simitçinin yanında yeni bir yüz varmış. Çarşıda herkes haddini bilir. Bilmeyene öğretiriz. 🦅'); } },
  outro:[['cemal',"Abi kaçtılar! Al bu simit benden. Yarın da benden. Öbür gün... bakarız, işler iyi giderse o da benden."],['cemal',"Ama dikkat et, Kartal Rıza bunu unutmaz. Bir de Galerici Nuri seni soruyordu, başı dertteymiş."]]},
 {giver:'nuri',title:'Galericinin Derdi',area:'Merkez Mahallesi',reward:400,rep:6,unlock:'Rehber: Galerici Nuri (emanet araba)',
  short:'Liman Tayfası\'nın çaldığı spor arabayı Nuri\'ye geri getir.',type:'Sürüş',
  intro:[['nuri',"Gel kardeşim gel! Simitçiyi kurtaran delikanlı sen misin? Maşallah."],['nuri',"Vitrindeki spor arabamı Liman Tayfası aldı. \"Test sürüşü\" dediler, üç gündür test ediyorlar. Eski Liman'da konteynerlerin yanındaymış."],['nuri',"O araba benim gözbebeğim. Kilometresi az. Ne kadar az? Çok az. Getir, karşılığını veririm."],['sen',"Çizik olursa?"],['nuri',"Çizik olursa... fiyatı düşer, benim de moralim. Hasarsız getirirsen ekstra veririm."]],
  start:function(M){ var t={x:(1*BP+5)*T,y:(10*BP+1.4)*T}; var car=makeVeh(VT.spor?'spor':'araba',t.x,t.y,0,'#e74c3c'); car.keep=true; car.owned=false; M.car=car; M.vehs=[car]; M.g=[]; for(var k=0;k<3;k++){ var s=sideSpot(t.x,t.y,30,120); var p=spawnGangMember('liman',s.x,s.y,k<2,false); p.keep=true; M.g.push(p); } M.phase=0; },
  upd:function(M,dt){ var car=M.car; if(car.dead) return 'Araba yandı! Nuri bunu duyunca ağlar.'; var gal=galPlace()||SC.nuri;
    if(M.phase===0){ M.tgt=car; M.obj='Eski Liman\'daki çalıntı spor arabayı al'; if(dist(pl.x,pl.y,car.x,car.y)<260&&!M.al){ M.al=true; M.g.forEach(function(p){ p.aggro=30; }); } if(pl.veh===car){ M.phase=1; toast('Liman Tayfası peşinde! Arabayı galeriye götür.',3); } }
    else { var hp=car.hp/car.P.hp; M.bar={l:'Araba durumu',v:hp,c:hp>0.7?'#2ecc71':hp>0.4?'#f1c40f':'#e74c3c'}; M.tgt=gal; M.obj='Arabayı Galerici Nuri\'ye götür'; if(pl.veh!==car){ M.obj='Arabaya geri bin!'; M.tgt=car; }
      else if(dist(car.x,car.y,gal.x,gal.y)<130){ M.bonus=hp>0.7?250:hp>0.45?100:0; exitVehicle(true); return 'win'; } }
    return null; },
  done:function(M){ M.g.forEach(function(p){ p.keep=false; }); if(M.car) M.car.keep=false; if(M.bonus){ addMoney(M.bonus,pl.x,pl.y-34); toast('Hasarsız teslim primi: +'+fmtMoney(M.bonus),2.5); } },
  outro:[['nuri',"Gözbebeğim! ...Bu çizik ne? Neyse, sen gelmişsin ya. Çizik karakter katar."],['nuri',"Al paranı. Bir de bundan sonra araba lazım olursa ara, çırağa bıraktırırım. Arkadaş fiyatı: normal fiyat ama güler yüzle."],['nuri',"Ha, Hüseyin Abi seni arıyordu. Çarşıyla ilgili bir mesele. Sesi hiç iyi gelmiyordu."]]},
 {giver:'huseyin',title:'Kara Cip',area:'Eski Çarşı',reward:250,rep:6,unlock:'Haritada: Beton Holding',
  short:'Esnafı tehdit eden siyah cipi fark ettirmeden takip et.',type:'Takip',
  intro:[['huseyin',"Evlat, duydun mu? Beton Bülent diye bir müteahhit çarşıyı yıkıp \"Yeditepe Rezidans & AVM\" yapacakmış."],['huseyin',"Her gün siyah bir cip geliyor, esnafa kâğıt imzalatmaya çalışıyorlar. \"Binanız çürük, imzalayın, size daire verelim\" diyorlar."],['huseyin',"Benim ocak 1974'ten beri ayakta. Üç deprem gördü, bir çatlak yok. Çürükse onların vicdanı çürük."],['huseyin',"Cip birazdan geçer. Takip et, nereye gidiyor öğren. Ama çok yaklaşma, fark ederler. Çok da uzak kalma, kaybedersin."]],
  start:function(M){ var v=spawnStoryCar('suv',260,520,'#111',175); v.goal={x:betonHQ.x,y:betonHQ.y,r:170,fn:function(){ M.arrived=true; }}; chooseNext(v); M.v=v; M.vehs=[v]; M.far=0; M.close=0; },
  upd:function(M,dt){ var v=M.v; if(v.dead) return 'Cip yandı, iz kayboldu!'; if(pl.veh===v) return 'Cipi çaldın! Gizlilik bitti.'; M.tgt=v; var d=dist(pl.x,pl.y,v.x,v.y);
    M.obj='Siyah cipi takip et · '+(d<90?'ÇOK YAKIN!':d>450?'ÇOK UZAK!':'mesafe iyi');
    if(d>450) M.far+=dt; else M.far=max(0,M.far-dt); if(d<90) M.close+=dt; else M.close=max(0,M.close-dt*0.5);
    M.bar={l:'Şüphe',v:clamp(max(M.close/3.5,M.far/8),0,1),c:'#e74c3c'};
    if(M.far>8) return 'Cipi kaybettin!'; if(M.close>3.5){ vehSay(v,'Bizi takip ediyorlar! Bas gaza!',3); return 'Fark edildin!'; }
    if(M.arrived) return 'win'; return null; },
  outro:[['sen',"Cip Yeşiltepe'deki camlı binaya girdi. Tabelada \"Beton Holding\" yazıyor."],['huseyin',"Demek yuvaları orası. Elimizde dedikodudan başka bir şey yok ama evlat. Kanıt lazım."],['huseyin',"Saadet Hanım'ın torunu Efe var, internet kafede oturur. Bilgisayardan anlar, okulu da pek sevmez. Ona git. Okulu asmasın ama, onu da söyle."]]},
 {giver:'efe',title:'Bit\'in Ağı',area:'Merkez Mahallesi',reward:350,rep:6,unlock:'Rehber: Bit Efe (kamera kayıtlarını siler)',
  short:'Efe\'yi Beton Holding\'in Wi-Fi menziline götür, veriyi indirirken koru, sonra eve bırak.',type:'Eskort / Savunma',
  intro:[['efe',"Hüseyin Abi mi gönderdi? Tamam. Ama önce kural: bana \"hacker\" deme, annem duyarsa bilgisayarı satar."],['efe',"Beton Holding'in Wi-Fi'ı binanın önüne taşıyor. Yakına gidersek sunucudaki raporlara bakarım. Laptopun şarjı %38, o yüzden hızlı olalım."],['sen',"Yürüyerek mi, arabayla mı?"],['efe',"Arabayla. Ama yavaş sür, midem hassas. Bir de... güvenlikçiler gelirse sen konuşursun, ben yazarım."]],
  start:function(M){ var e=SC.efe; e.hp=100; e.inCar=false; M.spot=sideSpot(betonHQ.x,betonHQ.y,140,260); M.phase=0; M.ents=[]; M.D=30; },
  upd:function(M,dt){ var e=SC.efe; efeTakeHits(dt); if(e.hp<=0) return 'Efe paniğe kapılıp laptopu kapattı!';
    if(!M.picked){ M.tgt=e; M.obj='Efe\'yi internet kafeden al'; if(near(e,90)){ M.picked=true; scSay(e,'Tamam, geliyorum. Çantamı aldım, şarj aletini aldım, annemden izin... alırım.',3); } return null; }
    if(M.phase!==1) efeFollow(dt);
    if(!e.inCar&&dist(e.x,e.y,pl.x,pl.y)>650) return 'Efe\'yi geride bıraktın!';
    if(M.phase===0){ M.tgt=M.spot; M.obj=e.inCar?'Efe\'yle Beton Holding\'in yakınına git':'Efe\'yi yanına al ve Wi-Fi menziline götür';
      if(pl.veh&&dist(pl.x,pl.y,M.spot.x,M.spot.y)<140) M.obj='Arabadan in, Efe\'yle işaretli noktaya yürü';
      if(!pl.veh&&!e.inCar&&dist(e.x,e.y,M.spot.x,M.spot.y)<70&&near(M.spot,90)){ M.phase=1; M.T=M.D; M.w=0; e.x=M.spot.x; e.y=M.spot.y; e.hack=true; e.state='idle'; scSay(e,'Bağlandım. Wi-Fi şifresi \"Beton123\". Ciddi misiniz?',3.5); } }
    else if(M.phase===1){ M.T-=dt; M.tgt=null; M.obj='Efe veriyi indiriyor: onu koru!'; M.bar={l:'İndirme %'+floor(100*(1-M.T/M.D)),v:1-M.T/M.D,c:'#55efc4'}; M.bar2={l:'Efe\'nin cesareti',v:e.hp/100,c:'#fdcb6e'};
      if(M.w===0&&M.T<M.D-4){ M.w=1; storyCall('efe',"Abi iki kişi geliyor! Ben yazıyorum, sen konuş. Ya da... konuşmanın ötesine geç.",4); for(var k=0;k<2;k++){ var s=sideSpot(e.x,e.y,200,330); M.ents.push(spawnStoryPed(s.x,s.y,{tgt:e,sp:100})); } toast('Güvenlik fark etti! Efe\'yi koru.',2.5); }
      if(M.w===1&&M.T<M.D-15){ M.w=2; for(k=0;k<3;k++){ s=sideSpot(e.x,e.y,200,330); M.ents.push(spawnStoryPed(s.x,s.y,{tgt:e,armed:k===0,sp:105})); } toast('Takviye geliyor!',2); }
      if(M.T<=0){ M.phase=2; e.hack=false; storyCall('huseyin',"Evlat, Efe'nin annesi aradı. 'Ders çalışıyor' dedim. Bir daha yalan söyletmeyin bana.",5); scSay(e,'Tamam, aldım! Şimdi beni eve götür, akşam yemeğine geç kalırsam asıl tehlike o.',3.5); sfx('ok'); } }
    else { M.tgt=efeCafe; M.obj='Efe\'yi internet kafeye geri bırak'; M.bar2={l:'Efe\'nin cesareti',v:e.hp/100,c:'#fdcb6e'};
      if(e.inCar&&pl.veh&&dist(pl.x,pl.y,efeCafe.x,efeCafe.y)<110){ return 'win'; } if(!e.inCar&&dist(e.x,e.y,efeCafe.x,efeCafe.y)<60) return 'win'; }
    return null; },
  done:function(M){ var e=SC.efe; e.inCar=false; e.hack=false; e.x=e.hx; e.y=e.hy; e.hp=100; e.state='idle'; (M.ents||[]).forEach(storyRelease); },
  outro:[['efe',"Raporları açtım. Çarşıdaki 42 dükkânın hepsine \"çürük bina\" raporu yazılmış. Hepsi aynı gün, aynı saatte."],['efe',"Bir müfettiş bir günde 42 bina gezemez. Ben bir günde 42 bölüm dizi bile izleyemiyorum, denedim."],['efe',"Bir şey daha: bu gece limandan bir kurye, imzalı orijinal dosyaları Holding'e götürecekmiş. Emekli bir komiser bu konuyu sormuştu forumda. Doğu İskelesi'nde balık tutuyormuş."]]},
 {giver:'naci',title:'Kurye Takibi',area:'Sahil Mahallesi',reward:450,rep:6,unlock:'Rehber: Komiser Naci (aranmayı sıfırlar)',
  short:'Beton\'un motorlu kuryesini durdur ve çantayı al.',type:'Kovalamaca',
  intro:[['naci',"Sen Hüseyin'in çırağısın. Yürüyüşünden belli, acelecisin. Otuz yıl komiserlik yaptım, Bülent'in dosyası hep elimden kaydı."],['naci',"Emekli oldum, oltayı aldım, buraya geldim. Balık yok ama şehri buradan daha iyi görüyorum."],['naci',"Kurye birazdan motorla geçecek. Durdur onu ama adama zarar verme, o da maaşlı. Bize lazım olan çantası."],['sen',"Yakalarsam ne yapayım?"],['naci',"Kibarca rica et. Olmazsa biraz daha kibarca."]],
  start:function(M){ var v=spawnStoryCar('motor',320,560,'#111',230); M.v=v; M.vehs=[v]; function ng(){ var q=randomNodePoint(v.x,v.y,1000,2400); v.goal={x:q.x,y:q.y,r:120,fn:ng}; v.halt=false; } ng(); if(v.ai) chooseNext(v); M.phase=0; M.lost=0; M.ents=[]; },
  upd:function(M,dt){ var v=M.v;
    if(M.phase===0){ var d=dist(pl.x,pl.y,v.x,v.y); M.tgt=v; M.obj='Motorlu kuryeyi durdur (çarp ya da lastiğine sık)'; M.bar={l:'Motorun durumu',v:clamp((v.hp/v.P.hp-0.42)/0.58,0,1),c:'#e17055'};
      if(d<240&&!M.seen){ M.seen=true; vehSay(v,'Kuryeyim abi, acelem var!',2.5); if(v.ai) v.ai.cruise=285; }
      if(d>950) M.lost+=dt; else M.lost=max(0,M.lost-dt); if(M.lost>8) return 'Kuryeyi kaybettin!';
      if(stalled(v)||pl.veh===v){ stallCar(v); var r=spawnStoryPed(v.x+14,v.y+14,{role:'runner',faction:'kurye',hp:40}); r.col='#e67e22'; r.pants='#2c3e50'; r.style='cap'; r.name='Kurye Tayfun'; say(r,'Ben sadece paket taşıyorum!',2.5); M.r=r; M.ents.push(r); M.phase=1; toast('Kurye kaçıyor! Yaya olarak yakala.',2.5); storyCall('naci',"Gördüm. Kibarca dedim, kibarca. Koşturma adamı, yorulunca duracak.",4.5); } }
    else if(M.phase===1){ var r=M.r; M.tgt=r; M.obj=pl.veh?'Arabadan in, kuryeyi yaya yakala':'Kuryeyi yakala'; if(r.state==='dead'||peds.indexOf(r)<0){ M.harsh=true; M.bag={x:r.x+8,y:r.y}; M.phase=2; return null; }
      if(dist(r.x,r.y,pl.x,pl.y)>1000) return 'Kurye kaçtı!';
      if(r.hp<r.hp0||(plOnFoot()&&dist(r.x,r.y,pl.x,pl.y)<22)){ r.role='idle'; r.a=atan2(pl.y-r.y,pl.x-r.x); say(r,'Tamam abi tamam! Al çantayı. Ben sadece teslimat yapıyorum, içinde ne var bilmem!',3.5); M.bag={x:r.x+10,y:r.y+4}; M.phase=2; } }
    else { M.tgt=M.bag; M.obj='Çantayı al'; if(plOnFoot()&&near(M.bag,24)) return 'win'; }
    return null; },
  draw:function(M){ if(M.bag&&M.phase===2){ ctx.fillStyle='#6d4c41'; rr(ctx,M.bag.x-7,M.bag.y-5,14,10,2); ctx.fill(); ctx.strokeStyle='#3e2723'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(M.bag.x,M.bag.y-5,3.5,PI,0); ctx.stroke(); } },
  done:function(M,win){ (M.ents||[]).forEach(storyRelease); if(M.v){ M.v.keep=false; if(!M.v._stalled) relCar(M.v); } if(win&&M.harsh){ repChange('Sahil Mahallesi',-5); toast('Naci: "Bu kadarı gerekmezdi evlat."',2.5); } },
  outro:[['naci',"Çantada imzalı dosyalar yok. Bir kart var: \"Arşiv — B Blok arka kapı\". Ve bir not: \"Raporlar pazartesiye kadar kasada.\""],['naci',"Demek ki asıl raporlar Holding'in arşivinde. Bu kart arka kapıyı açar. Ama ön kapıda değil, arkada iş var."],['naci',"Gece git. Gürültü yok, kahramanlık yok. Kamera görürse her şey biter."]]},
 {giver:'naci',title:'Gece Arşivi',area:'Yeşiltepe',reward:600,rep:8,unlock:'Kanıt: sahte raporlar',
  short:'Beton Holding\'in arka kapısından gizlice gir, raporları al, fark edilmeden çık.',type:'Gizlilik',
  intro:[['naci',"Kural basit: güvenlikçilerin bakış açısına girme. Sarı alanlar onların gördüğü yer."],['naci',"Arkadan yaklaşırsan birini sessizce etkisiz bırakabilirsin. Ama bayılan adamı başkası görürse alarm çalar."],['sen',"Arabayla gidip kapının önüne park etsem?"],['naci',"Gece yarısı arşivin önüne park eden araba... Evlat, ben bile şüphelenirim."]],
  start:function(M){ var b=betonHQ.b, bi=b?floor((b.x+1)/T/BP):11, bj=b?floor((b.y+1)/T/BP):2, r=ringOf(bi,bj); M.r=r;
    var cx=b?clamp(b.x+b.w/2,r.x0,r.x1):(r.x0+r.x1)/2, cy=b?clamp(b.y+b.h/2,r.y0,r.y1):(r.y0+r.y1)/2, mids=[{x:cx,y:r.y0},{x:cx,y:r.y1},{x:r.x0,y:cy},{x:r.x1,y:cy}], bd=-1;
    mids.forEach(function(m){ var dd=dist(m.x,m.y,betonHQ.x,betonHQ.y); if(dd>bd){ bd=dd; M.door=m; } });
    var C=[{x:r.x0,y:r.y0},{x:r.x1,y:r.y0},{x:r.x1,y:r.y1},{x:r.x0,y:r.y1}]; M.g=[];
    for(var k=0;k<4;k++){ var a=C[k], c=C[(k+1)%4], f=rnd(0.1,0.9), p=spawnStoryPed(lerp(a.x,c.x,f),lerp(a.y,c.y,f),{role:'guard',hp:45}); p.wp=[a,c]; p.wi=1; p.sp=36; M.g.push(p); }
    var pf=spawnStoryPed(betonHQ.x,betonHQ.y,{role:'guard',hp:45}); pf.wp=[{x:betonHQ.x,y:betonHQ.y}]; pf.sp=0; pf.a=atan2(betonHQ.y-(r.y0+r.y1)/2,betonHQ.x-(r.x0+r.x1)/2); pf.baseA=pf.a; M.g.push(pf);
    
    M.ents=M.g.slice(); M.sus=0; M.phase=0; M.grab=0; storyCall('naci',"Sarı alanlar onların gördüğü yer. Arkadan yaklaş; gözleri önde, dertleri maaşta.",5); },
  upd:function(M,dt){ var seen=0;
    M.g.forEach(function(p){ if(p.state==='dead'||!p.storyAI) return; if(p.alerted){ M.alarm=true; return; }
      if(p.wp.length>1){ var w=p.wp[p.wi]; if(p.waitT>0){ p.waitT-=dt; p.a=p.baseA+sin(time*1.6+p.ph)*0.9; } else { var a=atan2(w.y-p.y,w.x-p.x); p.a=a; p.baseA=a; p.ph+=dt*5; pedMoveFree(p,cos(a)*p.sp*dt,sin(a)*p.sp*dt); if(dist(p.x,p.y,w.x,w.y)<6){ p.wi=(p.wi+1)%p.wp.length; p.waitT=rnd(1.5,3); } } }
      else p.a=p.baseA+sin(time*0.8+p.ph)*0.8;
      var R=pl.veh?200:145, d=dist(p.x,p.y,pl.x,pl.y);
      if(!pl.dead&&d<R&&Math.abs(angDiff(p.a,atan2(pl.y-p.y,pl.x-p.x)))<0.62&&los(p.x,p.y,pl.x,pl.y)){ seen=max(seen,(pl.veh?1.7:1.15)*(1.5-d/R)); p.seeing=true; } else p.seeing=false;
      M.g.forEach(function(q){ if(q.ko&&!q.found&&dist(p.x,p.y,q.x,q.y)<120&&Math.abs(angDiff(p.a,atan2(q.y-p.y,q.x-p.x)))<0.6&&los(p.x,p.y,q.x,q.y)){ q.foundT=(q.foundT||0)+dt; if(q.foundT>1.2){ q.found=true; say(p,'Hey! Mehmet yerde yatıyor!',2.5); M.alarm=true; } } }); });
    if(seen>0) M.sus=min(1,M.sus+dt*seen); else M.sus=max(0,M.sus-dt*0.3);
    if(M.sus>=1) M.alarm=true;
    if(M.alarm){ crime(1); return 'Alarm çaldı! Raporlar kasaya kilitlendi.'; }
    M.bar={l:M.sus>0.05?'Dikkat çekiyorsun!':'Gizli',v:M.sus,c:M.sus>0.6?'#e74c3c':'#f1c40f'};
    if(M.phase===0){ M.tgt=M.door; M.obj=near(M.door,500)?'Arka kapıya ulaş (sarı alanlardan uzak dur)':'Beton Holding\'e git · arka kapıyı kullan';
      if(plOnFoot()&&near(M.door,28)){ M.grab+=dt; M.bar2={l:'Arşivde dosya aranıyor',v:M.grab/2.5,c:'#74b9ff'}; if(M.grab>=2.5){ M.phase=1; sfx('ok'); toast('Raporlar sende! Fark edilmeden uzaklaş.',3); storyCall('naci',"Aldın mı? Koşma. Koşan adam suçlu görünür. Yürü, sanki işe geç kalmışsın.",4.5); } } else M.grab=max(0,M.grab-dt); }
    else { M.tgt=null; var dd=dist(pl.x,pl.y,betonHQ.x,betonHQ.y); M.obj='Fark edilmeden uzaklaş ('+max(0,floor((520-dd)/T*10))+' m)'; if(dd>520) return 'win'; }
    return null; },
  draw:function(M){ M.g.forEach(function(p){ if(p.state==='dead'||!p.storyAI) return; if(dist(p.x,p.y,cam.x,cam.y)>900) return; var R=pl.veh?200:145;
      ctx.fillStyle=p.seeing?'rgba(255,80,60,.26)':'rgba(255,226,110,.17)'; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.arc(p.x,p.y,R,p.a-0.62,p.a+0.62); ctx.closePath(); ctx.fill();
      ctx.strokeStyle=p.seeing?'rgba(255,80,60,.6)':'rgba(255,226,110,.35)'; ctx.lineWidth=1.5; ctx.stroke();
      ctx.fillStyle='#e8e8e8'; ctx.beginPath(); ctx.arc(p.x+cos(p.a)*9,p.y+sin(p.a)*9,2.2,0,TAU); ctx.fill(); });
    if(M.phase===0&&M.door){ ctx.fillStyle='#74b9ff'; rr(ctx,M.door.x-6,M.door.y-8,12,16,2); ctx.fill(); } },
  done:function(M){ (M.ents||[]).forEach(function(p){ p.keepBody=false; storyRelease(p); }); },
  outro:[['naci',"Bunlar... bunlar sahte. Bak, imza hep aynı: \"Müf. S. Kaya\". Sabri Kaya. İmar'da memur, tanırım."],['naci',"Sabri dürüst adamdır. Ya zorla imzalattılar ya imzası taklit edildi. İfade verirse dava biter."],['naci',"Telefonda konuştum, korkuyor. Yarın sabah vapurda buluşmak istiyor. Kalabalıkta kimse kimseyi fark etmez, öyle diyor."]]},
 {giver:'naci',title:'Vapurda Randevu',area:'Eski Liman',reward:500,rep:8,unlock:'Kanıt: Sabri\'nin ifadesi',
  short:'Vapurda memur Sabri\'yi bul, ifadesini al ve Hüseyin Abi\'ye ulaştır.',type:'Vapur / Kaçış',
  intro:[['naci',"Sabri, Eski Liman İskelesi'nden vapura binecek. Gözlüklü, kravatlı, elinde gazete. Kravatı da gevşektir, adam stresli."],['naci',"Yanlış kişiye yaklaşırsan Sabri ürker. İki hata hakkın var, sonra iner gider."],['sen',"Ya Bülent'in adamları da oradaysa?"],['naci',"Olabilirler. İnince hiç oyalanma, doğruca Hüseyin'in ocağına git."]],
  start:function(M){ M.phase=0; M.ents=[]; },
  upd:function(M,dt){ if(M.phase===0){ M.tgt=PIER_XY.eski; M.obj='Eski Liman İskelesi\'ne git (yaya)'; if(plOnFoot()&&near(PIER_XY.eski,48)&&!storyFerry) openStoryFerry(M); }
    else if(M.phase===1){ M.tgt=SC.huseyin; M.obj='Sabri\'nin ifadesini Hüseyin Abi\'ye götür'; if(near(SC.huseyin,pl.veh?80:40)) return 'win'; }
    return null; },
  done:function(M){ (M.ents||[]).forEach(storyRelease); if(storyFerry){ storyFerry=null; paused=false; } },
  outro:[['huseyin',"Geldin mi evlat! Otur otur. Bu ne, ifade mi? Sabri imzalamış... Aferin ona."],['huseyin',"Artık iş gazeteye kaldı. Ama Bülent her yolu tutar. Bize çarşıyı bilen birileri lazım."],['huseyin',"Kartal Rıza... Kırk yıllık küsüz onunla. Ama çarşı onun da mahallesi. Git konuş. Belki kanı kaynar."]]},
 {giver:'riza',title:'Kartal\'ın Sınavı',area:'Eski Çarşı',reward:500,rep:8,unlock:'Rehber: Kartal Rıza (koruma gönderir)',
  short:'Çarşı turunu 55 saniyede bitirip Rıza\'ya kendini kanıtla.',type:'Yarış',
  intro:[['riza',"Vay vay. Simitçinin bekçisi gelmiş. Adamlarımı kovaladın, şimdi de yardım mı istiyorsun?"],['sen',"Bülent çarşıyı yıkarsa senin mahallen de gider Rıza."],['riza',"...Haklısın. AVM'de çay 80 lira olacakmış. Bunu kabul edemem."],['riza',"Ama önce kendini kanıtla. Çarşı turunu arabayla 55 saniyede bitir. Kırmızı ışıkları ben görmedim, sen de görme."]],
  start:function(M){ M.cp=[]; [[1,1],[4,1],[4,4],[4,7],[1,7],[1,4]].forEach(function(q){ M.cp.push({x:nodeX(q[0]),y:nodeY(q[1])}); }); M.i=0; M.T=55; },
  upd:function(M,dt){ if(!pl.veh){ M.obj='Bir araca bin (yarış arabayla)'; M.tgt=null; M.bar=null; return null; } M.T-=dt; if(M.T<=0) return 'Süre doldu! Rıza kahkahayı bastı.'; var c=M.cp[M.i]; M.tgt=c; M.obj='Kontrol noktası '+(M.i+1)+'/'+M.cp.length;
    M.bar={l:Math.ceil(M.T)+' sn',v:M.T/55,c:M.T>25?'#f1c40f':'#e74c3c'};
    if(dist(pl.x,pl.y,c.x,c.y)<75){ M.i++; sfx('ok'); if(M.i===3) storyCall('riza',M.T>28?"Fena değil! Rahmetli babam bu turu pazar arabasıyla bu sürede atardı ama.":"Hadi hadi! Ben bu hızla çay söylerim!",4); floatText(pl.x,pl.y-20,M.i+'/'+M.cp.length,'#f1c40f'); if(M.i>=M.cp.length) return 'win'; } return null; },
  draw:function(M){ for(var k=M.i;k<min(M.cp.length,M.i+2);k++){ var c=M.cp[k]; ctx.globalAlpha=k===M.i?0.9:0.35; ctx.strokeStyle='#f1c40f'; ctx.lineWidth=4; ctx.setLineDash([10,8]); ctx.beginPath(); ctx.arc(c.x,c.y,75,time*0.8,time*0.8+TAU); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle='#f1c40f'; ctx.font='bold 22px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(String(k+1),c.x,c.y); } ctx.globalAlpha=1; },
  done:function(M,win){ if(win) gangRel.kartal=40; },
  outro:[['riza',"Ha ha! Sürüşün fena değil. Tamam, Kartallar seninle."],['riza',"Bir şey bilmen lazım: Bülent'in adamları bu gece yıkım ekibi gönderecekmiş. \"Acil tahliye kararı\" diye bir kâğıtları var, mahkemeden değil, fotokopiden."],['riza',"Hüseyin'in ocağında buluşalım. Barikat kuracağız."]]},
 {giver:'riza',title:'Çarşıyı Savun',area:'Eski Çarşı',reward:900,rep:15,unlock:'Kartallar artık dost',
  short:'Yıkım kamyonetlerini durdur, Hüseyin\'in ocağını koru (3 dalga).',type:'Savunma',
  intro:[['riza',"Kepçeyi sokağa sokamazlar, dar. O yüzden kamyonetle gelip \"söküm\" yapacaklar. Önce ocak, sonra tüm çarşı."],['huseyin',"Ocağımın önüne masaları dizdik. 1974'ten beri burada çay demliyorum, bu gece de demleyeceğim."],['riza',"Kamyonetleri barikata ulaşmadan durdur: çarp, lastiğine sık, ya da direksiyona sen geç. Adamlarım diğer sokakları tutuyor."],['sen',"Kaç tane geliyorlar?"],['riza',"Bilmiyorum. Bülent'in sabrı kadar. Yani çok değil."]],
  start:function(M){ M.oc={x:SC.huseyin.x,y:SC.huseyin.y}; var bd=1e9; for(var i=0;i<14;i++) for(var j=0;j<13;j++){ if(!nodeValid(i,j)) continue; var dd=dist(nodeX(i),nodeY(j),M.oc.x,M.oc.y); if(dd<bd){ bd=dd; M.gp={x:nodeX(i),y:nodeY(j)}; } } M.hp=100; M.wave=0; M.rest=8; var q=randomNodePoint(M.oc.x,M.oc.y,40,260); var rc=makeVeh(VT.cip||VT.suv?'suv':'araba',q.x+LANE*0.5,q.y,PI/2,'#f1c40f'); rc.mode='park'; M.rcar=rc; storyCall('riza',"Köşeye sarı cipimi bıraktım. Anahtar üstünde, çizersen Hüseyin'in hesabına yazarım.",5); M.trucks=[]; M.ents=[]; M.vehs=[]; },
  upd:function(M,dt){ if(M.hp<=0) return 'Barikat yıkıldı! Ocağın camları indi.';
    var act=M.trucks.filter(function(v){ return !v._done; });
    M.trucks.forEach(function(v){ if(v._done) return; v.at=(v.at||0)+dt; if(stalled(v)||pl.veh===v){ v._done=true; if(pl.veh!==v) stallCar(v); else { v.goal=null; } floatText(v.x,v.y-20,'Durduruldu!','#7CFC7C'); sfx('ok'); } else if(v.at>80){ v._done=true; relCar(v); toast('Bir kamyonet trafikte kaldı, geri döndü.',2); } });
    var foes=M.ents.filter(function(p){ return p.storyAI&&p.state!=='dead'&&peds.indexOf(p)>=0; });
    M.bar={l:'Barikat',v:M.hp/100,c:M.hp>50?'#2ecc71':'#e74c3c'};
    if(M.rest>0){ M.rest-=dt; M.obj=(M.wave===0?'Hazırlan: ':'Nefes al: ')+Math.ceil(M.rest)+' sn sonra '+(M.wave+1)+'. dalga'; M.tgt=M.oc; if(M.rest<=0) storyWave(M); return null; }
    if(!act.length&&!foes.length){ if(M.wave>=3) return 'win'; M.rest=7; toast(M.wave+'. dalga püskürtüldü!',2.5); sfx('ok'); storyCall(M.wave===1?'huseyin':'riza',M.wave===1?"Bir kamyonet gitti, çaylar soğumadan. Gelen olursa yine masaya oturturuz.":"Son dalga geliyor! Bülent'in kamyonet bütçesi bitmek üzere herhalde.",4.5); return null; }
    var best=null,bd=1e9; act.forEach(function(v){ var dd=dist(v.x,v.y,M.oc.x,M.oc.y); if(dd<bd){bd=dd;best=v;} }); if(!best) foes.forEach(function(p){ var dd=dist(p.x,p.y,pl.x,pl.y); if(dd<bd){bd=dd;best=p;} });
    M.tgt=best; M.obj=M.wave+'. dalga · Kamyonet: '+act.length+' · Güvenlik: '+foes.length; return null; },
  draw:function(M){ var o=M.oc; ctx.strokeStyle='rgba(46,204,113,.7)'; ctx.lineWidth=3; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.arc(o.x,o.y,60,0,TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='#8d6e63'; for(var k=0;k<5;k++){ var a=-0.9+k*0.45; ctx.fillRect(o.x+cos(a)*46-6,o.y+sin(a)*46-4,12,8); }
    M.trucks.forEach(function(v){ if(v._done||v.dead) return; ctx.strokeStyle='rgba(231,76,60,.9)'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(v.x,v.y,34+sin(time*6)*3,0,TAU); ctx.stroke(); }); },
  marks:function(M){ return M.trucks.filter(function(v){ return !v._done&&!v.dead; }); },
  done:function(M){ (M.ents||[]).forEach(storyRelease); M.trucks.forEach(function(v){ v.keep=false; if(!v._stalled&&!v.dead) relCar(v); }); },
  outro:[['huseyin',"Ocak ayakta! Masalar biraz yamuldu ama onlar zaten yamuktu."],['riza',"Hüseyin... Kırk yıl sonra ilk kez aynı taraftayız."],['huseyin',"Otur Rıza, çayını koyayım. Şekersiz, değil mi? Unutmadım."],['huseyin',"Evlat, sıra sende. Raporları ve Sabri'nin ifadesini Yeditepe Gazetesi'ne, Muhabir Leyla'ya götüreceksin. Bülent son kozunu oynayacak, dikkat et."]]},
 {giver:'huseyin',title:'Çarşı Bizim',area:'Eski Çarşı',reward:2500,rep:20,unlock:'Hikaye tamamlandı · Eski Çarşı Kartallara emanet',
  short:'Kanıtları Muhabir Leyla\'ya ulaştır, kaçan Bülent\'i durdur ve yüzleş.',type:'Final',final:true,
  intro:[['huseyin',"Bu dosyalar çarşının kırk yılı evlat. Kırk yıl çay, kırk yıl dedikodu, kırk yıl \"yarın öderim\"."],['huseyin',"Siyah cipler peşine düşecek. Durma, yavaşlama, çay molası verme. Verme dedim, çünkü sen verirsin."],['sen',"Merak etme abi. Çay ocakta beklesin, soğumadan gelirim."]],
  start:function(M){ M.phase=0; M.ch=[]; M.vehs=[]; M.ents=[]; for(var k=0;k<3;k++){ var v=spawnStoryCar('suv',viewRadius()+60,viewRadius()+520,'#111',265); v.goal={x:pl.x,y:pl.y,r:0}; v.hunter=true; M.ch.push(v); M.vehs.push(v); } M.lost=0; },
  upd:function(M,dt){
    if(M.phase===0){ M.tgt=SC.leyla; M.obj='Kanıtları Yeditepe Gazetesi\'ne, Leyla\'ya götür!';
      M.ch.forEach(function(v){ if(v.dead||v._stalled) return; if(stalled(v)){ stallCar(v); return; } v.goal.x=pl.x; v.goal.y=pl.y; v.halt=false; v.ht=(v.ht||1)-dt; var d=dist(v.x,v.y,pl.x,pl.y); if(d<260&&v.ht<=0&&los(v.x,v.y,pl.x,pl.y)){ v.ht=rnd(0.9,1.5); var a=atan2(pl.y-v.y,pl.x-v.x)+rnd(-0.12,0.12); bullets.push({x:v.x+cos(a)*20,y:v.y+sin(a)*20,vx:cos(a)*600,vy:sin(a)*600,life:0.6,from:'c',dmg:4}); sfx('shot'); } });
      if(near(SC.leyla,42)){ if(pl.veh){ M.obj='Arabadan in, dosyaları Leyla\'ya ver!'; } else { M.phase=-1; M.ch.forEach(relCar);
        showDialog([['leyla',"Sen Hüseyin Abi'nin gönderdiği kişisin. Ver bakayım... Aynı gün 42 rapor, aynı imza, imza sahibinin ifadesi. Bu manşet!"],['leyla',"Haber yarın sabah çıkar ama... bir dakika. Telefonum. Holding'deki kaynağım yazıyor: Bülent ofisten çıkmış, Eski Liman'a gidiyor. Teknesi orada."],['sen',"Kaçıyor."],['leyla',"Haber çıkmadan şehirden çıkarsa dava yıllar sürer. Durdur onu! Ben de Komiser Naci'yi arıyorum."]],function(){
          var c=spawnStoryCar('suv',380,700,'#0b0b0b',255); c.goal={x:PIER_XY.eski.x,y:PIER_XY.eski.y-60,r:170,fn:function(){ M.escaped=true; }}; chooseNext(c); M.cip=c; M.vehs.push(c); vehSay(c,'Bas! Bas! Tekne hazır mı?',3); M.phase=1; toast('Bülent kaçıyor! Cipini durdur.',3); storyCall('leyla',"Naci'yi aradım, ekip yolda. Sen onu limana varmadan durdur! Tekne motorunu çalıştırıyorlarmış.",5); }); } }
      return null; }
    if(M.phase===-1) return null;
    if(M.phase===1){ var c=M.cip; M.tgt=c; M.obj='Bülent\'in cipini durdur!'; M.bar={l:'Cipin durumu',v:clamp((c.hp/c.P.hp-0.42)/0.58,0,1),c:'#e17055'};
      if(M.escaped) return 'Bülent tekneye binip kaçtı!';
      if(dist(pl.x,pl.y,c.x,c.y)>1300) M.lost+=dt; else M.lost=max(0,M.lost-dt); if(M.lost>9) return 'Bülent\'i kaybettin!';
      if(stalled(c)||pl.veh===c){ stallCar(c); var b=SC.bulent; b.gone=false; b.x=c.x+20; b.y=c.y+16; if(!freeR(b.x,b.y)){ var s=sideSpot(c.x,c.y,10,80); b.x=s.x; b.y=s.y; } scSay(b,'Durun! Avukatımı arıyorum! ...Avukatım da telefonu açmıyor.',3.5);
        for(var k=0;k<3;k++){ var s2=sideSpot(c.x,c.y,40,140); M.ents.push(spawnStoryPed(s2.x,s2.y,{armed:k<2,hp:55})); } M.phase=2; toast('Bülent\'in korumaları! Önce onları hallet.',3); storyCall('naci',"İki dakikaya oradayım. Bülent'i bırakma ama elini de sürme, avukatlar böyle şeyleri çok sever.",5); }
      return null; }
    var foes=M.ents.filter(function(p){ return p.storyAI&&p.state!=='dead'&&peds.indexOf(p)>=0; }), b=SC.bulent;
    if(foes.length){ M.tgt=foes[0]; M.obj='Korumaları etkisiz bırak: '+foes.length+' kaldı'; return null; }
    M.tgt=b; M.obj='Bülent\'le yüzleş'; if(plOnFoot()&&near(b,40)) return 'win'; return null; },
  done:function(M,win){ (M.ents||[]).forEach(storyRelease); (M.vehs||[]).forEach(function(v){ v.keep=false; if(!v._stalled&&!v.dead) relCar(v); }); if(win) stageFinale(); if(!win&&SC.bulent){ SC.bulent.x=SC.bulent.hx; SC.bulent.y=SC.bulent.hy; SC.bulent.gone=false; } },
  outro:[['bulent',"Bakın, bu bir yanlış anlaşılma. Ben sadece çarşıya biraz... beton sevgisi getirmek istemiştim."],['sen',"42 sahte rapor, bir fotokopi mahkeme kararı ve gece gelen kamyonetler. Çok sevgi dolu."],['naci',"(sirenlerle gelir) Bülent Bey, otuz yıl bekledim bu anı. Emekli olduğuma ilk kez üzüldüm, kelepçeyi ben takamıyorum."],['naci',"Arkadaşlar, alın beyefendiyi. Avukatını da arayın, bize de lazım."],['leyla',"Manşet hazır: \"ÇARŞI AYAKTA, BETON YERDE\". Biraz iddialı oldu ama okuyucu sever."],['efe',"Ben de Holding'in sitesine bakım ekranı koydum. Şaka şaka. Ama aklımdan geçti."],['riza',"Çarşıyı bundan sonra Kartallar korur. Haraç yok, söz. Simit parası da veririz Cemal."],['huseyin',"Evlat... Bu şehre hastane kapısından geldin, bak şimdi çarşının yarısı sana çay borçlu."],['huseyin',"Ama şehir büyük, hikâye bitmez. Hadi otur, bir çay daha koyayım."]]}
];
function storyWave(M){ M.wave++; var nT=[1,2,2][M.wave-1]||2, nG=[2,3,4][M.wave-1]||3, oc=M.oc;
  for(var k=0;k<nT;k++){ var v=spawnStoryCar('kamyonet',1000+k*200,1500+k*200,'#e1b12c',140); (function(v){ var gp=M.gp||oc; v.goal={x:gp.x,y:gp.y,r:110,fn:function(){ if(v._done) return; v._done=true; M.hp-=40; cam.shake=10; sfx('hit'); for(var i=0;i<16;i++) addPart(oc.x+rnd(-30,30),oc.y+rnd(-20,20),rnd(-60,60),rnd(-80,-10),1,rnd(2,5),'#8d6e63',0); toast('Kamyonet barikata dayandı! Barikat -40',2.5); relCar(v); }}; })(v); chooseNext(v); vehSay(v,'Söküm ekibi! Çekilin!',3); M.trucks.push(v); M.vehs.push(v); }
  for(k=0;k<nG;k++){ var s=sideSpot(oc.x,oc.y,320,600); M.ents.push(spawnStoryPed(s.x,s.y,{armed:M.wave>=2&&k===0,hp:45})); }
  toast(M.wave+'. dalga! '+nT+' kamyonet geliyor.',3); sfx('ok'); }
// ---------- görev çerçevesi ----------
function storyGiver(){ var i=nextMI(); if(i<0) return null; var M=MISSIONS[i]; return M?M.giver:null; }
/* hedef kartı için: sıradaki görev (ad + tek cümle hedef + nokta) */
window.storyHedef=function(){ var A=curM(); if(A&&A.tgt) return {baslik:A.title||'Görev',hedef:A.obj||'',x:A.tgt.x,y:A.tgt.y}; var i=nextMI(); if(i<0) return null; var M=MISSIONS[i], g=M&&M.giver; if(!g||!SC[g]) return null; return {baslik:M.title,hedef:SC_DEF[g].n+' seni bekliyor. '+(M.short||''),x:SC[g].x,y:SC[g].y}; };
function startMission(i,retry){ var M=MISSIONS[i]; if(!M||curM()) return; storyFail=null;
  var go=function(){ var c=SC[M.giver]; if(retry&&c&&!c.gone&&dist(pl.x,pl.y,c.x,c.y)>220){ if(pl.veh) exitVehicle(true); var ox=c.x+26, oy=c.y+12; if(!freeR(ox,oy)){ var s=sideSpot(c.x,c.y,20,90); ox=s.x; oy=s.y; } pl.x=ox; pl.y=oy; cam.x=ox; cam.y=oy; }
    var A={def:M,idx:i,obj:'',tgt:null,t:0}; story.active=A; try{ M.start(A); }catch(e){ console.warn(e); story.active=null; toast('Görev başlatılamadı, tekrar dene.',2); return; } storyWin=null; toast((retry?'TEKRAR: ':'GÖREV: ')+M.title,2.5); sfx('ok'); };
  if(retry) go(); else showDialog(M.intro,go); }
function endMission(win,why){ var A=story.active; if(!A) return; var M=A.def; story.active=null; try{ if(M.done) M.done(A,win); }catch(e){ console.warn(e); }
  if(win){ showDialog(M.outro,function(){
      addMoney(M.reward,pl.x,pl.y-20); repChange(M.area,M.rep); story.tot.money+=M.reward; story.tot.rep+=M.rep; story.log[A.idx]={t:Date.now(),tries:(story.log[A.idx]&&story.log[A.idx].tries)||0};
      if(window.gainXP) gainXP(120+M.reward/5); story.stage=max(story.stage,A.idx+1); if(story.missed&&story.missed[A.idx]) delete story.missed[A.idx];
      storyWin={M:M,t:0,bonus:A.bonus||0};
      if(M.final){ story.done=true; showEnding(); }
      storySave(); if(window.saveGame) saveGame(); }); }
  else { story.log[A.idx]=story.log[A.idx]||{}; story.log[A.idx].tries=(story.log[A.idx].tries||0)+1; storyFail={M:M,idx:A.idx,why:why||'',t:0,retry:(function(i){ return function(){ startMission(i,true); }; })(A.idx)}; sfx('hit'); }
}
function showEnding(){ if(window.civilPost){ civilPost('@yeditepe_gazetesi','SON DAKİKA: Beton Bülent gözaltında! 42 sahte \"çürük bina\" raporu ortaya çıktı, çarşı yıkımı iptal. #ÇarşıAyakta',{likes:9999,good:true}); civilPost('@cayci_huseyin','Bu akşam meydanda çaylar benden! Şekerliğe dokunmayın, sayılı. #ÇarşıAyakta',{likes:3200,good:true}); civilPost('@bit_efe','Bugün okulu asmadım. Sadece biraz geç kaldım. Çok geç. #ÇarşıAyakta',{likes:1400,good:true}); }
  if(SC.bulent) SC.bulent.gone=true; turf['Eski Çarşı']='kartal'; gangRel.kartal=max(gangRel.kartal,60);
  for(var k=0;k<6;k++){ (function(k){ setTimeout(function(){ for(var i=0;i<20;i++) addPart(pl.x+rnd(-200,200),pl.y+rnd(-150,150),rnd(-50,50),rnd(-80,-20),1.5,3,pick(['#ff6b9a','#ffd166','#7bdff2','#2ecc71'])); },k*400); })(k); }
  setTimeout(function(){ storyApplyState(); playEpilogue(); },1600); }
// final sahnesi: herkes Bülent'in cipinin başında, polis geliyor
function stageFinale(){ var b=SC.bulent, ring=[['naci',40,-30],['leyla',-38,-26],['efe',-30,30],['riza',36,32],['huseyin',0,46]];
  ring.forEach(function(q){ var c=SC[q[0]]; if(!c) return; var x=pl.x+q[1], y=pl.y+q[2]; if(!freeR(x,y)){ var s2=sideSpot(pl.x,pl.y,20,90); x=s2.x; y=s2.y; } c.x=x; c.y=y; c.fishing=false; c.a=atan2(b.y-y,b.x-x); });
  if(VT.polis){ var q=randomNodePoint(pl.x,pl.y,60,220); var v=makeVeh('polis',q.x,q.y,0); v.siren=true; v.mode='park'; v.finaleCop=true; } }
function epiHome(){ for(var k in SC){ var c=SC[k]; c.x=c.hx; c.y=c.hy; c.inCar=false; c.hack=false; } if(SC.naci) SC.naci.fishing=true; if(SC.bulent) SC.bulent.gone=true; vehicles.forEach(function(v){ if(v.finaleCop) v.siren=false; }); }
function playEpilogue(){ epiHome(); function at(k){ var c=SC[k]; return c?{cam:{x:c.x,y:c.y}}:{}; }
  var hq=betonHQ?{cam:{x:betonHQ.x,y:betonHQ.y}}:{};
  showDialog([['_',"Bir hafta sonra..."],
    ['huseyin',"Ocağa yeni tabela astırdım: \"1974'ten beri — yıkılmadan.\" Rıza yazdırdı, imla hatası da onun.",at('huseyin')],
    ['cemal',"Simit hâlâ 5 lira. Dava sürerken zam yapmaya utandım. Dava bitince de utanırım herhalde.",at('cemal')],
    ['nuri',"Holding'in ciplerini icradan aldım. Az kullanılmış. Ne kadar az? Mahkeme kadar az.",at('nuri')],
    ['efe',"Okulda bilgisayar kulübü kurdum. Kural bir: kimse kimsenin Wi-Fi'ına girmiyor. Kural iki: bana hacker demiyorsunuz.",at('efe')],
    ['_',"Beton Holding'in camlarına \"KİRALIK\" yazısı asıldı. Emlakçılar \"deniz manzaralı\" diyor. Deniz yine biraz uzak.",hq],
    ['naci',"Otuz yıl sonra ilk balığı tuttum. Küçük bir istavrit. Ama Bülent'in dosyası kadar büyük bir mutluluk.",at('naci')],
    ['leyla',"Haber üç gün gündemde kaldı, sonra yerini martı ile simitçi kavgasına bıraktı. Şehir böyle. Ben davayı takipteyim.",at('leyla')],
    ['riza',"Kartallar artık haraç toplamıyor. Çarşı bekçiliği yapıyoruz, esnaf da çay ısmarlıyor. Ücret değil bu, gönül borcu.",at('riza')],
    ['huseyin',"Şehir büyük evlat. Dertli insan çok, telefonun da çalar durur. Sen yine de her akşam bir çaya gel.",at('huseyin')],
    ['_',"YEDİTEPE AYAKTA — Ana hikâye bitti. Şehir hâlâ seninle: yan görevler, işler, çalan telefonlar..."]],function(){
      toast('HİKAYE TAMAMLANDI — şehir seni konuşuyor.',5); story.epi=true; storySave(); }); }
// hikâye sonrası şehir tepkileri
var EPI_BARK=["Sen gazetedeki çocuk değil misin? Fotoğrafta daha uzun duruyordun.","Bülent'in davası başlamış, üç yıl sürermiş. Bizde her şey üç yıl sürer.","Çarşıda çay hâlâ 10 lira. Sağ ol kardeşim.","Hüseyin Abi'nin ocağına gazeteciler gelmiş, çay içip gitmişler. Parasını da vermişler, inanılmaz.","Kartallar bana 'iyi günler' dedi. Korktum açıkçası.","Teyzem seni Cıvıl'da görmüş, 'evlenecek mi' diye soruyor.","Holding'in yerine kütüphane yapılsın diye imza topluyoruz, imzalar mısın?"];
var _epiT=30; updHooks.push(function(dt){ if(!story.done||curM()||dlg) return; _epiT-=dt; if(_epiT>0) return; _epiT=rnd(22,40);
  var best=null,bd=130; for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.gang||p.storyAI||p.state==='dead'||p.state==='inside'||p.vendor) continue; var d=dist(p.x,p.y,pl.x,pl.y); if(d<bd&&d>25){ bd=d; best=p; } }
  if(best){ say(best,pick(EPI_BARK),4); best.a=atan2(pl.y-best.y,pl.x-best.x); } });
// sonuç kartları (başarı / başarısızlık) — dokunmatik butonlar
function failCardRect(){ var w=min(W-60,420), h=118; return {x:W/2-w/2,y:H*0.2,w:w,h:h,retry:{x:W/2-w/2+16,y:H*0.2+h-48,w:w/2-24,h:38},later:{x:W/2+8,y:H*0.2+h-48,w:w/2-24,h:38}}; }
uiTaps.unshift(function(x,y){ if(!storyFail||dlg||menuUI||civilOpen||storyLogOpen||pl.dead>0) return false; var R=failCardRect();
  if(inRect(x,y,R.retry)){ var f=storyFail.retry; storyFail=null; if(f) f(); return true; }
  if(inRect(x,y,R.later)){ storyFail=null; return true; } return false; });
window.addEventListener('keydown',function(e){ if(!storyFail||dlg||menuUI||pl.dead>0) return; if(e.key==='r'||e.key==='R'){ var f=storyFail.retry; storyFail=null; if(f) f(); } });
function drawResultCards(){
  if(storyFail&&!dlg&&pl.dead<=0){ storyFail.t+=1/60; if(storyFail.t>14){ storyFail=null; } else { var R=failCardRect(), F=storyFail;
    ctx.fillStyle='rgba(30,10,14,.93)'; rr(ctx,R.x,R.y,R.w,R.h,14); ctx.fill(); ctx.strokeStyle='#e74c3c'; ctx.lineWidth=2.5; rr(ctx,R.x,R.y,R.w,R.h,14); ctx.stroke();
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#ff7675'; ctx.font='bold 16px system-ui,sans-serif'; ctx.fillText((F.M.side?'YAN GÖREV BAŞARISIZ · ':'GÖREV BAŞARISIZ · ')+F.M.title,W/2,R.y+20);
    ctx.fillStyle='#f5f5f5'; ctx.font='13px system-ui,sans-serif'; ctx.fillText(F.why,W/2,R.y+44);
    ctx.fillStyle='#e74c3c'; rr(ctx,R.retry.x,R.retry.y,R.retry.w,R.retry.h,19); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 14px system-ui,sans-serif'; ctx.fillText('↻ Tekrar dene',R.retry.x+R.retry.w/2,R.retry.y+R.retry.h/2+1);
    ctx.fillStyle='rgba(255,255,255,.14)'; rr(ctx,R.later.x,R.later.y,R.later.w,R.later.h,19); ctx.fill(); ctx.fillStyle='#ddd'; ctx.fillText('Sonra',R.later.x+R.later.w/2,R.later.y+R.later.h/2+1); } }
  if(storyWin&&!dlg){ storyWin.t+=1/60; var k=storyWin.t; if(k>5){ storyWin=null; return; } var a=clamp(min(k*3,(5-k)*2),0,1), M=storyWin.M, w=min(W-60,400), h=96, x=W/2-w/2, y=H*0.16-(1-a)*20;
    ctx.globalAlpha=a; ctx.fillStyle='rgba(10,26,18,.92)'; rr(ctx,x,y,w,h,14); ctx.fill(); ctx.strokeStyle='#2ecc71'; ctx.lineWidth=2.5; rr(ctx,x,y,w,h,14); ctx.stroke();
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#7CFC7C'; ctx.font='bold 17px system-ui,sans-serif'; ctx.fillText((M.side?'YAN GÖREV TAMAM · ':'GÖREV TAMAM · ')+M.title,W/2,y+20);
    ctx.fillStyle='#fff'; ctx.font='bold 14px system-ui,sans-serif'; ctx.fillText('+'+fmtMoney(M.reward)+(M.rep?'   ·   İtibar +'+M.rep+(M.area?' ('+M.area+')':''):''),W/2,y+46);
    ctx.fillStyle='#ffd23f'; ctx.font='12px system-ui,sans-serif'; if(M.unlock) ctx.fillText('YENİ: '+M.unlock,W/2,y+72); ctx.globalAlpha=1; }
}
// ---------- rehber (kilidi açılan yardımlar) ----------
var CONTACTS=[
  {k:'huseyin',after:0,t:'Hüseyin Abi',d:'Akıl danış: sıradaki adım için ipucu',cd:0,fn:function(){ var tips=['"Ocağın karşısındaki kara sedanı gördün mü? Anahtar kontakta, iş sende."','"Nuri galeride. Torpidodan çıkanları konuşacakmış, Arka Oda işi."','"Asırlık Çınar\'a git, Heyet seni bekler. Ağzından çıkanı kulağın duysun."','"Simitçi Cemal\'in başı dertte, çarşının ortasında."','"Nuri\'nin derdi araba, dükkânı Merkez\'de."','"Bana gel, Bülent\'in cipini konuşalım."','"Efe\'nin kafesi Merkez\'in kuzeyinde. Okulu asmasın, söyle."','"Naci Doğu İskelesi\'nde balık tutar. Tutamaz ama tutar."','"Naci\'yle konuş, arşiv işi onun aklı."','"Vapura binmeden önce Naci\'yi dinle."','"Rıza bayrağının dibinde oturur, Eski Çarşı\'da."','"Rıza\'yla buluş, barikat işi var."','"Gel, dosyaları gazeteye götüreceğiz."']; toast(story.done&&nextMI()<0?'Hüseyin Abi: "Çayın hazır evlat, ne zaman istersen."':'Hüseyin Abi: '+(tips[nextMI()]||'"Çay taze evlat."'),4); return true; }},
  {k:'cemal',after:3,t:'Simitçi Cemal',d:'Simit + çay siparişi: +35 can',cost:10,cd:60,fn:function(){ var mh=window.maxHP?maxHP():100; if(pl.hp>=mh){ toast('Cemal: "Abi tok görünüyorsun, sonra ara."',2.5); return false; } pl.hp=min(mh,pl.hp+35); floatText(pl.x,pl.y-14,'+35 can','#ff7a90'); toast('Cemal\'in çırağı bisikletle getirdi: simit + çay.',2.6); return true; }},
  {k:'nuri',after:4,t:'Galerici Nuri',d:'Emanet araba yanına bırakılır',cost:100,cd:180,fn:function(){ if(pl.veh){ toast('Nuri: "Zaten arabadasın kardeşim, iki arabayı nasıl süreceksin?"',2.6); return false; } var q=randomNodePoint(pl.x,pl.y,90,320); var v=makeVeh(VT.spor?'spor':'araba',q.x+LANE*0.5,q.y,PI/2,pick(['#c0392b','#2980b9','#f1c40f','#ecf0f1'])); v.mode='park'; toast('Nuri: "Araba haritadaki yerde, depo dolu. Çizme ama!"',3); storyPing={x:v.x,y:v.y,t:20}; return true; }},
  {k:'efe',after:6,t:'Bit Efe',d:'Kamera kayıtlarını siler: aranma −1 yıldız',cost:150,cd:120,fn:function(){ if(heat<1){ toast('Efe: "Seni arayan yok ki. Ben de ders çalışıyordum. Yani... aşağı yukarı."',2.8); return false; } heat=max(0,heat-1); toast('Efe: "Mobese kayıtlarında bir \"teknik arıza\" oldu. Nasıl olduysa."',3); return true; }},
  {k:'naci',after:7,t:'Komiser Naci',d:'Eski dostlarını arar: aranma sıfırlanır',cost:500,cd:600,fn:function(){ if(heat<1){ toast('Naci: "Temiz görünüyorsun evlat. Öyle kal."',2.5); return false; } heat=0; unseen=99; toast('Naci: "Ekip amiriyle konuştum. Bir daha olmasın, bir daha olursa ben de bilmiyorum."',3.2); return true; }},
  {k:'riza',after:10,t:'Kartal Rıza',d:'Yanına 3 Kartal gönderir (seni korurlar)',cost:0,cd:240,fn:function(){ for(var k=0;k<3;k++){ var s=sideSpot(pl.x,pl.y,90,220); var p=spawnGangMember('crew',s.x,s.y,k===0,false); p.col=k%2?'#f1c40f':'#1c1c1c'; p.pants='#1c1c1c'; p.name=pick(['Kartal Sinan','Kartal Ozan','Kartal Tarık','Kartal Erdal']); } toast('Rıza: "Çocuklar yolda. Kavga çıkarmasınlar diye de tembihledim, yarısı dinler."',3); return true; }}
];
var storyPing=null;
function contactUnlocked(c){ return story.stage>c.after||story.done; }
function callContact(c){ var cd=story.cd[c.k]||0; if(cd>time){ toast(c.t+' meşgul. '+Math.ceil(cd-time)+' sn sonra tekrar ara.',2); return; } if(c.cost&&money<c.cost){ toast('Paran yetmiyor ('+fmtMoney(c.cost)+')',2); sfx('hit'); return; }
  if(story.active&&(c.k==='naci'||c.k==='efe')&&story.active.def.type==='Gizlilik'){ toast(c.t+': "Şimdi olmaz, dikkat çeker."',2.4); return; }
  var ok=c.fn(); if(ok!==false){ if(c.cost){ money-=c.cost; sfx('cash'); } story.cd[c.k]=time+(c.cd||0); storyLogOpen=false; paused=false; tone(880,0.05,'sine',0.04); } }
// ---------- görev günlüğü ekranı ----------
var storyLogTab=0, storyLogSel=-1;
function logBtnRect(){ var r=civBtnRect(); return {x:r.x-96,y:r.y,w:46,h:28}; }
function logLayout(){ var w=min(W-24-insL-insR,700), h=min(H-24,380), x=W/2-w/2, y=H/2-h/2; return {x:x,y:y,w:w,h:h,close:{x:x+w-44,y:y+6,w:38,h:34},tab0:{x:x+14,y:y+8,w:110,h:30},tab1:{x:x+130,y:y+8,w:100,h:30},tab2:{x:x+236,y:y+8,w:110,h:30},tab3:{x:x+352,y:y+8,w:122,h:30},list:{x:x+12,y:y+48,w:w*0.44,h:h-60},det:{x:x+w*0.44+24,y:y+48,w:w*0.56-36,h:h-60}}; }
function openStoryLog(){ if(window.storyBannerShow) storyBannerShow(); storyLogOpen=true; paused=true; stick=null; held.attack=held.enter=held.run=false; storyLogSel=story.done?MISSIONS.length-1:min(story.stage,MISSIONS.length-1); }
function closeStoryLog(){ storyLogOpen=false; paused=!!(dlg||menuUI||civilOpen||storyFerry); }
uiTaps.unshift(function(x,y){
  if(!storyLogOpen){ if(!started||dlg||menuUI||civilOpen||storyFerry) return false; if(inRect(x,y,logBtnRect())){ openStoryLog(); return true; } return false; }
  var L=logLayout(); if(x<L.x||x>L.x+L.w||y<L.y||y>L.y+L.h||inRect(x,y,L.close)){ closeStoryLog(); return true; }
  if(inRect(x,y,L.tab0)){ storyLogTab=0; return true; } if(inRect(x,y,L.tab1)){ storyLogTab=1; return true; } if(window.SQ&&inRect(x,y,L.tab2)){ storyLogTab=2; return true; } if(window.npcFriendsTab&&inRect(x,y,L.tab3)){ storyLogTab=3; return true; }
  if(storyLogTab===3&&window.npcFriendsTab){ npcFriendsTab.tap(x,y,L); return true; }
  if(storyLogTab===2){ var sr=sideRows(L), k=floor((y-(L.y+52))/sr.rh); if(k>=0&&k<sr.list.length){ var Q=sr.list[k], c=SQC[Q.giver]; if(c){ storyPing={x:c.x,y:c.y,t:25}; toast(SC_DEF[Q.giver].n+' — '+districtAt(c.x,c.y)+' (haritada yeşil işaret)',3); } } return true; }
  if(storyLogTab===0){ if(inRect(x,y,L.list)){ var rh=min(28,L.list.h/MISSIONS.length), i=floor((y-L.list.y)/rh); if(i>=0&&i<MISSIONS.length&&i<=story.stage) storyLogSel=i; return true; } }
  else { var cs=CONTACTS.filter(contactUnlocked), rh2=min(52,(L.h-60)/max(1,cs.length)); var j=floor((y-(L.y+48))/rh2); if(j>=0&&j<cs.length&&x>L.x+L.w-130) callContact(cs[j]); return true; }
  return true; });
window.addEventListener('keydown',function(e){ if(!started||dlg||menuUI) return; if(e.key==='j'||e.key==='J'||e.key==='l'||e.key==='L'){ if(storyLogOpen) closeStoryLog(); else if(!civilOpen&&!storyFerry) openStoryLog(); } else if(storyLogOpen&&e.key==='Escape') closeStoryLog(); });
function drawLogBtn(){ if(!started) return; var r=logBtnRect(); if(!(window.PX&&PX.ikonBtn&&PX.ikonBtn('ik_gorev',r,storyLogOpen))){ ctx.fillStyle=storyLogOpen?'rgba(255,210,63,.9)':'rgba(18,24,38,.72)'; rr(ctx,r.x,r.y,r.w,r.h,10); ctx.fill();
  ctx.fillStyle=storyLogOpen?'#3b1d00':'#ffd23f'; ctx.font='bold 10px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('GÖREV',r.x+r.w/2,r.y+r.h/2+1); }
  if(storyGiver()&&!curM()&&floor(time*2)%2){ ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.arc(r.x+r.w-2,r.y+3,4.5,0,TAU); ctx.fill(); } }
function wrapDraw(t,x,y,maxw,lh,font,col,maxL){ var Ls=civWrap(t,maxw,font); ctx.font=font; ctx.fillStyle=col; for(var i=0;i<Ls.length&&i<(maxL||9);i++) ctx.fillText(Ls[i],x,y+i*lh); return y+min(Ls.length,maxL||9)*lh; }
function sideRows(L){ var list=(window.SQ||[]); return {list:list,rh:min(26,(L.h-60)/max(1,list.length))}; }
function drawSideTab(L){ var sr=sideRows(L), nd=0; sr.list.forEach(function(Q,k){ var ry=L.y+52+k*sr.rh, c=SQC[Q.giver], G=SC_DEF[Q.giver], dn=!!sq.done[Q.k], lock=!dn&&!story.done&&story.stage<1, wait=!dn&&!lock&&Q.when&&!Q.when(); if(dn) nd++;
    ctx.fillStyle=k%2?'rgba(255,255,255,.03)':'rgba(255,255,255,.07)'; rr(ctx,L.x+12,ry+1,L.w-24,sr.rh-2,7); ctx.fill(); ctx.textAlign='left'; ctx.textBaseline='middle';
    ctx.font='bold 13px system-ui,sans-serif'; ctx.fillStyle=dn?'#7CFC7C':lock?'#636e72':wait?'#b2bec3':'#74b9ff'; ctx.fillText(dn?'✔':lock?'🔒':wait?'☾':'?',L.x+20,ry+sr.rh/2);
    ctx.fillStyle=lock?'#636e72':'#f5f6fa'; ctx.fillText(Q.title,L.x+40,ry+sr.rh/2); ctx.font='12px system-ui,sans-serif'; ctx.fillStyle=G.tc; ctx.fillText(G.n+(c?' · '+districtAt(c.hx,c.hy):'')+(wait?' · '+Q.whenTxt:''),L.x+L.w*0.36,ry+sr.rh/2);
    ctx.textAlign='right'; ctx.fillStyle=dn?'#7CFC7C':'#9dff9d'; ctx.fillText(dn?'Tamam':fmtMoney(Q.reward),L.x+L.w-22,ry+sr.rh/2); });
  ctx.textAlign='left'; ctx.fillStyle='#b2bec3'; ctx.font='11px system-ui,sans-serif'; var jt=0; for(var j in sq.jobs) jt+=sq.jobs[j]; ctx.fillText(nd+'/'+sr.list.length+' yan görev · '+jt+' iş · kazanç '+fmtMoney(sq.earned)+' · satıra dokun: haritada göster',L.x+16,L.y+L.h-10); }
function drawStoryLog(){ if(!storyLogOpen) return; var L=logLayout();
  ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(20,26,38,.97)'; rr(ctx,L.x,L.y,L.w,L.h,16); ctx.fill(); ctx.strokeStyle='#ffd23f'; ctx.lineWidth=2.5; rr(ctx,L.x,L.y,L.w,L.h,16); ctx.stroke();
  [[L.tab0,'📜 Görevler',0],[L.tab1,'☎ Rehber',1]].concat(window.SQ?[[L.tab2,'❔ Yan İşler',2]]:[]).concat(window.npcFriendsTab?[[L.tab3,'👥 Tanıdıklar',3]]:[]).forEach(function(q){ var r=q[0], on=storyLogTab===q[2]; ctx.fillStyle=on?'#ffd23f':'rgba(255,255,255,.08)'; rr(ctx,r.x,r.y,r.w,r.h,15); ctx.fill(); ctx.fillStyle=on?'#3b1d00':'#dfe6e9'; ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(q[1],r.x+r.w/2,r.y+r.h/2+1); });
  var done=story.done?MISSIONS.length:story.stage; ctx.textAlign='left'; ctx.fillStyle='#b2bec3'; ctx.font='12px system-ui,sans-serif'; var hx=(window.npcFriendsTab?L.tab3.x+L.tab3.w:window.SQ?L.tab2.x+L.tab2.w:L.tab1.x+L.tab1.w)+14; if(L.x+L.w-50-hx>130) ctx.fillText('Yeditepe Ayakta · '+done+'/'+MISSIONS.length,hx,L.y+23);
  ctx.fillStyle='#fff'; ctx.font='bold 22px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('✕',L.close.x+19,L.close.y+17);
  // ilerleme çubuğu
  ctx.fillStyle='rgba(255,255,255,.1)'; ctx.fillRect(L.x+14,L.y+42,L.w-28,3); ctx.fillStyle='#ffd23f'; ctx.fillRect(L.x+14,L.y+42,(L.w-28)*done/MISSIONS.length,3);
  if(storyLogTab===0){ var Ls=L.list, rh=min(28,Ls.h/MISSIONS.length);
    for(var i=0;i<MISSIONS.length;i++){ var M=MISSIONS[i], ry=Ls.y+i*rh, st=story.missed&&story.missed[i]?'cur':i<story.stage||story.done?'done':(i===story.stage?'cur':'lock');
      if(i===storyLogSel){ ctx.fillStyle='rgba(255,210,63,.18)'; rr(ctx,Ls.x,ry+1,Ls.w,rh-2,7); ctx.fill(); }
      ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.font=(st==='cur'?'bold ':'')+'13px system-ui,sans-serif';
      ctx.fillStyle=st==='done'?'#7CFC7C':st==='cur'?'#ffd23f':'#636e72'; ctx.fillText(st==='done'?'✔':st==='cur'?'▶':'🔒',Ls.x+8,ry+rh/2);
      ctx.fillStyle=st==='lock'?'#636e72':'#f5f6fa'; ctx.fillText((i+1)+'. '+(st==='lock'?'? ? ?':M.title),Ls.x+28,ry+rh/2); }
    var S=MISSIONS[storyLogSel], D=L.det; if(S){ var st2=story.missed&&story.missed[storyLogSel]?'cur':storyLogSel<story.stage||story.done?'done':'cur', G=SC_DEF[S.giver];
      ctx.fillStyle='rgba(255,255,255,.05)'; rr(ctx,D.x-8,D.y,D.w+8,D.h,10); ctx.fill();
      ctx.save(); rr(ctx,D.x,D.y+8,56,64,8); ctx.clip(); ctx.fillStyle=shade(G.tc,0.4); ctx.fillRect(D.x,D.y+8,56,64); drawFace(S.giver,D.x+28,D.y+42,24); ctx.restore();
      ctx.textAlign='left'; ctx.textBaseline='alphabetic'; ctx.fillStyle='#ffd23f'; ctx.font='bold 16px system-ui,sans-serif'; ctx.fillText(S.title,D.x+66,D.y+26);
      ctx.fillStyle=G.tc; ctx.font='12px system-ui,sans-serif'; ctx.fillText(G.n+' · '+S.type,D.x+66,D.y+44);
      ctx.fillStyle=st2==='done'?'#7CFC7C':'#ffd23f'; ctx.font='bold 12px system-ui,sans-serif'; ctx.fillText(st2==='done'?'✔ Tamamlandı':(story.active&&story.active.idx===storyLogSel?'● Şu an aktif':'▶ Sıradaki görev'),D.x+66,D.y+62);
      var yy=wrapDraw(S.short,D.x,D.y+92,D.w-8,17,'13px system-ui,sans-serif','#dfe6e9',4)+6;
      ctx.fillStyle='#9dff9d'; ctx.font='bold 12px system-ui,sans-serif'; ctx.fillText('Ödül: '+fmtMoney(S.reward)+' · İtibar +'+S.rep+' ('+S.area+')',D.x,yy); yy+=18;
      ctx.fillStyle='#ffd23f'; ctx.font='12px system-ui,sans-serif'; yy=wrapDraw('Açılır: '+S.unlock,D.x,yy,D.w-8,16,'12px system-ui,sans-serif','#ffd23f',2)+4;
      var lg=story.log[storyLogSel]; if(lg&&lg.tries){ ctx.fillStyle='#b2bec3'; ctx.font='11px system-ui,sans-serif'; ctx.fillText('Deneme: '+(lg.tries+(st2==='done'?1:0)),D.x,yy); yy+=16; }
      if(st2!=='done'){ var gx=SC[S.giver]; ctx.fillStyle='#b2bec3'; ctx.font='11px system-ui,sans-serif'; ctx.fillText(story.active?'Hedef: '+(story.active.obj||''):'Görev veren: '+G.n+' — '+(gx?districtAt(gx.x,gx.y):'')+' (haritada sarı !)',D.x,min(yy,D.y+D.h-8)); } } }
  else if(storyLogTab===2) drawSideTab(L);
  else if(storyLogTab===3&&window.npcFriendsTab) npcFriendsTab.draw(L);
  else { var cs=CONTACTS.filter(contactUnlocked), rh2=min(52,(L.h-60)/max(1,cs.length));
    if(!cs.length){ ctx.fillStyle='#b2bec3'; ctx.font='13px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('Henüz kimse numarasını vermedi. Görevleri tamamladıkça rehber dolar.',W/2,L.y+L.h/2); }
    cs.forEach(function(c,j){ var ry=L.y+48+j*rh2, cd=(story.cd[c.k]||0)-time, G=SC_DEF[c.k];
      ctx.fillStyle=j%2?'rgba(255,255,255,.04)':'rgba(255,255,255,.08)'; rr(ctx,L.x+12,ry+2,L.w-24,rh2-4,9); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(L.x+36,ry+rh2/2,min(20,rh2/2-4),0,TAU); ctx.clip(); ctx.fillStyle=shade(G.tc,0.4); ctx.fillRect(L.x+10,ry,52,rh2); drawFace(c.k,L.x+36,ry+rh2/2+3,min(18,rh2/2-5)); ctx.restore();
      ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle=G.tc; ctx.font='bold 14px system-ui,sans-serif'; ctx.fillText(c.t,L.x+64,ry+rh2/2-8);
      ctx.fillStyle='#b2bec3'; ctx.font='11px system-ui,sans-serif'; ctx.fillText(c.d+(c.cost?' · '+fmtMoney(c.cost):''),L.x+64,ry+rh2/2+9);
      var bx=L.x+L.w-124, bw=100, bh=min(34,rh2-10), by=ry+rh2/2-bh/2, can=cd<=0&&!(c.cost&&money<c.cost);
      ctx.fillStyle=can?'#2ecc71':'rgba(255,255,255,.12)'; rr(ctx,bx,by,bw,bh,bh/2); ctx.fill(); ctx.fillStyle=can?'#06260f':'#b2bec3'; ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(cd>0?Math.ceil(cd)+' sn':'☎ Ara',bx+bw/2,by+bh/2+1); }); }
}
// ---------- vapur sahnesi: Sabri'yi bul ----------
var FERRY_WRONG=["Pardon? Ben emekli öğretmenim evladım. Ama gazete okuman lazım, onu söyleyeyim.","Tapu mu? Ben sadece martıları seyrediyorum. Onlar da beni.","Kardeşim ben kimseyle buluşmuyorum. Eşim duymasın, yanlış anlar.","Yanlış kişi abi. Ben Doğu İskelesi'ne, kayınvalideye gidiyorum. Keşke Sabri olsaydım.","Ben muhasebeciyim. Stresli görünüyorsam sebebi ay sonu."];
function openStoryFerry(M){ var pax=[], right=rndi(0,5), shirts=['#95a5a6','#34495e','#7f8c8d','#2c3e50','#8e7d6b','#5d6d7e','#a0522d','#6c5ce7'];
  for(var i=0;i<6;i++){ var D={n:'Yolcu',skin:pick(SKIN),hair:pick(['#1b1b1b','#3b2416','#5a3a22','#8a6b3a','#bdbdbd']),col:pick(shirts),style:pick(['short','short','bald','kasket','long','cap']),capCol:pick(['#c0392b','#2980b9','#27ae60']),tc:'#ddd'};
    var has=[false,false,false]; if(i===right){ has=[true,true,true]; D.style=pick(['short','bald']); D.mus=Math.random()<.5?D.hair:null; } else { var n=Math.random()<.65?2:1, ord=[0,1,2].sort(function(){ return Math.random()-.5; }); for(var q=0;q<n;q++) has[ord[q]]=true; }
    D.glasses=has[0]?1:0; D.tie=has[1]?pick(['#2c3e50','#8e44ad','#c0392b']):null; pax.push({D:D,paper:has[2],simit:Math.random()<.35,wrong:false,msg:null}); }
  storyFerry={M:M,t:0,pax:pax,right:right,wrong:0}; paused=true; stick=null; held.attack=held.enter=held.run=false; sfx('ok'); }
function ferryCard(i){ var top=H*0.24, gw=min(W-40-insL-insR,640), cw=gw/3-10, ch=min((H-top-64)/2-8,130), x=W/2-gw/2+(i%3)*(cw+15), y=top+floor(i/3)*(ch+12); return {x:x,y:y,w:cw,h:ch}; }
function ferryQuitRect(){ return {x:14+insL,y:H-46,w:110,h:36}; }
uiTaps.unshift(function(x,y){ var F=storyFerry; if(!F||dlg) return false;
  if(inRect(x,y,ferryQuitRect())){ storyFerry=null; paused=false; endMission(false,'Vapurdan indin, Sabri\'yi bulamadın.'); return true; }
  for(var i=0;i<6;i++){ var R=ferryCard(i), P=F.pax[i]; if(!inRect(x,y,R)||P.wrong) continue;
    if(i===F.right){ var M=F.M; showDialog([['sabri',"...Siz Naci Bey'in gönderdiği kişisiniz. Lütfen yüksek sesle konuşmayın, martılar bile dinliyor gibi."],['sabri',"Raporları ben imzalamadım. Benim imzam bu kadar düzgün değil, öğretmenim hep kızardı."],['sabri',"Bülent'in adamları imzamı taranmış bir dilekçeden almış. İfademi yazdım, imzaladım, bu sefer gerçekten ben."],['sabri',"Bir şey daha: iskelede siyah takımlı iki adam gördüm. Sahil İskelesi'nde inin ve hiç durmayın."]],function(){
        storyFerry=null; paused=false; if(pl.veh) exitVehicle(true); pl.x=PIER_XY.sahil.x; pl.y=PIER_XY.sahil.y-T*1.2; cam.x=pl.x; cam.y=pl.y; if(window.clockMin!==undefined) clockMin+=20;
        for(var k=0;k<3;k++){ var s=sideSpot(pl.x,pl.y,170,320); M.ents.push(spawnStoryPed(s.x,s.y,{armed:k===0,hp:45})); } M.phase=1; toast('Sahil İskelesi. Beton\'un adamları burada! Hüseyin Abi\'ye ulaş.',3.5); storyCall('naci',"Sabri aradı, dört kere teşekkür etti. Sen git, ben sayarım. Ocağa kadar durma.",4.5); }); }
    else { P.wrong=true; P.msg=pick(FERRY_WRONG); F.wrong++; sfx('hit'); if(F.wrong>=2){ setTimeout(function(){ if(storyFerry===F){ storyFerry=null; paused=false; endMission(false,'Sabri ürktü ve ilk iskelede indi.'); } },1600); } }
    return true; }
  return true; });
function drawStoryFerry(){ var F=storyFerry; if(!F) return; F.t+=1/60;
  var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#7fb3d5'); g.addColorStop(0.45,'#d6eaf8'); g.addColorStop(0.46,'#2d72ab'); g.addColorStop(1,'#1b4f72'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#5d6d7e'; for(var q=0;q<30;q++){ var sx=((q*W/30)-F.t*6)%W; if(sx<0) sx+=W; var sh=8+((q*37)%26); ctx.fillRect(sx,H*0.45-sh,W/30+1,sh); if(q%7===3){ ctx.fillRect(sx+6,H*0.45-sh-22,3,22); } }
  ctx.strokeStyle='rgba(255,255,255,.3)'; ctx.lineWidth=2; for(var i=0;i<10;i++){ var wx=(i*113+F.t*30)%W; ctx.beginPath(); ctx.moveTo(wx,H*0.5+i%4*16); ctx.lineTo(wx+26,H*0.5+i%4*16); ctx.stroke(); }
  for(i=0;i<4;i++){ var gx=(i*W/4+F.t*25)%W, gy=H*0.12+sin(F.t*2+i)*8; ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(gx-8,gy); ctx.quadraticCurveTo(gx-4,gy-6,gx,gy); ctx.quadraticCurveTo(gx+4,gy-6,gx+8,gy); ctx.stroke(); }
  ctx.fillStyle='rgba(120,82,50,.96)'; ctx.fillRect(0,H*0.2,W,H); ctx.fillStyle='#d35400'; ctx.fillRect(0,H*0.2,W,5); for(i=0;i<W;i+=26){ ctx.fillStyle='rgba(0,0,0,.12)'; ctx.fillRect(i,H*0.2+5,2,H); }
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#fff'; ctx.font='bold 16px system-ui,sans-serif'; ctx.fillText('⛴ Vapur · Sabri hangisi?',W/2,H*0.06+8);
  ctx.fillStyle='#ffd23f'; ctx.font='bold 13px system-ui,sans-serif'; ctx.fillText('İpucu: gözlüklü · kravatlı · elinde gazete   (Hata hakkı: '+(2-F.wrong)+')',W/2,H*0.15);
  for(i=0;i<6;i++){ var R=ferryCard(i), P=F.pax[i], r=min(R.h*0.34,R.w*0.2,40);
    ctx.fillStyle=P.wrong?'rgba(60,20,20,.85)':'rgba(245,240,230,.95)'; rr(ctx,R.x,R.y,R.w,R.h,12); ctx.fill(); ctx.strokeStyle=P.wrong?'#e74c3c':'#8e6e53'; ctx.lineWidth=2; rr(ctx,R.x,R.y,R.w,R.h,12); ctx.stroke();
    ctx.save(); rr(ctx,R.x,R.y,R.w,R.h,12); ctx.clip(); var fx=P.wrong?R.x+R.w*0.22:R.x+R.w*0.4; drawFace(P.D,fx,R.y+R.h*0.44,r);
    if(P.paper){ ctx.save(); ctx.translate(fx+r*1.25,R.y+R.h*0.44+r*0.75); ctx.rotate(-0.25); ctx.fillStyle='#ecf0f1'; ctx.fillRect(-r*0.7,-r*0.45,r*1.4,r*0.9); ctx.fillStyle='#7f8c8d'; for(var l=0;l<4;l++) ctx.fillRect(-r*0.6,-r*0.32+l*r*0.2,r*(l===0?1.2:0.9),r*0.07); ctx.restore(); }
    if(P.simit){ ctx.strokeStyle='#c98a3e'; ctx.lineWidth=r*0.18; ctx.beginPath(); ctx.arc(fx-r*1.15,R.y+R.h*0.44+r*0.8,r*0.3,0,TAU); ctx.stroke(); }
    ctx.restore();
    if(P.wrong){ ctx.fillStyle='#ff7675'; ctx.font='bold 26px system-ui,sans-serif'; ctx.fillText('✕',R.x+R.w-16,R.y+R.h-16); var Ls=civWrap(P.msg,R.w*0.52,'10px system-ui,sans-serif'); ctx.fillStyle='#fff'; ctx.font='10px system-ui,sans-serif'; ctx.textAlign='left'; for(var k=0;k<Ls.length&&k<6;k++) ctx.fillText(Ls[k],R.x+R.w*0.44,R.y+14+k*12); ctx.textAlign='center'; } }
  var Q=ferryQuitRect(); ctx.fillStyle='rgba(0,0,0,.45)'; rr(ctx,Q.x,Q.y,Q.w,Q.h,18); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 13px system-ui,sans-serif'; ctx.fillText('Vapurdan in',Q.x+Q.w/2,Q.y+Q.h/2+1);
}
// ---------- etkileşim ----------
var IDLE_SC={huseyin:['Çay taze, evlat.','Bu şehirde iki şey değişmez: çay ve dedikodu.','Gençliğimde ben de hızlıydım. Şimdi çay hızlı demleniyor.','Şekeri az at, ömrü uzun olsun.'],cemal:['Simitler sıcak abi!','Martılara dikkat, örgütlüler.','Senin simit ömür boyu... neyse, uzun süre bedava.'],nuri:['Arabaya bakmak bedava, binmek para.','Kardeşim bu fiyata bu araba? Ben zarar ediyorum.','Bu model az bulunur. Ben de bulamadım zaten, bu son.'],riza:['Çarşı benim emanetim.','Kartal yüksekten uçar, alçaktan da vurur.','Hüseyin\'in çayı... fena değil. Ona söyleme.'],bulent:['Beton güzeldir. Beton sonsuzdur.','Yeşil alan mı? Yeşile boyarız.','Bir dairem kaldı, deniz manzaralı. Deniz biraz uzak ama.'],efe:['Abi şifren "123456" ise değiştir. Ciddiyim.','Okul? Uzaktan eğitim. Çok uzaktan.','Bu kafede bilgisayarlar benden yaşlı.'],naci:['Balık yok ama huzur var.','Otuz yıl bu şehrin kötülerini kovaladım. Şimdi istavrit kovalıyorum.','Her suçlu bir iz bırakır. Her balık da yemi bırakır, gördüğün gibi.'],leyla:['Haber kokusu alıyorum. Bir de simit kokusu.','Manşet kısa, gerçek uzun olur.','Kaynaklarımı söylemem. Efe hariç, o zaten herkese söylüyor.']};
interactProviders.push(function(){
  if(pl.veh||dlg||storyFerry) return null; var A=story.active, AM=curM();
  if(A&&A.def.type==='Gizlilik'&&A.g){ for(var i=0;i<A.g.length;i++){ var p=A.g[i]; if(p.state==='dead'||!p.storyAI||p.seeing) continue; if(dist(pl.x,pl.y,p.x,p.y)<26){ return {label:'Sessizce bayılt',pri:14,x:p.x,y:p.y,fn:(function(p){ return function(){ p.ko=true; p.state='dead'; p.die=0; p.keepBody=true; p.storyAI=false; sfx('punch'); floatText(p.x,p.y-14,'Zzz...','#dfe6e9'); }; })(p)}; } } }
  for(var k in SC){ var c=SC[k]; if(c.gone||c.inCar||c.noWorld) continue; if(dist(pl.x,pl.y,c.x,c.y)>42) continue;
    if(!AM&&storyGiver()===k) { var mi=nextMI(); return {label:(story.missed&&story.missed[mi]?'Yeni bölüm: ':'Görev: ')+MISSIONS[mi].title,pri:12,x:c.x,y:c.y,fn:function(){ startMission(mi); }}; }
    if(k==='huseyin'&&story.stage>=1&&!A) return {label:'Hüseyin Abi: çay ocağı',pri:6,x:c.x,y:c.y,fn:function(){ openMenu({title:'☕ Hüseyin Abi\'nin Ocağı',sub:'"1974\'ten beri. Üç deprem, bir çatlak yok."',col:'#e6b980',items:[
      {t:'Çay iç',d:'+20 can · "Hesap... sonra konuşuruz."',closeAfter:true,fn:function(){ var mh=window.maxHP?maxHP():100; pl.hp=min(mh,pl.hp+20); floatText(pl.x,pl.y-14,'+20 can','#ff7a90'); scSay(SC.huseyin,pick(['Afiyet olsun evlat. Hesap... sonra konuşuruz.','İnce belli bardakta, tavşan kanı. Başka türlüsü çay değil.']),3); sfx('cash'); }},
      {t:'Çay dağıt (iş)',d:'Tepsiyle esnafa çay götür · soğumadan',closeAfter:true,fn:cayJob},
      {t:'Dertleş',d:'Sıradaki adım için ipucu',closeAfter:true,fn:function(){ CONTACTS[0].fn(); }},
      {t:'Kapat',closeAfter:true,fn:function(){}}]}); }};
    return {label:'Konuş',pri:4,x:c.x,y:c.y,fn:(function(c){ return function(){ scSay(c,pick(IDLE_SC[c.key]||['Selam!']),3); }; })(c)}; }
  return null; });
function cayJob(){ var c=SC.huseyin; if(!window.deliverJob||!c) return; var cands=buildings.filter(function(b){ if(!b.name||b.place||b.name.indexOf('Apt')>=0) return false; var f=frontOf(b), d=dist(f.x,f.y,c.x,c.y); return d>200&&d<900; }); var b=cands[floor(Math.random()*cands.length)]; if(!b) return; var f=frontOf(b); deliverJob({title:'Çay tepsisi',who:b.name,pay:60+floor(Math.random()*40),to:{x:f.x,y:f.y},tl:Math.round(25+dist(pl.x,pl.y,f.x,f.y)/90),start:'Hüseyin Abi: "'+b.name+'\'a götür. Soğutma ama!"'}); }
function storyCayItems(){ var it=[]; if(story.stage>=1){ it.push({t:'Çay dağıt (iş)',d:'Tepsiyle esnafa çay götür · soğumadan · ₺60–100',closeAfter:true,fn:cayJob}); it.push({t:'Hüseyin Abi\'yle dertleş',d:'Sıradaki adım için ipucu',closeAfter:true,fn:function(){ CONTACTS[0].fn(); }}); } return it; }
// ---------- güncelleme ----------
updHooks.push(function(dt){
  for(var k in SC){ var c=SC[k]; if(c.sayT>0){ c.sayT-=dt; if(c.sayT<=0) c.say=null; } c.ph+=dt*0.2;
    if(k==='efe'&&story.active&&story.active.def.giver==='efe') continue;
    var d=dist(pl.x,pl.y,c.x,c.y); if(d<120) c.a=atan2(pl.y-c.y,pl.x-c.x); else if(c.fishing) c.a=PI/2; }
  if(storyPing){ storyPing.t-=dt; if(storyPing.t<=0) storyPing=null; }
  var A=story.active; if(!A) return;
  if(pl.dead>0){ endMission(false,'Hastanelik oldun'); return; }
  A.t+=dt; if(A.g) A.g.forEach(function(q){ if(q.ko) q.die=min(q.die,4); });
  var r=null; try{ r=A.def.upd(A,dt); }catch(e){ console.warn(e); r='Bir şeyler ters gitti'; }
  if(r==='win') endMission(true); else if(r) endMission(false,r);
});
// ---------- dünya çizimi ----------
worldMidHooks.push(function(vis){
  var A=curM(); if(A&&A.def.draw){ try{ A.def.draw(A,vis); }catch(e){} }
  for(var k in SC){ var c=SC[k]; if(c.gone||c.inCar||c.noWorld||!vis(c.x-30,c.y-30,60,60)) continue; var st=c.state; if(!(window.PX&&PX.isOn)){ if(st!=='walk') c.state='idle'; drawPed(c); c.state=st; }
    if(c.fishing){ ctx.strokeStyle='#5d4037'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(c.x+4,c.y+4); ctx.lineTo(c.x+8,c.y+34); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=0.8; ctx.beginPath(); ctx.moveTo(c.x+8,c.y+34); ctx.lineTo(c.x+10,c.y+58+sin(time*2)*2); ctx.stroke(); }
    if(window.PX&&PX.isOn) continue; /* piksel modda isim/işaret aktor_px.js'te */
    if(c.hack){ ctx.fillStyle='#2d3436'; ctx.fillRect(c.x+6,c.y-6,10,8); ctx.fillStyle=floor(time*4)%2?'#55efc4':'#00b894'; ctx.fillRect(c.x+7,c.y-5,8,5); }
    if(!A&&storyGiver()===k){ var y=c.y-36+sin(time*5)*3; ctx.fillStyle='#ffd23f'; ctx.strokeStyle='#000'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(c.x,y,10,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#000'; ctx.font='bold 14px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('!',c.x,y+1);
      ctx.strokeStyle='rgba(255,210,63,'+(0.5+0.4*sin(time*4))+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(c.x,c.y,22+sin(time*4)*3,0,TAU); ctx.stroke(); }
    ctx.fillStyle='rgba(0,0,0,.55)'; ctx.font='bold 9px system-ui,sans-serif'; var w=ctx.measureText(c.name).width+8; rr(ctx,c.x-w/2,c.y+15,w,12,5); ctx.fill(); ctx.fillStyle=c.tc; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(c.name,c.x,c.y+21.5);
    if(c.hp<100&&k==='efe'&&story.active){ ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(c.x-14,c.y-22,28,4); ctx.fillStyle='#fdcb6e'; ctx.fillRect(c.x-14,c.y-22,28*max(0,c.hp)/100,4); } }
  // hikaye NPC'lerinde silah
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(!p.storyAI||!p.armed||p.state==='dead'||!vis(p.x-20,p.y-20,40,40)) continue; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a); ctx.fillStyle='#222'; ctx.fillRect(9,2,9,2.6); ctx.restore(); }
  if(A&&A.tgt&&vis(A.tgt.x-60,A.tgt.y-60,120,120)){ var t=A.tgt, pr=26+sin(time*4)*4; ctx.strokeStyle='rgba(255,210,63,.9)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(t.x,t.y,pr,0,TAU); ctx.stroke(); ctx.fillStyle='rgba(255,210,63,.16)'; ctx.fill();
    if(!(window.PX&&PX.isOn)){ var by=t.y-pr-12+sin(time*5)*3; ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.moveTo(t.x-7,by-8); ctx.lineTo(t.x+7,by-8); ctx.lineTo(t.x,by+2); ctx.closePath(); ctx.fill();
    if(t.n){ ctx.font='bold 11px system-ui,sans-serif'; var tw=ctx.measureText(t.n).width+12; ctx.fillStyle='rgba(0,0,0,.65)'; rr(ctx,t.x-tw/2,by-26,tw,16,8); ctx.fill(); ctx.fillStyle='#ffd23f'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(t.n,t.x,by-17.5); } } }
  if(storyPing&&vis(storyPing.x-50,storyPing.y-50,100,100)){ ctx.strokeStyle='rgba(124,252,124,.8)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(storyPing.x,storyPing.y,30+sin(time*5)*4,0,TAU); ctx.stroke(); }
});
worldTopHooks.push(function(vis){ for(var k in SC){ var c=SC[k]; if(c.say&&!c.gone&&!c.inCar&&vis(c.x-80,c.y-80,160,160)) bubble(c.x,c.y-22,c.say,'#fff'); } });
// ---------- mini harita ----------
mmHooks.push(function(P,dot,mx0,my0,ms){
  function pin(x,y,col,label,blink){ var q=P(x,y), qx=clamp(q[0],mx0+6,mx0+ms-6), qy=clamp(q[1],my0+6,my0+ms-6); ctx.fillStyle=blink&&(floor(time*3)%2)?'#fff':col; ctx.beginPath(); ctx.arc(qx,qy,5,0,TAU); ctx.fill(); ctx.strokeStyle='#000'; ctx.lineWidth=1.5; ctx.stroke(); if(label){ ctx.fillStyle='#000'; ctx.font='bold 8px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(label,qx,qy+0.5); } }
  if(gazete&&story.stage>=8+SSH()) dot(gazete.x,gazete.y,2.6,'#ecf0f1');
  if(betonHQ&&story.stage>=4+SSH()&&!story.done) dot(betonHQ.x,betonHQ.y,3,'#636e72');
  if(efeCafe&&story.stage>=5+SSH()) dot(efeCafe.x,efeCafe.y,2.4,'#55efc4');
  var A=curM();
  if(A){ if(A.def.marks){ A.def.marks(A).forEach(function(v){ dot(v.x,v.y,3.2,'#e74c3c'); }); } if(A.tgt) pin(A.tgt.x,A.tgt.y,'#ffd23f',null,true); }
  else { var g=storyGiver(); if(g&&SC[g]) pin(SC[g].x,SC[g].y,'#ffd23f','!',false); }
  if(storyPing) pin(storyPing.x,storyPing.y,'#7CFC7C',null,true);
});
// ---------- HUD: hedef çubuğu, ilerleme, ok ----------
var _idleS='', _idleT=0; window.storyBannerShow=function(){ _idleT=performance.now()+8000; };
function drawStoryHUD(){
  drawLogBtn();
  if(dlg||menuUI||civilOpen||storyLogOpen||storyFerry) return; if(window.hudQuiet&&hudQuiet()&&toastT>0.4&&!curM()) return; /* sade arayüz: bildirim varken 'Hikaye ▶' bandı üst üste binmesin */ var A=curM(), y0=isPortraitUI()?MMY()+mmSize()+(window.PX&&PX.isOn?92:58)+(window.war?30:0):(window.war?74:44); if(A&&window.distShow!==undefined) distShow=0;
  var gv=A||window.mission?null:storyGiver(), s=A?A.obj:(gv&&nextMI()>=0?'Hikaye ▶ Git: '+SC_DEF[gv].n+' (sarı !)':'');
  if(s&&!A){ var _nw=performance.now(); if(s!==_idleS){ _idleS=s; _idleT=_nw+8000; } if(_nw>_idleT) s=''; }
  if(s){ if(A&&A.tgt){ var dm=floor(dist(pl.x,pl.y,A.tgt.x,A.tgt.y)/T*10); if(dm>15) s+=' · '+dm+' m'; }
    var pxo=window.PX&&PX.isOn; ctx.font=(A?'bold 14px':'600 13px')+(pxo?" 'Pixelify Sans',system-ui,sans-serif":' system-ui,sans-serif'); var w=min(W-40,ctx.measureText(s).width+26); if(pxo&&PX.panel) PX.panel(W/2-w/2,y0,w,24,A?'rgba(26,22,18,.92)':'rgba(18,22,30,.82)',A?'#e0a93a':'#5d6f86'); else { ctx.fillStyle=A?'rgba(0,0,0,.66)':'rgba(0,0,0,.48)'; rr(ctx,W/2-w/2,y0,w,24,12); ctx.fill(); } ctx.fillStyle=A?'#ffd23f':'#eeeeee'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(s,W/2,y0+12.5); }
  if(A){ [A.bar,A.bar2].forEach(function(b,i){ if(!b) return; var bw=min(220,W*0.3), bx=W/2-bw/2, by=y0+30+i*20; ctx.fillStyle='rgba(0,0,0,.55)'; rr(ctx,bx,by,bw,15,7); ctx.fill(); ctx.fillStyle=b.c; rr(ctx,bx+2,by+2,max(0,(bw-4)*clamp(b.v,0,1)),10,5); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 11px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(b.l,W/2,by+7.5); });
  }
  var t=A?A.tgt:(gv&&SC[gv]&&!SC[gv].gone?SC[gv]:null); if(t){ var sc=w2s(t.x,t.y); if(sc[0]<20||sc[0]>W-20||sc[1]<20||sc[1]>H-20){ var a=atan2(sc[1]-H/2,sc[0]-W/2), ep=edgePos(a), ex=ep[0], ey=ep[1]; ctx.save(); ctx.translate(ex,ey); ctx.rotate(a); ctx.fillStyle='#ffd23f'; ctx.strokeStyle='#000'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(18,0); ctx.lineTo(-10,-12); ctx.lineTo(-4,0); ctx.lineTo(-10,12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
}
// Katmanlar: tüm dosyalar yüklendikten sonra en üste çiz, dokunmaları öne al
var _stTaps=uiTaps.slice(0,4);
window.onBoot.push(function(){
  _stTaps.forEach(function(f){ var i=uiTaps.indexOf(f); if(i>=0) uiTaps.splice(i,1); }); for(var i=_stTaps.length-1;i>=0;i--) uiTaps.unshift(_stTaps[i]);
  hudHooks.push(function(){ drawStoryHUD(); drawResultCards(); drawStoryFerry(); drawStoryLog(); drawDialog(); });
});

