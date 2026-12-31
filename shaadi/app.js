// Three pages in one: the start page, a guest's invite (#id.key) and the couple's page (#id.key.host).
(() => {
const A = ART, C = A.C, page = document.querySelector('#page'), over = document.querySelector('#over'), tent = document.querySelector('#tent'), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, drop = k => { try { localStorage.removeItem(k); } catch {} };
const count = (n, o) => window.count?.(n, o), edge = `<div class="edge">${A.strip()}</div>`, SITE = 'https://hellopitara.com/shaadi/', phone = matchMedia('(pointer:coarse)').matches;
const SIDE = { b: ['Ladkiwale', 'Bride’s side'], g: ['Ladkewale', 'Groom’s side'] }, shoes = n => `${n} ${n === 1 ? 'shoe' : 'shoes'}`;
const day = t => new Date(t).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), clock = t => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const SAMPLE = { b: 'Meera', g: 'Arjun', line: 'Come hungry. Leave with someone else’s shoes.', dare: 'The losing side does the nagin dance. In full. On stage.', ev: [{ n: 'Wedding', t: '2027-02-14T19:00', v: 'Lake Garden, Udaipur' }, { n: 'Mehndi', t: '2027-02-12T16:00', v: 'Meera’s house, Udaipur' }, { n: 'Sangeet', t: '2027-02-13T19:30', v: 'Lake Garden, Udaipur' }] };
const DARES = ['The losing side does the nagin dance on stage.', 'The losing side serves dessert to the winners.', 'The losing side sings one full song at the sangeet.'];
let L, D, demo = false, timer;

const toast = (el, t, bad) => { el.textContent = t; el.className = bad ? 'err' : 'ok'; };
const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); return ok; } };
// Phones open their share list. Anywhere else the message is copied.
const send = async (text, btn) => { if (phone && navigator.share) { try { await navigator.share({ text }); return true; } catch (e) { if (e.name === 'AbortError') return false; } } const ok = await copy(text), was = btn.textContent; btn.textContent = ok ? 'Copied. Paste it in WhatsApp.' : 'Could not copy. Press and hold the link.'; setTimeout(() => btn.textContent = was, 2600); return ok; };
const show = html => { over.innerHTML = html; over.hidden = false; over.scrollTop = 0; document.body.classList.add('still'); page.inert = true; over.focus({ preventScroll: true }); };
const hide = () => { over.hidden = true; over.innerHTML = ''; document.body.classList.remove('still'); page.inert = false; };
const mineKey = () => 'shaadi:' + (demo ? 'sample' : L.id), me = () => { let m = get(mineKey()); if (!m?.p) { m = { p: LINK.id() }; put(mineKey(), m); } return m; }, keep = o => put(mineKey(), { ...me(), ...o });
const isOver = () => Date.now() > D.e;

// ---- the live score
const verdict = s => { const d = s.b.shoes - s.g.shoes; return !s.b.guests && !s.g.guests ? 'Nobody has played yet. Be the first.' : !d ? 'It’s a tie.' : `${SIDE[d > 0 ? 'b' : 'g'][0]} ${isOver() ? 'won' : 'are ahead'} by ${shoes(Math.abs(d))}.`; };
const board = () => { const s = D.score, sum = s.b.shoes + s.g.shoes, p = sum ? Math.max(8, Math.min(92, s.b.shoes / sum * 100)) : 50, top = k => s[k].top.length ? `<ol>${s[k].top.map(([n, w]) => `<li>${esc(w)}, ${n}</li>`).join('')}</ol>` : '<p style="font-weight:500">No one yet</p>'; return `<h2>${isOver() ? 'Final score' : 'The shoe war'}</h2><div class="tug"><i style="width:${p}%"></i><i></i>${A.svg('-90 -50 180 80', A.pair(C.haldi), `style="left:${p}%"`)}</div><div class="sides"><div><b>${s.b.shoes}</b>${SIDE.b[0]}<br>${s.b.guests} playing</div><div><b>${s.g.shoes}</b>${SIDE.g[0]}<br>${s.g.guests} playing</div></div><p style="margin-top:14px;font-weight:700">${verdict(s)}</p>${D.w.dare ? `<p style="margin-top:8px"><b>The dare:</b> ${esc(D.w.dare)}</p>` : ''}<div class="tops"><div><p>Best thieves</p>${top('b')}</div><div><p>Best guards</p>${top('g')}</div></div>`; };
const redraw = () => $$('.board').forEach(b => b.innerHTML = board());
const refresh = async () => { if (demo || document.hidden) return; try { const d = await LINK.load(L); D = d; redraw(); if (L.host) guests(); } catch {} };

