-- User B cannot read or list user A's storage objects (path prefix = auth.uid()).
-- Run in SQL editor after two authenticated users exist.

-- As user B:
-- set local role authenticated;
-- set local request.jwt.claim.sub = '<USER_B_UUID>';
-- select * from storage.objects where bucket_id = 'photos'
--   and name like '<USER_A_UUID>/%';
-- → 0 rows (photos_select_own)

-- Deleting a crack_findings row cascades to crack_photos.
-- Application also removes storage objects in DELETE /api/photos.
