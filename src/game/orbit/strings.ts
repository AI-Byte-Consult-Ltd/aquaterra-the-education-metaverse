import type { Language } from "@/i18n/translations";
import type { OrbitError } from "./api";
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
const RARITY = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

const en = {
  tide,
  n,
  title: "Orbit",
  short: "Orbit",
  backToWorld: "Back to the world",
  intro:
    "Above AquaTerra turns the Solar System. Its planets, moons and asteroids hold 10,000 mining claims: the Milky Way Marvels. Bring your claim home through the Heritage Port and mine its resource every day. The AquaTerra Reserve buys what you mine for Tide.",
  stats: (total: number, owned: number, miners: number) => `${n(total)} claims · ${n(owned)} brought home · ${n(miners)} ${miners === 1 ? "miner" : "miners"}`,
  notLoaded: "The sky charts are still being drawn from the NFT records. Come back in a few minutes.",
  tapHint: "Tap a planet to see its moons and claims.",
  sun: "Sun",
  belt: "Asteroid Belt",
  outer: "Outer Solar System",
  bodies: (k: number) => `${n(k)} ${k === 1 ? "body" : "bodies"}`,
  claims: (k: number) => `${n(k)} ${k === 1 ? "claim" : "claims"}`,
  home: (k: number) => `${n(k)} home`,
  rarity: (r: number) => RARITY[r] ?? "",
  free: "Still on chain",
  yours: "Yours",
  resources: "Resources",
  perUnit: (p: number) => `${p} TIDE a unit`,
  bring: "Bring a claim home",
  bringNote: "Own a Milky Way Marvels NFT? Link your wallet in the Heritage Port and swap it: it becomes the same claim here.",
  mine: "My claims",
  mineAll: "Mine all claims",
  minedToday: "Mined today",
  perDay: (u: number, res: string) => `${n(u)} ${res} a day`,
  noClaims: "You have no claims yet.",
  hold: "My hold",
  holdEmpty: "The hold is empty. Mine your claims to fill it.",
  sell: "Sell",
  worth: (v: number) => `worth ${tide(v)}`,
  mined: (k: number) => `Mined ${n(k)} ${k === 1 ? "claim" : "claims"}. Resources are in your hold.`,
  sold: (units: number, res: string, t: number, tax: number) => `Sold ${n(units)} ${res} for ${tide(t)}. ${tax}% income tax goes to the State Treasury.`,
  resets: (iso: string) => `Next mining in ${hoursTo(iso)}`,
  history: "Recent activity",
  logMine: (u: number, res: string) => `Mined ${n(u)} ${res}`,
  logSell: (u: number, res: string, t: number) => `Sold ${n(u)} ${res} for ${tide(t)}`,
  signIn: "Sign in to see and mine your claims.",
  soon: "Coming next: expeditions from the Skyport.",
  close: "Close",
  errors: {
    session: "Please sign in again.",
    not_found: "This body is not on the charts.",
    mined_today: "All your claims are mined today. Come back tomorrow.",
    no_claims: "You have no claims yet. Bring one home through the Heritage Port.",
    nothing: "Nothing of this resource in your hold.",
    units: "You do not have that many units.",
    too_little: "Too little to sell: it would not make one whole TIDE.",
    action: "Something went wrong.",
    network: "Connection problem. Check your internet and try again.",
  } satisfies Record<OrbitError, string>,
};

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

export type OrbitStrings = typeof en;

