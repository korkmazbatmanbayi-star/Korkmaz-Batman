-- GÖLGE TİCARET — Supabase kurulumu (guvenli / tekrar calistirilabilir)
-- NOT: Ilk veri Supabase'e yuklendi. Bu dosya veri EKLEMEZ veya SILMEZ; sadece tablo, RLS ve depoyu hazirlar.
-- Yazma yetkisi: sadece asagidaki admin kullanici UID'si.
-- Admin kullanicisi degisirse bu UID'yi guncelleyin (Authentication -> Users -> UID).

create table if not exists public.site (
  id int primary key,
  veri jsonb not null,
  guncelleme timestamptz not null default now()
);

alter table public.site enable row level security;

drop policy if exists "site okuma" on public.site;
create policy "site okuma" on public.site
  for select using (true);

drop policy if exists "site yazma" on public.site;
create policy "site yazma" on public.site
  for all to authenticated
  using (auth.uid() = '5bde6baa-c7f7-450f-9ff4-91d9f20fec01'::uuid)
  with check (auth.uid() = '5bde6baa-c7f7-450f-9ff4-91d9f20fec01'::uuid);

grant usage on schema public to anon, authenticated;
grant select on public.site to anon, authenticated;
grant insert, update, delete on public.site to authenticated;

-- Fotograf deposu
insert into storage.buckets (id, name, public)
values ('gorseller', 'gorseller', true)
on conflict (id) do nothing;

drop policy if exists "gorseller okuma" on storage.objects;
create policy "gorseller okuma" on storage.objects
  for select using (bucket_id = 'gorseller');

drop policy if exists "gorseller yukleme" on storage.objects;
create policy "gorseller yukleme" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'gorseller' and auth.uid() = '5bde6baa-c7f7-450f-9ff4-91d9f20fec01'::uuid);

drop policy if exists "gorseller guncelleme" on storage.objects;
create policy "gorseller guncelleme" on storage.objects
  for update to authenticated
  using (bucket_id = 'gorseller' and auth.uid() = '5bde6baa-c7f7-450f-9ff4-91d9f20fec01'::uuid);

drop policy if exists "gorseller silme" on storage.objects;
create policy "gorseller silme" on storage.objects
  for delete to authenticated
  using (bucket_id = 'gorseller' and auth.uid() = '5bde6baa-c7f7-450f-9ff4-91d9f20fec01'::uuid);
