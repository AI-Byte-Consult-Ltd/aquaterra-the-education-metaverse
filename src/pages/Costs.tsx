import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Heart, Loader2, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { stateLocale } from "@/game/state/strings";
import { monthlySupport, stopSupport, supportState, type MonthlySupport, type SupportState } from "@/game/costs/api";
import { COST_KINDS, LIVING_COSTS, ONE_TIME, PLANNED, sortedCosts, totalOf, YEARLY, type CostKind } from "@/game/costs/data";
import PayLine, { type PayTarget } from "@/game/costs/PayLine";
import { costStrings } from "@/game/costs/strings";
import SupportDialog from "@/game/support/SupportDialog";
import { supportStrings } from "@/game/support/strings";
import { uiStrings } from "@/game/ui/strings";

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-2xl border border-border bg-card p-4">
    <h2 className="font-display text-lg font-bold first-letter:uppercase">{title}</h2>
    {children}
  </section>
);

const ARRIVED: SupportState[] = ["paid", "active"];

/** What the world costs (src/game/costs/data.ts). Opened from "Support the world". */
export default function Costs() {
  const { language } = useLanguage();
  const t = costStrings(language);
  const loc = stateLocale(language);
  const { session } = useAccount();
  const [params] = useSearchParams();
  const ref = params.get("support");
  const [support, setSupport] = useState(false);
  const [target, setTarget] = useState<PayTarget | null>(null);
  const [state, setState] = useState<SupportState | null>(null);
  const [mine, setMine] = useState<MonthlySupport[]>([]);
  const [stopping, setStopping] = useState<string | null>(null);
  const eur = (cents: number) => (cents / 100).toLocaleString(loc, { style: "currency", currency: "EUR" });
  const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" });
  const lineName = (id: string) => t.kinds[id as CostKind] ?? [...YEARLY, ...ONE_TIME].find((c) => c.id === id)?.name ?? t.kinds.other;

  const loadMine = useCallback(async () => setMine(session ? await monthlySupport(session) : []), [session]);
  useEffect(() => {
    void loadMine();
  }, [loadMine]);

  // Back from Revolut: thanks only when the money is really there. Asked for two minutes.
  useEffect(() => {
    if (!ref) return;
    let live = true;
    let timer = 0;
    let left = 24;
    const ask = async () => {
      const s = await supportState(ref);
      if (!live) return;
      if (s) setState(s);
      if (s && s !== "pending") return void loadMine();
      if (--left > 0) timer = window.setTimeout(() => void ask(), 5000);
    };
    void ask();
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [ref, loadMine]);

  const stop = async (m: MonthlySupport) => {
    if (!session) return;
    setStopping(m.ref);
    const ok = await stopSupport(session, m.ref);
    setStopping(null);
    if (ok) toast.success(t.pay.stopped);
    else toast.error(uiStrings(language).network);
    void loadMine();
  };

  const supportBtn = (id: string, name: string) => (
    <button type="button" aria-label={t.pay.supportLine.replace("{line}", name)} onClick={() => setTarget({ id, name })} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-rose-300/50 px-3 text-xs font-semibold text-rose-100 hover:bg-rose-300/10">
      <Heart className="h-3.5 w-3.5 shrink-0" />
      {t.pay.support}
    </button>
  );
  const sums = (rows: { id: string; name: string; cents: number }[], total?: number) => (
    <dl className="mt-2 text-sm">
      {rows.map((r) => (
        <div key={r.id} className="flex items-center gap-3 border-b border-border/60 py-1.5 last:border-0">
          <dt className="min-w-0 flex-1">{r.name}</dt>
          <dd className="shrink-0 tabular-nums">{eur(r.cents)}</dd>
          <dd className="shrink-0">{supportBtn(r.id, r.name)}</dd>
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
      {ref && state && (state === "pending" || ARRIVED.includes(state)) && (
        <p role="status" className={`mb-4 flex items-center gap-2 rounded-xl border p-3 text-sm ${state === "pending" ? "border-border" : "border-emerald-400/50 text-emerald-200"}`}>
          {state === "pending" ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <Heart className="h-4 w-4 shrink-0" />}
          {state === "pending" ? t.pay.waiting : t.pay.thanks}
        </p>
      )}
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{t.intro}</p>
      <button type="button" onClick={() => setSupport(true)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-rose-300 px-4 py-2 text-sm font-semibold text-rose-950 hover:bg-rose-200">
        <Heart className="h-4 w-4 shrink-0" />
        {supportStrings(language).menu}
      </button>
      <div className="mt-6 grid items-start gap-4 md:grid-cols-2">
        <div className="grid gap-4">
          {mine.length > 0 && (
            <Card title={t.pay.mine}>
              <ul className="mt-2 text-sm">
                {mine.map((m) => (
                  <li key={m.ref} className="flex items-center gap-3 border-b border-border/60 py-1.5 last:border-0">
                    <span className="min-w-0 flex-1">{lineName(m.line)}</span>
                    <span className="shrink-0 tabular-nums">{eur(m.cents)}</span>
                    <button type="button" disabled={stopping !== null} onClick={() => void stop(m)} className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-border px-3 text-xs font-semibold hover:bg-white/5 disabled:opacity-50">
                      {t.pay.stop}
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {sortedCosts().map((m) => (
            <Card key={m.month} title={monthName(m.month)}>
              {sums(COST_KINDS.flatMap((k) => (m.lines[k] === undefined ? [] : [{ id: k, name: t.kinds[k], cents: m.lines[k]! }])), totalOf(m))}
            </Card>
          ))}
        </div>
        <div className="grid gap-4">
          {YEARLY.length > 0 && <Card title={t.yearly}>{sums(YEARLY)}</Card>}
          {ONE_TIME.length > 0 && <Card title={t.oneTime}>{sums(ONE_TIME)}</Card>}
          {LIVING_COSTS !== null && (
            <Card title={t.team}>
              <p className="my-2 text-sm leading-relaxed text-muted-foreground">{t.teamNote.replace("{sum}", (LIVING_COSTS / 100).toLocaleString(loc, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }))}</p>
              {supportBtn("team", t.team)}
            </Card>
          )}
          {PLANNED.length > 0 && (
            <Card title={t.planned}>
              <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-muted-foreground">{PLANNED.map((k) => <li key={k}>{{ ...t.kinds, ...t.plannedKinds }[k]}</li>)}</ul>
            </Card>
          )}
        </div>
      </div>
      <SupportDialog open={support} onOpenChange={setSupport} />
      <PayLine target={target} onClose={() => setTarget(null)} />
    </Shell>
  );
}
