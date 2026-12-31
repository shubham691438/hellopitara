// The 20-second trial on the homepage. Type a name, answer three questions, get a verdict, then order. The name stays in this browser.
(() => {
const box = document.querySelector('#trial'), start = document.querySelector('.try'), who = document.querySelector('#who'), ui = box.querySelector('.ui'), room = box.querySelector('.room'), form = document.querySelector('#form');
if (!box.showModal) return; // Without dialogs the form simply opens the Valentine's court.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, count = (n, v) => window.count?.(n, v);
// Each charge: what they did, the reply to "Guilty", the reply to "Not guilty".
const FRIES = [n => `${n} said “I’m not hungry”, then ate your fries.`, 'Those fries had plans.', 'Then who ate them? The dog? There is no dog.'];
const SHOWER = [n => `${n} said “five minutes away” from the shower.`, 'The water was still running. Noted.', 'The bathroom floor is wet. Interesting.'];
const BLANKET = [n => `${n} steals the whole blanket at 3 am.`, 'You were found with one corner. We have photos.', 'So the blanket walked. All right.'];
const EPISODE = [n => `${n} watched the next episode without you.`, 'That’s the worst one yet. The judge needs a minute.', 'Then how do they know who dies?'];
const PEOPLE = {
  girlfriend: { call: 'girlfriend', kind: 'love', charges: [[n => `${n} took your hoodie. It has never come home.`, 'It smells like them now. It’s gone.', 'Check their chair. Then check it again.'], FRIES, EPISODE], sentence: 'dinner, dessert and holding your hand all the way home' },
  boyfriend: { call: 'boyfriend', kind: 'love', charges: [SHOWER, [n => `${n} fell asleep ten minutes into the film they chose.`, 'And said “I was just resting my eyes”.', 'Ask them how it ended. We’ll wait.'], FRIES], sentence: 'planning the next date, all of it, without asking you' },
  wife: { call: 'wife', kind: 'love', charges: [BLANKET, [n => `${n} asked “what should we eat?” and said no to everything.`, 'Eleven options. Eleven.', 'Then name one thing they said yes to.'], EPISODE], sentence: 'breakfast in bed, with both phones in another room' },
  husband: { call: 'husband', kind: 'love', charges: [[n => `${n} said “I’ll do it now”. That was in October.`, 'The shelf is still on the floor.', 'It’s done? The court would like to see the shelf.'], BLANKET, [n => `${n} drove past the turn and called it a shortcut.`, 'A scenic one. For two hours.', 'The map disagrees, but fine.']], sentence: 'cooking dinner, and washing up after it' },
  friend: { call: 'best friend', kind: 'friend', charges: [SHOWER, [n => `${n} sent a nine-minute voice note and called it quick.`, 'It had chapters.', 'Eight minutes and fifty seconds, then.'], [n => `${n} knows far too much about you.`, 'Too late. You can never stop being friends.', 'Good. The court forgets everything too.']], sentence: 'pizza, a terrible film and no talking about exes' },
  crush: { call: 'crush', kind: 'crush', charges: [[n => `${n} laughed at your joke. It wasn’t even good.`, 'The court has heard the joke. It’s bad.', 'So it was a good joke? The court doubts it.'], [n => `${n} replied “haha”, and you told three friends.`, 'All three friends have been called as witnesses.', 'You told four, didn’t you?'], [n => `${n} looks that nice on a Monday. On purpose.`, 'Nobody looks like that by accident.', 'An accident? Every Monday?']], sentence: 'one coffee with you, no phones' } };
const HEADS = ['Suspiciously innocent', 'Guilty, but charming', 'Guilty, and not even sorry', 'Guilty of everything'];
let name = '', them = PEOPLE.girlfriend, guilty = 0, busy = false, court;
const load = () => court ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'valentine/order.js?v=1'; s.onload = ok; s.onerror = () => { court = null; no(); }; document.head.append(s); });
const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const button = (text, cls, go) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = go; return b; };
const scene = (sign, mood = '') => { room.innerHTML = COURT.room(COURT.tag(sign)); room.className = 'room ' + mood; room.firstChild.setAttribute('preserveAspectRatio', 'xMidYMax meet'); };
const bang = () => { if (calm) return; room.classList.remove('bang'); void room.offsetWidth; room.classList.add('bang'); };
const show = (...parts) => { ui.replaceChildren(...parts); ui.scrollTop = 0; const h = ui.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); };

const ask = i => {
  const [say, yes, no] = them.charges[i]; busy = false; scene('Exhibit ' + 'ABC'[i]);
  const reply = el('p', '', 'reply'), row = el('div', '', 'answers'); reply.setAttribute('role', 'status');
  const answer = g => { if (busy) return; busy = true; guilty += g; bang(); reply.textContent = g ? yes : no; row.replaceChildren(button(i < 2 ? 'Next' : 'Hear the verdict', 'btn', () => i < 2 ? ask(i + 1) : verdict())); row.firstChild.focus({ preventScroll: true }); };
  row.append(button('Guilty', 'btn', () => answer(1)), button('Not guilty', 'btn pale', () => answer(0)));
  show(el('p', `Question ${i + 1} of 3`), el('h2', say(name)), reply, row);
};
const verdict = () => {
  scene(guilty ? 'Guilty!' : 'Hmm.', 'kind'); bang(); count('trial_done', { who: them.call });
  const real = el('a', `Take ${name} to court for real, free`, 'plain'); real.href = 'valentine/';
  real.onclick = () => { try { sessionStorage.setItem('court-name', name); sessionStorage.setItem('court-kind', them.kind); } catch {} count('trial_next', { to: 'court' }); };
  show(el('h2', HEADS[guilty]), el('p', guilty ? `${name} is sentenced to ${them.sentence}.` : `Nobody is this good. To be safe, ${name} is still sentenced to ${them.sentence}.`), el('p', `These jokes would fit any ${them.call}. A real gift is made only for ${name}, with your photos, your voice and the things you two laugh about.`, 'pitch'),
    button(`Order a gift for ${name}`, 'btn', () => { form.to.value = name; if (them.kind === 'friend') form.gift.value = 'birthday'; form.to.dispatchEvent(new Event('input')); count('trial_next', { to: 'order' }); box.close(); document.querySelector('#order').scrollIntoView(); }), real,
    button('Try someone else', 'plain', () => { box.close(); who.value = ''; who.focus(); }));
};
const chosen = () => PEOPLE[start.querySelector('.kin :checked')?.value] || PEOPLE.girlfriend, hint = () => { const c = chosen().call; who.placeholder = `${c[0].toUpperCase() + c.slice(1)}’s name`; };
start.querySelector('.kin').addEventListener('change', hint); hint();
who.addEventListener('focus', () => load().catch(() => {}), { once: true });
start.addEventListener('submit', async e => {
  e.preventDefault(); name = who.value.trim().replace(/\s+/g, ' ');
  if (!name) { who.setAttribute('aria-invalid', true); who.placeholder = 'Type their name'; who.focus(); return; }
  who.removeAttribute('aria-invalid'); guilty = 0; them = chosen();
  try { await load(); } catch { location.href = 'valentine/'; return; }
  if (box.open) return; box.showModal(); document.body.style.overflow = 'hidden'; count('trial_start', { who: them.call }); ask(0);
});
who.addEventListener('input', () => who.removeAttribute('aria-invalid'));
box.addEventListener('close', () => { document.body.style.overflow = ''; });
box.querySelector('.shut').onclick = () => box.close();
})();
