// All drawings: the hostel rooftops, the hands, the alarm, the photos and the card.
window.ART = (() => {
const INK = '#17120f', PAPER = '#fff3d6', SUN = '#ffe08a', FIRE = '#ff6b1c', JADE = '#0f6657';
// ---- hands: thick ink lines with a lighter line inside, like a cut stencil
const TIPS = [[-27, -78, -25, -20], [-9, -90, -8, -22], [10, -84, 9, -22], [29, -68, 26, -16]], BITS = { palm: [1, 1, 1, 1], fox: [1, 0, 0, 1], blade: [1, 1, 0, 0], stone: [0, 0, 0, 0] };
const hand = (s, col = PAPER) => {
  const b = BITS[s], ends = TIPS.map(([x, y, mx, my], i) => { if (!b[i]) return null; if (s === 'blade') return [[-19, -92, -19, -20], [-1, -96, -4, -22]][i]; if (s === 'palm') return [x * 1.25, y, mx, my]; return [x, y, mx, my]; });
  const line = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, up = ends.filter(Boolean).map(([x, y, mx, my]) => `M${mx} ${my + 14}L${x} ${y}`).join('');
  const body = 'M-24 -6Q0 -16 26 -4L23 34Q14 46 0 46Q-14 46 -22 36Z', wrist = 'M-1 44V74';
  const thumb = s === 'palm' ? 'M-20 26L-52 -6' : s === 'fox' ? 'M-22 24L-6 -4' : 'M-24 22L6 10';
  const knuckles = ends.map((e, i) => e ? '' : `M${TIPS[i][2]} -14V${s === 'fox' ? 2 : 0}`).join('');
  return `<g>${line(wrist, 44, INK)}${line(up + body + (s === 'palm' ? thumb : ''), 27, INK)}${knuckles ? line(knuckles, 27, INK) : ''}${line(wrist, 32, col)}<path d="${body}" fill="${col}" stroke="${col}" stroke-width="15" stroke-linejoin="round"/>${up ? line(up, 15, col) : ''}${s === 'palm' ? line(thumb, 15, col) : ''}${knuckles ? line(knuckles, 21, INK) + line(knuckles, 14, col) : ''}${s === 'palm' ? '' : line(thumb, 22, INK) + line(thumb, 14, col)}${line('M-15 62H14', 5, FIRE)}</g>`;
};
const sign = (s, col) => `<svg viewBox="-72 -116 144 204" aria-hidden="true">${hand(s, col)}</svg>`;

// ---- rooftops
const tank = (x, y, k = 1, c = INK) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}"><path d="M-30 0v-46q0-8 8-10l6-8h32l6 8q8 2 8 10V0z"/><path d="M-34 0h68v6h-68zM-26 6h6v22h-6zM20 6h6v22h-6z"/></g>`;
const lines = (x, y, w, c) => `<path d="M${x} ${y}q${w / 2} 22 ${w} 0" fill="none" stroke="${INK}" stroke-width="3"/>` + c.map(([k, col, t]) => { const px = x + w * k, py = y + 44 * k * (1 - k); return `<g class="cloth" style="transform-origin:${px}px ${py}px;animation-delay:-${(k * 3).toFixed(1)}s">${t === 'shirt' ? `<path transform="translate(${px} ${py})" d="M-15 0H15L29 13 20 23 14 18V46H-14V18L-20 23-29 13Z" fill="${col}"/>` : `<path transform="translate(${px} ${py})" d="M-17 0H17V${t === 'towel' ? 52 : 34}H-17Z" fill="${col}"/><path transform="translate(${px} ${py})" d="M-17 9H17" stroke="${INK}" stroke-width="3" opacity=".5"/>`}</g>`; }).join('');
const wins = (x, y, n, m, c) => { let o = ''; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i * 7 + j * 5 + x) % 4) o += `<rect x="${x + i * 25}" y="${y + j * 34}" width="13" height="17" fill="${c}"/>`; return o; };
const ninja = `<g class="hero" transform="translate(342 548)"><path class="scarf" d="M-6 -46C-34 -58 -50 -36 -76 -50C-98 -60 -108 -42 -122 -48L-114 -34C-96 -28 -88 -44 -70 -36C-46 -24 -30 -42 -4 -36Z" fill="${PAPER}"/><path d="M-22 0L-14 -26Q-12 -44 2 -46Q18 -44 18 -26L30 -12 38 0H20L8 -12 -4 0Z" fill="${INK}"/><circle cx="3" cy="-56" r="15" fill="${INK}"/><path d="M-3 -60H17V-54H-3Z" fill="${PAPER}"/><path d="M-8 -34L18 -66" stroke="${INK}" stroke-width="5"/></g>`;
const scene = `<svg viewBox="0 0 480 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<rect y="-600" width="480" height="800" class="k1"/><rect y="200" width="480" height="110" class="k2"/><rect y="310" width="480" height="110" class="k3"/><rect y="420" width="480" height="480" class="k4"/>
<circle cx="250" cy="350" r="172" class="sun"/><g class="k3"><rect x="60" y="410" width="380" height="7"/><rect x="60" y="434" width="380" height="12"/><rect x="60" y="464" width="380" height="17"/></g>
<g class="cloud"><path d="M-30 190H120V206H196V222H-30zM330 262H520V292H286V277H330z"/></g>
<g class="far"><path d="M0 520h58v-34h52v34h36v-70h74v70h40v-26h64v26h34v-56h66v56h56v380H0z"/>${tank(84, 482, .5, 'currentColor')}${tank(184, 446, .6, 'currentColor')}${tank(392, 460, .55, 'currentColor')}</g>${wins(156, 470, 3, 4, '#ffe08a')}${wins(364, 486, 3, 3, '#ffe08a')}
<path d="M0 640h150v-46h92v46h238v260H0z" fill="#3b2018"/>${wins(18, 668, 18, 2, '#ff9a3d')}${lines(12, 566, 180, [[.2, FIRE, 'shirt'], [.48, PAPER, 'towel'], [.76, JADE, 'shirt']])}<path d="M12 560V640M192 560V600" stroke="${INK}" stroke-width="6"/>
${tank(342, 606, .95)}${ninja}
<path d="M0 736h480v164H0zM0 716h20v20H0zM36 716h20v20H36zM72 716h20v20H72zM108 716h20v20h-20zM144 716h20v20h-20zM180 716h20v20h-20zM216 716h20v20h-20zM252 716h20v20h-20zM288 716h20v20h-20zM324 716h20v20h-20zM360 716h20v20h-20zM396 716h20v20h-20zM432 716h20v20h-20zM468 716h20v20h-20z" fill="${INK}"/>
<path d="M438 716V600M416 616H460M422 632H454M428 648H448" stroke="${INK}" stroke-width="5"/></svg>`;

