// Twenty seconds each. steal: hold to reach for the shoes, let go when uncle looks. guard: tap the hands, not the sweets.
window.GAME = (() => {
const A = ART, S = SOUND, SEC = 20, r = (a, b) => a + Math.random() * (b - a), wait = ms => new Promise(k => setTimeout(k, ms)), pickOne = a => a[Math.random() * a.length | 0];
const run = async (root, side, alive) => {
  const steal = side === 'b', keys = matchMedia('(hover:hover) and (pointer:fine)').matches;
  root.innerHTML = `<div class="hud"><span class="y">${steal ? 'Shoes stolen' : 'Shoes saved'}</span><b id="n">0</b><div class="clock"><i></i></div></div><div id="stage">${steal ? A.steal : A.guard}<div id="say" aria-live="polite"></div></div><p class="hintline">${steal ? `Hold ${keys ? 'here, or the space bar,' : 'anywhere'} to reach. Let go when he looks.` : `Tap the hands. Not the sweets.${keys ? ' Or press 1 to 6.' : ''}`}</p>`;
  const $ = s => root.querySelector(s), stage = $('#stage'), say = $('#say'), clock = $('.clock i'), svg = stage.querySelector('svg'); let score = 0, talk = 0, over = false; const off = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); };
  const tell = (t, ms = 650) => { say.innerHTML = '<b></b>'; say.firstChild.textContent = t; clearTimeout(talk); talk = setTimeout(() => say.textContent = '', ms); }, add = k => { score = Math.max(0, Math.min(30, score + k)); $('#n').textContent = score; };
  const shake = () => { stage.classList.remove('shook'); void stage.offsetWidth; stage.classList.add('shook'); navigator.vibrate?.(50); };
  on(stage, 'contextmenu', e => e.preventDefault()); let step;

  if (steal) {
    const arm = $('#arm'), carried = $('#carried'), loot = $('#loot'), U = { away: $('#u-away'), turn: $('#u-turn'), look: $('#u-look') }; let hold = false, x = 0, back = false, st = 'away', left = 1.6, stun = 0, grace = 0;
    const face = s => { st = s; for (const k in U) U[k].toggleAttribute('hidden', k !== s); }, set = v => e => { if (e.type === 'keydown' || e.type === 'keyup') { if (e.code !== 'Space') return; } e.preventDefault(); hold = v; };
    face('away'); on(stage, 'pointerdown', e => { try { stage.setPointerCapture(e.pointerId); } catch {} set(true)(e); }); for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) on(stage, e, set(false)); on(window, 'keydown', set(true)); on(window, 'keyup', set(false)); on(window, 'blur', () => hold = false);
    step = (dt, u) => {
      left -= dt; if (left <= 0) { if (st === 'away') { face('turn'); left = r(.32, .5) - u * .06; S.hush(); } else if (st === 'turn') { if (Math.random() < .16) { face('away'); left = r(.5, 1); } else { face('look'); left = r(.6, 1.15); grace = .17; } } else { face('away'); left = r(1.05, 2.2) - u * .45; } }
      if (stun > 0) stun -= dt; else if (hold) { if (back) { x -= dt / .42; if (x <= 0) { x = 0; back = false; carried.toggleAttribute('hidden', true); loot.toggleAttribute('hidden', false); add(1); S.good(); tell(pickOne(['Got it!', 'Hide it!', 'Another one!', 'Run!']), 420); } } else { x += dt / .6; if (x >= 1) { x = 1; back = true; carried.toggleAttribute('hidden', false); loot.toggleAttribute('hidden', true); S.tick(); } } }
      if (st === 'look' && stun <= 0) { grace -= dt; if (hold && grace <= 0 && x > 0) { stun = .9; x = 0; back = false; carried.toggleAttribute('hidden', true); loot.toggleAttribute('hidden', false); S.bad(); shake(); tell(pickOne(['Oye!', 'Caught!', 'I saw that!', 'Put it back!']), 800); } }
      const e = x * x * (3 - 2 * x); arm.setAttribute('transform', `translate(${20 + 182 * e} ${530 - 84 * e}) rotate(${-24 + 14 * e})`);
    };
  } else {
    const box = $('#hands'), loot = $('#loot'), HO = A.HOLES.map(([x, y]) => { const dx = 200 - x, dy = 332 - y; return { x, y, a: Math.atan2(dy, dx) * 180 / Math.PI, d: Math.hypot(dx, dy) }; }), live = []; let next = .5, gone = 0, last = -1, first = true;
    const hit = h => { if (h.out || over) return; h.out = true; if (h.nice) { add(-1); S.bad(); shake(); tell('That was Bua ji. With laddoos.', 950); } else { add(1); S.good(); tell(pickOne(['Shoo!', 'Not today!', 'Nice try!', 'Saved!']), 380); } };
    const spawn = u => { const free = HO.map((_, i) => i).filter(i => i !== last && !live.some(h => h.i === i)); if (!free.length) return; const i = pickOne(free), nice = !first && Math.random() < .2, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); last = i; g.innerHTML = `<g class="m">${nice ? A.aunty : A.hand(A.C.rani, 1)}<circle cx="${nice ? 20 : 4}" r="66" fill="#000" fill-opacity="0"/></g>`; g.setAttribute('transform', `translate(${HO[i].x} ${HO[i].y}) rotate(${HO[i].a})`); box.append(g); const h = { i, nice, g, m: g.firstChild, k: 0, life: (nice ? 1.5 : 1.35 - u * .42) }; g.addEventListener('pointerdown', e => { e.preventDefault(); hit(h); }); live.push(h); if (first) { first = false; h.life = 2.2; tell('Tap the hand!', 1500); } };
    on(window, 'keydown', e => { const h = /^[1-6]$/.test(e.key) && live.find(h => h.i === e.key - 1 && !h.out); if (h) hit(h); });
    step = (dt, u) => {
      next -= dt; if (next <= 0) { spawn(u); next = r(1.05, 1.35) - u * .5; } if (gone > 0 && (gone -= dt) <= 0) loot.style.opacity = '';
      for (const h of [...live]) { h.k += (h.out ? -dt * 4.5 : dt / h.life); const D = HO[h.i].d - 78; if (!h.out && h.k >= 1) { h.out = true; if (!h.nice) { add(-1); S.bad(); shake(); loot.style.opacity = '.15'; gone = .6; tell('They got one!', 700); } } if (h.out && h.k <= -.1) { h.g.remove(); live.splice(live.indexOf(h), 1); continue; } const k = Math.max(0, Math.min(1, h.k)), e = 1 - (1 - k) ** 2; h.m.setAttribute('transform', `translate(${-70 + (D + 70) * e} 0)${h.out ? '' : ` rotate(${Math.sin(h.k * 16) * 3})`}`); }
    };
  }
  step(0, 0); const quit = () => { over = true; off.forEach(f => f()); S.music(0); clearTimeout(talk); };
  for (const t of ['3', '2', '1']) { tell(t, 900); S.tick(); await wait(560); if (!alive()) return quit(), null; } tell(steal ? 'Hold now!' : 'Guard!', steal ? 900 : 450); S.dha(0, 1); S.music(1);
  await new Promise(done => { let t = 0, was = performance.now(), beep = 4; const f = now => { if (!alive() || !root.contains(stage)) return done(); const dt = Math.min(.05, (now - was) / 1000); was = now; if (!document.hidden) { t += dt; step(dt, t / SEC); clock.style.transform = `scaleX(${Math.max(0, 1 - t / SEC)})`; if (SEC - t < beep && beep > 0) { beep--; S.tick(); } } t >= SEC ? done() : requestAnimationFrame(f); }; requestAnimationFrame(f); });
  quit(); if (!alive()) return null; tell('Time!', 900); S.win(); await wait(950); return alive() ? score : null;
};
return { run };
})();
