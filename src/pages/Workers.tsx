import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Home, Loader2 } from "lucide-react";
import { BackLink } from "@/components/BackLink";
import { useAccount } from "@/game/account/AccountContext";
import { mapLink } from "@/game/arcade/registry";
import { CrewBoard, useCrews } from "@/game/crew/CrewPanel";
import CrewParade from "@/game/crew/CrewParade";
import { placePicture } from "@/game/crew/pictures";
import { canSendAll, GOALS, groupOf, GROUPS, makePlan, planText, savedChoice, saveChoice, type PlanChoice } from "@/game/crew/plan";
import { crewStrings } from "@/game/crew/strings";
import { sendAllStrings } from "@/game/crew/sendAllStrings";
import { farmStrings, goodName } from "@/game/farm/strings";
import Awning from "@/game/shop/Awning";
import Sticker from "@/game/shop/Sticker";
import { stateStrings } from "@/game/state/strings";
import { useLanguage } from "@/i18n/LanguageContext";

const n = (v: number) => Math.round(v).toLocaleString("en");
const INK = "border-[2.5px] border-[#17203a]";

/** A shop card that is a switch: golden and ticked when chosen. */
function PickCard({ on, picture, name, note, onClick, many }: { on: boolean; picture: string; name: string; note?: ReactNode; onClick: () => void; many?: boolean }) {
  return (
    <button type="button" role={many ? "checkbox" : "radio"} aria-checked={on} onClick={onClick}
      className={`relative flex min-w-0 flex-col items-center rounded-2xl ${INK} shadow-[0_4px_0_rgba(5,12,32,0.55)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${on ? "bg-gradient-to-b from-[#fff6cf] to-[#ffd257]" : "bg-gradient-to-b from-white to-[#cfe0f0]"}`}>
      <span className={`absolute -end-1.5 -top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full ${INK} ${on ? "bg-emerald-400 text-[#17203a]" : "bg-white text-transparent"}`}><Check className="h-4 w-4" strokeWidth={4} /></span>
      <Sticker of={picture} className={`h-20 w-full px-1 pt-2 sm:h-28 ${on ? "" : "opacity-70"}`} />
      <span className="flex w-full flex-1 flex-col items-center justify-center px-1.5 pb-2 pt-1 text-center">
        <span className="w-full break-words font-display text-[13px] font-extrabold leading-tight text-[#17203a] sm:text-base">{name}</span>
        {note && <span className="mt-0.5 text-xs font-bold leading-tight text-[#0b6b43]">{note}</span>}
      </span>
    </button>
  );
}
const Part = ({ title, note, children }: { title: string; note?: string; children: ReactNode }) => (
  <section className="mb-7">
    <h2 className="mb-3 font-display text-lg font-extrabold text-white">{title}</h2>
    {children}
    {note && <p className="mt-3 text-sm text-sky-100/90">{note}</p>}
  </section>
);

