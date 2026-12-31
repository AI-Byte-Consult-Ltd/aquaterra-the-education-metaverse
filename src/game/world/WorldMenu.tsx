import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp, Globe, LayoutGrid } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { worldStrings } from "./strings";
import { Garland, WinterMenuHead } from "@/game/winter/Festive";
import { placePicture } from "@/game/shop/art/places";
import Sticker from "@/game/shop/Sticker";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

/** Colour family of a tile; matches the chips the top bar used before. */
export type MenuTone = "amber" | "emerald" | "sky" | "pink" | "indigo" | "violet" | "orange" | "cyan" | "fuchsia";

export type MenuItem = {
  to: string;
  label: string;
  tone: MenuTone;
  /** small text under the label, e.g. "64%" or "here · 1h 20m" */
  note?: string;
  /** number in a green bubble (proposals to vote on) */
  count?: number;
  /** glow: something is happening right now */
  live?: boolean;
};

export type MenuSection = { title: string; items: MenuItem[] };

const ALL_KEY = "aquaterra-menu-all";

/** The sky behind the picture on a tile. */
const TONE: Record<MenuTone, string> = {
  amber: "from-[#ffe08a] to-[#fff6d8]",
  emerald: "from-[#8fe3b4] to-[#e6faee]",
  sky: "from-[#8fd0fb] to-[#e5f5ff]",
  pink: "from-[#ffb3d1] to-[#ffeef6]",
  indigo: "from-[#a9b6ff] to-[#edf0ff]",
  violet: "from-[#cdb2ff] to-[#f4edff]",
  orange: "from-[#ffc08a] to-[#fff0e0]",
  cyan: "from-[#86e3ee] to-[#e4fafd]",
  fuchsia: "from-[#f0aef8] to-[#fdeeff]",
};

/** A word that would break in the middle on a narrow tile at the usual size. */
const longWord = (label: string) => label.split(/[\s-]+/).some((w) => w.length > 10);

/** A place of the city as a picture with its name under it; the look of the cards of the shop. */
const Tile = ({ it, wide, row, onGo }: { it: MenuItem; wide: boolean; row?: boolean; onGo: () => void }) => (
  <Link
    to={it.to}
    onClick={onGo}
    className={`${row ? "col-span-2 " : ""}relative flex min-w-0 flex-col rounded-2xl border-[2.5px] border-[#17203a] bg-white text-center shadow-[0_4px_0_rgba(5,12,32,0.55)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300`}
  >
    <span className={`flex items-end justify-center rounded-t-[13px] bg-gradient-to-b px-1.5 pb-0.5 pt-2 ${wide ? "h-[92px]" : "h-[76px]"} ${TONE[it.tone]}`}>
      <Sticker of={placePicture(it.to)} className="h-full w-full" />
    </span>
    <span className="flex min-h-9 flex-1 flex-col items-center justify-center rounded-b-[13px] px-1 py-1">
      <span className={`w-full break-words font-display font-extrabold leading-[1.1] text-[#1450b8] ${wide ? "text-sm" : longWord(it.label) ? "text-[10px] tracking-tight" : "text-[11.5px]"}`}>{it.label}</span>
      {it.note && <span className="mt-0.5 text-[10px] font-semibold leading-tight text-[#0b7a4b]">{it.note}</span>}
    </span>
    {it.live && <span className="absolute -left-1 -top-1 h-3.5 w-3.5 animate-pulse rounded-full border-2 border-[#17203a] bg-emerald-400" />}
    {it.count ? <span className="absolute -right-1.5 -top-2 min-w-6 rounded-full border-2 border-[#17203a] bg-rose-500 px-1.5 text-xs font-extrabold leading-5 text-white">{it.count}</span> : null}
  </Link>
);

/**
 * The world's main menu: one button in the top bar opens a panel with every
 * place in the city as a picture, grouped. Replaces the long row of chips that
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
          className="pt-safe flex w-[88vw] max-w-sm flex-col gap-0 overflow-y-auto border-l-[2.5px] border-[#17203a] bg-gradient-to-b from-[#0f4c81] via-[#0c2f5c] to-[#081a38] p-0 text-white sm:max-w-sm"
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
          <nav className="flex shrink-0 flex-col gap-6 px-4 pt-5 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {shown.map((s, k) => {
              // The favourites on top are always large; with an odd number the first one takes a whole row.
              const wide = k === 0 || s.items.length === 4;
              const lead = k === 0 && s.items.length % 2 === 1;
              return (
                <section key={s.title}>
                  {s.title && <h3 className="mb-2.5 font-display text-lg font-extrabold leading-tight text-white">{s.title}</h3>}
                  <div className={`grid gap-x-2.5 gap-y-3 ${wide ? "grid-cols-2" : "grid-cols-3"}`}>
                    {s.items.map((it, i) => <Tile key={it.to} it={it} wide={wide} row={lead && i === 0} onGo={() => setOpen(false)} />)}
                  </div>
                </section>
              );
            })}
            {starter && (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => showAll(!all)}
                  className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border-2 border-white/40 bg-white/10 text-sm font-bold text-white hover:bg-white/20"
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
                className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl border-[2.5px] border-[#17203a] bg-gradient-to-b from-[#ffd95e] to-[#ff9f1c] px-3 font-display font-extrabold text-[#3b1d00] shadow-[0_4px_0_rgba(5,12,32,0.55),inset_0_-3px_0_rgba(150,70,0,0.35)]"
              >
                <Sticker of="place:support" className="h-10 w-10 shrink-0" />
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
