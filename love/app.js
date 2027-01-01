(() => {
const G = window.GIFT, V = window.VOICE, $ = s => document.querySelector(s), app = $('#app'), panel = $('#panel'), win = $('#window'), sign = $('#sign');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* sound: all made in the browser, so there is no music to license */
let ac, out, muted = false, clack;
// Soft music for the ride. It goes quiet before the last stop, so the voice there is a surprise.
let mus, musAt = 0;
const music = async (v, sec = 1.5) => { musAt = v; if (!ac) return; if (!mus) { mus = ac.createGain(); mus.gain.value = 0; mus.connect(ac.destination); try { const b = await ac.decodeAudioData(await (await fetch(G.music)).arrayBuffer()), n = ac.createBufferSource(); n.buffer = b; n.loop = true; n.connect(mus); n.start(); } catch { return; } } const g = mus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(muted ? 0 : musAt, t + sec); };
const snd = () => { if (!ac) { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain(); out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); };
const tone = (f, d = .18, v = .12, type = 'sine', at = 0) => { if (!ac || muted) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); };
const thud = at => { if (!ac || muted) return; const t = ac.currentTime + at, b = ac.createBuffer(1, 1800, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 1800; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 260); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = .5; s.buffer = b; s.connect(f).connect(g).connect(out); s.start(t); };
const good = n => tone([523, 587, 659, 784, 880, 1047][n % 6], .25, .13, 'triangle'), bad = () => tone(150, .2, .12, 'square');
const win3 = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, .11, 'triangle', i * .11));
const horn = () => [311, 370, 466].forEach(f => tone(f, 1.3, .07, 'sawtooth'));
const wheels = on => { clearInterval(clack); if (on) { const c = () => { thud(0); thud(.13); thud(.5); thud(.63); }; c(); clack = setInterval(c, 1300); } };
$('#mute').onclick = e => { muted = !muted; e.target.textContent = muted ? 'Sound off' : 'Sound on'; e.target.setAttribute('aria-pressed', muted); if (voice) voice.muted = muted; music(musAt, .2); };

