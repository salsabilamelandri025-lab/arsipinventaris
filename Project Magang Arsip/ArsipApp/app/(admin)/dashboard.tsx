import { Ionicons } from "@expo/vector-icons";
import { useCallback, useMemo, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { MetricCard } from "@/components/MetricCard";
import { PdfPreviewModal } from "@/components/PdfPreviewModal";
import {
  StatusFilterPills,
  TicketStatusBadge,
} from "@/components/TicketStatusBadge";
import { WebShell } from "@/components/WebShell";
import { Colors } from "@/constants/colors";
import { fetchArsipList } from "@/services/arsipService";
import { fetchInventarisList } from "@/services/inventarisService";
import { fetchTiketList } from "@/services/tiketService";
import type { ArsipData, InventarisData, TiketData } from "@/types/arsip";
import {
  filterDaftarArsip,
  getArsipPdfLabel,
  getArsipTicketStatus,
} from "@/utils/format";

export default function AdminDashboard() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [loading, setLoading] = useState(true);
  const [arsipList, setArsipList] = useState<ArsipData[]>([]);
  const [inventarisList, setInventarisList] = useState<InventarisData[]>([]);
  const [tiketList, setTiketList] = useState<TiketData[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [previewItem, setPreviewItem] = useState<ArsipData | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [arsip, inventaris, tiket] = await Promise.all([
        fetchArsipList(),
        fetchInventarisList(),
        fetchTiketList(),
      ]);
      setArsipList(arsip);
      setInventarisList(inventaris);
      setTiketList(tiket);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData])
  );

  const totalStokInventaris = useMemo(
    () => inventarisList.reduce((acc, item) => acc + item.jumlah, 0),
    [inventarisList]
  );

  const totalKategoriInventaris = useMemo(
    () => new Set(inventarisList.map((i) => i.kategori)).size,
    [inventarisList]
  );

  const tiketAktif = useMemo(
    () =>
      tiketList.filter(
        (t) => t.status === "DIAJUKAN" || t.status === "DIPROSES" || t.status === "DISETUJUI"
      ).length,
    [tiketList]
  );

  const menungguProses = useMemo(
    () => tiketList.filter((t) => t.status === "DIAJUKAN").length,
    [tiketList]
  );

  const filteredArsip = useMemo(
    () => filterDaftarArsip(arsipList, search, "Semua", "Semua", "Semua", statusFilter),
    [arsipList, search, statusFilter]
  );

  return (
    <WebShell
      title="Dashboard Utama"
      roleHint="Admin"
      searchValue={search}
      onSearchChange={setSearch}
    >
      {/* Top 3 Metric Cards matching Image 2 */}
      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : (
        <View style={[styles.metricsRow, !isDesktop && styles.metricsStack]}>
          <MetricCard
            title="Total Arsip"
            value={arsipList.length}
            subtitle={`+${arsipList.filter((a) => Boolean(a.file_pdf)).length} dokumen ber-PDF`}
            subtitleColor={Colors.success}
            icon="document-text-outline"
            tintBg="#E4EDF2"
            iconColor="#3B5B6E"
          />
          <MetricCard
            title="Stok Inventaris"
            value={totalStokInventaris}
            unit="Item"
            subtitle={`${totalKategoriInventaris} kategori aktif`}
            subtitleColor={Colors.textSecondary}
            icon="cube-outline"
            tintBg="#E3F2F0"
            iconColor="#1F7A8C"
          />
          <MetricCard
            title="Tiket Aktif"
            value={tiketAktif}
            unit="Pengajuan"
            subtitle={`${menungguProses} menunggu proses`}
            subtitleColor={Colors.textSecondary}
            icon="ticket-outline"
            tintBg="#EAEFF5"
            iconColor="#475569"
          />
        </View>
      )}

      {/* Filter Bar Card matching Image 2 */}
      <View style={styles.filterCard}>
        <View style={[styles.filterTopRow, !isDesktop && styles.filterStack]}>
          <View style={[styles.filterSearchCol, !isDesktop && { width: "100%" }]}>
            <Text style={styles.filterLabel}>Filter</Text>
            <View style={styles.filterInputWrap}>
              <Ionicons name="search" size={16} color={Colors.textMuted} />
              <TextInput
                style={styles.filterInput}
                placeholder="Cari kode arsip, nama dokumen, kategori..."
                placeholderTextColor={Colors.textMuted}
                value={search}
                onChangeText={setSearch}
              />
            </View>
          </View>

          <View style={styles.filterPillsCol}>
            <Text style={styles.filterLabel}>State Status Filter</Text>
            <StatusFilterPills selected={statusFilter} onSelect={setStatusFilter} />
          </View>
        </View>
      </View>

      {/* Main Data Table Card matching Image 2 */}
      <View style={styles.tableCard}>
        <View style={styles.tableCardHeader}>
          <View>
            <Text style={styles.tableTitle}>
              Daftar Arsip &amp; Berkas PDF (public.arsip)
            </Text>
            <Text style={styles.tableSub}>
              Menampilkan {filteredArsip.length} dari {arsipList.length} dokumen arsip
            </Text>
          </View>
          <View style={styles.tableHeaderActions}>
            <TouchableOpacity
              style={styles.outlineHeaderBtn}
              onPress={() => router.push("/(admin)/tiket")}
            >
              <Ionicons name="ticket-outline" size={15} color={Colors.primary} />
              <Text style={styles.outlineHeaderBtnText}>
                Antrean Tiket ({menungguProses})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.primaryHeaderBtn}
              onPress={() => router.push("/(admin)/form-arsip")}
            >
              <Ionicons name="add" size={17} color={Colors.white} />
              <Text style={styles.primaryHeaderBtnText}>Tambah Arsip</Text>
            </TouchableOpacity>
          </View>
        </View>

        {isDesktop ? (
          <View style={styles.table}>
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.th, { flex: 1.1 }]}>Kode Arsip</Text>
              <Text style={[styles.th, { flex: 2.3 }]}>Nama Dokumen</Text>
              <Text style={[styles.th, { flex: 1.1 }]}>Kategori</Text>
              <Text style={[styles.th, { flex: 1 }]}>File PDF</Text>
              <Text style={[styles.th, { flex: 1 }]}>Status Tiket</Text>
              <Text style={[styles.th, { width: 100, textAlign: "right" }]}>
                Aksi
              </Text>
            </View>

            {filteredArsip.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>
                  Tidak ada arsip yang cocok dengan filter saat ini.
                </Text>
              </View>
            ) : (
              filteredArsip.map((item) => (
                <View key={item.id} style={styles.tableRow}>
                  <Text style={[styles.tdKode, { flex: 1.1 }]}>{item.id}</Text>
                  <Text style={[styles.tdTitle, { flex: 2.3 }]} numberOfLines={1}>
                    {item.judul}
                  </Text>
                  <Text style={[styles.td, { flex: 1.1 }]}>{item.kategori}</Text>
                  <View style={{ flex: 1 }}>
                    <View
                      style={[
                        styles.pdfBadge,
                        !item.file_pdf && styles.pdfBadgeEmpty,
                      ]}
                    >
                      <Text
                        style={[
                          styles.pdfBadgeText,
                          !item.file_pdf && { color: Colors.textMuted },
                        ]}
                      >
                        {getArsipPdfLabel(item)}
                      </Text>
                    </View>
                  </View>
                  <View style={{ flex: 1 }}>
                    <TicketStatusBadge status={getArsipTicketStatus(item)} compact />
                  </View>
                  <View style={{ width: 100, alignItems: "flex-end" }}>
                    <TouchableOpacity
                      style={styles.previewBtn}
                      onPress={() => setPreviewItem(item)}
                    >
                      <Text style={styles.previewBtnText}>Pratinjau</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        ) : (
          <View style={styles.mobileList}>
            {filteredArsip.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>Tidak ada arsip ditemukan.</Text>
              </View>
            ) : (
              filteredArsip.map((item) => (
                <View key={item.id} style={styles.mobileCard}>
                  <View style={styles.mobileCardTop}>
                    <Text style={styles.tdKode}>{item.id}</Text>
                    <TicketStatusBadge status={getArsipTicketStatus(item)} compact />
                  </View>
                  <Text style={styles.mobileCardTitle}>{item.judul}</Text>
                  <Text style={styles.mobileCardMeta}>
                    {item.kategori} • {getArsipPdfLabel(item)}
                  </Text>
                  <View style={styles.mobileCardBtns}>
                    <TouchableOpacity
                      style={styles.previewBtn}
                      onPress={() => setPreviewItem(item)}
                    >
                      <Text style={styles.previewBtnText}>Pratinjau</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.outlineHeaderBtn}
                      onPress={() =>
                        router.push({
                          pathname: "/arsip/[id]",
                          params: { id: item.id },
                        })
                      }
                    >
                      <Text style={styles.outlineHeaderBtnText}>Detail</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </View>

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
  loader: {
    marginVertical: 28,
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
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 16,
  },
  filterTopRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 20,
  },
  filterStack: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 14,
  },
  filterSearchCol: {
    width: 280,
  },
  filterPillsCol: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  filterInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 9,
    paddingHorizontal: 11,
    height: 36,
  },
  filterInput: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
    paddingVertical: 0,
  },
  tableCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: "hidden",
  },
  tableCardHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tableTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },
  tableSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  tableHeaderActions: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  outlineHeaderBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 8,
  },
  outlineHeaderBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Colors.primary,
  },
  primaryHeaderBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  primaryHeaderBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Colors.white,
  },
  table: {
    width: "100%",
  },
  tableHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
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
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tdKode: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
  },
  tdTitle: {
    fontSize: 13.5,
    fontWeight: "600",
    color: Colors.text,
    paddingRight: 10,
  },
  td: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  pdfBadge: {
    alignSelf: "flex-start",
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  pdfBadgeEmpty: {
    borderStyle: "dashed",
  },
  pdfBadgeText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  previewBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  previewBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Colors.text,
  },
  emptyBox: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13.5,
    color: Colors.textSecondary,
  },
  mobileList: {
    padding: 14,
    gap: 10,
  },
  mobileCard: {
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 12,
    padding: 14,
    backgroundColor: Colors.surface,
  },
  mobileCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  mobileCardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },
  mobileCardMeta: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  mobileCardBtns: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
});
