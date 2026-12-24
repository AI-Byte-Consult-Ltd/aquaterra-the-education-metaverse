import type { Quest, QuestsError } from "./api";
import type { QuestsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const tr: QuestsStrings = {
  tide,
  title: "NICS AI Görevleri",
  short: "Görevler",
  backToWorld: "Dünyaya dön",
  intro:
    "Her gün UTC gece yarısı, şehrin aklı NICS AI AquaTerra'da olanlara bakar ve yeni görevler yazar: az gidilen yerler, az oynanan oyunlar, vatandaşları bekleyen kararlar. Ödüller NICS AI fonundan gelir.",
  signIn: "Görev almak ve ödül toplamak için giriş yap.",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `Ziyaret et: ${q.districtName}`, how: "Oraya araba, tren, feribot ya da uçakla git. Semtte bulunman da sayılır." };
      case "play":
        return { title: `Oyna: ${q.title}`, how: `NICS AI'dan geçici bir eğlence, yeri ${q.address}, ${q.districtName}. Arsaya git ve bir kez oyna (kazan ya da kaybet).` };
      case "civic":
        return { title: "Sözünü söyle", how: `Birlik'te ${n(q.open)} öneri bekliyor. Bugün bir dilekçe imzala ya da oy ver.` };
      case "ride":
        return { title: `Yolculuk et: ${q.mode}`, how: `Bugün en az bir yolculuk yap: ${q.mode}.` };
      case "ask":
        return { title: questionOf(q.topic), how: "Tek deneme. Yanıt Birlik sayfasında." };
    }
  },
  reward: (v: number) => (v > 0 ? `+${tide(v)}` : "Bugün ödül yok"),
  claim: "Topla",
  claimed: "Toplandı",
  done: "Tamam",
  todo: "Yapılacak",
  go: "Git",
  rightAnswer: "Doğru!",
  wrongAnswer: "Bu sefer olmadı. Yarın yine gel.",
  paid: (v: number, tax: number) => `Cüzdanına +${tide(v - tax)} (${tide(tax)} gelir vergisi Devlet Hazinesi'ne)`,
  fundEmpty: "Tamam! NICS AI'nın bugünkü fonu bitti, bu yüzden bu görev ödeme yapmaz. Yeni görevler ve ödüller yarın.",
  fund: "NICS AI fonu",
  fundNote: "Her gün NICS AI'nın devlet maaşlarındaki payıyla dolar. Görevlerin ve mini oyunların parasını öder.",
  potLeft: "Bugün kalan",
  people: "Bugün ödül alan vatandaşlar",
  resets: (iso: string) => `Yeni görevler: ${hoursTo(iso)}`,
  tax: (p: number) => `Ödüller gelirdir: %${p} gelir vergisi Devlet Hazinesi'ne gider.`,
  why: "NICS AI bunları neden seçti",
  journal: "NICS AI'nın günlüğü",
  journalLine: (pot: number, paid: number, people: number) => `Ayrılan ${tide(pot)}, ödenen ${tide(paid)}, ${n(people)} vatandaş`,
  errors: {
    session: "Lütfen tekrar giriş yap.",
    quest: "Bu görev bugünün listesinde yok.",
    not_ready: "Henüz tamamlanmadı.",
    claimed: "Zaten toplandı.",
    answered: "Bugün zaten yanıtladın.",
    choice: "Yanıtlardan birini seç.",
    action: "Bir şeyler ters gitti.",
    network: "Bağlantı sorunu. İnternetini kontrol edip tekrar dene.",
  } satisfies Record<QuestsError, string>,
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "AquaTerra'nın kaç vatandaşı var?",
    districts: "Birlik'te kaç semt var?",
    council: "First Light Konseyi'nde kaç koltuk dolu?",
    treasury: "Devlet Hazinesi'nde ne kadar TIDE var?",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} sa ${m} dk` : `${m} dk`;
}
