import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

export default function Screen2() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Simple & Fast</Text>
      <Text style={styles.text}>Enter height & weight—see BMI instantly.</Text>

      <View style={styles.row}>
        <TouchableOpacity style={[styles.btn, styles.secondary]} onPress={() => router.replace("/onboarding/screen1")}>
          <Text style={styles.secondaryText}>Previous</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.primary]} onPress={() => router.replace("/onboarding/screen3")}>
          <Text style={styles.primaryText}>Next</Text>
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
  btn: { paddingVertical: 12, paddingHorizontal: 22, borderRadius: 12, borderWidth: 1 },
  primary: { backgroundColor: "#3B82F6", borderColor: "#3B82F6" },
  primaryText: { color: "#fff", fontWeight: "700" },
  secondary: { backgroundColor: "transparent", borderColor: "#334155" },
  secondaryText: { color: "#9EB3C7", fontWeight: "700" },
});
