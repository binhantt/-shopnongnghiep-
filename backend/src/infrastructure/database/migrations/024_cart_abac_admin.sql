insert into abac_policies (code, effect, action, resource, condition)
values
  ('admin_cart_all', 'allow', '*', 'cart', '{"role":"admin"}'),
  ('customer_cart_read', 'allow', 'read', 'cart', '{"role":"customer"}'),
  ('customer_cart_update', 'allow', 'update', 'cart', '{"role":"customer"}')
on conflict (code) do update set
  effect = excluded.effect,
  action = excluded.action,
  resource = excluded.resource,
  condition = excluded.condition;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_cart_all'
where r.code = 'admin'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_cart_read'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_cart_update'
where r.code = 'customer'
on conflict do nothing;
