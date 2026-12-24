import { Ionicons } from "@expo/vector-icons";
import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { MetricCard } from "@/components/MetricCard";
import { StatusBadge } from "@/components/StatusBadge";
import { WebShell } from "@/components/WebShell";
import { Colors } from "@/constants/colors";
import { KONDISI_FISIK_OPTIONS } from "@/constants/config";
import {
  createInventaris,
  deleteInventaris,
  fetchInventarisList,
  updateInventaris,
} from "@/services/inventarisService";
import type { InventarisData, KondisiFisik } from "@/types/arsip";
import { showAlert, showConfirm } from "@/utils/alerts";

export default function AdminInventarisScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [items, setItems] = useState<InventarisData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [kondisiFilter, setKondisiFilter] = useState("Semua");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InventarisData | null>(null);
  const [saving, setSaving] = useState(false);

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState("");
  const [jumlah, setJumlah] = useState("1");
  const [satuan, setSatuan] = useState("Unit");
  const [kondisi, setKondisi] = useState<KondisiFisik>("Baik");
  const [lokasi, setLokasi] = useState("");
  const [keterangan, setKeterangan] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchInventarisList();
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData])
  );

  const openCreateModal = () => {
    setEditing(null);
    setKode("");
    setNama("");
    setKategori("");
    setJumlah("1");
    setSatuan("Unit");
    setKondisi("Baik");
    setLokasi("");
    setKeterangan("");
    setModalOpen(true);
  };

  const openEditModal = (item: InventarisData) => {
    setEditing(item);
    setKode(item.kode);
    setNama(item.nama_barang);
    setKategori(item.kategori);
    setJumlah(String(item.jumlah));
    setSatuan(item.satuan);
    setKondisi(item.kondisi);
    setLokasi(item.lokasi);
    setKeterangan(item.keterangan || "");
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!kode.trim() || !nama.trim() || !kategori.trim() || !lokasi.trim()) {
      showAlert("Peringatan", "Kode, nama barang, kategori, dan lokasi wajib diisi.");
      return;
    }
    const qty = Math.max(0, Number(jumlah) || 0);

    setSaving(true);
    try {
      const payload = {
        kode: kode.trim(),
        nama_barang: nama.trim(),
        kategori: kategori.trim(),
        jumlah: qty,
        satuan: satuan.trim() || "Unit",
        kondisi,
        lokasi: lokasi.trim(),
        keterangan: keterangan.trim() || null,
      };
      if (editing) {
        await updateInventaris(editing.id, payload);
        showAlert("Berhasil", "Data barang inventaris diperbarui.");
      } else {
        await createInventaris(payload);
        showAlert("Berhasil", "Barang inventaris baru ditambahkan.");
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showAlert(
        "Gagal Menyimpan",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: InventarisData) => {
    showConfirm(
      "Hapus Inventaris",
      `Yakin ingin menghapus ${item.kode} - ${item.nama_barang}?`,
      async () => {
        try {
          await deleteInventaris(item.id);
          setItems((prev) => prev.filter((row) => row.id !== item.id));
          showAlert("Berhasil", "Data inventaris dihapus.");
        } catch (err) {
          showAlert(
            "Gagal",
            err instanceof Error ? err.message : "Gagal menghapus data."
          );
        }
      }
    );
  };

  const filtered = useMemo(() => {
    const kw = search.toLowerCase().trim();
    return items.filter((item) => {
      const matchKw =
        !kw ||
        item.kode.toLowerCase().includes(kw) ||
        item.nama_barang.toLowerCase().includes(kw) ||
        item.kategori.toLowerCase().includes(kw) ||
        item.lokasi.toLowerCase().includes(kw);
      const matchKondisi =
        kondisiFilter === "Semua" || item.kondisi === kondisiFilter;
      return matchKw && matchKondisi;
    });
  }, [items, search, kondisiFilter]);

  const totalUnit = useMemo(
    () => items.reduce((sum, i) => sum + i.jumlah, 0),
    [items]
  );
  const totalBaik = useMemo(
    () => items.filter((i) => i.kondisi === "Baik").length,
    [items]
  );
  const totalRusak = items.length - totalBaik;

  return (
    <WebShell
      title="Kelola Data Inventaris"
      roleHint="Admin"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Cari kode barang, nama, lokasi..."
      headerRight={
        <TouchableOpacity style={styles.addBtn} onPress={openCreateModal}>
          <Ionicons name="add" size={17} color={Colors.white} />
          <Text style={styles.addBtnText}>Tambah Barang</Text>
        </TouchableOpacity>
      }
    >
      <View style={[styles.metricsRow, !isDesktop && styles.metricsStack]}>
        <MetricCard
          title="Total Stok Barang"
          value={totalUnit}
          unit="Item"
          subtitle={`${items.length} jenis barang terdaftar`}
          subtitleColor={Colors.textSecondary}
          icon="cube-outline"
          tintBg="#E3F2F0"
          iconColor={Colors.primary}
        />
        <MetricCard
          title="Kondisi Baik"
          value={totalBaik}
          unit="Jenis"
          subtitle="Siap dipinjam & digunakan"
          subtitleColor={Colors.success}
          icon="checkmark-circle-outline"
          tintBg="#DCFCE7"
          iconColor={Colors.success}
        />
        <MetricCard
          title="Perlu Perhatian"
          value={totalRusak}
          unit="Jenis"
          subtitle="Rusak ringan / berat"
          subtitleColor={Colors.warning}
          icon="warning-outline"
          tintBg="#FEF3C7"
          iconColor={Colors.warning}
        />
      </View>

      <View style={styles.filterCard}>
        <Text style={styles.filterLabel}>Filter Kondisi Barang</Text>
        <View style={styles.chipRow}>
          {["Semua", ...KONDISI_FISIK_OPTIONS].map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[
                styles.chip,
                kondisiFilter === opt && styles.chipActive,
              ]}
              onPress={() => setKondisiFilter(opt)}
            >
              <Text
                style={[
                  styles.chipText,
                  kondisiFilter === opt && styles.chipTextActive,
                ]}
              >
                {opt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 28 }} />
      ) : isDesktop ? (
        <View style={styles.tableCard}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 1 }]}>Kode</Text>
            <Text style={[styles.th, { flex: 2 }]}>Nama Barang</Text>
            <Text style={[styles.th, { flex: 1 }]}>Kategori</Text>
            <Text style={[styles.th, { flex: 0.7 }]}>Jumlah</Text>
            <Text style={[styles.th, { flex: 1 }]}>Kondisi</Text>
            <Text style={[styles.th, { flex: 1.2 }]}>Lokasi</Text>
            <Text style={[styles.th, { width: 130, textAlign: "right" }]}>Aksi</Text>
          </View>
          {filtered.map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={[styles.tdKode, { flex: 1 }]}>{item.kode}</Text>
              <View style={{ flex: 2, paddingRight: 8 }}>
                <Text style={styles.tdTitle}>{item.nama_barang}</Text>
                {item.keterangan ? (
                  <Text style={styles.tdSub} numberOfLines={1}>
                    {item.keterangan}
                  </Text>
                ) : null}
              </View>
              <Text style={[styles.td, { flex: 1 }]}>{item.kategori}</Text>
              <Text style={[styles.tdBold, { flex: 0.7 }]}>
                {item.jumlah} {item.satuan}
              </Text>
              <View style={{ flex: 1 }}>
                <StatusBadge label={item.kondisi} variant="kondisi" />
              </View>
              <Text style={[styles.td, { flex: 1.2 }]}>{item.lokasi}</Text>
              <View style={styles.actionGroup}>
                <TouchableOpacity
                  style={[styles.actionBtn, { borderColor: Colors.warning }]}
                  onPress={() => openEditModal(item)}
                >
                  <Text style={[styles.actionBtnText, { color: Colors.warning }]}>
                    Edit
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { borderColor: Colors.danger }]}
                  onPress={() => handleDelete(item)}
                >
                  <Text style={[styles.actionBtnText, { color: Colors.danger }]}>
                    Hapus
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {filtered.map((item) => (
            <View key={item.id} style={styles.mobileCard}>
              <View style={styles.mobileTop}>
                <Text style={styles.tdKode}>{item.kode}</Text>
                <StatusBadge label={item.kondisi} variant="kondisi" />
              </View>
              <Text style={styles.mobileTitle}>{item.nama_barang}</Text>
              <Text style={styles.tdSub}>
                {item.kategori} • {item.jumlah} {item.satuan} • {item.lokasi}
              </Text>
              <View style={[styles.actionGroup, { width: "100%", justifyContent: "flex-start", marginTop: 10 }]}>
                <TouchableOpacity
                  style={[styles.actionBtn, { borderColor: Colors.warning }]}
                  onPress={() => openEditModal(item)}
                >
                  <Text style={[styles.actionBtnText, { color: Colors.warning }]}>
                    Edit
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { borderColor: Colors.danger }]}
                  onPress={() => handleDelete(item)}
                >
                  <Text style={[styles.actionBtnText, { color: Colors.danger }]}>
                    Hapus
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Create / Edit Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setModalOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setModalOpen(false)}>
          <Pressable style={styles.dialog} onPress={(e) => e.stopPropagation()}>
            <View style={styles.dialogHeader}>
              <Text style={styles.dialogTitle}>
                {editing ? `Edit Barang (${editing.kode})` : "Tambah Barang Inventaris"}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <Ionicons name="close" size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ padding: 20 }}>
              <Text style={styles.label}>Kode Barang *</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: INV-LAB-009"
                placeholderTextColor={Colors.textMuted}
                value={kode}
                onChangeText={setKode}
                autoCapitalize="characters"
              />

              <Text style={styles.label}>Nama Barang *</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Proyektor Epson"
                placeholderTextColor={Colors.textMuted}
                value={nama}
                onChangeText={setNama}
              />

              <Text style={styles.label}>Kategori *</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Komputer, Multimedia, Elektronika"
                placeholderTextColor={Colors.textMuted}
                value={kategori}
                onChangeText={setKategori}
              />

              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Jumlah *</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={jumlah}
                    onChangeText={setJumlah}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Satuan</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Unit / Buah"
                    value={satuan}
                    onChangeText={setSatuan}
                  />
                </View>
              </View>

              <Text style={styles.label}>Lokasi Penyimpanan *</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Lab Komputer 1"
                placeholderTextColor={Colors.textMuted}
                value={lokasi}
                onChangeText={setLokasi}
              />

              <Text style={styles.label}>Kondisi Barang</Text>
              <View style={styles.chipRow}>
                {KONDISI_FISIK_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.chip, kondisi === opt && styles.chipActive]}
                    onPress={() => setKondisi(opt)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        kondisi === opt && styles.chipTextActive,
                      ]}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.label, { marginTop: 10 }]}>Keterangan</Text>
              <TextInput
                style={[styles.input, { minHeight: 70 }]}
                placeholder="Catatan kondisi atau kelengkapan..."
                placeholderTextColor={Colors.textMuted}
                value={keterangan}
                onChangeText={setKeterangan}
                multiline
                textAlignVertical="top"
              />
            </ScrollView>

            <View style={styles.dialogFooter}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalOpen(false)}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={() => void handleSave()}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <Text style={styles.saveText}>
                    {editing ? "Simpan Perubahan" : "Tambah Barang"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </WebShell>
  );
}

