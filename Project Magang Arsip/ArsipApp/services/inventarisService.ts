import AsyncStorage from "@react-native-async-storage/async-storage";
import { APP_CONFIG } from "@/constants/config";
import { assertAdminAccess } from "@/services/authService";
import { DUMMY_INVENTARIS } from "@/services/dummyData";
import type { InventarisData } from "@/types/arsip";

const saveInventaris = async (items: InventarisData[]) => {
  await AsyncStorage.setItem(APP_CONFIG.storageKeyInventaris, JSON.stringify(items));
};

export const fetchInventarisList = async (): Promise<InventarisData[]> => {
  const raw = await AsyncStorage.getItem(APP_CONFIG.storageKeyInventaris);
  if (!raw) {
    await saveInventaris(DUMMY_INVENTARIS);
    return [...DUMMY_INVENTARIS];
  }
  try {
    const parsed = JSON.parse(raw) as InventarisData[];
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Re-seed if corrupted
  }
  await saveInventaris(DUMMY_INVENTARIS);
  return [...DUMMY_INVENTARIS];
};

export const createInventaris = async (
  payload: Omit<InventarisData, "id" | "updated_at">
): Promise<InventarisData> => {
  await assertAdminAccess();
  const current = await fetchInventarisList();
  const cleanKode = payload.kode.trim().toUpperCase();
  if (current.some((item) => item.kode.toUpperCase() === cleanKode)) {
    throw new Error("Kode barang inventaris sudah digunakan.");
  }

  const created: InventarisData = {
    ...payload,
    id: `inv-${Date.now()}`,
    kode: cleanKode,
    nama_barang: payload.nama_barang.trim(),
    kategori: payload.kategori.trim(),
    lokasi: payload.lokasi.trim(),
    satuan: payload.satuan.trim() || "Unit",
    keterangan: payload.keterangan?.trim() || null,
    updated_at: new Date().toISOString(),
  };

  await saveInventaris([created, ...current]);
  return created;
};

export const updateInventaris = async (
  id: string,
  payload: Partial<Omit<InventarisData, "id" | "updated_at">>
): Promise<InventarisData> => {
  await assertAdminAccess();
  const current = await fetchInventarisList();
  const index = current.findIndex((item) => item.id === id);
  if (index === -1) throw new Error("Data inventaris tidak ditemukan.");

  const nextKode =
    payload.kode !== undefined
      ? payload.kode.trim().toUpperCase()
      : current[index].kode;

  if (
    nextKode !== current[index].kode &&
    current.some((item) => item.kode.toUpperCase() === nextKode)
  ) {
    throw new Error("Kode barang inventaris sudah digunakan.");
  }

  const updated: InventarisData = {
    ...current[index],
    ...payload,
    kode: nextKode,
    updated_at: new Date().toISOString(),
  };
  current[index] = updated;
  await saveInventaris(current);
  return updated;
};

export const deleteInventaris = async (id: string): Promise<void> => {
  await assertAdminAccess();
  const current = await fetchInventarisList();
  await saveInventaris(current.filter((item) => item.id !== id));
};

export const resetInventarisDummy = async (): Promise<InventarisData[]> => {
  await saveInventaris(DUMMY_INVENTARIS);
  return [...DUMMY_INVENTARIS];
};
