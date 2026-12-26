import type { Language } from "@/i18n/translations";

export interface PatronStrings {
  /** The badge beside the name. */
  label: string;
  /** Its hint. */
  about: string;
  /** The list on /founders. */
  title: string;
  text: string;
  nobody: string;
  /** Under the Ko-fi button: how a support finds its resident. */
  how: string;
}

const en: PatronStrings = {
  label: "Patron",
  about: "Supported AquaTerra World on Ko-fi. Thank you!",
  title: "Patrons",
  text: "People who supported the world on Ko-fi. A Patron gets this badge and a place on the list: no Tide, income or votes.",
  nobody: "No public names yet.",
  how: "To get the Patron badge, pay on Ko-fi with your AquaTerra e-mail or write your @handle in the message.",
};

const ru: PatronStrings = {
  label: "Меценат",
  about: "Поддержал AquaTerra World на Ko-fi. Спасибо!",
  title: "Меценаты",
  text: "Люди, которые поддержали мир на Ko-fi. Меценат получает этот значок и место в списке: без Tide, дохода и голосов.",
  nobody: "Публичных имён пока нет.",
  how: "Чтобы получить значок мецената, платите на Ko-fi с почты вашего аккаунта AquaTerra или напишите в сообщении свой @handle.",
};

const de: PatronStrings = {
  label: "Förderer",
  about: "Hat AquaTerra World auf Ko-fi unterstützt. Danke!",
  title: "Förderer",
  text: "Menschen, die die Welt auf Ko-fi unterstützt haben. Förderer bekommen dieses Abzeichen und einen Platz auf der Liste: kein Tide, kein Einkommen, keine Stimmen.",
  nobody: "Noch keine öffentlichen Namen.",
  how: "Für das Förderer-Abzeichen: Zahle auf Ko-fi mit deiner AquaTerra-E-Mail oder schreib deinen @handle in die Nachricht.",
};

const es: PatronStrings = {
  label: "Mecenas",
  about: "Apoyó AquaTerra World en Ko-fi. ¡Gracias!",
  title: "Mecenas",
  text: "Personas que apoyaron el mundo en Ko-fi. Un mecenas recibe esta insignia y un lugar en la lista: sin Tide, ingresos ni votos.",
  nobody: "Aún no hay nombres públicos.",
  how: "Para la insignia de mecenas, paga en Ko-fi con tu correo de AquaTerra o escribe tu @handle en el mensaje.",
};

const pt: PatronStrings = {
  label: "Mecenas",
  about: "Apoiou AquaTerra World no Ko-fi. Obrigado!",
  title: "Mecenas",
  text: "Pessoas que apoiaram o mundo no Ko-fi. Um mecenas recebe este selo e um lugar na lista: sem Tide, renda ou votos.",
  nobody: "Ainda não há nomes públicos.",
  how: "Para o selo de mecenas, pague no Ko-fi com seu e-mail do AquaTerra ou escreva seu @handle na mensagem.",
};

const fr: PatronStrings = {
  label: "Mécène",
  about: "A soutenu AquaTerra World sur Ko-fi. Merci !",
  title: "Mécènes",
  text: "Les personnes qui ont soutenu le monde sur Ko-fi. Un mécène reçoit ce badge et une place sur la liste : ni Tide, ni revenu, ni vote.",
  nobody: "Pas encore de noms publics.",
  how: "Pour le badge de mécène, payez sur Ko-fi avec votre e-mail AquaTerra ou écrivez votre @handle dans le message.",
};

const it: PatronStrings = {
  label: "Mecenate",
  about: "Ha sostenuto AquaTerra World su Ko-fi. Grazie!",
  title: "Mecenati",
  text: "Persone che hanno sostenuto il mondo su Ko-fi. Un mecenate riceve questo distintivo e un posto nella lista: niente Tide, reddito o voti.",
  nobody: "Ancora nessun nome pubblico.",
  how: "Per il distintivo di mecenate, paga su Ko-fi con la tua e-mail di AquaTerra o scrivi il tuo @handle nel messaggio.",
};

const bg: PatronStrings = {
  label: "Меценат",
  about: "Подкрепи AquaTerra World в Ko-fi. Благодарим!",
  title: "Меценати",
  text: "Хора, които подкрепиха света в Ko-fi. Меценатът получава тази значка и място в списъка: без Tide, доход и гласове.",
  nobody: "Още няма публични имена.",
  how: "За значката на меценат платете в Ko-fi с имейла на профила си в AquaTerra или напишете своя @handle в съобщението.",
};

