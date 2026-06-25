create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null references users(id),
  type varchar(120) not null,
  title varchar(220) not null,
  message text not null,
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz null,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_created
  on notifications(user_id, created_at desc);

create index if not exists idx_notifications_public_created
  on notifications(created_at desc)
  where user_id is null;

insert into abac_policies (code, effect, action, resource, condition)
values
  ('admin_notifications_all', 'allow', '*', 'notifications', '{"role":"admin"}'),
  ('customer_notifications_read', 'allow', 'read', 'notifications', '{"role":"customer"}'),
  ('customer_notifications_update', 'allow', 'update', 'notifications', '{"role":"customer"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_notifications_all'
where r.code = 'admin'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_notifications_read'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_notifications_update'
where r.code = 'customer'
on conflict do nothing;
