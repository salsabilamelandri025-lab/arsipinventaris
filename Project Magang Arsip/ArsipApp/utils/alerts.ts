import { Alert, Platform } from "react-native";

export const showAlert = (title: string, message?: string) => {
  if (Platform.OS === "web") {
    const text = message ? `${title}\n\n${message}` : title;
    if (typeof window !== "undefined" && typeof window.alert === "function") {
      window.alert(text);
    }
    return;
  }
  Alert.alert(title, message);
};

export const showConfirm = (
  title: string,
  message: string,
  onConfirm: () => void | Promise<void>
) => {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && typeof window.confirm === "function") {
      const ok = window.confirm(`${title}\n\n${message}`);
      if (ok) void onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: "Batal", style: "cancel" },
    {
      text: "Lanjutkan",
      style: "destructive",
      onPress: () => void onConfirm(),
    },
  ]);
};
