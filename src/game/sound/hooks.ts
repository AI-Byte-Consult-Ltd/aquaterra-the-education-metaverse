/*
 * Where effects come from, without touching every page:
 *  - taps on buttons and links play a soft click;
 *  - every call to an AquaTerra webhook is watched: when the server answers
 *    ok to an action that changes something (buy, build, harvest...), the
 *    matching cue plays; a refused action plays a soft "no". So a sound only
 *    means what really happened on the server.
 */
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { sound, type Cue, type Scene } from "./engine";
import { hapticFor } from "@/native/native";

/** action name in the webhook body -> cue. Reads (map, me, list...) stay silent. */
export const ACTION_CUES: Record<string, Cue> = {
  // money in
  claim: "coin", collect: "coin", claim_quest: "coin", deliver: "coin", sell: "coin", reserve: "coin",
  sell_state: "coin", barter_take: "coin", transfer: "coin", ship: "coin", give: "coin", techgive: "coin",
  market_sell: "coin", order: "coin", deposit: "coin", withdraw: "coin", repay: "coin", pay_debts: "coin",
  borrow: "coin", bid: "coin", list_add: "coin", barter_offer: "coin", rent_offer: "coin", rent: "coin",
  // buying
  buy: "purchase", buy_hub: "purchase", market_buy: "purchase",
  // building
  build: "build", upgrade: "build", setup: "build", repair: "build", pier_build: "build", pier_upgrade: "build", place: "build",
  rush: "built", venture: "built",
  // fields, mines, workshops
  harvest: "harvest", mine: "harvest", plant: "plant",
  produce: "craft", craft: "craft", invent: "craft", autoline: "craft",
  // moving
  go: "travel",
  // taking down
  demolish: "thud", dismantle: "thud", clear: "thud", pier_remove: "thud",
};

const actionOf = (input: RequestInfo | URL, init?: RequestInit): string | null => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!url.includes("/webhook/aquaterra-")) return null;
  if (typeof init?.body !== "string") return null;
  try {
    const body = JSON.parse(init.body) as { action?: unknown };
    return typeof body.action === "string" ? body.action : null;
  } catch {
    return null;
  }
};

let installed = false;

export function installSound() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  sound.install();

  const original = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const res = await original(input, init);
    try {
      const action = actionOf(input, init);
      const cue = action ? ACTION_CUES[action] : undefined;
      if (cue) {
        res
          .clone()
          .json()
          .then((d: { ok?: boolean; error?: string } | null) => {
            if (!d || typeof d !== "object") return;
            if (d.ok) {
              sound.play(cue);
              hapticFor(cue);
            } else if (d.error && d.error !== "session") {
              sound.play("error");
              hapticFor("error");
            }
          })
          .catch(() => undefined);
      }
    } catch {
      /* never break a request because of sound */
    }
    return res;
  };

  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0) return;
      const el = (e.target as Element | null)?.closest?.("button, a[href], [role=button], [role=tab], [role=menuitem], [role=switch], summary");
      if (!el || (el as HTMLButtonElement).disabled || el.closest("[data-silent]")) return;
      sound.play("click");
    },
    { capture: true },
  );
}

const SITE = ["/", "/login", "/terms", "/privacy", "/admin"];
const WORLD = ["/world", "/start", "/map"];

export const sceneFor = (path: string): Scene => (WORLD.includes(path) ? "world" : SITE.includes(path) ? "site" : "game");

/** Lives inside the router: music on game pages, the sea on the map, silence on the website. */
export const SoundScene = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    sound.setScene(sceneFor(pathname.replace(/\/+$/, "") || "/"));
  }, [pathname]);
  return null;
};
