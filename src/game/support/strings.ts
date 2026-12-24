/** Texts of "Support the world": the menu item, the window and the one-time card. */
import type { Language } from "@/i18n/translations";
import { ar } from "./strings.ar";
import { bg } from "./strings.bg";
import { de } from "./strings.de";
import { es } from "./strings.es";
import { fr } from "./strings.fr";
import { id } from "./strings.id";
import { it } from "./strings.it";
import { ja } from "./strings.ja";
import { ko } from "./strings.ko";
import { pt } from "./strings.pt";
import { th } from "./strings.th";
import { tr } from "./strings.tr";
import { vi } from "./strings.vi";
import { zh } from "./strings.zh";

export interface SupportStrings {
  /** The menu item, the footer button and the button of the card. */
  menu: string;
  title: string;
  text: string;
  /** The same in one breath, for the small card on the map. */
  card: string;
  kofi: string;
  patreon: string;
  stone: string;
  small: string;
  close: string;
}

const en: SupportStrings = {
  menu: "Support the world",
  title: "Help the world grow",
  text: "AquaTerra shares a server with our other projects today. We are saving for one of its own. First goal: €300, about three months, with room for several hundred players at the same time. Any amount helps, and the game stays free.",
  card: "We are saving for a server of AquaTerra's own. Any amount helps, and the game stays free.",
  kofi: "Support on Ko-fi",
  patreon: "Monthly on Patreon",
  stone: "Put your name in stone",
  small: "Support on Ko-fi and Patreon is a thank you. It gives no Tide, income or votes.",
  close: "Close",
};

const registry: Partial<Record<Language, SupportStrings>> = { en, ar, bg, de, es, fr, id, it, ja, ko, pt, th, tr, vi, zh };
export const supportStrings = (lang: Language): SupportStrings => registry[lang] ?? en;
