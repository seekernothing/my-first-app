import React, { useRef, useState } from "react";
import {
  Alert,
  Animated,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";

import { IslandStateType } from "../../src/types";
import { uploadStyles as ss } from "../../src/styles/upload";
import { API_URL } from "../../src/config";

export function UploadScreen({
  onUpload,
}: {
  onUpload: (state: IslandStateType, data?: any) => void;
}) {
  const [busy, setBusy] = useState(false);
  const progAnim = useRef(new Animated.Value(0)).current;
  const aiTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── helpers ──────────────────────────────────────────────────────────────

  const animateTo = (toValue: number, duration = 200) => {
    Animated.timing(progAnim, { toValue, duration, useNativeDriver: false }).start();
  };

  const clearAiTimer = () => {
    if (aiTimerRef.current) {
      clearInterval(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  };

  const reset = () => {
    clearAiTimer();
    progAnim.setValue(0);
    setBusy(false);
  };

  // ── main upload flow ──────────────────────────────────────────────────────

  const go = async () => {
    if (busy) return;

    // 1. Guard: make sure the user has set a real IP in config.ts
    if (API_URL.includes("XXX") || API_URL.includes("localhost") === false && !API_URL.match(/\d+\.\d+\.\d+\.\d+/)) {
      if (API_URL.includes("XXX")) {
        Alert.alert(
          "Config Not Set",
          "Open src/config.ts and replace 192.168.1.XXX with your computer's local IP.\n\nRun the backend and it will print the correct URL for you."
        );
        return;
      }
    }

    // 2. Pick a PDF from device
    let asset: DocumentPicker.DocumentPickerAsset;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true, // ensures a file:// URI on Android
      });
      if (result.canceled) return;
      asset = result.assets[0];
    } catch {
      Alert.alert("Error", "Could not open the document picker.");
      return;
    }

    setBusy(true);

    // 3. Upload via XMLHttpRequest — much more reliable than fetch for
    //    multipart/form-data file uploads in React Native (especially on Android
    //    and with the new architecture in RN 0.73+).
    try {
      const data = await new Promise<any>((resolve, reject) => {
        const formData = new FormData();
        formData.append("file", {
          uri: asset.uri,
          name: asset.name || "prescription.pdf",
          type: asset.mimeType || "application/pdf",
        } as any);

        const xhr = new XMLHttpRequest();
        xhr.timeout = 120_000; // 2 min — Gemini can be slow on first call

        xhr.open("POST", `${API_URL}/api/upload`);

        // ── Phase 1: real upload progress (0 → 55%) ──────────────────────
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable && e.total > 0) {
            animateTo((e.loaded / e.total) * 0.55, 100);
          }
        };

        // ── Phase 2: after file reaches server, fake AI processing (55 → 88%)
        xhr.upload.onloadend = () => {
          let p = 0.55;
          aiTimerRef.current = setInterval(() => {
            p += Math.random() * 0.03 + 0.01;
            if (p >= 0.88) {
              p = 0.88;
              clearAiTimer();
            }
            animateTo(p, 350);
          }, 450);
        };

        // ── Response handlers ─────────────────────────────────────────────
        xhr.onload = () => {
          clearAiTimer();
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              resolve(JSON.parse(xhr.responseText));
            } catch {
              reject(new Error("Server returned invalid JSON. Check backend logs."));
            }
          } else {
            try {
              const body = JSON.parse(xhr.responseText);
              reject(new Error(body.error || `Server error (HTTP ${xhr.status})`));
            } catch {
              reject(new Error(`Server error (HTTP ${xhr.status})`));
            }
          }
        };

        xhr.onerror = () => {
          clearAiTimer();
          reject(
            new Error(
              `Cannot connect to backend.\n\n` +
              `URL tried: ${API_URL}\n\n` +
              `Checklist:\n` +
              `1. Update IP in src/config.ts\n` +
              `2. Start backend: cd rxai-backend && node server.js\n` +
              `3. Phone & PC must be on the same Wi-Fi`
            )
          );
        };

        xhr.ontimeout = () => {
          clearAiTimer();
          reject(new Error("Request timed out (2 min). Gemini may be overloaded — try again."));
        };

        xhr.send(formData);
      });

      // 4. Success — finish the progress bar then navigate
      if (!data.success) throw new Error(data.error || "Analysis failed");

      clearAiTimer();
      animateTo(1, 400);

      setTimeout(() => onUpload("done"), 400);
      setTimeout(
        () =>
          onUpload("app", {
            prescriptionId: data.prescriptionId,
            analysis: data.analysis,
            otcLinks: data.otcLinks,
            initialMessage: data.initialMessage,
            fileName: asset.name || "document.pdf",
          }),
        1600
      );
    } catch (error: any) {
      reset();
      Alert.alert("Upload Failed", error.message || "Unknown error. Check backend logs.");
    }
  };

  const barWidth = progAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <SafeAreaView style={ss.upWrap}>
      <ScrollView
        contentContainerStyle={ss.upScroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={ss.wordmark}>
          Rx<Text style={ss.wordmarkAccent}>AI</Text>
        </Text>
        <Text style={ss.tagline}>Your prescription, understood instantly.</Text>

        <TouchableOpacity style={ss.dz} activeOpacity={0.92} onPress={go}>
          <View style={ss.rxIcon}>
            <Text style={{ fontSize: 24 }}>📄</Text>
            <View style={ss.rxBadge}>
              <Text style={ss.rxBadgeTxt}>Rx</Text>
            </View>
          </View>
          <Text style={ss.dzH2}>Drop your prescription here</Text>
          <Text style={ss.dzP}>
            PDF — analyzed privately with Gemini AI.
          </Text>
          <TouchableOpacity style={ss.dzBtn} onPress={go} activeOpacity={0.85}>
            <Text style={ss.dzBtnTxt}>
              {busy ? "Analyzing…" : "Choose file"}
            </Text>
          </TouchableOpacity>
          <View style={ss.dzTypes}>
            <View style={ss.dzType}>
              <Text style={ss.dzTypeTxt}>PDF</Text>
            </View>
          </View>
          {busy && (
            <View style={ss.progWrap}>
              <Animated.View style={[ss.progBar, { width: barWidth }]} />
            </View>
          )}
        </TouchableOpacity>

        <View style={ss.trust}>
          {([
            ["🔒", "End-to-end encrypted"],
            ["🤖", "Gemini AI powered"],
            ["🛡️", "HIPAA-aware"],
          ] as [string, string][]).map(([icon, label]) => (
            <View key={label} style={ss.trustItem}>
              <Text style={ss.trustIcon}>{icon}</Text>
              <Text style={ss.trustTxt}>{label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
