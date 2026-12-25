/** What lies over the map folds away on a phone: the news into a bell, the map buttons into one button. */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Bell, ChevronUp, SlidersHorizontal } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLanguage } from "@/i18n/LanguageContext";
import { overlayStrings } from "./overlayStrings";

/** How long news and a new goal stay open by themselves. */
export const PEEK_MS = 5000;

/** Calls onAway for a tap anywhere outside of the element, the map included. */
export function useTapAway(ref: RefObject<HTMLElement | null>, on: boolean, onAway: () => void) {
  const away = useRef(onAway);
  away.current = onAway;
  useEffect(() => {
    if (!on) return;
    const tap = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) away.current();
    };
    window.addEventListener("pointerdown", tap, true);
    return () => window.removeEventListener("pointerdown", tap, true);
  }, [ref, on]);
}

const round = "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-background/85 shadow-lg backdrop-blur";

// the news opens by itself once per visit, not each time the map comes back
let peeked = false;

/** The pills with news. On a phone they show for a moment and fold into a bell with their number. */
export function NewsStack({ children }: { children: ReactNode }) {
  const phone = useIsMobile();
  const t = overlayStrings(useLanguage().language);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(!peeked);
  // some pills decide by themselves whether they show, so the number is read from the page
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const read = () => setCount(el.childElementCount);
    read();
    const seen = new MutationObserver(read);
    seen.observe(el, { childList: true });
    return () => seen.disconnect();
  }, []);
  const any = count > 0;
  useEffect(() => {
    if (!phone || !any || peeked) return;
    const id = window.setTimeout(() => {
      peeked = true;
      setOpen(false);
    }, PEEK_MS);
    return () => window.clearTimeout(id);
  }, [phone, any]);
  const fold = () => {
    peeked = true;
    setOpen(false);
  };
  useTapAway(box, phone && open && any, fold);
  const shown = !phone || open;
  return (
    <div ref={box} className="pointer-events-none absolute left-3 top-[4.25rem] z-10 flex max-w-[calc(100%-5rem)] flex-col items-start gap-2 [&>*]:pointer-events-auto">
      {phone && any && (
        <button onClick={() => (open ? fold() : setOpen(true))} aria-expanded={open} aria-label={`${t.news}: ${count}`} title={t.news} className={`${round} border-amber-300/70 text-amber-200`}>
          {open ? <ChevronUp className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
          {!open && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-300 px-1 text-[11px] font-bold tabular-nums text-black">{count}</span>}
        </button>
      )}
      <div ref={list} onClick={phone ? fold : undefined} className={shown ? "flex max-w-full flex-col items-start gap-2 animate-in fade-in" : "hidden"}>
        {children}
      </div>
    </div>
  );
}

/** The column of map buttons. A phone shows one button; the column opens under it. */
export function MapTools({ children }: { children: ReactNode }) {
  const phone = useIsMobile();
  const t = overlayStrings(useLanguage().language);
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useTapAway(box, phone && open, () => setOpen(false));
  return (
    <div ref={box} className="absolute right-3 top-3 z-10 flex flex-col items-center gap-1.5">
      {phone && (
        <button onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={t.tools} title={t.tools} className={`${round} ${open ? "border-primary" : "border-border"}`}>
          {open ? <ChevronUp className="h-5 w-5" /> : <SlidersHorizontal className="h-5 w-5" />}
        </button>
      )}
      {(!phone || open) && children}
    </div>
  );
}
