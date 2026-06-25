create table if not exists system_settings (
  key varchar(120) primary key,
  value jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now()
);

insert into system_settings(key, value)
values ('maintenance_mode', to_jsonb(false))
on conflict (key) do nothing;

insert into abac_policies (code, effect, action, resource, condition)
values ('admin_settings_all', 'allow', '*', 'settings', '{"role":"admin"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_settings_all'
where r.code = 'admin'
on conflict do nothing;
