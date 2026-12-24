import type { ArsipData } from "../types/arsip";

export const formatTanggalIndo = (dateStr?: string | null): string => {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export const sanitizeFileName = (name: string): string => {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
};

export const exportArsipToCsv = (items: ArsipData[], filename = "rekap-arsip-inventaris.csv") => {
  const headers = [
    "Kode Arsip",
    "Judul",
    "Kategori",
    "Lokasi",
    "Nomor Rak",
    "Nomor Dokumen",
    "Tanggal Dokumen",
    "Tanggal Diterima",
    "Tanggal Masuk",
    "Status Arsip",
    "Kondisi Fisik",
    "PDF Tersedia",
    "Deskripsi",
  ];

  const escapeCsv = (value?: string | null) => {
    const str = (value ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = items.map((item) =>
    [
      item.id,
      item.judul,
      item.kategori,
      item.lokasi,
      item.nomor_rak,
      item.nomor_dokumen,
      item.tanggal_dokumen,
      item.tanggal_diterima,
      item.tanggal_masuk,
      item.status_arsip || "Aktif",
      item.kondisi_fisik || "Baik",
      item.file_pdf ? "Ya" : "Tidak",
      item.deskripsi,
    ]
      .map(escapeCsv)
      .join(",")
  );

  const csvContent = "\uFEFF" + [headers.map(escapeCsv).join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
