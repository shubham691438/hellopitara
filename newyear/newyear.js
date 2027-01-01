(() => {
const COL = ['#ffd257', '#ff7d9c', '#7ef0c6', '#8fc7ff', '#ffa04d', '#fff3d6'], calm = matchMedia('(prefers-reduced-motion:reduce)').matches, rand = (a, b) => a + Math.random() * (b - a);
const ROOFS = '<svg class="roofs" viewBox="0 0 800 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#0e0f38" d="M0 170V96h70V70h10v26h50v-22h86v36h44V58h16V34h54v24h14v60h36V88h92v20h40V66h110v40h28V82h74v-16h8v16h68v88z"/><path fill="none" stroke="#0e0f38" stroke-width="4" d="M160 74V40M146 46h28M150 56h20M520 66V30M504 36h32M510 46h20"/><path fill="none" stroke="#4d3a86" stroke-width="2" d="M216 80Q300 128 344 100M460 76q60 30 118 4"/><g fill="#ffc43a"><path d="M24 116h12v14H24zM100 110h12v14h-12zM176 96h12v14h-12zM276 84h12v14h-12zM300 84h12v14h-12zM410 110h12v14h-12zM540 88h12v14h-12zM600 110h12v14h-12zM690 104h12v14h-12zM740 120h12v14h-12z"/><circle cx="240" cy="93" r="3.4"/><circle cx="268" cy="104" r="3.4"/><circle cx="298" cy="110" r="3.4"/><circle cx="326" cy="107" r="3.4"/><circle cx="486" cy="87" r="3.4"/><circle cx="516" cy="93" r="3.4"/><circle cx="548" cy="90" r="3.4"/></g></svg>';

// One firework sky. Dots fly out from the middle, hold the shape of a word, then fall when let go.
const Sky = cv => {
  const main = cv.getContext('2d'), trail = document.createElement('canvas'), x = trail.getContext('2d'), sprites = {}; let trails = 0; let W = 0, H = 0, P = [], last = 0, going = false;
  const size = () => { const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (w !== W || h !== H) { W = w; H = h; cv.width = trail.width = w * r; cv.height = trail.height = h * r; main.setTransform(r, 0, 0, r, 0, 0); x.setTransform(r, 0, 0, r, 0, 0); } };
  const glow = c => sprites[c] ||= (() => { const s = document.createElement('canvas'); s.width = s.height = 48; const k = s.getContext('2d'), g = k.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, '#fff'); g.addColorStop(.1, c); g.addColorStop(.28, c); g.addColorStop(.38, c + '40'); g.addColorStop(1, c + '00'); k.fillStyle = g; k.fillRect(0, 0, 48, 48); return s; })();
  const dot = (px, py, r, c, a, on = x) => { if (on === x) { trails = 1; a *= .6; } on.globalAlpha = a; on.drawImage(glow(c), px - r * 3, py - r * 3, r * 6, r * 6); };
  const frame = now => {
    if (!cv.isConnected) { going = false; return; } size(); const t = now / 1000, dt = Math.min(.1, t - last); last = t;
    if (trails) { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt * 11)})`; x.fillRect(0, 0, W, H); } else x.clearRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter'; trails = 0; main.globalAlpha = 1; main.clearRect(0, 0, W, H); P = P.filter(p => p(t));
    main.globalAlpha = 1; main.drawImage(trail, 0, 0, W, H); if (!P.length) { x.clearRect(0, 0, W, H); main.clearRect(0, 0, W, H); going = false; return; } requestAnimationFrame(frame);
  };
  const go = () => { if (!going) { going = true; last = performance.now() / 1000; requestAnimationFrame(frame); } }, now = () => performance.now() / 1000;
  const spark = (cx, cy, c = COL[Math.random() * 6 | 0], n = 46, big = 1) => {
    size(); const t0 = now(), R = Math.min(W, H) * .2 * big * rand(.8, 1.15), life = rand(1.2, 1.7), d = [...Array(calm ? 14 : n)].map((_, i) => { const a = i / (calm ? 14 : n) * 6.283 + rand(-.08, .08), v = R * (i % 3 ? 1 : .6) * rand(.9, 1.1); return [Math.cos(a) * v, Math.sin(a) * v]; });
    P.push(t => { const a = t - t0; if (a > life) return false; const e = calm ? 1 : 1 - Math.exp(-4 * a), f = Math.max(0, 1 - a / life); for (const [dx, dy] of d) dot(cx + dx * e, cy + dy * e + (calm ? 0 : 26 * a * a), 2.1, c, f); return true; }); go();
  };
  const hold = (pts, cx, cy, r) => { // a shape that stays until it is let go
    const t0 = now(); let off = 0; const d = pts.map(([tx, ty, c]) => ({ tx, ty, c, w: rand(0, 6.28), vx: rand(-16, 16), g: rand(50, 110), l: rand(.9, 1.7), s: rand(.5, .8) }));
    P.push(t => {
      const a = t - t0, b = off ? t - off : 0; if (b > 1.7) return false;
      for (const p of d) { const u = calm ? 1 : Math.min(1, a / p.s), e = 1 - (1 - u) ** 4, f = b ? Math.max(0, 1 - b / p.l) : 1; if (!f) continue; dot(cx + (p.tx - cx) * e + p.vx * b, cy + (p.ty - cy) * e + (calm ? 0 : p.g * b * b), r, p.c, f * (calm ? .95 : .82 + .18 * Math.sin(t * 7 + p.w)), main); }
      return true;
    }); go(); return () => { off ||= now(); };
  };
  const text = (words, { y = .3, max = .2, colour } = {}) => {
    size(); const lines = words.length > 8 && W < 700 && words.includes(' ') ? (() => { const i = words.indexOf(' ', Math.max(1, (words.length >> 1) - 3)); return i < 0 ? [words] : [words.slice(0, i), words.slice(i + 1)]; })() : [words];
    const c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }), w = Math.min(W * .9, 640), font = s => `700 ${s}px Figtree,system-ui,sans-serif`; k.font = font(100);
    const s = Math.min(H * max, 170, 100 * w / Math.max(...lines.map(l => k.measureText(l).width))), lh = s * 1.12; c.width = Math.ceil(w + 8); c.height = Math.ceil(lh * lines.length + s * .5); k.font = font(s); k.textAlign = 'center'; k.textBaseline = 'middle'; lines.forEach((l, i) => k.fillText(l, c.width / 2, s * .75 + i * lh));
    const px = k.getImageData(0, 0, c.width, c.height).data, step = Math.max(3, s / 15), pts = [], x0 = (W - c.width) / 2, y0 = H * y - c.height / 2; let j = 0;
    for (let b = step / 2; b < c.height; b += step, j++) for (let a = (j % 2) * step / 2; a < c.width; a += step) if (px[((b | 0) * c.width + (a | 0)) * 4 + 3] > 120) pts.push([x0 + a, y0 + b, colour || COL[Math.floor((a / c.width) * 5)]]);
    return hold(pts, W / 2, H * y, step * .52);
  };
  const SHAPES = { heart: a => [16 * Math.sin(a) ** 3 / 17, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17], star: a => { const q = a / 6.2832 * 10, i = Math.floor(q), f = q - i, r = n => n % 2 ? .42 : 1, P = n => [r(n) * Math.sin(n * .62832), -r(n) * Math.cos(n * .62832)], A = P(i), B = P(i + 1); return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; }, flower: a => { const r = .62 + .38 * Math.cos(6 * a); return [r * Math.cos(a), r * Math.sin(a)]; } };
  const shape = (name, c, y = .3) => { size(); const R = Math.min(W * .32, H * .17), pts = []; for (const [m, n, k] of [[1, 64, c], [.72, 46, '#fff3d6'], [.42, 26, c]]) for (let i = 0; i < n; i++) { const [a, b] = SHAPES[name](i / n * 6.2832); pts.push([W / 2 + a * R * m, H * y + b * R * m, k]); } return hold(pts, W / 2, H * y, 2.7); };
  const rocket = (tx, ty, then) => { size(); if (calm) return then(); const t0 = now(), sx = W / 2 + (tx - W / 2) * .4, sy = H * .84; P.push(t => { const u = (t - t0) / .62; if (u >= 1) { then(); return false; } const e = 1 - (1 - u) ** 2; dot(sx + (tx - sx) * e + Math.sin(t * 40) * 1.2, sy + (ty - sy) * e, 3, '#ffd257', 1); return true; }); go(); };
  return { spark, text, shape, rocket, get W() { size(); return W; }, get H() { size(); return H; } };
};

// Suggested words. Two or more for each, and none of them need to know if the sender is a he or a she.
const love = { en: [['Making an ordinary Tuesday feel like a plan.', 'Listening to my day, even the boring version.'], ['The evening we talked so long the food went cold.', 'The way you laugh before you finish the joke.'], ['More trips, fewer “next month, promise”.', 'You pick the film. I’ll stay awake this time.']], hi: [['Har boring din ko achha bana dene ke liye.', 'Meri poori baat sunne ke liye, chaahe woh kitni bhi lambi ho.'], ['Woh shaam jab baatein khatam hi nahi hui.', 'Tumhari hasi, jo joke se pehle aa jaati hai.'], ['Zyada trips, aur “next month pakka” bilkul nahi.', 'Film tumhari pasand ki. Aur is baar neend nahi.']] };
const W = {
  friend: { en: [['Picking up at 2 am and not asking why I called.', 'Laughing at me first and helping me second.'], ['The night we laughed so much that nobody remembers the joke.', 'Every plan we made and then cancelled happily.'], ['That trip leaves the group chat and really happens.', 'You get your money back. Some of it.']], hi: [['Raat ke 2 baje phone uthane ke liye, bina kuch pooche.', 'Pehle hasne ke liye, phir help karne ke liye.'], ['Woh raat jab hasi ruk hi nahi rahi thi.', 'Har woh plan jo bana, aur khushi se cancel hua.'], ['Goa ka plan group chat se bahar niklega.', 'Tera udhaar wapas milega. Thoda sa.']] },
  gf: love, bf: love,
  wife: { en: [['Running half my life and letting me think I do it.', 'Every “text me when you reach”.'], ['Our quiet tea, before anyone else woke up.', 'The fight about directions. You were right.'], ['One evening a week with no phones. Mine first.', 'I’ll find things myself before asking you where they are.']], hi: [['Aadhi zindagi sambhalne ke liye, bina jataye.', 'Har “pahunch ke message karna” ke liye.'], ['Subah ki woh chai, jab ghar mein sab so rahe the.', 'Raste wali ladaai. Sahi tum hi ho.'], ['Hafte mein ek shaam, bina phone ke. Pehle mera phone.', 'Cheezein pehle khud dhoondhna, phir tumse poochna.']] },
  mother: { en: [['Asking if I’ve eaten, every single day.', 'Worrying about me so I don’t have to.'], ['Your voice on the phone when the day went badly.', 'The food you packed when I said I didn’t need any.'], ['I’ll call before you have to.', 'I’ll come home more, and not only for the food.']], hi: [['Roz poochne ke liye, “khana khaya?”', 'Meri chinta karne ke liye, mere hisse ki bhi.'], ['Bure din mein phone par aapki awaaz.', 'Woh dabba, jo mana karne par bhi pack hua.'], ['Is saal phone pehle meri taraf se aayega.', 'Ghar aana zyada hoga. Sirf khane ke liye nahi.']] },
  father: { en: [['Fixing things and never mentioning it again.', 'Saying “do you need money?” when you mean “I love you”.'], ['You waiting at the station, half an hour early.', 'Your one-line texts. I’ve saved them all.'], ['I’ll ask about your day too.', 'I’ll take your advice the first time. Most of it.']], hi: [['Sab theek kar dene ke liye, bina bataye.', '“Paise chahiye?” poochne ke liye. Matlab samajh aata hai.'], ['Station par aapka aadha ghanta pehle pahunch jaana.', 'Aapke ek line wale messages. Sab save hain.'], ['Is saal aapke din ke baare mein bhi poochna hai.', 'Aapki salah pehli baar mein hi. Zyadatar.']] },
  brother: { en: [['Taking the blame that one time. Only that one.', 'Being annoying all year and there when it counted.'], ['Every fight over the last slice.', 'You telling everyone my secret, but not the big one.'], ['I’ll return your charger. Maybe your hoodie.', 'We team up. They won’t know what hit them.']], hi: [['Ek baar mera ilzaam apne sir lene ke liye. Sirf ek baar.', 'Saal bhar dimaag khaane, aur zaroorat par saath dene ke liye.'], ['Last slice ke liye har ek ladaai.', 'Mere saare secrets batana, bas bada wala nahi.'], ['Tera charger wapas milega. Hoodie ka pata nahi.', 'Is saal hum ek team. Ghar wale sambhal jaayein.']] },
  grand: { en: [['Every story, even the ones I’ve heard ten times.', 'Slipping me money and saying “don’t tell them”.'], ['Sitting next to you while you told me how it used to be.', 'The way you say my name.'], ['I’ll visit more and bring my phone out less.', 'You teach me the recipe. I’ll write it down this time.']], hi: [['Har kahani ke liye, woh bhi jo das baar suni hai.', 'Chupke se paise dene ke liye, “kisi ko mat batana” bol kar.'], ['Aapke paas baith kar purane din sunna.', 'Aap jaise mera naam lete ho.'], ['Is saal milna zyada, phone kam.', 'Aapki recipe seekhni hai. Is baar likh kar.']] },
  work: { en: [['Saying “quick question” and meaning it.', 'Covering for me when my internet “stopped working”.'], ['Every chai break that was longer than the meeting.', 'That look across the table in the Monday call.'], ['Fewer meetings. We can dream.', 'May your weekends stay yours.']], hi: [['“Quick question” bol kar sach mein quick rehne ke liye.', 'Mera “internet chala gaya” sambhalne ke liye.'], ['Har chai break jo meeting se lambi thi.', 'Monday call mein woh ek look.'], ['Kam meetings. Sapna dekhne mein kya jaata hai.', 'Aapka weekend, sirf aapka rahe.']] },
  all: { en: [['Keeping this group alive, even with good morning photos.', 'Replying with one laughing face to everything.'], ['The one plan that really happened.', 'Every message that said “5 minutes away” from home.'], ['One photo where everyone is looking at the camera.', 'We meet. In person. All of us.']], hi: [['Group ko zinda rakhne ke liye, good morning photos se bhi.', 'Har baat par ek hi emoji bhejne ke liye.'], ['Woh ek plan jo sach mein hua.', 'Har “5 minute mein pahunche” jo ghar se aaya.'], ['Ek photo jisme sab camera ki taraf dekhein.', 'Is saal milna hai. Sach mein. Sab ko.']] },
};
W.husband = { en: [['Checking the door twice so I can sleep.', 'Every “text me when you reach”.'], W.wife.en[1], W.wife.en[2]], hi: [['Raat ko darwaza do baar check karne ke liye.', 'Har “pahunch ke message karna” ke liye.'], W.wife.hi[1], W.wife.hi[2]] };
W.sister = { en: [['Knowing what happened before I say it.', 'Being annoying all year and there when it counted.'], W.brother.en[1], ['I’ll return your charger. Maybe your top.', W.brother.en[2][1]]], hi: [['Bina bataye sab samajh jaane ke liye.', W.brother.hi[0][1]], W.brother.hi[1], ['Tera charger wapas milega. Baaki cheezon ka pata nahi.', W.brother.hi[2][1]]] };
const SAY = { en: { s1: 'Thank you for', s2: 'From 2026, I’m keeping', s3: 'In 2027', tap: 'Tap the sky', next: 'Tap for the next one', you: 'Look up. That’s you.', ready: 'Ready for 2027?', count: 'Start the countdown', hny: 'Happy New Year', on: 'Carry on' }, hi: { s1: 'Shukriya', s2: '2026 se yeh yaad saath rahegi', s3: '2027 mein', tap: 'Aasmaan par tap karo', next: 'Agla rocket, tap karo', you: 'Upar dekho. Yeh tum ho.', ready: '2027 ke liye ready?', count: 'Countdown shuru karo', hny: 'Happy New Year', on: 'Aage' } };
const MARK = { gf: ['flower', 'heart', 'star'], bf: ['flower', 'heart', 'star'], wife: ['flower', 'heart', 'star'], husband: ['flower', 'heart', 'star'], mother: ['heart', 'flower', 'star'], father: ['star', 'heart', 'flower'] };
const words = d => SAY[d.lang] || SAY.en, polite = d => d.lang === 'hi' && ['mother', 'father', 'grand', 'work', 'all'].includes(d.who);
const ideas = { s1: [], s2: [], s3: [] }, IDS = ['s1', 's2', 's3'];

const wire = form => { // fills in the words for whoever they pick, unless they wrote their own
  if (form.dataset.on) return; form.dataset.on = 1; const late = form.querySelector('#late');
  const fill = () => { const set = (W[form.who.value] || W.friend)[form.lang.value] || W.friend.en; IDS.forEach((n, i) => { const e = form.elements[n], mine = e.value.trim() && !Object.values(W).some(w => [...w.en[i], ...w.hi[i]].includes(e.value)); ideas[n].splice(0, 9, ...set[i]); if (!mine) e.value = set[i][0]; }); };
  form.who.addEventListener('change', fill); form.lang.addEventListener('change', fill); fill();
  late.addEventListener('change', () => { form.on.value = late.checked ? '2027-01-01' : ''; }); if (new Date() >= new Date(2027, 0, 2)) form.querySelector('#lock').hidden = true;
};

let timer;
const scene = (el, name) => {
  const form = document.querySelector('#form'), first = el.closest('.first'); if (form) { wire(form); form.querySelector('#late').checked = !!form.on.value; }
  if (!el._sky) { el.innerHTML = '<canvas></canvas>' + ROOFS; el._sky = Sky(el.querySelector('canvas')); el._drop = null; if (first || form) { const party = () => { if (!el.isConnected) return; if (!document.hidden && !calm) el._sky.spark(rand(.12, .88) * el._sky.W, rand(.12, .6) * el._sky.H, undefined, 34, .8); setTimeout(party, rand(900, 1700)); }; party(); } }
  if (first) return; const show = () => { if (!el.isConnected) return; el._drop?.(); el._drop = el._sky.text(name || 'Their name', { y: .42, max: .34 }); };
  clearTimeout(timer); timer = setTimeout(() => document.fonts.load('700 40px Figtree').finally(show), el._drop ? 450 : 60);
};

MAKE({
  kind: 'newyear', photos: 0, scene, ideas, fields: [{ id: 'who', max: 8 }, { id: 'lang', max: 2 }, { id: 's1', max: 110 }, { id: 's2', max: 110 }, { id: 's3', max: 110 }, { id: 'hop', max: 3 }],
  hello: 'look at the sky', again: 'Light one for someone else',
  sample: () => ({ to: 'Meera', from: 'Kabir', on: '', n: 12, pics: [], who: 'gf', lang: 'en', s1: love.en[0][0], s2: love.en[1][0], s3: love.en[2][0], hop: '' }),
  message: d => d.lang === 'hi' ? `${d.to}, aaj aasmaan mein ${polite(d) ? 'aapka' : 'tumhara'} naam likha hai 🎆 Sound on karke kholna.` : `${d.to}, your name is in the sky tonight 🎆 Open it with the sound on.`,
  reply: d => `I saw my name in the sky. Happy New Year, ${d.from}!`,
  bigger: 'Want one with your photos and your voice? <a href="../?gift=love#order">Order a custom gift</a>.',
  passOn: (form, d) => { form.from.value = d.to; form.hop.value = String(Math.min(99, (parseInt(d.hop, 10) || 0) + 1)); form.lang.value = d.lang === 'hi' ? 'hi' : 'en'; form.lang.dispatchEvent(new Event('change')); form.to.focus({ preventScroll: true }); },
  play: async g => {
    const { d, stage, esc, wait, note, live } = g, T = words(d); await document.fonts.load('700 40px Figtree').catch(() => {}); if (!live()) return;
    stage.className = 'sky'; stage.innerHTML = `<canvas></canvas>${ROOFS}<div class="words" role="status"></div><button class="hint on" type="button">${T.tap}</button>`; scrollTo(0, 0);
    const sky = Sky(stage.querySelector('canvas')), box = stage.querySelector('.words'), hint = stage.querySelector('.hint'), marks = MARK[d.who] || ['star', 'flower', 'heart']; let next = null, drop = null;
    const boom = (v = 1) => { note(62, 0, .5, .3 * v, 'triangle'); note(96, .01, .3, .16 * v, 'triangle'); for (let i = 0; i < 7; i++) note(rand(1800, 4200), .1 + i * .05 + rand(0, .03), .07, .012 * v); }, fly = () => { for (let i = 0; i < 8; i++) note(520 + i * 95, i * .07, .1, .025); };
    const say = (small, big) => { box.classList.remove('new'); void box.offsetWidth; box.classList.add('new'); box.innerHTML = `${small ? `<small>${esc(small)}</small>` : ''}<h2${big.length > 58 ? ' class="long"' : ''}>${esc(big)}</h2>`; };
    const press = (px, py) => { if (next) { const n = next; next = null; n([px, py]); } else { sky.rocket(px, Math.min(py, sky.H * .6), () => { sky.spark(px, Math.min(py, sky.H * .6)); boom(.35); }); } };
    stage.onpointerdown = e => { if (e.target === hint && hint.dataset.done) return; const r = stage.getBoundingClientRect(); press(e.clientX - r.left, e.target === hint ? sky.H * .3 : e.clientY - r.top); }; hint.onclick = e => { if (e.detail === 0 && !hint.dataset.done) press(sky.W / 2, sky.H * .3); };
    const tap = label => new Promise(r => { hint.textContent = label; hint.classList.add('on'); hint.hidden = false; next = r; }), up = () => new Promise(r => { hint.hidden = true; fly(); drop?.(); drop = null; sky.rocket(sky.W / 2, sky.H * .3, () => { boom(); r(); }); });
    await tap(T.tap); await up(); if (!live()) return; drop = sky.text(d.to, { max: .24 }); [523, 659, 784, 1047].forEach((f, i) => note(f, .15 + i * .09, .8, .07, 'triangle'));
    await wait(700); if (!live()) return; say('', polite(d) ? 'Upar dekhiye. Yeh aap hain.' : T.you); await wait(900);
    const tunes = [[587, 740], [659, 784], [698, 880]]; let k = 0;
    for (const n of IDS) { if (!d[n]) continue; await tap(T.next); box.innerHTML = ''; await up(); if (!live()) return; drop = sky.shape(marks[k % 3], COL[k % 3 === 0 ? 1 : k % 3 === 1 ? 0 : 2]); tunes[k++ % 3].forEach((f, i) => note(f, .1 + i * .12, .9, .07, 'triangle')); await wait(350); if (!live()) return; say(T[n], d[n]); await wait(1300); }
    await tap(T.count); box.innerHTML = ''; hint.hidden = true;
    for (const c of ['3', '2', '1']) { drop?.(); drop = sky.text(c, { max: .34, colour: COL[3 - c] }); note(440, 0, .25, .14, 'triangle'); await wait(900); if (!live()) return; }
    drop(); drop = null; boom(1.2); drop = sky.text('2027', { max: .26 }); say(T.hny, d.to);
    // Auld Lang Syne, older than any copyright
    let t = .3; for (const [f, l] of [[392, 1], [523, 1.5], [523, .5], [523, 1], [659, 1], [587, 1.5], [523, .5], [587, 1], [659, 1], [523, 1.5], [523, .5], [659, 1], [784, 1], [880, 3]]) { note(f, t, l * .5 + .3, .1, 'triangle'); note(f / 2, t, l * .5 + .2, .05); t += l * .42; }
    for (let i = 0; i < (calm ? 3 : 15); i++) setTimeout(() => { if (!live()) return; sky.spark(rand(.08, .92) * sky.W, rand(.06, .62) * sky.H, undefined, 40, rand(.7, 1.2)); if (i % 3 === 0) boom(.3); }, 250 + i * 300);
    await wait(2600); if (!live()) return; hint.textContent = T.on; hint.hidden = false; hint.dataset.done = 1; await new Promise(r => { hint.onclick = r; }); if (!live()) return; stage.onpointerdown = null;
    const hop = Math.min(99, parseInt(d.hop, 10) || 0), a = (t, on) => `<button type="button" aria-pressed="${!!on}" data-answer="${esc(t)}">${esc(t)}</button>`;
    g.end(`<h2>${T.hny}, ${esc(d.to)}</h2><ul class="wish">${IDS.filter(n => d[n]).map(n => `<li><b>${T[n]}</b>${esc(d[n])}</li>`).join('')}</ul><p><b>${esc(d.from)}</b></p>${hop ? `<p class="hops">This wish has been passed on ${hop === 1 ? 'once' : hop + ' times'} to reach you.</p>` : ''}<div class="answers" role="group" aria-label="What to tell ${esc(d.from)}">${d.lang === 'hi' ? a('Mera naam aasmaan mein dekha. Happy New Year!', 1) + a('Dekh liya. Ab party kab hai?') : a('I saw my name in the sky. Happy New Year!', 1) + a('I saw it. Now, where’s my party?')}</div>`);
  },
});
})();
