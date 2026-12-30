/** When the next harvest of a resident is ripe, for the news on the map. */
import type { Language } from "@/i18n/translations";

export type HarvestNews = { kind: "ripe" } | { kind: "soon"; minutes: number } | { kind: "today" | "tomorrow"; at: number };

/** ready: unix seconds on this device's clock. Nothing to tell when the nearest harvest is later than tomorrow. */
export function harvestNews(ready: number[], now = Date.now()): HarvestNews | null {
  if (!ready.length) return null;
  const at = Math.min(...ready) * 1000;
  if (at <= now) return { kind: "ripe" };
  const minutes = Math.ceil((at - now) / 60_000);
  if (minutes <= 60) return { kind: "soon", minutes };
  const day = new Date(now);
  const midnight = (n: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + n).getTime();
  if (at < midnight(1)) return { kind: "today", at };
  return at < midnight(2) ? { kind: "tomorrow", at } : null;
}

export interface HarvestWords {
  ripe: string;
  soon: (minutes: number) => string;
  today: (time: string) => string;
  tomorrow: (time: string) => string;
}
export const harvestWords: Partial<Record<Language, HarvestWords>> = {
  en: { ripe: "Your harvest is ripe", soon: (m) => `Harvest in ${m} min`, today: (t) => `Harvest today at ${t}`, tomorrow: (t) => `Harvest tomorrow at ${t}` },
  vi: { ripe: "Vụ mùa của bạn đã chín", soon: (m) => `Thu hoạch sau ${m} phút`, today: (t) => `Thu hoạch hôm nay lúc ${t}`, tomorrow: (t) => `Thu hoạch ngày mai lúc ${t}` },
  zh: { ripe: "你的收成成熟了", soon: (m) => `${m} 分鐘後收成`, today: (t) => `今天 ${t} 收成`, tomorrow: (t) => `明天 ${t} 收成` },
  id: { ripe: "Panenmu sudah matang", soon: (m) => `Panen dalam ${m} menit`, today: (t) => `Panen hari ini pukul ${t}`, tomorrow: (t) => `Panen besok pukul ${t}` },
  fr: { ripe: "Votre récolte est mûre", soon: (m) => `Récolte dans ${m} min`, today: (t) => `Récolte aujourd'hui à ${t}`, tomorrow: (t) => `Récolte demain à ${t}` },
  it: { ripe: "Il tuo raccolto è maturo", soon: (m) => `Raccolto tra ${m} min`, today: (t) => `Raccolto oggi alle ${t}`, tomorrow: (t) => `Raccolto domani alle ${t}` },
  de: { ripe: "Deine Ernte ist reif", soon: (m) => `Ernte in ${m} Min.`, today: (t) => `Ernte heute um ${t}`, tomorrow: (t) => `Ernte morgen um ${t}` },
  ar: { ripe: "محصولك نضج", soon: (m) => `الحصاد خلال ${m} دقيقة`, today: (t) => `الحصاد اليوم الساعة ${t}`, tomorrow: (t) => `الحصاد غدًا الساعة ${t}` },
  bg: { ripe: "Реколтата ви узря", soon: (m) => `Реколта след ${m} мин`, today: (t) => `Реколта днес в ${t}`, tomorrow: (t) => `Реколта утре в ${t}` },
  es: { ripe: "Tu cosecha está lista", soon: (m) => `Cosecha en ${m} min`, today: (t) => `Cosecha hoy, ${t}`, tomorrow: (t) => `Cosecha mañana, ${t}` },
  pt: { ripe: "Sua colheita está pronta", soon: (m) => `Colheita em ${m} min`, today: (t) => `Colheita hoje, ${t}`, tomorrow: (t) => `Colheita amanhã, ${t}` },
  ja: { ripe: "収穫できます", soon: (m) => `あと${m}分で収穫`, today: (t) => `今日${t}に収穫`, tomorrow: (t) => `明日${t}に収穫` },
  ko: { ripe: "수확할 때가 됐습니다", soon: (m) => `${m}분 뒤 수확`, today: (t) => `오늘 ${t} 수확`, tomorrow: (t) => `내일 ${t} 수확` },
  th: { ripe: "ผลผลิตของคุณสุกแล้ว", soon: (m) => `เก็บเกี่ยวได้ใน ${m} นาที`, today: (t) => `เก็บเกี่ยววันนี้ เวลา ${t}`, tomorrow: (t) => `เก็บเกี่ยวพรุ่งนี้ เวลา ${t}` },
  tr: { ripe: "Hasadın hazır", soon: (m) => `Hasat ${m} dk sonra`, today: (t) => `Hasat bugün ${t}`, tomorrow: (t) => `Hasat yarın ${t}` },
};
