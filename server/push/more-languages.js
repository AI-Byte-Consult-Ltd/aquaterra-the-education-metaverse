// Texts of the pushes in Spanish, Brazilian Portuguese, Japanese and Korean (1.7.8, Alexander 2026-12-23), Turkish and Thai (1.8.1).
// The nodes before this one answer in English for these languages; here the text of each such device is replaced.
// A kind that is not listed stays in English. Everything else passes on unchanged.
const raw = $('Take Queue').first().json.items;
const items = Array.isArray(raw) ? raw : (typeof raw === 'string' ? JSON.parse(raw) : []);
const T = {
  es: {
    transfer: ['Has recibido Tide', 'Recibiste {tide} TIDE.'],
    caravan: ['Llegó la Caravana Estelar', 'Zahir al-Najm comercia en la Puerta de las Estrellas durante 2 horas.'],
    storm: ['Se acerca una tormenta', '{name} ha comenzado. Únete a la ciudad y defiende la costa.'],
    promo: ['{title}: +{pct}% de Tide', 'Cada paquete de Tide trae ahora un {pct}% de Tide extra. Por tiempo limitado.'],
    built: ['Tu edificio está terminado', 'Desde ahora genera ingresos. Abre tu parcela.'],
    income: ['Tienes ingresos por cobrar', 'Tus edificios han ganado TIDE. Cóbralos en tu parcela.'],
    boat_back: ['Tu barco ha vuelto', 'Descarga la pesca: peces para tu almacén y quizá un Hallazgo.'],
    harvest: ['La cosecha está lista', 'Tu campo está maduro. Coséchalo en tu granja.'],
    chest: ['Tu cofre diario te espera', 'Día {day} de tu racha: abre AquaTerra y recoge {tide} TIDE. Si faltas un día, la semana empieza de nuevo.'],
    first_field: ['Tu terreno está vacío', 'Planta tu primer campo y recibe 200 TIDE.'],
    neighbour: ['Tienes un nuevo vecino', 'Se encendió una nueva luz en {district}. Salúdalo.'],
    support_world: ['Ayuda a que el mundo crezca 🌊', 'Cada paquete de Tide nos ayuda a construir nuevos lugares en AquaTerra. Hasta el 31 de diciembre recibes el doble: +100% de Tide.'],
    langs: ['AquaTerra ahora está en español 🌊', 'Todo el juego está traducido. En el mundo, abre el menú (▦), luego Idioma, y toca Español.'],
  },
  pt: {
    transfer: ['Você recebeu Tide', 'Você recebeu {tide} TIDE.'],
    caravan: ['A Caravana Estelar chegou', 'Zahir al-Najm negocia no Portal das Estrelas por 2 horas.'],
    storm: ['Uma tempestade se aproxima', '{name} começou. Junte-se à cidade e defenda a costa.'],
    promo: ['{title}: +{pct}% de Tide', 'Cada pacote de Tide vem agora com {pct}% de Tide extra. Por tempo limitado.'],
    built: ['Seu prédio está pronto', 'A partir de agora ele gera renda. Abra seu lote.'],
    income: ['Há renda esperando por você', 'Seus prédios renderam TIDE. Receba no seu lote.'],
    boat_back: ['Seu barco voltou', 'Traga a pesca: peixes para o seu armazém e talvez um Achado.'],
    harvest: ['A colheita está pronta', 'Seu campo está maduro. Colha na sua fazenda.'],
    chest: ['Seu baú diário está esperando', 'Dia {day} da sua sequência: abra o AquaTerra e receba {tide} TIDE. Se perder um dia, a semana recomeça.'],
    first_field: ['Seu terreno está vazio', 'Plante seu primeiro campo e receba 200 TIDE.'],
    neighbour: ['Você tem um novo vizinho', 'Uma nova luz se acendeu em {district}. Diga olá.'],
    support_world: ['Ajude o mundo a crescer 🌊', 'Cada pacote de Tide nos ajuda a construir novos lugares no AquaTerra. Até 31 de dezembro você recebe o dobro: +100% de Tide.'],
    langs: ['O AquaTerra agora fala português 🌊', 'O jogo inteiro está traduzido. No mundo, abra o menu (▦), depois Idioma, e toque em Português (Brasil).'],
  },
  ja: {
    transfer: ['Tideが届きました', '{tide} TIDEを受け取りました。'],
    caravan: ['星のキャラバンが到着しました', 'ザヒル・アル＝ナジュムが星の門で2時間取引します。'],
    storm: ['嵐が近づいています', '{name}が始まりました。街のみんなと海岸を守りましょう。'],
    promo: ['{title}：Tide +{pct}%', '今ならすべてのTideパックに{pct}%のTideが追加されます。期間限定です。'],
    built: ['建物が完成しました', 'これから収入が生まれます。区画を開いてみましょう。'],
    income: ['収入が届いています', '建物がTIDEを稼ぎました。区画で受け取りましょう。'],
    boat_back: ['船が戻りました', '漁獲物を運び込みましょう。魚は倉庫へ、発見物があるかもしれません。'],
    harvest: ['収穫の時期です', '畑が実りました。農場で収穫しましょう。'],
    chest: ['今日の宝箱が待っています', '連続{day}日目：AquaTerraを開いて{tide} TIDEを受け取りましょう。1日休むと週の最初に戻ります。'],
    first_field: ['土地がまだ空いています', '最初の畑を植えて200 TIDEを受け取りましょう。'],
    neighbour: ['新しいご近所さんです', '{district}に新しい明かりがともりました。あいさつしてみましょう。'],
    support_world: ['世界の成長を支えてください 🌊', 'どのTideパックも、AquaTerraに新しい場所を作る力になります。12月31日まではTideが2倍（+100%）です。'],
    langs: ['AquaTerraが日本語に対応しました 🌊', 'ゲーム全体を翻訳しました。世界の画面でメニュー（▦）から「言語」を開き、「日本語」を選んでください。'],
  },
  ko: {
    transfer: ['Tide가 도착했습니다', '{tide} TIDE를 받았습니다.'],
    caravan: ['별의 대상단이 도착했습니다', '자히르 알나즘이 별의 문에서 2시간 동안 거래합니다.'],
    storm: ['폭풍이 다가옵니다', '{name} 시작. 도시와 함께 해안을 지켜 주세요.'],
    promo: ['{title}: Tide +{pct}%', '지금 모든 Tide 팩에 Tide를 {pct}% 더 드립니다. 기간 한정입니다.'],
    built: ['건물이 완성되었습니다', '이제부터 수입이 생깁니다. 부지를 열어 보세요.'],
    income: ['받을 수입이 있습니다', '건물이 TIDE를 벌었습니다. 부지에서 받으세요.'],
    boat_back: ['배가 돌아왔습니다', '어획물을 가져오세요. 물고기는 창고로, 발견물이 있을 수도 있습니다.'],
    harvest: ['수확할 때입니다', '밭이 다 자랐습니다. 농장에서 수확하세요.'],
    chest: ['오늘의 상자가 기다립니다', '연속 {day}일째: AquaTerra를 열고 {tide} TIDE를 받으세요. 하루를 놓치면 처음부터 다시 시작합니다.'],
    first_field: ['땅이 비어 있습니다', '첫 밭을 심고 200 TIDE를 받으세요.'],
    neighbour: ['새 이웃이 생겼습니다', '{district}에 새 불빛이 켜졌습니다. 인사해 보세요.'],
    support_world: ['세계가 자라도록 도와주세요 🌊', '모든 Tide 팩은 AquaTerra에 새로운 장소를 만드는 데 쓰입니다. 12월 31일까지 두 배(+100% Tide)로 드립니다.'],
    langs: ['AquaTerra가 이제 한국어를 지원합니다 🌊', '게임 전체를 번역했습니다. 세계 화면에서 메뉴(▦)를 열고 언어에서 한국어를 선택하세요.'],
  },
  tr: {
    transfer: ['Tide geldi', '{tide} TIDE aldın.'],
    caravan: ['Yıldız Kervanı geldi', 'Zahir al-Najm 2 saat boyunca Yıldız Kapısı\'nda ticaret yapıyor.'],
    storm: ['Fırtına yaklaşıyor', '{name} başladı. Şehre katıl ve kıyıyı savun.'],
    promo: ['{title}: +%{pct} Tide', 'Şimdi her Tide paketinde %{pct} fazladan Tide var. Sınırlı süre için.'],
    built: ['Binan tamamlandı', 'Artık gelir getiriyor. Arsanı aç.'],
    income: ['Toplanacak gelirin var', 'Binaların TIDE kazandı. Arsandan topla.'],
    boat_back: ['Teknen döndü', 'Avını içeri al: balıklar depona, belki bir de Buluntu.'],
    harvest: ['Hasat hazır', 'Tarlan olgunlaştı. Çiftliğinde hasat et.'],
    chest: ['Günlük sandığın bekliyor', 'Serinin {day}. günü: AquaTerra\'yı aç ve {tide} TIDE al. Bir gün kaçırırsan hafta baştan başlar.'],
    first_field: ['Arazin boş duruyor', 'İlk tarlanı ek ve 200 TIDE al.'],
    neighbour: ['Yeni bir komşun var', 'Yeni bir ışık yandı: {district}. Merhaba de.'],
    support_world: ['Dünyanın büyümesine yardım et 🌊', 'Her Tide paketi AquaTerra\'da yeni yerler kurmamıza yardım eder. 31 Aralık\'a kadar iki katını alırsın: +%100 Tide.'],
    langs: ['AquaTerra artık Türkçe 🌊', 'Oyunun tamamı çevrildi. Dünyada menüyü (▦) aç, Dil bölümüne gir ve Türkçe\'ye dokun.'],
  },
  th: {
    transfer: ['ได้รับ Tide แล้ว', 'คุณได้รับ {tide} TIDE'],
    caravan: ['คาราวานดวงดาวมาถึงแล้ว', 'Zahir al-Najm ค้าขายที่ประตูดวงดาวเป็นเวลา 2 ชั่วโมง'],
    storm: ['พายุกำลังใกล้เข้ามา', '{name} เริ่มแล้ว ร่วมกับเมืองปกป้องชายฝั่ง'],
    promo: ['{title}: Tide +{pct}%', 'ตอนนี้ทุกแพ็ก Tide มี Tide เพิ่มอีก {pct}% ในช่วงเวลาจำกัด'],
    built: ['อาคารของคุณสร้างเสร็จแล้ว', 'ตั้งแต่นี้อาคารจะสร้างรายได้ เปิดที่ดินของคุณได้เลย'],
    income: ['มีรายได้รอให้คุณรับ', 'อาคารของคุณทำ TIDE ได้แล้ว รับได้ที่ที่ดินของคุณ'],
    boat_back: ['เรือของคุณกลับมาแล้ว', 'ขนปลาที่จับได้ขึ้นฝั่ง: ปลาเข้าคลังเก็บ และอาจมีของที่พบด้วย'],
    harvest: ['ถึงเวลาเก็บเกี่ยว', 'แปลงของคุณสุกพร้อมแล้ว เก็บเกี่ยวได้ที่ฟาร์มของคุณ'],
    chest: ['หีบรายวันรอคุณอยู่', 'วันที่ {day} ติดต่อกัน: เปิด AquaTerra แล้วรับ {tide} TIDE หากขาดไปหนึ่งวัน สัปดาห์จะเริ่มใหม่'],
    first_field: ['ที่ดินของคุณยังว่างอยู่', 'ปลูกแปลงแรกแล้วรับ 200 TIDE'],
    neighbour: ['คุณมีเพื่อนบ้านใหม่', 'มีแสงไฟดวงใหม่สว่างขึ้นที่ {district} แวะไปทักทายกัน'],
    support_world: ['ช่วยให้โลกนี้เติบโต 🌊', 'ทุกแพ็ก Tide ช่วยให้เราสร้างสถานที่ใหม่ใน AquaTerra จนถึง 31 ธันวาคม คุณได้รับสองเท่า: Tide +100%'],
    langs: ['AquaTerra มีภาษาไทยแล้ว 🌊', 'แปลทั้งเกมแล้ว ในโลกของเกม เปิดเมนู (▦) ไปที่ภาษา แล้วแตะ ไทย'],
  },
};
const by = new Map(items.map((it) => [it.id + '|' + it.token, it]));
const fill = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => {
  const v = p[k];
  if (v == null || v === '') return k === 'district' ? 'AquaTerra' : k === 'name' ? 'AquaTerra' : '';
  return k === 'tide' ? Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 }) : String(v).slice(0, 60);
});
return $input.all().map((i) => {
  const it = i.json && i.json.token ? by.get(i.json.id + '|' + i.json.token) : null;
  const text = it && T[it.lang] && T[it.lang][it.kind];
  if (!text) return i;
  const p = typeof it.params === 'string' ? JSON.parse(it.params) : (it.params || {});
  const [title, body] = text.map((s) => fill(s, p));
  if (i.json.web) return { json: { ...i.json, title, body } };
  const m = i.json.body.message;
  return { json: { ...i.json, body: { message: { ...m, notification: { title, body } } } } };
});
