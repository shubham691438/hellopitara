// Turns two finger drawings into a painted film poster, all on a canvas.
// A drawing is a list of strokes: { c: colour number, s: 0 thin or 1 thick, p: [[x, y], ...] } on a 160 x 200 grid.
(() => {
const GW = 160, GH = 200;
const INK = ['#1b1020', '#d3222f', '#f07f13', '#ffc21a', '#1c8a56', '#1f5cc4', '#7b4420', '#f2679a'];
const SIZE = [2.6, 7.5];
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hash = t => { let h = 7; for (const c of t) h = (h * 31 + c.codePointAt(0)) % 2147483646; return h + 1; };
const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mix = (a, b, t) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };

const trace = (x, p) => { x.beginPath(); x.moveTo(p[0][0], p[0][1]); if (p.length === 1) x.lineTo(p[0][0] + .01, p[0][1]); for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); if (p.length > 1) x.lineTo(...p[p.length - 1]); };
// upto counts points, so the drawing can be replayed in the order it was made
const strokes = (x, d, { grow = 0, color, upto = 1e9 } = {}) => { x.lineCap = x.lineJoin = 'round'; for (const s of d) { if (upto <= 0) return; x.strokeStyle = color || INK[s.c]; x.lineWidth = SIZE[s.s] + grow; trace(x, s.p.slice(0, Math.max(1, upto))); x.stroke(); upto -= s.p.length; } };

// Cut the figure out: close small gaps, flood from the edge, keep what the flood never reached.
const M = 20;
const cutout = (d, look, scale = 5) => {
  const w = GW + M * 2, h = GH + M * 2, m = make(w, h), x = m.getContext('2d', { willReadFrequently: true });
  x.translate(M, M); strokes(x, d, { grow: 9, color: '#000' }); x.setTransform(1, 0, 0, 1, 0, 0);
  const img = x.getImageData(0, 0, w, h), a = img.data, out = new Uint8Array(w * h), q = [0]; out[0] = 1;
  while (q.length) { const i = q.pop(), cx = i % w; for (const [j, ok] of [[i - 1, cx > 0], [i + 1, cx < w - 1], [i - w, i >= w], [i + w, i < w * (h - 1)]]) if (ok && !out[j] && a[j * 4 + 3] < 128) { out[j] = 1; q.push(j); } }
  let x0 = w, y0 = h, x1 = 0, y1 = 0; const R = 3;
  for (let i = 0; i < w * h; i++) { const cx = i % w, cy = (i / w) | 0; let far = !out[i]; for (let dy = -R; far && dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= R * R && out[Math.max(0, Math.min(h - 1, cy + dy)) * w + Math.max(0, Math.min(w - 1, cx + dx))]) { far = false; break; } a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = 0; a[i * 4 + 3] = far ? 255 : 0; if (far) { x0 = Math.min(x0, cx); x1 = Math.max(x1, cx); y0 = Math.min(y0, cy); y1 = Math.max(y1, cy); } }
  if (x1 < x0) { x0 = y0 = M; x1 = w - M; y1 = h - M; }
  x.putImageData(img, 0, 0);
  const bw = (x1 - x0 + 1) * scale, bh = (y1 - y0 + 1) * scale, big = make(bw, bh), g = big.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(m, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, bw, bh);
  const bi = g.getImageData(0, 0, bw, bh); for (let i = 3; i < bi.data.length; i += 4) bi.data[i] = Math.max(0, Math.min(255, (bi.data[i] - 100) * 5)); g.putImageData(bi, 0, 0);
  // Paint the figure like a hoarding: warm light on one side, coloured shadow on the other.
  const r = rng(look.seed); g.globalCompositeOperation = 'source-in'; g.fillStyle = look.skin; g.fillRect(0, 0, bw, bh); g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round';
  for (let i = 0; i < 520; i++) { const px = r() * bw, py = r() * bh, t = px / bw + (r() - .5) * .35, L = 24 + r() * 70; g.strokeStyle = t < .5 ? mix(look.light, look.skin, t * 2) : mix(look.skin, look.shade, (t - .5) * 2); g.globalAlpha = .34; g.lineWidth = 8 + r() * 22; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + L * .5, py + L * .5, px + L * .3, py + L); g.stroke(); }
  g.globalAlpha = 1; g.save(); g.scale(scale, scale); g.translate(M - x0, M - y0); strokes(g, d); g.restore();
  // a few dry brush marks over the lines so ink and paint sit together
  for (let i = 0; i < 90; i++) { const px = r() * bw, py = r() * bh; g.strokeStyle = px < bw / 2 ? look.light : look.shade; g.globalAlpha = .16; g.lineWidth = 3 + r() * 6; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 20 + r() * 40, py - 20 - r() * 30); g.stroke(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return big;
};
const tint = (c, col) => { const t = make(c.width, c.height), g = t.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, t.width, t.height); return t; };
const place = (x, c, cx, cy, w, h, rot, rim, drop) => { const k = Math.min(w / c.width, h / c.height), W = c.width * k, H = c.height * k; x.save(); x.translate(cx, cy); x.rotate(rot); if (drop) { x.globalAlpha = .5; x.drawImage(tint(c, drop), -W / 2 + 26, -H / 2 + 30, W, H); x.globalAlpha = 1; } if (rim) { const t = tint(c, rim), n = Math.max(3, W / 60); for (let i = 0; i < 20; i++) x.drawImage(t, -W / 2 + Math.cos(i * .314) * n, -H / 2 + Math.sin(i * .314) * n, W, H); } x.drawImage(c, -W / 2, -H / 2, W, H); x.restore(); };

