/** 100 Founders of 2027 (server/founders/hundred.sql): what the shop, the map and the bell read from the answer of the server. */
import type { Hundred, HundredName } from "@/game/exchange/api";

export type { Hundred, HundredName };
export type HundredGift = Hundred["goals"][number]["gift"];

/** The server says when it answered, so a wrong clock of the device moves nothing. `at`: when the answer came, ms. */
export const phaseOf = (h: Hundred, passed = 0): "soon" | "on" | "over" => {
  const now = h.now + passed / 1000;
  return now < h.startsAt ? "soon" : now >= h.endsAt || h.sold >= h.seats ? "over" : "on";
};
export const leftOf = (h: Hundred) => Math.max(0, h.seats - h.sold);
/** Fireworks over the city on every evening from the first goal to the end of the gifts. */
export const fireworksOn = (h: Hundred) => h.now < h.giftsUntil && h.goals.some((g) => g.gift === "fireworks" && g.reached);
/** The last goal reached, for the news. */
export const lastGoal = (h: Hundred) => [...h.goals].reverse().find((g) => g.reached) ?? null;
export const mineOf = (h: Hundred | null | undefined) => (h?.wall ?? []).filter((w) => w.mine);
/** The number of a resident on the wall, by @handle; 0 without one. */
export const numberOf = (h: Hundred | null | undefined, handle: string | null | undefined) => (handle && h?.wall.find((w) => w.handle === handle)?.n) || 0;
