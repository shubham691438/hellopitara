// Keeps locked gifts that have photos in them. The key stays in the link, after the #, and never reaches this server, so it cannot open them.
import { randomBytes } from 'node:crypto';
import { getStore } from '@netlify/blobs';

const MAX = 700000;
const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default async (req, context) => {
  const store = getStore('gifts'), id = context.params.id;
  if (req.method === 'GET' && id) {
    if (!/^[\w-]{10}$/.test(id)) return reply(400, { error: 'bad link' });
    const data = await store.get(id, { type: 'arrayBuffer', consistency: 'strong' });
    return data ? new Response(data, { headers: { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff' } }) : reply(404, { error: 'not found' });
  }
  if (req.method !== 'POST' || id) return reply(405, { error: 'not allowed' });
  if (Number(req.headers.get('content-length')) > MAX) return reply(413, { error: 'too big' });
  const body = await req.arrayBuffer();
  if (body.byteLength < 40 || body.byteLength > MAX) return reply(body.byteLength > MAX ? 413 : 400, { error: 'bad size' });
  const key = randomBytes(8).toString('base64url').slice(0, 10);
  const { modified } = await store.set(key, body, { onlyIfNew: true });
  return modified ? reply(201, { id: key }) : reply(503, { error: 'try again' });
};

export const config = { path: ['/api/gift', '/api/gift/:id'], rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
