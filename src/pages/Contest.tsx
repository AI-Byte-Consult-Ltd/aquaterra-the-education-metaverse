import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, Coins, Loader2, MapPin, Trophy } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { fetchSeason, type Season } from "@/game/season/api";
import { seasonStrings } from "@/game/season/strings";
import { CONTEST_PRIZES, PRIZE_PLOT_MAX, contestStrings } from "@/game/contest/strings";
import { uiStrings } from "@/game/ui/strings";

/** Season Cup: a free contest on top of the season leaderboard (no new backend). */
export default function Contest() {
  const { language } = useLanguage();
  const t = contestStrings(language);
  const ts = seasonStrings(language);
  const { session } = useAccount();
  const [data, setData] = useState<Season | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    void fetchSeason(session).then((r) => (r.ok ? setData(r.data) : setFailed(true)));
  }, [session]);

  const left = data ? (Date.parse(data.season.endsAt) - now) / 1000 : 0;

  return (
    <Shell title={t.title} icon={Trophy} accent="text-amber-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-900/60 via-sky-900/50 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[120px] opacity-15" aria-hidden>🏆</div>
        <p className="relative text-xs uppercase tracking-[0.25em] text-amber-200/80">
          {t.kicker}{data && ` · ${left > 0 ? t.endsIn(ts.days(left)) : ""}`}
        </p>
        <h2 className="relative mt-1 text-2xl font-bold text-amber-50">{data ? `${ts.seasonIcon[data.season.key] ?? "🌊"} ` : "🌊 "}{t.headline}</h2>
        <p className="relative mt-2 max-w-2xl text-sm leading-relaxed text-amber-50/90">{t.intro}</p>
        {data && left <= 0 && <p className="relative mt-2 text-sm text-amber-200">{t.ended}</p>}
        <div className="relative mt-4 grid gap-2 sm:grid-cols-3">
          {CONTEST_PRIZES.map((p) => (
            <div key={p.place} className="rounded-xl bg-black/30 p-3 text-center">
              <div className="text-3xl">{p.medal}</div>
              <div className="text-xs uppercase tracking-wider text-amber-200/80">{t.place(p.place)}</div>
              <div className="mt-1 font-semibold text-amber-50">{t.prize(p.tide, p.plots)}</div>
            </div>
          ))}
        </div>
        <p className="relative mt-2 text-xs text-amber-100/80">{t.plotNote(PRIZE_PLOT_MAX)}</p>
        <div className="relative mt-4 flex flex-wrap gap-2">
          <Link to="/season" className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-300"><CalendarCheck className="h-4 w-4" />{t.toSeason}</Link>
          <Link to="/world" className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20"><MapPin className="h-4 w-4" />{t.toMap}</Link>
          <Link to="/wallet" className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20"><Coins className="h-4 w-4" />{t.toWallet}</Link>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border/60 bg-card/60 p-4">
          <h2 className="mb-2 flex items-center gap-2 font-semibold"><Trophy className="h-4 w-4 text-amber-300" />{t.leadersTitle}</h2>
          {!data ? (
            failed ? <p className="text-xs text-muted-foreground">{uiStrings(language).network}</p> : <Loader2 className="h-4 w-4 animate-spin" />
          ) : data.leaders.length === 0 ? <p className="text-xs text-muted-foreground">{t.noLeaders}</p> : (
            <ol className="space-y-1 text-sm">
              {data.leaders.map((l, i) => (
                <li key={l.name + i} className={`flex items-center justify-between gap-2 rounded px-2 py-1 ${i < 3 ? "bg-amber-500/15" : "bg-muted/40"}`}>
                  <span className="truncate">{i < 3 ? CONTEST_PRIZES[i].medal : `${i + 1}.`} {l.name}</span>
                  <span className="shrink-0 text-xs text-amber-200">{t.xp(l.xp)}</span>
                </li>
              ))}
            </ol>
          )}
          {data?.me && <p className="mt-3 text-xs text-amber-200">{t.you(data.me.xp)}</p>}
        </section>

        <section className="rounded-xl border border-border/60 bg-card/60 p-4">
          <h2 className="mb-2 font-semibold">{t.howTitle}</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">{t.how.map((s) => <li key={s}>{s}</li>)}</ol>
          <h2 className="mb-2 mt-4 font-semibold">{t.plotsTitle}</h2>
          <p className="text-sm text-muted-foreground">{t.plots}</p>
        </section>

        <section className="rounded-xl border border-border/60 bg-card/60 p-4 lg:col-span-2">
          <h2 className="mb-2 font-semibold">{t.rulesTitle}</h2>
          <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">{t.rules.map((s) => <li key={s}>{s}</li>)}</ul>
        </section>
      </div>
    </Shell>
  );
}
