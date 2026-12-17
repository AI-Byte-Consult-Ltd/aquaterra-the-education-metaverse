/*
 * Market News: world events that move the Reserve prices. Same backend as farms: n8n "[73 PUBLIC] AquaTerra Farm"
 * hands the action news to aquaterra_news() (server/events/events.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export interface MarketEvent { id: number; kind: string; pct: number; starts: number; ends: number;
  goods?: { good: string; base: number; price: number }[] }
export interface News { now: number; nextDay: number; active: MarketEvent[]; past: MarketEvent[] }

export async function fetchNews(): Promise<News | null> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ action: "news" }) });
    const data = (await res.json().catch(() => null)) as (News & { ok?: boolean }) | null;
    return data && data.ok ? data : null;
  } catch {
    return null;
  }
}
