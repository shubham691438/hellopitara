// The deal: the bride's side stamps a price, the groom signs or bargains, and the link carries everything back and forth.
// All of it travels after the # in the link, so nothing typed here reaches the server. Anyone can edit a link, so it is checked in read().
(() => {
const P = window.PAPER, $ = s => document.querySelector(s), desk = $('#desk'), view = $('#view'), cv = $('#paper'), ui = $('#ui'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), track = (n, v) => window.count?.(n, v), wait = ms => new Promise(r => setTimeout(r, ms));
const HOME = location.origin + location.pathname, MAX = 999999999, ROUNDS = 8, tidy = (s, n) => String(s ?? '').trim().replace(/\s+/g, ' ').slice(0, n);
const pick = n => { const a = P.RULES.map((_, i) => i), o = []; while (o.length < n) o.push(...a.splice(Math.floor(Math.random() * a.length), 1)); return o; };
const fresh = () => ({ b: 'Meera', g: 'Arjun', s: 'Riya', rules: [1, 2, 7, 3], own: '', offers: [[21000, 0]], stamped: false, signed: false });
let d = fresh(), press = null;

/* links */
const pack = () => HOME + '#' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([1, d.b, d.g, d.s, d.rules, d.own, d.offers, d.signed ? 1 : 0])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const read = () => { try {
  const [v, b, g, s, rules, own, offers, signed] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
  const o = { b: tidy(b, 16), g: tidy(g, 16), s: tidy(s, 20), rules, own: tidy(own, 70), offers, stamped: true, signed: signed === 1 };
  const good = v === 1 && o.b && o.g && o.s && Array.isArray(rules) && rules.length === 4 && rules.every(i => Number.isInteger(i) && P.RULES[i]) && Array.isArray(offers) && offers.length && offers.length <= ROUNDS && offers.every(x => Array.isArray(x) && Number.isInteger(x[0]) && x[0] > 0 && x[0] <= MAX && Number.isInteger(x[1]) && P.SAYS[0][x[1]]);
  return good ? o : null;
} catch { return null; } };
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
const show = (html, where = null) => { spot = where; ui.innerHTML = html; aim(); draw(); ui.querySelector('h2')?.focus({ preventScroll: true }); };
const on = (s, f, ev = 'click') => ui.querySelectorAll(s).forEach(e => e.addEventListener(ev, x => { wake(); f(x.currentTarget, x); }));
const say = t => { const n = ui.querySelector('.note'); if (n) n.textContent = t; };
const jolt = () => { if (calm) return; view.classList.remove('jolt'); void view.offsetWidth; view.classList.add('jolt'); };

/* making one */
const who = () => {
  show(`<h2 tabindex="-1">Whose shoes are in danger?</h2><div class="two"><label>Groom<input name="g" maxlength="16" value="${esc(d.g)}" autocomplete="off"></label><label>Bride<input name="b" maxlength="16" value="${esc(d.b)}" autocomplete="off"></label></div><label>Who will steal them?<input name="s" maxlength="20" value="${esc(d.s)}" autocomplete="off"></label><p class="note" role="status"></p><button class="go">Name the price</button>`, 'names');
  on('input', e => { d[e.name] = tidy(e.value, e.maxLength); draw(); }, 'input'); on('input', e => e.select(), 'focus');
  on('.go', () => { const e = [...ui.querySelectorAll('input')].find(i => !tidy(i.value, 20)); if (e) { say('Fill in all three names.'); return e.focus(); } price(); });
};
const price = () => {
  show(`<h2 tabindex="-1">What will ${esc(d.g)} pay?</h2><label>Opening price in ₹<input name="n" inputmode="numeric" maxlength="13" value="${d.offers[0][0].toLocaleString('en-IN')}" autocomplete="off"></label><div class="chips">${[5101, 21000, 51000, 1000001].map(n => `<button type="button" data-n="${n}">${P.rs(n)}</button>`).join('')}</div><p class="note" role="status">Start silly. They will bargain.</p><button class="go">Write the rules</button><button class="plain">Back</button>`, 'price');
  const i = ui.querySelector('input'), set = n => { d.offers = [[Math.min(MAX, n), 0]]; draw(); };
  on('input', () => { const n = Number(i.value.replace(/\D/g, '')); i.value = n ? n.toLocaleString('en-IN') : ''; if (n) set(n); }, 'input'); on('[data-n]', b => { set(+b.dataset.n); i.value = d.offers[0][0].toLocaleString('en-IN'); });
  on('.go', () => { if (!i.value) { say('Write a price first.'); return i.focus(); } rules(); }); on('.plain', who);
};
const rules = () => {
  show(`<h2 tabindex="-1">Set the terms</h2><label>Add your own rule (optional)<input name="o" maxlength="70" value="${esc(d.own)}" placeholder="Jiju pays for our Goa trip" autocomplete="off"></label><button class="go two" id="mix">Give me funnier rules</button><button class="go" id="next">Make it official</button><button class="plain">Back</button>`, 'rules');
  on('input', e => { d.own = tidy(e.value, 70); draw(); }, 'input'); on('#mix', () => { d.rules = pick(4); thud(.3); draw(); }); on('#next', () => sign(0)); on('.plain', price);
};

/* the thumb: hold it down and the print fills in */
const sign = side => {
  const mine = side === 1, name = mine ? d.g : d.s;
  show(`<h2 tabindex="-1">${esc(name)}, ${side && !mine ? 'press to seal the deal' : 'put your thumb here'}</h2><button class="pad" aria-label="Press and hold to sign as ${esc(name)}"><span></span></button><p class="note" role="status">Press and hold. It’s ink, so there’s no going back.</p><button class="plain">Back</button>`, 'thumb');
  const pad = ui.querySelector('.pad'), T = 900; let t0 = 0, raf = 0, over = false;
  const finish = async () => { if (over) return; over = true; cancelAnimationFrame(raf); press = null; if (side) d.signed = true; else d.stamped = true; draw(); thud(1.2); jolt(); track(side || d.offers.length > 1 ? 'contract_signed' : 'contract_stamped', { rounds: d.offers.length }); pad.disabled = true; await wait(calm ? 400 : 1000); d.signed ? deal() : send(); };
  const tick = t => { const k = Math.min(1, (t - t0) / T); press = { press: side ? 1 : 0, ink: k }; pad.style.setProperty('--k', k); draw(); if (k >= 1) return finish(); raf = requestAnimationFrame(tick); };
  const down = e => { if (over) return; e.preventDefault(); wake(); try { pad.setPointerCapture(e.pointerId); } catch {} t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
  const up = () => { if (over || !t0) return; t0 = 0; cancelAnimationFrame(raf); press = null; pad.style.setProperty('--k', 0); draw(); say('Hold a little longer.'); };
  pad.addEventListener('pointerdown', down); for (const e of ['pointerup', 'pointercancel']) pad.addEventListener(e, up); pad.addEventListener('contextmenu', e => e.preventDefault());
  pad.addEventListener('click', e => { if (e.detail === 0) { wake(); finish(); } }); // keyboard and screen readers sign with one press
  on('.plain', () => { over = true; cancelAnimationFrame(raf); press = null; d.offers.length > 1 || side ? turn() : rules(); });
};

/* sending it across */
const other = () => d.offers.length % 2 ? d.g : d.s; // whose turn it is after the last price
const letter = () => { const [n, l] = d.offers.at(-1), p = P.rs(n); return d.signed ? `Deal done! ${d.g} will pay ${p} for two shoes. See the signed contract: ` : d.offers.length === 1 ? `${d.g}, your shoes will not survive this wedding. ${d.s} wants ${p}. Sign the contract or bargain: ` : d.offers.length % 2 ? `“${P.SAYS[0][l]}” ${d.s} now wants ${p}. Your move, ${d.g}: ` : `“${P.SAYS[1][l]}” ${d.g} will pay ${p}. Your move, ${d.s}: `; };
// Sharing has to start inside the tap. Without a share menu, the message is copied instead.
const pass = async () => { const msg = letter() + pack(); mine.set(pack().split('#')[1]); track('contract_sent', { rounds: d.offers.length }); if (navigator.share) { try { await navigator.share({ text: msg }); return say('Sent. Now wait for the reply.'); } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(msg); say(`Message copied. Paste it to ${other()}.`); } catch { say(msg); } };
let file = null; const make = () => cv.toBlob(b => { file = new File([b], 'joota-chupai-contract.jpg', { type: 'image/jpeg' }); }, 'image/jpeg', .92);
const picture = async () => {
  if (!file) return say('Still drying. Try again in a second.'); track('contract_saved', { signed: d.signed }); const s = { files: [file] }; if (/Android/.test(navigator.userAgent)) s.text = `Make your own joota chupai contract, free: ${HOME}`;
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.(s)) { try { return await navigator.share(s); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say('Contract saved.');
};
const tools = () => { file = null; make(); on('#send', pass); on('#pic', picture); on('#print', () => { track('contract_printed'); print(); }); on('#new', () => { if (location.hash) { history.pushState(null, '', location.pathname); } d = fresh(); who(); }); };
const send = () => {
  const first = d.offers.length === 1; show(`<h2 tabindex="-1">${first ? `Now warn ${esc(d.g)}` : `Send it back to ${esc(other())}`}</h2><p>${first ? `${esc(d.g)} opens the link, then signs or bargains. Every refused price stays on the paper.` : 'They can sign it or fight for a better price.'}</p><button class="go" id="send">Send to ${esc(other())}</button><p class="note" role="status"></p><div class="row"><button class="plain" id="pic">Share the picture</button><button class="plain" id="print">Print</button><button class="plain" id="new">Start again</button></div>`); tools();
};

/* the other side opens it */
const turn = () => {
  const n = d.offers.length, [p, l] = d.offers.at(-1), groom = n % 2 === 1, name = groom ? d.g : d.s, end = n >= ROUNDS || (n > 1 && Math.abs(d.offers.at(-1)[0] - d.offers.at(-2)[0]) < 200);
  show(`<h2 tabindex="-1">${n === 1 ? `${esc(name)}, your shoes are in danger` : `${esc(name)}, the price is now ${P.rs(p)}`}</h2><p>${n === 1 ? `${esc(d.s)} will steal them at the wedding and wants <b>${P.rs(p)}</b>.` : `“${esc(P.SAYS[groom ? 0 : 1][l])}” says ${esc(groom ? d.s : d.g)}.`}${end ? ' This is the last round.' : ''}</p>${end ? '' : `<button class="go" id="bar">${groom ? 'Bargain' : 'Ask for more'}</button>`}<button class="go${end ? '' : ' two'}" id="sig">${groom ? `Sign and pay ${P.rs(p)}` : `Accept ${P.rs(p)}`}</button>`);
  // When her side accepts, the groom already named this price, so his thumb goes on too.
  on('#bar', bargain); on('#sig', () => groom ? sign(1) : sign(1.5));
};
const bargain = () => {
  const groom = d.offers.length % 2 === 1, last = d.offers.at(-1)[0], prev = d.offers.at(-2)?.[0], lo = groom ? (prev || Math.max(1, Math.round(last * .01))) : last, hi = groom ? last : prev, keep = d.offers, round = v => { const s = hi - lo > 20000 ? 1000 : hi - lo > 2000 ? 100 : 50, n = Math.round(v / s) * s + 1; return Math.max(lo + 1, Math.min(hi - 1, n)); };
  let line = Math.floor(Math.random() * 6), at = groom ? 12 : 72; const put = () => { d.offers = [...keep, [round(lo + (hi - lo) * at / 100), line]]; draw(); const o = ui.querySelector('output'); if (o) o.textContent = P.rs(d.offers.at(-1)[0]); };
  put(); show(`<h2 tabindex="-1">${groom ? 'What will you really pay?' : 'How much will you come down?'}</h2><label>Your price <output>${P.rs(d.offers.at(-1)[0])}</output><input type="range" min="2" max="98" value="${at}"></label><button class="go two" id="why">Change my excuse</button><button class="go" id="ok">Cross it out and send</button><button class="plain">Back</button>`, 'price');
  if (!groom) ui.querySelector('#why').textContent = 'Change my insult';
  on('input', e => { at = +e.value; put(); }, 'input'); on('#why', () => { line = (line + 1) % 6; thud(.25); put(); }); on('#ok', async () => { thud(1); jolt(); track('contract_countered', { round: d.offers.length }); await wait(calm ? 100 : 550); send(); }); on('.plain', () => { d.offers = keep; turn(); });
};
const deal = () => {
  const p = P.rs(d.offers.at(-1)[0]); dhol(); confetti(); show(`<h2 tabindex="-1">Deal done at ${p}</h2><p>${d.offers.length > 1 ? `It started at ${P.rs(d.offers[0][0])}. ${esc(d.g)} may keep both feet.` : `${esc(d.g)} didn’t even bargain. This family will remember.`}</p><button class="go" id="pic">Show the whole family</button><button class="go two" id="send">Send the signed deal</button><p class="note" role="status"></p><p>Next, let every guest join the shoe war. <a href="../shaadi/">Make a free wedding invite they can play</a></p><div class="row"><button class="plain" id="new">Make another</button><button class="plain" id="print">Print</button><a class="plain" href="https://www.instagram.com/hellopitara/">@hellopitara</a></div>`); tools();
};
const waiting = () => { show(`<h2 tabindex="-1">Waiting for ${esc(other())}</h2><p>You’ve sent this one. When they reply, open the new link they send you.</p><button class="go" id="send">Send it again</button><p class="note" role="status"></p><div class="row"><button class="plain" id="pic">Share the picture</button><button class="plain" id="me">I’m ${esc(other())}</button><button class="plain" id="new">Start again</button></div>`); tools(); on('#me', turn); };
const confetti = () => { if (calm) return; const box = document.createElement('div'); box.className = 'rain'; box.setAttribute('aria-hidden', 'true'); const c = ['#ffb300', '#f4661b', '#b5305a', '#4a2f9e']; box.innerHTML = [...Array(46)].map((_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 4]};animation-delay:${Math.random() * .9}s;animation-duration:${1.8 + Math.random() * 1.6}s"></i>`).join(''); desk.append(box); setTimeout(() => box.remove(), 4600); };

const open = () => { const got = read(); if (got) { d = got; document.body.classList.add('guest'); if (d.signed) return deal(); if (mine.get() === location.hash.slice(1)) return waiting(); track('contract_opened', { round: d.offers.length }); return turn(); } d = fresh(); who(); if (location.hash.length > 1) say('That link was cut short, so here’s a new contract.'); };
addEventListener('hashchange', () => location.reload()); addEventListener('popstate', () => location.reload());
P.ready.then(open);
})();
