import type { Language } from "@/i18n/translations";

/** What a dish is good for: workers, a neighbour, the Reserve. {} is a place for a value (see fillAll in state/amendWords). */
const words = {
  en: {
    ask: "What will you do with it?", fields: "Feed the field workers", fieldsNote: "+{}% harvest on {} fields", works: "Feed the company workers", worksNote: "{} h of work at once in {} companies",
    sell: "Sell to the Reserve", treat: "Treat a neighbour", treatNote: "They feed their workers with it, you get {} TIDE.", fed: "The workers are fed", sold: "Sold for {} TIDE", paid: "{} TIDE for you",
    nobody: "Nobody to feed: sow a field or open a company. A field is fed once per sowing.", mastery: "Mastery of the cook: {} of 10", next: "Food for workers is {}% stronger. Dishes to the next point: {}.", max: "Food for workers is 10% stronger, for ever.",
    usedField: "fed field workers", usedCompany: "fed company workers",
  },
  vi: {
    ask: "Bạn sẽ làm gì với món này?", fields: "Cho người làm ruộng ăn", fieldsNote: "+{}% thu hoạch trên {} ruộng", works: "Cho công nhân công ty ăn", worksNote: "{} giờ làm việc ngay lập tức ở {} công ty",
    sell: "Bán cho Quỹ Dự trữ", treat: "Mời hàng xóm", treatNote: "Họ dùng món này cho người làm ăn, bạn nhận {} TIDE.", fed: "Người làm đã no", sold: "Đã bán được {} TIDE", paid: "Bạn nhận {} TIDE",
    nobody: "Chưa có ai để cho ăn: hãy gieo ruộng hoặc mở công ty. Mỗi vụ gieo chỉ cho ăn một lần.", mastery: "Tay nghề nấu: {} trên 10", next: "Món cho người làm mạnh hơn {}%. Số món tới điểm tiếp theo: {}.", max: "Món cho người làm mạnh hơn 10%, mãi mãi.",
    usedField: "đã cho người làm ruộng", usedCompany: "đã cho công nhân",
  },
  zh: {
    ask: "這道菜要怎麼用？", fields: "給田裡的工人吃", fieldsNote: "收成 +{}%，田地 {} 塊", works: "給公司的工人吃", worksNote: "立即完成 {} 小時的工作，公司 {} 家",
    sell: "賣給儲備", treat: "請鄰居吃", treatNote: "鄰居用它餵飽工人，你得到 {} TIDE。", fed: "工人吃飽了", sold: "賣得 {} TIDE", paid: "你得到 {} TIDE",
    nobody: "沒有人可餵：先播種或開公司。每次播種只能餵一次。", mastery: "廚藝：{} / 10", next: "工人餐效果增強 {}%。距離下一點還要做的菜：{}。", max: "工人餐效果永久增強 10%。",
    usedField: "已餵田裡的工人", usedCompany: "已餵公司的工人",
  },
  id: {
    ask: "Mau diapakan hidangan ini?", fields: "Beri makan pekerja ladang", fieldsNote: "+{}% panen di {} ladang", works: "Beri makan pekerja perusahaan", worksNote: "{} jam kerja sekaligus di {} perusahaan",
    sell: "Jual ke Cadangan", treat: "Traktir tetangga", treatNote: "Mereka memberi makan pekerjanya, kamu dapat {} TIDE.", fed: "Para pekerja kenyang", sold: "Terjual {} TIDE", paid: "{} TIDE untukmu",
    nobody: "Belum ada yang bisa diberi makan: tanam ladang atau buka perusahaan. Ladang diberi makan sekali per tanam.", mastery: "Keahlian memasak: {} dari 10", next: "Makanan pekerja {}% lebih kuat. Hidangan menuju poin berikutnya: {}.", max: "Makanan pekerja 10% lebih kuat, selamanya.",
    usedField: "untuk pekerja ladang", usedCompany: "untuk pekerja perusahaan",
  },
  fr: {
    ask: "Qu'allez-vous en faire ?", fields: "Nourrir les ouvriers des champs", fieldsNote: "+{} % de récolte sur {} champs", works: "Nourrir les ouvriers des entreprises", worksNote: "{} h de travail d'un coup dans {} entreprises",
    sell: "Vendre à la Réserve", treat: "Offrir à un voisin", treatNote: "Il nourrit ses ouvriers, vous recevez {} TIDE.", fed: "Les ouvriers sont nourris", sold: "Vendu pour {} TIDE", paid: "{} TIDE pour vous",
    nobody: "Personne à nourrir : semez un champ ou ouvrez une entreprise. Un champ est nourri une fois par semis.", mastery: "Maîtrise en cuisine : {} sur 10", next: "Les repas des ouvriers sont {} % plus forts. Plats avant le prochain point : {}.", max: "Les repas des ouvriers sont 10 % plus forts, pour toujours.",
    usedField: "pour les ouvriers des champs", usedCompany: "pour les ouvriers des entreprises",
  },
  de: {
    ask: "Was machst du damit?", fields: "Feldarbeiter satt machen", fieldsNote: "+{} % Ernte auf {} Feldern", works: "Firmenarbeiter satt machen", worksNote: "{} Std. Arbeit auf einmal in {} Firmen",
    sell: "An die Reserve verkaufen", treat: "Einen Nachbarn einladen", treatNote: "Er versorgt damit seine Arbeiter, du bekommst {} TIDE.", fed: "Die Arbeiter sind satt", sold: "Für {} TIDE verkauft", paid: "{} TIDE für dich",
    nobody: "Niemand zu versorgen: Säe ein Feld oder eröffne eine Firma. Ein Feld wird einmal pro Aussaat versorgt.", mastery: "Kochkunst: {} von 10", next: "Essen für Arbeiter wirkt {} % stärker. Gerichte bis zum nächsten Punkt: {}.", max: "Essen für Arbeiter wirkt für immer 10 % stärker.",
    usedField: "für die Feldarbeiter", usedCompany: "für die Firmenarbeiter",
  },
  ar: {
    ask: "ماذا ستفعل به؟", fields: "أطعم عمال الحقول", fieldsNote: "+{}% حصاد في حقول عددها {}", works: "أطعم عمال الشركات", worksNote: "{} ساعات عمل دفعة واحدة في شركات عددها {}",
    sell: "بع للاحتياطي", treat: "ادعُ جارًا", treatNote: "يطعم به عماله، وتحصل على {} TIDE.", fed: "شبع العمال", sold: "بيع مقابل {} TIDE", paid: "لك {} TIDE",
    nobody: "لا أحد لتطعمه: ازرع حقلًا أو افتح شركة. يُطعَم الحقل مرة واحدة لكل زراعة.", mastery: "إتقان الطبخ: {} من 10", next: "طعام العمال أقوى بنسبة {}%. أطباق حتى النقطة التالية: {}.", max: "طعام العمال أقوى بنسبة 10% إلى الأبد.",
    usedField: "لعمال الحقول", usedCompany: "لعمال الشركات",
  },
  bg: {
    ask: "Какво ще направите с ястието?", fields: "Нахрани работниците на полето", fieldsNote: "+{}% реколта на полета: {}", works: "Нахрани работниците във фирмите", worksNote: "{} ч. работа наведнъж във фирми: {}",
    sell: "Продай на Резерва", treat: "Почерпи съсед", treatNote: "Той храни работниците си, а вие получавате {} TIDE.", fed: "Работниците са нахранени", sold: "Продадено за {} TIDE", paid: "{} TIDE за вас",
    nobody: "Няма кого да нахраните: засейте поле или отворете фирма. Едно поле се храни веднъж на посев.", mastery: "Майсторство в готвенето: {} от 10", next: "Храната за работници е с {}% по-силна. Ястия до следващата точка: {}.", max: "Храната за работници е с 10% по-силна завинаги.",
    usedField: "за работниците на полето", usedCompany: "за работниците във фирмите",
  },
  it: {
    ask: "Che cosa ne farai?", fields: "Nutri i lavoratori dei campi", fieldsNote: "+{}% di raccolto su {} campi", works: "Nutri i lavoratori delle aziende", worksNote: "{} ore di lavoro subito in {} aziende",
    sell: "Vendi alla Riserva", treat: "Offri a un vicino", treatNote: "Lui nutre i suoi lavoratori, tu ricevi {} TIDE.", fed: "I lavoratori sono sazi", sold: "Venduto per {} TIDE", paid: "{} TIDE per te",
    nobody: "Nessuno da nutrire: semina un campo o apri un'azienda. Un campo si nutre una volta per semina.", mastery: "Maestria in cucina: {} su 10", next: "Il cibo per i lavoratori è più forte del {}%. Piatti al prossimo punto: {}.", max: "Il cibo per i lavoratori è più forte del 10%, per sempre.",
    usedField: "per i lavoratori dei campi", usedCompany: "per i lavoratori delle aziende",
  },
  es: {
    ask: "¿Qué harás con el plato?", fields: "Dar de comer a los trabajadores del campo", fieldsNote: "+{} % de cosecha en {} campos", works: "Dar de comer a los trabajadores de empresas", worksNote: "{} h de trabajo de una vez en {} empresas",
    sell: "Vender a la Reserva", treat: "Invitar a un vecino", treatNote: "Da de comer a sus trabajadores y tú recibes {} TIDE.", fed: "Los trabajadores han comido", sold: "Vendido por {} TIDE", paid: "{} TIDE para ti",
    nobody: "No hay a quién dar de comer: siembra un campo o abre una empresa. Cada campo come una vez por siembra.", mastery: "Maestría en la cocina: {} de 10", next: "La comida para trabajadores es un {} % más fuerte. Platos hasta el próximo punto: {}.", max: "La comida para trabajadores es un 10 % más fuerte, para siempre.",
    usedField: "para los trabajadores del campo", usedCompany: "para los trabajadores de empresas",
  },
  pt: {
    ask: "O que você vai fazer com o prato?", fields: "Alimentar os trabalhadores do campo", fieldsNote: "+{}% de colheita em {} campos", works: "Alimentar os trabalhadores das empresas", worksNote: "{} h de trabalho de uma vez em {} empresas",
    sell: "Vender à Reserva", treat: "Oferecer a um vizinho", treatNote: "Ele alimenta os trabalhadores dele e você recebe {} TIDE.", fed: "Os trabalhadores estão alimentados", sold: "Vendido por {} TIDE", paid: "{} TIDE para você",
    nobody: "Não há quem alimentar: semeie um campo ou abra uma empresa. Cada campo é alimentado uma vez por plantio.", mastery: "Maestria na cozinha: {} de 10", next: "A comida dos trabalhadores está {}% mais forte. Pratos até o próximo ponto: {}.", max: "A comida dos trabalhadores está 10% mais forte, para sempre.",
    usedField: "para os trabalhadores do campo", usedCompany: "para os trabalhadores das empresas",
  },
  ja: {
    ask: "この料理をどうしますか？", fields: "畑の働き手に食べさせる", fieldsNote: "収穫 +{}%、畑 {} 枚", works: "会社の働き手に食べさせる", worksNote: "{} 時間分の仕事をすぐに、会社 {} 社",
    sell: "リザーブに売る", treat: "隣人にごちそうする", treatNote: "隣人は働き手に食べさせ、あなたは {} TIDE を受け取ります。", fed: "働き手は満腹です", sold: "{} TIDE で売れました", paid: "{} TIDE を受け取りました",
    nobody: "食べさせる相手がいません。畑に種をまくか、会社を開いてください。畑は種まきごとに1回だけです。", mastery: "料理の腕前：{} / 10", next: "働き手の食事の効果 +{}%。次のポイントまでの料理：{}。", max: "働き手の食事の効果はずっと +10% です。",
    usedField: "畑の働き手が食べました", usedCompany: "会社の働き手が食べました",
  },
  ko: {
    ask: "이 요리로 무엇을 할까요?", fields: "밭 일꾼에게 먹이기", fieldsNote: "수확 +{}%, 밭 {}곳", works: "회사 일꾼에게 먹이기", worksNote: "{}시간 분량의 일을 한 번에, 회사 {}곳",
    sell: "리저브에 팔기", treat: "이웃에게 대접하기", treatNote: "이웃은 일꾼에게 먹이고 당신은 {} TIDE를 받습니다.", fed: "일꾼들이 배불리 먹었습니다", sold: "{} TIDE에 팔았습니다", paid: "{} TIDE를 받았습니다",
    nobody: "먹일 일꾼이 없습니다. 밭에 씨를 뿌리거나 회사를 여세요. 밭은 파종마다 한 번만 먹일 수 있습니다.", mastery: "요리 솜씨: {} / 10", next: "일꾼 음식 효과 +{}%. 다음 점수까지 요리: {}.", max: "일꾼 음식 효과가 영원히 +10%입니다.",
    usedField: "밭 일꾼이 먹음", usedCompany: "회사 일꾼이 먹음",
  },
  tr: {
    ask: "Bu yemekle ne yapacaksın?", fields: "Tarla işçilerini doyur", fieldsNote: "%{} fazla hasat, {} tarlada", works: "Şirket işçilerini doyur", worksNote: "{} saatlik iş bir anda, {} şirkette",
    sell: "Rezerve sat", treat: "Bir komşuya ikram et", treatNote: "O işçilerini doyurur, sen {} TIDE alırsın.", fed: "İşçiler doydu", sold: "{} TIDE'a satıldı", paid: "{} TIDE senin",
    nobody: "Doyuracak kimse yok: bir tarla ek veya şirket aç. Bir tarla her ekimde bir kez doyurulur.", mastery: "Aşçılık ustalığı: {} / 10", next: "İşçi yemeği %{} daha güçlü. Sonraki puana kalan yemek: {}.", max: "İşçi yemeği sonsuza dek %10 daha güçlü.",
    usedField: "tarla işçileri yedi", usedCompany: "şirket işçileri yedi",
  },
  th: {
    ask: "จะทำอะไรกับอาหารจานนี้", fields: "เลี้ยงคนงานในไร่", fieldsNote: "ผลผลิต +{}% ใน {} แปลง", works: "เลี้ยงคนงานในบริษัท", worksNote: "งาน {} ชั่วโมงในทันที ใน {} บริษัท",
    sell: "ขายให้คลังสำรอง", treat: "เลี้ยงเพื่อนบ้าน", treatNote: "เพื่อนบ้านนำไปเลี้ยงคนงาน คุณได้ {} TIDE", fed: "คนงานอิ่มแล้ว", sold: "ขายได้ {} TIDE", paid: "คุณได้ {} TIDE",
    nobody: "ยังไม่มีคนงานให้เลี้ยง: หว่านพืชในแปลงหรือเปิดบริษัทก่อน แต่ละแปลงเลี้ยงได้ครั้งเดียวต่อการหว่าน", mastery: "ฝีมือทำอาหาร: {} จาก 10", next: "อาหารคนงานแรงขึ้น {}% จานที่ต้องทำก่อนถึงแต้มถัดไป: {}", max: "อาหารคนงานแรงขึ้น 10% ตลอดไป",
    usedField: "เลี้ยงคนงานในไร่แล้ว", usedCompany: "เลี้ยงคนงานบริษัทแล้ว",
  },
} satisfies Partial<Record<Language, Record<string, string>>>;

export type FeedWords = (typeof words)["en"];
export const feedWords = (language: Language): FeedWords => (words as Partial<Record<Language, FeedWords>>)[language] ?? words.en;
