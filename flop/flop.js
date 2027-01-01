// The words travel inside the link, after the #, so they never reach our server.
(() => {
const MAX = 8, LONG = 70, $ = (q, e = document) => e.querySelector(q), stage = $('#stage'), home = stage.innerHTML, te = new TextEncoder(), td = new TextDecoder();
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), track = n => window.count?.(n, { gift: 'flop' });
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 300) : ms));
const IDEAS = ['Joined a gym. Went twice.', 'Learned a language for nine days.', 'Sent the text. Regretted the text.', 'Bought plants. Held funerals.', 'Said “you too” to the waiter.', 'Had a five-year plan. It lasted five days.', 'Waved back at a stranger who wasn’t waving at me.', 'Almost got the job.', 'Tried to cook. Met the fire brigade.', 'Saved money. Then I didn’t.', 'Muted myself. Talked for ten minutes.', 'Went back to my ex. Went back again.'];
const SAMPLE = { who: 'Sam', f: ['Joined a gym. Went twice.', 'Bought plants. Held funerals.', 'Had a five-year plan. It lasted five days.', 'Said “you too” to the waiter.', 'Almost got the job.'] };
let run = 0, draft = null, turn = Math.floor(Math.random() * IDEAS.length);

let ac, quiet = false;
const note = (f, at = 0, len = .5, vol = .12, type = 'triangle') => { if (quiet) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime + at, g = ac.createGain(), n = ac.createOscillator(); n.type = type; n.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); n.connect(g).connect(ac.destination); n.start(t); n.stop(t + len); } catch {} };
const mute = $('#mute'); mute.onclick = () => { quiet = !quiet; mute.textContent = quiet ? 'Sound off' : 'Sound on'; mute.setAttribute('aria-pressed', quiet); };

const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cut = (v, n) => typeof v === 'string' ? [...v].slice(0, n).join('').trim() : '';
const clean = d => { const f = (Array.isArray(d?.f) ? d.f : []).map(x => cut(x, LONG)).filter(Boolean).slice(0, MAX); if (!f.length) throw Error('gone'); return { who: cut(d.who, 16), f }; };
const link = d => `${location.origin}${location.pathname}#~${b64(te.encode(JSON.stringify(d)))}`;
const title = d => d.who ? `${d.who}’s 2026 flop cake` : 'My 2026 flop cake';

const screen = html => { stage.className = 'over'; stage.innerHTML = html; scrollTo(0, 0); const h = $('h1,h2', stage); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } return q => $(q, stage); };
const mode = (playing, dark) => { document.body.classList.toggle('playing', playing); document.body.classList.toggle('dark', dark); };
const share = async (text, url, told) => {
  if (matchMedia('(pointer:coarse)').matches && navigator.share) try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${text} ${url}`); told('Link copied. Paste it anywhere.'); } catch { told('Copying didn’t work. Save the picture instead.'); }
};
const confetti = () => { const b = document.createElement('div'); b.className = 'bits'; b.innerHTML = [...Array(60)].map((_, i) => `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${['#ff8fb4', '#fff', '#4f6bff', '#1fb89a'][i % 4]};animation-delay:${(Math.random() * 1.2).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.2).toFixed(2)}s"></i>`).join(''); document.body.append(b); setTimeout(() => b.remove(), 4300); };

