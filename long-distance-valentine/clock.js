// When 14 February begins where they are, and when both people are awake. Worked out on this device; nothing is sent.
(() => {
const CITIES = { Amsterdam: 'Europe/Amsterdam', Auckland: 'Pacific/Auckland', Bangkok: 'Asia/Bangkok', Berlin: 'Europe/Berlin', Chicago: 'America/Chicago', Denver: 'America/Denver', Dhaka: 'Asia/Dhaka', Dubai: 'Asia/Dubai', Dublin: 'Europe/Dublin', 'Hong Kong': 'Asia/Hong_Kong', India: 'Asia/Kolkata', Jakarta: 'Asia/Jakarta', Johannesburg: 'Africa/Johannesburg', Karachi: 'Asia/Karachi', Kathmandu: 'Asia/Kathmandu', Lagos: 'Africa/Lagos', London: 'Europe/London', 'Los Angeles': 'America/Los_Angeles', Madrid: 'Europe/Madrid', Manila: 'Asia/Manila', 'Mexico City': 'America/Mexico_City', Nairobi: 'Africa/Nairobi', 'New York': 'America/New_York', Paris: 'Europe/Paris', 'São Paulo': 'America/Sao_Paulo', Seoul: 'Asia/Seoul', Singapore: 'Asia/Singapore', Sydney: 'Australia/Sydney', Tokyo: 'Asia/Tokyo', Toronto: 'America/Toronto', Vancouver: 'America/Vancouver' };
const $ = s => document.querySelector(s), box = $('#clock'), pick = $('#city'), out = $('#when'), MIN = 6e4;
const now = new Date(), year = now.getFullYear() + (now > new Date(now.getFullYear(), 1, 14, 23, 59) ? 1 : 0);
// How far a zone is ahead of UTC at a moment, in milliseconds.
const ahead = (zone, t) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(t).map(x => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(t / MIN) * MIN; };
const midnight = zone => { const guess = Date.UTC(year, 1, 14); return guess - ahead(zone, guess - ahead(zone, guess)); };
const clock = t => new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', hour12: true }).format(t).replace(':00', '').replace(/\s?AM/, ' am').replace(/\s?PM/, ' pm').replace(/^12 am$/, 'midnight').replace(/^12 pm$/, 'noon');
const day = t => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(t).replace(',', '');
const awake = h => h >= 8 && h < 23;
const show = () => {
  const city = pick.value, start = midnight(CITIES[city]), ahead0 = ahead(CITIES[city], start) + new Date(start).getTimezoneOffset() * MIN;
  // The longest stretch of their 14 February when it is between 8 am and 11 pm for both.
  let best = [0, 0], from = null; for (let m = 0; m <= 1440; m += 15) { const t = start + m * MIN, l = new Date(t), ok = m < 1440 && awake(m / 60) && awake(l.getHours()); if (ok && from === null) from = t; if (!ok && from !== null) { if (t - from > best[1] - best[0]) best = [from, t]; from = null; } }
  const gap = Math.abs(ahead0) / 36e5, h = Math.floor(gap), half = Math.round((gap - h) * 60), diff = [h && `${h} hour${h > 1 ? 's' : ''}`, half && `${half} minutes`].filter(Boolean).join(' ');
  const p = (t, c) => { const e = document.createElement('p'); e.textContent = t; if (c) e.className = c; return e; };
  const place = city === 'India' ? 'India' : city;
  out.replaceChildren(p(ahead0 ? `It turns midnight in ${place} at ${clock(start)} your time, on ${day(start)}.` : `You’re on the same time as ${place}, so it’s simply midnight on ${day(start)}.`, 'big'),
    p((ahead0 ? `They’re ${diff} ${ahead0 > 0 ? 'ahead of' : 'behind'} you. ` : '') + (best[1] - best[0] >= 36e5 ? `On their Valentine’s Day, the best time to call is between ${clock(best[0])} and ${clock(best[1])} your time, when it’s after 8 am and before 11 pm for both of you.` : 'You’re hardly awake at the same time that day, so one of you will need a late night or an early alarm.')));
};
pick.append(...Object.keys(CITIES).map(c => new Option(c, c)));
const mine = Intl.DateTimeFormat().resolvedOptions().timeZone; pick.value = /London|Dublin/.test(mine) ? 'New York' : 'London';
pick.addEventListener('change', () => { show(); window.count?.('valentine_clock'); }); show(); box.hidden = false;
})();
