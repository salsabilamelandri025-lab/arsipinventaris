-- ==========================================================
-- DATA AWAL (SEED) PENGARSIPAN INVENTARIS
-- Jalankan setelah schema.sql jika diperlukan data contoh
-- ==========================================================

insert into public.kategori_master (nama, keterangan)
values
  ('Akademik', 'Arsip dokumen perkuliahan, kurikulum, dan akademik'),
  ('Surat', 'Arsip surat masuk dan surat keluar'),
  ('Keuangan', 'Arsip laporan keuangan, kuitansi, dan SPJ'),
  ('Inventaris', 'Arsip berita acara, pencatatan aset, dan inventaris barang')
on conflict (nama) do nothing;

insert into public.lokasi_rak (lokasi, nomor_rak, kapasitas, keterangan)
values
  ('Lemari A', 'Rak A-01', 50, 'Arsip akademik aktif'),
  ('Lemari B', 'Rak B-01', 50, 'Arsip surat menyurat'),
  ('Lemari C', 'Rak C-01', 40, 'Arsip keuangan dan SPJ')
on conflict (lokasi, nomor_rak) do nothing;

insert into public.arsip (
  id, judul, kategori, lokasi, nomor_dokumen,
  tanggal_dokumen, tanggal_diterima, deskripsi,
  nomor_rak, tanggal_masuk, status_arsip, kondisi_fisik
)
values
  (
    'ARS001',
    'Dokumen Akademik',
    'Akademik',
    'Lemari A',
    '001/AKD/2026',
    '2026-01-10',
    '2026-01-12',
    'Kumpulan arsip dokumen akademik semester genap',
    'Rak A-01',
    '2026-01-12',
    'Aktif',
    'Baik'
  ),
  (
    'ARS002',
    'Surat Masuk',
    'Surat',
    'Lemari B',
    '002/SRT/2026',
    '2026-02-05',
    '2026-02-06',
    'Arsip surat masuk eksternal dan internal',
    'Rak B-01',
    '2026-02-06',
    'Aktif',
    'Baik'
  ),
  (
    'ARS003',
    'Dokumen Keuangan',
    'Keuangan',
    'Lemari C',
    '003/KEU/2026',
    '2026-03-01',
    '2026-03-02',
    'Berkas laporan keuangan triwulan pertama',
    'Rak C-01',
    '2026-03-02',
    'Aktif',
    'Baik'
  )
on conflict (id) do nothing;
