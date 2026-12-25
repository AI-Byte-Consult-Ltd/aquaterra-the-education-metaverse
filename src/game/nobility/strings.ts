import type { Language } from "@/i18n/translations";
import type { Rank, Tradition } from "./Arms";
import type { Form, TitleError } from "./api";
import { th } from "./strings.th";
import { tr } from "./strings.tr";

const n = (v: number) => v.toLocaleString("en");

const en = {
  title: "Titles and arms",
  about: "An honour for those who want one",
  intro: "A title is an honour. It gives no votes and no income. What you pay goes back to the Reserve.",
  seen: "This is how others see you", preview: "This is a preview. You have no title yet.",
  yourName: "Your name",
  tradition: "Tradition",
  field: "Field",
  charge: "Figure",
  colours: "Colours",
  colour: (i: number) => ["Field", "Pattern", "Figure"][i],
  ladder: "Choose a title",
  matched: "The steps are matched by their order in each tradition. The price is the same everywhere.",
  tide: (v: number) => `${n(v)} TIDE`,
  toRise: (v: number) => `${n(v)} TIDE to rise`,
  yours: "Your title",
  passed: "Below your title",
  onePerDistrict: "One for each district",
  duchyTaken: "Your district already has its duke",
  buy: "Take this title",
  ask: (title: string) => `Take the title of ${title}?`,
  askText: (cost: number, left: number) => `You pay ${n(cost)} TIDE and keep ${n(left)}. The TIDE is not returned. Your arms and tradition can be changed for free at any time.`,
  cancel: "Not now",
  short: (v: number) => `You need ${n(v)} TIDE more`,
  save: "Save the arms",
  saved: "Your arms are saved.",
  welcome: (title: string) => `You now hold the title of ${title}.`,
  signIn: "Sign in to take a title",
  roll: "Roll of nobility",
  empty: "Nobody has a title yet. The first name here can be yours.",
  traditions: { europe: "Europe", china: "China", japan: "Japan", vietnam: "Vietnam", india: "India", ottoman: "Ottoman", arab: "Arab", java: "Java", ethiopia: "Ethiopia" } as Record<Tradition, string>,
  /** The European names, for a man and for a woman. */
  ranks: { knight: ["Knight", "Dame"], baronet: ["Baronet", "Baronetess"], baron: ["Baron", "Baroness"], viscount: ["Viscount", "Viscountess"], count: ["Count", "Countess"], marquis: ["Marquis", "Marchioness"], duke: ["Duke", "Duchess"] } as Record<Rank, [string, string]>,
  retry: "Try again",
  errors: {
    session: "Please sign in again.", name: "Choose your citizen name in the profile first.", rank: "This title cannot be taken now.", price: "The price has changed. Look again.",
    insufficient: "Not enough free TIDE.", district: "Choose your home district first.", taken: "This district already has its duke.", arms: "These arms cannot be saved.",
    action: "That did not work. Please try again.", network: "No connection. Please try again.",
  } as Record<TitleError, string>,
};
export type TitleStrings = typeof en;

