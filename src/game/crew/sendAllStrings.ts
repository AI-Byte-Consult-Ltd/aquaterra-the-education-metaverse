import type { Language } from "@/i18n/translations";

/** Page /workers: all crews with one button. Numbers come in ready to print. */
export interface SendAllStrings {
  title: string;
  /** The button that leads here. */
  short: string;
  shortNote: string;
  goal: string;
  tide: string;
  tideNote: string;
  harvest: string;
  harvestNote: (hours: number) => string;
  even: string;
  evenNote: string;
  where: string;
  field: string;
  sea: string;
  works: string;
  size: string;
  full: string;
  double: string;
  plan: string;
  /** Goods a day at the Reserve price, before and after. */
  goods: string;
  perDay: string;
  send: (n: string) => string;
  same: string;
  shift: (hours: number) => string;
  missing: (n: string) => string;
  build: string;
  byHand: string;
  done: (n: string) => string;
}

const en: SendAllStrings = {
  title: "Workers", short: "Send all workers", shortNote: "One button for all your plots", goal: "What matters most",
  tide: "Most Tide", tideNote: "People go first where their work brings the most Tide.", harvest: "Harvest first", harvestNote: (h) => `First the fields that ripen within ${h} hours, then the rest.`, even: "Equal shares", evenNote: "Every place gets the same share of its workers.",
  where: "Where to send", field: "Fields", sea: "Sea farms", works: "Companies", size: "Crew size", full: "Full crew", double: "Double crew", plan: "Who goes where",
  goods: "Your goods", perDay: "TIDE a day", send: (n) => `Send all: ${n}`, same: "Everyone is in place", shift: (h) => `A crew stays at its place for at least ${h} hours. More people can join at any time.`,
  missing: (n) => `Workers still needed: ${n}. New homes bring more people.`, build: "Build a home", byHand: "Set every place by hand", done: (n) => `All sent. Workers in place: ${n}`,
};
const es: SendAllStrings = {
  title: "Trabajadores", short: "Enviar a todos los trabajadores", shortNote: "Un botón para todos tus terrenos", goal: "Lo más importante",
  tide: "Más Tide", tideNote: "La gente va primero donde su trabajo da más Tide.", harvest: "Primero la cosecha", harvestNote: (h) => `Primero los campos que maduran en ${h} horas, luego el resto.`, even: "A partes iguales", evenNote: "Cada lugar recibe la misma proporción de trabajadores.",
  where: "Adónde enviar", field: "Campos", sea: "Granjas marinas", works: "Empresas", size: "Tamaño de la cuadrilla", full: "Completa", double: "Doble", plan: "Quién va adónde",
  goods: "Tus productos", perDay: "TIDE al día", send: (n) => `Enviar a todos: ${n}`, same: "Todos están en su puesto", shift: (h) => `Una cuadrilla se queda en su puesto al menos ${h} horas. Se puede sumar gente en cualquier momento.`,
  missing: (n) => `Trabajadores que faltan: ${n}. Las casas nuevas traen más gente.`, build: "Construir una casa", byHand: "Ajustar cada lugar a mano", done: (n) => `Todos enviados. Trabajadores en su puesto: ${n}`,
};
const pt: SendAllStrings = {
  title: "Trabalhadores", short: "Enviar todos os trabalhadores", shortNote: "Um botão para todos os seus lotes", goal: "O que é mais importante",
  tide: "Mais Tide", tideNote: "As pessoas vão primeiro para onde o trabalho rende mais Tide.", harvest: "Colheita primeiro", harvestNote: (h) => `Primeiro os campos que amadurecem em ${h} horas, depois o resto.`, even: "Partes iguais", evenNote: "Cada lugar recebe a mesma proporção de trabalhadores.",
  where: "Para onde enviar", field: "Campos", sea: "Fazendas marinhas", works: "Empresas", size: "Tamanho da equipe", full: "Equipe completa", double: "Equipe dupla", plan: "Quem vai para onde",
  goods: "Seus produtos", perDay: "TIDE por dia", send: (n) => `Enviar todos: ${n}`, same: "Todos estão no lugar", shift: (h) => `Uma equipe fica no lugar por pelo menos ${h} horas. Mais gente pode chegar a qualquer momento.`,
  missing: (n) => `Trabalhadores que faltam: ${n}. Casas novas trazem mais gente.`, build: "Construir uma casa", byHand: "Ajustar cada lugar à mão", done: (n) => `Todos enviados. Trabalhadores no lugar: ${n}`,
};
const fr: SendAllStrings = {
  title: "Travailleurs", short: "Envoyer tous les travailleurs", shortNote: "Un seul bouton pour toutes vos parcelles", goal: "Le plus important",
  tide: "Plus de Tide", tideNote: "Les gens vont d'abord là où leur travail rapporte le plus de Tide.", harvest: "La récolte d'abord", harvestNote: (h) => `D'abord les champs mûrs d'ici ${h} heures, puis le reste.`, even: "Parts égales", evenNote: "Chaque lieu reçoit la même part de ses travailleurs.",
  where: "Où envoyer", field: "Champs", sea: "Fermes marines", works: "Entreprises", size: "Taille de l'équipe", full: "Équipe complète", double: "Équipe double", plan: "Qui va où",
  goods: "Vos produits", perDay: "TIDE par jour", send: (n) => `Tout envoyer : ${n}`, same: "Tout le monde est en place", shift: (h) => `Une équipe reste sur place au moins ${h} heures. Du monde peut s'ajouter à tout moment.`,
  missing: (n) => `Travailleurs manquants : ${n}. De nouveaux logements amènent du monde.`, build: "Construire une maison", byHand: "Régler chaque lieu à la main", done: (n) => `Tous envoyés. Travailleurs en place : ${n}`,
};
const it: SendAllStrings = {
  title: "Lavoratori", short: "Invia tutti i lavoratori", shortNote: "Un pulsante per tutti i tuoi terreni", goal: "Cosa conta di più",
  tide: "Più Tide", tideNote: "Le persone vanno prima dove il lavoro rende più Tide.", harvest: "Prima il raccolto", harvestNote: (h) => `Prima i campi che maturano entro ${h} ore, poi il resto.`, even: "Parti uguali", evenNote: "Ogni luogo riceve la stessa quota di lavoratori.",
  where: "Dove inviare", field: "Campi", sea: "Allevamenti marini", works: "Aziende", size: "Dimensione della squadra", full: "Squadra completa", double: "Squadra doppia", plan: "Chi va dove",
  goods: "I tuoi prodotti", perDay: "TIDE al giorno", send: (n) => `Invia tutti: ${n}`, same: "Sono tutti al loro posto", shift: (h) => `Una squadra resta sul posto almeno ${h} ore. Altre persone possono unirsi in ogni momento.`,
  missing: (n) => `Lavoratori mancanti: ${n}. Nuove case portano altre persone.`, build: "Costruisci una casa", byHand: "Regola ogni luogo a mano", done: (n) => `Tutti inviati. Lavoratori al loro posto: ${n}`,
};
const de: SendAllStrings = {
  title: "Arbeiter", short: "Alle Arbeiter losschicken", shortNote: "Ein Knopf für alle deine Grundstücke", goal: "Was am wichtigsten ist",
  tide: "Am meisten Tide", tideNote: "Die Leute gehen zuerst dorthin, wo ihre Arbeit am meisten Tide bringt.", harvest: "Ernte zuerst", harvestNote: (h) => `Zuerst die Felder, die in ${h} Stunden reif werden, dann der Rest.`, even: "Gleichmäßig", evenNote: "Jeder Ort bekommt den gleichen Anteil seiner Arbeiter.",
  where: "Wohin schicken", field: "Felder", sea: "Meer", works: "Betriebe", size: "Größe der Mannschaft", full: "Volle Mannschaft", double: "Doppelte Mannschaft", plan: "Wer geht wohin",
  goods: "Deine Waren", perDay: "TIDE am Tag", send: (n) => `Alle losschicken: ${n}`, same: "Alle sind am Platz", shift: (h) => `Eine Mannschaft bleibt mindestens ${h} Stunden an ihrem Ort. Weitere Leute können jederzeit dazukommen.`,
  missing: (n) => `Fehlende Arbeiter: ${n}. Neue Häuser bringen mehr Leute.`, build: "Haus bauen", byHand: "Jeden Ort selbst einstellen", done: (n) => `Alle losgeschickt. Arbeiter am Platz: ${n}`,
};
const id: SendAllStrings = {
  title: "Pekerja", short: "Kirim semua pekerja", shortNote: "Satu tombol untuk semua lahanmu", goal: "Yang paling penting",
  tide: "Tide terbanyak", tideNote: "Orang pergi lebih dulu ke tempat yang kerjanya menghasilkan Tide terbanyak.", harvest: "Panen dulu", harvestNote: (h) => `Lebih dulu ladang yang matang dalam ${h} jam, lalu sisanya.`, even: "Bagi rata", evenNote: "Setiap tempat mendapat porsi pekerja yang sama.",
  where: "Kirim ke mana", field: "Ladang", sea: "Tambak laut", works: "Perusahaan", size: "Ukuran regu", full: "Regu penuh", double: "Regu ganda", plan: "Siapa ke mana",
  goods: "Barangmu", perDay: "TIDE per hari", send: (n) => `Kirim semua: ${n}`, same: "Semua sudah di tempat", shift: (h) => `Regu tinggal di tempatnya minimal ${h} jam. Orang lain bisa bergabung kapan saja.`,
  missing: (n) => `Pekerja yang masih kurang: ${n}. Rumah baru mendatangkan lebih banyak orang.`, build: "Bangun rumah", byHand: "Atur tiap tempat sendiri", done: (n) => `Semua terkirim. Pekerja di tempat: ${n}`,
};
const vi: SendAllStrings = {
  title: "Công nhân", short: "Cử tất cả công nhân", shortNote: "Một nút cho mọi lô đất của bạn", goal: "Điều quan trọng nhất",
  tide: "Nhiều Tide nhất", tideNote: "Người đi trước đến nơi công việc mang lại nhiều Tide nhất.", harvest: "Ưu tiên thu hoạch", harvestNote: (h) => `Trước tiên là ruộng chín trong ${h} giờ tới, sau đó đến phần còn lại.`, even: "Chia đều", evenNote: "Mỗi nơi nhận cùng một tỷ lệ công nhân.",
  where: "Cử đến đâu", field: "Ruộng", sea: "Trại biển", works: "Công ty", size: "Quy mô đội", full: "Đội đủ người", double: "Đội gấp đôi", plan: "Ai đi đâu",
  goods: "Hàng của bạn", perDay: "TIDE mỗi ngày", send: (n) => `Cử tất cả: ${n}`, same: "Mọi người đã vào chỗ", shift: (h) => `Đội ở lại chỗ làm ít nhất ${h} giờ. Có thể thêm người bất cứ lúc nào.`,
  missing: (n) => `Còn thiếu công nhân: ${n}. Nhà mới mang thêm người đến.`, build: "Xây nhà", byHand: "Tự chỉnh từng nơi", done: (n) => `Đã cử xong. Công nhân tại chỗ: ${n}`,
};
const zh: SendAllStrings = {
  title: "工人", short: "派出所有工人", shortNote: "一鍵安排你所有的土地", goal: "最重要的是",
  tide: "最多 Tide", tideNote: "人手優先前往能帶來最多 Tide 的地方。", harvest: "先顧收成", harvestNote: (h) => `先去 ${h} 小時內成熟的田地，再去其他地方。`, even: "平均分配", evenNote: "每個地方得到相同比例的工人。",
  where: "派往哪裡", field: "田地", sea: "海上養殖場", works: "公司", size: "隊伍規模", full: "滿員隊伍", double: "雙倍隊伍", plan: "誰去哪裡",
  goods: "你的產出", perDay: "TIDE／天", send: (n) => `全部派出：${n}`, same: "所有人都已就位", shift: (h) => `隊伍至少在原地工作 ${h} 小時，隨時可以增派人手。`,
  missing: (n) => `還缺工人：${n}。新的住宅會帶來更多人。`, build: "建造住宅", byHand: "逐一手動安排", done: (n) => `已全部派出，就位工人：${n}`,
};
const ja: SendAllStrings = {
  title: "働き手", short: "全員を送り出す", shortNote: "すべての土地をボタン一つで", goal: "いちばん大事なこと",
  tide: "Tideを最大に", tideNote: "Tideを最も多く生む場所から順に人を送ります。", harvest: "収穫を優先", harvestNote: (h) => `${h}時間以内に実る畑を先に、残りはその後に。`, even: "均等に", evenNote: "どの場所にも同じ割合で人を送ります。",
  where: "送り先", field: "畑", sea: "海の養殖場", works: "会社", size: "班の大きさ", full: "定員の班", double: "2倍の班", plan: "だれがどこへ",
  goods: "あなたの産物", perDay: "TIDE／日", send: (n) => `全員を送る：${n}人`, same: "全員が持ち場にいます", shift: (h) => `班は少なくとも${h}時間は持ち場に残ります。人の追加はいつでもできます。`,
  missing: (n) => `足りない人数：${n}人。新しい家を建てると人が増えます。`, build: "家を建てる", byHand: "場所ごとに自分で決める", done: (n) => `送り出しました。持ち場の人数：${n}人`,
};
const ko: SendAllStrings = {
  title: "일꾼", short: "모든 일꾼 보내기", shortNote: "버튼 하나로 내 모든 땅에", goal: "가장 중요한 것",
  tide: "Tide 최대로", tideNote: "Tide를 가장 많이 버는 곳부터 사람을 보냅니다.", harvest: "수확 먼저", harvestNote: (h) => `${h}시간 안에 익는 밭부터, 그다음 나머지.`, even: "똑같이 나누기", evenNote: "모든 곳에 같은 비율로 일꾼을 보냅니다.",
  where: "보낼 곳", field: "밭", sea: "바다 양식장", works: "회사", size: "작업반 규모", full: "정원 작업반", double: "두 배 작업반", plan: "누가 어디로",
  goods: "내 생산물", perDay: "TIDE/일", send: (n) => `모두 보내기: ${n}명`, same: "모두 자리에 있습니다", shift: (h) => `작업반은 최소 ${h}시간 동안 자리를 지킵니다. 사람은 언제든 더 보낼 수 있습니다.`,
  missing: (n) => `부족한 일꾼: ${n}명. 새 집을 지으면 사람이 늘어납니다.`, build: "집 짓기", byHand: "장소마다 직접 정하기", done: (n) => `모두 보냈습니다. 자리에 있는 일꾼: ${n}명`,
};
const tr: SendAllStrings = {
  title: "İşçiler", short: "Tüm işçileri gönder", shortNote: "Bütün arsaların için tek düğme", goal: "En önemlisi",
  tide: "En çok Tide", tideNote: "İnsanlar önce emeğinin en çok Tide getirdiği yere gider.", harvest: "Önce hasat", harvestNote: (h) => `Önce ${h} saat içinde olgunlaşan tarlalar, sonra diğerleri.`, even: "Eşit dağıt", evenNote: "Her yer işçilerinin aynı oranını alır.",
  where: "Nereye gönderilsin", field: "Tarlalar", sea: "Deniz çiftlikleri", works: "Şirketler", size: "Ekip büyüklüğü", full: "Tam ekip", double: "Çift ekip", plan: "Kim nereye gidiyor",
  goods: "Ürünlerin", perDay: "TIDE / gün", send: (n) => `Hepsini gönder: ${n}`, same: "Herkes yerinde", shift: (h) => `Bir ekip yerinde en az ${h} saat kalır. İstediğin zaman daha çok kişi katılabilir.`,
  missing: (n) => `Eksik işçi: ${n}. Yeni evler daha çok insan getirir.`, build: "Ev yap", byHand: "Her yeri elle ayarla", done: (n) => `Hepsi gönderildi. Yerindeki işçiler: ${n}`,
};
const th: SendAllStrings = {
  title: "คนงาน", short: "ส่งคนงานทั้งหมด", shortNote: "ปุ่มเดียวสำหรับที่ดินทุกแปลงของคุณ", goal: "สิ่งที่สำคัญที่สุด",
  tide: "ได้ Tide มากที่สุด", tideNote: "คนจะไปยังที่ที่งานสร้าง Tide ได้มากที่สุดก่อน", harvest: "เก็บเกี่ยวก่อน", harvestNote: (h) => `ไปแปลงที่จะสุกภายใน ${h} ชั่วโมงก่อน แล้วจึงไปที่เหลือ`, even: "แบ่งเท่ากัน", evenNote: "ทุกแห่งได้คนงานในสัดส่วนเท่ากัน",
  where: "ส่งไปที่ไหน", field: "แปลงเพาะปลูก", sea: "ฟาร์มทะเล", works: "บริษัท", size: "ขนาดทีม", full: "ทีมเต็ม", double: "ทีมสองเท่า", plan: "ใครไปที่ไหน",
  goods: "ผลผลิตของคุณ", perDay: "TIDE ต่อวัน", send: (n) => `ส่งทั้งหมด: ${n}`, same: "ทุกคนประจำที่แล้ว", shift: (h) => `ทีมจะอยู่ประจำที่อย่างน้อย ${h} ชั่วโมง เพิ่มคนได้ทุกเมื่อ`,
  missing: (n) => `ยังขาดคนงาน: ${n} บ้านใหม่จะพาคนมาเพิ่ม`, build: "สร้างบ้าน", byHand: "ปรับแต่ละแห่งเอง", done: (n) => `ส่งครบแล้ว คนงานประจำที่: ${n}`,
};
const ar: SendAllStrings = {
  title: "العمال", short: "أرسل كل العمال", shortNote: "زر واحد لكل أراضيك", goal: "الأهم لديك",
  tide: "أكبر قدر من Tide", tideNote: "يذهب الناس أولاً إلى حيث يجلب عملهم أكبر قدر من Tide.", harvest: "الحصاد أولاً", harvestNote: (h) => `أولاً الحقول التي تنضج خلال ${h} ساعات، ثم الباقي.`, even: "بالتساوي", evenNote: "يحصل كل مكان على النسبة نفسها من عماله.",
  where: "إلى أين", field: "الحقول", sea: "المزارع البحرية", works: "الشركات", size: "حجم الفريق", full: "فريق كامل", double: "فريق مضاعف", plan: "من يذهب إلى أين",
  goods: "إنتاجك", perDay: "TIDE في اليوم", send: (n) => `أرسل الجميع: ${n}`, same: "الجميع في أماكنهم", shift: (h) => `يبقى الفريق في مكانه ${h} ساعات على الأقل، ويمكن إضافة عمال في أي وقت.`,
  missing: (n) => `عمال ناقصون: ${n}. المنازل الجديدة تجلب المزيد من الناس.`, build: "ابنِ منزلاً", byHand: "اضبط كل مكان بنفسك", done: (n) => `أُرسل الجميع. العمال في أماكنهم: ${n}`,
};
const bg: SendAllStrings = {
  title: "Работници", short: "Изпрати всички работници", shortNote: "Един бутон за всичките ви парцели", goal: "Какво е най-важно",
  tide: "Най-много Tide", tideNote: "Хората отиват първо там, където трудът им носи най-много Tide.", harvest: "Първо реколтата", harvestNote: (h) => `Първо нивите, които узряват до ${h} часа, после останалите.`, even: "Поравно", evenNote: "Всяко място получава еднакъв дял от работниците си.",
  where: "Къде да отидат", field: "Ниви", sea: "Морски ферми", works: "Фирми", size: "Размер на бригадата", full: "Пълна бригада", double: "Двойна бригада", plan: "Кой къде отива",
  goods: "Вашата продукция", perDay: "TIDE на ден", send: (n) => `Изпрати всички: ${n}`, same: "Всички са по местата си", shift: (h) => `Бригадата остава на мястото си поне ${h} часа. По всяко време могат да се включат още хора.`,
  missing: (n) => `Още нужни работници: ${n}. Новите домове водят повече хора.`, build: "Построй дом", byHand: "Настрой всяко място ръчно", done: (n) => `Всички са изпратени. Работници по местата: ${n}`,
};

export const sendAllRegistry: Partial<Record<Language, SendAllStrings>> = { en, es, pt, fr, it, de, id, vi, zh, ja, ko, tr, th, ar, bg };
export const sendAllStrings = (l: Language): SendAllStrings => sendAllRegistry[l] ?? en;
