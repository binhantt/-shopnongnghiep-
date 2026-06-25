-- ============================================================
-- PHÂN VÙNG (PARTITIONING) CHO BÁO CÁO DOANH THU
-- Phân vùng theo tháng bằng RANGE trên order_success_at
-- ============================================================

-- 1. Bảng fact doanh thu có partition theo tháng
create table if not exists revenue_fact (
  id uuid not null default gen_random_uuid(),
  order_id uuid not null,
  order_code varchar(80) not null,
  order_success_at timestamptz not null,
  total_amount numeric(14,2) not null default 0,
  product_id uuid not null,
  product_name varchar(255) not null,
  quantity integer not null,
  unit_price numeric(14,2) not null,
  total_price numeric(14,2) not null,
  created_at timestamptz not null default now()
) partition by range (order_success_at);

-- 2. Tạo partition cho từng tháng (2026)
-- Mỗi partition chứa dữ liệu 1 tháng
create table if not exists revenue_fact_2026_01
  partition of revenue_fact
  for values from ('2026-01-01') to ('2026-02-01');

create table if not exists revenue_fact_2026_02
  partition of revenue_fact
  for values from ('2026-02-01') to ('2026-03-01');

create table if not exists revenue_fact_2026_03
  partition of revenue_fact
  for values from ('2026-03-01') to ('2026-04-01');

create table if not exists revenue_fact_2026_04
  partition of revenue_fact
  for values from ('2026-04-01') to ('2026-05-01');

create table if not exists revenue_fact_2026_05
  partition of revenue_fact
  for values from ('2026-05-01') to ('2026-06-01');

create table if not exists revenue_fact_2026_06
  partition of revenue_fact
  for values from ('2026-06-01') to ('2026-07-01');

create table if not exists revenue_fact_2026_07
  partition of revenue_fact
  for values from ('2026-07-01') to ('2026-08-01');

create table if not exists revenue_fact_2026_08
  partition of revenue_fact
  for values from ('2026-08-01') to ('2026-09-01');

create table if not exists revenue_fact_2026_09
  partition of revenue_fact
  for values from ('2026-09-01') to ('2026-10-01');

create table if not exists revenue_fact_2026_10
  partition of revenue_fact
  for values from ('2026-10-01') to ('2026-11-01');

create table if not exists revenue_fact_2026_11
  partition of revenue_fact
  for values from ('2026-11-01') to ('2026-12-01');

create table if not exists revenue_fact_2026_12
  partition of revenue_fact
  for values from ('2026-12-01') to ('2027-01-01');

-- 3. Index trên từng partition (được tạo tự động khi tạo partition)
-- Nhưng cần index trên bảng cha để hỗ trợ partition pruning
create index if not exists ix_revenue_fact_order_success_at
  on revenue_fact (order_success_at);

create index if not exists ix_revenue_fact_product_id
  on revenue_fact (product_id);

-- 4. Function: sync dữ liệu từ orders + order_items vào revenue_fact
create or replace function fn_refresh_revenue_fact()
returns void
language plpgsql
as $$
begin
  -- Xoá dữ liệu cũ và insert lại từ orders thành công
  truncate table revenue_fact;

  insert into revenue_fact (order_id, order_code, order_success_at, total_amount,
                             product_id, product_name, quantity, unit_price, total_price)
  select
    o.id,
    o.order_code,
    o.order_success_at,
    o.total_amount,
    oi.product_id,
    oi.product_name,
    oi.quantity,
    oi.unit_price,
    oi.total_price
  from orders o
  join order_items oi on oi.order_id = o.id and oi.deleted_at is null
  where o.status = 'success' and o.deleted_at is null;

  -- Refresh materialized views
  refresh materialized view concurrently mv_revenue_monthly;
  refresh materialized view concurrently mv_revenue_by_product;
  refresh materialized view concurrently mv_revenue_summary;
end;
$$;

-- 5. Tự động tạo partition cho tháng mới (có thể gọi định kỳ)
create or replace function fn_create_next_month_partition()
returns void
language plpgsql
as $$
declare
  next_month date;
  part_name text;
  start_date text;
  end_date text;
begin
  next_month := date_trunc('month', now()) + interval '1 month';
  part_name := 'revenue_fact_' || to_char(next_month, 'YYYY_MM');
  start_date := to_char(next_month, 'YYYY-MM-DD');
  end_date := to_char(next_month + interval '1 month', 'YYYY-MM-DD');

  execute format(
    'create table if not exists %I partition of revenue_fact for values from (%L) to (%L)',
    part_name, start_date, end_date
  );
end;
$$;
