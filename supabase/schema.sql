-- ==========================================================
-- SKEMA DATABASE PENGARSIPAN INVENTARIS (ARSIP UNIMUS)
-- Jalankan di Supabase SQL Editor
-- ==========================================================

-- 1. Tabel utama arsip inventaris (sesuai struktur aplikasi saat ini)
create table if not exists public.arsip (
  id text primary key,
  judul text not null,
  kategori text not null,
  lokasi text not null,
  nomor_dokumen text,
  tanggal_dokumen date,
  tanggal_diterima date,
  deskripsi text,
  nomor_rak text,
  tanggal_masuk date,
  status_arsip text not null default 'Aktif'
    check (status_arsip in ('Aktif', 'Tidak Aktif')),
  kondisi_fisik text not null default 'Baik'
    check (kondisi_fisik in ('Baik', 'Rusak Ringan', 'Rusak Berat')),
  file_pdf text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Pastikan kolom tambahan tersedia jika tabel arsip lama sudah ada
alter table public.arsip add column if not exists nomor_dokumen text;
alter table public.arsip add column if not exists tanggal_dokumen date;
alter table public.arsip add column if not exists tanggal_diterima date;
alter table public.arsip add column if not exists deskripsi text;
alter table public.arsip add column if not exists nomor_rak text;
alter table public.arsip add column if not exists tanggal_masuk date;
alter table public.arsip add column if not exists status_arsip text default 'Aktif';
alter table public.arsip add column if not exists kondisi_fisik text default 'Baik';
alter table public.arsip add column if not exists file_pdf text;
alter table public.arsip add column if not exists updated_at timestamptz default now();

-- Trigger otomatis memperbarui updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_arsip_updated_at on public.arsip;
create trigger trg_arsip_updated_at
before update on public.arsip
for each row execute function public.set_updated_at();

-- 2. Tabel master kategori arsip (opsional, untuk Web Admin)
create table if not exists public.kategori_master (
  id uuid primary key default gen_random_uuid(),
  nama text not null unique,
  keterangan text,
  created_at timestamptz not null default now()
);

-- 3. Tabel master lokasi & rak penyimpanan (opsional, untuk Web Admin)
create table if not exists public.lokasi_rak (
  id uuid primary key default gen_random_uuid(),
  lokasi text not null,
  nomor_rak text not null,
  kapasitas integer,
  keterangan text,
  created_at timestamptz not null default now(),
  unique (lokasi, nomor_rak)
);

-- Index untuk mempercepat pencarian dan filter inventaris
create index if not exists idx_arsip_kategori on public.arsip (kategori);
create index if not exists idx_arsip_lokasi on public.arsip (lokasi);
create index if not exists idx_arsip_status on public.arsip (status_arsip);
create index if not exists idx_arsip_kondisi on public.arsip (kondisi_fisik);
