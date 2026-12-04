# NaijaStackForge – December Edition 2026
<<<<<<< HEAD

Explore • Celebrate • Connect. A free, static community app for all 36 Nigerian
states + FCT: December events, quizzes, one-to-one chat, gift exchange, kindness
log and New Year goals. Plain HTML, CSS and JavaScript — no build step, no paid
service. Built on NaijaWeb, so the normal community version can return after the
season.

## Structure

```
NaijaStackForge/
├── index.html              Page shell + script load order
├── serve.py                Local test server (python serve.py → localhost:8000)
├── GO-LIVE.md              ⚠ Launch checklist: Pages, Supabase URLs, security
├── STATUS.md               9-step build plan status board
├── REPORT.md               Full changelog of the December 2026 rebuild
├── 05-leaderboard.sql      Real Top-5 leaderboard (run in Supabase SQL Editor)
├── sql/
│   ├── README.md           How to back up the database schema
│   └── export-schema.sql   Run in Supabase to export every table/policy/function
├── content/site.json       Landing hero settings
├── css/
│   ├── style.css           Base layout (legacy tokens)
│   └── design.css          Dark blue design system (body.ds — OFF on landing)
├── js/
│   ├── data.js             37 states, zones, slogans, quiz bank
│   ├── store.js            localStorage persistence + UI state (U)
│   ├── content.js          Admin-editable content (site.json)
│   ├── backend.js          Supabase client (anon key; RLS must stay ON)
│   ├── ui.js               Icons (ic()), nav, helpers, real leaderboard (board/lbLoad)
│   ├── views.js            Login-era screens + profile base + welcome
│   ├── admin.js            Admin dashboard (users, reports, audit log)
│   ├── december.js         Countdowns, REAL sourced events, games, quiz, gifts
│   ├── profile.js          Profile editor + photo (stays on device)
│   ├── landing.js          The landing page (light theme, unchanged)
│   ├── auth.js             Supabase auth: login, signup (+agree box), reset
│   ├── feed.js             Community feed: posts, likes, comments, reports
│   ├── chat.js             Real one-to-one chat: matches, friends, messages
│   ├── legal.js            Privacy Policy + Terms of Service screens
│   └── app.js              Actions, startup, routing glue
└── assets/                 Self-hosted fonts + images (all optional, emoji/SVG fallbacks)
```

## Run it

- Quickest: double-click `index.html` (some browsers restrict localStorage on file://).
- Better: `python serve.py` → http://localhost:8000

## Host it free

**GitHub Pages (recommended):** push this folder to a repo → Settings → Pages →
Deploy from a branch → `main` / root. Full launch checklist in **GO-LIVE.md**.

## What is real vs. device-only (honest list)

**Real (Supabase backend):** accounts + email confirmation, profiles, feed posts,
likes/comments, one-to-one chat (match requests, friend requests, blocks),
reports, admin moderation + audit log, leaderboard points (`top_five`/`sync_pts`),
gift-exchange *and* chat matching age/gender rules.

**Device-only (localStorage):** profile photo (never uploaded), points cache,
streak, kindness log, gift wishlist, New Year goals, locally-added events,
drafts. Clearing browser data loses these — that is by design for a free static site.

**Sample data (marked in-app):** gift-exchange giftees, some demo notes.

## Database files

Every SQL file you run in Supabase belongs in `sql/` and must be committed:
`01-foundation.sql`, `04-chat.sql` (reconstruct via `sql/export-schema.sql` if
lost), `05-leaderboard.sql`. See `sql/README.md`.

## Legal

`js/legal.js` holds the Privacy Policy and Terms. Contact email and operator
name were filled from the repo's public git history on 3 Dec 2026 — review and
replace if needed. **Not legal advice; get it reviewed before public launch.**
=======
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
>>>>>>> d17b07c6806f7466c239f468737e8ed82abf753a
