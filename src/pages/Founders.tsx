import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bitcoin, Check, CreditCard, Gem, Loader2, LogIn, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { buyByCard, buyByCrypto, fetchFounders, type FounderSeat, type FoundersOffer } from "@/game/exchange/api";
import { exchangeStrings } from "@/game/exchange/strings";
import { foundersStrings } from "@/game/founders/strings";
import { isStoreBuild } from "@/lib/storeBuild";

const eur = (c: number) => `€${(c / 100).toFixed(2)}`;
const coin = (m: number) => (m / 1e6).toLocaleString("en", { maximumFractionDigits: 2 });

/**
 * Founding Citizen #1-100 (2026-12-19): the sale page. A seat is pack 5 of the exchange (card or crypto);
 * the number is given when the payment arrives (server/founders/founders.sql). Card and crypto orders
 * are then followed on /wallet, like any Tide purchase.
 */
export default function Founders() {
  const { language } = useLanguage();
  const t = foundersStrings(language);
  const te = exchangeStrings(language);
  const { session } = useAccount();
  const navigate = useNavigate();
  const [offer, setOffer] = useState<FoundersOffer | null>(null);
  const [list, setList] = useState<FounderSeat[]>([]);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await fetchFounders(session);
    if (!r.ok) return setFailed(true);
    setOffer(r.data.founders);
    setList(r.data.list);
  }, [session]);
  useEffect(() => {
    void load();
  }, [load]);

  const payCard = async () => {
    if (!session) return;
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    setBusy("card");
    const r = await buyByCard(session, 5);
    setBusy(null);
    if (!r.ok || !r.data.order.checkoutUrl) {
      tab?.close();
      return void toast.error(r.ok ? te.errors.provider : te.errors[r.error]);
    }
    if (tab) tab.location.href = r.data.order.checkoutUrl;
    else window.location.assign(r.data.order.checkoutUrl);
    // the wallet waits for the payment and shows the Tide arriving
    navigate(`/wallet?order=${r.data.order.id}`);
  };
  const payCrypto = async (c: "usdt" | "cro") => {
    if (!session) return;
    setBusy(c);
    const r = await buyByCrypto(session, 5, c);
    setBusy(null);
    if (!r.ok) return void toast.error(te.errors[r.error]);
    toast.message(t.waitingCrypto);
    navigate("/wallet");
  };

  const seats = offer?.seats ?? 100;
  const byN = new Map(list.map((s) => [s.n, s]));
  const store = isStoreBuild;
  const btn = "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50";

  return (
    <Shell title={t.title} icon={Gem} accent="text-amber-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-amber-300/50 bg-gradient-to-br from-slate-900 via-indigo-950 to-amber-950/70 p-5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-48 w-48 rounded-full bg-amber-300/10 blur-3xl" aria-hidden />
        <p className="relative text-xs uppercase tracking-[0.25em] text-amber-200/80">{t.kicker}</p>
        <h2 className="relative mt-1 text-2xl font-bold text-amber-50">{t.headline}</h2>
        <p className="relative mt-2 max-w-2xl text-sm leading-relaxed text-amber-50/90">{t.intro}</p>
        <ul className="relative mt-4 grid gap-2 sm:grid-cols-2">
          {t.gets(offer?.tide ?? 3000).map((g) => (
            <li key={g} className="flex items-start gap-2 rounded-xl bg-black/30 p-3 text-sm text-amber-50">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              {g}
            </li>
          ))}
        </ul>
        <p className="relative mt-3 text-xs text-amber-100/70">{t.honest}</p>

        <div className="relative mt-5">
          {!offer ? (
            failed ? <p className="text-sm text-amber-100">{t.failed}</p> : <Loader2 className="h-5 w-5 animate-spin text-amber-200" />
          ) : offer.mine ? (
            <p className="rounded-xl bg-amber-400/20 p-3 text-sm font-semibold text-amber-100">{t.mine(offer.mine)}</p>
          ) : offer.left <= 0 || !offer.enabled ? (
            <p className="text-sm font-semibold text-amber-100">{t.soldOut}</p>
          ) : (
            <>
              <p className="mb-3 font-display text-lg font-bold text-amber-200">{t.left(offer.left, offer.seats)}</p>
              {store ? (
                <p className="text-sm text-amber-100">{t.storeNote}</p>
              ) : !session ? (
                <Link to="/login?next=/founders" className={`${btn} bg-amber-400 text-slate-950 hover:bg-amber-300`}>
                  <LogIn className="h-4 w-4" />
                  {t.signIn}
                </Link>
              ) : !offer.open ? (
                <div className="space-y-2">
                  <p className="text-sm text-amber-100">{t.waitingCrypto}</p>
                  <Link to="/wallet" className={`${btn} bg-white/10 text-white hover:bg-white/20`}><Wallet className="h-4 w-4" />{t.toWallet}</Link>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={busy !== null} onClick={() => void payCard()} className={`${btn} bg-amber-400 text-slate-950 hover:bg-amber-300`}>
                    {busy === "card" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                    {t.payCard(eur(offer.eurCents))}
                  </button>
                  <button type="button" disabled={busy !== null} onClick={() => void payCrypto("usdt")} className={`${btn} bg-white/10 text-white hover:bg-white/20`}>
                    {busy === "usdt" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bitcoin className="h-4 w-4" />}
                    {t.payCrypto(coin(offer.usdtMicro), "USDT")}
                  </button>
                  {offer.croMicro && (
                    <button type="button" disabled={busy !== null} onClick={() => void payCrypto("cro")} className={`${btn} bg-white/10 text-white hover:bg-white/20`}>
                      {busy === "cro" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bitcoin className="h-4 w-4" />}
                      {t.payCrypto(coin(offer.croMicro), "CRO")}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-border/60 bg-gradient-to-b from-slate-800/60 to-slate-900/80 p-4">
        <h2 className="mb-3 font-semibold text-amber-200">{t.seatsTitle}</h2>
        <ol className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: seats }, (_, i) => i + 1).map((k) => {
            const s = byN.get(k);
            return (
              <li
                key={k}
                className={`flex items-center gap-2 truncate rounded-md px-2 py-1.5 text-xs ${s ? "bg-amber-400/20 text-amber-50" : "bg-black/20 text-muted-foreground"}`}
                title={s?.name}
              >
                <span className="font-mono text-amber-300/90">#{k}</span>
                <span className="truncate">{s ? s.name : t.free}</span>
              </li>
            );
          })}
        </ol>
      </section>
    </Shell>
  );
}