// Brushwork that streams out from one point, coloured by distance
const wash = (x, W, H, cols, fx, fy, r, n = 2300) => { x.fillStyle = cols[cols.length - 1]; x.fillRect(0, 0, W, H); const far = Math.hypot(Math.max(fx, W - fx), Math.max(fy, H - fy)); x.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = r() * W, py = r() * H, dx = px - fx, dy = py - fy, D = Math.hypot(dx, dy) || 1, t = Math.min(.999, D / far + (r() - .5) * .16), k = Math.max(0, t) * (cols.length - 1), c = mix(cols[Math.floor(k)], cols[Math.floor(k) + 1], k % 1), L = 50 + r() * 130, a = Math.atan2(dy, dx) + (r() - .5) * .3, w = 14 + r() * 34; x.globalAlpha = .62; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); x.globalAlpha = .2; x.strokeStyle = r() < .5 ? '#ffffff' : '#000000'; x.lineWidth = 1.5; for (let b = -1; b < 2; b++) { const o = b * w * .3; x.beginPath(); x.moveTo(px - Math.sin(a) * o, py + Math.cos(a) * o); x.lineTo(px + Math.cos(a) * L * .8 - Math.sin(a) * o, py + Math.sin(a) * L * .8 + Math.cos(a) * o); x.stroke(); } } x.globalAlpha = 1; };
const blob = (x, cx, cy, R, col, r, n = 60) => { x.strokeStyle = col; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R * .82, l = r() * .5; x.lineWidth = R * (.12 + r() * .12); x.beginPath(); x.arc(cx, cy, d, a, a + .4 + l); x.stroke(); } };
const rays = (x, cx, cy, n, R, col, alpha) => { x.globalAlpha = alpha; x.fillStyle = col; for (let i = 0; i < n; i++) { const a = i / n * 6.283; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.lineTo(cx + Math.cos(a + 3.14 / n) * R, cy + Math.sin(a + 3.14 / n) * R); x.fill(); } x.globalAlpha = 1; };

