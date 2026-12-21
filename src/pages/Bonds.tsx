import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Landmark, Loader2, Network } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { buyBond, collectOffices, fetchBonds, openOffice, redeemBonds, type BondError, type BondResult, type Bonds as B } from "@/game/bonds/api";
import { bondStrings } from "@/game/bonds/strings";
import { Choice } from "@/components/Choice";

const TABS = ["bonds", "offices"] as const;
type Tab = (typeof TABS)[number];

export default function Bonds() {
  const { language } = useLanguage();
  const t = bondStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<B | null>(null);
  const [tab, setTab] = useState<Tab>("bonds");
  const [busy, setBusy] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [plan, setPlan] = useState({ district: 0, amount: 1000, days: 14 });

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const show = useCallback((r: BondResult) => {
    if (!r.ok) {
      const e = (r as { error: BondError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    const d = r.data;
    setData(d);
    if (d.bought) toast.success(t.toast.bought, { icon: "📜" });
    if (d.redeemed) toast.success(t.toast.redeemed(d.redeemed, d.tide ?? 0), { icon: "💰" });
    if (d.opened) toast.success(t.toast.opened, { icon: "🏢" });
    if (d.collected) toast.success(t.toast.collected(d.collected), { icon: "💼" });
  }, [signOut, t]);

  useEffect(() => { void fetchBonds(session).then(show); }, [session, show]);

  const act = async (key: string, run: () => Promise<BondResult>) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
  };

  const me = data?.me ?? null;
  const district = data?.districts.find((d) => d.id === plan.district) ?? data?.districts[0];
  const term = data?.rules.terms.find((x) => x.days === plan.days) ?? data?.rules.terms[0];
  const coupon = term ? Math.floor((plan.amount * term.rate * term.days) / 100) : 0;
  const matured = (me?.bonds ?? []).filter((b) => !b.redeemed && b.matures * 1000 <= now).length;
  const pending = (me?.offices ?? []).reduce((s, o) => s + o.pending, 0);
  const mine = new Set((me?.offices ?? []).map((o) => o.districtId));
  const maxBonds = Math.max(1, ...(data?.districts ?? []).map((d) => d.bonds));

  return (
    <Shell title={t.title} icon={Landmark} accent="text-indigo-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-indigo-400/30 bg-gradient-to-br from-indigo-900/60 via-violet-900/40 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[110px] opacity-10" aria-hidden>🏛️</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-indigo-50/90">{t.intro}</p>
        {data && <p className="relative mt-3 text-lg font-bold text-white">📜 {t.total(data.totalBonds)}</p>}
        {me && (
          <div className="relative mt-2 flex flex-wrap gap-3 text-xs text-indigo-100">
            {me.coupons > 0 && <span>💰 {t.coupons(me.coupons)}</span>}
            {me.officeEarned > 0 && <span>💼 {t.earned(me.officeEarned)}</span>}
          </div>
        )}
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-indigo-400 px-4 py-2 text-sm font-semibold text-indigo-950">{t.signIn}</Link>}
      </section>

      <div className="mb-4 flex gap-1 rounded-xl bg-muted/40 p-1">
        {TABS.map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === k ? "bg-indigo-500 text-white" : "text-muted-foreground"}`}>
            {t.tabs[k]}{k === "bonds" && matured > 0 ? ` · ${matured}` : ""}{k === "offices" && pending > 0 ? ` · ${t.n(pending)}` : ""}
          </button>
        ))}
      </div>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : tab === "bonds" ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div>
            <p className="mb-3 text-sm text-muted-foreground">{t.bondsIntro(data.rules.unit, data.rules.maxOutstanding)}</p>
            {me && (
              <div className="mb-5 rounded-2xl border border-indigo-400/30 bg-indigo-500/5 p-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="text-xs text-muted-foreground">{t.district}
                    <Choice value={district?.id ?? 0} onChange={(e) => setPlan({ ...plan, district: Number(e.target.value) })}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground">
                      {data.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </Choice>
                  </label>
                  <label className="text-xs text-muted-foreground">{t.amount}
                    <input type="number" min={data.rules.unit} step={data.rules.unit} value={plan.amount || ""}
                      onChange={(e) => setPlan({ ...plan, amount: Math.max(0, Math.trunc(Number(e.target.value) || 0)) })}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground" />
                  </label>
                  <label className="text-xs text-muted-foreground">{t.term}
                    <Choice value={term?.days ?? 14} onChange={(e) => setPlan({ ...plan, days: Number(e.target.value) })}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground">
                      {data.rules.terms.map((x) => <option key={x.days} value={x.days}>{t.termOpt(x.days, x.rate)}</option>)}
                    </Choice>
                  </label>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="text-sm text-amber-200">{t.coupon(coupon)}</span>
                  <span className="text-xs text-muted-foreground">{t.outstanding(me.outstanding, data.rules.maxOutstanding)}</span>
                  <button type="button" disabled={busy !== null || !district || plan.amount < data.rules.unit || plan.amount % data.rules.unit !== 0 || plan.amount > me.free}
                    onClick={() => void act("buy", () => buyBond(session!, district!.id, plan.amount, term!.days))}
                    className="ml-auto rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">📜 {t.buy}</button>
                </div>
              </div>
            )}
            {me && me.bonds.length > 0 && (
              <>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-semibold">{t.mine}</h3>
                  <button type="button" disabled={busy !== null || matured === 0} onClick={() => void act("redeem", () => redeemBonds(session!))}
                    className="rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold text-amber-950 disabled:opacity-40">{t.redeem}</button>
                </div>
                <ul className="space-y-2">
                  {me.bonds.map((b) => {
                    const pct = b.redeemed ? 100 : Math.min(100, Math.max(0, ((now / 1000 - b.bought) / Math.max(1, b.matures - b.bought)) * 100));
                    return (
                      <li key={b.id} className="rounded-xl border border-border bg-card/60 p-3">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="text-xl">📜</span>
                          <span className="font-semibold">{b.district}</span>
                          <span className="text-xs text-muted-foreground">{t.n(b.amount)} TIDE · {b.days}d · {b.rate}%/day · {t.coupon(b.coupon)}</span>
                          <span className="ml-auto text-xs text-indigo-200">{b.redeemed ? `✓ ${t.repaid}` : b.matures * 1000 <= now ? `✓ ${t.matured}` : t.matures(t.span(b.matures - now / 1000))}</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-indigo-400" style={{ width: `${pct}%` }} /></div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
          <aside className="rounded-xl border border-border bg-card/60 p-4">
            <h3 className="mb-3 font-semibold">🏛️ {t.backed}</h3>
            <ul className="space-y-2">
              {data.districts.slice(0, 12).map((d) => (
                <li key={d.id} className="text-sm">
                  <div className="flex justify-between gap-2"><span className="truncate">{d.name}</span><span className="text-xs text-indigo-200">{t.n(d.bonds)}</span></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-gradient-to-r from-indigo-500 to-violet-400" style={{ width: `${(d.bonds / maxBonds) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted-foreground">
            {t.officesIntro(data.rules.officePrice, data.rules.seats, data.rules.officeBase, data.rules.officeBondPct, data.rules.officeMax,
              data.rules.networkPct, data.rules.networkMax, data.rules.capDays)}
          </p>
          {me && me.offices.length > 0 && (
            <div className="mb-5 rounded-2xl border border-indigo-400/30 bg-indigo-500/5 p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-semibold"><Network className="h-4 w-4 text-indigo-300" />{t.myOffices}</h3>
                <button type="button" disabled={busy !== null || pending < 1} onClick={() => void act("collect", () => collectOffices(session!))}
                  className="rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold text-amber-950 disabled:opacity-40">💼 {t.collect}{pending > 0 ? ` · ${t.n(pending)}` : ""}</button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {me.offices.map((o) => (
                  <div key={o.districtId} className="rounded-xl border border-border bg-card/60 p-3 text-sm">
                    <p className="font-semibold">🏢 {o.district}</p>
                    <p className="text-xs text-muted-foreground">{t.perDay(o.rate)} · {t.pending(o.pending)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.districts.map((d) => {
              const own = mine.has(d.id);
              const full = d.offices >= data.rules.seats;
              return (
                <div key={d.id} className={`flex flex-col rounded-xl border p-3 ${own ? "border-indigo-400/60 bg-indigo-500/10" : "border-border bg-card/60"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-2 font-semibold"><Briefcase className="h-4 w-4 text-indigo-300" />{d.name}</p>
                    <span className="text-xs text-muted-foreground">{t.seats(d.offices, data.rules.seats)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">📜 {t.n(d.bonds)} TIDE</p>
                  {d.owners.length > 0 && <p className="mt-1 truncate text-xs text-indigo-200">{d.owners.join(", ")}</p>}
                  {me && (own ? <p className="mt-2 text-xs font-semibold text-indigo-200">✓ {t.yours}</p> : (
                    <button type="button" disabled={busy !== null || full || me.free < data.rules.officePrice}
                      onClick={() => void act("o" + d.id, () => openOffice(session!, d.id))}
                      className="mt-2 rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40">{full ? t.full : t.open(data.rules.officePrice)}</button>
                  ))}
                </div>
              );
            })}
          </div>
        </>
      )}
    </Shell>
  );
}
