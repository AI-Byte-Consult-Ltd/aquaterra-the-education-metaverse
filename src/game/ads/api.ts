/*
 * Videos for a reward: a video makes one field ripen sooner or one building get ready sooner, never Tide or goods.
 * Backend: n8n "[86 PUBLIC] AquaTerra Ads" (server/ads/ads.sql). The reward comes only after Google confirmed the
 * video to the server, so the app asks for the state of its ticket.
 */
export const ADS_ENDPOINT = (import.meta.env.VITE_ADS_ENDPOINT as string | undefined) || "https://n8n.aibyteconsult.com/webhook/aquaterra-ads";

export type AdKind = "field" | "build";
export interface AdTarget { kind: AdKind; plotId: number; minutes: number }
export interface Ads {
  enabled: boolean;
  unit: string | null;
  /** Videos left today and in a whole day. */
  left: number;
  daily: number;
  /** Speed-ups earned but not used yet. */
  saved: number;
  targets: AdTarget[];
}
export type AdsError = "session" | "limit" | "closed" | "not_found" | "network";
type Fail = { ok: false; error: AdsError };
const KNOWN = new Set<string>(["session", "limit", "closed", "not_found"]);

async function call<T>(body: Record<string, unknown>): Promise<({ ok: true } & T) | Fail> {
  try {
    const res = await fetch(ADS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (data?.ok) return data;
    return { ok: false, error: KNOWN.has(data?.error) ? data.error : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export interface TicketState { state: "open" | "done" | "saved"; minutes: number; ads: Ads }
export const fetchAds = (session: string) => call<{ ads: Ads }>({ action: "ads", session });
export const offerVideo = (session: string, kind: AdKind, plotId: number) => call<{ ticket: string; unit: string }>({ action: "ads_offer", session, kind, plotId });
export const ticketState = (session: string, ticket: string) => call<TicketState>({ action: "ads_status", session, ticket });
export const spendSaved = (session: string, kind: AdKind, plotId: number) => call<TicketState>({ action: "ads_use", session, kind, plotId });

/** "6 h", "1 h 30 min" in the language of the resident. */
export const shortTime = (minutes: number, language: string) => {
  const part = (v: number, unit: "hour" | "minute") => new Intl.NumberFormat(language, { style: "unit", unit, unitDisplay: "short" }).format(v);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h > 0 ? part(h, "hour") : "", m > 0 || h === 0 ? part(m, "minute") : ""].filter(Boolean).join(" ");
};
