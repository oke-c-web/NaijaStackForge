# Database schema backups and migrations

Your Supabase database structure currently lives in the project. Keep every SQL file you run in this `sql/` folder:

- `01-foundation.sql` — tables, profiles, auth setup (from an earlier build session; not recovered in this repo)
- `04-chat.sql` — conversations, messages, friendships, blocks, reports, audit log (not recovered in this repo)
- `05-leaderboard.sql` — leaderboard SQL (also at the project root)
- `06-community-media.sql` — private community image-post migration (already run in Supabase on 5 Dec 2026)
- `07-people-discovery.sql` — **new and not yet run** migration for People You May Know and signup welcome posts; review before running

`export-schema.sql` contains read-only queries for backing up the live schema. Keep every SQL file you execute here. Never place a Supabase secret/service-role key in the site or repository.
