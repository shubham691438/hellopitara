(() => {
const $ = s => document.querySelector(s), P = window.POSTER, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SECONDS = 60, MAXP = 1400, MAXS = 250;
// Hindi for phones in India, English elsewhere, unless this person has chosen.
let lang = 'en'; try { lang = localStorage.getItem('lang') || (/^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'hi' : 'en'); } catch {}
if (!TEXT[lang]) lang = 'en';
const T = (key, v = {}) => TEXT[lang][key].replace(/{(\w)}/g, (_, k) => v[k]);
const put = (id, key, v) => { const e = $(id); e.said = key && [key, v]; e.textContent = key ? T(key, v) : ''; };
let film = {}, who = 1; // who === 1: a draws b. who === 2: b draws a.
const show = id => { document.querySelectorAll('main > section, #wait').forEach(s => s.hidden = s.id !== id); scrollTo(0, 0); $(`#${id} h2`)?.focus({ preventScroll: true }); };
const fonts = Promise.race([Promise.all(['80px Shrikhand', '800 80px Mukta', '600 40px Mukta'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
const mine = { get: () => { try { return JSON.parse(localStorage.getItem('picture') || '[]'); } catch { return []; } }, add: v => { try { localStorage.setItem('picture', JSON.stringify([...mine.get(), v].slice(-30))); } catch {} } };
const sign = d => { let h = 7; for (const s of d.d1) for (const [x, y] of s.p) h = (h * 31 + x * 211 + y) % 2147483647; return h; };

// ---- sound, made in the browser
let ac; const wake = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} };
const note = (f, at, len, vol, type = 'sawtooth') => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = 2200; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(l).connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
const drum = (at, vol, f = 120) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(42, t + .16); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .25); };
const fanfare = g => { if (!ac) return; for (let i = 0; i < 26; i++) drum(i * .055, .08 + i * .012, 150); const base = { romance: [262, 330, 392, 523], action: [196, 233, 294, 392], horror: [156, 185, 220, 311], family: [294, 370, 440, 587], comedy: [262, 330, 440, 523] }[g]; drum(1.5, .8, 90); base.forEach((f, i) => { note(f, 1.5, .5, .09); note(f, 1.95, 2.2, .09); note(f * 2, 1.95 + i * .09, 1.6, .05, 'triangle'); }); drum(1.95, .8, 80); };

// ---- drawing
const pad = $('#pad'), pen = pad.getContext('2d'); let art = [], live = null, ink = 0, thick = 0, left = SECONDS, tick = 0;
const redraw = (c, x, d, upto) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(c.width / P.GW, 0, 0, c.height / P.GH, 0, 0); P.strokes(x, d, { upto }); };
const at = e => { const r = pad.getBoundingClientRect(), lim = (v, m) => Math.max(0, Math.min(m, Math.round(v))); return [lim((e.clientX - r.left) / r.width * P.GW, P.GW), lim((e.clientY - r.top) / r.height * P.GH, P.GH)]; };
const full = () => art.length >= MAXS || P.count(art) >= MAXP;
const clock = () => { $('#clock').textContent = left; $('#clock').classList.toggle('low', left <= 10); };
const run = () => { if (tick) return; tick = setInterval(() => { left--; clock(); if (left <= 0) { live = null; stop(); finish(true); } }, 1000); };
const stop = () => { clearInterval(tick); tick = 0; };
pad.addEventListener('pointerdown', e => { if (live || left <= 0 || full() || e.button > 0) return; e.preventDefault(); wake(); run(); $('#draw-e').hidden = true; try { pad.setPointerCapture(e.pointerId); } catch {} live = { id: e.pointerId, s: { c: ink, s: thick, p: [at(e)] } }; art.push(live.s); redraw(pad, pen, art); });
pad.addEventListener('pointermove', e => { if (!live || e.pointerId !== live.id) return; for (const v of (e.getCoalescedEvents?.() || []).concat(e)) { const q = at(v), l = live.s.p[live.s.p.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) < 2.5) continue; if (full()) { live = null; break; } if (live.s.p.length >= 250) { live.s = { ...live.s, p: [l] }; art.push(live.s); } live.s.p.push(q); } redraw(pad, pen, art); });
const lift = e => { if (live?.id === e.pointerId) live = null; }; pad.addEventListener('pointerup', lift); pad.addEventListener('pointercancel', lift);
pad.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
const names = ['Black', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Brown', 'Pink'];
P.INK.forEach((c, i) => { const b = document.createElement('button'); b.style.background = c; b.setAttribute('aria-label', names[i]); b.setAttribute('aria-pressed', i === 0); b.onclick = () => { ink = i; [...$('#inks').children].forEach((k, j) => k.setAttribute('aria-pressed', j === i)); }; $('#inks').append(b); });
$('#thick').onclick = e => { thick ^= 1; e.target.setAttribute('aria-pressed', !!thick); };
$('#undo').onclick = () => { live = null; art.pop(); redraw(pad, pen, art); };
$('#auto').onclick = () => { wake(); live = null; $('#draw-e').hidden = true; art = P.doodle(1 + Math.floor(Math.random() * 9999)); redraw(pad, pen, art); };
const other = () => who === 1 ? film.b : film.a;
const draw = () => { art = []; live = null; left = SECONDS; stop(); clock(); $('#draw-e').hidden = true; put('#draw-t', 'drawWho', { x: other() }); pad.setAttribute('aria-label', T('drawWho', { x: other() })); redraw(pad, pen, art); show('draw'); };
const finish = timeUp => {
  if (P.count(art) < 12) { put('#draw-e', timeUp ? 'timeUp' : 'more', { x: other() }); $('#draw-e').hidden = false; if (timeUp) { left = SECONDS; clock(); } return; }
  stop(); if (who === 1) { film.d1 = art; count('first_drawing', { relation: film.r }); send(); } else { film.d2 = art; count('drew_back', { relation: film.r }); mine.add(sign(film)); replay(film.d1, film.a); }
};
$('#done').onclick = () => { wake(); live = null; finish(false); };

// ---- sending the first drawing
const wa = t => `https://wa.me/?text=${encodeURIComponent(t)}`;
const copy = async (t, n) => { try { await navigator.clipboard.writeText(t); put(n, 'copied'); } catch { put(n); $(n).textContent = t; } };
let link = '';
const send = async () => {
  put('#send-t', 'sendT', film); put('#send-p', 'sendP', film); put('#send-pass', 'pass', film); put('#send-n', 'making');
  $('#send-wa').setAttribute('aria-disabled', true); $('#send-wa').removeAttribute('href'); $('#send-copy').disabled = true; show('send'); mine.add(sign(film)); mine.add('a' + sign(film));
  link = await LINK.save(film); sendHref(); $('#send-wa').removeAttribute('aria-disabled'); $('#send-copy').disabled = false; put('#send-n');
};
// data-to holds the message; common.js puts it on the link at the last moment.
const sendHref = () => { $('#send-wa').href = 'https://wa.me/'; $('#send-wa').dataset.to = wa(T('sendMsg', { b: film.b, l: link })); };
$('#send-wa').addEventListener('click', () => count('invite_sent', { by: 'whatsapp' }));
$('#send-copy').onclick = () => { count('invite_sent', { by: 'copy' }); copy(link, '#send-n'); };
$('#send-pass').onclick = () => { count('invite_sent', { by: 'same_phone' }); call(); };

// ---- the second player
let next = () => {}; $('#call-go').onclick = () => { wake(); next(); };
const call = () => { who = 2; const v = { ...film, x: film.a, n: SECONDS }; put('#call-t', 'callT', v); put('#call-p', 'callP', v); put('#call-go', 'drawWho', v); next = draw; show('call'); };

// ---- the reveal
let spin = 0;
const replay = (d, x0) => { put('#replay-t', 'thisIsYou', { x: x0 }); const c = $('#paper'), x = c.getContext('2d'), n = P.count(d), t0 = performance.now(), ms = calm ? 1 : 3600; c.setAttribute('aria-label', T('thisIsYou', { x: x0 })); $('#replay-go').hidden = !calm; show('replay'); cancelAnimationFrame(spin); const f = t => { const k = Math.min(1, Math.max(0, t - t0) / ms); redraw(c, x, d, Math.ceil(n * k)); if (k < 1) spin = requestAnimationFrame(f); else $('#replay-go').hidden = false; }; spin = requestAnimationFrame(f); };
$('#replay-go').onclick = () => { wake(); premiere(); };
let art1080 = null, job = 0, guest = false, filmLink = '', filmText = '';
const develop = async () => {
  const me = ++job, w = P.words(film); art1080 = P.paint(film); const c = $('#poster'); c.width = art1080.width; c.height = art1080.height; c.getContext('2d').drawImage(art1080, 0, 0); c.setAttribute('aria-label', `Film poster: ${w.title}, starring ${film.a} and ${film.b}`); $('#film-t').textContent = w.title;
  const btn = $('#film-wa'); btn.setAttribute('aria-disabled', true); btn.removeAttribute('href'); const buttons = v => { for (const b of ['#film-story', '#film-save']) $(b).disabled = v; }; buttons(true); $('#film-copy').disabled = true;
  const blob = await new Promise(r => art1080.toBlob(r, 'image/jpeg', .9)); if (me !== job) return; file = new File([blob], 'hamari-picture.jpg', { type: 'image/jpeg' }); buttons(false);
  await new Promise(r => setTimeout(r, 700)); if (me !== job) return; // a quick run of title changes makes one link
  const l = await LINK.save(film); if (me !== job) return; filmLink = l; filmText = T(guest ? 'guestMsg' : 'filmMsg', { ...film, w: w.title, l }); btn.href = 'https://wa.me/'; btn.dataset.to = wa(filmText); btn.removeAttribute('aria-disabled'); $('#film-copy').disabled = false;
};
let file = null;
const premiere = async () => { await fonts; const A = mine.get().includes('a' + sign(film)) && who === 1; guest = who === 1 && !A && !mine.get().includes(sign(film)); if (guest) put('#film-wa', 'shareFilm'); else put('#film-wa', 'sendTo', { x: A ? film.b : film.a }); $('#own').hidden = !guest; $('#again').hidden = guest; $('#film-wa').classList.toggle('second', guest); const s = $('.screen'); s.classList.remove('open'); put('#film-n'); show('film'); fanfare(film.g); count('film_opened', { as: guest ? 'visitor' : 'player' }); await new Promise(r => setTimeout(r, 60)); develop(); setTimeout(() => { s.classList.add('open'); $('#film-t').focus({ preventScroll: true }); }, calm ? 0 : 1450); };
const keep = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); put('#film-n', 'saved'); };
$('#film-save').onclick = () => { count('poster_saved'); keep(); };
// The poster and the film link go together. Browsers that cannot share a picture open WhatsApp with the link.
$('#film-wa').onclick = async e => { const d = { files: [file], text: filmText }; if (!e.currentTarget.hasAttribute('href')) return e.preventDefault(); count('film_shared'); if (!navigator.canShare?.(d)) return; e.preventDefault(); try { await navigator.share(d); } catch (x) { if (x.name !== 'AbortError') copy(filmLink, '#film-n'); } };
$('#film-copy').onclick = () => copy(filmLink, '#film-n');
// A Story is public, so it gets the link to the game and never the link to this film. Both calls must start inside the tap.
$('#film-story').onclick = async () => {
  count('story_shared');
  const play = location.origin + location.pathname, d = { files: [file] };
  // WhatsApp Status shows this text with a working link. Instagram ignores it, and on iPhones extra text can hide Instagram from the menu.
  if (/Android/.test(navigator.userAgent)) d.text = T('storyMsg', { l: play });
  const can = navigator.canShare?.(d);
  let copied; try { copied = navigator.clipboard.writeText(play).then(() => true, () => false); } catch { copied = false; }
  let saved = !can; if (can) await navigator.share(d).catch(x => { saved = x.name !== 'AbortError'; }); if (saved) keep();
  if (await copied) put('#film-n', saved ? 'storySaved' : 'storyDone'); else { put('#film-n'); $('#film-n').textContent = play; }
};
$('#film-title').onclick = () => { film.t = ((film.t || 0) + 1) % 60; develop(); };

