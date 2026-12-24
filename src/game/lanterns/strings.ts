/** Texts of the Lantern Pier, the ribbons, the Harbour Kitchen house and the place line on the map. */
import type { Language } from "@/i18n/translations";
import type { LanternError } from "./api";
import { th } from "./strings.th";
import { tr } from "./strings.tr";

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
  neighbours: (district: string) => string;
  homes: (n: number) => string;
  nobody: string;
  hello: string;
  helloDone: string;
  newNeighbour: (district: string) => string;
  sit: string;
  stand: string;
  sitHome: string;
  sitText: string;
  goHome: string;
  errors: Record<LanternError, string>;
}

const en: LanternStrings = {
  pier: "Lantern Pier", pierText: (d) => `Every home in ${d} with a resident keeps a lantern burning here. A new light means a new neighbour.`,
  lit: (h) => `${n(h)} ${h === 1 ? "lantern is" : "lanterns are"} lit`, none: "No lantern is lit yet. The first home will light the first one.", fresh: "New", yours: "Your home",
  ribbon: "Ribbon on your lantern", ribbonText: "Choose its colour. It is free.", saved: "The ribbon is tied.",
  colours: { coral: "Coral", amber: "Amber", lime: "Lime", teal: "Teal", sky: "Sky blue", violet: "Violet", rose: "Rose", pearl: "Pearl" },
  house: "Harbour Kitchen", houseText: "A cedar home with a living attic. Its wide kitchen window always looks at the nearest water.",
  sharePlace: "Tell a friend where you are",
  neighbours: (d) => `Neighbours in ${d}`, homes: (k) => `${n(k)} ${k === 1 ? "home" : "homes"}`, nobody: "No one lives here yet. The first home will be the first neighbour.", hello: "Say hello", helloDone: "You said hello", newNeighbour: (d) => `New neighbour in ${d}`, sit: "Sit on the bench", stand: "Stand up", sitHome: "Your home is lit on the shore.", sitText: "The lights of the neighbourhood, seen from the end of the pier.", goHome: "Take me home",
  errors: { session: "Please sign in again.", not_owner: "Only the owner chooses the ribbon.", no_home: "There is no finished home here yet.", colour: "Choose another colour.", network: "No connection. Please try again." },
};
const vi: LanternStrings = {
  pier: "Bến Đèn Lồng", pierText: (d) => `Mỗi ngôi nhà có cư dân ở ${d} thắp một chiếc đèn lồng tại đây. Đèn mới nghĩa là có hàng xóm mới.`,
  lit: (h) => `${n(h)} đèn lồng đang sáng`, none: "Chưa có đèn nào sáng. Ngôi nhà đầu tiên sẽ thắp chiếc đèn đầu tiên.", fresh: "Mới", yours: "Nhà của bạn",
  ribbon: "Dải ruy băng trên đèn của bạn", ribbonText: "Hãy chọn màu. Miễn phí.", saved: "Đã buộc ruy băng.",
  colours: { coral: "San hô", amber: "Hổ phách", lime: "Xanh chanh", teal: "Xanh mòng két", sky: "Xanh da trời", violet: "Tím", rose: "Hồng", pearl: "Ngọc trai" },
  house: "Nhà Bếp Bến Cảng", houseText: "Ngôi nhà gỗ tuyết tùng có gác mái. Cửa sổ bếp rộng luôn nhìn ra mặt nước gần nhất.",
  sharePlace: "Cho bạn bè biết bạn đang ở đâu",
  neighbours: (d) => `Hàng xóm ở ${d}`, homes: (k) => `${n(k)} ngôi nhà`, nobody: "Chưa có ai sống ở đây. Ngôi nhà đầu tiên sẽ là hàng xóm đầu tiên.", hello: "Chào hỏi", helloDone: "Bạn đã chào", newNeighbour: (d) => `Hàng xóm mới ở ${d}`, sit: "Ngồi xuống ghế", stand: "Đứng dậy", sitHome: "Nhà của bạn đang sáng đèn trên bờ.", sitText: "Ánh đèn của khu phố, nhìn từ cuối bến.", goHome: "Đưa tôi về nhà",
  errors: { session: "Vui lòng đăng nhập lại.", not_owner: "Chỉ chủ nhà mới chọn được ruy băng.", no_home: "Ở đây chưa có ngôi nhà hoàn thiện.", colour: "Hãy chọn màu khác.", network: "Không có kết nối. Vui lòng thử lại." },
};
const zh: LanternStrings = {
  pier: "燈籠碼頭", pierText: (d) => `${d} 每一戶有居民的家都在這裡點著一盞燈籠。新的燈光代表來了新鄰居。`,
  lit: (h) => `已點亮 ${n(h)} 盞燈籠`, none: "還沒有燈籠亮起。第一戶人家會點亮第一盞。", fresh: "新", yours: "你的家",
  ribbon: "你燈籠上的絲帶", ribbonText: "選擇顏色，免費。", saved: "絲帶已繫好。",
  colours: { coral: "珊瑚色", amber: "琥珀色", lime: "萊姆綠", teal: "藍綠色", sky: "天藍色", violet: "紫色", rose: "玫瑰色", pearl: "珍珠色" },
  house: "港灣廚房小屋", houseText: "帶閣樓的雪松木屋。寬大的廚房窗總是面向最近的水面。",
  sharePlace: "告訴朋友你在哪裡",
  neighbours: (d) => `${d} 的鄰居`, homes: (k) => `${n(k)} 間房子`, nobody: "這裡還沒有人住。第一戶人家就是第一位鄰居。", hello: "打招呼", helloDone: "已打招呼", newNeighbour: (d) => `${d} 來了新鄰居`, sit: "坐在長椅上", stand: "站起來", sitHome: "你的家在岸上亮著燈。", sitText: "從碼頭盡頭看到的鄰里燈火。", goHome: "帶我回家",
  errors: { session: "請重新登入。", not_owner: "只有屋主可以選擇絲帶。", no_home: "這裡還沒有完工的房子。", colour: "請選擇其他顏色。", network: "沒有連線，請再試一次。" },
};
const id: LanternStrings = {
  pier: "Dermaga Lentera", pierText: (d) => `Setiap rumah berpenghuni di ${d} menyalakan satu lentera di sini. Cahaya baru berarti tetangga baru.`,
  lit: (h) => `${n(h)} lentera menyala`, none: "Belum ada lentera yang menyala. Rumah pertama akan menyalakan yang pertama.", fresh: "Baru", yours: "Rumahmu",
  ribbon: "Pita di lenteramu", ribbonText: "Pilih warnanya. Gratis.", saved: "Pita sudah diikat.",
  colours: { coral: "Koral", amber: "Kuning sawo", lime: "Hijau limau", teal: "Hijau toska", sky: "Biru langit", violet: "Ungu", rose: "Merah muda", pearl: "Mutiara" },
  house: "Rumah Dapur Pelabuhan", houseText: "Rumah kayu cedar dengan loteng. Jendela dapurnya yang lebar selalu menghadap perairan terdekat.",
  sharePlace: "Beri tahu teman di mana kamu berada",
  neighbours: (d) => `Tetangga di ${d}`, homes: (k) => `${n(k)} rumah`, nobody: "Belum ada yang tinggal di sini. Rumah pertama akan menjadi tetangga pertama.", hello: "Sapa", helloDone: "Sudah disapa", newNeighbour: (d) => `Tetangga baru di ${d}`, sit: "Duduk di bangku", stand: "Berdiri", sitHome: "Rumahmu menyala di tepi pantai.", sitText: "Cahaya lingkungan, dilihat dari ujung dermaga.", goHome: "Antar aku pulang",
  errors: { session: "Silakan masuk lagi.", not_owner: "Hanya pemilik yang memilih pita.", no_home: "Belum ada rumah yang selesai di sini.", colour: "Pilih warna lain.", network: "Tidak ada koneksi. Coba lagi." },
};
const fr: LanternStrings = {
  pier: "Jetée aux lanternes", pierText: (d) => `Chaque maison habitée de ${d} garde ici une lanterne allumée. Une nouvelle lumière, c'est un nouveau voisin.`,
  lit: (h) => (h === 1 ? "1 lanterne allumée" : `${n(h)} lanternes allumées`), none: "Aucune lanterne allumée. La première maison allumera la première.", fresh: "Nouveau", yours: "Votre maison",
  ribbon: "Le ruban de votre lanterne", ribbonText: "Choisissez sa couleur. C'est gratuit.", saved: "Le ruban est noué.",
  colours: { coral: "Corail", amber: "Ambre", lime: "Citron vert", teal: "Bleu canard", sky: "Bleu ciel", violet: "Violet", rose: "Rose", pearl: "Perle" },
  house: "Cuisine du port", houseText: "Une maison en cèdre avec un grenier habité. Sa grande fenêtre de cuisine donne toujours sur l'eau la plus proche.",
  sharePlace: "Dire à un ami où vous êtes",
  neighbours: (d) => `Voisins à ${d}`, homes: (k) => `${n(k)} ${k === 1 ? "maison" : "maisons"}`, nobody: "Personne n'habite encore ici. La première maison sera le premier voisin.", hello: "Dire bonjour", helloDone: "Bonjour envoyé", newNeighbour: (d) => `Nouveau voisin à ${d}`, sit: "S'asseoir sur le banc", stand: "Se lever", sitHome: "Votre maison est éclairée sur la rive.", sitText: "Les lumières du quartier, vues du bout de la jetée.", goHome: "Retour à la maison",
  errors: { session: "Veuillez vous reconnecter.", not_owner: "Seul le propriétaire choisit le ruban.", no_home: "Il n'y a pas encore de maison terminée ici.", colour: "Choisissez une autre couleur.", network: "Pas de connexion. Réessayez." },
};
const it: LanternStrings = {
  pier: "Molo delle lanterne", pierText: (d) => `Ogni casa abitata di ${d} tiene accesa qui una lanterna. Una nuova luce vuol dire un nuovo vicino.`,
  lit: (h) => (h === 1 ? "1 lanterna accesa" : `${n(h)} lanterne accese`), none: "Nessuna lanterna è ancora accesa. La prima casa accenderà la prima.", fresh: "Nuova", yours: "Casa tua",
  ribbon: "Il nastro della tua lanterna", ribbonText: "Scegli il colore. È gratis.", saved: "Il nastro è legato.",
  colours: { coral: "Corallo", amber: "Ambra", lime: "Lime", teal: "Ottanio", sky: "Azzurro", violet: "Viola", rose: "Rosa", pearl: "Perla" },
  house: "Cucina sul porto", houseText: "Una casa di cedro con la mansarda abitata. La grande finestra della cucina guarda sempre l'acqua più vicina.",
  sharePlace: "Di' a un amico dove sei",
  neighbours: (d) => `Vicini a ${d}`, homes: (k) => `${n(k)} ${k === 1 ? "casa" : "case"}`, nobody: "Qui non abita ancora nessuno. La prima casa sarà il primo vicino.", hello: "Saluta", helloDone: "Hai salutato", newNeighbour: (d) => `Nuovo vicino a ${d}`, sit: "Siediti sulla panchina", stand: "Alzati", sitHome: "La tua casa è illuminata sulla riva.", sitText: "Le luci del quartiere, viste dalla fine del molo.", goHome: "Portami a casa",
  errors: { session: "Accedi di nuovo.", not_owner: "Solo il proprietario sceglie il nastro.", no_home: "Qui non c'è ancora una casa finita.", colour: "Scegli un altro colore.", network: "Nessuna connessione. Riprova." },
};
const de: LanternStrings = {
  pier: "Laternensteg", pierText: (d) => `Für jedes bewohnte Haus in ${d} brennt hier eine Laterne. Ein neues Licht heißt: ein neuer Nachbar.`,
  lit: (h) => (h === 1 ? "1 Laterne brennt" : `${n(h)} Laternen brennen`), none: "Noch brennt keine Laterne. Das erste Haus zündet die erste an.", fresh: "Neu", yours: "Dein Haus",
  ribbon: "Das Band an deiner Laterne", ribbonText: "Wähle die Farbe. Es kostet nichts.", saved: "Das Band ist gebunden.",
  colours: { coral: "Koralle", amber: "Bernstein", lime: "Limette", teal: "Petrol", sky: "Himmelblau", violet: "Violett", rose: "Rosa", pearl: "Perle" },
  house: "Hafenküche", houseText: "Ein Zedernhaus mit bewohntem Dachboden. Das breite Küchenfenster blickt immer auf das nächste Wasser.",
  sharePlace: "Sag einem Freund, wo du bist",
  neighbours: (d) => `Nachbarn in ${d}`, homes: (k) => `${n(k)} ${k === 1 ? "Haus" : "Häuser"}`, nobody: "Hier wohnt noch niemand. Das erste Haus wird der erste Nachbar.", hello: "Grüßen", helloDone: "Gegrüßt", newNeighbour: (d) => `Neuer Nachbar in ${d}`, sit: "Auf die Bank setzen", stand: "Aufstehen", sitHome: "Dein Haus leuchtet am Ufer.", sitText: "Die Lichter der Nachbarschaft, vom Ende des Stegs gesehen.", goHome: "Nach Hause",
  errors: { session: "Bitte melde dich erneut an.", not_owner: "Nur der Besitzer wählt das Band.", no_home: "Hier steht noch kein fertiges Haus.", colour: "Wähle eine andere Farbe.", network: "Keine Verbindung. Versuch es erneut." },
};
const ar: LanternStrings = {
  pier: "رصيف الفوانيس", pierText: (d) => `كل بيت مسكون في ${d} يُبقي فانوسًا مضاءً هنا. الضوء الجديد يعني جارًا جديدًا.`,
  lit: (h) => `الفوانيس المضاءة: ${n(h)}`, none: "لا يوجد فانوس مضاء بعد. أول بيت سيضيء أول فانوس.", fresh: "جديد", yours: "بيتك",
  ribbon: "شريط فانوسك", ribbonText: "اختر اللون، مجانًا.", saved: "تم ربط الشريط.",
  colours: { coral: "مرجاني", amber: "كهرماني", lime: "ليموني", teal: "أزرق مخضر", sky: "سماوي", violet: "بنفسجي", rose: "وردي", pearl: "لؤلؤي" },
  house: "مطبخ الميناء", houseText: "بيت من خشب الأرز بعلّية مسكونة. نافذة المطبخ الواسعة تطل دائمًا على أقرب ماء.",
  sharePlace: "أخبر صديقًا بمكانك",
  neighbours: (d) => `الجيران في ${d}`, homes: (k) => `المنازل: ${n(k)}`, nobody: "لا أحد يسكن هنا بعد. أول بيت سيكون أول جار.", hello: "ألقِ التحية", helloDone: "ألقيت التحية", newNeighbour: (d) => `جار جديد في ${d}`, sit: "اجلس على المقعد", stand: "قف", sitHome: "بيتك مضاء على الشاطئ.", sitText: "أضواء الحي كما تُرى من آخر الرصيف.", goHome: "خذني إلى بيتي",
  errors: { session: "يرجى تسجيل الدخول مجددًا.", not_owner: "المالك وحده يختار الشريط.", no_home: "لا يوجد بيت مكتمل هنا بعد.", colour: "اختر لونًا آخر.", network: "لا يوجد اتصال. حاول مرة أخرى." },
};
const bg: LanternStrings = {
  pier: "Кей на фенерите", pierText: (d) => `Всеки обитаван дом в ${d} поддържа тук един запален фенер. Нова светлина означава нов съсед.`,
  lit: (h) => (h === 1 ? "Свети 1 фенер" : `Светят ${n(h)} фенера`), none: "Още няма запален фенер. Първият дом ще запали първия.", fresh: "Нов", yours: "Вашият дом",
  ribbon: "Панделката на вашия фенер", ribbonText: "Изберете цвета. Безплатно е.", saved: "Панделката е вързана.",
  colours: { coral: "Корал", amber: "Кехлибар", lime: "Лайм", teal: "Тюркоаз", sky: "Небесносиньо", violet: "Виолетово", rose: "Розово", pearl: "Перла" },
  house: "Кухня на пристана", houseText: "Дом от кедър с обитаем таван. Широкият кухненски прозорец винаги гледа към най-близката вода.",
  sharePlace: "Кажете на приятел къде сте",
  neighbours: (d) => `Съседи в ${d}`, homes: (k) => `${n(k)} ${k === 1 ? "дом" : "дома"}`, nobody: "Тук още не живее никой. Първият дом ще е първият съсед.", hello: "Поздравете", helloDone: "Поздравихте", newNeighbour: (d) => `Нов съсед в ${d}`, sit: "Седнете на пейката", stand: "Станете", sitHome: "Домът ви свети на брега.", sitText: "Светлините на квартала, гледани от края на кея.", goHome: "Към дома",
  errors: { session: "Моля, влезте отново.", not_owner: "Само собственикът избира панделката.", no_home: "Тук още няма завършен дом.", colour: "Изберете друг цвят.", network: "Няма връзка. Опитайте отново." },
};

