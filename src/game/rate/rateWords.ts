/** The rating banner: a neutral request, without a question about an opinion and without a promise (Google's rules). */
import type { Language } from "@/i18n/translations";

export const rateWords: Partial<Record<Language, { title: string; text: string; open: string }>> = {
  en: { title: "Rate AquaTerra on Google Play", text: "Your rating helps other players find our world, and your review tells us what to build next.", open: "Open Google Play" },
  vi: { title: "Đánh giá AquaTerra trên Google Play", text: "Đánh giá của bạn giúp người chơi khác tìm thấy thế giới này và cho chúng tôi biết nên xây gì tiếp theo.", open: "Mở Google Play" },
  zh: { title: "在 Google Play 為 AquaTerra 評分", text: "你的評分能幫助其他玩家找到我們的世界，你的評論會告訴我們接下來該建造什麼。", open: "開啟 Google Play" },
  id: { title: "Beri nilai AquaTerra di Google Play", text: "Nilaimu membantu pemain lain menemukan dunia kita, dan ulasanmu memberi tahu kami apa yang perlu dibangun berikutnya.", open: "Buka Google Play" },
  fr: { title: "Notez AquaTerra sur Google Play", text: "Votre note aide d'autres joueurs à trouver notre monde, et votre avis nous dit quoi construire ensuite.", open: "Ouvrir Google Play" },
  it: { title: "Valuta AquaTerra su Google Play", text: "Il tuo voto aiuta altri giocatori a trovare il nostro mondo e la tua recensione ci dice cosa costruire dopo.", open: "Apri Google Play" },
  de: { title: "Bewerte AquaTerra bei Google Play", text: "Deine Bewertung hilft anderen, unsere Welt zu finden, und deine Rezension zeigt uns, was wir als Nächstes bauen sollen.", open: "Google Play öffnen" },
  ar: { title: "قيّم AquaTerra على Google Play", text: "يساعد تقييمك لاعبين آخرين على العثور على عالمنا، وتخبرنا مراجعتك بما ينبغي أن نبنيه بعد ذلك.", open: "افتح Google Play" },
  bg: { title: "Оценете AquaTerra в Google Play", text: "Вашата оценка помага на други играчи да намерят нашия свят, а отзивът ви ни подсказва какво да построим след това.", open: "Отвори Google Play" },
  es: { title: "Valora AquaTerra en Google Play", text: "Tu valoración ayuda a otros jugadores a encontrar nuestro mundo y tu reseña nos dice qué construir después.", open: "Abrir Google Play" },
  pt: { title: "Avalie o AquaTerra no Google Play", text: "Sua nota ajuda outros jogadores a encontrar nosso mundo, e sua avaliação nos diz o que construir a seguir.", open: "Abrir o Google Play" },
  ja: { title: "Google Play で AquaTerra を評価", text: "評価はほかのプレイヤーがこの世界を見つける助けになり、レビューは次に何を作るかの参考になります。", open: "Google Play を開く" },
  ko: { title: "Google Play에서 AquaTerra 평가하기", text: "평점은 다른 플레이어가 우리 세계를 찾는 데 도움이 되고, 리뷰는 다음에 무엇을 만들지 알려 줍니다.", open: "Google Play 열기" },
  th: { title: "ให้คะแนน AquaTerra บน Google Play", text: "คะแนนของคุณช่วยให้ผู้เล่นคนอื่นพบโลกของเรา และรีวิวของคุณบอกเราว่าควรสร้างอะไรต่อไป", open: "เปิด Google Play" },
  tr: { title: "AquaTerra'yı Google Play'de değerlendir", text: "Puanın başka oyuncuların dünyamızı bulmasına yardım eder, yorumun da bize sırada ne inşa edeceğimizi söyler.", open: "Google Play'i aç" },
};
