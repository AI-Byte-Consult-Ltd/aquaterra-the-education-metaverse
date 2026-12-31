import type { Language } from "@/i18n/translations";
import type { HundredGift } from "./state";

/** 100 Founders of 2027. The lighthouse has its name in the decor strings (goldlight). */
export interface HundredStrings {
  title: string;
  /** Over the offer at sign-in. */
  head: string;
  /** The wall in Expo Park. */
  wall: string;
  text: string;
  /** What a buyer gets: the lighthouse, the wall, the frame. */
  gets: [string, string, string];
  left: (n: number, of: number) => string;
  from: (day: string) => string;
  until: (day: string) => string;
  /** The hundredth is sold, or the days are over: what is true from then on. */
  over: string;
  /** Every number that is left is being paid for by others. */
  busy: string;
  goals: string;
  goal: (n: number) => string;
  gifts: Record<HundredGift, string>;
  /** News in the bell once a goal is reached. */
  news: Record<HundredGift, string>;
  nobody: string;
  buy: string;
  mine: (n: string) => string;
  thanks: string;
  place: string;
  see: string;
}

const en: HundredStrings = {
  title: "100 Founders of 2027", head: "Become one of the 100", wall: "Wall of Founders 2027",
  text: "The first 100 who take the 25,000 Tide pack from 1 to 10 January light a golden lighthouse of their own.",
  gets: ["A golden lighthouse with your number and name on your plot", "Your name on the wall in Expo Park, seen by everyone", "A golden frame around your picture, for good"],
  left: (n, of) => `${n} of ${of} left`, from: (d) => `Starts ${d}`, until: (d) => `Until ${d}`,
  over: "The sale is over. The names stay on the wall.", busy: "Others are paying for the last numbers right now. Look again in 15 minutes.",
  goals: "Together: gifts for every resident", goal: (n) => `${n} lighthouses`,
  gifts: { fireworks: "Fireworks over the city every evening", lantern: "A golden lantern for everyone", star: "A dawn star for everyone, never sold" },
  news: { fireworks: "10 lighthouses shine: fireworks over the city every evening!", lantern: "25 lighthouses shine: your golden lantern is here!", star: "53 lighthouses shine: your dawn star is here!" },
  nobody: "Number 1 is still free.", buy: "Light my lighthouse", mine: (n) => `Your number: ${n}`, thanks: "Your golden lighthouse is here!", place: "Put it on a plot", see: "See the wall on the map",
};
const vi: HundredStrings = {
  title: "100 Nhà sáng lập 2027", head: "Trở thành một trong 100 người", wall: "Bức tường Nhà sáng lập 2027",
  text: "100 người đầu tiên mua gói 25.000 Tide từ ngày 1 đến 10 tháng 1 sẽ thắp sáng ngọn hải đăng vàng của riêng mình.",
  gets: ["Hải đăng vàng mang số và tên của bạn trên lô đất", "Tên bạn trên bức tường ở Expo Park, ai cũng thấy", "Khung vàng quanh ảnh của bạn, mãi mãi"],
  left: (n, of) => `Còn ${n} trên ${of}`, from: (d) => `Bắt đầu ${d}`, until: (d) => `Đến hết ${d}`,
  over: "Đợt bán đã kết thúc. Các tên vẫn ở lại trên tường.", busy: "Những số cuối đang được người khác thanh toán. Hãy xem lại sau 15 phút.",
  goals: "Cùng nhau: quà cho mọi cư dân", goal: (n) => `${n} hải đăng`,
  gifts: { fireworks: "Pháo hoa trên thành phố mỗi tối", lantern: "Đèn lồng vàng cho mọi người", star: "Ngôi sao bình minh cho mọi người, không bao giờ bán" },
  news: { fireworks: "10 hải đăng đã sáng: pháo hoa trên thành phố mỗi tối!", lantern: "25 hải đăng đã sáng: đèn lồng vàng của bạn đã đến!", star: "53 hải đăng đã sáng: ngôi sao bình minh của bạn đã đến!" },
  nobody: "Số 1 vẫn còn trống.", buy: "Thắp hải đăng của tôi", mine: (n) => `Số của bạn: ${n}`, thanks: "Hải đăng vàng của bạn đã đến!", place: "Đặt lên lô đất", see: "Xem bức tường trên bản đồ",
};
const zh: HundredStrings = {
  title: "2027 百位創始人", head: "成為這 100 人之一", wall: "2027 創始人之牆",
  text: "1 月 1 日至 10 日，前 100 位購買 25,000 Tide 禮包的居民，將點亮屬於自己的黃金燈塔。",
  gets: ["你的地塊上有一座刻著你編號與名字的黃金燈塔", "你的名字刻在 Expo Park 的牆上，人人可見", "你的頭像永久擁有金色邊框"],
  left: (n, of) => `剩餘 ${n} / ${of}`, from: (d) => `${d}開始`, until: (d) => `至${d}止`,
  over: "活動已結束，名字會一直留在牆上。", busy: "最後幾個編號正由其他人付款中，請 15 分鐘後再來看看。",
  goals: "共同目標：人人有禮", goal: (n) => `${n} 座燈塔`,
  gifts: { fireworks: "每晚城市上空的煙火", lantern: "人人獲得黃金燈籠", star: "人人獲得黎明之星，永不販售" },
  news: { fireworks: "10 座燈塔已點亮：每晚城市上空都有煙火！", lantern: "25 座燈塔已點亮：你的黃金燈籠到了！", star: "53 座燈塔已點亮：你的黎明之星到了！" },
  nobody: "1 號仍然空著。", buy: "點亮我的燈塔", mine: (n) => `你的編號：${n}`, thanks: "你的黃金燈塔到了！", place: "放到地塊上", see: "在地圖上看這面牆",
};
const id: HundredStrings = {
  title: "100 Pendiri 2027", head: "Jadilah salah satu dari 100", wall: "Dinding Pendiri 2027",
  text: "100 orang pertama yang mengambil paket 25.000 Tide dari 1 sampai 10 Januari menyalakan mercusuar emasnya sendiri.",
  gets: ["Mercusuar emas dengan nomor dan namamu di lahanmu", "Namamu di dinding Expo Park, terlihat oleh semua", "Bingkai emas di gambarmu, selamanya"],
  left: (n, of) => `Sisa ${n} dari ${of}`, from: (d) => `Mulai ${d}`, until: (d) => `Sampai ${d}`,
  over: "Penjualan sudah selesai. Nama-nama tetap ada di dinding.", busy: "Nomor terakhir sedang dibayar orang lain. Lihat lagi dalam 15 menit.",
  goals: "Bersama: hadiah untuk setiap warga", goal: (n) => `${n} mercusuar`,
  gifts: { fireworks: "Kembang api di atas kota setiap malam", lantern: "Lentera emas untuk semua", star: "Bintang fajar untuk semua, tidak pernah dijual" },
  news: { fireworks: "10 mercusuar menyala: kembang api di atas kota setiap malam!", lantern: "25 mercusuar menyala: lentera emasmu sudah tiba!", star: "53 mercusuar menyala: bintang fajarmu sudah tiba!" },
  nobody: "Nomor 1 masih kosong.", buy: "Nyalakan mercusuarku", mine: (n) => `Nomormu: ${n}`, thanks: "Mercusuar emasmu sudah tiba!", place: "Letakkan di lahan", see: "Lihat dinding di peta",
};
const fr: HundredStrings = {
  title: "100 Fondateurs de 2027", head: "Soyez l'un des 100", wall: "Mur des Fondateurs 2027",
  text: "Les 100 premiers à prendre le pack de 25 000 Tide du 1er au 10 janvier allument leur propre phare d'or.",
  gets: ["Un phare d'or avec votre numéro et votre nom sur votre terrain", "Votre nom sur le mur d'Expo Park, visible de tous", "Un cadre doré autour de votre portrait, pour toujours"],
  left: (n, of) => `Plus que ${n} sur ${of}`, from: (d) => `Dès le ${d}`, until: (d) => `Jusqu'au ${d}`,
  over: "La vente est terminée. Les noms restent sur le mur.", busy: "D'autres paient les derniers numéros en ce moment. Revenez dans 15 minutes.",
  goals: "Ensemble : des cadeaux pour chaque résident", goal: (n) => `${n} phares`,
  gifts: { fireworks: "Un feu d'artifice sur la ville chaque soir", lantern: "Une lanterne dorée pour tous", star: "Une étoile de l'aube pour tous, jamais vendue" },
  news: { fireworks: "10 phares brillent : feu d'artifice sur la ville chaque soir !", lantern: "25 phares brillent : votre lanterne dorée est là !", star: "53 phares brillent : votre étoile de l'aube est là !" },
  nobody: "Le numéro 1 est encore libre.", buy: "Allumer mon phare", mine: (n) => `Votre numéro : ${n}`, thanks: "Votre phare d'or est là !", place: "Le poser sur un terrain", see: "Voir le mur sur la carte",
};
const it: HundredStrings = {
  title: "100 Fondatori del 2027", head: "Diventa uno dei 100", wall: "Muro dei Fondatori 2027",
  text: "I primi 100 che prendono il pacchetto da 25.000 Tide dal 1° al 10 gennaio accendono un faro d'oro tutto loro.",
  gets: ["Un faro d'oro con il tuo numero e il tuo nome sul tuo lotto", "Il tuo nome sul muro di Expo Park, visibile a tutti", "Una cornice dorata intorno al tuo ritratto, per sempre"],
  left: (n, of) => `Ne restano ${n} su ${of}`, from: (d) => `Dal ${d}`, until: (d) => `Fino al ${d}`,
  over: "La vendita è finita. I nomi restano sul muro.", busy: "Altri stanno pagando gli ultimi numeri. Riprova tra 15 minuti.",
  goals: "Insieme: regali per ogni residente", goal: (n) => `${n} fari`,
  gifts: { fireworks: "Fuochi d'artificio sulla città ogni sera", lantern: "Una lanterna dorata per tutti", star: "Una stella dell'alba per tutti, mai in vendita" },
  news: { fireworks: "10 fari brillano: fuochi d'artificio sulla città ogni sera!", lantern: "25 fari brillano: la tua lanterna dorata è arrivata!", star: "53 fari brillano: la tua stella dell'alba è arrivata!" },
  nobody: "Il numero 1 è ancora libero.", buy: "Accendi il mio faro", mine: (n) => `Il tuo numero: ${n}`, thanks: "Il tuo faro d'oro è arrivato!", place: "Mettilo su un lotto", see: "Vedi il muro sulla mappa",
};
const de: HundredStrings = {
  title: "100 Gründer 2027", head: "Werde einer der 100", wall: "Mauer der Gründer 2027",
  text: "Die ersten 100, die vom 1. bis 10. Januar das Paket mit 25.000 Tide nehmen, entzünden ihren eigenen goldenen Leuchtturm.",
  gets: ["Ein goldener Leuchtturm mit deiner Nummer und deinem Namen auf deinem Grundstück", "Dein Name auf der Mauer im Expo Park, für alle sichtbar", "Ein goldener Rahmen um dein Bild, für immer"],
  left: (n, of) => `Noch ${n} von ${of}`, from: (d) => `Ab ${d}`, until: (d) => `Bis ${d}`,
  over: "Die Aktion ist vorbei. Die Namen bleiben auf der Mauer.", busy: "Die letzten Nummern werden gerade von anderen bezahlt. Schau in 15 Minuten wieder vorbei.",
  goals: "Gemeinsam: Geschenke für alle Bewohner", goal: (n) => `${n} Leuchttürme`,
  gifts: { fireworks: "Jeden Abend Feuerwerk über der Stadt", lantern: "Eine goldene Laterne für alle", star: "Ein Stern der Morgenröte für alle, nie im Verkauf" },
  news: { fireworks: "10 Leuchttürme strahlen: jeden Abend Feuerwerk über der Stadt!", lantern: "25 Leuchttürme strahlen: Deine goldene Laterne ist da!", star: "53 Leuchttürme strahlen: Dein Stern der Morgenröte ist da!" },
  nobody: "Nummer 1 ist noch frei.", buy: "Meinen Leuchtturm entzünden", mine: (n) => `Deine Nummer: ${n}`, thanks: "Dein goldener Leuchtturm ist da!", place: "Auf ein Grundstück stellen", see: "Die Mauer auf der Karte sehen",
};
const es: HundredStrings = {
  title: "100 Fundadores de 2027", head: "Sé uno de los 100", wall: "Muro de los Fundadores 2027",
  text: "Los primeros 100 que lleven el paquete de 25.000 Tide del 1 al 10 de enero encienden su propio faro dorado.",
  gets: ["Un faro dorado con tu número y tu nombre en tu parcela", "Tu nombre en el muro de Expo Park, a la vista de todos", "Un marco dorado en tu retrato, para siempre"],
  left: (n, of) => `Quedan ${n} de ${of}`, from: (d) => `Desde el ${d}`, until: (d) => `Hasta el ${d}`,
  over: "La venta terminó. Los nombres siguen en el muro.", busy: "Otros están pagando los últimos números. Vuelve en 15 minutos.",
  goals: "Juntos: regalos para cada residente", goal: (n) => `${n} faros`,
  gifts: { fireworks: "Fuegos artificiales sobre la ciudad cada noche", lantern: "Un farol dorado para todos", star: "Una estrella del alba para todos, nunca a la venta" },
  news: { fireworks: "10 faros brillan: ¡fuegos artificiales sobre la ciudad cada noche!", lantern: "25 faros brillan: ¡ya tienes tu farol dorado!", star: "53 faros brillan: ¡ya tienes tu estrella del alba!" },
  nobody: "El número 1 sigue libre.", buy: "Encender mi faro", mine: (n) => `Tu número: ${n}`, thanks: "¡Tu faro dorado ya está aquí!", place: "Ponerlo en una parcela", see: "Ver el muro en el mapa",
};
const pt: HundredStrings = {
  title: "100 Fundadores de 2027", head: "Seja um dos 100", wall: "Muro dos Fundadores 2027",
  text: "Os primeiros 100 que levarem o pacote de 25.000 Tide de 1 a 10 de janeiro acendem o seu próprio farol dourado.",
  gets: ["Um farol dourado com seu número e nome no seu lote", "Seu nome no muro do Expo Park, à vista de todos", "Uma moldura dourada no seu retrato, para sempre"],
  left: (n, of) => `Restam ${n} de ${of}`, from: (d) => `A partir de ${d}`, until: (d) => `Até ${d}`,
  over: "A venda acabou. Os nomes ficam no muro.", busy: "Outras pessoas estão pagando os últimos números. Volte em 15 minutos.",
  goals: "Juntos: presentes para cada morador", goal: (n) => `${n} faróis`,
  gifts: { fireworks: "Fogos de artifício sobre a cidade toda noite", lantern: "Uma lanterna dourada para todos", star: "Uma estrela da aurora para todos, nunca à venda" },
  news: { fireworks: "10 faróis brilham: fogos sobre a cidade toda noite!", lantern: "25 faróis brilham: sua lanterna dourada chegou!", star: "53 faróis brilham: sua estrela da aurora chegou!" },
  nobody: "O número 1 ainda está livre.", buy: "Acender meu farol", mine: (n) => `Seu número: ${n}`, thanks: "Seu farol dourado chegou!", place: "Colocar em um lote", see: "Ver o muro no mapa",
};
const ja: HundredStrings = {
  title: "2027年の創設者100人", head: "100人のひとりになろう", wall: "2027年 創設者の壁",
  text: "1月1日から10日までに25,000 Tideパックを手に入れた先着100人が、自分だけの黄金の灯台をともします。",
  gets: ["あなたの番号と名前が入った黄金の灯台を区画に", "Expo Parkの壁に、誰もが見られるあなたの名前", "プロフィール画像にずっと残る金のフレーム"],
  left: (n, of) => `残り ${n} / ${of}`, from: (d) => `${d}スタート`, until: (d) => `${d}まで`,
  over: "販売は終了しました。名前は壁に残ります。", busy: "最後の番号はほかの人が支払い中です。15分後にもう一度ご確認ください。",
  goals: "みんなで達成：住民全員に贈り物", goal: (n) => `灯台 ${n} 基`,
  gifts: { fireworks: "毎晩、街の上に花火", lantern: "全員に黄金のランタン", star: "全員に非売品の夜明けの星" },
  news: { fireworks: "灯台が10基ともりました：毎晩、街の上に花火！", lantern: "灯台が25基ともりました：黄金のランタンが届きました！", star: "灯台が53基ともりました：夜明けの星が届きました！" },
  nobody: "1番はまだ空いています。", buy: "灯台をともす", mine: (n) => `あなたの番号：${n}`, thanks: "黄金の灯台が届きました！", place: "区画に置く", see: "地図で壁を見る",
};
const ko: HundredStrings = {
  title: "2027 창립자 100인", head: "100인 중 한 명이 되세요", wall: "2027 창립자의 벽",
  text: "1월 1일부터 10일까지 25,000 Tide 팩을 구매한 선착순 100명이 자신만의 황금 등대를 밝힙니다.",
  gets: ["내 번호와 이름이 새겨진 황금 등대를 내 땅에", "Expo Park의 벽에 모두가 보는 내 이름", "내 프로필 그림에 영원한 황금 테두리"],
  left: (n, of) => `${of}개 중 ${n}개 남음`, from: (d) => `${d} 시작`, until: (d) => `${d}까지`,
  over: "판매가 끝났습니다. 이름은 벽에 그대로 남습니다.", busy: "마지막 번호들을 다른 분들이 결제 중입니다. 15분 후에 다시 확인해 주세요.",
  goals: "함께: 모든 주민에게 선물", goal: (n) => `등대 ${n}개`,
  gifts: { fireworks: "매일 저녁 도시 위의 불꽃놀이", lantern: "모두에게 황금 등불", star: "모두에게 판매하지 않는 새벽별" },
  news: { fireworks: "등대 10개가 켜졌어요: 매일 저녁 도시 위로 불꽃놀이!", lantern: "등대 25개가 켜졌어요: 황금 등불이 도착했어요!", star: "등대 53개가 켜졌어요: 새벽별이 도착했어요!" },
  nobody: "1번이 아직 비어 있습니다.", buy: "내 등대 밝히기", mine: (n) => `내 번호: ${n}`, thanks: "황금 등대가 도착했어요!", place: "땅에 놓기", see: "지도에서 벽 보기",
};
const tr: HundredStrings = {
  title: "2027'nin 100 Kurucusu", head: "100 kişiden biri ol", wall: "2027 Kurucular Duvarı",
  text: "1-10 Ocak arasında 25.000 Tide paketini alan ilk 100 kişi kendi altın deniz fenerini yakar.",
  gets: ["Arsanda numaran ve adınla altın bir deniz feneri", "Expo Park'taki duvarda herkesin gördüğü adın", "Resminin çevresinde kalıcı altın çerçeve"],
  left: (n, of) => `${of} adetten ${n} kaldı`, from: (d) => `Başlangıç: ${d}`, until: (d) => `Son gün: ${d}`,
  over: "Satış bitti. Adlar duvarda kalıyor.", busy: "Son numaraları şu anda başkaları ödüyor. 15 dakika sonra tekrar bak.",
  goals: "Birlikte: her sakine hediye", goal: (n) => `${n} deniz feneri`,
  gifts: { fireworks: "Her akşam şehrin üstünde havai fişek", lantern: "Herkese altın fener", star: "Herkese hiç satılmayan şafak yıldızı" },
  news: { fireworks: "10 deniz feneri parlıyor: her akşam şehrin üstünde havai fişek!", lantern: "25 deniz feneri parlıyor: altın fenerin geldi!", star: "53 deniz feneri parlıyor: şafak yıldızın geldi!" },
  nobody: "1 numara hâlâ boş.", buy: "Fenerimi yak", mine: (n) => `Numaran: ${n}`, thanks: "Altın deniz fenerin geldi!", place: "Bir arsaya koy", see: "Duvarı haritada gör",
};
const th: HundredStrings = {
  title: "ผู้ก่อตั้ง 100 คนแห่งปี 2027", head: "มาเป็นหนึ่งใน 100 คน", wall: "กำแพงผู้ก่อตั้ง 2027",
  text: "100 คนแรกที่ซื้อแพ็ก 25,000 Tide ระหว่างวันที่ 1 ถึง 10 มกราคม จะได้จุดประภาคารทองของตัวเอง",
  gets: ["ประภาคารทองพร้อมหมายเลขและชื่อของคุณบนที่ดินของคุณ", "ชื่อของคุณบนกำแพงใน Expo Park ที่ทุกคนเห็น", "กรอบทองรอบรูปของคุณตลอดไป"],
  left: (n, of) => `เหลือ ${n} จาก ${of}`, from: (d) => `เริ่ม ${d}`, until: (d) => `ถึง ${d}`,
  over: "การขายสิ้นสุดแล้ว ชื่อทั้งหมดยังอยู่บนกำแพง", busy: "มีคนกำลังชำระเงินสำหรับหมายเลขสุดท้ายอยู่ กลับมาดูใหม่ใน 15 นาที",
  goals: "ร่วมกัน: ของขวัญสำหรับผู้อยู่อาศัยทุกคน", goal: (n) => `ประภาคาร ${n} แห่ง`,
  gifts: { fireworks: "พลุเหนือเมืองทุกเย็น", lantern: "โคมทองสำหรับทุกคน", star: "ดาวรุ่งอรุณสำหรับทุกคน ไม่มีขาย" },
  news: { fireworks: "ประภาคาร 10 แห่งส่องสว่าง: พลุเหนือเมืองทุกเย็น!", lantern: "ประภาคาร 25 แห่งส่องสว่าง: โคมทองของคุณมาแล้ว!", star: "ประภาคาร 53 แห่งส่องสว่าง: ดาวรุ่งอรุณของคุณมาแล้ว!" },
  nobody: "หมายเลข 1 ยังว่างอยู่", buy: "จุดประภาคารของฉัน", mine: (n) => `หมายเลขของคุณ: ${n}`, thanks: "ประภาคารทองของคุณมาแล้ว!", place: "วางบนที่ดิน", see: "ดูกำแพงบนแผนที่",
};
const ar: HundredStrings = {
  title: "100 مؤسس لعام 2027", head: "كن واحدًا من المئة", wall: "جدار المؤسسين 2027",
  text: "أول 100 شخص يأخذون حزمة 25,000 Tide من 1 إلى 10 يناير يضيئون منارة ذهبية خاصة بهم.",
  gets: ["منارة ذهبية برقمك واسمك على أرضك", "اسمك على الجدار في Expo Park يراه الجميع", "إطار ذهبي حول صورتك إلى الأبد"],
  left: (n, of) => `بقي ${n} من ${of}`, from: (d) => `يبدأ في ${d}`, until: (d) => `حتى ${d}`,
  over: "انتهى العرض، وتبقى الأسماء على الجدار.", busy: "هناك من يدفع الآن مقابل الأرقام الأخيرة. عد بعد 15 دقيقة.",
  goals: "معًا: هدايا لكل ساكن", goal: (n) => `${n} منارة`,
  gifts: { fireworks: "ألعاب نارية فوق المدينة كل مساء", lantern: "فانوس ذهبي للجميع", star: "نجمة الفجر للجميع، لا تُباع أبدًا" },
  news: { fireworks: "أضاءت 10 منارات: ألعاب نارية فوق المدينة كل مساء!", lantern: "أضاءت 25 منارة: وصل فانوسك الذهبي!", star: "أضاءت 53 منارة: وصلت نجمة الفجر!" },
  nobody: "الرقم 1 ما زال متاحًا.", buy: "أضئ منارتي", mine: (n) => `رقمك: ${n}`, thanks: "وصلت منارتك الذهبية!", place: "ضعها على أرض", see: "شاهد الجدار على الخريطة",
};
const bg: HundredStrings = {
  title: "100 основатели на 2027", head: "Станете един от стоте", wall: "Стена на основателите 2027",
  text: "Първите 100, които вземат пакета с 25 000 Tide от 1 до 10 януари, запалват свой собствен златен фар.",
  gets: ["Златен фар с вашия номер и име на вашия парцел", "Името ви на стената в Expo Park, видимо за всички", "Златна рамка около вашата снимка, завинаги"],
  left: (n, of) => `Остават ${n} от ${of}`, from: (d) => `Започва на ${d}`, until: (d) => `До ${d}`,
  over: "Акцията приключи. Имената остават на стената.", busy: "В момента други плащат последните номера. Погледнете отново след 15 минути.",
  goals: "Заедно: подаръци за всеки жител", goal: (n) => `${n} фара`,
  gifts: { fireworks: "Фойерверки над града всяка вечер", lantern: "Златен фенер за всички", star: "Звезда на зората за всички, никога не се продава" },
  news: { fireworks: "10 фара светят: фойерверки над града всяка вечер!", lantern: "25 фара светят: вашият златен фенер е тук!", star: "53 фара светят: вашата звезда на зората е тук!" },
  nobody: "Номер 1 още е свободен.", buy: "Запали моя фар", mine: (n) => `Вашият номер: ${n}`, thanks: "Вашият златен фар е тук!", place: "Поставете го на парцел", see: "Вижте стената на картата",
};

export const hundredRegistry: Partial<Record<Language, HundredStrings>> = { en, vi, zh, id, fr, it, de, es, pt, ja, ko, tr, th, ar, bg };
export const hundredStrings = (l: Language): HundredStrings => hundredRegistry[l] ?? en;
