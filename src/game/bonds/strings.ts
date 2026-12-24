import type { Language } from "@/i18n/translations";
import type { BondError } from "./api";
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
  title: "Offices & Bonds",
  short: "Offices & Bonds",
  intro:
    "Back the districts you believe in. Lend TIDE to a district with a bond and get it back with a coupon, or open an office there and earn every day from the life of the district. The more districts your offices cover, the stronger your network.",
  tabs: { bonds: "District bonds", offices: "Offices" } as Record<string, string>,
  total: (v: number) => `${n(v)} TIDE backing the districts`,
  bondsIntro: (unit: number, max: number) =>
    `Bonds come in multiples of ${n(unit)} TIDE, up to ${n(max)} TIDE at a time. The money goes to the Reserve and builds the district; at maturity you get it back with the coupon. No early redemption.`,
  district: "District",
  amount: "Amount, TIDE",
  term: "Term",
  termOpt: (d: number, r: number) => `${d} days · ${r}%`,
  coupon: (v: number) => `coupon ${n(v)} TIDE`,
  buy: "Buy bond",
  mine: "Your bonds",
  outstanding: (v: number, max: number) => `${n(v)} / ${n(max)} TIDE in bonds`,
  matures: (s: string) => `matures in ${s}`,
  matured: "matured",
  repaid: "repaid",
  redeem: "Redeem matured",
  coupons: (v: number) => `Coupons earned: ${n(v)} TIDE`,
  backed: "Most backed districts",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `An office costs ${n(price)} TIDE, one per district, ${seats} seats a district. It earns ${n(base)} TIDE a day plus a share of ${pct}% a day of the bonds in that district (up to ${n(max)} a day). Every extra district in your network adds +${net}% to all your offices (up to +${netMax}%). Income waits for you up to ${cap} days.`,
  myOffices: "Your offices",
  perDay: (v: number) => `${v.toFixed(2)} TIDE/day`,
  pending: (v: number) => `${n(v)} ready`,
  earned: (v: number) => `Offices earned: ${n(v)} TIDE`,
  collect: "Collect",
  seats: (k: number, max: number) => `${k}/${max} seats`,
  open: (p: number) => `Open office · ${n(p)}`,
  yours: "Your office",
  full: "Full",
  signIn: "Sign in to invest",
  toast: {
    bought: "Bond bought. The district thanks you.",
    redeemed: (k: number, v: number) => `${k} bond${k === 1 ? "" : "s"} repaid: ${n(v)} TIDE`,
    opened: "Office open. Welcome to the district!",
    collected: (v: number) => `Collected ${n(v)} TIDE`,
  },
  errors: {
    session: "Please sign in again.",
    not_found: "Not found.",
    term: "Choose 7, 14 or 28 days.",
    units: "Use a multiple of 100 TIDE.",
    limit: "That is more than you may hold in bonds.",
    insufficient: "Not enough free TIDE.",
    not_ready: "Nothing is ready yet.",
    owned: "You already have an office there.",
    full: "All seats in that district are taken.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<BondError, string>,
};

