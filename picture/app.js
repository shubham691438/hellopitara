(() => {
const $ = s => document.querySelector(s), P = window.POSTER, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SECONDS = 60, MAXP = 1400, MAXS = 250;
let film = {}, who = 1; // who === 1: a draws b. who === 2: b draws a.
const show = id => { document.querySelectorAll('main > section, #wait').forEach(s => s.hidden = s.id !== id); scrollTo(0, 0); $(`#${id} h2`)?.focus({ preventScroll: true }); };
const fonts = Promise.race([Promise.all(['80px Shrikhand', '800 80px Mukta', '600 40px Mukta'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
const mine = { get: () => { try { return JSON.parse(localStorage.getItem('picture') || '[]'); } catch { return []; } }, add: v => { try { localStorage.setItem('picture', JSON.stringify([...mine.get(), v].slice(-30))); } catch {} } };
const sign = d => { let h = 7; for (const s of d.d1) for (const [x, y] of s.p) h = (h * 31 + x * 211 + y) % 2147483647; return h; };

// ---- sound, made in the browser
let ac; const wake = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} };
const note = (f, at, len, vol, type = 'sawtooth') => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = 2200; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(l).connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
const drum = (at, vol, f = 120) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(42, t + .16); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .25); };
const fanfare = g => { if (!ac) return; for (let i = 0; i < 26; i++) drum(i * .055, .08 + i * .012, 150); const base = { romance: [262, 330, 392, 523], action: [196, 233, 294, 392], horror: [156, 185, 220, 311], family: [294, 370, 440, 587] }[g]; drum(1.5, .8, 90); base.forEach((f, i) => { note(f, 1.5, .5, .09); note(f, 1.95, 2.2, .09); note(f * 2, 1.95 + i * .09, 1.6, .05, 'triangle'); }); drum(1.95, .8, 80); };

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
const draw = () => { art = []; live = null; left = SECONDS; stop(); clock(); $('#draw-e').hidden = true; $('#draw-t').textContent = `Draw ${other()}`; pad.setAttribute('aria-label', `Paper for drawing ${other()}`); redraw(pad, pen, art); show('draw'); };
const finish = timeUp => {
  if (P.count(art) < 12) { $('#draw-e').textContent = timeUp ? `Time’s up, but ${other()} has no face yet. Have another minute.` : `Draw a little more of ${other()} first.`; $('#draw-e').hidden = false; if (timeUp) { left = SECONDS; clock(); } return; }
  stop(); if (who === 1) { film.d1 = art; send(); } else { film.d2 = art; mine.add(sign(film)); replay(film.d1, `This is you, according to ${film.a}`); }
};
$('#done').onclick = () => { wake(); live = null; finish(false); };

// ---- sending the first drawing
const wa = t => `https://wa.me/?text=${encodeURIComponent(t)}`;
const copy = async (t, out) => { try { await navigator.clipboard.writeText(t); out.textContent = 'Link copied.'; } catch { out.textContent = t; } };
let link = '';
const send = async () => {
  $('#send-t').textContent = `Now ${film.b} has to draw you`; $('#send-p').textContent = `${film.b} sees your drawing only after drawing you back. Then the poster opens.`; $('#send-pass').textContent = `${film.b} is here, pass the phone`; $('#send-n').textContent = 'Making your link...';
  $('#send-wa').setAttribute('aria-disabled', true); $('#send-wa').removeAttribute('href'); $('#send-copy').disabled = true; show('send'); mine.add(sign(film)); mine.add('a' + sign(film));
  link = await LINK.save(film); $('#send-wa').href = wa(`${film.b}, I drew you. Draw me back to see it: ${link}`); $('#send-wa').removeAttribute('aria-disabled'); $('#send-copy').disabled = false; $('#send-n').textContent = '';
};
$('#send-copy').onclick = () => copy(link, $('#send-n'));
$('#send-pass').onclick = () => call();

// ---- the second player
let next = () => {}; $('#call-go').onclick = () => { wake(); next(); };
const call = () => { who = 2; $('#call-t').textContent = `${film.b}, ${film.a} drew you`; $('#call-p').textContent = `Draw ${film.a} back to see it. You get ${SECONDS} seconds, and nobody expects talent.`; $('#call-go').textContent = `Draw ${film.a}`; next = draw; show('call'); };

// ---- the reveal
let spin = 0;
const replay = (d, title) => { $('#replay-t').textContent = title; const c = $('#paper'), x = c.getContext('2d'), n = P.count(d), t0 = performance.now(), T = calm ? 1 : 3600; c.setAttribute('aria-label', title); $('#replay-go').hidden = !calm; show('replay'); cancelAnimationFrame(spin); const f = t => { const k = Math.min(1, Math.max(0, t - t0) / T); redraw(c, x, d, Math.ceil(n * k)); if (k < 1) spin = requestAnimationFrame(f); else $('#replay-go').hidden = false; }; spin = requestAnimationFrame(f); };
$('#replay-go').onclick = () => { wake(); premiere(); };
let art1080 = null, job = 0;
const develop = async () => {
  const me = ++job, w = P.words(film); art1080 = P.paint(film); const c = $('#poster'); c.width = art1080.width; c.height = art1080.height; c.getContext('2d').drawImage(art1080, 0, 0); c.setAttribute('aria-label', `Film poster: ${w.title}, starring ${film.a} and ${film.b}`); $('#film-t').textContent = w.title;
  const btn = $('#film-wa'); btn.setAttribute('aria-disabled', true); btn.removeAttribute('href'); $('#film-share').disabled = $('#film-save').disabled = true;
  const blob = await new Promise(r => art1080.toBlob(r, 'image/jpeg', .9)); if (me !== job) return; file = new File([blob], 'hamari-picture.jpg', { type: 'image/jpeg' }); $('#film-share').disabled = $('#film-save').disabled = false;
  await new Promise(r => setTimeout(r, 700)); if (me !== job) return; // a quick run of title changes makes one link
  const l = await LINK.save(film); if (me !== job) return; btn.href = wa(`Our film is out: ${w.title}. See it here: ${l}`); btn.removeAttribute('aria-disabled');
};
let file = null;
const premiere = async () => { await fonts; const A = mine.get().includes('a' + sign(film)) && who === 1; $('#film-wa').textContent = `Send the link to ${A ? film.b : film.a}`; const s = $('.screen'); s.classList.remove('open'); $('#film-n').textContent = ''; show('film'); fanfare(film.g); await new Promise(r => setTimeout(r, 60)); develop(); setTimeout(() => { s.classList.add('open'); $('#film-t').focus({ preventScroll: true }); }, calm ? 0 : 1450); };
const keep = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('#film-n').textContent = 'Poster saved to your downloads.'; };
$('#film-save').onclick = keep;
$('#film-share').onclick = async () => { if (!navigator.canShare?.({ files: [file] })) return keep(); try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== 'AbortError') keep(); } };
$('#film-title').onclick = () => { film.t = ((film.t || 0) + 1) % 60; develop(); };

