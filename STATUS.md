# 📋 Full Plan — Status Board

Last updated: **3 December 2026**, end of the autonomous "do it all" round.

## The 9-step plan

| # | Step | Status | What is left |
|---|------|--------|--------------|
| 1 | Scrollbar CSS fix | ✅ DONE & delivered | — |
| 2 | Emoji → inline SVG icons (all screens) | ✅ DONE & delivered | — |
| 3 | Real Top-5 leaderboard from Supabase (your Option B) | ✅ CODE done & delivered | ⏳ **YOU:** run `05-leaderboard.sql` in Supabase SQL Editor (still unconfirmed) |
| 4 | Fake events → REAL sourced events (your Option B) | ✅ DONE & delivered (35 entries, each with a source note, compiled 3 Dec 2026) | ⏳ Re-check dates weekly through December; anything unconfirmed is marked TBC |
| 5 | Screen-by-screen polish | ✅ ALL BATCHES done — A (Home), B (States), C (Community/Feed/Chat), D (Games/Quiz), E (Profile/Admin/Login) | — |
| 6 | Responsive + desktop layouts | ✅ DONE & delivered (≥600px and ≥900px breakpoints) | Test on your phone + a wide screen |
| 7 | Privacy Policy + Terms + "I agree" checkbox | ✅ CODE done & delivered. Placeholders filled from your own public git history: email `aguval007@gmail.com`, operator `oke-c-web`, law = Nigeria | ⚠ **YOU:** review the text, swap in a real name if you prefer, and get a qualified person to review before public launch (13–17 y/o users + admin chat access) |
| 8 | SQL schema committed into repo | 🟡 HELPERS delivered (`sql/export-schema.sql` + `sql/README.md`); `05-leaderboard.sql` ready at root | ⏳ **YOU:** run the export queries in Supabase, give the output to your developer to reconstruct `01-foundation.sql` + `04-chat.sql`, then commit the `sql/` folder |
| 9 | Go live | ✅ GUIDE delivered (`GO-LIVE.md`) | ⏳ **YOU:** push files to GitHub → Settings → Pages → then update Supabase Site URL + Redirect URLs → run the security checklist |

## Plan-gap fixes — Round 2 (3 Dec 2026, after the 15-section audit)

Worked ONLY on items that were not done, not discussed as decisions, and safe
without your content. Delivered in `NaijaStackForge-plan-fixes.zip`:

| Item | Status |
|---|---|
| 03 Interests: added "Culture" + "Community" (16 total, limit 5 kept) | ✅ Round 2 |
| 03 Current state editable in profile + "Living in" on profile + once-prompt until set | ✅ Round 2 |
| 03 Personalised welcome (name, current state, interest-based picks) replaces generic slide | ✅ Round 2 |
| 06 "Unverified — added by a community member…" label on user events | ✅ Round 2 |
| 06 Event search box (title, state, note) | ✅ Round 2 |
| 06 December 2026 calendar grid — marked days, tap to filter, "Clear day" | ✅ Round 2 |
| 06 "Add to calendar" (.ics all-day download) on every event; user events marked STATUS:TENTATIVE | ✅ Round 2 |

Still NOT done (needs YOUR content/decisions or a backend I cannot touch):
hero photo credit/licence/alt · password-rule choice · admin-powers confirmation ·
conversation-review red flag (needs 04-chat.sql) · 04 Dashboard blocks · 37 state
JSON files + galleries + crests · ticket/organiser links · admin event verification ·
07 Food · 08 Fashion · 09 Travel · 10 Music/Christmas/Culture quizzes + badges ·
11 photo posts/replies/trending · 12 chat images + announcement room · 13 drives ·
14 cards/wishes/holidays.

## Delivery zips (all presented in chat, newest last)

1. `NaijaStackForge-dark-theme-update.zip` — dark theme everywhere except landing
2. `NaijaStackForge-step1-scrollbar-fix.zip`
3. `NaijaStackForge-step2-icons.zip`
4. `NaijaStackForge-step3-leaderboard.zip` — + `05-leaderboard.sql`
5. `NaijaStackForge-step4-events.zip` — real sourced events
6. `NaijaStackForge-step5A-home.zip` / `-step5B-states.zip`
8. **`NaijaStackForge-plan-fixes.zip`** — Round 2: the 7 plan-gap fixes above
   (profile.js, views.js, december.js, design.css + these docs)
7. **`NaijaStackForge-FINAL-steps5-9.zip`** — cumulative: everything since the
   step-4 zip, incl. Batches C/D/E, responsive, legal pages, sql helpers, GO-LIVE.md

## How to apply

Unzip over your project root (replace files) → `python serve.py` →
http://localhost:8000 → **Ctrl+Shift+R**. Nothing was committed or pushed to
GitHub — the repo still needs YOUR upload (GitHub web "Add files via upload"
works, or `git push` if you set up git locally).

## Verified in the sandbox (what I could test without a browser)

- All 16 `js/*.js` files pass `node --check` (syntax)
- `design.css` braces balanced (174+ rules)
- Emoji scan: zero emoji left in live UI chrome (kept only photo-failure
  fallbacks, welcome landmark illustrations, countdown message, dead legacy code)
- Server smoke test: index + all scripts return 200 on localhost:8000
- **Not tested:** actual rendering, clicks, Supabase round-trips — that needs
  your browser. Send screenshots of anything odd.

## Open questions I could NOT answer (needed your input, answered myself where safe)

| Question | What I did |
|---|---|
| Contact email for legal pages | Used `aguval007@gmail.com` — found in YOUR public commit history. Change in `js/legal.js` line 9 if wrong |
| Operator name | No real name anywhere in repo → used your handle `oke-c-web` (`js/legal.js` line 10) |
| Governing law | Defaulted to Federal Republic of Nigeria (site is 100% Nigeria-focused) — still needs a professional review |
| Did you run `05-leaderboard.sql`? | Unknown — leaderboard shows a friendly error until you do |