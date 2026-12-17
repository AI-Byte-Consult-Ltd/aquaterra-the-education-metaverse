import { describe, expect, it } from "vitest";
import { planHall } from "./scene";
import { artFromInfo, mergeArt, type Artwork } from "./art";

describe("museum hall", () => {
  it("has a place for every work, and grows with them", () => {
    for (const n of [0, 10, 63, 120]) {
      const p = planHall(n);
      expect(p.slots.length).toBeGreaterThanOrEqual(n);
    }
    expect(planHall(120).length).toBeGreaterThan(planHall(10).length);
  });
  it("keeps every work inside the hall", () => {
    const p = planHall(63);
    for (const s of p.slots) expect(Math.abs(s.pos.x)).toBeLessThan(p.length / 2);
  });
});

describe("museum art", () => {
  const a = (k: string, image: string, mine = false): Artwork => ({ key: k, title: k, about: null, collection: "C", chain: "ethereum", tokenId: k, image, mine });
  it("hangs own works first and each picture once", () => {
    const out = mergeArt([a("m", "x", true)], [a("1", "x"), a("2", "y")]);
    expect(out.map((w) => w.key)).toEqual(["m", "2"]);
  });
  it("takes only tokens with a picture", () => {
    const info = { collections: [{ id: 1, name: "NICS AI Agents", chain: "ethereum", items: [{ tokenId: "1", title: "Athena", image: "cid1" }, { tokenId: "2", title: "No pic", image: null }] }] };
    expect(artFromInfo(info as never).map((w) => w.title)).toEqual(["Athena"]);
  });
});