// ---- starting
$('#form').addEventListener('input', () => { $('#form-e').hidden = true; });
Object.entries(WORDS).filter(([, v]) => v.label).forEach(([k, v], i) => { const l = document.createElement('label'), n = document.createElement('input'), s = document.createElement('span'); n.type = 'radio'; n.name = 'g'; n.value = k; n.checked = !i; s.textContent = v.label; l.append(n, s); $('#genres').append(l); });
$('#begin').onclick = () => { wake(); show('cast'); };
$('#form').addEventListener('submit', e => { e.preventDefault(); wake(); const f = e.target, v = n => f[n].value.trim().replace(/\s+/g, ' '); if (!v('a') || !v('b')) { $('#form-e').hidden = false; (v('a') ? f.b : f.a).focus(); return; } $('#form-e').hidden = true; film = { a: v('a'), b: v('b'), g: f.g.value, h: v('h').replace(/[.!]+$/, ''), t: Math.floor(Math.random() * 6), d1: [], d2: [] }; who = 1; $('#call-t').textContent = `You have ${SECONDS} seconds to draw ${film.b}`; $('#call-p').textContent = `The clock starts when your finger touches the paper. ${film.b} won’t see it until they draw you.`; $('#call-go').textContent = 'I’m ready'; next = draw; show('call'); });
const open = async () => {
  const h = location.hash.slice(1);
  if (!h) { show('start'); await fonts; const s = P.paint({ a: 'Kabir', b: 'Meera', g: 'romance', h: 'in a library', t: 0, d1: P.doodle(4), d2: P.doodle(3) }), c = $('#sample'); c.width = 720; c.height = 1280; c.getContext('2d').drawImage(s, 0, 0, 720, 1280); return; }
  show('wait');
  try { film = await LINK.load(h); } catch (e) { const off = e.message === 'offline'; $('#lost-t').textContent = off ? 'The drawing didn’t load' : 'This link doesn’t open a drawing'; $('#lost-p').textContent = off ? 'Check your internet and try again.' : 'Part of the link may be missing. Ask for it again, or start your own.'; $('#lost-try').hidden = !off; $('#lost-new').hidden = off; show('lost'); return; }
  const a = mine.get().includes('a' + sign(film));
  if (film.d2.length) { who = 1; if (a) replay(film.d2, `This is you, according to ${film.b}`); else { $('#call-t').textContent = `${film.a} and ${film.b} made a film`; $('#call-p').textContent = 'They drew each other in 60 seconds. This is the poster.'; $('#call-go').textContent = 'Open the curtain'; next = premiere; show('call'); } }
  else if (a) { who = 1; send(); } else call();
};
$('#lost-try').onclick = open; addEventListener('hashchange', () => location.reload());
$('#again').onclick = $('#lost-new').onclick = e => { if (location.hash) { e.preventDefault(); location.href = location.pathname; } };
open();
})();
