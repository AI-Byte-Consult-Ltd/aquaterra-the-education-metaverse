import type { Language } from "@/i18n/translations";
import type { StorageError } from "./api";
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
  tab: "Warehouse",
  intro: (free: number, fee: number, wh: number) =>
    `Your storehouse keeps ${n(free)} units for free. Above that the city charges rent: ${fee} TIDE a day for every 1,000 units over your space. Each warehouse adds ${n(wh)} units. Sell, ship or build with what you do not need.`,
  used: (u: number, s: number) => `${n(u)} / ${n(s)} units`,
  rent: (r: number) => (r > 0 ? `Rent now: ${n(r)} TIDE a day` : "No rent: everything fits"),
  over: (u: number) => `${n(u)} units over your space`,
  warehouses: (k: number, max: number) => `Warehouses: ${k} / ${max}`,
  build: (p: number) => `Build a warehouse · ${n(p)} TIDE`,
  paid: (t: number, g: number) => `Rent paid so far: ${n(t)} TIDE${g > 0 ? ` + goods worth ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "When free TIDE does not cover the rent, goods from your largest stock pay the rest (they go to the State storehouse).",
  goods: "In your storehouse",
  empty: "Your storehouse is empty.",
  signIn: "Sign in to see your storehouse",
  built: "Warehouse built: more space.",
  errors: {
    session: "Please sign in again.",
    limit: "You have the most warehouses allowed.",
    insufficient: "Not enough free TIDE.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<StorageError, string>,
};

export type StorageStrings = typeof en;
const vi: StorageStrings = {
  n, tab: "Nhà kho",
  intro: (free: number, fee: number, wh: number) =>
    `Kho của bạn chứa miễn phí ${n(free)} đơn vị. Vượt quá mức đó thành phố thu phí thuê: ${fee} TIDE mỗi ngày cho mỗi 1.000 đơn vị vượt chỗ. Mỗi nhà kho thêm ${n(wh)} đơn vị. Hãy bán, chở đi hoặc dùng để xây những gì bạn không cần.`,
  used: (u: number, s: number) => `${n(u)} / ${n(s)} đơn vị`,
  rent: (r: number) => (r > 0 ? `Phí thuê hiện tại: ${n(r)} TIDE mỗi ngày` : "Không mất phí: mọi thứ đều vừa"),
  over: (u: number) => `Vượt ${n(u)} đơn vị so với sức chứa`,
  warehouses: (k: number, max: number) => `Nhà kho: ${k} / ${max}`,
  build: (p: number) => `Xây nhà kho · ${n(p)} TIDE`,
  paid: (t: number, g: number) => `Đã trả phí thuê: ${n(t)} TIDE${g > 0 ? ` + hàng trị giá ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "Khi TIDE khả dụng không đủ trả phí, hàng từ loại bạn có nhiều nhất sẽ trả phần còn lại (chuyển vào kho Nhà nước).",
  goods: "Trong kho của bạn", empty: "Kho của bạn đang trống.", signIn: "Đăng nhập để xem kho", built: "Đã xây nhà kho: thêm chỗ chứa.",
  errors: { session: "Vui lòng đăng nhập lại.", limit: "Bạn đã có số nhà kho tối đa.", insufficient: "Không đủ TIDE khả dụng.", action: "Không thực hiện được.", network: "Không kết nối được với thành phố. Vui lòng thử lại." },
};
const zh: StorageStrings = {
  n, tab: "倉庫",
  intro: (free: number, fee: number, wh: number) =>
    `你的倉庫可免費存放 ${n(free)} 件。超出部分城市收取租金：每超出 1,000 件，每天 ${fee} TIDE。每座倉庫增加 ${n(wh)} 件容量。用不到的東西可以出售、運走或拿來建造。`,
  used: (u: number, s: number) => `${n(u)} / ${n(s)} 件`,
  rent: (r: number) => (r > 0 ? `目前租金：每天 ${n(r)} TIDE` : "無租金：全部放得下"),
  over: (u: number) => `超出容量 ${n(u)} 件`,
  warehouses: (k: number, max: number) => `倉庫：${k} / ${max}`,
  build: (p: number) => `建造倉庫 · ${n(p)} TIDE`,
  paid: (t: number, g: number) => `已付租金：${n(t)} TIDE${g > 0 ? ` + 價值 ${g.toFixed(1)} TIDE 的貨物` : ""}`,
  shortNote: "可用 TIDE 不足以支付租金時，由你存量最多的貨物支付其餘部分（轉入國家倉庫）。",
  goods: "你的倉庫裡", empty: "你的倉庫是空的。", signIn: "登入後查看倉庫", built: "倉庫已建好：空間更大了。",
  errors: { session: "請重新登入。", limit: "你的倉庫數量已達上限。", insufficient: "可用 TIDE 不足。", action: "操作沒有成功。", network: "無法連線到城市，請再試一次。" },
};
const id: StorageStrings = {
  n, tab: "Gudang",
  intro: (free: number, fee: number, wh: number) =>
    `Gudangmu menyimpan ${n(free)} unit secara gratis. Di atas itu kota memungut sewa: ${fee} TIDE per hari untuk setiap 1.000 unit di luar kapasitas. Setiap gudang tambahan memberi ${n(wh)} unit. Jual, kirim, atau pakai untuk membangun barang yang tidak kamu perlukan.`,
  used: (u: number, s: number) => `${n(u)} / ${n(s)} unit`,
  rent: (r: number) => (r > 0 ? `Sewa sekarang: ${n(r)} TIDE per hari` : "Tanpa sewa: semua muat"),
  over: (u: number) => `${n(u)} unit melebihi kapasitas`,
  warehouses: (k: number, max: number) => `Gudang: ${k} / ${max}`,
  build: (p: number) => `Bangun gudang · ${n(p)} TIDE`,
  paid: (t: number, g: number) => `Sewa yang sudah dibayar: ${n(t)} TIDE${g > 0 ? ` + barang senilai ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "Jika TIDE yang tersedia tidak cukup untuk sewa, barang dari stok terbesarmu membayar sisanya (masuk ke gudang Negara).",
  goods: "Di gudangmu", empty: "Gudangmu kosong.", signIn: "Masuk untuk melihat gudangmu", built: "Gudang dibangun: lebih banyak ruang.",
  errors: { session: "Silakan masuk lagi.", limit: "Jumlah gudangmu sudah maksimal.", insufficient: "TIDE yang tersedia tidak cukup.", action: "Tidak berhasil.", network: "Tidak ada koneksi ke kota. Silakan coba lagi." },
};

