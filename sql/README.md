# Database schema backups (item 8)

Your Supabase database structure currently lives in only ONE place: your Supabase project.
If the project breaks, you cannot rebuild it. Fix:

1. Keep every SQL file you run in this `sql/` folder:
   - `01-foundation.sql` — tables, profiles, auth setup (from an earlier build session)
   - `04-chat.sql` — conversations, messages, friendships, blocks, reports, audit log
   - `05-leaderboard.sql` — already here (copy from the project root if you like)
2. If you have lost 01/04: run `export-schema.sql` in the Supabase SQL Editor,
   copy ALL output, and give it to your developer to reconstruct the files.
3. Commit this folder to GitHub so the schema is versioned with your code.
