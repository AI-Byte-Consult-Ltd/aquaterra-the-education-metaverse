/** The first minutes on the map: one card, one button, the next step after each tap (server/firstday/firstday.sql). */
import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, ChevronUp, Gift, Loader2, X } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { buyPlot } from "@/game/economy/api";
import { economyStrings } from "@/game/economy/strings";
import { harvest, plant, sellToReserve } from "@/game/farm/api";
import { farmStrings, goodName } from "@/game/farm/strings";
import { askPush, pushAsked } from "@/game/push/ask";
import type { FirstDay } from "./api";
import { firstDayStrings } from "./strings";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export interface FirstDayCardProps {
  session: string;
  /** Shown on the first card: the name was given, not typed. */
  name?: string;
  data: FirstDay;
  reload: (skip?: number[]) => Promise<void>;
  /** Fly to a plot of the current step. */
  onShow: (plotId: number) => void;
  /** Land, fields or Tide changed. */
  onChanged: () => void;
  onSessionEnd: () => void;
  /** The last card (second field planted) is open; it closes with onClose. */
  finale: number | null;
  onFinale: (hours: number) => void;
  onClose: () => void;
  className?: string;
}

export default function FirstDayCard({ session, name, data, reload, onShow, onChanged, onSessionEnd, finale, onFinale, onClose, className = "" }: FirstDayCardProps) {
  const { language } = useLanguage();
  const t = firstDayStrings(language);
  const te = economyStrings(language);
  const tf = farmStrings(language);
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(0);
  const [canAsk, setCanAsk] = useState(false);
  const [folded, setFolded] = useState(false);
  const seen = useRef<number[]>([]);
  const target = data.stage === "plot" ? data.plot?.id : data.plant?.plotId ?? data.field?.plotId;

  // folded to look around: a new step opens the card again
  useEffect(() => setFolded(false), [data.stage, finale]);

  const showRef = useRef(onShow);
  showRef.current = onShow;
  useEffect(() => {
    if (target !== undefined) showRef.current(target);
  }, [target]);

  // the countdown runs on this device from the seconds the server gave
  const seconds = data.stage === "grow" ? data.field?.seconds : undefined;
  useEffect(() => {
    if (seconds === undefined) return;
    const end = Date.now() + seconds * 1000;
    const tick = () => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (s > 0) return;
      window.clearInterval(id);
      onChangedRef.current();
      void reload();
    };
    const id = window.setInterval(tick, 1000);
    setLeft(seconds);
    return () => window.clearInterval(id);
  }, [data, seconds, reload]);
  const onChangedRef = useRef(onChanged);
  onChangedRef.current = onChanged;

  useEffect(() => {
    if (finale !== null) void pushAsked().then((x) => setCanAsk(!x));
  }, [finale]);

  /** One step: do it, say what went wrong, then ask the server what comes next. */
  const step = async (act: () => Promise<{ ok: boolean; error?: string }>, errors: Record<string, string>) => {
    if (busy) return;
    setBusy(true);
    const r = await act();
    if (!r.ok && r.error === "session") {
      setBusy(false);
      return onSessionEnd();
    }
    if (!r.ok) toast.error(errors[r.error ?? "network"] ?? errors.network);
    else onChanged();
    await reload(seen.current);
    setBusy(false);
  };

  const shell = (title: string, body: string, buttons: React.ReactNode, extra?: React.ReactNode, close?: () => void) => folded ? (
    <button onClick={() => setFolded(false)} className={`flex h-11 items-center gap-2 rounded-full border border-cyan-300/60 bg-background/95 px-4 text-sm font-semibold text-cyan-100 shadow-2xl backdrop-blur ${className}`}>
      {title}
      {data.stage === "grow" && <span className="tabular-nums text-emerald-200" dir="ltr">{clock(left)}</span>}
      <ChevronUp className="h-4 w-4" />
    </button>
  ) : (
    <div role="dialog" aria-label={title} className={`w-[min(24rem,calc(100vw-1.5rem))] rounded-2xl border border-cyan-300/60 bg-background/95 p-4 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-2 ${className}`}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cyan-300/90">{t.from}</div>
          <div className="font-display text-lg font-bold leading-tight">{title}</div>
          <p className="mt-1 text-sm leading-snug text-muted-foreground">{body}</p>
        </div>
        <button onClick={close ?? (() => setFolded(true))} aria-label={t.close} className="-me-1 -mt-1 rounded p-1 text-muted-foreground hover:text-foreground">
          {close ? <X className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </button>
      </div>
      {extra}
      <div className="mt-3 flex gap-2">{buttons}</div>
    </div>
  );
  const main = (label: string, on: () => void, icon?: React.ReactNode) => (
    <button onClick={on} disabled={busy} className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-3 text-base font-bold text-black hover:bg-cyan-300 disabled:opacity-60">
      {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : icon}
      <span className="truncate">{label}</span>
    </button>
  );
  const note = (text: string) => <p className="mt-2 rounded-lg bg-emerald-400/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300">{text}</p>;
  const giftNote = data.gift ? (
    <p className="mt-2 flex items-center gap-2 rounded-lg bg-amber-400/10 px-2.5 py-1.5 text-xs font-medium text-amber-200"><Gift className="h-4 w-4 shrink-0" />{t.gift}</p>
  ) : null;

  if (finale !== null)
    return shell(t.finaleTitle, t.finaleText(finale),
      canAsk
        ? main(t.notify, () => {
            setBusy(true);
            void askPush(session).then((ok) => {
              setBusy(false);
              if (ok) toast.success(t.notifyOn);
              onClose();
            });
          }, <Bell className="h-5 w-5" />)
        : main(t.close, onClose),
      giftNote, onClose);

  const { plot, plant: p, field, sale } = data;
  if (data.stage === "plot" && plot)
    return shell(t.plotTitle, t.plotText(plot.address, plot.district, plot.tiles),
      <>
        <button disabled={busy} onClick={() => { seen.current.push(plot.id); setBusy(true); void reload(seen.current).then(() => setBusy(false)); }}
          className="h-12 shrink-0 rounded-xl border border-border px-3 text-sm hover:border-primary disabled:opacity-60">{t.otherPlot}</button>
        {main(t.buy(plot.price), () => void step(() => buyPlot(session, plot.id), te.errors))}
      </>,
      name ? <p className="mt-2 text-xs text-muted-foreground">{t.youAre} <bdi className="font-semibold text-foreground">{name}</bdi> · <Link to="/profile" className="text-cyan-300 underline">{t.change}</Link></p> : undefined);
  if ((data.stage === "plant" || data.stage === "again") && p) {
    const crop = goodName(tf, p.crop);
    const again = data.stage === "again";
    return shell(again ? t.againTitle : t.plantTitle, again ? t.againText(crop, p.hours) : p.minutes ? t.plantText(crop, p.minutes) : t.plantSlow(crop, p.hours),
      main(t.plant(p.seed), () => void step(async () => {
        const r = await plant(session, p.plotId, p.crop);
        if (r.ok && again) onFinale(p.hours);
        return r;
      }, tf.errors)),
      again ? giftNote : p.bonus ? note(t.bonus(p.bonus)) : undefined);
  }
  if (data.stage === "grow" && field)
    return shell(t.growTitle, t.growText(goodName(tf, field.crop)),
      <div className="flex h-12 flex-1 items-center justify-center rounded-xl border border-emerald-400/50 bg-emerald-400/10 font-display text-2xl font-bold tabular-nums text-emerald-200" dir="ltr">{clock(left)}</div>,
      <>
        {note(t.growNext)}
        {giftNote}
      </>);
  if (data.stage === "harvest" && field)
    return shell(t.harvestTitle, t.harvestText(goodName(tf, field.crop)), main(t.harvest, () => void step(() => harvest(session, field.plotId), tf.errors)));
  if (data.stage === "sell" && sale)
    return shell(t.sellTitle, t.sellText(sale.units, goodName(tf, sale.crop)), main(t.sell(sale.tide), () => void step(() => sellToReserve(session, sale.crop), tf.errors)));
  return null;
}
