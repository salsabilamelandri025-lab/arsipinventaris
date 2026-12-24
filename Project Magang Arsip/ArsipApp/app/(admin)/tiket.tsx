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
import { StateFlowDiagram } from "@/components/StateFlowDiagram";
import {
  StatusFilterPills,
  TicketStatusBadge,
} from "@/components/TicketStatusBadge";
import { WebShell } from "@/components/WebShell";
import { Colors } from "@/constants/colors";
import {
  deleteTiket,
  fetchTiketList,
  getAllowedNextStatuses,
  updateTiketStatus,
} from "@/services/tiketService";
import type { TiketData, TiketStatus } from "@/types/arsip";
import { showAlert, showConfirm } from "@/utils/alerts";
import { formatTanggalRingkas } from "@/utils/format";

export default function AdminTiketScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [tickets, setTickets] = useState<TiketData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");

  const [selected, setSelected] = useState<TiketData | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTiketList();
      setTickets(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData])
  );

  const filtered = useMemo(() => {
    const kw = search.toLowerCase().trim();
    return tickets.filter((item) => {
      const matchKw =
        !kw ||
        item.nomor_tiket.toLowerCase().includes(kw) ||
        item.judul.toLowerCase().includes(kw) ||
        item.pemohon_nama.toLowerCase().includes(kw) ||
        item.pemohon_id.toLowerCase().includes(kw) ||
        (item.referensi_kode || "").toLowerCase().includes(kw);
      const matchStatus =
        statusFilter === "Semua" || item.status === statusFilter;
      return matchKw && matchStatus;
    });
  }, [tickets, search, statusFilter]);

  const openReviewModal = (ticket: TiketData) => {
    setSelected(ticket);
    setAdminNote(ticket.catatan_admin || "");
  };

  const handleTransition = async (nextStatus: TiketStatus) => {
    if (!selected) return;
    if (nextStatus === "DITOLAK" && !adminNote.trim()) {
      showAlert(
        "Alasan Wajib Diisi",
        "Mohon isi catatan / alasan penolakan sebelum menolak tiket."
      );
      return;
    }

    setBusy(true);
    try {
      const updated = await updateTiketStatus(selected.id, nextStatus, adminNote);
      setTickets((prev) =>
        prev.map((row) => (row.id === updated.id ? updated : row))
      );
      setSelected(updated);
      showAlert(
        "Status Diperbarui",
        `Tiket ${updated.nomor_tiket} kini berstatus ${updated.status}.`
      );
    } catch (err) {
      showAlert(
        "Gagal Memperbarui",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = (ticket: TiketData) => {
    showConfirm(
      "Hapus Tiket",
      `Yakin ingin menghapus tiket ${ticket.nomor_tiket}?`,
      async () => {
        try {
          await deleteTiket(ticket.id);
          setTickets((prev) => prev.filter((t) => t.id !== ticket.id));
          if (selected?.id === ticket.id) setSelected(null);
          showAlert("Berhasil", "Tiket berhasil dihapus.");
        } catch (err) {
          showAlert(
            "Gagal",
            err instanceof Error ? err.message : "Gagal menghapus tiket."
          );
        }
      }
    );
  };

  return (
    <WebShell
      title="Antrean Tiket Pengajuan"
      roleHint="Admin"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Cari nomor tiket, pemohon, judul..."
    >
      <StateFlowDiagram activeStatus={selected?.status} />

      <View style={styles.filterCard}>
        <Text style={styles.filterLabel}>Filter State Status Tiket</Text>
        <StatusFilterPills selected={statusFilter} onSelect={setStatusFilter} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 28 }} />
      ) : filtered.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Tidak ada tiket pada filter ini</Text>
        </View>
      ) : isDesktop ? (
        <View style={styles.tableCard}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 0.9 }]}>No. Tiket</Text>
            <Text style={[styles.th, { flex: 1.8 }]}>Judul Pengajuan</Text>
            <Text style={[styles.th, { flex: 1.2 }]}>Pemohon</Text>
            <Text style={[styles.th, { flex: 1 }]}>Jenis</Text>
            <Text style={[styles.th, { flex: 0.9 }]}>Status</Text>
            <Text style={[styles.th, { flex: 0.9 }]}>Waktu</Text>
            <Text style={[styles.th, { width: 130, textAlign: "right" }]}>Aksi</Text>
          </View>

          {filtered.map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={[styles.tdKode, { flex: 0.9 }]}>{item.nomor_tiket}</Text>
              <View style={{ flex: 1.8, paddingRight: 8 }}>
                <Text style={styles.tdTitle}>{item.judul}</Text>
                {item.referensi_kode ? (
                  <Text style={styles.tdSub}>Ref: {item.referensi_kode}</Text>
                ) : null}
              </View>
              <View style={{ flex: 1.2, paddingRight: 8 }}>
                <Text style={styles.tdTitle}>{item.pemohon_nama}</Text>
                <Text style={styles.tdSub}>
                  {item.pemohon_role} ({item.pemohon_id})
                </Text>
              </View>
              <Text style={[styles.td, { flex: 1 }]}>{item.jenis}</Text>
              <View style={{ flex: 0.9 }}>
                <TicketStatusBadge status={item.status} compact />
              </View>
              <Text style={[styles.tdSub, { flex: 0.9 }]}>
                {formatTanggalRingkas(item.updated_at)}
              </Text>
              <View style={styles.actionGroup}>
                <TouchableOpacity
                  style={styles.reviewBtn}
                  onPress={() => openReviewModal(item)}
                >
                  <Text style={styles.reviewBtnText}>Tinjau</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.delBtn}
                  onPress={() => handleDelete(item)}
                >
                  <Ionicons name="trash-outline" size={15} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {filtered.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.mobileCard}
              onPress={() => openReviewModal(item)}
            >
              <View style={styles.mobileTop}>
                <Text style={styles.tdKode}>
                  {item.nomor_tiket} - {item.judul}
                </Text>
                <TicketStatusBadge status={item.status} compact />
              </View>
              <Text style={styles.tdSub}>
                {item.pemohon_role}: {item.pemohon_nama} ({item.pemohon_id})
              </Text>
              <Text style={styles.tdSub}>
                {item.jenis} • {formatTanggalRingkas(item.updated_at)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Review & State Transition Modal */}
      <Modal
        visible={Boolean(selected)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setSelected(null)}>
          <Pressable style={styles.dialog} onPress={(e) => e.stopPropagation()}>
            {selected ? (
              <>
                <View style={styles.dialogHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.kicker}>TINJAU TIKET {selected.nomor_tiket}</Text>
                    <Text style={styles.dialogTitle}>{selected.judul}</Text>
                  </View>
                  <TicketStatusBadge status={selected.status} />
                </View>

                <ScrollView
                  style={{ maxHeight: 460 }}
                  contentContainerStyle={{ padding: 20, gap: 12 }}
                >
                  <View style={styles.infoGrid}>
                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>Pemohon</Text>
                      <Text style={styles.infoValue}>
                        {selected.pemohon_nama} ({selected.pemohon_role}:{" "}
                        {selected.pemohon_id})
                      </Text>
                    </View>
                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>Jenis &amp; Referensi</Text>
                      <Text style={styles.infoValue}>
                        {selected.jenis}
                        {selected.referensi_kode
                          ? ` • ${selected.referensi_kode}`
                          : ""}
                      </Text>
                    </View>
                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>Catatan Pemohon</Text>
                      <Text style={styles.infoValue}>
                        {selected.catatan_pemohon || "-"}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.label}>Catatan Admin / Alasan Penolakan</Text>
                  <TextInput
                    style={[styles.input, { minHeight: 74 }]}
                    placeholder="Tambahkan catatan tinjauan, lokasi ambil barang, atau alasan penolakan..."
                    placeholderTextColor={Colors.textMuted}
                    value={adminNote}
                    onChangeText={setAdminNote}
                    multiline
                    textAlignVertical="top"
                  />

                  {/* Transition Action Buttons */}
                  {getAllowedNextStatuses(selected.status).length > 0 ? (
                    <View style={styles.transitionBox}>
                      <Text style={styles.label}>Ubah State Status Berikutnya</Text>
                      <View style={styles.transitionBtns}>
                        {getAllowedNextStatuses(selected.status).map((next) => {
                          const bg =
                            next === "DIPROSES"
                              ? Colors.info
                              : next === "DISETUJUI"
                              ? Colors.success
                              : next === "DITOLAK"
                              ? Colors.danger
                              : Colors.emerald;
                          return (
                            <TouchableOpacity
                              key={next}
                              style={[styles.transBtn, { backgroundColor: bg }]}
                              onPress={() => void handleTransition(next)}
                              disabled={busy}
                            >
                              {busy ? (
                                <ActivityIndicator size="small" color={Colors.white} />
                              ) : (
                                <Text style={styles.transBtnText}>
                                  Ubah ke {next}
                                </Text>
                              )}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  ) : (
                    <View style={styles.finalBox}>
                      <Ionicons
                        name="checkmark-done-circle-outline"
                        size={18}
                        color={Colors.textSecondary}
                      />
                      <Text style={styles.finalBoxText}>
                        Tiket sudah berada pada status akhir ({selected.status}).
                      </Text>
                    </View>
                  )}

                  {/* Timeline history */}
                  <View style={styles.timeline}>
                    <Text style={styles.label}>Riwayat Status</Text>
                    {selected.riwayat.map((entry, idx) => (
                      <View key={`${entry.status}-${idx}`} style={styles.timelineItem}>
                        <TicketStatusBadge status={entry.status} compact />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.timelineNote}>{entry.catatan}</Text>
                          <Text style={styles.timelineMeta}>
                            {entry.oleh} • {formatTanggalRingkas(entry.waktu)}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </ScrollView>

                <View style={styles.dialogFooter}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setSelected(null)}
                  >
                    <Text style={styles.cancelText}>Tutup</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </WebShell>
  );
}

const styles = StyleSheet.create({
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
    fontSize: 13,
    fontWeight: "800",
    color: Colors.sidebarBg,
    flexShrink: 1,
  },
  tdTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
  },
  tdSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  td: {
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  actionGroup: {
    width: 130,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 6,
  },
  reviewBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 13,
    borderRadius: 7,
  },
  reviewBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.white,
  },
  delBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 7,
    padding: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  mobileCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 4,
  },
  mobileTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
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
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textSecondary,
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
    maxWidth: 620,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: "hidden",
  },
  dialogHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: 12,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginTop: 2,
  },
  infoGrid: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: 10,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  infoItem: {
    gap: 2,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textSecondary,
    textTransform: "uppercase",
  },
  infoValue: {
    fontSize: 13.5,
    color: Colors.text,
    fontWeight: "500",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 9,
    padding: 11,
    fontSize: 13.5,
    color: Colors.text,
    backgroundColor: Colors.surfaceMuted,
  },
  transitionBox: {
    gap: 8,
  },
  transitionBtns: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  transBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  transBtnText: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: 13,
  },
  finalBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  finalBoxText: {
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  timeline: {
    gap: 10,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  timelineNote: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: "500",
  },
  timelineMeta: {
    fontSize: 11.5,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  dialogFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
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
    paddingVertical: 8,
    paddingHorizontal: 18,
    backgroundColor: Colors.surface,
  },
  cancelText: {
    fontWeight: "600",
    color: Colors.text,
    fontSize: 13,
  },
});
