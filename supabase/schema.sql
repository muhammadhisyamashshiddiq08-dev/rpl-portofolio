-- Jalankan sekali melalui Supabase SQL Editor.
create table if not exists public.portfolio_content (
  id bigint primary key check (id = 1),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Daftar akun admin yang diizinkan. Isi user_id dari Authentication > Users.
create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;
alter table public.portfolio_admins enable row level security;

-- Hak akses SQL eksplisit; RLS tetap membatasi baris yang dapat diakses.
grant select on public.portfolio_content to anon, authenticated;
grant insert, update, delete on public.portfolio_content to authenticated;
grant select on public.portfolio_admins to authenticated;

drop policy if exists "Public can read portfolio" on public.portfolio_content;
create policy "Public can read portfolio" on public.portfolio_content
  for select to anon, authenticated using (true);

drop policy if exists "Only listed admins can manage portfolio" on public.portfolio_content;
create policy "Only listed admins can manage portfolio" on public.portfolio_content
  for all to authenticated
  using (exists (select 1 from public.portfolio_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.portfolio_admins a where a.user_id = auth.uid()));

-- Admin boleh memeriksa keanggotaan dirinya sendiri, tidak dapat mengubah daftar admin dari client.
drop policy if exists "Admins can read own admin record" on public.portfolio_admins;
create policy "Admins can read own admin record" on public.portfolio_admins
  for select to authenticated using (user_id = auth.uid());

insert into public.portfolio_content(id, content)
values (1, '{}'::jsonb) on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-assets', 'portfolio-assets', true, 10485760,
  array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','application/pdf'];

drop policy if exists "Public can view portfolio assets" on storage.objects;
create policy "Public can view portfolio assets" on storage.objects
  for select to anon, authenticated using (bucket_id = 'portfolio-assets');

drop policy if exists "Admins can upload portfolio assets" on storage.objects;
create policy "Admins can upload portfolio assets" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'portfolio-assets' and
    exists (select 1 from public.portfolio_admins a where a.user_id = auth.uid())
  );
drop policy if exists "Admins can update portfolio assets" on storage.objects;
create policy "Admins can update portfolio assets" on storage.objects
  for update to authenticated using (
    bucket_id = 'portfolio-assets' and
    exists (select 1 from public.portfolio_admins a where a.user_id = auth.uid())
  ) with check (
    bucket_id = 'portfolio-assets' and
    exists (select 1 from public.portfolio_admins a where a.user_id = auth.uid())
  );
drop policy if exists "Admins can delete portfolio assets" on storage.objects;
create policy "Admins can delete portfolio assets" on storage.objects
  for delete to authenticated using (
    bucket_id = 'portfolio-assets' and
    exists (select 1 from public.portfolio_admins a where a.user_id = auth.uid())
  );

-- Setelah membuat user di Authentication > Users, daftarkan UUID-nya:
-- insert into public.portfolio_admins(user_id) values ('UUID_USER_ADMIN');

-- Hak akses Storage; policies di atas membatasi operasi berdasarkan admin.
grant select, insert, update, delete on storage.objects to authenticated;
grant select on storage.objects to anon;
