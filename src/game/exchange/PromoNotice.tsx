import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { fetchExchange } from "./api";
import { promoBonus, readPromo } from "./TidePromo";

const SEEN = "aq-promo-seen";

/**
 * Tells every visitor (site and app) about a running Tide bonus event once per event per device:
 * a toast with a button to the wallet. The event itself comes from the server (aquaterra_tide_promo_now()).
 */
const PromoNotice = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const inGame = pathname !== "/" && !pathname.startsWith("/start") && pathname !== "/wallet";
  useEffect(() => {
    if (!inGame) return;
    let stop = false;
    const id = window.setTimeout(async () => {
      const r = await fetchExchange(null);
      const promo = r.ok ? readPromo(r.data.promo) : null;
      if (stop || !promo) return;
      try {
        if (localStorage.getItem(SEEN) === String(promo.id)) return;
        localStorage.setItem(SEEN, String(promo.id));
      } catch {
        /* private mode: show it anyway */
      }
      toast(`${promo.title}: +${promo.bonusPct}% Tide`, {
        description: `Every Tide pack comes with ${promo.bonusPct}% extra Tide (5,000 → ${(5000 + promoBonus(promo, 5000)).toLocaleString("en")}). Limited time.`,
        duration: 20000,
        action: { label: "Get Tide", onClick: () => navigate("/wallet") },
      });
    }, 4000);
    return () => {
      stop = true;
      window.clearTimeout(id);
    };
  }, [inGame, navigate]);
  return null;
};

export default PromoNotice;