// ---- the alarm: its two hands are its eyebrows
const boss = `<svg viewBox="-190 -200 380 400" aria-hidden="true"><g stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
<g class="arms" fill="${PAPER}"><path d="M-126 30L-176 -8 -160 -34 -184 -44M126 30L176 -8 160 -34 184 -44" fill="none" stroke-width="17"/><path d="M-198 -86h42v44h-42zM156 -86h42v44h-42z"/><path d="M-190 -72h26M-190 -58h18M164 -72h26M164 -58h18" stroke-width="5"/></g>
<path d="M-74 128L-104 176H-60M74 128L104 176H60" fill="none" stroke-width="17"/>
<g class="bells"><path d="M-128 -88A56 56 0 0 1 -34 -140ZM128 -88A56 56 0 0 0 34 -140Z" fill="${FIRE}"/><path d="M0 -136V-168M-22 -168H22" fill="none" stroke-width="13"/></g>
<circle r="138" cy="4" fill="#c8261d"/><circle r="110" cy="4" fill="${PAPER}"/>
${[...Array(12)].map((_, i) => `<path d="M0 -92V-80" transform="translate(0 4) rotate(${i * 30})" stroke-width="7"/>`).join('')}
<g class="face"><path d="M-8 -14L-66 -46M8 -14L66 -46" stroke-width="15"/><ellipse cx="-36" cy="4" rx="17" ry="19" fill="#fff" stroke-width="6"/><ellipse cx="36" cy="4" rx="17" ry="19" fill="#fff" stroke-width="6"/><circle cx="-31" cy="7" r="5"/><circle cx="31" cy="7" r="5"/>
<path class="mouth" d="M-54 46H54Q48 86 0 86T-54 46Z" fill="${INK}"/><path d="M-44 50L-33 63 -22 50 -11 63 0 50 11 63 22 50 33 63 44 50" fill="#fff" stroke-width="4"/></g></g></svg>`;

