import AsyncStorage from "@react-native-async-storage/async-storage";
import { APP_CONFIG } from "@/constants/config";
import { resetArsipDummy } from "@/services/arsipService";
import { assertAdminAccess, getCurrentSession } from "@/services/authService";
import { DUMMY_TIKET } from "@/services/dummyData";
import { resetInventarisDummy } from "@/services/inventarisService";
import type { TiketData, TiketJenis, TiketStatus, UserRole } from "@/types/arsip";

const ALLOWED_TRANSITIONS: Record<TiketStatus, TiketStatus[]> = {
  DIAJUKAN: ["DIPROSES"],
  DIPROSES: ["DISETUJUI", "DITOLAK"],
  DISETUJUI: ["SELESAI"],
  DITOLAK: [],
  SELESAI: [],
};

export const getAllowedNextStatuses = (status: TiketStatus): TiketStatus[] => {
  return ALLOWED_TRANSITIONS[status] ?? [];
};

const saveTiket = async (items: TiketData[]) => {
  await AsyncStorage.setItem(APP_CONFIG.storageKeyTiket, JSON.stringify(items));
};

export const fetchTiketList = async (): Promise<TiketData[]> => {
  const raw = await AsyncStorage.getItem(APP_CONFIG.storageKeyTiket);
  if (!raw) {
    await saveTiket(DUMMY_TIKET);
    return [...DUMMY_TIKET];
  }
  try {
    const parsed = JSON.parse(raw) as TiketData[];
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Re-seed if corrupted
  }
  await saveTiket(DUMMY_TIKET);
  return [...DUMMY_TIKET];
};

const generateNomorTiket = (existing: TiketData[]): string => {
  const numbers = existing
    .map((item) => {
      const m = item.nomor_tiket.match(/(\d+)/);
      return m ? Number(m[1]) : 800;
    })
    .filter((n) => Number.isFinite(n));
  const next = numbers.length > 0 ? Math.max(...numbers) + 1 : 843;
  return `#TK-${String(next).padStart(4, "0")}`;
};

export const createTiket = async (input: {
  judul: string;
  jenis: TiketJenis;
  referensi_kode?: string | null;
  referensi_tipe?: "arsip" | "inventaris" | null;
  catatan_pemohon?: string | null;
}): Promise<TiketData> => {
  const session = await getCurrentSession();
  const role: Exclude<UserRole, "Admin"> =
    session?.role === "Dosen" ? "Dosen" : "Mahasiswa";
  const pemohonId = session?.identifier || "210101001";
  const pemohonNama = session?.displayName || role;

  const current = await fetchTiketList();
  const nowIso = new Date().toISOString();
  const nomor = generateNomorTiket(current);

  const created: TiketData = {
    id: `tk-${Date.now()}`,
    nomor_tiket: nomor,
    judul: input.judul.trim(),
    jenis: input.jenis,
    pemohon_role: role,
    pemohon_id: pemohonId,
    pemohon_nama: pemohonNama,
    referensi_kode: input.referensi_kode?.trim() || null,
    referensi_tipe: input.referensi_tipe || null,
    catatan_pemohon: input.catatan_pemohon?.trim() || null,
    catatan_admin: null,
    status: "DIAJUKAN",
    created_at: nowIso,
    updated_at: nowIso,
    riwayat: [
      {
        status: "DIAJUKAN",
        catatan: `Tiket dibuat oleh ${role} (${pemohonId}).`,
        oleh: pemohonNama,
        waktu: nowIso,
      },
    ],
  };

  await saveTiket([created, ...current]);
  return created;
};

export const updateTiketStatus = async (
  tiketId: string,
  nextStatus: TiketStatus,
  catatanAdmin?: string
): Promise<TiketData> => {
  await assertAdminAccess();
  const session = await getCurrentSession();
  const current = await fetchTiketList();
  const index = current.findIndex((item) => item.id === tiketId);
  if (index === -1) throw new Error("Tiket pengajuan tidak ditemukan.");

  const target = current[index];
  const allowed = ALLOWED_TRANSITIONS[target.status];
  if (!allowed.includes(nextStatus)) {
    throw new Error(
      `Status tidak dapat diubah dari ${target.status} ke ${nextStatus}.`
    );
  }

  if (nextStatus === "DITOLAK" && !catatanAdmin?.trim()) {
    throw new Error("Catatan / alasan penolakan wajib diisi.");
  }

  const nowIso = new Date().toISOString();
  const defaultNotes: Record<TiketStatus, string> = {
    DIAJUKAN: "Tiket diajukan.",
    DIPROSES: "Admin meninjau dan mengecek ketersediaan inventaris/arsip.",
    DISETUJUI: "Pengajuan disetujui oleh Admin.",
    DITOLAK: "Pengajuan ditolak oleh Admin.",
    SELESAI: "Barang sudah diambil / arsip telah diakses.",
  };

  const finalNote = catatanAdmin?.trim() || defaultNotes[nextStatus];
  const actor = `Admin (${session?.identifier || APP_CONFIG.adminShortId})`;

  const updated: TiketData = {
    ...target,
    status: nextStatus,
    catatan_admin: finalNote,
    updated_at: nowIso,
    riwayat: [
      ...target.riwayat,
      {
        status: nextStatus,
        catatan: finalNote,
        oleh: actor,
        waktu: nowIso,
      },
    ],
  };

  current[index] = updated;
  await saveTiket(current);
  return updated;
};

export const deleteTiket = async (tiketId: string): Promise<void> => {
  await assertAdminAccess();
  const current = await fetchTiketList();
  await saveTiket(current.filter((item) => item.id !== tiketId));
};

export const resetTiketDummy = async (): Promise<TiketData[]> => {
  await saveTiket(DUMMY_TIKET);
  return [...DUMMY_TIKET];
};

export const resetAllDummyData = async () => {
  const [arsip, inventaris, tiket] = await Promise.all([
    resetArsipDummy(),
    resetInventarisDummy(),
    resetTiketDummy(),
  ]);
  return { arsip, inventaris, tiket };
};
