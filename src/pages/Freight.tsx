import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Package, TrainFront, Warehouse } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { fetchFreight, freightFee, sendFreight, unloadFreight, type Freight as F, type FreightError, type FreightResult } from "@/game/freight/api";
import { freightStrings } from "@/game/freight/strings";
import { buyWarehouse, fetchStorage, type Storage, type StorageResult } from "@/game/storage/api";
import { storageStrings } from "@/game/storage/strings";
import { Choice } from "@/components/Choice";

const TABS = ["contracts", "shipments", "warehouse"] as const;
type Tab = (typeof TABS)[number];

export default function Freight() {
  const { language } = useLanguage();
  const t = freightStrings(language);
  const ts = storageStrings(language);
  const [store, setStore] = useState<Storage | null>(null);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<F | null>(null);
  const [tab, setTab] = useState<Tab>("contracts");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [open, setOpen] = useState<number | null>(null);
  const [plan, setPlan] = useState({ from: 0, mode: "", units: 0 });

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const show = useCallback((r: FreightResult) => {
    if (!r.ok) {
      const e = (r as { error: FreightError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    const d = r.data;
    setData(d);
    if (d.sent) { toast.success(t.toast.sent(d.hours ?? 0, d.fee ?? 0), { icon: "🚂" }); setOpen(null); }
    if (d.delivered) toast.success(t.toast.delivered(d.delivered, d.tide ?? 0), { icon: "💰" });
  }, [signOut, t]);

  useEffect(() => { void fetchFreight(session).then(show); }, [session, show]);

  const showStore = useCallback((r: StorageResult) => {
    if (!r.ok) return r.error === "session" ? signOut() : toast.error(ts.errors[r.error]);
    setStore(r.data);
    if (r.data.built) toast.success(ts.built, { icon: "🏗️" });
  }, [signOut, ts]);
  useEffect(() => { if (tab === "warehouse") void fetchStorage(session).then(showStore); }, [tab, session, showStore]);

  const act = async (run: () => Promise<FreightResult>) => {
    setBusy(true);
    const r = await run();
    setBusy(false);
    show(r);
  };

  const me = data?.me ?? null;
  const modes = useMemo(() => Object.fromEntries((data?.modes ?? []).map((m) => [m.key, m])), [data]);
  const arrived = (me?.shipments ?? []).filter((s) => !s.done && s.ends * 1000 <= now).length;
  const onRoad = (me?.shipments ?? []).filter((s) => !s.done).length;

  return (
    <Shell title={t.title} icon={TrainFront} accent="text-amber-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-900/50 via-stone-900/50 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[110px] opacity-10" aria-hidden>🚂</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-amber-50/90">{t.intro}</p>
        <div className="relative mt-3 flex flex-wrap gap-2">
          {(data?.modes ?? []).map((m) => (
            <span key={m.key} className="rounded-lg bg-black/30 px-3 py-1.5 text-xs text-amber-100">
              {t.emoji[m.key]} <b>{t.mode[m.key]}</b> · {t.needs[m.key]}<br />
              <span className="text-amber-100/70">{t.modeNote(m.speed, m.ratePct, m.maxUnits)}</span>
            </span>
          ))}
        </div>
        <div className="relative mt-3 flex flex-wrap gap-3 text-xs text-amber-100">
          {data && <span>📦 {t.moved(data.moved)}</span>}
          {me && me.earned !== 0 && <span>💰 {t.earned(me.earned)}</span>}
        </div>
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-amber-950">{t.signIn}</Link>}
      </section>

      <div className="mb-4 flex gap-1 rounded-xl bg-muted/40 p-1">
        {TABS.map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === k ? "bg-amber-500 text-amber-950" : "text-muted-foreground"}`}>
            {k === "warehouse" ? ts.tab : t.tabs[k]}{k === "shipments" && onRoad > 0 ? ` · ${onRoad}` : ""}
          </button>
        ))}
      </div>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : tab === "warehouse" ? (
        !store ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p> : (
          <>
            <p className="mb-3 text-sm text-muted-foreground">{ts.intro(store.rules.free, store.rules.feePer1000, store.rules.warehouseUnits)}</p>
            {!store.me ? <p className="text-sm text-muted-foreground">{ts.signIn}</p> : (
              <>
                <div className="mb-4 rounded-2xl border border-amber-400/30 bg-amber-500/5 p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Warehouse className="h-5 w-5 text-amber-300" />
                    <span className="font-semibold">{ts.used(store.me.used, store.me.space)}</span>
                    <span className={`text-sm ${store.me.rent > 0 ? "text-rose-300" : "text-emerald-300"}`}>{ts.rent(store.me.rent)}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div className={`h-full ${store.me.used > store.me.space ? "bg-rose-400" : "bg-amber-400"}`} style={{ width: `${Math.min(100, (store.me.used / Math.max(1, store.me.space)) * 100)}%` }} />
                  </div>
                  {store.me.used > store.me.space && <p className="mt-1 text-xs text-rose-300">{ts.over(store.me.used - store.me.space)}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="text-sm">🏗️ {ts.warehouses(store.me.warehouses, store.rules.warehouseMax)}</span>
                    {store.me.warehouses < store.rules.warehouseMax && (
                      <button type="button" disabled={busy} onClick={async () => { setBusy(true); const r = await buyWarehouse(session!); setBusy(false); showStore(r); }}
                        className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-amber-950 disabled:opacity-40">{ts.build(store.me.nextPrice)}</button>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">{ts.paid(store.me.paidTide, store.me.paidGoods)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{ts.shortNote}</p>
                </div>
                <h3 className="mb-2 font-semibold">{ts.goods}</h3>
                {store.me.goods.length === 0 ? <p className="text-sm text-muted-foreground">{ts.empty}</p> : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {store.me.goods.map((g) => (
                      <div key={g.good} className="rounded-lg border border-border bg-card/60 px-3 py-2 text-sm">
                        <span className="font-semibold">{g.good}</span>
                        <span className="float-right text-muted-foreground">{ts.n(g.units)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )
      ) : tab === "contracts" ? (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{t.newIn(t.span(data.ends - now / 1000))}</span>
            {me && <span>{t.today(me.today, data.rules.perDay)}</span>}
          </div>
          {me && me.origins.length === 0 && <p className="mb-3 rounded-xl border border-amber-400/30 bg-amber-500/5 p-3 text-sm">{t.noOrigin}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            {data.contracts.map((c) => {
              const left = c.units - c.filled;
              const isOpen = open === c.id && me;
              const origin = me?.origins.find((o) => o.id === plan.from) ?? me?.origins.find((o) => (o.routes?.[c.id]?.modes.length ?? 0) > 0) ?? me?.origins[0];
              const route = origin?.routes?.[c.id];
              const mode = modes[route?.modes.includes(plan.mode) ? plan.mode : route?.modes[0] ?? ""];
              const have = me?.store.find((s) => s.good === c.good)?.units ?? 0;
              const max = Math.min(left, have, mode?.maxUnits ?? 0);
              const units = Math.min(plan.units || max, max);
              const value = units * c.price;
              const fee = mode && route ? freightFee(mode.ratePct, value, route.dist) : 0;
              const hours = mode && route ? Math.min(data.rules.maxHours, Math.max(data.rules.minHours, route.dist / mode.speed)) : 0;
              return (
                <div key={c.id} className={`rounded-xl border p-3 ${left <= 0 ? "border-border bg-card/30 opacity-60" : "border-amber-400/40 bg-card/60"}`}>
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-amber-300" />
                    <span className="font-semibold">{c.district}</span>
                    <span className="text-sm">{t.hubs(c.station, c.port)}</span>
                    <span className="ml-auto rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-200">{t.bonus(c.bonus)}</span>
                  </div>
                  <p className="mt-1 text-sm">{t.n(c.units)} {c.good} · {c.price.toFixed(2)} TIDE</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-amber-400" style={{ width: `${(c.filled / c.units) * 100}%` }} /></div>
                  <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{t.filled(c.filled, c.units)}</span>
                    {me && <span>{t.have(have)}</span>}
                  </div>
                  {left <= 0 ? <p className="mt-2 text-xs font-semibold">{t.full}</p> : me && me.origins.length > 0 && !isOpen ? (
                    <button type="button" onClick={() => { setOpen(c.id); setPlan({ from: 0, mode: "", units: 0 }); }}
                      className="mt-2 w-full rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-amber-950">{t.ship}</button>
                  ) : null}
                  {isOpen && left > 0 && (
                    <div className="mt-3 space-y-2 rounded-lg bg-black/20 p-2">
                      <div className="grid grid-cols-3 gap-2">
                        <label className="text-[11px] text-muted-foreground">{t.from}
                          <Choice value={origin?.id ?? 0} onChange={(e) => setPlan({ ...plan, from: Number(e.target.value), mode: "" })}
                            className="mt-1 w-full rounded border border-border bg-background px-1 py-1 text-xs text-foreground">
                            {me!.origins.map((o) => <option key={o.id} value={o.id} data-note={t.hubs(o.station, o.port)}>{o.name}</option>)}
                          </Choice>
                        </label>
                        <label className="text-[11px] text-muted-foreground">{t.by}
                          <Choice value={mode?.key ?? ""} onChange={(e) => setPlan({ ...plan, mode: e.target.value, units: 0 })}
                            className="mt-1 w-full rounded border border-border bg-background px-1 py-1 text-xs text-foreground">
                            {(route?.modes ?? []).map((k) => <option key={k} value={k} data-icon={t.emoji[k]}>{t.mode[k]}</option>)}
                          </Choice>
                        </label>
                        <label className="text-[11px] text-muted-foreground">{t.units}
                          <input type="number" min={1} max={max} value={units || ""}
                            onChange={(e) => setPlan({ ...plan, units: Math.max(0, Math.trunc(Number(e.target.value) || 0)) })}
                            className="mt-1 w-full rounded border border-border bg-background px-1 py-1 text-xs text-foreground" />
                        </label>
                      </div>
                      {!mode ? <p className="text-xs text-muted-foreground">{t.noRoute}</p> : (
                        <p className="text-xs text-amber-200">{t.estimate(value * (1 + c.bonus / 100), fee, hours)}</p>
                      )}
                      <div className="flex gap-2">
                        <button type="button" disabled={busy || !mode || !origin || units < 1 || me!.free < fee}
                          onClick={() => void act(() => sendFreight(session!, c.id, mode!.key, origin!.id, units))}
                          className="flex-1 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-amber-950 disabled:opacity-40">{t.ship}</button>
                        <button type="button" onClick={() => setOpen(null)} className="rounded-lg border border-border px-3 py-1.5 text-sm">✕</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{t.hubShare(data.rules.hubSharePct)}</p>
        </>
      ) : !me ? <p className="text-sm text-muted-foreground">{t.signIn}</p> : (
        <>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold">{t.shipments}</h3>
            <button type="button" disabled={busy || arrived === 0} onClick={() => void act(() => unloadFreight(session!))}
              className="rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold text-amber-950 disabled:opacity-40">{t.unload}{arrived > 0 ? ` · ${arrived}` : ""}</button>
          </div>
          {me.shipments.length === 0 ? <p className="text-sm text-muted-foreground">{t.none}</p> : (
            <ul className="space-y-2">
              {me.shipments.map((s) => {
                const total = Math.max(1, s.ends - s.started);
                const pct = s.done ? 100 : Math.min(100, Math.max(0, ((now / 1000 - s.started) / total) * 100));
                return (
                  <li key={s.id} className="rounded-xl border border-border bg-card/60 p-3">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="text-xl">{t.emoji[s.mode]}</span>
                      <span className="font-semibold">{s.from} → {s.to}</span>
                      <span className="text-xs text-muted-foreground">{t.n(s.units)} {s.good} · {t.bonus(s.bonus)}</span>
                      <span className="ml-auto text-xs text-amber-200">
                        {s.done ? t.paid(s.tide ?? 0) : s.ends * 1000 <= now ? t.arrived : t.arrives(t.span(s.ends - now / 1000))}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-amber-400" style={{ width: `${pct}%` }} /></div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </Shell>
  );
}
