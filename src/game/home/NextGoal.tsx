/** The one next goal from NICS, over the map: what to do now, what it gives, one button. Folds to a small pill. */
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Cpu, Target } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLanguage } from "@/i18n/LanguageContext";
import { PEEK_MS, useTapAway } from "@/game/world/Overlay";
import type { GoalKey } from "./goals";
import { STEP_OF_GOAL, type FirstSteps } from "./firstSteps";
import { homeStrings } from "./strings";

const FOLD = "aquaterra-goal-folded";
/** The last goal that a phone has already shown in full. */
const SEEN = "aquaterra-goal-seen";

const seenOnPhone = (goal: GoalKey) => {
  try {
    return window.innerWidth < 768 && localStorage.getItem(SEEN) === goal;
  } catch {
    return false;
  }
};

export default function NextGoal({ goal, title, text, extra, steps, onAction, className = "" }: {
  goal: GoalKey; /** Instead of the usual words of the goal. */ title?: string; text?: string; extra?: string; steps?: FirstSteps | null; onAction: (g: GoalKey) => void; className?: string;
}) {
  const { language } = useLanguage();
  const t = homeStrings(language);
  const [folded, setFolded] = useState(() => {
    try {
      return sessionStorage.getItem(FOLD) === goal || seenOnPhone(goal);
    } catch {
      return false;
    }
  });
  const g = t.goals[goal];
  const fold = (v: boolean) => {
    setFolded(v);
    try {
      if (v) sessionStorage.setItem(FOLD, goal);
      else sessionStorage.removeItem(FOLD);
    } catch {
      /* ignore */
    }
  };
  // on a phone a new goal shows for a moment and folds; a tap on the map folds it too
  const phone = useIsMobile();
  const card = useRef<HTMLDivElement>(null);
  const byHand = useRef(false);
  useEffect(() => {
    if (!phone || folded) return;
    try {
      localStorage.setItem(SEEN, goal);
    } catch {
      /* ignore */
    }
    if (byHand.current) return;
    const id = window.setTimeout(() => setFolded(true), PEEK_MS);
    return () => window.clearTimeout(id);
  }, [phone, folded, goal]);
  useTapAway(card, phone && !folded, () => setFolded(true));
  if (folded)
    return (
      <button
        onClick={() => {
          byHand.current = true;
          fold(false);
        }}
        className={`flex h-11 max-w-full md:h-8 items-center gap-1.5 rounded-full border border-cyan-300/60 bg-background/85 px-3 text-xs font-semibold text-cyan-100 shadow-[0_0_14px_-4px_rgba(34,211,238,0.8)] backdrop-blur ${className}`}
      >
        <Target className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
        <span className="truncate">{title ?? g.title}</span>
      </button>
    );
  const reward = extra ?? g.reward;
  // the first-steps strip: the bonus NICS pays once for each (checked and paid by the server)
  const showSteps = !!steps && !steps.finished;
  const stepKey = STEP_OF_GOAL[goal];
  const step = stepKey && showSteps ? steps.steps.find((x) => x.step === stepKey && !x.paid) : undefined;
  return (
    <div ref={card} className={`absolute bottom-full left-0 z-10 mb-2 w-[min(22rem,calc(100vw-1.5rem))] md:static md:mb-0 rounded-xl border border-cyan-300/50 bg-background/90 p-3 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-2 ${className}`}>
      <div className="flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/40 to-violet-500/40 shadow-[0_0_12px_rgba(34,211,238,0.5)]">
          <Cpu className="h-4.5 w-4.5 text-cyan-100" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cyan-300/90">{showSteps ? t.firstSteps : t.goalFrom}</div>
          <div className="text-sm font-semibold leading-tight">{title ?? g.title}</div>
          <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{text ?? g.text}</p>
        </div>
        <button onClick={() => fold(true)} aria-label={t.fold} title={t.fold} className="-mr-1 -mt-1 rounded p-1 text-muted-foreground hover:text-foreground">
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>
      {showSteps && (
        <ol className="mt-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${steps.steps.length}, minmax(0, 1fr))` }} aria-label={t.firstSteps}>
          {steps.steps.map((x) => {
            const now = x.step === stepKey && !x.paid;
            return (
              <li key={x.step} className="flex flex-col items-center gap-0.5">
                <span
                  className={`flex h-5 min-w-[1.75rem] items-center justify-center rounded-full border px-1 text-[10px] tabular-nums ${
                    x.paid ? "border-emerald-400 bg-emerald-400/25 text-emerald-200" : now ? "border-cyan-300 bg-cyan-400/20 text-cyan-100" : "border-border text-muted-foreground"
                  }`}
                >
                  {x.paid ? <Check className="h-3 w-3" /> : x.amount}
                </span>
                <span className={`max-w-full truncate text-[9.5px] ${now ? "text-cyan-100" : "text-muted-foreground"}`}>{t.steps[x.step]}</span>
              </li>
            );
          })}
        </ol>
      )}
      {step && <div className="mt-1.5 text-[11px] font-medium text-emerald-300">{t.stepBonus(step.amount)}</div>}
      <div className="mt-2 flex items-center gap-2">
        {reward && (
          <span className="min-w-0 flex-1 truncate rounded-full bg-amber-400/15 px-2.5 py-1 text-[11px] font-medium text-amber-200">
            {t.reward}: {reward}
          </span>
        )}
        <button onClick={() => onAction(goal)} className="ml-auto h-8 shrink-0 rounded-md bg-cyan-400 px-3 text-sm font-semibold text-black hover:bg-cyan-300">
          {title ?? g.cta}
        </button>
      </div>
    </div>
  );
}
