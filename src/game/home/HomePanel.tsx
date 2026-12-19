/**
 * "Home" in the plot window: everything that stands on the plot, each with its actions right here
 * (sail, bring in the catch, collect a delivery, race, move it), and arrange mode for the plan view.
 * On a neighbour's plot: their things, a like and the guestbook.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { Car, ChevronDown, Fish, Flower2, Home, Move, RotateCcw } from "lucide-react";
import type { Plot } from "@/game/world/generator";
import type { PlotOwner } from "@/game/economy/EconomyContext";
import type { Thing } from "./things";
import type { HomeData } from "./useHome";
import ThingCard from "./ThingCard";
import { thingIcon, thingName } from "./names";
import VisitPanel from "./VisitPanel";
import { homeStrings } from "./strings";

const t = homeStrings("en");

export default function HomePanel({
  plot,
  things,
  home,
  session,
  yours,
  owner,
  arranging,
  moving,
  onArrangeToggle,
  onMove,
  onReset,
  onChanged,
}: {
  plot: Plot;
  things: Thing[];
  home: HomeData;
  session: string | null;
  yours: boolean;
  owner: PlotOwner | null;
  arranging: boolean;
  moving: string | null;
  onArrangeToggle: () => void;
  onMove: (id: string) => void;
  onReset: () => void;
  onChanged: () => Promise<void> | void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  if (!yours)
    return owner ? (
      <VisitPanel plotId={plot.id} owner={owner.name} things={things} session={session} onSignIn={() => (window.location.href = "/login")} />
    ) : null;
  const mine = things.filter((x) => x.mine);
  const movable = mine.filter((x) => x.group !== "boat" && !x.away);
  return (
    <section className="space-y-2 rounded-xl border border-cyan-400/40 bg-gradient-to-b from-cyan-400/10 to-transparent p-3">
      <div className="flex items-center gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-cyan-100">
          <Home className="h-4 w-4 text-cyan-300" />
          {t.yourHome}
        </h3>
        {movable.length > 0 && (
          <button
            onClick={onArrangeToggle}
            aria-pressed={arranging}
            className={`ml-auto flex h-7 items-center gap-1 rounded-md border px-2 text-xs font-semibold ${arranging ? "border-cyan-300 bg-cyan-400 text-black" : "border-cyan-400/50 text-cyan-200 hover:bg-cyan-400/10"}`}
          >
            <Move className="h-3.5 w-3.5" />
            {arranging ? t.arrangeDone : t.arrange}
          </button>
        )}
      </div>
      {arranging && (
        <div className="space-y-1 rounded-md bg-cyan-400/10 p-2 text-xs text-cyan-100">
          <p>{t.arrangeHint}</p>
          <button onClick={onReset} className="flex items-center gap-1 text-cyan-300 underline">
            <RotateCcw className="h-3 w-3" />
            {t.arrangeReset}
          </button>
        </div>
      )}
      {mine.length === 0 ? (
        <>
          <p className="text-xs leading-snug text-muted-foreground">{t.nothingHere}</p>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            <Link to="/garage" className="flex h-9 items-center justify-center gap-1 rounded-md border border-orange-400/50 text-orange-200 hover:bg-orange-400/10">
              <Car className="h-3.5 w-3.5" />
              {t.shop.vehicle}
            </Link>
            <Link to="/sea" className="flex h-9 items-center justify-center gap-1 rounded-md border border-sky-400/50 text-sky-200 hover:bg-sky-400/10">
              <Fish className="h-3.5 w-3.5" />
              {t.shop.boat}
            </Link>
            <Link to="/decor" className="flex h-9 items-center justify-center gap-1 rounded-md border border-pink-400/50 text-pink-200 hover:bg-pink-400/10">
              <Flower2 className="h-3.5 w-3.5" />
              {t.shop.decor}
            </Link>
          </div>
        </>
      ) : (
        <ul className="space-y-1.5">
          {mine.map((x) => (
            <li key={x.id} className={`rounded-lg border bg-background/60 ${moving === x.id ? "border-cyan-300" : "border-border"}`}>
              <button onClick={() => (arranging && x.group !== "boat" && !x.away ? onMove(x.id) : setOpen(open === x.id ? null : x.id))} className="flex w-full items-center gap-2 px-2.5 py-2 text-left text-sm">
                <span className="text-lg leading-none">{thingIcon(x.kind)}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{x.name ?? thingName(x.kind)}</span>
                {x.ready && <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />}
                {x.away && !x.ready && <span className="text-[11px] text-muted-foreground">{x.away.kind === "fish" ? "🎣" : "🛣️"}</span>}
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open === x.id ? "rotate-180" : ""}`} />
              </button>
              {open === x.id && (
                <div className="border-t border-border px-2.5 py-2">
                  <ThingCard thing={x} home={home} session={session} onChanged={onChanged} onArrange={x.group !== "boat" ? () => onMove(x.id) : undefined} compact />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
