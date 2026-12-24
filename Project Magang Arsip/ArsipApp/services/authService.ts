import AsyncStorage from "@react-native-async-storage/async-storage";
import { APP_CONFIG, DEMO_ACCOUNTS } from "@/constants/config";
import { supabase } from "@/services/supabase";
import type { SessionUser, UserRole } from "@/types/arsip";

export const resolveEmailByRole = (role: UserRole, identifier: string): string => {
  const clean = identifier.trim().toLowerCase();
  if (role === "Admin") return clean;
  if (role === "Mahasiswa") return `${clean}@${APP_CONFIG.domainMahasiswa}`;
  return `${clean}@${APP_CONFIG.domainDosen}`;
};

export const detectRoleFromUser = (
  userId?: string | null,
  email?: string | null
): UserRole => {
  if (userId === APP_CONFIG.adminUid) return "Admin";
  if (email?.toLowerCase().endsWith(`@${APP_CONFIG.domainDosen}`)) return "Dosen";
  return "Mahasiswa";
};

export const getCurrentSession = async (): Promise<SessionUser | null> => {
  const savedRaw = await AsyncStorage.getItem(APP_CONFIG.storageKeySession);
  if (savedRaw) {
    try {
      const parsed = JSON.parse(savedRaw) as SessionUser;
      if (parsed?.role && parsed?.identifier) {
        return parsed;
      }
    } catch {
      await AsyncStorage.removeItem(APP_CONFIG.storageKeySession);
    }
  }

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (!error && user) {
      const role = detectRoleFromUser(user.id, user.email);
      const session: SessionUser = {
        role,
        identifier:
          role === "Admin"
            ? APP_CONFIG.adminShortId
            : user.email?.split("@")[0] || user.id.slice(0, 8),
        displayName:
          role === "Admin"
            ? "Admin"
            : role === "Dosen"
            ? "Dosen"
            : "Mahasiswa",
        mode: "supabase",
        email: user.email,
      };
      await AsyncStorage.setItem(
        APP_CONFIG.storageKeySession,
        JSON.stringify(session)
      );
      return session;
    }
  } catch {
    // Offline or Supabase unavailable - remain unauthenticated
  }

  return null;
};

export const getCurrentRole = async (): Promise<UserRole | null> => {
  const session = await getCurrentSession();
  return session?.role ?? null;
};

export const isCurrentUserAdmin = async (): Promise<boolean> => {
  const session = await getCurrentSession();
  return session?.role === "Admin";
};

export const assertAdminAccess = async (): Promise<void> => {
  const isAdmin = await isCurrentUserAdmin();
  if (!isAdmin) {
    throw new Error("Hanya Admin yang dapat melakukan tindakan ini.");
  }
};

export const signInDemoRole = async (
  role: UserRole,
  customId?: string
): Promise<SessionUser> => {
  const preset = DEMO_ACCOUNTS[role];
  const cleanId = customId?.trim() || preset.id;
  const session: SessionUser = {
    role,
    identifier: cleanId,
    displayName:
      role === "Admin"
        ? "Admin"
        : customId?.trim() && customId.trim() !== preset.id
        ? `${role} ${customId.trim()}`
        : preset.displayName,
    mode: "demo",
    email: role === "Admin" ? "admin@siparsip.local" : `${cleanId}@siparsip.local`,
  };
  await AsyncStorage.setItem(APP_CONFIG.storageKeySession, JSON.stringify(session));
  return session;
};

export const signInWithRole = async (
  role: UserRole,
  identifier: string,
  password: string
): Promise<SessionUser> => {
  const cleanId = identifier.trim();

  // Check demo shortcut credentials first for instant local KP testing
  const demoPreset = DEMO_ACCOUNTS[role];
  const isAdminDemoMatch =
    role === "Admin" &&
    (cleanId === demoPreset.id ||
      cleanId.toLowerCase() === "admin" ||
      cleanId.toLowerCase() === "admin@siparsip.local");
  const isOtherDemoMatch =
    role !== "Admin" &&
    (cleanId === demoPreset.id || password === demoPreset.password);

  if ((isAdminDemoMatch && password === demoPreset.password) || isOtherDemoMatch) {
    return signInDemoRole(role, cleanId);
  }

  // Otherwise try live Supabase authentication
  try {
    const email = resolveEmailByRole(role, cleanId);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      throw new Error(
        "Email/NIM/NIDN atau password tidak sesuai. Gunakan tombol Masuk Mode Demo untuk mencoba data lokal."
      );
    }

    if (role === "Admin" && data.user.id !== APP_CONFIG.adminUid) {
      await supabase.auth.signOut();
      throw new Error("Akun ini bukan akun Admin.");
    }

    const session: SessionUser = {
      role,
      identifier:
        role === "Admin" ? APP_CONFIG.adminShortId : cleanId || data.user.id.slice(0, 8),
      displayName: role,
      mode: "supabase",
      email: data.user.email,
    };
    await AsyncStorage.setItem(APP_CONFIG.storageKeySession, JSON.stringify(session));
    return session;
  } catch (err) {
    if (err instanceof Error) throw err;
    throw new Error("Tidak dapat terhubung ke server Supabase.");
  }
};

export const switchDemoRole = async (role: UserRole): Promise<SessionUser> => {
  return signInDemoRole(role);
};

export const signOutUser = async (): Promise<void> => {
  const session = await getCurrentSession();
  await AsyncStorage.removeItem(APP_CONFIG.storageKeySession);
  if (session?.mode === "supabase") {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore sign-out network errors
    }
  }
};
