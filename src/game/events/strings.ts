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

const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  span,
  title: "Market News",
  short: "Market News",
  intro:
    "The world is alive and so are its prices. Droughts, storms, ore strikes and building booms move the Reserve price of the goods they touch, for a day or three. Everything follows: selling to the Reserve, trade routes, freight contracts, the Builder Depot. Sell into a spike, hold through a slump.",
  now: "Happening now",
  quiet: "A quiet day on the markets. A new event can start at the turn of the day.",
  past: "Recently",
  ends: (s: string) => `ends in ${s}`,
  nextDay: (s: string) => `Next news in ${s}`,
  pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "Prices now",
  failed: "No connection to the city. Please try again.",
  kind: {
    drought: { emoji: "🌵", title: "Drought", text: "Dry fields across the south: fruit, vegetables and grain are scarce." },
    bumper: { emoji: "🌾", title: "Bumper harvest", text: "Barns are overflowing: fruit, vegetables and grain are cheap." },
    stormsea: { emoji: "🌊", title: "Storm keeps the boats in port", text: "Rough seas: fish, mussels and shrimp are rare at the docks." },
    calmsea: { emoji: "🐟", title: "Calm seas, full nets", text: "A long calm and big catches: seafood is cheap." },
    boom: { emoji: "🏗️", title: "Construction boom", text: "Cranes everywhere: bricks, concrete, steel, glass and building materials are in demand." },
    orestrike: { emoji: "⛏️", title: "Ore strike", text: "A rich new vein in the hills: iron, copper and stone are plentiful." },
    goldrush: { emoji: "🪙", title: "Gold rush", text: "Everyone wants gold today." },
    oilglut: { emoji: "🛢️", title: "Oil glut", text: "Tanks are full: oil is cheap." },
    festival: { emoji: "🌷", title: "Flower festival", text: "The city decorates every street: flowers sell high." },
    frost: { emoji: "❄️", title: "Frost on the plantations", text: "A cold night hit tea and coffee." },
    techfair: { emoji: "🤖", title: "Tech fair", text: "Crafted goods are the talk of the city." },
    timber: { emoji: "🪵", title: "Timber glut", text: "Too much wood, clay and sand on the market." },
  } as Record<string, { emoji: string; title: string; text: string }>,
};

export type NewsStrings = typeof en;
const evKinds = (t: Record<string, [string, string]>) =>
  Object.fromEntries(Object.entries(en.kind).map(([k, v]) => [k, { emoji: v.emoji, title: t[k]?.[0] ?? v.title, text: t[k]?.[1] ?? v.text }]));
