import React from "react";
import { Linking, Text, TouchableOpacity, View } from "react-native";
import { C } from "../../src/constants/colors";
import { otcStyles as ss } from "../../src/styles/otc";

export function OtcCard({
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
        {([
          ["Price", price, true, false],
          ["Dosage", dosage, false, false],
          ["Form", form, false, false],
          ["Stock", "In stock", false, true],
        ] as [string, string, boolean, boolean][]).map(([label, val, isPr, isOk]) => (
          <View key={label} style={ss.gcc}>
            <Text style={ss.gccLabel}>{label}</Text>
            <Text
              style={[
                ss.gccVal,
                isPr && { color: C.a },
                isOk && { color: C.a },
              ]}
            >
              {val}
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
