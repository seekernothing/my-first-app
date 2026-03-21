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
import React, { useEffect, useState } from "react";
import { View } from "react-native";

import { IslandStateType } from "../src/types";
import { UploadScreen } from "../src/screens/UploadScreen";
import { AppScreen } from "../src/screens/AppScreen";

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [screen, setScreen] = useState<"upload" | "app">("upload");
  const [prescriptionData, setPrescriptionData] = useState<any>(null);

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

  const handleUpload = (state: IslandStateType, data?: any) => {
    if (state === "app") {
      if (data) setPrescriptionData(data);
      setScreen("app");
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {screen === "upload" ? (
        <UploadScreen onUpload={handleUpload} />
      ) : (
        <AppScreen
          onBack={() => {
            setScreen("upload");
            setPrescriptionData(null);
          }}
          prescriptionData={prescriptionData}
        />
      )}
    </View>
  );
}
