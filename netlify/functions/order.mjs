// Emails each order straight to the shop's own Gmail. Netlify's form alerts skip anything its spam filter dislikes, and stopped arriving.
// Needs GMAIL_APP_PASSWORD in Netlify's environment variables. Never put the password in this repo.
import nodemailer from 'nodemailer';

const SHOP = 'shubhamsingh.builds@gmail.com', GIFTS = { love: 'Love story', birthday: 'Birthday', ninja: 'The Secret Scroll', shaadi: 'Wedding invite', other: 'Another idea' };
const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const line = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max), block = (v, max) => String(v ?? '').trim().slice(0, max);

export default async req => {
  if (req.method !== 'POST') return reply(405, { error: 'not allowed' });
  const text = await req.text(); if (text.length > 12000) return reply(413, { error: 'too big' });
  let o; try { o = JSON.parse(text); } catch { return reply(400, { error: 'bad request' }); }
  if (o?.website) return reply(200, { ok: true }); // only a bot fills the hidden box
  const to = line(o?.to, 60), from = line(o?.from, 60), contact = line(o?.contact, 100), email = /^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]{2,}$/.test(contact), price = line(o?.price, 20), when = line(o?.when, 10);
  if (!to || !from || (!email && contact.replace(/\D/g, '').length < 10) || !/^\d{4}-\d\d-\d\d$/.test(when) || !GIFTS[o.gift]) return reply(400, { error: 'missing details' });
  const pass = process.env.GMAIL_APP_PASSWORD; if (!pass) { console.error('GMAIL_APP_PASSWORD is not set, so this order was not emailed'); return reply(503, { error: 'not set up' }); }
  const story = block(o.story, 800), custom = block(o.custom, 500), date = new Date(when + 'T12:00Z').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const mail = nodemailer.createTransport(process.env.SMTP_TEST_URL || { host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: SHOP, pass: pass.replace(/\s/g, '') }, connectionTimeout: 6000, socketTimeout: 8000 });
  try {
    await mail.sendMail({ from: { name: 'Hello Pitara orders', address: SHOP }, to: SHOP, ...(email && { replyTo: contact }), subject: `New order: ${GIFTS[o.gift]} for ${to}`, text: `Gift: ${GIFTS[o.gift]}\nFor: ${to}\nFrom: ${from}\nNeeded by: ${date}\n${email ? 'Email' : 'Phone'}: ${contact}${price ? `\nPrice shown: ${price}` : ''}${story ? `\n\nMemories:\n${story}` : ''}${custom ? `\n\nCustomise:\n${custom}` : ''}` });
    return reply(200, { ok: true });
  } catch (e) { console.error('Order email failed:', e.code || e.message); return reply(502, { error: 'not sent' }); }
};

export const config = { path: '/api/order', rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
