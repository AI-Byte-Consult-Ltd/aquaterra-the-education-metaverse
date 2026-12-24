/** Texts of the packs that carry things: the home in the Starter Pack and the Winter Pack (server/packs/packs.sql). */
import type { Language } from "@/i18n/translations";
import type { StoreError } from "./storeBilling";
import { th } from "./packs.th";
import { tr } from "./packs.tr";

const n = (v: number) => v.toLocaleString("en");

export interface PackStrings {
  /** Offer on the map, right after the first plot. */
  offerTitle: string;
  offerText: (tide: number) => string;
  /** What the Starter Pack holds besides Tide, for the shop. */
  home: string;
  once: string;
  /** After the purchase. */
  homeReady: string;
  buildHome: string;
  /** Plot page: the cottage is already paid for. */
  homeFree: string;
  winterTitle: string;
  /** What the Winter Pack holds besides Tide. */
  winterItems: string;
  /** `date`: the last day on sale. */
  winterUntil: (date: string) => string;
  winterReady: string;
  toDecor: string;
  winterUsed: { store: (e: StoreError) => string | null; web: string };
}

const used = (store: string, web: string) => ({ store: (e: StoreError) => (e === "starter_used" ? store : null), web });

const en: PackStrings = {
  offerTitle: "Put a home on your land",
  offerText: (t) => `The Starter Pack gives you a home for your plot and ${n(t)} TIDE for whatever comes next. One per resident.`,
  home: "+ a home for your plot",
  once: "One per resident",
  homeReady: "Your home is waiting. Build it on your plot, it is already paid for.",
  buildHome: "Build my home",
  homeFree: "Free: the home from your Starter Pack",
  winterTitle: "Winter Pack",
  winterItems: "+ frosted fir and garland arch for your plot",
  winterUntil: (d) => `One per resident · until ${d}`,
  winterReady: "Your frosted fir and garland arch are in the storeroom.",
  toDecor: "Place them",
  winterUsed: used("You already have the Winter Pack. It is one per resident; Google refunds this payment within 3 days.", "You already have the Winter Pack."),
};
const bg: PackStrings = {
  offerTitle: "Постройте дом на своята земя",
  offerText: (t) => `Стартовият пакет ви дава дом за парцела и ${n(t)} TIDE за всичко след това. Веднъж на жител.`,
  home: "+ дом за вашия парцел",
  once: "По един на жител",
  homeReady: "Домът ви чака. Постройте го на парцела си, вече е платен.",
  buildHome: "Построй дома ми",
  homeFree: "Безплатно: домът от Стартовия пакет",
  winterTitle: "Зимен пакет",
  winterItems: "+ заснежена ела и арка с гирлянди за парцела",
  winterUntil: (d) => `По един на жител · до ${d}`,
  winterReady: "Заснежената ела и арката с гирлянди са в склада ви.",
  toDecor: "Постави ги",
  winterUsed: used("Вече имате Зимния пакет. Той е по един на жител; Google връща това плащане до 3 дни.", "Вече имате Зимния пакет."),
};
const de: PackStrings = {
  offerTitle: "Stell ein Haus auf dein Land",
  offerText: (t) => `Das Starter-Paket gibt dir ein Haus für dein Grundstück und ${n(t)} TIDE für alles Weitere. Einmal pro Bewohner.`,
  home: "+ ein Haus für dein Grundstück",
  once: "Eins pro Bewohner",
  homeReady: "Dein Haus wartet. Bau es auf deinem Grundstück, es ist schon bezahlt.",
  buildHome: "Mein Haus bauen",
  homeFree: "Kostenlos: das Haus aus deinem Starter-Paket",
  winterTitle: "Winterpaket",
  winterItems: "+ verschneite Tanne und Lichterbogen für dein Grundstück",
  winterUntil: (d) => `Eins pro Bewohner · bis ${d}`,
  winterReady: "Die verschneite Tanne und der Lichterbogen liegen in deinem Lager.",
  toDecor: "Aufstellen",
  winterUsed: used("Du hast das Winterpaket schon. Es gibt eins pro Bewohner; Google erstattet diese Zahlung innerhalb von 3 Tagen.", "Du hast das Winterpaket schon."),
};
const fr: PackStrings = {
  offerTitle: "Posez une maison sur votre terrain",
  offerText: (t) => `Le Pack de départ vous donne une maison pour votre parcelle et ${n(t)} TIDE pour la suite. Un par résident.`,
  home: "+ une maison pour votre parcelle",
  once: "Un par résident",
  homeReady: "Votre maison vous attend. Construisez-la sur votre parcelle, elle est déjà payée.",
  buildHome: "Construire ma maison",
  homeFree: "Gratuit : la maison de votre Pack de départ",
  winterTitle: "Pack d'hiver",
  winterItems: "+ un sapin enneigé et une arche de guirlandes pour votre parcelle",
  winterUntil: (d) => `Un par résident · jusqu'au ${d}`,
  winterReady: "Le sapin enneigé et l'arche de guirlandes sont dans votre réserve.",
  toDecor: "Les placer",
  winterUsed: used("Vous avez déjà le Pack d'hiver. Il est limité à un par résident ; Google rembourse ce paiement sous 3 jours.", "Vous avez déjà le Pack d'hiver."),
};
const it: PackStrings = {
  offerTitle: "Metti una casa sul tuo terreno",
  offerText: (t) => `Lo Starter Pack ti dà una casa per il tuo lotto e ${n(t)} TIDE per tutto il resto. Uno per residente.`,
  home: "+ una casa per il tuo lotto",
  once: "Uno per residente",
  homeReady: "La tua casa ti aspetta. Costruiscila sul tuo lotto, è già pagata.",
  buildHome: "Costruisci la mia casa",
  homeFree: "Gratis: la casa del tuo Starter Pack",
  winterTitle: "Pacchetto invernale",
  winterItems: "+ un abete innevato e un arco di ghirlande per il tuo lotto",
  winterUntil: (d) => `Uno per residente · fino al ${d}`,
  winterReady: "L'abete innevato e l'arco di ghirlande sono nel tuo magazzino.",
  toDecor: "Posizionali",
  winterUsed: used("Hai già il Pacchetto invernale. È uno per residente; Google rimborsa questo pagamento entro 3 giorni.", "Hai già il Pacchetto invernale."),
};
const id: PackStrings = {
  offerTitle: "Dirikan rumah di tanahmu",
  offerText: (t) => `Paket Pemula memberimu rumah untuk petakmu dan ${n(t)} TIDE untuk langkah berikutnya. Satu per penghuni.`,
  home: "+ rumah untuk petakmu",
  once: "Satu per penghuni",
  homeReady: "Rumahmu sudah menunggu. Bangun di petakmu, sudah dibayar.",
  buildHome: "Bangun rumahku",
  homeFree: "Gratis: rumah dari Paket Pemula",
  winterTitle: "Paket Musim Dingin",
  winterItems: "+ cemara bersalju dan gapura lampu untuk petakmu",
  winterUntil: (d) => `Satu per penghuni · sampai ${d}`,
  winterReady: "Cemara bersalju dan gapura lampu ada di gudangmu.",
  toDecor: "Pasang",
  winterUsed: used("Kamu sudah punya Paket Musim Dingin. Hanya satu per penghuni; Google mengembalikan pembayaran ini dalam 3 hari.", "Kamu sudah punya Paket Musim Dingin."),
};
const vi: PackStrings = {
  offerTitle: "Dựng ngôi nhà trên đất của bạn",
  offerText: (t) => `Gói khởi đầu cho bạn một ngôi nhà trên lô đất và ${n(t)} TIDE cho những bước tiếp theo. Mỗi cư dân một gói.`,
  home: "+ một ngôi nhà cho lô đất của bạn",
  once: "Mỗi cư dân một gói",
  homeReady: "Ngôi nhà đang chờ bạn. Hãy xây trên lô đất của mình, nhà đã được trả tiền.",
  buildHome: "Xây nhà của tôi",
  homeFree: "Miễn phí: ngôi nhà trong Gói khởi đầu",
  winterTitle: "Gói mùa đông",
  winterItems: "+ cây thông phủ tuyết và cổng đèn cho lô đất của bạn",
  winterUntil: (d) => `Mỗi cư dân một gói · đến ${d}`,
  winterReady: "Cây thông phủ tuyết và cổng đèn đã ở trong kho của bạn.",
  toDecor: "Đặt lên đất",
  winterUsed: used("Bạn đã có Gói mùa đông. Mỗi cư dân chỉ một gói; Google sẽ hoàn khoản thanh toán này trong 3 ngày.", "Bạn đã có Gói mùa đông."),
};
const zh: PackStrings = {
  offerTitle: "在你的土地上蓋一棟房子",
  offerText: (t) => `新手禮包送你一棟蓋在地塊上的房子，還有 ${n(t)} TIDE 供你繼續發展。每位居民限購一次。`,
  home: "+ 一棟蓋在你地塊上的房子",
  once: "每位居民限購一次",
  homeReady: "你的房子在等你。到你的地塊上建造吧，費用已付清。",
  buildHome: "建造我的房子",
  homeFree: "免費：新手禮包裡的房子",
  winterTitle: "冬季禮包",
  winterItems: "+ 雪松與彩燈拱門，裝飾你的地塊",
  winterUntil: (d) => `每位居民限購一次 · 至 ${d}`,
  winterReady: "雪松與彩燈拱門已放進你的倉庫。",
  toDecor: "去擺放",
  winterUsed: used("你已經有冬季禮包了。每位居民限購一次；Google 會在 3 天內退回這筆款項。", "你已經有冬季禮包了。"),
};
const ar: PackStrings = {
  offerTitle: "ضع منزلاً على أرضك",
  offerText: (t) => `حزمة البداية تمنحك منزلاً لقطعتك و${n(t)} TIDE لما يأتي بعد ذلك. واحدة لكل مقيم.`,
  home: "+ منزل لقطعة أرضك",
  once: "واحدة لكل مقيم",
  homeReady: "منزلك بانتظارك. ابنِه على قطعتك، فثمنه مدفوع.",
  buildHome: "ابنِ منزلي",
  homeFree: "مجاناً: المنزل من حزمة البداية",
  winterTitle: "حزمة الشتاء",
  winterItems: "+ شجرة تنوب مكسوة بالثلج وقوس أضواء لقطعتك",
  winterUntil: (d) => `واحدة لكل مقيم · حتى ${d}`,
  winterReady: "شجرة التنوب المثلجة وقوس الأضواء في مخزنك.",
  toDecor: "ضعهما",
  winterUsed: used("لديك حزمة الشتاء بالفعل. واحدة لكل مقيم؛ ستعيد Google هذا المبلغ خلال 3 أيام.", "لديك حزمة الشتاء بالفعل."),
};

