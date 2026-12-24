/*
 * Farms and the Harvest Market. Backend: n8n workflow "[73 PUBLIC] AquaTerra Farm"
 * (POST /webhook/aquaterra-farm) hands each request to the Postgres function
 * aquaterra_farm() (server/farm/farm.sql). All rules live on the server.
 */
export const FARM_ENDPOINT = (import.meta.env.VITE_FARM_ENDPOINT as string | undefined) || "https://n8n.aibyteconsult.com/webhook/aquaterra-farm";

export const FARM_ERRORS = [
  "session", "not_found", "not_owner", "crop", "land", "building", "planted", "not_ripe", "insufficient",
  "nothing", "units", "too_little", "cap", "side", "price", "too_many", "place", "works", "action", "no_free", "expired", "rare_limit",
] as const;
export type FarmError = (typeof FARM_ERRORS)[number] | "network";
const KNOWN = new Set<string>(FARM_ERRORS);

export type Result<T> = { ok: true; data: T; error?: undefined } | { ok: false; data?: undefined; error: FarmError };

export type CropGroup = "flowers" | "fruit" | "vegetables" | "grain" | "plantation" | "sea" | "raw" | "material" | "orbit" | "crafted";
export interface Crop {
  key: string;
  group: CropGroup;
  /** grows on water plots (sea farm) instead of land */
  water: boolean;
  /** farm: can be planted; industry: made by companies; orbit: shipped down from Orbit; season: a holiday crop out of its season */
  source?: "farm" | "industry" | "orbit" | "season";
  /** dear seeds, a harvest worth more, only a few fields at a time */
  rare?: boolean;
  hours: number;
  seedPerTile: number;
  yieldPerTile: number;
  price: number;
  bid: number | null;
  ask: number | null;
  last: number | null;
  volume: number;
}
export interface FarmLaws {
  marketTaxPct: number;
  reserveCap: number;
  wiltHours: number;
  maxOrders: number;
  incomeTaxPct: number;
}
export interface Market {
  crops: Crop[];
  laws: FarmLaws;
  fields: number;
  farmers: number;
}
export interface Field {
  crop: string;
  units: number;
  /** extra harvest (already in units) from my fields next door, percent */
  bonusPct?: number;
  /** fed with seaweed: extra harvest, percent (already in units); feed: what it takes and gives, null when it cannot be fed */
  fedPct?: number;
  feed?: { kelp: number; extra: number } | null;
  plantedAt: string;
  readyAt: string;
  wiltsAt: string;
}
export interface FarmPlot {
  plotId: number;
  address: string;
  district: string;
  tiles: number;
  water: boolean;
  block: "land" | "building" | "works" | null;
  field: Field | null;
}
export interface Order {
  id: number;
  side: "buy" | "sell";
  crop: string;
  price: number;
  qty: number;
  left: number;
  at: string;
}
/** An order of NICS customers for one farmer: the Reserve pays more than its price. */
export interface HarvestOrder {
  id: number;
  crop: string;
  qty: number;
  reward: number;
  expiresAt: string;
  have: number;
}
/** server/farm/growth.sql: missing while the server is older than the page. */
export interface Growth {
  groupPct: number;
  groupMaxPct: number;
  rareMax: number;
  rareNow: number;
  staff: { people: number; jobs: number; output: number } | null;
  orders: HarvestOrder[];
  /** free land that borders my farmland */
  nextDoor: { plotId: number; address: string; tiles: number; touches: number }[];
}
export interface MyFarm extends Market {
  growth?: Growth;
  plantedAll?: number;
  skipped?: number;
  orderPaid?: number;
  good?: string;
  plots: FarmPlot[];
  barn: { crop: string; units: number; price: number; value: number }[];
  orders: Order[];
  log: { kind: "plant" | "harvest" | "clear" | "reserve" | "buy" | "sell" | "barter" | "produce" | "setup" | "dismantle" | "ship" | "build" | "salvage" | "city" | "project" | (string & {}); crop: string; units: number; tide: number; at: string }[];
  reserveToday: number;
  /** Cents of a TIDE from small Reserve sales, not paid yet (two decimals). */
  reserveCarry: number;
  balance: number;
  free: number;
  seed?: number;
  harvested?: number;
  destroyed?: number;
  fed?: number;
  kelpUsed?: number;
  extra?: number;
  units?: number;
  sold?: number;
  carry?: number;
  tide?: number;
  fills?: number;
  status?: "open" | "done" | "cancelled";
  book?: Book;
}
/** price levels [price, units]; trades [price, units, at] */
export interface Book {
  crop: string;
  asks: [number, number][];
  bids: [number, number][];
  trades: [number, number, string][];
}

