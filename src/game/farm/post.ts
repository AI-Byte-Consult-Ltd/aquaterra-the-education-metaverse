import { FARM_ENDPOINT } from "./api";

/** One plain question to the farm webhook. null: no connection or the server refused. */
export async function askFarm<T>(body: Record<string, unknown>): Promise<T | null> {
  try {
    // text/plain keeps this a "simple" request: no CORS preflight.
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (T & { ok?: boolean }) | null;
    return data?.ok ? data : null;
  } catch {
    return null;
  }
}
