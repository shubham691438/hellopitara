(() => {
const size = n => n === 20 ? [4, 5] : [3, 4];
// A mixed order with no piece already in its own place.
const mix = (n, rnd = Math.random) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const look = (el, v, [c, r], url) => { el.style.backgroundImage = `url("${url}")`; el.style.backgroundSize = `${c * 100}% ${r * 100}%`; el.style.backgroundPosition = `${(v % c) / (c - 1) * 100}% ${Math.floor(v / c) / (r - 1) * 100}%`; };
// The photo is cropped to 3:4 once, so every piece lines up.
const crop = async url => { const i = new Image(); i.src = url; await i.decode(); const w = Math.min(i.naturalWidth, i.naturalHeight * .75), h = w / .75, c = document.createElement('canvas'); c.width = 720; c.height = 960; c.getContext('2d').drawImage(i, (i.naturalWidth - w) / 2, (i.naturalHeight - h) / 2, w, h, 0, 0, 720, 960); return c.toDataURL('image/jpeg', .88); };

MAKE({
  kind: 'puzzle', photos: 1, needPhoto: true, hello: 'you have a photo. It’s in pieces.', again: 'Make one for someone',
  scene: el => { if (el.firstChild) return; const g = document.createElement('div'), s = [3, 4]; g.className = 'grid'; g.style.gridTemplateColumns = 'repeat(3,1fr)'; [4, 1, 2, 3, 0, 5, 6, 10, 8, 9, 7, 11].forEach(v => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; look(b, v, s, 'sample.jpg'); g.append(b); }); if (!el.closest('.panel')) el.append(g); },
  fields: [{ id: 'letter', max: 260 }],
  ideas: { letter: ['I kept this one because you were laughing at something I said, and I’d like to keep doing that.', 'We said we’d go back. Pick a date.', 'I found this at the bottom of my phone and smiled for an hour. Good night.'] },
  sample: () => ({ to: 'Meera', from: 'Kabir', n: 12, letter: 'We said we’d go back to this hill. I checked. Saturday is sunny.', pics: [{ url: 'sample.jpg' }] }),
  message: d => `${d.to}, I’m sending you a photo, but you have to solve it first:`, reply: d => `Solved it, ${d.from}. And I read the back ❤️`,
  bigger: 'Want five memories turned into five games, with your voice? <a href="../?gift=love#order">Order a custom love story</a>.',
  play: async g => {
    const { d, screen, wait, note, live, esc } = g, dim = size(d.n), total = dim[0] * dim[1]; let url; try { url = await crop(g.pic(0)); } catch { screen('<div class="panel"><h2>The photo didn’t open</h2><p>Ask them to send the link again.</p></div>', 'over'); return; } if (!live()) return;
    const q = screen(`<div id="solve"><h2 role="status">Put the photo back together</h2><div class="turn"><div class="print"><div class="grid" style="grid-template-columns:repeat(${dim[0]},1fr)"></div><div class="back"></div></div></div><div class="do"><p>Tap two pieces to swap them, or drag.</p></div></div>`, 'over'), h = q('h2'), grid = q('.grid'), act = q('.do'), order = window.PUZZLE_ORDER || mix(total), tiles = order.map((v, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.at = i; grid.append(b); return b; });
    const paint = i => { look(tiles[i], order[i], dim, url); tiles[i].setAttribute('aria-label', `Piece ${order[i] + 1}, in place ${i + 1}${order[i] === i ? ', right' : ''}`); }; tiles.forEach((_, i) => paint(i)); let picked = -1, moves = 0;
    await new Promise(done => {
      const swap = (a, b) => { [order[a], order[b]] = [order[b], order[a]]; moves++; for (const i of [a, b]) { paint(i); tiles[i].classList.remove('put'); void tiles[i].offsetWidth; tiles[i].classList.add('put'); } const good = [a, b].some(i => order[i] === i); note(good ? 659 : 330, 0, .25, .09, 'triangle'); if (good) note(988, .07, .3, .06, 'triangle'); const left = order.filter((v, i) => v !== i).length; if (!left) done(); else h.textContent = left < 4 ? 'Nearly there' : `${total - left} of ${total} in place`; };
      const pick = i => { if (picked < 0) { picked = i; tiles[i].classList.add('on'); note(440, 0, .12, .06); } else { const p = picked; tiles[p].classList.remove('on'); picked = -1; if (p !== i) swap(p, i); } };
      tiles.forEach((t, i) => { let s = null, far = false; t.onpointerdown = e => { s = [e.clientX, e.clientY]; far = false; t.setPointerCapture(e.pointerId); };
        t.onpointermove = e => { if (!s) return; const x = e.clientX - s[0], y = e.clientY - s[1]; if (!far && Math.hypot(x, y) < 10) return; far = true; t.classList.add('drag'); t.style.setProperty('--dx', x + 'px'); t.style.setProperty('--dy', y + 'px'); };
        t.onpointercancel = () => { s = null; far = false; t.classList.remove('drag'); };
        t.onpointerup = e => { if (!s) return; s = null; if (!far) return; const to = document.elementsFromPoint(e.clientX, e.clientY).find(x => x !== t && x.dataset?.at); t.classList.remove('drag'); if (to) { if (picked >= 0) { tiles[picked].classList.remove('on'); picked = -1; } swap(i, +to.dataset.at); } };
        t.onclick = () => { if (far) { far = false; return; } pick(i); }; });
    });
    tiles.forEach(t => { t.disabled = true; }); if (!live()) return; const print = q('.print'); print.classList.add('whole'); h.textContent = 'There you are'; [523, 659, 784, 1047].forEach((f, i) => note(f, i * .1, .9, .09, 'triangle')); act.innerHTML = '<button class="go" type="button">Turn it over</button>'; await new Promise(r => { act.firstChild.onclick = r; }); if (!live()) return;
    q('.back').textContent = `${d.letter}\n\n${d.from}`; print.classList.add('over'); note(294, 0, .2, .08); h.textContent = `For ${d.to}`; act.innerHTML = ''; await wait(1000); if (!live()) return; act.innerHTML = '<button class="go" type="button">Keep going</button>'; await new Promise(r => { act.firstChild.onclick = r; });
    g.end(`<img class="thumb" src="${esc(url)}" alt="The finished photo"><h2>You did it in ${moves} moves</h2><p class="letter">${esc(d.letter)}</p><p><b>From ${esc(d.from)}</b></p>`);
  }
});
})();
