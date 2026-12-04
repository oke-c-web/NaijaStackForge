# NaijaStackForge – December Edition 2026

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