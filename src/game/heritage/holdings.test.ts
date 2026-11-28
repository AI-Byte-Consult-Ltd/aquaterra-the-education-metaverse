import { afterEach, expect, test, vi } from "vitest";
import { scanHoldings } from "./holdings";
import type { Collection } from "./api";

afterEach(() => vi.unstubAllGlobals());
const col = (id: number, chain: Collection["chain"], contract: string, items?: Collection["items"]) =>
  ({ id, chain, contract, name: "c" + id, kind: "land", swapTide: 0, allowPlot: false, note: null, listed: !!items, items }) as Collection;

test("counts per collection, ERC-1155 through its listed tokens, unknown stays null", async () => {
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: { body: string }) => {
    const calls = JSON.parse(init.body) as { id: number; params: [{ to: string; data: string }] }[];
    if (url.includes("ethereum") || url.includes("eth.") || url.includes("/eth")) throw new Error("down");
    return { json: async () => calls.map((c) => {
      const { to, data } = c.params[0];
      if (to === "0xaaa") return { id: c.id, result: "0x2" };
      if (to === "0xbbb") return { id: c.id, result: "0x0" };
      if (data.startsWith("0x70a08231")) return { id: c.id, error: { message: "execution reverted" } };
      return { id: c.id, result: data.endsWith("1".padStart(64, "0")) ? "0x1" : "0x0" };
    }) };
  }));
  const h = await scanHoldings(["0x" + "11".repeat(20)], [
    col(1, "cronos", "0xaaa"), col(2, "cronos", "0xbbb"),
    col(3, "polygon", "0xccc", [{ tokenId: "1" }, { tokenId: "2" }] as Collection["items"]),
    col(4, "ethereum", "0xddd"),
  ]);
  expect(h).toEqual({ 1: 2, 2: 0, 3: 1, 4: null });
});
