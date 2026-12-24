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

const n = (v: number) => Math.round(v).toLocaleString("en");

/** Prizes of the Season of Tides Cup (2026-12-18). Paid from the AquaTerra Reserve after the season ends. */
export const CONTEST_PRIZES = [
  { place: 1, medal: "🥇", tide: 10000, plots: 3 },
  { place: 2, medal: "🥈", tide: 5000, plots: 2 },
  { place: 3, medal: "🥉", tide: 2500, plots: 1 },
] as const;
/** Highest price of a prize plot the winner may pick, TIDE. */
export const PRIZE_PLOT_MAX = 2000;

const en = {
  n,
  title: "Season Cup",
  short: "Season Cup",
  kicker: "Free to enter · top 3 win",
  headline: "The Season of Tides Cup",
  intro:
    "The first contest of AquaTerra. Play the season: farm, fish, dig for treasure, travel, buy and build land. Every finished season mission and every daily check-in is XP. When the season ends, the three residents with the most XP win TIDE and plots of land.",
  endsIn: (s: string) => `Ends in ${s}`,
  ended: "The season has ended. Winners are announced within 3 days.",
  prize: (tide: number, plots: number) => `${n(tide)} TIDE + ${plots} plot${plots === 1 ? "" : "s"}`,
  place: (p: number): string => (p === 1 ? "1st place" : p === 2 ? "2nd place" : "3rd place"),
  plotNote: (max: number) => `Prize plots: the winner picks any free land plot priced up to ${n(max)} TIDE.`,
  howTitle: "How to take part",
  how: [
    "Sign in and open the Season Pass. Do the daily check-in once: you are in.",
    "Finish season missions: harvests, catches, shore walks, digs, trips, plots bought, sales, museum sets, treasures.",
    "Check in every day: each check-in adds XP.",
    "Watch the leaderboard below. It is the same live list as on the Season Pass page.",
  ],
  rulesTitle: "Rules",
  rules: [
    "Entry is free. No purchase is needed to enter or to win.",
    "Score = season XP only. The Gold Pass and bought TIDE add no XP; every mission can be done with the 1,000 TIDE every new resident gets.",
    "Ties: the higher Career rank wins, then the resident who joined earlier.",
    "One account per person. Accounts of the AquaTerra team play but take no prize: it goes to the next resident. Bots and multi-accounts are disqualified.",
    "Prizes come from the AquaTerra Reserve within 3 days after the season ends. Prizes are in-game TIDE and plots; there is no cash alternative.",
    "Winners are announced in the AquaTerra news channel and on Threads.",
    "Google, Apple and Microsoft are not sponsors of this contest and are not involved in it.",
  ],
  leadersTitle: "Live leaderboard",
  noLeaders: "Nobody has checked in yet. Be the first.",
  xp: (x: number) => `${n(x)} XP`,
  you: (x: number) => `Your score: ${n(x)} XP`,
  toSeason: "Open the Season Pass",
  toMap: "Find land on the map",
  toWallet: "Get TIDE",
  plotsTitle: "Why land matters",
  plots:
    "Plots are the heart of the game. Two bought plots finish a season mission, every plot earns 1% of its price a day, and homes and farms on it lift your district in the weekly District Rating.",
};

