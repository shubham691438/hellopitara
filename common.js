// Shared by every page: visitor counting, and links that carry something private.
(() => {
const ID = 'G-F2LJKHS0V3'; // Google Analytics measurement ID. It is public, not a password.
const LIVE = location.hostname === 'hellopitara.com';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

// A message link holds the film's key or a whole order. It is only put on the link after every other click listener has run,
// so Google Analytics, which records clicked links, sees the plain address.
addEventListener('click', e => {
  const a = e.target.closest?.('a[data-to]'); if (!a || e.defaultPrevented) return;
  const plain = a.getAttribute('href'); a.href = a.dataset.to; setTimeout(() => a.setAttribute('href', plain));
});

// Prices: rupees in India, dollars everywhere else. The page is written for India, and data-abroad holds the text for everyone else.
// The clock's time zone decides, so nothing is looked up or sent. Add ?gift-from=abroad or ?gift-from=india to a link to see the other version.
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '', asked = new URLSearchParams(location.search).get('gift-from');
window.abroad = asked ? asked === 'abroad' : !/^Asia\/(Kolkata|Calcutta)$/.test(zone);
window.PRICES = abroad ? { gift: '$19', invite: '$39' } : { gift: '₹99', invite: '₹499' };
if (abroad) document.querySelectorAll('[data-abroad]').forEach(e => { e.innerHTML = e.dataset.abroad.replace('{gift}', PRICES.gift).replace('{invite}', PRICES.invite); });

let on = false;
window.count = (name, about) => { if (on) window.gtag('event', name, about); };
const start = () => {
  if (on || !ID || !LIVE) return; on = true;
  window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
  // Google records the address of the page itself, without the part after #. Drop click tags from it before its script loads.
  const tags = new URLSearchParams([...new URLSearchParams(location.search)].filter(([k]) => k === 'gift' || k.startsWith('utm_'))), q = String(tags) ? '?' + tags : '', page = location.origin + location.pathname + q;
  if (location.search && location.search !== q) history.replaceState(history.state, '', location.pathname + q + location.hash);
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('js', new Date()); gtag('set', { page_location: page, allow_google_signals: false, allow_ad_personalization_signals: false }); gtag('config', ID, { page_location: page });
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s);
};
const forget = () => { on = false; if (ID) window['ga-disable-' + ID] = true; document.cookie.split('; ').map(c => c.split('=')[0]).filter(c => c.startsWith('_ga')).forEach(c => { for (const d of ['', `; domain=${location.hostname}`]) document.cookie = `${c}=; path=/; max-age=0${d}`; }); };

// 'yes' or 'no' once chosen. In Europe nothing is counted until someone says yes.
const europe = /^(Europe|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Asia\/(Nicosia|Famagusta))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '');
const state = () => navigator.globalPrivacyControl ? 'no' : get('count') || (europe ? 'ask' : 'yes');
window.counting = { state, choose: v => { set('count', v); if (v === 'yes') { if (ID) window['ga-disable-' + ID] = false; start(); } else forget(); } };
if (state() === 'yes') start();
else if (state() === 'ask' && ID && LIVE && !location.pathname.startsWith('/privacy')) {
  const bar = document.createElement('div'); bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Visitor counting');
  bar.style.cssText = 'position:fixed;inset:auto 0 0;z-index:99;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;justify-content:center;padding:12px 16px max(12px,env(safe-area-inset-bottom));background:#fffdf6;color:#17140f;font:500 16px/1.4 system-ui,sans-serif;border-top:3px solid #ffc914';
  bar.innerHTML = '<span>Can we count your visit with Google Analytics cookies? <a href="/privacy/" style="color:inherit">Privacy</a></span>';
  for (const [v, t] of [['no', 'No'], ['yes', 'Yes']]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'min-width:72px;min-height:44px;border:2px solid #17140f;border-radius:10px;background:#fffdf6;color:#17140f;font:inherit;cursor:pointer'; b.onclick = () => { counting.choose(v); bar.remove(); document.body.style.paddingBottom = ''; }; bar.append(b); }
  document.body.append(bar); document.body.style.paddingBottom = bar.offsetHeight + 'px';
}
})();