const vi: TitleStrings = {
  title: "Tước vị và huy hiệu", about: "Vinh dự cho ai muốn có", intro: "Tước vị là một vinh dự. Nó không cho phiếu bầu và không cho thu nhập. Số tiền bạn trả quay về Quỹ Dự trữ.",
  seen: "Người khác sẽ thấy bạn như thế này", preview: "Đây là bản xem trước. Bạn chưa có tước vị.", yourName: "Tên của bạn", tradition: "Truyền thống", field: "Nền", charge: "Hình", colours: "Màu sắc", colour: (i) => ["Nền", "Họa tiết", "Hình"][i],
  ladder: "Chọn tước vị", matched: "Các bậc được xếp theo thứ tự trong từng truyền thống. Giá ở đâu cũng như nhau.",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `Thêm ${n(v)} TIDE để thăng bậc`, yours: "Tước vị của bạn", passed: "Dưới tước vị của bạn", onePerDistrict: "Mỗi quận một người", duchyTaken: "Quận của bạn đã có công tước",
  buy: "Nhận tước vị này", ask: (x) => `Trở thành ${x}?`, askText: (c, l) => `Bạn trả ${n(c)} TIDE và còn ${n(l)}. TIDE không được hoàn lại. Huy hiệu và truyền thống có thể đổi miễn phí bất cứ lúc nào.`,
  cancel: "Để sau", short: (v) => `Bạn cần thêm ${n(v)} TIDE`, save: "Lưu huy hiệu", saved: "Đã lưu huy hiệu.", welcome: (x) => `Giờ bạn là ${x}.`, signIn: "Đăng nhập để nhận tước vị",
  roll: "Danh sách quý tộc", empty: "Chưa ai có tước vị. Cái tên đầu tiên có thể là của bạn.",
  traditions: { europe: "Châu Âu", china: "Trung Hoa", japan: "Nhật Bản", vietnam: "Việt Nam", india: "Ấn Độ", ottoman: "Ottoman", arab: "Ả Rập", java: "Java", ethiopia: "Ethiopia" },
  ranks: { knight: ["Hiệp sĩ", "Nữ hiệp sĩ"], baronet: ["Tòng nam tước", "Nữ tòng nam tước"], baron: ["Nam tước", "Nữ nam tước"], viscount: ["Tử tước", "Nữ tử tước"], count: ["Bá tước", "Nữ bá tước"], marquis: ["Hầu tước", "Nữ hầu tước"], duke: ["Công tước", "Nữ công tước"] },
  retry: "Thử lại",
  errors: { session: "Vui lòng đăng nhập lại.", name: "Trước tiên hãy chọn tên công dân trong hồ sơ.", rank: "Hiện không thể nhận tước vị này.", price: "Giá đã thay đổi. Hãy xem lại.", insufficient: "Không đủ TIDE khả dụng.", district: "Trước tiên hãy chọn quận nhà.", taken: "Quận này đã có công tước.", arms: "Không thể lưu huy hiệu này.", action: "Không thành công. Vui lòng thử lại.", network: "Không có kết nối. Vui lòng thử lại." },
};

const zh: TitleStrings = {
  title: "爵位與紋章", about: "給想要的人的一份榮譽", intro: "爵位是一種榮譽，不帶來選票，也不帶來收入。你支付的 TIDE 會回到儲備金。",
  seen: "別人看到的你", preview: "這是預覽。你還沒有爵位。", yourName: "你的名字", tradition: "傳統", field: "底紋", charge: "圖案", colours: "顏色", colour: (i) => ["底色", "底紋", "圖案"][i],
  ladder: "選擇爵位", matched: "各傳統的等級按其內部次序對應，價格完全相同。",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `晉升需 ${n(v)} TIDE`, yours: "你的爵位", passed: "低於你的爵位", onePerDistrict: "每區一位", duchyTaken: "你的區已有公爵",
  buy: "取得此爵位", ask: (x) => `成為${x}？`, askText: (c, l) => `你將支付 ${n(c)} TIDE，剩餘 ${n(l)}。TIDE 不會退還。紋章和傳統可隨時免費更改。`,
  cancel: "以後再說", short: (v) => `還差 ${n(v)} TIDE`, save: "儲存紋章", saved: "紋章已儲存。", welcome: (x) => `你現在是${x}。`, signIn: "登入以取得爵位",
  roll: "貴族名冊", empty: "還沒有人擁有爵位。第一個名字可以是你的。",
  traditions: { europe: "歐洲", china: "中國", japan: "日本", vietnam: "越南", india: "印度", ottoman: "鄂圖曼", arab: "阿拉伯", java: "爪哇", ethiopia: "衣索比亞" },
  ranks: { knight: ["騎士", "女騎士"], baronet: ["從男爵", "女從男爵"], baron: ["男爵", "女男爵"], viscount: ["子爵", "女子爵"], count: ["伯爵", "女伯爵"], marquis: ["侯爵", "女侯爵"], duke: ["公爵", "女公爵"] },
  retry: "重試",
  errors: { session: "請重新登入。", name: "請先在個人資料中選擇公民名字。", rank: "目前無法取得此爵位。", price: "價格已變更，請再看一次。", insufficient: "可用的 TIDE 不足。", district: "請先選擇你的家所在的區。", taken: "這個區已有公爵。", arms: "無法儲存此紋章。", action: "操作失敗，請再試一次。", network: "沒有連線，請再試一次。" },
};

