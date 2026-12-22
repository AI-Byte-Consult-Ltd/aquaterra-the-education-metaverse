/**
 * The winter holidays theme (1.7.1): snow, lights on the houses, fir trees, a festive menu.
 * It ends by itself: the dates are built in, and the server can switch it off earlier (server/winter/winter.sql).
 */
import { useSyncExternalStore } from "react";

/** From the release to the end of 5 January 2027, UTC (the day of the game). The same end is on the server. */
export const WINTER_START = Date.UTC(2026, 11, 20);
export const WINTER_END = Date.UTC(2027, 0, 6);

const OFF_KEY = "aquaterra-winter-off";
const SNOW_KEY = "aquaterra-snow";

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(key);
    else localStorage.setItem(key, v);
  } catch {
    /* private mode: only this visit */
  }
};

let serverOff = read(OFF_KEY) === "1";
/** Falling snow: the resident's choice; without one it follows the "reduce motion" setting of the device. */
let snow = (() => {
  const v = read(SNOW_KEY);
  if (v) return v === "1";
  return !(typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
})();

export const inWinter = (now: number) => now >= WINTER_START && now < WINTER_END;
export const winterOn = (now = Date.now()) => !serverOff && inWinter(now);
export const snowOn = () => snow && winterOn();

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());
const subscribe = (f: () => void) => {
  listeners.add(f);
  // an app left open over the end of the holidays changes back within a minute
  const id = window.setInterval(f, 60_000);
  return () => {
    listeners.delete(f);
    window.clearInterval(id);
  };
};

/** The switch on the server, remembered for the next start. */
export function setServerWinter(on: boolean) {
  if (serverOff === !on) return;
  serverOff = !on;
  write(OFF_KEY, on ? null : "1");
  emit();
}
export function setSnow(on: boolean) {
  snow = on;
  write(SNOW_KEY, on ? "1" : "0");
  emit();
}

export const useWinter = () => useSyncExternalStore(subscribe, () => winterOn(), () => false);
export const useSnow = () => useSyncExternalStore(subscribe, () => snow, () => false);

/** Crops of the season: offered first while they can be planted. */
export const SEASONAL_CROPS = new Set(["pine"]);
