/** When the full-screen offer comes and which one: once for every sign-in and no more than once a day after that. */
import type { Deal } from "./useShop";

const KEY = "aquaterra-login-offer";
interface Seen { day: string; who: number; count: number }

/** A short mark of the sign-in, so the next one is told apart; the key itself is not kept here. */
const mark = (session: string) => {
  let h = 7;
  for (let i = 0; i < session.length; i++) h = (Math.imul(h, 31) + session.charCodeAt(i)) | 0;
  return h;
};
const today = () => new Date().toLocaleDateString("sv");
const read = (): Seen | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") as Seen | null;
  } catch {
    return null;
  }
};

export const offerDue = (session: string) => {
  const s = read();
  return !s || s.day !== today() || s.who !== mark(session);
};
export const markOffer = (session: string) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day: today(), who: mark(session), count: (read()?.count ?? 0) + 1 } satisfies Seen));
  } catch {
    /* private mode */
  }
};
export const offersShown = () => read()?.count ?? 0;

/**
 * What to offer the `count`-th time: the packs one may still buy come first, then Tide and a wonder take turns.
 * Only what is really on sale to this resident now.
 */
export function pickOffer(deals: Deal[], count: number): Deal | null {
  const on = deals.filter((d) => d.price && !d.held);
  // ten days in the whole life of the world: it goes before everything
  const hundred = on.find((d) => d.kind === "hundred");
  if (hundred) return hundred;
  const tide = on.filter((d) => d.kind === "tide");
  const wonders = on.filter((d) => d.kind === "wonder");
  const turns = [
    on.find((d) => d.kind === "starter"),
    on.find((d) => d.kind === "winter"),
    tide.length ? tide[Math.min(1, tide.length - 1)] : undefined,
    wonders.length ? wonders[(count * 7 + 3) % wonders.length] : undefined,
  ].filter((d): d is Deal => !!d);
  return turns.length ? turns[count % turns.length] : null;
}