const GENRES = {
  romance: { sky: ['#ffe07a', '#ffae3b', '#f2603f', '#c8235a', '#6d1450'], f: [.5, .36], face: '#ffe9c2', edge: '#7a0f4b', look: [['#ffe3b0', '#fff6cf', '#f08a5a'], ['#ffd6a0', '#fff1c4', '#e8708a']], rim: '#fff0b8', drop: '#4a0c3a', foot: '#5a1046',
    back(x, W, H, r) { blob(x, W / 2, H * .36, 400, '#ffd84f', r, 90); blob(x, W / 2, H * .36, 300, '#fff0a8', r, 60); },
    cast(x, A, B, W) { place(x, A, W * .3, 800, 620, 800, -.09, this.rim, this.drop); place(x, B, W * .7, 860, 620, 800, .09, this.rim, this.drop); },
    front(x, W, H, r) { for (let i = 0; i < 46; i++) { const y = r() * H, s = 12 + r() * 26; if (y > 1240 || (y > 400 && y < 1180)) continue; x.save(); x.translate(r() * W, y); x.rotate(r() * 6); x.fillStyle = r() < .5 ? '#ff4d6d' : '#d3143f'; x.beginPath(); x.ellipse(0, 0, s, s * .55, 0, 0, 7); x.fill(); x.fillStyle = '#ff97a8'; x.beginPath(); x.ellipse(-s * .2, -s * .12, s * .5, s * .18, 0, 0, 7); x.fill(); x.restore(); } } },
  comedy: { sky: ['#fffbdc', '#ffe14d', '#ffb52e', '#35bfae', '#0c6a80'], f: [.5, .4], face: '#ffe14d', edge: '#c2263a', look: [['#ffdca4', '#fff4c8', '#e2874a'], ['#ffd59c', '#fff0c0', '#d9704e']], rim: '#fffdf0', drop: '#07475a', foot: '#0a3f52',
    back(x, W, H, r) { rays(x, W * .5, H * .4, 18, 1900, '#fff7c4', .3); x.fillStyle = '#0c6a80'; for (let i = 0; i < 26; i++) for (let j = 0; j < 9; j++) { const k = 13 - j * 1.3; for (const s of [0, 1]) { x.beginPath(); x.arc(i * 44 + (j % 2) * 22, s ? 1240 - j * 38 : 190 + j * 38, k, 0, 7); x.globalAlpha = .3; x.fill(); } } x.globalAlpha = 1; },
    cast(x, A, B, W) { place(x, A, W * .3, 720, 600, 800, -.15, this.rim, this.drop); place(x, B, W * .7, 800, 600, 800, .15, this.rim, this.drop); },
    front(x, W, H, r) { const cols = ['#ff4d5e', '#ffe14d', '#35bfae', '#ffffff', '#ff8a1f']; for (let i = 0; i < 80; i++) { const y = r() * 1230; if (y > 380 && y < 1140) continue; x.save(); x.translate(r() * W, y); x.rotate(r() * 6); x.fillStyle = cols[i % 5]; x.fillRect(-14, -6, 28, 12); x.restore(); } } },
  action: { sky: ['#fff2a0', '#ffb31f', '#ef5a1a', '#a3201c', '#0b3b46'], f: [.55, .62], face: '#ffd21f', edge: '#7d0f0f', look: [['#ffcf8a', '#fff0b0', '#c2401e'], ['#ffd08a', '#ffe9a0', '#1f7f8a']], rim: '#141014', drop: '#2a0808', foot: '#120d14',
    back(x, W, H, r) { rays(x, W * .55, H * .6, 22, 1700, '#fff3a6', .22); for (let i = 0; i < 9; i++) { const X = r() * W, Y = 1020 + r() * 260, R = 90 + r() * 130; blob(x, X, Y, R, '#7d1713', r, 34); blob(x, X, Y - 14, R * .78, '#f2611c', r, 34); blob(x, X, Y - 24, R * .5, '#ffd64a', r, 26); } },
    cast(x, A, B, W) { place(x, A, W * .34, 680, 700, 860, -.13, this.rim, this.drop); place(x, B, W * .7, 940, 620, 720, .12, this.rim, this.drop); },
    front(x, W, H, r) { for (let i = 0; i < 70; i++) { const X = r() * W, Y = r() * 1300, a = Math.atan2(Y - H * .6, X - W * .55), L = 14 + r() * 50; x.strokeStyle = r() < .5 ? '#fff3b0' : '#ffb01f'; x.lineWidth = 3 + r() * 5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); x.stroke(); } } },
  horror: { sky: ['#d8f28a', '#5fae6a', '#1d6a62', '#2b2a68', '#120a2c'], f: [.5, .3], face: '#e0263a', edge: '#1a0410', look: [['#a9d98a', '#e9ffb0', '#25605f'], ['#c5e08e', '#f2ffc0', '#4a3a86']], rim: '#0c0718', drop: '#05030c', foot: '#0a0616',
    back(x, W, H, r) { blob(x, W * .5, H * .22, 250, '#f1f7b8', r, 70); x.fillStyle = '#0d0a22'; const y = 1240; x.beginPath(); x.moveTo(0, y); for (const [X, Y] of [[60, 980], [120, 900], [180, 980], [180, 1060], [330, 1060], [330, 900], [400, 800], [470, 900], [470, 1040], [620, 1040], [620, 880], [690, 770], [760, 880], [760, 1060], [900, 1060], [900, 960], [960, 880], [1020, 960], [1080, 1100]]) x.lineTo(X, Y); x.lineTo(W, 1400); x.lineTo(0, 1400); x.fill(); x.fillStyle = '#ffd23a'; for (const [X, Y] of [[108, 1010], [388, 930], [678, 910], [948, 990]]) x.fillRect(X, Y, 24, 44); },
    cast(x, A, B, W) { x.globalAlpha = .96; place(x, A, W * .5, 560, 780, 760, .03, this.rim, this.drop); x.globalAlpha = 1; place(x, B, W * .52, 1040, 520, 560, -.05, this.rim, this.drop); },
    front(x, W, H, r) { x.strokeStyle = '#f6ffd0'; x.lineJoin = 'miter'; for (const [X, d] of [[90, 1], [990, -1]]) { let px = X, py = 0; x.lineWidth = 9; x.beginPath(); x.moveTo(px, py); for (let i = 0; i < 9; i++) { px += d * (r() * 90 - 34); py += 50 + r() * 60; x.lineTo(px, py); } x.stroke(); } for (let i = 0; i < 9; i++) { const X = r() * W, Y = 150 + r() * 420, s = 18 + r() * 24; x.fillStyle = '#0c0718'; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X - s, Y - s, X - s * 2, Y); x.quadraticCurveTo(X - s, Y - s * .3, X, Y + s * .5); x.quadraticCurveTo(X + s, Y - s * .3, X + s * 2, Y); x.quadraticCurveTo(X + s, Y - s, X, Y); x.fill(); } } },
  family: { sky: ['#fff7c2', '#ffd23a', '#f59a1c', '#e0452a', '#8d1230'], f: [.5, .42], face: '#fff3c4', edge: '#a01626', look: [['#ffdca4', '#fff4c8', '#e2874a'], ['#ffd59c', '#fff0c0', '#d9704e']], rim: '#fffbe6', drop: '#6d1010', foot: '#7a0f24',
    back(x, W, H) { rays(x, W * .5, H * .42, 26, 1900, '#d92a2a', .5); },
    cast(x, A, B, W, r) { place(x, A, W * .3, 660, 600, 700, -.06, this.rim, this.drop); place(x, B, W * .7, 660, 600, 700, .06, this.rim, this.drop); const n = 8; for (let i = 0; i < n; i++) place(x, i % 2 ? B : A, 90 + i * (W - 180) / (n - 1), 1130 + (i % 3) * 26, 190, 230, (r() - .5) * .4, this.rim, this.drop); },
    front(x, W, H, r) { const cols = ['#ff9d0a', '#ffc21a', '#e2431e']; for (let s = 0; s < 2; s++) for (let i = 0; i <= 26; i++) { const t = i / 26, X = t * W, Y = (s ? 210 : 150) + Math.sin(t * 3.1416 * 3) ** 2 * 60; x.fillStyle = cols[(i + s) % 3]; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(X + Math.cos(k * .9) * 13, Y + Math.sin(k * .9) * 13, 11, 0, 7); x.fill(); } x.fillStyle = '#b8300f'; x.beginPath(); x.arc(X, Y, 7, 0, 7); x.fill(); } } }
};

