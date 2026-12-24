export type StatusArsip = "Aktif" | "Tidak Aktif";

export type KondisiFisik = "Baik" | "Rusak Ringan" | "Rusak Berat";

export type ArsipData = {
  id: string;
  judul: string;
  kategori: string;
  lokasi: string;
  nomor_dokumen?: string | null;
  tanggal_dokumen?: string | null;
  tanggal_diterima?: string | null;
  deskripsi?: string | null;
  nomor_rak?: string | null;
  tanggal_masuk?: string | null;
  status_arsip?: StatusArsip | string | null;
  kondisi_fisik?: KondisiFisik | string | null;
  file_pdf?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type KategoriMaster = {
  id: string;
  nama: string;
  keterangan?: string | null;
};

export type LokasiRakMaster = {
  id: string;
  lokasi: string;
  nomor_rak: string;
  kapasitas?: number | null;
  keterangan?: string | null;
};
