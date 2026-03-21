import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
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
import { CHIP_ANSWERS, SW } from "../../src/utils/data";

import { Bubble } from "../../src/components/Bubble";
import { TypingDots } from "../../src/components/TypingDots";
import { MedItem } from "../../src/components/MedItem";
import { Accordion, accordionStyles } from "../../src/components/Accordion";
import { OtcCard } from "../../src/components/OtcCard";

import { chatStyles as cs } from "../../src/styles/chat";
import { navStyles as ns } from "../../src/styles/nav";
import { otcStyles as os } from "../../src/styles/otc";
import { sharedStyles as ss } from "../../src/styles/shared";

export function AppScreen({ onBack }: { onBack: () => void }) {
  const [activeNavTab, setActiveNavTab] = useState("Chat");
  const [msgs, setMsgs] = useState<Message[]>([
    {
      id: 1,
      role: "ai",
      time: "10:32 AM",
      text: "I've read your prescription from Dr. Priya Mehta at Apollo Hospitals, Pune. I found 5 medications — 2 are prescription-only, and 3 you can buy over the counter. What would you like to know?",
      ref: "prescription_march_2026.pdf",
    },
    {
      id: 2,
      role: "u",
      time: "10:34 AM",
      text: "What is the dosage for Amoxicillin and when should I take it?",
    },
    {
      id: 3,
      role: "ai",
      time: "10:34 AM",
      text: "Your prescription specifies Amoxicillin 500mg, three times daily — ideally every 8 hours. Something like 8 AM, 2 PM, 10 PM works well.\n\nTake it with food to reduce stomach discomfort, and complete the full 7-day course even if you feel better earlier.",
      ref: "prescription_march_2026.pdf · page 1",
    },
    {
      id: 4,
      role: "u",
      time: "10:36 AM",
      text: "Any drug interactions I should know about?",
    },
    {
      id: 5,
      role: "ai",
      time: "10:36 AM",
      text: "Most combinations are fine, but there's one worth noting:\n\nAzithromycin + Cetirizine can mildly affect cardiac conduction (QT interval). The risk is low for healthy adults, but contact Dr. Mehta if you notice palpitations.\n\nEverything else — Amoxicillin, Paracetamol, Vitamin D3 — has no meaningful interaction.",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [otcOpen, setOtcOpen] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const otcSlide = useRef(new Animated.Value(SW)).current;

  const chips = [
    "When should I take Cetirizine?",
    "Azithromycin with food?",
    "Side effects of Amoxicillin?",
    "Can I drink alcohol?",
  ];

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

  const sendMsg = useCallback(
    (text?: string) => {
      const t = (text || input).trim();
      if (!t || typing) return;
      setInput("");
      setMsgs((m) => [
        ...m,
        { id: Date.now(), role: "u", time: now12(), text: t },
      ]);
      setTyping(true);
      setTimeout(
        () => {
          setTyping(false);
          const reply =
            CHIP_ANSWERS[t] ||
            "I found references in your prescription. Could you be more specific about which medicine or symptom you mean?";
          setMsgs((m) => [
            ...m,
            { id: Date.now() + 1, role: "ai", time: now12(), text: reply },
          ]);
        },
        1400 + Math.random() * 800,
      );
    },
    [input, typing],
  );

  useEffect(() => {
    if (scrollRef.current)
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [msgs, typing]);

  const renderMeds = () => (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.surf }}
      showsVerticalScrollIndicator={false}
    >
      <View style={ss.rxcard}>
        <View style={ss.rxcardTop}>
          <View style={ss.rxthumb}>
            <Text style={{ fontSize: 18 }}>📄</Text>
            <View style={ss.rxthumbBadge}>
              <Text style={ss.rxthumbBadgeTxt}>Rx</Text>
            </View>
          </View>
          <View style={ss.rxmeta}>
            <Text style={ss.rxname}>prescription_march_2026.pdf</Text>
            <Text style={ss.rxsub}>Mar 15, 2026 · 2 pages · 1.2 MB</Text>
          </View>
          <View style={ss.rxbadge}>
            <Text style={ss.rxbadgeTxt}>✓ Verified</Text>
          </View>
        </View>
        <View style={ss.rxgrid}>
          {([
            ["Doctor", "Dr. P. Mehta"],
            ["Hospital", "Apollo, Pune"],
            ["Date", "15 Mar 2026"],
            ["Medicines", "5 detected"],
          ] as [string, string][]).map(([label, val]) => (
            <View key={label} style={ss.rxcell}>
              <Text style={ss.rxcellLabel}>{label}</Text>
              <Text style={ss.rxcellVal}>{val}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={ss.pat}>
        <View style={ss.patAv}>
          <Text style={ss.patAvTxt}>RS</Text>
        </View>
        <View>
          <Text style={ss.patName}>Rahul Sharma</Text>
          <Text style={ss.patSub}>34 y · Male · A+</Text>
        </View>
      </View>

      <View style={ss.acs}>
        <Accordion
          emoji="💊"
          title="Prescription only"
          badge="2"
          badgeStyle={accordionStyles.achNRx}
          defaultOpen
        >
          <MedItem
            name="Amoxicillin"
            dose="500mg · 3× daily · 7 days"
            type="Rx"
          />
          <MedItem
            name="Azithromycin"
            dose="250mg · 1× daily · 5 days"
            type="Rx"
          />
        </Accordion>
        <Accordion
          emoji="🛒"
          title="Over-the-counter"
          badge="3"
          badgeStyle={accordionStyles.achNOtc}
          defaultOpen
        >
          <MedItem name="Paracetamol" dose="650mg · As needed" type="OTC" />
          <MedItem name="Cetirizine" dose="10mg · 1× nightly" type="OTC" />
          <MedItem
            name="Vitamin D3"
            dose="60,000 IU · Once weekly"
            type="OTC"
          />
        </Accordion>
        <Accordion emoji="📋" title="Doctor's notes">
          <View style={ss.docnote}>
            <Text style={ss.docnoteTxt}>
              "Avoid cold foods. Complete the antibiotic course fully. Follow up
              in 7 days if symptoms persist. Strictly no alcohol during
              medication."
            </Text>
          </View>
        </Accordion>
      </View>
    </ScrollView>
  );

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
      <OtcCard
        icon="💊"
        name="Crocin 650"
        generic="Paracetamol 650mg · strip of 15"
        price="₹ 24"
        dosage="As needed"
        form="Tablet"
        url="https://pharmeasy.in/search/all?name=paracetamol+650"
      />
      <OtcCard
        icon="❤️"
        name="Cetirizine 10"
        generic="Cetirizine HCl 10mg · strip of 10"
        price="₹ 18"
        dosage="1× nightly"
        form="Tablet"
        url="https://pharmeasy.in/search/all?name=cetirizine+10mg"
      />
      <OtcCard
        icon="☀️"
        name="D-Rise 60K"
        generic="Vitamin D3 60,000 IU · 4 capsules"
        price="₹ 85"
        dosage="1× weekly"
        form="Capsule"
        url="https://pharmeasy.in/search/all?name=vitamin+d3+60000iu"
      />
      <View style={ss.disc}>
        <Text style={ss.discTxt}>
          ℹ️ Prices are indicative and may vary. Not a substitute for medical
          advice. Verify with your pharmacist.
        </Text>
      </View>
    </ScrollView>
  );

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
              <Text style={cs.ragTxt}>RAG · prescription_march_2026.pdf</Text>
            </View>
            <Text style={cs.inFootRight}>Not medical advice</Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
      >
        <View style={ns.nav}>
          <TouchableOpacity onPress={onBack} style={ns.navHomeBtn}>
            <Text style={ns.navHomeTxt}>⌂ Home</Text>
          </TouchableOpacity>
          <Text style={ns.navLogo}>
            Rx<Text style={ns.navLogoA}>AI</Text>
          </Text>
          <View style={ns.navSep} />
          <Text style={ns.navCrumb} numberOfLines={1}>
            prescription_march_2026.pdf
          </Text>
          <TouchableOpacity
            style={ns.navOtcBtn}
            onPress={openOtc}
            activeOpacity={0.8}
          >
            <Text style={ns.navOtcBtnTxt}>🛒 OTC</Text>
          </TouchableOpacity>
        </View>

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

        <View style={{ flex: 1 }}>
          {activeNavTab === "Chat" && renderChat()}
          {activeNavTab === "Meds" && renderMeds()}
          {activeNavTab === "OTC" && renderOtcList()}
        </View>
      </KeyboardAvoidingView>

      {otcOpen && (
        <Animated.View
          style={[os.otcPanel, { transform: [{ translateX: otcSlide }] }]}
        >
          <SafeAreaView style={{ flex: 1 }}>
            <View style={os.otch}>
              <View style={os.otchTop}>
                <Text style={os.otcTitle}>Order online</Text>
                <View style={os.otcBadge}>
                  <Text style={os.otcBadgeTxt}>3 OTC</Text>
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
              <OtcCard
                icon="💊"
                name="Crocin 650"
                generic="Paracetamol 650mg · strip of 15"
                price="₹ 24"
                dosage="As needed"
                form="Tablet"
                url="https://pharmeasy.in/search/all?name=paracetamol+650"
              />
              <OtcCard
                icon="❤️"
                name="Cetirizine 10"
                generic="Cetirizine HCl 10mg · strip of 10"
                price="₹ 18"
                dosage="1× nightly"
                form="Tablet"
                url="https://pharmeasy.in/search/all?name=cetirizine+10mg"
              />
              <OtcCard
                icon="☀️"
                name="D-Rise 60K"
                generic="Vitamin D3 60,000 IU · 4 capsules"
                price="₹ 85"
                dosage="1× weekly"
                form="Capsule"
                url="https://pharmeasy.in/search/all?name=vitamin+d3+60000iu"
              />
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
