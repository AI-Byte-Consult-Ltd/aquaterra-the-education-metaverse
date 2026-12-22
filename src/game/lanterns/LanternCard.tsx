import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { RIBBONS, ribbonHex, setRibbon, type Lanterns, type Ribbon } from "./api";
import { IDEA_BY, PIER_DISTRICT } from "./pier";
import { voteStrings } from "@/game/ideas/voteStrings";
import { lanternStrings } from "./strings";

/** The colours a home owner can tie on the lantern. */
export function RibbonPicker({ plotId, value, onSaved }: { plotId: number; value: Ribbon | null; onSaved: (l: Lanterns) => void }) {
  const { language } = useLanguage();
  const t = lanternStrings(language);
  const { session, signOut } = useAccount();
  const [busy, setBusy] = useState<Ribbon | null>(null);
  const pick = async (c: Ribbon) => {
    if (!session || busy || c === value) return;
    setBusy(c);
    const r = await setRibbon(session, plotId, c);
    setBusy(null);
    if (r.ok === true) {
      toast.success(t.saved);
      onSaved(r.data);
    } else {
      toast.error(t.errors[r.error]);
      if (r.error === "session") signOut();
    }
  };
  return (
    <div className="rounded-lg border border-amber-300/40 p-3">
      <p className="text-sm font-semibold">{t.ribbon}</p>
      <p className="text-xs text-muted-foreground">{t.ribbonText}</p>
      <div className="mt-2 grid grid-cols-8 gap-1">
        {RIBBONS.map((c) => (
          <button key={c} onClick={() => void pick(c)} disabled={!!busy} aria-label={t.colours[c]} title={t.colours[c]} aria-pressed={value === c} className="flex h-10 items-center justify-center">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full border-2 ${value === c ? "border-white" : "border-transparent"} ${busy === c ? "animate-pulse" : ""}`}
              style={{ background: ribbonHex(c) }}
            >
              {value === c && <Check className="h-4 w-4 text-black" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** The card of the Lantern Pier: whose lanterns burn there, and the ribbon of mine. */
export default function LanternCard({ data, mine, owner, address, onPlot, onSaved }: {
  data: Lanterns; mine: (plotId: number) => boolean; owner: (plotId: number) => string | null; address: (plotId: number) => string;
  onPlot: (plotId: number) => void; onSaved: (l: Lanterns) => void;
}) {
  const { language } = useLanguage();
  const t = lanternStrings(language);
  const own = data.pier.filter((l) => mine(l.plotId));
  return (
    <div className="space-y-3">
      <div className="pr-6">
        <h2 className="font-display text-lg font-bold">{t.pier}</h2>
        <p className="text-sm text-muted-foreground">{t.pierText(PIER_DISTRICT)}</p>
        <p className="mt-1 text-xs text-amber-200">{voteStrings(language).by(IDEA_BY)}</p>
      </div>
      <p className="text-sm font-semibold text-amber-200">{data.pier.length ? t.lit(data.pier.length) : t.none}</p>
      {own.map((l) => <RibbonPicker key={l.plotId} plotId={l.plotId} value={l.ribbon} onSaved={onSaved} />)}
      <ul className="space-y-1">
        {[...data.pier].reverse().map((l) => (
          <li key={l.plotId}>
            <button onClick={() => onPlot(l.plotId)} className="flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-border px-2.5 py-1.5 text-start text-sm hover:border-amber-300/60">
              <span className="h-3 w-3 shrink-0 rounded-full border border-white/40" style={{ background: l.hex }} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium"><bdi>{address(l.plotId)}</bdi></span>
                <span className="block truncate text-xs text-muted-foreground">{mine(l.plotId) ? t.yours : owner(l.plotId)}</span>
              </span>
              {l.fresh && <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[11px] font-semibold text-black">{t.fresh}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
