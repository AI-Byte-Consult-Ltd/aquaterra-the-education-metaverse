/*
 * Sign in with Google (1.5.0). One code path for the site and the Android app: the Capacitor plugin
 * @capgo/capacitor-social-login uses Credential Manager on Android and Google Identity Services on the web.
 * The app only gets a Google ID token; the server (n8n "[62 PUBLIC] AquaTerra Account", action google)
 * checks it with Google and signs the player in by the verified email, so an account made with an email
 * code and the same address is the same account.
 * GOOGLE_WEB_CLIENT_ID is the public OAuth web client of the AquaTerra Play project (not a secret).
 */
import { SocialLogin } from "@capgo/capacitor-social-login";
import { isNativeBuild } from "@/lib/storeBuild";

export const GOOGLE_WEB_CLIENT_ID = "492889379270-rsar7p2ng914var98bq8hqe47ikvb202.apps.googleusercontent.com";
export const googleAvailable = () => GOOGLE_WEB_CLIENT_ID.length > 0;

let ready: Promise<void> | null = null;
// On the web Google sends the popup back to this address, which must be listed under "Authorized redirect URIs"
// of the web client (https://aquaterra.aibyteconsult.com/login and http://localhost:8080/login). Without a fixed
// address the plugin would use the current page, and Google refuses any page that is not listed.
const redirectUrl = () => (typeof window === "undefined" ? undefined : `${window.location.origin}/login`);
const init = () =>
  (ready ??= SocialLogin.initialize({
    google: { webClientId: GOOGLE_WEB_CLIENT_ID, mode: "online", redirectUrl: redirectUrl() } as { webClientId: string; mode: "online" },
  }));

/** Loads the sign-in before the tap: phones let a page open a window only right after a tap, not after a download. */
export const prepareGoogle = () => void init().catch(() => (ready = null));

/**
 * Web only: did Google's window fail before a player could do anything in it? The plugin looks at a closed window once a second,
 * so a sooner failure is the browser's doing whatever it says: some phones failed at once with another message than "Failed to open popup".
 */
export const neverOpened = (e: unknown, ms: number, native = isNativeBuild): boolean =>
  !native && (ms < 900 || /failed to open popup/i.test(String((e as Error | null)?.message)));

/** The Google ID token of the account the player picked, null when they closed the window or it failed, "blocked" when it could not open. */
export async function googleIdToken(): Promise<string | "blocked" | null> {
  if (!googleAvailable()) return null;
  let asked = Date.now();
  try {
    await init();
    asked = Date.now();
    // no scopes: email and profile come by default (a scopes array needs a modified MainActivity on Android)
    const r = await SocialLogin.login({ provider: "google", options: {} });
    const res = r.result as { idToken?: string | null };
    return typeof res.idToken === "string" && res.idToken.length > 20 ? res.idToken : null;
  } catch (e) {
    if (neverOpened(e, Date.now() - asked)) return "blocked";
    ready = null;
    return null;
  }
}