export type ContestStrings = typeof en;
/** English only for now (decision 2026-11-22). */
const vi: ContestStrings = {
  n, title: "Cúp Mùa", short: "Cúp Mùa", kicker: "Tham gia miễn phí · top 3 nhận giải", headline: "Cúp Mùa Thủy Triều",
  intro: "Cuộc thi đầu tiên của AquaTerra. Hãy chơi mùa giải: trồng trọt, đánh cá, đào kho báu, du lịch, mua và xây dựng trên đất. Mỗi nhiệm vụ mùa hoàn thành và mỗi lần điểm danh hằng ngày đều là XP. Khi mùa kết thúc, ba cư dân có nhiều XP nhất nhận TIDE và lô đất.",
  endsIn: (s: string) => `Kết thúc sau ${s}`, ended: "Mùa giải đã kết thúc. Người thắng được công bố trong vòng 3 ngày.",
  prize: (tide: number, plots: number) => `${n(tide)} TIDE + ${plots} lô đất`,
  place: (p: number) => `Hạng ${p}`,
  plotNote: (max: number) => `Lô đất giải thưởng: người thắng chọn bất kỳ lô đất trống nào có giá tới ${n(max)} TIDE.`,
  howTitle: "Cách tham gia",
  how: [
    "Đăng nhập và mở Thẻ Mùa. Điểm danh hằng ngày một lần: bạn đã tham gia.",
    "Hoàn thành nhiệm vụ mùa: thu hoạch, đánh cá, dạo bờ biển, đào bới, chuyến đi, mua lô đất, bán hàng, bộ sưu tập bảo tàng, kho báu.",
    "Điểm danh mỗi ngày: mỗi lần điểm danh cộng XP.",
    "Theo dõi bảng xếp hạng bên dưới. Đây là cùng danh sách trực tiếp như trên trang Thẻ Mùa.",
  ],
  rulesTitle: "Thể lệ",
  rules: [
    "Tham gia miễn phí. Không cần mua gì để tham gia hay để thắng.",
    "Điểm = chỉ XP mùa. Thẻ Vàng và TIDE mua không cộng XP; mọi nhiệm vụ đều làm được với 1.000 TIDE mà mỗi cư dân mới nhận.",
    "Bằng điểm: người có cấp Sự nghiệp cao hơn thắng, sau đó là người tham gia sớm hơn.",
    "Mỗi người một tài khoản. Tài khoản của đội AquaTerra được chơi nhưng không nhận giải: giải chuyển cho cư dân kế tiếp. Bot và nhiều tài khoản bị loại.",
    "Giải thưởng từ Quỹ Dự trữ AquaTerra trong vòng 3 ngày sau khi mùa kết thúc. Giải là TIDE và lô đất trong game; không quy đổi thành tiền mặt.",
    "Người thắng được công bố trên kênh tin tức AquaTerra và Threads.",
    "Google, Apple và Microsoft không tài trợ và không liên quan tới cuộc thi này.",
  ],
  leadersTitle: "Bảng xếp hạng trực tiếp", noLeaders: "Chưa ai điểm danh. Hãy là người đầu tiên.",
  xp: (x: number) => `${n(x)} XP`, you: (x: number) => `Điểm của bạn: ${n(x)} XP`,
  toSeason: "Mở Thẻ Mùa", toMap: "Tìm đất trên bản đồ", toWallet: "Nhận TIDE", plotsTitle: "Vì sao đất quan trọng",
  plots: "Lô đất là trái tim của trò chơi. Mua hai lô hoàn thành một nhiệm vụ mùa, mỗi lô sinh lời 1% giá mỗi ngày, và nhà cửa, nông trại trên đó nâng hạng quận của bạn trong Xếp hạng Quận hằng tuần.",
};
const zh: ContestStrings = {
  n, title: "賽季盃", short: "賽季盃", kicker: "免費參加 · 前三名得獎", headline: "潮汐賽季盃",
  intro: "AquaTerra 的第一場比賽。玩這個賽季：種田、捕魚、挖寶、旅行、買地和建設。每完成一項賽季任務、每次每日簽到都是 XP。賽季結束時，XP 最多的三位居民贏得 TIDE 和土地。",
  endsIn: (s: string) => `${s} 後結束`, ended: "賽季已結束。得獎者將在 3 天內公布。",
  prize: (tide: number, plots: number) => `${n(tide)} TIDE + ${plots} 塊地`,
  place: (p: number) => `第 ${p} 名`,
  plotNote: (max: number) => `獎品地塊：得獎者可挑選任何價格不超過 ${n(max)} TIDE 的空地。`,
  howTitle: "如何參加",
  how: [
    "登入並打開賽季通行證。完成一次每日簽到：你就參加了。",
    "完成賽季任務：收成、捕魚、海岸散步、挖掘、旅行、買地、出售、博物館套組、寶藏。",
    "每天簽到：每次簽到都加 XP。",
    "關注下方排行榜。它和賽季通行證頁面上的即時名單相同。",
  ],
  rulesTitle: "規則",
  rules: [
    "免費參加。參加或得獎都不需要購買任何東西。",
    "分數只計賽季 XP。黃金通行證和購買的 TIDE 不加 XP；每項任務都能用每位新居民獲得的 1,000 TIDE 完成。",
    "同分時：職涯等級較高者勝，其次是較早加入的居民。",
    "每人一個帳號。AquaTerra 團隊的帳號可以玩但不領獎：獎項順延給下一位居民。機器人和多帳號將被取消資格。",
    "獎品在賽季結束後 3 天內由 AquaTerra 儲備發放。獎品為遊戲內的 TIDE 和土地；不可兌換現金。",
    "得獎者將在 AquaTerra 新聞頻道和 Threads 上公布。",
    "Google、Apple 和 Microsoft 不是本比賽的贊助商，也不參與本比賽。",
  ],
  leadersTitle: "即時排行榜", noLeaders: "還沒有人簽到。成為第一個吧。",
  xp: (x: number) => `${n(x)} XP`, you: (x: number) => `你的分數：${n(x)} XP`,
  toSeason: "打開賽季通行證", toMap: "在地圖上找地", toWallet: "取得 TIDE", plotsTitle: "為什麼土地重要",
  plots: "地塊是遊戲的核心。買兩塊地就能完成一項賽季任務，每塊地每天賺取其價格的 1%，地上的住宅和農場還能在每週區域排名中提升你的區域。",
};
const id: ContestStrings = {
  n, title: "Piala Musim", short: "Piala Musim", kicker: "Gratis ikut · 3 teratas menang", headline: "Piala Musim Pasang",
  intro: "Kontes pertama AquaTerra. Mainkan musim ini: bertani, memancing, menggali harta, bepergian, membeli dan membangun tanah. Setiap misi musim yang selesai dan setiap absen harian adalah XP. Saat musim berakhir, tiga warga dengan XP terbanyak memenangkan TIDE dan petak tanah.",
  endsIn: (s: string) => `Berakhir dalam ${s}`, ended: "Musim telah berakhir. Pemenang diumumkan dalam 3 hari.",
  prize: (tide: number, plots: number) => `${n(tide)} TIDE + ${plots} petak`,
  place: (p: number) => `Peringkat ${p}`,
  plotNote: (max: number) => `Petak hadiah: pemenang memilih petak darat kosong mana pun dengan harga hingga ${n(max)} TIDE.`,
  howTitle: "Cara ikut",
  how: [
    "Masuk dan buka Pass Musim. Lakukan absen harian sekali: kamu sudah ikut.",
    "Selesaikan misi musim: panen, tangkapan, jalan di pantai, penggalian, perjalanan, petak dibeli, penjualan, set museum, harta karun.",
    "Absen setiap hari: setiap absen menambah XP.",
    "Pantau papan peringkat di bawah. Ini daftar langsung yang sama dengan di halaman Pass Musim.",
  ],
  rulesTitle: "Aturan",
  rules: [
    "Gratis ikut. Tidak perlu membeli apa pun untuk ikut atau menang.",
    "Skor = hanya XP musim. Gold Pass dan TIDE yang dibeli tidak menambah XP; setiap misi bisa diselesaikan dengan 1.000 TIDE yang didapat setiap warga baru.",
    "Jika seri: peringkat Karier yang lebih tinggi menang, lalu warga yang bergabung lebih dulu.",
    "Satu akun per orang. Akun tim AquaTerra boleh bermain tetapi tidak mendapat hadiah: hadiah jatuh ke warga berikutnya. Bot dan multi-akun didiskualifikasi.",
    "Hadiah dari Cadangan AquaTerra dalam 3 hari setelah musim berakhir. Hadiah berupa TIDE dan petak dalam game; tidak ada pengganti uang tunai.",
    "Pemenang diumumkan di kanal berita AquaTerra dan di Threads.",
    "Google, Apple, dan Microsoft bukan sponsor kontes ini dan tidak terlibat di dalamnya.",
  ],
  leadersTitle: "Papan peringkat langsung", noLeaders: "Belum ada yang absen. Jadilah yang pertama.",
  xp: (x: number) => `${n(x)} XP`, you: (x: number) => `Skormu: ${n(x)} XP`,
  toSeason: "Buka Pass Musim", toMap: "Cari tanah di peta", toWallet: "Dapatkan TIDE", plotsTitle: "Mengapa tanah penting",
  plots: "Petak adalah jantung permainan. Dua petak yang dibeli menyelesaikan satu misi musim, setiap petak menghasilkan 1% harganya per hari, dan rumah serta pertanian di atasnya menaikkan distrikmu di Peringkat Distrik mingguan.",
};