// ---- photos in the sample
const photos = {
  roof: `<svg viewBox="0 0 300 190" role="img" aria-label="Two friends sitting on a hostel roof at night, counting water tanks"><rect width="300" height="190" fill="${JADE}"/><circle cx="226" cy="54" r="28" fill="${SUN}"/><path d="M0 128h40v-22h54v22h28V94h48v34h42v-18h44v18h44v62H0z" fill="#0a4a40"/>${tank(66, 98, .45, '#0a4a40')}${tank(146, 86, .5, '#0a4a40')}${tank(236, 102, .4, '#0a4a40')}<path d="M0 152h300v38H0z" fill="${INK}"/><g fill="${INK}"><circle cx="118" cy="106" r="13"/><path d="M100 156v-22q4-18 18-18t20 18v22z"/><circle cx="166" cy="110" r="13"/><path d="M148 156v-20q4-16 18-16t20 16v20z"/></g><path d="M182 130L204 108" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M106 118h26" stroke="${FIRE}" stroke-width="7"/><path d="M155 122h24" stroke="${PAPER}" stroke-width="7"/><g fill="${SUN}"><circle cx="30" cy="30" r="2.5"/><circle cx="82" cy="52" r="2"/><circle cx="130" cy="24" r="2.5"/><circle cx="272" cy="96" r="2"/></g></svg>`,
  noodles: `<svg viewBox="0 0 300 190" role="img" aria-label="One bowl of noodles with two spoons in it"><rect width="300" height="190" fill="${SUN}"/><path d="M0 146h300v44H0z" fill="${FIRE}"/><path d="M196 88L262 26M104 88L44 30" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><ellipse cx="42" cy="28" rx="15" ry="10" transform="rotate(44 42 28)" fill="${INK}"/><ellipse cx="264" cy="24" rx="15" ry="10" transform="rotate(-44 264 24)" fill="${INK}"/><path d="M76 88q14-26 28 0t28-4 28 4 28-6 34 6" fill="none" stroke="${FIRE}" stroke-width="13" stroke-linecap="round"/><path d="M62 88H238Q232 158 150 160 68 158 62 88Z" fill="${INK}"/><path d="M80 106q70 18 140 0" fill="none" stroke="${PAPER}" stroke-width="6"/><path d="M126 62q-10-14 0-26t0-24M168 62q-10-14 0-26t0-24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>` };

