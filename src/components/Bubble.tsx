import React, { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";
import { Message } from "../../src/types";
import { chatStyles as ss } from "../../src/styles/chat";

export function Bubble({ msg }: { msg: Message }) {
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
