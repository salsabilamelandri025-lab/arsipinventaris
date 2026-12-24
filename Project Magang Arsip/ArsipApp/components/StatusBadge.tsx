import { StyleSheet, Text, View } from "react-native";
import { Colors } from "@/constants/colors";

type StatusBadgeProps = {
  label: string;
  variant?: "kategori" | "status" | "kondisi";
};

export function StatusBadge({ label, variant = "kategori" }: StatusBadgeProps) {
  let bg: string = Colors.primaryLight;
  let color: string = Colors.primary;

  if (variant === "status") {
    if (label === "Aktif") {
      bg = Colors.successLight;
      color = Colors.success;
    } else {
      bg = Colors.dangerLight;
      color = Colors.danger;
    }
  } else if (variant === "kondisi") {
    if (label === "Baik") {
      bg = Colors.infoLight;
      color = Colors.info;
    } else if (label === "Rusak Ringan") {
      bg = Colors.warningLight;
      color = Colors.warning;
    } else {
      bg = Colors.dangerLight;
      color = Colors.danger;
    }
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  text: {
    fontSize: 11,
    fontWeight: "700",
  },
});
