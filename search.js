// Gift search. It forgives spelling and understands what people mean, so "gf bday", "maafi" and "she lives far away" all find something.
(() => {
const box = document.getElementById('find'); if (!box?.showModal) { document.querySelectorAll('[data-find]').forEach(b => b.remove()); return; }
// Each idea is a list of words people type for it. In a gift, `is` is what it is made for and `fits` is what it also suits.
const IDEAS = {
  newyear: 'new year newyear 2027 midnight countdown firework fireworks naya saal resolution nye नया साल', birthday: 'birthday bday birth born janamdin janmdin cake candle candles turning party जन्मदिन', sorry: 'sorry apology apologise apologize maafi maaf forgive forgiveness fight fought argument angry upset mad naraz gussa mistake galti breakup manana माफी माफ़ी',
  valentine: 'valentine valentines february feb propose proposal rose date', crush: 'crush confess confession ask flirt shy like', love: 'love romantic romance pyaar pyar ishq anniversary relationship couple cute i love you memory memories story प्यार', partner: 'girlfriend gf boyfriend bf wife husband partner spouse biwi patni pati fiance fiancee lover bae babe jaan her him girl boy woman man women men she he',
  far: 'far away distance ldr apart abroad another city country miss missing yaad door', friend: 'friend friends friendship bestie bff yaar dost dosti buddy group gang roommate classmate colleague office दोस्त', family: 'family mom mum mother mummy maa amma dad father papa parents brother bhai sister behen didi sibling siblings cousin cousins son daughter grandma grandpa nani dadi kids child children rakhi rakshabandhan माँ मां भाई बहन',
  wedding: 'wedding marriage marry married shaadi shadi bride groom dulha dulhan invite invitation card sangeet mehendi haldi engagement rsvp guest guests baraat bridesmaid शादी', money: 'money shoe shoes joota joote chupai bargain contract', photo: 'photo photos picture pictures pic pics image album selfie gallery camera', draw: 'draw drawing sketch art paint painting doodle poster film movie bollywood cinema artist',
  puzzle: 'puzzle jigsaw solve brain riddle', ninja: 'ninja anime manga scroll hand signs fighting hero power', funny: 'funny fun joke jokes laugh prank roast masti comedy silly bored', voice: 'voice audio record recording personal personalised personalized custom customised customized special', court: 'court judge trial lawyer law', flop: 'flop flops fail fails failure failures recap trend trending bad year', free: 'free muft cheap budget', play: 'game games play together multiplayer two player',
};
const G = [
  { n: 'Midnight together', u: 'midnight/', i: 'img/midnight.webp', t: 'They sit next to you on a roof and hold your hand until midnight.', c: 1, is: 'newyear far', fits: 'partner love photo' },
  { n: 'New Year fireworks', u: 'newyear/', i: 'img/newyear.webp', t: 'Their name bursts open in the sky, with your words.', c: 1, is: 'newyear', fits: 'family friend partner' },
  { n: '2026 flop cake', u: 'flop/', i: 'img/flop.webp', t: 'A candle for everything that went wrong. Light them, then blow the year out.', c: 1, is: 'flop newyear funny', fits: 'friend play' },
  { n: 'Birthday cake', u: 'cake/', i: 'img/cake.webp', t: 'They blow out the candles and find your memories in the slices.', c: 1, is: 'birthday', fits: 'friend partner family photo far' },
  { n: 'Lights out, a birthday game', u: 'birthday/', i: 'img/birthday.webp', t: 'They search a dark room for what their friends hid. The lights come back at midnight.', is: 'birthday voice', fits: 'friend family photo play' },
  { n: 'Say sorry', u: 'sorry/', i: 'img/sorry.webp', t: 'They mend a broken mug. Each piece has one honest line from you.', c: 1, is: 'sorry', fits: 'partner friend' },
  { n: 'Photo puzzle', u: 'puzzle/', i: 'img/puzzle.webp', t: 'They solve it to see your photo, then read the back.', c: 1, is: 'photo puzzle', fits: 'friend family partner far play' },
  { n: 'Love story', u: 'love/', i: 'img/love.webp', t: 'They ride a train through your memories. The last stop is your voice.', is: 'love voice', fits: 'partner far photo valentine play' },
  { n: 'Valentine’s court', u: 'valentine/', i: 'img/valentine.webp', t: 'Charge them with stealing your heart. Their sentence is a date with you.', c: 1, is: 'valentine crush court', fits: 'partner love funny friend play' },
  { n: 'Hamari Picture', u: 'picture/', i: 'img/picture.webp', t: 'Draw each other in 60 seconds and become a film poster.', c: 1, is: 'draw', fits: 'friend partner family funny play far' },
  { n: 'The Secret Scroll', u: 'ninja/', i: 'img/ninja.webp', t: 'They make real hand signs, get a ninja name and fight the Monday alarm.', c: 1, is: 'ninja', fits: 'friend funny play voice' },
  { n: 'Playable wedding invite', u: 'shaadi/', i: 'img/shaadi.webp', t: 'Guests pick a side and steal the groom’s shoes. You see who’s coming.', c: 1, is: 'wedding', fits: 'family friend funny play voice' },
  { n: 'Joota chupai contract', u: 'joota-chupai/', i: 'img/joota.webp', t: 'Bargain for the groom’s shoes face to face, on one phone.', c: 1, is: 'money wedding', fits: 'family funny play' },
];
const SKIP = new Set('a an the for to of my me our your in on at is are it and or with from who whom that this what some something anything gift gifts present surprise want need send make give wish wishes happy best ke ki ka ko liye mere meri mera apni apne who whose lives live very so i you we us one'.split(' '));
const words = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']s?\b/g, '').split(/[^a-z0-9\u0900-\u097f]+/).filter(Boolean);
// How many letters are wrong, counting two swapped letters as one mistake.
const slips = (a, b) => { const d = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; };
const near = (q, w) => q === w ? 1 : q.length > 1 && w.startsWith(q) ? .8 : w.length > 3 && q.startsWith(w) && q.length - w.length < 4 ? .75 : q.length > 3 && w.length > 3 && q[0] === w[0] && slips(q, w) <= (q.length > 6 ? 2 : 1) ? .55 : 0;
const best = (q, list) => list.reduce((m, w) => Math.max(m, near(q, w)), 0), ideas = Object.entries(IDEAS).map(([k, v]) => [k, v.split(' ')]);
for (const g of G) { g.is = g.is.split(' '); g.fits = g.fits.split(' '); if (g.c) g.fits.push('free'); g.name = words(g.n).filter(w => !SKIP.has(w)); g.text = words(g.t).filter(w => w.length > 3 && !SKIP.has(w)); }
const look = typed => {
  const q = words(typed).filter(w => !SKIP.has(w)); if (!q.length || q.join('').length < 2) return null;
  const hits = q.map(w => { const all = ideas.map(([k, l]) => [k, best(w, l)]).filter(x => x[1]), top = Math.max(0, ...all.map(x => x[1])); return Object.fromEntries(all.filter(x => x[1] >= (top === 1 ? 1 : Math.min(top, .8)))); });
  return G.map((g, i) => { let score = 0, met = 0; q.forEach((w, j) => { const h = hits[j], v = Math.max(0, ...g.is.map(k => (h[k] || 0) * 3), ...g.fits.map(k => h[k] || 0), best(w, g.name) * 3, best(w, g.text) * .7); if (v >= .5) { score += v; met++; } }); return { g, i, score: score * met }; }).filter(x => x.score).sort((a, b) => b.score - a.score || a.i - b.i).map(x => x.g);
};

const $ = s => box.querySelector(s), input = $('input'), list = $('ul'), said = $('.said'), chips = $('.chips'), none = $('.none');
const card = g => `<li><a href="${g.u}"><img src="${g.i}" alt="" width="96" height="96"><b>${g.n}</b><span>${g.t}</span><i>${g.c ? 'Free' : 'Play a sample, then order yours'}</i></a></li>`;
const show = () => {
  const typed = input.value.trim(), r = look(typed), empty = r && !r.length;
  said.textContent = !r ? `All ${G.length} gifts` : empty ? `Nothing made for “${typed}” yet. Here is everything else.` : `${r.length} ${r.length > 1 ? 'gifts' : 'gift'} for “${typed}”`;
  list.innerHTML = (empty || !r ? G : r).map(card).join(''); none.textContent = empty ? 'We can make one for that. Tell us what it’s for.' : 'None of these? We can make one just for them.';
  chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.textContent.toLowerCase() === typed.toLowerCase())); $('.found').scrollTop = 0;
};
input.addEventListener('input', show);
box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); input.blur(); });
chips.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; input.value = b.getAttribute('aria-pressed') === 'true' ? '' : b.textContent; show(); });
list.addEventListener('click', e => { const a = e.target.closest('a'); if (a) count('search_open', { gift: a.getAttribute('href').replace('/', '') }); });
document.querySelectorAll('[data-find]').forEach(b => b.addEventListener('click', () => { show(); box.showModal(); document.body.style.overflow = 'hidden'; input.focus(); input.select(); count('search_start'); }));
$('.shut').onclick = () => box.close(); box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('close', () => { document.body.style.overflow = ''; });
$('.ask').addEventListener('click', () => { box.close(); count('order_click', { gift: 'search' }); });
window.giftSearch = look;
})();
