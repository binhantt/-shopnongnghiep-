insert into abac_policies (code, effect, action, resource, condition)
values
  ('admin_pay_all', 'allow', '*', 'pay', '{"role":"admin"}'),
  ('customer_pay_read', 'allow', 'read', 'pay', '{"role":"customer"}'),
  ('customer_pay_update', 'allow', 'update', 'pay', '{"role":"customer"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_pay_all'
where r.code = 'admin'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_pay_read'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_pay_update'
where r.code = 'customer'
on conflict do nothing;