export type BondStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const vi: BondStrings = {
  n, span, title: "Văn phòng & Trái phiếu", short: "Văn phòng & Trái phiếu",
  intro: "Ủng hộ những quận bạn tin tưởng. Cho quận vay TIDE bằng trái phiếu và nhận lại kèm lãi, hoặc mở văn phòng ở đó và kiếm tiền mỗi ngày từ sức sống của quận. Văn phòng của bạn phủ càng nhiều quận, mạng lưới càng mạnh.",
  tabs: { bonds: "Trái phiếu quận", offices: "Văn phòng" }, total: (v: number) => `${n(v)} TIDE đang hỗ trợ các quận`,
  bondsIntro: (unit: number, max: number) => `Trái phiếu theo bội số ${n(unit)} TIDE, tối đa ${n(max)} TIDE mỗi lần. Tiền vào Quỹ Dự trữ và xây dựng quận; khi đáo hạn bạn nhận lại kèm lãi. Không rút trước hạn.`,
  district: "Quận", amount: "Số tiền, TIDE", term: "Kỳ hạn", termOpt: (d: number, r: number) => `${d} ngày · ${r}%`, coupon: (v: number) => `lãi ${n(v)} TIDE`,
  buy: "Mua trái phiếu", mine: "Trái phiếu của bạn", outstanding: (v: number, max: number) => `${n(v)} / ${n(max)} TIDE trái phiếu`,
  matures: (s: string) => `đáo hạn sau ${s}`, matured: "đã đáo hạn", repaid: "đã hoàn trả", redeem: "Nhận trái phiếu đáo hạn",
  coupons: (v: number) => `Lãi đã nhận: ${n(v)} TIDE`, backed: "Quận được hỗ trợ nhiều nhất",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `Một văn phòng giá ${n(price)} TIDE, mỗi quận một văn phòng, mỗi quận ${seats} chỗ. Văn phòng kiếm ${n(base)} TIDE mỗi ngày cộng một phần ${pct}% mỗi ngày từ trái phiếu của quận đó (tối đa ${n(max)} mỗi ngày). Mỗi quận thêm vào mạng lưới cộng +${net}% cho mọi văn phòng của bạn (tối đa +${netMax}%). Thu nhập chờ bạn tối đa ${cap} ngày.`,
  myOffices: "Văn phòng của bạn", perDay: (v: number) => `${v.toFixed(2)} TIDE/ngày`, pending: (v: number) => `${n(v)} sẵn sàng`,
  earned: (v: number) => `Văn phòng đã kiếm: ${n(v)} TIDE`, collect: "Nhận", seats: (k: number, max: number) => `${k}/${max} chỗ`,
  open: (p: number) => `Mở văn phòng · ${n(p)}`, yours: "Văn phòng của bạn", full: "Đã đầy", signIn: "Đăng nhập để đầu tư",
  toast: { bought: "Đã mua trái phiếu. Quận cảm ơn bạn.", redeemed: (k: number, v: number) => `${k} trái phiếu đã hoàn trả: ${n(v)} TIDE`, opened: "Văn phòng đã mở. Chào mừng tới quận!", collected: (v: number) => `Đã nhận ${n(v)} TIDE` },
  errors: { session: "Vui lòng đăng nhập lại.", not_found: "Không tìm thấy.", term: "Chọn 7, 14 hoặc 28 ngày.", units: "Dùng bội số của 100 TIDE.", limit: "Vượt quá mức trái phiếu bạn được giữ.", insufficient: "Không đủ TIDE khả dụng.", not_ready: "Chưa có gì sẵn sàng.", owned: "Bạn đã có văn phòng ở đó.", full: "Mọi chỗ trong quận đó đã có người.", treasury_empty: "Quỹ Dự trữ hiện đang trống.", action: "Không thực hiện được.", network: "Không kết nối được với thành phố. Vui lòng thử lại." },
};
const zh: BondStrings = {
  n, span, title: "辦公室與債券", short: "辦公室與債券",
  intro: "支持你看好的區域。用債券借 TIDE 給一個區，到期連本帶息拿回；或在那裡開設辦公室，每天從區域的活力中賺錢。你的辦公室覆蓋的區越多，網絡就越強。",
  tabs: { bonds: "區域債券", offices: "辦公室" }, total: (v: number) => `${n(v)} TIDE 正在支持各區`,
  bondsIntro: (unit: number, max: number) => `債券以 ${n(unit)} TIDE 為單位，每次最多 ${n(max)} TIDE。資金進入儲備並建設區域；到期時連同利息歸還給你。不可提前贖回。`,
  district: "區域", amount: "金額（TIDE）", term: "期限", termOpt: (d: number, r: number) => `${d} 天 · ${r}%`, coupon: (v: number) => `利息 ${n(v)} TIDE`,
  buy: "購買債券", mine: "你的債券", outstanding: (v: number, max: number) => `債券 ${n(v)} / ${n(max)} TIDE`,
  matures: (s: string) => `${s} 後到期`, matured: "已到期", repaid: "已償還", redeem: "贖回到期債券",
  coupons: (v: number) => `已賺利息：${n(v)} TIDE`, backed: "最受支持的區域",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `辦公室價格 ${n(price)} TIDE，每區限一間，每區 ${seats} 個席位。每天賺 ${n(base)} TIDE，再加上該區債券每天 ${pct}% 的分成（每天最多 ${n(max)}）。網絡中每多一個區，你所有辦公室收入 +${net}%（最多 +${netMax}%）。收入最多為你保留 ${cap} 天。`,
  myOffices: "你的辦公室", perDay: (v: number) => `每天 ${v.toFixed(2)} TIDE`, pending: (v: number) => `${n(v)} 可領取`,
  earned: (v: number) => `辦公室收入：${n(v)} TIDE`, collect: "領取", seats: (k: number, max: number) => `${k}/${max} 席`,
  open: (p: number) => `開設辦公室 · ${n(p)}`, yours: "你的辦公室", full: "已滿", signIn: "登入後投資",
  toast: { bought: "已購買債券。區域感謝你。", redeemed: (k: number, v: number) => `${k} 張債券已償還：${n(v)} TIDE`, opened: "辦公室開張了。歡迎來到這個區！", collected: (v: number) => `已領取 ${n(v)} TIDE` },
  errors: { session: "請重新登入。", not_found: "找不到。", term: "請選擇 7、14 或 28 天。", units: "請以 100 TIDE 為單位。", limit: "超過你可持有的債券上限。", insufficient: "可用 TIDE 不足。", not_ready: "還沒有可領取的。", owned: "你在那裡已有辦公室。", full: "該區的席位已全部被占。", treasury_empty: "儲備目前是空的。", action: "操作沒有成功。", network: "無法連線到城市，請再試一次。" },
};
const id: BondStrings = {
  n, span, title: "Kantor & Obligasi", short: "Kantor & Obligasi",
  intro: "Dukung distrik yang kamu yakini. Pinjamkan TIDE ke distrik lewat obligasi dan dapatkan kembali beserta kupon, atau buka kantor di sana dan dapatkan penghasilan setiap hari dari kehidupan distrik. Semakin banyak distrik yang dicakup kantormu, semakin kuat jaringanmu.",
  tabs: { bonds: "Obligasi distrik", offices: "Kantor" }, total: (v: number) => `${n(v)} TIDE mendukung distrik`,
  bondsIntro: (unit: number, max: number) => `Obligasi dalam kelipatan ${n(unit)} TIDE, hingga ${n(max)} TIDE sekaligus. Uangnya masuk ke Cadangan dan membangun distrik; saat jatuh tempo kamu mendapatkannya kembali beserta kupon. Tidak bisa dicairkan lebih awal.`,
  district: "Distrik", amount: "Jumlah, TIDE", term: "Tenor", termOpt: (d: number, r: number) => `${d} hari · ${r}%`, coupon: (v: number) => `kupon ${n(v)} TIDE`,
  buy: "Beli obligasi", mine: "Obligasimu", outstanding: (v: number, max: number) => `${n(v)} / ${n(max)} TIDE dalam obligasi`,
  matures: (s: string) => `jatuh tempo dalam ${s}`, matured: "jatuh tempo", repaid: "dilunasi", redeem: "Cairkan yang jatuh tempo",
  coupons: (v: number) => `Kupon diperoleh: ${n(v)} TIDE`, backed: "Distrik paling didukung",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `Kantor seharga ${n(price)} TIDE, satu per distrik, ${seats} kursi per distrik. Kantor menghasilkan ${n(base)} TIDE per hari ditambah bagian ${pct}% per hari dari obligasi di distrik itu (hingga ${n(max)} per hari). Setiap distrik tambahan di jaringanmu menambah +${net}% ke semua kantormu (hingga +${netMax}%). Pendapatan menunggumu hingga ${cap} hari.`,
  myOffices: "Kantormu", perDay: (v: number) => `${v.toFixed(2)} TIDE/hari`, pending: (v: number) => `${n(v)} siap`,
  earned: (v: number) => `Pendapatan kantor: ${n(v)} TIDE`, collect: "Ambil", seats: (k: number, max: number) => `${k}/${max} kursi`,
  open: (p: number) => `Buka kantor · ${n(p)}`, yours: "Kantormu", full: "Penuh", signIn: "Masuk untuk berinvestasi",
  toast: { bought: "Obligasi dibeli. Distrik berterima kasih.", redeemed: (k: number, v: number) => `${k} obligasi dilunasi: ${n(v)} TIDE`, opened: "Kantor dibuka. Selamat datang di distrik!", collected: (v: number) => `Mengambil ${n(v)} TIDE` },
  errors: { session: "Silakan masuk lagi.", not_found: "Tidak ditemukan.", term: "Pilih 7, 14, atau 28 hari.", units: "Gunakan kelipatan 100 TIDE.", limit: "Itu melebihi batas obligasi yang boleh kamu miliki.", insufficient: "TIDE yang tersedia tidak cukup.", not_ready: "Belum ada yang siap.", owned: "Kamu sudah punya kantor di sana.", full: "Semua kursi di distrik itu sudah terisi.", treasury_empty: "Cadangan sedang kosong.", action: "Tidak berhasil.", network: "Tidak ada koneksi ke kota. Silakan coba lagi." },
};

