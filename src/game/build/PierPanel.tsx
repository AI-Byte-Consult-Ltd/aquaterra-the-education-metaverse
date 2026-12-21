import { useState } from "react";
import { Anchor, Loader2, Lock, Trash2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import type { Language } from "@/i18n/translations";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Plot, World } from "@/game/world/generator";
import { buildPier, pierSite, pierStep, PIER_NAMES, removePier, setPier, upgradePier, type Pier, type PierAccess, type PierError, type PierRules } from "./piers";

const tide = (n: number) => `${n.toLocaleString("en")} TIDE`;

const pierEn = {
  title: "Pier",
  none: "This plot touches the water: a jetty, a pier or a harbour can stand on its shore, next to the house.",
  levels: ["", "Jetty", "Pier", "Harbour"],
  lengths: ["", "1 tile into the water", "2 tiles into the water", "3 tiles with a wide head for boats"],
  privateNote: (d: number) => `Private: only you moor here. Your boat rides from or to this plot cost ${d}% less.`,
  publicNote: (d: number, cap: number) =>
    `Public: anyone may moor. Visitors pay your mooring fee (up to ${cap} TIDE), less the travel tax to the State Treasury. Your own rides still cost ${d}% less.`,
  private: "Private",
  public: "Public",
  fee: "Mooring fee",
  build: (name: string): string => `Build a ${name.toLowerCase()}`,
  upgrade: (name: string): string => `Extend to a ${name.toLowerCase()}`,
  cost: (cost: number, permit: number, h: number) => `${tide(cost)} + permit ${tide(permit)} · ${h === 1 ? "1 hour" : `${h} hours`}`,
  materials: "Wood, concrete and steel from your storehouse are used first and are not charged.",
  save: "Save",
  remove: (n: number) => `Remove the pier (${tide(n)})`,
  confirm: "Tap again to confirm",
  building: (min: number) => `Under construction, ready in ${min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`}`,
  visitorsPublic: (fee: number) => (fee > 0 ? `Public pier · mooring ${tide(fee)}` : "Public pier · free mooring"),
  visitorsPrivate: "Private pier: only the owner moors here.",
  done: "Done",
  errors: {
    session: "Your session ended. Sign in again.",
    not_found: "This plot is not in the land registry yet.",
    not_owner: "Only the owner can build here.",
    not_coastal: "A pier needs a plot by the water.",
    occupied: "This plot already has a pier.",
    nothing_here: "There is no pier here.",
    max_level: "This is already a harbour.",
    building: "Wait until the current work is finished.",
    water_owned: "The pier would reach over water another resident owns.",
    insufficient: "Not enough TIDE. Welcome coins can only buy land.",
    amount: "The fee is above the cap of this pier.",
    param: "Wrong value.",
    network: "The construction office did not answer. Try again.",
  } satisfies Record<PierError, string>,
};
type PierText = typeof pierEn;
const pierVi: PierText = {
  title: "Cầu tàu", none: "Lô này giáp nước: có thể dựng cầu tàu nhỏ, cầu tàu hoặc bến cảng trên bờ, cạnh ngôi nhà.", levels: ["", "Cầu tàu nhỏ", "Cầu tàu", "Bến cảng"],
  lengths: ["", "1 ô ra mặt nước", "2 ô ra mặt nước", "3 ô với đầu rộng cho thuyền"],
  privateNote: (d: number) => `Riêng: chỉ bạn neo ở đây. Chuyến thuyền của bạn đi hoặc tới lô này rẻ hơn ${d}%.`,
  publicNote: (d: number, cap: number) => `Công cộng: ai cũng có thể neo. Khách trả phí neo của bạn (tối đa ${cap} TIDE), trừ thuế đi lại cho Ngân khố Nhà nước. Chuyến của bạn vẫn rẻ hơn ${d}%.`,
  private: "Riêng", public: "Công cộng", fee: "Phí neo", build: (name: string) => `Xây ${name.toLowerCase()}`, upgrade: (name: string) => `Mở rộng thành ${name.toLowerCase()}`,
  cost: (cost: number, permit: number, h: number) => `${tide(cost)} + giấy phép ${tide(permit)} · ${h} giờ`, materials: "Gỗ, bê tông và thép trong kho của bạn được dùng trước và không tính tiền.", save: "Lưu",
  remove: (x: number) => `Dỡ cầu tàu (${tide(x)})`, confirm: "Chạm lần nữa để xác nhận", building: (min: number) => `Đang xây, xong sau ${min < 60 ? `${min} phút` : `${Math.floor(min / 60)} giờ ${min % 60} phút`}`,
  visitorsPublic: (fee: number) => (fee > 0 ? `Cầu tàu công cộng · phí neo ${tide(fee)}` : "Cầu tàu công cộng · neo miễn phí"), visitorsPrivate: "Cầu tàu riêng: chỉ chủ neo ở đây.", done: "Xong",
  errors: { session: "Phiên đã hết hạn. Hãy đăng nhập lại.", not_found: "Lô này chưa có trong sổ địa chính.", not_owner: "Chỉ chủ đất mới được xây ở đây.", not_coastal: "Cầu tàu cần lô giáp nước.", occupied: "Lô này đã có cầu tàu.", nothing_here: "Ở đây không có cầu tàu.", max_level: "Đây đã là bến cảng.", building: "Hãy đợi công việc hiện tại xong.", water_owned: "Cầu tàu sẽ vươn qua mặt nước của cư dân khác.", insufficient: "Không đủ TIDE. Xu chào mừng chỉ dùng mua đất.", amount: "Phí vượt mức tối đa của cầu tàu này.", param: "Giá trị sai.", network: "Văn phòng xây dựng không phản hồi. Hãy thử lại." },
};
const pierZh: PierText = {
  title: "碼頭", none: "這塊地臨水：可以在岸邊、房子旁建棧橋、碼頭或港口。", levels: ["", "棧橋", "碼頭", "港口"],
  lengths: ["", "伸入水中 1 格", "伸入水中 2 格", "3 格，前端寬闊可停船"],
  privateNote: (d: number) => `私人：只有你能在這裡停泊。你往返這塊地的船程便宜 ${d}%。`,
  publicNote: (d: number, cap: number) => `公共：任何人都能停泊。訪客支付你的停泊費（最多 ${cap} TIDE），扣除給國庫的旅行稅。你自己的船程仍便宜 ${d}%。`,
  private: "私人", public: "公共", fee: "停泊費", build: (name: string) => `建造${name}`, upgrade: (name: string) => `擴建為${name}`,
  cost: (cost: number, permit: number, h: number) => `${tide(cost)} + 許可 ${tide(permit)} · ${h} 小時`, materials: "優先使用你倉庫中的木材、混凝土和鋼材，不另收費。", save: "儲存",
  remove: (x: number) => `拆除碼頭（${tide(x)}）`, confirm: "再點一次確認", building: (min: number) => `施工中，${min < 60 ? `${min} 分鐘` : `${Math.floor(min / 60)} 小時 ${min % 60} 分鐘`}後完成`,
  visitorsPublic: (fee: number) => (fee > 0 ? `公共碼頭 · 停泊費 ${tide(fee)}` : "公共碼頭 · 免費停泊"), visitorsPrivate: "私人碼頭：只有地主能在這裡停泊。", done: "完成",
  errors: { session: "登入已過期，請重新登入。", not_found: "這塊地還不在地籍中。", not_owner: "只有地主能在這裡建造。", not_coastal: "碼頭需要臨水的地塊。", occupied: "這塊地已經有碼頭了。", nothing_here: "這裡沒有碼頭。", max_level: "這已經是港口了。", building: "請等目前的工程完成。", water_owned: "碼頭會伸到其他居民擁有的水域。", insufficient: "TIDE 不足。迎新幣只能買地。", amount: "費用超過這座碼頭的上限。", param: "數值錯誤。", network: "建設辦公室沒有回應。請再試一次。" },
};
const pierId: PierText = {
  title: "Dermaga", none: "Petak ini menyentuh air: jeti, dermaga, atau pelabuhan bisa berdiri di pantainya, di samping rumah.", levels: ["", "Jeti", "Dermaga", "Pelabuhan"],
  lengths: ["", "1 petak ke air", "2 petak ke air", "3 petak dengan ujung lebar untuk perahu"],
  privateNote: (d: number) => `Pribadi: hanya kamu yang berlabuh di sini. Perjalanan perahumu dari atau ke petak ini ${d}% lebih murah.`,
  publicNote: (d: number, cap: number) => `Umum: siapa pun boleh berlabuh. Pengunjung membayar biaya labuhmu (hingga ${cap} TIDE), dikurangi pajak perjalanan untuk Kas Negara. Perjalananmu sendiri tetap ${d}% lebih murah.`,
  private: "Pribadi", public: "Umum", fee: "Biaya labuh", build: (name: string) => `Bangun ${name.toLowerCase()}`, upgrade: (name: string) => `Perluas menjadi ${name.toLowerCase()}`,
  cost: (cost: number, permit: number, h: number) => `${tide(cost)} + izin ${tide(permit)} · ${h} jam`, materials: "Kayu, beton, dan baja dari gudangmu dipakai lebih dulu dan tidak ditagih.", save: "Simpan",
  remove: (x: number) => `Bongkar dermaga (${tide(x)})`, confirm: "Ketuk lagi untuk konfirmasi", building: (min: number) => `Sedang dibangun, siap dalam ${min < 60 ? `${min} mnt` : `${Math.floor(min / 60)} j ${min % 60} mnt`}`,
  visitorsPublic: (fee: number) => (fee > 0 ? `Dermaga umum · labuh ${tide(fee)}` : "Dermaga umum · labuh gratis"), visitorsPrivate: "Dermaga pribadi: hanya pemilik yang berlabuh di sini.", done: "Selesai",
  errors: { session: "Sesimu berakhir. Masuk lagi.", not_found: "Petak ini belum ada di daftar tanah.", not_owner: "Hanya pemilik yang bisa membangun di sini.", not_coastal: "Dermaga butuh petak di tepi air.", occupied: "Petak ini sudah punya dermaga.", nothing_here: "Tidak ada dermaga di sini.", max_level: "Ini sudah pelabuhan.", building: "Tunggu sampai pekerjaan sekarang selesai.", water_owned: "Dermaga akan menjulur ke air milik warga lain.", insufficient: "TIDE tidak cukup. Koin sambutan hanya untuk membeli tanah.", amount: "Biaya melebihi batas dermaga ini.", param: "Nilai salah.", network: "Kantor konstruksi tidak menjawab. Coba lagi." },
};
const pierFr: PierText = {
  title: "Ponton", none: "Cette parcelle touche l'eau : une jetée, un ponton ou un port peut se dresser sur sa rive, à côté de la maison.", levels: ["", "Jetée", "Ponton", "Port"],
  lengths: ["", "1 case dans l'eau", "2 cases dans l'eau", "3 cases avec une large tête pour les bateaux"],
  privateNote: (d: number) => `Privé : vous seul amarrez ici. Vos trajets en bateau depuis ou vers cette parcelle coûtent ${d} % de moins.`,
  publicNote: (d: number, cap: number) => `Public : tout le monde peut amarrer. Les visiteurs paient vos frais d'amarrage (jusqu'à ${cap} TIDE), moins la taxe de voyage au Trésor public. Vos propres trajets coûtent toujours ${d} % de moins.`,
  private: "Privé", public: "Public", fee: "Frais d'amarrage", build: (name: string) => `Construire : ${name.toLowerCase()}`, upgrade: (name: string) => `Agrandir : ${name.toLowerCase()}`,
  cost: (cost: number, permit: number, h: number) => `${tide(cost)} + permis ${tide(permit)} · ${h === 1 ? "1 heure" : `${h} heures`}`, materials: "Le bois, le béton et l'acier de votre entrepôt sont utilisés en premier et ne sont pas facturés.", save: "Enregistrer",
  remove: (x: number) => `Retirer le ponton (${tide(x)})`, confirm: "Touchez encore pour confirmer", building: (min: number) => `En construction, prêt dans ${min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`}`,
  visitorsPublic: (fee: number) => (fee > 0 ? `Ponton public · amarrage ${tide(fee)}` : "Ponton public · amarrage gratuit"), visitorsPrivate: "Ponton privé : seul le propriétaire amarre ici.", done: "Terminé",
  errors: { session: "Votre session a expiré. Reconnectez-vous.", not_found: "Cette parcelle n'est pas encore au cadastre.", not_owner: "Seul le propriétaire peut construire ici.", not_coastal: "Un ponton exige une parcelle au bord de l'eau.", occupied: "Cette parcelle a déjà un ponton.", nothing_here: "Il n'y a pas de ponton ici.", max_level: "C'est déjà un port.", building: "Attendez la fin des travaux en cours.", water_owned: "Le ponton s'avancerait sur une eau appartenant à un autre résident.", insufficient: "Pas assez de TIDE. Les pièces de bienvenue servent seulement aux terrains.", amount: "Les frais dépassent le plafond de ce ponton.", param: "Valeur incorrecte.", network: "Le bureau de construction n'a pas répondu. Réessayez." },
};
const pierBg: PierText = {
  title: "Кей", none: "Този парцел опира до водата: на брега му, до къщата, може да стои мостче, кей или пристанище.", levels: ["", "Мостче", "Кей", "Пристанище"],
  lengths: ["", "1 поле във водата", "2 полета във водата", "3 полета с широк край за лодки"],
  privateNote: (d: number) => `Частен: само вие акостирате тук. Пътуванията ви с лодка от или до този парцел струват с ${d}% по-малко.`,
  publicNote: (d: number, cap: number) => `Обществен: всеки може да акостира. Посетителите плащат вашата такса за акостиране (до ${cap} TIDE) минус данъка за пътуване към Държавната хазна. Вашите собствени пътувания пак струват с ${d}% по-малко.`,
  private: "Частен", public: "Обществен", fee: "Такса за акостиране", build: (name: string) => `Построй: ${name.toLowerCase()}`, upgrade: (name: string) => `Разшири до: ${name.toLowerCase()}`,
  cost: (cost: number, permit: number, h: number) => `${tide(cost)} + разрешително ${tide(permit)} · ${h === 1 ? "1 час" : `${h} часа`}`, materials: "Дървото, бетонът и стоманата от склада ви се използват първо и не се плащат.", save: "Запази",
  remove: (x: number) => `Премахни кея (${tide(x)})`, confirm: "Докоснете пак за потвърждение", building: (min: number) => `В строеж, готово след ${min < 60 ? `${min} мин` : `${Math.floor(min / 60)} ч ${min % 60} мин`}`,
  visitorsPublic: (fee: number) => (fee > 0 ? `Обществен кей · акостиране ${tide(fee)}` : "Обществен кей · безплатно акостиране"), visitorsPrivate: "Частен кей: само собственикът акостира тук.", done: "Готово",
  errors: { session: "Сесията ви приключи. Влезте отново.", not_found: "Този парцел още не е в имотния регистър.", not_owner: "Само собственикът може да строи тук.", not_coastal: "Кеят изисква парцел край водата.", occupied: "Този парцел вече има кей.", nothing_here: "Тук няма кей.", max_level: "Това вече е пристанище.", building: "Изчакайте текущата работа да завърши.", water_owned: "Кеят би навлязъл във вода, която притежава друг жител.", insufficient: "Няма достатъчно TIDE. С приветствените монети може да се купува само земя.", amount: "Таксата е над тавана за този кей.", param: "Грешна стойност.", network: "Строителната служба не отговори. Опитайте отново." },
};
const pierIt: PierText = {
  title: "Molo", none: "Questo lotto tocca l'acqua: sulla sua riva, accanto alla casa, può sorgere una passerella, un molo o un porto.", levels: ["", "Passerella", "Molo", "Porto"],
  lengths: ["", "1 casella nell'acqua", "2 caselle nell'acqua", "3 caselle con una testa larga per le barche"],
  privateNote: (d: number) => `Privato: solo tu ormeggi qui. I tuoi viaggi in barca da o verso questo lotto costano il ${d}% in meno.`,
  publicNote: (d: number, cap: number) => `Pubblico: chiunque può ormeggiare. I visitatori pagano la tua tariffa di ormeggio (fino a ${cap} TIDE), meno la tassa di viaggio al Tesoro dello Stato. I tuoi viaggi costano sempre il ${d}% in meno.`,
  private: "Privato", public: "Pubblico", fee: "Tariffa di ormeggio", build: (name: string) => `Costruisci: ${name.toLowerCase()}`, upgrade: (name: string) => `Amplia a: ${name.toLowerCase()}`,
  cost: (cost: number, permit: number, h: number) => `${tide(cost)} + permesso ${tide(permit)} · ${h === 1 ? "1 ora" : `${h} ore`}`, materials: "Legname, cemento e acciaio del tuo deposito si usano per primi e non si pagano.", save: "Salva",
  remove: (x: number) => `Rimuovi il molo (${tide(x)})`, confirm: "Tocca di nuovo per confermare", building: (min: number) => `In costruzione, pronto tra ${min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`}`,
  visitorsPublic: (fee: number) => (fee > 0 ? `Molo pubblico · ormeggio ${tide(fee)}` : "Molo pubblico · ormeggio gratuito"), visitorsPrivate: "Molo privato: solo il proprietario ormeggia qui.", done: "Fatto",
  errors: { session: "La tua sessione è scaduta. Accedi di nuovo.", not_found: "Questo lotto non è ancora nel catasto.", not_owner: "Solo il proprietario può costruire qui.", not_coastal: "Un molo richiede un lotto sull'acqua.", occupied: "Questo lotto ha già un molo.", nothing_here: "Qui non c'è nessun molo.", max_level: "È già un porto.", building: "Aspetta che i lavori in corso siano finiti.", water_owned: "Il molo entrerebbe in acque di un altro residente.", insufficient: "TIDE insufficienti. Le monete di benvenuto servono solo per comprare terreno.", amount: "La tariffa supera il limite di questo molo.", param: "Valore errato.", network: "L'ufficio costruzioni non ha risposto. Riprova." },
};
const pierDe: PierText = {
  title: "Anleger", none: "Dieses Grundstück berührt das Wasser: An seinem Ufer, neben dem Haus, kann ein Steg, ein Pier oder ein Hafen entstehen.", levels: ["", "Steg", "Pier", "Hafen"],
  lengths: ["", "1 Feld ins Wasser", "2 Felder ins Wasser", "3 Felder mit breitem Kopf für Boote"],
  privateNote: (d: number) => `Privat: Nur du legst hier an. Deine Bootsfahrten von oder zu diesem Grundstück kosten ${d}% weniger.`,
  publicNote: (d: number, cap: number) => `Öffentlich: Jeder kann anlegen. Besucher zahlen deine Anlegegebühr (bis zu ${cap} TIDE), abzüglich der Reisesteuer an die Staatskasse. Deine eigenen Fahrten kosten immer ${d}% weniger.`,
  private: "Privat", public: "Öffentlich", fee: "Anlegegebühr", build: (name: string) => `Bauen: ${name}`, upgrade: (name: string) => `Ausbauen zu: ${name}`,
  cost: (cost: number, permit: number, h: number) => `${tide(cost)} + Genehmigung ${tide(permit)} · ${h === 1 ? "1 Stunde" : `${h} Stunden`}`, materials: "Holz, Beton und Stahl aus deinem Lager werden zuerst verwendet und nicht bezahlt.", save: "Speichern",
  remove: (x: number) => `Anleger entfernen (${tide(x)})`, confirm: "Zum Bestätigen nochmal tippen", building: (min: number) => `Im Bau, fertig in ${min < 60 ? `${min} Min.` : `${Math.floor(min / 60)} Std. ${min % 60} Min.`}`,
  visitorsPublic: (fee: number) => (fee > 0 ? `Öffentlicher Anleger · Anlegen ${tide(fee)}` : "Öffentlicher Anleger · Anlegen gratis"), visitorsPrivate: "Privater Anleger: Nur der Besitzer legt hier an.", done: "Erledigt",
  errors: { session: "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.", not_found: "Dieses Grundstück steht noch nicht im Kataster.", not_owner: "Nur der Besitzer kann hier bauen.", not_coastal: "Ein Anleger braucht ein Grundstück am Wasser.", occupied: "Dieses Grundstück hat schon einen Anleger.", nothing_here: "Hier gibt es keinen Anleger.", max_level: "Das ist schon ein Hafen.", building: "Warte, bis die laufenden Arbeiten fertig sind.", water_owned: "Der Anleger würde in das Wasser eines anderen Bewohners ragen.", insufficient: "Nicht genug TIDE. Willkommensmünzen sind nur für den Landkauf.", amount: "Die Gebühr übersteigt das Limit dieses Anlegers.", param: "Falscher Wert.", network: "Das Bauamt hat nicht geantwortet. Versuch es erneut." },
};
const pierAr: PierText = {
  title: "المرسى", none: "هذه القطعة تلامس الماء: على شاطئها، بجوار المنزل، يمكن أن يقوم ممشى خشبي أو رصيف أو ميناء.", levels: ["", "ممشى خشبي", "رصيف", "ميناء"],
  lengths: ["", "خانة واحدة في الماء", "خانتان في الماء", "3 خانات برأس عريض للقوارب"],
  privateNote: (d: number) => `خاص: أنت وحدك ترسو هنا. رحلاتك بالقارب من هذه القطعة أو إليها أرخص بنسبة ${d}%.`,
  publicNote: (d: number, cap: number) => `عام: يمكن لأي أحد أن يرسو. الزوار يدفعون رسوم الرسو التي تحددها (حتى ${cap} TIDE)، ناقص ضريبة السفر لخزينة الدولة. رحلاتك أنت أرخص دائمًا بنسبة ${d}%.`,
  private: "خاص", public: "عام", fee: "رسوم الرسو", build: (name: string) => `ابنِ: ${name}`, upgrade: (name: string) => `طوّر إلى: ${name}`,
  cost: (cost: number, permit: number, h: number) => `${tide(cost)} + ترخيص ${tide(permit)} · ${h === 1 ? "ساعة واحدة" : `${h} ساعات`}`, materials: "الخشب والخرسانة والفولاذ من مخزنك تُستخدم أولًا ولا تُدفع.", save: "حفظ",
  remove: (x: number) => `أزل المرسى (${tide(x)})`, confirm: "المس مرة أخرى للتأكيد", building: (min: number) => `قيد البناء، جاهز بعد ${min < 60 ? `${min} د` : `${Math.floor(min / 60)} س ${min % 60} د`}`,
  visitorsPublic: (fee: number) => (fee > 0 ? `مرسى عام · الرسو ${tide(fee)}` : "مرسى عام · الرسو مجاني"), visitorsPrivate: "مرسى خاص: المالك وحده يرسو هنا.", done: "تم",
  errors: { session: "انتهت جلستك. يُرجى تسجيل الدخول مرة أخرى.", not_found: "هذه القطعة ليست في سجل الأراضي بعد.", not_owner: "المالك وحده يمكنه البناء هنا.", not_coastal: "المرسى يحتاج قطعة على الماء.", occupied: "لهذه القطعة مرسى بالفعل.", nothing_here: "لا يوجد مرسى هنا.", max_level: "إنه ميناء بالفعل.", building: "انتظر حتى ينتهي العمل الجاري.", water_owned: "المرسى سيدخل مياه مقيم آخر.", insufficient: "لا توجد TIDE كافية. العملات الترحيبية لشراء الأرض فقط.", amount: "الرسوم تتجاوز حد هذا المرسى.", param: "قيمة خاطئة.", network: "مكتب البناء لم يستجب. حاول مرة أخرى." },
};
const pierRegistry: Partial<Record<Language, PierText>> = { en: pierEn, vi: pierVi, zh: pierZh, id: pierId, fr: pierFr, bg: pierBg, it: pierIt, de: pierDe, ar: pierAr };
export const pierStrings = (l: Language): PierText => pierRegistry[l] ?? pierEn;
/** English texts, kept for older callers. */
export const pierText = pierEn;

interface Props {
  world: World;
  plot: Plot;
  pier: Pier | null;
  rules: PierRules;
  yours: boolean;
  session: string | null;
  /** Show this level on the plot while choosing. */
  onPreview: (level: number | null) => void;
  onChanged: () => Promise<void>;
}

/** Jetty, pier or harbour on a plot by the water: build, extend, private or public, mooring fee. */
export default function PierPanel({ world, plot, pier, rules, yours, session, onPreview, onChanged }: Props) {
  const { language } = useLanguage();
  const t = pierStrings(language);
  const [busy, setBusy] = useState(false);
  const [arm, setArm] = useState<string | null>(null);
  const [access, setAccess] = useState<PierAccess>(pier?.access ?? "private");
  const [fee, setFee] = useState<number>(pier?.fee ?? 0);
  if (!pierSite(world, plot)) return null;
  const disc = rules.params.pier_own_discount_pct ?? 50;
  const now = Date.now() / 1000;
  const working = !!pier && pier.readyAt > now;

  if (!yours) {
    if (!pier) return null;
    return (
      <section className="space-y-1 rounded-lg border border-border p-3 text-sm">
        <h3 className="flex items-center gap-1.5 font-semibold">
          <Anchor className="h-4 w-4 text-sky-300" />
          {t.levels[pier.level]}
        </h3>
        <p className="text-xs text-muted-foreground">{pier.access === "public" ? t.visitorsPublic(pier.fee) : t.visitorsPrivate}</p>
      </section>
    );
  }

  const nextLevel = pier ? (pier.level < 3 ? pier.level + 1 : null) : 1;
  const step = nextLevel ? pierStep(nextLevel, rules) : null;
  const cap = pierStep(pier?.level ?? nextLevel ?? 1, rules).cap;
  const go = async (key: string, f: () => Promise<{ ok: boolean; error?: PierError }>) => {
    if (arm !== key) {
      setArm(key);
      return;
    }
    setArm(null);
    setBusy(true);
    const r = await f();
    setBusy(false);
    if (!r.ok) toast.error(t.errors[r.error ?? "network"]);
    else toast.success(t.done);
    onPreview(null);
    await onChanged();
  };

  return (
    <section id="plot-pier" className="space-y-2.5 rounded-lg border border-sky-400/40 bg-sky-400/5 p-3">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold">
        <Anchor className="h-4 w-4 text-sky-300" />
        {pier ? t.levels[pier.level] : t.title}
      </h3>
      {!pier && <p className="text-xs text-muted-foreground">{t.none}</p>}
      {working && <p className="text-xs text-amber-200">{t.building(Math.max(1, Math.ceil((pier!.readyAt - now) / 60)))}</p>}

      {/* who may moor */}
      <div className="grid grid-cols-2 gap-1.5">
        {(["private", "public"] as const).map((a) => (
          <button
            key={a}
            onClick={() => setAccess(a)}
            aria-pressed={access === a}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-md border text-sm ${access === a ? "border-sky-300 bg-sky-400/20 text-sky-100" : "border-border text-muted-foreground"}`}
          >
            {a === "private" ? <Lock className="h-3.5 w-3.5" /> : <Users className="h-3.5 w-3.5" />}
            {a === "private" ? t.private : t.public}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{access === "private" ? t.privateNote(disc) : t.publicNote(disc, cap)}</p>
      {access === "public" && (
        <label className="flex items-center justify-between gap-2 text-sm">
          <span>{t.fee}</span>
          <span className="flex items-center gap-1.5">
            <input
              type="number"
              min={0}
              max={cap}
              value={fee}
              onChange={(e) => setFee(Math.max(0, Math.min(cap, Math.floor(Number(e.target.value) || 0))))}
              className="h-8 w-16 rounded-md border border-border bg-background px-2 text-right"
            />
            TIDE
          </span>
        </label>
      )}
      {pier && (access !== pier.access || (access === "public" && fee !== pier.fee)) && (
        <button
          disabled={busy || !session}
          onClick={() => void go("set", () => setPier(session!, plot.id, access, access === "public" ? fee : 0))}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-sky-400 text-sm font-semibold text-black hover:bg-sky-300 disabled:opacity-50"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {arm === "set" ? t.confirm : t.save}
        </button>
      )}

      {/* build or extend */}
      {nextLevel && step && (
        <div className="space-y-1.5" onMouseEnter={() => onPreview(nextLevel)} onMouseLeave={() => onPreview(null)}>
          <button
            disabled={busy || !session || working}
            onClick={() => {
              onPreview(nextLevel);
              void go("build", () => (pier ? upgradePier(session!, plot.id) : buildPier(session!, plot.id, access, access === "public" ? fee : 0)));
            }}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-sky-400 text-sm font-semibold text-black hover:bg-sky-300 disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {arm === "build" ? t.confirm : pier ? t.upgrade(t.levels[nextLevel]) : t.build(t.levels[nextLevel])}
          </button>
          <p className="text-xs text-muted-foreground">
            {t.lengths[nextLevel]} · {t.cost(step.cost, step.permit, step.hours)}
          </p>
          <p className="text-xs text-amber-200/90">
            {t.materials}{" "}
            <Link to="/industry" className="underline">
              Industry
            </Link>
          </p>
        </div>
      )}
      {pier && (
        <button
          disabled={busy || !session}
          onClick={() => void go("remove", () => removePier(session!, plot.id))}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-rose-400/50 text-sm text-rose-200 hover:bg-rose-400/10 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
          {arm === "remove" ? t.confirm : t.remove(rules.params.pier_remove_cost ?? 20)}
        </button>
      )}
    </section>
  );
}