/* the view from the window */
const cv = $('#view'), cx = cv.getContext('2d'); let W = 0, H = 0, speed = 0, goal = 0, dist = 0, sky = 'day', draw = null, last = 0;
const SKY = { day: ['#7fb9d6', '#dff0e4', '#7fa36a', '#5f8a4f'], rain: ['#6f8794', '#b9c8c6', '#5f7f63', '#48684e'], sunset: ['#4a4f92', '#ff9d62', '#7b5a52', '#5a4346'], evening: ['#33407c', '#e39a86', '#4c5566', '#383f52'], night: ['#0c1434', '#3a4b88', '#1b2546', '#121a35'], dawn: ['#6d8fc9', '#ffd9a6', '#6f9367', '#527a50'] };
let cur = SKY.day.map(hex); function hex(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
const rgb = c => `rgb(${c.map(Math.round)})`, rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); };
const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width) return; W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
new ResizeObserver(fit).observe(win);
function every(gap, par, fn) { const o = dist * par, a = Math.floor(o / gap) - 1, z = Math.ceil((o + W) / gap) + 1; for (let i = a; i <= z; i++) fn(i * gap - o, i); }
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; speed += (goal - speed) * Math.min(1, dt * 1.6); dist += speed * dt;
  if (W && cv.offsetParent) {
    cur = cur.map((c, i) => c.map((v, j) => v + (hex(SKY[sky][i])[j] - v) * Math.min(1, dt * 1.4)));
    const y = H * .66, g = cx.createLinearGradient(0, 0, 0, y); g.addColorStop(0, rgb(cur[0])); g.addColorStop(1, rgb(cur[1])); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    if (sky === 'night') for (let i = 0; i < 60; i++) { cx.fillStyle = `rgba(255,248,214,${.35 + .5 * rnd(i, 3)})`; cx.fillRect(rnd(i, 1) * W, rnd(i, 2) * y * .9, 2, 2); }
    if (sky === 'sunset' || sky === 'dawn') { cx.fillStyle = '#fff0b8'; cx.beginPath(); cx.arc(W * .7, y - 26, 36, 0, 7); cx.fill(); }
    if (sky === 'night' || sky === 'evening') { cx.fillStyle = '#fbf2cf'; cx.beginPath(); cx.arc(W * .5, H * .09, 19, 0, 7); cx.fill(); }
    cx.fillStyle = rgb(cur[2]); cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) { const o = x + dist * .12; cx.lineTo(x, y - 34 - 22 * Math.sin(o / 95) - 12 * Math.sin(o / 41 + 2)); } cx.lineTo(W, H); cx.fill();
    cx.fillStyle = rgb(cur[3]); cx.fillRect(0, y, W, H);
    every(150, .4, (x, i) => { const s = .7 + rnd(i, 5) * .7; if (rnd(i, 4) > .45) { cx.fillStyle = rgb(cur[3].map(v => v * .72)); cx.fillRect(x - 3, y - 30 * s, 6, 34 * s); cx.beginPath(); cx.arc(x, y - 40 * s, 22 * s, 0, 7); cx.arc(x + 17 * s, y - 28 * s, 15 * s, 0, 7); cx.arc(x - 17 * s, y - 28 * s, 15 * s, 0, 7); cx.fill(); } else if (rnd(i, 6) > .5) { cx.fillStyle = rgb(cur[1].map(v => v * .8)); cx.fillRect(x, y - 22, 44, 26); cx.fillStyle = '#a9472f'; cx.beginPath(); cx.moveTo(x - 6, y - 20); cx.lineTo(x + 22, y - 42); cx.lineTo(x + 50, y - 20); cx.fill(); if (/night|evening/.test(sky)) { cx.fillStyle = '#ffd25e'; cx.fillRect(x + 16, y - 14, 11, 11); } } });
    cx.fillStyle = 'rgba(0,0,0,.12)'; every(70, .8, x => cx.fillRect(x, y + H * .13, 46, 4)); every(110, 1.15, x => cx.fillRect(x, y + H * .24, 74, 6));
    if (/day|dawn/.test(sky)) every(17, 1, (x, i) => { const v = rnd(i, 9); cx.fillStyle = v > .5 ? '#f3c22b' : '#e8a91c'; cx.beginPath(); cx.arc(x + v * 9, y + H * (.2 + .13 * v), 4, 0, 7); cx.arc(x + 7 - v * 5, y + H * (.27 + .06 * rnd(i, 11)), 5, 0, 7); cx.fill(); });
    cx.fillStyle = '#2b2d2c'; every(520, 1.4, x => { cx.fillRect(x, 0, 9, H); cx.fillRect(x - 24, H * .1, 57, 6); });
    if (sky === 'rain') { cx.strokeStyle = 'rgba(230,240,245,.5)'; cx.lineWidth = 1.5; cx.beginPath(); for (let i = 0; i < 50; i++) { const x = (rnd(i, 7) * (W + 60) + (calm ? 0 : t * -.05)) % (W + 60), rx = x < 0 ? x + W + 60 : x, ry = (rnd(i, 8) * H + (calm ? 0 : t * .75)) % H; cx.moveTo(rx, ry); cx.lineTo(rx - 4, ry + 16); } cx.stroke(); }
    if (draw) draw(dt, t);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* screens */
const mode = m => { app.className = m; win.querySelectorAll('.puz,.say,.stars,.print').forEach(n => n.remove()); draw = null; };
const show = h => { panel.innerHTML = h; panel.focus({ preventScroll: true }); };
const press = s => new Promise(r => panel.querySelector(s).addEventListener('click', r, { once: true }));
const route = n => { $('#route').hidden = false; $('#route ol').innerHTML = [...G.stops, G.end].map((s, i) => `<li class="${i < n ? 'done' : i === n ? 'now' : ''}"><span></span></li>`).join(''); $('#route ol').setAttribute('aria-label', `Stop ${n + 1} of ${G.stops.length + 1}`); };
const skipper = (done, ms = 25000) => { const b = el('<button class="quiet" type="button" hidden>Skip this one and see the memory</button>'); b.onclick = done; panel.append(b); const t = setTimeout(() => b.hidden = false, ms); return () => { clearTimeout(t); b.remove(); }; };

