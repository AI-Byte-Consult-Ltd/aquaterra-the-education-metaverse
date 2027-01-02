import type { Language } from "@/i18n/translations";

/** Words about Signal Isle: its city project, its cloud on the map, and its card once the cloud is gone. */
export interface IsleStrings {
  /** The project: full name, its sign on the map, what it is. */
  name: string;
  label: string;
  body: string;
  /** Name of the isle while nobody has been there, and what the map writes under it. */
  uncharted: string;
  under: string;
  /** The card of the cloud, and of the isle after it. */
  veiled: string;
  open: string;
  notForSale: string;
  /** Gifts are voluntary; the badge of those who gave, its hint, and who gets it. */
  voluntary: string;
  badge: string;
  badgeAbout: string;
  badgeRule: string;
  brief(pct: number, can: boolean): string;
}

const en: IsleStrings = {
  name: "Bridge to the Isle in the Mist",
  label: "Isle Bridge",
  body: "Off the north-west coast, by the ice wall, a cloud lies over an island nobody has charted. Only the tip of a glass tower blinks above it. Together we build a stone bridge from Goldgrass Plains. When everything is collected, the bridge opens and the mist lifts by itself.",
  uncharted: "UNCHARTED ISLE",
  under: "Under the mist",
  veiled: "Nobody has been here yet. Only the tip of a tower blinks above the cloud. When the city has collected everything for the bridge, the mist lifts by itself.",
  open: "Cliffs, forests and palm shores around one glass tower. Nobody lives here.",
  notForSale: "The land here is not for sale.",
  voluntary: "Every gift is voluntary. Nothing is ever taken from you automatically: you give only what you choose, when you press the button. A gift is not returned.",
  badge: "Mist Lifter", badgeAbout: "Gave to the bridge to the isle in the mist",
  badgeRule: "Everyone who gives anything, however small, gets this badge on the profile and on their resident card.",
  brief: (p, c) => `The bridge to the isle in the mist is ${p}% built.${c ? " You have materials it needs." : ""}`,
};