const es: LanternStrings = {
  pier: "Muelle de los Faroles", pierText: (d) => `Cada casa habitada de ${d} mantiene aquí un farol encendido. Una luz nueva es un vecino nuevo.`,
  lit: (h) => `${n(h)} ${h === 1 ? "farol encendido" : "faroles encendidos"}`, none: "Aún no hay ningún farol encendido. La primera casa encenderá el primero.", fresh: "Nuevo", yours: "Tu casa",
  ribbon: "Cinta de tu farol", ribbonText: "Elige su color. Es gratis.", saved: "La cinta está atada.",
  colours: { coral: "Coral", amber: "Ámbar", lime: "Lima", teal: "Turquesa", sky: "Celeste", violet: "Violeta", rose: "Rosa", pearl: "Perla" },
  house: "Cocina del Puerto", houseText: "Una casa de cedro con un ático habitado. La gran ventana de su cocina siempre mira al agua más cercana.",
  sharePlace: "Dile a un amigo dónde estás",
  neighbours: (d) => `Vecinos de ${d}`, homes: (k) => `${n(k)} ${k === 1 ? "casa" : "casas"}`, nobody: "Aquí aún no vive nadie. La primera casa será el primer vecino.", hello: "Saludar", helloDone: "Ya saludaste", newNeighbour: (d) => `Nuevo vecino en ${d}`, sit: "Sentarse en el banco", stand: "Levantarse", sitHome: "Tu casa está iluminada en la orilla.", sitText: "Las luces del barrio, vistas desde la punta del muelle.", goHome: "Llévame a casa",
  errors: { session: "Vuelve a iniciar sesión.", not_owner: "Solo el dueño elige la cinta.", no_home: "Aquí aún no hay ninguna casa terminada.", colour: "Elige otro color.", network: "Sin conexión. Inténtalo de nuevo." },
};

