(() => {
const G = window.GIFT, HB = window.HABITS, A = window.ART, H = window.HAND, $ = s => document.querySelector(s), app = $('#app'), ui = $('#ui'), foe = $('#foe'), cam = $('#cam'), video = $('#cam video'), pad = $('#cam canvas');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms)), track = (n, v) => window.count?.(n, v);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAMES = { palm: ['Palm', 'Open your hand wide.'], fox: ['Fox', 'First and little finger up. Pinch the rest.'], blade: ['Blade', 'Two fingers up, the rest closed.'], stone: ['Stone', 'Make a fist.'] };
const SEALS = ['palm', 'fox', 'blade'];
const PLAY = location.origin + location.pathname;
let me = null, gift = false, clock = 0, taps = false, shot = null, run = 0;
$('#scene').innerHTML = A.scene; foe.innerHTML = A.boss;

/* A dare link carries a name, a village and a time after the #, so none of it reaches the server. Anyone can edit a link, so it is checked here. */
const secs = n => `${n.toFixed(1)} seconds`;
const dare = (() => { try { const [n, h, t, tap] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); return typeof n === 'string' && n.trim() && Object.hasOwn(HB, h) && t > 0 && t < 1000 ? { name: n.trim().slice(0, 14), village: HB[h].village, time: +t, tap: !!tap } : null; } catch { return null; } })();
const dareLink = () => PLAY + '#' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([me.name, me.habit, me.time, me.tap ? 1 : 0])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
if (dare) track('ninja_dare_opened');

/* sound, made in the browser */
let ac, out; const snd = () => { try { if (!ac) { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); } ac.resume(); } catch {} };
const env = (n, at, v, d) => { const g = ac.createGain(), t = ac.currentTime + at; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0008, t + d); n.connect(g).connect(out); n.start(t); n.stop(t + d + .02); };
const drum = (at = 0, v = .8, f = 110) => { if (!ac) return; const o = ac.createOscillator(), t = ac.currentTime + at; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(40, t + .2); env(o, at, v, .42); };
const air = (at, d, v, a, b) => { if (!ac) return; const n = ac.createBufferSource(), z = ac.createBuffer(1, Math.ceil(d * ac.sampleRate), ac.sampleRate), c = z.getChannelData(0), f = ac.createBiquadFilter(), t = ac.currentTime + at; for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; n.buffer = z; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + d); n.connect(f); const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.linearRampToValueAtTime(0, t + d); f.connect(g).connect(out); n.start(t); };
// a plucked string
const pluck = (f, at = 0, v = .35) => { if (!ac) return; const r = ac.sampleRate, L = Math.round(r / f), z = ac.createBuffer(1, r * 1.3, r), c = z.getChannelData(0); for (let i = 0; i < L; i++) c[i] = Math.random() * 2 - 1; for (let i = L; i < c.length; i++) c[i] = (c[i - L] + c[i - L + 1]) * .497; const n = ac.createBufferSource(); n.buffer = z; env(n, at, v, 1.25); };
const S = [220, 233, 294, 330, 349, 440, 466, 587], tune = (a, gap = .11, v) => a.forEach((k, i) => k == null || pluck(S[k], i * gap, v));
const bell = (at, d = .5, v = .05) => { if (!ac) return; for (const f of [1960, 2480]) { const o = ac.createOscillator(); o.type = 'square'; o.frequency.value = f; env(o, at, v, d); } };
let beat = 0; const music = on => { clearInterval(beat); if (!on || !ac) return; let i = 0; const m = [0, null, 3, 4, null, 5, 4, 3, 0, null, 1, 3, null, 2, 1, 0]; beat = setInterval(() => { if (document.hidden) return; if (i % 4 === 0) drum(0, .55); if (i % 8 === 6) drum(0, .35, 170); const k = m[i % 16]; if (k != null) pluck(S[k], 0, .2); i++; }, 185); };

