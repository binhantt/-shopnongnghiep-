create table if not exists user_activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null references users(id),
  action varchar(30) not null,
  method varchar(12) not null,
  path text not null,
  resource varchar(120) null,
  resource_id varchar(160) null,
  status_code integer null,
  query jsonb not null default '{}'::jsonb,
  request_body jsonb not null default '{}'::jsonb,
  ip varchar(120) null,
  user_agent text null,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_user_activity_logs_user_id on user_activity_logs(user_id);
create index if not exists ix_user_activity_logs_action on user_activity_logs(action);
create index if not exists ix_user_activity_logs_resource on user_activity_logs(resource);
create index if not exists ix_user_activity_logs_created_at on user_activity_logs(created_at desc);
create index if not exists ix_user_activity_logs_deleted_at on user_activity_logs(deleted_at);

insert into abac_policies (code, effect, action, resource, condition)
values ('admin_activity_logs_all', 'allow', '*', 'activity_logs', '{"role":"admin"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_activity_logs_all'
where r.code = 'admin'
on conflict do nothing;
