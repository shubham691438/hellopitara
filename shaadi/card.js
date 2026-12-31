// The guest's wedding duty as a 1080 x 1920 picture. No date, place or invite link: it may be shared with strangers.
window.CARD = (() => {
const A = ART, C = A.C, W = 1080, H = 1920, F = s => `${s}px "Yatra One","Anek Devanagari",serif`, B = (s, w = 700) => `${w} ${s}px "Anek Latin","Anek Devanagari",sans-serif`;
const img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); });
const wrap = (x, t, w) => { const o = ['']; for (const k of t.split(' ')) { const n = o[o.length - 1] ? o[o.length - 1] + ' ' + k : k; if (x.measureText(n).width > w && o[o.length - 1]) o.push(k); else o[o.length - 1] = n; } return o; };
const fonts = () => Promise.race([Promise.all(['80px "Yatra One"', '700 40px "Anek Latin"', '800 40px "Anek Latin"', '700 40px "Anek Devanagari"'].map(f => document.fonts.load(f, 'Aअ'))), new Promise(r => setTimeout(r, 3000))]).catch(() => {});
const draw = async ({ name, side, score, job, bride, groom }) => {
  await fonts(); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), b = side === 'b', main = b ? C.rani : C.leaf, b2 = b ? C.orange : C.haldi;
  let dia = ''; for (let i = 0; i < 24; i++) dia += `<path d="M27 ${i * 82 + 4}l21 37-21 37-21-37zM1053 ${i * 82 + 4}l21 37-21 37-21-37z" fill="${i % 2 ? C.parrot : C.orange}"/>`;
  const back = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${main}"/><path d="M0 0H54V${H}H0zM1026 0h54V${H}h-54z" fill="${b ? C.haldi : C.cloth}"/>${dia}<g transform="scale(2.25)">${`<rect width="480" height="16" fill="${C.ink}"/>` + A.tri(480, 24, 3, 10, C.cloth) + A.valance(480, 12, 16)}</g>
<g transform="translate(540 612) scale(.9)"><circle r="282" fill="${b2}"/><circle r="262" fill="none" stroke="${C.ink}" stroke-width="5" stroke-dasharray="18 13"/>${[...Array(28)].map((_, i) => `<path d="M-24 -300Q0 -356 24 -300z" fill="${i % 2 ? C.cloth : C.haldi}" transform="rotate(${i * 360 / 28})"/>`).join('')}<g transform="translate(0 86) scale(2.1)">${A.cushion}</g><g transform="translate(0 14) scale(2.5)">${A.pair(b ? C.rani : C.orange)}</g></g>
<path d="M96 960H984V1640H96z" fill="${C.cloth}"/><path d="M116 980H964V1620H116z" fill="none" stroke="${main}" stroke-width="5" stroke-dasharray="18 13"/></svg>`;
  x.drawImage(await img(back), 0, 0); x.textAlign = 'center';
  const fit = (t, y, s, w, f = F, lines = 1, min = 34) => { let L; do { x.font = f(s); L = wrap(x, t, w); s -= 3; } while ((L.length > lines || L.some(l => x.measureText(l).width > w)) && s > min); s += 3; L.forEach((l, i) => x.fillText(l, W / 2, y + i * s * 1.12)); return y + (L.length - 1) * s * 1.12; };
  x.fillStyle = C.cloth; fit('Official wedding duty', 246, 62, 840); x.fillStyle = main; let y = fit(name, 1112, 128, 790); x.fillStyle = C.ink; y = fit(job[0], y + 118, 88, 790, F, 2, 46); y = fit(job[1], y + 84, 42, 770, s => B(s, 500), 2);
  x.fillStyle = b ? C.rani : C.leaf; fit(`${b ? 'Ladkiwale' : 'Ladkewale'}. ${score} ${score === 1 ? 'shoe' : 'shoes'} ${b ? 'stolen' : 'saved'}.`, 1574, 54, 800);
  x.fillStyle = C.cloth; fit(`${bride} weds ${groom}`, 1732, 56, 900); x.fillStyle = C.haldi; x.fillRect(0, 1800, W, 120); x.fillStyle = C.ink; fit('Your wedding next? hellopitara.netlify.app/shaadi', 1875, 46, 1000, s => B(s, 800)); return c;
};
return { draw };
})();
