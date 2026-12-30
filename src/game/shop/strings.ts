import type { Language } from "@/i18n/translations";

export interface ShopStrings {
  title: string;
  packs: string;
  tide: string;
  wonders: string;
  wondersNote: string;
  land: string;
  rides: string;
  /** Badge and note on what exists once. */
  once: string;
  /** Somebody else is paying for it now. */
  held: string;
  otherPay: string;
  failed: string;
  /** The full-screen offer at sign-in. */
  tideHead: string;
  tideText: string;
  wonderHead: string;
  later: string;
  open: string;
}

const en: ShopStrings = {
  title: "Shop", packs: "Special packs", tide: "Tide", wonders: "Wonders of the world", wondersNote: "Each is sold only once and carries the name of its owner.",
  land: "For your land", rides: "Vehicles and boats", once: "One in the world", held: "Reserved", otherPay: "Other ways to pay", failed: "The shop did not load. Try again.",
  tideHead: "More Tide for big plans", tideText: "For land, a home, boats and vehicles.", wonderHead: "Your name on a wonder", later: "Not now", open: "See the whole shop",
};
const es: ShopStrings = {
  title: "Tienda", packs: "Paquetes especiales", tide: "Tide", wonders: "Maravillas del mundo", wondersNote: "Cada una se vende una sola vez y lleva el nombre de su dueño.",
  land: "Para tu terreno", rides: "Vehículos y barcos", once: "Única en el mundo", held: "Reservada", otherPay: "Otras formas de pago", failed: "La tienda no se cargó. Inténtalo de nuevo.",
  tideHead: "Más Tide para grandes planes", tideText: "Para terrenos, una casa, barcos y vehículos.", wonderHead: "Tu nombre en una maravilla", later: "Ahora no", open: "Ver toda la tienda",
};
const pt: ShopStrings = {
  title: "Loja", packs: "Pacotes especiais", tide: "Tide", wonders: "Maravilhas do mundo", wondersNote: "Cada uma é vendida uma única vez e leva o nome do dono.",
  land: "Para o seu lote", rides: "Veículos e barcos", once: "Única no mundo", held: "Reservada", otherPay: "Outras formas de pagar", failed: "A loja não carregou. Tente de novo.",
  tideHead: "Mais Tide para grandes planos", tideText: "Para terrenos, casa, barcos e veículos.", wonderHead: "Seu nome em uma maravilha", later: "Agora não", open: "Ver a loja inteira",
};
const fr: ShopStrings = {
  title: "Boutique", packs: "Packs spéciaux", tide: "Tide", wonders: "Merveilles du monde", wondersNote: "Chacune n'est vendue qu'une fois et porte le nom de son propriétaire.",
  land: "Pour votre terrain", rides: "Véhicules et bateaux", once: "Unique au monde", held: "Réservée", otherPay: "Autres moyens de paiement", failed: "La boutique ne s'est pas chargée. Réessayez.",
  tideHead: "Plus de Tide pour de grands projets", tideText: "Pour des terrains, une maison, des bateaux et des véhicules.", wonderHead: "Votre nom sur une merveille", later: "Pas maintenant", open: "Voir toute la boutique",
};
const it: ShopStrings = {
  title: "Negozio", packs: "Pacchetti speciali", tide: "Tide", wonders: "Meraviglie del mondo", wondersNote: "Ognuna si vende una volta sola e porta il nome del proprietario.",
  land: "Per il tuo terreno", rides: "Veicoli e barche", once: "Unica al mondo", held: "Prenotata", otherPay: "Altri modi di pagare", failed: "Il negozio non si è caricato. Riprova.",
  tideHead: "Più Tide per grandi progetti", tideText: "Per terreni, una casa, barche e veicoli.", wonderHead: "Il tuo nome su una meraviglia", later: "Non ora", open: "Vedi tutto il negozio",
};
const de: ShopStrings = {
  title: "Shop", packs: "Besondere Pakete", tide: "Tide", wonders: "Weltwunder", wondersNote: "Jedes wird nur einmal verkauft und trägt den Namen seines Besitzers.",
  land: "Für dein Land", rides: "Fahrzeuge und Boote", once: "Einmalig auf der Welt", held: "Reserviert", otherPay: "Andere Zahlungsarten", failed: "Der Shop wurde nicht geladen. Versuch es noch einmal.",
  tideHead: "Mehr Tide für große Pläne", tideText: "Für Land, ein Haus, Boote und Fahrzeuge.", wonderHead: "Dein Name auf einem Weltwunder", later: "Nicht jetzt", open: "Zum ganzen Shop",
};
const id: ShopStrings = {
  title: "Toko", packs: "Paket spesial", tide: "Tide", wonders: "Keajaiban dunia", wondersNote: "Masing-masing hanya dijual sekali dan memuat nama pemiliknya.",
  land: "Untuk tanahmu", rides: "Kendaraan dan perahu", once: "Satu-satunya di dunia", held: "Sedang dipesan", otherPay: "Cara bayar lain", failed: "Toko gagal dimuat. Coba lagi.",
  tideHead: "Lebih banyak Tide untuk rencana besar", tideText: "Untuk tanah, rumah, perahu, dan kendaraan.", wonderHead: "Namamu di sebuah keajaiban", later: "Nanti saja", open: "Lihat seluruh toko",
};
const vi: ShopStrings = {
  title: "Cửa hàng", packs: "Gói đặc biệt", tide: "Tide", wonders: "Kỳ quan thế giới", wondersNote: "Mỗi kỳ quan chỉ bán một lần và mang tên chủ nhân.",
  land: "Cho đất của bạn", rides: "Xe và thuyền", once: "Duy nhất trên thế giới", held: "Đang được giữ", otherPay: "Cách thanh toán khác", failed: "Chưa tải được cửa hàng. Hãy thử lại.",
  tideHead: "Thêm Tide cho kế hoạch lớn", tideText: "Để mua đất, nhà, thuyền và xe.", wonderHead: "Tên bạn trên một kỳ quan", later: "Để sau", open: "Xem cả cửa hàng",
};
const zh: ShopStrings = {
  title: "商店", packs: "特別禮包", tide: "Tide", wonders: "世界奇觀", wondersNote: "每座只出售一次，並刻上主人的名字。",
  land: "裝飾你的土地", rides: "車輛與船隻", once: "全世界唯一", held: "已被預訂", otherPay: "其他付款方式", failed: "商店載入失敗，請再試一次。",
  tideHead: "更多 Tide，成就大計畫", tideText: "用來購買土地、房屋、船隻和車輛。", wonderHead: "讓奇觀刻上你的名字", later: "以後再說", open: "逛逛整間商店",
};
const ja: ShopStrings = {
  title: "ショップ", packs: "特別パック", tide: "Tide", wonders: "世界の名所", wondersNote: "どれも販売は一度きり。持ち主の名前が刻まれます。",
  land: "あなたの土地に", rides: "乗り物と船", once: "世界に一つ", held: "予約中", otherPay: "その他の支払い方法", failed: "ショップを読み込めませんでした。もう一度お試しください。",
  tideHead: "大きな計画にもっとTideを", tideText: "土地、家、船、乗り物に使えます。", wonderHead: "名所にあなたの名前を", later: "あとで", open: "ショップをすべて見る",
};
const ko: ShopStrings = {
  title: "상점", packs: "특별 팩", tide: "Tide", wonders: "세계의 명소", wondersNote: "각각 단 한 번만 판매되며 주인의 이름이 새겨집니다.",
  land: "내 땅을 위해", rides: "탈것과 배", once: "세계에 단 하나", held: "예약됨", otherPay: "다른 결제 방법", failed: "상점을 불러오지 못했습니다. 다시 시도하세요.",
  tideHead: "큰 계획을 위한 더 많은 Tide", tideText: "땅, 집, 배, 탈것에 사용하세요.", wonderHead: "명소에 당신의 이름을", later: "나중에", open: "상점 전체 보기",
};
const tr: ShopStrings = {
  title: "Mağaza", packs: "Özel paketler", tide: "Tide", wonders: "Dünya harikaları", wondersNote: "Her biri yalnızca bir kez satılır ve sahibinin adını taşır.",
  land: "Arsan için", rides: "Araçlar ve tekneler", once: "Dünyada tek", held: "Ayrıldı", otherPay: "Diğer ödeme yolları", failed: "Mağaza yüklenemedi. Tekrar dene.",
  tideHead: "Büyük planlar için daha çok Tide", tideText: "Arsa, ev, tekne ve araçlar için.", wonderHead: "Bir harikada senin adın", later: "Şimdi değil", open: "Tüm mağazayı gör",
};
const th: ShopStrings = {
  title: "ร้านค้า", packs: "แพ็กพิเศษ", tide: "Tide", wonders: "สิ่งมหัศจรรย์ของโลก", wondersNote: "แต่ละแห่งขายเพียงครั้งเดียวและมีชื่อเจ้าของติดอยู่",
  land: "สำหรับที่ดินของคุณ", rides: "ยานพาหนะและเรือ", once: "หนึ่งเดียวในโลก", held: "ถูกจองอยู่", otherPay: "วิธีชำระเงินอื่น", failed: "โหลดร้านค้าไม่สำเร็จ ลองอีกครั้ง",
  tideHead: "เพิ่ม Tide สำหรับแผนใหญ่", tideText: "สำหรับที่ดิน บ้าน เรือ และยานพาหนะ", wonderHead: "ชื่อของคุณบนสิ่งมหัศจรรย์", later: "ไว้ทีหลัง", open: "ดูร้านค้าทั้งหมด",
};
const ar: ShopStrings = {
  title: "المتجر", packs: "حزم خاصة", tide: "Tide", wonders: "عجائب العالم", wondersNote: "كل واحدة تُباع مرة واحدة فقط وتحمل اسم صاحبها.",
  land: "لأرضك", rides: "المركبات والقوارب", once: "الوحيدة في العالم", held: "محجوزة", otherPay: "طرق دفع أخرى", failed: "لم يتم تحميل المتجر. حاول مرة أخرى.",
  tideHead: "المزيد من Tide لخططك الكبيرة", tideText: "للأراضي والمنزل والقوارب والمركبات.", wonderHead: "اسمك على إحدى العجائب", later: "ليس الآن", open: "شاهد المتجر كاملاً",
};
const bg: ShopStrings = {
  title: "Магазин", packs: "Специални пакети", tide: "Tide", wonders: "Чудесата на света", wondersNote: "Всяко се продава само веднъж и носи името на собственика си.",
  land: "За вашата земя", rides: "Превозни средства и лодки", once: "Единствено в света", held: "Запазено", otherPay: "Други начини на плащане", failed: "Магазинът не се зареди. Опитайте отново.",
  tideHead: "Повече Tide за големи планове", tideText: "За земя, дом, лодки и превозни средства.", wonderHead: "Вашето име върху чудо на света", later: "Не сега", open: "Към целия магазин",
};

export const shopRegistry: Partial<Record<Language, ShopStrings>> = { en, es, pt, fr, it, de, id, vi, zh, ja, ko, tr, th, ar, bg };
export const shopStrings = (l: Language): ShopStrings => shopRegistry[l] ?? en;
