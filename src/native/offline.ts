/*
 * Offline play in the native app. The whole game (code, map tiles, art) ships inside the app,
 * so it always opens, even with no network. Game data comes from the server (n8n webhooks):
 * every answer to a read (map, my farm, market, city...) is kept on the device, and when the
 * network is gone the same request gets the last kept answer, marked as saved. Actions that
 * change something (buy, build, harvest...) are never answered from the device: they fail as
 * "network" like on the website, and the banner says they work again once online.
 *
 * Only in the native app: the website keeps showing live data only.
 */
import { useSyncExternalStore } from "react";

/** Actions that only read. Anything else changes the world and must reach the server. */
const READS = new Set([
  "bonds", "book", "briefing", "career", "census", "city", "council", "crafts", "crews", "deals", "decor", "districts", "estates",
  "fields", "freight", "garage", "guilds", "hunt", "ideas", "info", "island_me", "islands", "journal", "land", "laws", "map", "market",
  "me", "naming", "news", "offers", "overview", "piers", "pier_me", "players", "plot", "profile", "progress", "projects", "proposals",
  "resident", "richlist", "sea", "search", "season", "sky", "social", "state", "stats", "status", "storage", "storm", "tech", "titles",
  "today", "tower", "wallet", "where",
]);
const KEEP_DAYS = 30;

type Saved = { at: number; text: string; status: number };

// ---- tiny IndexedDB key/value store (answers can be large: the map, the market) ----
let dbp: Promise<IDBDatabase | null> | null = null;
const db = () =>
  (dbp ??= new Promise((resolve) => {
    try {
      const req = indexedDB.open("aq-offline", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("r");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  }));
const idb = async <T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> => {
  const d = await db();
  if (!d) return undefined;
  return new Promise((resolve) => {
    try {
      const r = fn(d.transaction("r", mode).objectStore("r"));
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
};
const put = (k: string, v: Saved) => idb("readwrite", (s) => s.put(v, k));
const get = (k: string) => idb<Saved>("readonly", (s) => s.get(k));
const prune = async () => {
  const d = await db();
  if (!d) return;
  const old = Date.now() - KEEP_DAYS * 864e5;
  const cur = d.transaction("r", "readwrite").objectStore("r").openCursor();
  cur.onsuccess = () => {
    const c = cur.result;
    if (!c) return;
    if (((c.value as Saved)?.at ?? 0) < old) c.delete();
    c.continue();
  };
};

// ---- online state for the banner ----
export interface OfflineState {
  online: boolean;
  /** time of the oldest saved answer shown since the network went away */
  savedAt: number | null;
}
let state: OfflineState = { online: typeof navigator === "undefined" ? true : navigator.onLine, savedAt: null };
const subs = new Set<() => void>();
const set = (next: Partial<OfflineState>) => {
  const s = { ...state, ...next };
  if (s.online) s.savedAt = null;
  if (s.online === state.online && s.savedAt === state.savedAt) return;
  state = s;
  subs.forEach((f) => f());
};
export const useOffline = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => state,
    () => state,
  );

const keyOf = (input: RequestInfo | URL, init?: RequestInit): string | null => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!url.includes("/webhook/aquaterra-")) return null;
  if ((init?.method ?? "GET").toUpperCase() !== "POST" || typeof init?.body !== "string") return null;
  try {
    const b = JSON.parse(init.body) as { action?: unknown };
    return typeof b.action === "string" && READS.has(b.action) ? `${url}|${init.body}` : null;
  } catch {
    return null;
  }
};

let installed = false;

export async function installOffline() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  const original = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const key = keyOf(input, init);
    try {
      const res = await original(input, init);
      if (key) {
        set({ online: true });
        if (res.status < 500)
          res
            .clone()
            .text()
            .then((text) => put(key, { at: Date.now(), text, status: res.status }))
            .catch(() => undefined);
      }
      return res;
    } catch (e) {
      if (!key) throw e;
      set({ online: false });
      const saved = await get(key);
      if (!saved) throw e;
      set({ savedAt: state.savedAt === null ? saved.at : Math.min(state.savedAt, saved.at) });
      return new Response(saved.text, {
        status: saved.status,
        headers: { "Content-Type": "application/json", "X-AQ-Saved-At": String(saved.at) },
      });
    }
  };

  window.addEventListener("online", () => set({ online: true }));
  window.addEventListener("offline", () => set({ online: false }));
  try {
    const { Network } = await import("@capacitor/network");
    const s = await Network.getStatus();
    set({ online: s.connected });
    Network.addListener("networkStatusChange", (n) => set({ online: n.connected }));
  } catch {
    /* navigator.onLine is enough */
  }
  setTimeout(() => void prune(), 15000);
}
