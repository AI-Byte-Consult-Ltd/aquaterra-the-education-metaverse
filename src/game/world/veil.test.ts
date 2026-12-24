import { describe, expect, it } from "vitest";
import { RIM_SEA, veilAlpha } from "./renderer";

const S = 440;

describe("mist over the uncharted sea", () => {
  it("never covers a charted tile", () => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (veilAlpha(x, y, S) !== 0) throw new Error(`mist at ${x},${y}`);
  });
  it("is solid from a few tiles beyond the square to the rim of the disk", () => {
    for (let y = -RIM_SEA; y < S + RIM_SEA; y++)
      for (let x = -RIM_SEA; x < S + RIM_SEA; x++) {
        const out = Math.max(-1 - x, -1 - y, x - S, y - S);
        const r = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2);
        if (out >= 14 && r <= S / 2 + RIM_SEA) { if (veilAlpha(x, y, S) !== 1) throw new Error(`thin mist at ${x},${y}`); }
        if (r > S / 2 + RIM_SEA && veilAlpha(x, y, S) !== 0) throw new Error(`mist past the rim at ${x},${y}`);
      }
  });
});