const vi: NewsStrings = {
  span, title: "Tin thị trường", short: "Tin thị trường",
  intro: "Thế giới sống động và giá cả cũng vậy. Hạn hán, bão, mỏ quặng mới và cơn sốt xây dựng làm thay đổi giá Dự trữ của các mặt hàng liên quan trong một đến ba ngày. Mọi thứ đều theo đó: bán cho Quỹ Dự trữ, tuyến buôn bán, hợp đồng vận tải, Kho vật liệu. Bán khi giá vọt, giữ khi giá giảm.",
  now: "Đang diễn ra", quiet: "Một ngày yên ả trên thị trường. Sự kiện mới có thể bắt đầu khi sang ngày.", past: "Gần đây",
  ends: (s: string) => `kết thúc sau ${s}`, nextDay: (s: string) => `Tin mới sau ${s}`, pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "Giá hiện tại", failed: "Không kết nối được với thành phố. Vui lòng thử lại.",
  kind: evKinds({
    drought: ["Hạn hán", "Đồng ruộng phía nam khô cằn: trái cây, rau củ và ngũ cốc khan hiếm."],
    bumper: ["Được mùa", "Kho đầy ắp: trái cây, rau củ và ngũ cốc rẻ."],
    stormsea: ["Bão giữ thuyền trong cảng", "Biển động: cá, vẹm và tôm hiếm ở bến."],
    calmsea: ["Biển lặng, lưới đầy", "Biển lặng lâu và mẻ lưới lớn: hải sản rẻ."],
    boom: ["Bùng nổ xây dựng", "Cần cẩu khắp nơi: gạch, bê tông, thép, kính và vật liệu xây dựng đang được săn đón."],
    orestrike: ["Phát hiện mỏ quặng", "Một mạch quặng giàu mới trên đồi: sắt, đồng và đá dồi dào."],
    goldrush: ["Cơn sốt vàng", "Hôm nay ai cũng muốn vàng."],
    oilglut: ["Thừa dầu", "Bồn chứa đã đầy: dầu rẻ."],
    festival: ["Lễ hội hoa", "Thành phố trang trí mọi con phố: hoa bán được giá cao."],
    frost: ["Sương giá ở đồn điền", "Một đêm lạnh đã ảnh hưởng tới trà và cà phê."],
    techfair: ["Hội chợ công nghệ", "Hàng chế tạo là chủ đề nóng của thành phố."],
    timber: ["Thừa gỗ", "Quá nhiều gỗ, đất sét và cát trên thị trường."],
  }),
};
const zh: NewsStrings = {
  span, title: "市場新聞", short: "市場新聞",
  intro: "世界是活的，價格也是。乾旱、風暴、礦脈發現和建設熱潮會在一到三天內改變相關貨物的儲備價。一切都跟著變：賣給儲備、貿易路線、貨運合約、建材庫。價格飆升時賣出，低迷時持有。",
  now: "正在發生", quiet: "市場平靜的一天。新事件可能在換日時開始。", past: "最近",
  ends: (s: string) => `${s} 後結束`, nextDay: (s: string) => `${s} 後有新消息`, pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "目前價格", failed: "無法連線到城市，請再試一次。",
  kind: evKinds({
    drought: ["乾旱", "南方田地乾涸：水果、蔬菜和穀物短缺。"],
    bumper: ["大豐收", "穀倉滿溢：水果、蔬菜和穀物便宜。"],
    stormsea: ["風暴讓船隻留港", "海象惡劣：碼頭的魚、淡菜和蝦稀少。"],
    calmsea: ["風平浪靜，滿網而歸", "長時間平靜加上大豐收：海產便宜。"],
    boom: ["建設熱潮", "到處都是起重機：磚塊、混凝土、鋼材、玻璃和建材需求旺盛。"],
    orestrike: ["發現礦脈", "山上發現豐富的新礦脈：鐵、銅和石材充足。"],
    goldrush: ["淘金熱", "今天人人都想要黃金。"],
    oilglut: ["石油過剩", "油槽已滿：石油便宜。"],
    festival: ["花卉節", "城市裝飾了每條街道：花卉賣得很貴。"],
    frost: ["種植園降霜", "一個寒夜打擊了茶和咖啡。"],
    techfair: ["科技展", "製成品成為全城話題。"],
    timber: ["木材過剩", "市場上木材、黏土和沙太多。"],
  }),
};
const id: NewsStrings = {
  span, title: "Berita Pasar", short: "Berita Pasar",
  intro: "Dunia ini hidup, begitu juga harganya. Kekeringan, badai, temuan bijih, dan ledakan pembangunan menggeser harga Cadangan barang terkait selama satu sampai tiga hari. Semuanya ikut: penjualan ke Cadangan, rute dagang, kontrak angkutan, Depo Bangunan. Jual saat harga melonjak, tahan saat lesu.",
  now: "Sedang terjadi", quiet: "Hari yang tenang di pasar. Peristiwa baru bisa dimulai saat pergantian hari.", past: "Baru-baru ini",
  ends: (s: string) => `berakhir dalam ${s}`, nextDay: (s: string) => `Berita berikutnya dalam ${s}`, pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "Harga sekarang", failed: "Tidak ada koneksi ke kota. Silakan coba lagi.",
  kind: evKinds({
    drought: ["Kekeringan", "Ladang kering di selatan: buah, sayur, dan biji-bijian langka."],
    bumper: ["Panen raya", "Lumbung meluap: buah, sayur, dan biji-bijian murah."],
    stormsea: ["Badai menahan perahu di pelabuhan", "Laut bergelora: ikan, kerang, dan udang langka di dermaga."],
    calmsea: ["Laut tenang, jaring penuh", "Tenang panjang dan tangkapan besar: hasil laut murah."],
    boom: ["Ledakan pembangunan", "Derek di mana-mana: batu bata, beton, baja, kaca, dan bahan bangunan sangat dicari."],
    orestrike: ["Temuan bijih", "Urat bijih kaya baru di perbukitan: besi, tembaga, dan batu melimpah."],
    goldrush: ["Demam emas", "Semua orang mencari emas hari ini."],
    oilglut: ["Minyak melimpah", "Tangki penuh: minyak murah."],
    festival: ["Festival bunga", "Kota menghias setiap jalan: bunga laku mahal."],
    frost: ["Embun beku di perkebunan", "Malam dingin memukul teh dan kopi."],
    techfair: ["Pameran teknologi", "Barang olahan jadi buah bibir kota."],
    timber: ["Kayu melimpah", "Terlalu banyak kayu, tanah liat, dan pasir di pasar."],
  }),
};