// ---- the invite
const names = w => { const long = Math.max([...w.b].length, [...w.g].length) > 8; return `<h1${long ? ' class="long"' : ''}>${esc(w.b)}</h1><i>weds</i><h1 as="p"${long ? ' class="long"' : ''}>${esc(w.g)}</h1>`.replace('<h1 as="p"', '<h1'); };
const events = w => [...w.ev].sort((a, b) => a.t < b.t ? -1 : 1).map((e, i) => `<section class="cloth ev ${['h', 'p', 'o'][i % 3]}"><h3>${esc(e.n)}</h3><p><b>${day(e.t)}</b></p><p>${clock(e.t)}</p><p>${esc(e.v)}</p><a class="plain" style="display:inline-block" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps" data-to="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.v)}">Open the map</a></section>`).join('');
const invite = () => {
  const w = D.w, m = me(), r = m.reply;
  page.innerHTML = `${demo ? '<p class="tagline">A sample wedding. The names and scores are made up.</p>' : ''}${edge}<section class="cloth names">${names(w)}<p class="when">${day(w.ev[0].t)}</p>${w.line ? `<p class="line">${esc(w.line)}</p>` : ''}</section><div class="walk">${A.svg('-90 -80 220 134', A.elephant(C.ink, C.haldi))}${A.svg('-90 -80 220 134', A.elephant(C.ink, C.orange))}</div>
${events(w)}<section class="cloth board"></section>
<section class="cloth" id="rsvp"><h2>Are you coming?</h2><form class="stack" style="margin-top:16px" novalidate><label>Your name<input name="n" maxlength="24" autocomplete="name" value="${esc(m.name || '')}"></label><fieldset><legend>Your answer</legend><div class="pick"><label><input type="radio" name="y" value="1" ${r?.y === 1 ? 'checked' : ''}><span>Yes, coming</span></label><label><input type="radio" name="y" value="0" ${r?.y === 0 ? 'checked' : ''}><span>Can’t come</span></label></div></fieldset><fieldset><legend>From whose side?</legend><div class="pick"><label><input type="radio" name="s" value="b" ${(r?.s || m.side) === 'b' ? 'checked' : ''}><span>Bride’s side</span></label><label><input type="radio" name="s" value="g" ${(r?.s || m.side) === 'g' ? 'checked' : ''}><span>Groom’s side</span></label></div></fieldset><div id="many" ${r?.y === 1 ? '' : 'hidden'}><b>How many people, with you?</b><div class="count" style="margin-top:6px"><button type="button" aria-label="One less">−</button><output>${r?.m || 1}</output><button type="button" aria-label="One more">+</button></div></div><button class="go">${r ? 'Change my reply' : 'Send my reply'}</button><p role="status">${r ? 'Your reply is with the couple.' : ''}</p></form></section>
<div class="foot"><h2>Getting married too?</h2><p>Make an invite your guests can play. It’s free.</p><a class="go two" href="./?from=invite" id="own">Make my invite</a><p class="small">Made with <a href="../">Hello Pitara</a>. More games on <a href="https://www.instagram.com/hellopitara/" target="_blank" rel="noopener">Instagram</a>.</p></div>
<div class="dock" ${isOver() ? 'hidden' : ''}><button class="go" id="play"></button></div>`;
  redraw(); playLabel(); $('#play').onclick = () => { SOUND.on(); me().side ? play(me().side) : choose(); };
  $('#own').onclick = e => { e.preventDefault(); count('shaadi_own'); location.href = location.pathname; };
  const f = $('#rsvp form'), out = $('output', f), msg = $('[role=status]', f), [less, more] = $$('.count button', f);
  less.onclick = () => out.value = Math.max(1, +out.value - 1); more.onclick = () => out.value = Math.min(20, +out.value + 1); f.onchange = () => $('#many').hidden = f.y.value !== '1';
  f.onsubmit = async e => {
    e.preventDefault(); const n = f.n.value.trim(); if (!n) { toast(msg, 'Add your name first.', 1); return f.n.focus(); } if (!f.y.value) return toast(msg, 'Choose if you’re coming.', 1); if (!f.s.value) return toast(msg, 'Choose the bride’s or the groom’s side.', 1);
    const o = { n, y: +f.y.value, m: f.y.value === '1' ? +out.value : 1, s: f.s.value }, b = $('.go', f); b.disabled = true; toast(msg, 'Sending...');
    try { if (!demo) await LINK.reply(L, me().p, o); keep({ name: n, reply: o }); b.textContent = 'Change my reply'; toast(msg, demo ? 'This is a sample, so nothing was sent.' : o.y ? 'Sent. See you there!' : 'Sent. You’ll be missed.'); count('shaadi_reply'); } catch { toast(msg, 'That didn’t go through. Check your internet and send it again.', 1); } b.disabled = false;
  };
};
// Back to the invite, with the reply form already knowing who played.
const leave = () => { hide(); playLabel(); const f = $('#rsvp form'), m = me(); if (!f) return; if (!f.n.value && m.name) f.n.value = m.name; if (!f.s.value && m.side) f.s.value = m.side; };
const playLabel = () => { const b = $('#play'), m = me(); if (b) b.textContent = m.side ? (m.best != null ? `Play again, beat ${m.best}` : 'Play for your side') : 'Play for the shoes'; };
const closed = () => {
  const w = D.w; page.inert = true; document.body.classList.add('still'); tent.hidden = false;
  tent.innerHTML = `${A.svg('0 0 260 900', A.flap, 'class="flap l" preserveAspectRatio="none"')}${A.svg('0 0 260 900', A.flap, 'class="flap r" preserveAspectRatio="none"')}${edge}<div class="seal"><div class="cloth"><h1>You’re invited</h1><p>${esc(w.b)} and ${esc(w.g)} are getting married.</p><button class="go">Open the tent</button></div></div>`;
  const b = $('button', tent); b.focus({ preventScroll: true }); b.onclick = () => { b.disabled = true; SOUND.on(); SOUND.open(); tent.classList.add('go-on'); page.inert = false; document.body.classList.remove('still'); setTimeout(() => { tent.hidden = true; tent.innerHTML = ''; tent.classList.remove('go-on'); }, 1400); count('shaadi_open', { sample: demo ? 'yes' : 'no' }); };
};

