import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Car, Flag, Loader2, Route as RouteIcon, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { buyVehicle, enterRace, fetchGarage, finishRoutes, startRoute, type Garage as G, type GarageError, type GarageResult } from "@/game/garage/api";
import Sticker from "@/game/shop/Sticker";
import { garageStrings } from "@/game/garage/strings";
import { farmStrings } from "@/game/farm/strings";
import { stepWords } from "@/game/ui/stepWords";
import { Choice } from "@/components/Choice";

const TABS = ["garage", "routes", "race"] as const;
type Tab = (typeof TABS)[number];
const MEDAL = ["🥇", "🥈", "🥉"];

export default function Garage() {
  const { language } = useLanguage();
  const t = garageStrings(language);
  const goods = farmStrings(language);
  const w = stepWords(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<G | null>(null);
  const [tab, setTab] = useState<Tab>(() => {
    // from the map: /garage?tab=routes opens the trade routes
    const q = new URLSearchParams(window.location.search).get("tab");
    return q === "routes" || q === "race" ? q : "garage";
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [plan, setPlan] = useState({ vehicle: "", good: "", units: null as string | null, to: 0 });

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const show = useCallback((r: GarageResult) => {
    if (!r.ok) {
      const e = (r as { error: GarageError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    const d = r.data;
    setData(d);
    if (d.bought) toast.success(t.toast.bought, { icon: t.emoji[d.bought] });
    if (d.started) toast.success(t.toast.started(d.hours ?? 0), { icon: "🛣️" });
    if (d.delivered) toast.success(t.toast.delivered(d.delivered, d.tide ?? 0), { icon: "💰" });
    if (d.entered) toast.success(t.toast.entered, { icon: "🏁" });
  }, [signOut, t]);

  useEffect(() => { void fetchGarage(session).then(show); }, [session, show]);

  const act = async (key: string, run: () => Promise<GarageResult>) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
  };

  const me = data?.me ?? null;
  const types = useMemo(() => Object.fromEntries((data?.vehicles ?? []).map((v) => [v.key, v])), [data]);
  const busyVehicles = new Set((me?.runs ?? []).filter((r) => !r.done).map((r) => r.vehicle));
  const free = (me?.garage ?? []).filter((k) => !busyVehicles.has(k));
  // a vehicle that has just left gives way to a free one, so the form is ready for the next load
  const vehicle = types[free.includes(plan.vehicle) ? plan.vehicle : free[0] ?? plan.vehicle];
  const good = me?.store.find((s) => s.good === plan.good) ?? me?.store[0];
  const dest = me?.destinations.find((d) => d.id === plan.to) ?? me?.destinations[0];
  const most = Math.min(good?.units ?? 0, vehicle?.hold ?? 0);
  // the number is kept as typed, so it can be erased and written anew; the limit is applied when the field is left and when sending
  const typed = plan.units ?? String(most || "");
  const units = Math.min(Number(typed) || 0, most);
  const prem = dest && good ? dest.premium + (dest.wanted.includes(good.good) ? data!.rules.wantedPct : 0) : 0;
  const hours = dest && vehicle ? Math.min(data!.rules.maxHours, Math.max(data!.rules.minHours, dest.dist / vehicle.speed)) : 0;
  const arrived = (me?.runs ?? []).filter((r) => !r.done && r.ends * 1000 <= now).length;

  return (
    <Shell title={t.title} icon={Car} accent="text-orange-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-orange-400/30 bg-gradient-to-br from-orange-900/50 via-rose-900/40 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[110px] opacity-10" aria-hidden>🏎️</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-orange-50/90">{t.intro}</p>
        {me && (
          <div className="relative mt-3 flex flex-wrap gap-3 text-xs text-orange-100">
            {me.earned > 0 && <span>🛣️ {t.earned(me.earned)}</span>}
            {me.won > 0 && <span>🏆 {t.won(me.won)}</span>}
          </div>
        )}
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-orange-400 px-4 py-2 text-sm font-semibold text-orange-950">{t.signIn}</Link>}
      </section>

      <div className="mb-4 flex gap-1 rounded-xl bg-muted/40 p-1">
        {TABS.map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === k ? "bg-orange-500 text-white" : "text-muted-foreground"}`}>
            {t.tabs[k]}{k === "routes" && arrived > 0 ? ` · ${arrived}` : ""}
          </button>
        ))}
      </div>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : tab === "garage" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {data.vehicles.map((v) => {
            const mine = me?.garage.includes(v.key);
            return (
              <div key={v.key} className={`flex flex-col items-center rounded-xl border p-3 text-center ${mine ? "border-orange-400/60 bg-orange-500/10" : "border-border bg-card/60"}`}>
                <Sticker of={`thing:${v.key}`} className="h-24 w-full" />
                <p className="mt-2 font-semibold">{t.vehicle[v.key]}</p>
                <p className="text-xs text-muted-foreground">{t.speed(v.speed)}</p>
                <p className="text-xs text-muted-foreground">{t.hold(v.hold)}</p>
                {!v.races && <p className="text-[11px] text-muted-foreground">{t.noRace}</p>}
                {me && (mine ? <p className="mt-2 text-xs font-semibold text-orange-200">✓ {t.owned}</p> : (
                  <button type="button" disabled={busy !== null || me.free < v.price} onClick={() => void act("b" + v.key, () => buyVehicle(session!, v.key))}
                    className="mt-2 w-full rounded-lg bg-orange-500 px-2 py-1.5 text-xs font-semibold text-white disabled:opacity-40">{t.buy(v.price)}</button>
                ))}
              </div>
            );
          })}
        </div>
      ) : tab === "routes" ? (
        <>
          <p className="mb-3 text-sm text-muted-foreground">{t.routesIntro(data.rules.premiumBase, data.rules.premiumPer, data.rules.premiumMax, data.rules.wantedPct)}</p>
          {!me ? <p className="text-sm text-muted-foreground">{t.signIn}</p> : (
            <>
              <div className="mb-5 rounded-2xl border border-orange-400/30 bg-orange-500/5 p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-semibold"><RouteIcon className="h-4 w-4" />{me.here ? t.from(me.here.name) : ""}</h3>
                  <span className="text-xs text-muted-foreground">{t.today(me.runsToday, data.rules.routesPerDay)}</span>
                </div>
                {me.garage.length === 0 ? <p className="text-sm text-muted-foreground">{t.needVehicle}</p>
                  : me.store.length === 0 ? <p className="text-sm text-muted-foreground">{t.emptyStore}</p> : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-4">
                      <label className="text-xs text-muted-foreground">{t.pickVehicle}
                        <Choice value={vehicle?.key ?? ""} onChange={(e) => setPlan({ ...plan, vehicle: e.target.value, units: null })}
                          className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground">
                          {me.garage.map((k) => <option key={k} value={k} disabled={busyVehicles.has(k)} data-icon={t.emoji[k]} data-note={busyVehicles.has(k) ? w.out : undefined}>{t.vehicle[k]}</option>)}
                        </Choice>
                      </label>
                      <label className="text-xs text-muted-foreground">{t.pickGood}
                        <Choice value={good?.good ?? ""} onChange={(e) => setPlan({ ...plan, good: e.target.value, units: null })}
                          className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground">
                          {me.store.map((s) => <option key={s.good} value={s.good} data-icon={goods.icons[s.good] ?? "📦"} data-note={t.n(s.units)}>{goods.crops[s.good] ?? s.good}</option>)}
                        </Choice>
                      </label>
                      <label className="text-xs text-muted-foreground">{t.pickUnits}
                        <span className="mt-1 flex gap-1.5">
                          <input type="text" inputMode="numeric" value={typed} onFocus={(e) => e.currentTarget.select()}
                            onChange={(e) => setPlan({ ...plan, units: e.target.value.replace(/\D/g, "").slice(0, 6) })}
                            onBlur={() => Number(typed) > most && setPlan({ ...plan, units: String(most) })}
                            className="min-w-0 flex-1 rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground" />
                          <button type="button" onClick={() => setPlan({ ...plan, units: String(most) })}
                            className="shrink-0 rounded-lg border border-orange-400/50 px-2.5 text-xs font-semibold text-orange-200">{w.all} · {t.n(most)}</button>
                        </span>
                      </label>
                      <label className="text-xs text-muted-foreground">{t.pickTo}
                        <Choice value={dest?.id ?? 0} onChange={(e) => setPlan({ ...plan, to: Number(e.target.value) })}
                          className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground">
                          {me.destinations.map((d) => (
                            <option key={d.id} value={d.id} data-note={`${t.premium(d.premium + (good && d.wanted.includes(good.good) ? data.rules.wantedPct : 0))}${good && d.wanted.includes(good.good) ? " ★" : ""}`}>{d.name}</option>
                          ))}
                        </Choice>
                      </label>
                    </div>
                    {dest && <p className="mt-2 text-xs text-orange-200">★ {t.wanted}: {dest.wanted.join(", ")}</p>}
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      {good && dest && vehicle && <span className="text-sm text-amber-200">{t.estimate(units * good.price * (1 + prem / 100), hours)}</span>}
                      <button type="button" disabled={busy !== null || !vehicle || busyVehicles.has(vehicle.key) || !good || !dest || units < 1}
                        onClick={() => void act("go", () => startRoute(session!, vehicle!.key, dest!.id, good!.good, units))}
                        className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">{t.go}</button>
                    </div>
                    {free.length === 0 && <p className="mt-2 text-xs text-amber-200">{w.allBusy}</p>}
                  </>
                )}
              </div>
              {me.runs.length > 0 && (
                <>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-semibold">{t.runs}</h3>
                    <button type="button" disabled={busy !== null || arrived === 0} onClick={() => void act("done", () => finishRoutes(session!))}
                      className="rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold text-amber-950 disabled:opacity-40">{t.unload}</button>
                  </div>
                  <ul className="space-y-2">
                    {me.runs.map((r) => {
                      const total = Math.max(1, r.ends - r.started);
                      const pct = r.done ? 100 : Math.min(100, Math.max(0, ((now / 1000 - r.started) / total) * 100));
                      return (
                        <li key={r.id} className="rounded-xl border border-border bg-card/60 p-3">
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="text-xl">{t.emoji[r.vehicle]}</span>
                            <span className="font-semibold">{r.from} → {r.to}</span>
                            <span className="text-xs text-muted-foreground">{t.n(r.units)} {goods.crops[r.good] ?? r.good} · {t.premium(r.premium)}</span>
                            <span className="ml-auto text-xs text-orange-200">
                              {r.done ? t.sold(r.tide ?? 0) : r.ends * 1000 <= now ? t.arrived : t.arrives(t.span(r.ends - now / 1000))}
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-orange-400" style={{ width: `${pct}%` }} /></div>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted-foreground">{t.raceIntro(data.rules.raceFee, data.rules.raceBonus)}</p>
          <div className="mb-5 rounded-2xl border border-orange-400/30 bg-orange-500/5 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <Flag className="h-5 w-5 text-orange-300" />
              <span className="font-semibold">{t.pool(data.race.pool + 0)}</span>
              <span className="text-xs text-muted-foreground">{t.startsIn(t.span(data.race.ends - now / 1000))}</span>
            </div>
            {me && (me.entry ? <p className="mt-3 text-sm text-orange-200">🏁 {t.entered(t.vehicle[me.entry])}</p> : (
              <div className="mt-3 flex flex-wrap gap-2">
                {me.garage.filter((k) => types[k]?.races).map((k) => (
                  <button key={k} type="button" disabled={busy !== null || me.free < data.rules.raceFee} onClick={() => void act("r" + k, () => enterRace(session!, k))}
                    className="rounded-lg bg-orange-500 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">{t.emoji[k]} {t.enter(t.vehicle[k])}</button>
                ))}
                {me.garage.filter((k) => types[k]?.races).length === 0 && <p className="text-sm text-muted-foreground">{t.needVehicle}</p>}
              </div>
            ))}
            <h4 className="mb-1 mt-4 text-xs uppercase tracking-wide text-muted-foreground">{t.runners}</h4>
            {data.race.runners.length === 0 ? <p className="text-sm text-muted-foreground">{t.noRunners}</p> : (
              <div className="flex flex-wrap gap-2">
                {data.race.runners.map((r) => <span key={r.name} className="rounded-full bg-black/30 px-3 py-1 text-sm">{t.emoji[r.vehicle]} {r.name}</span>)}
              </div>
            )}
          </div>
          {data.lastRace && (
            <>
              <h3 className="mb-2 flex items-center gap-2 font-semibold"><Trophy className="h-4 w-4 text-amber-300" />{t.last(data.lastRace.day)}</h3>
              <ol className="space-y-2">
                {data.lastRace.results.map((r) => (
                  <li key={r.place} className={`flex items-center gap-3 rounded-xl border p-3 ${r.place <= 3 ? "border-amber-400/40 bg-amber-500/5" : "border-border bg-card/60"}`}>
                    <span className="w-8 text-center text-lg">{MEDAL[r.place - 1] ?? `#${r.place}`}</span>
                    <span className="text-xl">{t.emoji[r.vehicle]}</span>
                    <span className="flex-1 truncate font-semibold">{r.name}</span>
                    {r.prize > 0 && <span className="text-sm font-semibold text-amber-200">+{t.n(r.prize)} TIDE</span>}
                  </li>
                ))}
              </ol>
            </>
          )}
        </>
      )}
    </Shell>
  );
}