const pt: LanternStrings = {
  pier: "Píer das Lanternas", pierText: (d) => `Cada casa habitada de ${d} mantém uma lanterna acesa aqui. Uma luz nova é um novo vizinho.`,
  lit: (h) => `${n(h)} ${h === 1 ? "lanterna acesa" : "lanternas acesas"}`, none: "Nenhuma lanterna acesa ainda. A primeira casa vai acender a primeira.", fresh: "Novo", yours: "Sua casa",
  ribbon: "Fita da sua lanterna", ribbonText: "Escolha a cor. É grátis.", saved: "A fita está amarrada.",
  colours: { coral: "Coral", amber: "Âmbar", lime: "Lima", teal: "Turquesa", sky: "Azul-celeste", violet: "Violeta", rose: "Rosa", pearl: "Pérola" },
  house: "Cozinha do Porto", houseText: "Uma casa de cedro com um sótão habitado. A grande janela da cozinha sempre olha para a água mais próxima.",
  sharePlace: "Conte a um amigo onde você está",
  neighbours: (d) => `Vizinhos em ${d}`, homes: (k) => `${n(k)} ${k === 1 ? "casa" : "casas"}`, nobody: "Ninguém mora aqui ainda. A primeira casa será o primeiro vizinho.", hello: "Dizer olá", helloDone: "Você disse olá", newNeighbour: (d) => `Novo vizinho em ${d}`, sit: "Sentar no banco", stand: "Levantar", sitHome: "Sua casa está iluminada na margem.", sitText: "As luzes do bairro, vistas da ponta do píer.", goHome: "Me leve para casa",
  errors: { session: "Entre novamente.", not_owner: "Só o dono escolhe a fita.", no_home: "Ainda não há uma casa pronta aqui.", colour: "Escolha outra cor.", network: "Sem conexão. Tente de novo." },
};

