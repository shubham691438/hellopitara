# Hello Pitara

A gift you play, not unwrap.

![Hello Pitara](share.jpg)

**See the gifts and order:** https://hellopitara.com

**Play the love story:** https://hellopitara.com/love/

**Play the birthday:** https://hellopitara.com/birthday/

**Make a wedding invite:** https://hellopitara.com/shaadi/

**Draw someone:** https://hellopitara.com/picture/

**Find your ninja name:** https://hellopitara.com/ninja/

**Bake a birthday cake:** https://hellopitara.com/cake/

**Say sorry:** https://hellopitara.com/sorry/

**Send a photo puzzle:** https://hellopitara.com/puzzle/

## Gifts people make themselves

The cake, the broken mug and the photo puzzle share one form, link and ending in `make/`.

- Words travel inside the link, after the `#`, so they never reach the server.
- Photos are made smaller and locked with AES-GCM on the phone. The server keeps the locked copy, and only the link has the key.
- A gift can stay shut until midnight in the time zone of the person who opens it.

## Joota Chupai

A wedding invite that guests play. The bride's side steals the groom's shoes, the groom's side guards them, and one live score runs until the wedding.

![Joota Chupai](shaadi/share.jpg)

| Page | What it does |
|---|---|
| The tent | Opens into the dates, places, maps and a reply form |
| Steal | Hold to reach for the shoes, and let go when uncle turns around |
| Guard | Tap the hands, but not the aunty bringing sweets |
| The card | A funny wedding duty for each guest, made for Stories |
| The couple's page | Who is coming, the live score, and changes to the invite |

- Names, places and replies are encrypted on the phone with AES-GCM. The key stays in the link after the `#`, so the server only counts shoes.
- Every guest's score is its own file, so many guests can play at once without overwriting each other.
- The dhol and shehnai are made live with the Web Audio API.

## Hamari Picture

Two people draw each other in 60 seconds. Nobody sees their portrait until they draw back, and then both drawings star in a painted film poster.

![Hamari Picture](picture/share.jpg)

- Play it in English or Hindi. The film titles and jokes change too.
- The poster is painted on a canvas in the browser: the drawings are cut out, lit and placed in a romance, comedy, action, horror or drama. The titles and jokes fit who is playing: friends, partners, siblings or parents.
- Drawings are encrypted on the phone before they are saved. The key stays in the link after the `#`, so the server can't open them.
- The finished poster is shared together with its film link. A Story gets the plain game link instead, so strangers never open someone's film.
- If the server is down, the whole drawing travels inside a longer link instead.

## One Ticket For You

Tear the ticket and ride a train through a love story. There are five stops. Each one is a small game that unlocks a memory, and the last stop is a secret.

![One Ticket For You](love/share.jpg)

| Stop | Game |
|---|---|
| The Library | Catch the books in the rain |
| Puri Beach Road | Put the photo back together |
| Our First Kitchen | Who said it? |
| The Roof | Join the stars |
| Home | A voice message |

## Lights Out

The power goes at 11:58 on the night before your birthday. Pick up the torch, find three things your friends hid, and be there when the lights come back at midnight.

![Lights Out](birthday/share.jpg)

| Moment | What you do |
|---|---|
| The dark room | Move the torch. Something behind the sofa is watching. |
| The dusty photo | Rub the glass clean |
| The balloons | Pop them and read the notes |
| The box | Shake it, even though you were told not to |
| The cake | Hold the button, or blow into your phone |

## The Secret Scroll

A scroll that opens only with real hand signs, made at the phone's camera. It gives you a ninja name, then something starts ringing outside.

![The Secret Scroll](ninja/share.jpg)

| Moment | What you do |
|---|---|
| Three seals | Make the palm, fox and blade signs |
| The scroll | Get your ninja name, special move and weakness |
| The Monday Alarm | Fight it with the same signs, against the clock |
| The last scroll | Read what your friend wrote |
| The card | Share your ninja card, with your photo printed in four inks |

- Hand signs are read on the phone with MediaPipe Hand Landmarker. The camera picture is never uploaded.
- Every sign can be tapped instead, so it works without a camera.

## Text for search engines

The full-screen games keep a short explanation below their start screen (`guides/about.css`). It goes away once the game starts. It shows only on a page with a canonical link, so leave that link out of a customer's own copy.

The ideas pages share `guides/guide.css`.

## How it works

- Visits are counted with Google Analytics (`common.js`). Names, drawings, film links and order details are kept out of it, and `/privacy/` has a switch to turn it off.
- Plain HTML, CSS and JavaScript. No framework and no build step. Short links use one Netlify Function with Netlify Blobs.
- The view from the train window is drawn live on a canvas.
- Names, places, memories and games for each gift live in one file per gift, `gift.js`.
- The order form emails the shop from a Netlify Function, and keeps a copy in Netlify Forms. The function needs `GMAIL_APP_PASSWORD` in the environment.
- Works with touch, mouse and keyboard, and respects reduced motion.

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

The short links need Netlify, so on a local server Hamari Picture uses its longer links and wedding invites can only be played as the sample.

The people, the photos and the voices in these samples are made up.
