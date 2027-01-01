(() => {
const G = window.GIFT, V = window.VOICE, A = window.ART, $ = s => document.querySelector(s), app = $('#app'), stage = $('#stage'), panel = $('#panel'), over = $('#over'), dark = $('#dark'), spots = $('#spots');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
$('#room').innerHTML = A.room; $('#eyes').innerHTML = A.eyes;

/* sound: made in the browser, except the friends' voices */
let ac, out, muted = false, voice; const clip = {};
const snd = () => { if (!ac) { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ac.destination); for (const n of ['surprise', 'happy']) fetch(`sound/${n}.mp3?v=1`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => clip[n] = b).catch(() => {}); } if (ac.state === 'suspended') ac.resume(); };
const tone = (f, d = .18, v = .12, type = 'sine', at = 0, to) => { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); };
const hiss = (d, v, f = 2500, at = 0, type = 'bandpass') => { if (!ac) return; const n = Math.ceil(d * ac.sampleRate), b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); q.type = type; q.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(q).connect(g).connect(out); s.start(ac.currentTime + at); };
const cry = (n, v = .9) => { if (!ac || !clip[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = v; s.buffer = clip[n]; s.connect(g).connect(out); s.start(); };
const ding = () => [784, 988, 1319].forEach((f, i) => tone(f, .5, .1, 'triangle', i * .09));
const pop = () => { hiss(.09, .9, 1300, 0, 'lowpass'); tone(520, .09, .16, 'triangle', 0, 130); };
let night; const crickets = on => { clearInterval(night); if (on) night = setInterval(() => { for (let i = 0; i < 4; i++) tone(4300, .035, .012, 'sine', i * .06); }, 1700); };
// The tune is old enough to belong to everyone. Played like a music box.
const tune = () => { const N = { G: 392, A: 440, B: 494, C: 523, D: 587, E: 659, F: 698, g: 784 }; let t = .2; 'G.75 G.25 A1 G1 C1 B2 G.75 G.25 A1 G1 D1 C2 G.75 G.25 g1 E1 C1 B1 A2 F.75 F.25 E1 C1 D1 C2'.split(' ').forEach(x => { const f = N[x[0]] * 2, b = +x.slice(1) * .46; tone(f, .9, .07, 'triangle', t); tone(f * 2, .5, .018, 'sine', t); t += b; }); };
$('#mute').onclick = e => { muted = !muted; e.target.textContent = muted ? 'Sound off' : 'Sound on'; e.target.setAttribute('aria-pressed', muted); if (out) out.gain.value = muted ? 0 : 1; if (voice) voice.muted = muted; };

/* confetti */
const cv = $('#bits'), cx = cv.getContext('2d'); let bits = [], raf = 0, lt = 0;
const confetti = (n, x, y, p = 1) => { if (calm) return; const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(r.width * d)) { cv.width = r.width * d; cv.height = r.height * d; } cx.setTransform(d, 0, 0, d, 0, 0); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = (160 + Math.random() * 420) * p; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + Math.random() * 7, h: 4 + Math.random() * 9, a: Math.random() * 6, s: (Math.random() - .5) * 12, c: ['#ff5f7a', '#2f7bd9', '#17a673', '#ffd23f', '#fff1e0'][i % 5] }); } if (!raf) { lt = performance.now(); raf = requestAnimationFrame(fly); } };
function fly(t) { const dt = Math.min(.04, (t - lt) / 1000), r = stage.getBoundingClientRect(); lt = t; cx.clearRect(0, 0, r.width, r.height); bits = bits.filter(b => { b.vy += 430 * dt; b.vx *= .985; b.vy *= .985; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.s * dt; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.h / 2 * Math.abs(Math.cos(b.a)), b.w, b.h * Math.abs(Math.cos(b.a)) + 1); cx.restore(); return b.y < r.height + 20; }); raf = bits.length ? requestAnimationFrame(fly) : 0; }

/* screens */
const show = h => { panel.innerHTML = h; panel.focus({ preventScroll: true }); };
const press = s => new Promise(r => panel.querySelector(s).addEventListener('click', r, { once: true }));
const near = (name, h) => { app.className = `close out ${name}`; over.innerHTML = h; };
const helper = (label, ms, fn) => { const b = el(`<button class="quiet" type="button" hidden>${label}</button>`); b.onclick = fn; panel.append(b); const t = setTimeout(() => b.hidden = false, ms); return () => { clearTimeout(t); b.remove(); }; };

