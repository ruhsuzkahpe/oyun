'use strict';
// ===================== NPC YAŞAMI: kimlik, görünüş, günlük rutin, yol bulma =====================
var NAMES_M=['Ahmet','Mehmet','Mustafa','Hasan','Hüseyin','İbrahim','Ali','Yusuf','Emre','Burak','Cem','Kemal','Rıza','Osman','Murat','Serkan','Tuncay','Erdal','Kadir','Selim','Ozan','Barış','Sinan','Cevdet','Nuri','Halil','Tarık','Orhan'];
var NAMES_F=['Ayşe','Fatma','Zeynep','Elif','Emine','Hatice','Merve','Esra','Selin','Derya','Gül','Sevim','Nurten','Pınar','Deniz','Ece','Yasemin','Saadet','Feride','Songül','Melek','Hülya','Nazlı','Ebru'];
var PERS=['korkak','sinirli','merakli','sakin','geveze','vatandas'];
var PERS_W=[0.22,0.14,0.22,0.16,0.14,0.12];
var JOBS=['esnaf','ogrenci','memur','emekli','isci','turist','sporcu','evden'];
var HAIRC=['#1b1b1b','#3b2416','#5a3a22','#8a6b3a','#b08850','#d9d9d9','#a33a1e'];
var PANTS=['#2c3e50','#34495e','#3b3b3b','#5d4037','#1f3a6e','#7f8c8d','#4a4a6a'];
var POI={cay:[],mosque:[],park:[],sahil:[],shop:[],home:[],work:[],meydan:[],bazaar:[],pier:[]};
function wpick(arr,w){ var r=Math.random(),a=0; for(var i=0;i<arr.length;i++){ a+=w[i]; if(r<a) return arr[i]; } return arr[arr.length-1]; }
function ringOf(bi,bj){ return {x0:(bi*BP+3.5)*T,x1:(bi*BP+8.5)*T,y0:(bj*BP+3.5)*T,y1:(bj*BP+8.5)*T}; }
function frontOf(b){ var fo=b._fo; if(fo&&fo.k===b.x+b.y*7+b.w*13+b.h*17) return {x:fo.x,y:fo.y,b:b}; var r0=frontOf0(b); b._fo={x:r0.x,y:r0.y,k:b.x+b.y*7+b.w*13+b.h*17}; return r0; }
function frontOf0(b){ // binanın önündeki kaldırım noktası
  var bi=floor((b.x+1)/T/BP), bj=floor((b.y+1)/T/BP), r=ringOf(bi,bj);
  var cx=b.x+b.w/2, cy=b.y+b.h/2;
  var c=[[cx,r.y0],[cx,r.y1],[r.x0,cy],[r.x1,cy]], best=c[0], bd=1e9;
  c.forEach(function(p){ var d=dist(p[0],p[1],cx,cy); if(d<bd){bd=d;best=p;} });
  return {x:clamp(best[0],r.x0,r.x1),y:clamp(best[1],r.y0,r.y1),b:b};
}
function initPOI(){
  if(POI.shop.length||POI.home.length) return;
  buildings.forEach(function(b){
    var f=frontOf(b);
    if(b.name&&/Çay|Kahve|Lokanta|Kebap|Döner|Pide|Börek|Pastane|Tatlı|Simit/.test(b.name)) POI.cay.push(f);
    if(b.kind==='mosque') POI.mosque.push({x:b.x+b.w/2,y:b.y+b.h+T*0.5});
    else if(b.kind==='bazaar') POI.bazaar.push(f);
    else if(b.kind==='hospital'||b.kind==='police'||b.kind==='containers') POI.work.push(f);
    else if(b.name) { POI.shop.push(f); POI.work.push(f); }
    else POI.home.push(f);
  });
  decor.forEach(function(d){ if(d.t==='bench') POI.park.push({x:d.x,y:d.y+10,bench:true}); if(d.t==='table') POI.cay.push({x:d.x+16,y:d.y,table:true}); });
  for(var j=0;j<NBY;j++)for(var i=0;i<NBX;i++){ var t=tget(i*BP+5,j*BP+5); if(t===PARK) for(var k=0;k<3;k++) POI.park.push({x:(i*BP+4.5+Math.random()*3)*T,y:(j*BP+4.5+Math.random()*3)*T}); if(specials[i+','+j]==='meydan') for(k=0;k<6;k++) POI.meydan.push({x:(i*BP+3.5+Math.random()*5)*T,y:(j*BP+3.5+(Math.random()<.5?0:5))*T}); }
  for(var x=4;x<117;x+=3){ if(tget(x,111)===SIDE) POI.sahil.push({x:(x+0.5)*T,y:111.5*T,sea:true}); }
  for(var y=112;y<120;y++){ [29,70,101].forEach(function(px){ if(tget(px,y)===PIER&&tget(px,y+1)!==PIER) POI.pier.push({x:(px+0.5)*T,y:(y+0.5)*T,sea:true}); }); }
}
// --- günlük plan ---
function scheduleKind(p){
  var h=gameHour(), j=p.job, r=Math.random();
  if(h>=23||h<5.5){ if(r<.55) return 'home'; if(r<.75) return 'sahil'; if(r<.9) return 'cay'; return 'meydan'; }
  if(h<9){ if(j==='sporcu') return r<.5?'sahil':'park'; if(j==='emekli') return r<.5?'cay':'mosque'; if(j==='turist') return 'meydan'; return r<.75?'work':'cay'; }
  if(h<12){ if(j==='emekli') return wpick(['cay','park','mosque','bazaar'],[.4,.3,.15,.15]); if(j==='turist') return wpick(['bazaar','mosque','meydan','sahil'],[.3,.3,.2,.2]); if(j==='evden') return wpick(['shop','bazaar','park'],[.5,.3,.2]); return r<.7?'work':'shop'; }
  if(h<14){ return wpick(['cay','shop','mosque','work','park'],[.4,.2,.12,.18,.1]); }
  if(h<17.5){ if(j==='ogrenci') return wpick(['park','meydan','cay','sahil'],[.3,.25,.25,.2]); if(j==='turist') return wpick(['sahil','bazaar','meydan','pier'],[.3,.25,.25,.2]); return wpick(['work','shop','cay','park'],[.45,.25,.2,.1]); }
  if(h<20){ return wpick(['cay','sahil','shop','home','mosque','meydan','pier'],[.25,.2,.15,.15,.08,.1,.07]); }
  return wpick(['home','cay','sahil','meydan','pier'],[.35,.25,.2,.12,.08]);
}
function pickDest(p){
  if(!POI.shop.length&&!POI.home.length&&buildings.length) initPOI(); // Safari/kayıt yükleme sırası: POI henüz kurulmamış olabilir
  var k=scheduleKind(p), list=POI[k];
  if(!list||!list.length){ k='shop'; list=POI.shop; }
  if(!list||!list.length){ k='home'; list=POI.home; }
  if(!list||!list.length){ p.dest={x:p.x+rnd(-80,80),y:p.y+rnd(-80,80)}; p.destKind='wander'; p.path=[[p.dest.x,p.dest.y]]; p.pi=0; return; }
  // yakın olanı tercih et
  var best=null,bd=1e9;
  for(var i=0;i<6;i++){ var c=list[floor(Math.random()*list.length)]; var d=dist(c.x,c.y,p.x,p.y)+Math.random()*900; if(d<bd){bd=d;best=c;} }
  p.dest=best; p.destKind=k; p.path=buildPath(p.x,p.y,best.x+rnd(-10,10)*(best.table||best.bench?0:1),best.y); p.pi=0;
}
// --- kaldırım ağı üzerinde yol ---
function blockAt(x,y){ return [clamp(floor(x/T/BP),0,12),clamp(floor(y/T/BP),0,12)]; }
function perim(r,x,y){ // çevre parametresi
  var w=r.x1-r.x0,h=r.y1-r.y0; var dt=abs(y-r.y0),db=abs(y-r.y1),dl=abs(x-r.x0),dr=abs(x-r.x1), m=min(dt,db,dl,dr);
  if(m===dt) return clamp(x-r.x0,0,w); if(m===dr) return w+clamp(y-r.y0,0,h); if(m===db) return w+h+clamp(r.x1-x,0,w); return 2*w+h+clamp(r.y1-y,0,h);
}
function perimPt(r,s){ var w=r.x1-r.x0,h=r.y1-r.y0,P=2*(w+h); s=((s%P)+P)%P; if(s<=w) return [r.x0+s,r.y0]; s-=w; if(s<=h) return [r.x1,r.y0+s]; s-=h; if(s<=w) return [r.x1-s,r.y1]; s-=w; return [r.x0,r.y1-s]; }
function ringPath(r,ax,ay,bx,by,out,noBottom){
  var w=r.x1-r.x0,h=r.y1-r.y0,P=2*(w+h), s0=perim(r,ax,ay), s1=perim(r,bx,by);
  var f=((s1-s0)%P+P)%P, bk=P-f, dir=f<=bk?1:-1;
  if(noBottom){ // alt kenar (su) kullanılmasın: yalnızca üst kenar boyunca
    dir=(s1>=s0)?1:-1; if(s0>w+0.1||s1>w+0.1){ out.push([bx,by]); return; } }
  var corners=[0,w,w+h,2*w+h];
  var len=dir>0?f:bk;
  var cs=[]; corners.forEach(function(c){ var d=dir>0?((c-s0)%P+P)%P:((s0-c)%P+P)%P; if(d>0.5&&d<len-0.5) cs.push([d,c]); });
  cs.sort(function(a,b){return a[0]-b[0];});
  cs.forEach(function(c){ out.push(perimPt(r,c[1])); });
  out.push([bx,by]);
}
function snapRing(r,x,y){ var px=clamp(x,r.x0,r.x1), py=clamp(y,r.y0,r.y1); var dt=abs(py-r.y0),db=abs(py-r.y1),dl=abs(px-r.x0),dr=abs(px-r.x1), m=min(dt,db,dl,dr); if(m===dt) py=r.y0; else if(m===db) py=r.y1; else if(m===dl) px=r.x0; else px=r.x1; return [px,py]; }
function buildPath(x,y,tx,ty){
  var out=[], b=blockAt(x,y), tb=blockAt(tx,ty), r=ringOf(b[0],b[1]);
  var cur=snapRing(r,x,y); if(b[1]===12) cur=[clamp(x,r.x0,r.x1),r.y0];
  if(dist(cur[0],cur[1],x,y)>4) out.push(cur);
  var bi=b[0],bj=b[1],guard=0;
  while((bi!==tb[0]||bj!==tb[1])&&guard++<40){
    r=ringOf(bi,bj);
    var dx=Math.sign(tb[0]-bi), dy=Math.sign(tb[1]-bj), useX=dx!==0&&(dy===0||Math.random()<abs(tb[0]-bi)/(abs(tb[0]-bi)+abs(tb[1]-bj)));
    if(bj===12) { useX=dx!==0; if(!useX){ dy=-1; } }
    if(useX){
      var sx=dx>0?r.x1:r.x0, cy=(bj===12)?r.y0:(abs(cur[1]-r.y0)+abs(ty-r.y0)<abs(cur[1]-r.y1)+abs(ty-r.y1)?r.y0:r.y1);
      ringPath(r,cur[0],cur[1],sx,cy,out,bj===12); bi+=dx; var r2=ringOf(bi,bj); cur=[dx>0?r2.x0:r2.x1,cy]; out.push(cur);
    } else {
      var syy=dy>0?r.y1:r.y0, cxx=abs(cur[0]-r.x0)+abs(tx-r.x0)<abs(cur[0]-r.x1)+abs(tx-r.x1)?r.x0:r.x1;
      if(bj===12&&dy<0){ out.push([cxx,r.y0]); bj--; var r3=ringOf(bi,bj); cur=[cxx,r3.y1]; out.push(cur); continue; }
      if(dy>0&&bj===11){ ringPath(r,cur[0],cur[1],cxx,r.y1,out); bj++; var r4=ringOf(bi,bj); cur=[cxx,r4.y0]; out.push(cur); continue; }
      ringPath(r,cur[0],cur[1],cxx,syy,out); bj+=dy; var r5=ringOf(bi,bj); cur=[cxx,dy>0?r5.y0:r5.y1]; out.push(cur);
    }
  }
  r=ringOf(bi,bj);
  var end=snapRing(r,tx,ty); if(bj===12) end=[clamp(tx,r.x0,r.x1),r.y0];
  ringPath(r,cur[0],cur[1],end[0],end[1],out,bj===12);
  if(dist(end[0],end[1],tx,ty)>6) out.push([tx,ty]);
  return out;
}
// --- NPC oluşturma ---
function makePed(x,y,cop){
  var male=Math.random()<.52, age=Math.random(), job=pick(JOBS);
  var p=(window.poolTake&&poolTake(PEDPOOL))||{}; /* nesne havuzu (game.js poolTake/poolFree) */
  p.x=x; p.y=y; p.a=0; p.dir=0; p.sp=rnd(30,48); p.hp=cop?60:30; p.state='walk'; p.col=cop?'#24407a':pick(SHIRT); p.skin=pick(SKIN); p.hair=pick(HAIRC);
  p.t=rnd(1,4); p.ph=rnd(0,6); p.cop=!!cop; p.fear=0; p.atkT=0; p.shootT=rnd(0.5,1.5); p.die=0; p.tx=0; p.ty=0;
  p.male=male; p.name=male?pick(NAMES_M):pick(NAMES_F); p.age=age<.2?'genc':age<.75?'orta':'yasli'; p.job=job; p.pers=wpick(PERS,PERS_W);
  p.pants=pick(PANTS); p.width=rnd(0.9,1.25); p.style=0; p.acc=null; p.path=null; p.pi=0; p.act=0; p.actT=0; p.say=null; p.sayT=0; p.barkT=rnd(5,20); p.talkT=0; p.inside=0; p.mood=0; p.id=Math.random();
  if(cop){ p.name='Memur '+pick(NAMES_M); p.pers='sinirli'; p.male=true; p.hair='#101c3a'; p.style='cap'; p.pants='#1a2540'; peds.push(p); return p; }
  if(p.age==='yasli'){ p.hair=Math.random()<.7?'#d9d9d9':'#9a9a9a'; p.sp*=0.7; if(Math.random()<.35) p.acc='cane'; if(p.job!=='turist') p.job=Math.random()<.7?'emekli':p.job; }
  if(p.job==='sporcu'){ p.sp=rnd(85,110); p.col=pick(['#e74c3c','#2ecc71','#f1c40f','#3498db']); }
  if(p.job==='turist'){ p.acc='camera'; p.col=pick(['#f39c12','#1abc9c','#ecf0f1','#e67e22']); p.skin=pick(['#f5d6b8','#f1c9a5','#ffe0c4']); p.hair=pick(['#e8d38a','#b08850','#d9d9d9']); p.pers='merakli'; }
  if(male){ p.style=pick(['short','short','short','bald','cap','kasket','long']); if(p.age==='yasli'&&Math.random()<.5) p.style='kasket'; }
  else { p.style=pick(['long','long','bun','scarf','scarf','short']); if(p.style==='scarf') p.scarf=pick(['#8e44ad','#c0392b','#16a085','#d35400','#7f8c8d','#2c3e50','#e8b4c8']); }
  if(!p.acc&&Math.random()<.25) p.acc=pick(['bag','bag','phone','umbrella']);
  // (meta NPC kaldırıldı: inandırıcılık)
  peds.push(p); return p;
}
function pedDensity(){ var h=gameHour(); if(h>=1&&h<5.5) return 0.35; if(h>=23||h<1) return 0.55; if(h<7) return 0.6; return 1; }
function spawnPed(minD,maxD){
  if(Math.random()>pedDensity()+0.1) return null;
  for(var t=0;t<30;t++){
    var ang=rnd(0,TAU),dd=rnd(minD,maxD),x=pl.x+cos(ang)*dd,y=pl.y+sin(ang)*dd;
    var tx=floor(x/T),ty=floor(y/T),tt=tget(tx,ty); if(started&&!window.seedPeds&&onScreen(x,y,30)) continue;
    if(tt===SIDE||tt===PARK||tt===PLAZA){
      var r=Math.random();
      if(r<0.06&&window.spawnVendor) return spawnVendor(x,y);
      var p=makePed(x,y,false); pickDest(p); return p;
    }
  }
  return null;
}
window.onBoot=(window.onBoot||[]); window.onBoot.push(initPOI);
// Yolda duran yaya olmasın: konuşma/izleme/oyalanma sırasında asfalttaysa en yakın kaldırıma süzülür (review: yaya sızıntısı)
updHooks.push(function(dt){
  for(var i=0;i<peds.length;i++){ var p=peds[i]; if(p.cop||p.att||p.state==='walk'||p.state==='flee'||p.state==='dead'||p.state==='inside'||p.state==='fight') continue;
    var tx=floor(p.x/T),ty=floor(p.y/T); if(tget(tx,ty)!==ROAD||isZebra(tx,ty)) continue;
    var best=null,bd=1e9; for(var r=1;r<=3&&!best;r++){ [[r,0],[-r,0],[0,r],[0,-r]].forEach(function(o){ var t=tget(tx+o[0],ty+o[1]); if(t===SIDE||t===PLAZA||t===PARK){ var cx=(tx+o[0]+0.5)*T, cy=(ty+o[1]+0.5)*T, d=dist(p.x,p.y,cx,cy); if(d<bd){ bd=d; best=[cx,cy]; } } }); }
    if(best){ var a=atan2(best[1]-p.y,best[0]-p.x); p.x+=cos(a)*70*dt; p.y+=sin(a)*70*dt; p.ph=(p.ph||0)+dt*8; if(p.tx!==undefined) p.a=atan2(p.ty-p.y,p.tx-p.x); }
  }
});