const styles = StyleSheet.create({
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 9,
  },
  addBtnText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: "700",
  },
  metricsRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  metricsStack: {
    flexDirection: "column",
  },
  filterCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: Colors.surfaceMuted,
  },
  chipActive: {
    backgroundColor: Colors.sidebarBg,
    borderColor: Colors.sidebarBg,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.white,
  },
  tableCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: Colors.tableHeader,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  th: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tdKode: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Colors.sidebarBg,
  },
  tdTitle: {
    fontSize: 13.5,
    fontWeight: "600",
    color: Colors.text,
  },
  tdSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  td: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  tdBold: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
  },
  actionGroup: {
    width: 130,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 6,
  },
  actionBtn: {
    borderWidth: 1,
    borderRadius: 7,
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: Colors.surface,
  },
  actionBtnText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  mobileCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  mobileTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  mobileTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  dialog: {
    width: "100%",
    maxWidth: 520,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: "hidden",
  },
  dialogHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  dialogTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.text,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 9,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 13.5,
    color: Colors.text,
    backgroundColor: Colors.surfaceMuted,
    marginBottom: 12,
  },
  dialogFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: Colors.surfaceMuted,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 16,
    backgroundColor: Colors.surface,
  },
  cancelText: {
    fontWeight: "600",
    color: Colors.textSecondary,
    fontSize: 13,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 18,
  },
  saveText: {
    fontWeight: "700",
    color: Colors.white,
    fontSize: 13,
  },
});