// ---- playing
const choose = () => {
  const m = me(); show(`<form class="who stack" novalidate><h2>Whose side are you on?</h2><label>Your name<input id="pn" maxlength="24" autocomplete="name" value="${esc(m.name || '')}"></label><p role="status" class="small">You can’t change sides later.</p></form><button class="half b" data-s="b">${A.svg('-90 -56 180 90', A.hand(C.orange, 1))}<b>Ladkiwale</b><span>Bride’s side. Steal the shoes.</span></button><button class="half g" data-s="g">${A.svg('-90 -56 180 90', A.pair(C.orange))}<b>Ladkewale</b><span>Groom’s side. Guard the shoes.</span></button><button class="plain light mid" id="back" style="padding:14px">Back to the invite</button>`);
  $('#back').onclick = hide; $('form', over).onsubmit = e => { e.preventDefault(); $('#pn').blur(); };
  $$('.half', over).forEach(b => b.onclick = () => { const n = $('#pn').value.trim(); if (!n) { toast($('[role=status]', over), 'Add your name first.', 1); over.scrollTop = 0; return $('#pn').focus(); } keep({ name: n, side: b.dataset.s }); count('shaadi_side', { side: b.dataset.s }); play(b.dataset.s); });
};
// Shown before a guest's first round, and again from the "How to play" link.
const TAP = `<g fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"><circle cx="8" cy="0" r="40"/><path d="M8 -54V-66M50 -36L59 -45M-34 -36L-43 -45"/></g>`;
const RULES = {
  b: ['Steal the groom’s shoes', [[A.svg('-120 -120 240 280', A.uncle('away')), 'Hold when his back is turned', 'Keep your finger on the screen. Your hand grabs the shoes and brings them back.'], [A.svg('-120 -120 240 280', A.uncle('look')), 'Let go when he looks', 'If he catches you, you drop the shoes.']]],
  g: ['Guard the groom’s shoes', [[A.svg('-95 -72 165 144', A.hand(C.rani, 1) + TAP), 'Tap every hand', 'The bride’s side is reaching for the shoes. Tap a hand before it gets there. Each hand you stop is one shoe saved.'], [A.svg('-95 -72 190 144', A.aunty), 'Don’t tap the laddoos', 'That’s Bua ji bringing sweets. Tapping her costs you one shoe.']]]
};
const how = side => {
  const [title, rows] = RULES[side]; show(`<div class="how"><h2>${title}</h2>${rows.map(([pic, t, d], i) => `<section class="cloth rule ${i ? 'no' : ''}">${pic}<div><h3>${t}</h3><p>${d}</p></div></section>`).join('')}<p class="mid light">You have 20 seconds.</p><button class="go" id="begin">Start</button></div>`);
  $('#begin').onclick = () => { keep({ saw: 1 }); play(side); }; $('#begin').focus({ preventScroll: true });
};
let run = 0;
const play = async side => {
  if (!me().saw) return how(side);
  const id = ++run; SOUND.on(); show('<div id="arena" style="display:flex;flex-direction:column;flex:1"></div>'); count('shaadi_play', { side });
  const score = await GAME.run($('#arena'), side, () => id === run && !over.hidden); if (score === null) return;
  finish(side, score);
};
const jobFor = side => { const p = me().p; let h = 7; for (const c of p) h = h * 31 + c.charCodeAt(0) >>> 0; return JOBS[side][h % JOBS[side].length]; };
const finish = async (side, score) => {
  const m = me(), best = Math.max(m.best ?? 0, score), job = jobFor(side); keep({ best });
  show(`<div class="end stack"><h2>${score > (m.best ?? -1) && m.best != null ? 'Your new best!' : side === 'b' ? `You stole ${shoes(score)}` : `You saved ${shoes(score)}`}</h2><p class="mid">Your wedding duty: <b>${esc(job[0])}</b></p><div id="pic" style="min-height:min(52dvh,520px)"></div><button class="go two" id="share" disabled>Share my duty</button><button class="go" id="call">Call my side to play</button><p role="status" class="mid" id="sent"></p><section class="cloth board" style="margin:0;color:var(--ink)"></section><button class="go two" id="again">Play again</button><button class="plain light mid" id="rules">How to play</button><button class="plain light mid" id="back">Back to the invite</button></div>`);
  redraw(); const say = $('#sent'); let old = side;
  $('#again').onclick = () => play(old); $('#rules').onclick = () => how(old); $('#back').onclick = () => { leave(); $('#play')?.focus({ preventScroll: true }); };
  $('#call').onclick = async e => { const s = D.score, d = (s.b.shoes - s.g.shoes) * (old === 'b' ? 1 : -1), t = `${SIDE[old][0]}! ${d < 0 ? `We’re losing the shoe war by ${shoes(-d)}.` : d ? `We’re winning the shoe war by ${shoes(d)}. Don’t stop.` : 'The shoe war is tied.'} Play for ${old === 'b' ? D.w.b : D.w.g}’s side, it takes 20 seconds: ${demo ? SITE + '#sample' : LINK.guest(L)}`; if (await send(t, e.currentTarget)) count('shaadi_call'); };
  const card = async () => {
    const cv = await CARD.draw({ name: me().name, side: old, score: best, job: jobFor(old), bride: D.w.b, groom: D.w.g }); const box = $('#pic'); if (!box) return; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `Wedding duty card: ${me().name}, ${jobFor(old)[0]}`); box.replaceChildren(cv);
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .92)), file = new File([blob], 'my-wedding-duty.jpg', { type: 'image/jpeg' }), b = $('#share'); if (!b) return; b.disabled = false; const can = phone && navigator.canShare?.({ files: [file] }); if (!can) b.textContent = 'Save my duty card';
    b.onclick = async () => { count('shaadi_card'); if (can) { try { await navigator.share({ files: [file], ...(/Android/i.test(navigator.userAgent) && { text: `I’m the ${jobFor(old)[0]} at ${D.w.b} and ${D.w.g}’s wedding. Make one for yours: ${SITE}` }) }); return; } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
  };
  card().catch(() => { const b = $('#share'); if (b) b.hidden = true; const p = $('#pic'); if (p) p.hidden = true; });
  if (demo) { const s = D.score[side], had = m.best ?? 0; if (m.best == null || !D.counted) { s.guests++; s.shoes += best; D.counted = true; } else s.shoes += best - had; s.top = [...s.top.filter(t => t[1] !== me().name), [best, me().name]].sort((a, b) => b[0] - a[0]).slice(0, 3); return redraw(); }
  const push = async () => {
    toast(say, 'Adding your score...');
    try { const r = await LINK.play(L, me().p, side, best, me().name); D.score = r.score; redraw(); if (r.error === 'over') toast(say, 'The shoe war is over, so this one doesn’t count.'); else if (r.error === 'side') { old = r.side; keep({ side: old, best: null }); toast(say, `You already play for ${SIDE[old][0]}, so this one doesn’t count.`); card().catch(() => {}); } else toast(say, score < best ? `Your best, ${best}, counts for your side.` : `${shoes(best)} added for your side.`); }
    catch { if (!say.isConnected) return; say.className = 'mid'; say.innerHTML = 'Your score didn’t go through. <button class="plain light">Try again</button>'; $('button', say).onclick = push; }
  };
  push();
};