const id: TitleStrings = {
  title: "Gelar dan lambang", about: "Kehormatan bagi yang menginginkannya", intro: "Gelar adalah kehormatan. Gelar tidak memberi suara dan tidak memberi pendapatan. Yang kamu bayar kembali ke Cadangan.",
  seen: "Beginilah orang lain melihatmu", preview: "Ini pratinjau. Kamu belum punya gelar.", yourName: "Namamu", tradition: "Tradisi", field: "Latar", charge: "Gambar", colours: "Warna", colour: (i) => ["Latar", "Pola", "Gambar"][i],
  ladder: "Pilih gelar", matched: "Tingkat dicocokkan menurut urutannya dalam setiap tradisi. Harganya sama di mana pun.",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `${n(v)} TIDE untuk naik`, yours: "Gelarmu", passed: "Di bawah gelarmu", onePerDistrict: "Satu untuk tiap distrik", duchyTaken: "Distrikmu sudah punya adipati",
  buy: "Ambil gelar ini", ask: (x) => `Menjadi ${x}?`, askText: (c, l) => `Kamu membayar ${n(c)} TIDE dan tersisa ${n(l)}. TIDE tidak dikembalikan. Lambang dan tradisi bisa diganti gratis kapan saja.`,
  cancel: "Nanti saja", short: (v) => `Kamu perlu ${n(v)} TIDE lagi`, save: "Simpan lambang", saved: "Lambangmu tersimpan.", welcome: (x) => `Kini kamu ${x}.`, signIn: "Masuk untuk mengambil gelar",
  roll: "Daftar bangsawan", empty: "Belum ada yang bergelar. Nama pertama di sini bisa jadi namamu.",
  traditions: { europe: "Eropa", china: "Tiongkok", japan: "Jepang", vietnam: "Vietnam", india: "India", ottoman: "Utsmaniyah", arab: "Arab", java: "Jawa", ethiopia: "Etiopia" },
  ranks: { knight: ["Ksatria", "Ksatria"], baronet: ["Baronet", "Baronetess"], baron: ["Baron", "Baroness"], viscount: ["Viscount", "Viscountess"], count: ["Count", "Countess"], marquis: ["Marquis", "Marchioness"], duke: ["Duke", "Duchess"] },
  retry: "Coba lagi",
  errors: { session: "Silakan masuk lagi.", name: "Pilih nama wargamu di profil dulu.", rank: "Gelar ini belum bisa diambil sekarang.", price: "Harganya berubah. Lihat lagi.", insufficient: "TIDE bebas tidak cukup.", district: "Pilih distrik asalmu dulu.", taken: "Distrik ini sudah punya adipati.", arms: "Lambang ini tidak bisa disimpan.", action: "Tidak berhasil. Coba lagi.", network: "Tidak ada koneksi. Coba lagi." },
};

const fr: TitleStrings = {
  title: "Titres et blasons", about: "Un honneur pour ceux qui le souhaitent", intro: "Un titre est un honneur. Il ne donne ni voix ni revenu. Ce que vous payez retourne à la Réserve.",
  seen: "Voici comment les autres vous voient", preview: "Ceci est un aperçu. Vous n'avez pas encore de titre.", yourName: "Votre nom", tradition: "Tradition", field: "Champ", charge: "Figure", colours: "Couleurs", colour: (i) => ["Champ", "Motif", "Figure"][i],
  ladder: "Choisissez un titre", matched: "Les rangs sont associés selon leur ordre dans chaque tradition. Le prix est le même partout.",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `${n(v)} TIDE pour monter`, yours: "Votre titre", passed: "Sous votre titre", onePerDistrict: "Un seul par quartier", duchyTaken: "Votre quartier a déjà son duc",
  buy: "Prendre ce titre", ask: (x) => `Devenir ${x} ?`, askText: (c, l) => `Vous payez ${n(c)} TIDE et il vous en reste ${n(l)}. Les TIDE ne sont pas rendus. Le blason et la tradition se changent gratuitement à tout moment.`,
  cancel: "Pas maintenant", short: (v) => `Il vous manque ${n(v)} TIDE`, save: "Enregistrer le blason", saved: "Votre blason est enregistré.", welcome: (x) => `Vous êtes maintenant ${x}.`, signIn: "Connectez-vous pour prendre un titre",
  roll: "Registre de la noblesse", empty: "Personne n'a encore de titre. Le premier nom ici peut être le vôtre.",
  traditions: { europe: "Europe", china: "Chine", japan: "Japon", vietnam: "Vietnam", india: "Inde", ottoman: "Ottomane", arab: "Arabe", java: "Java", ethiopia: "Éthiopie" },
  ranks: { knight: ["Chevalier", "Chevalière"], baronet: ["Baronnet", "Baronnette"], baron: ["Baron", "Baronne"], viscount: ["Vicomte", "Vicomtesse"], count: ["Comte", "Comtesse"], marquis: ["Marquis", "Marquise"], duke: ["Duc", "Duchesse"] },
  retry: "Réessayer",
  errors: { session: "Veuillez vous reconnecter.", name: "Choisissez d'abord votre nom de citoyen dans le profil.", rank: "Ce titre ne peut pas être pris maintenant.", price: "Le prix a changé. Regardez à nouveau.", insufficient: "Pas assez de TIDE libres.", district: "Choisissez d'abord votre quartier.", taken: "Ce quartier a déjà son duc.", arms: "Ce blason ne peut pas être enregistré.", action: "Cela n'a pas marché. Veuillez réessayer.", network: "Pas de connexion. Veuillez réessayer." },
};

