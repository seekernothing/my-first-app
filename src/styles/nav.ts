import { StyleSheet } from "react-native";
import { C } from "../../src/constants/colors";

export const navStyles = StyleSheet.create({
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
});
