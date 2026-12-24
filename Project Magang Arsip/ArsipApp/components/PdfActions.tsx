import { useState } from "react";
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Colors } from "@/constants/colors";
import { APP_CONFIG } from "@/constants/config";
import {
  createPdfSignedUrl,
  isDummyPdfPath,
  removePdfFromArsip,
  uploadPdfArsip,
} from "@/services/pdfService";
import type { ArsipData } from "@/types/arsip";
import { showAlert, showConfirm } from "@/utils/alerts";

type PdfActionsProps = {
  item: ArsipData;
  isAdmin: boolean;
  onUpdated: (newFilePath: string | null, sizeLabel?: string | null) => void;
  onPreviewDummy?: () => void;
};

export function PdfActions({
  item,
  isAdmin,
  onUpdated,
  onPreviewDummy,
}: PdfActionsProps) {
  const [busy, setBusy] = useState(false);

  const openPdf = async (forDownload: boolean) => {
    if (!item.file_pdf) return;
    if (isDummyPdfPath(item.file_pdf)) {
      if (onPreviewDummy) {
        onPreviewDummy();
      } else {
        showAlert(
          "Pratinjau Dummy Lokal",
          `File ${item.file_pdf} tersimpan secara lokal (mode demo KP).`
        );
      }
      return;
    }

    setBusy(true);
    try {
      const url = await createPdfSignedUrl(item.file_pdf, forDownload);
      await Linking.openURL(url);
    } catch (error) {
      showAlert(
        "Gagal",
        error instanceof Error ? error.message : "File PDF tidak dapat dibuka."
      );
    } finally {
      setBusy(false);
    }
  };

  const pickAndUpload = async () => {
    if (!isAdmin) return;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) return;
      const file = result.assets?.[0];
      if (!file) {
        showAlert("Peringatan", "File PDF tidak ditemukan.");
        return;
      }

      if (file.size && file.size > APP_CONFIG.maxPdfSizeBytes) {
        showAlert("Ukuran Terlalu Besar", "Ukuran PDF maksimal 10 MB.");
        return;
      }

      setBusy(true);
      const uploaded = await uploadPdfArsip(item.id, {
        uri: file.uri,
        name: file.name,
        mimeType: file.mimeType || "application/pdf",
        size: file.size,
      });
      onUpdated(uploaded.path, uploaded.sizeLabel);
      showAlert("Berhasil", "Dokumen PDF berhasil diunggah.");
    } catch (error) {
      showAlert(
        "Gagal",
        error instanceof Error ? error.message : "PDF gagal diunggah."
      );
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = () => {
    if (!isAdmin || !item.file_pdf) return;
    const filePath = item.file_pdf;
    showConfirm("Hapus PDF", "Yakin ingin menghapus dokumen PDF ini?", async () => {
      setBusy(true);
      try {
        await removePdfFromArsip(item.id, filePath);
        onUpdated(null, null);
        showAlert("Berhasil", "Dokumen PDF berhasil dihapus.");
      } catch (error) {
        showAlert(
          "Gagal",
          error instanceof Error ? error.message : "PDF gagal dihapus."
        );
      } finally {
        setBusy(false);
      }
    });
  };

  return (
    <View style={styles.box}>
      <Text style={styles.title}>Dokumen PDF (Storage: arsip-pdf)</Text>
      <Text style={styles.status}>
        {item.file_pdf
          ? `${item.pdf_size_label || "PDF Tersedia"} • ${item.file_pdf}`
          : "Belum ada dokumen PDF yang diunggah."}
      </Text>

      {busy ? (
        <ActivityIndicator color={Colors.primary} style={styles.loader} />
      ) : (
        <View style={styles.buttons}>
          {item.file_pdf ? (
            <>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: Colors.primary }]}
                onPress={() => void openPdf(false)}
              >
                <Text style={styles.buttonText}>Pratinjau / Lihat PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: Colors.success }]}
                onPress={() => void openPdf(true)}
              >
                <Text style={styles.buttonText}>Download PDF</Text>
              </TouchableOpacity>
            </>
          ) : null}

          {isAdmin ? (
            <>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: Colors.roleAdmin }]}
                onPress={() => void pickAndUpload()}
              >
                <Text style={styles.buttonText}>
                  {item.file_pdf ? "Ganti PDF" : "Upload PDF"}
                </Text>
              </TouchableOpacity>
              {item.file_pdf ? (
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: Colors.danger }]}
                  onPress={confirmDelete}
                >
                  <Text style={styles.buttonText}>Hapus PDF</Text>
                </TouchableOpacity>
              ) : null}
            </>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.sidebarBg,
  },
  status: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: 12,
  },
  loader: {
    marginVertical: 10,
  },
  buttons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: 13,
  },
});
