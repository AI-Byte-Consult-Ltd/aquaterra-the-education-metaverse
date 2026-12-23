import type { Language } from "@/i18n/translations";
import { bg } from "./strings.bg";
import { it } from "./strings.it";
import { es } from "./strings.es";
import { pt } from "./strings.pt";
import { ja } from "./strings.ja";
import { ko } from "./strings.ko";
import { de } from "./strings.de";
import { ar } from "./strings.ar";

const n = (v: number) => Math.round(v).toLocaleString("en");

const en = {
  title: "Founding Citizens",
  short: "Founding Citizens",
  kicker: "100 seats · never reissued",
  headline: "Become a Founding Citizen of AquaTerra World",
  intro:
    "AquaTerra World is a living simulation world built by a small independent team, with its own AI, NICS, growing inside it. Only 100 people will ever be its Founding Citizens. Your number is yours forever and is never sold again.",
  gets: (tide: number) => [
    "A numbered seat, #1 to #100, in the order payments arrive",
    "Your name on the memorial stele by the First Light Tower",
    "A permanent Founding Citizen badge on your profile",
    `${n(tide)} TIDE to start building, credited at once`,
  ],
  honest: "The stele and the badge are being made now and arrive in the game soon. Your seat and its number are kept from the moment your payment arrives.",
  left: (l: number, s: number) => `${l} of ${s} seats left`,
  soldOut: "All 100 seats are taken. Thank you, founders.",
  mine: (k: number) => `You are Founding Citizen #${k}. Thank you for building this world with us.`,
  payCard: (p: string) => `Pay ${p} by card`,
  payCrypto: (p: string, c: string) => `Pay ${p} ${c}`,
  signIn: "Sign in to take a seat",
  waitingCrypto: "Your crypto order is open in the wallet: send the exact amount there and your seat is yours.",
  toWallet: "Open the wallet",
  storeNote: "Seats are sold on the website: open aquaterra.aibyteconsult.com/founders in your browser.",
  seatsTitle: "The stele",
  free: "free",
  failed: "No connection to the city. Please try again.",
};

export type FoundersStrings = typeof en;
const vi: FoundersStrings = {
  title: "Công dân Sáng lập", short: "Công dân Sáng lập", kicker: "100 suất · không bao giờ phát hành lại",
  headline: "Trở thành Công dân Sáng lập của AquaTerra World",
  intro: "AquaTerra World là một thế giới mô phỏng sống động do một nhóm nhỏ độc lập xây dựng, với AI riêng là NICS đang lớn lên bên trong. Chỉ 100 người sẽ là Công dân Sáng lập. Số của bạn là của bạn mãi mãi và không bao giờ được bán lại.",
  gets: (tide: number) => [
    "Một suất có đánh số, từ #1 đến #100, theo thứ tự thanh toán",
    "Tên bạn trên bia tưởng niệm cạnh Tháp Ánh Sáng Đầu Tiên",
    "Huy hiệu Công dân Sáng lập vĩnh viễn trên hồ sơ",
    `${n(tide)} TIDE để bắt đầu xây dựng, được cộng ngay`,
  ],
  honest: "Bia tưởng niệm và huy hiệu đang được làm và sẽ sớm có trong game. Suất và số của bạn được giữ ngay khi thanh toán đến.",
  left: (l: number, s: number) => `Còn ${l} / ${s} suất`,
  soldOut: "Cả 100 suất đã có chủ. Cảm ơn các nhà sáng lập.",
  mine: (k: number) => `Bạn là Công dân Sáng lập #${k}. Cảm ơn bạn đã cùng chúng tôi xây dựng thế giới này.`,
  payCard: (p: string) => `Thanh toán ${p} bằng thẻ`, payCrypto: (p: string, c: string) => `Thanh toán ${p} ${c}`,
  signIn: "Đăng nhập để nhận suất",
  waitingCrypto: "Đơn crypto của bạn đang mở trong ví: gửi đúng số tiền tới đó và suất là của bạn.",
  toWallet: "Mở ví",
  storeNote: "Suất được bán trên trang web: mở aquaterra.aibyteconsult.com/founders trong trình duyệt.",
  seatsTitle: "Bia tưởng niệm", free: "trống", failed: "Không kết nối được với thành phố. Vui lòng thử lại.",
};
const zh: FoundersStrings = {
  title: "創始市民", short: "創始市民", kicker: "100 個席位 · 永不重發",
  headline: "成為 AquaTerra World 的創始市民",
  intro: "AquaTerra World 是一個由獨立小團隊打造的鮮活模擬世界，它自己的 AI「NICS」正在其中成長。永遠只有 100 人能成為創始市民。你的編號永遠屬於你，絕不再出售。",
  gets: (tide: number) => [
    "依付款到達順序取得 #1 到 #100 的編號席位",
    "你的名字刻在初光塔旁的紀念碑上",
    "個人資料上永久的創始市民徽章",
    `${n(tide)} TIDE 開始建設，立即入帳`,
  ],
  honest: "紀念碑和徽章正在製作中，很快會出現在遊戲裡。從你的付款到達起，席位和編號就為你保留。",
  left: (l: number, s: number) => `剩餘 ${l} / ${s} 個席位`,
  soldOut: "100 個席位已全部售出。謝謝各位創始人。",
  mine: (k: number) => `你是第 #${k} 號創始市民。謝謝你和我們一起建設這個世界。`,
  payCard: (p: string) => `以信用卡支付 ${p}`, payCrypto: (p: string, c: string) => `支付 ${p} ${c}`,
  signIn: "登入後取得席位",
  waitingCrypto: "你的加密貨幣訂單已在錢包中開啟：把確切金額匯到那裡，席位就是你的。",
  toWallet: "打開錢包",
  storeNote: "席位在網站上出售：請在瀏覽器中打開 aquaterra.aibyteconsult.com/founders。",
  seatsTitle: "紀念碑", free: "空位", failed: "無法連線到城市，請再試一次。",
};
const id: FoundersStrings = {
  title: "Warga Pendiri", short: "Warga Pendiri", kicker: "100 kursi · tidak pernah diterbitkan ulang",
  headline: "Jadilah Warga Pendiri AquaTerra World",
  intro: "AquaTerra World adalah dunia simulasi hidup yang dibangun tim kecil independen, dengan AI-nya sendiri, NICS, yang tumbuh di dalamnya. Hanya 100 orang yang akan menjadi Warga Pendiri. Nomormu milikmu selamanya dan tidak pernah dijual lagi.",
  gets: (tide: number) => [
    "Kursi bernomor, #1 sampai #100, sesuai urutan pembayaran masuk",
    "Namamu di prasasti peringatan dekat Menara Cahaya Pertama",
    "Lencana Warga Pendiri permanen di profilmu",
    `${n(tide)} TIDE untuk mulai membangun, langsung dikreditkan`,
  ],
  honest: "Prasasti dan lencana sedang dibuat dan segera hadir di game. Kursi dan nomormu disimpan sejak pembayaranmu masuk.",
  left: (l: number, s: number) => `Tersisa ${l} dari ${s} kursi`,
  soldOut: "Semua 100 kursi sudah terisi. Terima kasih, para pendiri.",
  mine: (k: number) => `Kamu Warga Pendiri #${k}. Terima kasih telah membangun dunia ini bersama kami.`,
  payCard: (p: string) => `Bayar ${p} dengan kartu`, payCrypto: (p: string, c: string) => `Bayar ${p} ${c}`,
  signIn: "Masuk untuk mengambil kursi",
  waitingCrypto: "Order kriptomu terbuka di dompet: kirim jumlah yang tepat ke sana dan kursimu milikmu.",
  toWallet: "Buka dompet",
  storeNote: "Kursi dijual di situs web: buka aquaterra.aibyteconsult.com/founders di browser.",
  seatsTitle: "Prasasti", free: "kosong", failed: "Tidak ada koneksi ke kota. Silakan coba lagi.",
};

