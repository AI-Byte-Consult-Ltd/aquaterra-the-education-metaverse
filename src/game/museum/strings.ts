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

const en = {
  title: "Museum of Digital Art",
  short: "Museum",
  sign: "AQUATERRA · MUSEUM OF DIGITAL ART",
  intro:
    "A hall of light in the heart of First Light City. Walk among the NFT works of the AquaTerra collections, and find your own pieces on the walls.",
  enter: "Enter the museum",
  back: "Back to the city",
  loading: "Opening the halls…",
  loadingArt: (k: number, n: number) => `Hanging the works · ${k} / ${n}`,
  works: (n: number) => `${n} works on the walls`,
  yours: (n: number) => (n ? `${n} of them yours` : "Link a wallet in Heritage to show your own NFTs here"),
  yourPiece: "From your collection",
  help: {
    desktop: "WASD or arrows to walk · Shift to run · drag to look · wheel to zoom · click a work to see it",
    touch: "Left stick to walk · drag to look · tap a work to see it",
  },
  vr: "Enter VR",
  vrNone: "VR needs a headset browser (Meta Quest and similar)",
  quality: { high: "Glow on", low: "Glow off" },
  view: "View in the hall",
  close: "Close",
  noWebgl: "This device cannot show 3D scenes. Try a newer browser or another device.",
  card: {
    collection: "Collection",
    chain: "Chain",
    token: "Token",
  },
  you: "You",
};

export type MuseumStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const vi: MuseumStrings = {
  title: "Bảo tàng Nghệ thuật Số", short: "Bảo tàng", sign: "AQUATERRA · BẢO TÀNG NGHỆ THUẬT SỐ",
  intro: "Một sảnh ánh sáng giữa lòng Thành phố Ánh Sáng Đầu Tiên. Dạo bước giữa các tác phẩm NFT của bộ sưu tập AquaTerra và tìm những tác phẩm của chính bạn trên tường.",
  enter: "Vào bảo tàng", back: "Quay về thành phố", loading: "Đang mở các sảnh…",
  loadingArt: (k: number, n: number) => `Đang treo tác phẩm · ${k} / ${n}`,
  works: (n: number) => `${n} tác phẩm trên tường`,
  yours: (n: number) => (n ? `${n} trong số đó là của bạn` : "Liên kết ví trong mục Di sản để trưng bày NFT của bạn ở đây"),
  yourPiece: "Từ bộ sưu tập của bạn",
  help: {
    desktop: "WASD hoặc phím mũi tên để đi · Shift để chạy · kéo để nhìn · lăn chuột để phóng to · bấm vào tác phẩm để xem",
    touch: "Cần trái để đi · kéo để nhìn · chạm vào tác phẩm để xem",
  },
  vr: "Vào VR", vrNone: "VR cần trình duyệt của kính (Meta Quest và tương tự)",
  quality: { high: "Bật hiệu ứng sáng", low: "Tắt hiệu ứng sáng" },
  view: "Xem trong sảnh", close: "Đóng",
  noWebgl: "Thiết bị này không hiển thị được cảnh 3D. Hãy thử trình duyệt mới hơn hoặc thiết bị khác.",
  card: { collection: "Bộ sưu tập", chain: "Chuỗi", token: "Token" },
  you: "Bạn",
};
const zh: MuseumStrings = {
  title: "數位藝術博物館", short: "博物館", sign: "AQUATERRA · 數位藝術博物館",
  intro: "初光城中心的一座光之殿堂。漫步在 AquaTerra 收藏的 NFT 作品之間，並在牆上找到你自己的作品。",
  enter: "進入博物館", back: "返回城市", loading: "正在開啟展廳…",
  loadingArt: (k: number, n: number) => `正在掛上作品 · ${k} / ${n}`,
  works: (n: number) => `牆上有 ${n} 件作品`,
  yours: (n: number) => (n ? `其中 ${n} 件是你的` : "在傳承中連結錢包，就能在這裡展示你的 NFT"),
  yourPiece: "來自你的收藏",
  help: {
    desktop: "WASD 或方向鍵行走 · Shift 奔跑 · 拖曳環顧 · 滾輪縮放 · 點擊作品查看",
    touch: "左搖桿行走 · 拖曳環顧 · 點一下作品查看",
  },
  vr: "進入 VR", vrNone: "VR 需要頭戴裝置的瀏覽器（Meta Quest 等）",
  quality: { high: "光暈開", low: "光暈關" },
  view: "在展廳中查看", close: "關閉",
  noWebgl: "這台裝置無法顯示 3D 場景。請試試較新的瀏覽器或其他裝置。",
  card: { collection: "收藏", chain: "鏈", token: "代幣" },
  you: "你",
};
const id: MuseumStrings = {
  title: "Museum Seni Digital", short: "Museum", sign: "AQUATERRA · MUSEUM SENI DIGITAL",
  intro: "Aula cahaya di jantung Kota Cahaya Pertama. Berjalanlah di antara karya NFT koleksi AquaTerra, dan temukan karyamu sendiri di dinding.",
  enter: "Masuk museum", back: "Kembali ke kota", loading: "Membuka aula…",
  loadingArt: (k: number, n: number) => `Memasang karya · ${k} / ${n}`,
  works: (n: number) => `${n} karya di dinding`,
  yours: (n: number) => (n ? `${n} di antaranya milikmu` : "Hubungkan dompet di Warisan untuk memajang NFT-mu di sini"),
  yourPiece: "Dari koleksimu",
  help: {
    desktop: "WASD atau panah untuk berjalan · Shift untuk berlari · seret untuk melihat · roda untuk zoom · klik karya untuk melihatnya",
    touch: "Stik kiri untuk berjalan · seret untuk melihat · ketuk karya untuk melihatnya",
  },
  vr: "Masuk VR", vrNone: "VR butuh browser headset (Meta Quest dan sejenisnya)",
  quality: { high: "Cahaya aktif", low: "Cahaya mati" },
  view: "Lihat di aula", close: "Tutup",
  noWebgl: "Perangkat ini tidak bisa menampilkan adegan 3D. Coba browser yang lebih baru atau perangkat lain.",
  card: { collection: "Koleksi", chain: "Jaringan", token: "Token" },
  you: "Kamu",
};

