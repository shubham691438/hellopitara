// Draws the contract: a parody of stamp paper worth eleven laddoos. It copies no real emblem or government wording.
window.PAPER = (() => {
const W = 1080, H = 1920, TAU = Math.PI * 2;
const INK = { green: '#1c6a52', rose: '#b5305a', black: '#1b1a22', purple: '#4a2f9e', red: '#c4202c', blue: '#1c3fa0', paper: '#dcefe0' };
const RULES = [
  'The groom will not complain to the bride. She already knew.', 'If payment is late, the left shoe leaves the city.', 'Cash, UPI and gold are accepted. Excuses are not.', 'Any discount must be earned by dancing in public.',
  'The best man is responsible for all shouting.', 'Fake shoes will be laughed at, then kept.', 'Crying is allowed. Refunds are not.', 'Calling Mummy will double the price.',
  'The money will be shared equally. This is also a joke.', 'The groom may not wear bathroom slippers in photos.', 'Socks are not part of this deal.', 'One gulab jamun will be charged for every hour of delay.',
];
const SAYS = [
  ['The left shoe just moved further away.', 'Our sister is priceless. The shoes are not.', 'Nani heard your offer. Nani is hurt.', 'That is the price of one shoelace.', 'Nice try. Come back with an adult.', 'Every minute you think, it goes up.'],
  ['I came here by train.', 'I am already paying with my whole life.', 'The band took everything.', 'My CA is standing right here.', 'These are last year’s shoes.', 'I can marry in socks. Watch me.'],
];
const rs = n => '₹' + Number(n).toLocaleString('en-IN');
const seed = s => { let h = 9; for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) % 2147483647; return () => (h = h * 48271 % 2147483647) / 2147483647; };
const layer = f => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d')); return c; };
const SHOE = ['M-62 -2C-70 -12 -80 -14 -82 -26C-83 -36 -72 -38 -70 -30C-66 -24 -58 -20 -44 -22C-26 -26 -12 -34 4 -30C16 -28 28 -30 40 -36C52 -40 62 -36 64 -22L66 8Q66 16 58 16H-40Q-60 14 -62 -2Z', 'M4 -30C16 -28 28 -30 40 -36C50 -39 60 -36 63 -26C52 -16 36 -10 20 -12C8 -14 2 -22 4 -30Z', 'M-62 6H66V10Q66 18 58 18H-42Q-58 18 -62 6Z'];

const text = (x, t, a, b, font, col, max, align = 'center') => { x.textAlign = align; x.fillStyle = col; let [, n] = font.match(/(\d+)px/), f = font; x.font = f; while (max && x.measureText(t).width > max && n > 18) { n -= 2; f = font.replace(/\d+px/, n + 'px'); x.font = f; } x.fillText(t, a, b); return x.measureText(t).width; };
const wrap = (x, t, w) => { const out = []; let l = ''; for (const k of t.split(' ')) { if (l && x.measureText(l + ' ' + k).width > w) { out.push(l); l = k; } else l = l ? l + ' ' + k : k; } return [...out, l]; };
const TYPE = '"Special Elite",Hind', HEAD = '"Rozha One"', HAND = 'Kalam';

// Fine engraved line work, like a banknote.
const rosette = (x, cx, cy, R, k, col, n = 9, dip = .3) => { x.strokeStyle = col; x.lineWidth = 1.3; for (let j = 0; j < n; j++) { x.beginPath(); for (let i = 0; i <= 360; i++) { const a = i / 360 * TAU, r = R * (1 - dip + dip * Math.sin(k * a + j / n * TAU)); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.stroke(); } };
const band = (x, x0, y0, len, up, amp, col) => { x.strokeStyle = col; x.lineWidth = 1.4; const waves = Math.round(len / 60); for (let j = 0; j < 8; j++) { x.beginPath(); for (let i = 0; i <= len; i += 4) { const v = Math.sin(i / len * waves * Math.PI + j / 8 * Math.PI) * amp * Math.cos(j * .39); x[i ? 'lineTo' : 'moveTo'](up ? x0 + v : x0 + i, up ? y0 + i : y0 + v); } x.stroke(); } };
const laddoo = (x, cx, cy) => {
  rosette(x, cx, cy, 116, 16, INK.rose, 10, .26); x.fillStyle = INK.paper; x.beginPath(); x.arc(cx, cy, 66, 0, TAU); x.fill(); x.lineWidth = 5; x.strokeStyle = INK.rose; x.stroke();
  text(x, '११', cx, cy + 28, `84px ${HEAD}`, INK.rose);
};
const base = layer(x => {
  x.fillStyle = INK.paper; x.fillRect(0, 0, W, H);
  // the pale background waves
  x.globalAlpha = .2; for (let y = 60; y < H; y += 15) { x.strokeStyle = y % 2 ? INK.rose : INK.green; x.lineWidth = 1.2; x.beginPath(); for (let i = 40; i <= W - 40; i += 8) x[i > 40 ? 'lineTo' : 'moveTo'](i, y + Math.sin(i / 74 + y / 130) * 11); x.stroke(); }
  x.globalAlpha = .13; rosette(x, W / 2, 1260, 420, 14, INK.green, 14, .22); rosette(x, W / 2, 1260, 250, 9, INK.rose, 12, .4); x.globalAlpha = 1;
  // the frame
  for (const [a, b, l, u] of [[62, 62, W - 124, 0], [62, H - 62, W - 124, 0], [62, 62, H - 124, 1], [W - 62, 62, H - 124, 1]]) band(x, a, b, l, u, 22, INK.green);
  x.strokeStyle = INK.green; x.lineWidth = 5; x.strokeRect(32, 32, W - 64, H - 64); x.lineWidth = 3; x.strokeRect(92, 92, W - 184, H - 184);
});
// The stamp at the top needs the fonts, so it is made once they are ready.
let top = null;
const stampTop = () => layer(x => {
  x.fillStyle = INK.green; x.fillRect(94, 94, W - 188, 74); text(x, 'शादी विभाग', W / 2, 148, `50px ${HEAD}`, INK.paper);
  const cy = 356; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, r = i % 2 ? 176 : 158; x.strokeStyle = INK.green; x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * 128, cy + Math.sin(a) * 128); x.lineTo(W / 2 + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); }
  x.fillStyle = INK.paper; x.beginPath(); x.arc(W / 2, cy, 134, 0, TAU); x.fill(); x.lineWidth = 6; x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(W / 2, cy, 122, 0, TAU); x.stroke();
  for (const [dx, dy, s] of [[28, -6, 1.18], [2, 38, 1.3]]) { x.save(); x.translate(W / 2 + dx, cy + dy); x.scale(s, s); const a = new Path2D(SHOE[0]); x.fillStyle = INK.paper; x.fill(a); x.save(); x.clip(a); x.strokeStyle = INK.green; x.lineWidth = 1.5; for (let i = -190; i < 190; i += 5.5) { x.beginPath(); x.moveTo(i, 30); x.lineTo(i + 60, -50); x.stroke(); } x.restore(); x.lineWidth = 4; x.stroke(a); x.fillStyle = INK.green; x.fill(new Path2D(SHOE[1])); x.fill(new Path2D(SHOE[2])); x.beginPath(); x.arc(-78, -30, 6, 0, TAU); x.fill(); x.restore(); }
  laddoo(x, 232, cy); laddoo(x, W - 232, cy);
  text(x, 'ग्यारह लड्डू', 232, cy + 168, `36px ${HEAD}`, INK.rose); text(x, 'Eleven laddoos', W - 232, cy + 168, `36px ${HEAD}`, INK.rose);
  x.fillStyle = INK.rose; x.fillRect(94, 566, W - 188, 82); text(x, 'SHAADI NON JUDICIAL', W / 2, 626, `58px ${HEAD}`, INK.paper, 800);
});
// An inked thumb: broken loops inside an oval. The same name always gives the same print.
const thumb = (x, cx, cy, name, k = 1, tilt = -.12, col = INK.purple) => {
  const r = seed(name), sx = r() * 14 - 7, sy = 16 + r() * 18; x.save(); x.translate(cx, cy); x.rotate(tilt); x.scale(k, k); x.beginPath(); x.ellipse(0, 0, 62, 84, 0, 0, TAU); x.clip(); x.strokeStyle = col; x.lineCap = 'round';
  for (let i = 1; i < 19; i++) { x.globalAlpha = .62 + r() * .34; x.lineWidth = 3.6 + r() * 1.4; x.setLineDash([18 + r() * 60, 5 + r() * 5]); x.lineDashOffset = r() * 60; x.beginPath(); for (let a = 0; a <= 64; a++) { const t = a / 64 * TAU, q = i * 6.4, px = sx + Math.cos(t) * q * .74 + Math.sin(t * 2 + i * .35) * 2.4, py = sy + Math.sin(t) * q * (Math.sin(t) > 0 ? .7 : 1.12); x[a ? 'lineTo' : 'moveTo'](px, py); } x.stroke(); }
  x.restore();
};
// Rubber stamps are worn: small gaps are cut out of the ink.
const rubber = (x, cx, cy, rot, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); k.translate(w / 2, h / 2); k.scale(.88, .88); f(k); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'destination-out'; const r = seed(w + 'x' + h); for (let i = 0; i < w * h / 260; i++) { k.globalAlpha = r(); k.beginPath(); k.arc(r() * w, r() * h, r() * 2.1, 0, TAU); k.fill(); } x.save(); x.translate(cx, cy); x.rotate(rot); x.globalAlpha = .86; x.drawImage(c, -w / 2, -h / 2); x.restore(); };
const aunty = (x, cx, cy) => rubber(x, cx, cy, -.2, 300, 300, k => {
  k.strokeStyle = k.fillStyle = INK.purple; for (const [r, w] of [[142, 7], [130, 2.5], [88, 2.5]]) { k.lineWidth = w; k.beginPath(); k.arc(0, 0, r, 0, TAU); k.stroke(); }
  k.font = `700 26px Hind`; k.textAlign = 'center'; const t = 'MAUSI APPROVED  ★  NO REFUNDS  ★  '; [...t].forEach((c, i) => { k.save(); k.rotate(i / t.length * TAU - 1.42); k.fillText(c, 0, -99); k.restore(); });
  k.font = `44px ${HEAD}`; k.fillText('Bua ji', 0, 4); k.font = '700 21px Hind'; k.fillText('has seen this', 0, 36);
});
const done = (x, cx, cy) => rubber(x, cx, cy, -.13, 440, 170, k => { k.strokeStyle = k.fillStyle = INK.red; k.lineWidth = 9; k.strokeRect(-208, -74, 416, 148); k.lineWidth = 3; k.strokeRect(-194, -60, 388, 120); k.textAlign = 'center'; k.font = `86px ${HEAD}`; k.fillText('DEAL DONE', 0, 30, 360); });

