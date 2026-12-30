import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { fetchExchange } from "./api";
import { promoBonus, readPromo } from "./TidePromo";
import { useLanguage } from "@/i18n/LanguageContext";
import { uiStrings } from "@/game/ui/strings";
import { isSeated, onSeat } from "@/game/lanterns/seat";

const SEEN = "aq-promo-seen";
const TOAST = "tide-promo";
const seenPromo = () => {
  try {
    return localStorage.getItem(SEEN);
  } catch {
    return null;
  }
};
export const markPromoSeen = (id: number) => {
  try {
    localStorage.setItem(SEEN, String(id));
  } catch {
    /* private mode */
  }
};

/**
 * Tells every visitor (site and app) about a running Tide bonus event once per event per device:
 * a toast with a button to the wallet. The event itself comes from the server (aquaterra_tide_promo_now()).
 */
const PromoNotice = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { language } = useLanguage();
  const inGame = pathname !== "/" && !pathname.startsWith("/start") && !pathname.startsWith("/wallet");
  useEffect(() => {
    if (!inGame) return;
    let stop = false;
    let show: (() => void) | null = null;
    // on the bench the message waits until the resident stands up
    const unseat = onSeat((on) => {
      if (on) toast.dismiss(TOAST);
      else show?.();
    });
    const id = window.setTimeout(async () => {
      const r = await fetchExchange(null);
      const promo = r.ok ? readPromo(r.data.promo) : null;
      if (stop || !promo) return;
      if (seenPromo() === String(promo.id)) return;
      show = () => {
        show = null;
        // the offer at sign-in may have told it meanwhile
        if (seenPromo() === String(promo.id)) return;
        markPromoSeen(promo.id);
        // the event title is written in English on the server: other languages get a translated one
        const u = uiStrings(language);
        toast(language === "en" ? `${promo.title}: +${promo.bonusPct}% Tide` : u.promoTitle(promo.bonusPct), {
          description: u.promoToast(promo.bonusPct, (5000).toLocaleString("en"), (5000 + promoBonus(promo, 5000)).toLocaleString("en")),
          id: TOAST,
          duration: 6000,
          action: { label: u.promoGet, onClick: () => navigate("/shop") },
        });
      };
      if (!isSeated()) show();
    }, 4000);
    return () => {
      stop = true;
      unseat();
      window.clearTimeout(id);
    };
  }, [inGame, navigate, language]);
  return null;
};

export default PromoNotice;
