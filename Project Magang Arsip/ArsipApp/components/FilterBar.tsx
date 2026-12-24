import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Colors } from "@/constants/colors";
import { KONDISI_FISIK_OPTIONS, STATUS_ARSIP_OPTIONS } from "@/constants/config";

type FilterBarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  categories: string[];
  selectedKategori: string;
  onSelectKategori: (value: string) => void;
  selectedStatus: string;
  onSelectStatus: (value: string) => void;
  selectedKondisi: string;
  onSelectKondisi: (value: string) => void;
};

export function FilterBar({
  search,
  onSearchChange,
  categories,
  selectedKategori,
  onSelectKategori,
  selectedStatus,
  onSelectStatus,
  selectedKondisi,
  onSelectKondisi,
}: FilterBarProps) {
  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Cari kode, judul, nomor dokumen, lokasi, atau rak..."
        placeholderTextColor={Colors.textMuted}
        style={styles.searchInput}
        value={search}
        onChangeText={onSearchChange}
      />

      <Text style={styles.label}>Kategori</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, selectedKategori === cat && styles.chipActive]}
            onPress={() => onSelectKategori(cat)}
          >
            <Text style={[styles.chipText, selectedKategori === cat && styles.chipTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>Status Arsip</Text>
      <View style={styles.chipWrap}>
        {["Semua", ...STATUS_ARSIP_OPTIONS].map((status) => (
          <TouchableOpacity
            key={status}
            style={[styles.chip, selectedStatus === status && styles.chipActive]}
            onPress={() => onSelectStatus(status)}
          >
            <Text style={[styles.chipText, selectedStatus === status && styles.chipTextActive]}>
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Kondisi Fisik</Text>
      <View style={styles.chipWrap}>
        {["Semua", ...KONDISI_FISIK_OPTIONS].map((kondisi) => (
          <TouchableOpacity
            key={kondisi}
            style={[styles.chip, selectedKondisi === kondisi && styles.chipActive]}
            onPress={() => onSelectKondisi(kondisi)}
          >
            <Text style={[styles.chipText, selectedKondisi === kondisi && styles.chipTextActive]}>
              {kondisi}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  searchInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: Colors.text,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 6,
  },
  chipScroll: {
    marginBottom: 10,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 10,
  },
  chip: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 13,
    marginRight: 7,
    marginBottom: 6,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  chipTextActive: {
    color: Colors.white,
  },
});
