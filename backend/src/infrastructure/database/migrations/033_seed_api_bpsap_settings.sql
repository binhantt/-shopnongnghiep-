insert into system_settings(key, value)
values ('api_key_enabled', to_jsonb(true))
on conflict (key) do nothing;

insert into system_settings(key, value)
values ('bp_sap_enabled', to_jsonb(false))
on conflict (key) do nothing;