const fit = (x, t, font, size, max) => { do { x.font = font(size); size -= 3; } while (x.measureText(t).width > max && size > 14); return size + 3; };
const SHRI = s => `${s}px Shrikhand, "Baloo 2", serif`, BOLD = s => `800 ${s}px Mukta, sans-serif`, PLAIN = s => `600 ${s}px Mukta, sans-serif`;
const twoLines = t => { const w = t.split(' '); if (w.length < 2) return [t]; let best = 1, gap = 1e9; for (let i = 1; i < w.length; i++) { const g = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (g < gap) { gap = g; best = i; } } return [w.slice(0, best).join(' '), w.slice(best).join(' ')]; };

const words = d => { const A = window.WORDS[d.l] || window.WORDS.hi, R = d.r || 'couple', W = A.by[R]?.[d.g] || A[d.g] || A.romance, put = t => t.replace(/{(\w)}/g, (_, k) => d[k]), s = hash(d.a + d.b); const n = (s + (d.t || 0)) % W.titles.length; return { title: (d.g === 'horror' && R !== 'couple' && A.notCouple[n]) || W.titles[n], punch: W.punch[(s + (d.t || 0)) % W.punch.length], met: put(d.h ? A.met[R] : A.pair), quote: A.quotes[s % A.quotes.length], yours: A.yours }; };

