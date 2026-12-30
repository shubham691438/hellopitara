(() => {
// Where orders go. Number with country code, digits only, for example 919876543210. Leave empty to hide the WhatsApp button.
const WHATSAPP = '';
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
if (!WHATSAPP) form.querySelector('[data-by=whatsapp]').hidden = true;

const good = f => f.value.trim() && (f !== form.when || f.value >= today);
const mark = f => { const ok = !!good(f); f.setAttribute('aria-invalid', !ok); $(`#${f.id}-e`).hidden = ok; return ok; };
const need = [form.to, form.from, form.when];
need.forEach(f => f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && mark(f)));
const check = () => { const bad = need.filter(f => !mark(f)); if (bad[0]) { bad[0].focus({ preventScroll: true }); bad[0].scrollIntoView({ block: 'center' }); } return !bad.length; };
const text = () => {
  const date = new Date(form.when.value + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), s = form.story.value.trim();
  return `Hi, I'd like to order a gift from Hello Pitara.\n\nGift: ${names[form.gift.value]}\nFor: ${form.to.value.trim()}\nFrom: ${form.from.value.trim()}\nNeeded by: ${date}${s ? `\n\nMemories:\n${s}` : ''}`;
};
const say = t => { after.textContent = t; after.hidden = false; };

form.addEventListener('submit', e => {
  e.preventDefault(); if (!check()) return;
  const m = encodeURIComponent(text());
  if (WHATSAPP && e.submitter?.dataset.by !== 'email') { window.open(`https://wa.me/${WHATSAPP}?text=${m}`, '_blank', 'noopener'); say('Your order is ready in WhatsApp. Press send there to finish.'); }
  else { location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Gift order for ' + form.to.value.trim())}&body=${m.replace(/%0A/g, '%0D%0A')}`; say(`Your order is ready in your email app. Press send there to finish. Nothing opened? Copy your order and email it to ${EMAIL}.`); }
});
$('#copy').addEventListener('click', async () => {
  if (!check()) return;
  try { await navigator.clipboard.writeText(text()); say(`Copied. Paste it in an email to ${EMAIL}.`); } catch { say(`Your browser blocked copying. Email the details to ${EMAIL}.`); }
});
})();
