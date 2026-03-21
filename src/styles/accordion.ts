import { StyleSheet } from "react-native";
import { C } from "../../src/constants/colors";

export const accordionStyles = StyleSheet.create({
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
});
