// Locks an invite on this phone and swaps it for a short link. The key sits after the #, which browsers never send.
(() => {
const API = '/api/shaadi', te = new TextEncoder(), td = new TextDecoder('utf-8', { fatal: true });
const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n)), id = () => b64(rnd(9)), here = () => location.origin + location.pathname;
const key = (k, use) => crypto.subtle.importKey('raw', un64(k), 'AES-GCM', false, [use]);
const seal = async (k, o) => { const iv = rnd(12), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(k, 'encrypt'), te.encode(JSON.stringify(o)))), u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); return b64(u); };
const open = async (k, t) => { const u = un64(t); return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, await key(k, 'decrypt'), u.slice(12)))); };
const call = async (path, method, body, host) => {
  let r; try { r = await fetch(API + path, { method, headers: { ...(body && { 'Content-Type': 'application/json' }), ...(host && { 'x-host': host }) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(12000) }); } catch { throw Error('offline'); }
  const j = await r.json().catch(() => ({})); if (r.status === 404 || r.status === 400 && method === 'GET') throw Error('gone'); if (!r.ok && r.status !== 409) throw Error(r.status === 403 ? 'host' : 'offline'); return j;
};
const parts = h => { const m = h.match(/^([\w-]{10})\.([\w-]{22})(?:\.([\w-]{22}))?$/); return m && { id: m[1], key: m[2], host: m[3] }; };
const str = (v, n) => typeof v === 'string' ? [...v].slice(0, n).join('') : '', when = v => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v) ? v : '';
// Anyone can make a link, so everything in it is checked again when it is opened.
const tidy = w => { const o = { b: str(w.b, 18), g: str(w.g, 18), line: str(w.line, 160), dare: str(w.dare, 110), ev: (Array.isArray(w.ev) ? w.ev : []).slice(0, 4).map(e => ({ n: str(e.n, 24), t: when(e.t), v: str(e.v, 120) })).filter(e => e.n && e.t && e.v) }; if (!o.b || !o.g || !o.ev.length) throw Error('gone'); return o; };
// The score closes 12 hours after the wedding starts.
const ends = w => new Date(w.ev[0].t).getTime() + 432e5;
window.LINK = {
  parts, id, guest: l => `${here()}#${l.id}.${l.key}`, host: l => `${here()}#${l.id}.${l.key}.${l.host}`,
  make: async w => { const l = { key: b64(rnd(16)), host: b64(rnd(16)) }, o = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(l.host)))), r = await call('', 'POST', { d: await seal(l.key, w), e: ends(w), o }); if (!r.id) throw Error('offline'); return { ...l, id: r.id }; },
  edit: async (l, w) => call('/' + l.id, 'PUT', { d: await seal(l.key, w), e: ends(w) }, l.host),
  remove: l => call('/' + l.id, 'DELETE', null, l.host),
  load: async l => { const r = await call('/' + l.id, 'GET', null, l.host); let w; try { w = tidy(await open(l.key, r.d)); } catch { throw Error('gone'); } return { w, e: r.e, score: await names(l, r.score), replies: r.replies && (await Promise.all(r.replies.map(([t, c]) => open(l.key, c).then(o => ({ t, name: str(o.n, 24) || 'A guest', yes: o.y === 1, many: Math.max(1, Math.min(20, o.m | 0)), side: o.s === 'g' ? 'g' : 'b' }), () => null)))).filter(Boolean) }; },
  play: async (l, p, side, score, n) => { const r = await call('/' + l.id, 'POST', { do: 'play', p, side, score, who: await seal(l.key, { n }) }); return { ...r, score: await names(l, r.score) }; },
  reply: async (l, p, o) => call('/' + l.id, 'POST', { do: 'reply', p, who: await seal(l.key, o) })
};
const names = async (l, s) => { const o = {}; for (const k of ['b', 'g']) o[k] = { ...s[k], top: await Promise.all(s[k].top.map(async ([n, c]) => [n, await open(l.key, c).then(x => str(x.n, 24) || 'A guest', () => 'A guest')])) }; return o; };
})();
