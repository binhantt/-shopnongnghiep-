update categories
set image_url = case slug
  when 'cham-soc-da' then 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80'
  when 'trang-diem' then 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80'
  when 'cham-soc-toc' then 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=900&q=80'
  when 'co-the' then 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=80'
  else image_url
end,
attributes = attributes || case slug
  when 'cham-soc-da' then '{"tone":"routine da"}'::jsonb
  when 'trang-diem' then '{"tone":"makeup"}'::jsonb
  when 'cham-soc-toc' then '{"tone":"toc mem"}'::jsonb
  when 'co-the' then '{"tone":"body care"}'::jsonb
  else '{}'::jsonb
end,
updated_at = now()
where slug in ('cham-soc-da', 'trang-diem', 'cham-soc-toc', 'co-the')
  and deleted_at is null;
