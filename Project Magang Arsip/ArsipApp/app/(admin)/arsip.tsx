import { Ionicons } from "@expo/vector-icons";
import { useCallback, useMemo, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { ArsipCard } from "@/components/ArsipCard";
import { FilterBar } from "@/components/FilterBar";
import { PdfPreviewModal } from "@/components/PdfPreviewModal";
import { TicketStatusBadge } from "@/components/TicketStatusBadge";
import { WebShell } from "@/components/WebShell";
import { Colors } from "@/constants/colors";
import { deleteArsip, fetchArsipList } from "@/services/arsipService";
import type { ArsipData } from "@/types/arsip";
import { showAlert, showConfirm } from "@/utils/alerts";
import {
  filterDaftarArsip,
  getArsipPdfLabel,
  getArsipTicketStatus,
} from "@/utils/format";

export default function AdminArsipScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [items, setItems] = useState<ArsipData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [kondisi, setKondisi] = useState("Semua");
  const [previewItem, setPreviewItem] = useState<ArsipData | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchArsipList();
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

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((item) => item.kategori)))],
    [items]
  );

  const filtered = useMemo(
    () => filterDaftarArsip(items, search, kategori, status, kondisi),
    [items, search, kategori, status, kondisi]
  );

  const handleDelete = (item: ArsipData) => {
    showConfirm(
      "Hapus Arsip",
      `Yakin ingin menghapus arsip ${item.id} (${item.judul})?`,
      async () => {
        try {
          await deleteArsip(item);
          setItems((prev) => prev.filter((row) => row.id !== item.id));
          showAlert("Berhasil", "Data arsip berhasil dihapus.");
        } catch (error) {
          showAlert(
            "Gagal",
            error instanceof Error ? error.message : "Data gagal dihapus."
          );
        }
      }
    );
  };

  return (
    <WebShell
      title="Kelola Data Arsip & PDF"
      roleHint="Admin"
      searchValue={search}
      onSearchChange={setSearch}
      headerRight={
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push("/(admin)/form-arsip")}
        >
          <Ionicons name="add" size={17} color={Colors.white} />
          <Text style={styles.addBtnText}>Tambah Arsip</Text>
        </TouchableOpacity>
      }
    >
      <View style={styles.filterCard}>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          categories={categories}
          selectedKategori={kategori}
          onSelectKategori={setKategori}
          selectedStatus={status}
          onSelectStatus={setStatus}
          selectedKondisi={kondisi}
          onSelectKondisi={setKondisi}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : filtered.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Tidak ada arsip ditemukan</Text>
          <Text style={styles.emptySubtitle}>
            Coba ubah kata kunci pencarian atau filter.
          </Text>
        </View>
      ) : isDesktop ? (
        <View style={styles.tableCard}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 1 }]}>Kode</Text>
            <Text style={[styles.th, { flex: 2 }]}>Judul Dokumen</Text>
            <Text style={[styles.th, { flex: 1 }]}>Kategori</Text>
            <Text style={[styles.th, { flex: 1 }]}>Lokasi / Rak</Text>
            <Text style={[styles.th, { flex: 0.9 }]}>File PDF</Text>
            <Text style={[styles.th, { flex: 0.9 }]}>Status</Text>
            <Text style={[styles.th, { width: 210, textAlign: "right" }]}>
              Aksi (CRUD)
            </Text>
          </View>

          {filtered.map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={[styles.tdKode, { flex: 1 }]}>{item.id}</Text>
              <Text style={[styles.tdTitle, { flex: 2 }]} numberOfLines={1}>
                {item.judul}
              </Text>
              <Text style={[styles.td, { flex: 1 }]}>{item.kategori}</Text>
              <Text style={[styles.td, { flex: 1 }]} numberOfLines={1}>
                {item.lokasi} {item.nomor_rak ? `• ${item.nomor_rak}` : ""}
              </Text>
              <Text style={[styles.td, { flex: 0.9 }]}>
                {getArsipPdfLabel(item)}
              </Text>
              <View style={{ flex: 0.9 }}>
                <TicketStatusBadge status={getArsipTicketStatus(item)} compact />
              </View>
              <View style={styles.actionGroup}>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => setPreviewItem(item)}
                >
                  <Text style={styles.iconBtnText}>PDF</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() =>
                    router.push({ pathname: "/arsip/[id]", params: { id: item.id } })
                  }
                >
                  <Text style={styles.iconBtnText}>Detail</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.iconBtn, { borderColor: Colors.warning }]}
                  onPress={() =>
                    router.push({
                      pathname: "/(admin)/form-arsip",
                      params: { id: item.id },
                    })
                  }
                >
                  <Text style={[styles.iconBtnText, { color: Colors.warning }]}>
                    Edit
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.iconBtn, { borderColor: Colors.danger }]}
                  onPress={() => handleDelete(item)}
                >
                  <Text style={[styles.iconBtnText, { color: Colors.danger }]}>
                    Hapus
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : (
        filtered.map((item) => (
          <ArsipCard
            key={item.id}
            item={item}
            isAdmin
            onDetail={(row) =>
              router.push({ pathname: "/arsip/[id]", params: { id: row.id } })
            }
            onEdit={(row) =>
              router.push({
                pathname: "/(admin)/form-arsip",
                params: { id: row.id },
              })
            }
            onDelete={handleDelete}
          />
        ))
      )}

      <PdfPreviewModal
        visible={Boolean(previewItem)}
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onOpenDetail={(item) =>
          router.push({ pathname: "/arsip/[id]", params: { id: item.id } })
        }
      />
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
  filterCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 16,
  },
  loader: {
    marginVertical: 28,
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
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
    paddingRight: 8,
  },
  td: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    paddingRight: 8,
  },
  actionGroup: {
    width: 210,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 5,
  },
  iconBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 8,
    backgroundColor: Colors.surface,
  },
  iconBtnText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: Colors.text,
  },
  emptyBox: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 32,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: "center",
  },
});
