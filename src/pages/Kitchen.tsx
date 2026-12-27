import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChefHat, Coins, Factory, Loader2, Sprout, Trees, Wheat } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { farmStrings } from "@/game/farm/strings";
import { feedWords } from "@/game/forage/feedWords";
import { defenderWords } from "@/game/storm/defenderWords";
import { fillAll } from "@/game/state/amendWords";
import { cookDish, feedWorkers, fetchForage, giveDish, keepDish, sellDish, type Forage, type ForageResult, type Recipe } from "@/game/forage/api";
import { findIcon } from "@/game/forage/icons";
import type { Find } from "@/game/forage/sprites";
import { DISH_ICON, forageStrings } from "@/game/forage/strings";

const FINDS: Find[] = ["mushroom", "berries", "nuts"];
/** Names come as "Mira @mira"; the short one is enough here. */
const short = (name: string) => name.split(" @")[0];

/** The kitchen: dishes from forest finds and the own harvest, the table, plates for neighbours, the cookbook. */
export default function Kitchen() {
  const { language } = useLanguage();
  const t = forageStrings(language);
  const w = feedWords(language);
  const wd = defenderWords(language);
  const tf = farmStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<Forage | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const show = useCallback((r: ForageResult) => {
    if (r.ok === false) {
      if (r.error === "session") return signOut();
      setFailed(true);
      toast.error(r.error === "nothing" ? t.store : r.error === "neighbour" ? t.treated : r.error === "nobody" ? w.nobody : t.network);
      return;
    }
    setFailed(false);
    setData(r.data);
  }, [signOut, t, w]);

  useEffect(() => {
    if (session) void fetchForage(session).then(show);
  }, [session, show]);

  const act = async (key: string, run: () => Promise<ForageResult>, done: (r: Forage) => void) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
    if (r.ok) done(r.data);
  };

  const ingredients = (r: Recipe) => [
    ...FINDS.filter((k) => r.finds[k]).map((k) => ({ key: k as string, name: t.finds[k], need: r.finds[k]!, have: data!.bag[k], icon: <img src={findIcon(k)} alt="" className="h-6 w-6" /> })),
    ...Object.entries(r.crops).map(([k, need]) => ({ key: k, name: tf.crops[k], need, have: data!.barn[k] ?? 0, icon: <span className="text-lg leading-none">{tf.icons[k]}</span> })),
  ];

  const ready = data?.ready[data.ready.length - 1];
  const cooked = data?.recipes.filter((r) => r.done).length ?? 0;
  const info = (dish: Recipe["key"]) => data?.recipes.find((r) => r.key === dish);
  /** The two ways to feed workers with a dish; `m` is the mastery of whoever cooked it. */
  const feed = (id: number, dish: Recipe["key"], m: number) => {
    const r = info(dish);
    if (!r?.pct || !data) return null;
    const tile = "flex min-h-11 items-center gap-3 rounded-xl border border-emerald-300/40 bg-emerald-400/10 px-3 py-2 text-left disabled:opacity-40";
    const go = (kind: "fields" | "companies") => void act("feed", () => feedWorkers(session!, id, kind), () => toast.success(w.fed));
    const hours = Math.round(r.hours! * (100 + m)) / 100;
    return (
      <>
        <button disabled={!!busy || !data.fields} className={tile} onClick={() => go("fields")}>
          <Wheat className="h-6 w-6 shrink-0 text-emerald-200" />
          <span><b className="block text-sm">{w.fields}</b><span className="text-xs text-emerald-100/90">{fillAll(w.fieldsNote, r.pct + m, data.fields ?? 0)}</span></span>
        </button>
        <button disabled={!!busy || !data.companies} className={tile} onClick={() => go("companies")}>
          <Factory className="h-6 w-6 shrink-0 text-emerald-200" />
          <span><b className="block text-sm">{w.works}</b><span className="text-xs text-emerald-100/90">{fillAll(w.worksNote, hours, data.companies ?? 0)}</span></span>
        </button>
        {!data.fields && !data.companies && <p className="text-xs text-muted-foreground">{w.nobody}</p>}
      </>
    );
  };
  const gold = "min-h-11 rounded-xl bg-amber-300 px-4 py-2.5 text-sm font-bold text-black disabled:opacity-40";
  const plain = "min-h-11 rounded-xl border border-amber-200/40 px-4 py-2.5 text-sm font-bold text-amber-100 disabled:opacity-40";

  return (
    <Shell title={t.title} icon={ChefHat} accent="text-amber-200">
      <section className="mb-4 overflow-hidden rounded-2xl border border-amber-200/20 bg-[radial-gradient(circle_at_50%_105%,#ffb45c_0,#a4512a_34%,#3a1f1c_78%)] px-4 pb-4 pt-6 text-center">
        <div className="text-6xl" aria-hidden>🫖🍲🧺</div>
        <p className="mx-auto mt-3 max-w-xl rounded-xl bg-black/45 px-3 py-2 text-sm leading-relaxed text-amber-50">{t.intro}</p>
      </section>

      {!session ? (
        <Link to="/login?next=/kitchen" className={`${gold} inline-flex items-center`}>{t.signIn}</Link>
      ) : !data ? (
        failed ? <p className="text-sm text-muted-foreground">{t.network}</p> : <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : (
        <>
          {ready && (
            <section className="mb-4 rounded-2xl border border-amber-200/30 bg-card/60 p-4 text-center">
              <div className="text-7xl leading-tight" aria-hidden>{DISH_ICON[ready.dish]}</div>
              <h2 className="text-lg font-bold">{t.readyTitle(t.dishes[ready.dish])}</h2>
              <p className="font-semibold text-amber-100">{info(ready.dish)?.pct ? w.ask : t.who}</p>
              <div className="mx-auto mt-3 flex max-w-md flex-col gap-2">
                {feed(ready.id, ready.dish, data.mastery ?? 0)}
                {data.neighbours.length > 0 ? (
                  <div className="rounded-xl border border-amber-200/30 p-3">
                    <b className="text-sm">{w.treat}</b>
                    <p className="mb-2 text-xs text-muted-foreground">{info(ready.dish)?.tide ? fillAll(w.treatNote, info(ready.dish)!.tide!) : t.plate}</p>
                    <div className="flex flex-col gap-2">
                      {data.neighbours.slice(0, 3).map((n) => (
                        <button key={n.plotId} disabled={!!busy} className={gold}
                          onClick={() => void act("give", () => giveDish(session, ready.id, n.plotId), (d) => toast.success(t.given(short(n.name)), { description: (d as { paid?: number }).paid ? fillAll(w.paid, (d as { paid?: number }).paid!) : undefined }))}>
                          {t.take(short(n.name), n.address)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">{t.treated}</p>
                )}
                <div className="flex gap-2">
                  {info(ready.dish)?.tide && (
                    <button disabled={!!busy} className={`${plain} flex flex-1 items-center justify-center gap-2`} onClick={() => void act("sell", () => sellDish(session, ready.id), () => toast.success(fillAll(w.sold, info(ready.dish)!.tide!)))}>
                      <Coins className="h-4 w-4 shrink-0" />{w.sell}: {info(ready.dish)!.tide} TIDE
                    </button>
                  )}
                  <button disabled={!!busy} className={`${plain} flex-1`} onClick={() => void act("keep", () => keepDish(session, ready.id), (d) => {
                    const got = (d as { stormPoints?: number }).stormPoints;
                    toast.success(t.kept, { description: got ? fillAll(wd.kept, got) : !data.dinner?.done && d.dinner?.done ? fillAll(wd.keep, d.dinner.points) : undefined });
                  })}>
                    {t.keep}
                    {data.dinner && !data.dinner.done && <span className="block text-xs font-normal text-sky-200">{fillAll(wd.keep, data.dinner.points)}</span>}
                  </button>
                </div>
              </div>
              {data.ready.length > 1 && (
                <p className="mt-3 text-sm text-muted-foreground">{t.waiting}: {data.ready.slice(0, -1).map((d) => DISH_ICON[d.dish]).join(" ")}</p>
              )}
            </section>
          )}

          <div className="mb-4 grid grid-cols-3 gap-2">
            {FINDS.map((k) => (
              <div key={k} className="rounded-xl border border-white/10 bg-card/60 p-2 text-center text-xs text-muted-foreground">
                <img src={findIcon(k)} alt="" className="mx-auto h-11 w-11" />
                <b className="block text-base text-foreground">{data.bag[k]}</b>
                {t.finds[k]}
              </div>
            ))}
          </div>
          <div className="mb-4 flex gap-2">
            <Link to="/world?forest=1" className={`${plain} flex flex-1 items-center justify-center gap-2 text-center`}><Trees className="h-4 w-4 shrink-0" />{t.toForest}</Link>
            <Link to="/farm" className={`${plain} flex flex-1 items-center justify-center gap-2 text-center`}><Sprout className="h-4 w-4 shrink-0" />{t.farm}</Link>
          </div>

          {data.mastery != null && (
            <section className="mb-4 rounded-2xl border border-emerald-300/25 bg-emerald-400/5 p-3">
              <h2 className="text-sm font-bold">{fillAll(w.mastery, data.mastery)}</h2>
              <div className="mt-2 flex gap-1" aria-hidden>
                {Array.from({ length: 10 }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < data.mastery! ? "bg-emerald-300" : "bg-white/10"}`} />)}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{data.mastery >= 10 ? w.max : fillAll(w.next, data.mastery, 10 - ((data.cookedTotal ?? 0) % 10))}</p>
            </section>
          )}
          <ul className="grid gap-2 md:grid-cols-2">
            {data.recipes.map((r) => {
              const list = ingredients(r);
              const missing = list.filter((i) => i.have < i.need);
              return (
                <li key={r.key} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-card/60 p-3">
                  <span className="w-12 shrink-0 text-center text-4xl" aria-hidden>{DISH_ICON[r.key]}</span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold leading-tight">{t.dishes[r.key]}</h3>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                      {list.map((i) => (
                        <span key={i.key} title={i.name} aria-label={`${i.name}: ${i.need}`} className="flex items-center gap-1">
                          {i.icon}
                          <b className={`text-sm ${i.have < i.need ? "text-rose-300" : "text-emerald-300"}`}>{i.need}</b>
                        </span>
                      ))}
                    </div>
                    {r.pct && (
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Wheat className="h-3.5 w-3.5" />+{r.pct + (data.mastery ?? 0)}%</span>
                        <span className="flex items-center gap-1"><Factory className="h-3.5 w-3.5" />{r.hours} h</span>
                        <span className="flex items-center gap-1"><Coins className="h-3.5 w-3.5" />{r.tide} TIDE</span>
                      </p>
                    )}
                    {missing.length > 0 && <p className="mt-1 text-xs text-rose-200/90">{t.missing(missing.map((i) => `${i.name} ${i.need - i.have}`).join(", "))}</p>}
                  </div>
                  {missing.length === 0 && (
                    <button disabled={!!busy} className={`${gold} shrink-0`}
                      onClick={() => void act(r.key, () => cookDish(session, r.key), (d) => {
                        toast.success(!data.garden && d.garden ? t.gotGarden : t.cooked(t.dishes[r.key]), { icon: DISH_ICON[r.key] });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      })}>
                      {busy === r.key ? <Loader2 className="h-4 w-4 animate-spin" /> : t.cook}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-center text-sm text-muted-foreground">{t.store}</p>

          <section className="mt-5 rounded-2xl border border-white/10 bg-card/60 p-4">
            <h2 className="font-bold">{t.table}</h2>
            {data.table.length === 0 ? (
              <p className="mt-1 text-sm text-muted-foreground">{t.tableEmpty}</p>
            ) : (
              <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {data.table.map((d) => (
                  <li key={d.id} className={`rounded-xl bg-white/5 p-2 text-sm ${d.canFeed ? "col-span-full" : ""}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-3xl" aria-hidden>{DISH_ICON[d.dish]}</span>
                      <span className="min-w-0">
                        <span className="block font-medium leading-tight">{t.dishes[d.dish]}</span>
                        {d.from && <span className="block truncate text-xs text-amber-200">{t.from(short(d.from))}</span>}
                        {d.used && <span className="block text-xs text-emerald-200">{d.used === "field" ? w.usedField : w.usedCompany}</span>}
                      </span>
                    </div>
                    {d.canFeed && <div className="mt-2 grid gap-2 sm:grid-cols-2">{feed(d.id, d.dish, d.mastery ?? 0)}</div>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-3 rounded-2xl border border-white/10 bg-card/60 p-4">
            <h2 className="font-bold">{t.book(cooked, data.recipes.length)}</h2>
            <div className="mt-3 grid grid-cols-6 gap-2 text-center text-3xl">
              {data.recipes.map((r) => (
                <span key={r.key} role="img" aria-label={t.dishes[r.key]} title={t.dishes[r.key]} className={r.done ? "" : "brightness-[0.35] grayscale"}>{DISH_ICON[r.key]}</span>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {data.garden ? <Link to="/decor" className="text-amber-200 underline">{t.garden}</Link> : t.prize}
            </p>
          </section>
        </>
      )}
      <p className="mt-6 text-center text-xs text-muted-foreground">{t.idea}</p>
    </Shell>
  );
}