const fr: NewsStrings = {
  span,
  title: "Actualités du marché",
  short: "Actualités du marché",
  intro: "Le monde est vivant, et ses prix aussi. Sécheresses, tempêtes, découvertes de minerai et booms de la construction font bouger le prix de Réserve des marchandises concernées pendant un à trois jours. Tout suit : ventes à la Réserve, routes commerciales, contrats de fret, Dépôt des bâtisseurs. Vendez pendant un pic, tenez bon pendant une baisse.",
  now: "En ce moment",
  quiet: "Journée calme sur les marchés. Un nouvel événement peut commencer au changement de jour.",
  past: "Récemment",
  ends: (s) => `se termine dans ${s}`,
  nextDay: (s) => `Prochaines nouvelles dans ${s}`,
  pct: (p) => `${p > 0 ? "+" : ""}${p} %`,
  goods: "Prix actuels",
  failed: "Pas de connexion à la ville. Veuillez réessayer.",
  kind: {
    drought: { emoji: "🌵", title: "Sécheresse", text: "Champs secs dans tout le sud : fruits, légumes et céréales se font rares." },
    bumper: { emoji: "🌾", title: "Récolte record", text: "Les granges débordent : fruits, légumes et céréales sont bon marché." },
    stormsea: { emoji: "🌊", title: "La tempête bloque les bateaux au port", text: "Mer agitée : poisson, moules et crevettes sont rares sur les quais." },
    calmsea: { emoji: "🐟", title: "Mer calme, filets pleins", text: "Un long calme et de grosses prises : les fruits de mer sont bon marché." },
    boom: { emoji: "🏗️", title: "Boom de la construction", text: "Des grues partout : briques, béton, acier, verre et matériaux sont très demandés." },
    orestrike: { emoji: "⛏️", title: "Filon découvert", text: "Un riche nouveau filon dans les collines : fer, cuivre et pierre abondent." },
    goldrush: { emoji: "🪙", title: "Ruée vers l'or", text: "Tout le monde veut de l'or aujourd'hui." },
    oilglut: { emoji: "🛢️", title: "Surplus de pétrole", text: "Les cuves sont pleines : le pétrole est bon marché." },
    festival: { emoji: "🌷", title: "Fête des fleurs", text: "La ville décore chaque rue : les fleurs se vendent cher." },
    frost: { emoji: "❄️", title: "Gel sur les plantations", text: "Une nuit froide a frappé le thé et le café." },
    techfair: { emoji: "🤖", title: "Salon de la tech", text: "Les objets fabriqués font parler toute la ville." },
    timber: { emoji: "🪵", title: "Surplus de bois", text: "Trop de bois, d'argile et de sable sur le marché." },
  },
};

const registry: Partial<Record<Language, NewsStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const newsStrings = (lang: Language): NewsStrings => registry[lang] ?? en;
