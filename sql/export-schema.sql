/* ===== export-schema.sql — run each query in the Supabase SQL Editor =====
   Copy ALL the output and give it to your developer. It describes every table,
   column, policy, function, constraint and index so the full database schema can
   be saved as .sql files in this repository (item 8 of the build plan). */

-- 1. Columns of every table
select table_name, column_name, data_type, is_nullable, column_default
from information_schema.columns where table_schema='public'
order by table_name, ordinal_position;

-- 2. Row Level Security policies
select tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies where schemaname='public' order by tablename, policyname;

-- 3. Functions (full definitions)
select p.proname, pg_get_functiondef(p.oid) as definition
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' order by p.proname;

-- 4. Constraints
select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid) as definition
from pg_constraint where connamespace='public'::regnamespace order by 1,2;

-- 5. Indexes
select tablename, indexname, indexdef from pg_indexes
where schemaname='public' order by tablename, indexname;
