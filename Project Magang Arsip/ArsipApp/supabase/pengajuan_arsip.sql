-- SIPARSIP: pengajuan arsip Mahasiswa (jalankan di Supabase SQL Editor).
-- Diasumsikan tabel public.arsip memiliki kolom yang dipakai service ArsipApp:
-- id (text), judul, kategori, lokasi, nomor_dokumen, tanggal_dokumen,
-- tanggal_diterima, deskripsi, nomor_rak, tanggal_masuk, status_arsip,
-- kondisi_fisik, dan file_pdf.

create extension if not exists pgcrypto;

create table if not exists public.pengajuan_arsip (
  id uuid primary key default gen_random_uuid(),
  mahasiswa_id uuid not null references auth.users(id) on delete cascade,
  mahasiswa_nama text not null,
  mahasiswa_email text,
  judul text not null,
  kategori text not null,
  lokasi text not null,
  nomor_rak text not null,
  nomor_dokumen text,
  tanggal_dokumen date,
  deskripsi text,
  file_pdf text not null,
  status text not null default 'Menunggu Persetujuan'
    check (status in ('Menunggu Persetujuan', 'Disetujui', 'Ditolak')),
  catatan_admin text,
  arsip_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references auth.users(id),
  constraint pengajuan_arsip_arsip_id_unique unique (arsip_id)
);

create index if not exists pengajuan_arsip_mahasiswa_created_idx
  on public.pengajuan_arsip (mahasiswa_id, created_at desc);
create index if not exists pengajuan_arsip_status_created_idx
  on public.pengajuan_arsip (status, created_at desc);

alter table public.pengajuan_arsip enable row level security;

-- Mahasiswa hanya dapat membaca miliknya; Admin SIPARSIP dapat membaca semua.
drop policy if exists pengajuan_arsip_select_owner_or_admin on public.pengajuan_arsip;
create policy pengajuan_arsip_select_owner_or_admin
  on public.pengajuan_arsip for select to authenticated
  using (
    mahasiswa_id = auth.uid()
    or auth.uid() = 'd335ba73-880c-4700-8a5e-4a9db6a0b8ba'::uuid
  );

-- Tidak ada policy UPDATE/DELETE. Status/keputusan hanya dapat diubah lewat RPC.
drop policy if exists pengajuan_arsip_insert_student on public.pengajuan_arsip;
create policy pengajuan_arsip_insert_student
  on public.pengajuan_arsip for insert to authenticated
  with check (
    mahasiswa_id = auth.uid()
    and auth.uid() <> 'd335ba73-880c-4700-8a5e-4a9db6a0b8ba'::uuid
    and coalesce(auth.jwt() ->> 'email', '') ilike '%@arsip.unimus.ac.id'
    and status = 'Menunggu Persetujuan'
    and catatan_admin is null
    and arsip_id is null
    and decided_at is null
    and decided_by is null
  );

grant select, insert on public.pengajuan_arsip to authenticated;
revoke update, delete, truncate on public.pengajuan_arsip from anon, authenticated;

create or replace function public.putuskan_pengajuan_arsip(
  p_pengajuan_id uuid,
  p_keputusan text,
  p_catatan text default null
)
returns public.pengajuan_arsip
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pengajuan public.pengajuan_arsip%rowtype;
  v_arsip_id text;
begin
  if auth.uid() <> 'd335ba73-880c-4700-8a5e-4a9db6a0b8ba'::uuid then
    raise exception 'Hanya Admin yang dapat memproses pengajuan.' using errcode = '42501';
  end if;

  if p_keputusan not in ('Disetujui', 'Ditolak') then
    raise exception 'Keputusan tidak valid.' using errcode = '22023';
  end if;

  if p_keputusan = 'Ditolak' and nullif(btrim(p_catatan), '') is null then
    raise exception 'Alasan penolakan wajib diisi.' using errcode = '22023';
  end if;

  select * into v_pengajuan
    from public.pengajuan_arsip
    where id = p_pengajuan_id
    for update;

  if not found then
    raise exception 'Pengajuan tidak ditemukan.' using errcode = 'P0002';
  end if;
  if v_pengajuan.status <> 'Menunggu Persetujuan' then
    raise exception 'Pengajuan ini sudah diproses dan tidak dapat diproses ulang.' using errcode = '23514';
  end if;

  if p_keputusan = 'Disetujui' then
    v_arsip_id := 'ARS-MHS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));

    insert into public.arsip (
      id, judul, kategori, lokasi, nomor_dokumen, tanggal_dokumen,
      tanggal_diterima, deskripsi, nomor_rak, tanggal_masuk,
      status_arsip, kondisi_fisik, file_pdf
    ) values (
      v_arsip_id, v_pengajuan.judul, v_pengajuan.kategori, v_pengajuan.lokasi,
      v_pengajuan.nomor_dokumen, v_pengajuan.tanggal_dokumen,
      current_date, v_pengajuan.deskripsi, v_pengajuan.nomor_rak, current_date,
      'Aktif', 'Baik', v_pengajuan.file_pdf
    );
  end if;

  update public.pengajuan_arsip
    set status = p_keputusan,
        catatan_admin = nullif(btrim(p_catatan), ''),
        arsip_id = v_arsip_id,
        decided_at = now(),
        decided_by = auth.uid(),
        updated_at = now()
    where id = p_pengajuan_id
    returning * into v_pengajuan;

  return v_pengajuan;
end;
$$;

revoke all on function public.putuskan_pengajuan_arsip(uuid, text, text) from public, anon;
grant execute on function public.putuskan_pengajuan_arsip(uuid, text, text) to authenticated;

-- Reuse the existing private arsip-pdf bucket. This is a no-op if it exists.
insert into storage.buckets (id, name, public)
values ('arsip-pdf', 'arsip-pdf', false)
on conflict (id) do nothing;

-- Pengajuan files are stored under pengajuan/<auth.uid()>/<filename>.
drop policy if exists pengajuan_pdf_insert_owner on storage.objects;
create policy pengajuan_pdf_insert_owner
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'arsip-pdf'
    and (storage.foldername(name))[1] = 'pengajuan'
    and (storage.foldername(name))[2] = auth.uid()::text
    and auth.uid() <> 'd335ba73-880c-4700-8a5e-4a9db6a0b8ba'::uuid
    and coalesce(auth.jwt() ->> 'email', '') ilike '%@arsip.unimus.ac.id'
  );

drop policy if exists pengajuan_pdf_select_owner_or_admin on storage.objects;
create policy pengajuan_pdf_select_owner_or_admin
  on storage.objects for select to authenticated
  using (
    bucket_id = 'arsip-pdf'
    and (
      auth.uid() = 'd335ba73-880c-4700-8a5e-4a9db6a0b8ba'::uuid
      or (
        (storage.foldername(name))[1] = 'pengajuan'
        and (storage.foldername(name))[2] = auth.uid()::text
      )
    )
  );
