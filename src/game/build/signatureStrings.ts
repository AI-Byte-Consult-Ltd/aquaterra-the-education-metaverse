/** Texts of the signature skyscrapers in the picker (src/game/world/signature.ts). Their names stay in English, like all names of towers. */
import type { Language } from "@/i18n/translations";
import type { SignatureId } from "@/game/world/signature";

export interface SignatureStrings {
  /** Above the eight designs. */
  title: string;
  /** Above the glass towers of the founding catalogue. */
  glass: string;
  /** Which building of the past gave the idea. */
  idea: Record<SignatureId, string>;
}

const en: SignatureStrings = {
  title: "Signature skyscrapers", glass: "Glass towers",
  idea: {
    gardens: "Green terraces and a waterfall, after the Hanging Gardens of Babylon.", spiral: "A promenade winds up to the sky, after the spiral minaret of Samarra, 9th century.",
    pagoda: "Jade roofs and lanterns, after the Porcelain Tower of Nanjing, 15th century.", cathedral: "Pointed windows, a glass rose and copper spires, after medieval cathedrals.",
    prow: "Sharp as a ship's bow, after the wedge-shaped skyscrapers of 1902.", lotus: "A glass stem that opens in petals, after the lotus towers of Angkor, 12th century.",
    pearl: "White marble and a pearl of a dome, after the Taj Mahal, 17th century.", coral: "Hundreds of small arches, after the Palace of Winds in Jaipur, 1799.",
  },
};
const de: SignatureStrings = {
  title: "Besondere Wolkenkratzer", glass: "Glastürme",
  idea: {
    gardens: "Grüne Terrassen und ein Wasserfall, nach den Hängenden Gärten von Babylon.", spiral: "Eine Promenade windet sich zum Himmel, nach dem Spiralminarett von Samarra, 9. Jahrhundert.",
    pagoda: "Jadedächer und Laternen, nach dem Porzellanturm von Nanjing, 15. Jahrhundert.", cathedral: "Spitzbogenfenster, Glasrose und Kupfertürme, nach mittelalterlichen Kathedralen.",
    prow: "Scharf wie ein Schiffsbug, nach den keilförmigen Hochhäusern von 1902.", lotus: "Ein Glasstiel öffnet sich in Blütenblättern, nach den Lotustürmen von Angkor, 12. Jahrhundert.",
    pearl: "Weißer Marmor und eine Kuppel wie eine Perle, nach dem Taj Mahal, 17. Jahrhundert.", coral: "Hunderte kleine Bögen, nach dem Palast der Winde in Jaipur, 1799.",
  },
};
const fr: SignatureStrings = {
  title: "Gratte-ciel d'exception", glass: "Tours de verre",
  idea: {
    gardens: "Terrasses vertes et cascade, d'après les jardins suspendus de Babylone.", spiral: "Une promenade s'enroule vers le ciel, d'après le minaret en spirale de Samarra, IXe siècle.",
    pagoda: "Toits de jade et lanternes, d'après la tour de porcelaine de Nankin, XVe siècle.", cathedral: "Fenêtres en ogive, rosace et flèches de cuivre, d'après les cathédrales médiévales.",
    prow: "Effilé comme une proue, d'après les gratte-ciel triangulaires de 1902.", lotus: "Une tige de verre s'ouvre en pétales, d'après les tours-lotus d'Angkor, XIIe siècle.",
    pearl: "Marbre blanc et coupole de perle, d'après le Taj Mahal, XVIIe siècle.", coral: "Des centaines de petites arches, d'après le palais des Vents de Jaipur, 1799.",
  },
};
const it: SignatureStrings = {
  title: "Grattacieli d'autore", glass: "Torri di vetro",
  idea: {
    gardens: "Terrazze verdi e una cascata, dai giardini pensili di Babilonia.", spiral: "Una passeggiata sale a spirale verso il cielo, dal minareto di Samarra, IX secolo.",
    pagoda: "Tetti di giada e lanterne, dalla torre di porcellana di Nanchino, XV secolo.", cathedral: "Finestre a sesto acuto, rosone e guglie di rame, dalle cattedrali medievali.",
    prow: "Affilato come la prua di una nave, dai grattacieli a cuneo del 1902.", lotus: "Uno stelo di vetro si apre in petali, dalle torri a loto di Angkor, XII secolo.",
    pearl: "Marmo bianco e una cupola di perla, dal Taj Mahal, XVII secolo.", coral: "Centinaia di piccoli archi, dal Palazzo dei Venti di Jaipur, 1799.",
  },
};
const es: SignatureStrings = {
  title: "Rascacielos singulares", glass: "Torres de cristal",
  idea: {
    gardens: "Terrazas verdes y una cascada, inspirado en los jardines colgantes de Babilonia.", spiral: "Un paseo sube en espiral hasta el cielo, inspirado en el minarete de Samarra, siglo IX.",
    pagoda: "Tejados de jade y farolillos, inspirado en la torre de porcelana de Nankín, siglo XV.", cathedral: "Ventanas ojivales, rosetón y agujas de cobre, inspirado en las catedrales medievales.",
    prow: "Afilado como la proa de un barco, inspirado en los rascacielos en cuña de 1902.", lotus: "Un tallo de cristal se abre en pétalos, inspirado en las torres de loto de Angkor, siglo XII.",
    pearl: "Mármol blanco y una cúpula de perla, inspirado en el Taj Mahal, siglo XVII.", coral: "Cientos de pequeños arcos, inspirado en el Palacio de los Vientos de Jaipur, 1799.",
  },
};
const pt: SignatureStrings = {
  title: "Arranha-céus de assinatura", glass: "Torres de vidro",
  idea: {
    gardens: "Terraços verdes e uma cascata, inspirado nos jardins suspensos da Babilónia.", spiral: "Um passeio sobe em espiral até ao céu, inspirado no minarete de Samarra, século IX.",
    pagoda: "Telhados de jade e lanternas, inspirado na torre de porcelana de Nanquim, século XV.", cathedral: "Janelas ogivais, rosácea e agulhas de cobre, inspirado nas catedrais medievais.",
    prow: "Afiado como a proa de um navio, inspirado nos arranha-céus em cunha de 1902.", lotus: "Uma haste de vidro abre-se em pétalas, inspirado nas torres de lótus de Angkor, século XII.",
    pearl: "Mármore branco e uma cúpula de pérola, inspirado no Taj Mahal, século XVII.", coral: "Centenas de pequenos arcos, inspirado no Palácio dos Ventos de Jaipur, 1799.",
  },
};
const bg: SignatureStrings = {
  title: "Небостъргачи с характер", glass: "Стъклени кули",
  idea: {
    gardens: "Зелени тераси и водопад, по идея от Висящите градини на Вавилон.", spiral: "Алея се вие до небето, по идея от спираловидното минаре в Самара, IX век.",
    pagoda: "Нефритени покриви и фенери, по идея от Порцелановата кула в Нанкин, XV век.", cathedral: "Островърхи прозорци, стъклена роза и медни шпилове, по идея от средновековните катедрали.",
    prow: "Остър като нос на кораб, по идея от клиновидните небостъргачи от 1902 г.", lotus: "Стъклено стъбло се разтваря в листа, по идея от лотосовите кули на Ангкор, XII век.",
    pearl: "Бял мрамор и купол като перла, по идея от Тадж Махал, XVII век.", coral: "Стотици малки арки, по идея от Двореца на ветровете в Джайпур, 1799 г.",
  },
};
const tr: SignatureStrings = {
  title: "Özel gökdelenler", glass: "Cam kuleler",
  idea: {
    gardens: "Yeşil teraslar ve bir şelale; esin kaynağı Babil'in Asma Bahçeleri.", spiral: "Göğe kıvrılan bir gezinti yolu; esin kaynağı Samarra'nın sarmal minaresi, 9. yüzyıl.",
    pagoda: "Yeşim çatılar ve fenerler; esin kaynağı Nanjing Porselen Kulesi, 15. yüzyıl.", cathedral: "Sivri pencereler, gül pencere ve bakır kuleler; esin kaynağı Orta Çağ katedralleri.",
    prow: "Gemi pruvası kadar keskin; esin kaynağı 1902'nin kama biçimli gökdelenleri.", lotus: "Taç yapraklarla açılan cam bir gövde; esin kaynağı Angkor'un lotus kuleleri, 12. yüzyıl.",
    pearl: "Beyaz mermer ve inci gibi bir kubbe; esin kaynağı Tac Mahal, 17. yüzyıl.", coral: "Yüzlerce küçük kemer; esin kaynağı Jaipur'daki Rüzgâr Sarayı, 1799.",
  },
};
const vi: SignatureStrings = {
  title: "Nhà chọc trời độc đáo", glass: "Tháp kính",
  idea: {
    gardens: "Vườn bậc thang và thác nước, gợi từ Vườn treo Babylon.", spiral: "Lối dạo uốn lên trời, gợi từ tháp xoắn ốc Samarra, thế kỷ 9.",
    pagoda: "Mái ngọc bích và đèn lồng, gợi từ Tháp sứ Nam Kinh, thế kỷ 15.", cathedral: "Cửa sổ nhọn, hoa hồng kính và chóp đồng, gợi từ các nhà thờ lớn thời Trung Cổ.",
    prow: "Sắc như mũi tàu, gợi từ những tòa nhà hình nêm năm 1902.", lotus: "Thân kính nở thành cánh hoa, gợi từ các tháp sen Angkor, thế kỷ 12.",
    pearl: "Đá cẩm thạch trắng và mái vòm ngọc trai, gợi từ Taj Mahal, thế kỷ 17.", coral: "Hàng trăm vòm nhỏ, gợi từ Cung điện Gió ở Jaipur, 1799.",
  },
};
const id: SignatureStrings = {
  title: "Pencakar langit istimewa", glass: "Menara kaca",
  idea: {
    gardens: "Teras hijau dan air terjun, terinspirasi Taman Gantung Babilonia.", spiral: "Jalan melingkar naik ke langit, terinspirasi menara spiral Samarra, abad ke-9.",
    pagoda: "Atap giok dan lentera, terinspirasi Menara Porselen Nanjing, abad ke-15.", cathedral: "Jendela runcing, mawar kaca, dan puncak tembaga, terinspirasi katedral abad pertengahan.",
    prow: "Setajam haluan kapal, terinspirasi pencakar langit berbentuk baji tahun 1902.", lotus: "Batang kaca yang mekar menjadi kelopak, terinspirasi menara teratai Angkor, abad ke-12.",
    pearl: "Marmer putih dan kubah mutiara, terinspirasi Taj Mahal, abad ke-17.", coral: "Ratusan lengkung kecil, terinspirasi Istana Angin di Jaipur, 1799.",
  },
};
const zh: SignatureStrings = {
  title: "特色摩天樓", glass: "玻璃大樓",
  idea: {
    gardens: "綠色露臺與瀑布，靈感來自巴比倫空中花園。", spiral: "步道盤旋直上天際，靈感來自九世紀的薩邁拉螺旋塔。",
    pagoda: "碧玉屋簷與燈籠，靈感來自十五世紀的南京大報恩寺琉璃塔。", cathedral: "尖拱窗、玫瑰花窗與銅尖頂，靈感來自中世紀大教堂。",
    prow: "如船首般銳利，靈感來自 1902 年的楔形摩天樓。", lotus: "玻璃花莖綻放成花瓣，靈感來自十二世紀吳哥的蓮花塔。",
    pearl: "白色大理石與珍珠般的圓頂，靈感來自十七世紀的泰姬瑪哈陵。", coral: "數百個小拱窗，靈感來自 1799 年齋浦爾的風之宮殿。",
  },
};
const ja: SignatureStrings = {
  title: "個性派の超高層ビル", glass: "ガラスのタワー",
  idea: {
    gardens: "緑のテラスと滝。バビロンの空中庭園から着想。", spiral: "空へと巻き上がる遊歩道。9世紀サーマッラーの螺旋の塔から着想。",
    pagoda: "翡翠色の屋根と灯籠。15世紀南京の陶塔から着想。", cathedral: "尖頭窓とバラ窓、銅の尖塔。中世の大聖堂から着想。",
    prow: "船の舳先のような鋭さ。1902年のくさび形の高層ビルから着想。", lotus: "ガラスの茎が花びらを開く。12世紀アンコールの蓮の塔から着想。",
    pearl: "白い大理石と真珠のドーム。17世紀のタージ・マハルから着想。", coral: "数百の小さなアーチ。1799年ジャイプールの風の宮殿から着想。",
  },
};
const ko: SignatureStrings = {
  title: "특별한 마천루", glass: "유리 타워",
  idea: {
    gardens: "푸른 테라스와 폭포. 바빌론의 공중 정원에서 영감을 받았습니다.", spiral: "하늘로 감아 오르는 산책로. 9세기 사마라의 나선형 첨탑에서 영감을 받았습니다.",
    pagoda: "비취색 지붕과 등불. 15세기 난징 도자기 탑에서 영감을 받았습니다.", cathedral: "뾰족한 창, 장미창, 구리 첨탑. 중세 대성당에서 영감을 받았습니다.",
    prow: "뱃머리처럼 날카로운 모습. 1902년의 쐐기형 마천루에서 영감을 받았습니다.", lotus: "유리 줄기가 꽃잎으로 피어납니다. 12세기 앙코르의 연꽃 탑에서 영감을 받았습니다.",
    pearl: "흰 대리석과 진주 같은 돔. 17세기 타지마할에서 영감을 받았습니다.", coral: "수백 개의 작은 아치. 1799년 자이푸르의 바람의 궁전에서 영감을 받았습니다.",
  },
};
const th: SignatureStrings = {
  title: "ตึกระฟ้าดีไซน์พิเศษ", glass: "ตึกกระจก",
  idea: {
    gardens: "ระเบียงเขียวและน้ำตก แรงบันดาลใจจากสวนลอยแห่งบาบิโลน", spiral: "ทางเดินวนขึ้นสู่ท้องฟ้า แรงบันดาลใจจากหอเกลียวแห่งซามาร์รา ศตวรรษที่ 9",
    pagoda: "หลังคาหยกและโคมไฟ แรงบันดาลใจจากหอกระเบื้องเคลือบหนานจิง ศตวรรษที่ 15", cathedral: "หน้าต่างโค้งแหลม กุหลาบกระจก และยอดทองแดง แรงบันดาลใจจากมหาวิหารยุคกลาง",
    prow: "คมเหมือนหัวเรือ แรงบันดาลใจจากตึกทรงลิ่มปี 1902", lotus: "ก้านแก้วผลิบานเป็นกลีบดอก แรงบันดาลใจจากปรางค์ดอกบัวแห่งอังกอร์ ศตวรรษที่ 12",
    pearl: "หินอ่อนขาวและโดมดั่งไข่มุก แรงบันดาลใจจากทัชมาฮาล ศตวรรษที่ 17", coral: "ซุ้มโค้งเล็กนับร้อย แรงบันดาลใจจากวังแห่งสายลมในชัยปุระ ปี 1799",
  },
};
const ar: SignatureStrings = {
  title: "ناطحات سحاب مميزة", glass: "أبراج زجاجية",
  idea: {
    gardens: "شرفات خضراء وشلال، مستوحاة من حدائق بابل المعلقة.", spiral: "ممشى يلتف نحو السماء، مستوحى من المئذنة الملوية في سامراء، القرن التاسع.",
    pagoda: "أسقف من اليشم وفوانيس، مستوحاة من برج الخزف في نانجينغ، القرن الخامس عشر.", cathedral: "نوافذ مدببة ووردة زجاجية وأبراج نحاسية، مستوحاة من كاتدرائيات العصور الوسطى.",
    prow: "حاد كمقدمة سفينة، مستوحى من ناطحات السحاب الإسفينية عام 1902.", lotus: "ساق زجاجية تتفتح بتلات، مستوحاة من أبراج اللوتس في أنغكور، القرن الثاني عشر.",
    pearl: "رخام أبيض وقبة كاللؤلؤة، مستوحاة من تاج محل، القرن السابع عشر.", coral: "مئات الأقواس الصغيرة، مستوحاة من قصر الرياح في جايبور، 1799.",
  },
};

export const signatureRegistry: Partial<Record<Language, SignatureStrings>> = { en, de, fr, it, es, pt, bg, tr, vi, id, zh, ja, ko, th, ar };
export const signatureStrings = (lang: Language): SignatureStrings => signatureRegistry[lang] ?? en;
