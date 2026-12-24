import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Lightbulb, Loader2, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { castVote, putOff, type Ballot, type IdeaVote } from "./votes";
import { voteStrings } from "./voteStrings";
import { ideaStrings } from "./strings";

/** One vote: the idea, two buttons, and the count once it is known. Used on the ideas board and in the window on the map. */
export function VoteCard({ vote, onVoted }: { vote: IdeaVote; onVoted: (v: IdeaVote) => void }) {
  const { language } = useLanguage();
  const t = voteStrings(language);
  const { session, signOut } = useAccount();
  const [busy, setBusy] = useState<Ballot | null>(null);
  const cast = async (b: Ballot) => {
    if (!session || busy) return;
    setBusy(b);
    const r = await castVote(session, vote.id, b, language);
    setBusy(null);
    if (r.ok) return onVoted(r.data.vote);
    toast.error(t.errors[r.error]);
    if (r.error === "session") signOut();
  };
  const date = new Date(vote.endsAt * 1000).toLocaleDateString(language, { day: "numeric", month: "long" });
  const yes = vote.yes ?? 0;
  const no = vote.no ?? 0;
  const known = vote.yes !== null;
  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs text-muted-foreground">
          {ideaStrings(language).topics[vote.category] ?? vote.category}
          {vote.author ? ` · ${t.by(vote.author)}` : ""}
        </p>
        <h3 dir="auto" className="mt-0.5 break-words font-display text-lg font-bold leading-snug">{vote.title}</h3>
        <p dir="auto" className="mt-1 max-h-[24dvh] overflow-y-auto whitespace-pre-wrap break-words text-sm text-muted-foreground">{vote.body}</p>
      </div>
      {vote.closed && (
        <p dir="auto" className={`rounded-lg border p-2.5 text-sm font-medium ${vote.vetoed ? "border-amber-400/50 bg-amber-400/10 text-amber-100" : vote.passed ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200" : "border-border bg-muted/40"}`}>
          {vote.vetoed ? t.vetoed : vote.passed ? t.passed : t.failed}
          {vote.vetoed && vote.note && <span className="mt-1 block break-words font-normal">{vote.note}</span>}
        </p>
      )}
      {!vote.closed && !vote.myVote && (
        <>
          <p className="text-sm font-medium">{t.question}</p>
          {session ? (
            <div className="grid grid-cols-2 gap-2">
              {(["for", "against"] as const).map((b) => (
                <button
                  key={b}
                  onClick={() => void cast(b)}
                  disabled={!!busy}
                  className={`flex h-11 items-center justify-center gap-2 rounded-md text-sm font-semibold disabled:opacity-60 ${b === "for" ? "bg-emerald-400 text-black hover:bg-emerald-300" : "border border-rose-300/60 text-rose-200 hover:bg-rose-400/10"}`}
                >
                  {busy === b ? <Loader2 className="h-4 w-4 animate-spin" /> : b === "for" ? <ThumbsUp className="h-4 w-4" /> : <ThumbsDown className="h-4 w-4" />}
                  {b === "for" ? t.yes : t.no}
                </button>
              ))}
            </div>
          ) : (
            <Link to="/login?next=/ideas" className="flex h-11 items-center justify-center rounded-md bg-emerald-400 text-sm font-semibold text-black">{t.signIn}</Link>
          )}
          <p className="text-xs text-muted-foreground">{t.rule} {t.vetoRule} {t.until(date)}.</p>
        </>
      )}
      {known && (
        <div className="space-y-1.5">
          {!vote.closed && (
            <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {t.thanks}
            </p>
          )}
          <div className="flex h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div className="bg-emerald-400" style={{ width: `${(100 * yes) / Math.max(1, yes + no)}%` }} />
            <div className="bg-rose-400" style={{ width: `${(100 * no) / Math.max(1, yes + no)}%` }} />
          </div>
          <p className="text-xs text-muted-foreground">
            {t.tally(yes, no)}
            {!vote.closed && ` · ${t.until(date)}`}
          </p>
        </div>
      )}
    </div>
  );
}

/** The window on the map: it can be closed at any time and comes back tomorrow, or from the button on the map. */
export function VoteWindow({ vote, onVoted, onClose }: { vote: IdeaVote; onVoted: (v: IdeaVote) => void; onClose: () => void }) {
  const { language } = useLanguage();
  const t = voteStrings(language);
  const close = () => {
    putOff(vote);
    onClose();
  };
  return (
    <div role="dialog" aria-label={vote.vetoed ? t.vetoed : vote.closed ? t.resultTitle : t.title}
      className="absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-30 rounded-xl border border-cyan-300/50 bg-background/95 p-4 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-4 md:inset-x-auto md:bottom-6 md:left-1/2 md:w-[26rem] md:-translate-x-1/2">
      <button onClick={close} aria-label={t.close} className="absolute end-2 top-2 flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" />
      </button>
      <p className="mb-2 flex items-center gap-2 pe-8 text-sm font-semibold text-cyan-200">
        <Lightbulb className="h-4 w-4 shrink-0" />
        {vote.vetoed ? t.vetoed : vote.closed ? t.resultTitle : t.title}
      </p>
      <VoteCard vote={vote} onVoted={onVoted} />
      <div className="mt-3 flex items-center justify-between text-sm">
        <Link to="/ideas" className="text-cyan-200 hover:underline">{t.all}</Link>
        <button onClick={close} className="h-9 rounded-md px-3 text-muted-foreground hover:text-foreground">{vote.closed || vote.myVote ? t.close : t.later}</button>
      </div>
    </div>
  );
}

/** Way back to a vote that was put off. */
export function VotePill({ onClick }: { onClick: () => void }) {
  const { language } = useLanguage();
  return (
    <button onClick={onClick} className="flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border border-cyan-300/60 bg-background/90 px-3 py-1.5 text-start text-sm font-semibold text-cyan-100 shadow-lg backdrop-blur">
      <Lightbulb className="h-4 w-4 shrink-0 text-cyan-300" />
      {voteStrings(language).pill}
    </button>
  );
}
