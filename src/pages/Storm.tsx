import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CloudLightning, Coins, Hammer, Home, Loader2, Package, ShieldAlert, ShieldCheck, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { fetchStorm, stormFund, stormGive, stormRepair, stormShift, type Storm as S, type StormError, type StormResult } from "@/game/storm/api";
import { stormStrings } from "@/game/storm/strings";
import { damageWords } from "@/game/storm/damageWords";
import { DefenderBadge } from "@/game/storm/DefenderBadge";
import { DEFENDER_STEPS, defenderStep, defenderWords } from "@/game/storm/defenderWords";
import { fillAll } from "@/game/state/amendWords";
import { farmStrings } from "@/game/farm/strings";
import { Choice } from "@/components/Choice";

const MEDAL = ["🥇", "🥈", "🥉"];
const DROPS = Array.from({ length: 36 }, (_, i) => ({ left: (i * 37) % 100, delay: ((i * 13) % 20) / 10, dur: 0.7 + ((i * 7) % 6) / 10 }));

export default function Storm() {
  const { language } = useLanguage();
  const t = stormStrings(language);
  const w = damageWords(language);
  const wd = defenderWords(language);
  const goods = farmStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<S | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [good, setGood] = useState("");
  const [units, setUnits] = useState(0);
  const [fund, setFund] = useState(100);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const show = useCallback((r: StormResult) => {
    if (!r.ok) {
      const e = (r as { error: StormError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    setData(r.data);
    if (r.data.added) toast.success(t.toast.added(r.data.added), { icon: "🌊" });
    if (r.data.repaired) toast.success(w.done, { icon: "🏠" });
  }, [signOut, t, w]);

  useEffect(() => { void fetchStorm(session).then(show); }, [session, show]);

  const act = async (key: string, run: () => Promise<StormResult>) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
  };

  const me = data?.me ?? null;
  const st = data?.storm;
  const pct = st ? Math.min(100, (st.points / Math.max(1, st.target)) * 100) : 0;
  const item = me?.store.find((s) => s.good === good) ?? me?.store[0];
  const u = Math.min(units || item?.units || 0, item?.units ?? 0);

  return (
    <Shell title={t.title} icon={CloudLightning} accent="text-sky-300">
      <style>{`@keyframes stormrain{0%{transform:translateY(-20px)}100%{transform:translateY(240px)}}@keyframes stormflash{0%,92%,100%{opacity:0}94%{opacity:.55}96%{opacity:.1}97%{opacity:.4}}`}</style>
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-sky-400/30 bg-gradient-to-br from-slate-900 via-indigo-950 to-sky-950 p-5">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {DROPS.map((d, i) => (
            <span key={i} className="absolute top-0 h-4 w-px bg-sky-200/40"
              style={{ left: `${d.left}%`, animation: `stormrain ${d.dur}s linear ${d.delay}s infinite` }} />
          ))}
          <div className="absolute inset-0 bg-sky-100" style={{ animation: "stormflash 7s infinite" }} />
          <div className="absolute -right-3 -top-6 text-[120px] opacity-20">⛈️</div>
        </div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-sky-50/90">{t.intro(data?.rules.days ?? 3)}</p>
        {st && (
          <div className="relative mt-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-white">🌀 {t.heading(st.name)}</h2>
              <span className="text-sm text-sky-200">{t.heads(st.district)}</span>
              <span className="ml-auto rounded-full bg-sky-400/20 px-3 py-1 text-xs font-semibold text-sky-100">{t.passesIn(t.span(st.ends - now / 1000))}</span>
            </div>
            <div className="mt-3 h-4 overflow-hidden rounded-full bg-slate-800/80 ring-1 ring-sky-400/30">
              <div className={`h-full rounded-full transition-all ${pct >= 100 ? "bg-gradient-to-r from-emerald-400 to-teal-300" : "bg-gradient-to-r from-sky-500 to-cyan-300"}`} style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-sky-100">
              <span>{t.progress(st.points, st.target)} · {Math.floor(pct)}%</span>
              <span>{pct >= 100 ? `✅ ${t.held}` : t.helpers(st.helpers)}</span>
            </div>
          </div>
        )}
        {me && (
          <div className="relative mt-3 flex flex-wrap gap-3 text-xs text-sky-100">
            <span>🤝 {t.you(me.points)}</span>
            {me.earned > 0 && <span>💰 {t.earned(me.earned)}</span>}
            {me.last && <span>🌀 {t.last(me.last.name, me.last.points, me.last.place, me.last.tide)}</span>}
          </div>
        )}
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-sky-400 px-4 py-2 text-sm font-semibold text-sky-950">{t.signIn}</Link>}
      </section>

      {!data || !st ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div>
            {me && !!me.repairs?.length && (
              <section className="mb-5 rounded-xl border border-rose-400/50 bg-rose-500/5 p-4">
                <h3 className="mb-2 flex items-center gap-2 font-semibold"><Home className="h-4 w-4 text-rose-300" />{w.repairs}</h3>
                <ul className="space-y-2">
                  {me.repairs.map((r) => (
                    <li key={r.plotId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-background/50 p-2 text-sm">
                      <span className="min-w-0"><Link to={`/world?plot=${r.plotId}`} className="font-medium hover:text-primary">{r.address}</Link>
                        <span className="block text-xs text-muted-foreground">{fillAll(w.tools, r.tools, r.haveTools)}</span></span>
                      <button type="button" disabled={busy !== null || r.tide > me.free} onClick={() => void act(`r${r.plotId}`, () => stormRepair(session!, r.plotId))}
                        className="min-h-10 rounded-lg bg-rose-400 px-3 text-sm font-semibold text-rose-950 disabled:opacity-40">{fillAll(w.repair, r.tide)}</button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {data.rules.safePoints != null && (
              <section className="mb-5 rounded-xl border border-border bg-card/60 p-4">
                <h3 className="mb-2 font-semibold">{w.title}</h3>
                {me && data.rules.damage && (me.safe || !!me.atRisk) && (
                  <p className={`mb-3 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${me.safe ? "bg-emerald-500/15 text-emerald-200" : "bg-amber-500/15 text-amber-200"}`}>
                    {me.safe ? <ShieldCheck className="h-5 w-5 shrink-0" /> : <ShieldAlert className="h-5 w-5 shrink-0" />}
                    {me.safe ? w.isSafe : fillAll(w.atRisk, me.atRisk!, Math.max(0, data.rules.safePoints - me.points))}
                  </p>
                )}
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  {([["🎯", fillAll(w.goal, t.n(st.target))], ["🛡️", fillAll(w.safe, data.rules.safePoints)], ["🌾", fillAll(w.miss, data.rules.lossMin ?? 10, data.rules.lossMax ?? 30)],
                    ["🏠", w.house], ["🌱", w.fresh]] as const).map(([icon, line]) => <li key={icon} className="flex gap-2"><span aria-hidden>{icon}</span>{line}</li>)}
                </ul>
                {!data.rules.damage && <p className="mt-2 text-sm font-medium text-sky-200">{w.first}</p>}
              </section>
            )}
            {me && (
              <>
                <h3 className="mb-2 font-semibold">{t.help}</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="flex flex-col rounded-xl border border-sky-400/30 bg-sky-500/5 p-4">
                    <p className="flex items-center gap-2 font-semibold"><Hammer className="h-4 w-4 text-sky-300" />{t.shift}</p>
                    <p className="mt-1 flex-1 text-xs text-muted-foreground">{me.shiftDone ? t.shiftDone : t.shiftNote}</p>
                    <button type="button" disabled={busy !== null || me.shiftDone} onClick={() => void act("shift", () => stormShift(session!))}
                      className="mt-3 rounded-lg bg-sky-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">🧱 {t.points(data.rules.shiftPoints + (me.dined && !me.shiftDone ? data.rules.dinnerPoints ?? 0 : 0))}</button>
                  </div>
                  <div className="flex flex-col rounded-xl border border-amber-400/30 bg-amber-500/5 p-4">
                    <p className="flex items-center gap-2 font-semibold"><Package className="h-4 w-4 text-amber-300" />{t.give}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{t.giveNote}</p>
                    {me.store.length === 0 ? <p className="mt-3 flex-1 text-xs text-muted-foreground">{t.emptyStore}</p> : (
                      <div className="mt-3 flex flex-1 flex-col gap-2">
                        <Choice value={item?.good ?? ""} onChange={(e) => { setGood(e.target.value); setUnits(0); }}
                          className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm">
                          {me.store.map((s) => <option key={s.good} value={s.good} data-icon={goods.icons[s.good] ?? "📦"} data-note={t.n(s.units)}>{goods.crops[s.good] ?? s.good}</option>)}
                        </Choice>
                        <input type="number" min={1} max={item?.units ?? 0} value={u || ""} aria-label={t.units}
                          onChange={(e) => setUnits(Math.max(0, Math.trunc(Number(e.target.value) || 0)))}
                          className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm" />
                        <button type="button" disabled={busy !== null || !item || u < 1 || Math.floor(u * (item?.price ?? 0)) < 1}
                          onClick={() => void act("give", () => stormGive(session!, item!.good, u))}
                          className="mt-auto rounded-lg bg-amber-400 px-3 py-2 text-sm font-semibold text-amber-950 disabled:opacity-40">{t.points(Math.floor(u * (item?.price ?? 0)))}</button>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col rounded-xl border border-emerald-400/30 bg-emerald-500/5 p-4">
                    <p className="flex items-center gap-2 font-semibold"><Coins className="h-4 w-4 text-emerald-300" />{t.fund}</p>
                    <p className="mt-1 flex-1 text-xs text-muted-foreground">{t.fundNote}</p>
                    <input type="number" min={1} max={me.free} value={fund || ""} aria-label={t.amount}
                      onChange={(e) => setFund(Math.max(0, Math.trunc(Number(e.target.value) || 0)))}
                      className="mt-3 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm" />
                    <button type="button" disabled={busy !== null || fund < 1 || fund > me.free} onClick={() => void act("fund", () => stormFund(session!, fund))}
                      className="mt-2 rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">{t.points(fund)}</button>
                  </div>
                </div>
              </>
            )}
            {me && !me.dined && !!data.rules.dinnerPoints && (
              <p className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/30 bg-amber-300/5 px-4 py-2 text-sm">
                <span className="min-w-0 flex-1">🍲 {fillAll(wd.dinner, data.rules.shiftPoints + data.rules.dinnerPoints, data.rules.shiftPoints)}</span>
                <Link to="/kitchen" className="flex min-h-11 items-center font-semibold text-amber-200 underline">{wd.kitchen}</Link>
              </p>
            )}
            <div className="mt-5 rounded-xl border border-border bg-card/60 p-4">
              <h3 className="mb-2 font-semibold">🎁 {t.rewards}</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {t.rewardList(data.rules.rewardPct, data.rules.shiftTide, data.rules.top).map((x) => <li key={x}>{x}</li>)}
              </ul>
            </div>
          </div>
          <aside className="space-y-4">
            {me?.defended != null && (
              <div className="rounded-xl border border-sky-300/40 bg-sky-400/5 p-4">
                <h3 className="mb-2 flex flex-wrap items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4 text-sky-300" />{wd.title}<DefenderBadge storms={me.defended} /></h3>
                <p className="text-sm">{defenderStep(me.defended) < DEFENDER_STEPS.length ? fillAll(wd.next, me.defended, DEFENDER_STEPS[defenderStep(me.defended)]) : fillAll(wd.top, me.defended)}</p>
                <p className="mt-1 text-xs text-muted-foreground">{fillAll(wd.how, data.rules.safePoints ?? 100)}</p>
              </div>
            )}
            <div className="rounded-xl border border-border bg-card/60 p-4">
              <h3 className="mb-2 flex items-center gap-2 font-semibold"><Trophy className="h-4 w-4 text-amber-300" />{t.top}</h3>
              {st.top.length === 0 ? <p className="text-sm text-muted-foreground">{t.noTop}</p> : (
                <ol className="space-y-1 text-sm">
                  {st.top.map((x, i) => (
                    <li key={x.name} className="flex items-center gap-2">
                      <span className="w-6 text-center">{MEDAL[i] ?? i + 1}</span>
                      <span className="flex-1 truncate">{x.name}</span>
                      <span className="text-xs text-sky-200">{t.n(x.points)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <div className="rounded-xl border border-border bg-card/60 p-4">
              <h3 className="mb-1 font-semibold">{t.past}</h3>
              <p className="mb-2 text-xs text-muted-foreground">{t.weathered(data.weathered)}</p>
              <ul className="space-y-1 text-sm">
                {data.past.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-2">
                    <span>{p.reached ? "✅" : "🌧️"}</span>
                    <span className="font-medium">{p.name}</span>
                    <span className="text-xs text-muted-foreground">{p.district} · {t.pastRow(p.points, p.target)} · {p.reached ? t.heldShort : t.missedShort} · {t.paid(p.paid)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      )}
    </Shell>
  );
}
