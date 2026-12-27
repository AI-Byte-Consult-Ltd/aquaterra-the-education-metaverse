import { useState } from "react";
import { Heart, ReceiptText } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Shell } from "@/game/state/ui";
import { stateLocale } from "@/game/state/strings";
import { COST_KINDS, totalOf } from "@/game/costs/data";
import { costMonths } from "@/game/costs/shown";
import { costStrings } from "@/game/costs/strings";
import SupportDialog from "@/game/support/SupportDialog";
import { supportStrings } from "@/game/support/strings";

/** What the world costs, month by month (src/game/costs/data.ts). Opened from "Support the world". */
export default function Costs() {
  const { language } = useLanguage();
  const t = costStrings(language);
  const loc = stateLocale(language);
  const [support, setSupport] = useState(false);
  const eur = (cents: number) => (cents / 100).toLocaleString(loc, { style: "currency", currency: "EUR" });
  const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" });
  const blank = (text: string) => <span className="rounded-md border border-dashed border-amber-300/70 px-2 py-0.5 text-xs font-normal text-amber-200">{text}</span>;

  return (
    <Shell title={t.title} icon={ReceiptText} accent="text-rose-300">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{t.intro}</p>
      <button type="button" onClick={() => setSupport(true)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-rose-300 px-4 py-2 text-sm font-semibold text-rose-950 hover:bg-rose-200">
        <Heart className="h-4 w-4 shrink-0" />
        {supportStrings(language).menu}
      </button>
      <div className="mt-6 grid items-start gap-4 md:grid-cols-2">
        {costMonths.map((m) => {
          const total = totalOf(m);
          return (
            <section key={m.month} className="rounded-2xl border border-border bg-card p-4">
              <h2 className="font-display text-lg font-bold first-letter:uppercase">{monthName(m.month)}</h2>
              <dl className="mt-2 text-sm">
                {COST_KINDS.filter((k) => m.lines[k] !== undefined).map((k) => {
                  const cents = m.lines[k] ?? null;
                  return (
                    <div key={k} className="flex min-h-10 items-center justify-between gap-3 border-b border-border/60 py-1.5">
                      <dt>{t.kinds[k]}</dt>
                      <dd className="shrink-0 tabular-nums">{cents === null ? blank(t.pending) : eur(cents)}</dd>
                    </div>
                  );
                })}
                <div className="flex min-h-11 items-center justify-between gap-3 pt-2 font-semibold">
                  <dt>{t.total}</dt>
                  <dd className="shrink-0 text-base tabular-nums">{total === null ? blank(t.incomplete) : eur(total)}</dd>
                </div>
              </dl>
            </section>
          );
        })}
      </div>
      <SupportDialog open={support} onOpenChange={setSupport} />
    </Shell>
  );
}
