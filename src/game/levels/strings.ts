import type { Language } from "@/i18n/translations";
import type { EstateError } from "./api";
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

const en = {
  n,
  title: "Estates & Levels",
  short: "Estates",
  intro: (pct: number, max: number) =>
    `Raise your buildings, level by level. Each level adds +${pct}% to the daily income of a cottage or a skyscraper, up to level ${max}. Growing districts pay too: buildings in a Town, a City or a Metropolis earn more. Fill your district with homes and companies and everyone there gains.`,
  levelName: ["Standard", "Renovated", "Comfort", "Premium", "Luxury", "Iconic"],
  districtName: ["Frontier", "Settlement", "Town", "City", "Metropolis"],
  kind: { cottage: "Cottage", tower: "Skyscraper" } as Record<string, string>,
  floors: (f: number) => `${f} floors`,
  perDay: (v: number) => `${v.toFixed(1)} TIDE a day`,
  base: (v: number) => `base ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v: number) => `${n(v)} TIDE waiting`,
  up: (p: number) => `Level up · ${n(p)} TIDE`,
  mats: (need: number, have: number, depot: number | null) =>
    `+ ${n(need)} building materials${have > 0 ? ` (you have ${n(have)})` : ""}${depot && need > have ? `, the rest from the Depot at ${depot.toFixed(2)} each` : ""}`,
  max: "Top level",
  notReady: "Still being built",
  none: "You have no finished buildings yet. Build a cottage or a skyscraper on your plot first.",
  districts: "Districts that pay a bonus",
  noDistricts: "No district is a Town yet. Homes and companies make a district grow.",
  bonusTable: (t: number, c: number, m: number) => `Town +${t}% · City +${c}% · Metropolis +${m}%`,
  score: (s: number) => `score ${n(s)}`,
  signIn: "Sign in to see your estates",
  toast: { up: (l: string) => `Now ${l}!` },
  errors: {
    session: "Please sign in again.",
    not_owner: "That is not your plot.",
    no_building: "There is no building there.",
    building: "Wait until it is finished.",
    max_level: "Top level already.",
    insufficient: "Not enough free TIDE.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<EstateError, string>,
};

export type EstateStrings = typeof en;
const vi: EstateStrings = {
  n, title: "Bất động sản & Cấp độ", short: "Bất động sản",
  intro: (pct: number, max: number) =>
    `Nâng cấp công trình từng cấp một. Mỗi cấp thêm +${pct}% thu nhập hằng ngày của nhà nhỏ hoặc tòa cao tầng, tới cấp ${max}. Quận phát triển cũng sinh lời: công trình ở Thị trấn, Thành phố hay Đô thị lớn kiếm được nhiều hơn. Lấp đầy quận bằng nhà ở và công ty, mọi người ở đó đều có lợi.`,
  levelName: ["Tiêu chuẩn", "Cải tạo", "Tiện nghi", "Cao cấp", "Sang trọng", "Biểu tượng"],
  districtName: ["Biên cương", "Khu định cư", "Thị trấn", "Thành phố", "Đô thị lớn"],
  kind: { cottage: "Nhà nhỏ", tower: "Tòa cao tầng" },
  floors: (f: number) => `${f} tầng`, perDay: (v: number) => `${v.toFixed(1)} TIDE mỗi ngày`, base: (v: number) => `gốc ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v: number) => `${n(v)} TIDE đang chờ`, up: (p: number) => `Nâng cấp · ${n(p)} TIDE`,
  mats: (need: number, have: number, depot: number | null) =>
    `+ ${n(need)} vật liệu xây dựng${have > 0 ? ` (bạn có ${n(have)})` : ""}${depot && need > have ? `, phần còn lại mua ở Kho vật liệu giá ${depot.toFixed(2)} mỗi đơn vị` : ""}`,
  max: "Cấp cao nhất", notReady: "Đang xây dựng",
  none: "Bạn chưa có công trình hoàn thiện nào. Hãy xây nhà nhỏ hoặc tòa cao tầng trên lô đất trước.",
  districts: "Các quận có thưởng", noDistricts: "Chưa có quận nào thành Thị trấn. Nhà ở và công ty giúp quận phát triển.",
  bonusTable: (t: number, c: number, m: number) => `Thị trấn +${t}% · Thành phố +${c}% · Đô thị lớn +${m}%`,
  score: (s: number) => `điểm ${n(s)}`, signIn: "Đăng nhập để xem bất động sản", toast: { up: (l: string) => `Giờ là ${l}!` },
  errors: { session: "Vui lòng đăng nhập lại.", not_owner: "Đây không phải lô của bạn.", no_building: "Ở đó không có công trình.", building: "Hãy chờ xây xong.", max_level: "Đã ở cấp cao nhất.", insufficient: "Không đủ TIDE khả dụng.", treasury_empty: "Quỹ Dự trữ hiện đang trống.", action: "Không thực hiện được.", network: "Không kết nối được với thành phố. Vui lòng thử lại." },
};
const zh: EstateStrings = {
  n, title: "房產與等級", short: "房產",
  intro: (pct: number, max: number) =>
    `逐級升級你的建物。每升一級，小屋或摩天樓的每日收入增加 +${pct}%，最高 ${max} 級。區域發展也會帶來收益：位於城鎮、城市或大都會的建物賺得更多。在你的區域蓋滿住宅和公司，那裡的每個人都受益。`,
  levelName: ["標準", "翻新", "舒適", "高級", "豪華", "地標"],
  districtName: ["邊疆", "聚落", "城鎮", "城市", "大都會"],
  kind: { cottage: "小屋", tower: "摩天樓" },
  floors: (f: number) => `${f} 層`, perDay: (v: number) => `每天 ${v.toFixed(1)} TIDE`, base: (v: number) => `基本 ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v: number) => `${n(v)} TIDE 待領取`, up: (p: number) => `升級 · ${n(p)} TIDE`,
  mats: (need: number, have: number, depot: number | null) =>
    `+ ${n(need)} 建材${have > 0 ? `（你有 ${n(have)}）` : ""}${depot && need > have ? `，其餘從建材庫以每件 ${depot.toFixed(2)} 購買` : ""}`,
  max: "最高等級", notReady: "仍在建造中",
  none: "你還沒有完工的建物。請先在地塊上蓋一棟小屋或摩天樓。",
  districts: "有加成的區域", noDistricts: "還沒有區域升為城鎮。住宅和公司讓區域成長。",
  bonusTable: (t: number, c: number, m: number) => `城鎮 +${t}% · 城市 +${c}% · 大都會 +${m}%`,
  score: (s: number) => `分數 ${n(s)}`, signIn: "登入後查看你的房產", toast: { up: (l: string) => `現在是${l}！` },
  errors: { session: "請重新登入。", not_owner: "這不是你的地塊。", no_building: "那裡沒有建物。", building: "請等它完工。", max_level: "已是最高等級。", insufficient: "可用 TIDE 不足。", treasury_empty: "儲備目前是空的。", action: "操作沒有成功。", network: "無法連線到城市，請再試一次。" },
};
const id: EstateStrings = {
  n, title: "Properti & Level", short: "Properti",
  intro: (pct: number, max: number) =>
    `Tingkatkan bangunanmu, level demi level. Setiap level menambah +${pct}% pendapatan harian pondok atau gedung pencakar langit, hingga level ${max}. Distrik yang berkembang juga menguntungkan: bangunan di Kota Kecil, Kota, atau Metropolis menghasilkan lebih banyak. Isi distrikmu dengan rumah dan perusahaan, semua orang di sana diuntungkan.`,
  levelName: ["Standar", "Renovasi", "Nyaman", "Premium", "Mewah", "Ikonik"],
  districtName: ["Perbatasan", "Permukiman", "Kota kecil", "Kota", "Metropolis"],
  kind: { cottage: "Pondok", tower: "Pencakar langit" },
  floors: (f: number) => `${f} lantai`, perDay: (v: number) => `${v.toFixed(1)} TIDE per hari`, base: (v: number) => `dasar ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v: number) => `${n(v)} TIDE menunggu`, up: (p: number) => `Naik level · ${n(p)} TIDE`,
  mats: (need: number, have: number, depot: number | null) =>
    `+ ${n(need)} bahan bangunan${have > 0 ? ` (kamu punya ${n(have)})` : ""}${depot && need > have ? `, sisanya dari Depo seharga ${depot.toFixed(2)} per unit` : ""}`,
  max: "Level tertinggi", notReady: "Masih dibangun",
  none: "Kamu belum punya bangunan jadi. Bangun pondok atau pencakar langit di petakmu dulu.",
  districts: "Distrik yang memberi bonus", noDistricts: "Belum ada distrik yang menjadi Kota Kecil. Rumah dan perusahaan membuat distrik tumbuh.",
  bonusTable: (t: number, c: number, m: number) => `Kota kecil +${t}% · Kota +${c}% · Metropolis +${m}%`,
  score: (s: number) => `skor ${n(s)}`, signIn: "Masuk untuk melihat propertimu", toast: { up: (l: string) => `Sekarang ${l}!` },
  errors: { session: "Silakan masuk lagi.", not_owner: "Itu bukan petakmu.", no_building: "Tidak ada bangunan di sana.", building: "Tunggu sampai selesai.", max_level: "Sudah level tertinggi.", insufficient: "TIDE yang tersedia tidak cukup.", treasury_empty: "Cadangan sedang kosong.", action: "Tidak berhasil.", network: "Tidak ada koneksi ke kota. Silakan coba lagi." },
};