// ---- the card, 1080 x 1920
const img = svg => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); });
// Four flat inks, like a printed poster
const print = c => { const x = c.getContext('2d', { willReadFrequently: true }), d = x.getImageData(0, 0, c.width, c.height), p = d.data, hist = new Uint32Array(256), P = [[23, 18, 15], [150, 38, 22], [255, 126, 40], [255, 243, 214]]; for (let i = 0; i < p.length; i += 4) hist[p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11 | 0]++; const n = p.length / 4, cut = q => { let s = 0; for (let i = 0; i < 256; i++) if ((s += hist[i]) > n * q) return i; return 255; }, a = cut(.26), b = cut(.5), e = cut(.74); for (let i = 0; i < p.length; i += 4) { const v = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11, q = P[v < a ? 0 : v < b ? 1 : v < e ? 2 : 3]; p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; } x.putImageData(d, 0, 0); return c; };
const mask = `<svg viewBox="0 0 400 400" width="800" height="800"><rect width="400" height="400" fill="${JADE}"/><circle cx="200" cy="196" r="150" fill="${SUN}"/><path d="M300 150C350 120 360 170 410 140V178C360 200 350 160 300 184Z" fill="${FIRE}"/><path d="M52 400Q60 296 146 280H254Q340 296 348 400Z" fill="${INK}"/><ellipse cx="200" cy="180" rx="98" ry="112" fill="${INK}"/><path d="M112 152Q200 132 288 152V204Q200 190 112 204Z" fill="${PAPER}"/><path d="M132 160L180 176M268 160L220 176" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><circle cx="160" cy="184" r="8" fill="${INK}"/><circle cx="240" cy="184" r="8" fill="${INK}"/></svg>`;
const wrap = (x, t, w) => { const o = ['']; for (const k of t.split(' ')) { const n = o[o.length - 1] ? o[o.length - 1] + ' ' + k : k; if (x.measureText(n).width > w && o[o.length - 1]) o.push(k); else o[o.length - 1] = n; } return o; };
const card = async ({ name, village, move, weak, shot }) => {
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), F = s => `${s}px "Potta One", sans-serif`, B = (s, w = 700) => `${w} ${s}px "Zen Kaku Gothic New", sans-serif`;
  x.fillStyle = FIRE; x.fillRect(0, 0, W, H); x.fillStyle = SUN; x.save(); x.translate(W / 2, 620); for (let i = 0; i < 20; i++) { x.rotate(Math.PI / 10); x.beginPath(); x.moveTo(0, 0); x.lineTo(-90, -1700); x.lineTo(90, -1700); x.fill(); } x.restore();
  const bx = 130, by = 250, bw = 820, bh = 820; x.fillStyle = INK; x.save(); x.translate(W / 2, by + bh / 2); x.rotate(-.028); x.fillRect(-bw / 2 - 26, -bh / 2 - 26, bw + 52, bh + 52); if (shot) { const k = Math.max(bw / shot.width, bh / shot.height); x.beginPath(); x.rect(-bw / 2, -bh / 2, bw, bh); x.clip(); x.drawImage(shot, -shot.width * k / 2, -shot.height * k / 2, shot.width * k, shot.height * k); } else x.drawImage(await img(mask), -bw / 2, -bh / 2, bw, bh); x.restore();
  x.textAlign = 'center'; x.lineJoin = 'round'; const big = (t, y, s, w) => { do x.font = F(s); while (x.measureText(t).width > w && (s -= 4) > 30); x.lineWidth = s * .26; x.strokeStyle = INK; x.strokeText(t, W / 2, y); x.fillStyle = PAPER; x.fillText(t, W / 2, y); return s; };
  big('The scroll has chosen', 160, 66, 940);
  x.fillStyle = INK; x.beginPath(); x.moveTo(0, 1210); x.lineTo(W, 1150); x.lineTo(W, H); x.lineTo(0, H); x.fill();
  big(name, 1216, 190, 960); x.fillStyle = SUN; x.font = F(58); x.fillText(`of the ${village}`, W / 2, 1318);
  x.fillStyle = '#ffb27a'; x.font = B(38); x.fillText('Special move', W / 2, 1416); let s = 80, L; do { x.font = F(s); L = wrap(x, move, 940); s -= 4; } while ((L.length > 2 || L.some(l => x.measureText(l).width > 940)) && s > 40); s += 4; x.fillStyle = PAPER; L.forEach((l, i) => x.fillText(l, W / 2, 1504 + i * s * 1.12)); const y = 1504 + (L.length - 1) * s * 1.12;
  x.fillStyle = '#ffb27a'; x.font = B(38); x.fillText(`Weakness: ${weak}`, W / 2, Math.max(y + 92, 1690));
  x.fillStyle = SUN; x.fillRect(0, 1812, W, 108); x.fillStyle = INK; let k = 44; const q = 'What is your ninja name?  hellopitara.netlify.app/ninja'; do x.font = B(k, 900); while (x.measureText(q).width > 1000 && (k -= 1)); x.fillText(q, W / 2, 1881);
  return c;
};
return { sign, scene, boss, photos, card, print, tank };
})();
