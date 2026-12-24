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
  title: "Visitors",
  intro:
    "Our own counter, without cookies: a visitor is counted once a day, and the IP address is never stored. Country is shown by the browser's time zone. Views by the Founder, admins and the Council are left out.",
  today: "Today",
  week: "7 days",
  month: "30 days",
  visitors: "visitors",
  views: "views",
  residents: "signed in",
  own: (n: number) => `Our own views this week, not counted: ${n.toLocaleString("en")}`,
  since: (d: string) => `Counting since ${d}`,
  none: "No visits counted yet.",
  days: "Last 14 days, visitors",
  pages: "Pages",
  sources: "Where they came from",
  zones: "Time zone (country)",
  devices: "Devices",
  languages: "Browser language",
  recent: "Latest views",
  direct: "direct / link",
  unknown: "unknown",
  device: { mobile: "phone", tablet: "tablet", desktop: "computer" } as Record<string, string>,
  colWhen: "When",
  colPage: "Page",
  colFrom: "From",
  colZone: "Time zone",
  colDevice: "Device",
  resident: "resident",
  loading: "Loading…",
  retry: "Try again",
  errors: { session: "Please sign in again.", forbidden: "Only the Founder and admins see visitors.", network: "The counter did not answer." },
};

export type VisitsStrings = typeof en;
const vi: VisitsStrings = {
  title: "Lượt truy cập",
  intro: "Bộ đếm của riêng chúng tôi, không dùng cookie: mỗi khách được tính một lần mỗi ngày, địa chỉ IP không bao giờ được lưu. Quốc gia lấy theo múi giờ của trình duyệt. Lượt xem của Người sáng lập, quản trị viên và Hội đồng không được tính.",
  today: "Hôm nay", week: "7 ngày", month: "30 ngày", visitors: "khách", views: "lượt xem", residents: "đã đăng nhập",
  own: (n: number) => `Lượt xem của chính chúng ta tuần này, không tính: ${n.toLocaleString("en")}`,
  since: (d: string) => `Bắt đầu đếm từ ${d}`,
  none: "Chưa có lượt truy cập nào.",
  days: "14 ngày gần nhất, số khách", pages: "Trang", sources: "Đến từ đâu", zones: "Múi giờ (quốc gia)", devices: "Thiết bị",
  languages: "Ngôn ngữ trình duyệt", recent: "Lượt xem mới nhất", direct: "trực tiếp / liên kết", unknown: "không rõ",
  device: { mobile: "điện thoại", tablet: "máy tính bảng", desktop: "máy tính" },
  colWhen: "Khi nào", colPage: "Trang", colFrom: "Từ", colZone: "Múi giờ", colDevice: "Thiết bị", resident: "cư dân",
  loading: "Đang tải…", retry: "Thử lại",
  errors: { session: "Vui lòng đăng nhập lại.", forbidden: "Chỉ Người sáng lập và quản trị viên xem được lượt truy cập.", network: "Bộ đếm không phản hồi." },
};
const zh: VisitsStrings = {
  title: "訪客",
  intro: "我們自己的計數器，不用 cookie：每位訪客每天只計一次，從不儲存 IP 位址。國家依瀏覽器時區顯示。創始人、管理員和議會的瀏覽不計入。",
  today: "今天", week: "7 天", month: "30 天", visitors: "訪客", views: "瀏覽", residents: "已登入",
  own: (n: number) => `本週我們自己的瀏覽（不計入）：${n.toLocaleString("en")}`,
  since: (d: string) => `自 ${d} 開始計數`,
  none: "尚未記錄任何造訪。",
  days: "最近 14 天訪客", pages: "頁面", sources: "來源", zones: "時區（國家）", devices: "裝置",
  languages: "瀏覽器語言", recent: "最新瀏覽", direct: "直接 / 連結", unknown: "未知",
  device: { mobile: "手機", tablet: "平板", desktop: "電腦" },
  colWhen: "時間", colPage: "頁面", colFrom: "來源", colZone: "時區", colDevice: "裝置", resident: "居民",
  loading: "載入中…", retry: "再試一次",
  errors: { session: "請重新登入。", forbidden: "只有創始人和管理員可以查看訪客。", network: "計數器沒有回應。" },
};
const id: VisitsStrings = {
  title: "Pengunjung",
  intro: "Penghitung milik kami sendiri, tanpa cookie: pengunjung dihitung sekali sehari, dan alamat IP tidak pernah disimpan. Negara ditentukan dari zona waktu browser. Kunjungan Pendiri, admin, dan Dewan tidak dihitung.",
  today: "Hari ini", week: "7 hari", month: "30 hari", visitors: "pengunjung", views: "tayangan", residents: "masuk",
  own: (n: number) => `Tayangan kita sendiri minggu ini, tidak dihitung: ${n.toLocaleString("en")}`,
  since: (d: string) => `Dihitung sejak ${d}`,
  none: "Belum ada kunjungan tercatat.",
  days: "14 hari terakhir, pengunjung", pages: "Halaman", sources: "Asal kunjungan", zones: "Zona waktu (negara)", devices: "Perangkat",
  languages: "Bahasa browser", recent: "Tayangan terbaru", direct: "langsung / tautan", unknown: "tidak diketahui",
  device: { mobile: "ponsel", tablet: "tablet", desktop: "komputer" },
  colWhen: "Kapan", colPage: "Halaman", colFrom: "Dari", colZone: "Zona waktu", colDevice: "Perangkat", resident: "warga",
  loading: "Memuat…", retry: "Coba lagi",
  errors: { session: "Silakan masuk lagi.", forbidden: "Hanya Pendiri dan admin yang bisa melihat pengunjung.", network: "Penghitung tidak menjawab." },
};

const fr: VisitsStrings = {
  title: "Visiteurs",
  intro: "Notre propre compteur, sans cookies : un visiteur est compté une fois par jour et l'adresse IP n'est jamais enregistrée. Le pays est déduit du fuseau horaire du navigateur. Les vues du Fondateur, des admins et du Conseil sont exclues.",
  today: "Aujourd'hui",
  week: "7 jours",
  month: "30 jours",
  visitors: "visiteurs",
  views: "vues",
  residents: "connectés",
  own: (n) => `Nos propres vues cette semaine, non comptées : ${n.toLocaleString("en")}`,
  since: (d) => `Comptage depuis le ${d}`,
  none: "Aucune visite comptée pour l'instant.",
  days: "14 derniers jours, visiteurs",
  pages: "Pages",
  sources: "D'où ils viennent",
  zones: "Fuseau horaire (pays)",
  devices: "Appareils",
  languages: "Langue du navigateur",
  recent: "Dernières vues",
  direct: "direct / lien",
  unknown: "inconnu",
  device: { mobile: "téléphone", tablet: "tablette", desktop: "ordinateur" },
  colWhen: "Quand",
  colPage: "Page",
  colFrom: "Origine",
  colZone: "Fuseau horaire",
  colDevice: "Appareil",
  resident: "résident",
  loading: "Chargement…",
  retry: "Réessayer",
  errors: { session: "Veuillez vous reconnecter.", forbidden: "Seuls le Fondateur et les admins voient les visiteurs.", network: "Le compteur n'a pas répondu." },
};

const registry: Partial<Record<Language, VisitsStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const visitsStrings = (lang: Language): VisitsStrings => registry[lang] ?? en;