const fr: BondStrings = {
  n,
  span,
  title: "Bureaux & obligations",
  short: "Bureaux & obligations",
  intro: "Soutenez les quartiers auxquels vous croyez. Prêtez des TIDE à un quartier avec une obligation et récupérez-les avec un coupon, ou ouvrez-y un bureau et gagnez chaque jour grâce à la vie du quartier. Plus vos bureaux couvrent de quartiers, plus votre réseau est fort.",
  tabs: { bonds: "Obligations de quartier", offices: "Bureaux" },
  total: (v) => `${n(v)} TIDE soutiennent les quartiers`,
  bondsIntro: (unit, max) => `Les obligations se prennent par multiples de ${n(unit)} TIDE, jusqu'à ${n(max)} TIDE à la fois. L'argent va à la Réserve et développe le quartier ; à l'échéance, vous le récupérez avec le coupon. Pas de remboursement anticipé.`,
  district: "Quartier",
  amount: "Montant, TIDE",
  term: "Durée",
  termOpt: (d, r) => `${d} jours · ${r} %`,
  coupon: (v) => `coupon ${n(v)} TIDE`,
  buy: "Acheter l'obligation",
  mine: "Vos obligations",
  outstanding: (v, max) => `${n(v)} / ${n(max)} TIDE en obligations`,
  matures: (s) => `échéance dans ${s}`,
  matured: "échue",
  repaid: "remboursée",
  redeem: "Encaisser les échues",
  coupons: (v) => `Coupons gagnés : ${n(v)} TIDE`,
  backed: "Quartiers les plus soutenus",
  officesIntro: (price, seats, base, pct, max, net, netMax, cap) => `Un bureau coûte ${n(price)} TIDE, un par quartier, ${seats} places par quartier. Il rapporte ${n(base)} TIDE par jour plus une part de ${pct} % par jour des obligations de ce quartier (jusqu'à ${n(max)} par jour). Chaque quartier en plus dans votre réseau ajoute +${net} % à tous vos bureaux (jusqu'à +${netMax} %). Les revenus vous attendent jusqu'à ${cap} jours.`,
  myOffices: "Vos bureaux",
  perDay: (v) => `${v.toFixed(2)} TIDE/jour`,
  pending: (v) => `${n(v)} prêts`,
  earned: (v) => `Gains des bureaux : ${n(v)} TIDE`,
  collect: "Récupérer",
  seats: (k, max) => `${k}/${max} places`,
  open: (p) => `Ouvrir un bureau · ${n(p)}`,
  yours: "Votre bureau",
  full: "Complet",
  signIn: "Connectez-vous pour investir",
  toast: {
    bought: "Obligation achetée. Le quartier vous remercie.",
    redeemed: (k, v) => `${k} obligation${k === 1 ? "" : "s"} remboursée${k === 1 ? "" : "s"} : ${n(v)} TIDE`,
    opened: "Bureau ouvert. Bienvenue dans le quartier !",
    collected: (v) => `${n(v)} TIDE récupérés`,
  },
  errors: {
    session: "Veuillez vous reconnecter.",
    not_found: "Introuvable.",
    term: "Choisissez 7, 14 ou 28 jours.",
    units: "Utilisez un multiple de 100 TIDE.",
    limit: "C'est plus que ce que vous pouvez détenir en obligations.",
    insufficient: "Pas assez de TIDE libres.",
    not_ready: "Rien n'est encore prêt.",
    owned: "Vous avez déjà un bureau là-bas.",
    full: "Toutes les places de ce quartier sont prises.",
    treasury_empty: "La Réserve est vide pour le moment.",
    action: "Cela n'a pas marché.",
    network: "Pas de connexion à la ville. Veuillez réessayer.",
  },
};

const registry: Partial<Record<Language, BondStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const bondStrings = (lang: Language): BondStrings => registry[lang] ?? en;
