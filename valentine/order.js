// The judge, and the court order they sign. The judge is one drawing, used on the page and on the order.
window.COURT = (() => {
const INK = '#2b0a14', heart = (x, y, s, c = '#c8102e') => `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0 9C-3-3-20-4-20 10-20 23-6 30 0 37 6 30 20 23 20 10 20-4 3-3 0 9Z"/>`;
const curls = (x, y, n, r = 15, step = 24) => [...Array(n)].map((_, i) => `<circle cx="${x}" cy="${y + i * step}" r="${r}"/><path d="M${x - r * .5} ${y + i * step}a${r * .5} ${r * .5} 0 1 1 ${r * .5} ${r * .5}" fill="none"/>`).join('');
const judge = `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<path d="M112 330c-2-76 30-116 88-116s92 40 90 116Z" fill="${INK}"/><path d="M200 222l-32 22 32 72 32-72Z" fill="#fff"/><path d="M200 232l-17 13 17 34 17-34Z" fill="#c8102e" stroke="none"/>
<g fill="#f3e9d8">${curls(134, 128, 5)}${curls(266, 128, 5)}</g>
<path d="M142 160c0-48 24-78 58-78s58 30 58 78-24 74-58 74-58-26-58-74Z" fill="#fff"/>
<g fill="#f3e9d8"><path d="M138 128c0-46 26-70 62-70s62 24 62 70c-20-16-40-22-62-22s-42 6-62 22Z"/><circle cx="160" cy="92" r="15"/><circle cx="187" cy="78" r="15"/><circle cx="215" cy="78" r="15"/><circle cx="241" cy="92" r="15"/></g>
<g fill="#fff"><circle cx="176" cy="154" r="20"/><circle cx="224" cy="154" r="20"/></g><path d="M196 152q4-5 8 0" fill="none"/>
<circle cx="180" cy="156" r="7" fill="${INK}" stroke="none"/><circle cx="220" cy="156" r="7" fill="${INK}" stroke="none"/>
<g class="lid" fill="#fff"><circle cx="176" cy="154" r="20"/><circle cx="224" cy="154" r="20"/><path d="M162 157q14 8 28 0M210 157q14 8 28 0" fill="none"/></g>
<g class="brow" fill="none" stroke-width="6"><path d="M160 125l26 5"/><path d="M240 125l-26 5"/></g>
<path d="M186 180l14-7 14 7-14 24Z" fill="#f0a02c"/><g stroke="none" fill="#ffb3c2"><circle cx="160" cy="188" r="9"/><circle cx="240" cy="188" r="9"/></g></g>`;
const room = (card = '') => `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice"><rect x="-600" y="-600" width="1600" height="1000" fill="#0f5a48"/><g fill="#0a4033">${[...Array(16)].map((_, i) => `<rect x="${-560 + i * 100}" y="-600" width="6" height="1000"/>`).join('')}</g>
<g id="scene"><path d="M88 400V96c0-62 50-92 112-92s112 30 112 92v304Z" fill="#a8622a" stroke="${INK}" stroke-width="4"/>${heart(200, 14, .75, '#ffd3dc')}${judge}
<g class="wing"><path d="M268 262c16-20 44-24 60-10-4 20-30 36-56 34Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M322 262l-8-66" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M322 262l-8-66" stroke="#d08a3e" stroke-width="6" stroke-linecap="round"/><rect x="282" y="172" width="62" height="34" rx="6" transform="rotate(-7 313 189)" fill="#c8102e" stroke="${INK}" stroke-width="4"/></g>
<rect x="-600" y="318" width="1600" height="100" fill="#d08a3e"/><rect x="-600" y="306" width="1600" height="20" fill="#8a4f1d" stroke="${INK}" stroke-width="4"/>${[...Array(12)].map((_, i) => `<rect x="${-532 + i * 124}" y="344" width="100" height="80" fill="none" stroke="#8a4f1d" stroke-width="4"/>`).join('')}<ellipse cx="330" cy="306" rx="34" ry="9" fill="#8a4f1d" stroke="${INK}" stroke-width="4"/>${card}</g></svg>`;
const tag = t => `<g class="card"><rect x="112" y="282" width="176" height="86" rx="4" fill="#ffd3dc" stroke="${INK}" stroke-width="4"/><circle cx="200" cy="296" r="5" fill="${INK}"/><text x="200" y="345" text-anchor="middle" font-family="Caprasimo" font-size="${t.length > 10 ? 25 : 32}" fill="${INK}">${t}</text></g>`;
let bird; const ready = Promise.all([document.fonts.load('90px Caprasimo'), document.fonts.load('500 40px Gantari'), document.fonts.load('700 40px Gantari'), new Promise(r => { bird = new Image(); bird.onload = bird.onerror = r; bird.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="960" viewBox="80 40 240 290"><style>.lid{opacity:0}.brow{transform:translateY(243px) scaleY(-1)}</style>${judge}</svg>`); })]).catch(() => {});

const wrap = (g, t, w) => { const out = []; let l = ''; for (let word of t.split(' ')) { while (g.measureText(word).width > w) { let n = word.length; while (n > 1 && g.measureText(word.slice(0, n)).width > w) n--; if (l) { out.push(l); l = ''; } out.push(word.slice(0, n)); word = word.slice(n); } const next = l ? l + ' ' + word : word; if (l && g.measureText(next).width > w) { out.push(l); l = word; } else l = next; } return [...out, l]; };
const ink = (g, sign, x, y, w, h) => { g.lineWidth = 9; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; for (const s of sign) { g.beginPath(); s.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a / 63 * w, y + b / 63 * h)); if (s.length === 1) g.lineTo(x + s[0][0] / 63 * w + 1, y + s[0][1] / 63 * h); g.stroke(); } };
// d is the case, end is yes, day or friend, sign is a list of strokes from 0 to 63 each way
const draw = (cv, d, end, sign, words) => {
  cv.width = 1080; cv.height = 1920; const g = cv.getContext('2d'), L = 120, W = 840;
  g.fillStyle = '#0f5a48'; g.fillRect(0, 0, 1080, 1920); g.fillStyle = '#0a4033'; for (let x = 60; x < 1080; x += 160) g.fillRect(x, 0, 9, 1920);
  g.fillStyle = INK; g.fillRect(66, 396, 960, 1360); g.fillStyle = '#ffd3dc'; g.fillRect(54, 384, 960, 1360);
  g.save(); g.beginPath(); g.rect(0, 0, 1080, 384); g.clip(); if (bird?.width) g.drawImage(bird, 360, 34, 360, 435); g.restore(); g.fillStyle = '#8a4f1d'; g.fillRect(34, 372, 1000, 26);
  g.textBaseline = 'alphabetic'; let y = 0, k = 1, dry = true;
  const put = (t, weight, size, face, lead, gap = 0, color = INK, x = L, w = W) => { g.font = `${weight} ${size * k}px ${face}`; g.fillStyle = color; for (const l of wrap(g, t, w)) { if (!dry) g.fillText(l, x, y); y += lead * k; } y += gap * k; };
  const text = () => {
    y = 470; put('The Court of Hearts', 700, 38, 'Gantari', 40, 124); put('Guilty.', 400, 170, 'Caprasimo', 70, 34, '#c8102e'); put(words.found, 400, 56, 'Caprasimo', 64, 34); put('The evidence', 700, 36, 'Gantari', 54, 6);
    for (const e of d.ev) { const top = y; put(e, 500, 39, 'Gantari', 47, 10, INK, L + 46, W - 46); if (!dry) { g.fillStyle = '#c8102e'; g.beginPath(); g.arc(L + 14, top - 12 * k, 9, 0, 7); g.fill(); } }
    y += 28 * k; put(words.head, 700, 36, 'Gantari', 58, 4); put(words.sentence, 400, 54, 'Caprasimo', 60); return y;
  };
  while (text() > 1510 && k > .6) k -= .03; dry = false; text(); k = 1; // long words shrink until the signature has room
  ink(g, sign, L, 1530, 440, 130); g.fillStyle = INK; g.fillRect(L, 1672, 470, 4); y = 1714; put(d.to, 700, 32, 'Gantari', 30);
  g.save(); g.translate(815, 1590); g.rotate(-.2); g.strokeStyle = g.fillStyle = '#c8102e'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 98, 0, 7); g.stroke(); g.textAlign = 'center'; g.font = '42px Caprasimo'; g.fillText(words.stamp[0], 0, -4); g.fillText(words.stamp[1], 0, 42); g.restore();
  g.textAlign = 'center'; y = 1838; put('Take someone to court: hellopitara.com/valentine', 700, 36, 'Gantari', 40, 0, '#fff', 540, 1000); g.textAlign = 'left';
};
return { judge, room, tag, heart, draw, ready };
})();
