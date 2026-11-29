export type ResponseStyle = "balanced" | "concise" | "detailed";

export type ResponseTone =
  | "friendly"
  | "professional"
  | "casual"
  | "analytical";

export type IntelligencePreferences = {
  responseStyle: ResponseStyle;
  responseTone: ResponseTone;
  creativity: number;
  customInstructions: string;
};