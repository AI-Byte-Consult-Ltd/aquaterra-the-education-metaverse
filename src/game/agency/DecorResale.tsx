import { useCallback, useEffect, useState } from "react";
import { Loader2, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { COLOR_HEX } from "@/game/decor/api";
import { decorStrings } from "@/game/decor/strings";
import { addListing, buyListing, cancelListing, fetchListings, fetchMine, sellerGets, type AgencyView, type Result } from "./api";
import { agencyStrings } from "./strings";
import { saleStrings } from "./saleStrings";

/** Decorations residents sell to each other (server/agency/resale.sql), for the Decor page. */
export function useResale(session: string | null, onExpired: () => void, onMoved: () => void) {
  const { language } = useLanguage();
  const t = agencyStrings(language);
  const [market, setMarket] = useState<AgencyView | null>(null);
  const [mine, setMine] = useState<AgencyView | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(async () => {
    const [m, a] = await Promise.all([fetchListings(session, "decor"), session ? fetchMine(session) : null]);
    if (m.ok) setMarket(m.data);
    if (a?.ok) setMine(a.data);
  }, [session]);
  useEffect(() => void load(), [load]);
  const act = async (key: string, call: () => Promise<Result<AgencyView>>, done: string) => {
    setBusy(key);
    const r = await call();
    if (r.ok) toast.success(done);
    else if (r.error === "session") onExpired();
    else toast.error(t.errors[r.error ?? "action"]);
    await load();
    onMoved();
    setBusy(null);
    return r.ok;
  };
  return { session, market, mine, busy, act };
}
type Sale = ReturnType<typeof useResale>;

export function ResaleMarket({ sale }: { sale: Sale }) {
  const { language } = useLanguage();
  const [t, s, d] = [agencyStrings(language), saleStrings(language), decorStrings(language)];
  const [sure, setSure] = useState<number | null>(null);
  const lots = (sale.market?.listings ?? []).filter((l) => l.kind === "decor" && l.piece);
  if (!sale.market) return null;
  return (
    <section>
      <h3 className="mb-2 mt-6 flex items-center gap-2 font-display text-lg font-semibold"><Tag className="h-4 w-4 text-amber-300" />{s.residents}</h3>
      {lots.length === 0 ? <p className="text-sm text-muted-foreground">{s.none}</p> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {lots.map((l) => {
            const p = l.piece!;
            const short = sale.mine?.free != null && sale.mine.free < l.price;
            return (
              <div key={l.id} className="flex flex-col items-center rounded-xl border border-amber-300/40 bg-amber-300/[0.06] p-3 text-center">
                <span className="relative text-4xl">
                  {p.color && <span className="absolute inset-0 rounded-full opacity-40 blur-md" style={{ background: COLOR_HEX[p.color] }} />}
                  <span className="relative">{d.emoji[p.item] ?? "✨"}</span>
                </span>
                <p className="mt-2 font-semibold">{p.name ?? d.items[p.item]}</p>
                <p className="max-w-full truncate text-[11px] text-muted-foreground">{t.by(l.seller)}</p>
                <p className="mt-1 text-xs text-emerald-300">{d.bonus(p.bonusPct)}</p>
                {l.mine ? (
                  <button type="button" disabled={sale.busy !== null} onClick={() => void sale.act("c" + l.id, () => cancelListing(sale.session!, l.id), t.cancelled)}
                    className="mt-2 min-h-9 w-full rounded-lg border border-border px-2 text-xs text-muted-foreground">{t.cancel}</button>
                ) : sale.session && (
                  <button type="button" disabled={sale.busy !== null || short}
                    onClick={() => (sure === l.id ? void sale.act("b" + l.id, () => buyListing(sale.session!, l.id), t.bought(p.name ?? d.items[p.item])).then(() => setSure(null)) : setSure(l.id))}
                    className="mt-2 flex min-h-9 w-full items-center justify-center rounded-lg bg-amber-300 px-2 text-xs font-semibold text-black disabled:opacity-40">
                    {sale.busy === "b" + l.id ? <Loader2 className="h-4 w-4 animate-spin" /> : sure === l.id ? s.yes : t.buy(l.price, 0)}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/** The Sell button of one piece in the storeroom, opening a price field under it. */
export function SellPiece({ sale, id }: { sale: Sale; id: number }) {
  const { language } = useLanguage();
  const [t, s] = [agencyStrings(language), saleStrings(language)];
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState("");
  const asset = sale.mine?.assets?.find((a) => a.kind === "decor" && a.ref === String(id));
  if (!asset || !sale.session) return null;
  const key = "s" + id;
  if (asset.listing) {
    const lot = sale.mine?.listings.find((l) => l.id === asset.listing);
    return (
      <div className="flex w-full items-center justify-between gap-2 text-xs text-amber-200">
        <span className="flex items-center gap-1.5"><Tag className="h-3.5 w-3.5" />{s.forSale}{lot && `: ${t.tide(lot.price)}`}</span>
        <button type="button" disabled={sale.busy !== null} onClick={() => void sale.act(key, () => cancelListing(sale.session!, asset.listing!), t.cancelled)}
          className="min-h-9 rounded-lg border border-border px-2 text-muted-foreground">{t.cancel}</button>
      </div>
    );
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex min-h-8 items-center gap-1 rounded-lg border border-amber-300/50 px-2 text-xs font-semibold text-amber-200">
        <Tag className="h-3.5 w-3.5" />{s.sellPiece}
      </button>
    );
  }
  const p = Number(price || 0);
  const laws = sale.mine?.laws;
  return (
    <form className="w-full space-y-1.5" onSubmit={(e) => {
      e.preventDefault();
      if (p > 0) void sale.act(key, () => addListing(sale.session!, "decor", String(id), p), t.listed).then((ok) => ok && setOpen(false));
    }}>
      <div className="flex gap-2">
        <input autoFocus inputMode="numeric" aria-label={t.priceLabel} placeholder={t.priceLabel} value={price}
          onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, "").replace(/^0+/, "").slice(0, 9))}
          className="h-10 w-0 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-base" />
        <button type="submit" disabled={sale.busy !== null || p < 1} className="flex min-h-10 items-center justify-center rounded-lg bg-amber-300 px-3 text-sm font-semibold text-black disabled:opacity-40">
          {sale.busy === key ? <Loader2 className="h-4 w-4 animate-spin" /> : t.list}
        </button>
        <button type="button" aria-label={t.close} onClick={() => setOpen(false)} className="px-1 text-muted-foreground"><X className="h-4 w-4" /></button>
      </div>
      {p > 0 && laws && <p className="text-xs text-amber-100">{t.youGet(sellerGets(p, laws))}</p>}
      <p className="text-[11px] leading-snug text-muted-foreground">{s.stay}</p>
    </form>
  );
}
