import { APP_CONFIG } from "@/constants/config";
import { getCurrentSession } from "@/services/authService";
import { supabase } from "@/services/supabase";
import type { FilePdfInput, PengajuanArsipData } from "@/types/arsip";
import { isValidPdfFile, sanitizeFileName } from "@/utils/format";

const requireLiveRole = async (role: "Mahasiswa" | "Admin") => {
  const session = await getCurrentSession();
  if (!session || session.mode !== "supabase" || session.role !== role) {
    throw new Error(`Fitur ini hanya tersedia untuk ${role} dengan akun Supabase.`);
  }

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("Sesi Supabase tidak valid. Silakan masuk kembali.");
  return { session, user: data.user };
};

export const fetchPengajuanSaya = async (): Promise<PengajuanArsipData[]> => {
  await requireLiveRole("Mahasiswa");
  const { data, error } = await supabase
    .from("pengajuan_arsip")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as PengajuanArsipData[];
};

export const createPengajuanArsip = async (input: {
  judul: string;
  kategori: string;
  lokasi: string;
  nomor_rak: string;
  nomor_dokumen: string;
  tanggal_dokumen: string;
  deskripsi: string;
  file: FilePdfInput;
}): Promise<void> => {
  const { session, user } = await requireLiveRole("Mahasiswa");
  if (!input.file?.uri || !input.file.name || !isValidPdfFile(input.file.name, input.file.mimeType)) {
    throw new Error("Pilih dokumen PDF yang valid.");
  }
  if (input.file.size && input.file.size > APP_CONFIG.maxPdfSizeBytes) {
    throw new Error("Ukuran PDF maksimal 10 MB.");
  }
  if (!input.judul.trim() || !input.kategori || !input.lokasi || !input.nomor_rak) {
    throw new Error("Judul, kategori, lokasi, dan nomor rak wajib diisi.");
  }

  const submissionId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const path = `pengajuan/${user.id}/${submissionId}-${sanitizeFileName(input.file.name)}`;
  const response = await fetch(input.file.uri);
  if (!response.ok) throw new Error("File PDF tidak dapat dibaca.");
  const buffer = await response.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from(APP_CONFIG.pdfBucket)
    .upload(path, buffer, { contentType: "application/pdf", upsert: false });
  if (uploadError) throw uploadError;

  const { error } = await supabase.from("pengajuan_arsip").insert({
    mahasiswa_id: user.id,
    mahasiswa_nama: String(user.user_metadata?.full_name || user.user_metadata?.name || session.identifier),
    mahasiswa_email: user.email || null,
    judul: input.judul.trim(),
    kategori: input.kategori,
    lokasi: input.lokasi,
    nomor_rak: input.nomor_rak,
    nomor_dokumen: input.nomor_dokumen.trim() || null,
    tanggal_dokumen: input.tanggal_dokumen || null,
    deskripsi: input.deskripsi.trim() || null,
    file_pdf: path,
  });

  if (error) {
    await supabase.storage.from(APP_CONFIG.pdfBucket).remove([path]);
    throw error;
  }
};

export const fetchSemuaPengajuan = async (): Promise<PengajuanArsipData[]> => {
  await requireLiveRole("Admin");
  const { data, error } = await supabase
    .from("pengajuan_arsip")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as PengajuanArsipData[];
};

export const putuskanPengajuan = async (
  id: string,
  keputusan: "Disetujui" | "Ditolak",
  catatan: string
): Promise<void> => {
  await requireLiveRole("Admin");
  if (keputusan === "Ditolak" && !catatan.trim()) {
    throw new Error("Alasan penolakan wajib diisi.");
  }
  const { error } = await supabase.rpc("putuskan_pengajuan_arsip", {
    p_pengajuan_id: id,
    p_keputusan: keputusan,
    p_catatan: catatan.trim() || null,
  });
  if (error) throw error;
};