/* sparks, leaves and speed lines */
const fx = $('#fx'), x = fx.getContext('2d'); let bits = [], lines = 0, white = 0, W = 0, Ht = 0;
const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = app.clientWidth; Ht = app.clientHeight; fx.width = W * d; fx.height = Ht * d; x.setTransform(d, 0, 0, d, 0, 0); }; size(); addEventListener('resize', size);
const burst = (px, py, n, cols, v = 9) => { for (let i = 0; i < (calm ? n / 5 : n); i++) { const a = Math.random() * 6.3, s = (Math.random() * .8 + .2) * v; bits.push({ x: px, y: py, a: Math.cos(a) * s, b: Math.sin(a) * s - 2, r: 3 + Math.random() * 8, t: 1, c: cols[i % cols.length], g: .22, q: Math.random() * 6 }); } };
const leaf = () => { if (!calm && !app.classList.contains('done')) bits.push({ x: W + 10, y: Math.random() * Ht * .7, a: -2 - Math.random() * 2, b: .6 + Math.random(), r: 7, t: 3, c: app.classList.contains('fight') ? '#ff9a3d' : '#0f6657', g: 0, q: 0, leaf: 1 }); };
setInterval(() => { if (!document.hidden && Math.random() < .6) leaf(); }, 600);
let was = 0; const paint = t => {
  requestAnimationFrame(paint); const k = Math.min(3, (t - was) / 16.7) || 1; was = t; if (!bits.length && !lines && !white) { if (paint.on) { x.clearRect(0, 0, W, Ht); paint.on = 0; } return; } paint.on = 1; x.clearRect(0, 0, W, Ht);
  if (lines > 0) { x.fillStyle = '#fff3d6'; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283 + Math.random() * .1, r = Math.min(W, Ht) * (.42 + Math.random() * .3), w = .008 + Math.random() * .02, R = Ht; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * r, Ht * .42 + Math.sin(a) * r); x.lineTo(W / 2 + Math.cos(a - w) * R, Ht * .42 + Math.sin(a - w) * R); x.lineTo(W / 2 + Math.cos(a + w) * R, Ht * .42 + Math.sin(a + w) * R); x.fill(); } lines -= k; }
  if (white > 0) { x.globalAlpha = Math.min(1, white / 8); x.fillStyle = '#fff3d6'; x.fillRect(0, 0, W, Ht); x.globalAlpha = 1; white -= k; }
  bits = bits.filter(b => { b.x += b.a * k; b.y += b.b * k; b.b += b.g * k; b.q += .12 * k; b.t -= .018 * k; if (b.t <= 0 || b.x < -20) return false; x.save(); x.translate(b.x, b.y); x.rotate(b.q); x.globalAlpha = Math.min(1, b.t * 2); x.fillStyle = b.c; if (b.leaf) { x.beginPath(); x.ellipse(0, 0, b.r, b.r * .42, 0, 0, 7); x.fill(); } else x.fillRect(-b.r / 2, -b.r / 2, b.r, b.r * .6); x.restore(); return true; });
}; requestAnimationFrame(paint);
const again = (e, c, ms) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), ms); };
const shout = async (t, ms = 900) => { $('#shout').innerHTML = `<b>${esc(t)}</b>`; if (!calm) lines = ms / 17; await wait(ms); $('#shout').textContent = ''; };
const show = (h, cls = '') => { app.className = cls + (taps ? ' taps' : ''); ui.innerHTML = h; ui.scrollTop = 0; ui.focus({ preventScroll: true }); place(); return ui; };
// The camera sits in the empty space between the scroll and the sign, or beside the sign in the fight.
const place = () => {
  if (cam.hidden) return; const o = ui.getBoundingClientRect(), room = ui.querySelector('.room'), a = ui.querySelector('.ask'); let r;
  if (room) { const q = room.getBoundingClientRect(), s = Math.min(q.width, q.height); r = [q.left - o.left + q.width / 2, q.top - o.top + (q.height - s) / 2, s, s]; }
  else if (a) { const q = a.getBoundingClientRect(); r = [16, q.top - o.top, 128, q.height]; }
  cam.style.visibility = r ? '' : 'hidden'; if (r) ['left', 'top', 'width', 'height'].forEach((k, i) => cam.style[k] = r[i] + 'px');
};
new ResizeObserver(place).observe(app);
const on = (s, f) => { const e = ui.querySelector(s); if (e) e.onclick = () => { snd(); f(e); }; return e; };