const es: PackStrings = {
  offerTitle: "Pon una casa en tu terreno",
  offerText: (t) => `El Paquete inicial te da una casa para tu parcela y ${n(t)} TIDE para lo que venga después. Uno por residente.`,
  home: "+ una casa para tu parcela",
  once: "Uno por residente",
  homeReady: "Tu casa te espera. Constrúyela en tu parcela, ya está pagada.",
  buildHome: "Construir mi casa",
  homeFree: "Gratis: la casa de tu Paquete inicial",
  winterTitle: "Paquete de invierno",
  winterItems: "+ abeto escarchado y arco de guirnaldas para tu parcela",
  winterUntil: (d) => `Uno por residente · hasta el ${d}`,
  winterReady: "Tu abeto escarchado y tu arco de guirnaldas están en tu depósito.",
  toDecor: "Colocarlos",
  winterUsed: used("Ya tienes el Paquete de invierno. Es uno por residente; Google devuelve este pago en un plazo de 3 días.", "Ya tienes el Paquete de invierno."),
};

const pt: PackStrings = {
  offerTitle: "Coloque uma casa no seu terreno",
  offerText: (t) => `O Pacote inicial dá uma casa para o seu lote e ${n(t)} TIDE para o que vier depois. Um por morador.`,
  home: "+ uma casa para o seu lote",
  once: "Um por morador",
  homeReady: "Sua casa está esperando. Construa no seu lote, ela já está paga.",
  buildHome: "Construir minha casa",
  homeFree: "Grátis: a casa do seu Pacote inicial",
  winterTitle: "Pacote de Inverno",
  winterItems: "+ pinheiro nevado e arco de guirlandas para o seu lote",
  winterUntil: (d) => `Um por morador · até ${d}`,
  winterReady: "Seu pinheiro nevado e seu arco de guirlandas estão no seu depósito.",
  toDecor: "Colocar",
  winterUsed: used("Você já tem o Pacote de Inverno. É um por morador; o Google devolve este pagamento em até 3 dias.", "Você já tem o Pacote de Inverno."),
};

