// app/auth/signup.jsx
import React, { useState } from "react";
import { SafeAreaView, Text, TextInput, TouchableOpacity, StyleSheet, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, Link } from "expo-router";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";

const AUTH_USER_KEY = "@auth_user_v1";
const AUTH_SESSION_KEY = "@auth_session_v1";

export default function SignUp() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);

  const handleSignUp = async () => {
    // basic validations
    if (!name || !email || !pw || !pw2) {
      Toast.show({ type: "error", text1: "Missing fields", text2: "Please fill in all fields." });
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      Toast.show({ type: "error", text1: "Invalid email" });
      return;
    }
    if (pw.length < 6) {
      Toast.show({ type: "error", text1: "Password not valid", text2: "Min 6 characters." });
      return;
    }
    if (pw !== pw2) {
      Toast.show({ type: "error", text1: "Password mismatch" });
      return;
    }

    const normalizedEmail = email.toLowerCase();

    // 🔎 NEW: check if this email is already registered
    try {
      const rawExisting = await AsyncStorage.getItem(AUTH_USER_KEY);
      if (rawExisting) {
        const existing = JSON.parse(rawExisting);
        if (existing?.email === normalizedEmail) {
          Toast.show({
            type: "info",
            text1: "Email already registered",
            text2: "Please sign in with this email.",
          });
          // optional: go straight to Sign In with the email prefilled via query param
          router.replace("/auth/signin");
          return;
        } else {
          // One-account-per-device model: block creating a second account
          Toast.show({
            type: "error",
            text1: "Account already exists",
            text2: "Sign out of the current account to register a new one.",
          });
          router.replace("/auth/signin");
          return;
        }
      }
    } catch {
      // ignore parse errors and continue
    }

    // save and auto-login
    const user = { name, email: normalizedEmail, password: pw };
    await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    await AsyncStorage.setItem(AUTH_SESSION_KEY, "true");
    Toast.show({ type: "success", text1: "Account created", text2: `Welcome, ${name}!` });
    router.replace("/");
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Create Account</Text>

      <TextInput
        style={styles.input}
        placeholder="Full name"
        value={name}
        onChangeText={setName}
        placeholderTextColor="#708398"
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        placeholderTextColor="#708398"
      />

      {/* Password with eye */}
      <View style={styles.inputWrap}>
        <TextInput
          style={[styles.input, { paddingRight: 44, marginBottom: 0 }]}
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

      {/* Confirm password with eye */}
      <View style={[styles.inputWrap, { marginTop: 10 }]}>
        <TextInput
          style={[styles.input, { paddingRight: 44, marginBottom: 0 }]}
          placeholder="Confirm password"
          secureTextEntry={!showPw2}
          value={pw2}
          onChangeText={setPw2}
          placeholderTextColor="#708398"
        />
        <TouchableOpacity
          style={styles.eyeBtn}
          onPress={() => setShowPw2((s) => !s)}
          accessibilityRole="button"
          accessibilityLabel={showPw2 ? "Hide password" : "Show password"}
        >
          <Ionicons name={showPw2 ? "eye-off" : "eye"} size={22} color="#9EB3C7" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={handleSignUp}>
        <Text style={styles.primaryBtnText}>Sign Up</Text>
      </TouchableOpacity>

      <Text style={{ color: "#B7C7D9", textAlign: "center", marginTop: 12 }}>
        Already have an account?{" "}
        <Link href="/auth/signin" style={{ color: "#3B82F6", fontWeight: "700" }}>
          Sign In
        </Link>
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#0B0F14", justifyContent: "center" },
  title: { fontSize: 24, fontWeight: "800", color: "#E6EEF8", marginBottom: 16, textAlign: "center" },

  inputWrap: { position: "relative" },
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

  primaryBtn: { backgroundColor: "#10B981", borderRadius: 12, paddingVertical: 12, alignItems: "center", marginTop: 14 },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
});