const ja: LanternStrings = {
  pier: "灯籠の桟橋", pierText: (d) => `${d}で住民が暮らす家は、それぞれここに灯籠をともしています。新しい明かりは新しいご近所さんの印です。`,
  lit: (h) => `灯籠${n(h)}個が点灯中`, none: "まだ灯籠はともっていません。最初の家が最初の明かりをともします。", fresh: "新しい住民", yours: "あなたの家",
  ribbon: "灯籠のリボン", ribbonText: "色を選びましょう。無料です。", saved: "リボンを結びました。",
  colours: { coral: "コーラル", amber: "琥珀色", lime: "ライム", teal: "ティール", sky: "空色", violet: "紫", rose: "ローズ", pearl: "パール" },
  house: "ハーバーキッチン", houseText: "屋根裏にも暮らせる杉の家。キッチンの大きな窓は、いつもいちばん近い水辺を向いています。",
  sharePlace: "友達に居場所を伝える",
  neighbours: (d) => `${d}のご近所さん`, homes: (k) => `家${n(k)}軒`, nobody: "ここにはまだ誰も住んでいません。最初の家が最初のご近所さんになります。", hello: "あいさつする", helloDone: "あいさつしました", newNeighbour: (d) => `${d}に新しいご近所さん`, sit: "ベンチに座る", stand: "立ち上がる", sitHome: "岸辺であなたの家に明かりがともっています。", sitText: "桟橋の先から眺める街の明かり。", goHome: "家に帰る",
  errors: { session: "もう一度サインインしてください。", not_owner: "リボンを選べるのは所有者だけです。", no_home: "ここにはまだ完成した家がありません。", colour: "別の色を選んでください。", network: "接続できません。もう一度お試しください。" },
};

