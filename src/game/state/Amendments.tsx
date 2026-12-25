import { useState } from "react";
import { Ban, Check, History, Loader2, PenLine, X } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { amend, amendAnswer, vetoAmendment, vetoProposal, type Amendment, type Proposal, type Result } from "./api";
import { amendWords, fillAll } from "./amendWords";
import { useStateT } from "./ui";

const field = "w-full rounded-md border border-input bg-background/60 px-2 py-1.5 text-sm outline-none focus:border-primary";
const tone: Record<Amendment["status"], string> = {
  pending: "border-amber-400/60 text-amber-200",
  accepted: "border-emerald-400/60 text-emerald-300",
  declined: "border-border text-muted-foreground",
  vetoed: "border-rose-400/60 text-rose-300",
};

/** Amendments to one proposal, its earlier texts, and the veto of the Founder. The server decides who may do what. */
export function Amendments({ p, onChange }: { p: Proposal; onChange: (p: Proposal) => void }) {
  const { language } = useLanguage();
  const w = amendWords(language);
  const { t, when } = useStateT();
  const { session, signOut } = useAccount();
  const [busy, setBusy] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ title: string; body: string; why: string } | null>(null);
  const [sure, setSure] = useState<number | null>(null);
  const [veto, setVeto] = useState<{ id: number | null; why: string } | null>(null);

  const list = p.amendments ?? [];
  const old = p.versions ?? [];
  if (!list.length && !old.length && !p.canAmend && !p.canVeto) return null;

  const act = async (key: string, run: () => Promise<Result<{ proposal: Proposal }>>, done?: () => void) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    if (r.ok) {
      done?.();
      onChange(r.data.proposal);
    } else if (r.error === "session") signOut();
    else toast.error(t.errors[r.error]);
  };
  const button = (key: string, label: string, Icon: typeof Check, cls: string, onClick: () => void) => (
    <button disabled={!!busy} onClick={onClick} className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-semibold disabled:opacity-50 ${cls}`}>
      {busy === key ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
      {label}
    </button>
  );
  const vetoForm = (id: number | null) => (
    <div className="mt-2 space-y-2 rounded-lg border border-rose-400/50 bg-rose-400/5 p-3">
      <p className="text-xs text-muted-foreground">{w.vetoHelp}</p>
      <input value={veto!.why} maxLength={280} onChange={(e) => setVeto({ id, why: e.target.value })} placeholder={w.vetoWhy} aria-label={w.vetoWhy} className={field} />
      <div className="flex flex-wrap gap-2">
        {button("veto", w.veto, Ban, "bg-rose-500 text-black hover:bg-rose-400", () =>
          act("veto", () => (id == null ? vetoProposal(session!, p.id, veto!.why) : vetoAmendment(session!, id, veto!.why)), () => setVeto(null)))}
        {button("x", w.cancel, X, "border border-border", () => setVeto(null))}
      </div>
    </div>
  );
  const vetoButton = (id: number | null) => button("v", w.veto, Ban, "border border-rose-400/60 text-rose-300 hover:bg-rose-400/10", () => setVeto({ id, why: "" }));

  return (
    <section className="space-y-3">
      {(list.length > 0 || p.canAmend) && (
        <>
          <h2 className="font-display font-bold">{w.title}</h2>
          <p className="text-xs text-muted-foreground">{w.intro}</p>
        </>
      )}
      {list.map((a) => (
        <article key={a.id} className="rounded-xl border border-border bg-card/40 p-3 text-sm">
          <div className="flex items-start justify-between gap-2">
            <span><span className="font-semibold">{a.author}</span> <span className="text-xs text-muted-foreground">{when(a.at)}</span></span>
            <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs ${tone[a.status]}`}>{w[a.status]}</span>
          </div>
          <p className="mt-1">{a.reason}</p>
          {a.note && <p className="mt-1 text-muted-foreground">{w[a.status]}: {a.note}</p>}
          <details className="mt-1" open={a.status === "pending" && !!p.me?.isAuthor}>
            <summary className="cursor-pointer text-primary">{w.show}</summary>
            <div className="mt-2 rounded-lg bg-muted/40 p-3">
              <div className="font-semibold">{a.title}</div>
              <p className="whitespace-pre-line">{a.body}</p>
            </div>
          </details>
          {a.status === "pending" && session && (
            <div className="mt-2 space-y-2">
              <div className="flex flex-wrap gap-2">
                {p.me?.isAuthor && (sure === a.id
                  ? button(`a${a.id}`, w.acceptSure, Check, "bg-emerald-500 text-black hover:bg-emerald-400", () => act(`a${a.id}`, () => amendAnswer(session, a.id, "yes"), () => setSure(null)))
                  : button("sure", w.accept, Check, "bg-emerald-500 text-black hover:bg-emerald-400", () => setSure(a.id)))}
                {p.me?.isAuthor && button(`d${a.id}`, w.decline, X, "border border-border hover:bg-muted/50", () => act(`d${a.id}`, () => amendAnswer(session, a.id, "no")))}
                {p.canVeto && veto?.id !== a.id && vetoButton(a.id)}
              </div>
              {sure === a.id && <p className="text-xs text-amber-200">{w.acceptHelp}</p>}
              {veto && veto.id === a.id && vetoForm(a.id)}
            </div>
          )}
        </article>
      ))}

      {p.canAmend && session && !draft && button("open", w.propose, PenLine, "bg-primary text-primary-foreground hover:bg-primary/90", () => setDraft({ title: p.title, body: p.body, why: "" }))}
      {p.canAmend && session && draft && (
        <div className="space-y-2 rounded-xl border border-primary/50 p-3">
          <label className="block text-xs text-muted-foreground">{w.newTitle}
            <input value={draft.title} maxLength={120} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className={`${field} text-foreground`} />
          </label>
          <label className="block text-xs text-muted-foreground">{w.newText}
            <textarea value={draft.body} maxLength={4000} rows={10} onChange={(e) => setDraft({ ...draft, body: e.target.value })} className={`${field} text-foreground`} />
          </label>
          <label className="block text-xs text-muted-foreground">{w.why}
            <input value={draft.why} maxLength={280} onChange={(e) => setDraft({ ...draft, why: e.target.value })} className={`${field} text-foreground`} />
          </label>
          <div className="flex flex-wrap gap-2">
            {button("send", w.send, Check, "bg-primary text-primary-foreground hover:bg-primary/90", () =>
              act("send", () => amend(session, p.id, draft.title, draft.body, draft.why), () => { setDraft(null); toast.success(w.sent); }))}
            {button("c", w.cancel, X, "border border-border", () => setDraft(null))}
          </div>
        </div>
      )}

      {old.length > 0 && (
        <details>
          <summary className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold"><History className="h-4 w-4" />{w.history} ({old.length})</summary>
          <div className="mt-2 space-y-2">
            {old.map((v) => (
              <div key={v.n} className="rounded-lg border border-border p-3 text-sm">
                <div className="text-xs text-muted-foreground">{fillAll(w.support, v.signatures, v.votes, when(v.until))}</div>
                <div className="font-semibold">{v.title}</div>
                <p className="whitespace-pre-line text-muted-foreground">{v.body}</p>
              </div>
            ))}
          </div>
        </details>
      )}

      {p.canVeto && session && (veto && veto.id === null ? vetoForm(null) : vetoButton(null))}
    </section>
  );
}
