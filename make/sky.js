// Fireworks that can spell a word. Used by the New Year and date night gifts.
(() => {
const COL = ['#ffd257', '#ff7d9c', '#7ef0c6', '#8fc7ff', '#ffa04d', '#fff3d6'], calm = matchMedia('(prefers-reduced-motion:reduce)').matches, rand = (a, b) => a + Math.random() * (b - a);
// One firework sky. Dots fly out from the middle, hold the shape of a word, then fall when let go.
const Sky = cv => {
  const main = cv.getContext('2d'), trail = document.createElement('canvas'), x = trail.getContext('2d'), sprites = {}; let trails = 0; let W = 0, H = 0, P = [], last = 0, going = false;
  const size = () => { const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (w !== W || h !== H) { W = w; H = h; cv.width = trail.width = w * r; cv.height = trail.height = h * r; main.setTransform(r, 0, 0, r, 0, 0); x.setTransform(r, 0, 0, r, 0, 0); } };
  const glow = c => sprites[c] ||= (() => { const s = document.createElement('canvas'); s.width = s.height = 48; const k = s.getContext('2d'), g = k.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, '#fff'); g.addColorStop(.1, c); g.addColorStop(.28, c); g.addColorStop(.38, c + '40'); g.addColorStop(1, c + '00'); k.fillStyle = g; k.fillRect(0, 0, 48, 48); return s; })();
  const dot = (px, py, r, c, a, on = x) => { if (on === x) { trails = 1; a *= .6; } on.globalAlpha = a; on.drawImage(glow(c), px - r * 3, py - r * 3, r * 6, r * 6); };
  const frame = now => {
    if (!cv.isConnected) { going = false; return; } size(); const t = now / 1000, dt = Math.min(.1, t - last); last = t;
    if (trails) { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt * 11)})`; x.fillRect(0, 0, W, H); } else x.clearRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter'; trails = 0; main.globalAlpha = 1; main.clearRect(0, 0, W, H); const was = P; P = []; P = was.filter(p => p(t)).concat(P); // a burst can light new ones
   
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
  // Any drawing, given as [x, y] points from 0 to 1, can go up as a firework too.
  const drawing = (q, y = .3) => { size(); const xs = q.map(p => p[0] * W), ys = q.map(p => p[1] * H), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min(W * .7 / Math.max(40, x1 - x0), H * .32 / Math.max(40, y1 - y0), 2.2); return hold(q.map((p, i) => [W / 2 + (xs[i] - (x0 + x1) / 2) * k, H * y + (ys[i] - (y0 + y1) / 2) * k, COL[Math.floor(i / q.length * 5)]]), W / 2, H * y, 3); };
  return { spark, text, shape, rocket, drawing, get W() { size(); return W; }, get H() { size(); return H; } };
};
window.Sky = Sky;
})();
