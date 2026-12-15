-- Removes only the dedicated read/download permission; preserves all other grants.
begin;
do $$
declare n integer;
begin
 select count(*) into n from public.admin_access where position_title='administrator' and not is_owner;
 if n<>1 then raise exception 'exam_drafts_permission_rollback_expected_one_collaborator_row_found_%',n; end if;
 update public.admin_access set permissions=array_remove(permissions,'exam_drafts') where position_title='administrator' and not is_owner;
end $$;
alter table public.admin_access drop constraint if exists admin_access_permissions_check;
alter table public.admin_access add constraint admin_access_permissions_check check (
 permissions <@ array['students','edit_students','finance','activate_pro','cancel_pro','revoke_pro','courses','tasks','stats','notifications','appoint','edit_admins','revoke_admins','audit','results']::text[]
 and array_position(permissions,null::text) is null
);
commit;
