insert into abac_policies (code, effect, action, resource, condition)
values
  ('customer_user_profile_read', 'allow', 'read', 'user_profile', '{"role":"customer"}'),
  ('customer_orders_read', 'allow', 'read', 'orders', '{"role":"customer"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_user_profile_read'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_orders_read'
where r.code = 'customer'
on conflict do nothing;
