import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "@/constants/colors";
import { TIKET_STATUS_OPTIONS } from "@/constants/config";
import type { TiketStatus } from "@/types/arsip";

export const getTicketStatusStyle = (status: TiketStatus) => {
  switch (status) {
    case "DIAJUKAN":
      return {
        bg: Colors.statusDiajukanBg,
        text: Colors.statusDiajukanText,
        border: Colors.statusDiajukanBorder,
      };
    case "DIPROSES":
      return {
        bg: Colors.statusDiprosesBg,
        text: Colors.statusDiprosesText,
        border: Colors.statusDiprosesBorder,
      };
    case "DISETUJUI":
      return {
        bg: Colors.statusDisetujuiBg,
        text: Colors.statusDisetujuiText,
        border: Colors.statusDisetujuiBorder,
      };
    case "DITOLAK":
      return {
        bg: Colors.statusDitolakBg,
        text: Colors.statusDitolakText,
        border: Colors.statusDitolakBorder,
      };
    case "SELESAI":
      return {
        bg: Colors.statusSelesaiBg,
        text: Colors.statusSelesaiText,
        border: Colors.statusSelesaiBorder,
      };
  }
};

export function TicketStatusBadge({
  status,
  compact = false,
}: {
  status: TiketStatus;
  compact?: boolean;
}) {
  const palette = getTicketStatusStyle(status);
  return (
    <View
      style={[
        styles.badge,
        compact && styles.badgeCompact,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          compact && styles.badgeTextCompact,
          { color: palette.text },
        ]}
      >
        {status}
      </Text>
    </View>
  );
}

export function StatusFilterPills({
  selected,
  onSelect,
  titleCase = false,
}: {
  selected: string;
  onSelect: (value: string) => void;
  titleCase?: boolean;
}) {
  const formatLabel = (status: string) => {
    if (!titleCase || status === "Semua") return status;
    return status.charAt(0) + status.slice(1).toLowerCase();
  };

  return (
    <View style={styles.pillRow}>
      <TouchableOpacity
        style={[
          styles.pill,
          selected === "Semua" ? styles.pillAllActive : styles.pillAllIdle,
        ]}
        onPress={() => onSelect("Semua")}
      >
        <Text
          style={[
            styles.pillText,
            { color: selected === "Semua" ? Colors.white : Colors.textSecondary },
          ]}
        >
          Semua
        </Text>
      </TouchableOpacity>

      {TIKET_STATUS_OPTIONS.map((status) => {
        const palette = getTicketStatusStyle(status);
        const isActive = selected === status;
        return (
          <TouchableOpacity
            key={status}
            style={[
              styles.pill,
              {
                backgroundColor: isActive ? palette.text : palette.bg,
                borderColor: isActive ? palette.text : palette.border,
              },
            ]}
            onPress={() => onSelect(status)}
          >
            <Text
              style={[
                styles.pillText,
                { color: isActive ? Colors.white : palette.text },
              ]}
            >
              {formatLabel(status)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  badgeCompact: {
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  badgeTextCompact: {
    fontSize: 10,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillAllActive: {
    backgroundColor: "#334155",
    borderColor: "#334155",
  },
  pillAllIdle: {
    backgroundColor: Colors.surfaceMuted,
    borderColor: Colors.border,
  },
  pillText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
