import { useState, type ComponentType, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp, Globe, Heart, LayoutGrid } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { worldStrings } from "./strings";
import { Garland, WinterMenuHead } from "@/game/winter/Festive";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

/** Colour family of a tile; matches the chips the top bar used before. */
export type MenuTone = "amber" | "emerald" | "sky" | "pink" | "indigo" | "violet" | "orange" | "cyan" | "fuchsia";

export type MenuItem = {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  tone: MenuTone;
  /** small text under the label, e.g. "64%" or "here · 1h 20m" */
  note?: string;
  /** number in a green bubble (proposals to vote on) */
  count?: number;
  /** glow: something is happening right now */
  live?: boolean;
};

/** compact: a short list of small links instead of big tiles (quieter places). */
export type MenuSection = { title: string; items: MenuItem[]; compact?: boolean };

const ALL_KEY = "aquaterra-menu-all";

const TONE: Record<MenuTone, { tile: string; icon: string }> = {
  amber: { tile: "border-amber-400/40 from-amber-400/20 hover:border-amber-300", icon: "bg-amber-400/20 text-amber-200" },
  emerald: { tile: "border-emerald-400/40 from-emerald-400/20 hover:border-emerald-300", icon: "bg-emerald-400/20 text-emerald-200" },
  sky: { tile: "border-sky-400/40 from-sky-400/20 hover:border-sky-300", icon: "bg-sky-400/20 text-sky-200" },
  pink: { tile: "border-pink-400/40 from-pink-400/20 hover:border-pink-300", icon: "bg-gradient-to-br from-rose-500/30 via-amber-400/30 to-violet-500/30 text-pink-100" },
  indigo: { tile: "border-indigo-400/40 from-indigo-400/20 hover:border-indigo-300", icon: "bg-indigo-400/20 text-indigo-200" },
  violet: { tile: "border-violet-400/40 from-violet-400/20 hover:border-violet-300", icon: "bg-violet-400/20 text-violet-200" },
  orange: { tile: "border-orange-400/40 from-orange-400/20 hover:border-orange-300", icon: "bg-orange-400/20 text-orange-200" },
  cyan: { tile: "border-cyan-400/40 from-cyan-400/20 hover:border-cyan-300", icon: "bg-cyan-400/20 text-cyan-200" },
  fuchsia: { tile: "border-fuchsia-400/40 from-fuchsia-400/20 hover:border-fuchsia-300", icon: "bg-fuchsia-400/20 text-fuchsia-200" },
};

/**
 * The world's main menu: one button in the top bar opens a panel with every
 * place in the city as a tile, grouped. Replaces the long row of chips that
 * took half the screen on small phones.
 */
