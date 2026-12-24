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
  brand: "AQUATERRA",
  world: "WORLD",
  tagline: "A living simulation world of oceans and islands, co-run by NICS AI",
  loading: ["Raising the islands", "Filling the oceans", "Lighting the city", "Waking NICS AI"],
  ready: "World ready",
  tipLabel: "NICS tip",
  tips: [
    "Coastal plots can hold a pier, and boats need one to dock.",
    "The Star Caravan comes through the Star Gate three times a day and stays two hours.",
    "Every new resident starts with 1,000 Tide.",
    "Farms grow on whole plots. Sell the harvest on the City Market.",
    "Terra Incognita waits under the fog in the west. The Bridge opens it.",
    "Every land climbs its own tech tree, from the Stone Age to NICS.",
    "Laws are proposed and voted by residents in the Commonwealth.",
  ],
  continueAs: (name: string) => `Continue as ${name}`,
  continueHint: "Back to your plots",
  enter: "Enter world",
  start: "Start playing",
  startHint: "Free · 1,000 Tide for your first land",
  lookAround: "Look around first",
  switchAccount: "Switch account",
  site: "About AquaTerra",
};

export type StartStrings = typeof en;

const vi: StartStrings = {
  brand: "AQUATERRA",
  world: "WORLD",
  tagline: "Thế giới mô phỏng sống động của đại dương và hải đảo, cùng điều hành bởi NICS AI",
  loading: ["Nâng các hòn đảo", "Đổ đầy đại dương", "Thắp sáng thành phố", "Đánh thức NICS AI"],
  ready: "Thế giới đã sẵn sàng",
  tipLabel: "Mẹo từ NICS",
  tips: [
    "Đất ven biển có thể xây cầu tàu, và thuyền cần cầu tàu để cập bến.",
    "Đoàn lữ hành Sao đi qua Cổng Sao ba lần mỗi ngày và ở lại hai giờ.",
    "Mỗi cư dân mới bắt đầu với 1.000 Tide.",
    "Trang trại chiếm trọn mảnh đất. Bán nông sản ở Chợ Thành phố.",
    "Terra Incognita chờ dưới làn sương ở phía tây. Cây cầu sẽ mở lối.",
    "Mỗi vùng đất có cây công nghệ riêng, từ Thời kỳ Đồ đá đến NICS.",
    "Luật do cư dân đề xuất và bỏ phiếu trong Khối Thịnh vượng chung.",
  ],
  continueAs: (name: string) => `Tiếp tục với ${name}`,
  continueHint: "Quay lại đất của bạn",
  enter: "Vào thế giới",
  start: "Bắt đầu chơi",
  startHint: "Miễn phí · 1.000 Tide cho mảnh đất đầu tiên",
  lookAround: "Xem trước đã",
  switchAccount: "Đổi tài khoản",
  site: "Về AquaTerra",
};

const zh: StartStrings = {
  brand: "AQUATERRA",
  world: "WORLD",
  tagline: "由 NICS AI 共同治理、充滿海洋與島嶼的模擬世界",
  loading: ["升起島嶼", "注滿海洋", "點亮城市", "喚醒 NICS AI"],
  ready: "世界已就緒",
  tipLabel: "NICS 小提示",
  tips: [
    "沿海土地可以蓋碼頭，船隻需要碼頭才能停靠。",
    "星之商隊每天三次經過星門，停留兩小時。",
    "每位新居民一開始都有 1,000 Tide。",
    "農場占用整塊土地。收成可以在城市市場出售。",
    "Terra Incognita 在西方的迷霧下等待，大橋會把它打開。",
    "每片土地都有自己的科技樹，從石器時代一路到 NICS。",
    "法律由居民在聯邦中提出並投票。",
  ],
  continueAs: (name: string) => `以 ${name} 繼續`,
  continueHint: "回到你的土地",
  enter: "進入世界",
  start: "開始遊玩",
  startHint: "免費 · 1,000 Tide 買你的第一塊地",
  lookAround: "先四處看看",
  switchAccount: "切換帳號",
  site: "關於 AquaTerra",
};

const id: StartStrings = {
  brand: "AQUATERRA",
  world: "WORLD",
  tagline: "Dunia simulasi hidup berisi samudra dan pulau, dikelola bersama NICS AI",
  loading: ["Menaikkan pulau-pulau", "Mengisi samudra", "Menyalakan kota", "Membangunkan NICS AI"],
  ready: "Dunia siap",
  tipLabel: "Tips NICS",
  tips: [
    "Lahan pesisir bisa punya dermaga, dan kapal butuh dermaga untuk bersandar.",
    "Karavan Bintang lewat Gerbang Bintang tiga kali sehari dan singgah dua jam.",
    "Setiap penghuni baru mulai dengan 1.000 Tide.",
    "Kebun memakai seluruh lahan. Jual panennya di Pasar Kota.",
    "Terra Incognita menunggu di balik kabut di barat. Jembatan akan membukanya.",
    "Setiap negeri punya pohon teknologi sendiri, dari Zaman Batu sampai NICS.",
    "Undang-undang diusulkan dan dipilih oleh penghuni di Persemakmuran.",
  ],
  continueAs: (name: string) => `Lanjut sebagai ${name}`,
  continueHint: "Kembali ke lahanmu",
  enter: "Masuk dunia",
  start: "Mulai bermain",
  startHint: "Gratis · 1.000 Tide untuk tanah pertamamu",
  lookAround: "Lihat-lihat dulu",
  switchAccount: "Ganti akun",
  site: "Tentang AquaTerra",
};

const fr: StartStrings = {
  brand: "AQUATERRA",
  world: "WORLD",
  tagline: "Un monde de simulation vivant d'océans et d'îles, co-dirigé par NICS AI",
  loading: ["Les îles émergent", "Les océans se remplissent", "La ville s'illumine", "NICS AI se réveille"],
  ready: "Le monde est prêt",
  tipLabel: "Astuce NICS",
  tips: [
    "Les parcelles côtières peuvent accueillir un ponton, et les bateaux en ont besoin pour accoster.",
    "La Caravane des Étoiles passe par la Porte des Étoiles trois fois par jour et reste deux heures.",
    "Chaque nouveau résident commence avec 1 000 Tide.",
    "Les fermes occupent des parcelles entières. Vendez la récolte au Marché de la ville.",
    "Terra Incognita attend sous le brouillard, à l'ouest. Le Pont l'ouvre.",
    "Chaque terre gravit son propre arbre technologique, de l'âge de pierre à NICS.",
    "Les lois sont proposées et votées par les résidents du Commonwealth.",
  ],
  continueAs: (name) => `Continuer en tant que ${name}`,
  continueHint: "Retour à vos parcelles",
  enter: "Entrer dans le monde",
  start: "Commencer à jouer",
  startHint: "Gratuit · 1 000 Tide pour votre première terre",
  lookAround: "Explorer d'abord",
  switchAccount: "Changer de compte",
  site: "À propos d'AquaTerra",
};

const registry: Partial<Record<Language, StartStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };

export const startStrings = (lang: Language): StartStrings => registry[lang] ?? en;
