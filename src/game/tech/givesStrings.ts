import type { Language } from "@/i18n/translations";

/** One fixed order, so every language says the same things. */
type Row = [title: string, text: string, perEra: string, perSet: string, recipes: string, upgrade: string, gives: string, island: string, forAll: string];
const R: Partial<Record<Language, Row>> = {
  en: ["Newer era, more TIDE", "Residents open each era together. Once it is open, everyone can use it, even if you gave nothing.", "for each new era", "for each new set", "New recipes", "Upgrade my home", "What it gives you", "Your own island", "Open for everyone"],
  fr: ["Époque plus récente, plus de TIDE", "Les résidents ouvrent chaque époque ensemble. Une fois ouverte, elle sert à tous, même à ceux qui n'ont rien donné.", "par nouvelle époque", "par nouveau jeu", "Nouvelles recettes", "Améliorer ma maison", "Ce qu'elle vous apporte", "Votre propre île", "Ouverte à tous"],
  it: ["Epoca più nuova, più TIDE", "I residenti aprono ogni epoca insieme. Una volta aperta, vale per tutti, anche per chi non ha donato nulla.", "per ogni nuova epoca", "per ogni nuovo set", "Nuove ricette", "Migliora la mia casa", "Cosa ti dà", "Un'isola tutta tua", "Aperta a tutti"],
  de: ["Neuere Epoche, mehr TIDE", "Die Bewohner öffnen jede Epoche gemeinsam. Ist sie offen, können alle sie nutzen, auch wer nichts gegeben hat.", "je neuer Epoche", "je neuem Satz", "Neue Rezepte", "Mein Haus verbessern", "Das bringt sie dir", "Deine eigene Insel", "Offen für alle"],
  es: ["Era más nueva, más TIDE", "Los residentes abren cada era juntos. Una vez abierta, todos pueden usarla, aunque no hayas dado nada.", "por cada nueva era", "por cada nuevo juego", "Nuevas recetas", "Mejorar mi casa", "Qué te da", "Tu propia isla", "Abierta para todos"],
  pt: ["Era mais nova, mais TIDE", "Os moradores abrem cada era juntos. Depois de aberta, todos podem usá-la, mesmo quem não deu nada.", "por cada nova era", "por cada novo conjunto", "Novas receitas", "Melhorar minha casa", "O que ela dá a você", "Sua própria ilha", "Aberta para todos"],
  bg: ["По-нова епоха, повече TIDE", "Жителите отварят всяка епоха заедно. Щом е отворена, важи за всички, дори да не сте дали нищо.", "за всяка нова епоха", "за всеки нов комплект", "Нови рецепти", "Подобри дома ми", "Какво ви дава", "Ваш собствен остров", "Отворена за всички"],
  id: ["Era lebih baru, TIDE lebih banyak", "Warga membuka setiap era bersama. Setelah terbuka, semua bisa memakainya, meski kamu tidak menyumbang.", "tiap era baru", "tiap set baru", "Resep baru", "Tingkatkan rumahku", "Yang kamu dapat", "Pulaumu sendiri", "Terbuka untuk semua"],
  vi: ["Thời đại càng mới, càng nhiều TIDE", "Cư dân cùng nhau mở từng thời đại. Khi đã mở, ai cũng dùng được, kể cả khi bạn chưa góp gì.", "mỗi thời đại mới", "mỗi bộ mới", "Công thức mới", "Nâng cấp nhà tôi", "Bạn nhận được gì", "Hòn đảo riêng của bạn", "Mở cho mọi người"],
  zh: ["時代越新，TIDE 越多", "居民一起開啟每個時代。開啟後人人都能使用，即使你沒有捐獻。", "每個新時代", "每套新工具", "新配方", "升級我的家", "它帶給你什麼", "屬於你的島嶼", "人人可用"],
  ja: ["新しい時代ほど、TIDEが増える", "時代は住民みんなで開きます。開いた時代は、寄付していなくても誰でも使えます。", "新しい時代ごとに", "新しい道具ごとに", "新しいレシピ", "家をアップグレード", "この時代の特典", "自分だけの島", "誰でも使えます"],
  ko: ["새 시대일수록 TIDE가 더 많이", "주민들이 함께 시대를 엽니다. 열린 시대는 기부하지 않았어도 누구나 쓸 수 있습니다.", "새 시대마다", "새 도구 세트마다", "새 제작법", "내 집 업그레이드", "이 시대의 혜택", "나만의 섬", "모두에게 열림"],
  tr: ["Yeni çağ, daha çok TIDE", "Sakinler her çağı birlikte açar. Açılınca herkes kullanır, hiçbir şey vermemiş olsan bile.", "her yeni çağ için", "her yeni takım için", "Yeni tarifler", "Evimi geliştir", "Sana ne kazandırır", "Kendi adan", "Herkese açık"],
  th: ["ยุคใหม่ขึ้น TIDE มากขึ้น", "ชาวเมืองช่วยกันเปิดแต่ละยุค เมื่อเปิดแล้วทุกคนใช้ได้ แม้คุณไม่ได้บริจาค", "ต่อยุคใหม่", "ต่อชุดใหม่", "สูตรใหม่", "อัปเกรดบ้านของฉัน", "สิ่งที่คุณได้รับ", "เกาะของคุณเอง", "เปิดให้ทุกคน"],
  ar: ["عصر أحدث، TIDE أكثر", "يفتح السكان كل عصر معًا. وعندما يُفتح يستخدمه الجميع، حتى لو لم تتبرع بشيء.", "لكل عصر جديد", "لكل طقم جديد", "وصفات جديدة", "طوّر منزلي", "ماذا يمنحك", "جزيرتك الخاصة", "مفتوح للجميع"],
};
export const GIVES_LANGS = Object.keys(R);
export function givesStrings(lang: Language) {
  const [title, text, perEra, perSet, recipes, upgrade, gives, island, forAll] = R[lang] ?? R.en!;
  return { title, text, perEra, perSet, recipes, upgrade, gives, island, forAll };
}
