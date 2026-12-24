import type { Language } from "@/i18n/translations";
import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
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
  avatarTitle: "Your avatar",
  chooseAvatar: "Choose your avatar",
  avatarIntro: "This is how other residents see you on the map. You can change it any time in your profile.",
  styles: {
    drop: "Drop",
    explorer: "Explorer",
    builder: "Builder",
    sailor: "Sailor",
    scholar: "Scholar",
    pilot: "Pilot",
    diver: "Diver",
    robot: "Robot",
    astronaut: "Astronaut",
    wisp: "Wisp",
  } satisfies Record<AvatarStyle, string>,
  colour: "Colour",
  visible: "Show me on the map to other residents",
  visibleHint: "When this is off, nobody else sees you on the map. You still see yourself.",
  save: "Save avatar",
  saving: "Saving…",
  saved: "Saved",
  next: "Next",
  skip: "Skip for now",
  // on the map
  online: (n: number) => (n === 1 ? "1 resident online" : `${n.toLocaleString("en")} residents online`),
  recent: (n: number) => (n === 1 ? "1 resident in the last 3 days" : `${n.toLocaleString("en")} residents in the last 3 days`),
  aloneNow: "No other residents online right now",
  showResidents: "Show residents",
  hideResidents: "Hide residents",
  residentAway: "away",
  errors: {
    session: "Your session has ended. Please sign in again.",
    style: "Pick one of the avatars.",
    hue: "Pick one of the colours.",
    action: "Not possible.",
    network: "Connection problem. Check your internet and try again.",
  } satisfies Record<ResidentsError, string>,
};

export type ResidentsStrings = typeof en;

/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const vi: ResidentsStrings = {
  avatarTitle: "Hình đại diện của bạn", chooseAvatar: "Chọn hình đại diện",
  avatarIntro: "Đây là cách cư dân khác nhìn thấy bạn trên bản đồ. Bạn có thể đổi bất cứ lúc nào trong hồ sơ.",
  styles: { drop: "Giọt nước", explorer: "Nhà thám hiểm", builder: "Thợ xây", sailor: "Thủy thủ", scholar: "Học giả", pilot: "Phi công", diver: "Thợ lặn", robot: "Rô-bốt", astronaut: "Phi hành gia", wisp: "Đốm sáng" },
  colour: "Màu", visible: "Hiện tôi trên bản đồ cho cư dân khác",
  visibleHint: "Khi tắt, không ai khác thấy bạn trên bản đồ. Bạn vẫn thấy chính mình.",
  save: "Lưu hình đại diện", saving: "Đang lưu…", saved: "Đã lưu", next: "Tiếp", skip: "Để sau",
  online: (n: number) => `${n.toLocaleString("en")} cư dân đang trực tuyến`,
  recent: (n: number) => `${n.toLocaleString("en")} cư dân trong 3 ngày qua`,
  aloneNow: "Hiện không có cư dân nào khác trực tuyến", showResidents: "Hiện cư dân", hideResidents: "Ẩn cư dân", residentAway: "vắng mặt",
  errors: { session: "Phiên đã hết hạn. Vui lòng đăng nhập lại.", style: "Hãy chọn một hình đại diện.", hue: "Hãy chọn một màu.", action: "Không thể thực hiện.", network: "Lỗi kết nối. Kiểm tra internet và thử lại." },
};
const zh: ResidentsStrings = {
  avatarTitle: "你的頭像", chooseAvatar: "選擇你的頭像",
  avatarIntro: "其他居民在地圖上看到的就是這個樣子。你隨時可以在個人資料中更改。",
  styles: { drop: "水滴", explorer: "探險家", builder: "建築師", sailor: "水手", scholar: "學者", pilot: "飛行員", diver: "潛水員", robot: "機器人", astronaut: "太空人", wisp: "光點" },
  colour: "顏色", visible: "在地圖上向其他居民顯示我",
  visibleHint: "關閉時，其他人在地圖上看不到你。你仍看得到自己。",
  save: "儲存頭像", saving: "儲存中…", saved: "已儲存", next: "下一步", skip: "稍後再說",
  online: (n: number) => `${n.toLocaleString("en")} 位居民在線`,
  recent: (n: number) => `最近 3 天有 ${n.toLocaleString("en")} 位居民`,
  aloneNow: "目前沒有其他居民在線", showResidents: "顯示居民", hideResidents: "隱藏居民", residentAway: "離開",
  errors: { session: "登入已過期，請重新登入。", style: "請選擇一個頭像。", hue: "請選擇一種顏色。", action: "無法執行。", network: "連線有問題。請檢查網路後再試。" },
};
const id: ResidentsStrings = {
  avatarTitle: "Avatarmu", chooseAvatar: "Pilih avatarmu",
  avatarIntro: "Beginilah warga lain melihatmu di peta. Kamu bisa menggantinya kapan saja di profil.",
  styles: { drop: "Tetes", explorer: "Penjelajah", builder: "Tukang", sailor: "Pelaut", scholar: "Cendekia", pilot: "Pilot", diver: "Penyelam", robot: "Robot", astronaut: "Astronaut", wisp: "Cahaya kecil" },
  colour: "Warna", visible: "Tampilkan aku di peta untuk warga lain",
  visibleHint: "Jika dimatikan, tidak ada orang lain yang melihatmu di peta. Kamu tetap melihat dirimu sendiri.",
  save: "Simpan avatar", saving: "Menyimpan…", saved: "Tersimpan", next: "Lanjut", skip: "Nanti saja",
  online: (n: number) => `${n.toLocaleString("en")} warga sedang online`,
  recent: (n: number) => `${n.toLocaleString("en")} warga dalam 3 hari terakhir`,
  aloneNow: "Tidak ada warga lain yang online saat ini", showResidents: "Tampilkan warga", hideResidents: "Sembunyikan warga", residentAway: "pergi",
  errors: { session: "Sesimu telah berakhir. Silakan masuk lagi.", style: "Pilih salah satu avatar.", hue: "Pilih salah satu warna.", action: "Tidak bisa.", network: "Masalah koneksi. Periksa internet dan coba lagi." },
};

