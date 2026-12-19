/**
 * A neighbour's plot, seen as a visitor: what stands on it (their decor), likes and the guestbook.
 * Same office as the City Square (server/social/social.sql): a like toggles, a signature pays the
 * owner 2 TIDE from the Reserve, once a day per plot.
 */
import { useEffect, useState } from "react";
import { Heart, Loader2, PenLine, Shuffle } from "lucide-react";
import { toast } from "sonner";
import { fetchSocial, likePlot, signGuestbook, type SocialPlot } from "@/game/social/api";
import { socialStrings } from "@/game/social/strings";
import type { Thing } from "./things";
import { thingIcon, thingName } from "./names";
import { markVisited } from "./goals";
import { homeStrings } from "./strings";

const t = homeStrings("en");
const tsoc = socialStrings("en");

export default function VisitPanel({
  plotId,
  owner,
  things,
  session,
  onNext,
  onSignIn,
}: {
  plotId: number;
  owner: string;
  things: Thing[];
  session: string | null;
  onNext?: () => void;
  onSignIn: () => void;
}) {
  const [info, setInfo] = useState<SocialPlot | null>(null);
  const [liked, setLiked] = useState<boolean | null>(null);
  const [signed, setSigned] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => {
    let stop = false;
    setInfo(null);
    setLiked(null);
    setSigned(false);
    void fetchSocial(session).then((r) => {
      if (stop || !r.ok) return;
      const p = [...r.data.visit, ...r.data.popular].find((x) => x.id === plotId) ?? null;
      setInfo(p);
      if (p) {
        setLiked(p.liked);
        setSigned(p.signedToday);
      }
    });
    return () => {
      stop = true;
    };
  }, [plotId, session]);
  const here = things.filter((x) => x.plotId === plotId && !x.mine);
  const likes = (info?.likes ?? 0) + (info && liked !== null && liked !== info.liked ? (liked ? 1 : -1) : 0);

  const like = async () => {
    if (!session) return onSignIn();
    setBusy("like");
    const r = await likePlot(session, plotId);
    setBusy(null);
    if (!r.ok) return void toast.error(tsoc.errors[r.error]);
    setLiked(r.data.liked === plotId);
    markVisited();
  };
  const sign = async () => {
    if (!session) return onSignIn();
    setBusy("sign");
    const r = await signGuestbook(session, plotId, note.trim());
    setBusy(null);
    if (!r.ok) {
      if (r.error === "signed") setSigned(true);
      return void toast.error(tsoc.errors[r.error]);
    }
    setSigned(true);
    setNote("");
    markVisited();
    toast.success(t.visitSignedOk);
  };

  return (
    <div className="space-y-2 rounded-lg border border-pink-400/40 bg-pink-400/5 p-2.5">
      <div className="text-sm font-semibold text-pink-100">{t.visitTitle(owner)}</div>
      {here.length ? (
        <div className="flex flex-wrap gap-1.5">
          {here.map((x) => (
            <span key={x.id} className="rounded-full border border-border bg-background/60 px-2 py-0.5 text-xs">
              {thingIcon(x.kind)} {x.name ?? thingName(x.kind)}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">{t.noDecorThere}</p>
      )}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => void like()}
          disabled={!!busy}
          aria-pressed={!!liked}
          className={`flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-semibold disabled:opacity-50 ${liked ? "border-pink-400 bg-pink-500 text-white" : "border-pink-400/60 text-pink-200 hover:bg-pink-400/10"}`}
        >
          {busy === "like" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />}
          {liked ? t.visitLiked : t.visitLike}
        </button>
        {info && <span className="text-xs text-muted-foreground">{t.visitLikes(Math.max(0, likes))}</span>}
        {onNext && (
          <button onClick={onNext} className="ml-auto flex h-9 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs hover:border-primary">
            <Shuffle className="h-3.5 w-3.5" />
            {t.visitNext}
          </button>
        )}
      </div>
      {signed ? (
        <p className="text-xs text-emerald-300">✓ {t.visitSigned}</p>
      ) : (
        <div className="space-y-1.5">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 140))}
            placeholder={t.visitNote}
            className="h-9 w-full rounded-md border border-border bg-background px-2 text-sm"
          />
          <button onClick={() => void sign()} disabled={!!busy} className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-pink-500 px-3 text-sm font-semibold text-white hover:bg-pink-400 disabled:opacity-50">
            {busy === "sign" ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenLine className="h-4 w-4" />}
            {t.visitSign}
          </button>
        </div>
      )}
      {!session && <p className="text-[11px] text-muted-foreground">{t.visitSignIn}</p>}
    </div>
  );
}