async function travel(stop, i) {
  mode('ride'); route(i); sign.className = ''; sign.innerHTML = ''; sky = stop.sky; goal = calm ? 0 : 420; wheels(!calm);
  const last = i === G.stops.length;
  show(`<p class="note">${esc(stop.say)}</p><p class="nth">${last ? 'The last stop' : `Stop ${i + 1} of ${G.stops.length + 1}`}</p>`);
  music(last ? 0 : .32, last ? 3 : 1.5); await wait(calm ? 1800 : last ? 4200 : 3800); goal = 0; wheels(false);
  if (last) await wait(calm ? 600 : 2200);
  sign.innerHTML = `<b lang="hi">${esc(stop.hi)}</b><span>${esc(stop.name)}</span>${stop.when ? `<small>${esc(stop.when)}</small>` : ''}`; sign.className = 'sign'; void sign.offsetWidth; sign.classList.add('in'); if (!last) { tone(660, .5, .07); tone(880, .7, .07, 'sine', .25); }
  await wait(calm ? 100 : 1300);
}

const games = {
  catch(g) { return new Promise(res => {
    app.className = 'open'; sign.classList.remove('in'); let n = 0, x = W / 2, tx = x, items = [], next = 0, over = false, flash = [];
    show(`<h2>${esc(g.title)}</h2><p>${esc(g.how)}</p><p class="count" role="status">0 of ${g.goal}</p>`);
    const done = () => { if (over) return; over = true; off(); win3(); setTimeout(res, 700); }, stop = skipper(done);
    const move = e => { const r = win.getBoundingClientRect(); tx = Math.max(34, Math.min(W - 34, e.clientX - r.left)); }, key = e => { if (e.key === 'ArrowLeft') tx = Math.max(34, tx - 46); if (e.key === 'ArrowRight') tx = Math.min(W - 34, tx + 46); };
    app.addEventListener('pointermove', move); app.addEventListener('pointerdown', move); addEventListener('keydown', key);
    const off = () => { stop(); app.removeEventListener('pointermove', move); app.removeEventListener('pointerdown', move); removeEventListener('keydown', key); };
   
    draw = (dt) => {
      x += (tx - x) * Math.min(1, dt * 16); const uy = H - 74; next -= dt;
      if (next <= 0 && !over) { const isBad = Math.random() < .22; items.push({ x: 28 + Math.random() * (W - 56), y: -24, v: H * (.34 + Math.random() * .16 + n * .012), c: isBad ? g.bad : g.good[Math.floor(Math.random() * g.good.length)], isBad, r: (Math.random() - .5) * 2, a: 0 }); next = .72 - n * .02; }
      cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = '34px serif';
      items = items.filter(o => { o.y += o.v * dt; o.a += o.r * dt; if (!over && Math.abs(o.x - x) < 52 && o.y > uy - 22 && o.y < uy + 26) { if (o.isBad) { n = Math.max(0, n - 1); bad(); flash.push({ x: o.x, y: uy - 40, t: 1, s: '−1' }); } else { good(n++); flash.push({ x: o.x, y: uy - 40, t: 1, s: '+1' }); } panel.querySelector('.count').textContent = `${n} of ${g.goal}`; if (n >= g.goal) done(); return false; } cx.save(); cx.translate(o.x, o.y); cx.rotate(o.a); cx.fillText(o.c, 0, 0); cx.restore(); return o.y < H + 30; });
      cx.strokeStyle = '#17140f'; cx.lineWidth = 5; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x, uy); cx.lineTo(x, uy + 50); cx.arc(x + 9, uy + 50, 9, Math.PI, 0, true); cx.stroke();
      cx.fillStyle = '#c8322b'; cx.beginPath(); cx.moveTo(x - 56, uy + 10); cx.bezierCurveTo(x - 46, uy - 46, x + 46, uy - 46, x + 56, uy + 10); for (let i = 0; i < 4; i++) cx.quadraticCurveTo(x + 42 - i * 28, uy - 6, x + 28 - i * 28, uy + 10); cx.fill(); cx.strokeStyle = 'rgba(0,0,0,.22)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x, uy - 32); cx.quadraticCurveTo(x - 26, uy - 20, x - 28, uy + 9); cx.moveTo(x, uy - 32); cx.quadraticCurveTo(x + 26, uy - 20, x + 28, uy + 9); cx.stroke();
      cx.font = '600 26px Khand,sans-serif'; flash = flash.filter(f => { f.t -= dt * 1.4; f.y -= dt * 50; cx.fillStyle = `rgba(255,255,255,${Math.max(0, f.t)})`; cx.fillText(f.s, f.x, f.y); return f.t > 0; });
    };
  }); },
  puzzle(g, s) { return new Promise(res => {
    mode('puzzle'); let o = [1, 0, 2, 5, 4, 3, 8, 7, 6], pick = -1, over = false; const box = el('<div class="puz"></div>'); win.append(box);
    show(`<h2>${esc(g.title)}</h2><p>${esc(g.how)}</p><p class="count" role="status"></p>`);
    const done = () => { if (over) return; over = true; stop(); o = [...o.keys()]; paint(); box.classList.add('ok'); win3(); setTimeout(res, 1000); }, stop = skipper(done, 40000);
    const bs = o.map((_, i) => { const b = el('<button type="button"></button>'); b.onclick = () => { if (over) return; if (pick < 0) { pick = i; tone(440, .1); } else { if (pick !== i) { [o[pick], o[i]] = [o[i], o[pick]]; good(o.filter((v, k) => v === k).length % 6); } pick = -1; } paint(); if (o.every((v, k) => v === k)) done(); }; box.append(b); return b; });
    const paint = () => { bs.forEach((b, i) => { b.style.backgroundImage = `url("${s.photo}")`; b.style.backgroundPosition = `${(o[i] % 3) * 50}% ${Math.floor(o[i] / 3) * 50}%`; b.className = i === pick ? 'pick' : ''; b.setAttribute('aria-label', `Position ${i + 1}, piece ${o[i] + 1}`); }); panel.querySelector('.count').textContent = `${o.filter((v, k) => v === k).length} of 9 in place`; }; paint();
  }); },
  async quiz(g) {
    mode('quiz'); let right = 0; const say = el('<div class="say"><div class="bubble"></div></div>'); win.append(say);
    for (let i = 0; i < g.lines.length; i++) {
      const l = g.lines[i]; say.firstChild.innerHTML = `${esc(l.q)}<em></em>`;
      show(`<h2>${esc(g.title)}</h2><p>${esc(g.how)}</p><div class="two"><button class="go" type="button" data-w="to">${esc(G.to)}</button><button class="go" type="button" data-w="from">${esc(G.from)}</button></div>`);
      const w = await new Promise(r => panel.querySelectorAll('[data-w]').forEach(b => b.onclick = () => r(b.dataset.w))), ok = w === l.a; ok ? good(right++) : bad();
      panel.querySelectorAll('[data-w]').forEach(b => { b.disabled = true; b.classList.add(b.dataset.w === l.a ? 'right' : 'wrong'); }); say.querySelector('em').textContent = (ok ? 'Yes. ' : l.a === 'to' ? 'It was you. ' : 'It was me. ') + l.r;
      panel.append(el(`<button class="go nx" type="button">${i < g.lines.length - 1 ? 'Next one' : 'See the memory'}</button>`)); await press('.nx');
    }
  },
  stars(g) { return new Promise(res => {
    app.className = 'open'; sign.classList.remove('in'); const P = [[50, 80], [27, 57], [18, 38], [24, 21], [38, 19], [50, 33], [62, 19], [76, 21], [82, 38], [73, 57]]; let n = 0, over = false;
    const box = el('<div class="stars"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke"/></svg></div>'); win.append(box); const path = box.querySelector('path');
    show(`<h2>${esc(g.title)}</h2><p>${esc(g.how)}</p><p class="count" role="status">0 of ${P.length}</p>`);
    const line = z => path.setAttribute('d', 'M' + P.slice(0, n).map(p => p.join(' ')).join('L') + (z ? 'Z' : ''));
    const done = () => { if (over) return; over = true; stop(); n = P.length; line(true); bs.forEach(b => b.className = 'hit'); box.classList.add('ok'); win3(); setTimeout(res, 1700); }, stop = skipper(done);
    const bs = P.map((p, i) => { const b = el(`<button type="button" aria-label="Star ${i + 1}" style="left:${p[0]}%;top:${p[1]}%"><i>${i + 1}</i></button>`); b.onclick = () => { if (over || i < n) return; if (i !== n) return bad(); good(n++); b.className = 'hit'; line(); bs[n]?.classList.add('next'); panel.querySelector('.count').textContent = `${n} of ${P.length}`; if (n === P.length) done(); }; box.append(b); return b; }); bs[0].className = 'next';
  }); }
};

