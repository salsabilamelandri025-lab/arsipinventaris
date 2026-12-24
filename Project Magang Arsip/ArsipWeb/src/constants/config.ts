
import type { KondisiFisik, StatusArsip } from "../types/arsip";

export const APP_CONFIG = {
  appName: "ARSIP UNIMUS",
  appSubtitle: "Panel Web Admin — Pengarsipan Inventaris",
  adminUid: "d335ba73-880c-4700-8a5e-4a9db6a0b8ba",
  pdfBucket: "arsip-pdf",
  maxPdfSizeBytes: 10 * 1024 * 1024, // 10 MB
  signedUrlExpiresIn: 3600,
} as const;

export const STATUS_OPTIONS: StatusArsip[] = [
  "Aktif",
  "Tidak Aktif",
];

export const KONDISI_OPTIONS: KondisiFisik[] = [
  "Baik",
  "Rusak Ringan",
  "Rusak Berat",
];
