// Yayın derlemesi: src/ -> dist/. Cloudflare Workers Builds her push'ta bunu çalıştırır.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const S='src', D='dist';
fs.rmSync(D,{recursive:true,force:true}); fs.mkdirSync(D,{recursive:true});
const html=fs.readFileSync(path.join(S,'index.html'),'utf8');
const files=['index.html',...[...html.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1])];
const walk=d=>fs.existsSync(path.join(S,d))?fs.readdirSync(path.join(S,d),{recursive:true}).map(f=>path.posix.join(d,String(f).split(path.sep).join('/'))).filter(f=>fs.statSync(path.join(S,f)).isFile()):[];
for(const f of ['manifest.webmanifest','icon.svg','icon-192.png','icon-512.png',...walk('fonts'),...walk('ses')]) if(fs.existsSync(path.join(S,f))&&!files.includes(f)) files.push(f);
// Gerçek ezan sesi depoda yok; varsa canlı siteden alınır (yoksa oyun sentez ezana düşer).
if(!files.includes('ses/ezan.m4a')){
  try{ const r=await fetch('https://yeditepe-sokaklari.caliskaniso19.workers.dev/ses/ezan.m4a');
    const ct=r.headers.get('content-type')||'';
    if(r.ok&&!ct.includes('html')){ const b=Buffer.from(await r.arrayBuffer()); if(b.length>10000){ fs.mkdirSync(path.join(S,'ses'),{recursive:true}); fs.writeFileSync(path.join(S,'ses/ezan.m4a'),b); files.push('ses/ezan.m4a'); console.log('ezan.m4a alındı',b.length); } }
  }catch(e){ console.log('ezan.m4a alınamadı, sentez kullanılacak'); }
}
const h=crypto.createHash('sha256');
for(const f of files){ const src=path.join(S,f), dst=path.join(D,f); if(!fs.existsSync(src)){ console.log('EKSİK',f); continue; } fs.mkdirSync(path.dirname(dst),{recursive:true}); fs.copyFileSync(src,dst); h.update(fs.readFileSync(src)); }
const sw=fs.readFileSync(path.join(S,'sw.js'),'utf8'); h.update(sw);
fs.writeFileSync(path.join(D,'sw.js'),sw.replace('__VER__',h.digest('hex').slice(0,12)).replace('__FILES__',JSON.stringify(files.map(f=>'/'+f))));
console.log('dist hazır:',files.length+1,'dosya');
