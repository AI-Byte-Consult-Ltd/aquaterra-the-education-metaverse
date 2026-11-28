import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { fetchLaws, repealLaw } from "./api";
import { useLoad, useStateT } from "./ui";

/** Laws in force in /admin. The Founder can repeal one; it stays in the statute book as ended. */
export default function AdminLaws({ founder }: { founder: boolean }) {
  const { t } = useStateT();
  const { session } = useAccount();
  const [tick, setTick] = useState(0);
  const laws = useLoad(fetchLaws, [tick]);
  const [armed, setArmed] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const list = (laws.data?.laws ?? []).filter((l) => l.inForce && (l.kind === "resolution" || l.kind === "strategy"));

  const repeal = async (id: number) => {
    if (!session) return;
    if (armed !== id) return setArmed(id);
    setBusy(true);
    const r = await repealLaw(session, id);
    setBusy(false);
    setArmed(null);
    if (r.ok) {
      toast.success(r.data.outcome);
      setTick((n) => n + 1);
    } else toast.error(t.errors[r.error]);
  };

  return (
    <div>
      <h2 className="mb-1 font-display text-lg font-bold">{t.adminLaws}</h2>
      <p className="mb-3 text-sm text-muted-foreground">{t.adminLawsHelp}</p>
      {!laws.data ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : list.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.noLawsInForce}</p>
      ) : (
        <ul className="space-y-2">
          {list.map((l) => (
            <li key={l.id} className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
              <div className="min-w-0">
                <div className="font-semibold">#{l.id} {l.title}</div>
                <div className="truncate text-sm text-muted-foreground">{l.body}</div>
              </div>
              {founder && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void repeal(l.id)}
                  className="shrink-0 rounded-md border border-destructive/60 px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10 disabled:opacity-50"
                >
                  {armed === l.id ? t.repealConfirm : t.repeal}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
