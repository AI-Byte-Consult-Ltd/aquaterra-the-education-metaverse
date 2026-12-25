import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { fetchEstates, upgradeEstate, type EstateError, type EstateResult, type Estates as E } from "@/game/levels/api";
import { estateStrings } from "@/game/levels/strings";
import { HomeEraPanel, useProgress } from "@/game/tech/ProgressPanels";
import { HomePicture } from "@/game/tech/ProgressArt";

/** My buildings with their level and era; full: with the introduction and the districts of /estates. */
export function EstateBoard({ full = false }: { full?: boolean }) {
  const { language } = useLanguage();
  const t = estateStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<E | null>(null);
  const [busy, setBusy] = useState(false);

  const show = useCallback((r: EstateResult) => {
    if (!r.ok) {
      const e = (r as { error: EstateError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    setData(r.data);
    if (r.data.level) toast.success(t.toast.up(t.levelName[r.data.level] ?? `L${r.data.level}`), { icon: "⭐" });
  }, [signOut, t]);

  useEffect(() => { void fetchEstates(session).then(show); }, [session, show]);

  const reload = useCallback(() => void fetchEstates(session).then(show), [session, show]);
  const progress = useProgress(session, reload);
  const me = data?.me ?? null;

  return (
    <>
      {full && <section className="relative mb-5 overflow-hidden rounded-2xl border border-indigo-400/30 bg-gradient-to-br from-indigo-900/50 via-violet-900/40 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[110px] opacity-10" aria-hidden>🏰</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-indigo-50/90">{data ? t.intro(data.rules.levelPct, data.rules.maxLevel) : ""}</p>
        {data && <p className="relative mt-2 text-xs text-indigo-100">{t.bonusTable(data.rules.townPct, data.rules.cityPct, data.rules.metropolisPct)}</p>}
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-indigo-400 px-4 py-2 text-sm font-semibold text-indigo-950">{t.signIn}</Link>}
      </section>}

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : (
        <>
          {me && (me.buildings.length === 0 ? <p className="mb-5 text-sm text-muted-foreground">{t.none}</p> : (
            <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-2">
              {me.buildings.map((b) => {
                const home = progress.data?.homes.find((h) => h.plotId === b.plotId);
                return (
                <article key={b.plotId} className="min-w-0 rounded-2xl border border-indigo-400/30 bg-card/60 p-4">
                  <div className="flex items-start gap-3">
                    {home ? <HomePicture plotId={b.plotId} design={home.design} level={b.level} tower={b.kind === "tower"} w={104} h={96} className="shrink-0 rounded-xl bg-gradient-to-b from-sky-400/30 to-emerald-400/20" />
                      : <span className="text-3xl">{b.kind === "tower" ? "🏙️" : "🏡"}</span>}
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words font-semibold leading-snug">{b.address}</h3>
                      <p className="text-xs text-muted-foreground">{t.kind[b.kind]} · {t.floors(b.floors)} · {t.districtBonus(`${b.district}, ${t.districtName[b.districtLevel]}`, b.districtBonus)}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex justify-end gap-0.5">
                        {Array.from({ length: data.rules.maxLevel }, (_, i) => (
                          <Star key={i} className={`h-3.5 w-3.5 ${i < b.level ? "fill-amber-300 text-amber-300" : "text-muted-foreground/40"}`} />
                        ))}
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-indigo-200">{t.levelName[b.level]}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <b className="text-emerald-300">{t.perDay(b.perDay)}</b>
                    <span className="text-xs text-muted-foreground">{t.base(b.base)}</span>
                    {b.pending > 0 && <span className="text-xs text-amber-200">{t.pending(b.pending)}</span>}
                  </div>
                  {!b.ready ? <p className="mt-3 text-xs text-muted-foreground">{t.notReady}</p> : b.nextPrice === null ? (
                    <p className="mt-3 text-xs font-semibold text-amber-200">✨ {t.max}</p>
                  ) : (
                    <>
                      <p className="mt-2 text-xs text-muted-foreground">{t.mats(b.nextMaterials ?? 0, me.materials, data.rules.depot)}</p>
                      <button type="button" disabled={busy} onClick={async () => { setBusy(true); const r = await upgradeEstate(session!, b.plotId); setBusy(false); show(r); void progress.reload(); }}
                        className="mt-2 rounded-lg bg-indigo-500 px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-40">{t.up(b.nextPrice)}</button>
                    </>
                  )}
                  {home && <HomeEraPanel home={home} level={b.level} tower={b.kind === "tower"} ready={b.ready} progress={progress} />}
                </article>
                );
              })}
            </div>
          ))}
          {full && <h2 className="mb-2 font-semibold">{t.districts}</h2>}
          {full && (data.districts.filter((d) => d.bonus > 0).length === 0 ? <p className="text-sm text-muted-foreground">{t.noDistricts}</p> : (
            <ul className="space-y-1.5">
              {data.districts.filter((d) => d.bonus > 0).map((d) => (
                <li key={d.name} className="flex items-center gap-3 rounded-lg border border-border bg-card/50 px-3 py-2 text-sm">
                  <span className="flex-1 font-semibold">{d.name}</span>
                  <span className="text-xs text-muted-foreground">{t.districtName[d.level]} · {t.score(d.score)}</span>
                  <span className="text-emerald-300">+{d.bonus}%</span>
                </li>
              ))}
            </ul>
          ))}
        </>
      )}
    </>
  );
}
