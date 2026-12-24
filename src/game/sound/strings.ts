import type { Language } from "@/i18n/translations";
import { bg } from "./strings.bg";
import { it } from "./strings.it";
import { es } from "./strings.es";
import { pt } from "./strings.pt";
import { ja } from "./strings.ja";
import { ko } from "./strings.ko";
import { de } from "./strings.de";
import { ar } from "./strings.ar";
import { th } from "./strings.th";
import { tr } from "./strings.tr";

const en = {
  sound: "Sound",
  on: "Sound on",
  off: "Sound off",
  music: "Music & sea",
  effects: "Effects",
  hint: "Music of the world is made live by your browser: brighter by day, calmer at night.",
};

export type SoundStrings = typeof en;

const vi: SoundStrings = { sound: "Âm thanh", on: "Bật âm thanh", off: "Tắt âm thanh", music: "Nhạc & biển", effects: "Hiệu ứng", hint: "Nhạc của thế giới được trình duyệt tạo trực tiếp: tươi sáng ban ngày, êm dịu ban đêm." };
const zh: SoundStrings = { sound: "聲音", on: "開啟聲音", off: "關閉聲音", music: "音樂與海浪", effects: "音效", hint: "世界的音樂由你的瀏覽器即時生成：白天明亮，夜晚平靜。" };
const id: SoundStrings = { sound: "Suara", on: "Suara aktif", off: "Suara mati", music: "Musik & laut", effects: "Efek", hint: "Musik dunia dibuat langsung oleh browsermu: lebih cerah di siang hari, lebih tenang di malam hari." };

const fr: SoundStrings = { sound: "Son", on: "Son activé", off: "Son coupé", music: "Musique & mer", effects: "Effets", hint: "La musique du monde est créée en direct par votre navigateur : plus lumineuse le jour, plus calme la nuit." };

const registry: Partial<Record<Language, SoundStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };

export const soundStrings = (lang: Language): SoundStrings => registry[lang] ?? en;