// d: {b, g, s, rules: [], own, offers: [[price, line]], signed}. Even offers come from the bride's side. `ink` is 0 to 1 while a thumb is being pressed.
const draw = (cv, d, o = {}) => {
  const x = cv.getContext('2d'); cv.width = W; cv.height = H; x.drawImage(base, 0, 0); if (top) x.drawImage(top, 0, 0);
  const b = d.b || 'the bride', g = d.g || 'the groom', s = d.s || 'her cousins', n = d.offers.length;
  text(x, 'Joota Chupai Agreement', W / 2, 738, `76px ${HEAD}`, INK.black, 850);
  x.font = `30px ${TYPE}`; x.fillStyle = INK.black; x.textAlign = 'left'; let y = 792; for (const l of wrap(x, `This deal is made at the wedding of ${b} and ${g}, between ${s}, who will have the shoes, and ${g}, who will have only socks.`, 830)) { x.fillText(l, 126, y); y += 40; }

  // the money: every refused price stays on the paper, crossed out by hand
  const py = 966; x.fillStyle = '#ffffff8c'; x.fillRect(122, py - 22, W - 244, 262); x.strokeStyle = INK.black; x.lineWidth = 3; x.strokeRect(122, py - 22, W - 244, 262);
  text(x, 'Price for two shoes', 148, py + 22, `29px ${TYPE}`, INK.black, 400, 'left');
  const [now, line] = d.offers[n - 1], who = (n - 1) % 2, old = d.offers.slice(0, -1).slice(-4); let ox = 148;
  if (old.length) { const size = d.signed ? (old.length > 3 ? 29 : 36) : old.length > 3 ? 38 : 44, gap = d.signed ? 22 : 34; for (const [i, [p]] of old.entries()) { const k = n - 1 - old.length + i, c = k % 2 ? INK.blue : INK.red, w = text(x, rs(p), ox, py + 82, `700 ${size}px ${HAND}`, k ? c : INK.black, 0, 'left'); x.strokeStyle = k % 2 ? INK.red : INK.blue; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(ox - 8, py + 74); x.bezierCurveTo(ox + w * .3, py + 58, ox + w * .6, py + 80, ox + w + 10, py + 62); x.stroke(); ox += w + gap; } }
  text(x, rs(now), 146, py + (old.length ? 176 : 152), old.length ? `700 104px ${HAND}` : `126px ${HEAD}`, old.length ? (who ? INK.blue : INK.red) : INK.black, d.signed ? 480 : 780, 'left');
  if (n > 1) text(x, `“${SAYS[who][line]}” ${who ? g : s}`, 148, py + 222, `700 31px ${HAND}`, who ? INK.blue : INK.red, 784, 'left'); else text(x, 'Two shoes. One payment. No tears.', 148, py + 214, `29px ${TYPE}`, INK.black, 784, 'left');

  y = 1266; const all = [...d.rules.map(i => RULES[i])]; if (d.own) all[all.length - 1] = d.own;
  // the biggest lettering that still leaves room for the thumbs
  const size = [34, 32, 30, 28].find(z => { x.font = `${z}px ${TYPE}`; return all.reduce((h, t) => h + wrap(x, t, 786).length * z * 1.21 + 13, 0) < 292; }) || 27, step = size * 1.21;
  all.forEach((t, i) => { text(x, `${i + 1}.`, 126, y, `${size + 6}px ${HEAD}`, INK.rose, 0, 'left'); x.font = `${size}px ${TYPE}`; x.fillStyle = INK.black; for (const l of wrap(x, t, 786)) { x.fillText(l, 174, y); y += step; } y += 13; });

  // thumbs
  for (const [i, cx, name, role] of [[0, 290, s, 'For the bride’s side'], [1, 790, g, 'The barefoot groom']]) {
    x.setLineDash([9, 8]); x.strokeStyle = INK.black; x.lineWidth = 2.4; x.strokeRect(cx - 80, 1562, 160, 180); x.setLineDash([]);
    const on = i ? d.signed : d.stamped, press = o.press === i ? o.ink : 0; if (on || press) { x.save(); x.globalAlpha = 1; if (!on) { x.beginPath(); x.rect(cx - 80, 1742 - 180 * press, 160, 180 * press); x.clip(); } thumb(x, cx, 1652, name + i, .98, i ? .14 : -.12); x.restore(); } else text(x, 'thumb here', cx, 1660, `25px ${TYPE}`, '#1b1a2299', 150);
    text(x, name, cx, 1784, `700 40px ${HAND}`, i ? INK.blue : INK.red, 380); text(x, role, cx, 1813, `23px ${TYPE}`, INK.black, 380);
  }
  if (d.stamped) aunty(x, 540, 1668); if (d.signed) done(x, 792, 1052);
  x.fillStyle = INK.green; x.fillRect(94, 1824, W - 188, 4); x.fillStyle = INK.paper; x.fillRect(180, 1838, W - 360, 46); text(x, 'hellopitara.netlify.app/joota-chupai', W / 2, 1871, '600 31px Hind', INK.green, 700);
};
const ready = Promise.race([Promise.all([`84px ${HEAD}`, '31px "Special Elite"', `700 44px ${HAND}`, '700 26px Hind', '600 31px Hind'].map(f => document.fonts.load(f, 'A₹शा'))), new Promise(r => setTimeout(r, 4000))]).catch(() => {}).then(() => { top = stampTop(); });
return { draw, ready, thumb, RULES, SAYS, INK, rs };
})();
