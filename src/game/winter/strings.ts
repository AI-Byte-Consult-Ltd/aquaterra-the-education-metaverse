import type { Language } from "@/i18n/translations";
import { th } from "./strings.th";
import { tr } from "./strings.tr";

const en = {
  greeting: "Happy New Year!",
  until: "Winter holidays in AquaTerra until 5 January",
  snow: "Falling snow",
  gift: (n: number) => `Your holiday gift: ${n} TIDE`,
  open: "Open",
  opened: (n: number) => `Happy New Year! ${n} TIDE from the AquaTerra Reserve.`,
  cropNote: "Can be planted until 5 January. Harvest it any time later.",
  errors: {
    session: "Please sign in again.",
    claimed: "You already have this gift.",
    over: "The holidays are over.",
    treasury_empty: "The Reserve is empty now. Try again later.",
    network: "No connection. Try again.",
  },
};
export type WinterStrings = typeof en;

const fr: WinterStrings = {
  greeting: "Bonne année !",
  until: "Fêtes d'hiver dans AquaTerra jusqu'au 5 janvier",
  snow: "Chute de neige",
  gift: (n) => `Votre cadeau de fête : ${n} TIDE`,
  open: "Ouvrir",
  opened: (n) => `Bonne année ! ${n} TIDE de la Réserve d'AquaTerra.`,
  cropNote: "À planter jusqu'au 5 janvier. La récolte reste possible après.",
  errors: { session: "Veuillez vous reconnecter.", claimed: "Vous avez déjà ce cadeau.", over: "Les fêtes sont finies.", treasury_empty: "La Réserve est vide. Réessayez plus tard.", network: "Pas de connexion. Réessayez." },
};
const it: WinterStrings = {
  greeting: "Buon anno!",
  until: "Feste d'inverno in AquaTerra fino al 5 gennaio",
  snow: "Neve che cade",
  gift: (n) => `Il tuo regalo di festa: ${n} TIDE`,
  open: "Apri",
  opened: (n) => `Buon anno! ${n} TIDE dalla Riserva di AquaTerra.`,
  cropNote: "Si pianta fino al 5 gennaio. Il raccolto si può fare anche dopo.",
  errors: { session: "Accedi di nuovo.", claimed: "Hai già ricevuto questo regalo.", over: "Le feste sono finite.", treasury_empty: "La Riserva è vuota. Riprova più tardi.", network: "Nessuna connessione. Riprova." },
};
const de: WinterStrings = {
  greeting: "Frohes neues Jahr!",
  until: "Winterfest in AquaTerra bis zum 5. Januar",
  snow: "Schneefall",
  gift: (n) => `Dein Festgeschenk: ${n} TIDE`,
  open: "Öffnen",
  opened: (n) => `Frohes neues Jahr! ${n} TIDE aus der AquaTerra-Reserve.`,
  cropNote: "Pflanzen bis zum 5. Januar. Ernten geht auch später.",
  errors: { session: "Bitte melde dich neu an.", claimed: "Du hast dieses Geschenk schon.", over: "Das Winterfest ist vorbei.", treasury_empty: "Die Reserve ist leer. Versuche es später.", network: "Keine Verbindung. Versuche es erneut." },
};
const id: WinterStrings = {
  greeting: "Selamat Tahun Baru!",
  until: "Liburan musim dingin di AquaTerra sampai 5 Januari",
  snow: "Salju turun",
  gift: (n) => `Hadiah liburan Anda: ${n} TIDE`,
  open: "Buka",
  opened: (n) => `Selamat Tahun Baru! ${n} TIDE dari Cadangan AquaTerra.`,
  cropNote: "Bisa ditanam sampai 5 Januari. Panen boleh setelahnya.",
  errors: { session: "Silakan masuk lagi.", claimed: "Anda sudah menerima hadiah ini.", over: "Liburan sudah selesai.", treasury_empty: "Cadangan sedang kosong. Coba lagi nanti.", network: "Tidak ada koneksi. Coba lagi." },
};
const vi: WinterStrings = {
  greeting: "Chúc mừng năm mới!",
  until: "Lễ hội mùa đông ở AquaTerra đến ngày 5 tháng 1",
  snow: "Tuyết rơi",
  gift: (n) => `Quà lễ hội của bạn: ${n} TIDE`,
  open: "Mở",
  opened: (n) => `Chúc mừng năm mới! ${n} TIDE từ Quỹ dự trữ AquaTerra.`,
  cropNote: "Trồng được đến ngày 5 tháng 1. Thu hoạch sau đó vẫn được.",
  errors: { session: "Vui lòng đăng nhập lại.", claimed: "Bạn đã nhận món quà này.", over: "Lễ hội đã kết thúc.", treasury_empty: "Quỹ dự trữ đang trống. Hãy thử lại sau.", network: "Không có kết nối. Hãy thử lại." },
};
const zh: WinterStrings = {
  greeting: "新年快樂！",
  until: "AquaTerra 冬季節慶至 1 月 5 日",
  snow: "飄雪",
  gift: (n) => `您的節日禮物：${n} TIDE`,
  open: "打開",
  opened: (n) => `新年快樂！AquaTerra 儲備送您 ${n} TIDE。`,
  cropNote: "1 月 5 日前可以種植，之後仍可收成。",
  errors: { session: "請重新登入。", claimed: "您已領取這份禮物。", over: "節慶已結束。", treasury_empty: "儲備目前是空的，請稍後再試。", network: "沒有連線，請再試一次。" },
};
const ar: WinterStrings = {
  greeting: "سنة جديدة سعيدة!",
  until: "احتفالات الشتاء في AquaTerra حتى 5 يناير",
  snow: "تساقط الثلج",
  gift: (n) => `هديتك في العيد: ${n} TIDE`,
  open: "افتح",
  opened: (n) => `سنة جديدة سعيدة! ${n} TIDE من احتياطي AquaTerra.`,
  cropNote: "يمكن زراعتها حتى 5 يناير، والحصاد ممكن بعد ذلك.",
  errors: { session: "يرجى تسجيل الدخول مرة أخرى.", claimed: "لقد حصلت على هذه الهدية.", over: "انتهت الاحتفالات.", treasury_empty: "الاحتياطي فارغ الآن. حاول لاحقًا.", network: "لا يوجد اتصال. حاول مرة أخرى." },
};
const bg: WinterStrings = {
  greeting: "Честита Нова година!",
  until: "Зимни празници в AquaTerra до 5 януари",
  snow: "Падащ сняг",
  gift: (n) => `Вашият празничен подарък: ${n} TIDE`,
  open: "Отвори",
  opened: (n) => `Честита Нова година! ${n} TIDE от Резерва на AquaTerra.`,
  cropNote: "Засажда се до 5 януари. Може да се прибере и по-късно.",
  errors: { session: "Моля, влезте отново.", claimed: "Вече получихте този подарък.", over: "Празниците свършиха.", treasury_empty: "Резервът е празен. Опитайте по-късно.", network: "Няма връзка. Опитайте пак." },
};

