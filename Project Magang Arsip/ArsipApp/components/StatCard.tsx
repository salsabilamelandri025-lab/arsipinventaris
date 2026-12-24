import { StyleSheet, Text, View } from "react-native";
import { Colors } from "@/constants/colors";

type StatCardProps = {
  value: number;
  label: string;
  accentColor?: string;
};

export function StatCard({ value, label, accentColor = Colors.primary }: StatCardProps) {
  return (
    <View style={styles.card}>
      <Text style={[styles.value, { color: accentColor }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.borderLight,
    elevation: 2,
  },
  value: {
    fontSize: 22,
    fontWeight: "bold",
  },
  label: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: "center",
  },
});
