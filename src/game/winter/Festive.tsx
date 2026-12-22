import { useEffect, useState } from "react";
import { Gift, Loader2, Snowflake } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/i18n/LanguageContext";
import { claimWinterGift, fetchWinter } from "./api";
import { BULBS } from "./draw";
import { setSnow, useSnow, useWinter } from "./season";
import { winterStrings } from "./strings";

/** A string of lights hanging from the bottom edge of a bar. Decoration only: it never takes a tap. */
export function Garland({ className = "" }: { className?: string }) {
  if (!useWinter()) return null;
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-x-0 h-4 w-full ${className}`}>
      <defs>
        <pattern id="winter-garland" width="120" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 1 Q30 13 60 1 T120 1" fill="none" stroke="#2f6b46" strokeWidth="1.5" />
          <path d="M60 1 Q90 13 120 1" fill="none" stroke="#2f6b46" strokeWidth="1.5" />
          {[[12, 6.4], [30, 8.8], [48, 6.4], [72, 6.4], [90, 8.8], [108, 6.4]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.6" fill={BULBS[i % BULBS.length]} className={i % 2 ? "winter-bulb-b" : "winter-bulb"} />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="16" fill="url(#winter-garland)" />
    </svg>
  );
}

/** The festive head of the world menu: the greeting, how long it lasts, and the switch of the falling snow. */
export function WinterMenuHead() {
  const { language } = useLanguage();
  const t = winterStrings(language);
  const snow = useSnow();
  if (!useWinter()) return null;
  return (
    <div className="relative mt-3 rounded-xl border border-sky-200/40 bg-gradient-to-r from-sky-400/20 to-emerald-400/15 px-3 py-2">
      <p className="flex items-center gap-2 text-sm font-semibold text-sky-50"><span aria-hidden>🎄</span>{t.greeting}</p>
      <p className="text-xs text-sky-100/80">{t.until}</p>
      <label className="mt-1.5 flex min-h-9 items-center justify-between gap-3 text-xs font-medium text-sky-50">
        <span className="flex items-center gap-1.5"><Snowflake className="h-3.5 w-3.5" />{t.snow}</span>
        <Switch checked={snow} onCheckedChange={setSnow} />
      </label>
    </div>
  );
}

/** Reads the server switch and, for a resident who has not opened it yet, shows the holiday gift. */
export function WinterGift({ session, hidden, onPaid }: { session: string | null; hidden: boolean; onPaid: () => void }) {
  const { language } = useLanguage();
  const t = winterStrings(language);
  const on = useWinter();
  const [gift, setGift] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let stop = false;
    void fetchWinter(session).then((r) => {
      if (!stop) setGift("data" in r && r.data.on && r.data.claimed === false ? r.data.gift : 0);
    });
    return () => {
      stop = true;
    };
  }, [session]);
  if (!on || !session || gift <= 0 || hidden) return null;
  const open = async () => {
    setBusy(true);
    const r = await claimWinterGift(session);
    setBusy(false);
    if ("error" in r) {
      toast.error(t.errors[r.error]);
      if (r.error === "claimed" || r.error === "over") setGift(0);
      return;
    }
    setGift(0);
    toast.success(t.opened(r.data.paid ?? gift));
    onPaid();
  };
  return (
    <button
      type="button"
      onClick={() => void open()}
      disabled={busy}
      className="flex min-h-11 max-w-full items-center gap-2 rounded-full border border-amber-200/70 bg-gradient-to-r from-rose-700 to-rose-600 px-3 py-1.5 text-start text-sm font-semibold text-white shadow-lg disabled:opacity-70"
    >
      {busy ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <Gift className="h-4 w-4 shrink-0 text-amber-200" />}
      <span className="min-w-0">{t.gift(gift)}</span>
      <span className="shrink-0 rounded-full bg-amber-200 px-2 py-0.5 text-xs font-bold text-rose-900">{t.open}</span>
    </button>
  );
}
