import type { Language } from "@/i18n/translations";

const tide = (v: number) => `${v.toLocaleString("en")} TIDE`;

/** Texts of the Bridge to Terra Incognita as a property: for sale once, a toll from every crossing. */
const en = {
  forSale: "For sale to one owner",
  intro: "The only road to Terra Incognita. Its owner earns from every car that crosses it.",
  crossing: (fare: number, income: number) => `A crossing costs ${tide(fare)}, the owner gets ${tide(income)}.`,
  noWear: "No wear and no repairs. It does not count towards the limit of roads.",
  crossings: (n: number, earned: number) => `Crossings: ${n.toLocaleString("en")} · earned by the owner: ${tide(earned)}`,
  buy: (p: number) => `Buy the Bridge for ${tide(p)}`,
  confirm: (p: number) => `Yes, pay ${tide(p)}`,
  cancel: "Cancel",
  sure: "The price leaves your wallet at once. Income depends on how many residents cross.",
  short: (n: number) => `You need ${tide(n)} more.`,
  getTide: "Get Tide",
  signIn: "Sign in to buy the Bridge",
  yours: "The Bridge is yours",
};
export type BridgeStrings = typeof en;

const all: Partial<Record<Language, BridgeStrings>> = {
  vi: {
    forSale: "Đang bán cho một chủ duy nhất", intro: "Con đường duy nhất tới Terra Incognita. Chủ cầu có thu nhập từ mỗi chiếc xe chạy qua.",
    crossing: (f, i) => `Mỗi lần qua cầu tốn ${tide(f)}, chủ cầu nhận ${tide(i)}.`, noWear: "Không hao mòn, không phải sửa. Không tính vào giới hạn số đường.",
    crossings: (n, e) => `Lượt qua cầu: ${n.toLocaleString("en")} · chủ cầu đã thu: ${tide(e)}`, buy: (p) => `Mua cây cầu với ${tide(p)}`, confirm: (p) => `Có, trả ${tide(p)}`,
    cancel: "Hủy", sure: "Tiền rời ví ngay lập tức. Thu nhập tùy vào số cư dân qua cầu.", short: (n) => `Bạn còn thiếu ${tide(n)}.`, getTide: "Nhận Tide", signIn: "Đăng nhập để mua cây cầu", yours: "Cây cầu là của bạn",
  },
  zh: {
    forSale: "出售，僅限一位主人", intro: "通往 Terra Incognita 的唯一道路。每輛車過橋，橋主都有收入。",
    crossing: (f, i) => `過橋一次 ${tide(f)}，橋主獲得 ${tide(i)}。`, noWear: "不會磨損，無需維修，也不計入道路上限。",
    crossings: (n, e) => `過橋次數：${n.toLocaleString("en")} · 橋主已賺：${tide(e)}`, buy: (p) => `以 ${tide(p)} 購買大橋`, confirm: (p) => `確定，支付 ${tide(p)}`,
    cancel: "取消", sure: "款項會立即從錢包扣除。收入取決於有多少居民過橋。", short: (n) => `你還差 ${tide(n)}。`, getTide: "取得 Tide", signIn: "登入後購買大橋", yours: "大橋是你的了",
  },
  id: {
    forSale: "Dijual untuk satu pemilik", intro: "Satu-satunya jalan ke Terra Incognita. Pemiliknya mendapat penghasilan dari setiap mobil yang menyeberang.",
    crossing: (f, i) => `Sekali menyeberang ${tide(f)}, pemilik mendapat ${tide(i)}.`, noWear: "Tidak aus dan tanpa perbaikan. Tidak dihitung dalam batas jumlah jalan.",
    crossings: (n, e) => `Penyeberangan: ${n.toLocaleString("en")} · penghasilan pemilik: ${tide(e)}`, buy: (p) => `Beli jembatan seharga ${tide(p)}`, confirm: (p) => `Ya, bayar ${tide(p)}`,
    cancel: "Batal", sure: "Harganya langsung keluar dari dompetmu. Penghasilan tergantung jumlah warga yang menyeberang.", short: (n) => `Kamu masih kurang ${tide(n)}.`, getTide: "Dapatkan Tide", signIn: "Masuk untuk membeli jembatan", yours: "Jembatan ini milikmu",
  },
  fr: {
    forSale: "À vendre à un seul propriétaire", intro: "La seule route vers Terra Incognita. Son propriétaire gagne sur chaque voiture qui traverse.",
    crossing: (f, i) => `Une traversée coûte ${tide(f)}, le propriétaire reçoit ${tide(i)}.`, noWear: "Ni usure ni réparations. Il ne compte pas dans la limite de routes.",
    crossings: (n, e) => `Traversées : ${n.toLocaleString("en")} · gagné par le propriétaire : ${tide(e)}`, buy: (p) => `Acheter le pont pour ${tide(p)}`, confirm: (p) => `Oui, payer ${tide(p)}`,
    cancel: "Annuler", sure: "Le prix quitte votre portefeuille aussitôt. Le revenu dépend du nombre de résidents qui traversent.", short: (n) => `Il vous manque ${tide(n)}.`, getTide: "Obtenir des Tide", signIn: "Connectez-vous pour acheter le pont", yours: "Le pont est à vous",
  },
  bg: {
    forSale: "Продава се на един собственик", intro: "Единственият път до Terra Incognita. Собственикът печели от всяка кола, която минава.",
    crossing: (f, i) => `Едно преминаване струва ${tide(f)}, собственикът получава ${tide(i)}.`, noWear: "Без износване и без ремонти. Не влиза в ограничението за пътища.",
    crossings: (n, e) => `Преминавания: ${n.toLocaleString("en")} · спечелено от собственика: ${tide(e)}`, buy: (p) => `Купи моста за ${tide(p)}`, confirm: (p) => `Да, плащам ${tide(p)}`,
    cancel: "Отказ", sure: "Цената излиза от портфейла веднага. Приходът зависи от това колко жители минават.", short: (n) => `Не достигат ${tide(n)}.`, getTide: "Вземи Tide", signIn: "Влезте, за да купите моста", yours: "Мостът е ваш",
  },
  it: {
    forSale: "In vendita a un solo proprietario", intro: "L'unica strada per Terra Incognita. Il proprietario guadagna da ogni auto che lo attraversa.",
    crossing: (f, i) => `Un passaggio costa ${tide(f)}, il proprietario riceve ${tide(i)}.`, noWear: "Nessuna usura e nessuna riparazione. Non conta nel limite di strade.",
    crossings: (n, e) => `Passaggi: ${n.toLocaleString("en")} · guadagnato dal proprietario: ${tide(e)}`, buy: (p) => `Compra il ponte per ${tide(p)}`, confirm: (p) => `Sì, paga ${tide(p)}`,
    cancel: "Annulla", sure: "Il prezzo esce subito dal portafoglio. Il guadagno dipende da quanti residenti attraversano.", short: (n) => `Ti mancano ${tide(n)}.`, getTide: "Ottieni Tide", signIn: "Accedi per comprare il ponte", yours: "Il ponte è tuo",
  },
  de: {
    forSale: "Zu verkaufen an einen einzigen Eigentümer", intro: "Die einzige Straße nach Terra Incognita. Der Eigentümer verdient an jedem Auto, das sie überquert.",
    crossing: (f, i) => `Eine Überfahrt kostet ${tide(f)}, der Eigentümer erhält ${tide(i)}.`, noWear: "Kein Verschleiß, keine Reparaturen. Zählt nicht zum Limit für Straßen.",
    crossings: (n, e) => `Überfahrten: ${n.toLocaleString("en")} · vom Eigentümer verdient: ${tide(e)}`, buy: (p) => `Brücke für ${tide(p)} kaufen`, confirm: (p) => `Ja, ${tide(p)} zahlen`,
    cancel: "Abbrechen", sure: "Der Preis wird sofort abgebucht. Die Einnahmen hängen davon ab, wie viele Bewohner hinüberfahren.", short: (n) => `Dir fehlen noch ${tide(n)}.`, getTide: "Tide holen", signIn: "Melde dich an, um die Brücke zu kaufen", yours: "Die Brücke gehört dir",
  },
  ar: {
    forSale: "للبيع لمالك واحد", intro: "الطريق الوحيد إلى Terra Incognita. يكسب مالكه من كل سيارة تعبره.",
    crossing: (f, i) => `تكلفة العبور ${tide(f)}، ويحصل المالك على ${tide(i)}.`, noWear: "لا اهتراء ولا إصلاحات، ولا يُحسب ضمن الحد الأقصى للطرق.",
    crossings: (n, e) => `مرات العبور: ${n.toLocaleString("en")} · ما كسبه المالك: ${tide(e)}`, buy: (p) => `شراء الجسر مقابل ${tide(p)}`, confirm: (p) => `نعم، دفع ${tide(p)}`,
    cancel: "إلغاء", sure: "يُخصم السعر من محفظتك فورًا. يعتمد الدخل على عدد السكان الذين يعبرون.", short: (n) => `ينقصك ${tide(n)}.`, getTide: "الحصول على Tide", signIn: "سجّل الدخول لشراء الجسر", yours: "الجسر ملكك",
  },
  es: {
    forSale: "En venta para un solo dueño", intro: "El único camino a Terra Incognita. Su dueño gana con cada coche que lo cruza.",
    crossing: (f, i) => `Cruzar cuesta ${tide(f)}, el dueño recibe ${tide(i)}.`, noWear: "Sin desgaste ni reparaciones. No cuenta para el límite de carreteras.",
    crossings: (n, e) => `Cruces: ${n.toLocaleString("en")} · ganado por el dueño: ${tide(e)}`, buy: (p) => `Comprar el puente por ${tide(p)}`, confirm: (p) => `Sí, pagar ${tide(p)}`,
    cancel: "Cancelar", sure: "El precio sale de tu cartera al momento. Los ingresos dependen de cuántos residentes crucen.", short: (n) => `Te faltan ${tide(n)}.`, getTide: "Conseguir Tide", signIn: "Inicia sesión para comprar el puente", yours: "El puente es tuyo",
  },
  pt: {
    forSale: "À venda para um único dono", intro: "O único caminho para Terra Incognita. O dono ganha com cada carro que atravessa.",
    crossing: (f, i) => `Atravessar custa ${tide(f)}, o dono recebe ${tide(i)}.`, noWear: "Sem desgaste e sem reparos. Não conta para o limite de estradas.",
    crossings: (n, e) => `Travessias: ${n.toLocaleString("en")} · ganho do dono: ${tide(e)}`, buy: (p) => `Comprar a ponte por ${tide(p)}`, confirm: (p) => `Sim, pagar ${tide(p)}`,
    cancel: "Cancelar", sure: "O preço sai da sua carteira na hora. A renda depende de quantos moradores atravessam.", short: (n) => `Faltam ${tide(n)}.`, getTide: "Obter Tide", signIn: "Entre para comprar a ponte", yours: "A ponte é sua",
  },
  ja: {
    forSale: "オーナー1人だけに販売中", intro: "Terra Incognitaへ続く唯一の道。車が渡るたびにオーナーの収入になります。",
    crossing: (f, i) => `通行料は${tide(f)}、オーナーの取り分は${tide(i)}です。`, noWear: "劣化も修理もありません。道路の所有上限にも数えません。",
    crossings: (n, e) => `通行回数: ${n.toLocaleString("en")} · オーナーの収入: ${tide(e)}`, buy: (p) => `${tide(p)}で橋を買う`, confirm: (p) => `はい、${tide(p)}を支払う`,
    cancel: "キャンセル", sure: "代金はすぐにウォレットから引かれます。収入は渡る住民の数によって変わります。", short: (n) => `あと${tide(n)}必要です。`, getTide: "Tideを入手", signIn: "橋を買うにはログインしてください", yours: "橋はあなたのものです",
  },
  ko: {
    forSale: "단 한 명의 주인에게 판매 중", intro: "Terra Incognita로 가는 유일한 도로입니다. 자동차가 건널 때마다 주인이 수입을 얻습니다.",
    crossing: (f, i) => `한 번 건너는 데 ${tide(f)}, 주인은 ${tide(i)}를 받습니다.`, noWear: "마모도 수리도 없습니다. 도로 보유 한도에도 포함되지 않습니다.",
    crossings: (n, e) => `통행: ${n.toLocaleString("en")}회 · 주인 수입: ${tide(e)}`, buy: (p) => `${tide(p)}에 다리 구매`, confirm: (p) => `네, ${tide(p)} 지불`,
    cancel: "취소", sure: "금액은 지갑에서 즉시 빠져나갑니다. 수입은 건너는 주민 수에 따라 달라집니다.", short: (n) => `${tide(n)}가 부족합니다.`, getTide: "Tide 받기", signIn: "다리를 사려면 로그인하세요", yours: "다리는 당신의 것입니다",
  },
  th: {
    forSale: "ขายให้เจ้าของเพียงคนเดียว", intro: "ถนนสายเดียวไปยัง Terra Incognita เจ้าของมีรายได้จากรถทุกคันที่ข้าม",
    crossing: (f, i) => `ข้ามหนึ่งครั้งราคา ${tide(f)} เจ้าของได้รับ ${tide(i)}`, noWear: "ไม่สึกหรอ ไม่ต้องซ่อม และไม่นับรวมในจำนวนถนนสูงสุด",
    crossings: (n, e) => `จำนวนครั้งที่ข้าม: ${n.toLocaleString("en")} · รายได้ของเจ้าของ: ${tide(e)}`, buy: (p) => `ซื้อสะพานในราคา ${tide(p)}`, confirm: (p) => `ใช่ จ่าย ${tide(p)}`,
    cancel: "ยกเลิก", sure: "เงินจะออกจากกระเป๋าของคุณทันที รายได้ขึ้นอยู่กับจำนวนผู้อยู่อาศัยที่ข้าม", short: (n) => `คุณยังขาดอีก ${tide(n)}`, getTide: "รับ Tide", signIn: "เข้าสู่ระบบเพื่อซื้อสะพาน", yours: "สะพานเป็นของคุณแล้ว",
  },
  tr: {
    forSale: "Tek bir sahibe satılık", intro: "Terra Incognita'ya giden tek yol. Sahibi, geçen her arabadan kazanır.",
    crossing: (f, i) => `Bir geçiş ${tide(f)}, sahibi ${tide(i)} alır.`, noWear: "Aşınma ve onarım yok. Yol sınırına dahil değildir.",
    crossings: (n, e) => `Geçişler: ${n.toLocaleString("en")} · sahibinin kazancı: ${tide(e)}`, buy: (p) => `Köprüyü ${tide(p)} karşılığında al`, confirm: (p) => `Evet, ${tide(p)} öde`,
    cancel: "Vazgeç", sure: "Bedel cüzdanından hemen çıkar. Gelir, kaç sakinin geçtiğine bağlıdır.", short: (n) => `${tide(n)} eksiğin var.`, getTide: "Tide al", signIn: "Köprüyü almak için giriş yap", yours: "Köprü senin",
  },
};

export const bridgeStrings = (lang: Language): BridgeStrings => all[lang] ?? en;
