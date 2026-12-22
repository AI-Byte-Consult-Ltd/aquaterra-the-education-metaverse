import { RANKS, type Rank, type Tradition } from "./Arms";

/**
 * Titles outside Europe keep their own name in every language, with the original script beside it.
 * The steps are matched by order of rank inside each tradition: none of them is royal or religious office.
 */
const LADDERS: Record<Exclude<Tradition, "europe">, [name: string, script: string][]> = {
  china: [["Yunjiwei", "雲騎尉"], ["Jiduwei", "騎都尉"], ["Nan", "男"], ["Zi", "子"], ["Bo", "伯"], ["Hou", "侯"], ["Gong", "公"]],
  japan: [["Samurai", "侍"], ["Hatamoto", "旗本"], ["Danshaku", "男爵"], ["Shishaku", "子爵"], ["Hakushaku", "伯爵"], ["Kōshaku", "侯爵"], ["Kōshaku", "公爵"]],
  vietnam: [["Phi Kỵ Úy", ""], ["Kỵ Đô Úy", ""], ["Nam", ""], ["Tử", ""], ["Bá", ""], ["Hầu", ""], ["Công", ""]],
  india: [["Rai", "राय"], ["Raja", "राजा"], ["Raja Bahadur", "राजा बहादुर"], ["Raja Rai Bahadur", "राजा राय बहादुर"], ["Raja Rai-i-Rayan", "राजा राय-ए-रायान"], ["Maharaja", "महाराजा"], ["Maharaja Bahadur", "महाराजा बहादुर"]],
  ottoman: [["Sipahi", ""], ["Zaim", ""], ["Alaybeyi", ""], ["Sancakbeyi", ""], ["Beylerbeyi", ""], ["Vezir", ""], ["Sadrazam", ""]],
  arab: [["Faris", "فارس"], ["Amir Khamsa", "أمير خمسة"], ["Amir Ashara", "أمير عشرة"], ["Amir Arbain", "أمير أربعين"], ["Amir Mia", "أمير مئة"], ["Naib as-Saltana", "نائب السلطنة"], ["Atabak al-Asakir", "أتابك العساكر"]],
  java: [["Bekel", ""], ["Lurah", ""], ["Panewu", ""], ["Wedana", ""], ["Tumenggung", ""], ["Arya", ""], ["Adipati", ""]],
  ethiopia: [["Balambaras", "ባላምባራስ"], ["Grazmach", "ግራዝማች"], ["Qegnazmach", "ቀኛዝማች"], ["Fitawrari", "ፊታውራሪ"], ["Dejazmach", "ደጃዝማች"], ["Ras", "ራስ"], ["Ras Bitwoded", "ራስ ቢትወደድ"]],
};

/** The title's own name and script, or null for the European ladder, whose names are translated. */
export function ownTitle(tradition: Tradition, rank: Rank): { name: string; script: string } | null {
  if (tradition === "europe") return null;
  const [name, script] = LADDERS[tradition][RANKS.indexOf(rank)];
  return { name, script };
}
