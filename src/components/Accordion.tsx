import React, { useRef, useState } from "react";
import { Animated, StyleProp, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import { accordionStyles as ss } from "../../src/styles/accordion";

export function Accordion({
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

// Re-export accordion styles for badge style references in parent components
export { accordionStyles } from "../../src/styles/accordion";
