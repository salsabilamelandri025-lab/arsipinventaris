export type UserRole = "Admin" | "Mahasiswa" | "Dosen";

export type StatusArsip = "Aktif" | "Tidak Aktif";

export type KondisiFisik = "Baik" | "Rusak Ringan" | "Rusak Berat";

export type TiketStatus =
  | "DIAJUKAN"
  | "DIPROSES"
  | "DISETUJUI"
  | "DITOLAK"
  | "SELESAI";

export type TiketJenis =
  | "Peminjaman Alat"
  | "Akses Arsip"
  | "Verifikasi Dokumen";

export type SessionMode = "supabase" | "demo";

export type SessionUser = {
  role: UserRole;
  identifier: string;
  displayName: string;
  mode: SessionMode;
  email?: string | null;
};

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
  pdf_size_label?: string | null;
  status_tiket?: TiketStatus | null;
  is_dummy?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type PengajuanArsipStatus =
  | "Menunggu Persetujuan"
  | "Disetujui"
  | "Ditolak";

export type PengajuanArsipData = {
  id: string;
  mahasiswa_id: string;
  mahasiswa_nama: string;
  mahasiswa_email: string | null;
  judul: string;
  kategori: string;
  lokasi: string;
  nomor_rak: string | null;
  nomor_dokumen: string | null;
  tanggal_dokumen: string | null;
  deskripsi: string | null;
  file_pdf: string;
  status: PengajuanArsipStatus;
  catatan_admin: string | null;
  arsip_id: string | null;
  created_at: string;
  updated_at: string;
};

export type InventarisData = {
  id: string;
  kode: string;
  nama_barang: string;
  kategori: string;
  jumlah: number;
  satuan: string;
  kondisi: KondisiFisik;
  lokasi: string;
  keterangan?: string | null;
  updated_at: string;
};

export type TiketRiwayatItem = {
  status: TiketStatus;
  catatan: string;
  oleh: string;
  waktu: string;
};

export type TiketData = {
  id: string;
  nomor_tiket: string;
  judul: string;
  jenis: TiketJenis;
  pemohon_role: Exclude<UserRole, "Admin">;
  pemohon_id: string;
  pemohon_nama: string;
  referensi_kode?: string | null;
  referensi_tipe?: "arsip" | "inventaris" | null;
  catatan_pemohon?: string | null;
  catatan_admin?: string | null;
  status: TiketStatus;
  created_at: string;
  updated_at: string;
  riwayat: TiketRiwayatItem[];
};

export type FilterArsip = {
  search: string;
  kategori: string;
  status: string;
  kondisi: string;
};

export type FilePdfInput = {
  uri: string;
  name: string;
  mimeType?: string | null;
  size?: number | null;
};

export type ArsipStats = {
  total: number;
  aktif: number;
  tidakAktif: number;
  baik: number;
  rusak: number;
  denganPdf: number;
  kategori: number;
  lokasi: number;
};
