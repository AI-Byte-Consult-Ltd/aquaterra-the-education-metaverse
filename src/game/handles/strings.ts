import type { Language } from "@/i18n/translations";
import type { HandleError } from "./api";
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
  label: "Your @handle",
  hint: "Unique, Latin letters, digits and _ (3–20). Residents send you Tide by it.",
  pickTitle: "Pick your @handle",
  pickIntro: "Your name can repeat, your @handle cannot. Other residents find you and send you Tide by it.",
  suggested: "We made this one from your name. Keep it or type your own.",
  autoNote: "Made from your name. You can change it once for free.",
  nextChange: (date: string) => `You can change it again on ${date}.`,
  checking: "Checking…",
  free: (h: string) => `@${h} is free`,
  save: "Save",
  saved: "Saved",
  keep: "Keep and continue",
  changed: (h: string) => `Your handle is now @${h}`,
  searchHint: "Type @handle or a name",
  noMatches: "No resident found",
  errors: {
    session: "Your session has ended. Please sign in again.",
    format: "Use 3–20 Latin letters, digits or _ (no _ at the ends).",
    reserved: "This handle is reserved.",
    taken: "This handle is taken. Try another.",
    too_soon: "You changed your handle recently. Please wait.",
    network: "Connection problem. Check your internet and try again.",
  } satisfies Record<HandleError, string>,
};

export type HandleStrings = typeof en;
const vi: HandleStrings = {
  label: "@tên của bạn",
  hint: "Duy nhất, chữ Latin, số và _ (3–20). Cư dân gửi Tide cho bạn qua tên này.",
  pickTitle: "Chọn @tên của bạn",
  pickIntro: "Tên hiển thị có thể trùng, @tên thì không. Cư dân khác tìm bạn và gửi Tide cho bạn qua đó.",
  suggested: "Chúng tôi tạo tên này từ tên của bạn. Giữ nguyên hoặc tự nhập.",
  autoNote: "Tạo từ tên của bạn. Bạn có thể đổi miễn phí một lần.",
  nextChange: (date: string) => `Bạn có thể đổi lại vào ${date}.`,
  checking: "Đang kiểm tra…",
  free: (h: string) => `@${h} còn trống`,
  save: "Lưu", saved: "Đã lưu", keep: "Giữ và tiếp tục",
  changed: (h: string) => `@tên của bạn giờ là @${h}`,
  searchHint: "Nhập @tên hoặc tên",
  noMatches: "Không tìm thấy cư dân",
  errors: {
    session: "Phiên đã hết hạn. Vui lòng đăng nhập lại.",
    format: "Dùng 3–20 chữ Latin, số hoặc _ (không có _ ở đầu hoặc cuối).",
    reserved: "Tên này đã được giữ trước.",
    taken: "Tên này đã có người dùng. Thử tên khác.",
    too_soon: "Bạn vừa đổi tên gần đây. Vui lòng chờ.",
    network: "Lỗi kết nối. Kiểm tra internet và thử lại.",
  },
};
const zh: HandleStrings = {
  label: "你的 @帳號",
  hint: "唯一，限拉丁字母、數字和 _（3–20 個）。居民用它向你轉 Tide。",
  pickTitle: "選擇你的 @帳號",
  pickIntro: "名字可以重複，@帳號不行。其他居民用它找到你並轉 Tide 給你。",
  suggested: "我們用你的名字產生了這個帳號。保留它或自己輸入。",
  autoNote: "由你的名字產生。可以免費更改一次。",
  nextChange: (date: string) => `你可以在 ${date} 再次更改。`,
  checking: "檢查中…",
  free: (h: string) => `@${h} 可以使用`,
  save: "儲存", saved: "已儲存", keep: "保留並繼續",
  changed: (h: string) => `你的帳號現在是 @${h}`,
  searchHint: "輸入 @帳號或名字",
  noMatches: "找不到居民",
  errors: {
    session: "登入已過期，請重新登入。",
    format: "請使用 3–20 個拉丁字母、數字或 _（開頭和結尾不能是 _）。",
    reserved: "這個帳號已被保留。",
    taken: "這個帳號已被使用，請換一個。",
    too_soon: "你最近才改過帳號，請稍候。",
    network: "連線有問題。請檢查網路後再試。",
  },
};
const id: HandleStrings = {
  label: "@handle kamu",
  hint: "Unik, huruf Latin, angka, dan _ (3–20). Warga mengirim Tide kepadamu lewat handle ini.",
  pickTitle: "Pilih @handle kamu",
  pickIntro: "Namamu boleh sama dengan orang lain, @handle tidak. Warga lain menemukanmu dan mengirim Tide lewat handle ini.",
  suggested: "Kami membuatnya dari namamu. Pakai ini atau ketik sendiri.",
  autoNote: "Dibuat dari namamu. Kamu bisa menggantinya sekali secara gratis.",
  nextChange: (date: string) => `Kamu bisa menggantinya lagi pada ${date}.`,
  checking: "Memeriksa…",
  free: (h: string) => `@${h} tersedia`,
  save: "Simpan", saved: "Tersimpan", keep: "Pakai dan lanjutkan",
  changed: (h: string) => `Handle kamu sekarang @${h}`,
  searchHint: "Ketik @handle atau nama",
  noMatches: "Warga tidak ditemukan",
  errors: {
    session: "Sesimu telah berakhir. Silakan masuk lagi.",
    format: "Gunakan 3–20 huruf Latin, angka, atau _ (tanpa _ di awal atau akhir).",
    reserved: "Handle ini sudah dipesan.",
    taken: "Handle ini sudah dipakai. Coba yang lain.",
    too_soon: "Kamu baru saja mengganti handle. Harap tunggu.",
    network: "Masalah koneksi. Periksa internet dan coba lagi.",
  },
};

const fr: HandleStrings = {
  label: "Votre @pseudo",
  hint: "Unique : lettres latines, chiffres et _ (3 à 20). Les résidents vous envoient des Tide grâce à lui.",
  pickTitle: "Choisissez votre @pseudo",
  pickIntro: "Votre nom peut se répéter, votre @pseudo non. Les autres résidents vous trouvent et vous envoient des Tide grâce à lui.",
  suggested: "Nous l'avons créé à partir de votre nom. Gardez-le ou tapez le vôtre.",
  autoNote: "Créé à partir de votre nom. Vous pouvez le changer une fois gratuitement.",
  nextChange: (date) => `Vous pourrez le changer à nouveau le ${date}.`,
  checking: "Vérification…",
  free: (h) => `@${h} est libre`,
  save: "Enregistrer",
  saved: "Enregistré",
  keep: "Garder et continuer",
  changed: (h) => `Votre pseudo est maintenant @${h}`,
  searchHint: "Tapez un @pseudo ou un nom",
  noMatches: "Aucun résident trouvé",
  errors: {
    session: "Votre session a expiré. Veuillez vous reconnecter.",
    format: "Utilisez 3 à 20 lettres latines, chiffres ou _ (pas de _ aux extrémités).",
    reserved: "Ce pseudo est réservé.",
    taken: "Ce pseudo est déjà pris. Essayez-en un autre.",
    too_soon: "Vous avez changé de pseudo récemment. Veuillez patienter.",
    network: "Problème de connexion. Vérifiez votre internet et réessayez.",
  },
};

const registry: Partial<Record<Language, HandleStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const handleStrings = (lang: Language): HandleStrings => registry[lang] ?? en;