const fr: EstateStrings = {
  n,
  title: "Propriétés & niveaux",
  short: "Propriétés",
  intro: (pct, max) => `Faites monter vos bâtiments, niveau par niveau. Chaque niveau ajoute +${pct} % au revenu quotidien d'une maison ou d'un gratte-ciel, jusqu'au niveau ${max}. Les quartiers qui grandissent rapportent aussi : les bâtiments d'un Bourg, d'une Ville ou d'une Métropole gagnent plus. Remplissez votre quartier de maisons et d'entreprises, et tout le monde y gagne.`,
  levelName: ["Standard", "Rénové", "Confort", "Premium", "Luxe", "Iconique"],
  districtName: ["Frontière", "Colonie", "Bourg", "Ville", "Métropole"],
  kind: { cottage: "Maison", tower: "Gratte-ciel" },
  floors: (f) => `${f} étages`,
  perDay: (v) => `${v.toFixed(1)} TIDE par jour`,
  base: (v) => `base ${n(v)}`,
  districtBonus: (name, b) => (b > 0 ? `${name} +${b} %` : name),
  pending: (v) => `${n(v)} TIDE en attente`,
  up: (p) => `Monter de niveau · ${n(p)} TIDE`,
  mats: (need, have, depot) => `+ ${n(need)} matériaux de construction${have > 0 ? ` (vous en avez ${n(have)})` : ""}${depot && need > have ? `, le reste au Dépôt à ${depot.toFixed(2)} l'unité` : ""}`,
  max: "Niveau maximal",
  notReady: "Encore en construction",
  none: "Vous n'avez pas encore de bâtiment terminé. Construisez d'abord une maison ou un gratte-ciel sur votre parcelle.",
  districts: "Quartiers qui donnent un bonus",
  noDistricts: "Aucun quartier n'est encore un Bourg. Les maisons et les entreprises font grandir un quartier.",
  bonusTable: (t, c, m) => `Bourg +${t} % · Ville +${c} % · Métropole +${m} %`,
  score: (s) => `score ${n(s)}`,
  signIn: "Connectez-vous pour voir vos propriétés",
  toast: { up: (l) => `Désormais ${l} !` },
  errors: {
    session: "Veuillez vous reconnecter.",
    not_owner: "Ce n'est pas votre parcelle.",
    no_building: "Il n'y a pas de bâtiment ici.",
    building: "Attendez la fin des travaux.",
    max_level: "Déjà au niveau maximal.",
    insufficient: "Pas assez de TIDE libres.",
    treasury_empty: "La Réserve est vide pour le moment.",
    action: "Cela n'a pas marché.",
    network: "Pas de connexion à la ville. Veuillez réessayer.",
  },
};

const registry: Partial<Record<Language, EstateStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const estateStrings = (lang: Language): EstateStrings => registry[lang] ?? en;