const fr: FoundersStrings = {
  title: "Citoyens fondateurs",
  short: "Citoyens fondateurs",
  kicker: "100 places · jamais réémises",
  headline: "Devenez Citoyen fondateur d'AquaTerra World",
  intro: "AquaTerra World est un monde de simulation vivant construit par une petite équipe indépendante, avec sa propre IA, NICS, qui grandit à l'intérieur. Seules 100 personnes en seront les Citoyens fondateurs. Votre numéro vous appartient pour toujours et n'est jamais revendu.",
  gets: (tide) => [
    "Une place numérotée, de n° 1 à n° 100, dans l'ordre d'arrivée des paiements",
    "Votre nom sur la stèle commémorative près de la Tour de la Première Lumière",
    "Un badge permanent de Citoyen fondateur sur votre profil",
    `${n(tide)} TIDE pour commencer à construire, crédités immédiatement`,
  ],
  honest: "La stèle et le badge sont en cours de création et arriveront bientôt dans le jeu. Votre place et son numéro sont réservés dès l'arrivée de votre paiement.",
  left: (l, s) => `${l} places sur ${s} restantes`,
  soldOut: "Les 100 places sont prises. Merci, fondateurs.",
  mine: (k) => `Vous êtes le Citoyen fondateur n° ${k}. Merci de construire ce monde avec nous.`,
  payCard: (p) => `Payer ${p} par carte`,
  payCrypto: (p, c) => `Payer ${p} ${c}`,
  signIn: "Connectez-vous pour prendre une place",
  waitingCrypto: "Votre commande crypto est ouverte dans le portefeuille : envoyez-y le montant exact et la place est à vous.",
  toWallet: "Ouvrir le portefeuille",
  storeNote: "Les places sont vendues sur le site : ouvrez aquaterra.aibyteconsult.com/founders dans votre navigateur.",
  seatsTitle: "La stèle",
  free: "libre",
  failed: "Pas de connexion à la ville. Veuillez réessayer.",
};

const registry: Partial<Record<Language, FoundersStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko };
export const foundersStrings = (lang: Language): FoundersStrings => registry[lang] ?? en;
