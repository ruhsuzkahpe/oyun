// Yayın derlemesi: src/ -> dist/. Cloudflare Workers Builds her push'ta bunu çalıştırır.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const S='src', D='dist';
fs.rmSync(D,{recursive:true,force:true}); fs.mkdirSync(D,{recursive:true});
const html=fs.readFileSync(path.join(S,'index.html'),'utf8');
const files=['index.html',...[...html.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1])];
const walk=d=>fs.existsSync(path.join(S,d))?fs.readdirSync(path.join(S,d),{recursive:true}).map(f=>path.posix.join(d,String(f).split(path.sep).join('/'))).filter(f=>fs.statSync(path.join(S,f)).isFile()):[];
for(const f of ['manifest.webmanifest','icon.svg','icon-192.png','icon-512.png',...walk('fonts'),...walk('ses'),...walk('gorsel')]) if(fs.existsSync(path.join(S,f))&&!files.includes(f)) files.push(f);
// Gerçek ezan sesi: Wikimedia Commons "Beautiful adhan.ogg" (CC0). Yayın sırasında indirilip m4a'ya çevrilir.
// Alınamazsa oyun kendi sentez ezanına düşer; yayın asla bu yüzden bozulmaz.
if(!files.includes('ses/ezan.m4a')){
  const UA={'user-agent':'YeditepeSokaklariBuild/1.0 (https://github.com/ruhsuzkahpe/oyun)'};
  const SRC=['https://yeditepe-sokaklari.caliskaniso19.workers.dev/ses/ezan.m4a',
    'https://commons.wikimedia.org/wiki/Special:FilePath/Beautiful_adhan.ogg',
    'https://upload.wikimedia.org/wikipedia/commons/'+(h=>h[0]+'/'+h.slice(0,2))(crypto.createHash('md5').update('Beautiful_adhan.ogg').digest('hex'))+'/Beautiful_adhan.ogg'];
  let raw=null, from='';
  for(const u of SRC){ try{ const r=await fetch(u,{headers:UA,redirect:'follow'}); const ct=r.headers.get('content-type')||'';
      if(r.ok&&!ct.includes('html')){ const b=Buffer.from(await r.arrayBuffer()); if(b.length>20000){ raw=b; from=u; break; } }
      console.log('ezan kaynağı olmadı:',u,r.status,ct); }catch(e){ console.log('ezan kaynağı hata:',u,e.message); } }
  if(raw){
    fs.mkdirSync(path.join(S,'ses'),{recursive:true});
    const out=path.join(S,'ses/ezan.m4a');
    if(from.endsWith('.m4a')) fs.writeFileSync(out,raw);
    else{
      const tmp=path.join(S,'ses/_ezan_src'); fs.writeFileSync(tmp,raw);
      try{ const {default:ff}=await import('ffmpeg-static'); const {execFileSync}=await import('node:child_process');
        execFileSync(ff,['-y','-loglevel','error','-i',tmp,'-t','180','-ac','1','-ar','44100','-af','loudnorm=I=-16:TP=-1.5','-c:a','aac','-b:a','96k','-movflags','+faststart',out]);
      }catch(e){ console.log('dönüştürme olmadı, orijinal kullanılıyor:',e.message); fs.writeFileSync(out,raw); }
      fs.rmSync(tmp,{force:true});
    }
    files.push('ses/ezan.m4a'); console.log('ezan.m4a hazır <-',from,fs.statSync(out).size,'bayt');
  } else console.log('ezan.m4a alınamadı, sentez kullanılacak');
}
const h=crypto.createHash('sha256');
for(const f of files){ const src=path.join(S,f), dst=path.join(D,f); if(!fs.existsSync(src)){ console.log('EKSİK',f); continue; } fs.mkdirSync(path.dirname(dst),{recursive:true}); fs.copyFileSync(src,dst); h.update(fs.readFileSync(src)); }
const sw=fs.readFileSync(path.join(S,'sw.js'),'utf8'); h.update(sw);
/* müzik dosyaları önbelleğe peşin alınmaz (büyük): çalınınca akış olarak gelir */
fs.writeFileSync(path.join(D,'sw.js'),sw.replace('__VER__',h.digest('hex').slice(0,12)).replace('__FILES__',JSON.stringify(files.filter(f=>!f.startsWith('ses/muzik/')).map(f=>'/'+f))));
console.log('dist hazır:',files.length+1,'dosya');
