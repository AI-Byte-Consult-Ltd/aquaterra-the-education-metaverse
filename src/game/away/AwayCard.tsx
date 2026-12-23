import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, Home, MapPin, Sprout, TrendingUp, Vote, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import PlotPreview from "@/game/build/PlotPreview";
import { farmStrings, goodName } from "@/game/farm/strings";
import type { Thing } from "@/game/home/things";
import type { Built } from "@/game/world/buildings";
import type { World } from "@/game/world/generator";
import type { Away } from "./api";
import { awayStrings } from "./strings";

interface Props {
  data: Away;
  world: World;
  built: Map<number, Built>;
  things: Thing[];
  hue: number;
  /** Close the card and show this plot on the map. */
  onSee: (plotId: number) => void;
  onClose: () => void;
}

/** What changed since the last visit, shown once when a resident comes back: neighbours, votes, prices, ripe fields. */
export default function AwayCard({ data, world, built, things, hue, onSee, onClose }: Props) {
  const { language } = useLanguage();
  const t = awayStrings(language);
  const tf = farmStrings(language);
  const home = data.homes.find((h) => world.plots[h.plotId]);
  const more = data.moreHomes + data.homes.length - 1;
  const row = "flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm";
  return (
    <div className="absolute inset-0 z-40 flex items-end justify-center bg-black/55 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] animate-in fade-in md:items-center">
      <div role="dialog" aria-label={t.title} className="relative max-h-full w-full max-w-md overflow-auto rounded-2xl border border-amber-200/30 bg-[#0c1424] shadow-2xl animate-in slide-in-from-bottom-6">
        <button onClick={onClose} aria-label={t.go} className="absolute end-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white/80 hover:text-white">
          <X className="h-4 w-4" />
        </button>
        <header className="px-4 pb-3 pt-4 pe-14">
          <h2 className="font-display text-xl font-bold text-amber-100">{t.title}</h2>
          <p className="text-sm text-muted-foreground">{data.hours < 48 ? t.hours(data.hours) : t.days(Math.floor(data.hours / 24))}</p>
        </header>
        {home && (
          <button type="button" onClick={() => onSee(home.plotId)} className="group block w-full text-start">
            <PlotPreview world={world} plot={world.plots[home.plotId]} built={built} things={things} hue={hue} className="h-44 !rounded-none" />
            <span className="flex items-center gap-3 border-b border-white/10 bg-white/[0.04] px-4 py-3">
              <Home className="h-5 w-5 shrink-0 text-amber-300" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{({ land: t.settled, cottage: t.built, tower: t.tower })[home.kind](home.owner)}</span>
                <span className="block truncate text-xs text-muted-foreground">{world.plots[home.plotId].address}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-cyan-300 group-hover:underline"><MapPin className="h-3.5 w-3.5" />{t.see}</span>
            </span>
          </button>
        )}
        <div className="space-y-2 p-4">
          {more > 0 && home && <p className="px-1 text-xs text-muted-foreground">{t.more(more)}</p>}
          {data.votes.map((v) => (
            <Link key={v.title} to="/state" className={row}>
              <Vote className={`h-5 w-5 shrink-0 ${v.passed ? "text-emerald-300" : "text-slate-400"}`} />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-medium">{v.i18n?.[language]?.title ?? v.title}</span>
                {v.yes !== null && v.no !== null && <span className="text-xs text-muted-foreground">{t.votes(v.yes, v.no)}</span>}
              </span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${v.passed ? "bg-emerald-400/15 text-emerald-200" : "bg-white/10 text-slate-300"}`}>{v.passed ? t.passed : t.rejected}</span>
            </Link>
          ))}
          {data.prices.length > 0 && (
            <Link to="/farm" className={row}>
              <TrendingUp className="h-5 w-5 shrink-0 text-sky-300" />
              <span className="min-w-0 flex-1">
                <span className="mb-1 block font-medium">{t.prices}</span>
                <span className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                  {data.prices.map((p) => {
                    const up = p.now > p.was;
                    const Icon = up ? ArrowUp : ArrowDown;
                    return (
                      <span key={p.good} className="flex items-center gap-0.5">
                        {goodName(tf, p.good)}
                        <Icon className={`ms-1 h-3 w-3 ${up ? "text-emerald-300" : "text-rose-300"}`} />
                        <b className={up ? "text-emerald-300" : "text-rose-300"}>{Math.abs(Math.round((p.now / p.was - 1) * 100))}%</b>
                      </span>
                    );
                  })}
                </span>
              </span>
            </Link>
          )}
          {data.ready > 0 && (
            <Link to="/farm" className={`${row} border-emerald-300/30 bg-emerald-400/10`}>
              <Sprout className="h-5 w-5 shrink-0 text-emerald-300" />
              <span className="min-w-0 flex-1 font-medium">{t.ready(data.ready)}</span>
              <span className="shrink-0 text-xs font-semibold text-emerald-200">{t.harvest}</span>
            </Link>
          )}
          <button type="button" onClick={onClose} className="h-11 w-full rounded-lg bg-amber-300 text-sm font-semibold text-black hover:bg-amber-200">{t.go}</button>
        </div>
      </div>
    </div>
  );
}
