import type { Language } from "@/i18n/translations";
import type { SocialError } from "./api";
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
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "now" : s < 3600 ? `${Math.floor(s / 60)}m` : s < 86400 ? `${Math.floor(s / 3600)}h` : `${Math.floor(s / 86400)}d`;
};

const en = {
  n,
  ago,
  title: "City Square",
  short: "City Square",
  intro:
    "Meet your neighbours. Talk in the city chat or your district's room, visit plots and sign their guestbooks, and like the places you love.",
  tabs: { chat: "Chat", visit: "Visit & sign", mine: "My guestbook" } as Record<string, string>,
  city: "Whole city",
  district: (d: string) => d,
  placeholder: "Say something nice…",
  send: "Send",
  noMessages: "No messages yet. Start the conversation.",
  report: "Report",
  reported: "Reported",
  remove: "Delete",
  chatRules: (max: number) => `Plain text, up to ${max} characters, no links. Three reports hide a message.`,
  visitIntro: (tide: number, per: number) =>
    `Visit plots in your district and sign their guestbooks: the owner gets ${n(tide)} TIDE from the Reserve for every signature. Up to ${per} signatures a day.`,
  signsToday: (k: number, max: number) => `${k}/${max} signed today`,
  notePh: "Leave a note",
  sign: "Sign",
  signed: "Signed today",
  likes: (k: number) => `${n(k)}`,
  visits: (k: number) => `${n(k)} visits`,
  owner: (o: string) => `by ${o}`,
  popular: "Most liked plots",
  noPopular: "No likes yet.",
  nothingToVisit: "No neighbours' plots to visit here yet.",
  mineIntro: (v: number, l: number) => `${n(v)} visitors · ${n(l)} likes on your plots`,
  noGuests: "Nobody has signed your guestbooks yet.",
  myPlots: "Your plots",
  signIn: "Sign in to join in",
  toast: { signed: "Signed. The owner will see it.", liked: "Liked", unliked: "Like removed", reported: "Thanks, reported." },
  errors: {
    session: "Please sign in again.",
    not_found: "Not found.",
    own: "That is your own plot.",
    limit: "No more signatures today.",
    link: "Links are not allowed.",
    empty: "Write something first.",
    slow: "Slow down a little.",
    signed: "You already signed it today.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<SocialError, string>,
};

export type SocialStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const agoIn = (now: string, m: string, h: string, d: string) => (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? now : s < 3600 ? `${Math.floor(s / 60)}${m}` : s < 86400 ? `${Math.floor(s / 3600)}${h}` : `${Math.floor(s / 86400)}${d}`;
};

const vi: SocialStrings = {
  n,
  ago: agoIn("vừa xong", " phút", " giờ", " ngày"),
  title: "Quảng trường",
  short: "Quảng trường",
  intro: "Gặp gỡ hàng xóm. Trò chuyện trong kênh chat thành phố hoặc phòng của quận, ghé thăm các lô đất và ký sổ lưu bút, thả tim cho những nơi bạn yêu thích.",
  tabs: { chat: "Trò chuyện", visit: "Ghé thăm & ký", mine: "Sổ lưu bút của tôi" },
  city: "Toàn thành phố",
  district: (d: string) => d,
  placeholder: "Nói điều gì đó dễ thương…",
  send: "Gửi",
  noMessages: "Chưa có tin nhắn. Hãy bắt đầu cuộc trò chuyện.",
  report: "Báo cáo",
  reported: "Đã báo cáo",
  remove: "Xóa",
  chatRules: (max: number) => `Chỉ văn bản, tối đa ${max} ký tự, không có liên kết. Ba lượt báo cáo sẽ ẩn tin nhắn.`,
  visitIntro: (tide: number, per: number) =>
    `Ghé thăm các lô đất trong quận và ký sổ lưu bút: chủ đất nhận ${n(tide)} TIDE từ Quỹ Dự trữ cho mỗi chữ ký. Tối đa ${per} chữ ký mỗi ngày.`,
  signsToday: (k: number, max: number) => `Hôm nay đã ký ${k}/${max}`,
  notePh: "Để lại lời nhắn",
  sign: "Ký",
  signed: "Đã ký hôm nay",
  likes: (k: number) => `${n(k)}`,
  visits: (k: number) => `${n(k)} lượt ghé`,
  owner: (o: string) => `của ${o}`,
  popular: "Lô đất được yêu thích nhất",
  noPopular: "Chưa có lượt thích.",
  nothingToVisit: "Ở đây chưa có lô đất của hàng xóm để ghé thăm.",
  mineIntro: (v: number, l: number) => `${n(v)} khách ghé · ${n(l)} lượt thích trên các lô của bạn`,
  noGuests: "Chưa ai ký sổ lưu bút của bạn.",
  myPlots: "Lô đất của bạn",
  signIn: "Đăng nhập để tham gia",
  toast: { signed: "Đã ký. Chủ đất sẽ thấy.", liked: "Đã thích", unliked: "Đã bỏ thích", reported: "Cảm ơn, đã báo cáo." },
  errors: {
    session: "Vui lòng đăng nhập lại.",
    not_found: "Không tìm thấy.",
    own: "Đó là lô đất của bạn.",
    limit: "Hôm nay hết lượt ký.",
    link: "Không được gửi liên kết.",
    empty: "Hãy viết gì đó trước.",
    slow: "Chậm lại một chút nhé.",
    signed: "Hôm nay bạn đã ký rồi.",
    treasury_empty: "Quỹ Dự trữ hiện đang trống.",
    action: "Không thực hiện được.",
    network: "Không kết nối được với thành phố. Vui lòng thử lại.",
  },
};

const zh: SocialStrings = {
  n,
  ago: agoIn("剛剛", " 分鐘", " 小時", " 天"),
  title: "城市廣場",
  short: "城市廣場",
  intro: "認識你的鄰居。在城市聊天室或你所在區的房間聊天，造訪地塊並在留言簿簽名，為你喜愛的地方按讚。",
  tabs: { chat: "聊天", visit: "造訪與簽名", mine: "我的留言簿" },
  city: "全城",
  district: (d: string) => d,
  placeholder: "說點好聽的…",
  send: "送出",
  noMessages: "還沒有訊息。開始聊天吧。",
  report: "檢舉",
  reported: "已檢舉",
  remove: "刪除",
  chatRules: (max: number) => `純文字，最多 ${max} 個字，不可含連結。三次檢舉會隱藏訊息。`,
  visitIntro: (tide: number, per: number) =>
    `造訪你所在區的地塊並在留言簿簽名：每個簽名地主都會從儲備獲得 ${n(tide)} TIDE。每天最多 ${per} 個簽名。`,
  signsToday: (k: number, max: number) => `今天已簽 ${k}/${max}`,
  notePh: "留下一句話",
  sign: "簽名",
  signed: "今天已簽",
  likes: (k: number) => `${n(k)}`,
  visits: (k: number) => `${n(k)} 次造訪`,
  owner: (o: string) => `地主：${o}`,
  popular: "最受喜愛的地塊",
  noPopular: "還沒有按讚。",
  nothingToVisit: "這裡還沒有可以造訪的鄰居地塊。",
  mineIntro: (v: number, l: number) => `你的地塊有 ${n(v)} 位訪客 · ${n(l)} 個讚`,
  noGuests: "還沒有人在你的留言簿簽名。",
  myPlots: "你的地塊",
  signIn: "登入後加入",
  toast: { signed: "已簽名，地主會看到。", liked: "已按讚", unliked: "已收回讚", reported: "謝謝，已檢舉。" },
  errors: {
    session: "請重新登入。",
    not_found: "找不到。",
    own: "這是你自己的地塊。",
    limit: "今天的簽名次數已用完。",
    link: "不允許連結。",
    empty: "請先寫點什麼。",
    slow: "請放慢一點。",
    signed: "你今天已經簽過了。",
    treasury_empty: "儲備目前是空的。",
    action: "操作沒有成功。",
    network: "無法連線到城市，請再試一次。",
  },
};

const id: SocialStrings = {
  n,
  ago: agoIn("baru saja", " mnt", " jam", " hr"),
  title: "Alun-alun Kota",
  short: "Alun-alun Kota",
  intro: "Kenali tetanggamu. Mengobrol di chat kota atau ruang distrikmu, kunjungi petak dan tanda tangani buku tamunya, dan sukai tempat favoritmu.",
  tabs: { chat: "Obrolan", visit: "Kunjungi & tanda tangan", mine: "Buku tamuku" },
  city: "Seluruh kota",
  district: (d: string) => d,
  placeholder: "Katakan sesuatu yang baik…",
  send: "Kirim",
  noMessages: "Belum ada pesan. Mulai percakapan.",
  report: "Laporkan",
  reported: "Dilaporkan",
  remove: "Hapus",
  chatRules: (max: number) => `Teks biasa, maksimal ${max} karakter, tanpa tautan. Tiga laporan menyembunyikan pesan.`,
  visitIntro: (tide: number, per: number) =>
    `Kunjungi petak di distrikmu dan tanda tangani buku tamunya: pemilik mendapat ${n(tide)} TIDE dari Cadangan untuk setiap tanda tangan. Maksimal ${per} tanda tangan per hari.`,
  signsToday: (k: number, max: number) => `${k}/${max} ditandatangani hari ini`,
  notePh: "Tinggalkan pesan",
  sign: "Tanda tangan",
  signed: "Sudah ditandatangani hari ini",
  likes: (k: number) => `${n(k)}`,
  visits: (k: number) => `${n(k)} kunjungan`,
  owner: (o: string) => `milik ${o}`,
  popular: "Petak paling disukai",
  noPopular: "Belum ada yang menyukai.",
  nothingToVisit: "Belum ada petak tetangga untuk dikunjungi di sini.",
  mineIntro: (v: number, l: number) => `${n(v)} pengunjung · ${n(l)} suka di petakmu`,
  noGuests: "Belum ada yang menandatangani buku tamumu.",
  myPlots: "Petakmu",
  signIn: "Masuk untuk bergabung",
  toast: { signed: "Ditandatangani. Pemilik akan melihatnya.", liked: "Disukai", unliked: "Batal suka", reported: "Terima kasih, sudah dilaporkan." },
  errors: {
    session: "Silakan masuk lagi.",
    not_found: "Tidak ditemukan.",
    own: "Itu petakmu sendiri.",
    limit: "Tidak ada tanda tangan lagi hari ini.",
    link: "Tautan tidak diizinkan.",
    empty: "Tulis sesuatu dulu.",
    slow: "Pelan-pelan sedikit.",
    signed: "Kamu sudah menandatanganinya hari ini.",
    treasury_empty: "Cadangan sedang kosong.",
    action: "Tidak berhasil.",
    network: "Tidak ada koneksi ke kota. Silakan coba lagi.",
  },
};

const fr: SocialStrings = {
  n,
  ago,
  title: "Place de la ville",
  short: "Place de la ville",
  intro: "Rencontrez vos voisins. Discutez dans le chat de la ville ou le salon de votre quartier, visitez des parcelles et signez leurs livres d'or, et aimez les lieux que vous adorez.",
  tabs: { chat: "Chat", visit: "Visiter & signer", mine: "Mon livre d'or" },
  city: "Toute la ville",
  district: (d) => d,
  placeholder: "Dites quelque chose de gentil…",
  send: "Envoyer",
  noMessages: "Pas encore de messages. Lancez la conversation.",
  report: "Signaler",
  reported: "Signalé",
  remove: "Supprimer",
  chatRules: (max) => `Texte simple, jusqu'à ${max} caractères, sans liens. Trois signalements masquent un message.`,
  visitIntro: (tide, per) => `Visitez les parcelles de votre quartier et signez leurs livres d'or : le propriétaire reçoit ${n(tide)} TIDE de la Réserve pour chaque signature. Jusqu'à ${per} signatures par jour.`,
  signsToday: (k, max) => `${k}/${max} signés aujourd'hui`,
  notePh: "Laissez un mot",
  sign: "Signer",
  signed: "Signé aujourd'hui",
  likes: (k) => `${n(k)}`,
  visits: (k) => `${n(k)} visites`,
  owner: (o) => `par ${o}`,
  popular: "Parcelles les plus aimées",
  noPopular: "Pas encore de j'aime.",
  nothingToVisit: "Pas encore de parcelles de voisins à visiter ici.",
  mineIntro: (v, l) => `${n(v)} visiteurs · ${n(l)} j'aime sur vos parcelles`,
  noGuests: "Personne n'a encore signé vos livres d'or.",
  myPlots: "Vos parcelles",
  signIn: "Connectez-vous pour participer",
  toast: { signed: "Signé. Le propriétaire le verra.", liked: "Aimé", unliked: "J'aime retiré", reported: "Merci, c'est signalé." },
  errors: {
    session: "Veuillez vous reconnecter.",
    not_found: "Introuvable.",
    own: "C'est votre propre parcelle.",
    limit: "Plus de signatures pour aujourd'hui.",
    link: "Les liens ne sont pas autorisés.",
    empty: "Écrivez d'abord quelque chose.",
    slow: "Doucement, un peu de patience.",
    signed: "Vous l'avez déjà signé aujourd'hui.",
    treasury_empty: "La Réserve est vide pour le moment.",
    action: "Cela n'a pas marché.",
    network: "Pas de connexion à la ville. Veuillez réessayer.",
  },
};

const registry: Partial<Record<Language, SocialStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const socialStrings = (lang: Language): SocialStrings => registry[lang] ?? en;
