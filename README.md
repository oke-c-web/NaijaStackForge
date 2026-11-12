# NaijaStackForge – December Edition 2026
Explore • Celebrate • Connect. A free, static community app for Nigerian states, built to run for the season and then step aside for the normal community version.

Plain HTML, CSS and JavaScript: no build step, no paid service, no account on anyone's server.

## Structure
```
NaijaStackForge/
├── index.html          Page shell, loads CSS and scripts in order
├── serve.py            Optional local test server (python serve.py)
├── README.md
├── css/
│   └── style.css       Blue #0a3a8a base, deep #072c6b, bright #1553c4, red #d62839
│                       for main buttons, white cards. Green #5be39a only for the
│                       StackForge word, "Online" and correct answers.
├── js/
│   ├── data.js         37 states, zones, slogans, About cards, timeline, quiz bank, sample peers
│   ├── content.js      Content fields (image, alt, credit, licence, status, source, lastChecked),
│   │                   the landing hero photo details, and the picture rules
│   ├── store.js        Saved data (localStorage, try/catch) + on-screen state
│   ├── ui.js           Shared helpers: flag, images with emoji fallback, nav, state grid, leaderboard
│   ├── views.js        Screens: login/sign up, welcome, select state, community, chat info, chat + game, profile
│   ├── admin.js        Admin dashboard (demo numbers)
│   ├── profile.js      Users create and edit their own profile (photo, username, gender, date of birth, state, bio, interests)
│   ├── upload.js       The one shared photo upload form (choose, crop, preview, caption, confirm)
│   ├── landing.js      The landing page visitors see first (hero, countdown band, features, about)
│   ├── december.js     Countdowns, events, state celebrations, daily quiz, gift exchange, giving, New Year goals
│   └── app.js          Actions: sign in / sign up, the guest check, matching, 30-question quiz builder, chat, start-up
└── assets/images/      Your pictures (optional, see below)
```

## Run it
- Quickest: double-click `index.html`.
- Or: `python serve.py`, then open http://localhost:8000

## Host it free
- **GitHub Pages:** push the folder to a repo, then Settings → Pages → deploy from the main branch. Private repos need a paid GitHub plan for Pages; make the repo public if you want Pages for free.
- **Netlify:** drag the whole folder onto app.netlify.com/drop.
- **Cloudflare Pages:** create a project and choose direct upload.

## Pictures
Every picture falls back to an emoji, so the app works with no images at all. To use yours, add files with these names inside `assets/images/`:
`avatar-f.png`, `avatar-m.png`, `user.png`, `landmarks/1.jpg` to `landmarks/12.jpg` (the welcome-page map), and `states/<state-name>.png` for crests, for example `states/lagos.png`, `states/akwa-ibom.png`.

A picture that is missing is remembered for the rest of the visit instead of being requested again on every screen, which keeps the console clean. Add the file and reload the page and it appears straight away.

### The landing hero photo
The hero looks for `assets/images/hero/landing-hero.jpg` (1920 × 1080, under 600 KB). With no file, the blue gradient stays and no credit is shown. The photo's alt text, credit, licence, source and status are set in one place: `HERO` in `js/content.js`. See `assets/images/hero/README.md`.

### Rules for every picture on the site
- JPG or WebP.
- At most 1600 px wide, under 400 KB (the hero is the exception, under 600 KB).
- File names lowercase with hyphens, for example `lagos-market.jpg`.
- Only your own photos, licensed ones, or ones you have written permission to use. Do not download pictures from other websites and use them here.
The same numbers live in `IMAGE_RULES` in `js/content.js`.

## Content fields
Anything the site shows with a picture uses one shape, defined in `js/content.js`:

```
image, alt, credit, licence, status, source, lastChecked
```

`status` is one of `verified`, `unverified` or `needs source`. Nothing is guessed: a blank credit, licence or source drops an item back to `needs source`, and `withContent()` enforces that. Events already carry these fields; sample events and events you add read `needs source` until someone fills in a source. State pictures use the same shape through `STATE_MEDIA` and `stateContent()`.

## Accounts (demo only)
There is no server, so an account is just a record in this browser: the username and a hash of the password live in `localStorage`, never sent anywhere.
- **Create account** asks for the password twice and stores it, so a shared laptop can hold separate profiles.
- **Sign in** asks for the username and password and refuses a mismatch.
- The hash is not real security: anyone with the browser's developer tools can read or clear it. Real accounts need a backend, for example Supabase's free tier.

## Guests
"Continue as guest" on the landing page gives a demo username (`Guest123`). Guests can browse states, events and the landing page. Anything that plays, saves, posts, uploads, chats or joins sends them to the login page with a short message, through one shared check: `needLogin(message)` in `js/app.js`. It returns `true` when the person may continue, so an action reads `if(!needLogin("Please log in to play."))return;`.

The landing hero lists what guests can and cannot do, so nobody has to find out by tapping.

## Photo uploads (one shared form)
`openUpload(kind, back)` in `js/upload.js` is the only upload form in the app; the profile screen opens it. Steps: choose a JPG, PNG or WebP up to 5 MB, the app crops it square and shrinks it to 480 px, then you see a preview, add a caption and tick that the photo is yours or you have permission. Submit is disabled until that box is ticked. Guests who tap upload go to the login page first.

There is no backend, so the photo is kept as text in this browser's `localStorage` and never leaves the device. The form says so on screen.

## What is demo
- No server: everything you create is in this browser's `localStorage` and disappears if it is cleared.
- Peers, chat replies, and all admin numbers are sample data. Real peer chat needs a backend.
- The admin code `NAIJA-ADMIN` is checked in the browser (`js/admin.js`), so it is visible to anyone. Keep it for demos only.
- Leaderboard: the four sample players sit at 140, 110, 85 and 60 points, so a real player reaches the top five with about fourteen correct answers. It is still sample data, not other people.
- Quiz: each state gets 30 questions (state capital, zone and slogan, extra questions from `STATE_Q`, then Nigeria general knowledge). Add state-specific questions in `STATE_Q` in `js/data.js`.
- State "About" text is placeholder except a couple of Lagos entries. Add yours in `STATE_INFO`.
- Safety rules built in: chat is for ages 13+, one-to-one only, 2 spaces per user, opposite gender, similar age, and under-18s are only matched with under-18s.

## December Edition
Navigation: Home, Events, States, Games, Community, Profile.
- **Home:** live countdowns to Christmas and New Year, featured events, daily challenge, leaderboard.
- **Events:** filterable calendar. Add your own events (saved in this browser). Sample events are marked, so confirm real dates with organisers.
- **States:** tap any state for December food, fashion, music, events, traditions, travel, gifts, giving and New Year. Text is zone-level; add real state details in `STATE_DEC` in `js/december.js`.
- **Games:** Daily December Quiz (5 new questions a day, streak) and the 30-question state quiz.
- **Community:** one-to-one chat (2 spaces), voluntary Gift Exchange, Season of Giving kindness log, and 2027 goals with a New Year countdown.
- Gift exchange rules: age-group matching, no addresses or phone numbers, under-18s agree swaps with a parent or guardian. Matching here is a demo; real matching needs a backend.

## Look
Blue, red and white with a little green. The landing page (`js/landing.js`) shows first for new visitors; signed-in users go straight to Home. On wide screens the app navigation moves to a top bar.
