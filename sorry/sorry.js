(() => {
const INK = '#172a52';
// Cracks run from one point in the middle of the mug to its edges. Each broken piece is the area between two cracks.
const CR = { up: '205 222 222 186 198 158 214 124 200 60', right: '205 222 246 210 268 232 306 214 420 226', down: '205 222 192 262 216 290 202 330 210 400', left: '205 222 166 236 144 212 96 230 20 218' };
const pts = s => s.split(' ').reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(+v) : a.push([+v]), a), []), line = k => 'M' + pts(CR[k]).map(p => p.join(' ')).join('L'), area = (a, b, corner) => 'M' + [...pts(CR[a]), corner, ...pts(CR[b]).reverse()].map(p => p.join(' ')).join('L') + 'Z';
const AREA = [area('left', 'up', [0, 0]), area('up', 'right', [440, 0]), area('right', 'down', [440, 440]), area('down', 'left', [0, 440])];
const BODY = 'M104 112H300V262q0 74-74 74H178q-74 0-74-74Z', HANDLE = 'M298 150h22q48 0 48 48t-48 48h-22';
const mug = '<g><path d="' + HANDLE + `" fill="none" stroke="${INK}" stroke-width="34"/><path d="${HANDLE}" fill="none" stroke="#2f5bd0" stroke-width="25"/><path class="edge" d="${BODY}" fill="#2f5bd0" stroke="${INK}" stroke-width="5"/><path d="M107 258q92 26 190 0v10q0 65-71 65h-48q-71 0-71-65Z" fill="#2447a5"/><ellipse class="edge" cx="202" cy="112" rx="98" ry="21" fill="#fdfbf3" stroke="${INK}" stroke-width="5"/><ellipse cx="202" cy="115" rx="84" ry="14" fill="#1b3580"/><text x="202" y="222" text-anchor="middle" font-family="Young Serif" fill="#fdfbf3"></text><text x="202" y="176" text-anchor="middle" font-family="Young Serif" font-size="24" fill="#fdfbf3">This mug is</text></g>`;
const MID = [[150, 165], [285, 170], [265, 275], [150, 280]], HOME = [[-62, 258, -21], [20, 244, 16], [22, 284, 24], [-44, 284, -13]]; // the middle of each piece, and where it lands
const svg = broken => `<svg viewBox="0 36 410 ${broken ? 590 : 330}" role="group" aria-label="A broken mug"><defs>${AREA.map((a, i) => `<clipPath id="p${i}"><path d="${a}"/></clipPath>`).join('')}<mask id="whole" maskUnits="userSpaceOnUse" x="0" y="0" width="440" height="440"><path d="${HANDLE}" fill="none" stroke="#fff" stroke-width="32"/><path d="${BODY}" fill="#fff"/><ellipse cx="202" cy="112" rx="98" ry="21" fill="#fff"/></mask></defs>
<path d="M-3000 320H3400V4000H-3000z" fill="#e7b98c"/><path d="M-3000 320H3400v9H-3000z" fill="#b9805a"/>${broken ? `<path d="${BODY}" fill="#a4683f" fill-opacity=".28" stroke="#8a5535" stroke-width="3" stroke-dasharray="9 9"/>` : ''}
<g class="set">${[0, 1, 2, 3].map(i => `<g class="piece${broken ? '' : ' in'}" data-i="${i}"><g clip-path="url(#p${i})">${mug}</g></g>`).join('')}</g>
<g class="tea"><ellipse cx="202" cy="115" rx="84" ry="14" fill="#b5622c"/></g><g mask="url(#whole)">${Object.keys(CR).map(k => `<path class="seam${broken ? '' : ' on'}" pathLength="1" data-k="${k}" d="${line(k)}"/>`).join('')}</g><path class="steam" d="M176 92q-16-16 0-32t0-30"/><path class="steam" d="M226 92q-16-16 0-32t0-30"/></svg>`;
const name = (el, to) => el.querySelectorAll('text[y="222"]').forEach(t => { const s = to ? `${to}’s` : 'Their name'; t.textContent = s; t.setAttribute('font-size', Math.min(46, 300 / [...s].length)); });

