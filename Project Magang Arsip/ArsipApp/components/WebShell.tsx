import { Ionicons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { type ReactNode, useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { Colors } from "@/constants/colors";
import { APP_CONFIG } from "@/constants/config";
import { getCurrentSession, signOutUser } from "@/services/authService";
import type { SessionUser, UserRole } from "@/types/arsip";
import { showAlert, showConfirm } from "@/utils/alerts";

type NavItem = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
  match: (path: string) => boolean;
};

const getNavItems = (role: UserRole): NavItem[] => {
  if (role === "Admin") {
    return [
      {
        key: "dashboard",
        label: "Dashboard",
        icon: "grid-outline",
        route: "/(admin)/dashboard",
        match: (p) => p.includes("/(admin)/dashboard") || p === "/dashboard",
      },
      {
        key: "arsip",
        label: "Arsip PDF",
        icon: "document-text-outline",
        route: "/(admin)/arsip",
        match: (p) => p.includes("/(admin)/arsip") || p.includes("/(admin)/form-arsip") || p.startsWith("/arsip"),
      },
      {
        key: "pengajuan-arsip",
        label: "Pengajuan Arsip",
        icon: "document-attach-outline",
        route: "/(admin)/pengajuan",
        match: (p) => p.includes("/(admin)/pengajuan"),
      },
      {
        key: "inventaris",
        label: "Data Inventaris",
        icon: "briefcase-outline",
        route: "/(admin)/inventaris",
        match: (p) => p.includes("/(admin)/inventaris"),
      },
      {
        key: "tiket",
        label: "Tiket Pengajuan",
        icon: "ticket-outline",
        route: "/(admin)/tiket",
        match: (p) => p.includes("/(admin)/tiket"),
      },
      {
        key: "dummy",
        label: "Data Dummy Lokal",
        icon: "server-outline",
        route: "/(admin)/dummy-data",
        match: (p) => p.includes("/dummy-data"),
      },
      {
        key: "pengaturan",
        label: "Pengaturan",
        icon: "settings-outline",
        route: "/pengaturan",
        match: (p) => p.includes("/pengaturan"),
      },
    ];
  }

  const dashRoute =
    role === "Dosen" ? "/(dosen)/dashboard" : "/(mahasiswa)/dashboard";

  return [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: "grid-outline",
      route: dashRoute,
      match: (p) => p.includes("/dashboard"),
    },
    {
      key: "arsip",
      label: "Arsip PDF",
      icon: "document-text-outline",
      route: "/arsip",
      match: (p) => p.startsWith("/arsip"),
    },
    ...(role === "Mahasiswa" ? [{
      key: "pengajuan-arsip",
      label: "Pengajuan Arsip",
      icon: "document-attach-outline" as const,
      route: "/(mahasiswa)/pengajuan",
      match: (p: string) => p.includes("/(mahasiswa)/pengajuan"),
    }] : []),
    {
      key: "inventaris",
      label: "Data Inventaris",
      icon: "briefcase-outline",
      route: "/inventaris",
      match: (p) => p.startsWith("/inventaris"),
    },
    {
      key: "tiket",
      label: "Tiket Saya",
      icon: "ticket-outline",
      route: "/tiket",
      match: (p) => p.startsWith("/tiket"),
    },
    {
      key: "pengaturan",
      label: "Pengaturan",
      icon: "settings-outline",
      route: "/pengaturan",
      match: (p) => p.includes("/pengaturan"),
    },
  ];
};

type WebShellProps = {
  title: string;
  roleHint?: UserRole;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  headerRight?: ReactNode;
  children: ReactNode;
};

