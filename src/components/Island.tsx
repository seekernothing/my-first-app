import React, { useEffect, useRef } from "react";
import { Animated, Easing, Text, View } from "react-native";
import { IslandStateType } from "../../src/types";
import { sharedStyles as ss } from "../../src/styles/shared";

export function Island({ state }: { state: IslandStateType }) {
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
