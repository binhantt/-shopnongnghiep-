create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid null references categories(id),
  slug varchar(160) not null,
  name varchar(255) not null,
  description text null,
  image_url text null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  attributes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create unique index if not exists ux_categories_slug_active
  on categories (lower(slug)) where deleted_at is null;

create index if not exists ix_categories_parent_id on categories (parent_id);
create index if not exists ix_categories_is_active on categories (is_active);
create index if not exists ix_categories_sort_order on categories (sort_order);
create index if not exists ix_categories_deleted_at on categories (deleted_at);
create index if not exists ix_categories_search_name
  on categories using gin (name gin_trgm_ops);
create index if not exists ix_categories_attributes
  on categories using gin (attributes);

alter table products add column if not exists category_id uuid null references categories(id);

create index if not exists ix_products_category_id on products (category_id);

insert into abac_policies (code, effect, action, resource, condition)
values
  ('admin_categories_all', 'allow', '*', 'categories', '{"role":"admin"}'),
  ('customer_categories_read', 'allow', 'read', 'categories', '{"role":"customer"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_categories_all'
where r.code = 'admin'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_categories_read'
where r.code = 'customer'
on conflict do nothing;
