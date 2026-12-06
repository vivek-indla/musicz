-- Run once in the Supabase SQL editor (adds check-in ratings and lets users update their own rows)
alter table mood_history add column if not exists feel_before int;
alter table mood_history add column if not exists feel_after int;
alter table mood_history add column if not exists songs_total int;
alter table mood_history add column if not exists language text;
create policy "Users can update own mood history" on mood_history for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
