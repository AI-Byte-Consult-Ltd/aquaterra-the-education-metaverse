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
      try {
        if (localStorage.getItem(SEEN) === String(promo.id)) return;
      } catch {
        /* private mode: show it anyway */
      }
      show = () => {
        show = null;
        try {
          localStorage.setItem(SEEN, String(promo.id));
        } catch {
          /* private mode */
        }
        // the event title is written in English on the server: other languages get a translated one
        const u = uiStrings(language);
        toast(language === "en" ? `${promo.title}: +${promo.bonusPct}% Tide` : u.promoTitle(promo.bonusPct), {
          description: u.promoToast(promo.bonusPct, (5000).toLocaleString("en"), (5000 + promoBonus(promo, 5000)).toLocaleString("en")),
          id: TOAST,
          duration: 20000,
          action: { label: u.promoGet, onClick: () => navigate("/wallet") },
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