/* reading signs: `want` is the sign asked for. Holding it fills the ring. */
let want = null, got = null, held = 0, lost = 0, tell = () => {};
const px = pad.getContext('2d'), ring = $('#ring rect'), fill = v => { ring.style.strokeDasharray = `${v * 100} 100`; };
const HOLD = 420, see = (s, p, gap) => {
  if (pad.width !== video.videoWidth) { pad.width = video.videoWidth; pad.height = video.videoHeight; }
  px.clearRect(0, 0, pad.width, pad.height); const ok = want && s === want;
  if (p) { const u = pad.width / 640; px.lineCap = px.lineJoin = 'round'; for (const [w, c] of [[15, '#17120f'], [8, ok ? '#ffe08a' : '#ff6b1c']]) { px.lineWidth = w * u; px.strokeStyle = c; for (const l of H.LINKS) { px.beginPath(); l.forEach((i, k) => px[k ? 'lineTo' : 'moveTo'](p[i].x * pad.width, p[i].y * pad.height)); px.stroke(); } } }
  if (!want) return; held = Math.max(0, Math.min(HOLD, held + (ok ? gap : -gap * 1.5))); fill(held / HOLD); lost = p ? 0 : lost + gap;
  tell(ok ? 'Hold it.' : !p ? (lost > 1800 ? 'Show your whole hand to the camera.' : '') : s ? `That’s ${NAMES[s][0]}.` : '');
  if (held >= HOLD) { const f = got; want = null; held = 0; f?.(true); }
};
// true when the sign is made, false when time runs out
const ask = (s, ms) => new Promise(done => {
  const hint = ui.querySelector('.hint'); let t = 0; want = s; held = 0; lost = 0; fill(0); tell = v => { if (hint && hint.textContent !== v) hint.textContent = v; };
  got = v => { clearTimeout(t); want = null; got = null; fill(0); done(v); }; if (ms) t = setTimeout(() => got?.(false), ms);
});
const picks = () => taps ? `<div class="picks">${['stone', 'blade', 'palm', 'fox'].map(s => `<button type="button" data-s="${s}">${A.sign(s)}${NAMES[s][0]}</button>`).join('')}</div>` : '';
ui.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; snd(); if (b.dataset.s === want) got?.(true); else if (want) { again(b, 'no', 350); drum(0, .25, 70); tell(`That’s ${NAMES[b.dataset.s][0]}.`); } });
const caught = (big = 1) => { navigator.vibrate?.(60); drum(0, .9); drum(.09, .7, 160); air(0, .5, .35, 400, 3200); tune([3, 5, 7], .07, .3); white = calm ? 0 : 7; burst(W / 2, Ht * .42, 34 * big, ['#ffe08a', '#ff6b1c', '#c8261d', '#fff3d6']); };
const snap = () => { if (!video.videoWidth) return; const s = Math.min(video.videoWidth, video.videoHeight), c = document.createElement('canvas'); c.width = c.height = 720; const k = c.getContext('2d'); k.translate(720, 0); k.scale(-1, 1); k.drawImage(video, (video.videoWidth - s) / 2, (video.videoHeight - s) / 2, s, s, 0, 0, 720, 720); shot = A.print(c); };

