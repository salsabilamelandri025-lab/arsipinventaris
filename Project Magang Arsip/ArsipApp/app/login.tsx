import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { router } from "expo-router";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { Colors } from "@/constants/colors";
import { APP_CONFIG, DEMO_ACCOUNTS, USER_ROLES } from "@/constants/config";
import { signInDemoRole, signInWithRole } from "@/services/authService";
import type { UserRole } from "@/types/arsip";
import { showAlert } from "@/utils/alerts";

export default function LoginScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [role, setRole] = useState<UserRole>("Admin");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigateByRole = (targetRole: UserRole) => {
    if (targetRole === "Admin") {
      router.replace("/(admin)/dashboard");
    } else if (targetRole === "Dosen") {
      router.replace("/(dosen)/dashboard");
    } else {
      router.replace("/(mahasiswa)/dashboard");
    }
  };

  const handleLogin = async () => {
    if (!identifier.trim() || !password) {
      showAlert(
        "Peringatan",
        "NIM / ID Pengguna dan kata sandi wajib diisi. Atau gunakan tombol Masuk Cepat Demo di bawah."
      );
      return;
    }

    setLoading(true);
    try {
      const session = await signInWithRole(role, identifier, password);
      navigateByRole(session.role);
    } catch (error) {
      showAlert(
        "Login Gagal",
        error instanceof Error
          ? error.message
          : "Tidak dapat menghubungkan ke server."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (targetRole: UserRole) => {
    setLoading(true);
    try {
      const session = await signInDemoRole(targetRole);
      navigateByRole(session.role);
    } finally {
      setLoading(false);
    }
  };

  const roleColor =
    role === "Admin"
      ? Colors.roleAdmin
      : role === "Dosen"
      ? Colors.roleDosen
      : Colors.roleMahasiswa;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.shell, isWide && styles.shellWide]}>
          {/* Left decorative panel on wide web screens */}
          {isWide ? (
            <View style={styles.brandPanel}>
              <View style={styles.brandPanelBadge}>
                <Ionicons name="archive-outline" size={28} color={Colors.white} />
              </View>
              <Text style={styles.panelBrand}>{APP_CONFIG.appName}</Text>
              <Text style={styles.panelTitle}>
                Sistem Inventaris & Pengarsipan Digital Universitas
              </Text>
              <Text style={styles.panelDesc}>
                Mendukung alur kerja Mahasiswa, Dosen, dan Admin lengkap dengan
                manajemen berkas PDF, stok inventaris, pengajuan tiket, dan data
                dummy lokal untuk demo Proyek Kerja Praktik (KP).
              </Text>

              <View style={styles.flowPreview}>
                <Text style={styles.flowPreviewTitle}>ALUR STATUS TIKET</Text>
                <View style={styles.flowChips}>
                  <View style={[styles.flowChip, { backgroundColor: Colors.statusDiajukanBg }]}>
                    <Text style={[styles.flowChipText, { color: Colors.statusDiajukanText }]}>
                      DIAJUKAN
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
                  <View style={[styles.flowChip, { backgroundColor: Colors.statusDiprosesBg }]}>
                    <Text style={[styles.flowChipText, { color: Colors.statusDiprosesText }]}>
                      DIPROSES
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
                  <View style={[styles.flowChip, { backgroundColor: Colors.statusDisetujuiBg }]}>
                    <Text style={[styles.flowChipText, { color: Colors.statusDisetujuiText }]}>
                      DISETUJUI
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
                  <View style={[styles.flowChip, { backgroundColor: Colors.statusSelesaiBg }]}>
                    <Text style={[styles.flowChipText, { color: Colors.statusSelesaiText }]}>
                      SELESAI
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.panelFoot}>
                Integrasi: Supabase Storage &apos;arsip-pdf&apos; &amp; public.arsip
              </Text>
            </View>
          ) : null}

          {/* Login Form Card (matching Image 2 mobile mockup) */}
          <View style={styles.card}>
            <View style={styles.emblemBox}>
              <Ionicons name="shield-checkmark-outline" size={30} color="#64748B" />
            </View>

            <Text style={styles.logo}>{APP_CONFIG.appName}</Text>
            <Text style={styles.heading}>Masuk ke Sistem</Text>
            <Text style={styles.subtitle}>{APP_CONFIG.appProjectLabel}</Text>

            {/* Role tabs */}
            <View style={styles.roleRow}>
              {USER_ROLES.map((item) => {
                const active = role === item;
                return (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.roleTab,
                      active && {
                        backgroundColor: Colors.primaryLight,
                        borderColor: Colors.primary,
                      },
                    ]}
                    onPress={() => setRole(item)}
                  >
                    <Text
                      style={[
                        styles.roleTabText,
                        active && { color: Colors.primary, fontWeight: "700" },
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>NIM / ID Pengguna</Text>
            <TextInput
              style={styles.input}
              placeholder={
                role === "Admin"
                  ? "Masukkan ID Admin / Email"
                  : role === "Mahasiswa"
                  ? "Masukkan NIM"
                  : "Masukkan NIDN"
              }
              placeholderTextColor={Colors.textMuted}
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              keyboardType={role === "Admin" ? "email-address" : "default"}
            />

            <Text style={styles.label}>Kata Sandi / Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="••••••••••"
                placeholderTextColor={Colors.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={19}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.optionsRow}>
              <TouchableOpacity
                style={styles.rememberRow}
                onPress={() => setRememberMe(!rememberMe)}
              >
                <Ionicons
                  name={rememberMe ? "checkbox" : "square-outline"}
                  size={18}
                  color={rememberMe ? Colors.primary : Colors.textMuted}
                />
                <Text style={styles.rememberText}>Ingat saya</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  showAlert(
                    "Bantuan Kata Sandi",
                    `Akun demo lokal:\n• Admin: ${DEMO_ACCOUNTS.Admin.id} / ${DEMO_ACCOUNTS.Admin.password}\n• Mahasiswa: ${DEMO_ACCOUNTS.Mahasiswa.id} / ${DEMO_ACCOUNTS.Mahasiswa.password}\n• Dosen: ${DEMO_ACCOUNTS.Dosen.id} / ${DEMO_ACCOUNTS.Dosen.password}`
                  )
                }
              >
                <Text style={styles.forgotText}>Lupa kata sandi?</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => void handleLogin()}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.loginText}>MASUK</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.roleFooterHint}>
              Masuk sebagai: Mahasiswa, Dosen, atau Admin
            </Text>

            {/* Quick demo login section (matching flowchart: Verifikasi & Load Data Dummy Lokal -> Pilih Role) */}
            <View style={styles.demoDivider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>PILIH ROLE (DEMO DATA LOKAL)</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.demoBtns}>
              <TouchableOpacity
                style={[styles.demoBtn, { borderColor: Colors.roleMahasiswa }]}
                onPress={() => void handleQuickDemo("Mahasiswa")}
                disabled={loading}
              >
                <Ionicons name="school-outline" size={16} color={Colors.roleMahasiswa} />
                <Text style={[styles.demoBtnText, { color: Colors.roleMahasiswa }]}>
                  Mahasiswa
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.demoBtn, { borderColor: Colors.roleAdmin }]}
                onPress={() => void handleQuickDemo("Admin")}
                disabled={loading}
              >
                <Ionicons name="shield-outline" size={16} color={Colors.roleAdmin} />
                <Text style={[styles.demoBtnText, { color: Colors.roleAdmin }]}>
                  Admin
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.demoBtn, { borderColor: Colors.roleDosen }]}
                onPress={() => void handleQuickDemo("Dosen")}
                disabled={loading}
              >
                <Ionicons name="person-outline" size={16} color={Colors.roleDosen} />
                <Text style={[styles.demoBtnText, { color: Colors.roleDosen }]}>
                  Dosen
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.demoNote, { color: roleColor }]}>
              Tip: Klik salah satu tombol role di atas untuk langsung masuk & memuat
              data dummy lokal (Arsip, Inventaris, Tiket).
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  shell: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 4,
  },
  shellWide: {
    maxWidth: 940,
    flexDirection: "row",
  },
  brandPanel: {
    flex: 1.05,
    backgroundColor: Colors.sidebarBg,
    padding: 40,
    justifyContent: "space-between",
  },
  brandPanelBadge: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: Colors.sidebarActive,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  panelBrand: {
    color: "#7DD3DF",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 2.2,
  },
  panelTitle: {
    color: Colors.white,
    fontSize: 27,
    fontWeight: "800",
    lineHeight: 35,
    marginTop: 12,
  },
  panelDesc: {
    color: "#CBD5E1",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 14,
  },
  flowPreview: {
    marginTop: 28,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  flowPreviewTitle: {
    color: "#94A3B8",
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  flowChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  flowChip: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  flowChipText: {
    fontSize: 10,
    fontWeight: "800",
  },
  panelFoot: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 28,
  },
  card: {
    flex: 1,
    padding: 32,
    backgroundColor: Colors.surface,
  },
  emblemBox: {
    width: 60,
    height: 60,
    borderRadius: 14,
    backgroundColor: "#E8EDF2",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 12,
  },
  logo: {
    fontSize: 17,
    fontWeight: "800",
    color: Colors.primary,
    textAlign: "center",
    letterSpacing: 1.5,
  },
  heading: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    marginTop: 6,
  },
  subtitle: {
    color: Colors.textSecondary,
    textAlign: "center",
    fontSize: 13,
    marginTop: 4,
    marginBottom: 18,
  },
  roleRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  roleTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    backgroundColor: Colors.surfaceMuted,
  },
  roleTabText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  label: {
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 6,
    marginTop: 10,
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 13,
    fontSize: 14,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingLeft: 13,
    paddingRight: 8,
    backgroundColor: Colors.surface,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14,
    color: Colors.text,
  },
  eyeBtn: {
    padding: 6,
  },
  optionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  rememberText: {
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  forgotText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: Colors.primary,
  },
  loginButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 18,
  },
  loginText: {
    color: Colors.white,
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 1,
  },
  roleFooterHint: {
    color: Colors.textMuted,
    textAlign: "center",
    fontSize: 12,
    marginTop: 12,
  },
  demoDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
    marginBottom: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.borderLight,
  },
  dividerText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textMuted,
    letterSpacing: 0.6,
  },
  demoBtns: {
    flexDirection: "row",
    gap: 8,
  },
  demoBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    backgroundColor: Colors.surfaceMuted,
  },
  demoBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  demoNote: {
    fontSize: 11.5,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 16,
  },
});
