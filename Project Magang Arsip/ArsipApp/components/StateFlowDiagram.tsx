import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Colors } from "@/constants/colors";
import { getTicketStatusStyle } from "@/components/TicketStatusBadge";
import type { TiketStatus } from "@/types/arsip";

function StateNode({
  status,
  description,
  active,
}: {
  status: TiketStatus;
  description: string;
  active?: boolean;
}) {
  const palette = getTicketStatusStyle(status);
  return (
    <View
      style={[
        styles.node,
        {
          borderColor: active ? palette.text : Colors.borderLight,
          backgroundColor: active ? palette.bg : Colors.surfaceMuted,
        },
      ]}
    >
      <View
        style={[
          styles.nodeBadge,
          { backgroundColor: palette.bg, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.nodeBadgeText, { color: palette.text }]}>
          {status}
        </Text>
      </View>
      <Text style={styles.nodeDesc}>{description}</Text>
    </View>
  );
}

export function StateFlowDiagram({
  activeStatus,
}: {
  activeStatus?: TiketStatus;
}) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.heading}>ALUR STATE STATUS TIKET (MANAJEMEN TIKET)</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.row}>
          <StateNode
            status="DIAJUKAN"
            description="Saat mahasiswa / dosen buat tiket"
            active={activeStatus === "DIAJUKAN"}
          />
          <Ionicons name="arrow-forward" size={18} color={Colors.textMuted} />
          <StateNode
            status="DIPROSES"
            description="Admin meninjau & cek inventaris / arsip"
            active={activeStatus === "DIPROSES"}
          />
          <Ionicons name="arrow-forward" size={18} color={Colors.textMuted} />
          <View style={styles.branchCol}>
            <StateNode
              status="DISETUJUI"
              description="Disetujui admin"
              active={activeStatus === "DISETUJUI"}
            />
            <StateNode
              status="DITOLAK"
              description="Dengan alasan / catatan admin"
              active={activeStatus === "DITOLAK"}
            />
          </View>
          <Ionicons name="arrow-forward" size={18} color={Colors.textMuted} />
          <StateNode
            status="SELESAI"
            description="Barang diambil / arsip diakses"
            active={activeStatus === "SELESAI"}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 16,
  },
  heading: {
    fontSize: 12,
    fontWeight: "800",
    color: Colors.sidebarBg,
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 2,
  },
  branchCol: {
    gap: 8,
  },
  node: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    minWidth: 138,
    maxWidth: 170,
  },
  nodeBadge: {
    borderRadius: 6,
    borderWidth: 1,
    paddingVertical: 2,
    paddingHorizontal: 8,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  nodeBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  nodeDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 15,
  },
});
