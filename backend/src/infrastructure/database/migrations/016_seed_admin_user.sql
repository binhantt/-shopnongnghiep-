insert into users (email, full_name, password_hash, provider, is_active)
values (
  'admin@lamdepdung.local',
  'Lam Dep Dung Admin',
  'adminseed20260604:59cffdbd00bfae32cbbea1387257c6dea3d3e8969fdec8c777d1f9826ecd011c6bce4ceb76377ae01292c38fc161579736d59207b306db5cbcc73c1204875e9f',
  'email',
  true
)
on conflict do nothing;

insert into user_roles (user_id, role_id)
select u.id, r.id
from users u
join roles r on r.code = 'admin'
where lower(u.email) = lower('admin@lamdepdung.local')
on conflict do nothing;