const registry: Partial<Record<Language, IsleStrings>> = {
  en,
  bg: {
    name: "Мост до острова в мъглата", label: "Мост към острова",
    body: "Край северозападния бряг, до ледената стена, облак покрива остров, който никой не е картографирал. Над него мига само върхът на стъклена кула. Заедно строим каменен мост от Goldgrass Plains. Когато всичко е събрано, мостът се отваря и мъглата се вдига сама.",
    uncharted: "НЕПОЗНАТ ОСТРОВ", under: "Под мъглата",
    veiled: "Никой още не е бил тук. Над облака мига само върхът на кула. Когато градът събере всичко за моста, мъглата се вдига сама.",
    open: "Скали, гори и палмови брегове около една стъклена кула. Тук не живее никой.", notForSale: "Земята тук не се продава.",
    voluntary: "Всяко дарение е доброволно. Нищо не се взема от теб автоматично: даваш само каквото избереш, когато натиснеш бутона. Дареното не се връща.",
    badge: "Разпръсквач на мъглата", badgeAbout: "Дари за моста до острова в мъглата",
    badgeRule: "Всеки, който дари нещо, колкото и малко да е, получава тази значка в профила и в картата си на жител.",
    brief: (p, c) => `Мостът до острова в мъглата е построен на ${p}%.${c ? " Имаш материали, които му трябват." : ""}`,
  },
  de: {
    name: "Brücke zur Insel im Nebel", label: "Inselbrücke",
    body: "Vor der Nordwestküste, an der Eiswand, liegt eine Wolke über einer Insel, die niemand kartiert hat. Nur die Spitze eines Glasturms blinkt darüber. Gemeinsam bauen wir eine Steinbrücke von Goldgrass Plains. Ist alles gesammelt, öffnet die Brücke und der Nebel hebt sich von selbst.",
    uncharted: "UNBEKANNTE INSEL", under: "Unter dem Nebel",
    veiled: "Hier war noch niemand. Nur die Spitze eines Turms blinkt über der Wolke. Hat die Stadt alles für die Brücke gesammelt, hebt sich der Nebel von selbst.",
    open: "Klippen, Wälder und Palmenstrände um einen einzigen Glasturm. Hier wohnt niemand.", notForSale: "Das Land hier steht nicht zum Verkauf.",
    voluntary: "Jede Gabe ist freiwillig. Nichts wird dir automatisch abgezogen: Du gibst nur, was du wählst, wenn du den Knopf drückst. Gegebenes wird nicht zurückgegeben.",
    badge: "Nebellichter", badgeAbout: "Hat für die Brücke zur Insel im Nebel gegeben",
    badgeRule: "Wer etwas gibt, und sei es noch so wenig, bekommt dieses Abzeichen im Profil und auf der Bewohnerkarte.",
    brief: (p, c) => `Die Brücke zur Insel im Nebel ist zu ${p}% gebaut.${c ? " Du hast Materialien, die sie braucht." : ""}`,
  },
  es: {
    name: "Puente a la isla en la niebla", label: "Puente de la isla",
    body: "Frente a la costa noroeste, junto al muro de hielo, una nube cubre una isla que nadie ha cartografiado. Solo la punta de una torre de cristal parpadea por encima. Juntos construimos un puente de piedra desde Goldgrass Plains. Cuando todo esté reunido, el puente se abre y la niebla se levanta sola.",
    uncharted: "ISLA INEXPLORADA", under: "Bajo la niebla",
    veiled: "Nadie ha estado aquí todavía. Solo la punta de una torre parpadea sobre la nube. Cuando la ciudad reúna todo para el puente, la niebla se levantará sola.",
    open: "Acantilados, bosques y playas de palmeras alrededor de una sola torre de cristal. Aquí no vive nadie.", notForSale: "La tierra de aquí no está en venta.",
    voluntary: "Cada aporte es voluntario. Nunca se te quita nada automáticamente: das solo lo que eliges, al pulsar el botón. Lo aportado no se devuelve.",
    badge: "Disipanieblas", badgeAbout: "Aportó al puente a la isla en la niebla",
    badgeRule: "Quien aporte algo, por poco que sea, recibe esta insignia en su perfil y en su tarjeta de residente.",
    brief: (p, c) => `El puente a la isla en la niebla está construido al ${p}%.${c ? " Tienes materiales que necesita." : ""}`,
  },
  it: {
    name: "Ponte per l'isola nella nebbia", label: "Ponte dell'isola",
    body: "Al largo della costa nord-ovest, accanto al muro di ghiaccio, una nuvola copre un'isola che nessuno ha mappato. Solo la punta di una torre di vetro lampeggia sopra. Insieme costruiamo un ponte di pietra da Goldgrass Plains. Quando tutto è raccolto, il ponte si apre e la nebbia si alza da sola.",
    uncharted: "ISOLA INESPLORATA", under: "Sotto la nebbia",
    veiled: "Nessuno è ancora stato qui. Solo la punta di una torre lampeggia sopra la nuvola. Quando la città avrà raccolto tutto per il ponte, la nebbia si alzerà da sola.",
    open: "Scogliere, boschi e spiagge di palme intorno a una sola torre di vetro. Qui non vive nessuno.", notForSale: "La terra qui non è in vendita.",
    voluntary: "Ogni dono è volontario. Nulla ti viene mai preso in automatico: dai solo ciò che scegli, quando premi il pulsante. Ciò che doni non viene restituito.",
    badge: "Dissolvinebbia", badgeAbout: "Ha donato per il ponte verso l'isola nella nebbia",
    badgeRule: "Chi dona qualcosa, anche poco, riceve questo distintivo nel profilo e sulla scheda di residente.",
    brief: (p, c) => `Il ponte per l'isola nella nebbia è costruito al ${p}%.${c ? " Hai materiali che gli servono." : ""}`,
  },
  pt: {
    name: "Ponte para a ilha na névoa", label: "Ponte da ilha",
    body: "Ao largo da costa noroeste, junto à muralha de gelo, uma nuvem cobre uma ilha que ninguém mapeou. Só a ponta de uma torre de vidro pisca acima dela. Juntos construímos uma ponte de pedra a partir de Goldgrass Plains. Quando tudo estiver reunido, a ponte abre e a névoa se levanta sozinha.",
    uncharted: "ILHA INEXPLORADA", under: "Sob a névoa",
    veiled: "Ninguém esteve aqui ainda. Só a ponta de uma torre pisca acima da nuvem. Quando a cidade reunir tudo para a ponte, a névoa se levanta sozinha.",
    open: "Falésias, florestas e praias de palmeiras em volta de uma única torre de vidro. Ninguém mora aqui.", notForSale: "A terra aqui não está à venda.",
    voluntary: "Toda doação é voluntária. Nada é tirado de você automaticamente: você dá só o que escolher, ao apertar o botão. O que foi doado não é devolvido.",
    badge: "Dissipador da névoa", badgeAbout: "Doou para a ponte da ilha na névoa",
    badgeRule: "Quem doar algo, por menor que seja, recebe este emblema no perfil e no cartão de residente.",
    brief: (p, c) => `A ponte para a ilha na névoa está ${p}% construída.${c ? " Você tem materiais de que ela precisa." : ""}`,
  },
  fr: {
    name: "Pont vers l'île dans la brume", label: "Pont de l'île",
    body: "Au large de la côte nord-ouest, près du mur de glace, un nuage recouvre une île que personne n'a cartographiée. Seule la pointe d'une tour de verre clignote au-dessus. Ensemble, nous construisons un pont de pierre depuis Goldgrass Plains. Quand tout est réuni, le pont ouvre et la brume se lève d'elle-même.",
    uncharted: "ÎLE INEXPLORÉE", under: "Sous la brume",
    veiled: "Personne n'est encore venu ici. Seule la pointe d'une tour clignote au-dessus du nuage. Quand la ville aura tout réuni pour le pont, la brume se lèvera d'elle-même.",
    open: "Des falaises, des forêts et des plages de palmiers autour d'une seule tour de verre. Personne n'habite ici.", notForSale: "Les terres d'ici ne sont pas à vendre.",
    voluntary: "Chaque don est volontaire. Rien ne vous est jamais prélevé automatiquement : vous ne donnez que ce que vous choisissez, en appuyant sur le bouton. Un don n'est pas rendu.",
    badge: "Chasse-brume", badgeAbout: "A donné pour le pont vers l'île dans la brume",
    badgeRule: "Toute personne qui donne, même très peu, reçoit ce badge sur son profil et sur sa carte de résident.",
    brief: (p, c) => `Le pont vers l'île dans la brume est construit à ${p} %.${c ? " Vous avez des matériaux dont il a besoin." : ""}`,
  },
  tr: {
    name: "Sisteki Adaya Köprü", label: "Ada Köprüsü",
    body: "Kuzeybatı kıyısının açığında, buz duvarının yanında, kimsenin haritasını çıkarmadığı bir adanın üstünde bir bulut duruyor. Üzerinde yalnızca cam bir kulenin ucu yanıp sönüyor. Goldgrass Plains'ten birlikte taş bir köprü kuruyoruz. Her şey toplandığında köprü açılır ve sis kendiliğinden kalkar.",
    uncharted: "KEŞFEDİLMEMİŞ ADA", under: "Sisin altında",
    veiled: "Buraya henüz kimse gelmedi. Bulutun üstünde yalnızca bir kulenin ucu yanıp sönüyor. Şehir köprü için her şeyi topladığında sis kendiliğinden kalkar.",
    open: "Tek bir cam kulenin çevresinde kayalıklar, ormanlar ve palmiyeli kıyılar. Burada kimse yaşamıyor.", notForSale: "Buradaki arazi satılık değil.",
    voluntary: "Her bağış gönüllüdür. Senden hiçbir şey otomatik alınmaz: yalnızca düğmeye bastığında, seçtiğin kadar verirsin. Verilen geri alınmaz.",
    badge: "Sis Dağıtan", badgeAbout: "Sisteki adaya köprü için bağış yaptı",
    badgeRule: "Ne kadar küçük olursa olsun bir şey veren herkes bu rozeti profilinde ve sakin kartında alır.",
    brief: (p, c) => `Sisteki adaya köprünün %${p} kadarı tamam.${c ? " Gereken malzemeler sende var." : ""}`,
  },
  ar: {
    name: "الجسر إلى الجزيرة في الضباب", label: "جسر الجزيرة",
    body: "قبالة الساحل الشمالي الغربي، عند جدار الجليد، تغطي سحابة جزيرة لم يرسم أحد خريطتها. لا يومض فوقها إلا رأس برج زجاجي. نبني معًا جسرًا حجريًا من Goldgrass Plains. وحين يكتمل جمع كل شيء يُفتح الجسر وينقشع الضباب من تلقاء نفسه.",
    uncharted: "جزيرة مجهولة", under: "تحت الضباب",
    veiled: "لم يصل أحد إلى هنا بعد. لا يومض فوق السحابة إلا رأس برج. حين تجمع المدينة كل ما يلزم للجسر ينقشع الضباب من تلقاء نفسه.",
    open: "منحدرات وغابات وشواطئ نخيل حول برج زجاجي واحد. لا أحد يعيش هنا.", notForSale: "الأرض هنا ليست للبيع.",
    voluntary: "كل تبرع طوعي. لا يُؤخذ منك شيء تلقائيًا أبدًا: تعطي ما تختاره فقط عندما تضغط الزر. ما تعطيه لا يُسترد.",
    badge: "مبدّد الضباب", badgeAbout: "تبرّع لجسر الجزيرة في الضباب",
    badgeRule: "كل من يعطي شيئًا، مهما كان صغيرًا، يحصل على هذه الشارة في ملفه وعلى بطاقة المقيم.",
    brief: (p, c) => `اكتمل ${p}% من الجسر إلى الجزيرة في الضباب.${c ? " لديك مواد يحتاجها." : ""}`,
  },
  ja: {
    name: "霧の島への橋", label: "島の橋",
    body: "北西の沖、氷の壁のそばに、まだ誰も地図にしていない島が雲に覆われています。その上でガラスの塔の先端だけが点滅しています。Goldgrass Plains から、みんなで石の橋を架けます。すべてが集まると橋が開通し、霧はひとりでに晴れます。",
    uncharted: "未踏の島", under: "霧の中",
    veiled: "まだ誰も来たことがありません。雲の上で塔の先端だけが点滅しています。橋に必要なものがすべて集まると、霧はひとりでに晴れます。",
    open: "一本のガラスの塔を囲む断崖と森、ヤシの浜辺。ここには誰も住んでいません。", notForSale: "ここの土地は販売していません。",
    voluntary: "寄付はすべて任意です。自動で引かれることは決してありません。ボタンを押したときに、自分で選んだ分だけ渡します。寄付したものは戻りません。",
    badge: "霧を晴らす人", badgeAbout: "霧の島への橋に寄付しました",
    badgeRule: "どんなに少しでも寄付した人は全員、プロフィールと住民カードにこのバッジが付きます。",
    brief: (p, c) => `霧の島への橋は${p}%完成しています。${c ? "必要な資材をあなたが持っています。" : ""}`,
  },
  ko: {
    name: "안개 속 섬으로 가는 다리", label: "섬 다리",
    body: "북서쪽 앞바다, 얼음벽 옆에 아무도 지도에 그리지 않은 섬이 구름에 덮여 있습니다. 그 위로 유리 탑의 꼭대기만 깜박입니다. Goldgrass Plains에서 함께 돌다리를 놓습니다. 모든 것이 모이면 다리가 열리고 안개가 저절로 걷힙니다.",
    uncharted: "미지의 섬", under: "안개 속",
    veiled: "아직 아무도 와 본 적이 없습니다. 구름 위로 탑의 꼭대기만 깜박입니다. 도시가 다리에 필요한 것을 모두 모으면 안개가 저절로 걷힙니다.",
    open: "유리 탑 하나를 둘러싼 절벽과 숲, 야자수 해변. 이곳에는 아무도 살지 않습니다.", notForSale: "이곳의 땅은 판매하지 않습니다.",
    voluntary: "모든 기부는 자발적입니다. 자동으로 빠져나가는 것은 없습니다. 버튼을 누를 때 직접 고른 만큼만 냅니다. 기부한 것은 돌려받을 수 없습니다.",
    badge: "안개를 걷는 사람", badgeAbout: "안개 속 섬으로 가는 다리에 기부했습니다",
    badgeRule: "아무리 적더라도 기부한 모든 주민은 프로필과 주민 카드에 이 배지를 받습니다.",
    brief: (p, c) => `안개 속 섬으로 가는 다리가 ${p}% 지어졌습니다.${c ? " 필요한 자재를 가지고 있습니다." : ""}`,
  },
  th: {
    name: "สะพานสู่เกาะในม่านหมอก", label: "สะพานสู่เกาะ",
    body: "นอกชายฝั่งตะวันตกเฉียงเหนือ ใกล้กำแพงน้ำแข็ง มีเมฆปกคลุมเกาะที่ยังไม่มีใครทำแผนที่ เห็นเพียงยอดหอคอยแก้วกะพริบอยู่เหนือเมฆ เราช่วยกันสร้างสะพานหินจาก Goldgrass Plains เมื่อรวบรวมทุกอย่างครบ สะพานจะเปิดและหมอกจะจางไปเอง",
    uncharted: "เกาะที่ยังไม่มีใครสำรวจ", under: "ใต้ม่านหมอก",
    veiled: "ยังไม่เคยมีใครมาที่นี่ เห็นเพียงยอดหอคอยกะพริบอยู่เหนือเมฆ เมื่อเมืองรวบรวมของสำหรับสะพานครบ หมอกจะจางไปเอง",
    open: "หน้าผา ป่า และหาดต้นปาล์มรอบหอคอยแก้วเพียงหลังเดียว ไม่มีใครอาศัยอยู่ที่นี่", notForSale: "ที่ดินที่นี่ไม่ได้ขาย",
    voluntary: "การให้ทุกครั้งเป็นไปโดยสมัครใจ ไม่มีการหักอะไรจากคุณโดยอัตโนมัติ คุณให้เฉพาะสิ่งที่เลือกเมื่อกดปุ่มเท่านั้น สิ่งที่ให้แล้วไม่คืน",
    badge: "ผู้ไล่หมอก", badgeAbout: "ร่วมให้เพื่อสะพานสู่เกาะในม่านหมอก",
    badgeRule: "ทุกคนที่ให้ ไม่ว่าจะน้อยแค่ไหน จะได้รับตรานี้ในโปรไฟล์และบัตรผู้อยู่อาศัย",
    brief: (p, c) => `สะพานสู่เกาะในม่านหมอกสร้างแล้ว ${p}%${c ? " คุณมีวัสดุที่สะพานต้องการ" : ""}`,
  },
  vi: {
    name: "Cầu tới hòn đảo trong sương", label: "Cầu ra đảo",
    body: "Ngoài khơi bờ tây bắc, cạnh bức tường băng, một đám mây phủ kín hòn đảo chưa ai vẽ bản đồ. Chỉ có đỉnh một tòa tháp kính nhấp nháy phía trên. Chúng ta cùng xây cây cầu đá từ Goldgrass Plains. Khi góp đủ mọi thứ, cầu sẽ mở và sương tự tan.",
    uncharted: "HÒN ĐẢO CHƯA KHÁM PHÁ", under: "Dưới màn sương",
    veiled: "Chưa ai từng đến đây. Chỉ có đỉnh một tòa tháp nhấp nháy trên đám mây. Khi thành phố góp đủ mọi thứ cho cây cầu, sương sẽ tự tan.",
    open: "Vách đá, rừng và bờ biển đầy cọ quanh một tòa tháp kính duy nhất. Không ai sống ở đây.", notForSale: "Đất ở đây không bán.",
    voluntary: "Mọi đóng góp đều tự nguyện. Không có gì bị tự động trừ của bạn: bạn chỉ góp phần mình chọn, khi bấm nút. Đồ đã góp không được trả lại.",
    badge: "Người xua sương", badgeAbout: "Đã góp cho cây cầu tới hòn đảo trong sương",
    badgeRule: "Ai góp bất cứ thứ gì, dù nhỏ đến đâu, đều nhận huy hiệu này trong hồ sơ và trên thẻ cư dân.",
    brief: (p, c) => `Cây cầu tới hòn đảo trong sương đã xây được ${p}%.${c ? " Bạn có vật liệu mà cầu cần." : ""}`,
  },
  zh: {
    name: "通往霧中島的大橋", label: "島橋",
    body: "西北外海、冰牆旁邊，一團雲霧籠罩著無人繪製過地圖的島嶼，只有一座玻璃高塔的塔尖在雲上閃爍。我們一起從 Goldgrass Plains 建造一座石橋。一切募集完成後，大橋通車，迷霧會自行散去。",
    uncharted: "未知島嶼", under: "迷霧之下",
    veiled: "還沒有人來過這裡，只有塔尖在雲上閃爍。城市募集齊建橋所需的一切後，迷霧會自行散去。",
    open: "懸崖、森林與棕櫚海岸環繞著唯一的玻璃高塔。這裡沒有人居住。", notForSale: "這裡的土地不出售。",
    voluntary: "所有捐獻都是自願的。絕不會自動從你那裡扣除任何東西：只有按下按鈕時，才會捐出你選擇的數量。捐出後不予退還。",
    badge: "撥霧者", badgeAbout: "曾為通往霧中島的大橋捐獻",
    badgeRule: "無論捐多少，每位捐獻者都會在個人檔案和居民卡上獲得這枚徽章。",
    brief: (p, c) => `通往霧中島的大橋已建成 ${p}%。${c ? "你有它需要的材料。" : ""}`,
  },
  id: {
    name: "Jembatan ke pulau dalam kabut", label: "Jembatan pulau",
    body: "Di lepas pantai barat laut, dekat dinding es, awan menutupi pulau yang belum pernah dipetakan. Hanya ujung sebuah menara kaca yang berkedip di atasnya. Bersama-sama kita membangun jembatan batu dari Goldgrass Plains. Saat semuanya terkumpul, jembatan dibuka dan kabut terangkat sendiri.",
    uncharted: "PULAU TAK TERPETAKAN", under: "Di balik kabut",
    veiled: "Belum ada yang pernah ke sini. Hanya ujung sebuah menara yang berkedip di atas awan. Saat kota mengumpulkan semua untuk jembatan, kabut terangkat sendiri.",
    open: "Tebing, hutan, dan pantai palem di sekitar satu menara kaca. Tidak ada yang tinggal di sini.", notForSale: "Tanah di sini tidak dijual.",
    voluntary: "Setiap sumbangan bersifat sukarela. Tidak ada yang diambil darimu secara otomatis: kamu hanya memberi yang kamu pilih saat menekan tombol. Sumbangan tidak dikembalikan.",
    badge: "Penyibak Kabut", badgeAbout: "Menyumbang untuk jembatan ke pulau dalam kabut",
    badgeRule: "Siapa pun yang menyumbang, sekecil apa pun, mendapat lencana ini di profil dan kartu warganya.",
    brief: (p, c) => `Jembatan ke pulau dalam kabut sudah ${p}% dibangun.${c ? " Kamu punya bahan yang dibutuhkan." : ""}`,
  },
};

export const isleStrings = (lang: Language): IsleStrings => registry[lang] ?? en;
