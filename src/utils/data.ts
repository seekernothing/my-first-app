import { Dimensions } from "react-native";

export const { width: SW } = Dimensions.get("window");

export const CHIP_ANSWERS: Record<string, string> = {
  "When should I take Cetirizine?":
    "Cetirizine 10mg — take it once nightly before bed. It can cause mild drowsiness, which actually helps with sleep. Take it at the same time each day for consistency.",
  "Azithromycin with food?":
    "Azithromycin 250mg can be taken with or without food. Avoid antacids containing magnesium or aluminium — leave a 2-hour gap as they reduce absorption.",
  "Side effects of Amoxicillin?":
    "The most common side effects are mild GI issues — nausea, loose stools, or stomach discomfort. Taking it with food helps. Stop immediately and contact Dr. Mehta if you develop a rash, facial swelling, or breathing difficulty.",
  "Can I drink alcohol?":
    "Dr. Mehta's notes say strictly no alcohol during the course. Azithromycin and alcohol together can cause nausea and dizziness, and both put load on your liver. Wait until the full course is complete.",
};
