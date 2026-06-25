create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id),
  image_url text not null,
  alt_text varchar(255) null,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_product_images_product_id on product_images (product_id);
create index if not exists ix_product_images_sort_order on product_images (product_id, sort_order);
create index if not exists ix_product_images_primary on product_images (product_id, is_primary);
create index if not exists ix_product_images_deleted_at on product_images (deleted_at);
