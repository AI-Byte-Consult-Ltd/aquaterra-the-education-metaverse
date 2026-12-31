import type { Language } from "@/i18n/translations";
import type { ProgressError, Trade } from "./progress";

const n = (v: number) => Math.round(v).toLocaleString("en");
/** Rows of a language, in one fixed order, so every language says the same things. */
type Row = [tabs: [string, string, string, string], homes: string, tools: string, workers: string, trades: [string, string, string, string], grades: string[],
  all: string, pay: string, study: string, ready: string, max: string, needEra: string, noLand: string, look: string, stays: string, newEra: string, done: [string, string, string],
  errors: [price: string, money: string, busy: string, building: string, special: string]];
/** {p} percent, {t} TIDE, {h} hours, {d} time, {e} era */
const R: Record<string, Row> = {
  en: [["Eras", "Homes", "Tools", "Workers"], "Raise a level or step into the next era. No demolition, your home keeps all it has.", "Better tools, bigger harvests and more goods. Each land has its own set.", "Teach a trade. People keep working while they learn.",
    ["Farmers", "Sea crews", "Miners", "Factory crews"], ["Novice", "Apprentice", "Skilled", "Expert", "Master", "Grandmaster"], "output", "Upgrade · {t} TIDE", "Teach · {t} TIDE · {h} h", "Ready {d}", "Best there is", "Waits for the {e}", "You have no plot here yet",
    "Look", "The level stays", "Move to the {e} · {t} TIDE", ["Your home entered a new era!", "New tools are here!", "The course has begun!"],
    ["The price changed. Take another look.", "Not enough free TIDE.", "This course is still running.", "Wait until it is finished.", "This special house keeps its look."]],
  fr: [["Époques", "Maisons", "Outils", "Ouvriers"], "Montez d'un niveau ou passez à l'époque suivante. Sans démolition, votre maison garde tout.", "De meilleurs outils, plus de récoltes et de biens. Chaque terre a les siens.", "Enseignez un métier. On travaille pendant la formation.",
    ["Fermiers", "Équipes de mer", "Mineurs", "Équipes d'usine"], ["Novice", "Apprenti", "Qualifié", "Expert", "Maître", "Grand maître"], "production", "Améliorer · {t} TIDE", "Former · {t} TIDE · {h} h", "Prêt {d}", "Le meilleur niveau", "Attend : {e}", "Vous n'avez pas encore de terrain ici",
    "Style", "Le niveau reste", "Passer à : {e} · {t} TIDE", ["Votre maison change d'époque !", "Les nouveaux outils sont là !", "La formation commence !"],
    ["Le prix a changé. Regardez à nouveau.", "Pas assez de TIDE disponibles.", "Cette formation est en cours.", "Attendez la fin des travaux.", "Cette maison spéciale garde son style."]],
  it: [["Epoche", "Case", "Attrezzi", "Operai"], "Sali di livello o passa all'epoca successiva. Senza demolire: la casa conserva tutto.", "Attrezzi migliori, più raccolto e più merci. Ogni terra ha i suoi.", "Insegna un mestiere. Si lavora anche durante il corso.",
    ["Contadini", "Squadre di mare", "Minatori", "Squadre di fabbrica"], ["Novizio", "Apprendista", "Qualificato", "Esperto", "Maestro", "Gran maestro"], "produzione", "Migliora · {t} TIDE", "Insegna · {t} TIDE · {h} h", "Pronto {d}", "Livello massimo", "Attende: {e}", "Non hai ancora un lotto qui",
    "Stile", "Il livello resta", "Passa a: {e} · {t} TIDE", ["La tua casa è in una nuova epoca!", "Ecco i nuovi attrezzi!", "Il corso è iniziato!"],
    ["Il prezzo è cambiato. Guarda di nuovo.", "TIDE liberi insufficienti.", "Questo corso è ancora in corso.", "Aspetta la fine dei lavori.", "Questa casa speciale mantiene il suo stile."]],
  de: [["Epochen", "Häuser", "Werkzeuge", "Arbeiter"], "Eine Stufe höher oder in die nächste Epoche. Ohne Abriss, dein Haus behält alles.", "Bessere Werkzeuge, mehr Ernte und Waren. Jedes Land hat seine eigenen.", "Lehre ein Handwerk. Während des Kurses wird weitergearbeitet.",
    ["Bauern", "Seeleute", "Bergleute", "Fabrikarbeiter"], ["Neuling", "Lehrling", "Fachkraft", "Experte", "Meister", "Großmeister"], "Ertrag", "Verbessern · {t} TIDE", "Lehren · {t} TIDE · {h} Std.", "Fertig {d}", "Höchste Stufe", "Wartet auf: {e}", "Du hast hier noch kein Grundstück",
    "Stil", "Die Stufe bleibt", "Weiter zu: {e} · {t} TIDE", ["Dein Haus ist in einer neuen Epoche!", "Neue Werkzeuge sind da!", "Der Kurs hat begonnen!"],
    ["Der Preis hat sich geändert. Schau noch einmal.", "Nicht genug freie TIDE.", "Dieser Kurs läuft noch.", "Warte, bis es fertig ist.", "Dieses besondere Haus behält seinen Stil."]],
  es: [["Eras", "Casas", "Herramientas", "Obreros"], "Sube de nivel o pasa a la siguiente era. Sin demoler: tu casa conserva todo.", "Mejores herramientas, más cosecha y más bienes. Cada tierra tiene las suyas.", "Enseña un oficio. Se sigue trabajando durante el curso.",
    ["Granjeros", "Gente de mar", "Mineros", "Obreros de fábrica"], ["Novato", "Aprendiz", "Cualificado", "Experto", "Maestro", "Gran maestro"], "producción", "Mejorar · {t} TIDE", "Enseñar · {t} TIDE · {h} h", "Listo {d}", "Nivel máximo", "Espera: {e}", "Aún no tienes parcela aquí",
    "Estilo", "El nivel se mantiene", "Pasar a: {e} · {t} TIDE", ["¡Tu casa entró en una nueva era!", "¡Llegaron las nuevas herramientas!", "¡El curso ha empezado!"],
    ["El precio cambió. Míralo de nuevo.", "No hay suficiente TIDE libre.", "Este curso sigue en marcha.", "Espera a que termine la obra.", "Esta casa especial conserva su estilo."]],
  pt: [["Eras", "Casas", "Ferramentas", "Operários"], "Suba de nível ou passe à próxima era. Sem demolir: a sua casa mantém tudo.", "Melhores ferramentas, mais colheita e mais bens. Cada terra tem as suas.", "Ensine um ofício. As pessoas trabalham durante o curso.",
    ["Agricultores", "Equipas do mar", "Mineiros", "Equipas de fábrica"], ["Novato", "Aprendiz", "Qualificado", "Perito", "Mestre", "Grão-mestre"], "produção", "Melhorar · {t} TIDE", "Ensinar · {t} TIDE · {h} h", "Pronto {d}", "Nível máximo", "À espera: {e}", "Ainda não tem terreno aqui",
    "Estilo", "O nível mantém-se", "Passar a: {e} · {t} TIDE", ["A sua casa entrou numa nova era!", "Chegaram as novas ferramentas!", "O curso começou!"],
    ["O preço mudou. Veja de novo.", "TIDE livre insuficiente.", "Este curso ainda decorre.", "Espere até terminar.", "Esta casa especial mantém o estilo."]],
  bg: [["Епохи", "Домове", "Инструменти", "Работници"], "Вдигнете ниво или преминете в следващата епоха. Без събаряне, домът пази всичко.", "По-добри инструменти, повече реколта и стоки. Всяка земя има свои.", "Научете занаят. Хората работят и докато учат.",
    ["Фермери", "Морски екипи", "Миньори", "Заводски екипи"], ["Новак", "Чирак", "Обучен", "Експерт", "Майстор", "Велик майстор"], "добив", "Подобри · {t} TIDE", "Обучи · {t} TIDE · {h} ч", "Готово {d}", "Най-високо ниво", "Чака: {e}", "Все още нямате парцел тук",
    "Вид", "Нивото остава", "Към: {e} · {t} TIDE", ["Домът ви влезе в нова епоха!", "Новите инструменти са тук!", "Курсът започна!"],
    ["Цената се промени. Погледнете пак.", "Няма достатъчно свободни TIDE.", "Този курс още тече.", "Изчакайте да бъде завършено.", "Тази специална къща пази вида си."]],
  id: [["Era", "Rumah", "Alat", "Pekerja"], "Naikkan level atau masuki era berikutnya. Tanpa pembongkaran, rumahmu tetap utuh.", "Alat lebih baik, panen dan barang lebih banyak. Tiap negeri punya setnya sendiri.", "Ajarkan keahlian. Mereka tetap bekerja sambil belajar.",
    ["Petani", "Kru laut", "Penambang", "Kru pabrik"], ["Pemula", "Magang", "Terampil", "Ahli", "Master", "Grandmaster"], "hasil", "Tingkatkan · {t} TIDE", "Ajarkan · {t} TIDE · {h} jam", "Selesai {d}", "Level tertinggi", "Menunggu: {e}", "Kamu belum punya petak di sini",
    "Gaya", "Level tetap", "Pindah ke: {e} · {t} TIDE", ["Rumahmu memasuki era baru!", "Alat baru sudah tiba!", "Kursus dimulai!"],
    ["Harga berubah. Lihat lagi.", "TIDE bebas tidak cukup.", "Kursus ini masih berjalan.", "Tunggu sampai selesai.", "Rumah khusus ini mempertahankan gayanya."]],
  vi: [["Thời đại", "Nhà", "Công cụ", "Công nhân"], "Lên cấp hoặc bước sang thời đại kế tiếp. Không phá dỡ, nhà giữ nguyên mọi thứ.", "Công cụ tốt hơn, thu hoạch và hàng hóa nhiều hơn. Mỗi vùng đất có bộ riêng.", "Dạy nghề. Mọi người vẫn làm việc khi học.",
    ["Nông dân", "Đội biển", "Thợ mỏ", "Đội nhà máy"], ["Tân binh", "Học việc", "Lành nghề", "Chuyên gia", "Bậc thầy", "Đại sư"], "sản lượng", "Nâng cấp · {t} TIDE", "Dạy · {t} TIDE · {h} giờ", "Xong lúc {d}", "Cấp cao nhất", "Chờ: {e}", "Bạn chưa có lô đất ở đây",
    "Kiểu", "Giữ nguyên cấp", "Chuyển sang: {e} · {t} TIDE", ["Nhà bạn đã sang thời đại mới!", "Công cụ mới đã tới!", "Khóa học đã bắt đầu!"],
    ["Giá đã đổi. Hãy xem lại.", "Không đủ TIDE khả dụng.", "Khóa học này đang diễn ra.", "Hãy chờ hoàn thành.", "Ngôi nhà đặc biệt này giữ nguyên kiểu."]],
  zh: [["时代", "住宅", "工具", "工人"], "提升等级，或迈入下一个时代。无需拆除，住宅保留一切。", "工具更好，收成和产品更多。每片土地各有一套。", "传授手艺。学习期间照常工作。",
    ["农夫", "海上队", "矿工", "工厂队"], ["新手", "学徒", "熟练工", "专家", "大师", "宗师"], "产量", "升级 · {t} TIDE", "培训 · {t} TIDE · {h} 小时", "{d} 完成", "已是最高级", "等待：{e}", "你在这里还没有地块",
    "外观", "等级不变", "迈入{e} · {t} TIDE", ["你的住宅进入了新时代！", "新工具到了！", "课程开始了！"],
    ["价格已变，请再看一次。", "可用 TIDE 不足。", "该课程仍在进行。", "请等待完工。", "这座特别的房子保持原样。"]],
  ja: [["時代", "家", "道具", "働き手"], "レベルを上げるか、次の時代へ。取り壊しなしで、家はそのまま引き継がれます。", "道具が良くなるほど収穫も製品も増えます。土地ごとに一式あります。", "技を教えましょう。学ぶ間も仕事は続きます。",
    ["農夫", "海の班", "鉱夫", "工場の班"], ["初心者", "見習い", "熟練", "専門家", "名人", "大名人"], "生産", "強化 · {t} TIDE", "教える · {t} TIDE · {h}時間", "{d} 完了", "最高レベル", "{e}を待っています", "ここにはまだ区画がありません",
    "見た目", "レベルはそのまま", "{e}へ · {t} TIDE", ["家が新しい時代に入りました！", "新しい道具が届きました！", "講習が始まりました！"],
    ["価格が変わりました。もう一度ご確認ください。", "使えるTIDEが足りません。", "この講習はまだ続いています。", "完成までお待ちください。", "この特別な家は見た目が変わりません。"]],
  ko: [["시대", "집", "도구", "일꾼"], "레벨을 올리거나 다음 시대로 나아가세요. 철거 없이 집의 모든 것이 유지됩니다.", "도구가 좋을수록 수확과 상품이 늘어납니다. 땅마다 따로 갖춥니다.", "기술을 가르치세요. 배우는 동안에도 일합니다.",
    ["농부", "바다 팀", "광부", "공장 팀"], ["초보", "견습생", "숙련공", "전문가", "장인", "대장인"], "생산", "강화 · {t} TIDE", "가르치기 · {t} TIDE · {h}시간", "{d} 완료", "최고 단계", "{e} 대기 중", "아직 이곳에 땅이 없습니다",
    "모습", "레벨 유지", "{e}(으)로 · {t} TIDE", ["집이 새 시대에 들어섰습니다!", "새 도구가 도착했습니다!", "교육이 시작되었습니다!"],
    ["가격이 바뀌었습니다. 다시 확인하세요.", "사용 가능한 TIDE가 부족합니다.", "이 교육은 아직 진행 중입니다.", "완공될 때까지 기다리세요.", "이 특별한 집은 모습을 유지합니다."]],
  tr: [["Çağlar", "Evler", "Aletler", "İşçiler"], "Seviye atlat ya da sonraki çağa geç. Yıkım yok, evin her şeyini korur.", "Daha iyi alet, daha çok hasat ve ürün. Her toprağın kendi takımı var.", "Bir meslek öğret. Öğrenirken de çalışırlar.",
    ["Çiftçiler", "Deniz ekibi", "Madenciler", "Fabrika ekibi"], ["Acemi", "Çırak", "Kalfa", "Uzman", "Usta", "Büyük usta"], "üretim", "Geliştir · {t} TIDE", "Öğret · {t} TIDE · {h} sa", "Hazır: {d}", "En üst seviye", "Bekliyor: {e}", "Burada henüz arsan yok",
    "Görünüm", "Seviye korunur", "Geç: {e} · {t} TIDE", ["Evin yeni bir çağa girdi!", "Yeni aletler geldi!", "Kurs başladı!"],
    ["Fiyat değişti. Yeniden bak.", "Yeterli boş TIDE yok.", "Bu kurs hâlâ sürüyor.", "Bitmesini bekle.", "Bu özel ev görünümünü korur."]],
  th: [["ยุค", "บ้าน", "เครื่องมือ", "คนงาน"], "เพิ่มระดับหรือก้าวสู่ยุคถัดไป ไม่ต้องรื้อ บ้านยังคงทุกอย่างไว้", "เครื่องมือดีขึ้น ผลผลิตและสินค้ามากขึ้น แต่ละดินแดนมีชุดของตัวเอง", "สอนอาชีพ คนงานยังทำงานระหว่างเรียน",
    ["ชาวไร่", "ทีมทะเล", "คนงานเหมือง", "ทีมโรงงาน"], ["มือใหม่", "ฝึกหัด", "ชำนาญ", "ผู้เชี่ยวชาญ", "ปรมาจารย์", "ยอดปรมาจารย์"], "ผลผลิต", "อัปเกรด · {t} TIDE", "สอน · {t} TIDE · {h} ชม.", "เสร็จ {d}", "ระดับสูงสุด", "รอ: {e}", "คุณยังไม่มีที่ดินที่นี่",
    "รูปแบบ", "ระดับคงเดิม", "ไปยัง: {e} · {t} TIDE", ["บ้านของคุณเข้าสู่ยุคใหม่แล้ว!", "เครื่องมือใหม่มาแล้ว!", "เริ่มเรียนแล้ว!"],
    ["ราคาเปลี่ยนแล้ว ลองดูอีกครั้ง", "TIDE ที่ใช้ได้ไม่พอ", "หลักสูตรนี้ยังดำเนินอยู่", "รอจนกว่าจะเสร็จ", "บ้านพิเศษหลังนี้คงรูปแบบเดิม"]],
  ar: [["العصور", "المنازل", "الأدوات", "العمال"], "ارفع المستوى أو انتقل إلى العصر التالي. دون هدم، ويحتفظ منزلك بكل شيء.", "أدوات أفضل تعني محصولًا وسلعًا أكثر. لكل أرض مجموعتها.", "علّم مهنة. يستمر العمل أثناء التعلم.",
    ["المزارعون", "فرق البحر", "عمال المناجم", "فرق المصانع"], ["مبتدئ", "متدرب", "ماهر", "خبير", "أستاذ", "أستاذ كبير"], "الإنتاج", "ترقية · {t} TIDE", "تعليم · {t} TIDE · {h} س", "جاهز {d}", "أعلى مستوى", "بانتظار: {e}", "ليس لديك قطعة أرض هنا بعد",
    "الشكل", "يبقى المستوى", "الانتقال إلى: {e} · {t} TIDE", ["دخل منزلك عصرًا جديدًا!", "وصلت الأدوات الجديدة!", "بدأت الدورة!"],
    ["تغيّر السعر. انظر مرة أخرى.", "لا يكفي TIDE المتاح.", "هذه الدورة ما زالت جارية.", "انتظر حتى يكتمل البناء.", "يحتفظ هذا المنزل الخاص بشكله."]],
};
const TRADES: Trade[] = ["field", "sea", "mine", "plant"];
const put = (s: string, v: Record<string, string>) => s.replace(/\{(\w)\}/g, (_, k: string) => v[k] ?? "");

export function progressStrings(lang: Language) {
  const [tabs, homes, tools, workers, trades, grades, all, pay, study, ready, max, needEra, noLand, look, stays, newEra, done, err] = R[lang] ?? R.en;
  return {
    tabs, homes, tools, workers, grades, max, noLand, look, stays,
    trade: (t: Trade) => trades[TRADES.indexOf(t)],
    boost: (p: number) => `\u2066+${n(p)}%\u2069 ${all}`,
    pay: (t: number) => put(pay, { t: n(t) }),
    study: (t: number, h: number) => put(study, { t: n(t), h: n(h) }),
    ready: (d: string) => put(ready, { d }),
    needEra: (e: string) => put(needEra, { e }),
    newEra: (e: string, t: number) => put(newEra, { e, t: n(t) }),
    done: { home: done[0], tools: done[1], training: done[2] },
    /** Errors with their own words; the rest use the general ones of City Technology. */
    error: (e: ProgressError): string | undefined => ({ price_changed: err[0], insufficient: err[1], busy: err[2], building: err[3], special: err[4], max, no_land: noLand } as Partial<Record<ProgressError, string>>)[e],
  };
}
export const PROGRESS_LANGS = Object.keys(R);
