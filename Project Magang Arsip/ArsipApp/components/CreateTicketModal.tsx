import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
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
} from "react-native";
import { Colors } from "@/constants/colors";
import { TIKET_JENIS_OPTIONS } from "@/constants/config";
import { createTiket } from "@/services/tiketService";
import type { TiketJenis } from "@/types/arsip";
import { showAlert } from "@/utils/alerts";

type CreateTicketModalProps = {
  visible: boolean;
  defaultJenis?: TiketJenis;
  defaultJudul?: string;
  defaultRefKode?: string | null;
  defaultRefTipe?: "arsip" | "inventaris" | null;
  onClose: () => void;
  onCreated: () => void;
};

export function CreateTicketModal({
  visible,
  defaultJenis = "Akses Arsip",
  defaultJudul = "",
  defaultRefKode = null,
  defaultRefTipe = null,
  onClose,
  onCreated,
}: CreateTicketModalProps) {
  const [jenis, setJenis] = useState<TiketJenis>(defaultJenis);
  const [judul, setJudul] = useState(defaultJudul);
  const [refKode, setRefKode] = useState(defaultRefKode || "");
  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setJenis(defaultJenis);
      setJudul(defaultJudul);
      setRefKode(defaultRefKode || "");
      setCatatan("");
    }
  }, [visible, defaultJenis, defaultJudul, defaultRefKode]);

  const handleSubmit = async () => {
    if (!judul.trim()) {
      showAlert("Peringatan", "Judul pengajuan tiket wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const created = await createTiket({
        judul: judul.trim(),
        jenis,
        referensi_kode: refKode.trim() || null,
        referensi_tipe:
          defaultRefTipe ||
          (jenis === "Peminjaman Alat" ? "inventaris" : "arsip"),
        catatan_pemohon: catatan.trim() || null,
      });
      showAlert(
        "Tiket Berhasil Dibuat",
        `Tiket ${created.nomor_tiket} telah dibuat dengan status DIAJUKAN dan dikirim ke antrean Admin.`
      );
      onCreated();
      onClose();
    } catch (err) {
      showAlert(
        "Gagal Membuat Tiket",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.dialog} onPress={(e) => e.stopPropagation()}>
          <View style={styles.header}>
            <View>
              <Text style={styles.kicker}>PENGAJUAN TIKET BARU</Text>
              <Text style={styles.title}>Buat Tiket Pengajuan</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
            <Text style={styles.label}>Jenis Pengajuan</Text>
            <View style={styles.jenisRow}>
              {TIKET_JENIS_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.jenisChip,
                    jenis === opt && styles.jenisChipActive,
                  ]}
                  onPress={() => setJenis(opt)}
                >
                  <Text
                    style={[
                      styles.jenisChipText,
                      jenis === opt && styles.jenisChipTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Judul Pengajuan *</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: Peminjaman Proyektor / Akses Laporan KP"
              placeholderTextColor={Colors.textMuted}
              value={judul}
              onChangeText={setJudul}
            />

            <Text style={styles.label}>Kode Arsip / Barang (Opsional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: ARS-2024-001 atau INV-LAB-002"
              placeholderTextColor={Colors.textMuted}
              value={refKode}
              onChangeText={setRefKode}
              autoCapitalize="characters"
            />

            <Text style={styles.label}>Keperluan / Catatan Pemohon</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Jelaskan keperluan peminjaman atau akses arsip..."
              placeholderTextColor={Colors.textMuted}
              value={catatan}
              onChangeText={setCatatan}
              multiline
              textAlignVertical="top"
            />

            <View style={styles.stateHint}>
              <Ionicons name="git-branch-outline" size={16} color={Colors.warning} />
              <Text style={styles.stateHintText}>
                Tiket akan dibuat otomatis dengan status{" "}
                <Text style={{ fontWeight: "800" }}>DIAJUKAN</Text> dan masuk ke
                antrean tinjauan Admin.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={() => void handleSubmit()}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <>
                  <Ionicons name="paper-plane-outline" size={15} color={Colors.white} />
                  <Text style={styles.submitText}>Kirim Tiket</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  dialog: {
    width: "100%",
    maxWidth: 540,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    maxHeight: 460,
  },
  bodyContent: {
    padding: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 6,
    marginTop: 8,
  },
  jenisRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 6,
  },
  jenisChip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 13,
    backgroundColor: Colors.surfaceMuted,
  },
  jenisChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  jenisChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  jenisChipTextActive: {
    color: Colors.white,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 13,
    fontSize: 14,
    color: Colors.text,
    backgroundColor: Colors.surfaceMuted,
  },
  textArea: {
    minHeight: 88,
  },
  stateHint: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 14,
    padding: 10,
    backgroundColor: Colors.warningLight,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.statusDiajukanBorder,
  },
  stateHintText: {
    flex: 1,
    fontSize: 12,
    color: Colors.warning,
    lineHeight: 17,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    backgroundColor: Colors.surfaceMuted,
  },
  cancelBtn: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  cancelText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: Colors.primary,
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 9,
  },
  submitText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.white,
  },
});