const ja: PackStrings = {
  offerTitle: "土地に家を建てましょう",
  offerText: (t) => `スターターパックには、区画に建てる家と、次の一歩のための${n(t)} TIDEが入っています。1人1回限り。`,
  home: "+ 区画に建てる家",
  once: "1人1回限り",
  homeReady: "家が待っています。支払い済みなので、区画に建てましょう。",
  buildHome: "家を建てる",
  homeFree: "無料: スターターパックの家",
  winterTitle: "ウィンターパック",
  winterItems: "+ 区画に飾る霜のモミの木とガーランドアーチ",
  winterUntil: (d) => `1人1回限り · ${d}まで`,
  winterReady: "霜のモミの木とガーランドアーチは保管庫にあります。",
  toDecor: "飾る",
  winterUsed: used("ウィンターパックはすでにお持ちです。1人1回限りのため、このお支払いはGoogleから3日以内に返金されます。", "ウィンターパックはすでにお持ちです。"),
};

const ko: PackStrings = {
  offerTitle: "내 땅에 집을 지으세요",
  offerText: (t) => `스타터 팩에는 부지에 지을 집과 다음 단계를 위한 ${n(t)} TIDE가 들어 있습니다. 주민당 하나.`,
  home: "+ 부지에 지을 집",
  once: "주민당 하나",
  homeReady: "집이 기다리고 있습니다. 이미 결제되었으니 부지에 지으세요.",
  buildHome: "내 집 짓기",
  homeFree: "무료: 스타터 팩의 집",
  winterTitle: "윈터 팩",
  winterItems: "+ 부지에 놓을 서리 내린 전나무와 화환 아치",
  winterUntil: (d) => `주민당 하나 · ${d}까지`,
  winterReady: "서리 내린 전나무와 화환 아치가 보관함에 있습니다.",
  toDecor: "놓으러 가기",
  winterUsed: used("이미 윈터 팩을 가지고 있습니다. 주민당 하나이며, 이 결제는 Google에서 3일 안에 환불됩니다.", "이미 윈터 팩을 가지고 있습니다."),
};

export const packRegistry: Partial<Record<Language, PackStrings>> = { en, bg, de, fr, it, id, vi, zh, ar, es, pt, ja, ko, th, tr };
export const packStrings = (l: Language): PackStrings => packRegistry[l] ?? en;
