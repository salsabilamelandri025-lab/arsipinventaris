import type { KategoriMaster, LokasiRakMaster } from "../types/arsip";
import { supabase } from "./supabase";

export const fetchKategoriMaster = async (): Promise<{
  items: KategoriMaster[];
  usingFallback: boolean;
}> => {
  const { data, error } = await supabase
    .from("kategori_master")
    .select("*")
    .order("nama", { ascending: true });

  if (!error && data) {
    return { items: data as KategoriMaster[], usingFallback: false };
  }

  // Fallback otomatis dari tabel arsip jika kategori_master belum dibuat di Supabase
  const { data: arsipRows } = await supabase.from("arsip").select("kategori");
  const unique = Array.from(
    new Set((arsipRows || []).map((row) => row.kategori).filter(Boolean))
  ).sort();

  return {
    items: unique.map((nama) => ({ id: nama, nama, keterangan: "Diambil dari data arsip" })),
    usingFallback: true,
  };
};

export const addKategoriMaster = async (nama: string, keterangan: string) => {
  const { error } = await supabase
    .from("kategori_master")
    .insert({ nama: nama.trim(), keterangan: keterangan.trim() || null });
  if (error) throw error;
};

export const deleteKategoriMaster = async (id: string) => {
  const { error } = await supabase.from("kategori_master").delete().eq("id", id);
  if (error) throw error;
};

export const fetchLokasiRakMaster = async (): Promise<{
  items: LokasiRakMaster[];
  usingFallback: boolean;
}> => {
  const { data, error } = await supabase
    .from("lokasi_rak")
    .select("*")
    .order("lokasi", { ascending: true });

  if (!error && data) {
    return { items: data as LokasiRakMaster[], usingFallback: false };
  }

  const { data: arsipRows } = await supabase
    .from("arsip")
    .select("lokasi, nomor_rak");
  const seen = new Set<string>();
  const fallback: LokasiRakMaster[] = [];
  for (const row of arsipRows || []) {
    const rak = row.nomor_rak || "-";
    const key = `${row.lokasi}::${rak}`;
    if (!seen.has(key)) {
      seen.add(key);
      fallback.push({
        id: key,
        lokasi: row.lokasi,
        nomor_rak: rak,
        keterangan: "Diambil dari data arsip",
      });
    }
  }
  return { items: fallback, usingFallback: true };
};

export const addLokasiRakMaster = async (
  lokasi: string,
  nomorRak: string,
  kapasitas: number | null,
  keterangan: string
) => {
  const { error } = await supabase.from("lokasi_rak").insert({
    lokasi: lokasi.trim(),
    nomor_rak: nomorRak.trim(),
    kapasitas,
    keterangan: keterangan.trim() || null,
  });
  if (error) throw error;
};

export const deleteLokasiRakMaster = async (id: string) => {
  const { error } = await supabase.from("lokasi_rak").delete().eq("id", id);
  if (error) throw error;
};
