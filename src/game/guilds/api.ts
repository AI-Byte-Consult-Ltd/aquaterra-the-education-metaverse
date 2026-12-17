/*
 * Guilds: shared treasury, dividends, joint factories and a guild ranking. Same backend as farms: n8n
 * "[73 PUBLIC] AquaTerra Farm" hands the actions to aquaterra_guilds() (server/guilds/guilds.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const GUILD_ERRORS = ["session", "member", "name", "taken", "insufficient", "not_found", "full", "no_guild", "leader", "units",
  "leader_only", "treasury", "limit", "max_level", "not_ready", "nothing", "treasury_empty", "action"] as const;
export type GuildError = (typeof GUILD_ERRORS)[number] | "network";
const KNOWN = new Set<string>(GUILD_ERRORS);

export interface GuildFactory { id: number; kind: string; product: string; level: number; perDay: number; pending: number; levelPrice: number | null }
export interface MyGuild {
  id: number; name: string; leader: string; isLeader: boolean; cash: number; worth: number;
  members: { name: string; stake: number; received: number; leader: boolean }[];
  factories: GuildFactory[];
  stock: { good: string; units: number; price: number }[];
  soldToday: number;
  log: { name: string; kind: string; good: string | null; units: number | null; tide: number | null; at: number }[];
}
export interface Guilds {
  rules: { foundPrice: number; maxMembers: number; maxFactories: number; maxLevel: number; levelPct: number; capHours: number; sellPerDay: number };
  kinds: { key: string; product: string; price: number; perDay: number }[];
  ranking: { id: number; name: string; leader: string; members: number; factories: number; worth: number }[];
  now: number;
  me: null | { free: number; guild: MyGuild | null };
  founded?: number; joined?: number; left?: number; closed?: number; deposited?: number; paid?: number; built?: number; level?: number;
  collected?: number; sold?: number; tide?: number;
}
export type GuildResult = { ok: true; data: Guilds; error?: undefined } | { ok: false; data?: undefined; error: GuildError };

async function call(body: Record<string, unknown>): Promise<GuildResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Guilds };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as GuildError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchGuilds = (session?: string | null) => call({ action: "guilds", ...(session ? { session } : {}) });
export const guildCreate = (session: string, name: string) => call({ action: "guildcreate", session, name });
export const guildJoin = (session: string, id: number) => call({ action: "guildjoin", session, id });
export const guildLeave = (session: string) => call({ action: "guildleave", session });
export const guildDeposit = (session: string, units: number) => call({ action: "guilddeposit", session, units });
export const guildPay = (session: string, units: number) => call({ action: "guildpay", session, units });
export const guildBuild = (session: string, item: string) => call({ action: "guildbuild", session, item });
export const guildLevel = (session: string, id: number) => call({ action: "guildlevel", session, id });
export const guildCollect = (session: string) => call({ action: "guildcollect", session });
export const guildSell = (session: string, crop: string, units: number) => call({ action: "guildsell", session, crop, units });
