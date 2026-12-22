/** Texts of the votes on residents' ideas. */
import type { Language } from "@/i18n/translations";
import type { VoteError } from "./votes";

const n = (v: number) => v.toLocaleString("en");

export interface VoteStrings {
  title: string;
  question: string;
  rule: string;
  yes: string;
  no: string;
  later: string;
  until: (date: string) => string;
  by: (name: string) => string;
  thanks: string;
  tally: (yes: number, no: number) => string;
  resultTitle: string;
  passed: string;
  failed: string;
  pill: string;
  close: string;
  all: string;
  signIn: string;
  open: string;
  opened: string;
  errors: Record<VoteError, string>;
}

const en: VoteStrings = {
  title: "Residents vote", question: "Should this come to AquaTerra?", rule: "One resident, one vote. If most vote for it, we build it.",
  yes: "For", no: "Against", later: "Later", until: (d) => `Voting ends ${d}`, by: (a) => `Idea by ${a}`,
  thanks: "Your vote counts. Thank you!", tally: (y, a) => `${n(y)} for · ${n(a)} against`,
  resultTitle: "The residents have decided", passed: "Most voted for it. We are building it.", failed: "There was no majority for it, so it will not be built.",
  pill: "Vote on an idea", close: "Close", all: "All ideas", signIn: "Sign in to vote", open: "Put to the vote for 7 days", opened: "Residents can vote now.",
  errors: { session: "Please sign in again.", closed: "This vote is over.", voted: "You have already voted.", voting: "The vote is already open.", council: "Only Council members open a vote.", not_found: "This vote is gone.", network: "No connection. Please try again." },
};
const vi: VoteStrings = {
  title: "Cư dân bỏ phiếu", question: "Có nên đưa ý tưởng này vào AquaTerra không?", rule: "Mỗi cư dân một phiếu. Nếu đa số đồng ý, chúng tôi sẽ xây dựng.",
  yes: "Đồng ý", no: "Phản đối", later: "Để sau", until: (d) => `Bỏ phiếu đến ${d}`, by: (a) => `Ý tưởng của ${a}`,
  thanks: "Phiếu của bạn đã được ghi nhận. Cảm ơn bạn!", tally: (y, a) => `${n(y)} đồng ý · ${n(a)} phản đối`,
  resultTitle: "Cư dân đã quyết định", passed: "Đa số đồng ý. Chúng tôi đang xây dựng.", failed: "Không đủ đa số nên ý tưởng sẽ không được xây dựng.",
  pill: "Bỏ phiếu cho ý tưởng", close: "Đóng", all: "Tất cả ý tưởng", signIn: "Đăng nhập để bỏ phiếu", open: "Đưa ra bỏ phiếu trong 7 ngày", opened: "Cư dân đã có thể bỏ phiếu.",
  errors: { session: "Vui lòng đăng nhập lại.", closed: "Cuộc bỏ phiếu đã kết thúc.", voted: "Bạn đã bỏ phiếu rồi.", voting: "Cuộc bỏ phiếu đang diễn ra.", council: "Chỉ thành viên Hội đồng mới mở được bỏ phiếu.", not_found: "Cuộc bỏ phiếu này không còn nữa.", network: "Không có kết nối. Vui lòng thử lại." },
};
const zh: VoteStrings = {
  title: "居民投票", question: "要把這個想法帶進 AquaTerra 嗎？", rule: "每位居民一票。多數贊成，我們就會建造。",
  yes: "贊成", no: "反對", later: "稍後", until: (d) => `投票截止：${d}`, by: (a) => `${a} 的想法`,
  thanks: "你的一票已計入，謝謝！", tally: (y, a) => `${n(y)} 票贊成 · ${n(a)} 票反對`,
  resultTitle: "居民已作出決定", passed: "多數贊成，我們正在建造。", failed: "贊成票未過半數，因此不會建造。",
  pill: "為想法投票", close: "關閉", all: "所有想法", signIn: "登入後投票", open: "交付投票 7 天", opened: "居民現在可以投票了。",
  errors: { session: "請重新登入。", closed: "投票已結束。", voted: "你已經投過票了。", voting: "投票已經開始。", council: "只有議會成員可以發起投票。", not_found: "這項投票已不存在。", network: "沒有連線，請再試一次。" },
};
const id: VoteStrings = {
  title: "Warga memilih", question: "Haruskah ide ini hadir di AquaTerra?", rule: "Satu warga, satu suara. Jika mayoritas setuju, kami membangunnya.",
  yes: "Setuju", no: "Tolak", later: "Nanti", until: (d) => `Pemungutan suara sampai ${d}`, by: (a) => `Ide dari ${a}`,
  thanks: "Suaramu sudah dihitung. Terima kasih!", tally: (y, a) => `${n(y)} setuju · ${n(a)} menolak`,
  resultTitle: "Warga sudah memutuskan", passed: "Mayoritas setuju. Kami sedang membangunnya.", failed: "Tidak ada mayoritas, jadi ide ini tidak dibangun.",
  pill: "Pilih sebuah ide", close: "Tutup", all: "Semua ide", signIn: "Masuk untuk memilih", open: "Ajukan pemungutan suara 7 hari", opened: "Warga sekarang bisa memilih.",
  errors: { session: "Silakan masuk lagi.", closed: "Pemungutan suara sudah selesai.", voted: "Kamu sudah memilih.", voting: "Pemungutan suara sudah dibuka.", council: "Hanya anggota Dewan yang membuka pemungutan suara.", not_found: "Pemungutan suara ini sudah tidak ada.", network: "Tidak ada koneksi. Coba lagi." },
};
const fr: VoteStrings = {
  title: "Les résidents votent", question: "Faut-il l'ajouter à AquaTerra ?", rule: "Un résident, une voix. Si la majorité est pour, nous le construisons.",
  yes: "Pour", no: "Contre", later: "Plus tard", until: (d) => `Vote ouvert jusqu'au ${d}`, by: (a) => `Idée de ${a}`,
  thanks: "Votre voix compte. Merci !", tally: (y, a) => `${n(y)} pour · ${n(a)} contre`,
  resultTitle: "Les résidents ont décidé", passed: "La majorité est pour. Nous le construisons.", failed: "Pas de majorité pour : l'idée ne sera pas construite.",
  pill: "Voter pour une idée", close: "Fermer", all: "Toutes les idées", signIn: "Connectez-vous pour voter", open: "Soumettre au vote pendant 7 jours", opened: "Les résidents peuvent voter.",
  errors: { session: "Veuillez vous reconnecter.", closed: "Ce vote est terminé.", voted: "Vous avez déjà voté.", voting: "Le vote est déjà ouvert.", council: "Seuls les membres du Conseil ouvrent un vote.", not_found: "Ce vote n'existe plus.", network: "Pas de connexion. Réessayez." },
};
const it: VoteStrings = {
  title: "I residenti votano", question: "La portiamo in AquaTerra?", rule: "Un residente, un voto. Se la maggioranza è a favore, la costruiamo.",
  yes: "A favore", no: "Contro", later: "Più tardi", until: (d) => `Si vota fino al ${d}`, by: (a) => `Idea di ${a}`,
  thanks: "Il tuo voto conta. Grazie!", tally: (y, a) => `${n(y)} a favore · ${n(a)} contro`,
  resultTitle: "I residenti hanno deciso", passed: "La maggioranza è a favore. La stiamo costruendo.", failed: "Non c'è stata una maggioranza a favore, quindi non sarà costruita.",
  pill: "Vota un'idea", close: "Chiudi", all: "Tutte le idee", signIn: "Accedi per votare", open: "Metti ai voti per 7 giorni", opened: "Ora i residenti possono votare.",
  errors: { session: "Accedi di nuovo.", closed: "Questa votazione è finita.", voted: "Hai già votato.", voting: "La votazione è già aperta.", council: "Solo i membri del Consiglio aprono una votazione.", not_found: "Questa votazione non c'è più.", network: "Nessuna connessione. Riprova." },
};
const de: VoteStrings = {
  title: "Die Bewohner stimmen ab", question: "Soll das nach AquaTerra kommen?", rule: "Jeder Bewohner hat eine Stimme. Ist die Mehrheit dafür, bauen wir es.",
  yes: "Dafür", no: "Dagegen", later: "Später", until: (d) => `Abstimmung bis ${d}`, by: (a) => `Idee von ${a}`,
  thanks: "Deine Stimme zählt. Danke!", tally: (y, a) => `${n(y)} dafür · ${n(a)} dagegen`,
  resultTitle: "Die Bewohner haben entschieden", passed: "Die Mehrheit ist dafür. Wir bauen es.", failed: "Es gab keine Mehrheit dafür, also wird es nicht gebaut.",
  pill: "Über eine Idee abstimmen", close: "Schließen", all: "Alle Ideen", signIn: "Zum Abstimmen anmelden", open: "7 Tage zur Abstimmung stellen", opened: "Die Bewohner können jetzt abstimmen.",
  errors: { session: "Bitte melde dich erneut an.", closed: "Diese Abstimmung ist beendet.", voted: "Du hast schon abgestimmt.", voting: "Die Abstimmung läuft schon.", council: "Nur Ratsmitglieder starten eine Abstimmung.", not_found: "Diese Abstimmung gibt es nicht mehr.", network: "Keine Verbindung. Versuch es erneut." },
};
const ar: VoteStrings = {
  title: "السكان يصوّتون", question: "هل نضيف هذه الفكرة إلى AquaTerra؟", rule: "لكل ساكن صوت واحد. إذا وافقت الأغلبية فسنبنيها.",
  yes: "موافق", no: "معارض", later: "لاحقًا", until: (d) => `ينتهي التصويت في ${d}`, by: (a) => `فكرة ${a}`,
  thanks: "تم احتساب صوتك. شكرًا لك!", tally: (y, a) => `${n(y)} موافق · ${n(a)} معارض`,
  resultTitle: "قرّر السكان", passed: "وافقت الأغلبية. نحن نبنيها الآن.", failed: "لم توافق الأغلبية، لذلك لن تُبنى.",
  pill: "صوّت على فكرة", close: "إغلاق", all: "كل الأفكار", signIn: "سجّل الدخول للتصويت", open: "اطرحها للتصويت لمدة 7 أيام", opened: "يمكن للسكان التصويت الآن.",
  errors: { session: "يرجى تسجيل الدخول مجددًا.", closed: "انتهى هذا التصويت.", voted: "لقد صوّتَّ من قبل.", voting: "التصويت مفتوح بالفعل.", council: "أعضاء المجلس فقط يفتحون التصويت.", not_found: "لم يعد هذا التصويت موجودًا.", network: "لا يوجد اتصال. حاول مرة أخرى." },
};
const bg: VoteStrings = {
  title: "Жителите гласуват", question: "Да добавим ли това в AquaTerra?", rule: "Един жител, един глас. Ако мнозинството е „за“, ще го построим.",
  yes: "За", no: "Против", later: "По-късно", until: (d) => `Гласува се до ${d}`, by: (a) => `Идея на ${a}`,
  thanks: "Гласът ви е отчетен. Благодарим!", tally: (y, a) => `${n(y)} „за“ · ${n(a)} „против“`,
  resultTitle: "Жителите решиха", passed: "Мнозинството е „за“. Вече го строим.", failed: "Няма мнозинство „за“, затова няма да се строи.",
  pill: "Гласувайте за идея", close: "Затвори", all: "Всички идеи", signIn: "Влезте, за да гласувате", open: "Пусни за гласуване за 7 дни", opened: "Жителите вече могат да гласуват.",
  errors: { session: "Моля, влезте отново.", closed: "Гласуването приключи.", voted: "Вече сте гласували.", voting: "Гласуването вече е отворено.", council: "Само членове на Съвета откриват гласуване.", not_found: "Това гласуване вече го няма.", network: "Няма връзка. Опитайте отново." },
};

export const voteRegistry: Partial<Record<Language, VoteStrings>> = { en, vi, zh, id, fr, it, de, ar, bg };
export const voteStrings = (lang: Language): VoteStrings => voteRegistry[lang] ?? en;
