import type { Language } from "@/i18n/translations";
import type { LotKind, NamingError } from "./api";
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
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h}h ${m}m` : m ? `${m}m ${x}s` : `${x}s`;
};

const en = {
  n,
  span,
  title: "Name Auction",
  short: "Name Auction",
  intro:
    "Put your name on the map of AquaTerra World. Every day a few streets, islands and ports go under the hammer for 24 hours. The highest bid wins the right to give the place its honorary name, shown to every resident forever. Addresses never change: your name stands beside them.",
  raised: (v: number) => `${n(v)} TIDE raised for the State Treasury`,
  rules: (hours: number, step: number, snipe: number, lead: number) =>
    `Each lot runs ${hours} hours. A new bid must beat the top by ${step}%. A bid in the last ${snipe} minutes adds ${snipe} minutes. When someone outbids you, your TIDE comes back at once. You may lead up to ${lead} lots at a time. The winning bid goes to the State Treasury.`,
  kinds: { street: "Street", island: "Island", port: "Port" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "On the block now",
  endsIn: (s: string) => `ends in ${s}`,
  ending: "closing…",
  reserve: (v: number) => `starts at ${n(v)} TIDE`,
  top: (v: number, who: string) => `${n(v)} TIDE · ${who}`,
  noBids: "No bids yet",
  bids: (k: number) => `${k} bid${k === 1 ? "" : "s"}`,
  youLead: "You lead",
  bid: "Bid",
  minBid: (v: number) => `min ${n(v)}`,
  showMap: "Show on map",
  free: (v: number, held: number) => `Free: ${n(v)} TIDE${held ? ` · in bids: ${n(held)}` : ""}`,
  buyTide: "Buy TIDE",
  toName: "You won! Give it a name",
  namePh: "Honorary name (3–28 letters)",
  save: "Name it",
  hall: "Hall of Names",
  hallEmpty: "No names yet. The first ones are being won right now.",
  namedBy: (who: string) => `named by ${who}`,
  waiting: (who: string) => `won by ${who}, name coming soon`,
  clear: "Clear",
  signIn: "Sign in to bid",
  honor: (name: string, who: string) => `“${name}” · honorary name by ${who}`,
  toast: {
    bid: (v: number) => `Bid placed: ${n(v)} TIDE. Good luck!`,
    named: (s: string) => `“${s}” is on the map.`,
    cleared: "Name cleared.",
  },
  errors: {
    session: "Please sign in again.",
    not_found: "Not found.",
    closed: "This lot is closed.",
    low: "Your bid is below the minimum.",
    limit: "You already lead as many lots as you may.",
    insufficient: "Not enough free TIDE.",
    name: "Use 3–28 letters, digits, spaces, - and ' (no links or brand names).",
    named: "It already has a name.",
    taken: "That name is already on the map.",
    forbidden: "Only the Founder can do that.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<NamingError, string>,
};

export type NamingStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const vi: NamingStrings = {
  n, span, title: "Đấu giá Tên", short: "Đấu giá Tên",
  intro: "Ghi tên bạn lên bản đồ AquaTerra World. Mỗi ngày vài con phố, hòn đảo và bến cảng được đem ra đấu giá trong 24 giờ. Giá cao nhất giành quyền đặt tên danh dự cho nơi đó, hiển thị với mọi cư dân mãi mãi. Địa chỉ không bao giờ đổi: tên của bạn đứng cạnh địa chỉ.",
  raised: (v: number) => `Đã quyên được ${n(v)} TIDE cho Ngân khố Nhà nước`,
  rules: (hours: number, step: number, snipe: number, lead: number) =>
    `Mỗi phiên kéo dài ${hours} giờ. Giá mới phải cao hơn giá đứng đầu ${step}%. Đặt giá trong ${snipe} phút cuối sẽ cộng thêm ${snipe} phút. Khi có người trả cao hơn, TIDE của bạn được hoàn lại ngay. Bạn có thể dẫn đầu tối đa ${lead} phiên cùng lúc. Giá thắng vào Ngân khố Nhà nước.`,
  kinds: { street: "Phố", island: "Đảo", port: "Cảng" }, icons: en.icons,
  onSale: "Đang đấu giá", endsIn: (s: string) => `kết thúc sau ${s}`, ending: "đang chốt…", reserve: (v: number) => `khởi điểm ${n(v)} TIDE`,
  top: (v: number, who: string) => `${n(v)} TIDE · ${who}`, noBids: "Chưa có lượt đặt giá", bids: (k: number) => `${k} lượt đặt giá`,
  youLead: "Bạn đang dẫn đầu", bid: "Đặt giá", minBid: (v: number) => `tối thiểu ${n(v)}`, showMap: "Xem trên bản đồ",
  free: (v: number, held: number) => `Khả dụng: ${n(v)} TIDE${held ? ` · đang đặt giá: ${n(held)}` : ""}`, buyTide: "Mua TIDE",
  toName: "Bạn đã thắng! Hãy đặt tên", namePh: "Tên danh dự (3–28 ký tự)", save: "Đặt tên",
  hall: "Sảnh Danh Xưng", hallEmpty: "Chưa có tên nào. Những tên đầu tiên đang được giành ngay lúc này.",
  namedBy: (who: string) => `đặt tên bởi ${who}`, waiting: (who: string) => `${who} đã thắng, tên sắp có`,
  clear: "Xóa", signIn: "Đăng nhập để đặt giá", honor: (name: string, who: string) => `“${name}” · tên danh dự do ${who} đặt`,
  toast: { bid: (v: number) => `Đã đặt giá: ${n(v)} TIDE. Chúc may mắn!`, named: (s: string) => `“${s}” đã có trên bản đồ.`, cleared: "Đã xóa tên." },
  errors: { session: "Vui lòng đăng nhập lại.", not_found: "Không tìm thấy.", closed: "Phiên này đã đóng.", low: "Giá của bạn thấp hơn mức tối thiểu.", limit: "Bạn đã dẫn đầu số phiên tối đa.", insufficient: "Không đủ TIDE khả dụng.", name: "Dùng 3–28 chữ cái, chữ số, dấu cách, - và ' (không liên kết hay tên thương hiệu).", named: "Nơi này đã có tên.", taken: "Tên này đã có trên bản đồ.", forbidden: "Chỉ Người sáng lập mới làm được.", action: "Không thực hiện được.", network: "Không kết nối được với thành phố. Vui lòng thử lại." },
};
const zh: NamingStrings = {
  n, span, title: "命名拍賣", short: "命名拍賣",
  intro: "把你的名字留在 AquaTerra World 的地圖上。每天都有幾條街道、島嶼和港口拍賣 24 小時。出價最高者贏得為該地命名榮譽名稱的權利，永遠展示給每位居民。地址永不改變：你的名字會出現在地址旁邊。",
  raised: (v: number) => `已為國庫籌得 ${n(v)} TIDE`,
  rules: (hours: number, step: number, snipe: number, lead: number) =>
    `每件拍品進行 ${hours} 小時。新出價必須比最高價高 ${step}%。最後 ${snipe} 分鐘內出價會延長 ${snipe} 分鐘。有人出價超過你時，你的 TIDE 會立即退回。你最多可同時領先 ${lead} 件拍品。得標金額歸國庫。`,
  kinds: { street: "街道", island: "島嶼", port: "港口" }, icons: en.icons,
  onSale: "正在拍賣", endsIn: (s: string) => `${s} 後結束`, ending: "即將結標…", reserve: (v: number) => `起標 ${n(v)} TIDE`,
  top: (v: number, who: string) => `${n(v)} TIDE · ${who}`, noBids: "尚無出價", bids: (k: number) => `${k} 次出價`,
  youLead: "你領先", bid: "出價", minBid: (v: number) => `最低 ${n(v)}`, showMap: "在地圖上顯示",
  free: (v: number, held: number) => `可用：${n(v)} TIDE${held ? ` · 出價中：${n(held)}` : ""}`, buyTide: "購買 TIDE",
  toName: "你得標了！為它命名", namePh: "榮譽名稱（3–28 個字）", save: "命名",
  hall: "命名殿堂", hallEmpty: "還沒有名稱。第一批正在被拍下。",
  namedBy: (who: string) => `由 ${who} 命名`, waiting: (who: string) => `${who} 得標，名稱即將公布`,
  clear: "清除", signIn: "登入後出價", honor: (name: string, who: string) => `「${name}」· ${who} 命名的榮譽名稱`,
  toast: { bid: (v: number) => `已出價：${n(v)} TIDE。祝好運！`, named: (s: string) => `「${s}」已出現在地圖上。`, cleared: "名稱已清除。" },
  errors: { session: "請重新登入。", not_found: "找不到。", closed: "這件拍品已結標。", low: "你的出價低於最低價。", limit: "你領先的拍品已達上限。", insufficient: "可用 TIDE 不足。", name: "請使用 3–28 個字母、數字、空格、- 和 '（不可含連結或品牌名稱）。", named: "它已經有名稱了。", taken: "這個名稱已在地圖上。", forbidden: "只有創始人可以這麼做。", action: "操作沒有成功。", network: "無法連線到城市，請再試一次。" },
};
const id: NamingStrings = {
  n, span, title: "Lelang Nama", short: "Lelang Nama",
  intro: "Tuliskan namamu di peta AquaTerra World. Setiap hari beberapa jalan, pulau, dan pelabuhan dilelang selama 24 jam. Tawaran tertinggi memenangkan hak memberi nama kehormatan pada tempat itu, ditampilkan ke setiap warga selamanya. Alamat tidak pernah berubah: namamu berdiri di sampingnya.",
  raised: (v: number) => `${n(v)} TIDE terkumpul untuk Kas Negara`,
  rules: (hours: number, step: number, snipe: number, lead: number) =>
    `Setiap lot berlangsung ${hours} jam. Tawaran baru harus melampaui tawaran teratas sebesar ${step}%. Tawaran di ${snipe} menit terakhir menambah ${snipe} menit. Saat seseorang menawar lebih tinggi, TIDE-mu langsung kembali. Kamu bisa memimpin hingga ${lead} lot sekaligus. Tawaran pemenang masuk ke Kas Negara.`,
  kinds: { street: "Jalan", island: "Pulau", port: "Pelabuhan" }, icons: en.icons,
  onSale: "Sedang dilelang", endsIn: (s: string) => `berakhir dalam ${s}`, ending: "segera ditutup…", reserve: (v: number) => `mulai dari ${n(v)} TIDE`,
  top: (v: number, who: string) => `${n(v)} TIDE · ${who}`, noBids: "Belum ada tawaran", bids: (k: number) => `${k} tawaran`,
  youLead: "Kamu memimpin", bid: "Tawar", minBid: (v: number) => `min ${n(v)}`, showMap: "Tampilkan di peta",
  free: (v: number, held: number) => `Tersedia: ${n(v)} TIDE${held ? ` · dalam tawaran: ${n(held)}` : ""}`, buyTide: "Beli TIDE",
  toName: "Kamu menang! Beri nama", namePh: "Nama kehormatan (3–28 huruf)", save: "Beri nama",
  hall: "Aula Nama", hallEmpty: "Belum ada nama. Yang pertama sedang dimenangkan sekarang.",
  namedBy: (who: string) => `dinamai oleh ${who}`, waiting: (who: string) => `dimenangkan ${who}, nama segera hadir`,
  clear: "Hapus", signIn: "Masuk untuk menawar", honor: (name: string, who: string) => `“${name}” · nama kehormatan dari ${who}`,
  toast: { bid: (v: number) => `Tawaran dipasang: ${n(v)} TIDE. Semoga beruntung!`, named: (s: string) => `“${s}” sudah ada di peta.`, cleared: "Nama dihapus." },
  errors: { session: "Silakan masuk lagi.", not_found: "Tidak ditemukan.", closed: "Lot ini sudah ditutup.", low: "Tawaranmu di bawah minimum.", limit: "Kamu sudah memimpin lot sebanyak yang diizinkan.", insufficient: "TIDE yang tersedia tidak cukup.", name: "Gunakan 3–28 huruf, angka, spasi, - dan ' (tanpa tautan atau nama merek).", named: "Tempat ini sudah punya nama.", taken: "Nama itu sudah ada di peta.", forbidden: "Hanya Pendiri yang bisa melakukannya.", action: "Tidak berhasil.", network: "Tidak ada koneksi ke kota. Silakan coba lagi." },
};

const fr: NamingStrings = {
  n,
  span,
  title: "Enchère des noms",
  short: "Enchère des noms",
  intro: "Mettez votre nom sur la carte d'AquaTerra World. Chaque jour, quelques rues, îles et ports sont mis aux enchères pendant 24 heures. La meilleure offre gagne le droit de donner au lieu son nom d'honneur, affiché à tous les résidents pour toujours. Les adresses ne changent jamais : votre nom figure à côté.",
  raised: (v) => `${n(v)} TIDE récoltés pour le Trésor public`,
  rules: (hours, step, snipe, lead) => `Chaque lot dure ${hours} heures. Une nouvelle offre doit dépasser la meilleure de ${step} %. Une offre dans les ${snipe} dernières minutes ajoute ${snipe} minutes. Si quelqu'un surenchérit, vos TIDE reviennent aussitôt. Vous pouvez mener jusqu'à ${lead} lots à la fois. L'offre gagnante va au Trésor public.`,
  kinds: { street: "Rue", island: "Île", port: "Port" },
  icons: { street: "🛣️", island: "🏝️", port: "⚓" },
  onSale: "En vente maintenant",
  endsIn: (s) => `se termine dans ${s}`,
  ending: "clôture…",
  reserve: (v) => `à partir de ${n(v)} TIDE`,
  top: (v, who) => `${n(v)} TIDE · ${who}`,
  noBids: "Pas encore d'offres",
  bids: (k) => `${k} offre${k === 1 ? "" : "s"}`,
  youLead: "Vous menez",
  bid: "Enchérir",
  minBid: (v) => `min ${n(v)}`,
  showMap: "Voir sur la carte",
  free: (v, held) => `Libres : ${n(v)} TIDE${held ? ` · en enchères : ${n(held)}` : ""}`,
  buyTide: "Acheter des TIDE",
  toName: "Vous avez gagné ! Donnez-lui un nom",
  namePh: "Nom d'honneur (3 à 28 lettres)",
  save: "Nommer",
  hall: "Galerie des noms",
  hallEmpty: "Pas encore de noms. Les premiers se gagnent en ce moment.",
  namedBy: (who) => `nommé par ${who}`,
  waiting: (who) => `gagné par ${who}, nom à venir`,
  clear: "Effacer",
  signIn: "Connectez-vous pour enchérir",
  honor: (name, who) => `« ${name} » · nom d'honneur donné par ${who}`,
  toast: {
    bid: (v) => `Offre placée : ${n(v)} TIDE. Bonne chance !`,
    named: (s) => `« ${s} » est sur la carte.`,
    cleared: "Nom effacé.",
  },
  errors: {
    session: "Veuillez vous reconnecter.",
    not_found: "Introuvable.",
    closed: "Ce lot est clos.",
    low: "Votre offre est inférieure au minimum.",
    limit: "Vous menez déjà autant de lots que permis.",
    insufficient: "Pas assez de TIDE libres.",
    name: "Utilisez 3 à 28 lettres, chiffres, espaces, - et ' (pas de liens ni de noms de marques).",
    named: "Il a déjà un nom.",
    taken: "Ce nom est déjà sur la carte.",
    forbidden: "Seul le Fondateur peut faire cela.",
    action: "Cela n'a pas marché.",
    network: "Pas de connexion à la ville. Veuillez réessayer.",
  },
};

const registry: Partial<Record<Language, NamingStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const namingStrings = (lang: Language): NamingStrings => registry[lang] ?? en;
