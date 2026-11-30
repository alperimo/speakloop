export const learnerLevels = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type LearnerLevel = (typeof learnerLevels)[number];
export type LevelPreference = LearnerLevel | "auto";

export const learningConfig = {
  defaultLevel: "auto" as LevelPreference,
  autoStartingLevel: "B1" as LearnerLevel,
  speechRecognitionLanguage: "en-US",
  speechSynthesisLanguage: "en-US",
} as const;

export const aiConfig = {
  defaultCloudModel: "gemini-3.5-flash-lite",
  speechModel: "gemini-3.8-flash-lite-tts",
  maxOutputTokens: 350,
} as const;
