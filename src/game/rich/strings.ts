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

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

const en = {
  tide,
  title: "Richest residents",
  intro:
    "Every resident of AquaTerra World, ranked by net worth in Tide. Live from the city ledger: nothing here is estimated.",
  formula: "Net worth = TIDE on the wallet + land at the price paid + money put into buildings + transport bought (stations, harbours, airports, roads) + bank deposit − open bank debt.",
  rank: "#",
  resident: "Resident",
  worth: "Net worth",
  tide_: "TIDE",
  land: "Land",
  buildings: "Buildings",
  bank: "Bank",
  unnamed: "Unnamed resident",
  founder: "Founder",
  plots: (k: number) => `${n(k)} ${k === 1 ? "plot" : "plots"}`,
  houses: (k: number) => `${n(k)} built`,
  debt: (v: number) => `debt ${tide(v)}`,
  transport: (v: number, n: number) => `transport ${tide(v)} · ${n} ${n === 1 ? "line" : "lines"}`,
  deposit: (v: number) => `deposit ${tide(v)}`,
  total: (k: number) => `${n(k)} ${k === 1 ? "resident" : "residents"} with property`,
  updated: (at: string) => `Updated ${new Date(at).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "Nobody owns anything yet. Be the first.",
  error: "The ledger is not answering right now. Try again in a minute.",
  retry: "Try again",
  join: "Become a resident",
  join2: "Sign up with your email, get 1,000 TIDE and buy your first plot.",
  world: "Open the world",
  back: "Back to the world",
};

export type RichStrings = typeof en;

/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const vi: RichStrings = {
  tide, title: "Cư dân giàu nhất",
  intro: "Mọi cư dân của AquaTerra World, xếp hạng theo tài sản ròng tính bằng Tide. Lấy trực tiếp từ sổ cái thành phố: không có gì ở đây là ước tính.",
  formula: "Tài sản ròng = TIDE trong ví + đất theo giá đã trả + tiền đã đầu tư vào công trình + giao thông đã mua (ga, cảng, sân bay, đường) + tiền gửi ngân hàng − nợ ngân hàng chưa trả.",
  rank: "#", resident: "Cư dân", worth: "Tài sản ròng", tide_: "TIDE", land: "Đất", buildings: "Công trình", bank: "Ngân hàng",
  unnamed: "Cư dân chưa đặt tên", founder: "Người sáng lập",
  plots: (k: number) => `${n(k)} lô`, houses: (k: number) => `${n(k)} công trình`, debt: (v: number) => `nợ ${tide(v)}`,
  transport: (v: number, k: number) => `giao thông ${tide(v)} · ${k} tuyến`, deposit: (v: number) => `tiền gửi ${tide(v)}`,
  total: (k: number) => `${n(k)} cư dân có tài sản`,
  updated: (at: string) => `Cập nhật ${new Date(at).toLocaleString("vi", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "Chưa ai sở hữu gì. Hãy là người đầu tiên.", error: "Sổ cái hiện không phản hồi. Thử lại sau một phút.", retry: "Thử lại",
  join: "Trở thành cư dân", join2: "Đăng ký bằng email, nhận 1.000 TIDE và mua lô đất đầu tiên.", world: "Mở thế giới", back: "Quay về thế giới",
};
const zh: RichStrings = {
  tide, title: "最富有的居民",
  intro: "AquaTerra World 的每位居民，按 Tide 計的淨資產排名。即時取自城市帳本：這裡沒有任何估算。",
  formula: "淨資產 = 錢包中的 TIDE + 按購入價計的土地 + 投入建物的資金 + 購買的交通設施（車站、港口、機場、道路）+ 銀行存款 − 未償銀行債務。",
  rank: "#", resident: "居民", worth: "淨資產", tide_: "TIDE", land: "土地", buildings: "建物", bank: "銀行",
  unnamed: "未命名居民", founder: "創始人",
  plots: (k: number) => `${n(k)} 塊地`, houses: (k: number) => `已建 ${n(k)} 棟`, debt: (v: number) => `債務 ${tide(v)}`,
  transport: (v: number, k: number) => `交通 ${tide(v)} · ${k} 條路線`, deposit: (v: number) => `存款 ${tide(v)}`,
  total: (k: number) => `${n(k)} 位有資產的居民`,
  updated: (at: string) => `更新於 ${new Date(at).toLocaleString("zh-TW", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "還沒有人擁有任何東西。成為第一個吧。", error: "帳本目前沒有回應。請一分鐘後再試。", retry: "再試一次",
  join: "成為居民", join2: "用電子郵件註冊，獲得 1,000 TIDE 並買下你的第一塊地。", world: "打開世界", back: "返回世界",
};
const id: RichStrings = {
  tide, title: "Warga terkaya",
  intro: "Setiap warga AquaTerra World, diurutkan berdasarkan kekayaan bersih dalam Tide. Langsung dari buku besar kota: tidak ada yang diperkirakan.",
  formula: "Kekayaan bersih = TIDE di dompet + tanah sesuai harga beli + uang yang ditanam di bangunan + transportasi yang dibeli (stasiun, pelabuhan, bandara, jalan) + deposito bank − utang bank yang belum lunas.",
  rank: "#", resident: "Warga", worth: "Kekayaan bersih", tide_: "TIDE", land: "Tanah", buildings: "Bangunan", bank: "Bank",
  unnamed: "Warga tanpa nama", founder: "Pendiri",
  plots: (k: number) => `${n(k)} petak`, houses: (k: number) => `${n(k)} dibangun`, debt: (v: number) => `utang ${tide(v)}`,
  transport: (v: number, k: number) => `transportasi ${tide(v)} · ${k} jalur`, deposit: (v: number) => `deposito ${tide(v)}`,
  total: (k: number) => `${n(k)} warga punya properti`,
  updated: (at: string) => `Diperbarui ${new Date(at).toLocaleString("id", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "Belum ada yang memiliki apa pun. Jadilah yang pertama.", error: "Buku besar tidak menjawab saat ini. Coba lagi dalam semenit.", retry: "Coba lagi",
  join: "Jadi warga", join2: "Daftar dengan email, dapatkan 1.000 TIDE, dan beli petak pertamamu.", world: "Buka dunia", back: "Kembali ke dunia",
};

const fr: RichStrings = {
  tide,
  title: "Résidents les plus riches",
  intro: "Tous les résidents d'AquaTerra World, classés par patrimoine net en Tide. En direct du registre de la ville : rien n'est estimé.",
  formula: "Patrimoine net = TIDE du portefeuille + terrains au prix payé + argent investi dans les bâtiments + transports achetés (gares, ports, aéroports, routes) + dépôt bancaire − dette bancaire en cours.",
  rank: "#",
  resident: "Résident",
  worth: "Patrimoine net",
  tide_: "TIDE",
  land: "Terrains",
  buildings: "Bâtiments",
  bank: "Banque",
  unnamed: "Résident sans nom",
  founder: "Fondateur",
  plots: (k) => `${n(k)} ${k === 1 ? "parcelle" : "parcelles"}`,
  houses: (k) => `${n(k)} construites`,
  debt: (v) => `dette ${tide(v)}`,
  transport: (v, n) => `transports ${tide(v)} · ${n} ${n === 1 ? "ligne" : "lignes"}`,
  deposit: (v) => `dépôt ${tide(v)}`,
  total: (k) => `${n(k)} ${k === 1 ? "résident" : "résidents"} avec des biens`,
  updated: (at) => `Mis à jour le ${new Date(at).toLocaleString("fr", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "Personne ne possède encore rien. Soyez le premier.",
  error: "Le registre ne répond pas pour le moment. Réessayez dans une minute.",
  retry: "Réessayer",
  join: "Devenir résident",
  join2: "Inscrivez-vous avec votre e-mail, recevez 1 000 TIDE et achetez votre première parcelle.",
  world: "Ouvrir le monde",
  back: "Retour au monde",
};

const registry: Partial<Record<Language, RichStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };

export const richStrings = (lang: Language): RichStrings => registry[lang] ?? en;
