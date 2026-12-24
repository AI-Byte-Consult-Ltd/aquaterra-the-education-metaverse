import type { Language } from "@/i18n/translations";
import type { StormError } from "./api";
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
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  n,
  span,
  title: "Storm Watch",
  short: "Storm Watch",
  intro: (days: number) =>
    `Every ${days} days a storm rolls in from the ocean. The whole city prepares together: sandbags, seawalls, lighthouses on full beam. When it passes, the Reserve pays everyone back for what they gave, and more if the city held.`,
  heading: (name: string) => `Storm ${name}`,
  heads: (d: string) => `heading for ${d}`,
  passesIn: (s: string) => `passes in ${s}`,
  progress: (p: number, t: number) => `${n(p)} / ${n(t)} points`,
  helpers: (k: number) => `${k} ${k === 1 ? "helper" : "helpers"}`,
  held: "Goal reached: the city holds!",
  help: "How you can help",
  shift: "Work a shift",
  shiftDone: "Shift done today. Come back tomorrow.",
  shiftNote: "Free, once a day.",
  give: "Send goods",
  giveNote: "From your storehouse. 1 point for every TIDE of Reserve price; the goods go to the State stock.",
  fund: "Defence fund",
  fundNote: "TIDE to the State Treasury, 1 point a TIDE.",
  emptyStore: "Your storehouse is empty.",
  units: "Units",
  amount: "TIDE",
  send: "Send",
  points: (v: number) => `+${n(v)} points`,
  rewards: "Rewards",
  rewardList: (pct: number, tide: number, top: number[]) => [
    `What you give comes back from the Reserve, times the city's progress (up to 100%).`,
    `Shifts pay ${n(tide)} TIDE a point the same way.`,
    `If the goal is reached: +${n(pct)}% on top, and the three biggest helpers get ${top.map(n).join(" / ")} TIDE more.`,
    `Nothing you built can be damaged. A missed goal only means smaller rewards.`,
  ],
  you: (p: number) => `Your help this storm: ${n(p)} points`,
  earned: (v: number) => `Earned from storms: ${n(v)} TIDE`,
  last: (name: string, p: number, place: number, tide: number) => `Last storm ${name}: ${n(p)} points, #${place}, ${n(tide)} TIDE`,
  top: "Biggest helpers",
  noTop: "Nobody has helped yet. Be the first.",
  past: "Past storms",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "held",
  missedShort: "partly held",
  paid: (v: number) => `${n(v)} TIDE paid`,
  weathered: (k: number) => `Storms weathered: ${k}`,
  signIn: "Sign in to help",
  toast: { added: (p: number) => `+${n(p)} points for the city` },
  errors: {
    session: "Please sign in again.",
    not_found: "Not found.",
    insufficient: "Not enough free TIDE.",
    units: "How many?",
    nothing: "Not enough goods in your storehouse.",
    shift_done: "You already worked a shift today.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<StormError, string>,
};