const de: TitleStrings = {
  title: "Titel und Wappen", about: "Eine Ehre für alle, die sie möchten", intro: "Ein Titel ist eine Ehre. Er bringt keine Stimmen und kein Einkommen. Was du zahlst, geht zurück in die Reserve.",
  seen: "So sehen dich andere", preview: "Das ist eine Vorschau. Du hast noch keinen Titel.", yourName: "Dein Name", tradition: "Tradition", field: "Feld", charge: "Figur", colours: "Farben", colour: (i) => ["Feld", "Muster", "Figur"][i],
  ladder: "Wähle einen Titel", matched: "Die Stufen sind nach ihrer Reihenfolge in jeder Tradition zugeordnet. Der Preis ist überall gleich.",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `${n(v)} TIDE zum Aufstieg`, yours: "Dein Titel", passed: "Unter deinem Titel", onePerDistrict: "Einer je Bezirk", duchyTaken: "Dein Bezirk hat schon einen Herzog",
  buy: "Diesen Titel nehmen", ask: (x) => `${x} werden?`, askText: (c, l) => `Du zahlst ${n(c)} TIDE und behältst ${n(l)}. Die TIDE werden nicht erstattet. Wappen und Tradition kannst du jederzeit kostenlos ändern.`,
  cancel: "Nicht jetzt", short: (v) => `Dir fehlen ${n(v)} TIDE`, save: "Wappen speichern", saved: "Dein Wappen ist gespeichert.", welcome: (x) => `Du bist jetzt ${x}.`, signIn: "Melde dich an, um einen Titel zu nehmen",
  roll: "Adelsrolle", empty: "Noch niemand hat einen Titel. Der erste Name hier kann deiner sein.",
  traditions: { europe: "Europa", china: "China", japan: "Japan", vietnam: "Vietnam", india: "Indien", ottoman: "Osmanisch", arab: "Arabisch", java: "Java", ethiopia: "Äthiopien" },
  ranks: { knight: ["Ritter", "Ritterin"], baronet: ["Baronet", "Baronetess"], baron: ["Baron", "Baronin"], viscount: ["Vicomte", "Vicomtesse"], count: ["Graf", "Gräfin"], marquis: ["Marquis", "Marquise"], duke: ["Herzog", "Herzogin"] },
  retry: "Erneut versuchen",
  errors: { session: "Bitte melde dich erneut an.", name: "Wähle zuerst im Profil deinen Bürgernamen.", rank: "Dieser Titel ist gerade nicht möglich.", price: "Der Preis hat sich geändert. Sieh noch einmal nach.", insufficient: "Nicht genug freie TIDE.", district: "Wähle zuerst deinen Heimatbezirk.", taken: "Dieser Bezirk hat schon einen Herzog.", arms: "Dieses Wappen kann nicht gespeichert werden.", action: "Das hat nicht geklappt. Bitte versuche es erneut.", network: "Keine Verbindung. Bitte versuche es erneut." },
};