const es: WinterStrings = {
  greeting: "¡Feliz Año Nuevo!",
  until: "Fiestas de invierno en AquaTerra hasta el 5 de enero",
  snow: "Nieve",
  gift: (n) => `Tu regalo de fiestas: ${n} TIDE`,
  open: "Abrir",
  opened: (n) => `¡Feliz Año Nuevo! ${n} TIDE de la Reserva de AquaTerra.`,
  cropNote: "Se puede plantar hasta el 5 de enero. Cosecha cuando quieras después.",
  errors: { session: "Vuelve a iniciar sesión.", claimed: "Ya tienes este regalo.", over: "Las fiestas terminaron.", treasury_empty: "La Reserva está vacía ahora. Inténtalo más tarde.", network: "Sin conexión. Inténtalo de nuevo." },
};

const pt: WinterStrings = {
  greeting: "Feliz Ano Novo!",
  until: "Festas de inverno em AquaTerra até 5 de janeiro",
  snow: "Neve caindo",
  gift: (n) => `Seu presente de festas: ${n} TIDE`,
  open: "Abrir",
  opened: (n) => `Feliz Ano Novo! ${n} TIDE da Reserva de AquaTerra.`,
  cropNote: "Pode ser plantado até 5 de janeiro. Colha quando quiser depois.",
  errors: { session: "Entre novamente.", claimed: "Você já tem este presente.", over: "As festas acabaram.", treasury_empty: "A Reserva está vazia agora. Tente mais tarde.", network: "Sem conexão. Tente de novo." },
};

const ja: WinterStrings = {
  greeting: "新年おめでとうございます！",
  until: "AquaTerraの冬の祝祭は1月5日まで",
  snow: "降る雪",
  gift: (n) => `祝祭のプレゼント: ${n} TIDE`,
  open: "開く",
  opened: (n) => `新年おめでとうございます！AquaTerraリザーブから${n} TIDEです。`,
  cropNote: "植えられるのは1月5日まで。収穫はその後いつでもできます。",
  errors: { session: "もう一度サインインしてください。", claimed: "このプレゼントは受け取り済みです。", over: "祝祭は終わりました。", treasury_empty: "リザーブは現在空です。後でもう一度お試しください。", network: "接続がありません。もう一度お試しください。" },
};

const ko: WinterStrings = {
  greeting: "새해 복 많이 받으세요!",
  until: "AquaTerra 겨울 축제는 1월 5일까지",
  snow: "내리는 눈",
  gift: (n) => `축제 선물: ${n} TIDE`,
  open: "열기",
  opened: (n) => `새해 복 많이 받으세요! AquaTerra 리저브가 드리는 ${n} TIDE입니다.`,
  cropNote: "1월 5일까지 심을 수 있습니다. 수확은 나중에 언제든 하세요.",
  errors: { session: "다시 로그인하세요.", claimed: "이미 받은 선물입니다.", over: "축제가 끝났습니다.", treasury_empty: "리저브가 지금 비어 있습니다. 나중에 다시 시도하세요.", network: "연결되지 않았습니다. 다시 시도하세요." },
};

export const winterRegistry: Partial<Record<Language, WinterStrings>> = { en, fr, it, de, id, vi, zh, ar, bg, es, pt, ja, ko, th, tr };
export const winterStrings = (lang: Language): WinterStrings => winterRegistry[lang] ?? en;
