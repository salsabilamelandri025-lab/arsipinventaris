import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { WebShell } from "@/components/WebShell";
import { Colors } from "@/constants/colors";
import { createPdfSignedUrl } from "@/services/pdfService";
import { fetchSemuaPengajuan, putuskanPengajuan } from "@/services/pengajuanArsipService";
import type { PengajuanArsipData, PengajuanArsipStatus } from "@/types/arsip";
import { showAlert, showConfirm } from "@/utils/alerts";

const STATUSES: ("Semua" | PengajuanArsipStatus)[] = ["Semua", "Menunggu Persetujuan", "Disetujui", "Ditolak"];
const formatDate = (value: string) => new Date(value).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });

export default function PengajuanAdminScreen() {
  const { width } = useWindowDimensions();
  const [items, setItems] = useState<PengajuanArsipData[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"Semua" | PengajuanArsipStatus>("Semua");
  const [selected, setSelected] = useState<PengajuanArsipData | null>(null);
  const [catatan, setCatatan] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await fetchSemuaPengajuan()); }
    catch (error) { showAlert("Gagal Memuat Pengajuan", error instanceof Error ? error.message : "Periksa koneksi Supabase."); }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const counts = useMemo(() => ({
    total: items.length,
    pending: items.filter((item) => item.status === "Menunggu Persetujuan").length,
    approved: items.filter((item) => item.status === "Disetujui").length,
    rejected: items.filter((item) => item.status === "Ditolak").length,
  }), [items]);

  const filtered = useMemo(() => items.filter((item) => {
    const query = search.trim().toLowerCase();
    return (status === "Semua" || item.status === status) &&
      (!query || `${item.mahasiswa_nama} ${item.mahasiswa_email || ""} ${item.judul} ${item.kategori}`.toLowerCase().includes(query));
  }), [items, search, status]);

  const decide = (decision: "Disetujui" | "Ditolak") => {
    if (!selected) return;
    if (decision === "Ditolak" && !catatan.trim()) {
      showAlert("Alasan Wajib Diisi", "Masukkan alasan penolakan agar mahasiswa dapat melihatnya.");
      return;
    }
    const target = selected;
    showConfirm(
      decision === "Disetujui" ? "Setujui Pengajuan" : "Tolak Pengajuan",
      `Yakin ingin ${decision === "Disetujui" ? "menyetujui" : "menolak"} pengajuan “${target.judul}”? Keputusan tidak dapat diproses ulang.`,
      async () => {
        setProcessing(true);
        try {
          await putuskanPengajuan(target.id, decision, catatan);
          setSelected(null); setCatatan("");
          await load();
          showAlert("Keputusan Tersimpan", decision === "Disetujui" ? "Pengajuan disetujui dan dimasukkan ke data arsip." : "Pengajuan ditolak dan catatan tersimpan.");
        } catch (error) {
          showAlert("Keputusan Gagal", error instanceof Error ? error.message : "Gagal memproses pengajuan.");
        } finally { setProcessing(false); }
      }
    );
  };

  const openPdf = async (item: PengajuanArsipData) => {
    try {
      const { Linking } = await import("react-native");
      await Linking.openURL(await createPdfSignedUrl(item.file_pdf));
    } catch (error) { showAlert("PDF Tidak Dapat Dibuka", error instanceof Error ? error.message : "Gagal membuat tautan PDF."); }
  };

  const badgeStyle = (itemStatus: PengajuanArsipStatus) => itemStatus === "Disetujui" ? styles.approved : itemStatus === "Ditolak" ? styles.rejected : styles.pending;

  return (
    <WebShell title="Pengajuan Arsip" roleHint="Admin">
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.stats}>
          <Stat value={counts.total} label="Total" />
          <Stat value={counts.pending} label="Menunggu" color={Colors.warning} />
          <Stat value={counts.approved} label="Disetujui" color={Colors.success} />
          <Stat value={counts.rejected} label="Ditolak" color={Colors.danger} />
        </View>
        <View style={styles.filters}>
          <TextInput style={styles.search} value={search} onChangeText={setSearch} placeholder="Cari mahasiswa, judul, kategori" placeholderTextColor={Colors.textMuted} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
            {STATUSES.map((value) => <TouchableOpacity key={value} onPress={() => setStatus(value)} style={[styles.tab, status === value && styles.tabActive]}>
              <Text style={[styles.tabText, status === value && styles.tabTextActive]}>{value}</Text>
            </TouchableOpacity>)}
          </ScrollView>
        </View>
        {loading ? <ActivityIndicator size="large" color={Colors.primary} style={{ margin: 30 }} /> : filtered.length === 0 ? (
          <Text style={styles.empty}>Tidak ada pengajuan yang cocok.</Text>
        ) : filtered.map((item, index) => (
          <View key={item.id} style={styles.row}>
            <View style={styles.rowMain}>
              <Text style={styles.number}>{index + 1}.</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.student}>{item.mahasiswa_nama || item.mahasiswa_email || "Mahasiswa"}</Text>
                <Text style={styles.title} numberOfLines={2}>{item.judul}</Text>
                <Text style={styles.meta}>{item.kategori} · {formatDate(item.created_at)}</Text>
              </View>
              <Text style={[styles.badge, badgeStyle(item.status)]}>{item.status}</Text>
            </View>
            <TouchableOpacity style={styles.detailButton} onPress={() => { setSelected(item); setCatatan(item.catatan_admin || ""); }}>
              <Text style={styles.detailButtonText}>Detail dan keputusan</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      <Modal visible={Boolean(selected)} transparent animationType="slide" onRequestClose={() => { if (!processing) setSelected(null); }}>
        <View style={styles.overlay}><View style={[styles.modal, width >= 760 && styles.modalWide]}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={styles.modalTitle}>Detail Pengajuan</Text>
            {selected ? <>
              <Text style={styles.detailTitle}>{selected.judul}</Text>
              <Text style={styles.detailLine}>Mahasiswa: {selected.mahasiswa_nama || "-"}</Text>
              <Text style={styles.detailLine}>Email / NIM: {selected.mahasiswa_email || selected.mahasiswa_id}</Text>
              <Text style={styles.detailLine}>Kategori: {selected.kategori}</Text>
              <Text style={styles.detailLine}>Lokasi penyimpanan: {selected.lokasi}</Text>
              <Text style={styles.detailLine}>Nomor rak: {selected.nomor_rak || "-"}</Text>
              <Text style={styles.detailLine}>Nomor dokumen: {selected.nomor_dokumen || "-"}</Text>
              <Text style={styles.detailLine}>Tanggal dokumen: {selected.tanggal_dokumen || "-"}</Text>
              <Text style={styles.detailLine}>Deskripsi: {selected.deskripsi || "-"}</Text>
              <Text style={styles.detailLine}>Tanggal pengajuan: {formatDate(selected.created_at)}</Text>
              <TouchableOpacity style={styles.pdfButton} onPress={() => void openPdf(selected)}><Text style={styles.pdfText}>Buka Dokumen PDF</Text></TouchableOpacity>
              <Text style={styles.label}>Catatan Admin {selected.status === "Menunggu Persetujuan" ? "(alasan wajib untuk penolakan)" : ""}</Text>
              <TextInput style={styles.noteInput} value={catatan} onChangeText={setCatatan} multiline editable={selected.status === "Menunggu Persetujuan" && !processing} placeholder="Catatan atau alasan penolakan" placeholderTextColor={Colors.textMuted} />
              {selected.status === "Menunggu Persetujuan" ? <View style={styles.actions}>
                <TouchableOpacity disabled={processing} style={[styles.rejectButton, processing && styles.disabled]} onPress={() => decide("Ditolak")}>
                  <Text style={styles.actionText}>Tolak</Text>
                </TouchableOpacity>
                <TouchableOpacity disabled={processing} style={[styles.approveButton, processing && styles.disabled]} onPress={() => decide("Disetujui")}>
                  <Text style={styles.actionText}>Setujui</Text>
                </TouchableOpacity>
              </View> : <Text style={[styles.finalStatus, badgeStyle(selected.status)]}>Status final: {selected.status}</Text>}
            </> : null}
            {processing ? <ActivityIndicator color={Colors.primary} style={{ marginTop: 12 }} /> : null}
            <TouchableOpacity disabled={processing} onPress={() => setSelected(null)} style={styles.close}><Text style={styles.closeText}>Tutup</Text></TouchableOpacity>
          </ScrollView>
        </View></View>
      </Modal>
    </WebShell>
  );
}