MAKE({
  kind: 'sorry', photos: 0, hello: 'I broke something', again: 'Make one for someone',
  scene: (el, to) => { el.innerHTML = svg(false); name(el, to); },
  fields: [{ id: 's1', max: 110 }, { id: 's2', max: 110 }, { id: 's3', max: 110 }, { id: 'letter', max: 600 }],
  ideas: { s1: ['I read your message and didn’t reply for two days.', 'I made a joke about it in front of everyone.', 'I forgot, and then I acted like it was nothing.'], s2: ['You were waiting, and I made you feel like you were asking for too much.', 'You laughed along, but I saw your face.', 'It made you feel like it only mattered to you.'], s3: ['I’ll tell you when I’m upset, before I go quiet.', 'I’ll say sorry in front of the same people.', 'Saturday is yours. My phone stays in the drawer.'], letter: ['I’m not sending this so you’ll stop being upset. You’re allowed to be. I just didn’t want another day to pass without saying it properly. I’m sorry.', 'You matter more than being right. I’m sorry it took me this long to say so.'] },
  sample: () => ({ to: 'Kabir', from: 'Meera', s1: 'I read your message and didn’t reply for two days.', s2: 'You were waiting, and I made you feel like you were asking for too much.', s3: 'I’ll tell you when I’m upset, before I go quiet.', letter: 'I’m not sending this so you’ll stop being upset. You’re allowed to be. I just didn’t want another day to pass without saying it properly. I’m sorry.', pics: [] }),
  message: d => `${d.to}, I broke something and I’d like to fix it. Open this when you have a minute:`, reply: () => 'I fixed the mug. We’re okay.',
  bigger: 'Want to say more, with photos and your voice? <a href="../?gift=love#order">Order a custom love story game</a>.',
  play: async g => {
    const { d, screen, wait, note, live, esc } = g, q = screen(`<div id="fix"><h2 role="status">Drag a piece back into place</h2>${svg(true)}</div>`, 'over'), h = q('h2'), s = q('svg'), set = q('.set'), lines = [d.s1, d.s2, d.s3]; name(s, d.to);
    const at = {}, move = (p, x, y, r) => { at[p.dataset.i] = [x, y]; p.setAttribute('style', `transform:translate(${x}px,${y}px) rotate(${r}deg);transform-origin:${MID[p.dataset.i].join('px ')}px`); }, fixed = new Set();
    const pieces = [...s.querySelectorAll('.piece')]; pieces.forEach((p, i) => { move(p, ...HOME[i]); p.tabIndex = 0; p.setAttribute('role', 'button'); p.setAttribute('aria-label', `Broken piece ${i + 1}. Press Enter to put it back.`); });
    await new Promise(done => {
      const fit = async p => {
        if (fixed.has(p)) return; p.classList.remove('held'); p.classList.add('in'); p.removeAttribute('tabindex'); move(p, 0, 0, 0); set.prepend(p); const n = fixed.size; fixed.add(p); note([392, 494, 587, 784][n], 0, .9, .11, 'triangle'); note(1568, .05, .5, .03);
        const inn = new Set([...fixed].map(x => +x.dataset.i)), pair = { up: [0, 1], right: [1, 2], down: [2, 3], left: [3, 0] }; for (const k in pair) if (pair[k].every(i => inn.has(i))) s.querySelector(`[data-k=${k}]`).classList.add('on');
        h.classList.remove('new'); void h.offsetWidth; h.classList.add('new'); h.textContent = lines[n] || ' '; h.classList.toggle('long', (lines[n] || '').length > 62); if (fixed.size === 4) done();
      };
      pieces.forEach((p, i) => {
        let from; const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse());
        p.onpointerdown = e => { if (fixed.has(p)) return; e.preventDefault(); set.append(p); p.setPointerCapture(e.pointerId); const a = pt(e); from = [a.x - at[i][0], a.y - at[i][1]]; p.classList.add('held'); }; // moving it to the front first, or the phone loses track of the finger
        p.onpointermove = e => { if (!from) return; const a = pt(e), x = a.x - from[0], y = a.y - from[1]; move(p, x, y, HOME[i][2] * Math.min(1, Math.hypot(x, y) / 200)); };
        p.onpointerup = p.onpointercancel = () => { if (!from) return; from = null; p.classList.remove('held'); const [x, y] = at[i]; if (Math.hypot(x, y) < 78) fit(p); else move(p, Math.max(-110, Math.min(110, x)), Math.max(-60, Math.min(310, y)), HOME[i][2]); };
        p.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fit(p); pieces.find(x => !fixed.has(x))?.focus(); } };
      });
    });
    if (!live()) return; await wait(900); if (!live()) return; h.classList.remove('long'); h.textContent = 'It won’t be the same as before. But it holds.'; s.classList.add('warm'); [523, 659, 784].forEach((f, i) => note(f, i * .16, 1.4, .08, 'triangle')); await wait(3200);
    g.end(`<h2>I’m sorry, ${esc(d.to)}</h2><p class="letter">${esc(d.letter)}</p><p><b>From ${esc(d.from)}</b></p><div class="answers" role="group" aria-label="What to tell ${esc(d.from)}"><button type="button" aria-pressed="true" data-answer="I fixed the mug. We’re okay.">We’re okay</button><button type="button" aria-pressed="false" data-answer="I fixed the mug. You owe me food, and I’m choosing.">You owe me food</button><button type="button" aria-pressed="false" data-answer="I read it. Thank you for saying it. I need some more time.">I need more time</button></div>`);
  }
});
})();