/* the torch */
const items = ['photo', 'balloons', 'box'], names = { photo: 'Something on the wall', balloons: 'Something by the curtain', box: 'Something on the floor' }, got = new Set();
let tx = 0, ty = 0, shushed = false;
const beam = (x, y) => { tx = x; ty = y; dark.style.setProperty('--x', x + 'px'); dark.style.setProperty('--y', y + 'px'); const s = stage.getBoundingClientRect(); document.querySelectorAll('.eye').forEach(e => { const b = e.getBoundingClientRect(), hit = Math.hypot(b.x + b.width / 2 - s.x - x, b.y + b.height / 2 - s.y - y) < 92; const n = panel.querySelector('.say'); if (hit && !shushed && n && app.classList.contains('search')) { shushed = true; hiss(.7, .16, 3600); n.textContent = 'Did the sofa just say shh?'; } e.classList.toggle('shy', hit); }); };
const mid = n => { const s = stage.getBoundingClientRect(), b = $('#i-' + n).getBoundingClientRect(); return [b.x + b.width / 2 - s.x, b.y + b.height / 2 - s.y]; };
function search() { return new Promise(res => {
  app.className = 'search out watch'; over.innerHTML = ''; const s = stage.getBoundingClientRect(); dark.style.setProperty('--r', Math.min(s.width * .37, 160) + 'px'); beam(tx || s.width / 2, ty || s.height * .26);
  show(`<h2>Look around</h2><p class="say">${['Drag to move the torch. Your friends hid three things.', 'Two more. Try the corners.', 'One more thing. Mind the sofa.'][got.size]}</p><p class="count" role="status">${got.size} of 3 found</p>`);
  let over1 = false, tm, on = null; const left = items.filter(n => !got.has(n));
  const found = async n => { if (over1) return; over1 = true; off(); beam(...mid(n)); $('#i-' + n).classList.add('hit'); ding(); await wait(calm ? 100 : 650); $('#i-' + n).classList.remove('hit'); got.add(n); $('#i-' + n).classList.add('got'); spots.innerHTML = ''; res(n); };
  const check = () => { const n = left.find(k => { const m = mid(k); return Math.hypot(m[0] - tx, m[1] - ty) < 46; }); if (n !== on) { clearTimeout(tm); on = n; if (n) tm = setTimeout(() => found(n), 260); } };
  const move = e => { if (e.target.id === 'mute') return; const r = stage.getBoundingClientRect(); beam(Math.max(0, Math.min(r.width, e.clientX - r.x)), Math.max(0, Math.min(r.height, e.clientY - r.y))); check(); };
  const key = e => { const d = { ArrowLeft: [-26, 0], ArrowRight: [26, 0], ArrowUp: [0, -26], ArrowDown: [0, 26] }[e.key]; if (d) { e.preventDefault(); beam(Math.max(0, Math.min(s.width, tx + d[0])), Math.max(0, Math.min(s.height, ty + d[1]))); check(); } };
  stage.addEventListener('pointerdown', move); stage.addEventListener('pointermove', move); addEventListener('keydown', key);
  left.forEach(n => { const m = mid(n), b = el(`<button type="button" style="left:${m[0]}px;top:${m[1]}px">${names[n]}</button>`); b.onclick = () => found(n); spots.append(b); });
  const stop = helper('Give me a hint', 14000, () => spots.querySelector('button').classList.add('hint'));
  const off = () => { stop(); clearTimeout(tm); stage.removeEventListener('pointerdown', move); stage.removeEventListener('pointermove', move); removeEventListener('keydown', key); };
}); }

