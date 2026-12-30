# Hello Pitara

A gift you play, not unwrap.

![Hello Pitara](share.jpg)

**See the gifts and order:** https://hellopitara.netlify.app

**Play the love story:** https://hellopitara.netlify.app/love/

**Play the birthday:** https://hellopitara.netlify.app/birthday/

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

## How it works

- Plain HTML, CSS and JavaScript. No framework and no build step.
- The view from the train window is drawn live on a canvas.
- Names, places, memories and games for each gift live in one file per gift, `gift.js`.
- The order form emails the order through Netlify Forms and opens WhatsApp with the same order written out.
- Works with touch, mouse and keyboard, and respects reduced motion.

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

The people, the photos and the voices in these samples are made up.
