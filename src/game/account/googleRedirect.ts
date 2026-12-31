/*
 * Google sign-in in the same tab, for phones that do not let the page open Google's window (the popup of google.ts).
 * Google sends the ID token back in the address after #, which never reaches a server. A random state and nonce kept
 * in this tab make sure that the answer belongs to the question asked here.
 */
const KEY = "aquaterra-google-return";
/** The plugin's own marks of an open popup: left behind, it would take the returning page for that popup and close it. */
const POPUP_MARKS = { local: "social_login_oauth_pending", session: "social_login_oauth_popup" };

const random = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

/** The address of Google's page, or null when this tab cannot remember the question. */
export const googleRedirectUrl = (clientId: string, origin: string, next: string): string | null => {
  const state = `aq${random()}`;
  const nonce = random();
  try {
    localStorage.removeItem(POPUP_MARKS.local);
    sessionStorage.removeItem(POPUP_MARKS.session);
    sessionStorage.setItem(KEY, JSON.stringify({ state, nonce, next }));
  } catch {
    return null;
  }
  const q = new URLSearchParams({ client_id: clientId, redirect_uri: `${origin}/login`, response_type: "id_token", scope: "openid email profile", state, nonce });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
};

const nonceOf = (jwt: string): unknown => {
  try {
    return (JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))) as { nonce?: unknown }).nonce;
  } catch {
    return undefined;
  }
};

/** What Google sent back to this page: null when it is not such a return; token is null when it was refused or is not ours. Works once. */
export const takeGoogleReturn = (hash: string): { token: string | null; next: string | null } | null => {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  if (!p.get("state")?.startsWith("aq")) return null;
  let asked: { state?: string; nonce?: string; next?: string } | null = null;
  try {
    asked = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    sessionStorage.removeItem(KEY);
  } catch {
    /* blocked storage: not ours */
  }
  if (!asked?.state || !asked.nonce || asked.state !== p.get("state")) return { token: null, next: null };
  const token = p.get("id_token");
  return { token: token && nonceOf(token) === asked.nonce ? token : null, next: asked.next ?? null };
};
