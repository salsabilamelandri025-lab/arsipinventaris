import { Ionicons } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { MetricCard } from "@/components/MetricCard";
import { WebShell } from "@/components/WebShell";
import { Colors } from "@/constants/colors";
import { APP_CONFIG } from "@/constants/config";
import { fetchArsipList, resetArsipDummy } from "@/services/arsipService";
import {
  fetchInventarisList,
  resetInventarisDummy,
} from "@/services/inventarisService";
import {
  fetchTiketList,
  resetAllDummyData,
  resetTiketDummy,
} from "@/services/tiketService";
import { showAlert, showConfirm } from "@/utils/alerts";

export default function AdminDummyDataScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [arsipCount, setArsipCount] = useState(0);
  const [invCount, setInvCount] = useState(0);
  const [tiketCount, setTiketCount] = useState(0);

  const loadCounts = useCallback(async () => {
    setLoading(true);
    try {
      const [arsip, inv, tiket] = await Promise.all([
        fetchArsipList(),
        fetchInventarisList(),
        fetchTiketList(),
      ]);
      setArsipCount(arsip.length);
      setInvCount(inv.length);
      setTiketCount(tiket.length);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadCounts();
    }, [loadCounts])
  );

  const handleReset = (
    label: string,
    action: () => Promise<unknown>
  ) => {
    showConfirm(
      `Reset ${label}`,
      `Semua perubahan lokal pada ${label} akan dikembalikan ke data awal Proyek KP. Lanjutkan?`,
      async () => {
        setBusy(true);
        try {
          await action();
          await loadCounts();
          showAlert("Berhasil", `${label} telah direset ke data dummy awal.`);
        } catch (err) {
          showAlert(
            "Gagal",
            err instanceof Error ? err.message : "Reset gagal dilakukan."
          );
        } finally {
          setBusy(false);
        }
      }
    );
  };

  return (
    <WebShell title="Kelola & Reset Data Dummy Lokal" roleHint="Admin">
      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 28 }} />
      ) : (
        <View style={[styles.metricsRow, !isDesktop && styles.metricsStack]}>
          <MetricCard
            title="Arsip Lokal"
            value={arsipCount}
            unit="Dokumen"
            subtitle="public.arsip / cache lokal"
            subtitleColor={Colors.textSecondary}
            icon="document-text-outline"
            tintBg="#E4EDF2"
            iconColor={Colors.roleAdmin}
          />
          <MetricCard
            title="Inventaris Lokal"
            value={invCount}
            unit="Jenis"
            subtitle="Data barang, kondisi & lokasi"
            subtitleColor={Colors.textSecondary}
            icon="briefcase-outline"
            tintBg="#E3F2F0"
            iconColor={Colors.primary}
          />
          <MetricCard
            title="Riwayat Tiket Lokal"
            value={tiketCount}
            unit="Tiket"
            subtitle="Simulasi state pengajuan"
            subtitleColor={Colors.textSecondary}
            icon="ticket-outline"
            tintBg="#EAEFF5"
            iconColor={Colors.roleDosen}
          />
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="server-outline" size={22} color={Colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Manajemen Data Dummy Lokal</Text>
            <Text style={styles.cardSub}>
              Data disimpan menggunakan penyimpanan lokal (AsyncStorage / localStorage
              di browser) sehingga semua alur CRUD &amp; status tiket dapat langsung
              didemokan.
            </Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <View style={styles.actionItem}>
            <Text style={styles.actionTitle}>Reset Data Arsip</Text>
            <Text style={styles.actionDesc}>
              Kembalikan 8 contoh dokumen arsip &amp; PDF (ARS-2024-001 s/d 008).
            </Text>
            <TouchableOpacity
              style={styles.outlineBtn}
              disabled={busy}
              onPress={() => handleReset("Data Arsip", resetArsipDummy)}
            >
              <Text style={styles.outlineBtnText}>Reset Arsip</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actionItem}>
            <Text style={styles.actionTitle}>Reset Data Inventaris</Text>
            <Text style={styles.actionDesc}>
              Kembalikan 8 contoh barang laboratorium &amp; ruang logistik.
            </Text>
            <TouchableOpacity
              style={styles.outlineBtn}
              disabled={busy}
              onPress={() => handleReset("Data Inventaris", resetInventarisDummy)}
            >
              <Text style={styles.outlineBtnText}>Reset Inventaris</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actionItem}>
            <Text style={styles.actionTitle}>Reset Riwayat Tiket</Text>
            <Text style={styles.actionDesc}>
              Kembalikan contoh tiket (#TK-0842, #TK-0839, #TK-0821, dll.).
            </Text>
            <TouchableOpacity
              style={styles.outlineBtn}
              disabled={busy}
              onPress={() => handleReset("Riwayat Tiket", resetTiketDummy)}
            >
              <Text style={styles.outlineBtnText}>Reset Tiket</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.dangerBtn}
          disabled={busy}
          onPress={() => handleReset("Semua Data Dummy Lokal", resetAllDummyData)}
        >
          {busy ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <Ionicons name="refresh-outline" size={18} color={Colors.white} />
              <Text style={styles.dangerBtnText}>
                Reset Semua Data Dummy ke Awal
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Informasi Integrasi Supabase</Text>
        <View style={styles.infoList}>
          <Text style={styles.infoItem}>
            • Bucket Storage PDF:{" "}
            <Text style={styles.mono}>{APP_CONFIG.pdfBucket}</Text>
          </Text>
          <Text style={styles.infoItem}>
            • Tabel Database Arsip: <Text style={styles.mono}>public.arsip</Text>
          </Text>
          <Text style={styles.infoItem}>
            • Admin UID: <Text style={styles.mono}>{APP_CONFIG.adminUid}</Text>
          </Text>
        </View>
      </View>
    </WebShell>
  );
}

const styles = StyleSheet.create({
  metricsRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  metricsStack: {
    flexDirection: "column",
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 16,
    gap: 16,
  },
  cardHeader: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: Colors.text,
  },
  cardSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
    marginTop: 3,
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  actionItem: {
    flex: 1,
    minWidth: 220,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 8,
  },
  actionTitle: {
    fontSize: 14.5,
    fontWeight: "700",
    color: Colors.text,
  },
  actionDesc: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 18,
    flex: 1,
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: "center",
    backgroundColor: Colors.surface,
  },
  outlineBtnText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "700",
  },
  dangerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.danger,
    paddingVertical: 12,
    borderRadius: 10,
  },
  dangerBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
  infoList: {
    gap: 6,
  },
  infoItem: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  mono: {
    fontWeight: "700",
    color: Colors.sidebarBg,
  },
});