// d: { a, b, r: couple, friends, siblings or parents, l: language, g: genre, h: how they met, t: title number, d1: b drawn by a, d2: a drawn by b }
const paint = d => {
  const W = 1080, H = 1920, c = make(W, H), x = c.getContext('2d'), G = GENRES[d.g] || GENRES.romance, r = rng(hash(d.a + d.b + d.g)), w = words(d);
  wash(x, W, H, G.sky, W * G.f[0], H * G.f[1], r); G.back(x, W, H, r);
  const L = i => ({ skin: G.look[i][0], light: G.look[i][1], shade: G.look[i][2], seed: 11 + i });
  G.cast(x, cutout(d.d2, L(0)), cutout(d.d1, L(1)), W, r);
  const f = x.createLinearGradient(0, 1130, 0, 1520); f.addColorStop(0, G.foot + '00'); f.addColorStop(1, G.foot); x.fillStyle = f; x.fillRect(0, 1130, W, H - 1130);
  G.front(x, W, H, r); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  // star names
  x.lineJoin = 'round'; for (const [t, X] of [[d.a, W * .27], [d.b, W * .73]]) { fit(x, t, BOLD, 82, 430); x.lineWidth = 16; x.strokeStyle = G.edge; x.strokeText(t, X, 122); x.fillStyle = '#fff'; x.fillText(t, X, 122); }
  // title: stacked letters with a painted side
  const lines = twoLines(w.title), size = Math.min(...lines.map(l => fit(x, l, SHRI, 184, 930))); x.save(); x.translate(W / 2, 1400); x.rotate(-.055); x.font = SHRI(size);
  lines.forEach((l, i) => { const Y = i * size * .92; for (let k = 26; k > 0; k -= 2) { x.fillStyle = x.strokeStyle = k > 20 ? '#0a0410' : G.edge; x.lineWidth = 14; x.strokeText(l, k * .55, Y + k); } x.strokeStyle = '#12060f'; x.lineWidth = 12; x.strokeText(l, 0, Y); const q = x.createLinearGradient(0, Y - size * .75, 0, Y + size * .1); q.addColorStop(0, '#fffbe0'); q.addColorStop(.45, G.face); q.addColorStop(1, mix(G.face, G.edge, .38)); x.fillStyle = q; x.fillText(l, 0, Y); });
  x.restore();
  let y = 1400 + (lines.length - 1) * size * .92 + 118; x.fillStyle = '#fff'; for (const l of [w.met, w.punch]) { fit(x, l, PLAIN, 46, 940); x.fillText(l, W / 2, y); y += 56; }
  // the review every subject would leave
  x.fillStyle = G.face === '#e0263a' ? '#ffd23a' : G.face; { const q = `★☆☆☆☆  “${w.quote}”  ${d.b}`; fit(x, q, PLAIN, 36, 980); x.fillText(q, W / 2, Math.min(Math.max(y + 22, 1760), 1796)); }
  // The poster travels without its link, so the invitation has to be readable on its own.
  x.fillStyle = '#ffd23a'; x.fillRect(0, 1830, W, 90); x.fillStyle = '#1a0a12'; { const q = w.yours + 'hellopitara.netlify.app/picture'; fit(x, q, BOLD, 44, 1000); x.fillText(q, W / 2, 1890); }
  return c;
};

