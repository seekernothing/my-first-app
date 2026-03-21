import { StyleSheet } from "react-native";
import { C } from "../../src/constants/colors";

export const medStyles = StyleSheet.create({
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
});