const fr: ContestStrings = {
  n,
  title: "Coupe de la Saison",
  short: "Coupe de la Saison",
  kicker: "Participation gratuite · le top 3 gagne",
  headline: "La Coupe de la Saison des Marées",
  intro: "Le premier concours d'AquaTerra. Jouez la saison : cultivez, pêchez, cherchez des trésors, voyagez, achetez et construisez. Chaque mission de saison terminée et chaque pointage quotidien rapporte de l'XP. À la fin de la saison, les trois résidents avec le plus d'XP gagnent des TIDE et des parcelles.",
  endsIn: (s) => `Se termine dans ${s}`,
  ended: "La saison est terminée. Les gagnants sont annoncés sous 3 jours.",
  prize: (tide, plots) => `${n(tide)} TIDE + ${plots} parcelle${plots === 1 ? "" : "s"}`,
  place: (p) => (p === 1 ? "1re place" : p === 2 ? "2e place" : "3e place"),
  plotNote: (max) => `Parcelles en prix : le gagnant choisit n'importe quelle parcelle libre jusqu'à ${n(max)} TIDE.`,
  howTitle: "Comment participer",
  how: [
    "Connectez-vous et ouvrez le Pass de saison. Faites le pointage quotidien une fois : vous êtes inscrit.",
    "Terminez des missions de saison : récoltes, prises, promenades sur la plage, fouilles, voyages, parcelles achetées, ventes, collections du musée, trésors.",
    "Pointez chaque jour : chaque pointage ajoute de l'XP.",
    "Suivez le classement ci-dessous. C'est la même liste en direct que sur la page du Pass de saison.",
  ],
  rulesTitle: "Règlement",
  rules: [
    "La participation est gratuite. Aucun achat n'est nécessaire pour participer ou gagner.",
    "Score = XP de saison uniquement. Le Pass Or et les TIDE achetés n'ajoutent pas d'XP ; chaque mission peut être faite avec les 1 000 TIDE que reçoit chaque nouveau résident.",
    "Égalité : le rang de Carrière le plus élevé l'emporte, puis le résident inscrit le plus tôt.",
    "Un compte par personne. Les comptes de l'équipe AquaTerra jouent mais ne reçoivent aucun prix : il revient au résident suivant. Les bots et comptes multiples sont disqualifiés.",
    "Les prix viennent de la Réserve d'AquaTerra dans les 3 jours suivant la fin de la saison. Ce sont des TIDE et des parcelles en jeu ; il n'y a pas d'équivalent en argent.",
    "Les gagnants sont annoncés sur le canal d'actualités d'AquaTerra et sur Threads.",
    "Google, Apple et Microsoft ne sponsorisent pas ce concours et n'y sont pas associés.",
  ],
  leadersTitle: "Classement en direct",
  noLeaders: "Personne n'a encore pointé. Soyez le premier.",
  xp: (x) => `${n(x)} XP`,
  you: (x) => `Votre score : ${n(x)} XP`,
  toSeason: "Ouvrir le Pass de saison",
  toMap: "Trouver un terrain sur la carte",
  toWallet: "Obtenir des TIDE",
  plotsTitle: "Pourquoi les terrains comptent",
  plots: "Les parcelles sont le cœur du jeu. Deux parcelles achetées terminent une mission de saison, chaque parcelle rapporte 1 % de son prix par jour, et les maisons et fermes qui s'y trouvent font monter votre quartier dans le Classement hebdomadaire des quartiers.",
};

const registry: Partial<Record<Language, ContestStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const contestStrings = (lang: Language): ContestStrings => registry[lang] ?? en;
