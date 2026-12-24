import { useCallback, useState } from "react";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PdfActions } from "@/components/PdfActions";
import { StatusBadge } from "@/components/StatusBadge";
import { Colors } from "@/constants/colors";
import { fetchArsipById } from "@/services/arsipService";
import { isCurrentUserAdmin } from "@/services/authService";
import type { ArsipData } from "@/types/arsip";
import { formatTanggalIndo } from "@/utils/format";

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value || "-"}</Text>
    </View>
  );
}

export default function DetailArsipScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const arsipId = typeof params.id === "string" ? params.id : "";

  const [item, setItem] = useState<ArsipData | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const load = async () => {
        try {
          const [detail, admin] = await Promise.all([
            fetchArsipById(arsipId),
            isCurrentUserAdmin(),
          ]);
          if (active) {
            setItem(detail);
            setIsAdmin(admin);
          }
        } catch (error) {
          Alert.alert(
            "Gagal",
            error instanceof Error ? error.message : "Gagal memuat detail arsip."
          );
        } finally {
          if (active) setLoading(false);
        }
      };
      if (arsipId) void load();
      return () => {
        active = false;
      };
    }, [arsipId])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Data arsip tidak ditemukan.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.kode}>{item.id}</Text>
        <Text style={styles.judul}>{item.judul}</Text>

        <View style={styles.badges}>
          <StatusBadge label={item.kategori} variant="kategori" />
          <StatusBadge label={item.status_arsip || "Aktif"} variant="status" />
          <StatusBadge label={item.kondisi_fisik || "Baik"} variant="kondisi" />
        </View>

        <Text style={styles.sectionTitle}>Informasi Penyimpanan Inventaris</Text>
        <DetailRow label="Lokasi / Lemari" value={item.lokasi} />
        <DetailRow label="Nomor Rak" value={item.nomor_rak} />
        <DetailRow label="Tanggal Masuk" value={formatTanggalIndo(item.tanggal_masuk)} />

        <Text style={styles.sectionTitle}>Metadata Dokumen</Text>
        <DetailRow label="Nomor Dokumen" value={item.nomor_dokumen} />
        <DetailRow label="Tanggal Dokumen" value={formatTanggalIndo(item.tanggal_dokumen)} />
        <DetailRow label="Tanggal Diterima" value={formatTanggalIndo(item.tanggal_diterima)} />
        <DetailRow label="Deskripsi" value={item.deskripsi} />
      </View>

      <PdfActions
        item={item}
        isAdmin={isAdmin}
        onUpdated={(newPath) =>
          setItem((prev) => (prev ? { ...prev, file_pdf: newPath } : prev))
        }
      />

      {isAdmin ? (
        <TouchableOpacity
          style={styles.editButton}
          onPress={() =>
            router.push({
              pathname: "/(admin)/form-arsip",
              params: { id: item.id },
            })
          }
        >
          <Text style={styles.editButtonText}>Edit Data Arsip</Text>
        </TouchableOpacity>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 15,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 18,
    paddingBottom: 36,
    gap: 14,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  kode: {
    color: Colors.primary,
    fontWeight: "bold",
    fontSize: 14,
  },
  judul: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.primaryDark,
    marginTop: 4,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: Colors.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  row: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingVertical: 9,
  },
  rowLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  rowValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "600",
    marginTop: 2,
  },
  editButton: {
    backgroundColor: Colors.warning,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  editButtonText: {
    color: Colors.white,
    fontWeight: "bold",
    fontSize: 14,
  },
});