/* ---- the story */
const shut = n => `<div class="shut" role="img" aria-label="A scroll with ${3 - n} of 3 seals left"><i></i><div class="ties">${SEALS.map((s, i) => `<b class="${i < n ? (i === n - 1 ? 'cut' : 'off') : ''}"${i < n - 1 ? ' style="visibility:hidden"' : ''}>${A.sign(s)}</b>`).join('')}</div></div>`;
const start = () => {
  H.stop(); cam.hidden = foe.hidden = true; music(0); shot = null; run++;
  if (dare) { show(`<div class="scroll"><div class="paper"><h1>${esc(dare.name)} dares you</h1><p>${esc(dare.name)} of the ${esc(dare.village)} beat the Monday Alarm in <b>${secs(dare.time)}</b>, ${dare.tap ? 'by tapping the signs' : 'with real hand signs'}. Get your own ninja name, then beat that time.</p><button class="go" id="mine">Take the dare</button><p>It’s free and takes about two minutes.</p></div></div>`); return on('#mine', form); }
  show(`<div class="scroll"><div class="paper"><h1>The Secret Scroll</h1><p>It opens only with hand signs. Real ones, made with your own hand.</p><button class="go" id="mine">Find my ninja name</button><button class="go two" id="his">Open ${esc(G.to)}’s gift</button><p>The first is free. The second is a sample of a custom gift, made by ${esc(G.from)} for a birthday.</p></div></div>`);
  on('#mine', form); on('#his', () => { gift = true; me = { name: G.to, ...G.ninja }; ready(); });
};
const form = () => {
  gift = false; show(`<form class="scroll" novalidate><div class="paper"><h2>Who is asking?</h2><label>Your name<input type="text" id="who" maxlength="14" autocomplete="given-name"></label><fieldset><legend>What are you best at?</legend>${Object.entries(HB).map(([k, v], i) => `<label><input type="radio" name="h" value="${k}"${i ? '' : ' checked'}><span>${v.say}</span></label>`).join('')}</fieldset><p class="err" role="alert" hidden>Write your name first.</p><button class="go">Bring me the scroll</button></div></form>`);
  ui.querySelector('form').onsubmit = e => { e.preventDefault(); snd(); const n = $('#who').value.trim().replace(/\s+/g, ' '); if (!n) { ui.querySelector('.err').hidden = false; $('#who').focus(); return; } const h = HB[e.target.h.value]; let q = 7; for (const c of n.toLowerCase()) q = (q * 31 + c.codePointAt(0)) % 9973; me = { name: n, habit: e.target.h.value, village: h.village, weak: h.weak, move: h.moves[q % 3] }; ready(); };
};
const ready = () => {
  taps = false; show(`${shut(0)}<div class="scroll"><div class="paper"><h2>${gift ? `Only ${esc(G.to)} can open this` : 'Three seals. Three signs.'}</h2><p>Hold the phone in one hand and make the signs with the other. The camera picture stays on this phone.</p><button class="go" id="cam-on">Use my hand</button><button class="plain" id="tap">No camera? Tap the signs</button></div></div>`);
  on('#cam-on', b => open(b)); on('#tap', () => { taps = true; signs(); });
};
const open = async b => {
  const me0 = run; b.disabled = true; b.textContent = 'Asking for the camera...'; track('ninja_start', { by: 'camera' });
  try { if (!navigator.mediaDevices?.getUserMedia) throw new Error('none'); await H.camera(video); b.textContent = 'Waking the scroll...'; await H.load(k => { if (b.isConnected) b.textContent = `Waking the scroll, ${Math.round(k * 100)}%`; }); if (run !== me0 || taps) return H.stop(); H.watch(see); signs(); }
  catch (e) { H.stop(); if (run !== me0 || taps) return; const no = e.name === 'NotAllowedError'; ui.querySelector('.paper').innerHTML = `<h2>${no ? 'The camera is off' : 'The camera didn’t start'}</h2><p>${no ? 'Allow the camera in your browser and try again, or open the scroll by tapping.' : 'If you opened this inside another app, try it in Chrome or Safari. You can also open the scroll by tapping.'}</p><button class="go" id="tap2">Tap the signs</button><button class="plain" id="re">Try the camera again</button>`; on('#tap2', () => { taps = true; signs(); }); on('#re', () => ready()); }
};
const toTaps = () => { taps = true; H.stop(); cam.hidden = true; got?.('tap'); };
const signs = async () => {
  const me0 = run; cam.hidden = taps;
  for (let i = 0; i < 3; i++) {
    const s = SEALS[i]; show(`${shut(i)}${taps ? '<div class="room"></div>' : '<div class="room"></div>'}<div class="ask">${A.sign(s)}<h2>${NAMES[s][0]}</h2><p>${NAMES[s][1]}</p><p class="hint" role="status">${taps ? 'Tap this sign below.' : ''}</p></div>${picks()}${taps ? '' : '<button class="plain below" id="tap">Tap instead</button>'}`, 'signs');
    on('#tap', toTaps);
    const r = await ask(s); if (run !== me0) return; if (r === 'tap') { i--; continue; }
    if (i === 2 && !taps) snap(); caught(); ui.querySelector('.shut').outerHTML = shut(i + 1); await wait(calm ? 300 : 750); if (run !== me0) return;
  }
  reveal();
};
const reveal = () => {
  cam.hidden = true; drum(0, 1, 80); drum(.4, 1, 80); tune([0, 2, 3, 5, 7, 5, 7], .13); white = calm ? 0 : 14; track('ninja_named', { gift });
  show(`<div class="scroll open"><div class="paper"><p class="fact">The scroll has chosen</p><h1>${esc(me.name)} of the ${esc(me.village)}</h1><p class="fact">Special move<b>${esc(me.move)}</b></p><p class="fact">Weakness<b>${esc(me.weak)}</b></p><p>Something is ringing outside.</p><button class="go" id="f">Go and look</button></div></div>`); on('#f', fight);
};
const ATTACK = { palm: 'Snooze Wind', fox: 'Fox Fire', blade: 'Cut The Wire' };
const fight = async () => {
  const me0 = run, B = G.boss, dead = () => run !== me0, name = esc(B.name); let life = 4, miss = 0; clock = 0;
  const timed = async (s, ms) => { const t = performance.now(), r = await ask(s, ms); clock += performance.now() - t; return r; };
  const screen = (say, s, extra = '', timed = 0) => { show(`<div class="bar"><span class="big">${name}</span><div class="life" role="img" aria-label="${life} of 4 left">${[0, 1, 2, 3].map(i => `<i class="${i < life ? '' : 'off'}"></i>`).join('')}</div>${say ? `<p class="say">${esc(say)}</p>` : ''}</div>${s ? `<div class="ask">${A.sign(s)}<h2>${extra || NAMES[s][0]}</h2><p>${extra ? NAMES[s][0] + '. ' : ''}${NAMES[s][1]}</p><p class="hint" role="status"></p>${timed ? '<div class="time"><i></i></div>' : ''}</div>${picks()}${taps ? '' : '<button class="plain below" id="tap">Tap instead</button>'}` : ''}`, 'fight'); on('#tap', toTaps); };
  screen('', null); foe.hidden = false; foe.className = 'in'; cam.hidden = taps; air(0, .6, .4, 2000, 200); drum(.5, 1, 70); again(app, 'shake', 400); for (let i = 0; i < 14; i++) bell(.6 + i * .07, .12); await wait(700); if (dead()) return;
  screen(gift ? B.hello : `Wake up, ${me.name}. You have a 9 am.`, null); await wait(2300); if (dead()) return; music(1);
  const order = ['fox', 'palm', 'blade'];
  for (let i = 0; i < 3; i++) {
    const s = order[i], ms = (taps ? 4500 : 8000) + miss * 3000; screen(i || miss ? B.taunts[(i + miss) % 3] : B.taunts[0], s, ATTACK[s], ms); const bar = ui.querySelector('.time i'); bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: ms, fill: 'forwards' });
    const ok = await timed(s, ms); if (dead()) return; if (ok === 'tap') { i--; continue; }
    if (!ok) { miss++; again(app, 'shake', 400); for (let j = 0; j < 8; j++) bell(j * .06, .1, .07); drum(0, 1, 60); burst(W / 2, Ht * .8, 16, ['#c8261d']); screen(B.hits[miss % 2], null); await wait(1500); if (dead()) return; i--; continue; }
    life--; miss = 0; screen('', null); caught(1.6); foe.className = ''; again(foe, 'hit', 500); await shout(ATTACK[s] + '!', 950); if (dead()) return;
  }
  screen('Is that all?', null); await wait(1100); if (dead()) return; shout('Special move', 800); drum(0, 1, 70); await wait(850); if (dead()) return;
  for (let i = 0; i < 3; i++) { screen('', SEALS[i], `${i + 1} of 3`); const r = await timed(SEALS[i]); if (dead()) return; if (r === 'tap') { i--; continue; } navigator.vibrate?.(30); drum(0, .7, 120 + i * 40); pluck(S[3 + i * 2], 0, .4); burst(W / 2, Ht * .42, 14, ['#ffe08a']); if (i === 2 && !taps) snap(); }
  life = 0; me.time = Math.max(.1, Math.round(clock / 100) / 10); me.tap = taps; music(0); H.stop(); cam.hidden = true; screen('', null); air(0, 1, .6, 200, 4000); drum(0, 1, 60); await shout(me.move + '!', calm ? 900 : 1700); if (dead()) return;
  foe.className = 'gone'; white = calm ? 0 : 20; again(app, 'shake', 400); drum(0, 1.2, 60); drum(.12, 1, 50); burst(W / 2, Ht * .4, 90, ['#ff6b1c', '#c8261d', '#fff3d6', '#ffe08a'], 15); for (let i = 0; i < 10; i++) bell(.2 + i * .1, .1, .05 - i * .004); track('ninja_won', { gift, by: taps ? 'taps' : 'camera' }); await wait(1200); if (dead()) return; foe.hidden = true; screen(B.bye, null); tune([7, 5, 4, 3, 1, 0], .14); await wait(1700); if (dead()) return; gift ? last() : card();
};
const last = async () => {
  const L = G.last, me0 = run; for (const [i, [src, t, m]] of L.photos.entries()) { show(`<div class="scroll open"><div class="paper"><h2>${i ? 'And this one' : esc(L.title)}</h2><figure>${A.photos[src] || `<img src="${esc(src)}" alt="${esc(t)}">`}<figcaption><b>${esc(t)}</b>${esc(m)}</figcaption></figure><button class="go" id="n">Unroll more</button></div></div>`); air(0, .5, .2, 900, 300); tune([0, 3, 5], .16, .25); await new Promise(r => on('#n', r)); if (run !== me0) return; }
  show(`<div class="scroll open"><div class="paper"><div class="msg" aria-live="polite"></div><p class="fact" hidden>Your friend,<b>${esc(G.from)}</b></p><button class="go" id="c" hidden>Take my ninja card</button></div></div>`); const box = ui.querySelector('.msg');
  for (const [i, t] of L.message.entries()) { const p = document.createElement('p'); p.textContent = t; box.append(p); pluck(S[[0, 3, 2, 4, 5][i % 5]], 0, .3); pluck(S[[2, 5, 4, 6, 7][i % 5]] / 2, .25, .22); ui.scrollTo({ top: 9999, behavior: calm ? 'auto' : 'smooth' }); await wait(calm ? 300 : 1500 + t.length * 28); if (run !== me0) return; }
  ui.querySelector('.fact').hidden = ui.querySelector('#c').hidden = false; ui.scrollTo({ top: 9999 }); tune([3, 5, 7], .2, .25); on('#c', card);
};

