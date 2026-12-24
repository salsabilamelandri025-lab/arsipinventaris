import AsyncStorage from "@react-native-async-storage/async-storage";
import { APP_CONFIG } from "@/constants/config";
import { assertAdminAccess, getCurrentSession } from "@/services/authService";
import { DUMMY_ARSIP } from "@/services/dummyData";
import { supabase } from "@/services/supabase";
import type { ArsipData } from "@/types/arsip";

const saveLocalCache = async (items: ArsipData[]) => {
  await AsyncStorage.setItem(APP_CONFIG.storageKeyArsip, JSON.stringify(items));
};

const readLocalCache = async (): Promise<ArsipData[]> => {
  const cached = await AsyncStorage.getItem(APP_CONFIG.storageKeyArsip);
  if (!cached) {
    await saveLocalCache(DUMMY_ARSIP);
    return [...DUMMY_ARSIP];
  }
  try {
    const parsed = JSON.parse(cached) as ArsipData[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Re-seed if corrupted
  }
  await saveLocalCache(DUMMY_ARSIP);
  return [...DUMMY_ARSIP];
};

export const fetchArsipList = async (): Promise<ArsipData[]> => {
  const session = await getCurrentSession();

  if (session?.mode === "demo") {
    return readLocalCache();
  }

  try {
    const { data, error } = await supabase
      .from("arsip")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const arsip = (data || []) as ArsipData[];
    if (arsip.length === 0) {
      return readLocalCache();
    }
    await saveLocalCache(arsip);
    return arsip;
  } catch (error) {
    console.log("Fallback ke data dummy lokal arsip:", error);
    return readLocalCache();
  }
};

export const fetchArsipById = async (id: string): Promise<ArsipData | null> => {
  const list = await fetchArsipList();
  const localMatch = list.find((item) => item.id === id);
  if (localMatch) return localMatch;

  const session = await getCurrentSession();
  if (session?.mode === "demo") return null;

  try {
    const { data, error } = await supabase
      .from("arsip")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return (data as ArsipData) || null;
  } catch {
    return null;
  }
};

export const createArsip = async (payload: ArsipData): Promise<ArsipData> => {
  await assertAdminAccess();
  const session = await getCurrentSession();
  const cleanId = payload.id.trim();
  const nowIso = new Date().toISOString();

  const newRecord: ArsipData = {
    ...payload,
    id: cleanId,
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
    status_tiket: payload.status_tiket || "DIAJUKAN",
    file_pdf: payload.file_pdf || null,
    pdf_size_label: payload.pdf_size_label || null,
    is_dummy: session?.mode === "demo",
    created_at: nowIso,
    updated_at: nowIso,
  };

  if (session?.mode === "demo") {
    const current = await readLocalCache();
    if (current.some((item) => item.id.toLowerCase() === cleanId.toLowerCase())) {
      throw new Error("Kode arsip sudah digunakan. Gunakan kode lain.");
    }
    const next = [newRecord, ...current];
    await saveLocalCache(next);
    return newRecord;
  }

  const { data, error } = await supabase
    .from("arsip")
    .insert({
      id: newRecord.id,
      judul: newRecord.judul,
      kategori: newRecord.kategori,
      lokasi: newRecord.lokasi,
      nomor_dokumen: newRecord.nomor_dokumen,
      tanggal_dokumen: newRecord.tanggal_dokumen,
      tanggal_diterima: newRecord.tanggal_diterima,
      deskripsi: newRecord.deskripsi,
      nomor_rak: newRecord.nomor_rak,
      tanggal_masuk: newRecord.tanggal_masuk,
      status_arsip: newRecord.status_arsip,
      kondisi_fisik: newRecord.kondisi_fisik,
      file_pdf: newRecord.file_pdf,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("Kode arsip sudah digunakan. Gunakan kode lain.");
    }
    throw error;
  }
  await AsyncStorage.removeItem(APP_CONFIG.storageKeyArsip);
  return data as ArsipData;
};

export const updateArsip = async (
  originalId: string,
  payload: Partial<ArsipData>
): Promise<ArsipData> => {
  await assertAdminAccess();
  const session = await getCurrentSession();

  if (session?.mode === "demo") {
    const current = await readLocalCache();
    const index = current.findIndex((item) => item.id === originalId);
    if (index === -1) throw new Error("Data arsip tidak ditemukan.");

    const nextId = payload.id !== undefined ? payload.id.trim() : originalId;
    if (
      nextId !== originalId &&
      current.some((item) => item.id.toLowerCase() === nextId.toLowerCase())
    ) {
      throw new Error("Kode arsip sudah digunakan. Gunakan kode lain.");
    }

    const updated: ArsipData = {
      ...current[index],
      ...payload,
      id: nextId,
      judul: payload.judul !== undefined ? payload.judul.trim() : current[index].judul,
      kategori:
        payload.kategori !== undefined ? payload.kategori.trim() : current[index].kategori,
      lokasi:
        payload.lokasi !== undefined ? payload.lokasi.trim() : current[index].lokasi,
      updated_at: new Date().toISOString(),
    };
    current[index] = updated;
    await saveLocalCache(current);
    return updated;
  }

  const { data, error } = await supabase
    .from("arsip")
    .update({
      ...(payload.id !== undefined ? { id: payload.id.trim() } : {}),
      ...(payload.judul !== undefined ? { judul: payload.judul.trim() } : {}),
      ...(payload.kategori !== undefined ? { kategori: payload.kategori.trim() } : {}),
      ...(payload.lokasi !== undefined ? { lokasi: payload.lokasi.trim() } : {}),
      nomor_dokumen: payload.nomor_dokumen?.trim() || null,
      tanggal_dokumen: payload.tanggal_dokumen?.trim() || null,
      tanggal_diterima: payload.tanggal_diterima?.trim() || null,
      deskripsi: payload.deskripsi?.trim() || null,
      nomor_rak: payload.nomor_rak?.trim() || null,
      tanggal_masuk: payload.tanggal_masuk?.trim() || null,
      status_arsip: payload.status_arsip || "Aktif",
      kondisi_fisik: payload.kondisi_fisik || "Baik",
    })
    .eq("id", originalId)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("Kode arsip sudah digunakan. Gunakan kode lain.");
    }
    throw error;
  }
  await AsyncStorage.removeItem(APP_CONFIG.storageKeyArsip);
  return data as ArsipData;
};