const tr: PatronStrings = {
  label: "Destekçi",
  about: "AquaTerra World'ü Ko-fi'de destekledi. Teşekkürler!",
  title: "Destekçiler",
  text: "Dünyayı Ko-fi'de destekleyen kişiler. Destekçi bu rozeti ve listede bir yer alır: Tide, gelir veya oy yok.",
  nobody: "Henüz herkese açık isim yok.",
  how: "Destekçi rozeti için Ko-fi'de AquaTerra e-postanla öde ya da mesaja @handle'ını yaz.",
};

const th: PatronStrings = {
  label: "ผู้อุปถัมภ์",
  about: "สนับสนุน AquaTerra World บน Ko-fi ขอบคุณ!",
  title: "ผู้อุปถัมภ์",
  text: "ผู้ที่สนับสนุนโลกนี้บน Ko-fi ผู้อุปถัมภ์จะได้ป้ายนี้และชื่อในรายการ ไม่มี Tide รายได้ หรือสิทธิ์โหวต",
  nobody: "ยังไม่มีชื่อสาธารณะ",
  how: "รับป้ายผู้อุปถัมภ์: จ่ายบน Ko-fi ด้วยอีเมลบัญชี AquaTerra หรือเขียน @handle ของคุณในข้อความ",
};

const ja: PatronStrings = {
  label: "パトロン",
  about: "Ko-fi で AquaTerra World を支援してくれました。ありがとう!",
  title: "パトロン",
  text: "Ko-fi でこの世界を支援してくれた人たち。パトロンにはこのバッジと名簿の席が贈られます。Tide、収入、投票権はありません。",
  nobody: "公開された名前はまだありません。",
  how: "パトロンのバッジを受け取るには、AquaTerra のメールで Ko-fi から支払うか、メッセージに @handle を書いてください。",
};

const ko: PatronStrings = {
  label: "후원자",
  about: "Ko-fi에서 AquaTerra World를 후원했습니다. 감사합니다!",
  title: "후원자",
  text: "Ko-fi에서 세계를 후원한 사람들. 후원자는 이 배지와 명단의 자리를 받습니다. Tide, 수입, 투표권은 없습니다.",
  nobody: "아직 공개된 이름이 없습니다.",
  how: "후원자 배지를 받으려면 AquaTerra 이메일로 Ko-fi에서 결제하거나 메시지에 @handle을 적어 주세요.",
};

const zh: PatronStrings = {
  label: "赞助者",
  about: "在 Ko-fi 上支持了 AquaTerra World。谢谢!",
  title: "赞助者",
  text: "在 Ko-fi 上支持这个世界的人。赞助者获得此徽章和名单上的位置:没有 Tide、收入或投票权。",
  nobody: "还没有公开的名字。",
  how: "想获得赞助者徽章,请用你的 AquaTerra 邮箱在 Ko-fi 付款,或在留言中写上你的 @handle。",
};

const ar: PatronStrings = {
  label: "داعم",
  about: "دعم AquaTerra World على Ko-fi. شكرًا!",
  title: "الداعمون",
  text: "أشخاص دعموا العالم على Ko-fi. يحصل الداعم على هذه الشارة ومكان في القائمة: بلا Tide ولا دخل ولا أصوات.",
  nobody: "لا توجد أسماء علنية بعد.",
  how: "للحصول على شارة الداعم، ادفع على Ko-fi ببريد حسابك في AquaTerra أو اكتب ‎@handle الخاص بك في الرسالة.",
};

const id: PatronStrings = {
  label: "Patron",
  about: "Mendukung AquaTerra World di Ko-fi. Terima kasih!",
  title: "Patron",
  text: "Orang-orang yang mendukung dunia ini di Ko-fi. Patron mendapat lencana ini dan tempat di daftar: tanpa Tide, penghasilan, atau suara.",
  nobody: "Belum ada nama publik.",
  how: "Untuk lencana Patron, bayar di Ko-fi dengan email AquaTerra kamu atau tulis @handle kamu di pesan.",
};

const vi: PatronStrings = {
  label: "Nhà bảo trợ",
  about: "Đã ủng hộ AquaTerra World trên Ko-fi. Cảm ơn!",
  title: "Nhà bảo trợ",
  text: "Những người đã ủng hộ thế giới trên Ko-fi. Nhà bảo trợ nhận huy hiệu này và một chỗ trong danh sách: không có Tide, thu nhập hay phiếu bầu.",
  nobody: "Chưa có tên công khai.",
  how: "Để nhận huy hiệu Nhà bảo trợ, hãy thanh toán trên Ko-fi bằng email AquaTerra hoặc ghi @handle của bạn trong lời nhắn.",
};

const registry: Record<Language, PatronStrings> = { en, ru, de, es, pt, fr, it, bg, tr, th, ja, ko, zh, ar, id, vi };
export const patronStrings = (lang: Language): PatronStrings => registry[lang] ?? en;
