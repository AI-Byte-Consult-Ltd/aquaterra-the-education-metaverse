import type { Language } from "@/i18n/translations";
import type { SeasonError } from "./api";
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
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  n,
  days,
  title: "Seasons",
  short: "Season Pass",
  seasonName: (k: string) => `Season of ${({ tides: "Tides", embers: "Embers", bloom: "Bloom", stars: "Stars", harvest: "Harvest", storms: "Storms", lanterns: "Lanterns", frost: "Frost" } as Record<string, string>)[k] ?? k}`,
  seasonNo: (s: number) => `Season ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "Every season the city sets missions. Farm, fish, walk the shore, hunt for treasure, travel and build: everything you really do counts. Earn XP, climb 20 levels and claim rewards. With the Gold Pass every level pays more, plus NICS relics.",
  signIn: "Sign in to play the season",
  endsIn: (s: string) => `Ends in ${s}`,
  level: (l: number, max: number) => `Level ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`,
  toNext: (x: number) => `${n(x)} XP to the next level`,
  maxed: "Top level reached",
  checkin: (xp: number) => `Daily check-in · +${xp} XP`,
  checkedIn: "Checked in today",
  checkins: (c: number) => `${c} check-in${c === 1 ? "" : "s"} this season`,
  claimAll: (k: number) => `Claim ${k} reward${k === 1 ? "" : "s"}`,
  nothingToClaim: "No rewards waiting",
  gold: "Gold Pass",
  goldOwned: "Gold Pass active",
  buyGold: (p: number) => `Get the Gold Pass · ${n(p)} TIDE`,
  goldNote: "More TIDE on every level and NICS relics on levels 10 and 20. Pays back when you reach the top.",
  trackFree: "Free",
  trackGold: "Gold",
  rewardFind: { rare: "rare Find", relic: "NICS relic" } as Record<string, string>,
  missionsTitle: "Season missions",
  missions: {
    harvest: "Harvest your fields",
    haul: "Bring in hauls from the sea",
    comb: "Walk the shore",
    dig: "Dig in the treasure hunt",
    travel: "Travel the world",
    plot: "Buy land plots",
    reserve: "Sell crops to the Reserve",
    set: "Complete a museum set",
    treasure: "Find a treasure of NICS",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "Done",
  go: "Go",
  leadersTitle: "Season leaders",
  noLeaders: "Check in to join the season table.",
  checkinToast: (xp: number) => `Checked in: +${xp} XP`,
  passToast: "Gold Pass active. Enjoy the season!",
  claimToast: (k: number, tide: number) => `${k} reward${k === 1 ? "" : "s"} claimed: +${n(tide)} TIDE`,
  findToast: (k: number) => `and ${k} Find${k === 1 ? "" : "s"} for your museum box`,
  errors: {
    session: "Please sign in again.",
    done: "You already checked in today.",
    owned: "You already have the Gold Pass this season.",
    insufficient: "Not enough free TIDE.",
    nothing: "No rewards waiting yet.",
    busy: "One moment, try again.",
    treasury_empty: "The Reserve is empty right now.",
    action: "Something went wrong.",
    network: "No connection to the city. Please try again.",
  } satisfies Record<SeasonError, string>,
};

export type SeasonStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const sName = (m: Record<string, string>, f: (x: string) => string) => (k: string) => f(m[k] ?? k);
const vi: SeasonStrings = {
  n, days, title: "Mùa giải", short: "Thẻ Mùa",
  seasonName: sName({ tides: "Thủy Triều", embers: "Than Hồng", bloom: "Nở Hoa", stars: "Sao Trời", harvest: "Mùa Gặt", storms: "Giông Bão", lanterns: "Đèn Lồng", frost: "Sương Giá" }, (x) => `Mùa ${x}`),
  seasonNo: (s: number) => `Mùa ${s}`, seasonIcon: en.seasonIcon,
  intro: "Mỗi mùa thành phố đặt ra nhiệm vụ. Trồng trọt, đánh cá, dạo bờ biển, săn kho báu, du lịch và xây dựng: mọi việc bạn thực sự làm đều được tính. Kiếm XP, leo 20 cấp và nhận thưởng. Với Thẻ Vàng, mỗi cấp trả nhiều hơn, kèm di vật NICS.",
  signIn: "Đăng nhập để chơi mùa giải", endsIn: (s: string) => `Kết thúc sau ${s}`, level: (l: number, max: number) => `Cấp ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`, toNext: (x: number) => `Còn ${n(x)} XP lên cấp tiếp`, maxed: "Đã đạt cấp cao nhất",
  checkin: (xp: number) => `Điểm danh hằng ngày · +${xp} XP`, checkedIn: "Đã điểm danh hôm nay", checkins: (c: number) => `${c} lần điểm danh mùa này`,
  claimAll: (k: number) => `Nhận ${k} phần thưởng`, nothingToClaim: "Không có phần thưởng đang chờ",
  gold: "Thẻ Vàng", goldOwned: "Thẻ Vàng đang hoạt động", buyGold: (p: number) => `Nhận Thẻ Vàng · ${n(p)} TIDE`,
  goldNote: "Thêm TIDE ở mỗi cấp và di vật NICS ở cấp 10 và 20. Hoàn vốn khi bạn lên tới cấp cao nhất.",
  trackFree: "Miễn phí", trackGold: "Vàng", rewardFind: { rare: "Món tìm thấy hiếm", relic: "Di vật NICS" },
  missionsTitle: "Nhiệm vụ mùa",
  missions: { harvest: "Thu hoạch cánh đồng", haul: "Mang về mẻ cá từ biển", comb: "Dạo bờ biển", dig: "Đào trong cuộc săn kho báu", travel: "Du lịch khắp thế giới", plot: "Mua lô đất", reserve: "Bán nông sản cho Quỹ Dự trữ", set: "Hoàn thành một bộ bảo tàng", treasure: "Tìm kho báu của NICS" },
  missionIcon: en.missionIcon, missionLink: en.missionLink, done: "Xong", go: "Đi",
  leadersTitle: "Dẫn đầu mùa giải", noLeaders: "Điểm danh để vào bảng mùa giải.",
  checkinToast: (xp: number) => `Đã điểm danh: +${xp} XP`, passToast: "Thẻ Vàng đã kích hoạt. Chúc mùa giải vui vẻ!",
  claimToast: (k: number, tide: number) => `Đã nhận ${k} phần thưởng: +${n(tide)} TIDE`, findToast: (k: number) => `và ${k} Món tìm thấy cho hộp bảo tàng`,
  errors: { session: "Vui lòng đăng nhập lại.", done: "Hôm nay bạn đã điểm danh rồi.", owned: "Bạn đã có Thẻ Vàng mùa này.", insufficient: "Không đủ TIDE khả dụng.", nothing: "Chưa có phần thưởng đang chờ.", busy: "Chờ một chút rồi thử lại.", treasury_empty: "Quỹ Dự trữ hiện đang trống.", action: "Đã có lỗi.", network: "Không kết nối được với thành phố. Vui lòng thử lại." },
};
const zh: SeasonStrings = {
  n, days, title: "賽季", short: "賽季通行證",
  seasonName: sName({ tides: "潮汐", embers: "餘燼", bloom: "花開", stars: "星辰", harvest: "豐收", storms: "風暴", lanterns: "燈籠", frost: "霜凍" }, (x) => `${x}賽季`),
  seasonNo: (s: number) => `第 ${s} 賽季`, seasonIcon: en.seasonIcon,
  intro: "每個賽季城市都會發布任務。種田、捕魚、海岸散步、尋寶、旅行和建設：你真正做的每件事都算數。賺取 XP、爬上 20 級並領取獎勵。有了黃金通行證，每一級都給更多，還有 NICS 遺物。",
  signIn: "登入後參加賽季", endsIn: (s: string) => `${s} 後結束`, level: (l: number, max: number) => `等級 ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`, toNext: (x: number) => `距離下一級還差 ${n(x)} XP`, maxed: "已達最高等級",
  checkin: (xp: number) => `每日簽到 · +${xp} XP`, checkedIn: "今天已簽到", checkins: (c: number) => `本賽季簽到 ${c} 次`,
  claimAll: (k: number) => `領取 ${k} 個獎勵`, nothingToClaim: "沒有待領取的獎勵",
  gold: "黃金通行證", goldOwned: "黃金通行證已啟用", buyGold: (p: number) => `取得黃金通行證 · ${n(p)} TIDE`,
  goldNote: "每一級都有更多 TIDE，第 10 和 20 級還有 NICS 遺物。到達頂級就能回本。",
  trackFree: "免費", trackGold: "黃金", rewardFind: { rare: "稀有發現物", relic: "NICS 遺物" },
  missionsTitle: "賽季任務",
  missions: { harvest: "收成你的田地", haul: "從海上收網", comb: "沿海岸散步", dig: "在尋寶中挖掘", travel: "環遊世界", plot: "購買地塊", reserve: "把作物賣給儲備", set: "完成一套博物館收藏", treasure: "找到 NICS 的寶藏" },
  missionIcon: en.missionIcon, missionLink: en.missionLink, done: "完成", go: "前往",
  leadersTitle: "賽季領先者", noLeaders: "簽到即可加入賽季排行。",
  checkinToast: (xp: number) => `已簽到：+${xp} XP`, passToast: "黃金通行證已啟用。享受這個賽季吧！",
  claimToast: (k: number, tide: number) => `已領取 ${k} 個獎勵：+${n(tide)} TIDE`, findToast: (k: number) => `以及 ${k} 件發現物放入你的博物館收藏箱`,
  errors: { session: "請重新登入。", done: "你今天已經簽到過了。", owned: "你本賽季已有黃金通行證。", insufficient: "可用 TIDE 不足。", nothing: "還沒有待領取的獎勵。", busy: "請稍候再試。", treasury_empty: "儲備目前是空的。", action: "出了點問題。", network: "無法連線到城市，請再試一次。" },
};
const id: SeasonStrings = {
  n, days, title: "Musim", short: "Pass Musim",
  seasonName: sName({ tides: "Pasang", embers: "Bara", bloom: "Mekar", stars: "Bintang", harvest: "Panen", storms: "Badai", lanterns: "Lampion", frost: "Embun Beku" }, (x) => `Musim ${x}`),
  seasonNo: (s: number) => `Musim ${s}`, seasonIcon: en.seasonIcon,
  intro: "Setiap musim kota memberi misi. Bertani, memancing, menyusuri pantai, berburu harta, bepergian, dan membangun: semua yang benar-benar kamu lakukan dihitung. Kumpulkan XP, naik 20 level, dan klaim hadiah. Dengan Gold Pass setiap level membayar lebih, plus relik NICS.",
  signIn: "Masuk untuk memainkan musim", endsIn: (s: string) => `Berakhir dalam ${s}`, level: (l: number, max: number) => `Level ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`, toNext: (x: number) => `${n(x)} XP lagi ke level berikutnya`, maxed: "Level tertinggi tercapai",
  checkin: (xp: number) => `Absen harian · +${xp} XP`, checkedIn: "Sudah absen hari ini", checkins: (c: number) => `${c} kali absen musim ini`,
  claimAll: (k: number) => `Klaim ${k} hadiah`, nothingToClaim: "Tidak ada hadiah menunggu",
  gold: "Gold Pass", goldOwned: "Gold Pass aktif", buyGold: (p: number) => `Dapatkan Gold Pass · ${n(p)} TIDE`,
  goldNote: "Lebih banyak TIDE di setiap level dan relik NICS di level 10 dan 20. Balik modal saat kamu mencapai puncak.",
  trackFree: "Gratis", trackGold: "Gold", rewardFind: { rare: "Temuan langka", relic: "Relik NICS" },
  missionsTitle: "Misi musim",
  missions: { harvest: "Panen ladangmu", haul: "Bawa pulang tangkapan dari laut", comb: "Susuri pantai", dig: "Gali di perburuan harta", travel: "Jelajahi dunia", plot: "Beli petak tanah", reserve: "Jual hasil panen ke Cadangan", set: "Lengkapi satu set museum", treasure: "Temukan harta NICS" },
  missionIcon: en.missionIcon, missionLink: en.missionLink, done: "Selesai", go: "Pergi",
  leadersTitle: "Pemimpin musim", noLeaders: "Absen untuk masuk tabel musim.",
  checkinToast: (xp: number) => `Sudah absen: +${xp} XP`, passToast: "Gold Pass aktif. Nikmati musimnya!",
  claimToast: (k: number, tide: number) => `${k} hadiah diklaim: +${n(tide)} TIDE`, findToast: (k: number) => `dan ${k} Temuan untuk kotak museummu`,
  errors: { session: "Silakan masuk lagi.", done: "Kamu sudah absen hari ini.", owned: "Kamu sudah punya Gold Pass musim ini.", insufficient: "TIDE yang tersedia tidak cukup.", nothing: "Belum ada hadiah menunggu.", busy: "Sebentar, coba lagi.", treasury_empty: "Cadangan sedang kosong.", action: "Terjadi kesalahan.", network: "Tidak ada koneksi ke kota. Silakan coba lagi." },
};

const fr: SeasonStrings = {
  n,
  days,
  title: "Saisons",
  short: "Pass de saison",
  seasonName: (k) => `Saison ${({ tides: "des Marées", embers: "des Braises", bloom: "des Fleurs", stars: "des Étoiles", harvest: "des Moissons", storms: "des Tempêtes", lanterns: "des Lanternes", frost: "du Givre" } as Record<string, string>)[k] ?? k}`,
  seasonNo: (s) => `Saison ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" },
  intro: "Chaque saison, la ville fixe des missions. Cultivez, pêchez, arpentez la plage, cherchez des trésors, voyagez et construisez : tout ce que vous faites vraiment compte. Gagnez de l'XP, gravissez 20 niveaux et réclamez vos récompenses. Avec le Pass Or, chaque niveau rapporte plus, avec en prime des reliques NICS.",
  signIn: "Connectez-vous pour jouer la saison",
  endsIn: (s) => `Se termine dans ${s}`,
  level: (l, max) => `Niveau ${l} / ${max}`,
  xp: (x) => `${n(x)} XP`,
  toNext: (x) => `${n(x)} XP jusqu'au niveau suivant`,
  maxed: "Niveau maximal atteint",
  checkin: (xp) => `Pointage quotidien · +${xp} XP`,
  checkedIn: "Pointé aujourd'hui",
  checkins: (c) => `${c} pointage${c === 1 ? "" : "s"} cette saison`,
  claimAll: (k) => `Réclamer ${k} récompense${k === 1 ? "" : "s"}`,
  nothingToClaim: "Aucune récompense en attente",
  gold: "Pass Or",
  goldOwned: "Pass Or actif",
  buyGold: (p) => `Obtenir le Pass Or · ${n(p)} TIDE`,
  goldNote: "Plus de TIDE à chaque niveau et des reliques NICS aux niveaux 10 et 20. Rentabilisé quand vous atteignez le sommet.",
  trackFree: "Gratuit",
  trackGold: "Or",
  rewardFind: { rare: "Trouvaille rare", relic: "Relique NICS" },
  missionsTitle: "Missions de saison",
  missions: {
    harvest: "Récoltez vos champs",
    haul: "Rapportez des prises de la mer",
    comb: "Arpentez la plage",
    dig: "Fouillez dans la chasse au trésor",
    travel: "Parcourez le monde",
    plot: "Achetez des parcelles",
    reserve: "Vendez des récoltes à la Réserve",
    set: "Complétez une collection du musée",
    treasure: "Trouvez un trésor de NICS",
  },
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" },
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" },
  done: "Fait",
  go: "Y aller",
  leadersTitle: "Leaders de la saison",
  noLeaders: "Pointez pour rejoindre le tableau de la saison.",
  checkinToast: (xp) => `Pointé : +${xp} XP`,
  passToast: "Pass Or actif. Bonne saison !",
  claimToast: (k, tide) => `${k} récompense${k === 1 ? "" : "s"} réclamée${k === 1 ? "" : "s"} : +${n(tide)} TIDE`,
  findToast: (k) => `et ${k} trouvaille${k === 1 ? "" : "s"} pour votre boîte du musée`,
  errors: {
    session: "Veuillez vous reconnecter.",
    done: "Vous avez déjà pointé aujourd'hui.",
    owned: "Vous avez déjà le Pass Or cette saison.",
    insufficient: "Pas assez de TIDE libres.",
    nothing: "Aucune récompense en attente pour l'instant.",
    busy: "Un instant, réessayez.",
    treasury_empty: "La Réserve est vide pour le moment.",
    action: "Une erreur s'est produite.",
    network: "Pas de connexion à la ville. Veuillez réessayer.",
  },
};

const registry: Partial<Record<Language, SeasonStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const seasonStrings = (lang: Language): SeasonStrings => registry[lang] ?? en;
