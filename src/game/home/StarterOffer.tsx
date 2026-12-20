/**
 * The Starter Pack offer, once, right after the first home is built (1.5.0). In the store apps it sells
 * the store product (tide_starter, priced per country in Play Console); on the website it opens the
 * wallet, where the website Starter Pack is. The server lists the pack only while the resident may buy it.
 */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Gift, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { isStoreBuild } from "@/lib/storeBuild";
import { buyStorePack, loadStorePacks, type StorePack } from "@/game/exchange/storeBilling";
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

export default function StarterOffer({ session, email, onClose }: { session: string; email: string; onClose: () => void }) {
  const { language } = useLanguage();
  const t = homeStrings(language);
  const te = exchangeStrings(language).store;
  const { refresh } = useEconomy();
  const navigate = useNavigate();
  const [pack, setPack] = useState<StorePack | null | undefined>(isStoreBuild ? undefined : { sku: "web", tide: 2500, label: "", price: null, starter: true });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    markSeen(email);
    if (!isStoreBuild) return;
    void loadStorePacks(session).then((r) => {
      const p = typeof r === "string" || !r.enabled ? null : r.packs.find((x) => x.starter && x.price) ?? null;
      setPack(p);
      if (!p) onClose();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!pack) return null;
  const buy = async () => {
    if (!isStoreBuild) {
      onClose();
      navigate("/wallet");
      return;
    }
    setBusy(true);
    const r = await buyStorePack(session, pack.sku);
    setBusy(false);
    if (typeof r === "string") {
      if (r !== "cancelled") toast.error(te.errors[r]);
      return;
    }
    toast.success(te.added((r.tide ?? pack.tide).toLocaleString("en")));
    void refresh();
    onClose();
  };
  return (
    <div role="dialog" aria-label={t.offerTitle}
      className="absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-30 rounded-xl border border-amber-300/50 bg-background/95 p-4 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-4 md:inset-x-auto md:bottom-6 md:left-1/2 md:w-[26rem] md:-translate-x-1/2">
      <button onClick={onClose} aria-label={t.offerLater} className="absolute right-3 top-3 rounded-md p-0.5 text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <Gift className="mt-0.5 h-8 w-8 shrink-0 text-amber-300" />
        <div>
          <p className="font-display text-base font-bold">{t.offerTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.offerText(pack.tide)}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button onClick={onClose} className="h-9 rounded-md px-3 text-sm text-muted-foreground hover:text-foreground">{t.offerLater}</button>
        <button onClick={() => void buy()} disabled={busy}
          className="ml-auto flex h-9 items-center gap-2 rounded-md bg-amber-300 px-4 text-sm font-bold text-amber-950 hover:bg-amber-200 disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.offerBuy}{pack.price ? ` · ${pack.price}` : ""}
        </button>
      </div>
    </div>
  );
}
