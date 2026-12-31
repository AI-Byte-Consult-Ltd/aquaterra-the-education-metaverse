import { describe, expect, it } from "vitest";
import { straitBridgeHit, cableAt, straitBridgeTop } from "./straitBridge";

describe("the Bridge to Terra Incognita", () => {
  const ends: [number, number] = [4, 8], top = 118;
  it("hangs its cable from both towers, low in the middle and at the shores", () => {
    expect(cableAt(0.23, ends, top)).toBeCloseTo(top);
    expect(cableAt(0.77, ends, top)).toBeCloseTo(top);
    expect(cableAt(0.5, ends, top)).toBeLessThan(top / 2);
    expect(cableAt(0, ends, top)).toBeCloseTo(7);
    expect(cableAt(1, ends, top)).toBeCloseTo(11);
  });
  it("has no jump in the cable at a tower", () => {
    for (const u of [0.23, 0.77]) expect(Math.abs(cableAt(u - 1e-4, ends, top) - cableAt(u + 1e-4, ends, top))).toBeLessThan(0.2);
  });
  it("stands taller on the map seen from far, within reason", () => {
    expect(straitBridgeTop(2)).toBe(118);
    expect(straitBridgeTop(0.1)).toBeCloseTo(118 * 1.7);
  });
});

describe("a tap on the bridge", () => {
  const at = (x: number, y: number) => ({ px: (x - y) * 32, py: (x + y) * 16 });
  const from = { x: 68, y: 86 }, to = { x: 51, y: 86 };
  const hit = (u: number, up: number) => {
    const p = at(from.x + (to.x - from.x) * u, 86);
    return straitBridgeHit(at, from, to, [0, 0], 1, p.px, p.py - up);
  };
  it("finds the road and the towers, not the water around", () => {
    expect(hit(0.5, 27)).toBe(true);
    expect(hit(0.23, 100)).toBe(true);
    expect(hit(0.5, 90)).toBe(false);
    expect(hit(0.5, -20)).toBe(false);
  });
});
