/** The sign-in code on its way: kept on this device for the 15 minutes it works, so the page can be closed to read the email. */
const KEY = "aquaterra-login-code";
const LIFE_MS = 15 * 60 * 1000;

export const savePendingCode = (email: string, now = Date.now()) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ email: email.trim().toLowerCase(), until: now + LIFE_MS }));
  } catch {
    /* storage blocked: as before, the player asks for a new code */
  }
};

export const clearPendingCode = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* storage blocked */
  }
};

/** The email a code was sent to and still works, or null. */
export const readPendingCode = (now = Date.now()): string | null => {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "null") as { email?: unknown; until?: unknown } | null;
    if (p && typeof p.email === "string" && typeof p.until === "number" && p.until > now) return p.email;
    if (p) clearPendingCode();
  } catch {
    /* broken or blocked storage */
  }
  return null;
};
