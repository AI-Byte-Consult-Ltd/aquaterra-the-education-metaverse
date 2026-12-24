import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";
import { agencyStrings } from "@/game/agency/strings";
import { setGuestFee } from "./api";
import { peopleStrings } from "./strings";

/** On the card of my own plot: what a guest pays me here, 0 to max TIDE. */
export function GuestFeeEditor({ session, plotId, fee, max, onSaved, onExpired }: { session: string; plotId: number; fee: number; max: number; onSaved: () => void | Promise<void>; onExpired: () => void }) {
  const { language } = useLanguage();
  const t = peopleStrings(language);
  const [draft, setDraft] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const label = (n: number) => (n > 0 ? `${n} TIDE` : t.feeNone);
  const save = async () => {
    if (draft === null) return;
    if (draft === fee) return setDraft(null);
    setBusy(true);
    const r = await setGuestFee(session, plotId, draft);
    if (r.ok) {
      await onSaved();
      setDraft(null);
    } else if ("error" in r && r.error === "session") onExpired();
    else if ("error" in r) toast.error(agencyStrings(language).errors[r.error]);
    setBusy(false);
  };
  return (
    <div className="space-y-2 rounded-xl border border-amber-200/20 bg-amber-200/5 px-3 py-2 text-xs text-amber-100/90">
      <div className="flex items-center justify-between gap-2">
        <span>🏡 {t.feeMine}: <b className="tabular-nums">{label(draft ?? fee)}</b></span>
        <Button size="sm" variant="outline" className="h-8 shrink-0" disabled={busy} onClick={() => (draft === null ? setDraft(fee) : void save())}>
          {busy && <Loader2 className="me-1 h-3.5 w-3.5 animate-spin" />}
          {draft === null ? t.feeChange : t.feeSave}
        </Button>
      </div>
      {draft !== null && (
        <>
          <input type="range" min={0} max={max} step={1} value={draft} disabled={busy} aria-label={t.feeMine} aria-valuetext={label(draft)} onChange={(e) => setDraft(Number(e.target.value))} className="h-8 w-full accent-amber-300" />
          <p className="leading-snug text-muted-foreground">{t.feeHint}</p>
        </>
      )}
    </div>
  );
}
