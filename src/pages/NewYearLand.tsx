import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Car, Check, Flower2, Gift, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Choice } from "@/components/Choice";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { decorStrings } from "@/game/decor/strings";
import { garageStrings } from "@/game/garage/strings";
import { fetchLandDrive, nextStep, takePrizePlot, type LandDrive, type LandStep } from "@/game/landdrive/api";
import { landDriveStrings } from "@/game/landdrive/strings";
import { seaStrings } from "@/game/sea/strings";
import { Shell } from "@/game/state/ui";
import { useWinter } from "@/game/winter/season";

/** Income bonus of the prize decor, percent (server/landdrive/landdrive.sql). */
const DECOR_BONUS: Record<string, number> = { snowman: 8, icerink: 16, newyeartree: 25 };

/** New Year Land: fixed rewards for new plots until the end of 5 January. */
export default function NewYearLand() {
  const { language } = useLanguage();
  const t = landDriveStrings(language);
  const td = decorStrings(language);
  const tg = garageStrings(language);
  const ts = seaStrings(language);
  const { session, signOut } = useAccount();
  const season = useWinter();
  const [data, setData] = useState<LandDrive | null>(null);
  const [failed, setFailed] = useState(false);
  const [pick, setPick] = useState(0);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetchLandDrive(session);
    setFailed(!r.data);
    if (r.data) setData(r.data);
  }, [session]);
  useEffect(() => { void load(); }, [load]);

  const num = (v: number) => v.toLocaleString("en");
  const me = data?.me && !data.me.out ? data.me : null;
  const next = data && me ? nextStep(data.steps, me.count) : null;
  const plots = me?.prizePlots ?? [];
  const chosen = plots.find((p) => p.id === pick) ?? plots[0];

  const take = async () => {
    if (!session || !chosen) return;
    setBusy(true);
    const r = await takePrizePlot(session, chosen.id);
    setBusy(false);
    if (r.data) {
      toast.success(t.taken(chosen.address), { icon: "🏡" });
      setData(r.data);
      return;
    }
    if (r.error === "session") return signOut();
    toast.error(t.errors[r.error]);
    void load();
  };

  const rewards = (s: LandStep) => [
    ...(s.decor ? [{ icon: td.emoji[s.decor], name: td.items[s.decor], note: t.decor(DECOR_BONUS[s.decor] ?? 0) }] : []),
    ...(s.vehicle ? [{ icon: tg.emoji[s.vehicle], name: tg.vehicle[s.vehicle], note: t.vehicle }] : []),
    ...(s.find ? [{ icon: ts.findIcon[s.find], name: ts.finds[s.find], note: t.find }] : []),
    ...(s.plot ? [{ icon: "🏡", name: t.plot, note: t.plotNote(num(data?.prizePlotMax ?? 0)) }] : []),
    { icon: "🪙", name: t.tide(num(s.tide)), note: "" },
  ];

  return (
    <Shell title={t.title} icon={Gift} accent="text-emerald-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-emerald-300/40 bg-gradient-to-br from-emerald-900/70 via-sky-900/60 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -end-2 -top-4 text-[120px] opacity-15" aria-hidden>🎄</div>
        <p className="relative text-xs uppercase tracking-[0.2em] text-emerald-200/90">{t.kicker}</p>
        <h2 className="relative mt-1 text-2xl font-bold text-emerald-50">{t.headline}</h2>
        <p className="relative mt-2 max-w-2xl text-sm leading-relaxed text-emerald-50/90">{t.intro}</p>
        {data && !data.on && <p className="relative mt-3 text-sm font-semibold text-amber-200">{season ? t.notYet : t.ended}</p>}
        {me && data && (
          <div className="relative mt-4 rounded-xl bg-black/30 p-3">
            <p className="flex flex-wrap justify-between gap-x-3 text-sm text-emerald-50">
              <span className="font-semibold">{t.count(me.count)}</span>
              <span className="text-emerald-200">{next ? data.on && t.left(next.need - me.count) : t.all}</span>
            </p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300" style={{ width: `${Math.min(100, (me.count / (next?.need ?? 1)) * 100)}%` }} />
            </div>
          </div>
        )}
        {data?.me?.out && <p className="relative mt-3 text-sm text-amber-200">{t.out}</p>}
        <div className="relative mt-4 flex flex-wrap gap-2">
          {!session && <Link to="/login" className="inline-flex min-h-10 items-center rounded-lg bg-amber-400 px-3 text-sm font-semibold text-slate-900">{t.signIn}</Link>}
          <Link to="/world" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-400 px-3 text-sm font-semibold text-emerald-950"><MapPin className="h-4 w-4" />{t.map}</Link>
          {me && me.paid.length > 0 && <Link to="/decor" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-sm text-white"><Flower2 className="h-4 w-4" />{t.decorCta}</Link>}
          {me?.paid.includes(5) && <Link to="/garage" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-sm text-white"><Car className="h-4 w-4" />{t.garageCta}</Link>}
        </div>
      </section>

      {me?.choosePlot && chosen && (
        <section className="mb-5 rounded-2xl border border-amber-300/50 bg-amber-500/10 p-4">
          <h2 className="mb-2 font-semibold text-amber-100">🏡 {t.choose}</h2>
          <Choice aria-label={t.choose} value={chosen.id} onChange={(e) => setPick(Number(e.target.value))} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
            {plots.map((p) => (
              <option key={p.id} value={p.id} data-note={`${p.district} · ${t.tide(num(p.price))}${p.near ? ` · ${t.near}` : ""}`}>{p.address}</option>
            ))}
          </Choice>
          <button type="button" disabled={busy} onClick={() => void take()} className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-amber-400 px-3 font-semibold text-slate-900 disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : t.take}
          </button>
        </section>
      )}

      {!data ? (
        failed ? <p className="text-sm text-muted-foreground">{t.errors.network}</p> : <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <ol className="grid gap-3 sm:grid-cols-2">
          {data.steps.map((s) => {
            const got = !!me?.paid.includes(s.need);
            return (
              <li key={s.need} className={`rounded-2xl border p-4 ${got ? "border-emerald-400/70 bg-emerald-500/10" : next?.need === s.need ? "border-amber-300/60 bg-card/60" : "border-border/60 bg-card/60"}`}>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="font-semibold">{t.step(s.need)}</h3>
                  {got && <span className="flex items-center gap-1 text-xs font-semibold text-emerald-300"><Check className="h-4 w-4" />{t.got}</span>}
                </div>
                <ul className="space-y-2.5">
                  {rewards(s).map((r) => (
                    <li key={r.name} className="flex items-center gap-3">
                      <span className="w-10 shrink-0 text-center text-3xl leading-none">{r.icon}</span>
                      <span className="min-w-0 text-sm font-medium">{r.name}{r.note && <span className="block text-xs font-normal text-muted-foreground">{r.note}</span>}</span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      )}

      <section className="mt-5 rounded-xl border border-border/60 bg-card/60 p-4">
        <h2 className="mb-2 font-semibold">{t.rulesTitle}</h2>
        <ul className="list-disc space-y-1 ps-5 text-xs text-muted-foreground">{t.rules(num(data?.minPrice ?? 500)).map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
    </Shell>
  );
}
