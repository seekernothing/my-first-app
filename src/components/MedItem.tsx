import React from "react";
import { Text, View } from "react-native";
import { medStyles as ss } from "../../src/styles/med";

export function MedItem({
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
