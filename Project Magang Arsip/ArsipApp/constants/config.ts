
import type {
  KondisiFisik,
  StatusArsip,
  TiketJenis,
  TiketStatus,
  UserRole,
} from "@/types/arsip";

export const APP_CONFIG = {
  appName: "SIPARSIP",
  appSubtitle: "Inventaris & Arsip",
  appFullTitle: "Sistem Inventaris Arsip - Universitas",
  appProjectLabel: "Inventaris & Arsip Proyek KP",

  // Akun Admin baru
  adminUid: "d335ba73-880c-4700-8a5e-4a9db6a0b8ba",
  adminShortId: "d335ba73",

  pdfBucket: "arsip-pdf",
  maxPdfSizeBytes: 10 * 1024 * 1024,
  signedUrlExpiresIn: 3600,

  storageKeyArsip: "@data_arsip_inventaris",
  storageKeyInventaris: "@siparsip_inventaris",
  storageKeyTiket: "@siparsip_tiket",
  storageKeySession: "@siparsip_session",
  storageKeyDummySeeded: "@siparsip_dummy_seeded_v1",

  domainMahasiswa: "arsip.unimus.ac.id",
  domainDosen: "dosen.arsip.unimus.ac.id",
} as const;

export const USER_ROLES: UserRole[] = [
  "Mahasiswa",
  "Dosen",
  "Admin",
];

export const STATUS_ARSIP_OPTIONS: StatusArsip[] = [
  "Aktif",
  "Tidak Aktif",
];

export const KONDISI_FISIK_OPTIONS: KondisiFisik[] = [
  "Baik",
  "Rusak Ringan",
  "Rusak Berat",
];

export const TIKET_STATUS_OPTIONS: TiketStatus[] = [
  "DIAJUKAN",
  "DIPROSES",
  "DISETUJUI",
  "DITOLAK",
  "SELESAI",
];

export const TIKET_JENIS_OPTIONS: TiketJenis[] = [
  "Peminjaman Alat",
  "Akses Arsip",
  "Verifikasi Dokumen",
];

export const DEMO_ACCOUNTS: Record<
  UserRole,
  { id: string; password: string; displayName: string; label: string }
> = {
  Admin: {
    id: "d335ba73",
    password: "admin",
    displayName: "Admin",
    label: "Admin (d335ba73...)",
  },

  Mahasiswa: {
    id: "210101001",
    password: "mhs",
    displayName: "Budi Santoso",
    label: "Mahasiswa (NIM: 210101001)",
  },

  Dosen: {
    id: "0612058801",
    password: "dosen",
    displayName: "Dr. Rina Wijaya",
    label: "Dosen (NIDN: 0612058801)",
  },
};
