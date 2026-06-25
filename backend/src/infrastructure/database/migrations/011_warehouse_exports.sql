create table if not exists warehouse_exports (
  id uuid primary key default gen_random_uuid(),
  order_id uuid null references orders(id),
  product_id uuid not null references products(id),
  quantity integer not null,
  export_reason varchar(160) not null,
  note text null,
  created_by uuid null references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_warehouse_exports_order_id on warehouse_exports (order_id);
create index if not exists ix_warehouse_exports_product_id on warehouse_exports (product_id);
create index if not exists ix_warehouse_exports_created_at on warehouse_exports (created_at);
create index if not exists ix_warehouse_exports_deleted_at on warehouse_exports (deleted_at);
