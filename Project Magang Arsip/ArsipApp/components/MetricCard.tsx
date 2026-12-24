import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Colors } from "@/constants/colors";

type MetricCardProps = {
  title: string;
  value: number | string;
  unit?: string;
  subtitle: string;
  subtitleColor?: string;
  icon: keyof typeof Ionicons.glyphMap;
  tintBg?: string;
  iconColor?: string;
};

export function MetricCard({
  title,
  value,
  unit,
  subtitle,
  subtitleColor = Colors.success,
  icon,
  tintBg = "#E8F0F4",
  iconColor = "#3A5A6D",
}: MetricCardProps) {
  return (
    <View style={styles.card}>
      <View style={[styles.decorativeArc, { backgroundColor: tintBg }]} />
      <View style={styles.textCol}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.valueRow}>
          <Text style={styles.value}>{value}</Text>
          {unit ? <Text style={styles.unit}>{unit}</Text> : null}
        </View>
        <Text style={[styles.subtitle, { color: subtitleColor }]}>{subtitle}</Text>
      </View>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={26} color={iconColor} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 220,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  decorativeArc: {
    position: "absolute",
    right: -18,
    top: -18,
    width: 112,
    height: 112,
    borderRadius: 56,
    opacity: 0.75,
  },
  textCol: {
    flex: 1,
    zIndex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    flexWrap: "wrap",
  },
  value: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.5,
  },
  unit: {
    fontSize: 18,
    fontWeight: "700",
    color: "#334155",
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 5,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
    marginLeft: 10,
  },
});
