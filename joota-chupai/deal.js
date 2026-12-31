// The contract is drawn in the browser. Nothing typed here is sent anywhere.
(() => {
const $ = s => document.querySelector(s), f = $('#deal'), cv = $('#paper'), x = cv.getContext('2d'), W = 1080;
const C = { rani: '#d81b72', deep: '#9c0f50', haldi: '#ffc42e', leaf: '#0a6440', ink: '#2a1140', cloth: '#fff8ea' };
const EXTRA = ['The groom will not complain to the bride. She knew.', 'If payment is late, the best man pays extra.', 'Cash, UPI and gold are accepted. Excuses are not.', 'Any discount must be earned by dancing in public.'];
const said = t => { $('#said').textContent = t; };
const lines = (t, w) => { const out = []; let l = ''; for (const k of t.split(' ')) { if (l && x.measureText(l + ' ' + k).width > w) { out.push(l); l = k; } else l = l ? l + ' ' + k : k; } return [...out, l]; };
const fit = (t, font, size, w) => { do x.font = font.replace('$', size); while (x.measureText(t).width > w && (size -= 2) > 20); };
const draw = () => {
  const v = n => f[n].value.trim().replace(/\s+/g, ' '), b = v('b') || 'Bride', g = v('g') || 'Groom', s = v('s') || 'The bride’s side', n = Number(v('m').replace(/\D/g, '')) || 21000, rs = '₹' + n.toLocaleString('en-IN');
  x.fillStyle = C.rani; x.fillRect(0, 0, W, 1440); x.fillStyle = C.cloth; x.fillRect(44, 44, W - 88, 1352);
  const cols = [C.haldi, C.leaf, C.rani]; for (let i = 0; i < 24; i++) { x.fillStyle = cols[i % 3]; const a = 44 + i * 992 / 24, w = 992 / 24; for (const [y, d] of [[44, 1], [1396, -1]]) { x.beginPath(); x.moveTo(a, y); x.lineTo(a + w, y); x.lineTo(a + w / 2, y + 36 * d); x.fill(); } }
  x.textAlign = 'center'; x.fillStyle = C.rani; fit('Joota Chupai Contract', '400 $px "Yatra One"', 84, 880); x.fillText('Joota Chupai Contract', W / 2, 180);
  x.fillStyle = C.ink; fit(`At the wedding of ${b} and ${g}`, '500 $px Hind', 36, 880); x.fillText(`At the wedding of ${b} and ${g}`, W / 2, 240);
  x.fillStyle = C.haldi; x.fillRect(100, 280, W - 200, 150); x.fillStyle = C.ink; x.font = '500 34px Hind'; x.fillText('Opening price for two shoes', W / 2, 328); fit(rs, '400 $px "Yatra One"', 82, 800); x.fillText(rs, W / 2, 408);
  const all = [`${s} has the shoes. Do not ask where.`, `${g} may bargain, but only while smiling.`, 'Both shoes come back together, clean and unharmed.', ...[...f.querySelectorAll('[name=c]:checked')].map(c => EXTRA[c.value]), 'The final price must end in one rupee, for luck.'];
  x.textAlign = 'left'; let y = 502; all.forEach((t, i) => { x.fillStyle = C.rani; x.font = '400 44px "Yatra One"'; x.fillText(i + 1, 104, y); x.fillStyle = C.ink; x.font = '500 35px Hind'; for (const l of lines(t, 790)) { x.fillText(l, 164, y); y += 44; } y += 25; });
  x.strokeStyle = C.ink; x.lineWidth = 4; x.textAlign = 'center'; for (const [cx, who, t] of [[300, s, 'For the bride’s side'], [780, g, 'The barefoot groom']]) { x.beginPath(); x.moveTo(cx - 180, 1228); x.lineTo(cx + 180, 1228); x.stroke(); fit(who, '400 $px "Yatra One"', 44, 350); x.fillStyle = C.rani; x.fillText(who, cx, 1212); x.fillStyle = C.ink; x.font = '500 28px Hind'; x.fillText(t, cx, 1268); }
  x.font = '500 27px Hind'; x.fillText('hellopitara.netlify.app/joota-chupai', W / 2, 1338);
};
const ready = Promise.all(['84px "Yatra One"', '500 35px Hind'].map(k => document.fonts.load(k, 'A₹'))).then(draw, draw); draw();
f.addEventListener('input', draw); f.addEventListener('submit', e => e.preventDefault());
const make = () => new Promise(r => cv.toBlob(b => r(new File([b], 'joota-chupai-contract.jpg', { type: 'image/jpeg' })), 'image/jpeg', .92));
$('#save').onclick = async () => {
  await ready; draw(); const file = await make(); window.count?.('contract_saved'); const d = { files: [file] };
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.(d)) { try { return await navigator.share(d); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); said('Contract saved.');
};
$('#print').onclick = () => { window.count?.('contract_printed'); print(); };
})();