function Stat({ value, label, color = Colors.primaryDark }: { value: number; label: string; color?: string }) {
  return <View style={styles.stat}><Text style={[styles.statValue, { color }]}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingBottom: 40 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  stat: { flexGrow: 1, flexBasis: 130, backgroundColor: Colors.surface, borderRadius: 9, borderWidth: 1, borderColor: Colors.border, padding: 14 },
  statValue: { fontSize: 24, fontWeight: "800" }, statLabel: { color: Colors.textSecondary, marginTop: 3, fontSize: 12 },
  filters: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 9, padding: 12, marginBottom: 12 },
  search: { height: 42, borderWidth: 1, borderColor: Colors.border, borderRadius: 7, paddingHorizontal: 10, color: Colors.text },
  tabs: { gap: 8, paddingTop: 10 }, tab: { borderWidth: 1, borderColor: Colors.border, borderRadius: 6, paddingVertical: 8, paddingHorizontal: 11 }, tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { color: Colors.textSecondary, fontSize: 12 }, tabTextActive: { color: Colors.white, fontWeight: "700" },
  empty: { backgroundColor: Colors.surface, padding: 18, borderRadius: 8, color: Colors.textSecondary },
  row: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 9, padding: 14, marginBottom: 9 },
  rowMain: { flexDirection: "row", alignItems: "flex-start", gap: 9 }, number: { color: Colors.textSecondary, fontWeight: "700", paddingTop: 2 },
  student: { color: Colors.text, fontSize: 13, fontWeight: "700" }, title: { color: Colors.primaryDark, fontSize: 15, fontWeight: "700", marginTop: 4 }, meta: { color: Colors.textSecondary, fontSize: 12, marginTop: 5 },
  badge: { overflow: "hidden", borderRadius: 5, paddingHorizontal: 8, paddingVertical: 5, fontSize: 10, fontWeight: "700", alignSelf: "flex-start" }, pending: { color: Colors.warning, backgroundColor: Colors.warningLight }, approved: { color: Colors.success, backgroundColor: Colors.successLight }, rejected: { color: Colors.danger, backgroundColor: Colors.dangerLight },
  detailButton: { alignSelf: "flex-end", marginTop: 12, paddingVertical: 8, paddingHorizontal: 11, backgroundColor: Colors.primaryLight, borderRadius: 6 }, detailButtonText: { color: Colors.primaryDark, fontWeight: "700", fontSize: 12 },
  overlay: { flex: 1, backgroundColor: "rgba(15, 23, 42, 0.48)", justifyContent: "center", padding: 16 }, modal: { backgroundColor: Colors.white, borderRadius: 12, padding: 19, maxHeight: "92%" }, modalWide: { width: 680, alignSelf: "center" },
  modalTitle: { color: Colors.primaryDark, fontSize: 19, fontWeight: "800", marginBottom: 15 }, detailTitle: { fontSize: 17, fontWeight: "700", color: Colors.text, marginBottom: 8 }, detailLine: { color: Colors.text, lineHeight: 21, marginBottom: 4 },
  pdfButton: { borderWidth: 1, borderColor: Colors.primary, borderRadius: 7, padding: 11, alignItems: "center", marginVertical: 12 }, pdfText: { color: Colors.primaryDark, fontWeight: "700" }, label: { color: Colors.text, fontWeight: "700", fontSize: 13, marginBottom: 6 },
  noteInput: { minHeight: 84, borderWidth: 1, borderColor: Colors.border, borderRadius: 7, padding: 10, color: Colors.text, textAlignVertical: "top" },
  actions: { flexDirection: "row", gap: 10, marginTop: 12 }, rejectButton: { flex: 1, minHeight: 44, backgroundColor: Colors.danger, justifyContent: "center", alignItems: "center", borderRadius: 7 }, approveButton: { flex: 1, minHeight: 44, backgroundColor: Colors.success, justifyContent: "center", alignItems: "center", borderRadius: 7 }, actionText: { color: Colors.white, fontWeight: "800" }, disabled: { opacity: 0.55 },
  finalStatus: { alignSelf: "flex-start", padding: 9, borderRadius: 5, overflow: "hidden", fontWeight: "700", marginTop: 12 }, close: { alignItems: "center", padding: 12, marginTop: 7 }, closeText: { color: Colors.primary, fontWeight: "700" },
});