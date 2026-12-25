import type { Language } from "@/i18n/translations";
import type { Quest } from "./api";

/** One short line per quest; the long explanations stay folded under "how". */
const en = {
  lead: "Four small adventures from NICS AI, new every day.",
  how: "How it works",
  answer: "Find the answer",
  todo: { visit: "Travel to this district", play: "Go there and play once", civic: "Sign a petition or vote", ride: "Take one trip", ask: "One try" } as Record<Quest["id"], string>,
};
export type QuestsLook = typeof en;
const L: Record<Language, QuestsLook> = {
  en,
  fr: { lead: "Quatre petites aventures de NICS AI, nouvelles chaque jour.", how: "Comment ça marche", answer: "Trouver la réponse", todo: { visit: "Allez dans ce quartier", play: "Allez-y et jouez une fois", civic: "Signez une pétition ou votez", ride: "Faites un trajet", ask: "Un seul essai" } },
  it: { lead: "Quattro piccole avventure di NICS AI, nuove ogni giorno.", how: "Come funziona", answer: "Trova la risposta", todo: { visit: "Vai in questo quartiere", play: "Vai lì e gioca una volta", civic: "Firma una petizione o vota", ride: "Fai un viaggio", ask: "Un solo tentativo" } },
  de: { lead: "Vier kleine Abenteuer von NICS AI, jeden Tag neu.", how: "So funktioniert es", answer: "Antwort finden", todo: { visit: "Reise in diesen Bezirk", play: "Hinreisen und einmal spielen", civic: "Petition unterschreiben oder abstimmen", ride: "Mach eine Fahrt", ask: "Ein Versuch" } },
  id: { lead: "Empat petualangan kecil dari NICS AI, baru setiap hari.", how: "Cara kerjanya", answer: "Cari jawabannya", todo: { visit: "Pergi ke distrik ini", play: "Pergi ke sana dan main sekali", civic: "Tanda tangani petisi atau beri suara", ride: "Lakukan satu perjalanan", ask: "Satu kesempatan" } },
  vi: { lead: "Bốn chuyến phiêu lưu nhỏ từ NICS AI, mới mỗi ngày.", how: "Cách hoạt động", answer: "Tìm câu trả lời", todo: { visit: "Đi tới quận này", play: "Tới đó và chơi một lần", civic: "Ký kiến nghị hoặc bỏ phiếu", ride: "Đi một chuyến", ask: "Một lần thử" } },
  zh: { lead: "NICS AI 每天帶來四個全新小冒險。", how: "運作方式", answer: "尋找答案", todo: { visit: "前往這個區", play: "到那裡玩一次", civic: "簽署請願或投票", ride: "搭乘一次", ask: "只有一次機會" } },
  ar: { lead: "أربع مغامرات صغيرة من NICS AI، جديدة كل يوم.", how: "كيف يعمل", answer: "ابحث عن الإجابة", todo: { visit: "سافر إلى هذا الحي", play: "اذهب والعب مرة واحدة", civic: "وقّع عريضة أو صوّت", ride: "قم برحلة واحدة", ask: "محاولة واحدة" } },
  bg: { lead: "Четири малки приключения от NICS AI, нови всеки ден.", how: "Как работи", answer: "Намери отговора", todo: { visit: "Отиди в този квартал", play: "Отиди и изиграй една игра", civic: "Подпиши петиция или гласувай", ride: "Направи едно пътуване", ask: "Един опит" } },
  ru: { lead: "Четыре маленьких приключения от NICS AI, новые каждый день.", how: "Как это работает", answer: "Найти ответ", todo: { visit: "Доберись до этого района", play: "Приезжай и сыграй один раз", civic: "Подпиши петицию или проголосуй", ride: "Соверши одну поездку", ask: "Одна попытка" } },
  es: { lead: "Cuatro pequeñas aventuras de NICS AI, nuevas cada día.", how: "Cómo funciona", answer: "Buscar la respuesta", todo: { visit: "Viaja a este distrito", play: "Ve y juega una vez", civic: "Firma una petición o vota", ride: "Haz un viaje", ask: "Un solo intento" } },
  pt: { lead: "Quatro pequenas aventuras da NICS AI, novas todos os dias.", how: "Como funciona", answer: "Encontrar a resposta", todo: { visit: "Viaje até este distrito", play: "Vá até lá e jogue uma vez", civic: "Assine uma petição ou vote", ride: "Faça uma viagem", ask: "Uma tentativa" } },
  ja: { lead: "NICS AIから毎日届く、4つの小さな冒険。", how: "しくみ", answer: "答えを探す", todo: { visit: "この地区へ行く", play: "現地で1回遊ぶ", civic: "請願に署名か投票", ride: "1回乗る", ask: "挑戦は1回" } },
  ko: { lead: "NICS AI가 매일 새로 준비하는 네 가지 작은 모험.", how: "이용 방법", answer: "답 찾기", todo: { visit: "이 구역으로 이동", play: "가서 한 번 플레이", civic: "청원 서명 또는 투표", ride: "한 번 이동", ask: "기회는 한 번" } },
  tr: { lead: "NICS AI'dan her gün yeni dört küçük macera.", how: "Nasıl çalışır", answer: "Cevabı bul", todo: { visit: "Bu bölgeye git", play: "Oraya git ve bir kez oyna", civic: "Dilekçe imzala veya oy ver", ride: "Bir yolculuk yap", ask: "Tek deneme" } },
  th: { lead: "สี่การผจญภัยเล็ก ๆ จาก NICS AI ใหม่ทุกวัน", how: "วิธีการทำงาน", answer: "ค้นหาคำตอบ", todo: { visit: "เดินทางไปยังเขตนี้", play: "ไปที่นั่นและเล่นหนึ่งครั้ง", civic: "ลงชื่อคำร้องหรือโหวต", ride: "เดินทางหนึ่งครั้ง", ask: "ตอบได้ครั้งเดียว" } },
};
export const questsLook = (lang: Language): QuestsLook => L[lang] ?? en;
