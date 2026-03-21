import React, { useCallback, useRef, useState } from "react";
import {
  Animated,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { IslandStateType } from "../../src/types";
import { uploadStyles as ss } from "../../src/styles/upload";

export function UploadScreen({
  onUpload,
}: {
  onUpload: (state: IslandStateType) => void;
}) {
  const [busy, setBusy] = useState(false);
  const progAnim = useRef(new Animated.Value(0)).current;

  const go = useCallback(() => {
    if (busy) return;
    setBusy(true);
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 16 + 5;
      if (p >= 100) {
        p = 100;
        clearInterval(iv);
      }
      Animated.timing(progAnim, {
        toValue: p / 100,
        duration: 200,
        useNativeDriver: false,
      }).start();
      if (p >= 100) {
        setTimeout(() => onUpload("done"), 400);
        setTimeout(() => onUpload("app"), 1300);
      }
    }, 190);
  }, [busy, onUpload, progAnim]);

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
            PDF, JPG, or PNG — processed privately and never stored on our
            servers.
          </Text>
          <TouchableOpacity style={ss.dzBtn} onPress={go} activeOpacity={0.85}>
            <Text style={ss.dzBtnTxt}>Choose file</Text>
          </TouchableOpacity>
          <View style={ss.dzTypes}>
            {["PDF", "JPG", "PNG"].map((t) => (
              <View key={t} style={ss.dzType}>
                <Text style={ss.dzTypeTxt}>{t}</Text>
              </View>
            ))}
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
            ["🗑️", "Never stored"],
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
