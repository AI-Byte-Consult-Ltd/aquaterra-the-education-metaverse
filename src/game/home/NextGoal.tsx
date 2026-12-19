/** The one next goal from NICS, over the map: what to do now, what it gives, one button. Folds to a small pill. */
import { useState } from "react";
import { ChevronDown, Cpu, Target } from "lucide-react";
import type { GoalKey } from "./goals";
import { homeStrings } from "./strings";

const t = homeStrings("en");
const FOLD = "aquaterra-goal-folded";

export default function NextGoal({ goal, extra, onAction, className = "" }: { goal: GoalKey; extra?: string; onAction: (g: GoalKey) => void; className?: string }) {
  const [folded, setFolded] = useState(() => {
    try {
      return sessionStorage.getItem(FOLD) === goal;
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
  if (folded)
    return (
      <button
        onClick={() => fold(false)}
        className={`flex h-8 max-w-[70%] items-center gap-1.5 rounded-full border border-cyan-300/60 bg-background/85 px-3 text-xs font-semibold text-cyan-100 shadow-[0_0_14px_-4px_rgba(34,211,238,0.8)] backdrop-blur ${className}`}
      >
        <Target className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
        <span className="truncate">{g.title}</span>
      </button>
    );
  const reward = extra ?? g.reward;
  return (
    <div className={`w-[min(22rem,calc(100vw-1.5rem))] rounded-xl border border-cyan-300/50 bg-background/90 p-3 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-2 ${className}`}>
      <div className="flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/40 to-violet-500/40 shadow-[0_0_12px_rgba(34,211,238,0.5)]">
          <Cpu className="h-4.5 w-4.5 text-cyan-100" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cyan-300/90">{t.goalFrom}</div>
          <div className="text-sm font-semibold leading-tight">{g.title}</div>
          <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{g.text}</p>
        </div>
        <button onClick={() => fold(true)} aria-label="Fold" className="-mr-1 -mt-1 rounded p-1 text-muted-foreground hover:text-foreground">
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2">
        {reward && (
          <span className="min-w-0 flex-1 truncate rounded-full bg-amber-400/15 px-2.5 py-1 text-[11px] font-medium text-amber-200">
            {t.reward}: {reward}
          </span>
        )}
        <button onClick={() => onAction(goal)} className="ml-auto h-8 shrink-0 rounded-md bg-cyan-400 px-3 text-sm font-semibold text-black hover:bg-cyan-300">
          {g.cta}
        </button>
      </div>
    </div>
  );
}
