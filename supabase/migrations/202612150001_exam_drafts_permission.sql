-- Adds a narrowly scoped read/download permission for the existing administrator collaborator.
-- This permission does not grant catalog editing, importing, publication, results, or student access.
begin;
alter table public.admin_access drop constraint if exists admin_access_permissions_check;
alter table public.admin_access add constraint admin_access_permissions_check check (
 permissions <@ array['students','edit_students','finance','activate_pro','cancel_pro','revoke_pro','courses','tasks','stats','notifications','appoint','edit_admins','revoke_admins','audit','results','exam_drafts']::text[]
 and array_position(permissions,null::text) is null
);
do $$
declare n integer;
begin
 select count(*) into n from public.admin_access where position_title='administrator' and not is_owner;
 if n<>1 then raise exception 'exam_drafts_permission_preflight_expected_one_collaborator_row_found_%',n; end if;
 update public.admin_access
 set permissions=array_append(permissions,'exam_drafts')
 where position_title='administrator' and not is_owner and not ('exam_drafts'=any(permissions));
end $$;
commit;
