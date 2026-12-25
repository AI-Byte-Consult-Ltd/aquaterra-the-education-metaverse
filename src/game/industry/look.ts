import type { Language } from "@/i18n/translations";

/** The few words the picture page of industry needs; long explanations stay folded under "how". */
const en = {
  lead: "Dig it up, turn it into materials, build with it.",
  tabs: { works: "Companies", store: "Storehouse", guide: "Catalog" },
  how: "How it works",
  freePlot: "Free land",
  full: "Full: collect!",
  best: "Best in",
};
export type IndustryLook = typeof en;
const L: Record<Language, IndustryLook> = {
  en,
  fr: { lead: "Extrayez, transformez, construisez.", tabs: { works: "Entreprises", store: "Entrepôt", guide: "Catalogue" }, how: "Comment ça marche", freePlot: "Terrain libre", full: "Plein : récupérez !", best: "Idéal en" },
  it: { lead: "Estrai, trasforma, costruisci.", tabs: { works: "Aziende", store: "Magazzino", guide: "Catalogo" }, how: "Come funziona", freePlot: "Terreno libero", full: "Pieno: ritira!", best: "Ideale in" },
  de: { lead: "Abbauen, verarbeiten, bauen.", tabs: { works: "Betriebe", store: "Lager", guide: "Katalog" }, how: "So funktioniert es", freePlot: "Freies Land", full: "Voll: abholen!", best: "Am besten in" },
  id: { lead: "Gali, olah, lalu bangun.", tabs: { works: "Perusahaan", store: "Gudang", guide: "Katalog" }, how: "Cara kerjanya", freePlot: "Lahan kosong", full: "Penuh: ambil!", best: "Terbaik di" },
  vi: { lead: "Khai thác, chế biến, rồi xây dựng.", tabs: { works: "Công ty", store: "Kho", guide: "Danh mục" }, how: "Cách hoạt động", freePlot: "Đất trống", full: "Đầy: thu ngay!", best: "Tốt nhất ở" },
  zh: { lead: "開採、加工、建造。", tabs: { works: "公司", store: "倉庫", guide: "圖鑑" }, how: "運作方式", freePlot: "空地", full: "已滿：快收取！", best: "最適合" },
  ar: { lead: "استخرج، صنّع، ثم ابنِ.", tabs: { works: "الشركات", store: "المستودع", guide: "الدليل" }, how: "كيف يعمل", freePlot: "أرض خالية", full: "ممتلئ: اجمع!", best: "الأفضل في" },
  bg: { lead: "Добивай, преработвай, строй.", tabs: { works: "Фирми", store: "Склад", guide: "Каталог" }, how: "Как работи", freePlot: "Свободна земя", full: "Пълно: събери!", best: "Най-добре в" },
  ru: { lead: "Добывай, перерабатывай, строй.", tabs: { works: "Компании", store: "Склад", guide: "Каталог" }, how: "Как это работает", freePlot: "Свободная земля", full: "Полно: забирай!", best: "Лучше всего" },
  es: { lead: "Extrae, transforma, construye.", tabs: { works: "Empresas", store: "Almacén", guide: "Catálogo" }, how: "Cómo funciona", freePlot: "Terreno libre", full: "Lleno: ¡recoge!", best: "Mejor en" },
  pt: { lead: "Extraia, transforme, construa.", tabs: { works: "Empresas", store: "Armazém", guide: "Catálogo" }, how: "Como funciona", freePlot: "Terreno livre", full: "Cheio: colete!", best: "Melhor em" },
  ja: { lead: "掘って、加工して、建てよう。", tabs: { works: "会社", store: "倉庫", guide: "図鑑" }, how: "しくみ", freePlot: "空き地", full: "満杯：回収しよう！", best: "最適な土地" },
  ko: { lead: "캐고, 가공하고, 지으세요.", tabs: { works: "회사", store: "창고", guide: "도감" }, how: "이용 방법", freePlot: "빈 땅", full: "가득 참: 수거하세요!", best: "최적 지역" },
  tr: { lead: "Çıkar, işle, inşa et.", tabs: { works: "Şirketler", store: "Depo", guide: "Katalog" }, how: "Nasıl çalışır", freePlot: "Boş arazi", full: "Dolu: topla!", best: "En iyi yer" },
  th: { lead: "ขุด แปรรูป แล้วสร้าง", tabs: { works: "บริษัท", store: "คลังสินค้า", guide: "แคตตาล็อก" }, how: "วิธีการทำงาน", freePlot: "ที่ดินว่าง", full: "เต็มแล้ว เก็บเลย!", best: "ดีที่สุดใน" },
};
export const industryLook = (lang: Language): IndustryLook => L[lang] ?? en;
