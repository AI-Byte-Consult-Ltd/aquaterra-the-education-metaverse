import { useState, type ReactNode } from "react";
import { Heart, ReceiptText } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Shell } from "@/game/state/ui";
import { stateLocale } from "@/game/state/strings";
import { COST_KINDS, LIVING_COSTS, ONE_TIME, PLANNED, sortedCosts, TEAM, totalOf, YEARLY } from "@/game/costs/data";
import { costStrings } from "@/game/costs/strings";
import SupportDialog from "@/game/support/SupportDialog";
import { supportStrings } from "@/game/support/strings";

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-2xl border border-border bg-card p-4">
    <h2 className="font-display text-lg font-bold first-letter:uppercase">{title}</h2>
    {children}
  </section>
);

/** What the world costs (src/game/costs/data.ts). Opened from "Support the world". */
export default function Costs() {
  const { language } = useLanguage();
  const t = costStrings(language);
  const loc = stateLocale(language);
  const [support, setSupport] = useState(false);
  const eur = (cents: number) => (cents / 100).toLocaleString(loc, { style: "currency", currency: "EUR" });
  const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" });

  const sums = (rows: { name: string; cents: number }[], total?: number) => (
    <dl className="mt-2 text-sm">
      {rows.map((r) => (
        <div key={r.name} className="flex min-h-10 items-center justify-between gap-3 border-b border-border/60 py-1.5 last:border-0">
          <dt>{r.name}</dt>
          <dd className="shrink-0 tabular-nums">{eur(r.cents)}</dd>
        </div>
      ))}
      {total !== undefined && (
        <div className="flex min-h-11 items-center justify-between gap-3 pt-2 font-semibold">
          <dt>{t.total}</dt>
          <dd className="shrink-0 text-lg tabular-nums text-rose-200">{eur(total)}</dd>
        </div>
      )}
    </dl>
  );

  return (
    <Shell title={t.title} icon={ReceiptText} accent="text-rose-300">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{t.intro}</p>
      <button type="button" onClick={() => setSupport(true)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-rose-300 px-4 py-2 text-sm font-semibold text-rose-950 hover:bg-rose-200">
        <Heart className="h-4 w-4 shrink-0" />
        {supportStrings(language).menu}
      </button>
      <div className="mt-6 grid items-start gap-4 md:grid-cols-2">
        <div className="grid gap-4">
          {sortedCosts().map((m) => (
            <Card key={m.month} title={monthName(m.month)}>
              {sums(COST_KINDS.flatMap((k) => (m.lines[k] === undefined ? [] : [{ name: t.kinds[k], cents: m.lines[k]! }])), totalOf(m))}
            </Card>
          ))}
        </div>
        <div className="grid gap-4">
          {YEARLY.length > 0 && <Card title={t.yearly}>{sums(YEARLY)}</Card>}
          {ONE_TIME.length > 0 && <Card title={t.oneTime}>{sums(ONE_TIME)}</Card>}
          {TEAM.length > 0 && (
            <Card title={t.team}>
              <ul className="mt-2 space-y-2 text-sm">
                {TEAM.map((p) => (
                  <li key={p.name}><span className="font-semibold">{p.name}</span><span className="block text-xs text-muted-foreground">{p.role}</span></li>
                ))}
              </ul>
              {LIVING_COSTS !== null && <p className="mt-3 border-t border-border/60 pt-3 text-sm leading-relaxed text-muted-foreground">{t.teamNote.replace("{sum}", eur(LIVING_COSTS))}</p>}
            </Card>
          )}
          {PLANNED.length > 0 && (
            <Card title={t.planned}>
              <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-muted-foreground">{PLANNED.map((x) => <li key={x}>{x}</li>)}</ul>
            </Card>
          )}
        </div>
      </div>
      <SupportDialog open={support} onOpenChange={setSupport} />
    </Shell>
  );
}
