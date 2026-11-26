-- Manual verification snippets for Story 1.2 (run in Supabase SQL editor).
-- Replace UUIDs after creating two auth users (or use auth.uid() in two sessions).

-- ========== A) User B cannot read user A's assessment ==========
-- Setup (as service role / SQL editor):
--   insert into auth.users ... OR use Dashboard → Authentication to create user A and B.
-- Then as user A (set request.jwt.claim.sub):
/*
set local role authenticated;
set local request.jwt.claim.sub = '<USER_A_UUID>';

insert into public.homes (owner_id, country_code, city, lat_r, lng_r, grid_cell_id)
values ('<USER_A_UUID>', 'PE', 'Lima', -12.046, -77.043, '-1205:-7705')
returning id; -- note home_id

insert into public.assessments (home_id, status, level)
values ('<HOME_A_ID>', 'completed', 'yellow')
returning id; -- note assessment_id

-- Switch to user B:
set local request.jwt.claim.sub = '<USER_B_UUID>';

select * from public.assessments where id = '<ASSESSMENT_A_ID>';
-- Expected: 0 rows (RLS blocks cross-owner reads).
*/

-- ========== B) vulnerability_cells k ≥ 5 ==========
/*
-- Insert 4 completed assessments in the same city + grid cell → expect 0 rows:
select * from public.vulnerability_cells('Lima', null, null);
-- (with only 4 homes in that cell)

-- Insert a 5th completed assessment in the same cell → expect 1 row:
select * from public.vulnerability_cells('Lima', null, null);
-- Expected: one row with total_count >= 5, rounded center, no home ids.
*/
