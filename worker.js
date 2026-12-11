// Yeditepe Sokakları — site + online oda sunucusu (Durable Object, en fazla 4 kişi).
const KOD = /^[A-Z0-9]{4,6}$/;
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/ws') {
      const r = (url.searchParams.get('r') || '').toUpperCase();
      if (!KOD.test(r)) return new Response('oda kodu gecersiz', { status: 400 });
      if (request.headers.get('Upgrade') !== 'websocket') return new Response('websocket gerekli', { status: 426 });
      return env.ODA.get(env.ODA.idFromName(r)).fetch(request);
    }
    const res = await env.ASSETS.fetch(request);
    const h = new Headers(res.headers); h.set('cache-control', 'no-cache');
    return new Response(res.body, { status: res.status, headers: h });
  }
};
export class Oda {
  constructor(ctx, env) { this.ctx = ctx; }
  async fetch(request) {
    const pair = new WebSocketPair(); const c = pair[0], s = pair[1];
    const acik = this.ctx.getWebSockets().filter(w => w.readyState === 1);
    if (acik.length >= 4) { s.accept(); s.send(JSON.stringify({ t: 'dolu' })); s.close(4001, 'dolu'); return new Response(null, { status: 101, webSocket: c }); }
    this.ctx.acceptWebSocket(s);
    s.serializeAttachment({ id: Math.random().toString(36).slice(2, 8), ad: '', look: null, son: 0 });
    return new Response(null, { status: 101, webSocket: c });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 2000) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const me = ws.deserializeAttachment() || {};
    if (m.t === 'merhaba') {
      me.ad = String(m.ad || 'Oyuncu').replace(/[<>]/g, '').slice(0, 16); me.look = (m.look && typeof m.look === 'object') ? m.look : null;
      ws.serializeAttachment(me);
      const uyeler = this.ctx.getWebSockets().filter(w => w !== ws && w.readyState === 1).map(w => w.deserializeAttachment() || {}).filter(o => o.ad).map(o => ({ id: o.id, ad: o.ad, look: o.look }));
      ws.send(JSON.stringify({ t: 'hos', id: me.id, uyeler }));
      this.bc(ws, { t: 'geldi', id: me.id, ad: me.ad, look: me.look }); return;
    }
    if (!me.ad) return;
    if (m.t === 'd') { m.id = me.id; this.bc(ws, m); return; }
    if (m.t === 'yaz') {
      const now = Date.now(); if (now - (me.son || 0) < 700) return; me.son = now; ws.serializeAttachment(me);
      const s = String(m.m || '').replace(/[<>]/g, '').trim().slice(0, 140); if (!s) return;
      this.bc(null, { t: 'yaz', id: me.id, ad: me.ad, m: s }); return;
    }
    if (m.t === 'el') { this.bc(ws, { t: 'el', id: me.id, k: String(m.k || '').slice(0, 12) }); }
  }
  webSocketClose(ws, code) { const me = ws.deserializeAttachment() || {}; try { ws.close(1000, 'bye'); } catch {} if (me.ad) this.bc(ws, { t: 'gitti', id: me.id }); }
  webSocketError(ws) { this.webSocketClose(ws); }
  bc(except, obj) { const s = JSON.stringify(obj); for (const w of this.ctx.getWebSockets()) { if (w !== except && w.readyState === 1) { try { w.send(s); } catch {} } } }
}