// A wobbly face, for the sample poster and for anyone who would rather not draw
const doodle = seed => {
  const r = rng(seed * 7919 + 13), j = n => (r() - .5) * n, out = [], R = v => Math.round(v), add = (c, s, p) => out.push({ c, s, p: p.map(([x, y]) => [Math.max(0, Math.min(GW - 1, R(x))), Math.max(0, Math.min(GH - 1, R(y)))]) });
  const cx = 80 + j(6), cy = 92 + j(6), rx = 42 + j(12), ry = 52 + j(10), pick = n => Math.floor(r() * n), oval = (x, y, a, b, n = 16, from = 0, to = 6.5) => Array.from({ length: n + 1 }, (_, i) => { const t = from + (to - from) * i / n; return [x + Math.cos(t) * a + j(2.4), y + Math.sin(t) * b + j(2.4)]; });
  const hair = [0, 6, 0][pick(3)], long = r() < .5, body = [1, 4, 5, 7, 2][pick(5)];
  add(0, 0, oval(cx, cy, rx, ry, 20, -1.4, 5)); add(0, 0, [[cx - 12, cy + ry - 3], [cx - 13, cy + ry + 14]]); add(0, 0, [[cx + 12, cy + ry - 3], [cx + 14, cy + ry + 14]]);
  add(body, 1, [[14, 198], [22, 176], [44, 163], [cx - 13, cy + ry + 13], [cx, cy + ry + 24], [cx + 14, cy + ry + 13], [118, 163], [140, 177], [147, 198]]); for (let i = 0; i < 4; i++) add(body, 1, [[26 + i * 7, 184 + i * 3], [80, 180 + i * 5 + j(4)], [136 - i * 7, 184 + i * 3]]);
  for (let i = 0; i < 3; i++) add(hair, 1, oval(cx + j(4), cy - 8 + i * 3, rx + 3 - i * 5, ry - 2 - i * 5, 14, 3.3, 6.1)); if (long) for (const s of [-1, 1]) add(hair, 1, [[cx + s * rx, cy - 26], [cx + s * (rx + 7), cy + 6], [cx + s * (rx + 4 + j(6)), cy + 42], [cx + s * (rx + 9), cy + 66]]); else add(hair, 1, [[cx - 24, cy - ry + 10], [cx - 8, cy - ry - 14], [cx + 4, cy - ry + 4], [cx + 18, cy - ry - 12], [cx + 26, cy - ry + 12]]);
  const e = 17 + j(9), ey = cy - 6 + j(6); for (const s of [-1, 1]) { const q = s > 0 ? j(5) : 0; add(0, 0, oval(cx + s * e, ey + q, 8 + j(4), 6 + j(3), 9)); add(0, 1, [[cx + s * e + j(3), ey + q + 1]]); add(0, 0, [[cx + s * e - 9, ey - 14 + q + j(5)], [cx + s * e, ey - 17 + q], [cx + s * e + 9, ey - 13 + q + j(5)]]); }
  add(6, 0, [[cx + 1, ey + 4], [cx - 6 + j(5), cy + 14], [cx + 4, cy + 17]]); add(1, r() < .5 ? 1 : 0, [[cx - 18, cy + 28 + j(5)], [cx - 6, cy + 35 + j(3)], [cx + 8, cy + 35], [cx + 19, cy + 26 + j(6)]]);
  const extra = pick(4); if (extra === 0) for (const s of [-1, 1]) add(5, 0, oval(cx + s * e, ey, 14, 12, 11)); if (extra === 1) add(hair, 1, [[cx - 17, cy + 24], [cx - 6, cy + 20], [cx, cy + 23], [cx + 7, cy + 20], [cx + 18, cy + 25]]); if (extra === 2) { add(1, 1, [[cx, ey - 15]]); for (const s of [-1, 1]) add(3, 1, [[cx + s * (rx + 1), cy + 16], [cx + s * (rx + 2), cy + 25]]); }
  return out;
};
window.POSTER = { GW, GH, INK, SIZE, GENRES: Object.keys(GENRES), paint, strokes, words, doodle, count: d => d.reduce((n, s) => n + s.p.length, 0) };
})();
