import { describe, expect, it, vi } from "vitest";
import { scanTowers, TOWER_CONTRACTS } from "./towerScan";

const W = "0x523da324fe038360fe08799c2bb3e9b5172bfdcc";
const word = (hex: string) => "0x" + hex.replace(/^0x/, "").padStart(64, "0");

describe("scanTowers", () => {
  it("finds the held tokens, skips towers the wallet does not hold and stops when all are found", async () => {
    const asked: number[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: string, init: { body: string }) => {
      const calls = JSON.parse(init.body) as { id: number; params: [{ to: string; data: string }] }[];
      return { json: async () => calls.map((c) => {
        const { to, data } = c.params[0];
        if (data.startsWith("0x70a08231")) return { id: c.id, result: word(to === TOWER_CONTRACTS["first-light"].contract ? "2" : "0") };
        const n = parseInt(data.slice(10), 16);
        asked.push(n);
        return { id: c.id, result: word(n === 7 || n === 33 ? W.slice(2) : "1111") };
      }) };
    }));
    const r = await scanTowers([W]);
    expect(r.items.map((h) => `${h.tower}:${h.tokenId}`)).toEqual(["first-light:7", "first-light:33"]);
    expect(Math.max(...asked)).toBeLessThan(60);
    vi.unstubAllGlobals();
  });

  it("falls back to the next RPC when one refuses", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: { body: string }) => {
      const calls = JSON.parse(init.body) as { id: number; params: [{ to: string; data: string }] }[];
      if (url.includes("publicnode")) return { json: async () => ({ error: "rate limited" }) };
      return { json: async () => calls.map((c) => ({ id: c.id, result: c.params[0].data.startsWith("0x70a08231") ? word(c.params[0].to === TOWER_CONTRACTS["second-light"].contract ? "1" : "0") : word(parseInt(c.params[0].data.slice(10), 16) === 5 ? W.slice(2) : "22") })) };
    }));
    const r = await scanTowers([W]);
    expect(r.items).toEqual([{ tower: "second-light", tokenId: 5, owner: W }]);
    expect(r.unchecked).toBe(0);
    vi.unstubAllGlobals();
  });
});