const close = {
  photo() { return new Promise(res => { const g = G.photo;
    near('', `<div class="frame"><img src="${esc(g.src)}" alt="${esc(g.alt)}"><canvas></canvas></div>`); show(`<h2>${esc(g.title)}</h2><p>${esc(g.how)}</p>`);
    const f = over.firstChild, c = f.querySelector('canvas'), r = c.clientWidth, x = c.getContext('2d'), seen = new Set(), N = 9, gone = new AbortController(); let last, done = false; c.width = c.height = r;
    x.fillStyle = '#a8978f'; x.fillRect(0, 0, r, r); for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${Math.random() > .5 ? '255,255,255' : '80,60,60'},${Math.random() * .16})`; x.beginPath(); x.arc(Math.random() * r, Math.random() * r, Math.random() * 5, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineWidth = r * .24;
    const end = async () => { if (done) return; done = true; stop(); gone.abort(); f.classList.add('ok'); ding(); $('#i-photo image').setAttribute('href', g.src); await wait(calm ? 50 : 700); show(`<p class="slip">${esc(g.memory)}</p><button class="go" type="button">Keep looking</button>`); await press('.go'); res(); };
    const stop = helper('Wipe it for me', 9000, end);
    const rub = e => { if (done || (e.pointerType === 'mouse' && !e.buttons)) { last = null; return; } const b = f.getBoundingClientRect(), k = r / (b.width - 32), p = [(e.clientX - b.x - 16) * k, (e.clientY - b.y - 16) * k]; x.beginPath(); x.moveTo(...(last || p)); x.lineTo(p[0] + .1, p[1]); x.stroke(); if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) > 7) hiss(.07, .05, 1900); const q = last || p; for (let u = 0; u <= 1; u += .25) { const cx0 = (q[0] + (p[0] - q[0]) * u) / r * N, cy0 = (q[1] + (p[1] - q[1]) * u) / r * N; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = Math.floor(cx0 + i * .8), d = Math.floor(cy0 + j * .8); if (a >= 0 && d >= 0 && a < N && d < N) seen.add(a + d * N); } } last = p; if (seen.size > N * N * .72) end(); };
    // Listening on the whole screen, so a wipe that starts on the frame still counts.
    const o = { signal: gone.signal }; over.addEventListener('pointerdown', e => { last = null; rub(e); }, o); over.addEventListener('pointermove', rub, o); for (const t of ['pointerup', 'pointercancel']) over.addEventListener(t, () => last = null, o);
  }); },
  balloons() { return new Promise(res => { const g = G.balloons, P = [[24, 27], [72, 22], [49, 50], [21, 74], [77, 72]], C = ['#ff5f7a', '#ffd23f', '#2f7bd9', '#17a673', '#ff9d2e']; let n = 0;
    near('air', ''); show(`<h2>${esc(g.title)}</h2><p>${esc(g.how)}</p>`);
    g.notes.slice(0, 5).forEach((t, i) => { const b = el(`<button type="button" aria-label="Balloon ${i + 1}" style="left:${P[i][0]}%;top:${P[i][1]}%;--i:${i}"><svg viewBox="-32 -36 64 96"><path d="M0 30Q-8 44 2 60" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>${A.balloon(0, 0, C[i])}</svg></button>`);
      b.onclick = () => { if (b.className) return; b.className = 'pop'; b.disabled = true; pop(); navigator.vibrate?.(25); const r = stage.getBoundingClientRect(); confetti(14, r.width * P[i][0] / 100, r.height * P[i][1] / 100, .5); const text = g.notes[n++], all = n === 5; show(`<p class="slip">${esc(text)}</p>${all ? '<button class="go" type="button">Keep looking</button>' : `<p class="count" role="status">${n} of 5</p>`}`); if (all) press('.go').then(res); };
      over.append(b); });
  }); },
  box() { return new Promise(res => { const g = G.box; let n = 0;
    near('gift', `<button class="shake" type="button" aria-label="Shake the box">${A.box}</button>`); show(`<h2>${esc(g.title)}</h2><p>${esc(g.how)}</p>`); const b = over.firstChild;
    b.onclick = async () => { if (n > g.shakes.length) return; b.classList.remove('go2'); void b.offsetWidth; b.classList.add('go2'); for (let i = 0; i < 4; i++) tone(180 + Math.random() * 500, .06, .1, 'square', i * .07); hiss(.2, .3, 900); navigator.vibrate?.(30);
      if (n < g.shakes.length) { panel.innerHTML = `<h2>${esc(g.title)}</h2><p class="slip">${esc(g.shakes[n])}</p>`; n++; return; } n++;
      b.classList.add('open'); pop(); ding(); const r = stage.getBoundingClientRect(); confetti(50, r.width / 2, r.height * .5); await wait(calm ? 50 : 520);
      over.innerHTML = `<div class="things">${g.things.map((t, i) => `<div style="--i:${i}"><svg viewBox="0 0 100 100" aria-hidden="true">${A.thing[t[0]]}</svg><b>${esc(t[1])}</b>${esc(t[2])}</div>`).join('')}</div>`; show(`<p class="slip">${esc(g.memory)}</p><button class="go" type="button">Keep looking</button>`); await press('.go'); res(); };
  }); }
};

async function midnight() {
  app.className = 'out watch'; over.innerHTML = ''; beam(tx, ty); show('<h2>That’s all three</h2><p>Now, if only somebody would fix the lights.</p>');
  await wait(calm ? 300 : 1500); for (const v of [0, 1, 0, 1, 0]) { dark.style.setProperty('--r', v ? '130px' : '0px'); tone(120, .04, .05, 'square'); await wait(calm ? 10 : 110); }
  document.querySelectorAll('.eye').forEach(e => e.classList.remove('shy')); show('<h2>And the torch dies</h2><p>Is somebody giggling?</p>');
  for (let i = 0; i < 5; i++) tone(620 + i * 40, .07, .025, 'triangle', .5 + i * .11); await wait(calm ? 500 : 2000);
  over.innerHTML = '<div class="clock" role="timer">11:59:56</div>'; const c = over.firstChild; for (const t of ['56', '57', '58', '59']) { c.textContent = '11:59:' + t; tone(1500, .03, .08, 'square'); await wait(1000); }
  crickets(false); over.innerHTML = ''; app.className = 'lit party'; over.append(el(`<div class="banner">${A.banner(`HAPPY BIRTHDAY ${G.to.toUpperCase()}`)}</div>`));
  cry('surprise'); hiss(.4, .6, 1400); ding(); navigator.vibrate?.([60, 40, 120]); const r = stage.getBoundingClientRect(); confetti(80, r.width * .15, r.height * .75, 1.3); confetti(80, r.width * .85, r.height * .75, 1.3);
  show(`<h2>Happy birthday, ${esc(G.to)}!</h2><p>${esc(G.party)}</p><button class="go" type="button">Bring out the cake</button>`); setTimeout(() => cry('happy'), 1500); await press('.go');
}

function cake() { return new Promise(res => {
  near('wish', A.cake(esc(G.age))); app.classList.remove('out'); tune();
  show('<h2>Make a wish</h2><p class="say">Then blow out the candles.</p><button class="go hold" type="button"><i></i><span>Hold to blow</span></button><button class="quiet" type="button">Or blow into your phone</button>');
  const C = [...over.querySelectorAll('.candle')], b = panel.querySelector('.hold'), mic = panel.querySelector('.quiet'), say = panel.querySelector('.say'); let hold = false, air = 0, p = 0, trick = false, done = false, t0 = performance.now(), hs = 0, stream, an, buf;
  const glow = () => over.style.setProperty('--glow', C.filter(c => !c.classList.contains('off')).length / 5);
  const down = e => { if (e.type === 'keydown' && !/^( |Enter)$/.test(e.key)) return; e.preventDefault(); snd(); hold = true; }, up = () => hold = false;
  b.addEventListener('pointerdown', down); b.addEventListener('keydown', down); b.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keyup', up); addEventListener('blur', up);
  b.addEventListener('click', e => { if (e.detail === 0 && !hold) { hold = true; setTimeout(up, 2600); } });
  mic.onclick = async () => { try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); if (done) return stream.getTracks().forEach(t => t.stop()); an = ac.createAnalyser(); an.fftSize = 1024; buf = new Float32Array(1024); ac.createMediaStreamSource(stream).connect(an); say.textContent = 'Hold it close and blow. Nothing is recorded.'; mic.remove(); } catch { say.textContent = 'The mic isn’t available here. Hold the button instead.'; mic.remove(); } };
  const finish = async () => { done = true; stream?.getTracks().forEach(t => t.stop()); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keyup', up); removeEventListener('blur', up); show('<h2>Wish made</h2><p>Don’t tell anyone. They will ask.</p>'); cry('happy', .8); const r = stage.getBoundingClientRect(); confetti(70, r.width / 2, r.height * .6, 1.2); await wait(calm ? 400 : 2600); over.style.removeProperty('--glow'); res(); };
  const tick = t => { if (done) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t; let on = hold; if (an) { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; if (Math.sqrt(s / buf.length) > .09) on = true; }
    air += ((on ? 1 : 0) - air) * Math.min(1, dt * 9); p = Math.max(0, Math.min(1, p + (on ? dt / 2 : -dt / 1.6))); over.style.setProperty('--puff', air.toFixed(2)); b.style.setProperty('--b', p.toFixed(3)); hs -= dt; if (on && hs <= 0) { hiss(.3, .13, 700); hs = .16; }
    C.forEach((c, i) => { if (!c.classList.contains('off') && p > (trick ? .7 : [.3, .47, .64, .97, .81][i])) { c.classList.add('off'); tone(300, .12, .04, 'sine', 0, 120); glow(); } });
    if (C.every(c => c.classList.contains('off'))) { if (trick) return finish(); trick = true; p = 0; hold = false; setTimeout(() => { if (done) return; C[2].classList.remove('off'); glow(); tone(700, .2, .08, 'triangle', 0, 1200); say.textContent = G.trick; b.querySelector('span').textContent = 'Blow again'; requestAnimationFrame(x => { t0 = x; tick(x); }); }, 1100); return; }
    requestAnimationFrame(tick); };
  glow(); requestAnimationFrame(x => { t0 = x; tick(x); });
}); }

async function message() {
  app.className = 'lit party'; over.innerHTML = ''; over.append(el(`<div class="banner">${A.banner(`HAPPY BIRTHDAY ${G.to.toUpperCase()}`)}</div>`));
  show(`<h2 class="hd">${esc(G.from)} wants to say something</h2><p class="talk">Turn your sound up.</p><button class="go" type="button">Play the message</button>`);
  voice = new Audio(G.audio); voice.muted = muted; const go = panel.querySelector('.go'), line = panel.querySelector('.talk'), hd = panel.querySelector('.hd'); let ended = false;
  const tick = () => { const l = V.lines.filter(x => x[0] <= voice.currentTime + .05).pop(); if (l && !ended) line.textContent = l[1]; if (!voice.paused) requestAnimationFrame(tick); };
  voice.onplay = () => { ended = false; hd.hidden = true; go.textContent = 'Pause'; tick(); }; voice.onpause = () => { if (!voice.ended) go.textContent = 'Keep listening'; };
  const end = () => { ended = true; count('gift_finished', { gift: 'birthday' }); hd.hidden = false; hd.textContent = 'From all of us'; line.textContent = G.gang; go.textContent = 'Hear it again'; app.classList.add('end'); if (!panel.querySelector('.made')) { panel.append(el('<div class="made"><p>This is a sample with AI voices. In yours, they hear their own friends.</p><a class="go" href="../?gift=birthday#order">Order one for someone</a><div class="row"><button class="quiet" type="button">Play again</button><a class="quiet" href="../love/">Play the love story</a></div></div>')); panel.querySelector('.made .quiet').onclick = () => { voice.pause(); location.reload(); }; } };
  voice.onended = end; voice.onerror = () => { line.textContent = V.lines.map(l => l[1]).join(' '); go.remove(); app.classList.add('end'); };
  go.onclick = () => { snd(); voice.paused ? voice.play() : voice.pause(); };
}

async function start() {
  if (!document.querySelector('link[rel=canonical]')) document.title = `For ${G.to}, from ${G.from} and everyone`;
  show(`<h2 class="h1">${esc(G.to)}, get the light</h2><p>It’s 11:58 at night, and your room is far too quiet.</p><button class="go" type="button">Flip the switch</button>`);
  await press('.go'); snd(); tone(900, .03, .2, 'square'); app.className = 'lit'; show('<h2>There we go</h2>'); await wait(calm ? 400 : 1000);
  for (const f of calm ? [0] : [0, 1, 0, 1, 1, 0]) { app.className = f ? 'flash' : 'out'; tone(100, .05, .09, 'sawtooth'); await wait(90 + Math.random() * 90); } tone(320, .8, .12, 'sawtooth', 0, 40); app.className = 'out'; crickets(true);
  await wait(calm ? 100 : 700); app.className = 'out watch'; show('<h2>Power cut</h2><p>Tonight, of all nights. At least your phone has a torch.</p><button class="go" type="button">Turn on the torch</button>'); await press('.go'); tone(1200, .03, .15, 'square');
  while (got.size < 3) await close[await search()]();
  await midnight(); await cake(); await message();
}
start();
})();
