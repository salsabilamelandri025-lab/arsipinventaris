import { useCallback, useMemo, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { ArsipCard } from "@/components/ArsipCard";
import { FilterBar } from "@/components/FilterBar";
import { Colors } from "@/constants/colors";
import { fetchArsipList } from "@/services/arsipService";
import type { ArsipData } from "@/types/arsip";
import { filterDaftarArsip } from "@/utils/format";

export default function ArsipListScreen() {
  const [items, setItems] = useState<ArsipData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [kondisi, setKondisi] = useState("Semua");

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const load = async () => {
        try {
          const data = await fetchArsipList();
          if (active) setItems(data);
        } finally {
          if (active) setLoading(false);
        }
      };
      void load();
      return () => {
        active = false;
      };
    }, [])
  );

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((item) => item.kategori)))],
    [items]
  );

  const filtered = useMemo(
    () => filterDaftarArsip(items, search, kategori, status, kondisi),
    [items, search, kategori, status, kondisi]
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.counter}>
        Menampilkan {filtered.length} dari {items.length} arsip
      </Text>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        categories={categories}
        selectedKategori={kategori}
        onSelectKategori={setKategori}
        selectedStatus={status}
        onSelectStatus={setStatus}
        selectedKondisi={kondisi}
        onSelectKondisi={setKondisi}
      />

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : filtered.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Tidak ada arsip ditemukan</Text>
          <Text style={styles.emptySubtitle}>
            Sesuaikan kata kunci atau filter pencarian Anda.
          </Text>
        </View>
      ) : (
        filtered.map((item) => (
          <ArsipCard
            key={item.id}
            item={item}
            onDetail={(row) =>
              router.push({ pathname: "/arsip/[id]", params: { id: row.id } })
            }
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 18,
    paddingBottom: 36,
  },
  counter: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 10,
  },
  loader: {
    marginVertical: 28,
  },
  emptyBox: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 28,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.text,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: "center",
  },
});
