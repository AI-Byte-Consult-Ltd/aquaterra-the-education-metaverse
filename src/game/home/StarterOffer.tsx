/**
 * The Starter Pack offer, once, right after the first plot (1.7.3): the pack holds a home for it. In the
 * store apps it sells the store product (tide_starter, priced per country in Play Console); on the website it
 * opens the wallet, where the website Starter Pack is. The server lists the pack only while the resident may
 * buy it, and keeps the home until it is built (server/packs/packs.sql).
 */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Home, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { isStoreBuild } from "@/lib/storeBuild";
import { buyStorePack, loadStorePacks, type StorePack } from "@/game/exchange/storeBilling";
import { fetchExchange } from "@/game/exchange/api";
import { packStrings } from "@/game/exchange/packs";
import { promoBonus, readPromo, type TidePromo } from "@/game/exchange/TidePromo";
import { exchangeStrings } from "@/game/exchange/strings";
import { homeStrings } from "./strings";

const KEY = (email: string) => `aquaterra-starter-offer:${email}`;
export const starterOfferSeen = (email: string) => {
  try {
    return localStorage.getItem(KEY(email)) === "1";
  } catch {
    return true;
  }
};
const markSeen = (email: string) => {
  try {
    localStorage.setItem(KEY(email), "1");
  } catch {
    /* ignore */
  }
};

interface Props { session: string; email: string; onClose: () => void; /** The home is paid: build it. */ onBought: () => void }

export default function StarterOffer({ session, email, onClose, onBought }: Props) {
  const { language } = useLanguage();
  const t = homeStrings(language);
  const tp = packStrings(language);
  const te = exchangeStrings(language).store;
  const { refresh } = useEconomy();
  const navigate = useNavigate();
  const [pack, setPack] = useState<Pick<StorePack, "sku" | "tide" | "price"> | null>(null);
  const [promo, setPromo] = useState<TidePromo | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    const show = (p: typeof pack, pr: TidePromo | null) => {
      if (!live) return;
      if (!p) return onClose();
      markSeen(email);
      setPromo(pr);
      setPack(p);
    };
    if (isStoreBuild) {
      void loadStorePacks(session).then((r) =>
        typeof r === "string" ? live && onClose() : show((r.enabled && r.packs.find((x) => x.starter && x.price)) || null, r.promo));
    } else {
      void fetchExchange(session).then((r) => {
        const s = r.ok ? r.data.starter : null;
        show(s?.open ? { sku: "web", tide: s.tide, price: null } : null, r.ok ? readPromo(r.data.promo) : null);
      });
    }
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!pack) return null;
  const buy = async () => {
    if (!isStoreBuild) {
      onClose();
      navigate("/wallet?buy=starter");
      return;
    }
    setBusy(true);
    const r = await buyStorePack(session, pack.sku);
    setBusy(false);
    if (typeof r === "string") {
      if (r !== "cancelled") toast.error(te.errors[r]);
      return;
    }
    const tide = r.tide ?? pack.tide;
    toast.success(te.added((tide + promoBonus(promo, tide)).toLocaleString("en")));
    void refresh();
    onClose();
    onBought();
  };
  return (
    <div role="dialog" aria-label={tp.offerTitle}
      className="absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-30 rounded-xl border border-amber-300/50 bg-background/95 p-4 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-4 md:inset-x-auto md:bottom-6 md:left-1/2 md:w-[26rem] md:-translate-x-1/2">
      <button onClick={onClose} aria-label={t.offerLater} className="absolute end-3 top-3 rounded-md p-0.5 text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3 pe-6">
        <Home className="mt-0.5 h-8 w-8 shrink-0 text-amber-300" />
        <div>
          <p className="font-display text-base font-bold">{tp.offerTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{tp.offerText(pack.tide)}</p>
          {promoBonus(promo, pack.tide) > 0 && <p className="mt-1 text-sm font-semibold text-amber-300">{te.bonus(promoBonus(promo, pack.tide).toLocaleString("en"))}</p>}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button onClick={onClose} className="h-9 rounded-md px-3 text-sm text-muted-foreground hover:text-foreground">{t.offerLater}</button>
        <button onClick={() => void buy()} disabled={busy}
          className="ms-auto flex h-9 items-center gap-2 rounded-md bg-amber-300 px-4 text-sm font-bold text-amber-950 hover:bg-amber-200 disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.offerBuy}{pack.price ? ` · ${pack.price}` : ""}
        </button>
      </div>
    </div>
  );
}
