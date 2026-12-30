/** The 100 Founders of 2027 on one card: the wall as it is now, how many are left, the common goals, the names, the way to the shop. */
import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, Clock, MapPin } from "lucide-react";
import { accountLocale } from "@/game/account/strings";
import Sticker from "@/game/shop/Sticker";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Language } from "@/i18n/translations";
import { drawWall, WALL } from "./art";
import { leftOf, mineOf, phaseOf, type Hundred, type HundredGift } from "./state";
import { hundredStrings } from "./strings";

/** A day of the sale as the server counts it (Sofia); `end`: the last day, not the moment after it. */
export const dayOf = (language: Language, at: number, end = false) =>
  new Date(at * 1000 - (end ? 1000 : 0)).toLocaleDateString(accountLocale(language), { day: "numeric", month: "long", timeZone: "Europe/Sofia" });

export function WallArt({ data, className = "" }: { data: Hundred | null; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = data?.wall.map((w) => w.n).join() ?? "";
  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const paint = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#101d49");
      sky.addColorStop(0.7, "#8a4a78");
      sky.addColorStop(1, "#f0a25a");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      for (let i = 0; i < 30; i++) ctx.fillRect((i * 97) % w, (i * 41) % (h * 0.5), 1.2, 1.2);
      ctx.fillStyle = "#1c6a83";
      ctx.fillRect(0, h * 0.84, w, h);
      const z = Math.min((h - 16) / (WALL.height + 10), (w - 12) / (WALL.half * 2 + 6));
      drawWall(ctx, w / 2, h - 9 * z, { taken: new Set(key ? key.split(",").map(Number) : []), night: true, zoom: z });
    };
    paint();
    const o = new ResizeObserver(paint);
    o.observe(el);
    return () => o.disconnect();
  }, [key]);
  return <canvas ref={ref} className={className} aria-hidden />;
}

const GIFT: Record<HundredGift, string> = { fireworks: "🎆", lantern: "thing:goldlantern", star: "thing:dawnstar" };

export default function HundredPanel({ data, map, children }: { data: Hundred; /** Shows the way to the wall on the map. */ map?: boolean; children?: ReactNode }) {
  const { language } = useLanguage();
  const t = hundredStrings(language);
  const phase = phaseOf(data);
  const mine = mineOf(data);
  const gold = "flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ffe25f] to-[#ff9a1a] px-4 text-center font-display text-base font-extrabold text-[#3b1d00]";
  return (
    <div className="space-y-3">
      <WallArt data={data} className="block h-48 w-full rounded-xl" />
      <div className={map ? "" : "pr-8"}>
        <h2 className="font-display text-xl font-extrabold text-amber-100">{map ? t.title : t.wall}</h2>
        <p className="mt-1 text-sm text-amber-50/90">{phase === "over" ? t.over : t.text}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-display text-lg font-extrabold tabular-nums text-amber-300">{t.left(leftOf(data), data.seats)}</span>
        {phase !== "over" && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" />{phase === "soon" ? t.from(dayOf(language, data.startsAt)) : t.until(dayOf(language, data.endsAt, true))}</span>}
      </div>
      {phase !== "over" && (
        <ul className="space-y-1.5 text-sm text-amber-50/95">
          {[...t.gets, `${data.tide.toLocaleString("en")} TIDE`].map((g) => <li key={g} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />{g}</li>)}
        </ul>
      )}
      {mine.length > 0 && (
        <div className="rounded-xl bg-amber-400/15 p-3 text-sm font-semibold text-amber-100">
          {t.mine(mine.map((w) => w.n).join(", "))}
          {mine.some((w) => w.plotId === null) && <Link to="/decor" className="ms-2 underline underline-offset-4">{t.place}</Link>}
        </div>
      )}
      {phase === "on" && (data.open ? <Link to="/shop" className={gold}>{t.buy}</Link> : <p className="text-sm text-amber-100/80">{t.busy}</p>)}
      <div>
        <h3 className="text-sm font-semibold text-amber-100">{t.goals}</h3>
        <ul className="mt-2 space-y-2">
          {data.goals.map((g) => (
            <li key={g.goal} className={`flex items-center gap-3 rounded-xl border p-2 ${g.reached ? "border-amber-300 bg-amber-300/10" : "border-white/15"}`}>
              {GIFT[g.gift].includes(":") ? <Sticker of={GIFT[g.gift]} className="h-11 w-11 shrink-0" /> : <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center text-3xl">{GIFT[g.gift]}</span>}
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2 text-xs text-amber-200/90">{t.goal(g.goal)}{g.reached ? <Check className="h-4 w-4 text-emerald-300" /> : <span className="tabular-nums">{Math.min(data.sold, g.goal)}/{g.goal}</span>}</span>
                <span className="block text-sm leading-tight">{t.gifts[g.gift]}</span>
                {!g.reached && <span className="mt-1 block h-1.5 overflow-hidden rounded bg-white/10"><span className="block h-full bg-amber-300" style={{ width: `${Math.min(100, (data.sold / g.goal) * 100)}%` }} /></span>}
              </span>
            </li>
          ))}
        </ul>
      </div>
      {data.wall.length === 0 ? phase !== "over" && <p className="text-sm text-muted-foreground">{t.nobody}</p> : (
        <ol className="flex max-h-60 flex-wrap gap-1.5 overflow-y-auto">
          {data.wall.map((w) => (
            <li key={w.n} className={`inline-flex max-w-full items-center gap-1.5 rounded-md px-2 py-1 text-xs ${w.mine ? "bg-amber-300 font-semibold text-black" : "bg-amber-400/15 text-amber-50"}`}>
              <span className={`font-mono ${w.mine ? "" : "text-amber-300"}`}>#{w.n}</span><bdi className="truncate">{w.name}</bdi>
            </li>
          ))}
        </ol>
      )}
      {map && <Link to="/world?at=wall" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20"><MapPin className="h-4 w-4 text-amber-300" />{t.see}</Link>}
      {children}
    </div>
  );
}