const fr: MuseumStrings = {
  title: "Musée d'Art Numérique",
  short: "Musée",
  sign: "AQUATERRA · MUSÉE D'ART NUMÉRIQUE",
  intro: "Une salle de lumière au cœur de First Light City. Promenez-vous parmi les œuvres NFT des collections AquaTerra et retrouvez vos propres pièces aux murs.",
  enter: "Entrer dans le musée",
  back: "Retour à la ville",
  loading: "Ouverture des salles…",
  loadingArt: (k, n) => `Accrochage des œuvres · ${k} / ${n}`,
  works: (n) => `${n} œuvres aux murs`,
  yours: (n) => (n ? `dont ${n} à vous` : "Liez un portefeuille dans Heritage pour exposer vos propres NFT ici"),
  yourPiece: "De votre collection",
  help: {
    desktop: "WASD ou flèches pour marcher · Maj pour courir · glisser pour regarder · molette pour zoomer · cliquez sur une œuvre pour la voir",
    touch: "Stick gauche pour marcher · glisser pour regarder · touchez une œuvre pour la voir",
  },
  vr: "Entrer en VR",
  vrNone: "La VR nécessite le navigateur d'un casque (Meta Quest et similaires)",
  quality: { high: "Lueur activée", low: "Lueur désactivée" },
  view: "Voir dans la salle",
  close: "Fermer",
  noWebgl: "Cet appareil ne peut pas afficher de scènes 3D. Essayez un navigateur plus récent ou un autre appareil.",
  card: { collection: "Collection", chain: "Chaîne", token: "Jeton" },
  you: "Vous",
};

const registry: Partial<Record<Language, MuseumStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const museumStrings = (lang: Language): MuseumStrings => registry[lang] ?? en;