const fr: ResidentsStrings = {
  avatarTitle: "Votre avatar",
  chooseAvatar: "Choisissez votre avatar",
  avatarIntro: "C'est ainsi que les autres résidents vous voient sur la carte. Vous pouvez le changer à tout moment dans votre profil.",
  styles: {
    drop: "Goutte", explorer: "Explorateur", builder: "Bâtisseur", sailor: "Marin", scholar: "Savant",
    pilot: "Pilote", diver: "Plongeur", robot: "Robot", astronaut: "Astronaute", wisp: "Feu follet",
  },
  colour: "Couleur",
  visible: "Me montrer sur la carte aux autres résidents",
  visibleHint: "Désactivé, personne d'autre ne vous voit sur la carte. Vous, vous vous voyez toujours.",
  save: "Enregistrer l'avatar",
  saving: "Enregistrement…",
  saved: "Enregistré",
  next: "Suivant",
  skip: "Plus tard",
  online: (n) => (n === 1 ? "1 résident en ligne" : `${n.toLocaleString("en")} résidents en ligne`),
  recent: (n) => (n === 1 ? "1 résident ces 3 derniers jours" : `${n.toLocaleString("en")} résidents ces 3 derniers jours`),
  aloneNow: "Aucun autre résident en ligne pour le moment",
  showResidents: "Afficher les résidents",
  hideResidents: "Masquer les résidents",
  residentAway: "absent",
  errors: {
    session: "Votre session a expiré. Veuillez vous reconnecter.",
    style: "Choisissez l'un des avatars.",
    hue: "Choisissez l'une des couleurs.",
    action: "Impossible.",
    network: "Problème de connexion. Vérifiez votre internet et réessayez.",
  },
};

const registry: Partial<Record<Language, ResidentsStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };

export const residentsStrings = (lang: Language): ResidentsStrings => registry[lang] ?? en;
