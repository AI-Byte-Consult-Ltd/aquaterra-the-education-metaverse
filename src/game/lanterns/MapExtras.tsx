/** Small things over the map: the way home, the news of a neighbour, and the view from the bench on the pier. */
import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { ChevronRight, Home, Lamp } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Plot } from "@/game/world/generator";
import type { WorldRenderer } from "@/game/world/renderer";
import { lanternStrings } from "./strings";
import { setSeated } from "./seat";

/** Zoomed in with my home out of the screen: a button at the edge on its side. A tap flies there. */
export function HomeArrow({ home, renderer, onGo }: { home: Plot; renderer: RefObject<WorldRenderer | null>; onGo: () => void }) {
  const { language } = useLanguage();
  const [at, setAt] = useState<{ x: number; y: number; deg: number } | null>(null);
  useEffect(() => {
    const look = () => setAt((was) => {
      const now = renderer.current?.wayTo(home) ?? null;
      return was && now && Math.abs(was.x - now.x) < 1 && Math.abs(was.y - now.y) < 1 ? was : now;
    });
    look();
    const id = window.setInterval(look, 120);
    return () => window.clearInterval(id);
  }, [home, renderer]);
  if (!at) return null;
  const label = lanternStrings(language).goHome;
  return (
    <button onClick={onGo} aria-label={label} title={label} style={{ left: at.x, top: at.y }}
      className="absolute z-[6] flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-amber-300/70 bg-background/90 text-amber-200 shadow-lg backdrop-blur transition-[left,top] duration-150 hover:bg-amber-300/20">
      <Home className="h-5 w-5" />
      <span className="pointer-events-none absolute inset-0" style={{ transform: `rotate(${at.deg}deg)` }}>
        <ChevronRight className="absolute -right-[18px] top-1/2 h-5 w-5 -translate-y-1/2" strokeWidth={3.5} />
      </span>
    </button>
  );
}

export function NeighbourPill({ district, onClick }: { district: string; onClick: () => void }) {
  const { language } = useLanguage();
  return (
    <button onClick={onClick} className="flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border border-amber-300/70 bg-background/90 px-3 py-1.5 text-start text-sm font-semibold text-amber-100 shadow-lg backdrop-blur">
      <Lamp className="h-4 w-4 shrink-0 text-amber-300" />
      <span className="min-w-0">{lanternStrings(language).newNeighbour(district)}</span>
    </button>
  );
}

export function BenchBar({ lit, home, text, children, onStand }: { lit: number; home: boolean; /** Instead of the usual line. */ text?: string; children?: ReactNode; onStand: () => void }) {
  const { language } = useLanguage();
  const t = lanternStrings(language);
  useEffect(() => {
    setSeated(true);
    return () => setSeated(false);
  }, []);
  return (
    <div className="absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-amber-300/50 bg-background/90 p-3 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-4">
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-amber-100">{lit ? t.lit(lit) : t.none}</div>
        <div className="text-xs leading-snug text-muted-foreground">{text ?? (home ? t.sitHome : t.sitText)}</div>
      </div>
      {children}
      <button onClick={onStand} className="h-11 shrink-0 rounded-md bg-amber-300 px-4 text-sm font-semibold text-black hover:bg-amber-200">{t.stand}</button>
    </div>
  );
}
