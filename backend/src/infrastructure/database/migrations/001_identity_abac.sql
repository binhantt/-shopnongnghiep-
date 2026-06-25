create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email varchar(255) not null,
  full_name varchar(255) not null,
  password_hash text null,
  provider varchar(30) not null default 'email',
  provider_user_id varchar(255) null,
  attributes jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  banned_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

alter table users add column if not exists banned_at timestamptz null;

create unique index if not exists ux_users_email_active
  on users (lower(email)) where deleted_at is null;

create unique index if not exists ux_users_provider_user_active
  on users (provider, provider_user_id) where provider_user_id is not null and deleted_at is null;

create index if not exists ix_users_deleted_at on users (deleted_at);
create index if not exists ix_users_search_email on users using gin (email gin_trgm_ops);
create index if not exists ix_users_search_full_name on users using gin (full_name gin_trgm_ops);
create index if not exists ix_users_attributes on users using gin (attributes);
create index if not exists ix_users_banned_at on users (banned_at);

create table if not exists refresh_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  token_hash varchar(160) not null unique,
  fingerprint_hash varchar(160) not null,
  expires_at timestamptz not null,
  revoked_at timestamptz null,
  banned_at timestamptz null,
  created_at timestamptz not null default now()
);

create index if not exists ix_refresh_tokens_user_id on refresh_tokens (user_id);
create index if not exists ix_refresh_tokens_fingerprint_hash on refresh_tokens (fingerprint_hash);
create index if not exists ix_refresh_tokens_expires_at on refresh_tokens (expires_at);
create index if not exists ix_refresh_tokens_banned_at on refresh_tokens (banned_at);

create table if not exists roles (
  id uuid primary key default gen_random_uuid(),
  code varchar(80) not null unique,
  name varchar(160) not null,
  attributes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create table if not exists user_roles (
  user_id uuid not null references users(id),
  role_id uuid not null references roles(id),
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create index if not exists ix_user_roles_role_id on user_roles (role_id);

create table if not exists abac_policies (
  id uuid primary key default gen_random_uuid(),
  code varchar(120) not null unique,
  effect varchar(10) not null check (effect in ('allow', 'deny')),
  action varchar(30) not null,
  resource varchar(80) not null,
  condition jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_abac_policy_lookup
  on abac_policies (resource, action, effect) where deleted_at is null;

create index if not exists ix_abac_policy_condition
  on abac_policies using gin (condition);

create table if not exists role_policies (
  role_id uuid not null references roles(id),
  policy_id uuid not null references abac_policies(id),
  created_at timestamptz not null default now(),
  primary key (role_id, policy_id)
);

create index if not exists ix_role_policies_policy_id on role_policies (policy_id);

insert into roles (code, name)
values ('admin', 'Quan tri vien'), ('customer', 'Khach hang')
on conflict (code) do nothing;

insert into abac_policies (code, effect, action, resource, condition)
values
  ('admin_users_all', 'allow', '*', 'users', '{"role":"admin"}'),
  ('customer_users_read', 'allow', 'read', 'users', '{"role":"customer"}'),
  ('admin_products_all', 'allow', '*', 'products', '{"role":"admin"}'),
  ('customer_products_read', 'allow', 'read', 'products', '{"role":"customer"}'),
  ('admin_orders_all', 'allow', '*', 'orders', '{"role":"admin"}'),
  ('customer_orders_create', 'allow', 'create', 'orders', '{"role":"customer"}'),
  ('admin_user_profile_all', 'allow', '*', 'user_profile', '{"role":"admin"}'),
  ('customer_user_profile_update', 'allow', 'update', 'user_profile', '{"role":"customer"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r cross join abac_policies p
where r.code = 'admin' and p.code = 'admin_users_all'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_products_all'
where r.code = 'admin'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_products_read'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_orders_all'
where r.code = 'admin'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_orders_create'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_user_profile_all'
where r.code = 'admin'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_user_profile_update'
where r.code = 'customer'
on conflict do nothing;
