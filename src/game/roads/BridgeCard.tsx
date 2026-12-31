import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { buyRoad, fetchRoads, isBridgeRoad, type RoadsView } from "./api";
import { BridgeDeal } from "./BridgeDeal";
import { bridgeStrings } from "./bridgeStrings";
import { roadsStrings } from "./strings";

/** Map card of the finished Bridge: who owns it, what a crossing costs, and the purchase. */
export function BridgeCard() {
  const { language } = useLanguage();
  const { session, signOut } = useAccount();
  const { refresh } = useEconomy();
  const [view, setView] = useState<RoadsView | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const t = roadsStrings(language);

  useEffect(() => {
    let live = true;
    void fetchRoads(session).then((r) => {
      if (!live) return;
      if (r.ok) setView(r.data);
      else if (r.error === "session") signOut();
      else setFailed(true);
    });
    return () => { live = false; };
  }, [session, signOut]);

  if (failed) return <p className="text-sm text-destructive">{t.errors.network}</p>;
  if (!view) return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
  const road = view.roads.find(isBridgeRoad);
  if (!road) return null;
  const buy = async () => {
    if (!session) return;
    setBusy(true);
    const r = await buyRoad(session, road.id);
    setBusy(false);
    if (!r.ok) {
      if (r.error === "session") signOut();
      else toast.error(t.errors[r.error]);
      return;
    }
    setView(r.data);
    toast.success(bridgeStrings(language).yours);
    void refresh();
  };
  return <BridgeDeal road={road} balance={session ? view.balance ?? 0 : null} busy={busy} onBuy={() => void buy()} />;
}
