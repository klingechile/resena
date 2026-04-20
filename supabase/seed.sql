-- Ejecutar después de schema.sql
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at)
values (
  '11111111-1111-1111-1111-111111111111',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'demo@resena.app',
  crypt('demo1234', gen_salt('bf')),
  now(),
  '{"full_name":"Demo Admin","role":"admin_local"}',
  now(),
  now()
) on conflict (id) do nothing;

insert into public.businesses (id, owner_id, name, slug, rut, address, phone, billing_email, legal_name, business_line, categories, schedule_json, qr_token, status)
values (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'Café Demo',
  'cafe-demo',
  '12.345.678-9',
  'Av. Central 123',
  '+56 9 1111 2222',
  'facturacion@cafedemo.cl',
  'Café Demo SpA',
  'Cafetería',
  array['cafeteria','desayuno'],
  '{"lun-vie":"08:00-19:00","sab":"09:00-14:00"}'::jsonb,
  'demo-cafe-qr-token',
  'active'
) on conflict (id) do nothing;

update public.profiles set business_id = '22222222-2222-2222-2222-222222222222' where id = '11111111-1111-1111-1111-111111111111';

insert into public.menu_categories (id, business_id, name, sort_order, is_active)
values
('33333333-3333-3333-3333-333333333331','22222222-2222-2222-2222-222222222222','Cafés',1,true),
('33333333-3333-3333-3333-333333333332','22222222-2222-2222-2222-222222222222','Sandwiches',2,true)
on conflict (id) do nothing;

insert into public.dishes (id, business_id, category_id, name, description, price, tags, is_featured, is_active)
values
('44444444-4444-4444-4444-444444444441','22222222-2222-2222-2222-222222222222','33333333-3333-3333-3333-333333333331','Latte','Café con leche cremosa',3200,array['caliente'],true,true),
('44444444-4444-4444-4444-444444444442','22222222-2222-2222-2222-222222222222','33333333-3333-3333-3333-333333333332','Sándwich Ave-Palta','Pan masa madre, pollo y palta',5900,array['sandwich'],false,true)
on conflict (id) do nothing;
