import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Choice } from "@/components/Choice";
import type { OwnedPlot } from "@/game/economy/api";
import { stepWords } from "@/game/ui/stepWords";
import { useLanguage } from "@/i18n/LanguageContext";
import { byPlace } from "./plotPath";

/** From one plot of mine to the next, or to any of them from the list, without a way back through the menu. */
export default function PlotStepper({ plots, current, label, onGo }: { plots: OwnedPlot[]; current: number; label: string; onGo: (plot: OwnedPlot) => void }) {
  const { language } = useLanguage();
  const w = stepWords(language);
  const sorted = useMemo(() => [...plots].sort(byPlace), [plots]);
  const at = sorted.findIndex((p) => p.id === current);
  if (at < 0 || sorted.length < 2) return null;
  const step = (by: number) => onGo(sorted[(at + by + sorted.length) % sorted.length]);
  const arrow = "flex h-10 w-11 shrink-0 items-center justify-center rounded-md border border-amber-300/50 text-amber-100 hover:bg-amber-300/10 active:bg-amber-300/20";
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" aria-label={w.prev} onClick={() => step(-1)} className={arrow}><ChevronLeft className="h-5 w-5 rtl:rotate-180" /></button>
      <Choice
        value={current} aria-label={`${label} · ${at + 1}/${sorted.length}`}
        onChange={(e) => {
          const p = sorted.find((x) => String(x.id) === e.target.value);
          if (p) onGo(p);
        }}
        className="h-10 min-w-0 flex-1 rounded-md border border-border bg-background px-2.5 text-sm"
      >
        {sorted.map((p, i) => <option key={p.id} value={p.id} data-note={`${p.district} · ${i + 1}/${sorted.length}`}>{p.address}</option>)}
      </Choice>
      <button type="button" aria-label={w.next} onClick={() => step(1)} className={arrow}><ChevronRight className="h-5 w-5 rtl:rotate-180" /></button>
    </div>
  );
}
