/*
 * Decor, Atelier and plot bundles: decor on one's plots earns a share of plot income, residents design their own
 * decor and earn a royalty on every copy, several plots are sold as one lot through First Light Realty. Same
 * backend as farms: n8n "[73 PUBLIC] AquaTerra Farm" hands the actions to aquaterra_decor() (server/decor/decor.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const DECOR_ERRORS = ["session", "not_found", "insufficient", "not_owner", "placed", "full", "nothing", "name", "color", "price",
  "too_many", "taken", "count", "listed", "self", "gone", "plot_limit", "pledged", "auction", "field", "treasury_empty", "action"] as const;
export type DecorError = (typeof DECOR_ERRORS)[number] | "network";
const KNOWN = new Set<string>(DECOR_ERRORS);

export const COLORS = ["coral", "amber", "lime", "teal", "sky", "violet", "rose", "pearl"] as const;
export const COLOR_HEX: Record<string, string> = {
  coral: "#fb7185", amber: "#fbbf24", lime: "#a3e635", teal: "#2dd4bf", sky: "#38bdf8", violet: "#a78bfa", rose: "#f472b6", pearl: "#e2e8f0",
};

export interface Item { key: string; price: number; bonusPct: number; tier: number }
export interface Design { id: number; name: string; base: string; color: string; price: number; basePrice: number; royalty: number;
  bonusPct: number; tier: number; sold: number; creator: string; mine: boolean; status: string; earned?: number }
export interface BundlePlot { id: number; address: string; district: string; tiles: number; price: number }
export interface Bundle { id: number; title: string; price: number; seller: string; mine: boolean; status: string; at: number;
  registry: number; tiles: number; duty: number; plots: BundlePlot[] }
export interface Owned { id: number; item: string; design: number | null; name: string | null; color: string | null; plotId: number | null; bonusPct: number; tier: number }
export interface MyPlot { id: number; address: string; district: string; tiles: number; price: number; pricePaid: number;
  block: string | null; listed: boolean; bundled: boolean; decor: number; bonus: number }
export interface Decor {
  items: Item[];
  rules: { slots: number; maxBonus: number; capDays: number; designFee: number; designMax: number; priceMult: number;
    bundleMin: number; bundleMax: number; bundleOpen: number; feePct: number; salesTaxPct: number; dutyPct: number };
  designs: Design[];
  bundles: Bundle[];
  gallery: { plotId: number; address: string; district: string; owner: string; bonus: number; pieces: { item: string; color: string | null; name: string | null }[] }[];
  now: number;
  me: null | { name: string; free: number; owned: Owned[]; plots: MyPlot[]; designs: Design[]; royalties: number; bundles: Bundle[]; pending: number;
    log: { kind: string; what: string | null; tide: number; at: number }[] };
  bought?: number; placed?: number; removed?: number; collected?: number; design?: number; bundle?: number; boughtBundle?: number; cancelled?: number; retired?: number;
}
export type DecorResult = { ok: true; data: Decor; error?: undefined } | { ok: false; data?: undefined; error: DecorError };

async function call(body: Record<string, unknown>): Promise<DecorResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Decor };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as DecorError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

const s = (session?: string | null) => (session ? { session } : {});
export const fetchDecor = (session?: string | null) => call({ action: "decor", ...s(session) });
export const buyDecor = (session: string, item: string) => call({ action: "decorbuy", session, item });
export const placeDecor = (session: string, id: number, plotId: number) => call({ action: "decorplace", session, id, plotId });
export const removeDecor = (session: string, id: number) => call({ action: "decorremove", session, id });
export const collectDecor = (session: string) => call({ action: "decorcollect", session });
export const addDesign = (session: string, item: string, name: string, color: string, price: number) =>
  call({ action: "designadd", session, item, name, color, price });
export const buyDesign = (session: string, id: number) => call({ action: "designbuy", session, id });
export const retireDesign = (session: string, id: number) => call({ action: "designretire", session, id });
export const addBundle = (session: string, plots: number[], price: number) => call({ action: "bundleadd", session, plots: plots.join(","), price });
export const cancelBundle = (session: string, id: number) => call({ action: "bundlecancel", session, id });
export const buyBundle = (session: string, id: number) => call({ action: "bundlebuy", session, id });
