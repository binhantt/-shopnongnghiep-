create table if not exists storefront_heroes (
  id uuid primary key default gen_random_uuid(),
  eyebrow varchar(180) not null,
  title text not null,
  description text not null,
  image_url text null,
  actions jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_storefront_heroes_active
  on storefront_heroes (is_active, updated_at desc) where deleted_at is null;

insert into abac_policies (code, effect, action, resource, condition)
values
  ('admin_storefront_all', 'allow', '*', 'storefront', '{"role":"admin"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_storefront_all'
where r.code = 'admin'
on conflict do nothing;

insert into storefront_heroes (eyebrow, title, description, image_url, actions, is_active)
select
  'Sale routine lam dep moi ngay',
  'Chon my pham de hon, dep hon, dung voi lan da cua ban.',
  'Mua serum, son, kem chong nang va san pham cham soc ca nhan theo tung danh muc ro rang, gia tot va de them vao gio.',
  null,
  '[{"label":"Mua ngay","href":"#products","variant":"primary"},{"label":"Xem danh muc","href":"#categories","variant":"secondary"}]'::jsonb,
  true
where not exists (
  select 1 from storefront_heroes where deleted_at is null
);
