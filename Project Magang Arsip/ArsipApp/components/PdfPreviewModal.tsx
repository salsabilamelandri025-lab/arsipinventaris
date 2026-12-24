import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "@/constants/colors";
import { createPdfSignedUrl, isDummyPdfPath } from "@/services/pdfService";
import type { ArsipData } from "@/types/arsip";
import { formatTanggalIndo, getArsipPdfLabel } from "@/utils/format";

type PdfPreviewModalProps = {
  visible: boolean;
  item: ArsipData | null;
  onClose: () => void;
  onRequestTicket?: (item: ArsipData) => void;
  onOpenDetail?: (item: ArsipData) => void;
};

export function PdfPreviewModal({
  visible,
  item,
  onClose,
  onRequestTicket,
  onOpenDetail,
}: PdfPreviewModalProps) {
  const [loading, setLoading] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isDummy = isDummyPdfPath(item?.file_pdf);

  useEffect(() => {
    if (!visible || !item?.file_pdf || isDummy) {
      setSignedUrl(null);
      setErrorMsg(null);
      return;
    }

    let active = true;
    const loadUrl = async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const url = await createPdfSignedUrl(item.file_pdf!, false);
        if (active) setSignedUrl(url);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Gagal memuat tautan PDF."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadUrl();
    return () => {
      active = false;
    };
  }, [visible, item?.file_pdf, isDummy]);

  if (!item) return null;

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
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>PRATINJAU DOKUMEN • {item.id}</Text>
              <Text style={styles.title} numberOfLines={1}>
                {item.judul}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
            {loading ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.mutedText}>Memuat pratinjau PDF...</Text>
              </View>
            ) : !item.file_pdf ? (
              <View style={styles.centerBox}>
                <Ionicons
                  name="document-outline"
                  size={48}
                  color={Colors.textMuted}
                />
                <Text style={styles.emptyTitle}>Belum ada berkas PDF</Text>
                <Text style={styles.mutedText}>
                  Admin dapat mengunggah dokumen PDF di halaman detail arsip.
                </Text>
              </View>
            ) : signedUrl && Platform.OS === "web" ? (
              <View style={styles.iframeBox}>
                <iframe
                  src={signedUrl}
                  title={item.judul}
                  style={{ width: "100%", height: 420, border: "none", borderRadius: 10 }}
                />
              </View>
            ) : (
              <View style={styles.mockPdfSheet}>
                <View style={styles.mockPdfTop}>
                  <View style={styles.mockIconWrap}>
                    <Ionicons name="document-text" size={28} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.mockBadge}>
                      {isDummy ? "SIMULASI PDF LOKAL (public.arsip)" : "SUPABASE STORAGE: arsip-pdf"}
                    </Text>
                    <Text style={styles.mockFileName} numberOfLines={1}>
                      {item.file_pdf}
                    </Text>
                    <Text style={styles.mockMeta}>
                      {getArsipPdfLabel(item)} • Kategori: {item.kategori}
                    </Text>
                  </View>
                </View>

                <View style={styles.mockDivider} />

                <Text style={styles.mockDocTitle}>{item.judul}</Text>
                <Text style={styles.mockDocMeta}>
                  Kode Arsip: {item.id}  |  No. Dokumen: {item.nomor_dokumen || "-"}
                </Text>
                <Text style={styles.mockDocMeta}>
                  Lokasi: {item.lokasi} ({item.nomor_rak || "-"})  |  Tgl. Dokumen:{" "}
                  {formatTanggalIndo(item.tanggal_dokumen)}
                </Text>

                <View style={styles.mockParagraph}>
                  <Text style={styles.mockBodyText}>
                    {item.deskripsi ||
                      "Dokumen arsip resmi inventaris universitas yang tersimpan dalam sistem SIPARSIP."}
                  </Text>
                </View>

                {errorMsg ? (
                  <Text style={styles.errorText}>{errorMsg}</Text>
                ) : (
                  <View style={styles.infoNote}>
                    <Ionicons
                      name="information-circle-outline"
                      size={16}
                      color={Colors.primary}
                    />
                    <Text style={styles.infoNoteText}>
                      Ini adalah pratinjau cepat metadata berkas dummy lokal. Pada mode
                      Supabase, file PDF asli dimuat langsung dari bucket{" "}
                      <Text style={{ fontWeight: "700" }}>arsip-pdf</Text>.
                    </Text>
                  </View>
                )}
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            {onRequestTicket ? (
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => {
                  onClose();
                  onRequestTicket(item);
                }}
              >
                <Ionicons name="ticket-outline" size={16} color={Colors.primary} />
                <Text style={styles.secondaryBtnText}>Ajukan Tiket Akses</Text>
              </TouchableOpacity>
            ) : null}

            {onOpenDetail ? (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => {
                  onClose();
                  onOpenDetail(item);
                }}
              >
                <Text style={styles.primaryBtnText}>Buka Detail Arsip</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.primaryBtn} onPress={onClose}>
                <Text style={styles.primaryBtnText}>Tutup</Text>
              </TouchableOpacity>
            )}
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
    maxWidth: 680,
    maxHeight: "88%",
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: 12,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "700",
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
  centerBox: {
    paddingVertical: 40,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  mutedText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  iframeBox: {
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  mockPdfSheet: {
    backgroundColor: "#FAFBFD",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 20,
  },
  mockPdfTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  mockIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  mockBadge: {
    fontSize: 10,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  mockFileName: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
    marginTop: 2,
  },
  mockMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  mockDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  mockDocTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: Colors.sidebarBg,
    marginBottom: 6,
  },
  mockDocMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 3,
  },
  mockParagraph: {
    marginTop: 14,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  mockBodyText: {
    fontSize: 13,
    color: Colors.text,
    lineHeight: 20,
  },
  infoNote: {
    marginTop: 14,
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
    padding: 10,
  },
  infoNoteText: {
    flex: 1,
    fontSize: 12,
    color: Colors.primaryDark,
    lineHeight: 17,
  },
  errorText: {
    marginTop: 10,
    fontSize: 12,
    color: Colors.danger,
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
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 9,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 9,
    justifyContent: "center",
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.white,
  },
});
