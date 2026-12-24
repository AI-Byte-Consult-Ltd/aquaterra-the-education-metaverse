import { useState } from "react";
import { Anchor, Loader2, Lock, Trash2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import type { Language } from "@/i18n/translations";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Plot, World } from "@/game/world/generator";
import { buildPier, pierSite, pierStep, PIER_NAMES, removePier, setPier, upgradePier, type Pier, type PierAccess, type PierError, type PierRules } from "./piers";
import { th as pierTh } from "./pier.th";
import { tr as pierTr } from "./pier.tr";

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
export type PierText = typeof pierEn;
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
const pierEs: PierText = {
  title: "Muelle", none: "Esta parcela toca el agua: en su orilla puede haber un embarcadero, un muelle o un puerto, junto a la casa.", levels: ["", "Embarcadero", "Muelle", "Puerto"],
  lengths: ["", "1 casilla sobre el agua", "2 casillas sobre el agua", "3 casillas con una plataforma ancha para barcos"],
  privateNote: (d) => `Privado: solo tú amarras aquí. Tus viajes en bote desde o hacia esta parcela cuestan un ${d}% menos.`,
  publicNote: (d, cap) => `Público: cualquiera puede amarrar. Los visitantes pagan tu tarifa de amarre (hasta ${cap} TIDE), menos el impuesto de viaje al Tesoro del Estado. Tus propios viajes siguen costando un ${d}% menos.`,
  private: "Privado", public: "Público", fee: "Tarifa de amarre", build: (name) => `Construir: ${name.toLowerCase()}`, upgrade: (name) => `Ampliar a ${name.toLowerCase()}`,
  cost: (cost, permit, h) => `${tide(cost)} + permiso ${tide(permit)} · ${h === 1 ? "1 hora" : `${h} horas`}`, materials: "Primero se usan la madera, el concreto y el acero de tu almacén, sin cobro.", save: "Guardar",
  remove: (n) => `Quitar el muelle (${tide(n)})`, confirm: "Toca otra vez para confirmar", building: (min) => `En construcción, listo en ${min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`}`,
  visitorsPublic: (fee) => (fee > 0 ? `Muelle público · amarre ${tide(fee)}` : "Muelle público · amarre gratis"), visitorsPrivate: "Muelle privado: solo amarra aquí el dueño.", done: "Hecho",
  errors: { session: "Tu sesión terminó. Inicia sesión de nuevo.", not_found: "Esta parcela aún no está en el registro de terrenos.", not_owner: "Solo el dueño puede construir aquí.", not_coastal: "Un muelle necesita una parcela junto al agua.", occupied: "Esta parcela ya tiene un muelle.", nothing_here: "Aquí no hay ningún muelle.", max_level: "Ya es un puerto.", building: "Espera a que termine la obra actual.", water_owned: "El muelle llegaría a aguas de otro residente.", insufficient: "No tienes suficiente TIDE. Las monedas de bienvenida solo sirven para comprar terreno.", amount: "La tarifa supera el límite de este muelle.", param: "Valor incorrecto.", network: "La oficina de obras no respondió. Inténtalo de nuevo." },
};

const pierPt: PierText = {
  title: "Píer", none: "Este lote toca a água: na margem cabe um trapiche, um píer ou um porto, ao lado da casa.", levels: ["", "Trapiche", "Píer", "Porto"],
  lengths: ["", "1 quadro sobre a água", "2 quadros sobre a água", "3 quadros com uma plataforma larga para barcos"],
  privateNote: (d) => `Privado: só você atraca aqui. Suas viagens de barco de ou para este lote custam ${d}% menos.`,
  publicNote: (d, cap) => `Público: qualquer um pode atracar. Os visitantes pagam sua taxa de atracação (até ${cap} TIDE), menos o imposto de viagem para o Tesouro do Estado. Suas próprias viagens continuam custando ${d}% menos.`,
  private: "Privado", public: "Público", fee: "Taxa de atracação", build: (name) => `Construir: ${name.toLowerCase()}`, upgrade: (name) => `Ampliar para ${name.toLowerCase()}`,
  cost: (cost, permit, h) => `${tide(cost)} + licença ${tide(permit)} · ${h === 1 ? "1 hora" : `${h} horas`}`, materials: "Madeira, concreto e aço do seu armazém são usados primeiro e não são cobrados.", save: "Salvar",
  remove: (n) => `Remover o píer (${tide(n)})`, confirm: "Toque de novo para confirmar", building: (min) => `Em construção, pronto em ${min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`}`,
  visitorsPublic: (fee) => (fee > 0 ? `Píer público · atracação ${tide(fee)}` : "Píer público · atracação grátis"), visitorsPrivate: "Píer privado: só o dono atraca aqui.", done: "Pronto",
  errors: { session: "Sua sessão terminou. Entre novamente.", not_found: "Este lote ainda não está no registro de terrenos.", not_owner: "Só o dono pode construir aqui.", not_coastal: "Um píer precisa de um lote junto à água.", occupied: "Este lote já tem um píer.", nothing_here: "Não há píer aqui.", max_level: "Isto já é um porto.", building: "Espere a obra atual terminar.", water_owned: "O píer avançaria sobre água de outro morador.", insufficient: "TIDE insuficiente. As moedas de boas-vindas só servem para comprar terreno.", amount: "A taxa está acima do limite deste píer.", param: "Valor incorreto.", network: "O escritório de obras não respondeu. Tente de novo." },
};

