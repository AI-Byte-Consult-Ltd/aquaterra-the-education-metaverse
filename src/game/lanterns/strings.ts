/** Texts of the Lantern Pier, the ribbons, the Harbour Kitchen house and the place line on the map. */
import type { Language } from "@/i18n/translations";
import type { LanternError } from "./api";

const n = (v: number) => v.toLocaleString("en");

export interface LanternStrings {
  pier: string;
  pierText: (district: string) => string;
  lit: (homes: number) => string;
  none: string;
  fresh: string;
  yours: string;
  ribbon: string;
  ribbonText: string;
  saved: string;
  colours: Record<"coral" | "amber" | "lime" | "teal" | "sky" | "violet" | "rose" | "pearl", string>;
  house: string;
  houseText: string;
  sharePlace: string;
  errors: Record<LanternError, string>;
}

const en: LanternStrings = {
  pier: "Lantern Pier", pierText: (d) => `Every home in ${d} with a resident keeps a lantern burning here. A new light means a new neighbour.`,
  lit: (h) => `${n(h)} ${h === 1 ? "lantern is" : "lanterns are"} lit`, none: "No lantern is lit yet. The first home will light the first one.", fresh: "New", yours: "Your home",
  ribbon: "Ribbon on your lantern", ribbonText: "Choose its colour. It is free.", saved: "The ribbon is tied.",
  colours: { coral: "Coral", amber: "Amber", lime: "Lime", teal: "Teal", sky: "Sky blue", violet: "Violet", rose: "Rose", pearl: "Pearl" },
  house: "Harbour Kitchen", houseText: "A cedar home with a living attic. Its wide kitchen window always looks at the nearest water.",
  sharePlace: "Tell a friend where you are",
  errors: { session: "Please sign in again.", not_owner: "Only the owner chooses the ribbon.", no_home: "There is no finished home here yet.", colour: "Choose another colour.", network: "No connection. Please try again." },
};
const vi: LanternStrings = {
  pier: "Bến Đèn Lồng", pierText: (d) => `Mỗi ngôi nhà có cư dân ở ${d} thắp một chiếc đèn lồng tại đây. Đèn mới nghĩa là có hàng xóm mới.`,
  lit: (h) => `${n(h)} đèn lồng đang sáng`, none: "Chưa có đèn nào sáng. Ngôi nhà đầu tiên sẽ thắp chiếc đèn đầu tiên.", fresh: "Mới", yours: "Nhà của bạn",
  ribbon: "Dải ruy băng trên đèn của bạn", ribbonText: "Hãy chọn màu. Miễn phí.", saved: "Đã buộc ruy băng.",
  colours: { coral: "San hô", amber: "Hổ phách", lime: "Xanh chanh", teal: "Xanh mòng két", sky: "Xanh da trời", violet: "Tím", rose: "Hồng", pearl: "Ngọc trai" },
  house: "Nhà Bếp Bến Cảng", houseText: "Ngôi nhà gỗ tuyết tùng có gác mái. Cửa sổ bếp rộng luôn nhìn ra mặt nước gần nhất.",
  sharePlace: "Cho bạn bè biết bạn đang ở đâu",
  errors: { session: "Vui lòng đăng nhập lại.", not_owner: "Chỉ chủ nhà mới chọn được ruy băng.", no_home: "Ở đây chưa có ngôi nhà hoàn thiện.", colour: "Hãy chọn màu khác.", network: "Không có kết nối. Vui lòng thử lại." },
};
const zh: LanternStrings = {
  pier: "燈籠碼頭", pierText: (d) => `${d} 每一戶有居民的家都在這裡點著一盞燈籠。新的燈光代表來了新鄰居。`,
  lit: (h) => `已點亮 ${n(h)} 盞燈籠`, none: "還沒有燈籠亮起。第一戶人家會點亮第一盞。", fresh: "新", yours: "你的家",
  ribbon: "你燈籠上的絲帶", ribbonText: "選擇顏色，免費。", saved: "絲帶已繫好。",
  colours: { coral: "珊瑚色", amber: "琥珀色", lime: "萊姆綠", teal: "藍綠色", sky: "天藍色", violet: "紫色", rose: "玫瑰色", pearl: "珍珠色" },
  house: "港灣廚房小屋", houseText: "帶閣樓的雪松木屋。寬大的廚房窗總是面向最近的水面。",
  sharePlace: "告訴朋友你在哪裡",
  errors: { session: "請重新登入。", not_owner: "只有屋主可以選擇絲帶。", no_home: "這裡還沒有完工的房子。", colour: "請選擇其他顏色。", network: "沒有連線，請再試一次。" },
};
const id: LanternStrings = {
  pier: "Dermaga Lentera", pierText: (d) => `Setiap rumah berpenghuni di ${d} menyalakan satu lentera di sini. Cahaya baru berarti tetangga baru.`,
  lit: (h) => `${n(h)} lentera menyala`, none: "Belum ada lentera yang menyala. Rumah pertama akan menyalakan yang pertama.", fresh: "Baru", yours: "Rumahmu",
  ribbon: "Pita di lenteramu", ribbonText: "Pilih warnanya. Gratis.", saved: "Pita sudah diikat.",
  colours: { coral: "Koral", amber: "Kuning sawo", lime: "Hijau limau", teal: "Hijau toska", sky: "Biru langit", violet: "Ungu", rose: "Merah muda", pearl: "Mutiara" },
  house: "Rumah Dapur Pelabuhan", houseText: "Rumah kayu cedar dengan loteng. Jendela dapurnya yang lebar selalu menghadap perairan terdekat.",
  sharePlace: "Beri tahu teman di mana kamu berada",
  errors: { session: "Silakan masuk lagi.", not_owner: "Hanya pemilik yang memilih pita.", no_home: "Belum ada rumah yang selesai di sini.", colour: "Pilih warna lain.", network: "Tidak ada koneksi. Coba lagi." },
};
const fr: LanternStrings = {
  pier: "Jetée aux lanternes", pierText: (d) => `Chaque maison habitée de ${d} garde ici une lanterne allumée. Une nouvelle lumière, c'est un nouveau voisin.`,
  lit: (h) => (h === 1 ? "1 lanterne allumée" : `${n(h)} lanternes allumées`), none: "Aucune lanterne allumée. La première maison allumera la première.", fresh: "Nouveau", yours: "Votre maison",
  ribbon: "Le ruban de votre lanterne", ribbonText: "Choisissez sa couleur. C'est gratuit.", saved: "Le ruban est noué.",
  colours: { coral: "Corail", amber: "Ambre", lime: "Citron vert", teal: "Bleu canard", sky: "Bleu ciel", violet: "Violet", rose: "Rose", pearl: "Perle" },
  house: "Cuisine du port", houseText: "Une maison en cèdre avec un grenier habité. Sa grande fenêtre de cuisine donne toujours sur l'eau la plus proche.",
  sharePlace: "Dire à un ami où vous êtes",
  errors: { session: "Veuillez vous reconnecter.", not_owner: "Seul le propriétaire choisit le ruban.", no_home: "Il n'y a pas encore de maison terminée ici.", colour: "Choisissez une autre couleur.", network: "Pas de connexion. Réessayez." },
};
const it: LanternStrings = {
  pier: "Molo delle lanterne", pierText: (d) => `Ogni casa abitata di ${d} tiene accesa qui una lanterna. Una nuova luce vuol dire un nuovo vicino.`,
  lit: (h) => (h === 1 ? "1 lanterna accesa" : `${n(h)} lanterne accese`), none: "Nessuna lanterna è ancora accesa. La prima casa accenderà la prima.", fresh: "Nuova", yours: "Casa tua",
  ribbon: "Il nastro della tua lanterna", ribbonText: "Scegli il colore. È gratis.", saved: "Il nastro è legato.",
  colours: { coral: "Corallo", amber: "Ambra", lime: "Lime", teal: "Ottanio", sky: "Azzurro", violet: "Viola", rose: "Rosa", pearl: "Perla" },
  house: "Cucina sul porto", houseText: "Una casa di cedro con la mansarda abitata. La grande finestra della cucina guarda sempre l'acqua più vicina.",
  sharePlace: "Di' a un amico dove sei",
  errors: { session: "Accedi di nuovo.", not_owner: "Solo il proprietario sceglie il nastro.", no_home: "Qui non c'è ancora una casa finita.", colour: "Scegli un altro colore.", network: "Nessuna connessione. Riprova." },
};
const de: LanternStrings = {
  pier: "Laternensteg", pierText: (d) => `Für jedes bewohnte Haus in ${d} brennt hier eine Laterne. Ein neues Licht heißt: ein neuer Nachbar.`,
  lit: (h) => (h === 1 ? "1 Laterne brennt" : `${n(h)} Laternen brennen`), none: "Noch brennt keine Laterne. Das erste Haus zündet die erste an.", fresh: "Neu", yours: "Dein Haus",
  ribbon: "Das Band an deiner Laterne", ribbonText: "Wähle die Farbe. Es kostet nichts.", saved: "Das Band ist gebunden.",
  colours: { coral: "Koralle", amber: "Bernstein", lime: "Limette", teal: "Petrol", sky: "Himmelblau", violet: "Violett", rose: "Rosa", pearl: "Perle" },
  house: "Hafenküche", houseText: "Ein Zedernhaus mit bewohntem Dachboden. Das breite Küchenfenster blickt immer auf das nächste Wasser.",
  sharePlace: "Sag einem Freund, wo du bist",
  errors: { session: "Bitte melde dich erneut an.", not_owner: "Nur der Besitzer wählt das Band.", no_home: "Hier steht noch kein fertiges Haus.", colour: "Wähle eine andere Farbe.", network: "Keine Verbindung. Versuch es erneut." },
};
const ar: LanternStrings = {
  pier: "رصيف الفوانيس", pierText: (d) => `كل بيت مسكون في ${d} يُبقي فانوسًا مضاءً هنا. الضوء الجديد يعني جارًا جديدًا.`,
  lit: (h) => `الفوانيس المضاءة: ${n(h)}`, none: "لا يوجد فانوس مضاء بعد. أول بيت سيضيء أول فانوس.", fresh: "جديد", yours: "بيتك",
  ribbon: "شريط فانوسك", ribbonText: "اختر اللون، مجانًا.", saved: "تم ربط الشريط.",
  colours: { coral: "مرجاني", amber: "كهرماني", lime: "ليموني", teal: "أزرق مخضر", sky: "سماوي", violet: "بنفسجي", rose: "وردي", pearl: "لؤلؤي" },
  house: "مطبخ الميناء", houseText: "بيت من خشب الأرز بعلّية مسكونة. نافذة المطبخ الواسعة تطل دائمًا على أقرب ماء.",
  sharePlace: "أخبر صديقًا بمكانك",
  errors: { session: "يرجى تسجيل الدخول مجددًا.", not_owner: "المالك وحده يختار الشريط.", no_home: "لا يوجد بيت مكتمل هنا بعد.", colour: "اختر لونًا آخر.", network: "لا يوجد اتصال. حاول مرة أخرى." },
};
const bg: LanternStrings = {
  pier: "Кей на фенерите", pierText: (d) => `Всеки обитаван дом в ${d} поддържа тук един запален фенер. Нова светлина означава нов съсед.`,
  lit: (h) => (h === 1 ? "Свети 1 фенер" : `Светят ${n(h)} фенера`), none: "Още няма запален фенер. Първият дом ще запали първия.", fresh: "Нов", yours: "Вашият дом",
  ribbon: "Панделката на вашия фенер", ribbonText: "Изберете цвета. Безплатно е.", saved: "Панделката е вързана.",
  colours: { coral: "Корал", amber: "Кехлибар", lime: "Лайм", teal: "Тюркоаз", sky: "Небесносиньо", violet: "Виолетово", rose: "Розово", pearl: "Перла" },
  house: "Кухня на пристана", houseText: "Дом от кедър с обитаем таван. Широкият кухненски прозорец винаги гледа към най-близката вода.",
  sharePlace: "Кажете на приятел къде сте",
  errors: { session: "Моля, влезте отново.", not_owner: "Само собственикът избира панделката.", no_home: "Тук още няма завършен дом.", colour: "Изберете друг цвят.", network: "Няма връзка. Опитайте отново." },
};

export const lanternRegistry: Partial<Record<Language, LanternStrings>> = { en, vi, zh, id, fr, it, de, ar, bg };
export const lanternStrings = (lang: Language): LanternStrings => lanternRegistry[lang] ?? en;
