import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, Check, Crown, Gift, Loader2, Lock, Sparkles, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { buyPass, checkIn, claimRewards, fetchSeason, unclaimed, type Reward, type Season as S, type SeasonError, type SeasonResult } from "@/game/season/api";
import { seasonStrings } from "@/game/season/strings";

export default function Season() {
  const { language } = useLanguage();
  const t = seasonStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<S | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const show = useCallback((r: SeasonResult) => {
    if (!r.ok) {
      const e = (r as { error: SeasonError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    const d = r.data;
    setData(d);
    if (d.checkin) toast.success(t.checkinToast(d.checkin), { icon: "📅" });
    if (d.pass) toast.success(t.passToast, { icon: "👑" });
    if (d.claimed) {
      toast.success(`${t.claimToast(d.claimed.rewards, d.claimed.tide)}${d.claimed.finds.length ? ` ${t.findToast(d.claimed.finds.length)}` : ""}`, { icon: "🎁", duration: 7000 });
    }
  }, [signOut, t]);

  useEffect(() => { void fetchSeason(session).then(show); }, [session, show]);

  const act = async (key: string, run: () => Promise<SeasonResult>) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
  };

  const me = data?.me ?? null;
  const got = useMemo(() => new Set((me?.claimed ?? []).map(([l, k]) => `${l}:${k}`)), [me]);
  const waiting = data ? unclaimed(data) : 0;
  const per = data?.rules.xpPerLevel ?? 100;
  const max = data?.rules.maxLevel ?? 20;
  const into = me ? (me.level >= max ? per : me.xp - me.level * per) : 0;
  const key = data?.season.key ?? "tides";

  const cell = (lvl: number, track: "free" | "gold", rw: Reward) => {
    const reached = (me?.level ?? 0) >= lvl;
    const claimed = got.has(`${lvl}:${track}`);
    const locked = track === "gold" && !me?.gold;
    const ready = reached && !claimed && !locked;
    return (
      <div className={`relative flex h-[68px] flex-col items-center justify-center rounded-lg border px-1 text-center text-[11px] ${
        track === "gold" ? "border-amber-400/40 bg-gradient-to-b from-amber-500/20 to-amber-900/20" : "border-sky-400/30 bg-sky-500/10"
      } ${ready ? "ring-2 ring-emerald-400 animate-pulse" : ""} ${!reached ? "opacity-60" : ""}`}>
        <span className="font-bold">{t.n(rw.tide)} <span className="font-normal opacity-70">TIDE</span></span>
        {rw.find && <span className={track === "gold" ? "text-amber-200" : "text-sky-200"}>{rw.find === "relic" ? "💠" : "✨"} {t.rewardFind[rw.find]}</span>}
        {claimed && <Check className="absolute right-1 top-1 h-3.5 w-3.5 text-emerald-300" />}
        {locked && <Lock className="absolute right-1 top-1 h-3 w-3 text-amber-300/80" />}
      </div>
    );
  };

  return (
    <Shell title={t.title} icon={Crown} accent="text-amber-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-violet-400/30 bg-gradient-to-br from-violet-900/70 via-indigo-900/60 to-sky-900/60 p-5">
        <div className="pointer-events-none absolute -right-4 -top-8 text-[140px] opacity-15" aria-hidden>{t.seasonIcon[key]}</div>
        {data && (
          <>
            <p className="relative text-xs uppercase tracking-[0.25em] text-violet-200/80">{t.seasonNo(data.season.n)} · {t.endsIn(t.days((Date.parse(data.season.endsAt) - now) / 1000))}</p>
            <h2 className="relative mt-1 font-display text-3xl font-extrabold text-white">{t.seasonIcon[key]} {t.seasonName(key)}</h2>
          </>
        )}
        <p className="relative mt-2 max-w-2xl text-sm leading-relaxed text-violet-50/90">{t.intro}</p>
        {me && data && (
          <div className="relative mt-4 space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-semibold text-white">{t.level(me.level, max)}</span>
                <span className="text-violet-100/80">{t.xp(me.xp)} · {me.level >= max ? t.maxed : t.toNext(per - into)}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-black/40">
                <div className="h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-amber-300 transition-all" style={{ width: `${Math.min(100, (into / per) * 100)}%` }} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={me.checkedIn || busy !== null} onClick={() => void act("checkin", () => checkIn(session!))}
                className="rounded-lg bg-sky-400 px-4 py-2 text-sm font-bold text-sky-950 disabled:bg-white/10 disabled:text-white/60">
                {busy === "checkin" ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CalendarCheck className="mr-1.5 inline h-4 w-4" />{me.checkedIn ? t.checkedIn : t.checkin(data.rules.checkinXp)}</>}
              </button>
              <button type="button" disabled={waiting === 0 || busy !== null} onClick={() => void act("claim", () => claimRewards(session!))}
                className={`rounded-lg px-4 py-2 text-sm font-bold disabled:bg-white/10 disabled:text-white/60 ${waiting ? "animate-pulse bg-emerald-400 text-emerald-950" : ""}`}>
                {busy === "claim" ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Gift className="mr-1.5 inline h-4 w-4" />{waiting ? t.claimAll(waiting) : t.nothingToClaim}</>}
              </button>
              {me.gold ? (
                <span className="rounded-lg bg-gradient-to-r from-amber-300 to-yellow-500 px-4 py-2 text-sm font-bold text-amber-950"><Crown className="mr-1.5 inline h-4 w-4" />{t.goldOwned}</span>
              ) : (
                <button type="button" disabled={busy !== null} onClick={() => void act("pass", () => buyPass(session!))}
                  className="rounded-lg border border-amber-300/70 bg-amber-400/15 px-4 py-2 text-sm font-bold text-amber-200 disabled:opacity-50">
                  {busy === "pass" ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Crown className="mr-1.5 inline h-4 w-4" />{t.buyGold(data.rules.passPrice)}</>}
                </button>
              )}
            </div>
            <p className="text-xs text-violet-100/70">{t.checkins(me.checkins)}{!me.gold ? ` · ${t.goldNote}` : ""}</p>
          </div>
        )}
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-violet-400 px-4 py-2 text-sm font-semibold text-violet-950">{t.signIn}</Link>}
      </section>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : (
        <div className="space-y-5">
          <section className="rounded-2xl border border-border bg-card/60 p-3">
            <div className="overflow-x-auto pb-2">
              <div className="grid min-w-max grid-flow-col gap-1.5" style={{ gridTemplateRows: "auto auto auto" }}>
                <div className="sticky left-0 z-10 flex h-6 w-14 items-center bg-card text-[10px] font-semibold uppercase text-muted-foreground" />
                <div className="sticky left-0 z-10 flex h-[68px] w-14 items-center bg-card text-xs font-bold text-sky-300">{t.trackFree}</div>
                <div className="sticky left-0 z-10 flex h-[68px] w-14 items-center bg-card text-xs font-bold text-amber-300"><Crown className="mr-1 h-3.5 w-3.5" />{t.trackGold}</div>
                {data.levels.map((l) => (
                  <div key={l.level} className="contents">
                    <div className={`flex h-6 w-[92px] items-center justify-center rounded-full text-[11px] font-bold ${(me?.level ?? 0) >= l.level ? "bg-violet-500 text-white" : "bg-muted text-muted-foreground"}`}>{l.level}</div>
                    {cell(l.level, "free", l.free)}
                    {cell(l.level, "gold", l.gold)}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
            <section>
              <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-bold"><Sparkles className="h-5 w-5 text-violet-300" />{t.missionsTitle}</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {data.missions.map((m) => {
                  const c = Math.min(m.target, me?.counts[m.key] ?? 0);
                  const done = c >= m.target;
                  return (
                    <div key={m.key} className={`rounded-xl border p-3 ${done ? "border-emerald-400/40 bg-emerald-500/10" : "border-border bg-card/60"}`}>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{t.missionIcon[m.key]}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{t.missions[m.key] ?? m.key}</p>
                          <p className="text-xs text-muted-foreground">{c} / {m.target} · +{m.xp} XP</p>
                        </div>
                        {done ? <span className="text-xs font-bold text-emerald-300"><Check className="mr-0.5 inline h-3.5 w-3.5" />{t.done}</span>
                          : <Link to={t.missionLink[m.key] ?? "/world"} className="rounded-md bg-muted px-2 py-1 text-xs font-semibold hover:bg-muted/70">{t.go}</Link>}
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded bg-black/30">
                        <div className={`h-full ${done ? "bg-emerald-400" : "bg-violet-400"}`} style={{ width: `${(c / m.target) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
            <section className="h-fit rounded-xl border border-border bg-card/60 p-4">
              <h2 className="mb-2 flex items-center gap-2 font-semibold"><Trophy className="h-4 w-4 text-amber-300" />{t.leadersTitle}</h2>
              {data.leaders.length === 0 ? <p className="text-xs text-muted-foreground">{t.noLeaders}</p> : (
                <ol className="space-y-1 text-sm">
                  {data.leaders.map((l, i) => (
                    <li key={l.name + i} className="flex items-center justify-between gap-2 rounded bg-muted/40 px-2 py-1">
                      <span className="truncate">{i + 1}. {l.name} {l.gold && <Crown className="inline h-3.5 w-3.5 text-amber-300" />}</span>
                      <span className="shrink-0 text-xs text-violet-200">{t.xp(l.xp)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </div>
      )}
    </Shell>
  );
}
