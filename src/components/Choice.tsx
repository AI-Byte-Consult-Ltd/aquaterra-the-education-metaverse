import { Children, Fragment, isValidElement, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { Drawer } from "vaul";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Language } from "@/i18n/translations";
import { cn } from "@/lib/utils";

const FIND: Partial<Record<Language, string>> = {
  en: "Search", vi: "Tìm kiếm", zh: "搜尋", id: "Cari", fr: "Rechercher", it: "Cerca", de: "Suchen", ar: "بحث", bg: "Търсене",
  es: "Buscar", pt: "Buscar", ja: "検索", ko: "검색", tr: "Ara", th: "ค้นหา",
};
/** Lists longer than this get a search box. */
const SEARCH_FROM = 12;

export interface ChoiceItem { value: string; label: string; icon?: string; note?: string; mark?: boolean; disabled?: boolean; group?: string }

interface OptionProps { value?: string | number; children?: ReactNode; disabled?: boolean; label?: string; "data-icon"?: string; "data-note"?: string; "data-mark"?: boolean }

const text = (node: ReactNode): string =>
  Children.toArray(node).map((x) => (isValidElement(x) ? text((x as ReactElement<{ children?: ReactNode }>).props.children) : String(x))).join("");

/** The options of a list, read from the same <option> and <optgroup> children a <select> takes. */
export function choiceItems(children: ReactNode, group?: string): ChoiceItem[] {
  return Children.toArray(children).flatMap((x) => {
    if (!isValidElement(x)) return [];
    const p = (x as ReactElement<OptionProps>).props;
    if (x.type === "optgroup") return choiceItems(p.children, p.label);
    if (x.type === Fragment) return choiceItems(p.children, group);
    const label = text(p.children).trim();
    return [{ value: String(p.value ?? label), label, icon: p["data-icon"] || undefined, note: p["data-note"] || undefined, mark: !!p["data-mark"], disabled: !!p.disabled, group }];
  });
}

/**
 * A list to choose from: a drop-in for <select> that opens a sheet from the bottom of the screen.
 * Options with `data-icon` become a grid of large icons, the others a list of large rows.
 * `data-note` is the small second text, `data-mark` puts ✨ in the corner.
 *
 * With `iconOnly` the button shows only the icon and the grid leaves the names out: `footer` tells about the chosen
 * one. With a `footer` the sheet stays open after a tap, so the footer can act on the choice.
 */