// ---- making and changing an invite
const evRow = (e = {}, i = 0) => `<fieldset class="evr stack" style="border-top:2.5px dashed var(--ink);padding-top:16px"><legend class="y" style="font-size:25px;font-weight:400;float:left;width:100%">${i ? 'Another event' : 'The wedding'}</legend>${i ? `<label>What is it?<input name="en" maxlength="24" placeholder="Sangeet" value="${esc(e.n || '')}"></label>` : ''}<label>Date and time<input name="et" type="datetime-local" value="${esc(e.t || '')}"></label><label>Place<input name="ev" maxlength="120" placeholder="Hall name, area, city" value="${esc(e.v || '')}"></label>${i ? '<button type="button" class="plain rm">Remove this event</button>' : ''}</fieldset>`;
const form = (w, label) => { const own = w?.dare && !DARES.includes(w.dare); return `<form class="stack" id="make" novalidate><label>Bride’s name<input name="b" maxlength="18" value="${esc(w?.b || '')}"></label><label>Groom’s name<input name="g" maxlength="18" value="${esc(w?.g || '')}"></label><div id="evs" class="stack">${(w?.ev || [{}]).map(evRow).join('')}</div><button type="button" class="plain" id="addev">Add mehndi, sangeet or another event</button><fieldset class="one"><legend>What must the losing side do?</legend>${DARES.map((d, i) => `<label><input type="radio" name="d" value="${i}" ${(w ? w.dare === d : !i) ? 'checked' : ''}><span>${d}</span></label>`).join('')}<label><input type="radio" name="d" value="own" ${own ? 'checked' : ''}><span>Our own dare</span></label><input name="own" maxlength="110" aria-label="Your own dare" placeholder="Write your dare" value="${esc(own ? w.dare : '')}" ${own ? '' : 'hidden'}></fieldset><label>A line for your guests <small>(optional)</small><textarea name="line" maxlength="160" placeholder="Come hungry.">${esc(w?.line || '')}</textarea></label><button class="go">${label}</button><p role="status"></p></form>`; };
const wire = done => {
  const f = $('#make'), evs = $('#evs'), add = $('#addev'), msg = $('[role=status]', f), limit = () => add.hidden = evs.children.length >= 4; limit();
  add.onclick = () => { evs.insertAdjacentHTML('beforeend', evRow({}, 1)); limit(); $('input', evs.lastElementChild).focus(); }; evs.onclick = e => { if (e.target.matches('.rm')) { e.target.closest('.evr').remove(); limit(); add.focus(); } };
  f.onchange = () => f.own.hidden = f.d.value !== 'own';
  f.onsubmit = async e => {
    e.preventDefault(); const no = (el, t) => { toast(msg, t, 1); el.focus(); }, v = el => el.value.trim(); if (!v(f.b)) return no(f.b, 'Add the bride’s name.'); if (!v(f.g)) return no(f.g, 'Add the groom’s name.'); const ev = [];
    for (const [i, r] of [...evs.children].entries()) { const n = $('[name=en]', r), t = $('[name=et]', r), p = $('[name=ev]', r); if (n && !v(n)) return no(n, 'Name this event, or remove it.'); if (!t.value) return no(t, 'Add the date and time.'); if (!i && new Date(t.value) < Date.now()) return no(t, 'The wedding date has already passed.'); if (!v(p)) return no(p, 'Add the place.'); ev.push({ n: n ? v(n) : 'Wedding', t: t.value.slice(0, 16), v: v(p) }); }
    if (f.d.value === 'own' && !v(f.own)) return no(f.own, 'Write your dare.'); const b = $('.go', f); b.disabled = true; toast(msg, 'Saving...');
    try { await done({ b: v(f.b), g: v(f.g), line: v(f.line), dare: f.d.value === 'own' ? v(f.own) : DARES[+f.d.value], ev }, msg); } catch { toast(msg, 'That didn’t save. Check your internet and try again.', 1); } b.disabled = false;
  };
};
const start = () => {
  const mine = get('shaadi-mine'); page.innerHTML = `${edge}<section class="cloth names" style="padding-bottom:30px"><h1 class="long" style="font-size:clamp(42px,12.5vw,62px)">A wedding invite your guests can play</h1><p class="line">The bride’s side steals the groom’s shoes. The groom’s side guards them. The score runs until the wedding.</p></section><div class="walk">${A.svg('-90 -80 220 134', A.elephant(C.ink, C.haldi))}${A.svg('-90 -80 220 134', A.elephant(C.ink, C.orange))}</div>
<div class="stack" style="margin:18px 16px 0">${mine ? '<a class="go two" id="mine">Open my invite</a>' : ''}<a class="go" id="try" href="#sample">Play a sample wedding</a></div>
<section class="cloth h"><h2>Make yours, free</h2><p style="margin:8px 0 20px">You get one link for every guest, and a private page that shows who’s coming.</p>${form(null, 'Make my invite')}<p class="small" style="margin-top:12px">Anyone with your link can open the invite. Names and places are locked before they leave your phone, and you can delete it all. <a href="../privacy/">Privacy</a></p></section>
<div class="foot"><h2>Want your photos and jokes in it?</h2><p>We’ll build it for you, from ${window.PRICES?.invite || '₹499'}. Your photos, your own duties for cousins, your voice.</p><a class="go two" href="../?gift=shaadi#order">Order a custom invite</a><p class="small"><a href="../">Hello Pitara</a> on <a href="https://www.instagram.com/hellopitara/" target="_blank" rel="noopener">Instagram</a></p></div>`;
  if (mine) { const a = $('#mine'); a.href = '#' + mine; }
  wire(async w => { L = await LINK.make(w); put('shaadi-mine', `${L.id}.${L.key}.${L.host}`); count('shaadi_made'); location.hash = `${L.id}.${L.key}.${L.host}`; });
};

