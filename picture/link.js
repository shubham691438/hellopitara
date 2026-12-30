// Packs a film into bytes, locks it on this phone, and swaps it for a short link.
// The key sits after the # in the link, which browsers never send to the server.
(() => {
const API = '/api/picture', te = new TextEncoder(), td = new TextDecoder('utf-8', { fatal: true });
const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

const pack = d => { const meta = te.encode(JSON.stringify([d.a, d.b, d.g, d.h || '', d.t || 0, d.l, d.r])), out = [1, meta.length, ...meta]; for (const k of ['d1', 'd2']) { const s = d[k] || []; out.push(s.length >> 8, s.length & 255); for (const q of s) { out.push(q.c | q.s << 3, q.p.length); for (const [x, y] of q.p) out.push(x, y); } } return new Uint8Array(out); };
const unpack = u => {
  let i = 0; const n = () => { if (i >= u.length) throw Error('short'); return u[i++]; };
  if (n() !== 1) throw Error('version'); const m = n(), [a, b, g, h, t, l, r] = JSON.parse(td.decode(u.slice(i, i += m)));
  const ok = (v, max) => typeof v === 'string' && [...v].length <= max; if (!ok(a, 14) || !ok(b, 14) || !a || !b || !ok(h, 34) || !POSTER.GENRES.includes(g)) throw Error('words');
  const read = () => { const s = []; for (let k = n() << 8 | n(); k > 0; k--) { const f = n(), p = []; for (let c = n(); c > 0; c--) p.push([Math.min(n(), POSTER.GW), Math.min(n(), POSTER.GH)]); if (p.length) s.push({ c: f & 7, s: f >> 3 & 1, p }); } return s; };
  const d1 = read(), d2 = read(); if (!d1.length) throw Error('empty');
  return { a, b, g, h, l: l === 'en' ? 'en' : 'hi', r: ['friends', 'siblings', 'parents'].includes(r) ? r : 'couple', t: Math.abs(t | 0) % 60, d1, d2 };
};
const here = () => location.origin + location.pathname;

const save = async d => {
  const raw = pack(d);
  try {
    const key = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const k = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']), sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, raw));
    const body = new Uint8Array(12 + sealed.length); body.set(iv); body.set(sealed, 12);
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body, signal: AbortSignal.timeout(8000) }), { id } = await r.json();
    if (r.ok && /^[\w-]{10}$/.test(id)) return `${here()}#${id}.${b64(key)}`;
  } catch {}
  return `${here()}#~${b64(raw)}`; // no server: the whole drawing travels in a longer link
};
// Throws 'gone' for a link that can never work and 'offline' for one worth trying again.
const load = async hash => {
  if (hash[0] === '~') try { return unpack(un64(hash.slice(1))); } catch { throw Error('gone'); }
  const m = hash.match(/^([\w-]{10})\.([\w-]{22})$/); if (!m) throw Error('gone');
  let r; try { r = await fetch(`${API}/${m[1]}`, { signal: AbortSignal.timeout(12000) }); } catch { throw Error('offline'); }
  if (r.status === 404 || r.status === 400) throw Error('gone'); if (!r.ok) throw Error('offline');
  try { const u = new Uint8Array(await r.arrayBuffer()), k = await crypto.subtle.importKey('raw', un64(m[2]), 'AES-GCM', false, ['decrypt']); return unpack(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, k, u.slice(12)))); } catch { throw Error('gone'); }
};
window.LINK = { save, load };
})();
