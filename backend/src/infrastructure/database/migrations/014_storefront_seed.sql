insert into categories (slug, name, description, sort_order, is_active)
values
  ('cham-soc-da', 'Cham soc da', 'Serum, kem duong, mat na va chong nang', 1, true),
  ('trang-diem', 'Trang diem', 'Son, nen, phan ma va san pham make up', 2, true),
  ('cham-soc-toc', 'Cham soc toc', 'Dau goi, dau xa va tinh dau duong toc', 3, true),
  ('co-the', 'Co the', 'Sua tam, lotion va cham soc co the', 4, true)
on conflict do nothing;

insert into products (
  sku,
  slug,
  name,
  short_description,
  category_id,
  price,
  stock_quantity,
  origin,
  status,
  attributes
)
values
  (
    'LD-SERUM-C15',
    'serum-duong-sang-c15',
    'Serum duong sang C15',
    'Serum vitamin C ho tro lam sang va deu mau da.',
    (select id from categories where slug = 'cham-soc-da' and deleted_at is null limit 1),
    329000,
    28,
    'Viet Nam',
    'active',
    '{"badge":"Ban chay"}'
  ),
  (
    'LD-SUNSCREEN-TONE',
    'kem-chong-nang-nang-tong',
    'Kem chong nang nang tong',
    'Kem chong nang mong nhe, phu hop dung hang ngay.',
    (select id from categories where slug = 'cham-soc-da' and deleted_at is null limit 1),
    259000,
    41,
    'Han Quoc',
    'active',
    '{"badge":"Moi ve"}'
  ),
  (
    'LD-LIP-VELVET',
    'son-kem-min-li-velvet',
    'Son kem min li velvet',
    'Chat son min, mau ro, de dung cho moi ngay.',
    (select id from categories where slug = 'trang-diem' and deleted_at is null limit 1),
    189000,
    64,
    'Viet Nam',
    'active',
    '{"badge":"Hot"}'
  ),
  (
    'LD-MASK-B5',
    'mat-na-phuc-hoi-b5',
    'Mat na phuc hoi B5',
    'Mat na cap am va lam diu da sau ngay dai.',
    (select id from categories where slug = 'cham-soc-da' and deleted_at is null limit 1),
    39000,
    120,
    'Viet Nam',
    'active',
    '{"badge":"Tiet kiem"}'
  ),
  (
    'LD-ARGAN-HAIR',
    'dau-duong-toc-argan',
    'Dau duong toc argan',
    'Tinh dau giup toc mem muot va bong khoe.',
    (select id from categories where slug = 'cham-soc-toc' and deleted_at is null limit 1),
    219000,
    22,
    'Morocco',
    'active',
    '{"badge":"Mem muot"}'
  ),
  (
    'LD-ROSE-BODY',
    'sua-tam-hoa-hong',
    'Sua tam hoa hong',
    'Sua tam mui hoa hong diu nhe, luu huong mem mai.',
    (select id from categories where slug = 'co-the' and deleted_at is null limit 1),
    149000,
    36,
    'Thai Lan',
    'active',
    '{"badge":"Thom lau"}'
  )
on conflict do nothing;
