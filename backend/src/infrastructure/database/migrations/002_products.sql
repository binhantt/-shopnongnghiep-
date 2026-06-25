create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  sku varchar(80) not null,
  slug varchar(160) not null,
  name varchar(255) not null,
  short_description text null,
  price numeric(14, 2) not null default 0,
  stock_quantity integer not null default 0,
  origin varchar(160) null,
  status varchar(30) not null default 'draft',
  attributes jsonb not null default '{}'::jsonb,
  created_by uuid null references users(id),
  updated_by uuid null references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create unique index if not exists ux_products_sku_active
  on products (lower(sku)) where deleted_at is null;

create unique index if not exists ux_products_slug_active
  on products (lower(slug)) where deleted_at is null;

create index if not exists ix_products_search_name
  on products using gin (name gin_trgm_ops);

create index if not exists ix_products_search_sku
  on products using gin (sku gin_trgm_ops);

create index if not exists ix_products_status on products (status);
create index if not exists ix_products_updated_at on products (updated_at);
create index if not exists ix_products_deleted_at on products (deleted_at);
create index if not exists ix_products_attributes on products using gin (attributes);
