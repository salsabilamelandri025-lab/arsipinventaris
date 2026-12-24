import { useCallback, useEffect, useMemo, useState } from "react";
import { useFocusEffect } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import {
  ActivityIndicator,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { WebShell } from "@/components/WebShell";
import { Colors } from "@/constants/colors";
import { APP_CONFIG } from "@/constants/config";
import { fetchArsipList } from "@/services/arsipService";
import { createPdfSignedUrl } from "@/services/pdfService";
import { createPengajuanArsip, fetchPengajuanSaya } from "@/services/pengajuanArsipService";
import type { PengajuanArsipData } from "@/types/arsip";
import { showAlert } from "@/utils/alerts";

const DEFAULT_CATEGORIES = ["Akademik", "Administrasi", "Keuangan", "Kerja Praktik", "Kemahasiswaan", "Surat", "Umum", "Lainnya"];
const DEFAULT_LOCATIONS = ["Lemari A", "Lemari B", "Lemari C", "Lemari D", "Ruang Arsip"];
const DEFAULT_RACKS = ["Rak A-01", "Rak A-02", "Rak B-01", "Rak B-02", "Rak C-01", "Rak C-02"];

const formatDate = (value: string) => new Date(value).toLocaleDateString("id-ID", {
  day: "2-digit", month: "long", year: "numeric",
});

export default function PengajuanMahasiswaScreen() {
  const [items, setItems] = useState<PengajuanArsipData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [nomorRak, setNomorRak] = useState("");
  const [nomorDokumen, setNomorDokumen] = useState("");
  const [tanggalDokumen, setTanggalDokumen] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [pdfFile, setPdfFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [options, setOptions] = useState({ categories: DEFAULT_CATEGORIES, locations: DEFAULT_LOCATIONS, racks: DEFAULT_RACKS });
  const [selecting, setSelecting] = useState<"kategori" | "lokasi" | "rak" | null>(null);
  const [detail, setDetail] = useState<PengajuanArsipData | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await fetchPengajuanSaya());
    } catch (error) {
      showAlert("Gagal Memuat Pengajuan", error instanceof Error ? error.message : "Periksa koneksi Supabase.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  useEffect(() => {
    let active = true;
    void fetchArsipList().then((rows) => {
      if (!active) return;
      setOptions({
        categories: [...new Set([...DEFAULT_CATEGORIES, ...rows.map((row) => row.kategori).filter(Boolean)])],
        locations: [...new Set([...DEFAULT_LOCATIONS, ...rows.map((row) => row.lokasi).filter(Boolean)])],
        racks: [...new Set([...DEFAULT_RACKS, ...rows.map((row) => row.nomor_rak || "").filter(Boolean)])],
      });
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const choosePdf = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: "application/pdf", copyToCacheDirectory: true });
    if (result.canceled || !result.assets[0]) return;
    const file = result.assets[0];
    if (!file.name.toLowerCase().endsWith(".pdf") || (file.size && file.size > APP_CONFIG.maxPdfSizeBytes)) {
      showAlert("File Tidak Sesuai", "Pilih PDF dengan ukuran maksimal 10 MB.");
      return;
    }
    setPdfFile(file);
  };

  const submit = async () => {
    if (!judul.trim() || !kategori || !lokasi || !nomorRak || !pdfFile) {
      showAlert("Data Belum Lengkap", "Judul, kategori, lokasi, nomor rak, dan PDF wajib diisi.");
      return;
    }
    setSaving(true);
    try {
      await createPengajuanArsip({
        judul, kategori, lokasi, nomor_rak: nomorRak, nomor_dokumen: nomorDokumen,
        tanggal_dokumen: tanggalDokumen, deskripsi, file: pdfFile,
      });
      setJudul(""); setKategori(""); setLokasi(""); setNomorRak("");
      setNomorDokumen(""); setTanggalDokumen(""); setDeskripsi(""); setPdfFile(null);
      await load();
      showAlert("Pengajuan Terkirim", "Pengajuan arsip berhasil dikirim dan menunggu persetujuan Admin.");
    } catch (error) {
      showAlert("Gagal Mengirim", error instanceof Error ? error.message : "Terjadi kesalahan saat mengirim pengajuan.");
    } finally {
      setSaving(false);
    }
  };

  const showPdf = async (item: PengajuanArsipData) => {
    try {
      const url = await createPdfSignedUrl(item.file_pdf);
      await Linking.openURL(url);
    } catch (error) {
      showAlert("PDF Tidak Tersedia", error instanceof Error ? error.message : "Gagal membuka dokumen.");
    }
  };

  const selectOptions = useMemo(() => selecting === "kategori" ? options.categories : selecting === "lokasi" ? options.locations : options.racks, [options, selecting]);

  const selectField = (label: string, value: string, type: "kategori" | "lokasi" | "rak") => (
    <View style={styles.field}>
      <Text style={styles.label}>{label} *</Text>
      <TouchableOpacity style={styles.select} onPress={() => setSelecting(type)}>
        <Text style={value ? styles.value : styles.placeholder}>{value || `Pilih ${label.toLowerCase()}`}</Text>
        <Text style={styles.chevron}>⌄</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <WebShell title="Pengajuan Arsip" roleHint="Mahasiswa">
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.form}>
          <Text style={styles.heading}>Ajukan Arsip</Text>
          <Text style={styles.hint}>Isi data dokumen untuk ditinjau oleh Admin.</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Judul Arsip *</Text>
            <TextInput style={styles.input} value={judul} onChangeText={setJudul} placeholder="Masukkan judul dokumen" placeholderTextColor={Colors.textMuted} />
          </View>
          {selectField("Kategori", kategori, "kategori")}
          {selectField("Lokasi penyimpanan", lokasi, "lokasi")}
          {selectField("Nomor rak", nomorRak, "rak")}
          <View style={styles.field}>
            <Text style={styles.label}>Nomor Dokumen</Text>
            <TextInput style={styles.input} value={nomorDokumen} onChangeText={setNomorDokumen} placeholder="Nomor dokumen" placeholderTextColor={Colors.textMuted} />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Tanggal Dokumen</Text>
            <TextInput style={styles.input} value={tanggalDokumen} onChangeText={setTanggalDokumen} placeholder="YYYY-MM-DD" placeholderTextColor={Colors.textMuted} />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Deskripsi / Keterangan</Text>
            <TextInput style={[styles.input, styles.multiline]} value={deskripsi} onChangeText={setDeskripsi} multiline placeholder="Keterangan tambahan" placeholderTextColor={Colors.textMuted} />
          </View>
          <TouchableOpacity style={styles.fileButton} onPress={() => void choosePdf()}>
            <Text style={styles.fileButtonText}>{pdfFile ? `PDF: ${pdfFile.name}` : "Pilih dokumen PDF *"}</Text>
          </TouchableOpacity>
          <TouchableOpacity disabled={saving} style={[styles.submit, saving && styles.disabled]} onPress={() => void submit()}>
            {saving ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.submitText}>Kirim Pengajuan</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.historyHeader}>
          <Text style={styles.heading}>Riwayat Pengajuan</Text>
          <TouchableOpacity onPress={() => void load()}><Text style={styles.refresh}>Muat ulang</Text></TouchableOpacity>
        </View>
        {loading ? <ActivityIndicator color={Colors.primary} style={styles.loader} /> : items.length === 0 ? (
          <Text style={styles.empty}>Belum ada pengajuan arsip.</Text>
        ) : items.map((item) => (
          <TouchableOpacity key={item.id} style={styles.item} onPress={() => setDetail(item)}>
            <View style={styles.itemTop}>
              <Text style={styles.itemTitle} numberOfLines={2}>{item.judul}</Text>
              <Text style={[styles.badge, item.status === "Disetujui" ? styles.approved : item.status === "Ditolak" ? styles.rejected : styles.pending]}>{item.status}</Text>
            </View>
            <Text style={styles.itemMeta}>{formatDate(item.created_at)} · {item.kategori}</Text>
            {item.catatan_admin ? <Text style={styles.note}>Catatan Admin: {item.catatan_admin}</Text> : null}
            <Text style={styles.detailsLink}>Lihat detail</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal visible={Boolean(selecting)} transparent animationType="fade" onRequestClose={() => setSelecting(null)}>
        <View style={styles.overlay}><View style={styles.modal}>
          <Text style={styles.modalTitle}>Pilih {selecting === "rak" ? "Nomor Rak" : selecting}</Text>
          <ScrollView style={{ maxHeight: 360 }}>
            {selectOptions.map((option) => <TouchableOpacity key={option} style={styles.option} onPress={() => {
              if (selecting === "kategori") setKategori(option);
              if (selecting === "lokasi") setLokasi(option);
              if (selecting === "rak") setNomorRak(option);
              setSelecting(null);
            }}><Text style={styles.optionText}>{option}</Text></TouchableOpacity>)}
          </ScrollView>
          <TouchableOpacity onPress={() => setSelecting(null)} style={styles.close}><Text style={styles.closeText}>Tutup</Text></TouchableOpacity>
        </View></View>
      </Modal>

      <Modal visible={Boolean(detail)} transparent animationType="slide" onRequestClose={() => setDetail(null)}>
        <View style={styles.overlay}><View style={styles.modal}>
          <Text style={styles.modalTitle}>{detail?.judul}</Text>
          {detail ? <>
            <Text style={styles.detailText}>Status: {detail.status}</Text>
            <Text style={styles.detailText}>Kategori: {detail.kategori}</Text>
            <Text style={styles.detailText}>Lokasi / Rak: {detail.lokasi} / {detail.nomor_rak || "-"}</Text>
            <Text style={styles.detailText}>Nomor dokumen: {detail.nomor_dokumen || "-"}</Text>
            <Text style={styles.detailText}>Tanggal dokumen: {detail.tanggal_dokumen || "-"}</Text>
            <Text style={styles.detailText}>Tanggal pengajuan: {formatDate(detail.created_at)}</Text>
            <Text style={styles.detailText}>Deskripsi: {detail.deskripsi || "-"}</Text>
            <Text style={styles.detailText}>Catatan Admin: {detail.catatan_admin || "Belum ada catatan."}</Text>
            <TouchableOpacity style={styles.fileButton} onPress={() => void showPdf(detail)}><Text style={styles.fileButtonText}>Buka PDF</Text></TouchableOpacity>
          </> : null}
          <TouchableOpacity onPress={() => setDetail(null)} style={styles.close}><Text style={styles.closeText}>Tutup</Text></TouchableOpacity>
        </View></View>
      </Modal>
    </WebShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingBottom: 40, gap: 20 },
  form: { backgroundColor: Colors.surface, borderRadius: 12, padding: 20, borderWidth: 1, borderColor: Colors.border },
  heading: { color: Colors.primaryDark, fontSize: 20, fontWeight: "700" },
  hint: { color: Colors.textSecondary, marginTop: 5, marginBottom: 16 },
  field: { marginBottom: 13 },
  label: { color: Colors.text, fontSize: 13, fontWeight: "600", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, minHeight: 44, paddingHorizontal: 12, color: Colors.text, backgroundColor: Colors.white },
  multiline: { minHeight: 90, paddingTop: 10, textAlignVertical: "top" },
  select: { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, minHeight: 44, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  value: { color: Colors.text }, placeholder: { color: Colors.textMuted }, chevron: { color: Colors.textSecondary, fontSize: 18 },
  fileButton: { borderWidth: 1, borderColor: Colors.primary, borderRadius: 8, padding: 12, alignItems: "center", marginTop: 2 },
  fileButtonText: { color: Colors.primaryDark, fontWeight: "600", textAlign: "center" },
  submit: { backgroundColor: Colors.primary, borderRadius: 8, minHeight: 46, justifyContent: "center", alignItems: "center", marginTop: 12 },
  disabled: { opacity: 0.6 }, submitText: { color: Colors.white, fontWeight: "700" },
  historyHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  refresh: { color: Colors.primary, fontWeight: "600" }, loader: { margin: 24 }, empty: { color: Colors.textSecondary, backgroundColor: Colors.surface, padding: 18, borderRadius: 8 },
  item: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 10, padding: 15, marginTop: 10 },
  itemTop: { flexDirection: "row", justifyContent: "space-between", gap: 10 }, itemTitle: { flex: 1, fontWeight: "700", color: Colors.text, fontSize: 15 },
  badge: { overflow: "hidden", borderRadius: 5, paddingHorizontal: 8, paddingVertical: 5, fontSize: 11, fontWeight: "700", alignSelf: "flex-start" },
  pending: { color: Colors.warning, backgroundColor: Colors.warningLight }, approved: { color: Colors.success, backgroundColor: Colors.successLight }, rejected: { color: Colors.danger, backgroundColor: Colors.dangerLight },
  itemMeta: { color: Colors.textSecondary, marginTop: 8, fontSize: 12 }, note: { color: Colors.text, marginTop: 8 }, detailsLink: { color: Colors.primary, marginTop: 10, fontWeight: "600" },
  overlay: { flex: 1, backgroundColor: "rgba(15, 23, 42, 0.45)", justifyContent: "center", padding: 18 },
  modal: { backgroundColor: Colors.white, borderRadius: 12, padding: 20, maxHeight: "88%" }, modalTitle: { color: Colors.primaryDark, fontSize: 18, fontWeight: "700", marginBottom: 14 },
  option: { paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: Colors.borderLight }, optionText: { color: Colors.text }, close: { alignItems: "center", padding: 12, marginTop: 10 }, closeText: { color: Colors.primary, fontWeight: "700" },
  detailText: { color: Colors.text, marginBottom: 9, lineHeight: 20 },
});