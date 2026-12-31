// Wedding invites, the shoe score and the replies. Names, places and replies arrive locked and stay locked:
// the key is in the guests' link, after the #, and never reaches this server. It only counts shoes.
// A score is a file name, s/<invite>/<side>/<guest>/<score>.<locked name>, so many guests can play at once without overwriting each other.
import { createHash, randomBytes } from 'node:crypto';
import { getStore } from '@netlify/blobs';

const ID = /^[\w-]{10}$/, GUEST = /^[\w-]{12}$/, LOCKED = /^[\w-]{38,420}$/, MAX_SCORE = 30, MAX_GUESTS = 3000;
const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const hash = s => createHash('sha256').update(s).digest('base64url');
const invite = b => typeof b?.d === 'string' && /^[\w-]{38,9000}$/.test(b.d) && Number.isInteger(b.e) && b.e > 0 && b.e < 4102444800000;
const keys = async (store, prefix) => (await store.list({ prefix })).blobs.map(b => b.key);

const read = list => list.map(key => { const [, , side, guest, end] = key.split('/'), dot = end.indexOf('.'); return { key, side, guest, score: +end.slice(0, dot), who: end.slice(dot + 1) }; });
const tally = all => {
  const best = new Map(); for (const s of all) if (!(best.get(s.guest)?.score >= s.score)) best.set(s.guest, s);
  const out = {}; for (const side of ['b', 'g']) { const s = [...best.values()].filter(x => x.side === side).sort((x, y) => y.score - x.score); out[side] = { guests: s.length, shoes: s.reduce((n, x) => n + x.score, 0), top: s.slice(0, 3).map(x => [x.score, x.who]) }; }
  return out;
};

export default async (req, context) => {
  const store = getStore({ name: 'shaadi', consistency: 'strong' }), id = context.params.id;
  if (id !== undefined && !ID.test(id)) return reply(400, { error: 'bad link' });
  let body = null;
  if (req.method === 'POST' || req.method === 'PUT') {
    const text = await req.text(); if (text.length > 10000) return reply(413, { error: 'too big' });
    try { body = JSON.parse(text); } catch { return reply(400, { error: 'bad request' }); }
  }
  if (!id) {
    if (req.method !== 'POST') return reply(405, { error: 'not allowed' });
    if (!invite(body) || !/^[\w-]{43}$/.test(body.o)) return reply(400, { error: 'bad invite' });
    const key = randomBytes(8).toString('base64url').slice(0, 10), { modified } = await store.setJSON('w/' + key, { d: body.d, e: body.e, o: body.o }, { onlyIfNew: true });
    return modified ? reply(201, { id: key }) : reply(503, { error: 'try again' });
  }
  const w = await store.get('w/' + id, { type: 'json' }); if (!w) return reply(404, { error: 'not found' });
  const secret = req.headers.get('x-host'), host = secret !== null && hash(secret) === w.o; if (secret !== null && !host) return reply(403, { error: 'not the host' });

  if (req.method === 'GET') {
    const [scores, replies] = await Promise.all([keys(store, `s/${id}/`), host ? keys(store, `r/${id}/`) : []]), last = new Map();
    for (const k of replies) { const [, , guest, end] = k.split('/'), dot = end.indexOf('.'), t = +end.slice(0, dot); if (!(last.get(guest)?.[0] >= t)) last.set(guest, [t, end.slice(dot + 1)]); }
    return reply(200, { d: w.d, e: w.e, score: tally(read(scores)), ...(host && { replies: [...last.values()].sort((a, b) => b[0] - a[0]) }) });
  }
  if (req.method === 'PUT') { if (!host) return reply(403, { error: 'not the host' }); if (!invite(body)) return reply(400, { error: 'bad invite' }); await store.setJSON('w/' + id, { d: body.d, e: body.e, o: w.o }); return reply(200, { ok: true }); }
  if (req.method === 'DELETE') {
    if (!host) return reply(403, { error: 'not the host' }); await store.delete('w/' + id);
    const all = [...await keys(store, `s/${id}/`), ...await keys(store, `r/${id}/`)]; for (let i = 0; i < all.length; i += 40) await Promise.all(all.slice(i, i + 40).map(k => store.delete(k)));
    return reply(200, { ok: true });
  }
  if (req.method !== 'POST' || !GUEST.test(body?.p) || !LOCKED.test(body?.who)) return reply(400, { error: 'bad request' });

  if (body.do === 'reply') {
    const old = await keys(store, `r/${id}/${body.p}/`); if (!old.length && (await keys(store, `r/${id}/`)).length >= MAX_GUESTS) return reply(429, { error: 'full' });
    await store.set(`r/${id}/${body.p}/${Date.now()}.${body.who}`, '1'); await Promise.all(old.map(k => store.delete(k))); return reply(200, { ok: true });
  }
  if (body.do === 'play') {
    if (!['b', 'g'].includes(body.side) || !Number.isInteger(body.score) || body.score < 0 || body.score > MAX_SCORE) return reply(400, { error: 'bad score' });
    let all = read(await keys(store, `s/${id}/`)); const mine = all.filter(s => s.guest === body.p);
    if (Date.now() > w.e) return reply(409, { error: 'over', score: tally(all) });
    if (mine[0] && mine[0].side !== body.side) return reply(409, { error: 'side', side: mine[0].side, score: tally(all) });
    if (!mine.length && all.length >= MAX_GUESTS) return reply(429, { error: 'full' });
    if (!mine.some(s => s.score >= body.score)) {
      const key = `s/${id}/${body.side}/${body.p}/${body.score}.${body.who}`; await store.set(key, '1'); await Promise.all(mine.map(s => store.delete(s.key)));
      all = [...all.filter(s => s.guest !== body.p), ...read([key])];
    }
    return reply(200, { score: tally(all) });
  }
  return reply(400, { error: 'bad request' });
};

// Whole families share one mobile network address, so the limit is generous.
export const config = { path: ['/api/shaadi', '/api/shaadi/:id'], rateLimit: { windowLimit: 150, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
