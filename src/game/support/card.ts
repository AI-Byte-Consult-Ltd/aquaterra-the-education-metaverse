/**
 * When the "Support the world" card may come: once, in the browser version only, to a resident whose home
 * stands, after a couple of quiet minutes. Guests and newcomers never see it.
 */
import { useEffect, useState } from "react";
import { isStoreBuild } from "@/lib/storeBuild";
import type { MyBuilding } from "@/game/build/api";

/** The stores do not allow links to payment outside their own billing: no support links in any store app. */
export const canSupport = !isStoreBuild;

/** The card waits this long after the map opens (or after the home is ready). */
export const CARD_DELAY_MS = 2 * 60_000;

const KEY = (email: string) => `aquaterra-support-card:${email}`;
export const supportCardSeen = (email: string) => {
  try {
    return localStorage.getItem(KEY(email)) === "1";
  } catch {
    // it could not be remembered as closed, so it does not come at all
    return true;
  }
};
export const markSupportCardSeen = (email: string) => {
  try {
    localStorage.setItem(KEY(email), "1");
  } catch {
    /* ignore */
  }
};

export const homeStands = (buildings: Pick<MyBuilding, "readyAt">[], now: number) => buildings.some((b) => Date.parse(b.readyAt) <= now);

/** free: nothing else is open on the map. Once shown, the card is remembered at once and stays until it is closed. */
export const useSupportCard = (email: string | undefined, home: boolean, free: boolean) => {
  const [due, setDue] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setDue(false);
    setOpen(false);
    if (!canSupport || !email || !home || supportCardSeen(email)) return;
    const id = window.setTimeout(() => setDue(true), CARD_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [email, home]);
  useEffect(() => {
    if (!due || !free || !email) return;
    setDue(false);
    // another tab may have shown it meanwhile
    if (supportCardSeen(email)) return;
    markSupportCardSeen(email);
    setOpen(true);
  }, [due, free, email]);
  return { shown: open && free, close: () => setOpen(false) };
};