export function Choice({ value, onChange, children, className, disabled, required, id, title, iconOnly, footer, "aria-label": aria }: {
  value: string | number | undefined; onChange: (e: { target: { value: string } }) => void; children: ReactNode;
  className?: string; disabled?: boolean; required?: boolean; id?: string; title?: string; iconOnly?: boolean;
  footer?: (close: () => void) => ReactNode; "aria-label"?: string;
}) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false); // the sheet is built on the first tap: a farm page can hold hundreds of lists
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const items = useMemo(() => choiceItems(children), [children]);
  const now = String(value ?? "");
  const current = items.find((x) => x.value === now) ?? items[0];
  const real = items.filter((x) => x.value !== "");
  const grid = real.length > 0 && real.every((x) => x.icon);
  const q = query.trim().toLowerCase();
  const shown = q ? real.filter((x) => `${x.label} ${x.note ?? ""}`.toLowerCase().includes(q)) : grid ? real : items;
  const heading = aria ?? title;

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const f = requestAnimationFrame(() => box.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" }));
    return () => cancelAnimationFrame(f);
  }, [open]);

  const choose = (v: string) => {
    if (!footer) setOpen(false);
    if (v !== now) onChange({ target: { value: v } });
  };

  return (
    <>
      <button
        type="button" id={id} title={title} disabled={disabled} aria-haspopup="listbox" aria-expanded={open}
        aria-label={iconOnly ? `${heading ? `${heading}: ` : ""}${current?.label ?? ""}` : undefined}
        onClick={() => { setUsed(true); setOpen(true); }}
        className={cn("relative inline-flex items-center gap-1.5 text-start disabled:opacity-50", className, iconOnly ? "justify-center" : "min-h-10")}
      >
        {iconOnly ? (
          <>
            <span className="text-3xl leading-none">{current?.icon}</span>
            <ChevronDown className="absolute bottom-0.5 end-0.5 h-3.5 w-3.5 text-muted-foreground" />
          </>
        ) : (
          <>
            {current?.icon && <span className="text-xl leading-none">{current.icon}</span>}
            <span className="min-w-0 flex-1 truncate">
              {current?.label}
              {current?.note && <span className="text-muted-foreground"> · {current.note}</span>}
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </>
        )}
        {required && <input required tabIndex={-1} aria-hidden value={now} onChange={() => undefined} className="pointer-events-none absolute inset-0 h-full w-full opacity-0" />}
      </button>
      {used && (
        <Drawer.Root open={open} onOpenChange={setOpen} shouldScaleBackground={false}>
          <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 z-[90] bg-black/60" />
            <Drawer.Content
              data-choice-sheet="" aria-describedby={undefined}
              onOpenAutoFocus={(e) => { e.preventDefault(); box.current?.focus(); }}
              className="fixed inset-x-0 bottom-0 z-[91] mx-auto flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-3xl border-t border-border bg-card px-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 text-foreground outline-none"
            >
              <div className="mx-auto mb-3 h-1 w-11 shrink-0 rounded-full bg-muted-foreground/40" />
              <Drawer.Title className={heading ? "mb-2 px-1 text-sm font-medium text-muted-foreground" : "sr-only"}>{heading ?? current?.label}</Drawer.Title>
              {real.length > SEARCH_FROM && !grid && (
                <label className="mb-2 flex h-11 shrink-0 items-center gap-2 rounded-xl border border-border bg-background px-3">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={FIND[language] ?? FIND.en} className="min-w-0 flex-1 bg-transparent text-base outline-none" />
                </label>
              )}
              <div
                ref={box} role="listbox" tabIndex={-1} aria-label={heading}
                className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none", grid ? cn("grid gap-2", iconOnly ? "grid-cols-5" : "grid-cols-3 sm:grid-cols-4") : "space-y-1")}
              >
                {shown.map((x, i) => {
                  const on = x.value === current?.value;
                  return (
                    <Fragment key={x.value}>
                      {!grid && x.group && x.group !== shown[i - 1]?.group && <p className="px-3 pt-2 text-xs text-muted-foreground">{x.group}</p>}
                      <button
                        type="button" role="option" aria-selected={on} disabled={x.disabled} onClick={() => choose(x.value)}
                        aria-label={[x.label, x.note].filter(Boolean).join(", ")}
                        className={cn(
                          "relative border-2 disabled:opacity-40",
                          on ? "border-emerald-400 bg-emerald-400/15" : "border-transparent bg-muted/60 hover:bg-muted",
                          grid ? "flex min-h-[4.25rem] min-w-0 flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-center" : "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-start",
                        )}
                      >
                        {x.icon && <span className="text-3xl leading-tight">{x.icon}</span>}
                        {x.mark && <span className="absolute end-1 top-0.5 text-[0.7rem]">✨</span>}
                        {grid ? (
                          <>
                            {!iconOnly && <span className="line-clamp-2 text-xs font-medium leading-tight">{x.label}</span>}
                            {x.note && <span className="text-[0.7rem] leading-tight text-muted-foreground">{x.note}</span>}
                          </>
                        ) : (
                          <>
                            <span className="min-w-0 flex-1 break-words text-[0.95rem] leading-snug">
                              {x.label}
                              {x.note && <span className="block text-xs text-muted-foreground">{x.note}</span>}
                            </span>
                            {on && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                          </>
                        )}
                      </button>
                    </Fragment>
                  );
                })}
              </div>
              {footer && <div className="shrink-0 pt-3">{footer(() => setOpen(false))}</div>}
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      )}
    </>
  );
}