// A tall picture for stories, drawn on this device.
const picture = async d => {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1920; x.fillStyle = '#ffcf3f'; x.fillRect(0, 0, 1080, 1920); x.fillStyle = '#2a1638'; x.textAlign = 'center';
  await Promise.all([document.fonts.load('400 80px Chango'), document.fonts.load('700 44px Gantari')]).catch(() => {});
  const lines = (t, max) => { const out = []; let l = ''; for (let w of t.split(/\s+/)) { while (x.measureText(w).width > max) { let k = w.length; while (k > 1 && x.measureText(w.slice(0, k)).width > max) k--; if (l) { out.push(l); l = ''; } out.push(w.slice(0, k)); w = w.slice(k); } const n = l ? l + ' ' + w : w; if (x.measureText(n).width > max) { out.push(l); l = w; } else l = n; } if (l) out.push(l); return out; };
  x.font = '400 84px Chango'; let y = 190; for (const l of lines(title(d), 940)) { x.fillText(l, 540, y); y += 98; }
  const svg = flopCake(d.f.length).replace('<defs>', '<style>.glad,.smoke{display:none}</style><defs>').replace('<svg ', '<svg width="820" height="677" '), im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); x.drawImage(im, 130, y - 60, 820, 677); y += 690;
  let size = 56, rows; do { x.font = `700 ${size}px Gantari, sans-serif`; rows = d.f.map(f => lines(f, 900)); size -= 2; } while (size > 26 && rows.flat().length * (size + 2) * 1.25 + rows.length * 16 > 1760 - y);
  size += 2; for (const r of rows) { for (const l of r) { x.fillText(l, 540, y); y += size * 1.25; } y += 16; }
  x.fillStyle = '#2a1638'; x.fillRect(0, 1800, 1080, 120); x.fillStyle = '#ffcf3f'; x.font = '700 46px Gantari, sans-serif'; x.fillText('Make yours: hellopitara.com/flop', 540, 1876);
  return new Promise(r => c.toBlob(r, 'image/png'));
};
const save = async (d, told) => {
  try { const b = await picture(d), f = new File([b], 'my-2026-flop-cake.png', { type: 'image/png' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); told('Picture saved.'); } catch { told('The picture didn’t save. Take a screenshot instead.'); }
};

const play = async (d, how) => {
  const me = ++run, live = () => me === run, n = d.f.length; mode(true, true);
  const q = screen(`<div class="party"><h2>${esc(title(d))}</h2><div class="cake">${flopCake(n)}</div><div class="do"></div></div>`), h = q('h2'), box = q('.cake'), act = q('.do'), all = [...box.querySelectorAll('.candle')], base = box.querySelector('.base');
  const dim = v => { base.style.filter = v === 1 ? '' : `brightness(${v})`; }, say = t => { h.textContent = t; h.className = [...t].length > 34 ? 'long' : ''; void h.offsetWidth; h.classList.add('in'); }; dim(.42); h.setAttribute('aria-live', 'polite');
  act.innerHTML = '<button class="go" type="button"></button><p class="addr">hellopitara.com/flop</p>';
  const b = q('.go');
  for (let i = 0; i < n; i++) {
    b.textContent = i ? 'Light the next one' : 'Light the first candle'; await new Promise(r => { b.onclick = r; box.onclick = r; }); if (!live()) return;
    all[i].classList.add('lit'); dim(.42 + .5 * (i + 1) / n); say(d.f[i]); note([392, 370, 349, 330, 311, 294, 277, 262][i], 0, .5, .1); note([392, 370, 349, 330, 311, 294, 277, 262][i] * .75, .16, .7, .1); await wait(350); if (!live()) return;
  }
  b.textContent = 'That’s all of them'; await new Promise(r => { b.onclick = r; box.onclick = r; }); if (!live()) return; box.onclick = null;
  say('Now blow 2026 out'); act.innerHTML = '<button id="hold" type="button">Hold<br>to blow</button><button class="plain" id="mic" type="button">Blow into the phone instead</button>';
  let stop = () => {}; await new Promise(done => {
    let air = 0, on = false, gone = 0, last = performance.now(), level = null; const o = q('#hold'), set = v => e => { e.preventDefault?.(); on = v; o.classList.toggle('on', v); };
    o.onpointerdown = set(true); o.onpointerup = o.onpointercancel = o.onpointerleave = set(false); o.oncontextmenu = e => e.preventDefault(); o.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') set(true)(e); }; o.onkeyup = set(false); o.onblur = () => set(false)({});
    q('#mic').onclick = async () => { const swap = t => { const m = q('#mic'); if (m) m.outerHTML = `<p>${t}</p>`; return !!m; }; try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), a = new (window.AudioContext || window.webkitAudioContext)(), z = a.createAnalyser(), v = new Float32Array(1024); z.fftSize = 1024; a.createMediaStreamSource(s).connect(z); stop = () => { s.getTracks().forEach(t => t.stop()); a.close(); }; level = () => { z.getFloatTimeDomainData(v); return Math.sqrt(v.reduce((x, y) => x + y * y, 0) / v.length); }; if (!swap('Now blow.')) stop(); } catch { swap('No microphone. Hold the button instead.'); } };
    const tick = now => { if (!live()) return done(); const dt = Math.min(.1, (now - last) / 1000); last = now; if (on || level?.() > .11) air += dt; while (gone < n && air > (gone + 1) * 1.6 / n) { const c = all[gone++]; c.classList.remove('lit'); c.classList.add('out'); note(180, 0, .25, .05, 'sine'); dim(.9 - .5 * gone / n); } gone < n ? requestAnimationFrame(tick) : done(); }; requestAnimationFrame(tick);
  }); stop(); if (!live()) return; act.innerHTML = ''; h.textContent = ''; await wait(800); if (!live()) return;
  mode(true, false); dim(1); box.classList.add('happy'); say('Bye, 2026'); confetti(); [523, 659, 784, 1047].forEach((f, i) => note(f, i * .09, .9, .1)); track(how === 'gift' ? 'made_gift_finished' : how === 'sample' ? 'made_gift_sample_done' : 'made_gift');
  const mine = how === 'own', url = mine ? link(d) : '';
  act.innerHTML = `${mine ? '<button class="go" data-do="send" type="button">Share my cake</button>' : '<button class="go" data-do="make" type="button">Make my own flop cake</button>'}<div class="pair">${mine ? '<button class="plain" data-do="pic" type="button">Save picture</button>' : ''}<button class="plain" data-do="again" type="button">Play again</button>${mine ? '<button class="plain" data-do="edit" type="button">Change flops</button><a class="plain" href="../">More free gifts</a>' : '<a class="plain" href="../">More free gifts</a>'}</div><p class="say" role="status"></p><p class="addr">hellopitara.com/flop</p>`;
  const told = t => { const s = q('.do .say'); if (s) s.textContent = t; };
  act.querySelectorAll('[data-do]').forEach(x => x.onclick = () => { const a = x.dataset.do; if (a === 'send') { track('made_gift_sent'); share('My 2026 flop cake 🎂 Light the candles, then make yours:', url, told); } else if (a === 'pic') save(d, told); else if (a === 'again') play(d, how); else { if (location.hash) history.pushState(null, '', location.pathname); make(a === 'edit' ? d : null); } });
};

