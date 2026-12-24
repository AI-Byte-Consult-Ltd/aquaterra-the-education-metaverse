import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { fetchMyIslands, votePermit, type PermitVote } from "./api";
import { islandStrings } from "./strings";

/** Open requests to raise an island, for the members of the Council. */
export default function PermitVotes({ session }: { session: string | null }) {
  const { language } = useLanguage();
  const t = islandStrings(language);
  const [votes, setVotes] = useState<PermitVote[]>([]);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = session ? await fetchMyIslands(session) : null;
    setVotes(r?.ok ? r.data.votes : []);
  }, [session]);
  useEffect(() => void load(), [load]);
  if (!votes.length || !session) return null;
  const vote = async (plotId: number, yes: boolean) => {
    setBusy(true);
    const r = await votePermit(session, plotId, yes);
    setBusy(false);
    if (!r.ok) toast.error(t.errors[r.error]);
    else toast.success(t.done);
    await load();
  };
  return (
    <section className="mt-4 space-y-2 rounded-xl border border-teal-300/40 bg-teal-300/5 p-3">
      <h2 className="font-display text-lg font-bold">{t.council}</h2>
      {votes.map((v) => (
        <div key={v.plotId} className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2 text-sm">
          <p>
            {t.asks(v.who, v.address)}
            <span className="block text-xs text-muted-foreground">{t.until(new Date(v.endsAt).toLocaleString(language, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</span>
          </p>
          <div className="flex gap-1.5">
            {[true, false].map((yes) => (
              <button
                key={String(yes)}
                disabled={busy || v.own}
                aria-pressed={v.mine === yes}
                onClick={() => void vote(v.plotId, yes)}
                className={`h-9 rounded-md border px-3 disabled:opacity-50 ${v.mine === yes ? "border-teal-300 bg-teal-300/20" : "border-border hover:border-teal-300"}`}
              >
                {yes ? t.yes : t.no} · {yes ? v.yes : v.no}
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
