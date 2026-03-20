/**
 * RxAI — React Native Mobile App
 * With Fraunces + DM Sans + DM Mono fonts loaded via expo-google-fonts
 */

import {
  DMMono_400Regular,
  DMMono_500Medium,
} from "@expo-google-fonts/dm-mono";
import {
  DMSans_300Light,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
} from "@expo-google-fonts/dm-sans";
import {
  Fraunces_300Light,
  Fraunces_300Light_Italic,
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
  Fraunces_500Medium,
  Fraunces_500Medium_Italic,
} from "@expo-google-fonts/fraunces";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

SplashScreen.preventAutoHideAsync();

const { width: SW } = Dimensions.get("window");

const C = {
  bg: "#F3F1EC",
  surf: "#FFFFFF",
  inset: "#ECEAE4",
  line: "rgba(0,0,0,0.07)",
  lineM: "rgba(0,0,0,0.12)",
  lineS: "rgba(0,0,0,0.20)",
  t1: "#181818",
  t2: "#5A5A5A",
  t3: "#9E9E9E",
  a: "#1A6640",
  aMid: "#268B53",
  aBg: "#EDF7F2",
  aLn: "rgba(26,102,64,0.16)",
  aTxt: "#14522F",
  o: "#B84A12",
  oBg: "#FDF3EE",
  oLn: "rgba(184,74,18,0.16)",
  oTxt: "#8B3808",
};

const CHIP_ANSWERS: Record<string, string> = {
  "When should I take Cetirizine?":
    "Cetirizine 10mg — take it once nightly before bed. It can cause mild drowsiness, which actually helps with sleep. Take it at the same time each day for consistency.",
  "Azithromycin with food?":
    "Azithromycin 250mg can be taken with or without food. Avoid antacids containing magnesium or aluminium — leave a 2-hour gap as they reduce absorption.",
  "Side effects of Amoxicillin?":
    "The most common side effects are mild GI issues — nausea, loose stools, or stomach discomfort. Taking it with food helps. Stop immediately and contact Dr. Mehta if you develop a rash, facial swelling, or breathing difficulty.",
  "Can I drink alcohol?":
    "Dr. Mehta's notes say strictly no alcohol during the course. Azithromycin and alcohol together can cause nausea and dizziness, and both put load on your liver. Wait until the full course is complete.",
};

