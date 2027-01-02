import { Link } from "react-router-dom";
import { Bot, Check, Circle, ClipboardList, Compass, Flame, Gift, Hammer, Package, Sparkles, Sprout, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { farmStrings, goodName } from "@/game/farm/strings";
import { firstDayStrings } from "@/game/firstday/strings";
import type { Briefing as BriefingData } from "./api";
import { projectStrings } from "./strings";
import { isleStrings } from "./isleStrings";
import { SIGNAL } from "@/game/world/signalIsle";

const KEY = (email: string) => `aquaterra-briefing:${email}`;

/** Was today's briefing (UTC day from the server) already shown to this resident on this device? */
export const briefingSeen = (email: string, day: string): boolean => {
  try {
    return localStorage.getItem(KEY(email)) === day;
  } catch {
    return false;
  }
};
export const markBriefingSeen = (email: string, day: string) => {
  try {
    localStorage.setItem(KEY(email), day);
  } catch {
    /* private mode: the briefing shows again next time */
  }
};

/**
 * Morning briefing of NICS AI on the world map: the day streak, first steps for newcomers,
 * and up to three things worth doing today (a city order, the quests, the bridge, a harvest).
 */
const Briefing = ({ data, gift, onClose }: { data: BriefingData; /** The firefly tree of the second chest: waiting, or got today. */ gift?: "next" | "got"; onClose: () => void }) => {
  const { language } = useLanguage();
  const t = projectStrings(language);
  const tb = t.brief;
  const tf = farmStrings(language);
  const tfirst = firstDayStrings(language);
  const newcomer = !(data.steps.plot && data.steps.grow && data.steps.city);
  const tasks: { icon: typeof Bot; text: string; to: string }[] = [];
  if (data.ready > 0) tasks.push({ icon: Sprout, text: tb.ready(data.ready), to: "/farm" });
  if (data.order) tasks.push({ icon: ClipboardList, text: tb.order(data.order.left, goodName(tf, data.order.good), data.order.have), to: "/orders" });
  if (data.questsLeft > 0) tasks.push({ icon: Sparkles, text: tb.quests(data.questsLeft), to: "/quests" });
  if (data.project) tasks.push({ icon: Hammer, text: (data.project.key === SIGNAL ? isleStrings(language).brief : tb.project)(Math.floor(data.project.pct * 100), data.project.canGive), to: "/projects" });

  return (
    <div
      role="dialog"
      aria-label={tb.label}
      className="absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-30 max-h-[60dvh] overflow-auto rounded-xl border border-cyan-300/40 bg-background/95 p-4 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-4 md:inset-x-auto md:bottom-6 md:left-1/2 md:w-[28rem] md:-translate-x-1/2"
    >
      <button onClick={onClose} aria-label={tb.close} className="absolute end-3 top-3 rounded-md p-0.5 text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" />
      </button>
      <div className="mb-2 flex items-center gap-2 pr-6 text-xs">
        <Bot className="h-4 w-4 text-cyan-300" />
        <span className="font-semibold uppercase tracking-wide text-cyan-300">{tb.label}</span>
        <span className="ml-auto flex items-center gap-1 rounded-full bg-orange-400/15 px-2 py-0.5 font-semibold text-orange-200">
          <Flame className="h-3.5 w-3.5" />
          {tb.streak(data.streak.days, data.streak.best)}
        </span>
      </div>
      <p className="font-display text-base font-bold">{tb.hello(t.ranks[data.rank].name)}</p>
      {data.streak.weekDay != null && (
        <div className="mt-2 rounded-lg border border-orange-300/30 bg-orange-400/10 px-2.5 py-2 text-xs">
          {data.streak.prize != null ? (
            <p className="flex items-center gap-1.5 font-semibold text-amber-200">
              <Gift className="h-4 w-4 shrink-0" />
              {data.streak.prize > 0 ? tb.weekPaid(data.streak.prize) : tb.weekEmpty}
            </p>
          ) : (
            <>
              <div className="flex gap-1" aria-hidden>
                {Array.from({ length: 7 }, (_, i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full ${i < (data.streak.weekDay ?? 0) ? "bg-orange-300" : "bg-white/15"}`} />
                ))}
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-orange-100">
                <Gift className="h-3.5 w-3.5 shrink-0" />
                {tb.week(data.streak.weekDay, data.streak.nextPrize ?? 0)}
              </p>
            </>
          )}
          {data.streak.chest != null && data.streak.chestDay != null && (
            <div className="mt-1.5 flex items-start gap-2 rounded-md bg-amber-400/15 px-2 py-1.5">
              <Package className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-semibold text-amber-100">{tb.chest(data.streak.chest, data.streak.chestDay)}</p>
                {gift === "got" && <Link to="/decor" className="block font-semibold text-emerald-200 underline-offset-2 hover:underline">🌳 {tfirst.gotGift}</Link>}
                {data.streak.chestTomorrow != null && <p className="text-[11px] text-amber-100/80">{tb.chestTomorrow(data.streak.chestTomorrow)}</p>}
                {gift === "next" && <p className="text-[11px] text-amber-100/80">{tfirst.gift}</p>}
              </div>
            </div>
          )}
          {data.streak.districts != null && data.streak.districts > 0 && (
            <p className="mt-1 flex items-center gap-1.5 text-cyan-100">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              {tb.explorer(data.streak.explored ?? 0, data.streak.districts, data.streak.explorePrize ?? 0)}
            </p>
          )}
        </div>
      )}
      {newcomer ? (
        <>
          <p className="mt-1 text-sm text-muted-foreground">{tb.goal}</p>
          <h3 className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tb.firstSteps}</h3>
          <ul className="mt-1 space-y-1 text-sm">
            {(["plot", "grow", "city"] as const).map((k) => (
              <li key={k} className={`flex items-center gap-2 ${data.steps[k] ? "text-emerald-300 line-through decoration-emerald-300/50" : ""}`}>
                {data.steps[k] ? <Check className="h-4 w-4 shrink-0" /> : <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />}
                {tb.step[k]}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-1 text-sm text-muted-foreground">{t.ranks[data.rank].next}</p>
      )}
      <h3 className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tb.today}</h3>
      {tasks.length === 0 ? <p className="mt-1 text-sm text-muted-foreground">{tb.allDone}</p> : (
        <ul className="mt-1 space-y-1.5">
          {tasks.slice(0, 3).map(({ icon: Icon, text, to }) => (
            <li key={to}>
              <Link to={to} className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-2 text-sm hover:border-cyan-300">
                <Icon className="h-4 w-4 shrink-0 text-cyan-300" />
                <span className="min-w-0 flex-1">{text}</span>
                <span className="text-xs font-semibold text-cyan-300">{tb.open} →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Briefing;