/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const hrsTo = (iso: string, hu: string, mu: string) => {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} ${hu} ${m} ${mu}` : `${m} ${mu}`;
};
const vi: OrbitStrings = {
  tide, n, title: "Quỹ đạo", short: "Quỹ đạo", backToWorld: "Quay về thế giới",
  intro: "Phía trên AquaTerra là Hệ Mặt Trời. Các hành tinh, mặt trăng và tiểu hành tinh của nó chứa 10.000 mỏ khai thác: Milky Way Marvels. Mang mỏ của bạn về qua Cảng Di Sản và khai thác tài nguyên mỗi ngày. Quỹ Dự trữ AquaTerra mua những gì bạn khai thác bằng Tide.",
  stats: (total: number, owned: number, miners: number) => `${n(total)} mỏ · ${n(owned)} đã mang về · ${n(miners)} thợ mỏ`,
  notLoaded: "Bản đồ bầu trời vẫn đang được vẽ từ dữ liệu NFT. Quay lại sau vài phút.",
  tapHint: "Chạm vào một hành tinh để xem các mặt trăng và mỏ.", sun: "Mặt Trời", belt: "Vành đai Tiểu hành tinh", outer: "Ngoại Hệ Mặt Trời",
  bodies: (k: number) => `${n(k)} thiên thể`, claims: (k: number) => `${n(k)} mỏ`, home: (k: number) => `${n(k)} đã về`,
  rarity: (r: number) => ["", "Thường", "Ít gặp", "Hiếm", "Sử thi", "Huyền thoại", "Thần thoại"][r] ?? "",
  free: "Vẫn trên chuỗi", yours: "Của bạn", resources: "Tài nguyên", perUnit: (p: number) => `${p} TIDE mỗi đơn vị`,
  bring: "Mang một mỏ về", bringNote: "Bạn có NFT Milky Way Marvels? Liên kết ví ở Cảng Di Sản và đổi nó: nó trở thành chính mỏ đó ở đây.",
  mine: "Mỏ của tôi", mineAll: "Khai thác tất cả", minedToday: "Đã khai thác hôm nay", perDay: (u: number, res: string) => `${n(u)} ${res} mỗi ngày`,
  noClaims: "Bạn chưa có mỏ nào.", hold: "Khoang hàng của tôi", holdEmpty: "Khoang hàng trống. Khai thác mỏ để lấp đầy.",
  sell: "Bán", worth: (v: number) => `trị giá ${tide(v)}`,
  mined: (k: number) => `Đã khai thác ${n(k)} mỏ. Tài nguyên ở trong khoang hàng.`,
  sold: (units: number, res: string, t: number, tax: number) => `Đã bán ${n(units)} ${res} được ${tide(t)}. ${tax}% thuế thu nhập vào Ngân khố Nhà nước.`,
  resets: (iso: string) => `Lượt khai thác tiếp theo sau ${hrsTo(iso, "giờ", "phút")}`, history: "Hoạt động gần đây",
  logMine: (u: number, res: string) => `Đã khai thác ${n(u)} ${res}`, logSell: (u: number, res: string, t: number) => `Đã bán ${n(u)} ${res} được ${tide(t)}`,
  signIn: "Đăng nhập để xem và khai thác mỏ của bạn.", soon: "Sắp tới: các chuyến thám hiểm từ Cảng Vũ trụ.", close: "Đóng",
  errors: { session: "Vui lòng đăng nhập lại.", not_found: "Thiên thể này không có trên bản đồ.", mined_today: "Hôm nay mọi mỏ đã được khai thác. Ngày mai quay lại nhé.", no_claims: "Bạn chưa có mỏ. Mang một mỏ về qua Cảng Di Sản.", nothing: "Khoang hàng không có tài nguyên này.", units: "Bạn không có nhiều đơn vị như vậy.", too_little: "Quá ít để bán: chưa đủ một TIDE.", action: "Đã có lỗi.", network: "Lỗi kết nối. Kiểm tra internet và thử lại." },
};
const zh: OrbitStrings = {
  tide, n, title: "軌道", short: "軌道", backToWorld: "返回世界",
  intro: "AquaTerra 上空運轉著太陽系。它的行星、衛星和小行星擁有 10,000 個採礦權：Milky Way Marvels。透過傳承港把你的採礦權帶回家，每天開採它的資源。AquaTerra 儲備會用 Tide 收購你開採的資源。",
  stats: (total: number, owned: number, miners: number) => `${n(total)} 個採礦權 · ${n(owned)} 個已帶回 · ${n(miners)} 位礦工`,
  notLoaded: "星圖仍在根據 NFT 紀錄繪製中。請幾分鐘後再來。",
  tapHint: "點一下行星，查看它的衛星和採礦權。", sun: "太陽", belt: "小行星帶", outer: "外太陽系",
  bodies: (k: number) => `${n(k)} 個天體`, claims: (k: number) => `${n(k)} 個採礦權`, home: (k: number) => `${n(k)} 個已帶回`,
  rarity: (r: number) => ["", "普通", "少見", "稀有", "史詩", "傳說", "神話"][r] ?? "",
  free: "仍在鏈上", yours: "你的", resources: "資源", perUnit: (p: number) => `每單位 ${p} TIDE`,
  bring: "帶回一個採礦權", bringNote: "擁有 Milky Way Marvels NFT？在傳承港連結錢包並交換：它會在這裡成為同一個採礦權。",
  mine: "我的採礦權", mineAll: "全部開採", minedToday: "今天已開採", perDay: (u: number, res: string) => `每天 ${n(u)} ${res}`,
  noClaims: "你還沒有採礦權。", hold: "我的貨艙", holdEmpty: "貨艙是空的。開採你的採礦權來裝滿它。",
  sell: "出售", worth: (v: number) => `價值 ${tide(v)}`,
  mined: (k: number) => `已開採 ${n(k)} 個採礦權。資源在你的貨艙裡。`,
  sold: (units: number, res: string, t: number, tax: number) => `已賣出 ${n(units)} ${res}，得到 ${tide(t)}。${tax}% 所得稅歸國庫。`,
  resets: (iso: string) => `${hrsTo(iso, "小時", "分鐘")} 後可再開採`, history: "最近動態",
  logMine: (u: number, res: string) => `開採 ${n(u)} ${res}`, logSell: (u: number, res: string, t: number) => `以 ${tide(t)} 賣出 ${n(u)} ${res}`,
  signIn: "登入後查看並開採你的採礦權。", soon: "即將推出：從太空港出發的探險。", close: "關閉",
  errors: { session: "請重新登入。", not_found: "星圖上沒有這個天體。", mined_today: "今天所有採礦權都開採過了。明天再來。", no_claims: "你還沒有採礦權。透過傳承港帶回一個。", nothing: "你的貨艙裡沒有這種資源。", units: "你沒有那麼多單位。", too_little: "太少了無法出售：不足一個 TIDE。", action: "出了點問題。", network: "連線有問題。請檢查網路後再試。" },
};
const id: OrbitStrings = {
  tide, n, title: "Orbit", short: "Orbit", backToWorld: "Kembali ke dunia",
  intro: "Di atas AquaTerra berputar Tata Surya. Planet, bulan, dan asteroidnya menyimpan 10.000 klaim tambang: Milky Way Marvels. Bawa klaimmu pulang lewat Pelabuhan Warisan dan tambang sumber dayanya setiap hari. Cadangan AquaTerra membeli hasil tambangmu dengan Tide.",
  stats: (total: number, owned: number, miners: number) => `${n(total)} klaim · ${n(owned)} dibawa pulang · ${n(miners)} penambang`,
  notLoaded: "Peta langit masih digambar dari catatan NFT. Kembali dalam beberapa menit.",
  tapHint: "Ketuk planet untuk melihat bulan dan klaimnya.", sun: "Matahari", belt: "Sabuk Asteroid", outer: "Tata Surya Luar",
  bodies: (k: number) => `${n(k)} benda langit`, claims: (k: number) => `${n(k)} klaim`, home: (k: number) => `${n(k)} di rumah`,
  rarity: (r: number) => ["", "Biasa", "Tidak biasa", "Langka", "Epik", "Legendaris", "Mitos"][r] ?? "",
  free: "Masih di blockchain", yours: "Milikmu", resources: "Sumber daya", perUnit: (p: number) => `${p} TIDE per unit`,
  bring: "Bawa klaim pulang", bringNote: "Punya NFT Milky Way Marvels? Hubungkan dompet di Pelabuhan Warisan dan tukarkan: NFT itu menjadi klaim yang sama di sini.",
  mine: "Klaimku", mineAll: "Tambang semua", minedToday: "Sudah ditambang hari ini", perDay: (u: number, res: string) => `${n(u)} ${res} per hari`,
  noClaims: "Kamu belum punya klaim.", hold: "Palkaku", holdEmpty: "Palka kosong. Tambang klaimmu untuk mengisinya.",
  sell: "Jual", worth: (v: number) => `senilai ${tide(v)}`,
  mined: (k: number) => `Menambang ${n(k)} klaim. Sumber daya ada di palkamu.`,
  sold: (units: number, res: string, t: number, tax: number) => `Menjual ${n(units)} ${res} seharga ${tide(t)}. Pajak penghasilan ${tax}% masuk ke Kas Negara.`,
  resets: (iso: string) => `Penambangan berikutnya dalam ${hrsTo(iso, "jam", "menit")}`, history: "Aktivitas terbaru",
  logMine: (u: number, res: string) => `Menambang ${n(u)} ${res}`, logSell: (u: number, res: string, t: number) => `Menjual ${n(u)} ${res} seharga ${tide(t)}`,
  signIn: "Masuk untuk melihat dan menambang klaimmu.", soon: "Segera hadir: ekspedisi dari Bandar Antariksa.", close: "Tutup",
  errors: { session: "Silakan masuk lagi.", not_found: "Benda langit ini tidak ada di peta.", mined_today: "Semua klaimmu sudah ditambang hari ini. Kembali besok.", no_claims: "Kamu belum punya klaim. Bawa satu pulang lewat Pelabuhan Warisan.", nothing: "Tidak ada sumber daya ini di palkamu.", units: "Kamu tidak punya unit sebanyak itu.", too_little: "Terlalu sedikit untuk dijual: belum senilai satu TIDE.", action: "Terjadi kesalahan.", network: "Masalah koneksi. Periksa internet dan coba lagi." },
};

const fr: OrbitStrings = {
  tide,
  n,
  title: "Orbite",
  short: "Orbite",
  backToWorld: "Retour au monde",
  intro: "Au-dessus d'AquaTerra tourne le Système solaire. Ses planètes, lunes et astéroïdes renferment 10 000 concessions minières : les Milky Way Marvels. Ramenez votre concession par le Heritage Port et exploitez sa ressource chaque jour. La Réserve d'AquaTerra rachète ce que vous extrayez contre des Tide.",
  stats: (total, owned, miners) => `${n(total)} concessions · ${n(owned)} ramenées · ${n(miners)} ${miners === 1 ? "mineur" : "mineurs"}`,
  notLoaded: "Les cartes du ciel sont encore en train d'être tracées à partir des registres NFT. Revenez dans quelques minutes.",
  tapHint: "Touchez une planète pour voir ses lunes et ses concessions.",
  sun: "Soleil",
  belt: "Ceinture d'astéroïdes",
  outer: "Système solaire externe",
  bodies: (k) => `${n(k)} corps`,
  claims: (k) => `${n(k)} ${k === 1 ? "concession" : "concessions"}`,
  home: (k) => `${n(k)} ramenées`,
  rarity: (r) => ["", "Commun", "Peu commun", "Rare", "Épique", "Légendaire", "Mythique"][r] ?? "",
  free: "Encore sur la blockchain",
  yours: "À vous",
  resources: "Ressources",
  perUnit: (p) => `${p} TIDE l'unité`,
  bring: "Ramener une concession",
  bringNote: "Vous possédez un NFT Milky Way Marvels ? Liez votre portefeuille dans le Heritage Port et échangez-le : il devient la même concession ici.",
  mine: "Mes concessions",
  mineAll: "Exploiter toutes les concessions",
  minedToday: "Exploité aujourd'hui",
  perDay: (u, res) => `${n(u)} ${res} par jour`,
  noClaims: "Vous n'avez pas encore de concession.",
  hold: "Ma soute",
  holdEmpty: "La soute est vide. Exploitez vos concessions pour la remplir.",
  sell: "Vendre",
  worth: (v) => `vaut ${tide(v)}`,
  mined: (k) => `${n(k)} ${k === 1 ? "concession exploitée" : "concessions exploitées"}. Les ressources sont dans votre soute.`,
  sold: (units, res, t, tax) => `${n(units)} ${res} vendus pour ${tide(t)}. ${tax} % d'impôt sur le revenu vont au Trésor public.`,
  resets: (iso) => `Prochaine extraction dans ${hoursTo(iso)}`,
  history: "Activité récente",
  logMine: (u, res) => `${n(u)} ${res} extraits`,
  logSell: (u, res, t) => `${n(u)} ${res} vendus pour ${tide(t)}`,
  signIn: "Connectez-vous pour voir et exploiter vos concessions.",
  soon: "Bientôt : des expéditions depuis le Skyport.",
  close: "Fermer",
  errors: {
    session: "Veuillez vous reconnecter.",
    not_found: "Ce corps n'est pas sur les cartes.",
    mined_today: "Toutes vos concessions sont exploitées aujourd'hui. Revenez demain.",
    no_claims: "Vous n'avez pas encore de concession. Ramenez-en une par le Heritage Port.",
    nothing: "Rien de cette ressource dans votre soute.",
    units: "Vous n'avez pas autant d'unités.",
    too_little: "Trop peu pour vendre : cela ne ferait pas un TIDE entier.",
    action: "Une erreur s'est produite.",
    network: "Problème de connexion. Vérifiez votre internet et réessayez.",
  },
};

const registry: Partial<Record<Language, OrbitStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };

export const orbitStrings = (lang: Language): OrbitStrings => registry[lang] ?? en;
