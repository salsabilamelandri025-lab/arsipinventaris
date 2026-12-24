import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { Colors } from "@/constants/colors";

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="(admin)/dashboard" />
        <Stack.Screen name="(admin)/arsip" />
        <Stack.Screen name="(admin)/form-arsip" />
        <Stack.Screen name="(admin)/inventaris" />
        <Stack.Screen name="(admin)/tiket" />
        <Stack.Screen name="(admin)/pengajuan" />
        <Stack.Screen name="(admin)/dummy-data" />
        <Stack.Screen name="(mahasiswa)/dashboard" />
        <Stack.Screen name="(mahasiswa)/pengajuan" />
        <Stack.Screen name="(dosen)/dashboard" />
        <Stack.Screen name="arsip/index" />
        <Stack.Screen name="arsip/[id]" />
        <Stack.Screen name="inventaris" />
        <Stack.Screen name="tiket" />
        <Stack.Screen name="pengaturan" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
