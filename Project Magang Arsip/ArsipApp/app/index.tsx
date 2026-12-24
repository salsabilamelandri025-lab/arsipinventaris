
import { useEffect } from "react";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  View,
} from "react-native";

import { Colors } from "@/constants/colors";
import {
  getCurrentRole,
  signOutUser,
} from "@/services/authService";

export default function Index() {
  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      try {
        const role = await getCurrentRole();

        if (!mounted) return;

        // Admin hanya menggunakan aplikasi Web.
        if (Platform.OS !== "web" && role === "Admin") {
          await signOutUser();

          if (mounted) {
            router.replace("/login");
          }

          return;
        }

        // Arahkan pengguna sesuai role.
        if (role === "Admin") {
          router.replace("/(admin)/dashboard");
        } else if (role === "Mahasiswa") {
          router.replace("/(mahasiswa)/dashboard");
        } else if (role === "Dosen") {
          router.replace("/(dosen)/dashboard");
        } else {
          router.replace("/login");
        }
      } catch (error) {
        console.log("Pemeriksaan sesi gagal:", error);

        if (mounted) {
          router.replace("/login");
        }
      }
    };

    void checkSession();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator
        size="large"
        color={Colors.primary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primarySoft,
    justifyContent: "center",
    alignItems: "center",
  },
});
