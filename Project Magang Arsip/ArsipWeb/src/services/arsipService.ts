
import { APP_CONFIG } from "../constants/config";
import type { ArsipData } from "../types/arsip";
import { getVerifiedAdminUser } from "./authService";
import { supabase } from "./supabase";

const ensureAdmin = async () => {
  const user = await getVerifiedAdminUser();

  if (!user) {
    throw new Error(
      "Sesi Admin tidak ditemukan atau akses Admin ditolak. Silakan login kembali."
    );
  }

  return user;
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }

  return "Terjadi kesalahan pada Supabase.";
};

export const fetchArsipList = async (): Promise<ArsipData[]> => {
  const { data, error } = await supabase
    .from("arsip")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil data arsip:", error);
    throw new Error(`Gagal memuat arsip: ${getErrorMessage(error)}`);
  }

  return (data || []) as ArsipData[];
};

export const fetchArsipById = async (
  id: string
): Promise<ArsipData | null> => {
  const { data, error } = await supabase
    .from("arsip")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Gagal mengambil detail arsip:", error);
    throw new Error(`Gagal mengambil detail: ${getErrorMessage(error)}`);
  }

  return (data as ArsipData) || null;
};

export const createArsip = async (
  payload: ArsipData
): Promise<ArsipData> => {
  await ensureAdmin();

  const dataBaru = {
    id: payload.id.trim(),
    judul: payload.judul.trim(),
    kategori: payload.kategori.trim(),
    lokasi: payload.lokasi.trim(),
    nomor_dokumen: payload.nomor_dokumen?.trim() || null,
    tanggal_dokumen: payload.tanggal_dokumen?.trim() || null,
    tanggal_diterima: payload.tanggal_diterima?.trim() || null,
    deskripsi: payload.deskripsi?.trim() || null,
    nomor_rak: payload.nomor_rak?.trim() || null,
    tanggal_masuk: payload.tanggal_masuk?.trim() || null,
    status_arsip: payload.status_arsip || "Aktif",
    kondisi_fisik: payload.kondisi_fisik || "Baik",
    file_pdf: null,
  };

  const { data, error } = await supabase
    .from("arsip")
    .insert(dataBaru)
    .select("*")
    .single();

  if (error) {
    console.error("Gagal menyimpan arsip:", error);

    if (error.code === "23505") {
      throw new Error("Kode arsip sudah digunakan. Gunakan kode lain.");
    }

    throw new Error(`Gagal menyimpan arsip: ${getErrorMessage(error)}`);
  }

  return data as ArsipData;
};

export const updateArsip = async (
  originalId: string,
  payload: Partial<ArsipData>
): Promise<ArsipData> => {
  await ensureAdmin();

  const dataUpdate = {
    ...(payload.id !== undefined ? { id: payload.id.trim() } : {}),
    ...(payload.judul !== undefined ? { judul: payload.judul.trim() } : {}),
    ...(payload.kategori !== undefined
      ? { kategori: payload.kategori.trim() }
      : {}),
    ...(payload.lokasi !== undefined ? { lokasi: payload.lokasi.trim() } : {}),
    nomor_dokumen: payload.nomor_dokumen?.trim() || null,
    tanggal_dokumen: payload.tanggal_dokumen?.trim() || null,
    tanggal_diterima: payload.tanggal_diterima?.trim() || null,
    deskripsi: payload.deskripsi?.trim() || null,
    nomor_rak: payload.nomor_rak?.trim() || null,
    tanggal_masuk: payload.tanggal_masuk?.trim() || null,
    status_arsip: payload.status_arsip || "Aktif",
    kondisi_fisik: payload.kondisi_fisik || "Baik",
  };

  const { data, error } = await supabase
    .from("arsip")
    .update(dataUpdate)
    .eq("id", originalId)
    .select("*")
    .single();

  if (error) {
    console.error("Gagal memperbarui arsip:", error);

    if (error.code === "23505") {
      throw new Error("Kode arsip sudah digunakan. Gunakan kode lain.");
    }

    throw new Error(`Gagal memperbarui arsip: ${getErrorMessage(error)}`);
  }

  return data as ArsipData;
};

export const deleteArsip = async (item: ArsipData): Promise<void> => {
  await ensureAdmin();

  const { error } = await supabase
    .from("arsip")
    .delete()
    .eq("id", item.id);

  if (error) {
    console.error("Gagal menghapus arsip:", error);
    throw new Error(`Gagal menghapus arsip: ${getErrorMessage(error)}`);
  }

  if (item.file_pdf) {
    const { error: storageError } = await supabase.storage
      .from(APP_CONFIG.pdfBucket)
      .remove([item.file_pdf]);

    if (storageError) {
      console.error("Gagal menghapus PDF:", storageError);
    }
  }
};
