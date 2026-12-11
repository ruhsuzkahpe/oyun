// Yeditepe Sokakları — çevrimdışı önbellek. Sürüm ve dosya listesi yayın sırasında tools/build_deploy.py tarafından doldurulur.
// Not: /index.html sunucuda / adresine yönleniyor; yönlendirilmiş yanıt gezinmede kullanılamaz, bu yüzden sayfa '/' anahtarıyla, temiz bir Response olarak saklanır.
var V='ys-__VER__', FILES=__FILES__.map(function(f){ return f==='/index.html'?'/':f; });
function clean(r){ if(!r||!r.redirected) return Promise.resolve(r); return r.blob().then(function(b){ return new Response(b,{status:200,headers:r.headers}); }); }
self.addEventListener('install',function(e){ e.waitUntil(caches.open(V).then(function(c){ return Promise.all(FILES.map(function(f){ return fetch(f,{cache:'reload'}).then(clean).then(function(r){ if(r&&r.ok) return c.put(f,r); }).catch(function(){}); })); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate',function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k!==V; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch',function(e){ var u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname==='/sw.js') return;
  var key=(u.pathname==='/index.html'||e.request.mode==='navigate')?'/':u.pathname;
  if(FILES.indexOf(key)<0) return;
  /* İnternet varsa her zaman EN YENİ sürüm (ağ önce); yoksa ya da 4 sn'de cevap gelmezse önbellek → oyun çevrimdışı da açılır, güncellemeler de hemen gelir */
  e.respondWith(caches.open(V).then(function(c){
    var net=fetch(key,{cache:'no-cache'}).then(clean).then(function(r){ if(r&&r.ok) c.put(key,r.clone()); return r; });
    var to=new Promise(function(res){ setTimeout(function(){ c.match(key).then(function(h){ if(h) res(h); }); },4000); });
    return Promise.race([net.catch(function(){ return c.match(key).then(function(h){ return h||Promise.reject('yok'); }); }),to]); }).catch(function(){ return fetch(e.request); })); });