const now12 = () => {
  const d = new Date();
  let h = d.getHours(),
    m = d.getMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${ampm}`;
};

type IslandStateType = "idle" | "load" | "done" | "app";

// ─── ISLAND ──────────────────────────────────────────────────────────────────
function Island({ state }: { state: IslandStateType }) {
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (state === "load") {
      Animated.loop(
        Animated.timing(spin, {
          toValue: 1,
          duration: 700,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ).start();
    } else {
      spin.stopAnimation();
      spin.setValue(0);
    }
    if (state === "app") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 0.25,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulse.stopAnimation();
      pulse.setValue(1);
    }
  }, [state, spin, pulse]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const labels = {
    idle: "Ready to read your prescription",
    load: "Analyzing prescription…",
    done: "5 medicines found · Ready",
    app: "prescription_march_2026.pdf · active",
  };

  return (
    <View style={ss.island}>
      {state === "load" ? (
        <Animated.View
          style={[ss.islandSpinner, { transform: [{ rotate }] }]}
        />
      ) : (
        <Animated.View
          style={[ss.islandDot, { opacity: state === "app" ? pulse : 1 }]}
        />
      )}
      <Text style={ss.islandTxt}>{labels[state]}</Text>
    </View>
  );
}

// ─── UPLOAD SCREEN ───────────────────────────────────────────────────────────
function UploadScreen({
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
          {[
            ["🔒", "End-to-end encrypted"],
            ["🗑️", "Never stored"],
            ["🛡️", "HIPAA-aware"],
          ].map(([icon, label]) => (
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

// ─── MEDICINE ITEM ────────────────────────────────────────────────────────────
function MedItem({
  name,
  dose,
  type,
}: {
  name: string;
  dose: string;
  type: "Rx" | "OTC";
}) {
  return (
    <View style={ss.med}>
      <View style={ss.medI}>
        <Text style={ss.medN}>{name}</Text>
        <Text style={ss.medD}>{dose}</Text>
      </View>
      <View style={[ss.mp, type === "Rx" ? ss.mpRx : ss.mpOtc]}>
        <Text style={[ss.mpTxt, type === "Rx" ? ss.mpRxTxt : ss.mpOtcTxt]}>
          {type}
        </Text>
      </View>
    </View>
  );
}

// ─── ACCORDION ───────────────────────────────────────────────────────────────
function Accordion({
  emoji,
  title,
  badge,
  badgeStyle,
  children,
  defaultOpen,
}: {
  emoji: string;
  title: string;
  badge?: string;
  badgeStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen || false);
  const anim = useRef(new Animated.Value(defaultOpen ? 1 : 0)).current;
  const arrowAnim = useRef(new Animated.Value(defaultOpen ? 1 : 0)).current;

  const toggle = () => {
    const toVal = open ? 0 : 1;
    setOpen(!open);
    Animated.spring(anim, {
      toValue: toVal,
      useNativeDriver: false,
      damping: 18,
      stiffness: 160,
    }).start();
    Animated.spring(arrowAnim, {
      toValue: toVal,
      useNativeDriver: true,
      damping: 18,
      stiffness: 160,
    }).start();
  };

  const maxH = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 400] });
  const rotate = arrowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View style={ss.aci}>
      <TouchableOpacity style={ss.ach} onPress={toggle} activeOpacity={0.7}>
        <Text style={ss.achEm}>{emoji}</Text>
        <Text style={ss.achTitle}>{title}</Text>
        {badge && (
          <View style={[ss.achN, badgeStyle]}>
            <Text
              style={[
                ss.achNTxt,
                badgeStyle === ss.achNOtc ? ss.achNOtcTxt : ss.achNRxTxt,
              ]}
            >
              {badge}
            </Text>
          </View>
        )}
        <Animated.Text style={[ss.achArr, { transform: [{ rotate }] }]}>
          ⌄
        </Animated.Text>
      </TouchableOpacity>
      <Animated.View style={{ maxHeight: maxH, overflow: "hidden" }}>
        <View style={ss.acin}>{children}</View>
      </Animated.View>
    </View>
  );
}

// ─── CHAT BUBBLE ─────────────────────────────────────────────────────────────
type Message = {
  id: number;
  role: "u" | "ai";
  time: string;
  text: string;
  ref?: string;
};

function Bubble({ msg }: { msg: Message }) {
  const fade = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(slideY, {
        toValue: 0,
        damping: 20,
        stiffness: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, slideY]);

  const isUser = msg.role === "u";
  return (
    <Animated.View
      style={[
        ss.msgRow,
        isUser && ss.msgRowU,
        { opacity: fade, transform: [{ translateY: slideY }] },
      ]}
    >
      <View style={[ss.mav, isUser ? ss.mavMe : ss.mavAi]}>
        <Text style={[ss.mavTxt, isUser ? ss.mavMeTxt : ss.mavAiTxt]}>
          {isUser ? "RS" : "Rx"}
        </Text>
      </View>
      <View style={[ss.mc, isUser && ss.mcU]}>
        <View style={[ss.bb, isUser ? ss.bbU : ss.bbAi]}>
          <Text style={[ss.bbTxt, isUser ? ss.bbUTxt : ss.bbAiTxt]}>
            {msg.text}
          </Text>
        </View>
        {msg.ref && (
          <View style={ss.mref}>
            <Text style={ss.mrefTxt}>📄 {msg.ref}</Text>
          </View>
        )}
        <Text style={ss.mts}>{msg.time}</Text>
      </View>
    </Animated.View>
  );
}

// ─── TYPING INDICATOR ────────────────────────────────────────────────────────
function TypingDots() {
  const anims = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];
  useEffect(() => {
    anims.forEach((a, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 140),
          Animated.timing(a, {
            toValue: -4,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(a, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.delay(600),
        ]),
      ).start();
    });
  }, [anims]);
  return (
    <View style={ss.msgRow}>
      <View style={[ss.mav, ss.mavAi]}>
        <Text style={ss.mavAiTxt}>Rx</Text>
      </View>
      <View
        style={[
          ss.bb,
          ss.bbAi,
          { flexDirection: "row", gap: 4, paddingVertical: 14 },
        ]}
      >
        {anims.map((a, i) => (
          <Animated.View
            key={i}
            style={[ss.dot, { transform: [{ translateY: a }] }]}
          />
        ))}
      </View>
    </View>
  );
}

// ─── OTC CARD ────────────────────────────────────────────────────────────────
function OtcCard({
  icon,
  name,
  generic,
  price,
  dosage,
  form,
  url,
}: {
  icon: string;
  name: string;
  generic: string;
  price: string;
  dosage: string;
  form: string;
  url: string;
}) {
  return (
    <View style={ss.gcard}>
      <View style={ss.gcTop}>
        <View style={ss.gcIcon}>
          <Text style={{ fontSize: 18 }}>{icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={ss.gcName}>{name}</Text>
          <Text style={ss.gcGen}>{generic}</Text>
        </View>
      </View>
      <View style={ss.gcGrid}>
        {[
          ["Price", price, true, false],
          ["Dosage", dosage, false, false],
          ["Form", form, false, false],
          ["Stock", "In stock", false, true],
        ].map(([label, val, isPr, isOk]) => (
          <View key={label as string} style={ss.gcc}>
            <Text style={ss.gccLabel}>{label as string}</Text>
            <Text
              style={[
                ss.gccVal,
                isPr && { color: C.a },
                isOk && { color: C.a },
              ]}
            >
              {val as string}
            </Text>
          </View>
        ))}
      </View>
      <TouchableOpacity
        style={ss.pebtn}
        onPress={() => Linking.openURL(url)}
        activeOpacity={0.8}
      >
        <Text style={ss.pebtnTxt}>View on PharmEasy ↗</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── APP SCREEN ───────────────────────────────────────────────────────────────
function AppScreen({ onBack }: { onBack: () => void }) {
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
          {[
            ["Doctor", "Dr. P. Mehta"],
            ["Hospital", "Apollo, Pune"],
            ["Date", "15 Mar 2026"],
            ["Medicines", "5 detected"],
          ].map(([label, val]) => (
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
          badgeStyle={ss.achNRx}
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
          badgeStyle={ss.achNOtc}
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
      <Text style={ss.otcTitleInline}>Order online</Text>
      <Text style={ss.otcSubInline}>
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
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={100}
    >
      <View style={ss.chatHd}>
        <View style={ss.chatHdIcon}>
          <Text style={{ fontSize: 14 }}>💬</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={ss.chH}>Ask about your prescription</Text>
          <Text style={ss.chS}>
            Grounded in prescription_march_2026.pdf · RAG active
          </Text>
        </View>
        <View style={ss.modelTag}>
          <Text style={ss.modelTagTxt}>sonnet-4.6</Text>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1, backgroundColor: C.surf }}
        contentContainerStyle={ss.msgs}
        showsVerticalScrollIndicator={false}
      >
        {msgs.map((m) => (
          <Bubble key={m.id} msg={m} />
        ))}
        {typing && <TypingDots />}
        <View style={{ height: 8 }} />
      </ScrollView>

      <View style={ss.cin}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={ss.chipsRow}
          contentContainerStyle={{ gap: 6, paddingHorizontal: 2, paddingVertical: 8, alignItems: "center" }}
        >
          {chips.map((c) => (
            <TouchableOpacity
              key={c}
              style={ss.chip}
              onPress={() => sendMsg(c)}
              activeOpacity={0.75}
            >
              <Text style={ss.chipTxt}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={ss.inRing}>
          <View style={ss.inRow}>
            <TextInput
              style={ss.cta}
              placeholder="Ask anything about your prescription…"
              placeholderTextColor={C.t3}
              value={input}
              onChangeText={setInput}
              multiline
              onSubmitEditing={() => sendMsg()}
              returnKeyType="send"
            />
            <TouchableOpacity
              style={ss.isend}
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
          <View style={ss.inFoot}>
            <View style={ss.rag}>
              <Text style={ss.ragTxt}>RAG · prescription_march_2026.pdf</Text>
            </View>
            <Text style={ss.inFootRight}>Not medical advice</Text>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
    <SafeAreaView style={{ flex: 1 }}>
        <View style={ss.nav}>
          <TouchableOpacity onPress={onBack} style={ss.navHomeBtn}>
            <Text style={ss.navHomeTxt}>⌂ Home</Text>
          </TouchableOpacity>
          <Text style={ss.navLogo}>
            Rx<Text style={ss.navLogoA}>AI</Text>
          </Text>
          <View style={ss.navSep} />
          <Text style={ss.navCrumb} numberOfLines={1}>
            prescription_march_2026.pdf
          </Text>
          <TouchableOpacity
            style={ss.navOtcBtn}
            onPress={openOtc}
            activeOpacity={0.8}
          >
            <Text style={ss.navOtcBtnTxt}>🛒 OTC</Text>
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
      </SafeAreaView>

      {otcOpen && (
        <Animated.View
          style={[ss.otcPanel, { transform: [{ translateX: otcSlide }] }]}
        >
          <SafeAreaView style={{ flex: 1 }}>
            <View style={ss.otch}>
              <View style={ss.otchTop}>
                <Text style={ss.otcTitle}>Order online</Text>
                <View style={ss.otcBadge}>
                  <Text style={ss.otcBadgeTxt}>3 OTC</Text>
                </View>
                <TouchableOpacity style={ss.otcClose} onPress={closeOtc}>
                  <Text style={ss.otcCloseTxt}>✕</Text>
                </TouchableOpacity>
              </View>
              <Text style={ss.otcSub}>
                Available without prescription · via PharmEasy
              </Text>
            </View>
            <ScrollView
              style={ss.otclist}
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
    </View>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState<"upload" | "app">("upload");

  const [fontsLoaded] = useFonts({
    Fraunces_300Light,
    Fraunces_400Regular,
    Fraunces_500Medium,
    Fraunces_300Light_Italic,
    Fraunces_400Regular_Italic,
    Fraunces_500Medium_Italic,
    DMSans_300Light,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMMono_400Regular,
    DMMono_500Medium,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded)
    return <View style={{ flex: 1, backgroundColor: "#F3F1EC" }} />;

  const handleUpload = (state: IslandStateType) => {
    if (state === "app") setScreen("app");
  };

  return (
    <View style={{ flex: 1 }}>
      {screen === "upload" ? (
        <UploadScreen onUpload={handleUpload} />
      ) : (
        <AppScreen
          onBack={() => {
            setScreen("upload");
          }}
        />
      )}
    </View>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const ss = StyleSheet.create({
  // Island
  island: {
    position: "absolute",
    top: Platform.OS === "ios" ? 54 : 14,
    alignSelf: "center",
    backgroundColor: "#111",
    borderRadius: 28,
    paddingVertical: 9,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    zIndex: 999,
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 12,
  },
  islandDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#34C759",
  },
  islandSpinner: {
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.14)",
    borderTopColor: "rgba(255,255,255,0.85)",
  },
  islandTxt: {
    color: "rgba(255,255,255,0.88)",
    fontSize: 12.5,
    fontFamily: "DMSans_500Medium",
    letterSpacing: -0.2,
  },

  // Upload
  upWrap: { flex: 1, backgroundColor: C.bg },
  upScroll: {
    alignItems: "center",
    paddingTop: Platform.OS === "ios" ? 100 : 80,
    paddingBottom: 48,
    paddingHorizontal: 24,
  },
  wordmark: {
    fontFamily: "Fraunces_400Regular_Italic",
    fontSize: 36,
    color: C.t1,
    marginBottom: 8,
    letterSpacing: -1,
  },
  wordmarkAccent: { fontFamily: "Fraunces_500Medium", color: C.a },
  tagline: {
    fontFamily: "DMSans_300Light",
    fontSize: 15,
    color: C.t2,
    marginBottom: 40,
    letterSpacing: -0.2,
  },

  dz: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: C.surf,
    borderWidth: 1,
    borderColor: C.lineM,
    borderRadius: 16,
    padding: 40,
    alignItems: "center",
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
  },
  rxIcon: {
    width: 56,
    height: 68,
    backgroundColor: C.aBg,
    borderWidth: 1,
    borderColor: C.aLn,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  rxBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: C.a,
    borderRadius: 7,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  rxBadgeTxt: {
    color: "#fff",
    fontSize: 8,
    fontFamily: "Fraunces_400Regular_Italic",
    letterSpacing: 0.4,
  },
  dzH2: {
    fontFamily: "DMSans_500Medium",
    fontSize: 17,
    color: C.t1,
    letterSpacing: -0.3,
  },
  dzP: {
    fontFamily: "DMSans_300Light",
    fontSize: 13.5,
    color: C.t2,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 300,
  },
  dzBtn: {
    marginTop: 6,
    paddingVertical: 11,
    paddingHorizontal: 30,
    borderRadius: 999,
    backgroundColor: C.a,
    shadowColor: C.a,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  dzBtnTxt: {
    color: "#fff",
    fontFamily: "DMSans_500Medium",
    fontSize: 13.5,
    letterSpacing: -0.2,
  },
  dzTypes: { flexDirection: "row", gap: 6 },
  dzType: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.inset,
  },
  dzTypeTxt: {
    fontFamily: "DMSans_500Medium",
    fontSize: 10.5,
    color: C.t3,
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  progWrap: {
    width: "100%",
    height: 2,
    backgroundColor: C.inset,
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 4,
  },
  progBar: { height: "100%", backgroundColor: C.a, borderRadius: 999 },

  trust: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 28,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 999,
    backgroundColor: C.surf,
    overflow: "hidden",
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  trustIcon: { fontSize: 11 },
  trustTxt: { fontFamily: "DMSans_400Regular", fontSize: 11, color: C.t3 },

  // Nav
  nav: {
    height: 58,
    backgroundColor: C.bg,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
  },
  navBack: { padding: 4 },
  navBackTxt: { fontSize: 18, color: C.t2 },
  navHomeBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.surf,
  },
  navHomeTxt: { fontFamily: "DMSans_500Medium", fontSize: 12, color: C.t2 },
  navLogo: {
    fontFamily: "Fraunces_400Regular_Italic",
    fontSize: 18,
    color: C.t1,
    letterSpacing: -0.5,
  },
  navLogoA: { fontFamily: "Fraunces_500Medium", color: C.a },
  navSep: { width: 1, height: 18, backgroundColor: C.lineM },
  navCrumb: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: C.t2,
  },
  navOtcBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.surf,
  },
  navOtcBtnTxt: { fontFamily: "DMSans_500Medium", fontSize: 12, color: C.t2 },

  // Tab bar
  tabBar: {
    flexDirection: "row",
    backgroundColor: C.surf,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  tabItemActive: { backgroundColor: C.inset, borderColor: C.line },
  tabTxt: { fontFamily: "DMSans_400Regular", fontSize: 12.5, color: C.t2 },
  tabTxtActive: { fontFamily: "DMSans_500Medium", color: C.t1 },

  // Meds / Sidebar
  rxcard: {
    margin: 14,
    padding: 14,
    backgroundColor: C.surf,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  rxcardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 12,
  },
  rxthumb: {
    width: 38,
    height: 46,
    backgroundColor: C.aBg,
    borderWidth: 1,
    borderColor: C.aLn,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  rxthumbBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: C.a,
    borderRadius: 5,
    paddingVertical: 1.5,
    paddingHorizontal: 4,
  },
  rxthumbBadgeTxt: {
    color: "#fff",
    fontSize: 7,
    fontFamily: "Fraunces_400Regular_Italic",
  },
  rxmeta: { flex: 1 },
  rxname: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: C.t1,
    marginBottom: 2,
  },
  rxsub: { fontFamily: "DMSans_300Light", fontSize: 11, color: C.t3 },
  rxbadge: {
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: 999,
    backgroundColor: C.aBg,
    borderWidth: 1,
    borderColor: C.aLn,
  },
  rxbadgeTxt: { fontFamily: "DMSans_600SemiBold", fontSize: 10, color: C.aTxt },
  rxgrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  rxcell: { width: "45%" },
  rxcellLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 9.5,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: C.t3,
    marginBottom: 2,
  },
  rxcellVal: { fontFamily: "DMSans_500Medium", fontSize: 12, color: C.t1 },

  pat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.line,
    backgroundColor: C.inset,
  },
  patAv: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: C.aBg,
    borderWidth: 1,
    borderColor: C.aLn,
    alignItems: "center",
    justifyContent: "center",
  },
  patAvTxt: { fontFamily: "DMSans_600SemiBold", fontSize: 10.5, color: C.a },
  patName: { fontFamily: "DMSans_500Medium", fontSize: 12.5, color: C.t1 },
  patSub: { fontFamily: "DMSans_300Light", fontSize: 11, color: C.t3 },

  acs: { margin: 12, gap: 8 },
  aci: {
    backgroundColor: C.surf,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    overflow: "hidden",
  },
  ach: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12 },
  achEm: { fontSize: 14 },
  achTitle: {
    fontFamily: "DMSans_500Medium",
    flex: 1,
    fontSize: 12.5,
    color: C.t1,
    letterSpacing: -0.2,
  },
  achN: { paddingVertical: 2, paddingHorizontal: 7, borderRadius: 999 },
  achNRx: { backgroundColor: C.inset },
  achNRxTxt: { fontFamily: "DMSans_600SemiBold", fontSize: 10, color: C.t2 },
  achNOtc: { backgroundColor: C.aBg },
  achNOtcTxt: { fontFamily: "DMSans_600SemiBold", fontSize: 10, color: C.aTxt },
  achNTxt: { fontSize: 10, fontFamily: "DMSans_600SemiBold" },
  achArr: { fontSize: 14, color: C.t3 },
  acin: { padding: 12, paddingTop: 0, gap: 5 },

  med: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.inset,
    marginBottom: 5,
  },
  medI: { flex: 1 },
  medN: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12.5,
    color: C.t1,
    marginBottom: 1,
  },
  medD: { fontFamily: "DMMono_400Regular", fontSize: 11, color: C.t2 },
  mp: {
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  mpRx: { backgroundColor: C.inset, borderColor: C.line },
  mpOtc: { backgroundColor: C.aBg, borderColor: C.aLn },
  mpTxt: { fontFamily: "DMSans_500Medium", fontSize: 10, letterSpacing: 0.3 },
  mpRxTxt: { color: C.t3 },
  mpOtcTxt: { color: C.aTxt },

  docnote: {
    padding: 10,
    backgroundColor: C.inset,
    borderRadius: 8,
    borderLeftWidth: 2,
    borderLeftColor: C.lineM,
  },
  docnoteTxt: {
    fontFamily: "DMSans_300Light",
    fontSize: 11.5,
    color: C.t2,
    lineHeight: 18,
    fontStyle: "italic",
  },

  // Chat
  chatHd: {
    padding: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.surf,
  },
  chatHdIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: C.aBg,
    borderWidth: 1,
    borderColor: C.aLn,
    alignItems: "center",
    justifyContent: "center",
  },
  chH: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: C.t1,
    letterSpacing: -0.2,
    marginBottom: 1,
  },
  chS: { fontFamily: "DMSans_300Light", fontSize: 11.5, color: C.t3 },
  modelTag: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: C.inset,
    borderWidth: 1,
    borderColor: C.line,
  },
  modelTagTxt: { fontFamily: "DMMono_400Regular", fontSize: 11, color: C.t2 },

  msgs: { padding: 20, gap: 14, flexGrow: 1 },
  msgRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  msgRowU: { flexDirection: "row-reverse" },
  mav: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 3,
    flexShrink: 0,
  },
  mavAi: { backgroundColor: C.aBg, borderWidth: 1, borderColor: C.aLn },
  mavMe: { backgroundColor: C.inset, borderWidth: 1, borderColor: C.line },
  mavTxt: { fontSize: 9.5, fontFamily: "DMSans_600SemiBold" },
  mavAiTxt: { color: C.a },
  mavMeTxt: { color: C.t2 },
  mc: { maxWidth: "75%", gap: 4 },
  mcU: { alignItems: "flex-end" },
  bb: { paddingVertical: 10, paddingHorizontal: 13, borderRadius: 16 },
  bbAi: { backgroundColor: C.inset, borderTopLeftRadius: 4 },
  bbU: { backgroundColor: C.a, borderTopRightRadius: 4 },
  bbTxt: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13.5,
    lineHeight: 22,
    letterSpacing: -0.1,
  },
  bbAiTxt: { color: C.t1 },
  bbUTxt: { color: "#fff" },
  mref: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: 999,
    backgroundColor: C.aBg,
    borderWidth: 1,
    borderColor: C.aLn,
    alignSelf: "flex-start",
  },
  mrefTxt: { fontFamily: "DMSans_500Medium", fontSize: 10.5, color: C.aTxt },
  mts: {
    fontFamily: "DMSans_300Light",
    fontSize: 10.5,
    color: C.t3,
    paddingHorizontal: 2,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.t3 },

  chipsRow: {
    flexGrow: 0,
    flexShrink: 0,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.inset,
  },
  chipTxt: { fontFamily: "DMSans_400Regular", fontSize: 12.5, color: C.t2 },

  cin: {
    padding: 12,
    backgroundColor: C.surf,
    borderTopWidth: 1,
    borderTopColor: C.line,
  },
  inRing: {
    borderWidth: 1,
    borderColor: C.lineM,
    borderRadius: 12,
    backgroundColor: C.inset,
    overflow: "hidden",
  },
  inRow: { flexDirection: "row", alignItems: "flex-end", padding: 10, gap: 8 },
  cta: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    backgroundColor: "transparent",
    fontSize: 13.5,
    color: C.t1,
    minHeight: 22,
    maxHeight: 100,
  },
  isend: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: C.a,
    alignItems: "center",
    justifyContent: "center",
  },
  inFoot: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: C.line,
    paddingTop: 7,
  },
  rag: { flexDirection: "row", alignItems: "center", gap: 5 },
  ragTxt: { fontFamily: "DMSans_500Medium", fontSize: 10.5, color: C.aTxt },
  inFootRight: {
    marginLeft: "auto",
    fontFamily: "DMSans_300Light",
    fontSize: 11,
    color: C.t3,
  },

  // OTC Panel
  otcPanel: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 0,
    width: SW > 400 ? 360 : SW,
    backgroundColor: C.bg,
    borderLeftWidth: 1,
    borderLeftColor: C.lineM,
    shadowColor: "#000",
    shadowOffset: { width: -8, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 16,
    zIndex: 300,
  },
  otch: {
    padding: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    backgroundColor: C.surf,
  },
  otchTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 3,
  },
  otcTitle: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: C.t1,
    flex: 1,
    letterSpacing: -0.2,
  },
  otcBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: C.oBg,
    borderWidth: 1,
    borderColor: C.oLn,
  },
  otcBadgeTxt: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 10,
    color: C.oTxt,
    letterSpacing: 0.3,
  },
  otcClose: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: "center",
    justifyContent: "center",
  },
  otcCloseTxt: { fontFamily: "DMSans_400Regular", fontSize: 12, color: C.t3 },
  otcSub: { fontFamily: "DMSans_300Light", fontSize: 11.5, color: C.t3 },
  otclist: { flex: 1 },
  otcTitleInline: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: C.t1,
    marginBottom: 2,
  },
  otcSubInline: {
    fontFamily: "DMSans_300Light",
    fontSize: 12,
    color: C.t3,
    marginBottom: 8,
  },

  // OTC Card
  gcard: {
    backgroundColor: C.surf,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  gcTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 10,
  },
  gcIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: C.oBg,
    borderWidth: 1,
    borderColor: C.oLn,
    alignItems: "center",
    justifyContent: "center",
  },
  gcName: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: C.t1,
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  gcGen: {
    fontFamily: "DMSans_300Light",
    fontSize: 11.5,
    color: C.t3,
    fontStyle: "italic",
  },
  gcGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 },
  gcc: { width: "47%", backgroundColor: C.inset, borderRadius: 8, padding: 8 },
  gccLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 9.5,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: C.t3,
    marginBottom: 3,
  },
  gccVal: { fontFamily: "DMSans_500Medium", fontSize: 13, color: C.t1 },
  pebtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.oLn,
  },
  pebtnTxt: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12.5,
    color: C.o,
    letterSpacing: -0.2,
  },

  disc: { padding: 10, borderRadius: 8, borderWidth: 1, borderColor: C.line },
  discTxt: {
    fontFamily: "DMSans_300Light",
    fontSize: 10.5,
    color: C.t3,
    lineHeight: 16,
    letterSpacing: -0.1,
  },
});
