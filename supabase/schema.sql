-- Extensions
create extension if not exists "pgcrypto";

create type public.user_role as enum ('super_admin', 'admin_local', 'staff');
create type public.business_status as enum ('active', 'inactive');
create type public.order_status as enum ('nuevo', 'aceptado', 'en_preparacion', 'listo', 'entregado', 'cancelado');
create type public.order_type as enum ('mesa', 'retiro');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  role public.user_role not null default 'admin_local',
  business_id uuid,
  created_at timestamptz not null default now()
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  slug text not null unique,
  rut text not null,
  address text not null,
  phone text not null,
  billing_email text not null,
  legal_name text not null,
  business_line text not null,
  categories text[] not null default '{}',
  schedule_json jsonb not null default '{}'::jsonb,
  logo_url text,
  qr_token text not null unique,
  status public.business_status not null default 'active',
  created_at timestamptz not null default now()
);

alter table public.profiles add constraint profiles_business_id_fkey foreign key (business_id) references public.businesses(id) on delete set null;

create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.dishes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  category_id uuid not null references public.menu_categories(id) on delete cascade,
  name text not null,
  description text,
  price numeric(10,2) not null,
  image_url text,
  tags text[] not null default '{}',
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.dish_options (
  id uuid primary key default gen_random_uuid(),
  dish_id uuid not null references public.dishes(id) on delete cascade,
  name text not null,
  type text not null default 'single',
  options_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  order_number bigint,
  customer_name text,
  order_type public.order_type not null default 'mesa',
  table_number text,
  notes text,
  items_json jsonb not null,
  subtotal numeric(10,2) not null,
  total numeric(10,2) not null,
  status public.order_status not null default 'nuevo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(business_id, order_number)
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  old_status public.order_status,
  new_status public.order_status not null,
  changed_by uuid references public.profiles(id) on delete set null,
  changed_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  order_id uuid references public.orders(id) on delete cascade,
  type text not null default 'new_order',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_business_owner on public.businesses(owner_id);
create index idx_category_business on public.menu_categories(business_id, is_active);
create index idx_dishes_business on public.dishes(business_id, is_active);
create index idx_orders_business_status on public.orders(business_id, status, created_at desc);
create index idx_notifications_business on public.notifications(business_id, read);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email, coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'admin_local'));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.set_order_number()
returns trigger language plpgsql as $$
declare
  next_num bigint;
begin
  select coalesce(max(order_number), 0) + 1 into next_num from public.orders where business_id = new.business_id;
  new.order_number := next_num;
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_set_order_number
before insert on public.orders
for each row execute function public.set_order_number();

create or replace function public.touch_order_update()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_touch_order
before update on public.orders
for each row execute function public.touch_order_update();

create or replace function public.create_notification_on_order()
returns trigger language plpgsql as $$
begin
  insert into public.notifications (business_id, order_id, type) values (new.business_id, new.id, 'new_order');
  insert into public.order_status_history (order_id, old_status, new_status) values (new.id, null, new.status);
  return new;
end;
$$;

create trigger trg_order_notification
after insert on public.orders
for each row execute function public.create_notification_on_order();

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.menu_categories enable row level security;
alter table public.dishes enable row level security;
alter table public.dish_options enable row level security;
alter table public.orders enable row level security;
alter table public.order_status_history enable row level security;
alter table public.notifications enable row level security;

create or replace function public.current_profile_role() returns public.user_role language sql stable as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.current_profile_business() returns uuid language sql stable as $$
  select business_id from public.profiles where id = auth.uid()
$$;

create policy "profiles self view" on public.profiles
for select using (id = auth.uid() or public.current_profile_role() = 'super_admin');
create policy "profiles self update" on public.profiles
for update using (id = auth.uid() or public.current_profile_role() = 'super_admin');

create policy "business by membership" on public.businesses
for all using (
  public.current_profile_role() = 'super_admin'
  or id = public.current_profile_business()
  or owner_id = auth.uid()
) with check (
  public.current_profile_role() = 'super_admin'
  or owner_id = auth.uid()
);

create policy "menu categories by business" on public.menu_categories
for all using (
  business_id = public.current_profile_business() or public.current_profile_role() = 'super_admin'
);

create policy "public read menu categories" on public.menu_categories
for select to anon using (
  is_active and exists(select 1 from public.businesses b where b.id = business_id and b.status = 'active')
);

create policy "dishes by business" on public.dishes
for all using (
  business_id = public.current_profile_business() or public.current_profile_role() = 'super_admin'
);

create policy "public read dishes" on public.dishes
for select to anon using (
  is_active and exists(select 1 from public.businesses b where b.id = business_id and b.status = 'active')
);

create policy "dish_options by business" on public.dish_options
for all using (
  exists(select 1 from public.dishes d where d.id = dish_id and (d.business_id = public.current_profile_business() or public.current_profile_role() = 'super_admin'))
);

create policy "orders by business members" on public.orders
for select using (
  business_id = public.current_profile_business() or public.current_profile_role() = 'super_admin'
);

create policy "orders insert anon" on public.orders
for insert to anon with check (
  exists(select 1 from public.businesses b where b.id = business_id and b.status = 'active')
);

create policy "orders update members" on public.orders
for update using (
  business_id = public.current_profile_business() or public.current_profile_role() = 'super_admin'
);

create policy "history by business" on public.order_status_history
for select using (
  exists(select 1 from public.orders o where o.id = order_id and (o.business_id = public.current_profile_business() or public.current_profile_role() = 'super_admin'))
);

create policy "history insert members" on public.order_status_history
for insert with check (
  exists(select 1 from public.orders o where o.id = order_id and (o.business_id = public.current_profile_business() or public.current_profile_role() = 'super_admin'))
);

create policy "notifications by business" on public.notifications
for all using (
  business_id = public.current_profile_business() or public.current_profile_role() = 'super_admin'
);
