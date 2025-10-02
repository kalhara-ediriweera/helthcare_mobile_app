import React, { useState } from "react";
import { SafeAreaView, Text, TextInput, TouchableOpacity, StyleSheet, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, Link } from "expo-router";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";

const AUTH_USER_KEY = "@auth_user_v1";
const AUTH_SESSION_KEY = "@auth_session_v1";

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);

  const handleSignIn = async () => {
    const raw = await AsyncStorage.getItem(AUTH_USER_KEY);
    if (!raw) {
      Toast.show({ type: "error", text1: "No account", text2: "Please sign up first." });
      return;
    }
    const user = JSON.parse(raw);
    if (user.email !== email.toLowerCase() || user.password !== pw) {
      Toast.show({ type: "error", text1: "Invalid credentials", text2: "Email or password is incorrect." });
      return;
    }
    await AsyncStorage.setItem(AUTH_SESSION_KEY, "true");
    Toast.show({ type: "success", text1: "Login successful" });
    router.replace("/");
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Sign In</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        placeholderTextColor="#708398"
      />

      {/* Password with eye icon */}
      <View style={styles.inputWrap}>
        <TextInput
          style={[styles.input, { paddingRight: 44 }]}
          placeholder="Password"
          secureTextEntry={!showPw}
          value={pw}
          onChangeText={setPw}
          placeholderTextColor="#708398"
        />
        <TouchableOpacity
          style={styles.eyeBtn}
          onPress={() => setShowPw((s) => !s)}
          accessibilityRole="button"
          accessibilityLabel={showPw ? "Hide password" : "Show password"}
        >
          <Ionicons name={showPw ? "eye-off" : "eye"} size={22} color="#9EB3C7" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={handleSignIn}>
        <Text style={styles.primaryBtnText}>Sign In</Text>
      </TouchableOpacity>

      <Text style={{ color: "#B7C7D9", textAlign: "center", marginTop: 12 }}>
        New here?{" "}
        <Link href="/auth/signup" style={{ color: "#3B82F6", fontWeight: "700" }}>
          Create an account
        </Link>
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#0B0F14", justifyContent: "center" },
  title: { fontSize: 24, fontWeight: "800", color: "#E6EEF8", marginBottom: 16, textAlign: "center" },

  inputWrap: { position: "relative", marginBottom: 10 },
  eyeBtn: {
    position: "absolute",
    right: 12,
    top: 12,
    height: 24,
    width: 24,
    alignItems: "center",
    justifyContent: "center",
  },

  input: {
    backgroundColor: "#121820",
    borderColor: "#1F2A36",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: "#E6EEF8",
    marginBottom: 10,
  },

  primaryBtn: { backgroundColor: "#3B82F6", borderRadius: 12, paddingVertical: 12, alignItems: "center", marginTop: 4 },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
});
