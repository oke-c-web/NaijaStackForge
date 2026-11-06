# NaijaStackForge – December Edition 2026
Explore • Celebrate • Connect. Built on NaijaWeb, so you can switch back to the normal community version after the season.

A free, static community app for Nigerian states. Plain HTML, CSS and JavaScript: no build step, no paid service.

## Structure
```
naijaweb/
├── index.html          Page shell, loads CSS and scripts
├── serve.py            Optional local test server (python serve.py)
├── README.md
├── css/
│   └── style.css       Dark green + white theme, mint #12E3A4, rounded cards
├── js/
│   ├── data.js         37 states, zones, slogans, About cards, timeline, quiz bank, sample peers
│   ├── store.js        Saved data (localStorage, try/catch) + on-screen state
│   ├── ui.js           Shared helpers: flag logo, images with emoji fallback, nav bar, state grid, leaderboard
│   ├── views.js        User screens: login, welcome, select state, community, chat info, chat list, chat + game, profile
│   ├── admin.js        Admin dashboard (demo numbers)
│   ├── profile.js      NEW: users create and edit their own profile (photo, username, gender, date of birth, state, bio, interests)
│   ├── landing.js      NEW: the landing page visitors see first (hero, countdown band, features, about)
│   ├── december.js     NEW: countdowns, events, state celebrations, daily quiz, gift exchange, giving, New Year goals
│   └── app.js          Actions: login, matching, 30-question quiz builder, chat, profile, start-up
└── assets/images/      Your pictures (optional, see below)
```

## Run it
- Quickest: double-click `index.html`.
- Or: `python serve.py`, then open http://localhost:8000

## Host it free
- **GitHub Pages:** push the folder to a repo, then Settings → Pages → deploy from the main branch.
- **Netlify:** drag the whole folder onto app.netlify.com/drop.
- **Cloudflare Pages:** create a project and choose direct upload.

## Your images
Every picture falls back to an emoji, so the app works with no images. To use yours, add files with these names to `assets/images/`:
`avatar-f.png`, `avatar-m.png`, `user.png`, `landmarks/1.jpg` to `landmarks/12.jpg` (the welcome-page map), and `states/<state-name>.png` for crests, for example `states/lagos.png`, `states/akwa-ibom.png`.

## What is demo
- No server: accounts and passwords stay in your browser (passwords are never stored).
- Peers, chat replies, leaderboard names and all admin numbers are sample data. Real peer chat needs a backend (for example Supabase's free tier).
- The admin code `NAIJA-ADMIN` is checked in the browser, so it is not secure.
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
