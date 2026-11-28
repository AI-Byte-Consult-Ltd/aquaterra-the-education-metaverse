/*
 * Which Heritage collections the linked wallets hold, straight from the chains: balanceOf(wallet) for
 * every ERC-721 collection, and balanceOf(wallet, id) for the listed tokens of an ERC-1155 one
 * (the OpenSea shared contract has no per-owner count). Public RPCs that allow browser calls.
 */
import type { ChainId, Collection } from "./api";

export const CHAIN_RPCS: Partial<Record<ChainId, string[]>> = {
  cronos: ["https://cronos-evm-rpc.publicnode.com", "https://evm.cronos.org", "https://1rpc.io/cro"],
  polygon: ["https://polygon-bor-rpc.publicnode.com", "https://polygon.drpc.org", "https://1rpc.io/matic"],
  ethereum: ["https://ethereum-rpc.publicnode.com", "https://eth.drpc.org", "https://1rpc.io/eth"],
};
const word = (hex: string) => hex.replace(/^0x/, "").toLowerCase().padStart(64, "0");
type Call = { to: string; data: string };

async function call(chain: ChainId, calls: Call[]): Promise<(bigint | null)[] | null> {
  for (const url of CHAIN_RPCS[chain] ?? []) {
    const out: (bigint | null)[] = [];
    try {
      for (let i = 0; i < calls.length; i += 10) {
        const part = calls.slice(i, i + 10);
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 15000);
        try {
          const r = await fetch(url, {
            method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal,
            body: JSON.stringify(part.map((c, k) => ({ jsonrpc: "2.0", id: k, method: "eth_call", params: [c, "latest"] }))),
          });
          const j = (await r.json()) as { id: number; result?: string; error?: unknown }[];
          if (!Array.isArray(j) || j.length !== part.length) throw new Error("bad answer");
          j.sort((a, b) => a.id - b.id);
          for (const x of j) out.push(typeof x.result === "string" && /^0x[0-9a-f]+$/i.test(x.result) ? BigInt(x.result) : null);
        } finally {
          clearTimeout(timer);
        }
      }
      return out;
    } catch {
      /* next RPC */
    }
  }
  return null;
}

/** collection id -> how many NFTs of it the wallets hold (null: the chain did not say). */
export type Holdings = Record<number, number | null>;
const KEY = "aquaterra:holdings:v1";

export function lastHoldings(wallets: string[]): { at: number; held: Holdings } | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return v && v.wallets === wallets.join(",") ? { at: v.at, held: v.held } : null;
  } catch {
    return null;
  }
}

export async function scanHoldings(wallets: string[], cols: Collection[]): Promise<Holdings> {
  const held: Holdings = {};
  const byChain = new Map<ChainId, Collection[]>();
  for (const c of cols) if (CHAIN_RPCS[c.chain]) byChain.set(c.chain, [...(byChain.get(c.chain) ?? []), c]);
  await Promise.all([...byChain.entries()].map(async ([chain, list]) => {
    const calls = list.flatMap((c) => wallets.map((w) => ({ to: c.contract, data: "0x70a08231" + word(w) })));
    const r = await call(chain, calls);
    for (const [i, c] of list.entries()) {
      const vals = r ? r.slice(i * wallets.length, (i + 1) * wallets.length) : [];
      if (r && vals.every((v) => v != null)) { held[c.id] = vals.reduce((a, b) => a + Number(b), 0); continue; }
      // ERC-1155 (no per-owner count): ask for each listed token instead.
      const ids = (c.items ?? []).map((x) => x.tokenId).slice(0, 40);
      if (!ids.length) { held[c.id] = null; continue; }
      const r2 = await call(chain, ids.flatMap((id) => wallets.map((w) => ({ to: c.contract, data: "0x00fdd58e" + word(w) + word(BigInt(id).toString(16)) }))));
      held[c.id] = r2 ? r2.reduce<number>((a, b) => a + (b && b > 0n ? 1 : 0), 0) : null;
    }
  }));
  try {
    localStorage.setItem(KEY, JSON.stringify({ wallets: wallets.join(","), at: Date.now(), held }));
  } catch {
    /* private mode */
  }
  return held;
}
