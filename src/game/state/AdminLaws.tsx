import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { fetchLaws, founderLaw, repealLaw } from "./api";
import type { Decision } from "./codex";
import { useCodex } from "./codex-ui";
import { useLoad, useStateT } from "./ui";

/** Laws in force in /admin. The Founder can repeal one; it stays in the statute book as ended. */
export default function AdminLaws({ founder }: { founder: boolean }) {
  const { t } = useStateT();
  const { session } = useAccount();
  const [tick, setTick] = useState(0);
  const laws = useLoad(fetchLaws, [tick]);
  const [armed, setArmed] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const list = (laws.data?.laws ?? []).filter((l) => l.inForce && (l.kind === "resolution" || l.kind === "strategy" || l.kind === "founder"));

  const c = useCodex();
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  const decide = async (e: FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setBusy(true);
    const r = await founderLaw(session, title, text);
    setBusy(false);
    if (r.ok) {
      toast.success(c.founderLawDone);
      setTitle("");
      setText("");
      setTick((n) => n + 1);
    } else toast.error(t.errors[r.error]);
  };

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
                <div className="font-semibold">#{l.id} {c.decisions[l.code as Decision]?.title ?? l.title}</div>
                <div className="truncate text-sm text-muted-foreground">{c.decisions[l.code as Decision]?.text ?? l.body}</div>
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
      {founder && (
        <form onSubmit={decide} className="mt-5 space-y-2 rounded-2xl border border-amber-300/35 p-4">
          <h3 className="font-display font-bold text-amber-200">{c.founderLaw}</h3>
          <p className="text-sm text-muted-foreground">{c.founderLawHelp}</p>
          <input value={title} onChange={(e) => setTitle(e.target.value)} minLength={5} maxLength={120} required placeholder={t.titleLabel} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm" />
          <textarea value={text} onChange={(e) => setText(e.target.value)} minLength={20} maxLength={4000} required rows={4} placeholder={t.bodyLabel} className="w-full rounded-xl border border-input bg-background p-3 text-sm" />
          <button disabled={busy} className="h-11 rounded-xl bg-amber-300 px-4 text-sm font-semibold text-slate-950 disabled:opacity-50">{t.submit}</button>
        </form>
      )}
    </div>
  );
}
