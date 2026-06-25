-- ============================================================
-- BÁO CÁO DOANH THU
-- ============================================================

-- 1. Doanh thu theo tháng (chỉ đơn thành công)
create materialized view if not exists mv_revenue_monthly as
select
  date_trunc('month', o.order_success_at) as month,
  count(distinct o.id) as total_orders,
  coalesce(sum(o.total_amount), 0) as total_revenue
from orders o
where o.status = 'success' and o.deleted_at is null
group by date_trunc('month', o.order_success_at)
order by month desc;

create unique index if not exists ux_mv_revenue_monthly
  on mv_revenue_monthly (month);

-- 2. Doanh thu theo sản phẩm (top sản phẩm bán chạy)
create materialized view if not exists mv_revenue_by_product as
select
  oi.product_id,
  oi.product_name,
  count(distinct oi.order_id) as total_orders,
  sum(oi.quantity) as total_quantity_sold,
  coalesce(sum(oi.total_price), 0) as total_revenue,
  p.price as current_price,
  p.stock_quantity as current_stock
from order_items oi
join orders o on o.id = oi.order_id and o.status = 'success' and o.deleted_at is null
left join products p on p.id = oi.product_id and p.deleted_at is null
where oi.deleted_at is null
group by oi.product_id, oi.product_name, p.price, p.stock_quantity
order by total_revenue desc;

create unique index if not exists ux_mv_revenue_by_product
  on mv_revenue_by_product (product_id);

-- 3. Tổng quan doanh thu
create materialized view if not exists mv_revenue_summary as
select
  coalesce(sum(o.total_amount), 0) as total_revenue_all,
  count(distinct o.id) as total_orders_all,
  coalesce(sum(oi.quantity), 0) as total_items_sold,
  count(distinct oi.product_id) as total_products_sold
from orders o
join order_items oi on oi.order_id = o.id and oi.deleted_at is null
where o.status = 'success' and o.deleted_at is null;

-- ABAC policies
insert into abac_policies (code, effect, action, resource, condition)
values
  ('admin_reports_read', 'allow', 'read', 'reports', '{"role":"admin"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_reports_read'
where r.code = 'admin'
on conflict do nothing;