const bg: TitleStrings = {
  title: "Титли и гербове", about: "Чест за тези, които я искат", intro: "Титлата е чест. Тя не дава нито гласове, нито доход. Платеното се връща в Резерва.",
  seen: "Така ви виждат другите", preview: "Това е преглед. Още нямате титла.", yourName: "Вашето име", tradition: "Традиция", field: "Поле", charge: "Фигура", colours: "Цветове", colour: (i) => ["Поле", "Шарка", "Фигура"][i],
  ladder: "Изберете титла", matched: "Степените са съпоставени по реда им във всяка традиция. Цената е една и съща навсякъде.",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `${n(v)} TIDE за издигане`, yours: "Вашата титла", passed: "Под вашата титла", onePerDistrict: "По един за всеки квартал", duchyTaken: "Вашият квартал вече има херцог",
  buy: "Вземете тази титла", ask: (x) => `Искате ли титлата ${x}?`, askText: (c, l) => `Плащате ${n(c)} TIDE и ви остават ${n(l)}. TIDE не се връщат. Гербът и традицията могат да се сменят безплатно по всяко време.`,
  cancel: "Не сега", short: (v) => `Не достигат още ${n(v)} TIDE`, save: "Запазете герба", saved: "Гербът ви е запазен.", welcome: (x) => `Вече носите титлата ${x}.`, signIn: "Влезте, за да вземете титла",
  roll: "Списък на благородниците", empty: "Още никой няма титла. Първото име тук може да е вашето.",
  traditions: { europe: "Европа", china: "Китай", japan: "Япония", vietnam: "Виетнам", india: "Индия", ottoman: "Османска", arab: "Арабска", java: "Ява", ethiopia: "Етиопия" },
  ranks: { knight: ["Рицар", "Дама"], baronet: ["Баронет", "Баронетеса"], baron: ["Барон", "Баронеса"], viscount: ["Виконт", "Виконтеса"], count: ["Граф", "Графиня"], marquis: ["Маркиз", "Маркиза"], duke: ["Херцог", "Херцогиня"] },
  retry: "Опитайте отново",
  errors: { session: "Моля, влезте отново.", name: "Първо изберете гражданско име в профила.", rank: "Тази титла не може да се вземе сега.", price: "Цената е променена. Погледнете отново.", insufficient: "Няма достатъчно свободни TIDE.", district: "Първо изберете своя квартал.", taken: "Този квартал вече има херцог.", arms: "Този герб не може да се запази.", action: "Не се получи. Моля, опитайте отново.", network: "Няма връзка. Моля, опитайте отново." },
};

const it: TitleStrings = {
  title: "Titoli e stemmi", about: "Un onore per chi lo desidera", intro: "Un titolo è un onore. Non dà voti né reddito. Quello che paghi torna alla Riserva.",
  seen: "Così ti vedono gli altri", preview: "Questa è un'anteprima. Non hai ancora un titolo.", yourName: "Il tuo nome", tradition: "Tradizione", field: "Campo", charge: "Figura", colours: "Colori", colour: (i) => ["Campo", "Motivo", "Figura"][i],
  ladder: "Scegli un titolo", matched: "I gradi sono abbinati secondo il loro ordine in ogni tradizione. Il prezzo è uguale ovunque.",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `${n(v)} TIDE per salire`, yours: "Il tuo titolo", passed: "Sotto il tuo titolo", onePerDistrict: "Uno per ogni quartiere", duchyTaken: "Il tuo quartiere ha già il suo duca",
  buy: "Prendi questo titolo", ask: (x) => `Diventare ${x}?`, askText: (c, l) => `Paghi ${n(c)} TIDE e te ne restano ${n(l)}. I TIDE non vengono restituiti. Stemma e tradizione si cambiano gratis in ogni momento.`,
  cancel: "Non ora", short: (v) => `Ti mancano ${n(v)} TIDE`, save: "Salva lo stemma", saved: "Il tuo stemma è salvato.", welcome: (x) => `Ora sei ${x}.`, signIn: "Accedi per prendere un titolo",
  roll: "Albo della nobiltà", empty: "Nessuno ha ancora un titolo. Il primo nome qui può essere il tuo.",
  traditions: { europe: "Europa", china: "Cina", japan: "Giappone", vietnam: "Vietnam", india: "India", ottoman: "Ottomana", arab: "Araba", java: "Giava", ethiopia: "Etiopia" },
  ranks: { knight: ["Cavaliere", "Dama"], baronet: ["Baronetto", "Baronetta"], baron: ["Barone", "Baronessa"], viscount: ["Visconte", "Viscontessa"], count: ["Conte", "Contessa"], marquis: ["Marchese", "Marchesa"], duke: ["Duca", "Duchessa"] },
  retry: "Riprova",
  errors: { session: "Accedi di nuovo.", name: "Prima scegli il tuo nome da cittadino nel profilo.", rank: "Questo titolo non si può prendere ora.", price: "Il prezzo è cambiato. Guarda di nuovo.", insufficient: "TIDE liberi insufficienti.", district: "Prima scegli il tuo quartiere.", taken: "Questo quartiere ha già il suo duca.", arms: "Questo stemma non si può salvare.", action: "Non ha funzionato. Riprova.", network: "Nessuna connessione. Riprova." },
};

