import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatCard } from "@/components/StatCard";
import { Colors } from "@/constants/colors";
import { APP_CONFIG } from "@/constants/config";
import { fetchArsipList } from "@/services/arsipService";
import { signOutUser } from "@/services/authService";
import { hitungStatistikArsip } from "@/utils/format";

export default function DashboardMahasiswa() {
  const [total, setTotal] = useState(0);
  const [aktif, setAktif] = useState(0);
  const [denganPdf, setDenganPdf] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const load = async () => {
        const data = await fetchArsipList();
        if (!active) return;
        const stats = hitungStatistikArsip(data);
        setTotal(stats.total);
        setAktif(stats.aktif);
        setDenganPdf(stats.denganPdf);
      };
      void load();
      return () => {
        active = false;
      };
    }, [])
  );

  const handleLogout = async () => {
    try {
      await signOutUser();
      router.replace("/login");
    } catch (error) {
      Alert.alert(
        "Gagal Keluar",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.brand}>{APP_CONFIG.appName}</Text>
      <Text style={styles.role}>Dashboard Mahasiswa</Text>
      <Text style={styles.subtitle}>
        Akses cepat pencarian arsip inventaris, lokasi rak, dan dokumen PDF
      </Text>

      <View style={styles.statsRow}>
        <StatCard value={total} label="Total Arsip" />
        <StatCard value={aktif} label="Aktif" accentColor={Colors.success} />
        <StatCard value={denganPdf} label="Ber-PDF" accentColor={Colors.info} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Menu Mahasiswa</Text>
        <Text style={styles.description}>
          Lihat daftar arsip inventaris, cari berdasarkan judul/kode, filter
          kategori/status/kondisi, serta lihat dan download dokumen PDF.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("/arsip")}
        >
          <Text style={styles.buttonText}>Lihat Daftar Arsip</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={() => router.push("/(mahasiswa)/pengajuan")}
        >
          <Text style={styles.buttonText}>Pengajuan Arsip</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logout} onPress={() => void handleLogout()}>
        <Text style={styles.logoutText}>Keluar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primarySoft,
  },
  content: {
    padding: 22,
    paddingTop: 64,
    paddingBottom: 36,
  },
  brand: {
    color: Colors.primary,
    fontWeight: "bold",
    fontSize: 15,
    letterSpacing: 2,
  },
  role: {
    fontSize: 27,
    fontWeight: "bold",
    color: Colors.primaryDark,
    marginTop: 10,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginTop: 6,
    marginBottom: 22,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  card: {
    backgroundColor: Colors.surface,
    padding: 22,
    borderRadius: 18,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: Colors.primaryDark,
  },
  description: {
    color: Colors.textSecondary,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 20,
    fontSize: 14,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: Colors.white,
    fontWeight: "bold",
    fontSize: 14,
  },
  secondaryButton: {
    marginTop: 10,
    backgroundColor: Colors.primaryDark,
  },
  logout: {
    alignSelf: "center",
    padding: 16,
    marginTop: 16,
  },
  logoutText: {
    color: Colors.danger,
    fontWeight: "bold",
    fontSize: 15,
  },
});
