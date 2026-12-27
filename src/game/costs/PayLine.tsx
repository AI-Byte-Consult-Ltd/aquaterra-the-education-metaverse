import { useState } from "react";
import { Link } from "react-router-dom";
import { CreditCard, Heart, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { stateLocale } from "@/game/state/strings";
import { uiStrings } from "@/game/ui/strings";
import { AMOUNTS, MAX_EUR, MIN_EUR, parseEur, startSupport } from "./api";
import { costStrings } from "./strings";

export interface PayTarget { id: string; name: string }

const pick = (on: boolean) =>
  `min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold ${on ? "border-rose-300 bg-rose-300/20 text-rose-50" : "border-border text-foreground hover:bg-white/5"}`;
const cta = "flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-rose-300 px-4 py-2 text-center text-sm font-semibold text-rose-950 hover:bg-rose-200 disabled:opacity-50";

/** Support for one cost: once or every month, by card on the page of Revolut. */
const PayLine = ({ target, onClose }: { target: PayTarget | null; onClose: () => void }) => {
  const { language } = useLanguage();
  const t = costStrings(language).pay;
  const { session } = useAccount();
  const [monthly, setMonthly] = useState(false);
  const [amount, setAmount] = useState(AMOUNTS[1]);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const eur = (n: number) => n.toLocaleString(stateLocale(language), { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const sum = typed === "" ? amount : parseEur(typed);

  const pay = async () => {
    if (!target || sum === null) return;
    setBusy(true);
    const url = await startSupport(target.id, sum, monthly, session);
    if (url) return window.location.assign(url); // Revolut sends the person back to /costs
    setBusy(false);
    toast.error(t.error);
  };

  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-xl border-rose-300/40">
        <div className="flex items-center gap-3 pe-8">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-400/20">
            <Heart className="h-5 w-5 text-rose-300" />
          </span>
          <DialogTitle className="font-display text-xl leading-tight">{t.supportLine.replace("{line}", target?.name ?? "")}</DialogTitle>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[false, true].map((m) => (
            <button key={String(m)} type="button" aria-pressed={monthly === m} onClick={() => setMonthly(m)} className={pick(monthly === m)}>
              {m ? t.monthly : t.once}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {AMOUNTS.map((a) => (
            <button key={a} type="button" aria-pressed={typed === "" && amount === a} onClick={() => { setAmount(a); setTyped(""); }} className={`${pick(typed === "" && amount === a)} tabular-nums`}>
              {eur(a)}
            </button>
          ))}
        </div>
        <label className="block text-sm">
          <span className="text-muted-foreground">{t.amount}</span>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            inputMode="numeric"
            maxLength={3}
            aria-invalid={sum === null}
            placeholder={`${MIN_EUR}–${MAX_EUR}`}
            className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-3 text-base tabular-nums"
          />
          {sum === null && <span className="mt-1 block text-xs text-amber-200">{t.rounded}</span>}
        </label>
        {monthly && !session ? (
          <>
            <p className="text-sm text-foreground/90">{t.signIn}</p>
            <Link to="/login?next=/costs" className={cta}>
              <LogIn className="h-4 w-4 shrink-0" />
              {uiStrings(language).signIn}
            </Link>
          </>
        ) : (
          <button type="button" disabled={busy || sum === null} onClick={() => void pay()} className={cta}>
            {busy ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <CreditCard className="h-4 w-4 shrink-0" />}
            {(monthly ? t.payMonthly : t.payOnce).replace("{sum}", eur(sum ?? amount))}
          </button>
        )}
        <DialogDescription className="text-xs text-muted-foreground">{monthly && `${t.untilStopped} `}{t.promise}</DialogDescription>
      </DialogContent>
    </Dialog>
  );
};

export default PayLine;