const make = (d, warn = '') => {
  ++run; mode(false, false); stage.className = ''; stage.innerHTML = home; scrollTo(0, 0); const form = $('#form'), rows = $('#rows'), more = $('#more'), say = t => { $('.say', form).textContent = t; }; if (warn) $('#warn').textContent = warn;
  const inputs = () => [...rows.querySelectorAll('input')], draw = () => { $('#scene').innerHTML = flopCake(inputs().length); $('#scene').querySelectorAll('.candle').forEach((c, i) => c.classList.toggle('lit', !!inputs()[i].value.trim())); };
  const number = () => { inputs().forEach((e, i) => e.setAttribute('aria-label', `Flop ${i + 1}`)); rows.querySelectorAll('button').forEach((b, i) => { b.hidden = inputs().length === 1; b.setAttribute('aria-label', `Remove flop ${i + 1}`); }); more.hidden = inputs().length >= MAX; draw(); };
  const add = (v = '') => { const r = document.createElement('div'); r.className = 'row'; r.innerHTML = `<input maxlength="${LONG}" autocomplete="off" enterkeyhint="next"><button type="button">×</button>`; const e = $('input', r); e.value = v; e.oninput = () => { e.removeAttribute('aria-invalid'); draw(); }; e.onkeydown = k => { if (k.key !== 'Enter' || k.isComposing) return; const l = inputs(), i = l.indexOf(e); if (!e.value.trim()) return; if (l[i + 1]) { k.preventDefault(); l[i + 1].focus(); } }; $('button', r).onclick = () => { r.remove(); number(); more.hidden || more.focus(); }; rows.append(r); number(); return e; };
  if (d) form.who.value = d.who; (d ? d.f : ['', '', '']).forEach(v => add(v)); inputs()[0].placeholder = 'Joined a gym. Went twice.';
  more.onclick = () => add().focus(); $('#idea').onclick = () => { const used = inputs().map(e => e.value); let e = inputs().find(e => !e.value.trim()); if (!e) { if (inputs().length >= MAX) return say('That’s eight. Even 2026 wasn’t that bad.'); e = add(); } let k = 0; while (used.includes(IDEAS[turn % IDEAS.length]) && k++ < IDEAS.length) turn++; e.value = IDEAS[turn++ % IDEAS.length]; e.removeAttribute('aria-invalid'); say(''); draw(); };
  $('#sample').onclick = () => { track('made_gift_sample'); play(SAMPLE, 'sample'); };
  form.onsubmit = e => { e.preventDefault(); try { draft = clean({ who: form.who.value, f: inputs().map(x => x.value) }); } catch { const x = inputs()[0]; x.setAttribute('aria-invalid', 'true'); say('Write at least one flop.'); x.focus(); return; } play(draft, 'own'); };
};
const open = () => {
  const s = location.hash.slice(1); if (s[0] !== '~') return make();
  let d; try { d = clean(JSON.parse(td.decode(un64(s.slice(1))))); } catch { return make(null, 'That link looks cut off. Ask for it again, or make your own here.'); }
  ++run; track('made_gift_opened'); mode(true, false); const q = screen(`<div class="panel first"><div id="scene">${flopCake(d.f.length)}</div><h2>${esc(d.who || 'Someone')} made a 2026 flop cake</h2><p>${d.f.length > 1 ? `${d.f.length} candles. Each one is something that went wrong.` : 'One candle. One thing that went wrong.'}</p><button class="go" type="button">Light the candles</button></div>`); q('.go').onclick = () => play(d, 'gift');
};
addEventListener('hashchange', open); addEventListener('popstate', () => { if (!location.hash) make(); }); open();
})();
