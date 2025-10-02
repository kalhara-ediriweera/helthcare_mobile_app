import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const FIRST_RUN_KEY = "@has_onboarded_v2";

export default function Screen3() {
  const router = useRouter();

  const markDoneThen = async (path) => {
    await AsyncStorage.setItem(FIRST_RUN_KEY, "true");
    router.replace(path);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ready to start?</Text>
      <Text style={styles.text}>Create an account or sign in to continue.</Text>

      <View style={{ gap: 12, width: "80%" }}>
        <TouchableOpacity style={[styles.btn, styles.primary]} onPress={() => markDoneThen("/auth/signup")}>
          <Text style={styles.primaryText}>Sign Up</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.secondary]} onPress={() => markDoneThen("/auth/signin")}>
          <Text style={styles.secondaryText}>Sign In</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.row, { marginTop: 24 }]}>
        <TouchableOpacity style={[styles.btn, styles.secondary]} onPress={() => router.replace("/onboarding/screen2")}>
          <Text style={styles.secondaryText}>Previous</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.ghost]} onPress={() => markDoneThen("/auth/signin")}>
          <Text style={styles.ghostText}>Skip</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, backgroundColor: "#0B0F14" },
  title: { fontSize: 26, fontWeight: "800", color: "#E6EEF8", marginBottom: 8, textAlign: "center" },
  text: { fontSize: 16, color: "#B7C7D9", textAlign: "center", marginBottom: 24 },
  row: { flexDirection: "row", gap: 12 },
  btn: { paddingVertical: 12, paddingHorizontal: 22, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  primary: { backgroundColor: "#10B981", borderColor: "#10B981" },
  primaryText: { color: "#fff", fontWeight: "700" },
  secondary: { backgroundColor: "transparent", borderColor: "#334155" },
  secondaryText: { color: "#9EB3C7", fontWeight: "700" },
  ghost: { backgroundColor: "transparent", borderColor: "transparent" },
  ghostText: { color: "#708398", fontWeight: "700" },
});