const ar: TitleStrings = {
  title: "الألقاب والشعارات", about: "شرف لمن يرغب فيه", intro: "اللقب شرف. لا يمنح أصواتًا ولا دخلًا. وما تدفعه يعود إلى الاحتياطي.",
  seen: "هكذا يراك الآخرون", preview: "هذه معاينة. ليس لديك لقب بعد.", yourName: "اسمك", tradition: "التقليد", field: "الخلفية", charge: "الرمز", colours: "الألوان", colour: (i) => ["الخلفية", "النقش", "الرمز"][i],
  ladder: "اختر لقبًا", matched: "رُتبت الدرجات حسب تسلسلها في كل تقليد. والسعر واحد في الجميع.",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `${n(v)} TIDE للترقية`, yours: "لقبك", passed: "أدنى من لقبك", onePerDistrict: "واحد لكل حي", duchyTaken: "لحيّك دوق بالفعل",
  buy: "احصل على هذا اللقب", ask: (x) => `هل تريد لقب ${x}؟`, askText: (c, l) => `تدفع ${n(c)} TIDE ويبقى لديك ${n(l)}. لا تُسترد TIDE. ويمكن تغيير الشعار والتقليد مجانًا في أي وقت.`,
  cancel: "ليس الآن", short: (v) => `تحتاج إلى ${n(v)} TIDE إضافية`, save: "احفظ الشعار", saved: "تم حفظ شعارك.", welcome: (x) => `أصبح لقبك ${x}.`, signIn: "سجّل الدخول للحصول على لقب",
  roll: "سجل النبلاء", empty: "لا أحد يحمل لقبًا بعد. قد يكون أول اسم هنا اسمك.",
  traditions: { europe: "أوروبا", china: "الصين", japan: "اليابان", vietnam: "فيتنام", india: "الهند", ottoman: "العثماني", arab: "العربي", java: "جاوة", ethiopia: "إثيوبيا" },
  ranks: { knight: ["فارس", "فارسة"], baronet: ["بارونيت", "بارونيتة"], baron: ["بارون", "بارونة"], viscount: ["فيكونت", "فيكونتيسة"], count: ["كونت", "كونتيسة"], marquis: ["ماركيز", "ماركيزة"], duke: ["دوق", "دوقة"] },
  retry: "أعد المحاولة",
  errors: { session: "يرجى تسجيل الدخول من جديد.", name: "اختر أولًا اسمك كمواطن في الملف الشخصي.", rank: "لا يمكن الحصول على هذا اللقب الآن.", price: "تغير السعر. انظر مرة أخرى.", insufficient: "لا يوجد ما يكفي من TIDE المتاحة.", district: "اختر أولًا حيّك.", taken: "لهذا الحي دوق بالفعل.", arms: "لا يمكن حفظ هذا الشعار.", action: "لم ينجح ذلك. يرجى المحاولة مرة أخرى.", network: "لا يوجد اتصال. يرجى المحاولة مرة أخرى." },
};

const es: TitleStrings = {
  title: "Títulos y escudos", about: "Un honor para quien lo desee", intro: "Un título es un honor. No da votos ni ingresos. Lo que pagas vuelve a la Reserva.",
  seen: "Así te ven los demás", preview: "Es una vista previa. Todavía no tienes título.", yourName: "Tu nombre", tradition: "Tradición", field: "Campo", charge: "Figura", colours: "Colores", colour: (i) => ["Campo", "Patrón", "Figura"][i],
  ladder: "Elige un título", matched: "Los rangos se corresponden por su orden en cada tradición. El precio es el mismo en todas.",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `${n(v)} TIDE para ascender`, yours: "Tu título", passed: "Por debajo de tu título", onePerDistrict: "Uno por distrito", duchyTaken: "Tu distrito ya tiene duque",
  buy: "Tomar este título", ask: (title) => `¿Tomar el título de ${title}?`, askText: (cost, left) => `Pagas ${n(cost)} TIDE y te quedan ${n(left)}. El TIDE no se devuelve. Tu escudo y tu tradición se pueden cambiar gratis cuando quieras.`,
  cancel: "Ahora no", short: (v) => `Te faltan ${n(v)} TIDE`, save: "Guardar el escudo", saved: "Tu escudo está guardado.", welcome: (title) => `Ahora tienes el título de ${title}.`, signIn: "Inicia sesión para tomar un título",
  roll: "Registro de la nobleza", empty: "Nadie tiene título todavía. El primer nombre puede ser el tuyo.",
  traditions: { europe: "Europa", china: "China", japan: "Japón", vietnam: "Vietnam", india: "India", ottoman: "Otomana", arab: "Árabe", java: "Java", ethiopia: "Etiopía" },
  ranks: { knight: ["Caballero", "Dama"], baronet: ["Baronet", "Baronetesa"], baron: ["Barón", "Baronesa"], viscount: ["Vizconde", "Vizcondesa"], count: ["Conde", "Condesa"], marquis: ["Marqués", "Marquesa"], duke: ["Duque", "Duquesa"] },
  retry: "Reintentar",
  errors: { session: "Vuelve a iniciar sesión.", name: "Primero elige tu nombre de ciudadano en el perfil.", rank: "Ahora no se puede tomar este título.", price: "El precio cambió. Míralo de nuevo.", insufficient: "No tienes suficiente TIDE libre.", district: "Primero elige tu distrito de residencia.", taken: "Este distrito ya tiene duque.", arms: "No se puede guardar este escudo.", action: "No funcionó. Inténtalo de nuevo.", network: "Sin conexión. Inténtalo de nuevo." },
};