export const deleteArsip = async (item: ArsipData): Promise<void> => {
  await assertAdminAccess();
  const session = await getCurrentSession();

  if (session?.mode === "demo" || item.is_dummy) {
    const current = await readLocalCache();
    const next = current.filter((row) => row.id !== item.id);
    await saveLocalCache(next);
    return;
  }

  const { error } = await supabase.from("arsip").delete().eq("id", item.id);
  if (error) throw error;

  if (item.file_pdf && !item.file_pdf.startsWith("dummy/")) {
    await supabase.storage.from(APP_CONFIG.pdfBucket).remove([item.file_pdf]);
  }

  await AsyncStorage.removeItem(APP_CONFIG.storageKeyArsip);
};

export const updateLocalArsipPdf = async (
  arsipId: string,
  filePath: string | null,
  sizeLabel?: string | null
): Promise<void> => {
  const current = await readLocalCache();
  const index = current.findIndex((item) => item.id === arsipId);
  if (index === -1) return;
  current[index] = {
    ...current[index],
    file_pdf: filePath,
    pdf_size_label: sizeLabel ?? (filePath ? "PDF: Tersedia" : null),
    updated_at: new Date().toISOString(),
  };
  await saveLocalCache(current);
};

export const resetArsipDummy = async (): Promise<ArsipData[]> => {
  await saveLocalCache(DUMMY_ARSIP);
  return [...DUMMY_ARSIP];
};
