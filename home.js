(() => {
// Where orders go. Number with country code, digits only.
const WHATSAPP = '916204111709';
const EMAIL = 'shubhamsingh.builds@gmail.com';

const $ = s => document.querySelector(s), form = $('#form'), after = $('#after');
const names = { love: 'Love story', birthday: 'Birthday', other: 'Another idea' };
const pick = g => { const r = form.querySelector(`[value="${g}"]`); if (r) r.checked = true; };
pick(new URLSearchParams(location.search).get('gift') in names ? new URLSearchParams(location.search).get('gift') : 'love');
document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => pick(a.dataset.pick)));

// Fonts change the page height as they load, so line the form up again once they are in.
if (location.hash === '#order') addEventListener('load', async () => {
  await Promise.all([document.fonts.load('600 18px Hind'), document.fonts.load('700 48px Khand'), document.fonts.ready]).catch(() => {});
  requestAnimationFrame(() => $('#order').scrollIntoView({ behavior: 'instant' }));
});

const d = new Date(), today = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
form.when.min = today;

const reachable = v => /^\S+@\S+\.\S+$/.test(v) || (/^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 10);
const good = f => f.value.trim() && (f !== form.when || f.value >= today) && (f !== form.contact || reachable(f.value.trim()));
const mark = f => { const ok = !!good(f); f.setAttribute('aria-invalid', !ok); $(`#${f.id}-e`).hidden = ok; return ok; };
const need = [form.to, form.from, form.when, form.contact];
need.forEach(f => f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && mark(f)));
const check = () => { const bad = need.filter(f => !mark(f)); if (bad[0]) { bad[0].focus({ preventScroll: true }); bad[0].scrollIntoView({ block: 'center' }); } return !bad.length; };
const text = () => {
  const date = new Date(form.when.value + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), s = form.story.value.trim(), c = form.custom.value.trim();
  return `Hi, I'd like to order a gift from Hello Pitara.\n\nGift: ${names[form.gift.value]}\nFor: ${form.to.value.trim()}\nFrom: ${form.from.value.trim()}\nNeeded by: ${date}\nReply to: ${form.contact.value.trim()}${s ? `\n\nMemories:\n${s}` : ''}${c ? `\n\nCustomise:\n${c}` : ''}`;
};
const say = (t, link) => { after.textContent = t; if (link) { const a = document.createElement('a'); a.href = link; a.textContent = `email it to ${EMAIL}`; after.append(' You can also ', a, '.'); } after.hidden = false; };

// One press does both: the order is emailed through Netlify Forms, and WhatsApp opens with the same order written out.
let sent = '';
const email = async order => {
  if (order === sent) return true;
  form.subject.value = `Gift order for ${form.to.value.trim()}`;
  const body = new URLSearchParams(new FormData(form)); body.set('form-name', 'order');
  try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body, keepalive: true }); if (r.ok) sent = order; return r.ok; } catch { return false; }
};
form.addEventListener('submit', async e => {
  e.preventDefault(); if (!check()) return;
  const order = text(), go = $('#go'), m = encodeURIComponent(order);
  go.disabled = true; say('Sending your order...');
  const mailed = email(order);
  window.open(`https://wa.me/${WHATSAPP}?text=${m}`, '_blank', 'noopener');
  if (await mailed) say('Your order is in. WhatsApp has the same order ready, so press send there too and we can chat.');
  else say('Press send in WhatsApp to place your order. The email copy didn’t go through.', `mailto:${EMAIL}?subject=${encodeURIComponent(form.subject.value)}&body=${m.replace(/%0A/g, '%0D%0A')}`);
  go.disabled = false;
});
})();
