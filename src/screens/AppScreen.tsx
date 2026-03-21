import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { C } from "../../src/constants/colors";
import { Message } from "../../src/types";
import { now12 } from "../../src/utils/time";
import { SW } from "../../src/utils/data";
import { API_URL } from "../../src/config";

import { Bubble } from "../../src/components/Bubble";
import { TypingDots } from "../../src/components/TypingDots";
import { MedItem } from "../../src/components/MedItem";
import { Accordion, accordionStyles } from "../../src/components/Accordion";
import { OtcCard } from "../../src/components/OtcCard";

import { chatStyles as cs } from "../../src/styles/chat";
import { navStyles as ns } from "../../src/styles/nav";
import { otcStyles as os } from "../../src/styles/otc";
import { sharedStyles as ss } from "../../src/styles/shared";

// ─── Types ────────────────────────────────────────────────────────────────────

type Medicine = {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  type: string;
  purpose: string;
};

type OtcLink = {
  name: string;
  generic: string;
  price: string;
  dosage: string;
  form: string;
  url: string;
};

type PrescriptionData = {
  prescriptionId: string;
  analysis: {
    doctor: { name: string; hospital: string };
    patient: { name: string; age: string; gender: string; bloodGroup: string };
    date: string;
    medicines: Medicine[];
    doctorNotes: string;
    summary: string;
  };
  otcLinks: OtcLink[];
  initialMessage: string;
  fileName: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

function formToIcon(form: string): string {
  const f = (form || "").toLowerCase();
  if (f.includes("syrup") || f.includes("liquid") || f.includes("solution"))
    return "🧴";
  if (f.includes("injection") || f.includes("vial")) return "💉";
  if (f.includes("drop")) return "💧";
  if (f.includes("cream") || f.includes("gel") || f.includes("ointment"))
    return "🧴";
  if (f.includes("inhaler") || f.includes("spray")) return "💨";
  return "💊";
}

function medDose(med: Medicine): string {
  return [med.dosage, med.frequency, med.duration].filter(Boolean).join(" · ");
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AppScreen({
  onBack,
  prescriptionData,
}: {
  onBack: () => void;
  prescriptionData: PrescriptionData | null;
}) {
  const [activeNavTab, setActiveNavTab] = useState("Chat");
  const [msgs, setMsgs] = useState<Message[]>(() => {
    if (prescriptionData?.initialMessage) {
      return [
        {
          id: 1,
          role: "ai",
          time: now12(),
          text: prescriptionData.initialMessage,
          ref: prescriptionData.fileName,
        },
      ];
    }
    return [];
  });
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [otcOpen, setOtcOpen] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const otcSlide = useRef(new Animated.Value(SW)).current;

  // Derived data
  const analysis = prescriptionData?.analysis;
  const otcLinks = prescriptionData?.otcLinks ?? [];
  const fileName = prescriptionData?.fileName ?? "document.pdf";
  const prescriptionId = prescriptionData?.prescriptionId;

  const rxMeds = useMemo(
    () => (analysis?.medicines ?? []).filter((m) => m.type === "Rx"),
    [analysis]
  );
  const otcMeds = useMemo(
    () => (analysis?.medicines ?? []).filter((m) => m.type === "OTC"),
    [analysis]
  );
  const otherMeds = useMemo(
    () =>
      (analysis?.medicines ?? []).filter(
        (m) => m.type !== "Rx" && m.type !== "OTC"
      ),
    [analysis]
  );

  // Contextual chip suggestions based on actual medicines
  const chips = useMemo(() => {
    const meds = analysis?.medicines ?? [];
    if (meds.length === 0) {
      return [
        "What does this document say?",
        "Are there any side effects?",
        "When should I take my medicines?",
      ];
    }
    const topMeds = meds.slice(0, 2).map((m) => `What is ${m.name} for?`);
    return [...topMeds, "Any drug interactions?", "Can I drink alcohol?"];
  }, [analysis]);

  // OTC panel animation
  const openOtc = () => {
    setOtcOpen(true);
    Animated.spring(otcSlide, {
      toValue: 0,
      damping: 20,
      stiffness: 200,
      useNativeDriver: true,
    }).start();
  };
  const closeOtc = () => {
    Animated.spring(otcSlide, {
      toValue: SW,
      damping: 20,
      stiffness: 200,
      useNativeDriver: true,
    }).start();
    setTimeout(() => setOtcOpen(false), 350);
  };

  // Chat: call backend for real AI response (with 60s timeout)
  const sendMsg = useCallback(
    async (text?: string) => {
      const t = (text || input).trim();
      if (!t || typing) return;
      setInput("");
      setMsgs((m) => [
        ...m,
        { id: Date.now(), role: "u", time: now12(), text: t },
      ]);
      setTyping(true);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60_000);

      try {
        const response = await fetch(`${API_URL}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prescriptionId, message: t }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        const data = await response.json();
        setTyping(false);
        if (data.success) {
          setMsgs((m) => [
            ...m,
            {
              id: Date.now() + 1,
              role: "ai",
              time: data.time || now12(),
              text: data.reply,
            },
          ]);
        } else {
          setMsgs((m) => [
            ...m,
            {
              id: Date.now() + 1,
              role: "ai",
              time: now12(),
              text: `Error: ${data.error || "Something went wrong. Please try again."}`,
            },
          ]);
        }
      } catch (err: any) {
        clearTimeout(timeoutId);
        setTyping(false);
        const msg =
          err?.name === "AbortError"
            ? "Request timed out (60s). Gemini may be slow — try again."
            : "Could not reach the server. Check your connection and ensure the backend is running.";
        setMsgs((m) => [
          ...m,
          { id: Date.now() + 1, role: "ai", time: now12(), text: msg },
        ]);
      }
    },
    [input, typing, prescriptionId]
  );

  useEffect(() => {
    if (scrollRef.current)
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [msgs, typing]);

  // ── Render: Chat tab ─────────────────────────────────────────────────────────

  const renderChat = () => (
    <View style={{ flex: 1 }}>
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1, backgroundColor: C.surf }}
        contentContainerStyle={cs.msgs}
        showsVerticalScrollIndicator={false}
      >
        {msgs.map((m) => (
          <Bubble key={m.id} msg={m} />
        ))}
        {typing && <TypingDots />}
        <View style={{ height: 8 }} />
      </ScrollView>

      <View style={cs.cin}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={cs.chipsRow}
          contentContainerStyle={{
            gap: 6,
            paddingHorizontal: 2,
            paddingVertical: 8,
            alignItems: "center",
          }}
        >
          {chips.map((c) => (
            <TouchableOpacity
              key={c}
              style={cs.chip}
              onPress={() => sendMsg(c)}
              activeOpacity={0.75}
            >
              <Text style={cs.chipTxt}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={cs.inRing}>
          <View style={cs.inRow}>
            <TextInput
              style={cs.cta}
              placeholder="Ask anything about your prescription…"
              placeholderTextColor={C.t3}
              value={input}
              onChangeText={setInput}
              multiline
              onSubmitEditing={() => sendMsg()}
              returnKeyType="send"
            />
            <TouchableOpacity
              style={cs.isend}
              onPress={() => sendMsg()}
              activeOpacity={0.85}
            >
              <Text
                style={{
                  color: "#fff",
                  fontSize: 16,
                  fontFamily: "DMSans_500Medium",
                }}
              >
                ↑
              </Text>
            </TouchableOpacity>
          </View>
          <View style={cs.inFoot}>
            <View style={cs.rag}>
              <Text style={cs.ragTxt} numberOfLines={1}>
                RAG · {fileName}
              </Text>
            </View>
            <Text style={cs.inFootRight}>Not medical advice</Text>
          </View>
        </View>
      </View>
    </View>
  );

  // ── Render: Meds tab ─────────────────────────────────────────────────────────

  const renderMeds = () => {
    const doctor = analysis?.doctor;
    const patient = analysis?.patient;
    const totalMeds = (analysis?.medicines ?? []).length;
    const initials = patient?.name ? getInitials(patient.name) : "?";
    const patientSub = [
      patient?.age ? `${patient.age} y` : null,
      patient?.gender,
      patient?.bloodGroup,
    ]
      .filter(Boolean)
      .join(" · ");

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: C.surf }}
        showsVerticalScrollIndicator={false}
      >
        {/* File card */}
        <View style={ss.rxcard}>
          <View style={ss.rxcardTop}>
            <View style={ss.rxthumb}>
              <Text style={{ fontSize: 18 }}>📄</Text>
              <View style={ss.rxthumbBadge}>
                <Text style={ss.rxthumbBadgeTxt}>Rx</Text>
              </View>
            </View>
            <View style={ss.rxmeta}>
              <Text style={ss.rxname} numberOfLines={1}>
                {fileName}
              </Text>
              <Text style={ss.rxsub}>{analysis?.date || "N/A"}</Text>
            </View>
            <View style={ss.rxbadge}>
              <Text style={ss.rxbadgeTxt}>✓ Verified</Text>
            </View>
          </View>
          <View style={ss.rxgrid}>
            {(
              [
                ["Doctor", doctor?.name || "N/A"],
                ["Hospital", doctor?.hospital || "N/A"],
                ["Date", analysis?.date || "N/A"],
                ["Medicines", `${totalMeds} detected`],
              ] as [string, string][]
            ).map(([label, val]) => (
              <View key={label} style={ss.rxcell}>
                <Text style={ss.rxcellLabel}>{label}</Text>
                <Text style={ss.rxcellVal}>{val}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Patient card */}
        {patient && (
          <View style={ss.pat}>
            <View style={ss.patAv}>
              <Text style={ss.patAvTxt}>{initials}</Text>
            </View>
            <View>
              <Text style={ss.patName}>{patient.name || "Unknown Patient"}</Text>
              <Text style={ss.patSub}>{patientSub || "N/A"}</Text>
            </View>
          </View>
        )}

        {/* Medicine accordions */}
        <View style={ss.acs}>
          {rxMeds.length > 0 && (
            <Accordion
              emoji="💊"
              title="Prescription only"
              badge={String(rxMeds.length)}
              badgeStyle={accordionStyles.achNRx}
              defaultOpen
            >
              {rxMeds.map((med, i) => (
                <MedItem
                  key={i}
                  name={med.name}
                  dose={medDose(med)}
                  type="Rx"
                />
              ))}
            </Accordion>
          )}

          {otcMeds.length > 0 && (
            <Accordion
              emoji="🛒"
              title="Over-the-counter"
              badge={String(otcMeds.length)}
              badgeStyle={accordionStyles.achNOtc}
              defaultOpen
            >
              {otcMeds.map((med, i) => (
                <MedItem
                  key={i}
                  name={med.name}
                  dose={medDose(med)}
                  type="OTC"
                />
              ))}
            </Accordion>
          )}

          {otherMeds.length > 0 && (
            <Accordion
              emoji="🔬"
              title="Findings & Others"
              badge={String(otherMeds.length)}
              defaultOpen
            >
              {otherMeds.map((med, i) => (
                <MedItem
                  key={i}
                  name={med.name}
                  dose={med.purpose || med.dosage || ""}
                  type="OTC"
                />
              ))}
            </Accordion>
          )}

          <Accordion emoji="📋" title="Doctor's notes">
            <View style={ss.docnote}>
              <Text style={ss.docnoteTxt}>
                {analysis?.doctorNotes || "No additional notes."}
              </Text>
            </View>
          </Accordion>
        </View>
      </ScrollView>
    );
  };

  // ── Render: OTC tab ──────────────────────────────────────────────────────────

  const renderOtcList = () => (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ padding: 12, gap: 10 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={os.otcTitleInline}>Order online</Text>
      <Text style={os.otcSubInline}>
        Available without prescription · via PharmEasy
      </Text>

      {otcLinks.length > 0 ? (
        otcLinks.map((item, i) => (
          <OtcCard
            key={i}
            icon={formToIcon(item.form)}
            name={item.name}
            generic={item.generic}
            price={item.price}
            dosage={item.dosage}
            form={item.form}
            url={item.url}
          />
        ))
      ) : (
        <View
          style={{ padding: 32, alignItems: "center", gap: 8 }}
        >
          <Text style={{ fontSize: 36 }}>💊</Text>
          <Text
            style={{
              fontFamily: "DMSans_500Medium",
              color: C.t1,
              fontSize: 16,
              textAlign: "center",
            }}
          >
            No OTC medicines found
          </Text>
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              color: C.t2,
              fontSize: 13,
              textAlign: "center",
            }}
          >
            All medicines in this document require a doctor's prescription.
          </Text>
        </View>
      )}

      <View style={ss.disc}>
        <Text style={ss.discTxt}>
          ℹ️ Prices are indicative and may vary. Not a substitute for medical
          advice. Verify with your pharmacist.
        </Text>
      </View>
    </ScrollView>
  );

  // ── Main render ──────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        {/* Top nav */}
        <View style={ns.nav}>
          <TouchableOpacity onPress={onBack} style={ns.navHomeBtn}>
            <Text style={ns.navHomeTxt}>⌂ Home</Text>
          </TouchableOpacity>
          <Text style={ns.navLogo}>
            Rx<Text style={ns.navLogoA}>AI</Text>
          </Text>
          <View style={ns.navSep} />
          <Text style={ns.navCrumb} numberOfLines={1}>
            {fileName}
          </Text>
          <TouchableOpacity
            style={ns.navOtcBtn}
            onPress={openOtc}
            activeOpacity={0.8}
          >
            <Text style={ns.navOtcBtnTxt}>🛒 OTC</Text>
          </TouchableOpacity>
        </View>

        {/* Tab bar */}
        <View style={ss.tabBar}>
          {["Chat", "Meds", "OTC"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[ss.tabItem, activeNavTab === tab && ss.tabItemActive]}
              onPress={() => setActiveNavTab(tab)}
              activeOpacity={0.75}
            >
              <Text
                style={[ss.tabTxt, activeNavTab === tab && ss.tabTxtActive]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab content */}
        <View style={{ flex: 1 }}>
          {activeNavTab === "Chat" && renderChat()}
          {activeNavTab === "Meds" && renderMeds()}
          {activeNavTab === "OTC" && renderOtcList()}
        </View>
      </KeyboardAvoidingView>

      {/* OTC slide-in panel */}
      {otcOpen && (
        <Animated.View
          style={[os.otcPanel, { transform: [{ translateX: otcSlide }] }]}
        >
          <SafeAreaView style={{ flex: 1 }}>
            <View style={os.otch}>
              <View style={os.otchTop}>
                <Text style={os.otcTitle}>Order online</Text>
                <View style={os.otcBadge}>
                  <Text style={os.otcBadgeTxt}>{otcLinks.length} OTC</Text>
                </View>
                <TouchableOpacity style={os.otcClose} onPress={closeOtc}>
                  <Text style={os.otcCloseTxt}>✕</Text>
                </TouchableOpacity>
              </View>
              <Text style={os.otcSub}>
                Available without prescription · via PharmEasy
              </Text>
            </View>
            <ScrollView
              style={os.otclist}
              contentContainerStyle={{ padding: 12, gap: 10 }}
              showsVerticalScrollIndicator={false}
            >
              {otcLinks.length > 0 ? (
                otcLinks.map((item, i) => (
                  <OtcCard
                    key={i}
                    icon={formToIcon(item.form)}
                    name={item.name}
                    generic={item.generic}
                    price={item.price}
                    dosage={item.dosage}
                    form={item.form}
                    url={item.url}
                  />
                ))
              ) : (
                <View style={{ padding: 24, alignItems: "center" }}>
                  <Text
                    style={{
                      fontFamily: "DMSans_400Regular",
                      color: C.t2,
                      textAlign: "center",
                    }}
                  >
                    No OTC medicines found in this prescription.
                  </Text>
                </View>
              )}
              <View style={ss.disc}>
                <Text style={ss.discTxt}>
                  ℹ️ Prices are indicative. Not a substitute for medical advice.
                </Text>
              </View>
            </ScrollView>
          </SafeAreaView>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}
