// dunya.js — şehrin ortak hafızası: çok çevreli itibar, Haber7 akışı, Ajanda, Defter, SMS (Mesajlar), olay günlüğü (Sen yokken için).
// Sürümlü kayıt 'ys_dunya'. Diğer sistemler bu API'leri kullanır: rep2, haber, ajandaEkle, defterYaz, smsGel, olayYaz.
(function(){
var G=window, KEY='ys_dunya', VER=1;
var DN={v:VER,rep:{esnaf:0,yeralti:0,polis:0,gece:0,ulasim:0},repLog:[],news:[],ajanda:[],defter:[],sms:[],olay:[],inv:[],ilan:[],photos:0,lastSeen:0,unread:{},seq:1,day:0};
function load(){ try{ var s=JSON.parse(localStorage.getItem(KEY)||'null'); if(s&&typeof s==='object'){ for(var k in s) DN[k]=s[k]; if(!DN.rep) DN.rep={}; ['esnaf','yeralti','polis','gece','ulasim'].forEach(function(c){ if(typeof DN.rep[c]!=='number') DN.rep[c]=0; }); DN.v=VER; } }catch(e){ try{ localStorage.setItem(KEY+'_bozuk',localStorage.getItem(KEY)); }catch(_){} } }
load(); G.DN=DN;
var dirty=false; function save(){ dirty=false; try{ DN.lastSeen=Date.now(); localStorage.setItem(KEY,JSON.stringify(DN)); }catch(e){} }
G.dnSave=save; G.dnDirty=function(){ dirty=true; };
setInterval(function(){ if(dirty||G.started) save(); },10000);
document.addEventListener('visibilitychange',function(){ if(document.hidden) save(); });
addEventListener('pagehide',save);
function now(){ return G.clockStr?clockStr():''; }
function unread(app,n){ DN.unread[app]=(DN.unread[app]||0)+(n===undefined?1:n); }
G.dnUnread=function(app){ return DN.unread[app]||0; }; G.dnSeen=function(app){ if(DN.unread[app]){ DN.unread[app]=0; dirty=true; } };
// ---------- çok çevreli itibar ----------
var CIRC={mahalle:{n:'Mahalleli',c:'#7ad66a',d:'Bölge bölge komşuların gözündeki yerin'},esnaf:{n:'Esnaf',c:'#f4b03e',d:'Dükkânlar, pazar, çarşı: veresiye ve indirim kapısı'},yeralti:{n:'Yeraltı',c:'#e8434f',d:'Çeteler, tefeciler, arka odalar'},polis:{n:'Polis',c:'#5ab4e8',d:'Karakoldaki dosyan ne kadar kalın'},gece:{n:'Gece hayatı',c:'#ff5fc8',d:'Kulüpler, kapıcılar, DJ\'ler'},ulasim:{n:'Ulaşım',c:'#ffd23f',d:'Taksiciler, dolmuşçular, vapurcular'}};
G.REPC=CIRC;
G.rep2=function(c,v,why){ if(c==='mahalle'){ if(G.repChange) repChange(districtAt(pl.x,pl.y),v); } else DN.rep[c]=Math.max(-100,Math.min(100,(DN.rep[c]||0)+v)); if(why){ DN.repLog.unshift({c:c,v:v,w:why,t:now(),d:G.dayCount||0}); if(DN.repLog.length>40) DN.repLog.length=40; } dirty=true; };
G.rep2Get=function(c){ return c==='mahalle'?(G.repGet?repGet(districtAt(pl.x,pl.y)):0):(DN.rep[c]||0); };
G.repLabel=function(r){ return r>60?'Efsane':r>30?'Sevilen':r>10?'Tanınan':r<-60?'Kara listede':r<-30?'Korkulan':r<-10?'Şüpheli':'Yabancı'; };
// mahalle değişimlerini de günlüğe yaz (sebebi bilinmiyorsa son olaydan)
G.onBoot.push(function(){ var o=G.repChange; if(!o||o._dn) return; G.repChange=function(d,v){ o(d,v); if(Math.abs(v)>=2){ DN.repLog.unshift({c:'mahalle',v:v,w:d+(G._repWhy?': '+G._repWhy:''),t:now(),d:G.dayCount||0}); if(DN.repLog.length>40) DN.repLog.length=40; dirty=true; } G._repWhy=null; }; G.repChange._dn=1; try{ repChange=G.repChange; }catch(e){} });
// ---------- Haber7 ----------
G.haber=function(title,body,cat,opt){ opt=opt||{}; if(opt.key&&DN.news.some(function(n){ return n.key===opt.key; })) return null; var n={id:DN.seq++,t:title,b:body||'',c:cat||'Şehir',at:now(),d:G.dayCount||0,ts:Date.now(),key:opt.key}; DN.news.unshift(n); if(DN.news.length>60) DN.news.length=60; unread('haber'); dirty=true;
  if(opt.push!==false&&G.notify&&G.started) notify('Haber7 · '+n.c,title,'#e8434f','haber'); return n; };
// ---------- Ajanda ----------
G.ajandaEkle=function(e){ if(e.id) DN.ajanda=DN.ajanda.filter(function(a){ return a.id!==e.id; }); e.id=e.id||('a'+DN.seq++); DN.ajanda.push(e); DN.ajanda.sort(function(a,b){ return (a.when||0)-(b.when||0); }); if(DN.ajanda.length>40) DN.ajanda.length=40; unread('ajanda'); dirty=true; if(e.push&&G.notify) notify('Ajanda',e.t,'#a66be8','ajanda'); return e; };
G.ajandaSil=function(id){ DN.ajanda=DN.ajanda.filter(function(a){ return a.id!==id; }); dirty=true; };
// ---------- Defter ----------
G.defterYaz=function(cat,text,key){ if(key){ var ex=DN.defter.filter(function(x){ return x.k===key; })[0]; if(ex){ ex.x=text; ex.t=now(); dirty=true; return; } } DN.defter.unshift({c:cat,x:text,k:key,t:now(),d:G.dayCount||0}); if(DN.defter.length>80) DN.defter.length=80; unread('defter'); dirty=true; };
// ---------- Mesajlar (SMS) ----------
var NUMS=['0532','0535','0542','0505','0555','0533'];
function rndNum(){ return NUMS[Math.floor(Math.random()*NUMS.length)]+' '+(100+Math.floor(Math.random()*900))+' '+(10+Math.floor(Math.random()*90))+' '+(10+Math.floor(Math.random()*90)); }
var ACT={}; // eylemler kalıcı değil: id -> fn (oturum içi); kalıcı mesajın eylemi süresi dolmuş sayılır
G.smsGel=function(from,text,opt){ opt=opt||{}; var th=DN.sms.filter(function(s){ return s.from===from; })[0]; if(!th){ th={from:from,num:opt.num||(opt.unknown?rndNum():''),unk:!!opt.unknown,m:[]}; DN.sms.unshift(th); } else { DN.sms.splice(DN.sms.indexOf(th),1); DN.sms.unshift(th); }
  var m={x:text,t:now(),me:!!opt.me}; if(opt.acts){ m.aid='m'+(DN.seq++); ACT[m.aid]=opt.acts; m.an=opt.acts.map(function(a){ return a.t; }); } th.m.push(m); if(th.m.length>30) th.m.shift(); th.new=!opt.me; if(!opt.me){ unread('mesaj'); if(G.notify) notify(th.unk?(th.num||'Bilinmeyen numara'):from,text,'#7ad66a','mesaj'); } if(DN.sms.length>25) DN.sms.length=25; dirty=true; return m; };
G.smsAct=function(m,i){ var A=ACT[m.aid]; if(!A||!A[i]) return false; var a=A[i]; delete ACT[m.aid]; m.an=null; m.ch=a.t; dirty=true; try{ a.fn(); }catch(e){} return true; };
G.smsHasAct=function(m){ return !!(m.aid&&ACT[m.aid]&&m.an); };
// ---------- olay günlüğü (Sen yokken / divan / dedikodu) ----------
G.olayYaz=function(k,text,opt){ DN.olay.unshift({k:k,x:text,t:now(),ts:Date.now(),d:G.dayCount||0,w:opt&&opt.w||0,big:!!(opt&&opt.big)}); if(DN.olay.length>60) DN.olay.length=60; dirty=true; };
// ---------- envanter (al-sat) ----------
G.invAdd=function(it){ it.id=it.id||('i'+DN.seq++); DN.inv.push(it); dirty=true; return it; };
G.invDel=function(id){ DN.inv=DN.inv.filter(function(i){ return i.id!==id; }); dirty=true; };
})();

