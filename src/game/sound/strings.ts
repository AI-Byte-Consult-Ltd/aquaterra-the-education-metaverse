import type { Language } from "@/i18n/translations";

const en = {
  sound: "Sound",
  on: "Sound on",
  off: "Sound off",
  music: "Music & sea",
  effects: "Effects",
  hint: "Music of the world is made live by your browser: brighter by day, calmer at night.",
};

export type SoundStrings = typeof en;

const registry: Partial<Record<Language, SoundStrings>> = { en };

export const soundStrings = (lang: Language): SoundStrings => registry[lang] ?? en;