const pierJa: PierText = {
  title: "桟橋", none: "この区画は水に面しています。岸には家と並べて、小桟橋、桟橋、港を造れます。", levels: ["", "小桟橋", "桟橋", "港"],
  lengths: ["", "水上へ1マス", "水上へ2マス", "3マス、先端は船用の広い台"],
  privateNote: (d) => `非公開: ここに停められるのはあなただけです。この区画を発着する船の運賃が${d}%安くなります。`,
  publicNote: (d, cap) => `公開: 誰でも停められます。訪問者が払う係留料(上限${cap} TIDE)から、国庫への旅行税を引いた額が入ります。自分の運賃は引き続き${d}%安くなります。`,
  private: "非公開", public: "公開", fee: "係留料", build: (name) => `${name}を造る`, upgrade: (name) => `${name}に拡張`,
  cost: (cost, permit, h) => `${tide(cost)} + 許可料${tide(permit)} · ${h}時間`, materials: "倉庫の木材、コンクリート、鋼を先に使い、その分は請求されません。", save: "保存",
  remove: (n) => `桟橋を撤去(${tide(n)})`, confirm: "もう一度タップして確定", building: (min) => `建設中、完成まで${min < 60 ? `${min}分` : `${Math.floor(min / 60)}時間${min % 60}分`}`,
  visitorsPublic: (fee) => (fee > 0 ? `公開の桟橋 · 係留料${tide(fee)}` : "公開の桟橋 · 係留無料"), visitorsPrivate: "非公開の桟橋: 停められるのは所有者だけです。", done: "完了",
  errors: { session: "セッションが終了しました。もう一度サインインしてください。", not_found: "この区画はまだ土地登記所に登録されていません。", not_owner: "ここに建てられるのは所有者だけです。", not_coastal: "桟橋には水辺の区画が必要です。", occupied: "この区画にはすでに桟橋があります。", nothing_here: "ここに桟橋はありません。", max_level: "すでに港です。", building: "現在の工事が終わるまでお待ちください。", water_owned: "桟橋がほかの住民の水域にかかってしまいます。", insufficient: "TIDEが足りません。ウェルカムコインは土地の購入にだけ使えます。", amount: "料金がこの桟橋の上限を超えています。", param: "値が正しくありません。", network: "建設事務所から応答がありません。もう一度お試しください。" },
};

const pierKo: PierText = {
  title: "부두", none: "이 부지는 물에 닿아 있습니다. 물가에 집과 나란히 선착장, 부두, 항구를 지을 수 있습니다.", levels: ["", "선착장", "부두", "항구"],
  lengths: ["", "물 위로 1칸", "물 위로 2칸", "3칸, 끝에 배를 위한 넓은 자리"],
  privateNote: (d) => `비공개: 나만 배를 댈 수 있습니다. 이 부지를 오가는 배 요금이 ${d}% 저렴해집니다.`,
  publicNote: (d, cap) => `공개: 누구나 배를 댈 수 있습니다. 방문자는 정박료(최대 ${cap} TIDE)를 내고, 그중 여행세는 국고로 갑니다. 내 이동은 그대로 ${d}% 저렴합니다.`,
  private: "비공개", public: "공개", fee: "정박료", build: (name) => `${name} 짓기`, upgrade: (name) => `${name}(으)로 넓히기`,
  cost: (cost, permit, h) => `${tide(cost)} + 허가료 ${tide(permit)} · ${h}시간`, materials: "창고의 목재, 콘크리트, 강철을 먼저 쓰며 그만큼은 비용이 없습니다.", save: "저장",
  remove: (n) => `부두 철거(${tide(n)})`, confirm: "확인하려면 다시 탭하세요", building: (min) => `건설 중, 완공까지 ${min < 60 ? `${min}분` : `${Math.floor(min / 60)}시간 ${min % 60}분`}`,
  visitorsPublic: (fee) => (fee > 0 ? `공개 부두 · 정박료 ${tide(fee)}` : "공개 부두 · 무료 정박"), visitorsPrivate: "비공개 부두: 소유자만 배를 댈 수 있습니다.", done: "완료",
  errors: { session: "세션이 종료되었습니다. 다시 로그인하세요.", not_found: "이 부지는 아직 토지 등기소에 없습니다.", not_owner: "주인만 여기에 지을 수 있습니다.", not_coastal: "부두를 지으려면 물가의 부지가 필요합니다.", occupied: "이 부지에는 이미 부두가 있습니다.", nothing_here: "여기에는 부두가 없습니다.", max_level: "이미 항구입니다.", building: "지금 공사가 끝날 때까지 기다리세요.", water_owned: "부두가 다른 주민이 소유한 물 위로 뻗게 됩니다.", insufficient: "TIDE가 부족합니다. 환영 코인은 토지를 살 때만 쓸 수 있습니다.", amount: "요금이 이 부두의 한도를 넘습니다.", param: "값이 올바르지 않습니다.", network: "건설 사무소가 응답하지 않습니다. 다시 시도하세요." },
};

const pierRegistry: Partial<Record<Language, PierText>> = { en: pierEn, vi: pierVi, zh: pierZh, id: pierId, fr: pierFr, bg: pierBg, it: pierIt, de: pierDe, ar: pierAr, es: pierEs, pt: pierPt, ja: pierJa, ko: pierKo, th: pierTh, tr: pierTr };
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
