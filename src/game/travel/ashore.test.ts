import { describe, expect, it } from "vitest";
import { DEFAULT_WORLD, generateWorld } from "../world/generator";
import { ashore } from "./ashore";
import { isWater, isleAt } from "./network";

const world = generateWorld(DEFAULT_WORLD);
const kind = (x: number, y: number) => world.kind[y * world.size + x];

describe("nobody stands on the sea", () => {
  it("land stays where it is", () => {
    const p = world.plots.find((q) => !isWater(kind(q.anchor.x, q.anchor.y)))!;
    expect(ashore(world, p.anchor.x, p.anchor.y)).toEqual({ x: p.anchor.x, y: p.anchor.y, afloat: false });
  });
  it("near the coast the figure comes ashore, in open water it sits in a boat", () => {
    const wet = world.plots.filter((q) => q.anchor.x < world.size && q.anchor.y < world.size && isWater(kind(q.anchor.x, q.anchor.y)));
    const near = wet.find((q) => isleAt(world, q.anchor.x, q.anchor.y) >= 0)!;
    const a = ashore(world, near.anchor.x, near.anchor.y);
    expect(a.afloat).toBe(false);
    expect(isWater(kind(a.x, a.y))).toBe(false);
    expect(wet.some((q) => ashore(world, q.anchor.x, q.anchor.y).afloat)).toBe(true);
  });
});
