
import { APP_CONFIG } from "../constants/config";
import { supabase } from "./supabase";

export const signInAdmin = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error || !data.user) {
    throw new Error("Email atau password tidak sesuai.");
  }

  if (data.user.id !== APP_CONFIG.adminUid) {
    await supabase.auth.signOut();
    throw new Error(
      "Akses ditolak. Web ini hanya dapat diakses oleh Admin."
    );
  }

  return data.user;
};

export const getVerifiedAdminUser = async () => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || user.id !== APP_CONFIG.adminUid) {
    return null;
  }

  return user;
};

export const signOutAdmin = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};