/** /workers: every crew of mine sent with one button. The choice of last time stays, so the next time it is one tap. */
export default function Workers() {
  const { language } = useLanguage();
  const t = sendAllStrings(language);
  const tc = crewStrings(language);
  const tf = farmStrings(language);
  const { session } = useAccount();
  const crews = useCrews(session);
  const view = crews.view;
  const [choice, setChoice] = useState<PlanChoice>(savedChoice);
  const pick = (c: Partial<PlanChoice>) => {
    const next = { ...choice, ...c };
    setChoice(next);
    saveChoice(next);
  };
  const groups = useMemo(() => GROUPS.map((g) => ({ g, places: view?.places.filter((p) => groupOf(p.kind) === g) ?? [] })).filter((x) => x.places.length), [view]);
  // a kind of place taken off long ago must not leave nothing to send to
  const skip = useMemo(() => (groups.every((x) => choice.skip.includes(x.g)) ? [] : choice.skip), [groups, choice.skip]);
  const ready = canSendAll(view);
  const plan = useMemo(() => (view && ready ? makePlan(view, { ...choice, skip }) : null), [view, ready, choice, skip]);
  const kinds = useMemo(() => [...new Set(view?.places.map((p) => p.kind) ?? [])], [view]);
  const busy = crews.busy === "all";

  const toggle = (g: PlanChoice["skip"][number]) => {
    const next = skip.includes(g) ? skip.filter((x) => x !== g) : [...skip, g];
    if (groups.some((x) => !next.includes(x.g))) pick({ skip: next });
  };
  const send = () => view && plan && void crews.sendAll(planText(view, plan), t.done(n(plan.sent)));

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f4c81] via-[#0c2f5c] to-[#081a38] text-white">
      <header className="sticky top-0 z-20">
        <Awning className="absolute inset-x-0 top-0 h-[calc(5.25rem+env(safe-area-inset-top))] drop-shadow-lg" />
        <div className="relative mx-auto flex h-[calc(5.25rem+env(safe-area-inset-top))] max-w-4xl items-center justify-between gap-2 px-3 pb-3 pt-[env(safe-area-inset-top)]">
          <BackLink to="/world" label={stateStrings(language).backToWorld} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${INK} bg-white text-[#17203a] shadow-[0_3px_0_rgba(5,12,32,0.5)]`} />
          <h1 className={`min-w-0 truncate rounded-xl ${INK} bg-[#17203a] px-4 py-1.5 font-display text-lg font-extrabold text-white`}>{t.title}</h1>
          <span aria-label={view ? tc.free(view.free, view.people) : undefined} className={`flex h-11 min-w-20 shrink-0 items-center rounded-full ${INK} bg-white pe-3 font-display text-sm font-extrabold tabular-nums text-[#17203a] shadow-[0_3px_0_rgba(5,12,32,0.5)]`}>
            <Sticker of="crew:farm" className="h-9 w-9" />{view ? `${n(view.free)}/${n(view.people)}` : "…"}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-3 pb-44 pt-5">
        {!view && <Loader2 className="mx-auto my-10 h-8 w-8 animate-spin text-white" />}
        {view && view.places.length === 0 && (
          <div className="space-y-4 text-center">
            <Sticker of="work:farm:wheat|ripe" className="mx-auto h-44 w-64" />
            <p>{tc.noPlaces}</p>
            <Link to="/farm" className={`inline-flex min-h-12 items-center rounded-2xl ${INK} bg-gradient-to-b from-[#ffd95e] to-[#ff9f1c] px-6 font-display font-extrabold text-[#3b1d00]`}>{tf.short}</Link>
          </div>
        )}
        {view && view.places.length > 0 && !plan && <CrewBoard crews={crews} />}
        {view && plan && (
          <>
            <CrewParade kinds={kinds} count={Math.max(3, plan.sent)} fast={busy} className={`mb-6 block h-28 w-full rounded-2xl ${INK} sm:h-36`} />
            <Part title={t.goal} note={choice.goal === "tide" ? t.tideNote : choice.goal === "harvest" ? t.harvestNote(view.laws.shiftHours) : t.evenNote}>
              <div role="radiogroup" aria-label={t.goal} className="grid grid-cols-3 gap-3">
                {GOALS.map((g) => (
                  <PickCard key={g} on={choice.goal === g} onClick={() => pick({ goal: g })} name={t[g]} picture={g === "tide" ? "coins:2" : g === "harvest" ? "work:farm:sunflower|ripe" : "crew:all"} />
                ))}
              </div>
            </Part>
            {groups.length > 1 && (
              <Part title={t.where}>
                <div className="grid grid-cols-3 gap-3">
                  {groups.map(({ g, places }) => <PickCard key={g} many on={!skip.includes(g)} onClick={() => toggle(g)} name={t[g]} note={n(places.length)} picture={placePicture(places[0])} />)}
                </div>
              </Part>
            )}
            <Part title={t.size} note={t.shift(view.laws.shiftHours)}>
              <div role="radiogroup" aria-label={t.size} className="grid grid-cols-2 gap-3 sm:max-w-md">
                {([1, 2] as const).map((s) => <PickCard key={s} on={choice.size === s} onClick={() => pick({ size: s })} name={s === 1 ? t.full : t.double} note={`${s === 1 ? 100 : 100 + view.laws.extraPct}%`} picture={`crew:${kinds[0]}:${s * 2}`} />)}
              </div>
            </Part>
            <Part title={t.plan}>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {view.places.map((p) => {
                  const [was, will] = [p.workers, plan.workers.get(p.plotId)!];
                  const pct = Math.round(plan.rate.get(p.plotId)! * 100);
                  return (
                    <li key={p.plotId} className={plan.crew.has(p.plotId) ? "" : "opacity-60"}>
                      <Link to={`${mapLink(p.address)}&open=1`} className={`flex h-full flex-col items-center overflow-hidden rounded-2xl ${INK} bg-gradient-to-b from-white to-[#e4f1fd] text-[#17203a] shadow-[0_4px_0_rgba(5,12,32,0.55)]`}>
                        <Sticker of={placePicture(p)} className="h-24 w-full px-1 pt-1" />
                        <span className="w-full truncate px-2 text-center text-xs font-bold">{goodName(tf, p.good)}</span>
                        <span className="w-full truncate px-2 pb-1.5 text-center text-[11px] text-slate-600">{p.address}</span>
                        <span className={`mt-auto flex w-full items-center justify-between gap-1 border-t-[2.5px] border-[#17203a] px-2 py-1.5 font-display text-sm font-extrabold tabular-nums ${pct >= 100 ? "bg-emerald-300" : "bg-amber-200"}`}>
                          <span className="flex items-center gap-1">{was !== will && <>{n(was)}<ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" /></>}{n(will)}<span className="font-semibold text-slate-700">/{n(p.jobs)}</span></span>
                          <span>{pct}%</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Part>
            {plan.missing > 0 && (
              <div className="mb-5 flex items-center gap-3 rounded-2xl border-2 border-white/30 bg-white/10 p-3">
                <Sticker of="home:" className="h-16 w-24 shrink-0" />
                <div className="min-w-0 flex-1 text-sm">
                  <p>{t.missing(n(plan.missing))}</p>
                  <Link to="/plots" className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-bold text-amber-200 underline underline-offset-4"><Home className="h-4 w-4" />{t.build}</Link>
                </div>
              </div>
            )}
            <Link to="/orders" className="inline-flex min-h-11 items-center text-sm font-semibold text-sky-200 underline underline-offset-4">{t.byHand}</Link>
          </>
        )}
      </main>

      {plan && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t-[2.5px] border-[#17203a] bg-[#0c2f5c]/95 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur">
          <div className="mx-auto max-w-xl">
            <p className="mb-2 flex items-center justify-center gap-1.5 text-sm font-semibold" aria-live="polite">
              <span>{t.goods}:</span>
              <Sticker of="coin:" className="h-6 w-7 shrink-0" />
              <span className="font-display text-base font-extrabold tabular-nums">
                {plan.moves > 0 && n(plan.now) !== n(plan.then) && <><span className="text-sky-200">{n(plan.now)}</span> <ArrowRight className="inline h-4 w-4 rtl:rotate-180" /> </>}
                <span className={plan.then >= plan.now ? "text-emerald-300" : "text-amber-300"}>{n(plan.moves > 0 ? plan.then : plan.now)}</span>
              </span>
              <span>{t.perDay}</span>
            </p>
            <button type="button" disabled={crews.busy !== null || plan.moves === 0} onClick={send}
              className={`flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl ${INK} px-4 font-display text-lg font-extrabold shadow-[inset_0_-4px_0_rgba(150,70,0,0.35),0_4px_0_rgba(5,12,32,0.6)] transition-transform active:translate-y-0.5 ${plan.moves === 0 ? "bg-slate-300 text-slate-700 shadow-none" : "bg-gradient-to-b from-[#ffd95e] to-[#ff9f1c] text-[#3b1d00]"}`}>
              {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : plan.moves === 0 ? <><Check className="h-5 w-5" strokeWidth={3} />{t.same}</> : t.send(n(plan.sent))}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
