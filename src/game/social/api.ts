/*
 * Guestbooks, likes and the city chat. Same backend as farms: n8n "[73 PUBLIC] AquaTerra Farm" hands the actions
 * to aquaterra_social() (server/social/social.sql). Resident text is shown as plain text only.
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const SOCIAL_ERRORS = ["session", "not_found", "own", "limit", "link", "empty", "slow", "signed", "treasury_empty", "action"] as const;
export type SocialError = (typeof SOCIAL_ERRORS)[number] | "network";
const KNOWN = new Set<string>(SOCIAL_ERRORS);

export interface SocialPlot { id: number; address: string; district: string; tiles: number; owner: string; mine: boolean; likes: number; liked: boolean;
  visits: number; signedToday: boolean }
export interface ChatMsg { id: number; name: string; color?: string | null; msg: string; at: number; mine: boolean; reported: boolean }
export interface Social {
  rules: { signTide: number; signsPerDay: number; noteMax: number; msgMax: number; chatGap: number };
  room: string;
  roomName: string | null;
  messages: ChatMsg[];
  popular: SocialPlot[];
  visit: SocialPlot[];
  now: number;
  me: null | { name: string; here: { id: number; name: string } | null; signsToday: number;
    guestbook: { id: number; plot: string; visitor: string; color?: string | null; note: string | null; at: number }[]; visitors: number; likes: number; myPlots: SocialPlot[] };
  signed?: number; liked?: number; unliked?: number; sent?: number; reported?: number; deleted?: number;
}
export type SocialResult = { ok: true; data: Social; error?: undefined } | { ok: false; data?: undefined; error: SocialError };

async function call(body: Record<string, unknown>): Promise<SocialResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Social };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as SocialError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

const room = (district?: number | null) => (district ? { id: district } : {});
export const fetchSocial = (session?: string | null, district?: number | null) => call({ action: "social", ...(session ? { session } : {}), ...room(district) });
export const signGuestbook = (session: string, plotId: number, text: string) => call({ action: "sign", session, plotId, text });
export const likePlot = (session: string, plotId: number) => call({ action: "like", session, plotId });
export const sendChat = (session: string, text: string, district?: number | null) => call({ action: "chat", session, text, ...room(district) });
export const reportChat = (session: string, id: number) => call({ action: "chatreport", session, id });
export const deleteChat = (session: string, id: number) => call({ action: "chatdelete", session, id });