// ---- the couple's private page
const guests = () => { const el = $('#guests'); if (!el) return; const r = D.replies || [], yes = r.filter(x => x.yes), n = s => yes.filter(x => !s || x.side === s).reduce((t, x) => t + x.many, 0); el.innerHTML = `<h2>Who’s coming</h2>${r.length ? `<div class="sum"><div><b>${n()}</b>people</div><div><b>${n('b')}</b>bride’s side</div><div><b>${n('g')}</b>groom’s side</div></div><ul class="list">${r.map(x => `<li><span>${esc(x.name)}<br><span class="small">${SIDE[x.side][1]}</span></span><b>${x.yes ? x.many === 1 ? '1 person' : x.many + ' people' : 'Can’t come'}</b></li>`).join('')}</ul>` : '<p style="margin-top:8px">No replies yet. They show up here when guests answer.</p>'}`; };
const host = () => {
  const w = D.w, g = LINK.guest(L), text = `${w.b} weds ${w.g}\n${day(w.ev[0].t)}\n\nYou’re invited. Open the tent, then pick a side:\n${g}`;
  put('shaadi-mine', `${L.id}.${L.key}.${L.host}`);
  page.innerHTML = `${edge}<section class="cloth"><h2>${esc(w.b)} and ${esc(w.g)}, your invite is ready</h2><p style="margin:10px 0 14px">Send this link to every guest.</p><p class="linkbox">${esc(g)}</p><div class="stack" style="margin-top:14px"><button class="go" id="sendall">Send the invite</button><a class="go two" href="${esc(g)}" target="_blank">See it as a guest</a></div></section>
<section class="cloth h"><h2>Keep this page</h2><p style="margin:8px 0 14px">It’s the only way to see replies or change the invite. Send its link to yourself, and to nobody else.</p><button class="go" id="self">Send this page to myself</button></section>
<section class="cloth" id="guests"></section><section class="cloth board"></section>
<section class="cloth h"><h2>Change the invite</h2><p style="margin:8px 0 18px">Guests keep the same link.</p>${form(w, 'Save changes')}</section>
<section class="cloth"><h2>Delete everything</h2><p style="margin:8px 0 6px">This removes the invite, the replies and the score for everyone.</p><button class="plain" id="del">Delete this invite</button><p role="status" id="delmsg"></p></section><div class="foot small"><a href="../">Hello Pitara</a></div>`;
  guests(); redraw(); $('#sendall').onclick = async e => { if (await send(text, e.currentTarget)) count('shaadi_sent'); }; $('#self').onclick = e => send(`My private wedding page. Only for me: ${LINK.host(L)}`, e.currentTarget);
  wire(async (w, msg) => { await LINK.edit(L, w); D.w = w; D.e = new Date(w.ev[0].t).getTime() + 432e5; redraw(); toast(msg, 'Saved. Guests see the new details now.'); });
  let sure = false; $('#del').onclick = async e => { const b = e.currentTarget; if (!sure) { sure = true; b.textContent = 'Yes, delete it for everyone'; return toast($('#delmsg'), 'This can’t be undone.', 1); } b.disabled = true; try { await LINK.remove(L); drop('shaadi-mine'); location.href = location.pathname; } catch { b.disabled = false; toast($('#delmsg'), 'That didn’t work. Check your internet and try again.', 1); } };
};