const ko: LanternStrings = {
  pier: "등불 부두", pierText: (d) => `${d}에서 주민이 사는 집마다 여기에 등불을 하나씩 켜 둡니다. 새 불빛은 새 이웃을 뜻합니다.`,
  lit: (h) => `등불 ${n(h)}개 켜짐`, none: "아직 켜진 등불이 없습니다. 첫 집이 첫 등불을 켭니다.", fresh: "새 이웃", yours: "내 집",
  ribbon: "내 등불의 리본", ribbonText: "색을 고르세요. 무료입니다.", saved: "리본을 묶었습니다.",
  colours: { coral: "산호색", amber: "호박색", lime: "라임색", teal: "청록색", sky: "하늘색", violet: "보라색", rose: "장미색", pearl: "진주색" },
  house: "항구 부엌집", houseText: "다락에서도 지낼 수 있는 삼나무 집입니다. 넓은 부엌 창은 언제나 가장 가까운 물을 바라봅니다.",
  sharePlace: "친구에게 내 위치 알리기",
  neighbours: (d) => `${d}의 이웃`, homes: (k) => `집 ${n(k)}채`, nobody: "아직 아무도 살지 않습니다. 첫 집이 첫 이웃이 됩니다.", hello: "인사하기", helloDone: "인사했습니다", newNeighbour: (d) => `${d}에 새 이웃`, sit: "벤치에 앉기", stand: "일어나기", sitHome: "물가에 내 집의 불이 켜져 있습니다.", sitText: "부두 끝에서 바라본 동네의 불빛.", goHome: "집으로 가기",
  errors: { session: "다시 로그인하세요.", not_owner: "소유자만 리본을 고를 수 있습니다.", no_home: "아직 여기에 완성된 집이 없습니다.", colour: "다른 색을 고르세요.", network: "연결되지 않았습니다. 다시 시도하세요." },
};

export const lanternRegistry: Partial<Record<Language, LanternStrings>> = { en, vi, zh, id, fr, it, de, ar, bg, es, pt, ja, ko, th, tr };
export const lanternStrings = (lang: Language): LanternStrings => lanternRegistry[lang] ?? en;
