/*
 * Google Play Games in the Android app: sign-in by Google itself at start, achievements.
 * Our own plugin (native/android, PlayGamesPlugin.java). The game account and all progress stay on our
 * server; Google gets only which achievements are done. The server counts, the app only passes it on.
 * Off until the project ID in strings.xml and the achievement IDs (game/playgames/achievements.ts) are filled in.
 */
import { Capacitor, registerPlugin } from "@capacitor/core";
import { ACHIEVEMENTS, toReport } from "@/game/playgames/achievements";

interface PlayGamesPlugin {
  /** ready: the app has a Play Games project; signedIn: the player has a Play Games profile here. */
  status(): Promise<{ ready: boolean; signedIn: boolean }>;
  signIn(): Promise<{ signedIn: boolean }>;
  report(o: { items: { id: string; steps: number }[] }): Promise<void>;
  showAchievements(): Promise<void>;
}
const PlayGames = registerPlugin<PlayGamesPlugin>("PlayGames");
export const PLAYGAMES_ENDPOINT = (import.meta.env.VITE_PLAYGAMES_ENDPOINT as string | undefined) || "https://n8n.aibyteconsult.com/webhook/aquaterra-playgames";

const supported = () => Capacitor.getPlatform() === "android" && Capacitor.isPluginAvailable("PlayGames") && ACHIEVEMENTS.some((x) => x.id);

const GAP_MS = 60_000;
let last = 0;
let timer: number | undefined;
let sent = "";

const session = (): string | null => {
  try {
    return (JSON.parse(localStorage.getItem("aquaterra-account") || "null") as { session?: string } | null)?.session ?? null;
  } catch {
    return null;
  }
};

const sync = async () => {
  timer = undefined;
  const s = session();
  if (!s) return;
  last = Date.now();
  const { ready, signedIn } = await PlayGames.status();
  if (!ready || !signedIn) return;
  const res = await fetch(PLAYGAMES_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body: JSON.stringify({ action: "progress", session: s }),
  });
  const data = (await res.json()) as { ok?: boolean; progress?: Record<string, unknown> };
  if (!data?.ok || !data.progress) return;
  const items = toReport(data.progress);
  const now = JSON.stringify(items);
  if (!items.length || now === sent) return;
  await PlayGames.report({ items });
  sent = now;
};

/** Ask for a check soon: after something the server confirmed. At most once a minute. */
export const playGamesSoon = () => {
  if (timer !== undefined || !supported()) return;
  timer = window.setTimeout(() => void sync().catch(() => undefined), Math.max(4000, last + GAP_MS - Date.now()));
};

/** null: not here (website, iOS, or not set up yet). */
export const playGamesStatus = async (): Promise<{ signedIn: boolean } | null> => {
  if (!supported()) return null;
  try {
    const s = await PlayGames.status();
    return s.ready ? { signedIn: s.signedIn } : null;
  } catch {
    return null;
  }
};

/** Opens the achievements; without a Play Games profile Google offers to sign in first. False: the player said no. */
export const openAchievements = async (): Promise<boolean> => {
  try {
    if (!(await PlayGames.status()).signedIn && !(await PlayGames.signIn()).signedIn) return false;
    sent = "";
    await sync();
  } catch {
    /* no network: the list of Google still opens */
  }
  await PlayGames.showAchievements().catch(() => undefined);
  return true;
};