const lost = why => { page.innerHTML = `${edge}<section class="cloth stack"><h2>${why === 'offline' ? 'The invite didn’t load' : 'This invite isn’t here'}</h2><p>${why === 'offline' ? 'Check your internet, then try again.' : 'The link may be cut short, or the couple took it down. Ask them to send it again.'}</p>${why === 'offline' ? '<button class="go" id="retry">Try again</button>' : '<a class="go" id="fresh" href="./">Make an invite</a>'}</section>`; const r = $('#retry'); if (r) r.onclick = open; const f = $('#fresh'); if (f) f.onclick = e => { e.preventDefault(); location.href = location.pathname; }; };
const open = async () => {
  clearInterval(timer); const h = location.hash.slice(1); demo = h === 'sample'; if (!h) return start();
  if (demo) { const m = get('shaadi:sample'); D = { w: SAMPLE, e: Infinity, counted: false, score: { b: { guests: 23, shoes: 187, top: [[17, 'Masi'], [15, 'Tanya'], [14, 'Riya']] }, g: { guests: 21, shoes: 194, top: [[19, 'Chachu'], [16, 'Dev'], [13, 'Ishaan']] } } }; if (m) put('shaadi:sample', { p: m.p, name: m.name }); invite(); return closed(); }
  L = LINK.parts(h); if (!L) return lost('gone'); page.innerHTML = `${edge}<p class="light mid" style="padding:60px 24px;font-size:22px">Opening the invite...</p>`;
  try { D = await LINK.load(L); } catch (e) { return lost(e.message === 'offline' ? 'offline' : 'gone'); }
  if (L.host) host(); else { invite(); closed(); } timer = setInterval(refresh, 60000);
};
addEventListener('hashchange', () => location.reload()); document.addEventListener('visibilitychange', refresh); addEventListener('keydown', e => { if (e.key === 'Escape' && !over.hidden) { run++; SOUND.music(0); leave(); } });
open();
})();
