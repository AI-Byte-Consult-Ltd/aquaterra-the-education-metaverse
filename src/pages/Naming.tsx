import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Gavel, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { clearHonorName, fetchNaming, placeBid, setHonorName, type Lot, type Naming as N, type NamingError, type NamingResult } from "@/game/naming/api";
import { namingStrings } from "@/game/naming/strings";

export default function Naming() {
  const { language } = useLanguage();
  const t = namingStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<N | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [bids, setBids] = useState<Record<number, number>>({});
  const [names, setNames] = useState<Record<number, string>>({});

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const show = useCallback((r: NamingResult) => {
    if (!r.ok) {
      const e = (r as { error: NamingError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    const d = r.data;
    setData(d);
    if (d.bid) toast.success(t.toast.bid(d.bid), { icon: "🔨" });
    if (d.named) toast.success(t.toast.named(d.named), { icon: "🪧" });
    if (d.cleared) toast.success(t.toast.cleared);
  }, [signOut, t]);

  const load = useCallback(() => fetchNaming(session).then(show), [session, show]);
  useEffect(() => { void load(); }, [load]);
  // refresh when a lot closes, and every minute for other bidders
  const nextEnd = Math.min(...(data?.open ?? []).map((l) => l.ends * 1000));
  useEffect(() => {
    const id = window.setInterval(() => void fetchNaming(session).then((r) => r.ok && setData(r.data)), 60000);
    return () => window.clearInterval(id);
  }, [session]);
  useEffect(() => {
    if (!Number.isFinite(nextEnd)) return;
    const id = window.setTimeout(() => void load(), Math.max(1500, nextEnd - Date.now() + 1500));
    return () => window.clearTimeout(id);
  }, [nextEnd, load]);

  const act = async (key: string, run: () => Promise<NamingResult>) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
  };

  const me = data?.me ?? null;

  const lotCard = (l: Lot) => {
    const left = l.ends - now / 1000;
    const amount = bids[l.id] ?? l.min;
    return (
      <div key={l.id} className={`flex flex-col rounded-2xl border p-4 ${l.mine ? "border-amber-400/70 bg-amber-500/10" : "border-border bg-card/60"}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{t.icons[l.kind]} {t.kinds[l.kind]}{l.district ? ` · ${l.district}` : ""}</p>
            <p className="truncate font-display text-base font-bold">{l.label}</p>
          </div>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${left < 600 ? "bg-rose-500/20 text-rose-200" : "bg-muted text-muted-foreground"}`}>
            {left > 0 ? t.endsIn(t.span(left)) : t.ending}
          </span>
        </div>
        <p className="mt-2 text-lg font-bold text-amber-200">{l.top ? t.top(l.top, l.leader ?? "") : t.noBids}</p>
        <p className="text-xs text-muted-foreground">{l.top ? t.bids(l.bids) : t.reserve(l.reserve)}{l.mine ? ` · ✓ ${t.youLead}` : ""}</p>
        {me && (
          <div className="mt-3 flex gap-2">
            <input type="number" min={l.min} step={10} value={amount || ""}
              onChange={(e) => setBids({ ...bids, [l.id]: Math.max(0, Math.trunc(Number(e.target.value) || 0)) })}
              className="w-full min-w-0 rounded-lg border border-border bg-background px-2 py-1.5 text-sm" aria-label={t.minBid(l.min)} />
            <button type="button" disabled={busy !== null || left <= 0 || amount < l.min}
              onClick={() => void act("b" + l.id, () => placeBid(session!, l.id, amount))}
              className="shrink-0 rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold text-amber-950 disabled:opacity-40">🔨 {t.bid}</button>
          </div>
        )}
        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{t.minBid(l.min)} TIDE</span>
          {l.plot !== null && <Link to={`/world?plot=${l.plot}`} className="inline-flex items-center gap-1 text-cyan-300 hover:underline"><MapPin className="h-3 w-3" />{t.showMap}</Link>}
        </div>
      </div>
    );
  };

  return (
    <Shell title={t.title} icon={Gavel} accent="text-amber-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-900/50 via-rose-900/30 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[110px] opacity-10" aria-hidden>🪧</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-amber-50/90">{t.intro}</p>
        {data && data.raised > 0 && <p className="relative mt-3 text-lg font-bold text-white">🏛️ {t.raised(data.raised)}</p>}
        {me && (
          <p className="relative mt-2 text-xs text-amber-100">
            {t.free(me.free, me.held)} · <Link to="/wallet?buy=starter" className="underline">{t.buyTide}</Link>
          </p>
        )}
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-amber-950">{t.signIn}</Link>}
      </section>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : (
        <>
          {me && me.toName.length > 0 && (
            <div className="mb-5 rounded-2xl border border-emerald-400/50 bg-emerald-500/10 p-4">
              <h3 className="mb-2 font-semibold">🎉 {t.toName}</h3>
              {me.toName.map((l) => (
                <div key={l.id} className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-sm">{t.icons[l.kind]} {l.label}</span>
                  <input value={names[l.id] ?? ""} maxLength={28} placeholder={t.namePh}
                    onChange={(e) => setNames({ ...names, [l.id]: e.target.value })}
                    className="min-w-0 flex-1 rounded-lg border border-border bg-background px-2 py-1.5 text-sm" />
                  <button type="button" disabled={busy !== null || (names[l.id] ?? "").trim().length < 3}
                    onClick={() => void act("n" + l.id, () => setHonorName(session!, l.id, names[l.id] ?? ""))}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">🪧 {t.save}</button>
                </div>
              ))}
            </div>
          )}

          <h3 className="mb-1 font-semibold">🔨 {t.onSale}</h3>
          <p className="mb-3 text-xs text-muted-foreground">{t.rules(data.rules.hours, data.rules.step, data.rules.snipe, data.rules.maxLead)}</p>
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{data.open.map(lotCard)}</div>

          <h3 className="mb-2 font-semibold">🪧 {t.hall}</h3>
          {data.hall.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.hallEmpty}</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {data.hall.map((l) => (
                <li key={l.id} className="flex items-center gap-3 rounded-xl border border-border bg-card/60 p-3 text-sm">
                  <span className="text-xl">{t.icons[l.kind]}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{l.name ? `“${l.name}”` : l.label}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {l.name ? `${l.label} · ${t.namedBy(l.winner ?? "")}` : t.waiting(l.winner ?? "")} · {(l.price ?? 0).toLocaleString("en")} TIDE
                    </p>
                  </div>
                  {me?.admin && l.name && (
                    <button type="button" disabled={busy !== null} onClick={() => void act("c" + l.id, () => clearHonorName(session!, l.id))}
                      className="text-xs text-rose-300 hover:underline">{t.clear}</button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Shell>
  );
}