async function call<T>(body: Record<string, unknown>): Promise<Result<T>> {
  try {
    const res = await fetch(FARM_ENDPOINT, {
      method: "POST",
      // text/plain keeps this a "simple" request: no CORS preflight.
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as T };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as FarmError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchMarket = () => call<Market>({ action: "market" });
/** Public: what grows where, for the world map. Each row is [plotId, crop, planted, ripe] in unix seconds. */
export const fetchFields = () => call<{ fields: [number, string, number, number][]; wiltHours: number; now: number }>({ action: "fields" });
export const fetchBook = (crop: string) => call<{ book: Book }>({ action: "book", crop });
export const fetchMyFarm = (session: string) => call<MyFarm>({ action: "me", session });
export const plant = (session: string, plotId: number, crop: string) => call<MyFarm>({ action: "plant", session, plotId, crop });
/** One crop on every free plot it fits, as far as the free Tide goes. */
export const plantAll = (session: string, crop: string) => call<MyFarm>({ action: "plantall", session, crop });
export const deliverOrder = (session: string, orderId: number) => call<MyFarm>({ action: "farmorder", session, orderId });
export const harvest = (session: string, plotId?: number) => call<MyFarm>({ action: "harvest", session, ...(plotId !== undefined ? { plotId } : {}) });
/** Feed one field, or every field that can be fed, with seaweed from the barn. */
export const feedFields = (session: string, plotId?: number) => call<MyFarm>({ action: "feed", session, ...(plotId === undefined ? {} : { plotId }) });
export const clearField = (session: string, plotId: number) => call<MyFarm>({ action: "clear", session, plotId });
export const sellToReserve = (session: string, crop: string, units?: number) => call<MyFarm>({ action: "reserve", session, crop, ...(units ? { units } : {}) });
export const placeOrder = (session: string, side: "buy" | "sell", crop: string, price: string, qty: number) =>
  call<MyFarm>({ action: "order", session, side, crop, price, qty });
export const cancelOrder = (session: string, orderId: number) => call<MyFarm>({ action: "cancel", session, orderId });

/** What the server will charge and give for a crop on a plot (same rounding as farm.sql). */
export const seedCost = (c: Crop, tiles: number) => Math.max(1, Math.ceil(c.seedPerTile * tiles - 1e-9));
export const cropYield = (c: Crop, tiles: number) => Math.max(1, Math.floor(c.yieldPerTile * tiles + 1e-9));

/** What "plant all" will plant and cost: the server's rule (largest plots first, until the money or the rare limit ends). */
export function plantAllPlan(c: Crop, plots: FarmPlot[], free: number, rareLeft: number) {
  const fit = plots.filter((p) => !p.field && !p.block && !!p.water === !!c.water).sort((a, b) => b.tiles - a.tiles || a.plotId - b.plotId);
  let cost = 0;
  let fields = 0;
  for (const p of fit) {
    const seed = seedCost(c, p.tiles);
    if (cost + seed > free || (c.rare && fields >= rareLeft)) continue;
    cost += seed;
    fields++;
  }
  return { fields, cost, fit: fit.length };
}
