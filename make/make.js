// Shared by the gifts people make themselves: the form, the private link, the countdown and the ending.
// Words travel inside the link. Photos are locked on this phone first, and only the link has the key.
window.MAKE = o => {
const API = '/api/gift', te = new TextEncoder(), td = new TextDecoder();
const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const $ = (q, e = document) => e.querySelector(q), stage = $('#stage'), home = stage.innerHTML;
const track = name => window.count?.(name, { gift: o.kind });
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 300) : ms));
const names = o.fields.map(f => f.id);
let run = 0, shots = [], draft = null;

// Sounds are made live, so there is nothing to download. They start after the first tap.
let ac, quiet = false;
const note = (f, at = 0, len = .5, vol = .12, type = 'sine') => { if (quiet) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime + at, g = ac.createGain(), n = ac.createOscillator(); n.type = type; n.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); n.connect(g).connect(ac.destination); n.start(t); n.stop(t + len); } catch {} };
const mute = $('#mute'); mute.onclick = () => { quiet = !quiet; mute.textContent = quiet ? 'Sound off' : 'Sound on'; mute.setAttribute('aria-pressed', quiet); if (quiet) ac?.suspend(); };

const clean = (d, pics) => {
  const s = (v, max) => typeof v === 'string' ? [...v].slice(0, max).join('').trim() : '', out = { to: s(d.to, 16), from: s(d.from, 16), on: /^\d{4}-\d\d-\d\d$/.test(d.on) ? d.on : '', n: d.n === 20 ? 20 : 12, pics };
  for (const f of o.fields) out[f.id] = s(d[f.id], f.max); if (!out.to || !out.from) throw Error('gone'); return out;
};
const plain = d => { const { pics, ...rest } = d; return { v: 1, ...rest }; };
const save = async d => {
  const here = location.origin + location.pathname, json = te.encode(JSON.stringify(plain(d))), have = d.pics.filter(Boolean);
  if (!have.length && !o.store) return `${here}#~${b64(json)}`;
  const parts = [json, ...d.pics.map(p => p ? p.bytes : new Uint8Array())], raw = new Uint8Array(1 + parts.reduce((n, p) => n + 4 + p.length, 0)); raw[0] = 2;
  let i = 1; for (const p of parts) { new DataView(raw.buffer).setUint32(i, p.length); raw.set(p, i + 4); i += 4 + p.length; }
  const key = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), k = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, raw)), body = new Uint8Array(12 + sealed.length); body.set(iv); body.set(sealed, 12);
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body, signal: AbortSignal.timeout(30000) }), { id } = await r.json();
  if (!r.ok || !/^[\w-]{10}$/.test(id)) throw Error('offline'); return `${here}#${id}.${b64(key)}`;
};
const picture = bytes => ({ bytes, url: URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })) });
const load = async hash => {
  if (hash[0] === '~') try { return clean(JSON.parse(td.decode(un64(hash.slice(1)))), []); } catch { throw Error('gone'); }
  const m = hash.match(/^([\w-]{10})\.([\w-]{22})$/); if (!m) throw Error('gone');
  let r, data; try { r = await fetch(`${API}/${m[1]}`, { signal: AbortSignal.timeout(20000) }); if (r.ok) data = new Uint8Array(await r.arrayBuffer()); } catch { throw Error('offline'); }
  if (r.status === 404 || r.status === 400) throw Error('gone'); if (!r.ok) throw Error('offline');
  try {
    const k = await crypto.subtle.importKey('raw', un64(m[2]), 'AES-GCM', false, ['decrypt']), u = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, k, data.slice(12))), v = new DataView(u.buffer), parts = [];
    for (let i = 1; i < u.length;) { const n = v.getUint32(i); parts.push(u.slice(i + 4, i + 4 + n)); i += 4 + n; }
    return clean(JSON.parse(td.decode(parts[0])), parts.slice(1, 1 + o.photos).map(p => p.length ? picture(p) : null));
  } catch { throw Error('gone'); }
};