// ---- starting
$('#form').addEventListener('input', () => { $('#form-e').hidden = true; });
const KINDS = { friends: ['comedy', 'action', 'horror', 'family'], couple: ['romance', 'action', 'horror', 'family'], siblings: ['comedy', 'action', 'horror', 'family'], parents: ['comedy', 'action', 'horror', 'family'] };
const picks = (box, name, keys, on) => { $(box).replaceChildren(...keys.map(k => { const l = document.createElement('label'), n = document.createElement('input'), t = document.createElement('span'); n.type = 'radio'; n.name = name; n.value = k; n.checked = k === on; t.dataset.t = k; t.textContent = T(k); l.append(n, t); return l; })); };
const ask = () => { const r = $('#form').r.value, k = r[0].toUpperCase() + r.slice(1); put('#h-l', 'ask' + k); $('#h').placeholder = T('eg' + k); };
picks('#who', 'r', Object.keys(KINDS), 'friends'); picks('#genres', 'g', KINDS.friends, 'comedy');
// Who they are decides the first kind of film, the last question and the jokes.
$('#who').addEventListener('change', () => { const f = $('#form'), g = KINDS[f.r.value]; picks('#genres', 'g', g, g.includes(f.g.value) ? f.g.value : g[0]); f.h.value = ''; ask(); });
$('#begin').onclick = () => { wake(); show('cast'); };
$('#form').addEventListener('submit', e => { e.preventDefault(); wake(); const f = e.target, v = n => f[n].value.trim().replace(/\s+/g, ' '); if (!v('a') || !v('b')) { $('#form-e').hidden = false; (v('a') ? f.b : f.a).focus(); return; } $('#form-e').hidden = true; film = { a: v('a'), b: v('b'), g: f.g.value, r: f.r.value, h: v('h').replace(/[.!]+$/, ''), l: lang, t: Math.floor(Math.random() * 6), d1: [], d2: [] }; who = 1; const w = { ...film, n: SECONDS }; put('#call-t', 'readyT', w); put('#call-p', 'readyP', w); put('#call-go', 'ready'); next = draw; show('call'); });
const sample = async () => { await fonts; const s = P.paint({ a: 'Kabir', b: 'Meera', l: lang, g: 'romance', h: lang === 'hi' ? 'library mein' : 'in a library', t: 0, d1: P.doodle(4), d2: P.doodle(3) }), c = $('#sample'); c.width = 720; c.height = 1280; c.getContext('2d').drawImage(s, 0, 0, 720, 1280); };
const speak = () => {
  document.documentElement.lang = lang === 'hi' ? 'hi-Latn' : 'en'; document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.value === lang));
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T(e.dataset.t); });
  document.querySelectorAll('[id]').forEach(e => { if (e.said) e.textContent = T(...e.said); }); ask();
};
// Choosing a language also changes the poster on screen.
document.querySelectorAll('#lang button').forEach(b => b.onclick = () => { if (b.value === lang) return; lang = b.value; try { localStorage.setItem('lang', lang); } catch {} speak(); if (!$('#start').hidden) sample(); if (!$('#send').hidden) { film.l = lang; send(); } if (!$('#film').hidden) { film.l = lang; develop(); } });
speak();
const open = async () => {
  const h = location.hash.slice(1);
  if (!h) { show('start'); sample(); return; }
  show('wait');
  try { film = await LINK.load(h); } catch (e) { const off = e.message === 'offline'; put('#lost-t', off ? 'offT' : 'goneT'); put('#lost-p', off ? 'offP' : 'goneP'); $('#lost-try').hidden = !off; $('#lost-new').hidden = off; show('lost'); return; }
  const a = mine.get().includes('a' + sign(film));
  if (film.d2.length) { who = 1; if (a) replay(film.d2, film.b); else { const w = { ...film, n: SECONDS }; put('#call-t', 'guestT', w); put('#call-p', 'guestP', w); put('#call-go', 'curtain'); next = premiere; show('call'); } }
  else if (a) { who = 1; send(); } else { count('invite_opened'); call(); }
};
$('#lost-try').onclick = open; addEventListener('hashchange', () => location.reload());
$('#again').onclick = $('#own').onclick = $('#lost-new').onclick = e => { if (location.hash) { e.preventDefault(); location.href = location.pathname; } };
open();
})();
