// app/index.jsx
import React, { useEffect, useState } from "react";
import {
  View, ActivityIndicator, SafeAreaView, Text, TextInput,
  TouchableOpacity, FlatList, StyleSheet, Keyboard
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import Toast from "react-native-toast-message";

const FIRST_RUN_KEY = "@has_onboarded_v2";     // bump to v2 so onboarding shows once for you now
const AUTH_USER_KEY = "@auth_user_v1";
const AUTH_SESSION_KEY = "@auth_session_v1";
const STORAGE_KEY = "@health_calc_history_v1";

// --- BMI screen (with Sign Out + toasts) ---
function BMIScreen() {
  const router = useRouter();
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [bmi, setBmi] = useState(null);
  const [category, setCategory] = useState("");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setHistory(JSON.parse(raw));
      } catch {}
    })();
  }, []);

  const saveHistory = async (list) => {
    try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {}
  };

  const getBmiCategory = (b) => (b < 18.5 ? "Underweight" : b < 25 ? "Normal" : b < 30 ? "Overweight" : "Obese");

  const onCalculate = () => {
    const h = parseFloat(heightCm);
    const w = parseFloat(weightKg);
    if (!h || !w || h <= 0 || w <= 0) {
      Toast.show({ type: "error", text1: "Invalid input", text2: "Enter valid height & weight." });
      return;
    }
    const meters = h / 100;
    const rounded = Math.round((w / (meters * meters)) * 10) / 10;
    const cat = getBmiCategory(rounded);
    setBmi(rounded);
    setCategory(cat);

    const entry = {
      id: Date.now().toString(),
      heightCm: h,
      weightKg: w,
      bmi: rounded,
      category: cat,
      ts: new Date().toISOString(),
    };
    const next = [entry, ...history].slice(0, 20);
    setHistory(next);
    saveHistory(next);
    Keyboard.dismiss();
    Toast.show({ type: "success", text1: "Calculated", text2: `BMI ${rounded} — ${cat}` });
  };

  const onClearInputs = () => { setHeightCm(""); setWeightKg(""); setBmi(null); setCategory(""); };

  const onDeleteItem = (id) => {
    const next = history.filter((x) => x.id !== id);
    setHistory(next);
    saveHistory(next);
    Toast.show({ type: "info", text1: "Deleted entry" });
  };

  const onClearHistory = async () => {
    setHistory([]);
    await saveHistory([]);
    Toast.show({ type: "info", text1: "History cleared" });
  };

  const signOut = async () => {
    await AsyncStorage.removeItem(AUTH_SESSION_KEY);
    Toast.show({ type: "info", text1: "Signed out" });
    router.replace("/auth/signin");
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>BMI {item.bmi} — {item.category}</Text>
      <Text style={styles.cardSub}>{item.weightKg} kg • {item.heightCm} cm</Text>
      <Text style={styles.cardDate}>{new Date(item.ts).toLocaleString()}</Text>
      <TouchableOpacity style={styles.deleteBtn} onPress={() => onDeleteItem(item.id)}>
        <Text style={styles.deleteBtnText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.header}>BMI Calculator</Text>
        <TouchableOpacity onPress={signOut} style={styles.signOutBtn}>
          <Text style={styles.signOutText}>Sign out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputRow}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Height (cm)</Text>
          <TextInput value={heightCm} onChangeText={setHeightCm} inputMode="decimal" placeholder="e.g. 170" style={styles.input} />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Weight (kg)</Text>
          <TextInput value={weightKg} onChangeText={setWeightKg} inputMode="decimal" placeholder="e.g. 65" style={styles.input} />
        </View>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.primaryBtn} onPress={onCalculate}><Text style={styles.primaryBtnText}>Calculate BMI</Text></TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={onClearInputs}><Text style={styles.secondaryBtnText}>Clear</Text></TouchableOpacity>
      </View>

      {bmi !== null && (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>Result</Text>
          <Text style={styles.resultValue}>BMI: {bmi}</Text>
          <Text style={styles.resultCategory}>Category: {category}</Text>
          <Text style={{ color: "#B7C7D9", marginTop: 6 }}>{bmi} ({category}) - {weightKg}kg/{heightCm}cm</Text>
        </View>
      )}

      <View style={styles.historyHeaderRow}>
        <Text style={styles.historyHeader}>History</Text>
        {history.length > 0 && <TouchableOpacity onPress={onClearHistory}><Text style={styles.clearAll}>Clear all</Text></TouchableOpacity>}
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.empty}>No history yet.</Text>}
        contentContainerStyle={history.length === 0 && { flex: 1, justifyContent: "center" }}
      />
    </SafeAreaView>
  );
}

// --- Index decides Onboarding/Auth/BMI ---
export default function Index() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [showBMI, setShowBMI] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const hasOnboarded = await AsyncStorage.getItem(FIRST_RUN_KEY);
        const hasSession = await AsyncStorage.getItem(AUTH_SESSION_KEY);
        if (!mounted) return;

        if (!hasOnboarded) {
          router.replace("/onboarding/screen1");
        } else if (!hasSession) {
          router.replace("/auth/signin");
        } else {
          setShowBMI(true);
        }
      } catch {
        setShowBMI(true);
      } finally {
        if (mounted) setReady(true);
      }
    })();
    return () => { mounted = false; };
  }, []);

  if (!ready) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator size="large" /></View>;
  }
  return showBMI ? <BMIScreen /> : null;
}

// --- styles ---
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#0B0F14" },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  header: { fontSize: 22, fontWeight: "700", color: "#E6EEF8" },
  signOutBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: "#334155" },
  signOutText: { color: "#9EB3C7", fontWeight: "600" },

  inputRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  inputGroup: { flex: 1 },
  label: { color: "#9EB3C7", marginBottom: 6 },
  input: { backgroundColor: "#121820", borderColor: "#1F2A36", borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, color: "#E6EEF8" },

  actionsRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  primaryBtn: { flex: 1, backgroundColor: "#3B82F6", paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
  secondaryBtn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: "#334155", backgroundColor: "transparent" },
  secondaryBtnText: { color: "#9EB3C7", fontWeight: "600" },

  resultBox: { backgroundColor: "#0F1720", borderColor: "#1E293B", borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 },
  resultTitle: { color: "#9EB3C7", marginBottom: 4 },
  resultValue: { color: "#E6EEF8", fontSize: 18, fontWeight: "700" },
  resultCategory: { color: "#B7C7D9", marginTop: 2 },

  historyHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  historyHeader: { color: "#E6EEF8", fontSize: 18, fontWeight: "700" },
  clearAll: { color: "#EF4444", fontWeight: "600" },
  empty: { textAlign: "center", color: "#71839A" },

  card: { backgroundColor: "#0F1720", borderColor: "#1E293B", borderWidth: 1, borderRadius: 14, padding: 12, marginVertical: 6 },
  cardTitle: { color: "#E6EEF8", fontWeight: "700", marginBottom: 2 },
  cardSub: { color: "#B7C7D9" },
  cardDate: { color: "#7C8DA1", fontSize: 12, marginTop: 6 },
  deleteBtn: { marginTop: 8, alignSelf: "flex-start", borderColor: "#334155", borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  deleteBtnText: { color: "#9EB3C7", fontWeight: "600" },
});
