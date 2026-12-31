// The 20-second trial on the homepage. Type a name, answer three questions, get a verdict, then order. The name stays in this browser.
(() => {
const box = document.querySelector('#trial'), start = document.querySelector('.try'), who = document.querySelector('#who'), ui = box.querySelector('.ui'), room = box.querySelector('.room'), form = document.querySelector('#form');
if (!box.showModal) return; // Without dialogs the form simply opens the Valentine's court.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, count = (n, v) => window.count?.(n, v);
const CHARGES = [
  { sign: 'Exhibit A', say: n => `${n} said “five minutes away” from the shower.`, yes: 'The water was still running. Noted.', no: 'The bathroom floor is wet. Interesting.' },
  { sign: 'Exhibit B', say: n => `${n} said “I’m not hungry”, then ate someone’s fries.`, yes: 'Those fries had plans.', no: 'Then who ate them? The dog? There is no dog.' },
  { sign: 'Exhibit C', say: n => `${n} typed “hahaha” with a completely straight face.`, yes: 'So has the judge. Still guilty.', no: 'A real laugh? The court is moved.' } ];
const VERDICTS = [
  { sign: 'Hmm.', head: 'Suspiciously innocent', say: n => `Nobody is this good. The court will keep an eye on ${n}.` },
  { sign: 'Guilty!', head: 'Guilty, but charming', say: n => `${n} may go free after one very good hug.` },
  { sign: 'Guilty!', head: 'Guilty, and not even sorry', say: n => `${n} must buy the next dessert, and share it.` },
  { sign: 'Guilty!', head: 'Guilty of everything', say: n => `${n} must buy dessert for a month. No appeals.` } ];
let name = '', guilty = 0, busy = false, court;
const load = () => court ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'valentine/order.js?v=1'; s.onload = ok; s.onerror = () => { court = null; no(); }; document.head.append(s); });
const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const button = (text, cls, go) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = go; return b; };
const scene = (sign, mood = '') => { room.innerHTML = COURT.room(COURT.tag(sign)); room.className = 'room ' + mood; room.firstChild.setAttribute('preserveAspectRatio', 'xMidYMax meet'); };
const bang = () => { if (calm) return; room.classList.remove('bang'); void room.offsetWidth; room.classList.add('bang'); };
const show = (...parts) => { ui.replaceChildren(...parts); ui.scrollTop = 0; const h = ui.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); };

const ask = i => {
  const c = CHARGES[i]; busy = false; scene(c.sign);
  const reply = el('p', '', 'reply'), row = el('div', '', 'answers'); reply.setAttribute('role', 'status');
  const answer = g => { if (busy) return; busy = true; guilty += g; bang(); reply.textContent = g ? c.yes : c.no; row.replaceChildren(button(i < 2 ? 'Next' : 'Hear the verdict', 'btn', () => i < 2 ? ask(i + 1) : verdict())); row.firstChild.focus({ preventScroll: true }); };
  row.append(button('Guilty', 'btn', () => answer(1)), button('Not guilty', 'btn pale', () => answer(0)));
  show(el('p', `Question ${i + 1} of 3`), el('h2', c.say(name)), reply, row);
};
const verdict = () => {
  const v = VERDICTS[guilty]; scene(v.sign, 'kind'); bang(); count('trial_done');
  const real = el('a', `Take ${name} to court for real, free`, 'plain'); real.href = 'valentine/';
  real.onclick = () => { try { sessionStorage.setItem('court-name', name); } catch {} count('trial_next', { to: 'court' }); };
  show(el('h2', v.head), el('p', v.say(name)), el('p', `These jokes would fit anyone. A real gift is made only for ${name}, with your photos, your voice and the things you two laugh about.`, 'pitch'),
    button(`Order a gift for ${name}`, 'btn', () => { form.to.value = name; form.to.dispatchEvent(new Event('input')); count('trial_next', { to: 'order' }); box.close(); document.querySelector('#order').scrollIntoView(); }), real,
    button('Try someone else', 'plain', () => { box.close(); who.value = ''; who.focus(); }));
};
who.addEventListener('focus', () => load().catch(() => {}), { once: true });
start.addEventListener('submit', async e => {
  e.preventDefault(); name = who.value.trim().replace(/\s+/g, ' ');
  if (!name) { who.setAttribute('aria-invalid', true); who.placeholder = 'Type a name first'; who.focus(); return; }
  who.removeAttribute('aria-invalid'); guilty = 0;
  try { await load(); } catch { location.href = 'valentine/'; return; }
  if (box.open) return; box.showModal(); document.body.style.overflow = 'hidden'; count('trial_start'); ask(0);
});
who.addEventListener('input', () => who.removeAttribute('aria-invalid'));
box.addEventListener('close', () => { document.body.style.overflow = ''; });
box.querySelector('.shut').onclick = () => box.close();
})();
