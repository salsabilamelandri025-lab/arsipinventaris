import AsyncStorage from "@react-native-async-storage/async-storage";
import { APP_CONFIG } from "@/constants/config";
import { updateLocalArsipPdf } from "@/services/arsipService";
import { assertAdminAccess, getCurrentSession } from "@/services/authService";
import { supabase } from "@/services/supabase";
import type { FilePdfInput } from "@/types/arsip";
import { isValidPdfFile, sanitizeFileName } from "@/utils/format";

const formatBytesToMb = (bytes?: number | null): string => {
  if (!bytes || bytes <= 0) return "PDF: Tersedia";
  const mb = bytes / (1024 * 1024);
  return `PDF: ${mb.toFixed(1)} MB`;
};

export const isDummyPdfPath = (filePath?: string | null): boolean => {
  return Boolean(filePath && (filePath.startsWith("dummy/") || filePath.startsWith("local/")));
};

export const uploadPdfArsip = async (
  arsipId: string,
  file: FilePdfInput
): Promise<{ path: string; sizeLabel: string }> => {
  await assertAdminAccess();

  if (!file.uri || !file.name) {
    throw new Error("File PDF tidak valid.");
  }

  if (!isValidPdfFile(file.name, file.mimeType)) {
    throw new Error("File yang dipilih harus berformat PDF.");
  }

  if (file.size && file.size > APP_CONFIG.maxPdfSizeBytes) {
    throw new Error("Ukuran PDF maksimal 10 MB.");
  }

  const safeName = sanitizeFileName(file.name);
  const sizeLabel = formatBytesToMb(file.size);
  const session = await getCurrentSession();

  if (session?.mode === "demo") {
    const path = `local/${arsipId}/${Date.now()}-${safeName}`;
    await updateLocalArsipPdf(arsipId, path, sizeLabel);
    return { path, sizeLabel };
  }

  const { data: existing, error: fetchError } = await supabase
    .from("arsip")
    .select("file_pdf")
    .eq("id", arsipId)
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (!existing) throw new Error("Data arsip tidak ditemukan.");

  const path = `${arsipId}/${Date.now()}-${safeName}`;
  const response = await fetch(file.uri);
  if (!response.ok) {
    throw new Error("File PDF tidak dapat dibaca.");
  }

  const buffer = await response.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from(APP_CONFIG.pdfBucket)
    .upload(path, buffer, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { error: updateError } = await supabase
    .from("arsip")
    .update({ file_pdf: path })
    .eq("id", arsipId);

  if (updateError) {
    await supabase.storage.from(APP_CONFIG.pdfBucket).remove([path]);
    throw updateError;
  }

  if (existing.file_pdf && !isDummyPdfPath(existing.file_pdf)) {
    await supabase.storage.from(APP_CONFIG.pdfBucket).remove([existing.file_pdf]);
  }

  await AsyncStorage.removeItem(APP_CONFIG.storageKeyArsip);
  return { path, sizeLabel };
};

export const createPdfSignedUrl = async (
  filePath: string,
  forDownload = false
): Promise<string> => {
  if (!filePath) {
    throw new Error("Lokasi file PDF tidak tersedia.");
  }

  if (isDummyPdfPath(filePath)) {
    throw new Error("File ini adalah berkas dummy lokal (mode pratinjau simulasi).");
  }

  const { data, error } = await supabase.storage
    .from(APP_CONFIG.pdfBucket)
    .createSignedUrl(
      filePath,
      APP_CONFIG.signedUrlExpiresIn,
      forDownload ? { download: true } : undefined
    );

  if (error) throw error;
  if (!data?.signedUrl) {
    throw new Error("Link PDF tidak berhasil dibuat.");
  }

  return data.signedUrl;
};

export const removePdfFromArsip = async (
  arsipId: string,
  filePath: string
): Promise<void> => {
  await assertAdminAccess();
  const session = await getCurrentSession();

  if (session?.mode === "demo" || isDummyPdfPath(filePath)) {
    await updateLocalArsipPdf(arsipId, null, null);
    return;
  }

  const { error: updateError } = await supabase
    .from("arsip")
    .update({ file_pdf: null })
    .eq("id", arsipId);

  if (updateError) throw updateError;

  if (filePath) {
    const { error: storageError } = await supabase.storage
      .from(APP_CONFIG.pdfBucket)
      .remove([filePath]);
    if (storageError) {
      console.log("PDF di storage gagal dihapus:", storageError);
    }
  }

  await AsyncStorage.removeItem(APP_CONFIG.storageKeyArsip);
};
