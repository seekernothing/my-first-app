import React, { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";
import { chatStyles as ss } from "../../src/styles/chat";

export function TypingDots() {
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
