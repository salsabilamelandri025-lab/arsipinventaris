import { APP_CONFIG } from "../constants/config";
import { sanitizeFileName } from "../utils/format";
import { getVerifiedAdminUser } from "./authService";
import { supabase } from "./supabase";

export const uploadPdfArsip = async (arsipId: string, file: File): Promise<string> => {
  const admin = await getVerifiedAdminUser();
  if (!admin) throw new Error("Hanya Admin yang dapat mengunggah PDF.");

  if (
    !file.name.toLowerCase().endsWith(".pdf") ||
    (file.type && file.type !== "application/pdf")
  ) {
    throw new Error("File yang dipilih harus berformat PDF.");
  }

  if (file.size > APP_CONFIG.maxPdfSizeBytes) {
    throw new Error("Ukuran PDF maksimal 10 MB.");
  }

  const { data: existing, error: fetchError } = await supabase
    .from("arsip")
    .select("file_pdf")
    .eq("id", arsipId)
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (!existing) throw new Error("Data arsip tidak ditemukan.");

  const path = `${arsipId}/${Date.now()}-${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(APP_CONFIG.pdfBucket)
    .upload(path, file, {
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

  if (existing.file_pdf) {
    await supabase.storage.from(APP_CONFIG.pdfBucket).remove([existing.file_pdf]);
  }

  return path;
};

export const createPdfSignedUrl = async (
  filePath: string,
  forDownload = false
): Promise<string> => {
  const { data, error } = await supabase.storage
    .from(APP_CONFIG.pdfBucket)
    .createSignedUrl(
      filePath,
      APP_CONFIG.signedUrlExpiresIn,
      forDownload ? { download: true } : undefined
    );

  if (error) throw error;
  if (!data?.signedUrl) throw new Error("Link PDF gagal dibuat.");
  return data.signedUrl;
};

export const removePdfFromArsip = async (arsipId: string, filePath: string) => {
  const admin = await getVerifiedAdminUser();
  if (!admin) throw new Error("Hanya Admin yang dapat menghapus PDF.");

  const { error } = await supabase
    .from("arsip")
    .update({ file_pdf: null })
    .eq("id", arsipId);

  if (error) throw error;
  if (filePath) {
    await supabase.storage.from(APP_CONFIG.pdfBucket).remove([filePath]);
  }
};