// Photos are made smaller on this phone, and the place and time hidden inside them are dropped.
const shrink = async file => {
  const img = new Image(), url = URL.createObjectURL(file); img.src = url; try { await img.decode(); } finally { URL.revokeObjectURL(url); }
  for (const [side, q] of [[1000, .8], [800, .74], [640, .66], [480, .55]]) {
    const s = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, img.naturalWidth * s); c.height = Math.max(1, img.naturalHeight * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (blob && blob.size < 190000) return picture(new Uint8Array(await blob.arrayBuffer()));
  } throw Error('big');
};

const share = async (text, url, told) => {
  if (matchMedia('(pointer:coarse)').matches && navigator.share) try { await navigator.share(url ? { text, url } : { text }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url ? `${text} ${url}` : text); told('Copied. Now paste it to them.'); } catch { told('Press and hold the link to copy it.'); }
};
const screen = (html, cls = '') => { stage.className = cls; stage.innerHTML = html; scrollTo(0, 0); const h = $('h1,h2', stage); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } return q => $(q, stage); };
const playing = on => document.body.classList.toggle('playing', on);
const midnight = d => { const [y, m, n] = d.on.split('-').map(Number); return new Date(y, m - 1, n).getTime(); };

const play = async (d, mode) => {
  const me = ++run; playing(true); const live = () => me === run;
  if (mode === 'gift') track('made_gift_opened');
  await o.play({ d, stage, screen, esc, wait, note, calm, live, $, pic: i => d.pics[i]?.url || '', end: html => {
    if (!live()) return; if (mode === 'gift') track('made_gift_finished');
    const q = screen(`<div class="panel end">${html}<p class="say" role="status"></p>${mode === 'preview' ? '<button class="go" data-do="back">Back to sending it</button>' : mode === 'sample' ? `<button class="go" data-do="make">${o.again}</button>` : `<button class="go" data-do="tell">Tell ${esc(d.from)}</button><button class="alt" data-do="make">${o.again}</button>`}<button class="plain" data-do="replay">Play it again</button>${mode === 'preview' ? '' : `<p class="bigger">${o.bigger}</p>`}</div>`, 'over');
    let answer = o.reply(d); q('.end').querySelectorAll('[data-answer]').forEach(b => b.onclick = () => { answer = b.dataset.answer; q('.end').querySelectorAll('[data-answer]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    q('.end').querySelectorAll('[data-do]').forEach(b => b.onclick = () => { const a = b.dataset.do; if (a === 'back') ready(); else if (a === 'make') { history.pushState(null, '', location.pathname); make(); if (mode === 'gift') o.passOn?.($('#form'), d); } else if (a === 'replay') play(d, mode); else { track('made_gift_reply'); share(answer, '', t => { q('.say').textContent = t; }); } });
  } });
};

const closed = d => {
  playing(true); const me = ++run, day = new Date(midnight(d)).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  const q = screen(`<div class="panel lock"><h2>${esc(d.to)}, not yet</h2><p>${esc(d.from)} made you something. It opens at midnight, when ${esc(day)} begins for you.</p><p class="clock" role="timer"></p><p>Keep this link. It opens by itself.</p></div>`, 'over');
  const tick = () => { if (me !== run) return; const s = Math.ceil((midnight(d) - Date.now()) / 1000); if (s <= 0) return play(d, 'gift'); const p = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600); q('.clock').textContent = h > 47 ? `${Math.floor(h / 24)} days, ${h % 24} hours` : `${p(h)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; setTimeout(tick, 1000); }; tick();
};

let link = '';
const ready = () => {
  ++run; playing(true); const q = screen(`<div class="panel"><h2>${esc(draft.to)}’s gift is ready</h2><p>${draft.on ? `It stays shut until midnight on ${esc(new Date(midnight(draft)).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }))}, their time. Send it any time before.` : 'It opens as soon as they tap the link.'}</p><button class="go" id="send">Send it to ${esc(draft.to)}</button><button class="alt" id="try">Play it first</button><p class="say" role="status"></p><p class="linkbox" tabindex="0" aria-label="The gift link">${esc(link)}</p><button class="plain" id="edit">Change something</button></div>`, 'over');
  q('#send').onclick = () => { track('made_gift_sent'); share(o.message(draft), link, t => { q('.say').textContent = t; }); }; q('#try').onclick = () => play(draft, 'preview'); q('#edit').onclick = () => make(draft);
};

const make = (d, warn = '') => {
  ++run; playing(false); stage.className = ''; stage.innerHTML = home; scrollTo(0, 0); const form = $('#form'), say = t => { $('.say', form).textContent = t; }, set = (n, v) => { const e = form.elements[n]; if (e && v !== undefined) e.value = v; };
  if (warn) $('#warn').textContent = warn; const draw = () => { o.scene?.($('#scene'), form.to.value.trim()); }; draw(); form.to.addEventListener('input', draw);
  shots = d ? [...d.pics] : []; if (d) { for (const n of ['to', 'from', 'on', ...names]) set(n, d[n]); if (form.elements.n) form.elements.n.value = d.n; draw(); }
  const now = new Date(), iso = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; if (form.on) { form.on.min = iso(now); }
  form.querySelectorAll('.photo').forEach((box, i) => {
    const input = $('input', box), show = () => { box.classList.toggle('has', !!shots[i]); $('i', box).style.backgroundImage = shots[i] ? `url(${shots[i].url})` : ''; $('b', box).textContent = shots[i] ? 'Change photo' : box.dataset.label; }; show();
    input.onchange = async () => { const f = input.files[0]; input.value = ''; if (!f) return; $('b', box).textContent = 'Getting it ready'; try { shots[i] = await shrink(f); say(''); } catch { say('That photo didn’t open. Try another one, or a screenshot of it.'); } show(); };
  });
  form.querySelectorAll('[data-idea]').forEach(b => { const list = o.ideas[b.dataset.idea]; let i = 0; b.onclick = () => { const e = form.elements[b.dataset.idea]; while (list.length > 1 && list[i % list.length] === e.value) i++; e.value = list[i++ % list.length]; e.removeAttribute('aria-invalid'); }; });
  $('#sample').onclick = () => { track('made_gift_sample'); play(o.sample(), 'sample'); };
  form.oninput = e => e.target.removeAttribute('aria-invalid');
  form.onsubmit = async e => {
    e.preventDefault(); const miss = [...form.querySelectorAll('[required]')].filter(x => !x.value.trim()); miss.forEach(x => x.setAttribute('aria-invalid', 'true'));
    if (miss.length) { say('Fill in the boxes marked in red.'); miss[0].focus(); return; } if (o.needPhoto && !shots[0]) { say('Choose a photo first.'); $('.photo input').focus(); return; }
    if (form.on?.value && form.on.value < iso(new Date())) { say('That day has passed. Pick today or later.'); form.on.focus(); return; }
    const raw = Object.fromEntries(new FormData(form)); raw.n = +raw.n; draft = clean(raw, [...Array(o.photos)].map((_, i) => shots[i] || null)); const b = $('.go', form); b.disabled = true; say(shots.some(Boolean) ? 'Locking your photos' : '');
    try { link = await save(draft); track('made_gift'); ready(); } catch { b.disabled = false; say('It didn’t save. Check your internet and try again.'); }
  };
};

const open = async () => {
  const hash = location.hash.slice(1); if (!hash || hash[0] !== '~' && !hash.includes('.')) return make();
  playing(true); screen('<div class="panel"><p role="status">Opening your gift</p></div>', 'over');
  try { const d = await load(hash); if (d.on && midnight(d) > Date.now()) closed(d); else {
    const q = screen(`<div class="panel first"><div id="scene"></div><h2>${esc(d.to)}, ${esc(o.hello)}</h2><p>From ${esc(d.from)}. It takes about ${o.time || 'a minute'}.</p><button class="go">Open it</button></div>`, 'over'); try { o.scene?.(q('#scene'), d.to); } catch {} q('.go').onclick = () => { note(660, 0, .3); play(d, 'gift'); }; } }
  catch (e) { if (e.message === 'offline') { const q = screen('<div class="panel"><h2>No connection</h2><p>The gift is safe. Check your internet and try again.</p><button class="go">Try again</button></div>', 'over'); q('.go').onclick = open; } else make(null, 'That link looks cut off. Ask them to send it again, or make your own here.'); }
};
addEventListener('hashchange', open); addEventListener('popstate', () => { if (!location.hash) make(); }); open();
};
