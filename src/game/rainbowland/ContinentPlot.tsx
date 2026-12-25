import { useNavigate } from "react-router-dom";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import PlotSale from "@/game/agency/PlotSale";
import { useSales } from "@/game/agency/useSales";
import PlotStepper from "@/game/build/PlotStepper";
import { plotPath } from "@/game/build/plotPath";
import { useLanguage } from "@/i18n/LanguageContext";
import { worldStrings } from "@/game/world/strings";

/** A swapped plot of Rainbowland or Prism Hills: selling and buying it as on the main map, and the way to my next plot. */
export default function ContinentPlot({ plotId, mine, onChanged }: { plotId: number; mine: boolean; onChanged: () => void }) {
  const { session, signOut } = useAccount();
  const economy = useEconomy();
  const sales = useSales(session);
  const navigate = useNavigate();
  const t = worldStrings(useLanguage().language);
  return (
    <div className="space-y-2">
      {mine && <PlotStepper plots={economy.wallet?.plots ?? []} current={plotId} label={t.menuPlots} onGo={(p) => navigate(plotPath(p, true))} />}
      <PlotSale
        plotId={plotId} mine={mine} listing={sales.listings.get(plotId) ?? null} laws={sales.laws} free={sales.free} decor={0} session={session}
        onSignIn={() => navigate("/login")} onExpired={signOut}
        onChanged={async () => {
          await Promise.all([sales.refresh(), economy.refresh()]);
          onChanged();
        }}
      />
    </div>
  );
}
