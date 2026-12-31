// A case travels after the # in the link, so nothing typed here reaches the server. Anyone can edit a link, so read() checks it.
(() => {
const C = window.COURT, $ = s => document.querySelector(s), ui = $('#ui'), room = $('#room'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const HOME = location.origin + location.pathname, track = (n, v) => window.count?.(n, v), tidy = (s, n) => String(s ?? '').trim().replace(/\s+/g, ' ').slice(0, n);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KINDS = {
  crush: { name: 'My crush', crime: f => `stealing ${f}’s attention and refusing to give it back`, plan: ['One coffee with me, no phones', 'A long walk and one very good dessert'], ev: ['Laughed at my joke. It wasn’t even good', 'Smiled at me and ruined my whole Tuesday', 'Replied “haha” and I told three friends', 'Looks that nice on a Monday. On purpose', 'Remembered my coffee order. Who does that?'] },
  love: { name: 'My partner', crime: f => `stealing ${f}’s heart, and most of the fries`, plan: ['Dinner, dessert and holding my hand all the way home', 'Pizza in bed and you choose the film'], ev: ['Said “I’m not hungry”, then ate my fries', 'Ate the last slice. Blamed the dog. We have no dog', 'Steals the whole blanket at 3 am', 'Took my hoodie. It has never come home', 'Fell asleep in the film you chose', 'Makes every boring day better, without warning'] },
  friend: { name: 'My friend', crime: f => `being ${f}’s favourite person without a licence`, plan: ['Pizza, a terrible film and no talking about exes', 'Brunch with me, and you’re not allowed to be late'], ev: ['Said “five minutes away” from the shower', 'Sent a nine-minute voice note and called it quick', 'Knows far too much about me', 'Laughs before finishing the joke, every time', 'Says “one episode”. It has never been one'] } };
// A name typed on the homepage's quick trial is filled in here. It stays in this browser tab.
const known = () => { try { return tidy(sessionStorage.getItem('court-name'), 18); } catch { return ''; } };
const kind = () => { try { const k = sessionStorage.getItem('court-kind'); return Object.hasOwn(KINDS, k) ? k : 'love'; } catch { return 'love'; } };
const fresh = () => { const k = kind(); return { k, to: known(), from: '', ev: KINDS[k].ev.slice(0, 3), plan: KINDS[k].plan[0] }; };
let d = fresh(), preview = false, end = '', sign = [];

/* links */
const pack = (...more) => '#' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([1, d.k, d.to, d.from, d.ev, d.plan, ...more])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', shut = s => s.map(l => l.map(([a, b]) => AB[a] + AB[b]).join('')).join('.');
const unshut = t => typeof t === 'string' && t.length < 900 && /^([\w-]{2})+(\.([\w-]{2})+)*$/.test(t) ? t.split('.').map(l => l.match(/../g).map(p => [AB.indexOf(p[0]), AB.indexOf(p[1])])) : null;
const read = () => { try {
  const [v, k, to, from, ev, plan, e, s] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
  const o = { k, to: tidy(to, 18), from: tidy(from, 18), ev: Array.isArray(ev) ? ev.map(x => tidy(x, 70)) : [], plan: tidy(plan, 80) };
  if (v !== 1 || !Object.hasOwn(KINDS, k) || !o.to || !o.from || !o.plan || o.ev.length !== 3 || o.ev.some(x => !x)) return null;
  if (e !== undefined) { const u = unshut(s); if (!['yes', 'day', 'friend'].includes(e) || !u) return null; o.end = e; o.sign = u; } return o;
} catch { return null; } };

/* sound */
let ac, quiet = false; const wake = () => { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch {} };
const tone = (f, to, at, len, v, type = 'sine') => { if (!ac || quiet) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
const knock = () => { tone(420, 90, 0, .09, .5, 'triangle'); tone(150, 50, 0, .22, .7); navigator.vibrate?.(40); }, coo = () => { tone(390, 480, 0, .16, .13); tone(470, 350, .18, .3, .13); }, bells = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, i * .13, .7, .16));
$('#mute').onclick = e => { quiet = !quiet; e.target.setAttribute('aria-pressed', quiet); e.target.textContent = quiet ? 'Sound off' : 'Sound on'; };

/* the room */
const scene = (card = '', mood = '') => { room.innerHTML = C.room(card && C.tag(card)); room.className = mood; };
const bang = async (n = 1) => { for (let i = 0; i < n; i++) { room.classList.remove('bang'); void room.offsetWidth; room.classList.add('bang'); await wait(calm ? 0 : 290); knock(); await wait(calm ? 0 : 170); } };
setInterval(() => { if (calm) return; room.classList.add('blink'); setTimeout(() => room.classList.remove('blink'), 130); }, 3700);
const show = html => { ui.innerHTML = html + '<p class="note" role="status"></p>'; scrollTo(0, 0); ui.scrollTop = 0; const h = ui.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
const on = (s, f) => ui.querySelectorAll(s).forEach(b => b.addEventListener('click', () => { wake(); f(b); })), say = t => { const n = ui.querySelector('.note'); if (n) n.textContent = t; }, play = v => { document.body.classList.toggle('playing', v); document.body.classList.remove('long'); };
// Sharing has to start inside the tap. Without a share menu the message is copied instead.
const pass = async (text, who, name) => { if (preview) return say('This is only a preview, so nothing is sent.'); track(name); if (matchMedia('(pointer:coarse)').matches && navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(text); say(`Copied. Paste it in a message to ${who}.`); } catch { say('Your browser blocked copying. Press and hold this to copy it:'); const p = document.createElement('p'); p.className = 'linkbox'; p.textContent = text; ui.append(p); } };

/* making a case */
const make = msg => {
  play(false); preview = false; scene();
  show(`<h1>Will you be my Valentine? Ask in court.</h1><p>Take them to the Court of Hearts for stealing your heart. The judge is a dove. The sentence is a date.</p>
<fieldset><legend>Who stole your heart?</legend><div class="kinds">${Object.entries(KINDS).map(([k, v]) => `<label><input type="radio" name="k" value="${k}"${k === d.k ? ' checked' : ''}><span>${v.name}</span></label>`).join('')}</div></fieldset>
<div class="two"><label>Their name<input id="to" maxlength="18" value="${esc(d.to)}" autocomplete="off"></label><label>Your name<input id="from" maxlength="18" value="${esc(d.from)}" autocomplete="given-name"></label></div>
<fieldset class="stack"><legend>Your evidence. Change it to something only you two know.</legend>${d.ev.map((e, i) => `<input id="e${i}" aria-label="Evidence ${i + 1}" maxlength="70" value="${esc(e)}" autocomplete="off">`).join('')}<button type="button" class="plain" id="mix">Give me other ideas</button></fieldset>
<label>Their sentence on Valentine’s Day<input id="plan" maxlength="80" value="${esc(d.plan)}" autocomplete="off"></label>
<button class="go" id="next">Make the court link</button><button class="alt" id="try">See what they’ll see</button>`);
  if (msg) say(msg);
  const take = () => { d.to = tidy($('#to').value, 18); d.from = tidy($('#from').value, 18); d.ev = [0, 1, 2].map(i => tidy($('#e' + i).value, 70)); d.plan = tidy($('#plan').value, 80); };
  const check = () => { take(); const bad = [...ui.querySelectorAll('input:not([type=radio])')].filter(i => { const no = !i.value.trim(); i.setAttribute('aria-invalid', no); return no; }); if (bad[0]) { say(bad[0].id === 'to' || bad[0].id === 'from' ? 'Write both names first.' : 'Fill in the empty box first.'); bad[0].focus(); } return !bad.length; };
  ui.querySelectorAll('[name=k]').forEach(r => r.onchange = () => { take(); const old = KINDS[d.k], now = KINDS[r.value]; d.ev = d.ev.map((e, i) => !e || old.ev.includes(e) ? now.ev[i] : e); if (!d.plan || old.plan.includes(d.plan)) d.plan = now.plan[0]; d.k = r.value; [0, 1, 2].forEach(i => $('#e' + i).value = d.ev[i]); $('#plan').value = d.plan; });
  // Only our own suggestions are swapped. Anything they wrote stays.
  on('#mix', () => { take(); const all = KINDS[d.k].ev, mine = d.ev.filter(e => e && !all.includes(e)), pool = all.filter(e => !d.ev.includes(e)).concat(all.filter(e => d.ev.includes(e))).slice(0, 3 - mine.length); let j = 0; d.ev = d.ev.map(e => mine.includes(e) ? e : pool[j++]); [0, 1, 2].forEach(i => $('#e' + i).value = d.ev[i]); });
  on('#next', () => { if (check()) { track('court_made', { kind: d.k }); ready(); } }); on('#try', () => { if (check()) { preview = true; track('court_preview'); summons(); } });
};
const ready = () => {
  play(true); scene('Case open'); bang(1); const link = HOME + pack(), text = `${d.to}, you’ve been taken to the Court of Hearts by ${d.from}. The judge is waiting, and the judge is a dove. ${link}`;
  show(`<h2>The case against ${esc(d.to)} is ready</h2><p>Send it to ${esc(d.to)}. When they sign, they can send the court order back to you.</p><button class="go" id="send">Send it to ${esc(d.to)}</button><button class="alt" id="try">See what they’ll see</button><div class="row"><button class="plain" id="edit">Change something</button></div>`);
  on('#send', () => pass(text, d.to, 'court_sent')); on('#try', () => { preview = true; summons(); }); on('#edit', () => make());
};

/* what they see */
const back = () => preview ? '<div class="row"><button class="plain" id="stop">Stop the preview</button></div>' : '';
const step = html => { show(html + back()); on('#stop', () => { preview = false; ready(); }); };
const summons = () => { play(true); end = ''; sign = []; scene(d.to.length > 12 ? 'Order!' : esc(d.to), 'stern'); step(`<h2>${esc(d.to)}, you’ve been taken to the Court of Hearts</h2><p>${esc(d.from)} says you know what you did.</p><button class="go" id="in">Enter the court</button>`); on('#in', async b => { b.disabled = true; track('court_entered', { kind: d.k }); await bang(2); charge(); }); };
const charge = () => { scene('', 'stern'); coo(); step(`<h2>You’re charged with ${esc(KINDS[d.k].crime(d.from))}</h2><p>There are three pieces of evidence. Admit each one, or object if you dare.</p><button class="go" id="on">Show me the evidence</button>`); on('#on', () => proof(0)); };
const YES = ['Honest. The judge likes that.', 'Admitted, with a straight face. Impressive.', 'Let the record show they smiled.'], NO = ['Overruled. That’s what guilty people say.', 'Overruled. You’re smiling.', 'Overruled. I’m a bird and even I noticed.'];
let fought = 0; const proof = i => {
  if (!i) fought = 0; scene('Exhibit ' + 'ABC'[i]); step(`<h2>“${esc(d.ev[i])}”</h2><p>That’s what ${esc(d.from)} told the court. What do you say?</p><div class="two"><button class="alt" id="yes">I did it</button><button class="go" id="no">Objection!</button></div>`);
  const next = async no => { ui.querySelectorAll('.two button').forEach(b => b.disabled = true); fought += no; if (no) { room.className = 'stern'; await bang(1); } else { room.className = 'soft'; coo(); } say((no ? NO : YES)[i]); const b = document.createElement('button'); b.className = 'go'; b.textContent = i < 2 ? 'Next exhibit' : 'Go to the lie detector'; ui.querySelector('.two').replaceWith(b); b.focus({ preventScroll: true }); b.onclick = () => i < 2 ? proof(i + 1) : lie(); };
  on('#yes', () => next(false)); on('#no', () => next(true));
};
// It measures nothing. It says so.
const lie = () => {
  scene('Lie detector'); step(`<h2>Do you like ${esc(d.from)}?</h2><p>Hold the heart and answer out loud.</p><button id="hold" aria-label="Hold the heart"><svg viewBox="-24 -6 48 48" aria-hidden="true">${C.heart(0, 0, 1)}</svg></button><canvas id="pad" width="1040" height="200" style="height:100px;cursor:auto" aria-hidden="true"></canvas>`);
  const b = $('#hold'), cv = $('#pad'), g = cv.getContext('2d'), T = 2600; let from = 0, raf = 0, over = false, x = 0, last = 100; g.strokeStyle = '#c8102e'; g.lineWidth = 6; g.lineJoin = 'round';
  const done = () => { if (over) return; over = true; cancelAnimationFrame(raf); b.classList.remove('on'); bells(); room.className = 'soft'; b.remove(); say(`The needle went mad. The machine is a toaster with wires, so it proves nothing. But the judge saw your face.`); const n = document.createElement('button'); n.className = 'go'; n.textContent = 'Hear the verdict'; n.onclick = verdict; ui.append(n); n.focus({ preventScroll: true }); };
  const tick = t => { const k = Math.min(1, (t - from) / T), nx = k * 1040, ny = 100 + (Math.random() - .5) * (14 + k * 175); g.beginPath(); g.moveTo(x, last); g.lineTo(nx, ny); g.stroke(); x = nx; last = ny; if (Math.random() < .2) tone(300 + k * 700, 300 + k * 700, 0, .05, .07, 'square'); k < 1 ? raf = requestAnimationFrame(tick) : done(); };
  const down = e => { e.preventDefault(); if (over) return; wake(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('on'); g.clearRect(0, 0, 1040, 200); x = 0; last = 100; from = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }, up = () => { if (over || !b.classList.contains('on')) return; b.classList.remove('on'); cancelAnimationFrame(raf); say('Keep holding. The toaster is slow.'); };
  b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('click', e => { if (e.detail === 0) { wake(); done(); } }); // keyboards and screen readers press once
};
const verdict = async () => {
  scene('Guilty!', 'stern'); show('<h2>The judge has decided…</h2>'); await bang(3); track('court_verdict', { objections: fought });
  step(`<h2>Guilty. ${esc(d.from)} asks for this sentence:</h2><p style="font:400 24px/1.25 Caprasimo,serif">${esc(d.plan)}, on Valentine’s Day.</p><button class="go" id="ok">I accept my sentence</button><button class="alt" id="appeal">I’d like to appeal</button>`);
  on('#ok', () => signing('yes')); on('#appeal', appeal);
};
const appeal = () => { scene('Appeal', 'soft'); coo(); step(`<h2>The judge is listening</h2><p>You can say anything here. It’s a kind court.</p><button class="alt" data-e="day">Yes, but on another day</button>${d.k === 'friend' ? '' : '<button class="alt" data-e="friend">I’ll come, as friends</button>'}<button class="alt" id="nope">No, thank you</button><div class="row"><button class="plain" id="back">Go back</button></div>`); on('[data-e]', b => signing(b.dataset.e)); on('#nope', dismissed); on('#back', () => { scene('Guilty!'); step(`<h2>Guilty. ${esc(d.from)} asks for this sentence:</h2><p style="font:400 24px/1.25 Caprasimo,serif">${esc(d.plan)}, on Valentine’s Day.</p><button class="go" id="ok">I accept my sentence</button><button class="alt" id="appeal">I’d like to appeal</button>`); on('#ok', () => signing('yes')); on('#appeal', appeal); }); };
const dismissed = () => { scene('Dismissed', 'soft'); knock(); track('court_dismissed'); step(`<h2>Case dismissed. You’re free to go.</h2><p>The judge thanks you for being honest. It’s kind to let ${esc(d.from)} know.</p><button class="go" id="tell">Send a kind no</button><div class="row"><button class="plain" id="back">Go back</button></div>`); on('#tell', () => pass(`${d.from}, thank you for asking me, it was really sweet. It’s a no from me, but I’m glad you told me.`, d.from, 'court_no_sent')); on('#back', appeal); };
const signing = e => {
  end = e; sign = []; scene('Sign here', 'soft'); step(`<h2>${e === 'yes' ? 'Sign your sentence' : e === 'day' ? 'Sentence moved. Sign for another day' : 'Sentence changed. Sign as friends'}</h2><p>Use your finger.</p><canvas id="pad" aria-label="Space for your signature"></canvas><button class="go" id="ok" disabled>Make it official</button><div class="row"><button class="plain" id="wipe">Start again</button><button class="plain" id="auto">Sign it for me</button></div>`);
  const cv = $('#pad'), g = cv.getContext('2d'), r = cv.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; let raw = [], cur = null, n = 0;
  const paint = () => { g.clearRect(0, 0, cv.width, cv.height); g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#2b0a14'; for (const s of raw) { g.beginPath(); s.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a * cv.width, b * cv.height)); if (s.length === 1) g.lineTo(s[0][0] * cv.width + 1, s[0][1] * cv.height); g.stroke(); } $('#ok').disabled = !raw.length; };
  const at = e => { const b = cv.getBoundingClientRect(), c = v => Math.max(0, Math.min(1, v)); return [c((e.clientX - b.left) / b.width), c((e.clientY - b.top) / b.height)]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); wake(); if (raw.length >= 40) return; try { cv.setPointerCapture(e.pointerId); } catch {} cur = [at(e)]; raw.push(cur); paint(); }); cv.addEventListener('pointermove', e => { if (!cur) return; const p = at(e), q = cur.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > .008) { cur.push(p); paint(); } }); for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => cur = null);
  on('#wipe', () => { raw = []; paint(); }); on('#auto', () => { raw = [[...Array(60)].map((_, i) => [.08 + i / 59 * .8, .5 + Math.sin(i * .62) * (.32 - i * .004)]), [[.1, .88], [.9, .8]]]; paint(); });
  // Keep the signature short enough to travel in a link: at most 160 points in all.
  on('#ok', async b => { b.disabled = true; n = raw.reduce((a, s) => a + s.length, 0); const k = Math.max(1, Math.ceil(n / 120)); sign = raw.map(s => s.filter((_, i) => i % k === 0 || i === s.length - 1).map(p => p.map(v => Math.round(v * 63)))); track('court_signed', { answer: end }); await bang(2); order(false); });
};
const words = () => ({ found: `${d.to} is guilty of ${KINDS[d.k].crime(d.from)}.`, head: end === 'friend' ? 'New sentence' : end === 'day' ? 'Sentence, on a day you both choose' : 'Sentence, on Valentine’s Day', sentence: end === 'friend' ? 'Snacks and a good time, as friends' : d.plan, stamp: end === 'yes' ? ['It’s a', 'date'] : end === 'day' ? ['Date to', 'be set'] : ['Friends', 'forever'] });
const rain = () => { if (calm) return; const b = document.createElement('div'); b.className = 'rain'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = [...Array(26)].map((_, i) => `<i style="left:${Math.random() * 96}%;animation-delay:${Math.random()}s"><svg viewBox="-20 -4 40 41">${C.heart(0, 0, 1, ['#c8102e', '#ffd3dc', '#d08a3e'][i % 3])}</svg></i>`).join(''); document.body.append(b); setTimeout(() => b.remove(), 4000); };
const order = mine => { document.body.classList.add('long');
  scene(end === 'yes' ? 'It’s a date' : end === 'day' ? 'Date to be set' : 'Friends', 'soft'); bells(); if (end !== 'friend') rain();
  const yes = { yes: `${d.to} said yes`, day: `${d.to} said yes, on another day`, friend: `${d.to} will come, as friends` }[end];
  (mine ? show : step)(`<h2>${mine ? esc(yes) + '. Here’s the signed order' : 'It’s official. Now tell ' + esc(d.from)}</h2>${mine ? '' : `<button class="go" id="send">Send it to ${esc(d.from)}</button>`}<button class="${mine ? 'go' : 'alt'}" id="save">Save the court order</button><canvas id="paper" role="img" aria-label="${esc(`Court order: ${words().found} ${words().head}: ${words().sentence}. Signed by ${d.to}.`)}"></canvas><p>${mine ? `Want to give ${esc(d.to)} something bigger? <a href="../love/">Turn your memories into a love story game</a>.` : 'Someone else stole a heart?'}</p><div class="row"><button class="plain" id="new">Take someone to court</button><a class="plain" href="https://www.instagram.com/hellopitara/">@hellopitara</a></div>`);
  let file; C.draw($('#paper'), d, end, sign, words()); $('#paper').toBlob(b => file = new File([b], 'court-of-hearts.jpg', { type: 'image/jpeg' }), 'image/jpeg', .92);
  on('#send', () => pass(`${d.from}, the court has decided. ${{ yes: 'I accept my sentence.', day: 'I accept, but on another day.', friend: 'I’ll come, as friends.' }[end]} Here’s the signed order: ${HOME + pack(end, shut(sign))}`, d.from, 'court_returned'));
  on('#save', async () => { if (!file) return say('The ink is still wet. Try again in a second.'); track('court_saved'); const s = { files: [file] }; if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.(s)) { try { return void await navigator.share(s); } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say('Saved to your downloads.'); });
  on('#new', () => { if (location.hash) history.pushState(null, '', location.pathname); d = fresh(); make(); });
};

const open = () => { const got = read(); if (!got) return make(location.hash.length > 1 ? 'That link looks cut off. Ask them to send it again, or start your own case here.' : ''); const { end: e, sign: s, ...rest } = got; d = rest; if (e) { play(true); end = e; sign = s; track('court_answer_seen', { answer: e }); return order(true); } track('court_opened', { kind: d.k }); summons(); };
addEventListener('hashchange', () => location.reload()); addEventListener('popstate', () => location.reload());
C.ready.then(open);
})();
