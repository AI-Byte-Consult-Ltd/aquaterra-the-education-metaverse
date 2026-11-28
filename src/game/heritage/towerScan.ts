/*
 * Finds which tower apartments (Radiant Residences NFTs on Cronos) the resident's linked wallets hold.
 * The two contracts are not enumerable, so this asks ownerOf for every token, ten per JSON-RPC batch
 * (the public Cronos RPC allows 10), and stops early once each wallet's balanceOf is accounted for.
 * It runs in the browser: the result only helps the resident pick tokens; every swap is still
 * checked on chain by the server.
 */
import type { TowerId } from "./api";

export const CRONOS_RPC = "https://evm.cronos.org";
export const TOWER_CONTRACTS: Record<TowerId, { contract: string; from: number; to: number }> = {
  "first-light": { contract: "0x3720cde69e4e997bbdeaec7b4e7b5f8c3c406869", from: 0, to: 1199 },
  "second-light": { contract: "0xb4b898ee60185facc247aadb8d061661590f167f", from: 0, to: 2001 },
};

export interface HeldApartment { tower: TowerId; tokenId: number; owner: string }
export interface ScanResult { at: number; wallets: string[]; items: HeldApartment[] }

const KEY = "aquaterra:tower-scan:v1";
const pad = (hex: string) => hex.replace(/^0x/, "").toLowerCase().padStart(64, "0");

type Rpc = { id: number; result?: string; error?: unknown };
async function batch(calls: { to: string; data: string }[], tries = 3): Promise<Rpc[]> {
  for (let k = 0; ; k++) {
    try {
      const res = await fetch(CRONOS_RPC, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(calls.map((c, i) => ({ jsonrpc: "2.0", id: i, method: "eth_call", params: [c, "latest"] }))),
      });
      const j = (await res.json()) as Rpc[];
      if (Array.isArray(j)) return j.sort((a, b) => a.id - b.id);
      throw new Error("bad answer");
    } catch (e) {
      if (k + 1 >= tries) throw e;
      await new Promise((r) => setTimeout(r, 800 * (k + 1)));
    }
  }
}

const word = (r: Rpc | undefined) => (r && typeof r.result === "string" && /^0x[0-9a-fA-F]{64}$/.test(r.result) ? r.result : null);

/** All tower apartments the given wallets hold right now. onProgress gets 0..1. */
export async function scanTowers(wallets: string[], onProgress?: (p: number) => void): Promise<ScanResult> {
  const mine = new Set(wallets.map((w) => w.toLowerCase()));
  const items: HeldApartment[] = [];
  const towers = Object.entries(TOWER_CONTRACTS) as [TowerId, (typeof TOWER_CONTRACTS)[TowerId]][];
  // How many each wallet holds in each tower: a tower nobody holds is skipped, and a scan stops when all are found.
  const want: Record<string, number> = {};
  for (const [id, t] of towers) {
    const r = await batch([...mine].map((w) => ({ to: t.contract, data: "0x70a08231" + pad(w) })));
    want[id] = r.reduce((s, x) => s + (word(x) ? Number(BigInt(word(x)!)) : 0), 0);
  }
  const total = towers.reduce((s, [id, t]) => s + (want[id] > 0 ? t.to - t.from + 1 : 0), 0) || 1;
  let done = 0;
  for (const [id, t] of towers) {
    if (want[id] <= 0) continue;
    let found = 0;
    const ids: number[] = [];
    for (let i = t.from; i <= t.to; i++) ids.push(i);
    const chunks: number[][] = [];
    for (let i = 0; i < ids.length; i += 10) chunks.push(ids.slice(i, i + 10));
    // A few batches at a time keeps the public RPC happy.
    for (let c = 0; c < chunks.length && found < want[id]; c += 4) {
      const group = chunks.slice(c, c + 4);
      const answers = await Promise.all(group.map((ch) => batch(ch.map((n) => ({ to: t.contract, data: "0x6352211e" + pad(n.toString(16)) })))));
      group.forEach((ch, gi) =>
        ch.forEach((n, k) => {
          const w = word(answers[gi][k]);
          const owner = w ? "0x" + w.slice(26).toLowerCase() : null;
          if (owner && mine.has(owner)) {
            items.push({ tower: id, tokenId: n, owner });
            found++;
          }
        }),
      );
      done += group.reduce((s, ch) => s + ch.length, 0);
      onProgress?.(Math.min(1, done / total));
    }
    done = towers.slice(0, towers.findIndex(([x]) => x === id) + 1).reduce((s, [x, tt]) => s + (want[x] > 0 ? tt.to - tt.from + 1 : 0), 0);
    onProgress?.(Math.min(1, done / total));
  }
  const result: ScanResult = { at: Date.now(), wallets: [...mine].sort(), items };
  try {
    localStorage.setItem(KEY, JSON.stringify(result));
  } catch {
    /* private mode */
  }
  onProgress?.(1);
  return result;
}

/** The last scan of exactly these wallets, if any. */
export function lastScan(wallets?: string[]): ScanResult | null {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) ?? "null") as ScanResult | null;
    if (!r || !Array.isArray(r.items)) return null;
    if (wallets && r.wallets.join(",") !== [...wallets.map((w) => w.toLowerCase())].sort().join(",")) return null;
    return r;
  } catch {
    return null;
  }
}