async function memory(s, i) {
  mode('memory'); music(.32); win.append(el(`<figure class="print"><img src="${esc(s.photo)}" alt="${esc(s.name)}"><figcaption>${esc(s.name)}, ${esc(s.when)}</figcaption></figure>`));
  show(`<p class="mem">${esc(s.memory)}</p><button class="go" type="button">${i < G.stops.length - 1 ? 'Back on the train' : 'One more stop'}</button>`); await press('.go');
}

let voice;
async function finale() {
  const e = G.end; await travel(e, G.stops.length);
  show(`<h2>${esc(G.from)} left you a message</h2><div class="wave" aria-hidden="true">${V.peaks.map(p => `<i style="height:${Math.max(8, p * 100)}%"></i>`).join('')}</div><p class="line">Turn your sound up.</p><button class="go" type="button">Play the message</button>`);
  voice = new Audio(e.audio); voice.muted = muted; const go = panel.querySelector('.go'), line = panel.querySelector('.line'), bars = panel.querySelectorAll('.wave i'); let ended = false;
  const tick = () => { const t = voice.currentTime, l = V.lines.filter(x => x[0] <= t + .05).pop(); if (l && !ended) line.textContent = l[1]; bars.forEach((b, i) => b.classList.toggle('on', i / bars.length < t / V.len)); if (!voice.paused) requestAnimationFrame(tick); };
  voice.onplay = () => { ended = false; go.textContent = 'Pause'; tick(); }; voice.onpause = () => { if (!voice.ended) go.textContent = 'Keep listening'; };
  const close = () => { ended = true; count('gift_finished', { gift: 'love' }); go.textContent = 'Play it again'; line.textContent = `Love, ${G.from}`; if (!panel.querySelector('.made')) { panel.append(el(`<div class="made"><p>This is a sample story with an AI voice. In yours, they hear you.</p><a class="go" href="../?gift=love#order">Order one for someone</a><div class="row"><button class="quiet" type="button">Start again</button><a class="quiet" href="../birthday/">Play the birthday gift</a></div></div>`)); panel.querySelector('.quiet').onclick = () => { voice.pause(); location.reload(); }; } };
  voice.onended = close; voice.onerror = () => { line.textContent = V.lines.map(l => l[1]).join(' '); go.remove(); };
  go.onclick = () => { snd(); voice.paused ? voice.play() : voice.pause(); };
}

async function start() {
  if (!document.querySelector('link[rel=canonical]')) document.title = `${G.from} sent you a journey`; mode('cover'); sky = 'dawn'; cur = SKY.dawn.map(hex); goal = calm ? 0 : 60;
  show(`<div class="ticket"><div class="t1"><div class="rail"><span>One way</span><span>Train ${esc(G.trainNo)}</span></div><h2 class="h1">${esc(G.to)}</h2><p class="to">Every stop is somewhere we’ve been. ${esc(G.note)}</p><span class="stamp">From ${esc(G.from)}</span></div><div class="t2"><button class="go" type="button">Tear the ticket</button><p class="hint">About 3 minutes. Better with sound.</p></div></div>`);
  await press('.go'); snd(); horn(); panel.firstChild.classList.add('torn'); await wait(calm ? 50 : 800);
  for (let i = 0; i < G.stops.length; i++) { const s = G.stops[i]; await travel(s, i); show(`<h2>${esc(s.game.title)}</h2><p>${esc(s.game.how)}</p><button class="go" type="button">Play</button>`); await press('.go'); snd(); music(.14); await games[s.game.type](s.game, s); await memory(s, i); }
  await finale();
}
start();
})();