const pt: TitleStrings = {
  title: "Títulos e brasões", about: "Uma honra para quem quiser", intro: "Um título é uma honra. Não dá votos nem renda. O que você paga volta para a Reserva.",
  seen: "É assim que os outros veem você", preview: "Isto é uma prévia. Você ainda não tem um título.", yourName: "Seu nome", tradition: "Tradição", field: "Campo", charge: "Figura", colours: "Cores", colour: (i) => ["Campo", "Padrão", "Figura"][i],
  ladder: "Escolha um título", matched: "Os graus correspondem pela ordem em cada tradição. O preço é o mesmo em todas.",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `${n(v)} TIDE para subir`, yours: "Seu título", passed: "Abaixo do seu título", onePerDistrict: "Um por distrito", duchyTaken: "Seu distrito já tem duque",
  buy: "Assumir este título", ask: (title) => `Assumir o título de ${title}?`, askText: (cost, left) => `Você paga ${n(cost)} TIDE e fica com ${n(left)}. O TIDE não é devolvido. Seu brasão e sua tradição podem ser mudados de graça quando quiser.`,
  cancel: "Agora não", short: (v) => `Faltam ${n(v)} TIDE`, save: "Salvar o brasão", saved: "Seu brasão foi salvo.", welcome: (title) => `Agora você tem o título de ${title}.`, signIn: "Entre para assumir um título",
  roll: "Registro da nobreza", empty: "Ninguém tem título ainda. O primeiro nome aqui pode ser o seu.",
  traditions: { europe: "Europa", china: "China", japan: "Japão", vietnam: "Vietnã", india: "Índia", ottoman: "Otomana", arab: "Árabe", java: "Java", ethiopia: "Etiópia" },
  ranks: { knight: ["Cavaleiro", "Dama"], baronet: ["Baronete", "Baronetesa"], baron: ["Barão", "Baronesa"], viscount: ["Visconde", "Viscondessa"], count: ["Conde", "Condessa"], marquis: ["Marquês", "Marquesa"], duke: ["Duque", "Duquesa"] },
  retry: "Tentar de novo",
  errors: { session: "Entre novamente.", name: "Escolha primeiro seu nome de cidadão no perfil.", rank: "Este título não pode ser assumido agora.", price: "O preço mudou. Veja de novo.", insufficient: "TIDE livre insuficiente.", district: "Escolha primeiro seu distrito de residência.", taken: "Este distrito já tem duque.", arms: "Este brasão não pode ser salvo.", action: "Não deu certo. Tente de novo.", network: "Sem conexão. Tente de novo." },
};

const ja: TitleStrings = {
  title: "称号と紋章", about: "望む人のための栄誉", intro: "称号は栄誉であり、票も収入も得られません。支払った額はリザーブに戻ります。",
  seen: "ほかの人にはこう見えます", preview: "これはプレビューです。まだ爵位はありません。", yourName: "あなたの名前", tradition: "伝統", field: "盾の地", charge: "図柄", colours: "色", colour: (i) => ["地", "模様", "図柄"][i],
  ladder: "称号を選ぶ", matched: "位はそれぞれの伝統の順序に合わせて対応しています。価格はどこでも同じです。",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `昇格まで${n(v)} TIDE`, yours: "あなたの称号", passed: "現在の称号より下", onePerDistrict: "1地区に1人", duchyTaken: "あなたの地区にはすでに公爵がいます",
  buy: "この称号を得る", ask: (title) => `「${title}」の称号を得ますか？`, askText: (cost, left) => `${n(cost)} TIDEを支払い、残りは${n(left)}です。TIDEは返却されません。紋章と伝統はいつでも無料で変更できます。`,
  cancel: "今はしない", short: (v) => `あと${n(v)} TIDE必要です`, save: "紋章を保存", saved: "紋章を保存しました。", welcome: (title) => `「${title}」の称号を得ました。`, signIn: "称号を得るにはサインインしてください",
  roll: "貴族名簿", empty: "まだ誰も称号を持っていません。最初の名前はあなたかもしれません。",
  traditions: { europe: "ヨーロッパ", china: "中国", japan: "日本", vietnam: "ベトナム", india: "インド", ottoman: "オスマン", arab: "アラブ", java: "ジャワ", ethiopia: "エチオピア" },
  ranks: { knight: ["騎士", "女騎士"], baronet: ["準男爵", "女準男爵"], baron: ["男爵", "女男爵"], viscount: ["子爵", "女子爵"], count: ["伯爵", "女伯爵"], marquis: ["侯爵", "女侯爵"], duke: ["公爵", "女公爵"] },
  retry: "もう一度試す",
  errors: { session: "もう一度サインインしてください。", name: "先にプロフィールで市民名を決めてください。", rank: "この称号は今は得られません。", price: "価格が変わりました。もう一度ご確認ください。", insufficient: "自由に使えるTIDEが足りません。", district: "先に居住地区を選んでください。", taken: "この地区にはすでに公爵がいます。", arms: "この紋章は保存できません。", action: "うまくいきませんでした。もう一度お試しください。", network: "接続できません。もう一度お試しください。" },
};