const WorldMenu = ({
  label,
  title,
  subtitle,
  sections,
  first,
  top,
  alert,
  starter,
  support,
}: {
  label: string;
  title: string;
  subtitle: string;
  sections: MenuSection[];
  /** the row at the very top: what residents open most */
  first: MenuItem[];
  /** shown above the tiles: profile and balance on phones */
  top?: ReactNode;
  /** a dot on the button: something waits inside */
  alert?: boolean;
  /**
   * New residents see only these few places first; the rest open as they play
   * (or with one tap on "All places").
   */
  starter?: { title: string; items: MenuItem[]; more: (k: number) => string; less: string; note: string };
  /** "Support the world" at the end of the menu; not in the store apps. */
  support?: { label: string; onOpen: () => void };
}) => {
  const [open, setOpen] = useState(false);
  const { language, setLanguage, languages } = useLanguage();
  const [all, setAll] = useState(() => {
    try {
      return localStorage.getItem(ALL_KEY) === "1";
    } catch {
      return false;
    }
  });
  const showAll = (v: boolean) => {
    setAll(v);
    try {
      localStorage.setItem(ALL_KEY, v ? "1" : "0");
    } catch {
      /* ignore */
    }
  };
  const hidden = starter ? sections.reduce((a, x) => a + x.items.length, 0) : 0;
  const shown: MenuSection[] = [{ title: "", items: first }, ...(starter ? [{ title: starter.title, items: starter.items }, ...(all ? sections : [])] : sections)];
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        title={label}
        className="relative flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-primary/60 bg-gradient-to-r from-primary/25 to-violet-500/20 px-2.5 text-sm font-semibold text-foreground shadow-[0_0_12px_-2px_hsl(var(--primary)/0.6)] hover:border-primary"
      >
        <LayoutGrid className="h-4 w-4 text-primary" />
        <span className="hidden md:inline">{label}</span>
        {alert && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400 ring-2 ring-background" />}
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="pt-safe flex w-[88vw] max-w-sm flex-col gap-0 overflow-y-auto border-l border-primary/30 bg-background/95 p-0 backdrop-blur-xl sm:max-w-sm"
        >
          <div className="relative shrink-0 overflow-hidden border-b border-border/60 py-4 pl-4 pr-12">
            <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-primary/25 blur-3xl" />
            <div className="pointer-events-none absolute -left-12 top-2 h-28 w-28 rounded-full bg-violet-500/20 blur-3xl" />
            <Garland className="top-0" />
            <SheetTitle className="relative font-display text-lg">{title}</SheetTitle>
            <SheetDescription className="relative text-xs">{subtitle}</SheetDescription>
            {top && <div className="relative mt-3 flex flex-wrap items-center gap-2">{top}</div>}
            <WinterMenuHead />
          </div>
          <nav className="flex shrink-0 flex-col gap-4 px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {shown.map((s) => (
              <section key={s.title}>
                {s.title && <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{s.title}</h3>}
                {s.compact ? (
                  <div className="flex flex-wrap gap-1.5">
                    {s.items.map((it) => {
                      const Icon = it.icon;
                      return (
                        <Link
                          key={it.to}
                          to={it.to}
                          onClick={() => setOpen(false)}
                          className="flex h-8 items-center gap-1.5 rounded-full border border-border bg-background/60 px-2.5 text-xs font-medium text-foreground/90 hover:border-primary/60"
                        >
                          <Icon className={`h-3.5 w-3.5 ${TONE[it.tone].icon.split(" ").pop()}`} />
                          {it.label}
                          {it.note && <span className="text-muted-foreground">{it.note}</span>}
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                <div className={`grid gap-2 ${s.items.length === 4 ? "grid-cols-2" : "grid-cols-3"}`}>
                  {s.items.map((it) => {
                    const tone = TONE[it.tone];
                    const Icon = it.icon;
                    return (
                      <Link
                        key={it.to}
                        to={it.to}
                        onClick={() => setOpen(false)}
                        className={`relative flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-xl border bg-gradient-to-b to-transparent px-1 py-2 text-center transition-transform active:scale-95 ${tone.tile} ${it.live ? "animate-pulse" : ""}`}
                      >
                        <span className={`flex h-9 w-9 items-center justify-center rounded-full ${tone.icon}`}>
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                        <span className="break-words text-[11.5px] font-semibold leading-tight tracking-tight text-foreground">{it.label}</span>
                        {it.note && <span className="text-[10px] leading-none text-muted-foreground">{it.note}</span>}
                        {it.count ? (
                          <span className="absolute right-1.5 top-1.5 rounded-full bg-emerald-400 px-1.5 text-[11px] font-bold text-black">{it.count}</span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
                )}
              </section>
            ))}
            {starter && (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => showAll(!all)}
                  className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-primary/50 text-sm font-semibold text-primary hover:bg-primary/10"
                >
                  {all ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  {all ? starter.less : starter.more(hidden)}
                </button>
                {!all && <p className="text-center text-[11px] text-muted-foreground">{starter.note}</p>}
              </div>
            )}
            {support && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  support.onOpen();
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-300/50 bg-gradient-to-r from-rose-400/20 to-amber-300/10 px-3 text-sm font-semibold text-rose-100 hover:border-rose-200"
              >
                <Heart className="h-4 w-4 shrink-0 text-rose-300" />
                {support.label}
              </button>
            )}
            {/* The app opens straight on the world, without the site's top bar, so the language lives here too. */}
            <section aria-label={worldStrings(language).languageTitle}>
              <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <Globe className="h-3.5 w-3.5" />
                <span>{worldStrings(language).languageTitle}</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    lang={l.code}
                    aria-pressed={language === l.code}
                    onClick={() => setLanguage(l.code)}
                    className={`flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium ${
                      language === l.code ? "border-primary bg-primary/15 text-primary" : "border-border bg-background/60 text-foreground/90 hover:border-primary/60"
                    }`}
                  >
                    <span>{l.flag}</span>
                    {l.name}
                  </button>
                ))}
              </div>
            </section>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default WorldMenu;
