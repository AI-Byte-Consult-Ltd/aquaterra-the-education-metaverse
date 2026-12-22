/*
 * Local reminders in the native app: "harvest is ready" and "construction finished".
 * No push server is needed: whenever the app reads the resident's own farm or buildings
 * (actions "me" of aquaterra-farm / aquaterra-build), the ready times it already shows are
 * scheduled on the device, and stale reminders are removed. Works offline too.
 */
import { firstDayBusy } from "@/game/firstday/api";
import { nativeStrings } from "./strings";

const FARM = 100_000_000;
const BUILD = 200_000_000;
const SOON_MS = 30_000;

type Plan = { id: number; at: number; title: string; body: string; path: string };

const lang = () => {
  try {
    return localStorage.getItem("aquaterra-lang");
  } catch {
    return null;
  }
};
const nice = (key: string) => key.replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());

let asked: Promise<boolean> | null = null;
const allowed = async () => {
  // the first minutes ask on their own card, once there is something to wait for
  if (firstDayBusy()) return false;
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  asked ??= (async () => {
    const p = await LocalNotifications.checkPermissions();
    if (p.display === "granted") return true;
    if (p.display === "denied") return false;
    return (await LocalNotifications.requestPermissions()).display === "granted";
  })().catch(() => false);
  return asked;
};

/** Replace every pending reminder in [base, base + 1e8) with plans. */
const sync = async (base: number, plans: Plan[]) => {
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  const now = Date.now();
  const future = plans.filter((p) => p.at > now + SOON_MS);
  const { notifications } = await LocalNotifications.getPending();
  const mine = notifications.filter((n) => n.id >= base && n.id < base + 100_000_000);
  if (mine.length) await LocalNotifications.cancel({ notifications: mine.map((n) => ({ id: n.id })) });
  if (!future.length || !(await allowed())) return;
  await LocalNotifications.schedule({
    notifications: future.map((p) => ({
      id: p.id,
      title: p.title,
      body: p.body,
      schedule: { at: new Date(p.at), allowWhileIdle: true },
      smallIcon: "ic_stat_aquaterra",
      iconColor: "#22d3ee",
      extra: { path: p.path },
    })),
  });
};

type FarmMe = { plots?: { plotId: number; address?: string; field?: { crop: string; readyAt: string } | null }[] };
type BuildMe = { mine?: { plotId: number; readyAt: string }[] };

/** Looks at a webhook answer and keeps reminders in step with it. Never throws. */
export const remindersFrom = (url: string, action: string, data: unknown) => {
  if (action !== "me" || !data || typeof data !== "object") return;
  const t = nativeStrings(lang());
  try {
    if (url.includes("/webhook/aquaterra-farm") && Array.isArray((data as FarmMe).plots)) {
      const plans = (data as FarmMe).plots!.flatMap((p) =>
        p.field?.readyAt
          ? [{ id: FARM + (p.plotId % 100_000_000), at: Date.parse(p.field.readyAt), title: t.harvestTitle, body: t.harvestBody(nice(p.field.crop), p.address || `#${p.plotId}`), path: "/farm" }]
          : [],
      );
      void sync(FARM, plans).catch(() => undefined);
    } else if (url.includes("/webhook/aquaterra-build") && Array.isArray((data as BuildMe).mine)) {
      const plans = (data as BuildMe).mine!.map((b) => ({
        id: BUILD + (b.plotId % 100_000_000),
        at: Date.parse(b.readyAt),
        title: t.builtTitle,
        body: t.builtBody(`#${b.plotId}`),
        path: "/plots",
      }));
      void sync(BUILD, plans).catch(() => undefined);
    }
  } catch {
    /* reminders are a bonus, never break the game */
  }
};
