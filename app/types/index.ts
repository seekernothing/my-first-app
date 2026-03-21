export type IslandStateType = "idle" | "load" | "done" | "app";

export type Message = {
  id: number;
  role: "u" | "ai";
  time: string;
  text: string;
  ref?: string;
};
