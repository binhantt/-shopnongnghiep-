create table if not exists product_details (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id),
  description text null,
  usage_guide text null,
  warranty_policy text null,
  specification jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create unique index if not exists ux_product_details_product_active
  on product_details (product_id) where deleted_at is null;

create index if not exists ix_product_details_product_id on product_details (product_id);
create index if not exists ix_product_details_deleted_at on product_details (deleted_at);
create index if not exists ix_product_details_specification on product_details using gin (specification);
