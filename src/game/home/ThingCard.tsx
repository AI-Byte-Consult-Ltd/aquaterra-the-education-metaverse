/**
 * A thing of mine tapped on the map (or in the home panel): what it is doing and what it can do,
 * one tap each. Boats sail and bring in the catch here, vehicles collect deliveries and race;
 * a trade route needs goods and a destination, so it opens the garage.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n/LanguageContext";
import { lookForScrap } from "@/game/story/scraps";
import { Home, Loader2, Move } from "lucide-react";
import { toast } from "sonner";
import { canGo, haul, sail } from "@/game/sea/api";
import { enterRace, finishRoutes } from "@/game/garage/api";
import { garageStrings } from "@/game/garage/strings";
import { seaStrings } from "@/game/sea/strings";
import { thingIcon, thingName } from "./names";
import type { HomeData } from "./useHome";
import type { Thing } from "./things";
import { homeStrings } from "./strings";
import { isPlayBuild } from "@/lib/storeBuild";

const tg = garageStrings("en");
const ts = seaStrings("en");
const t = homeStrings("en");


export default function ThingCard({
  thing,
  home,
  session,
  harbour,
  onChanged,
  onOpenHome,
  onArrange,
  compact,
}: {
  thing: Thing;
  home: HomeData;
  session: string | null;
  /** The boat lies off a shore of mine (false: it waits in the city harbour). */
  harbour?: boolean;
  onChanged: () => Promise<void> | void;
  onOpenHome?: () => void;
  onArrange?: () => void;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const now = Date.now() / 1000 + home.skew;
  const { language } = useLanguage();
  const act = async (key: string, f: () => Promise<{ ok: boolean; error?: string }>, ok: string, errors: Record<string, string>) => {
    if (!session) return;
    setBusy(key);
    const r = await f();
    setBusy(null);
    if (!r.ok) toast.error(errors[r.error ?? "network"] ?? errors.network);
    else toast.success(ok);
    if (r.ok && key === "haul") void lookForScrap(session, language, "sea");
    await onChanged();
  };
  const left = (end: number) => ts.dur(Math.max(0, end - now));
  const btn = "flex h-9 w-full items-center justify-center gap-1.5 rounded-md text-sm font-semibold disabled:opacity-50";
  const spin = (k: string, label: string) => (busy === k ? <Loader2 className="h-4 w-4 animate-spin" /> : label);

  if (thing.nft) {
    const n = thing.nft;
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2.5 pr-6">
          {n.cover ? <img src={n.cover} alt="" className="h-12 w-12 shrink-0 rounded-md object-cover" /> : <span className="text-xl">{thingIcon(thing.kind)}</span>}
          <div className="min-w-0">
            <div className="truncate font-semibold">{thing.name}</div>
            <div className="text-xs leading-snug text-muted-foreground">{t.nftCopy(n.index, n.copies)}</div>
          </div>
        </div>
        <div className={`grid gap-1.5 ${onArrange && thing.mine && !isPlayBuild ? "grid-cols-2" : "grid-cols-1"}`}>
          {/* Google Play app: no link to the Crypto.com NFT page (decision of 2026-12-13) */}
          {!isPlayBuild && <Link to="/nft" className={`${btn} bg-amber-400 text-amber-950 hover:bg-amber-300`}>✨ {t.nftOpen}</Link>}
          {onArrange && thing.mine && (
            <button onClick={onArrange} className={`${btn} border border-border hover:border-primary`}>
              <Move className="h-4 w-4" />
              {t.arrange}
            </button>
          )}
        </div>
      </div>
    );
  }
  const sea = home.sea;
  const garage = home.garage;
  const isSeaBoat = thing.group === "boat" && !!sea?.boats.find((b) => b.key === thing.kind);
  const trip = sea?.me?.trips.find((x) => x.boat === thing.kind);
  const run = garage?.me?.runs.find((r) => r.vehicle === thing.kind && !r.done);
  const vtype = garage?.vehicles.find((v) => v.key === thing.kind);
  const decor = thing.group === "decor" ? home.decor?.me?.owned.find((d) => `d:${d.id}` === thing.id) : undefined;

  let status = "";
  if (thing.group === "decor") status = decor ? `${t.placed} · ${t.bonus(decor.bonusPct)}` : t.placed;
  else if (trip) status = now >= trip.ends ? t.catchReady : t.atSea(ts.grounds[trip.ground] ?? trip.ground, left(trip.ends));
  else if (run) status = now >= run.ends ? t.delivered(run.to) : t.onRoute(run.to, left(run.ends));
  else if (thing.group === "boat") status = harbour === false ? t.noHarbour : thing.atPier ? t.moored : t.mooredShore;
  else status = t.parked;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2.5 pr-6">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/25 to-violet-500/25 text-xl">{thingIcon(thing.kind)}</span>
        <div className="min-w-0">
          <div className="truncate font-semibold">{thing.name ?? thingName(thing.kind)}</div>
          <div className="text-xs leading-snug text-muted-foreground">{status}</div>
        </div>
      </div>
      {trip && now < trip.ends && (
        <div className="h-1.5 overflow-hidden rounded bg-black/30">
          <div className="h-full bg-sky-400" style={{ width: `${Math.min(100, ((now - trip.started) / (trip.ends - trip.started)) * 100)}%` }} />
        </div>
      )}
      {run && now < run.ends && (
        <div className="h-1.5 overflow-hidden rounded bg-black/30">
          <div className="h-full bg-orange-400" style={{ width: `${Math.min(100, ((now - run.started) / (run.ends - run.started)) * 100)}%` }} />
        </div>
      )}
      {session && (
        <div className="space-y-1.5">
          {/* a boat: out to a ground it can reach, or bring the catch in */}
          {isSeaBoat && trip && now >= trip.ends && (
            <button disabled={!!busy} onClick={() => void act("haul", () => haul(session, thing.kind), t.haul, ts.errors)} className={`${btn} animate-pulse bg-amber-400 text-amber-950`}>
              🎣 {spin("haul", t.haul)}
            </button>
          )}
          {isSeaBoat && !trip && sea && (
            <>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{t.goFishing}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {sea.grounds.filter((g) => canGo(sea.boats, thing.kind, g)).map((g) => (
                  <button
                    key={g.key}
                    disabled={!!busy}
                    onClick={() => void act("s" + g.key, () => sail(session, thing.kind, g.key), t.sent(thingName(thing.kind), ts.grounds[g.key] ?? g.key), ts.errors)}
                    className="rounded-md border border-sky-400/50 bg-sky-400/10 px-2 py-1.5 text-left text-xs hover:bg-sky-400/20 disabled:opacity-50"
                  >
                    <span className="block font-semibold">{busy === "s" + g.key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : `${ts.groundIcon[g.key] ?? ""} ${ts.grounds[g.key] ?? g.key}`}</span>
                    <span className="block text-[10.5px] text-muted-foreground">{ts.groundNote(g.hours, g.fuel, g.findPct)}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          {/* a vehicle (or the yacht): deliveries, routes, the race */}
          {!isSeaBoat && thing.group !== "decor" && (
            <>
              {run && now >= run.ends && (
                <button disabled={!!busy} onClick={() => void act("done", () => finishRoutes(session), t.collect, tg.errors)} className={`${btn} animate-pulse bg-amber-400 text-amber-950`}>
                  💰 {spin("done", t.collect)}
                </button>
              )}
              {!run && (
                <Link to="/garage?tab=routes" className={`${btn} bg-orange-500 text-white hover:bg-orange-400`}>
                  🚚 {t.planRoute}
                </Link>
              )}
              {vtype?.races && garage?.me && !garage.me.entry && !run && (
                <button
                  disabled={!!busy}
                  onClick={() => void act("race", () => enterRace(session, thing.kind), t.race, tg.errors)}
                  className={`${btn} border border-orange-400/60 text-orange-200 hover:bg-orange-400/10`}
                >
                  🏁 {spin("race", `${t.race} · ${garage.rules.raceFee} TIDE`)}
                </button>
              )}
              {garage?.me?.entry === thing.kind && <p className="text-xs text-orange-200">🏁 {t.raced}</p>}
            </>
          )}
          <div className={`grid gap-1.5 ${onOpenHome && onArrange ? "grid-cols-2" : "grid-cols-1"}`}>
            {onOpenHome && !compact && (
              <button onClick={onOpenHome} className={`${btn} border border-border hover:border-primary`}>
                <Home className="h-4 w-4" />
                {t.openHome}
              </button>
            )}
            {onArrange && !thing.away && (
              <button onClick={onArrange} className={`${btn} border border-border hover:border-primary`}>
                <Move className="h-4 w-4" />
                {t.arrange}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
