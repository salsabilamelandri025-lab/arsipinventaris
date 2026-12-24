import type { PengajuanArsipData } from "../types/arsip";
import { getVerifiedAdminUser } from "./authService";
import { supabase } from "./supabase";

const ensureAdmin = async () => {
  const user = await getVerifiedAdminUser();
  if (!user) throw new Error("Sesi Admin tidak valid. Silakan login kembali.");
  return user;
};

export const fetchPengajuanArsip = async (): Promise<PengajuanArsipData[]> => {
  await ensureAdmin();
  const { data, error } = await supabase
    .from("pengajuan_arsip")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Gagal memuat pengajuan: ${error.message}`);
  return (data || []) as PengajuanArsipData[];
};

export const putuskanPengajuanArsip = async (
  id: string,
  keputusan: "Disetujui" | "Ditolak",
  catatan: string
): Promise<void> => {
  await ensureAdmin();
  if (keputusan === "Ditolak" && !catatan.trim()) {
    throw new Error("Alasan penolakan wajib diisi.");
  }

  const { error } = await supabase.rpc("putuskan_pengajuan_arsip", {
    p_pengajuan_id: id,
    p_keputusan: keputusan,
    p_catatan: catatan.trim() || null,
  });
  if (error) throw new Error(`Gagal memproses pengajuan: ${error.message}`);
};