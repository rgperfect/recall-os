-- Run once in the Supabase SQL editor before using the To-do capture type.
alter table notes add column if not exists due_at timestamptz;
