/**
 * /admin: retention. Day-1 and day-7 return of new residents, active residents, and the path of the
 * residents who joined in 30 days (where it breaks). Server: server/retention/retention.sql (founder and
 * admins only, checked there). Before 2026-12-21 activity days are approximate.
 */
import { useCallback, useEffect, useState } from "react";
import { Loader2, TrendingUp } from "lucide-react";
import { useAccount } from "@/game/account/AccountContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { FARM_ENDPOINT } from "@/game/farm/api";

interface Cohort { day: string; joined: number; d1: number | null; d7: number | null; week: number | null }
interface Retention {
  today: string;
  cohorts: Cohort[];
  totals: { joined: number; d1Base: number; d1: number; d7Base: number; d7: number; week: number };
  active: { today: number; week: number; month: number };
  path: Record<"joined" | "named" | "district" | "plot" | "house" | "income" | "boat" | "paid", number>;
  exactSince: string;
}

const EN = {
  title: "Retention",
  intro: "New residents of the last 30 days. D1: came back the next day. D7: came back on day 7.",
  approx: (d: string) => `Activity before ${d} is approximate (from payments and sign-ins).`,
  activeToday: "Active today", activeWeek: "Active in 7 days", activeMonth: "Active in 30 days",
  d1: "D1 return", d7: "D7 return", week: "Back within 7 days",
  path: "Path of new residents", day: "Sign-up day", joined: "Joined",
  steps: { joined: "Signed up", named: "Took a name", district: "Chose a district", plot: "Bought a plot", house: "Built a home", income: "First income", boat: "Bought a boat", paid: "Paid" },
  breaks: "Biggest drop", error: "Could not load", retry: "Retry",
};
const RU: typeof EN = {
  title: "Удержание",
  intro: "Новые жители за 30 дней. D1: вернулся на следующий день. D7: вернулся на 7-й день.",
  approx: (d: string) => `Активность до ${d} приблизительная (по платежам и входам).`,
  activeToday: "Активны сегодня", activeWeek: "Активны за 7 дней", activeMonth: "Активны за 30 дней",
  d1: "Возврат D1", d7: "Возврат D7", week: "Вернулись за 7 дней",
  path: "Путь новых жителей", day: "День регистрации", joined: "Пришли",
  steps: { joined: "Регистрация", named: "Взял имя", district: "Выбрал район", plot: "Купил участок", house: "Построил дом", income: "Первый доход", boat: "Купил лодку", paid: "Заплатил" },
  breaks: "Самый большой обрыв", error: "Не загрузилось", retry: "Ещё раз",
};
const ORDER = ["joined", "named", "district", "plot", "house", "income", "boat", "paid"] as const;
const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : "—");

export default function AdminRetention() {
  const { session } = useAccount();
  const { language } = useLanguage();
  const t = language === "ru" ? RU : EN;
  const [data, setData] = useState<Retention | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (!session) return;
    setError(false);
    try {
      const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ action: "retention", session }) });
      const j = (await res.json()) as Retention & { ok?: boolean };
      if (j?.ok) setData(j);
      else setError(true);
    } catch {
      setError(true);
    }
  }, [session]);
  useEffect(() => void load(), [load]);

  if (error) return <p className="text-sm text-destructive">{t.error} <button onClick={() => void load()} className="text-primary hover:underline">{t.retry}</button></p>;
  if (!data) return <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />;
  const p = data.path;
  // the step that loses the most residents
  let worst = 1;
  for (let i = 1; i < ORDER.length - 1; i++) if (p[ORDER[i - 1]] - p[ORDER[i]] > p[ORDER[worst - 1]] - p[ORDER[worst]]) worst = i;
  const Stat = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
    <div className="rounded-xl border border-border px-4 py-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-display text-2xl font-bold tabular-nums">{value}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-cyan-300" />
        <h2 className="font-display text-lg font-bold">{t.title}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{t.intro} {t.approx(data.exactSince)}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t.d1} value={pct(data.totals.d1, data.totals.d1Base)} sub={`${data.totals.d1} / ${data.totals.d1Base}`} />
        <Stat label={t.d7} value={pct(data.totals.d7, data.totals.d7Base)} sub={`${data.totals.d7} / ${data.totals.d7Base}`} />
        <Stat label={t.week} value={pct(data.totals.week, data.totals.d7Base)} sub={`${data.totals.week} / ${data.totals.d7Base}`} />
        <Stat label={t.activeToday} value={String(data.active.today)} />
        <Stat label={t.activeWeek} value={String(data.active.week)} />
        <Stat label={t.activeMonth} value={String(data.active.month)} />
      </div>
      <div className="rounded-xl border border-border p-3">
        <h3 className="mb-2 text-sm font-semibold">{t.path}</h3>
        <ul className="space-y-1.5">
          {ORDER.map((k, i) => (
            <li key={k} className="flex items-center gap-2 text-xs">
              <span className={`w-32 shrink-0 ${i === worst ? "font-semibold text-amber-300" : ""}`}>{t.steps[k]}</span>
              <span className="h-3 flex-1 overflow-hidden rounded bg-white/10">
                <span className={`block h-full ${i === worst ? "bg-amber-400" : "bg-cyan-400/80"}`} style={{ width: p.joined ? `${(p[k] / p.joined) * 100}%` : "0%" }} />
              </span>
              <span className="w-16 shrink-0 text-right tabular-nums">{p[k]} · {pct(p[k], p.joined)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-amber-200">{t.breaks}: {t.steps[ORDER[worst - 1]]} → {t.steps[ORDER[worst]]} (−{p[ORDER[worst - 1]] - p[ORDER[worst]]})</p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-xs tabular-nums">
          <thead className="text-muted-foreground">
            <tr><th className="px-3 py-2 text-left">{t.day}</th><th className="px-3 py-2 text-right">{t.joined}</th><th className="px-3 py-2 text-right">D1</th><th className="px-3 py-2 text-right">D7</th><th className="px-3 py-2 text-right">{t.week}</th></tr>
          </thead>
          <tbody>
            {data.cohorts.map((c) => (
              <tr key={c.day} className="border-t border-border">
                <td className="px-3 py-1.5">{c.day}</td>
                <td className="px-3 py-1.5 text-right">{c.joined}</td>
                <td className="px-3 py-1.5 text-right">{c.d1 == null ? "…" : `${c.d1} · ${pct(c.d1, c.joined)}`}</td>
                <td className="px-3 py-1.5 text-right">{c.d7 == null ? "…" : `${c.d7} · ${pct(c.d7, c.joined)}`}</td>
                <td className="px-3 py-1.5 text-right">{c.week == null ? "…" : `${c.week} · ${pct(c.week, c.joined)}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
