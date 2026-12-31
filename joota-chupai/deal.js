// The deal happens face to face: one phone is held between both sides, the screen turns to whoever's turn it is, and both thumbs seal it.
// If the two sides are apart, a link carries the same deal back and forth instead.
// All of it travels after the # in the link, so nothing typed here reaches the server. Anyone can edit a link, so it is checked in read().
(() => {
let W = WORDS.en; // the lines in the chosen language
const P = window.PAPER, $ = s => document.querySelector(s), desk = $('#desk'), view = $('#view'), cv = $('#paper'), ui = $('#ui'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), track = (n, v) => window.count?.(n, v), wait = ms => new Promise(r => setTimeout(r, ms));
const HOME = location.origin + location.pathname, MAX = 999999999, ROUNDS = 8, tidy = (s, n) => String(s ?? '').trim().replace(/\s+/g, ' ').slice(0, n);
const pick = n => { const a = W.rules.map((_, i) => i), o = []; while (o.length < n) o.push(...a.splice(Math.floor(Math.random() * a.length), 1)); return o; };
const fresh = () => ({ b: 'Meera', g: 'Arjun', s: 'Riya', rules: [1, 2, 7, 3], own: '', hi: W === WORDS.hi, offers: [[21000, 0]], stamped: false, signed: false });
let d = fresh(), press = null;
// `here` means both sides share this screen. `still` stops it turning, for people standing side by side.
let here = false, still = false; const small = () => matchMedia('(max-width:899px)').matches, play = v => { document.body.classList.toggle('play', v); if (v) scrollTo(0, 0); }, face = groom => desk.classList.toggle('flip', here && !still && small() && groom);

/* links */
const pack = () => HOME + '#' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([1, d.b, d.g, d.s, d.rules, d.own, d.offers, d.signed ? 1 : 0, d.hi ? 1 : 0])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const speak = hi => { W = hi ? WORDS.hi : WORDS.en; d.hi = hi; $('#desk h1').textContent = W.h1; ui.lang = hi ? 'hi-Latn' : 'en'; try { localStorage.setItem('deal-lang', hi ? 'hi' : 'en'); } catch {} };
const read = () => { try {
  const [v, b, g, s, rules, own, offers, signed, hi] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
  const o = { b: tidy(b, 16), g: tidy(g, 16), s: tidy(s, 20), rules, own: tidy(own, 70), offers, stamped: true, signed: signed === 1, hi: hi === 1 };
  const good = v === 1 && o.b && o.g && o.s && Array.isArray(rules) && rules.length === 4 && rules.every(i => Number.isInteger(i) && WORDS.en.rules[i]) && Array.isArray(offers) && offers.length && offers.length <= ROUNDS && offers.every(x => Array.isArray(x) && Number.isInteger(x[0]) && x[0] > 0 && x[0] <= MAX && Number.isInteger(x[1]) && WORDS.en.says[0][x[1]]);
  return good ? o : null;
} catch { return null; } };
const kept = { get: () => { try { return localStorage.getItem('deal-here'); } catch { return null; } }, set: v => { try { v ? localStorage.setItem('deal-here', v) : localStorage.removeItem('deal-here'); } catch {} } }; // a deal survives a closed tab
const mine = { get: () => { try { return localStorage.getItem('deal'); } catch { return null; } }, set: v => { try { localStorage.setItem('deal', v); } catch {} } };

/* sound */
let ac; const wake = () => { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch {} };
const thud = (v = 1) => { navigator.vibrate?.(50); if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(42, t + .16); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .32); const n = ac.createBufferSource(), z = ac.createBuffer(1, 2600, ac.sampleRate), c = z.getChannelData(0), h = ac.createGain(); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 3; n.buffer = z; h.gain.value = v * .45; n.connect(h).connect(ac.destination); n.start(t); };
const dhol = () => { if (!ac) return; [0, .16, .3, .46, .6, .68, .76, .92].forEach((s, i) => setTimeout(() => thud(i % 3 ? .45 : .9), s * 1000)); };

/* the paper: on a phone the view moves to the part being talked about */
let spot = null; const SPOTS = { names: 800, price: 1080, rules: 1395, thumb: 1690 };
const aim = () => {
  const wide = matchMedia('(min-width:900px)').matches, w = view.clientWidth, h = view.clientHeight, full = Math.min(w, h * 1080 / 1920), k = spot && !wide ? Math.min(w, 560) : full, tall = k * 1920 / 1080;
  const y = spot && !wide ? Math.min(0, Math.max(h - tall, h / 2 - SPOTS[spot] / 1920 * tall)) : (h - tall) / 2; cv.style.width = k + 'px'; cv.style.transform = `translate(${(w - k) / 2}px,${y}px)`;
};
const draw = () => P.draw(cv, d, press || {}); new ResizeObserver(aim).observe(view);
const far = document.createElement('div'); far.id = 'far'; desk.insertBefore(far, view);
const show = (html, where = null) => { desk.classList.remove('both'); far.innerHTML = ''; spot = where; ui.innerHTML = html; aim(); draw(); ui.querySelector('h2')?.focus({ preventScroll: true }); };
const on = (s, f, ev = 'click') => ui.querySelectorAll(s).forEach(e => e.addEventListener(ev, x => { wake(); f(x.currentTarget, x); }));
const say = t => { const n = ui.querySelector('.note'); if (n) n.textContent = t; };
const jolt = () => { if (calm) return; view.classList.remove('jolt'); void view.offsetWidth; view.classList.add('jolt'); };

/* making one */
const who = () => {
  show(`<div class="lang" role="group" aria-label="Language"><button data-l="" aria-pressed="${!d.hi}">English</button><button data-l="1" aria-pressed="${d.hi}">Hinglish</button></div><h2 tabindex="-1">${W.who}</h2><div class="two"><label>${W.groom}<input name="g" maxlength="16" value="${esc(d.g)}" autocomplete="off"></label><label>${W.bride}<input name="b" maxlength="16" value="${esc(d.b)}" autocomplete="off"></label></div><label>${W.thief}<input name="s" maxlength="20" value="${esc(d.s)}" autocomplete="off"></label><p class="note" role="status"></p><button class="go">${W.toPrice}</button>`, 'names');
  on('[data-l]', b => { speak(!!b.dataset.l); who(); }); on('input', e => { d[e.name] = tidy(e.value, e.maxLength); draw(); }, 'input'); on('input', e => e.select(), 'focus');
  on('.go', () => { const e = [...ui.querySelectorAll('input')].find(i => !tidy(i.value, 20)); if (e) { say(W.names); return e.focus(); } price(); });
};
const price = () => {
  show(`<h2 tabindex="-1">${W.pay(esc(d.g))}</h2><label>${W.opening}<input name="n" inputmode="numeric" maxlength="13" value="${d.offers[0][0].toLocaleString('en-IN')}" autocomplete="off"></label><div class="chips">${[5101, 21000, 51000, 1000001].map(n => `<button type="button" data-n="${n}">${P.rs(n)}</button>`).join('')}</div><p class="note" role="status">${W.silly}</p><button class="go">${W.toRules}</button><button class="plain">${W.back}</button>`, 'price');
  const i = ui.querySelector('input'), set = n => { d.offers = [[Math.min(MAX, n), 0]]; draw(); };
  on('input', () => { const n = Number(i.value.replace(/\D/g, '')); i.value = n ? n.toLocaleString('en-IN') : ''; if (n) set(n); }, 'input'); on('[data-n]', b => { set(+b.dataset.n); i.value = d.offers[0][0].toLocaleString('en-IN'); });
  on('.go', () => { if (!i.value) { say(W.noPrice); return i.focus(); } rules(); }); on('.plain', who);
};
const rules = () => {
  show(`<h2 tabindex="-1">${W.terms}</h2><label>${W.own}<input name="o" maxlength="70" value="${esc(d.own)}" placeholder="${W.ownEg}" autocomplete="off"></label><button class="go two" id="mix">${W.mix}</button><button class="go" id="next">${W.official}</button><button class="plain">${W.back}</button>`, 'rules');
  on('input', e => { d.own = tidy(e.value, 70); draw(); }, 'input'); on('#mix', () => { d.rules = pick(4); thud(.3); draw(); }); on('#next', () => sign(0)); on('.plain', price);
};

/* the thumb: hold it down and the print fills in */
const sign = side => {
  const mine = side === 1, name = mine ? d.g : d.s;
  show(`<h2 tabindex="-1">${side && !mine ? W.seal(esc(name)) : W.put(esc(name))}</h2><button class="pad" aria-label="${W.signAs(esc(name))}"><span></span></button><p class="note" role="status">${W.hold}</p><button class="plain">${W.back}</button>`, 'thumb');
  const pad = ui.querySelector('.pad'), T = 900; let t0 = 0, raf = 0, over = false;
  const finish = async () => { if (over) return; over = true; cancelAnimationFrame(raf); press = null; if (side) d.signed = true; else d.stamped = true; draw(); thud(1.2); jolt(); track(side || d.offers.length > 1 ? 'contract_signed' : 'contract_stamped', { rounds: d.offers.length }); pad.disabled = true; await wait(calm ? 400 : 1000); d.signed ? deal() : meet(); };
  const tick = t => { const k = Math.min(1, (t - t0) / T); press = { press: side ? 1 : 0, ink: k }; pad.style.setProperty('--k', k); draw(); if (k >= 1) return finish(); raf = requestAnimationFrame(tick); };
  const down = e => { if (over) return; e.preventDefault(); wake(); try { pad.setPointerCapture(e.pointerId); } catch {} t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
  const up = () => { if (over || !t0) return; t0 = 0; cancelAnimationFrame(raf); press = null; pad.style.setProperty('--k', 0); draw(); say(W.longer); };
  pad.addEventListener('pointerdown', down); for (const e of ['pointerup', 'pointercancel']) pad.addEventListener(e, up); pad.addEventListener('contextmenu', e => e.preventDefault());
  pad.addEventListener('click', e => { if (e.detail === 0) { wake(); finish(); } }); // keyboard and screen readers sign with one press
  on('.plain', () => { over = true; cancelAnimationFrame(raf); press = null; d.offers.length > 1 || side ? turn() : rules(); });
};

/* sending it across */
const other = () => d.offers.length % 2 ? d.g : d.s; // whose turn it is after the last price
const letter = () => { const [n, l] = d.offers.at(-1), p = P.rs(n), L = W.letter; return d.signed ? L.done(d.g, p) : d.offers.length === 1 ? L.first(d.g, d.s, p) : d.offers.length % 2 ? L.bride(W.says[0][l], d.s, p, d.g) : L.groom(W.says[1][l], d.g, p, d.s); };
// Sharing has to start inside the tap. Without a share menu, the message is copied instead.
const pass = async () => { const msg = letter() + pack(); mine.set(pack().split('#')[1]); track('contract_sent', { rounds: d.offers.length }); if (navigator.share) { try { await navigator.share({ text: msg }); return say(W.sent); } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(msg); say(W.copied(other())); } catch { say(msg); } };
let file = null; const make = () => cv.toBlob(b => { file = new File([b], 'joota-chupai-contract.jpg', { type: 'image/jpeg' }); }, 'image/jpeg', .92);
const picture = async () => {
  if (!file) return say(W.wet); track('contract_saved', { signed: d.signed }); const s = { files: [file] }; if (/Android/.test(navigator.userAgent)) s.text = `${W.make} ${HOME}`;
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.(s)) { try { return await navigator.share(s); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say(W.saved);
};
// the contract is stamped: go and find the groom
const meet = () => {
  show(`<h2 tabindex="-1">${W.find(esc(d.g))}</h2><p>${small() ? W.flat : W.sit}</p><button class="go" id="now">${W.start(esc(d.g))}</button><button class="go two" id="send">${W.apart}</button><p class="note" role="status"></p><div class="row"><button class="plain" id="print">${W.print}</button><button class="plain" id="pic">${W.picture}</button><button class="plain" id="new">${W.again}</button></div>`); tools();
  on('#now', () => { here = true; kept.set(pack().split('#')[1]); track('contract_face_to_face'); play(true); turn(); });
};
const tools = () => { file = null; make(); on('#send', pass); on('#pic', picture); on('#print', () => { track('contract_printed'); print(); }); on('#new', () => { if (location.hash) { history.pushState(null, '', location.pathname); } d = fresh(); here = false; kept.set(''); play(false); face(false); who(); }); };
const send = () => { show(`<h2 tabindex="-1">${W.back2(esc(other()))}</h2><p>${W.back2p}</p><button class="go" id="send">${W.sendTo(esc(other()))}</button><p class="note" role="status"></p><div class="row"><button class="plain" id="pic">${W.picture}</button><button class="plain" id="new">${W.again}</button></div>`); tools(); };

/* the other side opens it */
const turn = () => {
  const n = d.offers.length, [p, l] = d.offers.at(-1), groom = n % 2 === 1; face(groom); const name = groom ? d.g : d.s, end = n >= ROUNDS || (n > 1 && Math.abs(d.offers.at(-1)[0] - d.offers.at(-2)[0]) < 200);
  show(`<h2 tabindex="-1">${n === 1 ? W.danger(esc(name)) : W.now(esc(name), P.rs(p))}</h2><p>${n === 1 ? W[here ? 'has' : 'will'](esc(d.s), P.rs(p)) : W.quote(esc(W.says[groom ? 0 : 1][l]), esc(groom ? d.s : d.g))}${end ? ' ' + W.last : ''}</p>${end ? '' : `<button class="go" id="bar">${groom ? W.bargain : W.more}</button>`}<button class="go${end ? '' : ' two'}" id="sig">${groom ? W.sign(P.rs(p)) : W.accept(P.rs(p))}</button>${here ? `<div class="row">${small() ? `<button class="plain" id="still">${still ? W.turns : W.still}</button>` : ''}<button class="plain" id="new">${W.again}</button></div>` : ''}`);
  if (here) { on('#new', () => { d = fresh(); here = false; kept.set(''); play(false); face(false); who(); }); on('#still', () => { still = !still; turn(); }); }
  // When her side accepts, the groom already named this price, so his thumb goes on too.
  on('#bar', bargain); on('#sig', () => here && small() ? both(groom ? 1 : 1.5) : groom ? sign(1) : sign(1.5));
};
// Prices people really say out loud: they end in one, for luck.
const LUCKY = [11, 51, 101, 251, 501, 1101, 2101, 3101, 5101, 7101, 11001, 15001, 21001, 25001, 31001, 41001, 51001, 75001, 101001, 151001, 251001, 501001, 1000001, 2100001, 5100001, 10000001, 51000001, 100000001];
const bargain = () => {
  const groom = d.offers.length % 2 === 1, last = d.offers.at(-1)[0], prev = d.offers.at(-2)?.[0], lo = groom ? (prev || Math.max(0, Math.round(last * .008))) : last, hi = groom ? last : prev, keep = d.offers, fit = n => Math.max(lo + 1, Math.min(hi - 1, n));
  let all = LUCKY.filter(n => n > lo && n < hi); if (all.length < 4) all = [...new Set([...all, ...[.2, .4, .6, .8].map(k => fit(Math.round((lo + (hi - lo) * k) / 100) * 100 + 1))])].sort((a, b) => a - b);
  const some = all.length > 6 ? [...Array(6)].map((_, i) => all[Math.round(i * (all.length - 1) / 5)]) : all, step = [10, 50, 100, 500, 1000, 5000, 10000, 100000, 1000000].findLast(s => s <= Math.max(10, (hi - lo) / 15)); let line = Math.floor(Math.random() * 6), now = some[groom ? Math.min(1, some.length - 1) : Math.max(0, some.length - 2)];
  const put = () => { d.offers = [...keep, [now, line]]; draw(); const o = ui.querySelector('output'); if (o) o.textContent = P.rs(now); ui.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === now)); };
  put(); show(`<h2 tabindex="-1">${groom ? W.really : W.down}</h2><div class="step"><button data-by="-1" aria-label="${W.less}">−</button><output>${P.rs(now)}</output><button data-by="1" aria-label="${W.plus}">+</button></div><div class="chips six">${some.map(n => `<button type="button" data-n="${n}">${P.rs(n)}</button>`).join('')}</div><button class="go two" id="why">${groom ? W.excuse : W.insult}</button><button class="go" id="ok">${here ? W.say : W.cross}</button><button class="plain">${W.back}</button>`, 'price'); put();
  on('[data-n]', b => { now = +b.dataset.n; put(); }); on('[data-by]', b => { now = fit(Math.round((now - 1) / step + +b.dataset.by) * step + 1); put(); }); on('#why', () => { line = (line + 1) % 6; thud(.25); put(); }); on('.plain', () => { d.offers = keep; turn(); });
  on('#ok', async b => { if (b.disabled) return; b.disabled = true; thud(1); jolt(); track('contract_countered', { round: d.offers.length, here }); if (here) kept.set(pack().split('#')[1]); await wait(calm ? 300 : here ? 1100 : 550); here ? turn() : send(); });
};

/* face to face, the deal is sealed by both sides at once: one thumb at each end of the phone */
const both = side => {
  face(false); show(`<button class="pad" data-i="0" aria-label="${W.signAs(esc(d.s))}"><span></span></button><h2 tabindex="-1">${W.thumb(esc(d.s))}</h2><p class="note" role="status">${W.both}</p><div class="row"><button class="plain" id="back">${W.back}</button><button class="plain" id="one">${W.one}</button></div>`, 'price');
  far.innerHTML = `<button class="pad" data-i="1" aria-label="${W.signAs(esc(d.g))}"><span></span></button><h2>${W.thumb(esc(d.g))}</h2>`; desk.classList.add('both'); aim();
  const pads = [...desk.querySelectorAll('.pad')], held = {}, T = 1300; let t0 = 0, raf = 0, over = false; const fill = k => pads.forEach(p => p.style.setProperty('--k', k));
  const finish = async () => { over = true; press = null; d.signed = true; draw(); thud(1.3); jolt(); track('contract_signed', { rounds: d.offers.length, here: true }); await wait(calm ? 400 : 1100); deal(); };
  const tick = t => { if (over) return; const k = Math.min(1, (t - t0) / T); press = { press: 1, ink: k }; fill(k); draw(); if (k >= 1) return finish(); raf = requestAnimationFrame(tick); };
  const check = () => { if (over) return; cancelAnimationFrame(raf); if (held[0] && held[1]) { say(W.holdIt); t0 = performance.now(); raf = requestAnimationFrame(tick); } else { press = null; fill(0); draw(); say(held[0] ? W.you(d.g) : held[1] ? W.you(d.s) : W.both); } pads.forEach((p, i) => p.classList.toggle('on', !!held[p.dataset.i])); };
  for (const p of pads) { const i = p.dataset.i; p.addEventListener('pointerdown', e => { e.preventDefault(); wake(); try { p.setPointerCapture(e.pointerId); } catch {} held[i] = true; navigator.vibrate?.(20); check(); }); for (const e of ['pointerup', 'pointercancel']) p.addEventListener(e, () => { held[i] = false; check(); }); p.addEventListener('contextmenu', e => e.preventDefault()); p.addEventListener('click', e => { if (e.detail === 0) sign(side); }); }
  on('#back', () => { over = true; cancelAnimationFrame(raf); press = null; turn(); }); on('#one', () => { over = true; cancelAnimationFrame(raf); press = null; face(side === 1); sign(side); });
};
const deal = () => {
  const p = P.rs(d.offers.at(-1)[0]), met = here; here = false; kept.set(''); play(false); face(false); dhol(); confetti(); show(`<h2 tabindex="-1">${W.done(p)}</h2><p>${d.offers.length > 1 ? W.from(P.rs(d.offers[0][0]), esc(d.g)) : W.easy(esc(d.g))}${met ? W.photo : ''}</p><button class="go" id="pic">${W.family}</button>${met ? '' : `<button class="go two" id="send">${W.signed}</button>`}<p class="note" role="status"></p><p>${W.next} <a href="../shaadi/">${W.invite}</a></p><div class="row"><button class="plain" id="new">${W.another}</button><button class="plain" id="print">${W.printIt}</button><a class="plain" href="https://www.instagram.com/hellopitara/">@hellopitara</a></div>`); tools();
};
const waiting = () => { show(`<h2 tabindex="-1">${W.wait(esc(other()))}</h2><p>${W.waitP}</p><button class="go" id="send">${W.resend}</button><p class="note" role="status"></p><div class="row"><button class="plain" id="pic">${W.picture}</button><button class="plain" id="me">${W.iam(esc(other()))}</button><button class="plain" id="new">${W.again}</button></div>`); tools(); on('#me', turn); };
const confetti = () => { if (calm) return; const box = document.createElement('div'); box.className = 'rain'; box.setAttribute('aria-hidden', 'true'); const c = ['#ffb300', '#f4661b', '#b5305a', '#4a2f9e']; box.innerHTML = [...Array(46)].map((_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 4]};animation-delay:${Math.random() * .9}s;animation-duration:${1.8 + Math.random() * 1.6}s"></i>`).join(''); desk.append(box); setTimeout(() => box.remove(), 4600); };

const open = () => { const got = read(); if (got) { d = got; speak(d.hi); document.body.classList.add('guest'); if (d.signed) return deal(); if (mine.get() === location.hash.slice(1)) return waiting(); track('contract_opened', { round: d.offers.length }); return turn(); } const old = location.hash.length > 1 ? null : kept.get(); if (old) { history.replaceState(null, '', '#' + old); const back = read(); history.replaceState(null, '', location.pathname); if (back) { d = back; speak(d.hi); here = true; document.body.classList.add('guest'); play(true); return turn(); } } let hi = false; try { hi = localStorage.getItem('deal-lang') === 'hi'; } catch {} speak(hi); d = fresh(); who(); if (location.hash.length > 1) say(W.cut); };
addEventListener('hashchange', () => location.reload()); addEventListener('popstate', () => location.reload());
P.ready.then(open);
})();
