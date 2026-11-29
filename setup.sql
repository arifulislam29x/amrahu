-- AMRAHU – Supabase setup. Supabase Dashboard → SQL Editor → New query → পুরোটা paste করে RUN করুন (একবার)।
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists public.settings (id int primary key default 1 check (id = 1), site_name text default 'AMRAHU', whatsapp text default '01867139586', phone text default '01867139586', email text default '', address text default '', facebook text default '', youtube text default '', about text default '');
create table if not exists public.categories (id bigint generated always as identity primary key, name text unique not null);
create table if not exists public.websites (id bigint generated always as identity primary key, name text not null, description text default '', category text default '', price int default 0, old_price int default 0, features text[] default '{}', thumb text default '', demo_url text default '', featured boolean default false, active boolean default true, views int default 0, created_at timestamptz default now());
create table if not exists public.orders (id bigint generated always as identity primary key, site_id bigint, site_name text, price int, demo_url text, name text not null, phone text not null, message text default '', status text default 'pending' check (status in ('pending','processing','completed','cancelled')), created_at timestamptz default now());
create table if not exists public.reviews (id bigint generated always as identity primary key, name text not null, text text not null, rating int default 5 check (rating between 1 and 5), visible boolean default true, created_at timestamptz default now());

create or replace function public.is_admin() returns boolean language sql security definer stable set search_path = public as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
create or replace function public.increment_views(site_id bigint) returns void language sql security definer set search_path = public as $$ update public.websites set views = views + 1 where id = site_id and active $$;
create or replace function public.change_admin_credentials(current_password text, new_username text, new_password text default '') returns void language plpgsql security definer set search_path = public, extensions, auth as $$
declare enc text; em text;
begin
  if not public.is_admin() then raise exception 'অনুমতি নেই'; end if;
  select encrypted_password into enc from auth.users where id = auth.uid();
  if enc is null or crypt(current_password, enc) <> enc then raise exception 'বর্তমান পাসওয়ার্ড ভুল'; end if;
  new_username := lower(trim(new_username));
  if new_username !~ '^[a-z0-9_.-]{3,40}$' then raise exception 'ইউজারনেম ৩-৪০ অক্ষর (a-z, 0-9, _ . -)'; end if;
  if coalesce(new_password,'') <> '' and length(new_password) < 6 then raise exception 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষর'; end if;
  em := new_username || '@amrahu.app';
  update auth.users set email = em, encrypted_password = case when coalesce(new_password,'') <> '' then crypt(new_password, gen_salt('bf')) else encrypted_password end, updated_at = now() where id = auth.uid();
  update auth.identities set identity_data = jsonb_set(identity_data, '{email}', to_jsonb(em)) where user_id = auth.uid();
end $$;
grant execute on function public.is_admin(), public.increment_views(bigint), public.change_admin_credentials(text, text, text) to anon, authenticated;

alter table public.admins enable row level security; alter table public.settings enable row level security; alter table public.categories enable row level security;
alter table public.websites enable row level security; alter table public.orders enable row level security; alter table public.reviews enable row level security;
drop policy if exists "pub read" on public.settings; create policy "pub read" on public.settings for select to anon, authenticated using (true);
drop policy if exists "pub read" on public.categories; create policy "pub read" on public.categories for select to anon, authenticated using (true);
drop policy if exists "pub read" on public.websites; create policy "pub read" on public.websites for select to anon, authenticated using (active);
drop policy if exists "pub read" on public.reviews; create policy "pub read" on public.reviews for select to anon, authenticated using (visible);
drop policy if exists "pub order" on public.orders; create policy "pub order" on public.orders for insert to anon, authenticated with check (char_length(name) between 1 and 80 and char_length(phone) between 1 and 30 and status = 'pending');
do $$ declare t text; begin foreach t in array array['settings','categories','websites','orders','reviews'] loop
  execute format('drop policy if exists "admin all" on public.%I', t);
  execute format('create policy "admin all" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
end loop; end $$;

-- Storage (থাম্বনেইল)
insert into storage.buckets (id, name, public) values ('sites', 'sites', true) on conflict (id) do update set public = true;
drop policy if exists "sites read" on storage.objects; create policy "sites read" on storage.objects for select using (bucket_id = 'sites');
drop policy if exists "sites admin write" on storage.objects; create policy "sites admin write" on storage.objects for all to authenticated using (bucket_id = 'sites' and public.is_admin()) with check (bucket_id = 'sites' and public.is_admin());

-- Admin user: username arifhu / password arifhu (লগইনের পর Settings থেকে বদলে নিন)
do $$ declare uid uuid := gen_random_uuid(); begin
  if not exists (select 1 from auth.users where email = 'arifhu@amrahu.app') then
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', 'arifhu@amrahu.app', extensions.crypt('arifhu', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', 'arifhu@amrahu.app', 'email_verified', true), 'email', now(), now(), now());
    insert into public.admins (user_id) values (uid);
  end if;
end $$;

-- Default data
insert into public.settings (id, about) values (1, 'AMRAHU একটি প্রফেশনাল ওয়েবসাইট ডেভেলপমেন্ট ও সেলিং প্ল্যাটফর্ম। আমরা নিজেরা ওয়েবসাইট ডিজাইন ও ডেভেলপ করি এবং লাইভ প্রিভিউসহ আপনার সামনে উপস্থাপন করি, যাতে আপনি দেখে-বুঝে পছন্দের ওয়েবসাইটটি সহজেই অর্ডার করতে পারেন।') on conflict (id) do nothing;
insert into public.categories (name) select unnest(array['E-commerce','Business','Portfolio','Educational','Hospital & Healthcare','Restaurant','Agency','News Portal','Personal','Custom']) on conflict (name) do nothing;

-- 5 demo websites (শুধু টেবিল খালি থাকলে)
insert into public.websites (name, description, category, price, old_price, features, thumb, demo_url, featured)
select * from (values
 ('ShopNest – Premium Full eCommerce Website','প্রোডাক্ট, কার্ট ও চেকআউটসহ আধুনিক অনলাইন শপ।','E-commerce',1850,2500,array['Product Catalog','Cart & Checkout','Mobile Responsive'],'/demo/thumb-shop.svg','/demo/?t=shop',true),
 ('Spice Garden – Restaurant Website','মেনু, অফার ও টেবিল রিজার্ভেশনসহ রেস্টুরেন্ট ওয়েবসাইট।','Restaurant',1450,1990,array['Online Menu','Table Booking','Gallery'],'/demo/thumb-food.svg','/demo/?t=food',true),
 ('CareWell – Hospital & Healthcare Website','ডাক্তার তালিকা, সার্ভিস ও অ্যাপয়েন্টমেন্টসহ হেলথকেয়ার ওয়েবসাইট।','Hospital & Healthcare',1950,2650,array['Doctor Profiles','Appointment Form','Services'],'/demo/thumb-clinic.svg','/demo/?t=clinic',false),
 ('Pixel Folio – Portfolio Website','ডিজাইনার ও ডেভেলপারদের জন্য স্টাইলিশ পোর্টফোলিও।','Portfolio',990,1490,array['Project Gallery','About & Skills','Contact Form'],'/demo/thumb-folio.svg','/demo/?t=folio',false),
 ('BizPro – Corporate Business Website','কোম্পানির সার্ভিস, টিম ও যোগাযোগসহ প্রফেশনাল বিজনেস ওয়েবসাইট।','Business',1250,1750,array['Services Section','Team & About','Contact Form'],'/demo/thumb-biz.svg','/demo/?t=biz',false)
) as v(a,b,c,d,e,f,g,h,i) where not exists (select 1 from public.websites);
