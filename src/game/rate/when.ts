/**
 * When the app asks for a rating in Google Play. Google's rules: only after enough play, not too often,
 * no question about an opinion first, no reward, and everybody is asked the same way.
 * Good moments (a harvest, collected income) are counted by native/native.ts.
 */
const KEY = "aq_review";
const DAY = 86_400_000;
/** Good moments before the first request. */
const MOMENTS = 2;
/** "Not now" is respected for a month, and after the third one nobody asks again. */
const QUIET = 30 * DAY;
const TIMES = 3;
/** Never right after another banner of the same visit. */
export const AFTER_BANNER = 2 * 60_000;
export const GOOD_MOMENT = "aq-good-moment";

/** A good moment on any page (the farm, bonds) waits here until the resident is back on the map. */
let waiting = false;
export const momentWaiting = () => waiting;
export const momentUsed = () => {
  waiting = false;
};
export const announceMoment = () => {
  waiting = true;
  window.dispatchEvent(new Event(GOOD_MOMENT));
};

type State = { first?: number; moments?: number; asked?: boolean; later?: number; times?: number; opened?: boolean };

const read = (): State => JSON.parse(localStorage.getItem(KEY) || "{}") as State;
const change = (f: (s: State) => State) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(f(read())));
  } catch {
    /* private mode */
  }
};

/** The first day in the app starts here. */
export const startPlaying = (now = Date.now()) => change((s) => ({ ...s, first: s.first ?? now }));
export const countMoment = (now = Date.now()) => change((s) => ({ ...s, first: s.first ?? now, moments: (s.moments ?? 0) + 1 }));

export const rateDue = (now = Date.now()) => {
  try {
    const s = read();
    if (s.opened || (s.times ?? 0) >= TIMES || (s.moments ?? 0) < MOMENTS) return false;
    return now - (s.first ?? now) > DAY && now - (s.later ?? 0) > QUIET;
  } catch {
    return false;
  }
};
export const rateLater = (now = Date.now()) => change((s) => ({ ...s, later: now, times: (s.times ?? 0) + 1 }));
export const rateOpened = () => change((s) => ({ ...s, opened: true }));
