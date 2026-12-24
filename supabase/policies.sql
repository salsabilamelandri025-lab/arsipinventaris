-- ==========================================================
-- ROW LEVEL SECURITY (RLS) & STORAGE POLICIES
-- Admin UID: 9d709de1-7b94-489d-9e4a-c91a985c36a9
-- Sesuaikan UUID Admin jika akun Admin berubah.
-- ==========================================================

alter table public.arsip enable row level security;
alter table public.kategori_master enable row level security;
alter table public.lokasi_rak enable row level security;

-- Helper fungsi cek Admin
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select auth.uid() = '9d709de1-7b94-489d-9e4a-c91a985c36a9'::uuid;
$$;

-- POLICIES: public.arsip
-- Admin, Mahasiswa, dan Dosen yang sudah login boleh membaca arsip
drop policy if exists "arsip_select_authenticated" on public.arsip;
create policy "arsip_select_authenticated"
on public.arsip
for select
to authenticated
using (true);

-- Hanya Admin yang boleh menambah, mengubah, dan menghapus arsip
drop policy if exists "arsip_insert_admin" on public.arsip;
create policy "arsip_insert_admin"
on public.arsip
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "arsip_update_admin" on public.arsip;
create policy "arsip_update_admin"
on public.arsip
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "arsip_delete_admin" on public.arsip;
create policy "arsip_delete_admin"
on public.arsip
for delete
to authenticated
using (public.is_admin());

-- POLICIES: public.kategori_master
drop policy if exists "kategori_select_authenticated" on public.kategori_master;
create policy "kategori_select_authenticated"
on public.kategori_master
for select
to authenticated
using (true);

drop policy if exists "kategori_manage_admin" on public.kategori_master;
create policy "kategori_manage_admin"
on public.kategori_master
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- POLICIES: public.lokasi_rak
drop policy if exists "lokasi_select_authenticated" on public.lokasi_rak;
create policy "lokasi_select_authenticated"
on public.lokasi_rak
for select
to authenticated
using (true);

drop policy if exists "lokasi_manage_admin" on public.lokasi_rak;
create policy "lokasi_manage_admin"
on public.lokasi_rak
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- STORAGE BUCKET: arsip-pdf (private, akses via signed URL)
insert into storage.buckets (id, name, public)
values ('arsip-pdf', 'arsip-pdf', false)
on conflict (id) do nothing;

drop policy if exists "pdf_select_authenticated" on storage.objects;
create policy "pdf_select_authenticated"
on storage.objects
for select
to authenticated
using (bucket_id = 'arsip-pdf');

drop policy if exists "pdf_insert_admin" on storage.objects;
create policy "pdf_insert_admin"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'arsip-pdf' and public.is_admin());

drop policy if exists "pdf_update_admin" on storage.objects;
create policy "pdf_update_admin"
on storage.objects
for update
to authenticated
using (bucket_id = 'arsip-pdf' and public.is_admin())
with check (bucket_id = 'arsip-pdf' and public.is_admin());

drop policy if exists "pdf_delete_admin" on storage.objects;
create policy "pdf_delete_admin"
on storage.objects
for delete
to authenticated
using (bucket_id = 'arsip-pdf' and public.is_admin());
