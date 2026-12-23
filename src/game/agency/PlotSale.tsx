import { useState } from "react";
import { Loader2, Sparkles, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { addListing, buyListing, cancelListing, sellerGets, type AgencyError, type AgencyLaws, type Listing } from "./api";
import { agencyStrings } from "./strings";
import { saleStrings } from "./saleStrings";

interface Props {
  plotId: number;
  mine: boolean;
  /** The open listing of this plot, if its owner sells it. */
  listing: Listing | null;
  laws: AgencyLaws | null;
  /** Tide the visitor may spend on a purchase from a resident. */
  free: number | null;
  /** How many of the owner's decorations stand here. */
  decor: number;
  session: string | null;
  onSignIn: () => void;
  onExpired: () => void;
  onChanged: () => Promise<void> | void;
}

/** Selling and buying a plot in its own card on the map. The rules are those of First Light Realty (server/agency). */
export default function PlotSale({ plotId, mine, listing, laws, free, decor, session, onSignIn, onExpired, onChanged }: Props) {
  const { language } = useLanguage();
  const t = agencyStrings(language);
  const s = saleStrings(language);
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState(false);
  const [price, setPrice] = useState("");
  const [withDecor, setWithDecor] = useState(true);
  const [busy, setBusy] = useState(false);

  const act = async (call: (session: string) => Promise<{ ok: boolean; error?: AgencyError }>, done: string) => {
    if (!session) return onSignIn();
    setBusy(true);
    const r = await call(session);
    if (r.ok) {
      toast.success(done);
      setOpen(false);
      setPrice("");
    } else if (r.error === "session") onExpired();
    else toast.error(t.errors[r.error ?? "action"]);
    await onChanged();
    setBusy(false);
    setSure(false);
  };

  const box = "space-y-2 rounded-lg border border-amber-300/50 bg-amber-300/[0.08] p-2.5";
  const main = "flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md bg-amber-300 px-3 text-sm font-semibold text-black hover:bg-amber-200 disabled:opacity-50";
  const soft = "flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-border px-3 text-sm hover:border-amber-300/60 disabled:opacity-50";
  const spin = <Loader2 className="h-4 w-4 animate-spin" />;

  if (listing) {
    const total = listing.price + listing.duty;
    const short = !mine && free !== null && free < total ? total - free : 0;
    const pieces = listing.decor?.length ?? 0;
    return (
      <div className={box}>
        <div className="flex items-baseline justify-between gap-2">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-amber-100"><Tag className="h-4 w-4 text-amber-300" />{s.forSale}</span>
          <span className="font-display text-lg font-bold text-amber-200">{t.tide(listing.price)}</span>
        </div>
        {pieces > 0 && <p className="flex items-center gap-1.5 text-xs text-amber-100/90"><Sparkles className="h-3.5 w-3.5 shrink-0" />{s.decorIn(pieces)}</p>}
        {mine ? (
          <button disabled={busy} onClick={() => void act((k) => cancelListing(k, listing.id), t.cancelled)} className={`${soft} w-full`}>
            {busy ? spin : <X className="h-4 w-4" />}{t.cancel}
          </button>
        ) : sure ? (
          <div className="flex gap-2">
            <button disabled={busy} onClick={() => void act((k) => buyListing(k, listing.id), t.bought(listing.title))} className={main}>{busy ? spin : s.yes}</button>
            <button disabled={busy} onClick={() => setSure(false)} className={soft}>{s.no}</button>
          </div>
        ) : (
          <button disabled={busy || short > 0} onClick={() => (session ? setSure(true) : onSignIn())} className={`${main} w-full`}>{t.buy(listing.price, listing.duty)}</button>
        )}
        {!mine && (short > 0 || listing.duty > 0) && <p className="text-[11px] text-muted-foreground">{short > 0 ? s.short(short) : s.duty(listing.duty)}</p>}
      </div>
    );
  }

  if (!mine) return null;
  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-amber-300/50 px-3 text-sm font-semibold text-amber-100 hover:bg-amber-300/10">
        <Tag className="h-4 w-4 text-amber-300" />{s.sell}
      </button>
    );
  }
  const p = Number(price || 0);
  return (
    <form className={box} onSubmit={(e) => {
      e.preventDefault();
      if (p > 0) void act((k) => addListing(k, "plot", String(plotId), p, decor > 0 && withDecor), t.listed);
    }}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-amber-100"><Tag className="h-4 w-4 text-amber-300" />{s.sell}</span>
        <button type="button" aria-label={t.close} onClick={() => setOpen(false)} className="p-1 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
      </div>
      <div className="flex gap-2">
        <input autoFocus inputMode="numeric" aria-label={t.priceLabel} placeholder={t.priceLabel} value={price}
          onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, "").replace(/^0+/, "").slice(0, 9))}
          className="h-10 w-0 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-base" />
        <button type="submit" disabled={busy || p < 1} className={main}>{busy ? spin : t.list}</button>
      </div>
      {p > 0 && laws && <p className="text-xs font-medium text-amber-100">{t.youGet(sellerGets(p, laws))}</p>}
      {decor > 0 && (
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={withDecor} onChange={(e) => setWithDecor(e.target.checked)} className="mt-0.5 h-4 w-4 accent-amber-300" />
          <span>{s.withDecor(decor)}<span className="block text-[11px] leading-snug text-muted-foreground">{withDecor ? s.stay : s.decorOut}</span></span>
        </label>
      )}
      <p className="text-[11px] leading-snug text-muted-foreground">{s.hint} {s.house}</p>
    </form>
  );
}
