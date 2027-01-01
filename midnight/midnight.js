(() => {
const IDEAS = {
  en: { c1: ['The day everything went wrong and we couldn’t stop laughing.', 'Our first long walk.'], c2: ['That time we talked until four in the morning.', 'The worst coffee, with the best company.'], c3: ['Any ordinary Tuesday, because you were in it.', 'The day you said “text me when you’re home”.'],
    letter: ['We were in different places when the year changed, and I kept thinking about you. So this is our midnight. Thank you for 2026. I want to spend as much of 2027 as I can next to you.', 'I don’t have a big resolution this year. I just want more of this: you, me, one blanket and nowhere to be.'],
    p1: ['A trip where we don’t plan anything', 'See the snow together'], p2: ['Cook one proper dinner, no ordering', 'Learn one song to dance to'], p3: ['One whole Sunday without our phones', 'Watch a sunrise on purpose'] },
  hi: { c1: ['Woh din jab sab gadbad hua aur hum haste hi reh gaye.', 'Hamari pehli lambi walk.'], c2: ['Woh raat jab subah chaar baje tak baatein hui.', 'Sabse buri coffee, sabse achhi company.'], c3: ['Koi bhi aam sa Tuesday, kyunki tum saath the.', 'Woh din jab tumne kaha “ghar pahunch kar message karna”.'],
    letter: ['Saal badla tab hum alag alag jagah the, aur mujhe tumhari hi yaad aa rahi thi. Isliye yeh midnight hamara hai. 2026 ke liye thank you. 2027 mein jitna ho sake, tumhare saath rehna hai.', 'Is saal koi bada resolution nahi. Bas yahi chahiye: tum, main, ek kambal, aur kahin jaane ki jaldi nahi.'],
    p1: ['Ek trip, bina kisi plan ke', 'Saath mein snow dekhna'], p2: ['Ghar par ek proper dinner, bina order kiye', 'Ek gaane par dance seekhna'], p3: ['Ek poora Sunday, bina phone ke', 'Jaldi uthkar sunrise dekhna'] },
};
const KEYS = Object.keys(IDEAS.en), ideas = Object.fromEntries(KEYS.map(k => [k, []]));
const SAY = {
  en: { msg: 'Are you up? Come outside. I saved you a place.', go: 'Go outside', late: 'It’s 11:52. The year isn’t over yet.', here: '“We missed midnight together. So I kept it for you.”', sit: 'Sit down', warm: '“There. Now it can be New Year.”', l0: '“Before it ends, three things I’m keeping from this year.”', light: 'Light a lantern', next: 'Let it go', gone: 'They’ll stay up there all night.', spark: '“Here, take the sparkler. Draw me something.”', how: 'Draw anywhere in the sky', heart: 'Draw a heart for me', again: 'Start again', done: 'Keep it', kept: '“I’m keeping that one. You’ll see.”', hold: 'Hold my hand', count: '“One minute left. Hold my hand until midnight.”', wait: '“I’ll wait. I’m not doing midnight without you.”', look: 'And the one you drew.', read: 'There’s a letter under the blanket', to: 'Happy New Year, {to}', keep: 'Keep it', ask: 'What do we do first in 2027?', first: 'Let’s do this one first: {x}. Happy New Year ♥', same: 'Happy New Year! Best midnight I’ve had. Now come here.', love: 'Happy New Year, {to}.' },
  hi: { msg: 'So gaye kya? Bahar aao. Tumhari jagah rakhi hai.', go: 'Bahar jao', late: '11:52 baje hain. Saal abhi khatam nahi hua.', here: '“Midnight par hum saath nahi the. Isliye maine bacha kar rakha.”', sit: 'Baith jao', warm: '“Haan. Ab New Year ho sakta hai.”', l0: '“Saal khatam hone se pehle, teen cheezein jo hamesha saath rahengi.”', light: 'Lantern jalao', next: 'Udne do', gone: 'Yeh saari raat wahin rahenge.', spark: '“Yeh lo, phuljhadi. Mere liye kuch banao.”', how: 'Aasmaan mein kahin bhi draw karo', heart: 'Mere liye heart banao', again: 'Phir se', done: 'Rakh lo', kept: '“Yeh mere paas rahega. Abhi dekhna.”', hold: 'Haath pakdo', count: '“Ek minute bacha hai. Midnight tak haath pakad kar rakho.”', wait: '“Koi jaldi nahi. Tumhare bina midnight nahi.”', look: 'Aur jo tumne banaya tha.', read: 'Kambal ke neeche ek letter hai', to: 'Happy New Year, {to}', keep: 'Rakh liya', ask: '2027 mein sabse pehle kya karein?', first: 'Sabse pehle yeh karte hain: {x}. Happy New Year ♥', same: 'Happy New Year! Sabse achha midnight. Ab yahan aao.', love: 'Happy New Year, {to}.' },
};
// Hinglish lines stay neutral, so they fit whoever made the gift
// A heart the right shape on any screen, for people who can’t or don’t want to draw
const heartOn = w => { const r = Math.min(w.W, w.H) * .25, y = w.H > w.W ? .4 : .38; return [...Array(61)].map((_, i) => { const a = i / 60 * 6.2832; return [(w.cx + Math.sin(a) ** 3 * r) / w.W, y - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 * r / w.H]; }); };
const even = (strokes, n) => { const all = []; let len = 0; for (const q of strokes) for (let i = 1; i < q.length; i++) len += Math.hypot(q[i][0] - q[i - 1][0], (q[i][1] - q[i - 1][1]) * 1.8); const step = Math.max(.004, len / n); for (const q of strokes) { let left = 0; for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [c, d] = q[i], l = Math.hypot(c - a, (d - b) * 1.8); let p = left; for (; p < l; p += step) all.push([a + (c - a) * p / l, b + (d - b) * p / l]); left = p - l; } } return { all, len }; };

const wire = form => {
  if (form.dataset.on) return; form.dataset.on = 1;
  const fill = () => { const L = IDEAS[form.lang.value] || IDEAS.en, all = [IDEAS.en, IDEAS.hi]; for (const k of KEYS) { const e = form.elements[k], mine = e.value.trim() && !all.some(x => x[k].includes(e.value)); ideas[k].splice(0, 9, ...L[k]); if (!mine) e.value = L[k][0]; } };
  form.lang.addEventListener('change', fill); fill();
};
let still;
const scene = el => {
  const form = document.querySelector('#form'), first = el.closest('.first'); if (form) wire(form);
  const draw = () => { still?.stop(); el.innerHTML = '<canvas></canvas>'; const d = form ? Object.fromEntries(new FormData(form)) : {}; still = World(el.firstChild, d, { start: first ? { z: 0, buzz: 1 } : { z: 1, sit: 1, wrap: 1, lean: 1 }, centre: true }); };
  if (!first && el._on) return; draw(); if (!first) { el._on = 1; form.addEventListener('change', e => { if (/^[ls][ab]$/.test(e.target.name)) draw(); }); }
};

MAKE({
  kind: 'midnight', time: 'three minutes', photos: 3, store: true, scene, ideas, hello: 'someone’s waiting outside', again: 'Make one for someone',
  fields: [...['la', 'lb'].map(id => ({ id, max: 6 })), { id: 'sa', max: 1 }, { id: 'sb', max: 1 }, { id: 'lang', max: 2 }, ...['c1', 'c2', 'c3'].map(id => ({ id, max: 5000 })), { id: 'letter', max: 5000 }, ...['p1', 'p2', 'p3'].map(id => ({ id, max: 5000 }))],
  sample: () => ({ to: 'Meera', from: 'Kabir', on: '', n: 12, la: 'long', lb: 'short', sa: '2', sb: '3', lang: 'en', ...Object.fromEntries(KEYS.map(k => [k, IDEAS.en[k][0]])), pics: [{ url: '../cake/sample-1.jpg' }, { url: '../puzzle/sample.jpg' }, null] }),
  message: d => d.lang === 'hi' ? `${d.to}, midnight par hum saath nahi the. Yeh kholo, sound on rakhna.` : `${d.to}, we missed midnight together. I saved it for you. Keep the sound on.`,
  reply: d => (SAY[d.lang] || SAY.en).same,
  bigger: 'Want one with your voice, your own roof and the two of you drawn from a photo? <a href="../?gift=other#order">Order a custom one</a>.',
  play: async g => {
    const { d, stage, esc, note, live, pic, calm } = g, T = SAY[d.lang] || SAY.en, t = s => s.replace(/\{(\w+)\}/g, (_, k) => d[k]); still?.stop(); const pause = ms => new Promise(r => setTimeout(r, ms));
    stage.className = ''; stage.innerHTML = `<div class="night"><canvas class="world"></canvas><canvas class="sky"></canvas><h2 role="status"></h2><div class="do"></div></div>`; scrollTo(0, 0);
    const s = stage.firstChild, h = s.querySelector('h2'), act = s.querySelector('.do'), w = World(s.querySelector('.world'), d, { start: { z: 0, buzz: 1 } }), cv = s.querySelector('.sky'); w.fire = cv; document.fonts.load('700 40px Figtree').catch(() => {});
    const say = (x, cls = '') => { h.className = ''; void h.offsetWidth; h.className = `new ${cls} ${x.length > 58 ? 'long' : ''}`; h.innerHTML = `<span>${esc(x)}</span>`; }, hush = () => { h.innerHTML = ''; };
    const button = (x, alt = '') => new Promise(r => { const b = document.createElement('button'); b.type = 'button'; b.className = alt || 'go'; b.textContent = x; b.onclick = () => { act.innerHTML = ''; r(x); }; act.append(b); act.classList.remove('new'); void act.offsetWidth; act.classList.add('new'); if (!alt) b.focus({ preventScroll: true }); });
    // Long messages open on a paper note that scrolls
    const paper = (html, x) => new Promise(r => { const o = document.createElement('div'); o.className = 'note'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.innerHTML = `<div tabindex="-1">${html}<button class="go" type="button">${esc(x)}</button></div>`; s.append(o); o.firstChild.focus({ preventScroll: true }); o.querySelector('button').onclick = () => { o.remove(); r(); }; });
    // A slow music box under everything. It gets fuller as the night goes on.
    const bars = [[196, 392, 494, 587], [165, 392, 494, 659], [131, 392, 523, 659], [147, 370, 440, 587]]; let bar = 0, full = 0; const music = () => { if (!live() || !s.isConnected) return; const c = bars[bar % 4]; note(c[0] / 2, 0, 3.6, .07, 'triangle'); note(c[0], 0, 3, .035); c.slice(1).forEach((f, i) => note(f * 2, .15 + i * .42, 1.9, .028, 'triangle')); if (full) { note(c[3] * 2, 1.6, 1.8, .03, 'triangle'); note(c[2], 2.1, 1.6, .03); } bar++; setTimeout(music, 3200); };
    const bell = (f = 440, v = .1) => { note(f, 0, 2.6, v, 'triangle'); note(f * 2.01, 0, 1.6, v * .4); note(f * 2.98, 0, .9, v * .2); };

    // 1. The room. A phone lights up.
    await pause(700); if (!live()) return; for (const q of [0, .22]) note(150, q, .16, .14, 'square'); note(1175, .1, .5, .05, 'triangle'); h.className = 'new text'; h.innerHTML = `<span><b>${esc(d.from)}</b>${esc(T.msg)}</span>`;
    await button(T.go); if (!live()) return; w.s.buzz = 0; say(T.late); music();
    await w.to('z', 1, 4600); if (!live()) return;
    // 2. The roof
    say(t(T.here)); await pause(600); if (!live()) return; await button(T.sit); if (!live()) return; hush(); note(330, 0, .8, .06, 'triangle'); await w.to('sit', 1, 1100); note(494, 0, 1, .06, 'triangle'); await w.to('wrap', 1, 1300); if (!live()) return; say(T.warm); await w.to('lean', .55, 1500); await pause(1500); if (!live()) return;
    // 3. Three lanterns
    const caps = [d.c1, d.c2, d.c3].map((c, i) => [c, pic(i)]).filter(([c, p]) => c || p);
    if (caps.length) { say(T.l0); for (const [c, p] of caps) { await button(T.light); if (!live()) return; hush(); note(220, 0, 1.2, .05); [392, 494, 587, 784].forEach((f, i) => note(f, .3 + i * .22, 1.4, .05, 'triangle')); const l = await w.lantern(p); await l.up(); if (!live()) return; if (c.length > 90 || c.includes('\n')) { await pause(900); if (!live()) return; await paper(`${p ? `<img src="${p}" alt="">` : ''}<p>${esc(c)}</p>`, T.next); } else { say(c || '♥'); await button(T.next); } if (!live()) return; hush(); note(784, 0, 1.6, .05, 'triangle'); note(1175, .2, 1.8, .035, 'triangle'); const fly = l.away(); await (c === caps.at(-1)[0] ? fly : pause(900)); } say(T.gone); await pause(1900); if (!live()) return; }
    // 4. The sparkler
    full = 1; say(T.spark); let mine = []; const start = act.cloneNode(false);
    await new Promise(end => {
      let q = null, id = null, size = 0; const at = e => { const b = s.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
      const offer = () => { act.innerHTML = ''; if (!size) { act.innerHTML = `<p class="how">${esc(T.how)}</p>`; button(T.heart, 'alt').then(async () => { if (!live()) return; hush(); const line = [], DRAWN = heartOn(w); w.strokes.push(line); for (let i = 0; i < DRAWN.length; i++) { if (!live()) return; line.push(DRAWN[i]); w.tip = DRAWN[i]; if (!calm) await new Promise(r => setTimeout(r, 26)); } w.tip = null; size = 1; offer(); }); } else { button(T.done).then(finish); button(T.again, 'alt').then(() => { w.strokes.length = 0; size = 0; offer(); }); } };
      const down = e => { if (e.target.closest('button') || id !== null) return; e.preventDefault(); id = e.pointerId; try { s.setPointerCapture(id); } catch {} q = [at(e)]; w.strokes.push(q); w.tip = q[0]; hush(); act.style.visibility = 'hidden'; };
      const move = e => { if (e.pointerId !== id) return; for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = at(x), o = q.at(-1); if (Math.hypot(p[0] - o[0], p[1] - o[1]) > .004) q.push(p); } w.tip = q.at(-1); if (Math.random() < .12) note(1800 + Math.random() * 1600, 0, .05, .012); };
      const up = e => { if (e.pointerId !== id) return; id = null; w.tip = null; act.style.visibility = ''; size = even(w.strokes, 100).len > .25 ? 1 : 0; offer(); if (!size) { w.strokes.length = 0; say(T.spark); } };
      const finish = () => { s.onpointerdown = s.onpointermove = s.onpointerup = s.onpointercancel = null; s.classList.remove('draw'); mine = even(w.strokes, 210).all; end(); };
      s.classList.add('draw'); s.onpointerdown = down; s.onpointermove = move; s.onpointerup = s.onpointercancel = up; offer();
    });
    if (!live()) return; say(T.kept); w.s.ink = 1; await pause(900); await w.to('ink', 0, 1100); w.strokes.length = 0; await pause(500); if (!live()) return;
    // 5. Hands held until midnight
    say(T.count); act.innerHTML = `<button class="alt hold" type="button">${esc(T.hold)}</button>`; w.to('lean', 1, 6000);
    await new Promise(end => {
      let on = false, got = 0, last = 0, shown = 11, told = false; const NEED = 10;
      const tick = ms => { if (!live() || !s.isConnected) return off(); const v = ms / 1000, dt = Math.min(.1, v - (last || v)); last = v; if (on) { got += dt; const n = Math.ceil(NEED - got); if (n < shown && n > 0) { shown = n; say(String(n), 'num'); bell(n > 3 ? 392 : 523, .09); w.flash('#8fb2ff', .25); navigator.vibrate?.(18); } } if (got >= NEED) { off(); end(); return; } requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      const press = e => { if (e.button) return; e.preventDefault?.(); on = true; told = false; s.classList.add('held'); if (shown < 11) say(String(shown), 'num'); }, leave = () => { if (!on) return; on = false; s.classList.remove('held'); if (!told) { told = true; say(T.wait); } };
      const kd = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(e); }, ku = e => { if (e.key === ' ' || e.key === 'Enter') leave(); }, list = [['pointerup', leave], ['pointercancel', leave], ['blur', leave], ['keydown', kd], ['keyup', ku]];
      const off = () => { on = false; s.onpointerdown = s.oncontextmenu = null; list.forEach(([a, b]) => removeEventListener(a, b)); }; s.onpointerdown = press; s.oncontextmenu = e => e.preventDefault(); list.forEach(([a, b]) => addEventListener(a, b));
    });
    if (!live()) return; s.classList.remove('held'); act.innerHTML = ''; hush();
    // 6. Midnight
    const sky = Sky(cv), FL = ['#ffd257', '#ff7d9c', '#7ef0c6', '#8fc7ff', '#ffa04d'], boom = (c, a = 1) => { w.flash(c || FL[Math.random() * 5 | 0], a); note(58, 0, .6, .3, 'triangle'); note(92, .01, .35, .16, 'triangle'); for (let i = 0; i < 6; i++) note(1900 + i * 340, .1 + i * .05, .07, .011); };
    const fill = n => { for (let i = 0; i < (calm ? 1 : n); i++) setTimeout(() => { if (live() && cv.isConnected) { const c = FL[Math.random() * 5 | 0]; sky.spark((.08 + Math.random() * .84) * sky.W, (.06 + Math.random() * .44) * sky.H, c, 50, .8 + Math.random() * .5); w.flash(c, .6); if (i % 2) note(64, 0, .4, .13, 'triangle'); } }, i * 230); };
    const put = fn => new Promise(r => sky.rocket(sky.W / 2, sky.H * .32, () => { boom(); r(fn()); }));
    w.to('lamp', .25, 1500); w.to('tilt', 1, 3200); bell(523, .12); bell(784, .08);
    let drop; const let_go = () => { drop(); return pause(calm ? 1700 : 0); }; w.clear(); drop = await put(() => sky.text('2027', { y: .32, max: .2 })); fill(7); await pause(2600); if (!live()) return; await let_go(); if (!live()) return; drop = await put(() => sky.text(d.to, { y: .32, max: .17 })); fill(5); await pause(2700); if (!live()) return; drop();
    if (mine.length > 3) { say(T.look, 'low'); drop = await put(() => sky.drawing(mine, .32)); fill(4); await pause(3200); if (!live()) return; await let_go(); if (!live()) return; } drop = await put(() => sky.shape('heart', '#ff7d9c', .32)); fill(9); await pause(2400); if (!live()) return; drop(); hush(); w.to('lamp', 1, 1800); await w.to('tilt', 0, 2600); if (!live()) return;
    // 7. The letter, then the year ahead
    if (d.letter) { await button(T.read); if (!live()) return; note(880, 0, .9, .05, 'triangle'); await paper(`<h3>${esc(t(T.to))}</h3><p>${esc(d.letter)}</p><p><b>${esc(d.from)}</b></p>`, T.keep); if (!live()) return; }
    const plans = [d.p1, d.p2, d.p3].filter(Boolean); w.stop();
    g.end(plans.length ? `<h2>${esc(T.ask)}</h2><div class="answers" role="group" aria-label="${esc(T.ask)}">${plans.map(p => `<button type="button" aria-pressed="false" data-answer="${esc(T.first.replace('{x}', () => p))}">${esc(p)}</button>`).join('')}</div>` : `<h2>${esc(t(T.love))}</h2><p><b>${esc(d.from)}</b></p>`);
  },
});
})();