const fr: StorageStrings = {
  n,
  tab: "Entrepôt",
  intro: (free, fee, wh) => `Votre magasin garde ${n(free)} unités gratuitement. Au-delà, la ville facture un loyer : ${fee} TIDE par jour pour chaque tranche de 1 000 unités en trop. Chaque entrepôt ajoute ${n(wh)} unités. Vendez, expédiez ou construisez avec ce dont vous n'avez pas besoin.`,
  used: (u, s) => `${n(u)} / ${n(s)} unités`,
  rent: (r) => (r > 0 ? `Loyer actuel : ${n(r)} TIDE par jour` : "Pas de loyer : tout tient"),
  over: (u) => `${n(u)} unités au-delà de votre espace`,
  warehouses: (k, max) => `Entrepôts : ${k} / ${max}`,
  build: (p) => `Construire un entrepôt · ${n(p)} TIDE`,
  paid: (t, g) => `Loyer payé jusqu'ici : ${n(t)} TIDE${g > 0 ? ` + marchandises pour ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "Quand les TIDE libres ne couvrent pas le loyer, les marchandises de votre plus gros stock paient le reste (elles vont au magasin de l'État).",
  goods: "Dans votre magasin",
  empty: "Votre magasin est vide.",
  signIn: "Connectez-vous pour voir votre magasin",
  built: "Entrepôt construit : plus d'espace.",
  errors: {
    session: "Veuillez vous reconnecter.",
    limit: "Vous avez le nombre maximal d'entrepôts.",
    insufficient: "Pas assez de TIDE libres.",
    action: "Cela n'a pas marché.",
    network: "Pas de connexion à la ville. Veuillez réessayer.",
  },
};

const registry: Partial<Record<Language, StorageStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const storageStrings = (lang: Language): StorageStrings => registry[lang] ?? en;
