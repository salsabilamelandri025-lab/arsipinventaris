import type { ArsipData, ArsipStats, TiketStatus } from "@/types/arsip";

export const formatTanggalIndo = (dateStr?: string | null): string => {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatTanggalRingkas = (dateStr?: string | null): string => {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;

  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const time = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (sameDay) return `Hari ini, ${time}`;
  if (isYesterday) return `Kemarin, ${time}`;
  return formatTanggalIndo(dateStr);
};

export const formatTanggalHariIni = (): string => {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export const hitungStatistikArsip = (items: ArsipData[]): ArsipStats => {
  const total = items.length;
  const aktif = items.filter(
    (item) => (item.status_arsip || "Aktif") === "Aktif"
  ).length;
  const tidakAktif = total - aktif;
  const baik = items.filter(
    (item) => (item.kondisi_fisik || "Baik") === "Baik"
  ).length;
  const rusak = total - baik;
  const denganPdf = items.filter((item) => Boolean(item.file_pdf)).length;
  const kategori = new Set(items.map((item) => item.kategori)).size;
  const lokasi = new Set(items.map((item) => item.lokasi)).size;

  return {
    total,
    aktif,
    tidakAktif,
    baik,
    rusak,
    denganPdf,
    kategori,
    lokasi,
  };
};

export const sanitizeFileName = (name: string): string => {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
};

export const isValidPdfFile = (name: string, mimeType?: string | null): boolean => {
  if (!name.toLowerCase().endsWith(".pdf")) return false;
  if (mimeType && mimeType !== "application/pdf") return false;
  return true;
};

export const getArsipPdfLabel = (item: ArsipData): string => {
  if (!item.file_pdf) return "Belum ada";
  if (item.pdf_size_label) return item.pdf_size_label;
  return "PDF: Tersedia";
};

export const getArsipTicketStatus = (item: ArsipData): TiketStatus => {
  return item.status_tiket || "DISETUJUI";
};

export const filterDaftarArsip = (
  items: ArsipData[],
  search: string,
  kategori: string,
  status: string,
  kondisi: string,
  tiketStatus: string = "Semua"
): ArsipData[] => {
  const keyword = search.toLowerCase().trim();

  return items.filter((item) => {
    const cocokSearch =
      !keyword ||
      item.id.toLowerCase().includes(keyword) ||
      item.judul.toLowerCase().includes(keyword) ||
      item.kategori.toLowerCase().includes(keyword) ||
      item.lokasi.toLowerCase().includes(keyword) ||
      (item.nomor_dokumen || "").toLowerCase().includes(keyword) ||
      (item.nomor_rak || "").toLowerCase().includes(keyword) ||
      (item.deskripsi || "").toLowerCase().includes(keyword) ||
      (item.status_arsip || "").toLowerCase().includes(keyword) ||
      (item.kondisi_fisik || "").toLowerCase().includes(keyword);

    const cocokKategori = kategori === "Semua" || item.kategori === kategori;
    const statusItem = item.status_arsip || "Aktif";
    const cocokStatus = status === "Semua" || statusItem === status;
    const kondisiItem = item.kondisi_fisik || "Baik";
    const cocokKondisi = kondisi === "Semua" || kondisiItem === kondisi;
    const itemTiket = getArsipTicketStatus(item);
    const cocokTiket = tiketStatus === "Semua" || itemTiket === tiketStatus;

    return (
      cocokSearch &&
      cocokKategori &&
      cocokStatus &&
      cocokKondisi &&
      cocokTiket
    );
  });
};
