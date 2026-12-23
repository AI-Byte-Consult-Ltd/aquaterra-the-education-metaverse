import packs from "virtual:aq-langs";
import type { Language } from "./translations";

/** Loads the texts of a language before it is shown (lang-packs.ts). Languages without a pack are in the game already. */
const loaded = new Map<string, Promise<boolean>>();

export const loadLanguage = (lang: Language): Promise<boolean> => {
  const load = packs[lang];
  if (!load) return Promise.resolve(true);
  let p = loaded.get(lang);
  if (!p) {
    p = load().then(
      () => true,
      () => {
        loaded.delete(lang);
        return false;
      },
    );
    loaded.set(lang, p);
  }
  return p;
};
