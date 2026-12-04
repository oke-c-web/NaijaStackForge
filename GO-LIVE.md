# 🚀 Going Live — NaijaStackForge (December Edition 2026)

Everything below is a checklist. Work top to bottom. Items marked ⚠ MUST be done
before you send anyone the link.

---

## 1. ⚠ Finish the legal pages (Step 7)

`js/legal.js` has three placeholders. Open the file and replace them:

| Placeholder | Replace with |
|---|---|
| `[CONTACT EMAIL]` | The email you will actually monitor (e.g. a Gmail you own) |
| `[OPERATOR NAME]` | Your name or organisation name |
| `[NIGERIA — to be confirmed]` | Your governing-law clause — ask a qualified person |

⚠ The Privacy Policy and Terms text is a solid draft, **not legal advice**.
Because the site serves 13–17 year olds and admins can read conversations,
have someone qualified review it before a public launch (NDPA 2023 compliance).

---

## 2. ⚠ Database backups (Step 8)

Your whole database structure lives only in your Supabase project right now.

1. Run `sql/export-schema.sql` in the Supabase SQL Editor (5 queries).
2. Copy ALL the output and give it to your developer so it can be reconstructed
   into `sql/01-foundation.sql` and `sql/04-chat.sql` and committed.
3. Move `05-leaderboard.sql` into the `sql/` folder too (or keep a copy there).
4. Commit the `sql/` folder to GitHub.

---

## 3. Publish with GitHub Pages (free)

Your repo already exists: `github.com/oke-c-web/NaijaStackForge`

1. Push all the latest files (see the zip contents list in the delivery message).
2. On GitHub open the repo → **Settings** → **Pages** (left sidebar).
3. Under **Build and deployment** → Source: choose **Deploy from a branch**.
4. Branch: **main**, folder: **/ (root)** → click **Save**.
5. Wait 1–2 minutes, refresh the page. Your site will be at:

   **https://oke-c-web.github.io/NaijaStackForge/**

Notes:
- GitHub Pages serves plain static files — no server needed. `serve.py` is only
  for local testing (`python serve.py` → http://localhost:8000).
- If the site shows an old version, hard-refresh (Ctrl+Shift+R) or wait a minute
  for the CDN cache.

---

## 4. ⚠ Point Supabase at the new URL

Your app builds auth links from `location.origin + location.pathname`
(`js/auth.js`), so email confirmation and password-reset links will point at
whatever URL the site is served from. Supabase must be told to trust it:

1. Supabase Dashboard → your project → **Authentication** → **URL Configuration**.
2. **Site URL**: `https://oke-c-web.github.io/NaijaStackForge/`
3. **Redirect URLs** → Add both:
   - `https://oke-c-web.github.io/NaijaStackForge/`
   - `http://localhost:8000/` (keep this one so local testing keeps working)
4. **Authentication** → **Providers** → Email: make sure
   "Confirm email" is ON (your signup flow depends on it — the verify screen
   tells users to check their inbox).
5. Optional but recommended: **Authentication** → **Rate Limits** — leave the
   defaults or tighten them; the app already shows friendly messages on 429s.

---

## 5. ⚠ Pre-launch security check (10 minutes)

Run each of these in the Supabase SQL Editor or Dashboard:

- [ ] **RLS is on for every table**: Dashboard → Table Editor → each table shows
      "RLS enabled". If any table lacks it: `alter table <name> enable row level security;`
- [ ] **`05-leaderboard.sql` was run** (the leaderboard calls `top_five()` and
      `sync_pts()`; if it was never run the leaderboard shows a friendly error,
      but run it anyway).
- [ ] **Functions are not public**: confirm with
      `select proname, prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public';`
      — `top_five` and `sync_pts` should have `prosecdef = true` (SECURITY DEFINER)
      and privileges revoked from `public`.
- [ ] **Anon key is in the code, service key is NOWHERE**: search your repo for
      `service_role` — there must be zero matches. The anon/publishable key in
      `js/backend.js` is safe to be public *only because RLS is on*.
- [ ] **First admin assigned**: your own account must have `role='admin'` in the
      `profiles` table (Dashboard → Table Editor → profiles → your row → role).
- [ ] **Audit log works**: as admin, open Admin Dashboard → do one action (e.g.
      hide a post) → check the log tab recorded it.

---

## 6. Launch-day smoke test (5 minutes, on the live URL)

On https://oke-c-web.github.io/NaijaStackForge/ on a phone AND a desktop:

- [ ] Landing page loads, no white flash, fonts look right
- [ ] Sign up a throwaway account → agree-checkbox blocks signup when unticked →
      Privacy Policy and Terms links open and "← Back" returns to signup
- [ ] Confirmation email arrives → link lands back on the site → log in works
- [ ] Forgot password → reset link → new password screen → log in with new password
- [ ] Home, States, a state page, Events (filter chips scroll), Games, Quiz
- [ ] Community → Feed → post → like → comment
- [ ] Chat → find a second test account → match/request → exchange messages
- [ ] Leaderboard shows real Top 5 (or the friendly error if SQL not yet run)
- [ ] Profile → edit photo → photo stays (device-only, as promised)
- [ ] Log out → guest mode → guest bar shows the eye icon and "browse only" text
- [ ] Narrow phone screen: nav works, nothing overflows sideways
- [ ] Wide desktop (>900px): content centred, nav bar on top

---

## 7. Later (not blocking)

- **Cloudflare Pages** — same static files, faster in Nigeria, free custom domain
  support. Just change the DNS/URL and repeat step 4 with the new URL.
- **Custom domain** (e.g. `naijastackforge.com`) — then update Supabase URLs again.
- **Real event data refresh** — `js/december.js` `EVENTS` entries carry `note`
  citations; re-check dates weekly through December and mark anything "TBC".
- **Photo uploads / push notifications** — need a backend plan and a privacy
  policy update first (photos currently never leave the device).

---

*Generated 3 December 2026 as part of the 9-step build plan. Keep this file in
the repo — future-you will thank you.*