/* ---- the card */
let file = null;
const card = async () => {
  H.stop(); await Promise.race([Promise.all(['80px "Potta One"', '700 38px "Zen Kaku Gothic New"', '900 44px "Zen Kaku Gothic New"'].map(f => document.fonts.load(f))), wait(3000)]).catch(() => {});
  const diff = dare && !gift ? Math.round((dare.time - me.time) * 10) / 10 : 0; if (dare && !gift) track('ninja_dare_done', { won: diff > 0 });
  const result = gift ? '' : `<h2 class="res">${!dare ? `You won in ${secs(me.time)}` : diff > 0 ? `You beat ${esc(dare.name)} by ${secs(diff)}` : diff < 0 ? `${esc(dare.name)} is still faster by ${secs(-diff)}` : `A tie with ${esc(dare.name)}`}</h2>`;
  show(`${result}<canvas id="card" width="1080" height="1920" role="img" aria-label="Ninja card: ${esc(me.name)} of the ${esc(me.village)}. Special move: ${esc(me.move)}. Weakness: ${esc(me.weak)}."></canvas>${gift ? '' : `<button class="go" id="dare">${dare ? `Dare ${esc(dare.name)} back` : 'Dare a friend'}</button><p class="tip" id="dared" role="status">They get your time to beat.</p>`}<button class="go${gift ? '' : ' two'}" id="story" disabled>Add to my Story</button><p class="tip">We copy the game link for you. On Instagram, tap Stickers, then Link, and paste it. Tag @hellopitara so we can see it.</p><button class="go two" id="save" disabled>Save my card</button><p class="tip" id="note" role="status"></p>${gift ? '<button class="go two" id="own">Find my own ninja name</button>' : ''}<p class="offer">More free games are coming. <a href="https://www.instagram.com/hellopitara/" target="_blank" rel="noopener">Follow @hellopitara on Instagram</a></p><p class="offer">Want one made for a friend, with their boss, your photos and your message? <a href="../?gift=ninja#order">Order a custom gift</a></p>${gift ? '' : `<button class="plain" id="gift">See ${esc(G.to)}’s sample gift</button>`}<button class="plain" id="re">Start again</button>`, 'done');
  const text = `I’m ${me.name} of the ${me.village}. I beat the Monday Alarm in ${secs(me.time || 0)}. Beat my time: `;
  // Sharing has to start inside the tap. Without a share menu, the message is copied instead.
  on('#dare', async () => { const say = t => { const n = $('#dared'); if (n) n.textContent = t; }, msg = text + dareLink(); track('ninja_dare_sent', { back: !!dare }); if (navigator.share) { try { return await navigator.share({ text: msg }); } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(msg); say('Dare copied. Paste it to a friend.'); } catch { say(msg); } });
  on('#own', form); on('#gift', () => { shot = null; gift = true; me = { name: G.to, ...G.ninja }; ready(); }); on('#re', start); tune([0, 3, 5, 7], .12);
  const c = await A.card({ ...me, shot }), v = $('#card'); if (!v) return; v.getContext('2d').drawImage(c, 0, 0); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); file = new File([b], 'ninja-card.jpg', { type: 'image/jpeg' });
  const note = t => { const n = $('#note'); if (n) n.textContent = t; }, keep = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  on('#save', () => { track('ninja_card', { by: 'save' }); keep(); note('Card saved.'); }).disabled = false;
  // Both the copy and the share have to start inside the tap.
  on('#story', async () => { track('ninja_card', { by: 'story' }); const d = { files: [file] }; if (/Android/.test(navigator.userAgent)) d.text = `What is your ninja name? Find out free: ${PLAY}`; const can = navigator.canShare?.(d); let ok; try { ok = navigator.clipboard.writeText(PLAY).then(() => true, () => false); } catch { ok = false; } let saved = !can; if (can) await navigator.share(d).catch(e => { saved = e.name !== 'AbortError'; }); if (saved) keep(); note(await ok ? (saved ? 'Card saved and game link copied.' : 'Game link copied. Paste it with the Link sticker.') : PLAY); }).disabled = false;
};
addEventListener('hashchange', () => location.reload());
addEventListener('pagehide', () => H.stop());
addEventListener('pageshow', e => { if (e.persisted) start(); });
start();
})();