export type StormStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const vi: StormStrings = {
  n, span, title: "Canh Bão", short: "Canh Bão",
  intro: (days: number) => `Cứ mỗi ${days} ngày lại có một cơn bão từ đại dương kéo đến. Cả thành phố cùng chuẩn bị: bao cát, đê chắn sóng, hải đăng bật hết công suất. Khi bão qua, Quỹ Dự trữ hoàn lại cho mọi người những gì họ đã góp, và nhiều hơn nếu thành phố trụ vững.`,
  heading: (name: string) => `Bão ${name}`, heads: (d: string) => `đang hướng về ${d}`, passesIn: (s: string) => `qua sau ${s}`,
  progress: (p: number, t: number) => `${n(p)} / ${n(t)} điểm`, helpers: (k: number) => `${k} người giúp`,
  held: "Đạt mục tiêu: thành phố trụ vững!", help: "Bạn có thể giúp thế nào",
  shift: "Làm một ca", shiftDone: "Hôm nay đã làm ca. Ngày mai quay lại nhé.", shiftNote: "Miễn phí, mỗi ngày một lần.",
  give: "Gửi hàng", giveNote: "Từ kho của bạn. 1 điểm cho mỗi TIDE giá Dự trữ; hàng chuyển vào kho Nhà nước.",
  fund: "Quỹ phòng thủ", fundNote: "TIDE vào Ngân khố Nhà nước, 1 điểm mỗi TIDE.",
  emptyStore: "Kho của bạn đang trống.", units: "Số lượng", amount: "TIDE", send: "Gửi", points: (v: number) => `+${n(v)} điểm`,
  rewards: "Phần thưởng",
  rewardList: (pct: number, tide: number, top: number[]) => [
    `Những gì bạn góp được Quỹ Dự trữ hoàn lại, nhân với tiến độ của thành phố (tối đa 100%).`,
    `Mỗi điểm từ ca làm được trả ${n(tide)} TIDE theo cách tương tự.`,
    `Nếu đạt mục tiêu: thêm +${n(pct)}%, và ba người giúp nhiều nhất nhận thêm ${top.map(n).join(" / ")} TIDE.`,
    `Không công trình nào của bạn bị hư hại. Trượt mục tiêu chỉ có nghĩa là thưởng ít hơn.`,
  ],
  you: (p: number) => `Bạn đã giúp trong cơn bão này: ${n(p)} điểm`, earned: (v: number) => `Thu từ các cơn bão: ${n(v)} TIDE`,
  last: (name: string, p: number, place: number, tide: number) => `Bão trước ${name}: ${n(p)} điểm, hạng ${place}, ${n(tide)} TIDE`,
  top: "Người giúp nhiều nhất", noTop: "Chưa ai giúp. Hãy là người đầu tiên.", past: "Các cơn bão trước",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`, heldShort: "trụ vững", missedShort: "trụ một phần",
  paid: (v: number) => `đã trả ${n(v)} TIDE`, weathered: (k: number) => `Bão đã vượt qua: ${k}`, signIn: "Đăng nhập để giúp",
  toast: { added: (p: number) => `+${n(p)} điểm cho thành phố` },
  errors: { session: "Vui lòng đăng nhập lại.", not_found: "Không tìm thấy.", insufficient: "Không đủ TIDE khả dụng.", units: "Bao nhiêu?", nothing: "Kho không đủ hàng.", shift_done: "Hôm nay bạn đã làm ca rồi.", treasury_empty: "Quỹ Dự trữ hiện đang trống.", action: "Không thực hiện được.", network: "Không kết nối được với thành phố. Vui lòng thử lại." },
};
const zh: StormStrings = {
  n, span, title: "風暴警戒", short: "風暴警戒",
  intro: (days: number) => `每 ${days} 天就有一場風暴從海上襲來。全城一起準備：沙包、海堤、燈塔全力照明。風暴過後，儲備會退還每個人付出的東西；如果城市守住了，還會多給。`,
  heading: (name: string) => `風暴「${name}」`, heads: (d: string) => `正朝 ${d} 而來`, passesIn: (s: string) => `${s} 後過境`,
  progress: (p: number, t: number) => `${n(p)} / ${n(t)} 點`, helpers: (k: number) => `${k} 位幫手`,
  held: "達成目標：城市守住了！", help: "你可以怎麼幫忙",
  shift: "值一班", shiftDone: "今天已值班。明天再來。", shiftNote: "免費，每天一次。",
  give: "捐出貨物", giveNote: "從你的倉庫捐出。儲備價每 1 TIDE 計 1 點；貨物進入國家庫存。",
  fund: "防禦基金", fundNote: "TIDE 捐給國庫，每 1 TIDE 計 1 點。",
  emptyStore: "你的倉庫是空的。", units: "數量", amount: "TIDE", send: "送出", points: (v: number) => `+${n(v)} 點`,
  rewards: "獎勵",
  rewardList: (pct: number, tide: number, top: number[]) => [
    `你付出的會由儲備退還，乘以城市的進度（最高 100%）。`,
    `值班的每一點同樣支付 ${n(tide)} TIDE。`,
    `如果達成目標：再加 +${n(pct)}%，貢獻最多的三位幫手再得 ${top.map(n).join(" / ")} TIDE。`,
    `你建造的任何東西都不會受損。沒達成目標只代表獎勵較少。`,
  ],
  you: (p: number) => `你在這場風暴的貢獻：${n(p)} 點`, earned: (v: number) => `從風暴獲得：${n(v)} TIDE`,
  last: (name: string, p: number, place: number, tide: number) => `上一場風暴「${name}」：${n(p)} 點，第 ${place} 名，${n(tide)} TIDE`,
  top: "貢獻最多的幫手", noTop: "還沒有人幫忙。成為第一個吧。", past: "過去的風暴",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`, heldShort: "守住", missedShort: "部分守住",
  paid: (v: number) => `已支付 ${n(v)} TIDE`, weathered: (k: number) => `已度過的風暴：${k}`, signIn: "登入後幫忙",
  toast: { added: (p: number) => `為城市貢獻 +${n(p)} 點` },
  errors: { session: "請重新登入。", not_found: "找不到。", insufficient: "可用 TIDE 不足。", units: "多少？", nothing: "倉庫裡的貨物不夠。", shift_done: "你今天已經值過班了。", treasury_empty: "儲備目前是空的。", action: "操作沒有成功。", network: "無法連線到城市，請再試一次。" },
};
const id: StormStrings = {
  n, span, title: "Siaga Badai", short: "Siaga Badai",
  intro: (days: number) => `Setiap ${days} hari badai datang dari samudra. Seluruh kota bersiap bersama: karung pasir, tanggul laut, mercusuar menyala penuh. Setelah badai lewat, Cadangan mengembalikan apa yang diberikan semua orang, dan lebih banyak jika kota bertahan.`,
  heading: (name: string) => `Badai ${name}`, heads: (d: string) => `menuju ${d}`, passesIn: (s: string) => `lewat dalam ${s}`,
  progress: (p: number, t: number) => `${n(p)} / ${n(t)} poin`, helpers: (k: number) => `${k} penolong`,
  held: "Target tercapai: kota bertahan!", help: "Cara kamu membantu",
  shift: "Kerja satu shift", shiftDone: "Shift hari ini selesai. Kembali besok.", shiftNote: "Gratis, sekali sehari.",
  give: "Kirim barang", giveNote: "Dari gudangmu. 1 poin untuk setiap TIDE harga Cadangan; barang masuk ke stok Negara.",
  fund: "Dana pertahanan", fundNote: "TIDE ke Kas Negara, 1 poin per TIDE.",
  emptyStore: "Gudangmu kosong.", units: "Unit", amount: "TIDE", send: "Kirim", points: (v: number) => `+${n(v)} poin`,
  rewards: "Hadiah",
  rewardList: (pct: number, tide: number, top: number[]) => [
    `Apa yang kamu berikan dikembalikan oleh Cadangan, dikali kemajuan kota (hingga 100%).`,
    `Shift dibayar ${n(tide)} TIDE per poin dengan cara yang sama.`,
    `Jika target tercapai: tambahan +${n(pct)}%, dan tiga penolong terbesar mendapat ${top.map(n).join(" / ")} TIDE lagi.`,
    `Tidak ada bangunanmu yang bisa rusak. Gagal mencapai target hanya berarti hadiah lebih kecil.`,
  ],
  you: (p: number) => `Bantuanmu di badai ini: ${n(p)} poin`, earned: (v: number) => `Pendapatan dari badai: ${n(v)} TIDE`,
  last: (name: string, p: number, place: number, tide: number) => `Badai terakhir ${name}: ${n(p)} poin, #${place}, ${n(tide)} TIDE`,
  top: "Penolong terbesar", noTop: "Belum ada yang membantu. Jadilah yang pertama.", past: "Badai sebelumnya",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`, heldShort: "bertahan", missedShort: "bertahan sebagian",
  paid: (v: number) => `${n(v)} TIDE dibayar`, weathered: (k: number) => `Badai yang dilalui: ${k}`, signIn: "Masuk untuk membantu",
  toast: { added: (p: number) => `+${n(p)} poin untuk kota` },
  errors: { session: "Silakan masuk lagi.", not_found: "Tidak ditemukan.", insufficient: "TIDE yang tersedia tidak cukup.", units: "Berapa banyak?", nothing: "Barang di gudang tidak cukup.", shift_done: "Kamu sudah kerja shift hari ini.", treasury_empty: "Cadangan sedang kosong.", action: "Tidak berhasil.", network: "Tidak ada koneksi ke kota. Silakan coba lagi." },
};

const fr: StormStrings = {
  n,
  span,
  title: "Alerte tempête",
  short: "Alerte tempête",
  intro: (days) => `Tous les ${days} jours, une tempête arrive de l'océan. Toute la ville se prépare ensemble : sacs de sable, digues, phares à pleine puissance. Quand elle est passée, la Réserve rembourse à chacun ce qu'il a donné, et plus encore si la ville a tenu.`,
  heading: (name) => `Tempête ${name}`,
  heads: (d) => `en route vers ${d}`,
  passesIn: (s) => `passe dans ${s}`,
  progress: (p, t) => `${n(p)} / ${n(t)} points`,
  helpers: (k) => `${k} ${k === 1 ? "volontaire" : "volontaires"}`,
  held: "Objectif atteint : la ville tient bon !",
  help: "Comment aider",
  shift: "Faire un service",
  shiftDone: "Service fait aujourd'hui. Revenez demain.",
  shiftNote: "Gratuit, une fois par jour.",
  give: "Envoyer des marchandises",
  giveNote: "Depuis votre magasin. 1 point par TIDE de prix de Réserve ; les marchandises vont au stock de l'État.",
  fund: "Fonds de défense",
  fundNote: "Des TIDE pour le Trésor public, 1 point par TIDE.",
  emptyStore: "Votre magasin est vide.",
  units: "Unités",
  amount: "TIDE",
  send: "Envoyer",
  points: (v) => `+${n(v)} points`,
  rewards: "Récompenses",
  rewardList: (pct, tide, top) => [
    "Ce que vous donnez vous revient de la Réserve, multiplié par la progression de la ville (jusqu'à 100 %).",
    `Les services rapportent ${n(tide)} TIDE par point de la même façon.`,
    `Si l'objectif est atteint : +${n(pct)} % en plus, et les trois plus grands volontaires reçoivent ${top.map(n).join(" / ")} TIDE de plus.`,
    "Rien de ce que vous avez construit ne peut être endommagé. Un objectif manqué signifie seulement des récompenses plus petites.",
  ],
  you: (p) => `Votre aide pour cette tempête : ${n(p)} points`,
  earned: (v) => `Gagné grâce aux tempêtes : ${n(v)} TIDE`,
  last: (name, p, place, tide) => `Dernière tempête ${name} : ${n(p)} points, n° ${place}, ${n(tide)} TIDE`,
  top: "Plus grands volontaires",
  noTop: "Personne n'a encore aidé. Soyez le premier.",
  past: "Tempêtes passées",
  pastRow: (p, t) => `${n(p)} / ${n(t)}`,
  heldShort: "tenu",
  missedShort: "tenu en partie",
  paid: (v) => `${n(v)} TIDE versés`,
  weathered: (k) => `Tempêtes surmontées : ${k}`,
  signIn: "Connectez-vous pour aider",
  toast: { added: (p) => `+${n(p)} points pour la ville` },
  errors: {
    session: "Veuillez vous reconnecter.",
    not_found: "Introuvable.",
    insufficient: "Pas assez de TIDE libres.",
    units: "Combien ?",
    nothing: "Pas assez de marchandises dans votre magasin.",
    shift_done: "Vous avez déjà fait un service aujourd'hui.",
    treasury_empty: "La Réserve est vide pour le moment.",
    action: "Cela n'a pas marché.",
    network: "Pas de connexion à la ville. Veuillez réessayer.",
  },
};

const registry: Partial<Record<Language, StormStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const stormStrings = (lang: Language): StormStrings => registry[lang] ?? en;
