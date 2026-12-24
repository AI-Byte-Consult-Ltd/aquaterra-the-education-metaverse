/*
 * The story (src/game/story). Whatever a resident asks NICS about the floor 109, the journal or its people, the answer is
 * the same and true: it does not know. It never goes to the model, so nothing can be guessed or made up.
 */
import type { Language } from "@/i18n/translations";

const DONT_KNOW: Record<Language, string> = {
  en: "I do not know.", ru: "Я не знаю.", bg: "Не знам.", de: "Ich weiß es nicht.", fr: "Je ne sais pas.", it: "Non lo so.", es: "No lo sé.", pt: "Eu não sei.",
  id: "Saya tidak tahu.", vi: "Tôi không biết.", zh: "我不知道。", ja: "わかりません。", ko: "저는 모릅니다.", ar: "لا أعرف.", tr: "Bilmiyorum.", th: "ผมไม่รู้",
};

const ABOUT = [
  /(?:^|[^\d.,]|[^\d][.,])109(?!\d|[.,]\d)/,
  /\b(?:extra|hidden|secret) floor\b|лишн\S* этаж|тайн\S* этаж|\b(?:gizli|sakl[ıi]|ekstra) kat\b|ชั้นลับ|ชั้นที่ซ่อน/,
  /\bjournal\b|\btagebuch\b|(?<![a-zà-ÿ])(?:el|del|al|il|nel|sul|dal|o|do|no|ao|um|un) di[aá]rio(?![a-z])|\bjurnal\b|nhật ký|журнал|дневник|日記|日誌|日志|航海日|일지|يوميات|دفتر|günlüğ|günlükte|สมุดบันทึก|(?:ใน|หน้า)บันทึก|บันทึก(?:ของ|เล่ม)/,
  /\b(?:torn|missing|last) page\b|вырва\S* страниц|последн\S* страниц|обрыв(?:ок|к)|(?:yırtık|kayıp|son) sayfa|หน้า(?:ที่ขาด|ที่หายไป|สุดท้าย)/,
  /\bpiano\b|\bpianist|pianofort|klavier|пиан|鋼琴|钢琴|ピアノ|피아노|بيانو|piyan|เปียโน/,
  /\b(?:marisol|amara|tessa|nils|samir)\b|марисол|амар[аыуе](?![а-я])|тесс[аыуе](?![а-я])|нильс|самир/,
  /\bsix (?:chairs|worlds)\b|шесть (?:кресел|миров)|altı (?:sandalye|koltuk|dünya)|(?:เก้าอี้|โลก)(?:ทั้ง)?(?:หก|6)/,
];

export const asksAboutStory = (question: string) => {
  const q = question.toLowerCase().replace(/\s+/g, " ");
  return ABOUT.some((re) => re.test(q));
};
export const storyAnswer = (language: Language) => DONT_KNOW[language] ?? DONT_KNOW.en;
