import type { Language } from "@/i18n/translations";
import type { CostKind } from "./data";

export interface CostStrings {
  /** The page title and the link in "Support the world". */
  title: string;
  intro: string;
  total: string;
  /** In place of a sum or a figure that is not known yet (never on the live site). */
  incomplete: string;
  pending: string;
  kinds: Record<CostKind, string>;
}

const registry: Record<Language, CostStrings> = {
  en: {
    title: "Our costs",
    intro: "What we spend on AquaTerra World each month, in euros.",
    total: "Total",
    incomplete: "Month not complete",
    pending: "amount to come",
    kinds: { server: "Server and hosting", ai: "AI tools", ads: "Advertising", stores: "App stores and domains", fees: "Payment fees", other: "Other" },
  },
  ru: {
    title: "Наши расходы",
    intro: "Сколько мы тратим на AquaTerra World каждый месяц, в евро.",
    total: "Итого",
    incomplete: "Месяц не заполнен",
    pending: "суммы пока нет",
    kinds: { server: "Сервер и хостинг", ai: "Инструменты ИИ", ads: "Реклама", stores: "Магазины приложений и домены", fees: "Комиссии за платежи", other: "Прочее" },
  },
  de: {
    title: "Unsere Kosten",
    intro: "Was wir jeden Monat für AquaTerra World ausgeben, in Euro.",
    total: "Summe",
    incomplete: "Monat unvollständig",
    pending: "Betrag folgt",
    kinds: { server: "Server und Hosting", ai: "KI-Werkzeuge", ads: "Werbung", stores: "App-Stores und Domains", fees: "Zahlungsgebühren", other: "Sonstiges" },
  },
  es: {
    title: "Nuestros gastos",
    intro: "Lo que gastamos cada mes en AquaTerra World, en euros.",
    total: "Total del mes",
    incomplete: "Mes incompleto",
    pending: "importe pendiente",
    kinds: { server: "Servidor y alojamiento", ai: "Herramientas de IA", ads: "Publicidad", stores: "Tiendas de apps y dominios", fees: "Comisiones de pago", other: "Otros" },
  },
  pt: {
    title: "Nossos custos",
    intro: "O que gastamos com o AquaTerra World a cada mês, em euros.",
    total: "Total do mês",
    incomplete: "Mês incompleto",
    pending: "valor a definir",
    kinds: { server: "Servidor e hospedagem", ai: "Ferramentas de IA", ads: "Publicidade", stores: "Lojas de apps e domínios", fees: "Taxas de pagamento", other: "Outros" },
  },
  fr: {
    title: "Nos dépenses",
    intro: "Ce que nous dépensons chaque mois pour AquaTerra World, en euros.",
    total: "Total du mois",
    incomplete: "Mois incomplet",
    pending: "montant à venir",
    kinds: { server: "Serveur et hébergement", ai: "Outils d'IA", ads: "Publicité", stores: "Boutiques d'applis et domaines", fees: "Frais de paiement", other: "Autres" },
  },
  it: {
    title: "Le nostre spese",
    intro: "Quanto spendiamo ogni mese per AquaTerra World, in euro.",
    total: "Totale",
    incomplete: "Mese incompleto",
    pending: "importo in arrivo",
    kinds: { server: "Server e hosting", ai: "Strumenti di IA", ads: "Pubblicità", stores: "Store di app e domini", fees: "Commissioni di pagamento", other: "Altro" },
  },
  bg: {
    title: "Нашите разходи",
    intro: "Колко харчим за AquaTerra World всеки месец, в евро.",
    total: "Общо",
    incomplete: "Месецът не е попълнен",
    pending: "сумата предстои",
    kinds: { server: "Сървър и хостинг", ai: "ИИ инструменти", ads: "Реклама", stores: "Магазини за приложения и домейни", fees: "Такси за плащания", other: "Други" },
  },
  tr: {
    title: "Giderlerimiz",
    intro: "AquaTerra World için her ay harcadığımız tutar, avro olarak.",
    total: "Toplam",
    incomplete: "Ay tamamlanmadı",
    pending: "tutar eklenecek",
    kinds: { server: "Sunucu ve barındırma", ai: "Yapay zekâ araçları", ads: "Reklam", stores: "Uygulama mağazaları ve alan adları", fees: "Ödeme komisyonları", other: "Diğer" },
  },
  th: {
    title: "ค่าใช้จ่ายของเรา",
    intro: "ค่าใช้จ่ายของเราสำหรับ AquaTerra World ในแต่ละเดือน เป็นเงินยูโร",
    total: "รวม",
    incomplete: "ข้อมูลเดือนนี้ยังไม่ครบ",
    pending: "รอระบุจำนวน",
    kinds: { server: "เซิร์ฟเวอร์และโฮสติ้ง", ai: "เครื่องมือ AI", ads: "โฆษณา", stores: "ร้านค้าแอปและโดเมน", fees: "ค่าธรรมเนียมการชำระเงิน", other: "อื่น ๆ" },
  },
  ja: {
    title: "運営費",
    intro: "AquaTerra World に毎月かかる費用です(ユーロ)。",
    total: "合計",
    incomplete: "この月は未完了",
    pending: "金額は未入力",
    kinds: { server: "サーバーとホスティング", ai: "AI ツール", ads: "広告", stores: "アプリストアとドメイン", fees: "決済手数料", other: "その他" },
  },
  ko: {
    title: "우리의 비용",
    intro: "AquaTerra World에 매달 쓰는 비용입니다(유로).",
    total: "합계",
    incomplete: "아직 완성되지 않은 달",
    pending: "금액 미입력",
    kinds: { server: "서버와 호스팅", ai: "AI 도구", ads: "광고", stores: "앱 스토어와 도메인", fees: "결제 수수료", other: "기타" },
  },
  zh: {
    title: "我們的支出",
    intro: "我們每個月花在 AquaTerra World 上的費用,以歐元計。",
    total: "合計",
    incomplete: "本月尚未填完",
    pending: "金額待補",
    kinds: { server: "伺服器與主機", ai: "AI 工具", ads: "廣告", stores: "應用程式商店與網域", fees: "付款手續費", other: "其他" },
  },
  ar: {
    title: "نفقاتنا",
    intro: "ما ننفقه على AquaTerra World كل شهر، باليورو.",
    total: "المجموع",
    incomplete: "الشهر غير مكتمل",
    pending: "المبلغ لاحقًا",
    kinds: { server: "الخادم والاستضافة", ai: "أدوات الذكاء الاصطناعي", ads: "الإعلانات", stores: "متاجر التطبيقات والنطاقات", fees: "رسوم الدفع", other: "أخرى" },
  },
  id: {
    title: "Pengeluaran kami",
    intro: "Biaya yang kami keluarkan untuk AquaTerra World setiap bulan, dalam euro.",
    total: "Jumlah",
    incomplete: "Bulan belum lengkap",
    pending: "jumlah menyusul",
    kinds: { server: "Server dan hosting", ai: "Alat AI", ads: "Iklan", stores: "Toko aplikasi dan domain", fees: "Biaya pembayaran", other: "Lainnya" },
  },
  vi: {
    title: "Chi phí của chúng tôi",
    intro: "Số tiền chúng tôi chi cho AquaTerra World mỗi tháng, tính bằng euro.",
    total: "Tổng cộng",
    incomplete: "Tháng chưa đầy đủ",
    pending: "chờ số tiền",
    kinds: { server: "Máy chủ và lưu trữ", ai: "Công cụ AI", ads: "Quảng cáo", stores: "Cửa hàng ứng dụng và tên miền", fees: "Phí thanh toán", other: "Khác" },
  },
};
export const costStrings = (lang: Language): CostStrings => registry[lang] ?? registry.en;
