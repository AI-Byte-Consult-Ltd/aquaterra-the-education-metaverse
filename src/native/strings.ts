import type { Language } from "@/i18n/translations";

const en = {
  offline: "Offline",
  savedAt: (t: string) => `showing the world as of ${t}`,
  noSaved: "showing what is on this device",
  actions: "Actions work again when you are back online.",
  harvestTitle: "Harvest is ready",
  harvestBody: (crop: string, where: string) => `${crop} on ${where} can be harvested.`,
  builtTitle: "Construction finished",
  builtBody: (where: string) => `Your building on ${where} is ready.`,
};
export type NativeStrings = typeof en;

const bg: NativeStrings = {
  offline: "Без връзка",
  savedAt: (t) => `светът към ${t}`,
  noSaved: "показва се записаното на устройството",
  actions: "Действията отново работят, щом има връзка.",
  harvestTitle: "Реколтата е готова",
  harvestBody: (crop, where) => `${crop} на ${where} може да се прибере.`,
  builtTitle: "Строежът е завършен",
  builtBody: (where) => `Сградата ви на ${where} е готова.`,
};
const de: NativeStrings = {
  offline: "Offline",
  savedAt: (t) => `Welt mit Stand ${t}`,
  noSaved: "zeigt, was auf diesem Gerät gespeichert ist",
  actions: "Aktionen gehen wieder, sobald du online bist.",
  harvestTitle: "Ernte ist bereit",
  harvestBody: (crop, where) => `${crop} auf ${where} kann geerntet werden.`,
  builtTitle: "Bau abgeschlossen",
  builtBody: (where) => `Dein Gebäude auf ${where} ist fertig.`,
};
const fr: NativeStrings = {
  offline: "Hors ligne",
  savedAt: (t) => `le monde tel qu'à ${t}`,
  noSaved: "affiche ce qui est sur cet appareil",
  actions: "Les actions reviennent dès que vous êtes en ligne.",
  harvestTitle: "La récolte est prête",
  harvestBody: (crop, where) => `${crop} sur ${where} peut être récolté.`,
  builtTitle: "Construction terminée",
  builtBody: (where) => `Votre bâtiment sur ${where} est prêt.`,
};
const it: NativeStrings = {
  offline: "Offline",
  savedAt: (t) => `il mondo alle ${t}`,
  noSaved: "mostra ciò che è su questo dispositivo",
  actions: "Le azioni tornano appena sei online.",
  harvestTitle: "Il raccolto è pronto",
  harvestBody: (crop, where) => `${crop} su ${where} si può raccogliere.`,
  builtTitle: "Costruzione finita",
  builtBody: (where) => `Il tuo edificio su ${where} è pronto.`,
};
const id: NativeStrings = {
  offline: "Offline",
  savedAt: (t) => `dunia per ${t}`,
  noSaved: "menampilkan data di perangkat ini",
  actions: "Aksi kembali berfungsi saat Anda online.",
  harvestTitle: "Panen siap",
  harvestBody: (crop, where) => `${crop} di ${where} siap dipanen.`,
  builtTitle: "Pembangunan selesai",
  builtBody: (where) => `Bangunan Anda di ${where} sudah siap.`,
};
const ar: NativeStrings = {
  offline: "غير متصل",
  savedAt: (t) => `العالم كما كان في ${t}`,
  noSaved: "يعرض ما هو محفوظ على هذا الجهاز",
  actions: "تعود الإجراءات للعمل عند عودة الاتصال.",
  harvestTitle: "المحصول جاهز",
  harvestBody: (crop, where) => `يمكن حصاد ${crop} في ${where}.`,
  builtTitle: "اكتمل البناء",
  builtBody: (where) => `مبناك في ${where} جاهز.`,
};

const es: NativeStrings = {
  offline: "Sin conexión",
  savedAt: (t) => `mostrando el mundo como estaba ${t}`,
  noSaved: "mostrando lo que hay en este dispositivo",
  actions: "Las acciones volverán a funcionar cuando tengas conexión.",
  harvestTitle: "La cosecha está lista",
  harvestBody: (crop, where) => `${crop} en ${where}: ya se puede cosechar.`,
  builtTitle: "Construcción terminada",
  builtBody: (where) => `Tu edificio en ${where} está listo.`,
};

const pt: NativeStrings = {
  offline: "Offline",
  savedAt: (t) => `mostrando o mundo como estava ${t}`,
  noSaved: "mostrando o que está neste dispositivo",
  actions: "As ações voltam a funcionar quando você estiver online.",
  harvestTitle: "A colheita está pronta",
  harvestBody: (crop, where) => `${crop} em ${where}: já pode ser colhido.`,
  builtTitle: "Construção concluída",
  builtBody: (where) => `Seu prédio em ${where} está pronto.`,
};

const ja: NativeStrings = {
  offline: "オフライン",
  savedAt: (t) => `${t}時点の世界を表示しています`,
  noSaved: "この端末に保存された内容を表示しています",
  actions: "オンラインに戻ると操作できるようになります。",
  harvestTitle: "収穫できます",
  harvestBody: (crop, where) => `${where}の${crop}を収穫できます。`,
  builtTitle: "建設が完了しました",
  builtBody: (where) => `${where}の建物が完成しました。`,
};

const ko: NativeStrings = {
  offline: "오프라인",
  savedAt: (t) => `${t} 기준의 세계를 보여 줍니다`,
  noSaved: "이 기기에 있는 내용을 보여 줍니다",
  actions: "다시 연결되면 동작을 할 수 있습니다.",
  harvestTitle: "수확할 수 있습니다",
  harvestBody: (crop, where) => `${where}의 ${crop}: 수확할 수 있습니다.`,
  builtTitle: "건설이 끝났습니다",
  builtBody: (where) => `${where}의 건물이 완성되었습니다.`,
};

const th: NativeStrings = {
  offline: "ออฟไลน์",
  savedAt: (t: string) => `แสดงโลก ณ เวลา ${t}`,
  noSaved: "แสดงข้อมูลที่อยู่ในอุปกรณ์นี้",
  actions: "การกระทำต่าง ๆ จะใช้ได้อีกครั้งเมื่อคุณออนไลน์",
  harvestTitle: "ผลผลิตพร้อมแล้ว",
  harvestBody: (crop: string, where: string) => `${crop} ที่ ${where} เก็บเกี่ยวได้แล้ว`,
  builtTitle: "ก่อสร้างเสร็จแล้ว",
  builtBody: (where: string) => `อาคารของคุณที่ ${where} พร้อมแล้ว`,
};

const tr: NativeStrings = {
  offline: "Çevrimdışı",
  savedAt: (t: string) => `dünyanın şu andaki hâli: ${t}`,
  noSaved: "bu cihazdaki kayıt gösteriliyor",
  actions: "İnternet gelince işlemler yeniden çalışır.",
  harvestTitle: "Hasat hazır",
  harvestBody: (crop: string, where: string) => `${crop} hasat edilebilir. Yer: ${where}.`,
  builtTitle: "İnşaat tamamlandı",
  builtBody: (where: string) => `Binan hazır. Yer: ${where}.`,
};

const registry: Partial<Record<Language, NativeStrings>> = { en, bg, de, fr, it, id, ar, es, pt, ja, ko, th, tr };
export const nativeStrings = (lang: Language | string | null | undefined): NativeStrings => registry[lang as Language] ?? en;