export function WebShell({
  title,
  roleHint,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Cari arsip, barang, atau nomor tiket...",
  headerRight,
  children,
}: WebShellProps) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;
  const pathname = usePathname();
  const [session, setSession] = useState<SessionUser | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void getCurrentSession().then((res) => {
      if (active) setSession(res);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  const activeRole: UserRole = session?.role || roleHint || "Admin";
  const navItems = getNavItems(activeRole);

  const userSubtitle = session
    ? session.role === "Admin"
      ? `(${session.identifier}...)`
      : session.role === "Mahasiswa"
      ? `(NIM: ${session.identifier})`
      : `(NIDN: ${session.identifier})`
    : "(demo)";

  const userShortBottom = session
    ? `${session.role}: ${session.identifier}`
    : `${activeRole}: demo`;

  const handleLogout = () => {
    showConfirm("Keluar Sistem", "Yakin ingin keluar dari SIPARSIP?", async () => {
      try {
        await signOutUser();
        router.replace("/login");
      } catch (err) {
        showAlert(
          "Gagal Keluar",
          err instanceof Error ? err.message : "Terjadi kesalahan."
        );
      }
    });
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <View style={styles.sidebarInner}>
      {/* Brand header */}
      <View style={styles.brandRow}>
        <View style={styles.brandIcon}>
          <Ionicons name="archive-outline" size={22} color={Colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.brandName}>{APP_CONFIG.appName}</Text>
          <Text style={styles.brandSub}>{APP_CONFIG.appSubtitle}</Text>
        </View>
      </View>

      {/* Navigation list */}
      <View style={styles.navList}>
        {navItems.map((item) => {
          const isActive = item.match(pathname);
          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.navItem, isActive && styles.navItemActive]}
              onPress={() => {
                onNavigate?.();
                router.push(item.route as never);
              }}
            >
              <Ionicons
                name={item.icon}
                size={19}
                color={isActive ? Colors.white : Colors.sidebarText}
              />
              <Text
                style={[styles.navLabel, isActive && styles.navLabelActive]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Bottom user chip */}
      <View style={styles.sidebarFooter}>
        <TouchableOpacity
          style={styles.sidebarUserChip}
          onPress={() => {
            onNavigate?.();
            router.push("/pengaturan");
          }}
        >
          <View style={styles.sidebarAvatar}>
            <Ionicons name="person" size={16} color={Colors.sidebarBg} />
          </View>
          <Text style={styles.sidebarUserText} numberOfLines={1}>
            {userShortBottom}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.sidebarLogoutBtn}
          onPress={() => {
            onNavigate?.();
            handleLogout();
          }}
        >
          <Ionicons name="log-out-outline" size={18} color="#94A3B8" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      {/* Desktop Left Sidebar */}
      {isDesktop ? (
        <View style={styles.sidebar}>{renderSidebarContent()}</View>
      ) : null}

      {/* Mobile Slide Drawer Modal */}
      {!isDesktop ? (
        <Modal
          visible={drawerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setDrawerOpen(false)}
        >
          <Pressable
            style={styles.drawerBackdrop}
            onPress={() => setDrawerOpen(false)}
          >
            <Pressable
              style={styles.drawerPanel}
              onPress={(e) => e.stopPropagation()}
            >
              {renderSidebarContent(() => setDrawerOpen(false))}
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}

      {/* Main content area */}
      <View style={styles.mainArea}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.topBarLeft}>
            {!isDesktop ? (
              <TouchableOpacity
                style={styles.menuBtn}
                onPress={() => setDrawerOpen(true)}
              >
                <Ionicons name="menu" size={22} color={Colors.sidebarBg} />
              </TouchableOpacity>
            ) : null}
            <Text style={styles.pageTitle} numberOfLines={1}>
              {title}
            </Text>
          </View>

          <View style={styles.topBarRight}>
            {isDesktop && onSearchChange ? (
              <View style={styles.topSearchWrap}>
                <Ionicons name="search" size={16} color={Colors.textMuted} />
                <TextInput
                  style={styles.topSearchInput}
                  placeholder={searchPlaceholder}
                  placeholderTextColor={Colors.textMuted}
                  value={searchValue}
                  onChangeText={onSearchChange}
                />
              </View>
            ) : null}

            {headerRight}

            {isDesktop ? (
              <View style={styles.iconActions}>
                <TouchableOpacity
                  style={styles.topIconBtn}
                  onPress={() =>
                    showAlert(
                      "Kalender",
                      new Date().toLocaleDateString("id-ID", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    )
                  }
                >
                  <Ionicons
                    name="calendar-outline"
                    size={18}
                    color={Colors.textSecondary}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.topIconBtn}
                  onPress={() =>
                    router.push(
                      (activeRole === "Admin" ? "/(admin)/tiket" : "/tiket") as never
                    )
                  }
                >
                  <Ionicons
                    name="notifications-outline"
                    size={18}
                    color={Colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.userProfileChip}
              onPress={() => router.push("/pengaturan")}
            >
              <View style={styles.profileAvatar}>
                <Ionicons name="person" size={16} color={Colors.white} />
              </View>
              <View style={isDesktop ? undefined : { maxWidth: 96 }}>
                <Text style={styles.profileRole} numberOfLines={1}>
                  {activeRole}
                </Text>
                <Text style={styles.profileSub} numberOfLines={1}>
                  {userSubtitle}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Scrollable body */}
        <ScrollView
          style={styles.bodyScroll}
          contentContainerStyle={[
            styles.bodyContent,
            !isDesktop && styles.bodyContentMobile,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: Colors.background,
  },
  sidebar: {
    width: 224,
    backgroundColor: Colors.sidebarBg,
    borderRightWidth: 1,
    borderRightColor: Colors.sidebarBorder,
  },
  sidebarInner: {
    flex: 1,
    paddingTop: 20,
    paddingHorizontal: 12,
    paddingBottom: 14,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 8,
    paddingBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: Colors.sidebarBorder,
    marginBottom: 14,
  },
  brandIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.sidebarHover,
    borderWidth: 1,
    borderColor: "#385167",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  brandSub: {
    color: Colors.sidebarMuted,
    fontSize: 11,
    marginTop: 1,
  },
  navList: {
    flex: 1,
    gap: 4,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 9,
  },
  navItemActive: {
    backgroundColor: Colors.sidebarActive,
  },
  navLabel: {
    color: Colors.sidebarText,
    fontSize: 13.5,
    fontWeight: "600",
  },
  navLabelActive: {
    color: Colors.white,
    fontWeight: "700",
  },
  sidebarFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.sidebarBorder,
  },
  sidebarUserChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  sidebarAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  sidebarUserText: {
    flex: 1,
    color: Colors.sidebarText,
    fontSize: 12,
    fontWeight: "600",
  },
  sidebarLogoutBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  drawerBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    flexDirection: "row",
  },
  drawerPanel: {
    width: 248,
    height: "100%",
    backgroundColor: Colors.sidebarBg,
  },
  mainArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingHorizontal: 22,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  topBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  topBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  topSearchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    height: 38,
    width: 270,
  },
  topSearchInput: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
    paddingVertical: 0,
  },
  iconActions: {
    flexDirection: "row",
    gap: 4,
  },
  topIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  userProfileChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRadius: 999,
  },
  profileAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.sidebarBg,
    alignItems: "center",
    justifyContent: "center",
  },
  profileRole: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Colors.text,
  },
  profileSub: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  bodyScroll: {
    flex: 1,
  },
  bodyContent: {
    padding: 22,
    paddingBottom: 40,
    maxWidth: 1320,
    width: "100%",
    alignSelf: "center",
  },
  bodyContentMobile: {
    padding: 14,
    paddingBottom: 92,
  },
});
