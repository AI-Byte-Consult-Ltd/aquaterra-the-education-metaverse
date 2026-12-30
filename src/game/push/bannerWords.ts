/** The notification banner: only what the game really sends (server/push: harvest, offers on a plot, Tide bonuses). */
import type { Language } from "@/i18n/translations";

export const bannerWords: Partial<Record<Language, { title: string; text: string }>> = {
  en: { title: "Your harvest won't wait!", text: "We will tell you when your field is ripe, when someone makes an offer for your land and when a Tide bonus starts." },
  vi: { title: "Mùa màng không chờ đợi!", text: "Chúng tôi sẽ báo khi ruộng của bạn chín, khi có người trả giá mua đất của bạn và khi có thưởng Tide." },
  zh: { title: "收成可不等人！", text: "田地成熟、有人對你的土地出價，或 Tide 加贈開始時，我們會通知你。" },
  id: { title: "Panen tidak menunggu!", text: "Kami akan memberi tahu saat ladangmu matang, saat ada yang menawar tanahmu, dan saat bonus Tide dimulai." },
  fr: { title: "Votre récolte n'attend pas !", text: "Nous vous préviendrons quand votre champ sera mûr, quand quelqu'un fera une offre pour votre terrain et quand un bonus de Tide commencera." },
  it: { title: "Il raccolto non aspetta!", text: "Ti avviseremo quando il tuo campo sarà maturo, quando qualcuno farà un'offerta per il tuo terreno e quando inizierà un bonus di Tide." },
  de: { title: "Deine Ernte wartet nicht!", text: "Wir sagen dir Bescheid, wenn dein Feld reif ist, jemand ein Angebot für dein Land macht oder ein Tide-Bonus beginnt." },
  ar: { title: "محصولك لا ينتظر!", text: "سنخبرك عندما ينضج حقلك، وعندما يقدّم أحدهم عرضًا لشراء أرضك، وعندما تبدأ مكافأة Tide." },
  bg: { title: "Реколтата не чака!", text: "Ще ви кажем, когато нивата ви узрее, когато някой предложи цена за земята ви и когато започне бонус на Tide." },
  es: { title: "¡Tu cosecha no espera!", text: "Te avisaremos cuando tu campo esté listo, cuando alguien haga una oferta por tu terreno y cuando empiece un bono de Tide." },
  pt: { title: "Sua colheita não espera!", text: "Avisaremos quando seu campo estiver pronto, quando alguém fizer uma oferta pelo seu terreno e quando começar um bônus de Tide." },
  ja: { title: "収穫は待ってくれません！", text: "畑が実ったとき、あなたの土地に購入の申し出があったとき、Tideボーナスが始まったときにお知らせします。" },
  ko: { title: "수확은 기다려 주지 않아요!", text: "밭이 익었을 때, 누군가 내 땅에 가격을 제안했을 때, Tide 보너스가 시작될 때 알려 드립니다." },
  th: { title: "ผลผลิตไม่รอใคร!", text: "เราจะแจ้งคุณเมื่อแปลงของคุณสุก เมื่อมีคนเสนอซื้อที่ดินของคุณ และเมื่อโบนัส Tide เริ่มขึ้น" },
  tr: { title: "Hasadın beklemez!", text: "Tarlan olgunlaşınca, biri arsana teklif verince ve Tide bonusu başlayınca sana haber vereceğiz." },
};
