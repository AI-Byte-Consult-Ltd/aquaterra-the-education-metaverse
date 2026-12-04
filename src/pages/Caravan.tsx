import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownToLine, ArrowUpFromLine, History, Loader2, Map as MapIcon, Star, Store, Tent } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { Panel, btnMain, btnSoft, inputBase } from "@/game/bank/ui";
import { buyFromCaravan, fetchCaravan, sellToCaravan, type Caravan, type CaravanError, type CaravanGood } from "@/game/caravan/api";
import { caravanStrings, type CaravanStrings } from "@/game/caravan/strings";
import { farmStrings, goodName } from "@/game/farm/strings";

/** Zahir al-Najm: turban with an emerald, a black beard, a violet robe with a golden sash, a lantern in hand. */
function Portrait({ here }: { here: boolean }) {
  return (
    <svg viewBox="0 0 160 170" className="h-40 w-36 shrink-0 drop-shadow-[0_0_24px_rgba(251,191,36,0.35)]" role="img" aria-label="Zahir al-Najm">
      <defs>
        <radialGradient id="cv-gate" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#a78bfa" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#4c1d95" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cv-robe" x1="0" x2="1">
          <stop offset="0%" stopColor="#4c1d95" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="78" r="76" fill="url(#cv-gate)" opacity={here ? 1 : 0.35}>
        {here && <animate attributeName="r" values="70;78;70" dur="4s" repeatCount="indefinite" />}
      </circle>
      <ellipse cx="80" cy="78" rx="50" ry="70" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 6" opacity={here ? 0.9 : 0.3} />
      {/* robe */}
      <path d="M38 168 L52 98 Q80 88 108 98 L122 168 Z" fill="url(#cv-robe)" />
      <path d="M74 96 L80 168 L86 96 Z" fill="#fbbf24" opacity="0.85" />
      <rect x="50" y="124" width="60" height="7" rx="3" fill="#f59e0b" />
      <circle cx="80" cy="127.5" r="4" fill="#10b981" stroke="#fde68a" strokeWidth="1.5" />
      {/* arm with a lantern */}
      <path d="M108 100 Q126 112 128 132" stroke="#5b21b6" strokeWidth="11" fill="none" strokeLinecap="round" />
      <line x1="128" y1="132" x2="128" y2="140" stroke="#78350f" strokeWidth="2" />
      <path d="M121 140 h14 l-2 18 h-10 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
      <circle cx="128" cy="149" r={here ? 5 : 3} fill="#fff7ed">
        {here && <animate attributeName="opacity" values="1;0.6;1" dur="1.6s" repeatCount="indefinite" />}
      </circle>
      {/* face and beard */}
      <ellipse cx="80" cy="72" rx="17" ry="20" fill="#d6a274" />
      <path d="M63 74 Q66 104 80 108 Q94 104 97 74 Q90 86 80 86 Q70 86 63 74 Z" fill="#1c1917" />
      <path d="M70 83 Q80 79 90 83" stroke="#1c1917" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="73" cy="70" rx="2" ry="2.4" fill="#1c1917" />
      <ellipse cx="87" cy="70" rx="2" ry="2.4" fill="#1c1917" />
      <path d="M68 64 q5 -3 9 0 M83 64 q5 -3 9 0" stroke="#1c1917" strokeWidth="2" fill="none" />
      {/* turban */}
      <ellipse cx="80" cy="50" rx="27" ry="17" fill="#fafaf9" />
      <path d="M55 52 Q80 36 105 52" stroke="#d6d3d1" strokeWidth="2" fill="none" />
      <path d="M57 44 Q80 58 103 44" stroke="#e7e5e4" strokeWidth="2" fill="none" />
      <ellipse cx="80" cy="36" rx="17" ry="12" fill="#f5f5f4" />
      <circle cx="80" cy="47" r="6" fill="#10b981" stroke="#fbbf24" strokeWidth="2.5" />
      <path d="M82 41 Q92 20 104 24 Q92 30 88 42 Z" fill="#f59e0b" />
      {/* stars */}
      {[[18, 22], [140, 30], [26, 120], [146, 96], [118, 12]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2} Z`} fill="#fde68a" opacity={here ? 0.9 : 0.4} />
      ))}
    </svg>
  );
}

/** The most units he takes for what is left of his purse for this resident (same rule as the server). */
function purseUnits(purseLeft: number, unit: number): number {
  if (unit <= 0) return 0;
  const u = Math.floor(Math.max(0, purseLeft) / unit + 1e-9);
  return Math.floor(u * unit + 1e-9) >= 1 ? u : 0;
}

/** The most units a resident can pay for with free Tide, import duty included. */
function affordUnits(free: number, unit: number, taxPct: number, stock: number): number {
  if (unit <= 0) return 0;
  const cost = (q: number) => {
    const gross = Math.ceil(q * unit - 1e-9);
    return gross + Math.round((gross * taxPct) / 100);
  };
  let q = Math.min(stock, Math.floor(free / (unit * (1 + taxPct / 100))) + 1);
  while (q > 0 && cost(q) > free) q--;
  return Math.max(0, q);
}

function GoodRow({ g, mode, have, t, name, busy, onDeal, purseLeft, free, taxPct, signedIn }: {
  g: CaravanGood; mode: "sell" | "buy"; have: number; t: CaravanStrings; name: string; busy: string | null; onDeal: (key: string, qty: number) => void;
  purseLeft: number; free: number; taxPct: number; signedIn: boolean;
}) {
  const unit = mode === "sell" ? g.buy : g.sell ?? 0;
  // what he will really take or what the resident can really pay for: the server applies the same limits
  const byPurse = mode === "sell" ? purseUnits(purseLeft, unit) : 0;
  const byFree = mode === "buy" ? affordUnits(free, unit, taxPct, g.stockLeft) : 0;
  const max = mode === "sell" ? Math.min(have, g.demandLeft, byPurse) : signedIn ? byFree : g.stockLeft;
  const [qty, setQty] = useState(String(Math.max(1, Math.min(max, mode === "sell" ? max : 10))));
  const pct = Math.round((unit / g.base - 1) * 100);
  const q = Math.min(Math.max(0, Math.floor(Number(qty) || 0)), Math.max(0, max));
  const total = mode === "sell" ? Math.floor(q * unit) : Math.ceil(q * unit);
  const purseSpent = mode === "sell" && signedIn && have > 0 && g.demandLeft > 0 && byPurse < 1;
  const tooFew = mode === "sell" && q >= 1 && total < 1;
  const k = `${mode}:${g.key}`;
  return (
    <li className={`space-y-2 rounded-xl border p-3 ${g.wanted && mode === "sell" ? "border-amber-300/70 bg-gradient-to-r from-amber-400/15 to-violet-500/10" : "border-border bg-background/40"}`}>
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-semibold">
          {name}
          {g.wanted && mode === "sell" && <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-400/20 px-1.5 text-[11px] font-bold text-amber-200"><Star className="h-3 w-3" />{t.wanted}</span>}
        </p>
        <p className="text-xs text-muted-foreground">
          {t.price(unit)} · <span className={pct >= 0 ? "text-emerald-300" : "text-rose-300"}>{t.vsReserve(pct)}</span> · {mode === "sell" ? `${t.youHave(have)} · ${g.demandLeft > 0 ? t.wantsLeft(g.demandLeft) : t.full}` : g.stockLeft > 0 ? t.stockLeft(g.stockLeft) : t.soldOut}
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        <input aria-label={name} inputMode="numeric" className={`${inputBase} w-24`} value={qty} onChange={(e) => setQty(e.target.value.replace(/[^0-9]/g, "").slice(0, 9))} />
        {mode === "sell" && <button type="button" className={btnSoft} disabled={max < 1} onClick={() => setQty(String(max))}>{t.all}</button>}
        <button type="button" className={`${btnMain} ml-auto`} disabled={busy !== null || q < 1 || max < 1 || tooFew} onClick={() => onDeal(g.key, q)}>
          {busy === k ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === "sell" ? <ArrowUpFromLine className="h-4 w-4" /> : <ArrowDownToLine className="h-4 w-4" />}
          {mode === "sell" ? t.sell : t.buy} · {t.tide(total)}
        </button>
      </div>
      {purseSpent && <p className="text-xs text-amber-200">{t.errors.purse}</p>}
      {!purseSpent && mode === "sell" && max >= 1 && max < Math.min(have, g.demandLeft) && <p className="text-xs text-muted-foreground">{t.purseCap(max)}</p>}
      {!purseSpent && tooFew && <p className="text-xs text-muted-foreground">{t.errors.too_little}</p>}
      {mode === "buy" && signedIn && g.stockLeft > 0 && max < 1 && <p className="text-xs text-amber-200">{t.errors.insufficient}</p>}
    </li>
  );
}

export default function CaravanPage() {
  const { language } = useLanguage();
  const t = caravanStrings(language);
  const tf = farmStrings(language);
  const { session, signOut } = useAccount();
  const [d, setD] = useState<Caravan | null>(null);
  const [skew, setSkew] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now() / 1000);
  const fail = useCallback((e: CaravanError) => (e === "session" ? signOut() : toast.error(t.errors[e])), [signOut, t]);

  const load = useCallback(async () => {
    const r = await fetchCaravan(session);
    if (!r.ok) return fail(r.error);
    setD(r.data);
    setSkew(r.data.now - Date.now() / 1000);
  }, [session, fail]);
  useEffect(() => {
    void load();
    const id = window.setInterval(load, 60_000);
    const tick = window.setInterval(() => setNow(Date.now() / 1000), 15_000);
    return () => {
      window.clearInterval(id);
      window.clearInterval(tick);
    };
  }, [load]);
  // reload as soon as he arrives or leaves
  useEffect(() => {
    if (!d) return;
    const at = (d.here ? d.leaves ?? 0 : d.next) - skew;
    if (now >= at + 2) void load();
  }, [now, d, skew, load]);

  const deal = async (mode: "sell" | "buy", key: string, qty: number) => {
    if (!session) return;
    setBusy(`${mode}:${key}`);
    const r = await (mode === "sell" ? sellToCaravan(session, key, qty) : buyFromCaravan(session, key, qty));
    setBusy(null);
    if (!r.ok) return fail(r.error);
    setD(r.data);
    const nm = goodName(tf, key);
    if (mode === "sell") toast.success(t.soldToast(r.data.sold ?? 0, nm, r.data.tide ?? 0, r.data.tax ?? 0));
    else toast.success(t.boughtToast(r.data.bought ?? 0, nm, r.data.tide ?? 0, r.data.tax ?? 0));
  };

  const serverNow = now + skew;
  const greet = useMemo(() => (d?.visit ? t.greeting[[...d.visit].reduce((a, c) => a + c.charCodeAt(0), 0) % t.greeting.length] : t.farewell), [d?.visit, t]);
  const todays = useMemo(() => {
    if (!d) return [];
    const day = Math.floor(serverNow / 86400) * 86400;
    return d.slots.map((h) => day + h * 3600).map((s) => (s + d.laws.minutes * 60 < serverNow ? s + 86400 : s)).sort((a, b) => a - b);
  }, [d, serverNow]);
  const store = d?.store ?? {};
  const goods = d?.goods ?? [];
  const sellList = goods.filter((g) => (store[g.key] ?? 0) > 0 || g.wanted);
  const buyList = goods.filter((g) => g.sell !== null);

  return (
    <Shell title={t.title} icon={Tent} accent="text-amber-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-amber-300/40 bg-[radial-gradient(ellipse_at_top_left,rgba(124,58,237,0.45),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(245,158,11,0.3),transparent_55%)] bg-slate-950 p-4 md:p-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <Portrait here={!!d?.here} />
          <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
            <p className="font-display text-xl font-bold text-amber-100">{t.merchant} <span className="text-sm font-medium text-violet-200">· {t.epithet}</span></p>
            {d && <p className="text-base italic text-amber-50/90">“{greet}”</p>}
            {!d ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
            ) : d.here ? (
              <p className="inline-flex rounded-full bg-emerald-400/15 px-3 py-1 text-sm font-semibold text-emerald-200">{t.here((d.leaves ?? 0) - serverNow)}</p>
            ) : (
              <p className="inline-flex rounded-full bg-violet-400/15 px-3 py-1 text-sm font-semibold text-violet-200">{t.away(d.next - serverNow, d.next - skew)}</p>
            )}
            <p className="text-sm text-slate-300">{t.intro}</p>
            {d && (
              <p className="text-xs text-slate-400">
                {t.schedule}: {todays.map((s) => t.clock(s - skew)).join(" · ")} · {t.stays(d.laws.minutes)}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
              {d?.here && <Link to="/world?caravan=1" className={btnSoft}><MapIcon className="h-4 w-4" />{t.showOnMap}</Link>}
              <Link to="/farm#market" className={btnSoft}><Store className="h-4 w-4" />{t.farm}</Link>
            </div>
          </div>
        </div>
      </section>

      {d?.here && (
        <>
          {session ? (
            <p className="mb-3 text-sm text-muted-foreground">
              {d.laws.purse > 0 ? `${t.purse(d.gotThisVisit ?? 0, d.laws.purse)} ` : ""}{t.free(d.free ?? 0)} · {t.taxNote(d.laws.taxPct)}
              {d.traders ? ` · ${t.traders(d.traders)}` : ""}
            </p>
          ) : (
            <p className="mb-3 text-sm text-amber-200"><Link to="/login" className="underline">{t.signIn}</Link></p>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title={t.buys} icon={ArrowUpFromLine}>
              <p className="mb-2 text-xs text-muted-foreground">{t.buysHint}</p>
              {session && !Object.keys(store).length && <p className="mb-2 text-sm text-muted-foreground">{t.emptyStore}</p>}
              <ul className="space-y-2">
                {sellList.map((g) => (
                  <GoodRow key={g.key} g={g} mode="sell" have={store[g.key] ?? 0} t={t} name={goodName(tf, g.key)} busy={session ? busy : "x"} onDeal={(k, q) => void deal("sell", k, q)} purseLeft={(d?.laws.purse ?? 0) > 0 ? Math.max(0, (d?.laws.purse ?? 0) - (d?.gotThisVisit ?? 0)) : Infinity} free={d?.free ?? 0} taxPct={d?.laws.taxPct ?? 0} signedIn={!!session} />
                ))}
              </ul>
            </Panel>
            <Panel title={t.sells} icon={ArrowDownToLine}>
              <p className="mb-2 text-xs text-muted-foreground">{t.sellsHint}</p>
              <ul className="space-y-2">
                {buyList.map((g) => (
                  <GoodRow key={g.key} g={g} mode="buy" have={store[g.key] ?? 0} t={t} name={goodName(tf, g.key)} busy={session ? busy : "x"} onDeal={(k, q) => void deal("buy", k, q)} purseLeft={(d?.laws.purse ?? 0) > 0 ? Math.max(0, (d?.laws.purse ?? 0) - (d?.gotThisVisit ?? 0)) : Infinity} free={d?.free ?? 0} taxPct={d?.laws.taxPct ?? 0} signedIn={!!session} />
                ))}
              </ul>
            </Panel>
          </div>
        </>
      )}

      {session && d?.deals && (
        <Panel title={t.deals} icon={History} className="mt-4">
          {d.deals.length ? (
            <ul className="space-y-1 text-sm">
              {d.deals.map((x, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span>{x.side === "sell" ? t.dealSell(x.qty, goodName(tf, x.good), x.tide - x.tax) : t.dealBuy(x.qty, goodName(tf, x.good), x.tide + x.tax)}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{new Date(x.at).toLocaleString("en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t.noDeals}</p>
          )}
        </Panel>
      )}
    </Shell>
  );
}
