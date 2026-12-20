import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, BarChart3, Briefcase, Loader2, Minus, Users } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { fetchCensus, type Census as C } from "@/game/census/api";
import { censusStrings } from "@/game/census/strings";
import { currentLanguage } from "@/i18n/translations";
import { uiStrings } from "@/game/ui/strings";

const LEVEL_TONE = ["bg-slate-600/40 text-slate-200", "bg-emerald-600/30 text-emerald-200", "bg-sky-600/30 text-sky-200", "bg-violet-600/30 text-violet-200", "bg-amber-500/30 text-amber-200"];
const MEDAL = ["🥇", "🥈", "🥉"];

export default function Census() {
  const { language } = useLanguage();
  const t = censusStrings(language);
  const { session } = useAccount();
  const [data, setData] = useState<C | null>(null);
  const [mineOnly, setMineOnly] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    void fetchCensus(session).then((r) => (r.ok ? setData(r.data) : toast.error(uiStrings(currentLanguage()).network)));
  }, [session]);

  const rows = useMemo(() => (data?.districts ?? []).filter((d) => !mineOnly || d.mine > 0), [data, mineOnly]);
  const top = Math.max(1, ...(data?.districts ?? []).map((d) => d.score));
  const hasMine = (data?.districts ?? []).some((d) => d.mine > 0);

  return (
    <Shell title={t.title} icon={BarChart3} accent="text-emerald-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-900/60 via-teal-900/50 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-4 -top-6 text-[120px] opacity-10" aria-hidden>🏙️</div>
        {data && <p className="relative text-xs uppercase tracking-[0.25em] text-emerald-200/80">{t.census(data.census.n)} · {t.nextIn(t.span((Date.parse(data.census.nextAt) - now) / 1000))}</p>}
        <p className="relative mt-2 max-w-2xl text-sm leading-relaxed text-emerald-50/90">{t.intro}</p>
        {data && <p className="relative mt-3 text-sm font-semibold text-emerald-100">{t.prizes(data.census.prizeTop, data.census.prizeRising)}</p>}
        {data && data.awards.length > 0 && (
          <div className="relative mt-3 flex flex-wrap gap-2">
            {data.awards.map((a) => (
              <span key={a.kind} className="rounded-full bg-black/30 px-3 py-1 text-xs text-emerald-50">
                {a.kind === "top" ? "🥇" : "🚀"} {t.award[a.kind]}: <b>{a.district}</b> · {t.awardLine(a.tide, a.owners)}
              </span>
            ))}
          </div>
        )}
        {data?.me && data.me.won > 0 && <p className="relative mt-3 text-xs text-amber-200">💰 {t.youWon(data.me.won, data.me.last)}</p>}
      </section>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : (
        <>
          {hasMine && (
            <div className="mb-3 flex gap-1 rounded-xl bg-muted/40 p-1 sm:w-80">
              {[false, true].map((m) => (
                <button key={String(m)} type="button" onClick={() => setMineOnly(m)}
                  className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${mineOnly === m ? "bg-emerald-500 text-white" : "text-muted-foreground"}`}>
                  {m ? t.onlyMine : t.all}
                </button>
              ))}
            </div>
          )}
          <ol className="space-y-2">
            {rows.map((d) => {
              const move = d.was == null ? 0 : d.was - d.rank;
              return (
                <li key={d.name} className={`rounded-xl border p-3 ${d.rank <= 3 && d.score > 0 ? "border-amber-400/40 bg-amber-500/5" : d.mine ? "border-emerald-400/40 bg-emerald-500/5" : "border-border bg-card/60"}`}>
                  <div className="flex items-center gap-3">
                    <span className="w-10 shrink-0 text-center font-display text-lg font-bold">{d.rank <= 3 && d.score > 0 ? MEDAL[d.rank - 1] : `#${d.rank}`}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-semibold">{d.name}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${LEVEL_TONE[d.level] ?? LEVEL_TONE[0]}`}>{t.levels[d.level] ?? d.level}</span>
                        {d.mine > 0 && <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">{t.mine(d.mine)}</span>}
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded bg-black/30">
                        <div className="h-full bg-gradient-to-r from-emerald-400 to-amber-300" style={{ width: `${(d.score / top) * 100}%` }} />
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-muted-foreground">
                        <span><Users className="mr-0.5 inline h-3 w-3" />{t.n(d.people)} {t.people}</span>
                        <span><Briefcase className="mr-0.5 inline h-3 w-3" />{t.n(d.jobs)} {t.jobs}</span>
                        <span>{t.n(d.owners)} {t.owners}</span>
                        <span>{t.owned(d.plots, d.total)}</span>
                      </div>
                    </div>
                    <span className={`flex w-10 shrink-0 items-center justify-end text-xs font-bold ${move > 0 ? "text-emerald-300" : move < 0 ? "text-rose-300" : "text-muted-foreground"}`}>
                      {move > 0 ? <ArrowUp className="h-3.5 w-3.5" /> : move < 0 ? <ArrowDown className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                      {move !== 0 && Math.abs(move)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 text-sm text-muted-foreground">{t.empty} <Link to="/world" className="text-emerald-300 underline">{t.toMap}</Link></p>
        </>
      )}
    </Shell>
  );
}
