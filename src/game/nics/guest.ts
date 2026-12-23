/*
 * The Guest of the story (src/game/story). Whatever a resident asks NICS about him, his stones or the word on the
 * paper, the answer is the same and true: NICS does not know. It never goes to the model, so nothing can be guessed.
 */
import type { Language } from "@/i18n/translations";

const DONT_KNOW: Record<Language, string> = {
  en: "I do not know.", ru: "Я не знаю.", bg: "Не знам.", de: "Ich weiß es nicht.", fr: "Je ne sais pas.", it: "Non lo so.", es: "No lo sé.", pt: "Eu não sei.",
  id: "Saya tidak tahu.", vi: "Tôi không biết.", zh: "我不知道。", ja: "わかりません。", ko: "저는 모릅니다.", ar: "لا أعرف.",
};

/** The Guest himself, the man in the boat, the turban, the two stones, the empty paper. */
const ABOUT = [
  /\b(?:the|this|that) guest\b(?! ?book)|\bwho(?:'s| is) (?:the )?guest\b|\bmisafir\b/,
  /\bturban\b|тюрбан|чалм|عمامة/,
  /\b(?:man|stranger|person|lantern) (?:in|on) the boat\b|\bextra lantern\b|\bstranger on the (?:pier|bench)\b/,
  /\b(?:black|white|second|two) stones?\b|(?:чёрн|черн|бел|втор)\S* кам(?:ень|н)|два камня/,
  /(?:^|[^а-яё])гост(?:ь|я|ю|ем|е)(?![а-яё])|(?:^|[^а-я])гостът(?![а-я])/,
  /\b(?:der|den|dem) gast\b|\bl['’]invité\b|\bl['’]ospite\b|\bel huésped\b|\bo hóspede\b|\bsang tamu\b|vị khách|客人|お客|客|손님|الضيف/,
];

export const asksAboutGuest = (question: string) => {
  const q = question.toLowerCase().replace(/\s+/g, " ");
  return ABOUT.some((re) => re.test(q));
};
export const guestAnswer = (language: Language) => DONT_KNOW[language] ?? DONT_KNOW.en;