const ko: TitleStrings = {
  title: "칭호와 문장", about: "원하는 이를 위한 영예", intro: "칭호는 영예입니다. 표도 수입도 주지 않습니다. 낸 금액은 리저브로 돌아갑니다.",
  seen: "다른 사람에게 보이는 모습", preview: "미리보기입니다. 아직 작위가 없습니다.", yourName: "내 이름", tradition: "전통", field: "방패 바탕", charge: "도안", colours: "색", colour: (i) => ["바탕", "무늬", "도안"][i],
  ladder: "칭호 고르기", matched: "단계는 각 전통의 순서에 맞춰 대응합니다. 가격은 어디서나 같습니다.",
  tide: (v) => `${n(v)} TIDE`, toRise: (v) => `승급에 ${n(v)} TIDE`, yours: "내 칭호", passed: "내 칭호보다 아래", onePerDistrict: "구역마다 한 명", duchyTaken: "내 구역에는 이미 공작이 있습니다",
  buy: "이 칭호 받기", ask: (title) => `${title} 칭호를 받을까요?`, askText: (cost, left) => `${n(cost)} TIDE를 내고 ${n(left)}이(가) 남습니다. TIDE는 돌려받지 못합니다. 문장과 전통은 언제든 무료로 바꿀 수 있습니다.`,
  cancel: "나중에", short: (v) => `${n(v)} TIDE가 더 필요합니다`, save: "문장 저장", saved: "문장을 저장했습니다.", welcome: (title) => `이제 ${title} 칭호를 가집니다.`, signIn: "칭호를 받으려면 로그인하세요",
  roll: "귀족 명부", empty: "아직 칭호를 가진 사람이 없습니다. 첫 이름이 내 것이 될 수 있습니다.",
  traditions: { europe: "유럽", china: "중국", japan: "일본", vietnam: "베트남", india: "인도", ottoman: "오스만", arab: "아랍", java: "자바", ethiopia: "에티오피아" },
  ranks: { knight: ["기사", "여기사"], baronet: ["준남작", "여준남작"], baron: ["남작", "여남작"], viscount: ["자작", "여자작"], count: ["백작", "여백작"], marquis: ["후작", "여후작"], duke: ["공작", "여공작"] },
  retry: "다시 시도",
  errors: { session: "다시 로그인하세요.", name: "먼저 프로필에서 시민 이름을 정하세요.", rank: "지금은 이 칭호를 받을 수 없습니다.", price: "가격이 바뀌었습니다. 다시 확인하세요.", insufficient: "자유 TIDE가 부족합니다.", district: "먼저 거주 구역을 정하세요.", taken: "이 구역에는 이미 공작이 있습니다.", arms: "이 문장은 저장할 수 없습니다.", action: "처리하지 못했습니다. 다시 시도하세요.", network: "연결되지 않았습니다. 다시 시도하세요." },
};

const registry: Record<Language, TitleStrings> = { en, vi, zh, id, fr, de, bg, it, ar, es, pt, ja, ko, th, tr } as Record<Language, TitleStrings>;
export const titleStrings = (lang: Language): TitleStrings => registry[lang] ?? en;
export const rankName = (t: TitleStrings, rank: Rank, form: Form) => t.ranks[rank][form === "f" ? 1 : 0];
