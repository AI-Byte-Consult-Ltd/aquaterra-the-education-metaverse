import { useCallback, useState } from "react";
import { Loader2, PlayCircle, Zap } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { showVideo } from "@/native/ads";
import { offerVideo, shortTime, spendSaved, ticketState, type AdKind, type Ads } from "./api";
import { adStrings } from "./strings";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The button under a growing field or a building site. What the video gives stands on it before the tap. */
export function VideoBoost({ ads, session, kind, plotId, disabled, onDone }: {
  ads: Ads | null; session: string | null; kind: AdKind; plotId: number; disabled?: boolean; onDone: () => Promise<unknown> | void;
}) {
  const { language } = useLanguage();
  const t = adStrings(language);
  const [busy, setBusy] = useState(false);
  const target = ads?.targets.find((x) => x.kind === kind && x.plotId === plotId);
  const time = useCallback((m: number) => shortTime(m, language), [language]);
  if (!ads || !session || !target) return null;
  const saved = ads.saved > 0;
  if (!saved && (!ads.enabled || ads.left < 1)) return null;

  const go = async () => {
    setBusy(true);
    try {
      if (saved) {
        const r = await spendSaved(session, kind, plotId);
        if (r.ok) toast.success(t.done(time(r.minutes)));
        else toast.error(t.network);
        return;
      }
      const offer = await offerVideo(session, kind, plotId);
      if (offer.ok === false) return void toast.error(offer.error === "limit" ? t.limit : t.network);
      const seen = await showVideo(offer.unit, offer.ticket);
      if (seen !== "watched") return void toast(seen === "closed" ? t.closed : seen === "consent" ? t.consent : t.none);
      // Google tells the server within seconds
      for (let i = 0; i < 12; i++) {
        const s = await ticketState(session, offer.ticket);
        if (s.ok && s.state === "done") return void toast.success(t.done(time(s.minutes)));
        if (s.ok && s.state === "saved") return void toast.success(t.saved);
        await wait(1500);
      }
      toast(t.late);
    } finally {
      await onDone();
      setBusy(false);
    }
  };

  return (
    <div className="w-full space-y-1">
      <button
        type="button"
        disabled={disabled || busy}
        onClick={() => void go()}
        className="flex h-auto min-h-10 w-full items-center justify-center gap-2 rounded-md border border-sky-300/50 bg-sky-400/10 px-3 py-2 text-sm font-semibold text-sky-100 hover:bg-sky-400/20 disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Zap className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
        {saved ? t.use(time(target.minutes)) : kind === "field" ? t.field(time(target.minutes)) : t.build(time(target.minutes))}
      </button>
      <p className="text-[11px] leading-snug text-muted-foreground">{saved ? t.savedNote(ads.saved) : t.left(ads.left, ads.daily)}</p>
    </div>
  );
}
