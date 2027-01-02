/*
 * The card of a resident and private offers. Same backend as farms: aquaterra_farm() passes
 * resident | deals | dealmake | dealaccept | dealdecline | dealcancel to aquaterra_people() (server/residents/card.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";
import type { AssetKind } from "@/game/agency/api";
import type { AvatarStyle } from "@/game/residents/avatars";

export const PEOPLE_ERRORS = [
  "session", "not_found", "self", "price", "kind", "not_owner", "gone", "pledged", "auction", "field", "theirs_busy", "theirs_limit",
  "plot_limit", "road_limit", "too_many", "insufficient", "action",
] as const;
export type PeopleError = (typeof PEOPLE_ERRORS)[number] | "network";
const KNOWN = new Set<string>(PEOPLE_ERRORS);
export type Result<T> = { ok: true; data: T; error?: undefined } | { ok: false; data?: undefined; error: PeopleError };

export interface CardAsset {
  kind: AssetKind;
  ref: string;
  title: string;
  place: string | null;
  value?: number;
  busy: boolean;
  /** asking price, when it is on sale */
  price: number | null;
}
export interface ResidentInfo {
  name: string;
  handle: string;
  mine: boolean;
  style: AvatarStyle | null;
  hue: number | null;
  color: string | null;
  rank: number | null;
  companion: string | null;
  since: string | null;
  founder: boolean;
  /** Storms held out, for the title of a defender. */
  stormsDefended?: number;
  /** Gave to the bridge to Signal Isle. */
  mistLifter?: boolean;
  office: string | null;
  /** null: this resident does not show their presence */
  online: boolean | null;
  district: string | null;
  worth: number;
  tide: number;
  assets: CardAsset[];
}
export type DealStatus = "open" | "done" | "declined" | "withdrawn" | "expired" | "gone";
export interface DealThing { kind: AssetKind; ref: string; title: string; place: string | null }
/** give and want are seen from the resident who made the offer. */
export interface Deal {
  id: number;
  mine: boolean;
  status: DealStatus;
  at: string;
  expiresAt: string;
  with: { name: string; handle: string | null; style: AvatarStyle | null; hue: number | null };
  give: DealThing | null;
  giveTide: number;
  want: DealThing | null;
  wantTide: number;
  makerDuty: number;
  takerDuty: number;
  /** commission and sales tax, paid by the side that receives TIDE */
  cut: number;
}
export interface DealsView {
  free: number;
  laws: { days: number; feePct: number; salesTaxPct: number; dutyPct: number };
  deals: Deal[];
}
export interface NewDeal { handle: string; giveKind?: string; giveRef?: string; giveTide?: number; wantKind?: string; wantRef?: string; wantTide?: number }

async function call<T extends DealsView>(body: Record<string, unknown>): Promise<Result<T>> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok && Array.isArray(data.deals)) return { ok: true, data: data as unknown as T };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as PeopleError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchResident = (session: string, handle: string) => call<DealsView & { resident: ResidentInfo }>({ action: "resident", session, handle });
export const fetchDeals = (session: string) => call<DealsView>({ action: "deals", session });
export const makeDeal = (session: string, d: NewDeal) => call<DealsView & { made: number }>({ action: "dealmake", session, ...d });
export const answerDeal = (session: string, id: number, answer: "accept" | "decline" | "cancel") => call<DealsView>({ action: `deal${answer}`, session, id });

/** The owner sets the guest fee of a plot (server/travel/visits.sql). */
export async function setGuestFee(session: string, plotId: number, fee: number): Promise<{ ok: true } | { ok: false; error: PeopleError }> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ action: "guestfee", session, plotId, units: fee }) });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (data?.ok) return { ok: true };
    return { ok: false, error: KNOWN.has(String(data?.error)) ? (data!.error as PeopleError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

/** Deal duty of land bought for this price (server: aquaterra_deal_duty). */
export const dutyOf = (kind: string, price: number, laws: DealsView["laws"]) => (kind === "plot" && laws.dutyPct > 0 && price > 0 ? Math.max(1, Math.round((price * laws.dutyPct) / 100)) : 0);
/** What the side that receives TIDE keeps. */
export const netOf = (tide: number, laws: DealsView["laws"]) => tide - Math.round((tide * laws.feePct) / 100) - Math.round((tide * laws.salesTaxPct) / 100);
/** An offer as I see it: what comes to me, what I give, and what each part costs me. */
export function sideOf(d: Deal) {
  const [get, getTide, give, giveTide, duty] = d.mine
    ? [d.want, d.wantTide, d.give, d.giveTide, d.makerDuty]
    : [d.give, d.giveTide, d.want, d.wantTide, d.takerDuty];
  return { get, getTide, give, giveTide, duty, net: getTide > 0 ? getTide - d.cut : 0 };
}
/** Offers that wait for my answer. */
export const waiting = (v: DealsView | null) => (v?.deals ?? []).filter((d) => d.status === "open" && !d.mine).length;
/** "Nia @nia" of a plot card or a rich list: the handle, if there is one. */
export const handleIn = (name: string) => name.match(/@([A-Za-z0-9_.-]+)\s*$/)?.[1] ?? null;
