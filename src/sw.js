// Yeditepe Sokakları — çevrimdışı önbellek. Sürüm ve dosya listesi yayın sırasında tools/build_deploy.py tarafından doldurulur.
// Not: /index.html sunucuda / adresine yönleniyor; yönlendirilmiş yanıt gezinmede kullanılamaz, bu yüzden sayfa '/' anahtarıyla, temiz bir Response olarak saklanır.
var V='ys-__VER__', FILES=__FILES__.map(function(f){ return f==='/index.html'?'/':f; });
function clean(r){ if(!r||!r.redirected) return Promise.resolve(r); return r.blob().then(function(b){ return new Response(b,{status:200,headers:r.headers}); }); }
self.addEventListener('install',function(e){ e.waitUntil(caches.open(V).then(function(c){ return Promise.all(FILES.map(function(f){ return fetch(f,{cache:'reload'}).then(clean).then(function(r){ if(r&&r.ok) return c.put(f,r); }).catch(function(){}); })); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate',function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k!==V; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch',function(e){ var u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname==='/sw.js') return;
  var key=(u.pathname==='/index.html'||e.request.mode==='navigate')?'/':u.pathname;
  if(FILES.indexOf(key)<0) return;
  e.respondWith(caches.open(V).then(function(c){ return c.match(key).then(function(hit){
    var net=fetch(key).then(clean).then(function(r){ if(r&&r.ok) c.put(key,r.clone()); return r; });
    if(hit){ net.catch(function(){}); return hit; } return net; }); }).catch(function(){ return fetch(e.request); })); });

