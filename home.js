(() => {
// Orders are emailed here.
const EMAIL = 'shubhamsingh.builds@gmail.com';

const $ = s => document.querySelector(s), form = $('#form'), after = $('#after');
const names = { love: 'Love story', birthday: 'Birthday', ninja: 'The Secret Scroll', shaadi: 'Wedding invite', other: 'Another idea' };
const pick = g => { const r = form.querySelector(`[value="${g}"]`); if (r) r.checked = true; };
pick(new URLSearchParams(location.search).get('gift') in names ? new URLSearchParams(location.search).get('gift') : 'love');
document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => { pick(a.dataset.pick); count('order_click', { gift: a.dataset.pick }); }));

// Fonts change the page height as they load, so line the form up again once they are in.
if (location.hash === '#order') addEventListener('load', async () => {
  await Promise.all([document.fonts.load('600 18px Hind'), document.fonts.load('700 48px Khand'), document.fonts.ready]).catch(() => {});
  requestAnimationFrame(() => $('#order').scrollIntoView({ behavior: 'instant' }));
});

// Abroad, orders come by email, and the games that need no knowledge of Indian weddings come first.
const abroad = window.abroad;
if (abroad) {
  Object.assign(form.contact, { type: 'email', inputMode: 'email', autocomplete: 'email', maxLength: 100 });
  form.story.placeholder = 'We got lost in Lisbon and ended up at a stranger’s wedding'; form.custom.placeholder = 'Put our dog in it, end the trip in Paris';
  $('#gifts').append($('.gift.shaadi'));
}
const price = () => form.gift.value === 'shaadi' ? 'from ' + PRICES.invite : PRICES.gift;

const d = new Date(), today = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
form.when.min = today;

const reachable = v => abroad ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : /^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 10;
const good = f => f.value.trim() && (f !== form.when || f.value >= today) && (f !== form.contact || reachable(f.value.trim()));
const mark = f => { const ok = !!good(f); f.setAttribute('aria-invalid', !ok); $(`#${f.id}-e`).hidden = ok; return ok; };
const need = [form.to, form.from, form.when, form.contact];
need.forEach(f => f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && mark(f)));
const check = () => { const bad = need.filter(f => !mark(f)); if (bad[0]) { bad[0].focus({ preventScroll: true }); bad[0].scrollIntoView({ block: 'center' }); } return !bad.length; };
const text = () => {
  const date = new Date(form.when.value + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), s = form.story.value.trim(), c = form.custom.value.trim();
  return `Hi, I'd like to order a gift from Hello Pitara.\n\nGift: ${names[form.gift.value]}\nFor: ${form.to.value.trim()}\nFrom: ${form.from.value.trim()}\nNeeded by: ${date}\nPrice shown: ${price()}\n${abroad ? 'Email' : 'Phone'}: ${form.contact.value.trim()}${s ? `\n\nMemories:\n${s}` : ''}${c ? `\n\nCustomise:\n${c}` : ''}`;
};
const say = (t, link) => { after.textContent = t; if (link) { const a = document.createElement('a'); a.href = 'mailto:' + EMAIL; a.dataset.to = link; a.textContent = `email it to ${EMAIL}`; after.append(' You can also ', a, '.'); } after.hidden = false; };

let sent = '';
const email = async order => {
  if (order === sent) return true;
  form.subject.value = `Gift order for ${form.to.value.trim()}`;
  form.price.value = price();
  const body = new URLSearchParams(new FormData(form)); body.set('form-name', 'order');
  // Netlify's spam filter silently drops orders with no sentences in them, and then no email is sent. So every order carries one.
  const day = new Date(form.when.value + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), asked = form.custom.value.trim();
  body.set('custom', `Hi, I'm ${form.from.value.trim()}. I'd like to order ${{ other: 'a custom gift', shaadi: 'a custom wedding invite' }[form.gift.value] || `the ${names[form.gift.value]} gift`} for ${form.to.value.trim()}, and I need it by ${day}. Please ${abroad ? 'email me' : 'message me on this number'} so we can plan it together.${asked ? `\n\nWhat I'd like customised: ${asked}` : ''}`);
  // Two copies: an email straight to the shop, and one saved in Netlify Forms. Either one is enough for the order to count.
  const say = (url, type, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': type }, body, keepalive: true }).then(r => r.ok, () => false);
  const done = await Promise.all([say('/api/order', 'application/json', JSON.stringify(Object.fromEntries(new FormData(form)))), say('/', 'application/x-www-form-urlencoded', body)]);
  if (done.includes(true)) { sent = order; count('order_sent', { gift: form.gift.value }); return true; }
  return false;
};
form.addEventListener('submit', async e => {
  e.preventDefault(); if (!check()) return;
  const order = text(), go = $('#go'), to = form.to.value.trim();
  go.disabled = true; say('Sending your order...');
  if (await email(order)) say(`Your order for ${to} is in. I’ll ${abroad ? 'write to' : 'message'} you ${abroad ? 'at' : 'on'} ${form.contact.value.trim()}.`);
  else say('Your order didn’t go through. Press the button to try again.', `mailto:${EMAIL}?subject=${encodeURIComponent(form.subject.value)}&body=${encodeURIComponent(order).replace(/%0A/g, '%0D%0A')}`);
  go.disabled = false;
});
})();
