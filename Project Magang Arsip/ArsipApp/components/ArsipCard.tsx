import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBadge } from "@/components/StatusBadge";
import { Colors } from "@/constants/colors";
import type { ArsipData } from "@/types/arsip";

type ArsipCardProps = {
  item: ArsipData;
  isAdmin?: boolean;
  onDetail: (item: ArsipData) => void;
  onEdit?: (item: ArsipData) => void;
  onDelete?: (item: ArsipData) => void;
};

export function ArsipCard({
  item,
  isAdmin = false,
  onDetail,
  onEdit,
  onDelete,
}: ArsipCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.kode}>{item.id}</Text>
        <StatusBadge label={item.kategori} variant="kategori" />
      </View>

      <Text style={styles.judul}>{item.judul}</Text>

      <Text style={styles.info}>
        Lokasi: {item.lokasi}
        {item.nomor_rak ? ` • ${item.nomor_rak}` : ""}
      </Text>

      {item.nomor_dokumen ? (
        <Text style={styles.info}>No. Dokumen: {item.nomor_dokumen}</Text>
      ) : null}

      <View style={styles.badgesRow}>
        <StatusBadge label={item.status_arsip || "Aktif"} variant="status" />
        <StatusBadge label={item.kondisi_fisik || "Baik"} variant="kondisi" />
        <View
          style={[
            styles.pdfChip,
            item.file_pdf ? styles.pdfReady : styles.pdfEmpty,
          ]}
        >
          <Text
            style={[
              styles.pdfChipText,
              { color: item.file_pdf ? Colors.success : Colors.textSecondary },
            ]}
          >
            {item.file_pdf ? "PDF Tersedia" : "Belum Ada PDF"}
          </Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.detailButton}
          onPress={() => onDetail(item)}
        >
          <Text style={styles.buttonText}>Detail</Text>
        </TouchableOpacity>

        {isAdmin && onEdit ? (
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => onEdit(item)}
          >
            <Text style={styles.buttonText}>Edit</Text>
          </TouchableOpacity>
        ) : null}

        {isAdmin && onDelete ? (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => onDelete(item)}
          >
            <Text style={styles.buttonText}>Hapus</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  kode: {
    fontSize: 14,
    fontWeight: "bold",
    color: Colors.primary,
  },
  judul: {
    fontSize: 17,
    fontWeight: "bold",
    color: Colors.text,
    marginTop: 8,
  },
  info: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  pdfChip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  pdfReady: {
    backgroundColor: Colors.successLight,
  },
  pdfEmpty: {
    backgroundColor: Colors.surfaceMuted,
  },
  pdfChipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  detailButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  editButton: {
    flex: 1,
    backgroundColor: Colors.warning,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  deleteButton: {
    flex: 1,
    backgroundColor: Colors.danger,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: Colors.white,
    fontWeight: "bold",
    fontSize: 13,
  },
});
