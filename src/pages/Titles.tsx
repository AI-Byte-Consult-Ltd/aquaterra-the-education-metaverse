import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Crown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { Shell } from "@/game/state/ui";
import { useCodex } from "@/game/state/codex-ui";
import { buyTitle, fetchTitles, saveArms, type Form, type Look, type TitleError, type Titles as Data } from "@/game/nobility/api";
import { Arms, CHARGES, FIELDS, RANKS, TINCTURES, TRADITIONS, type ArmsSpec, type Rank, type Tincture } from "@/game/nobility/Arms";
import { forgetNobles, useTitleOf } from "@/game/nobility/hooks";
import { rankName, titleStrings } from "@/game/nobility/strings";
import { ownTitle } from "@/game/nobility/titles";

const START: Look = { tradition: "europe", form: "m", arms: { field: "waves", a: "blue", b: "sea", charge: "ship", c: "gold" } };
const same = (a: Look, b: Look) => a.tradition === b.tradition && a.form === b.form && (Object.keys(a.arms) as (keyof ArmsSpec)[]).every((k) => a.arms[k] === b.arms[k]);
const tile = (on: boolean) => `rounded-xl border p-2 ${on ? "border-amber-300 bg-amber-300/10" : "border-border bg-card hover:border-amber-300/50"}`;
const cta = "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60";

/** /titles: choose a tradition, put together a coat of arms and take a title for Tide. */
const Titles = () => {
  const { language } = useLanguage();
  const t = titleStrings(language);
  const codex = useCodex();
  const titleOf = useTitleOf();
  const { session } = useAccount();
  const economy = useEconomy();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<TitleError | null>(null);
  const [look, setLook] = useState<Look>(START);
  const [asking, setAsking] = useState<Rank | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    const r = await fetchTitles(session);
    if (r.ok === false) return setError(r.error);
    setData(r.data);
    const m = r.data.me;
    if (m?.arms && m.tradition) setLook({ tradition: m.tradition, form: m.form ?? "m", arms: m.arms });
  }, [session]);
  useEffect(() => {
    void load();
  }, [load]);

  const me = data?.me ?? null;
  const mine = me?.rank ?? null;
  const at = mine ? RANKS.indexOf(mine) : -1;
  const shown: Rank = asking ?? mine ?? "knight";
  const worn: Look | null = me?.arms && me.tradition ? { tradition: me.tradition, form: me.form ?? "m", arms: me.arms } : null;
  const put = (x: Partial<ArmsSpec>) => setLook((l) => ({ ...l, arms: { ...l.arms, ...x } }));
  const full = (r: Rank) => titleOf(r, look);
  const cost = (r: Rank) => (data?.steps.find((s) => s.rank === r)?.price ?? 0) - (me?.paid ?? 0);

  const act = async (run: () => ReturnType<typeof saveArms>, done: string, paid = false) => {
    setBusy(true);
    const r = await run();
    setBusy(false);
    setAsking(null);
    if (r.ok === false) {
      toast.error(t.errors[r.error]);
      if (r.error === "price" || r.error === "taken" || r.error === "rank") void load();
      return;
    }
    setData(r.data);
    forgetNobles();
    if (paid) void economy.refresh();
    toast.success(done);
  };

  const colours = (k: "a" | "b" | "c", i: number) => (
    <div key={k} className="mb-3">
      <p className="mb-1.5 text-xs text-muted-foreground">{t.colour(i)}</p>
      <div className="grid grid-cols-8 gap-2 sm:max-w-md">
        {(Object.keys(TINCTURES) as Tincture[]).map((c, j) => (
          <button key={c} type="button" onClick={() => put({ [k]: c })} aria-pressed={look.arms[k] === c} aria-label={`${t.colour(i)} ${j + 1}`}
            className={`flex aspect-square items-center justify-center rounded-full border-2 ${look.arms[k] === c ? "border-amber-300 ring-2 ring-amber-300/40" : "border-white/20"}`} style={{ background: TINCTURES[c] }}>
            {look.arms[k] === c && <Check className="h-4 w-4 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,.9)]" />}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Shell title={t.title} icon={Crown} back={{ to: "/state/codex", label: codex.title }}>
      <p className="mb-5 max-w-prose text-sm text-muted-foreground">{t.intro}</p>

      <section className="mb-7 rounded-3xl border border-amber-300/30 bg-gradient-to-b from-slate-900 to-[#0b1a33] p-6 text-center">
        <Arms arms={look.arms} rank={shown} tradition={look.tradition} className="mx-auto h-44" />
        <p className="mt-3 font-semibold text-amber-300"><bdi>{full(shown)}</bdi>{ownTitle(look.tradition, shown)?.script && <> <bdi className="font-normal text-amber-200/70">{ownTitle(look.tradition, shown)!.script}</bdi></>}</p>
        <p className="font-display text-2xl font-bold">{me?.name || t.yourName}</p>
        {me?.district && <p className="text-sm text-muted-foreground">{me.district}</p>}
        {mine || !data ? (
          <p className="mt-3 text-xs text-muted-foreground">{t.seen}</p>
        ) : (
          // the arms of a resident without a title are only a picture: say so, or it reads as a title they hold
          <>
            <p className="mx-auto mt-4 max-w-sm rounded-xl border border-dashed border-amber-300/60 bg-amber-300/10 px-3 py-2 text-base font-semibold text-amber-100">{t.preview}</p>
            {me && me.free >= cost(shown) && (
              <button type="button" disabled={busy} onClick={() => setAsking(shown)} className={`${cta} mt-3 w-full sm:w-auto`}>{full(shown)} · {t.tide(cost(shown))}</button>
            )}
          </>
        )}
        {worn && !same(worn, look) && (
          <button type="button" disabled={busy} onClick={() => void act(() => saveArms(session!, look), t.saved)} className={`${cta} mt-4 w-full sm:w-auto`}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}{t.save}
          </button>
        )}
      </section>

      <h2 className="mb-3 font-display text-lg font-bold">{t.tradition}</h2>
      <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-9">
        {TRADITIONS.map((k) => (
          <button key={k} type="button" aria-pressed={look.tradition === k} onClick={() => setLook((l) => ({ ...l, tradition: k }))} className={tile(look.tradition === k)}>
            <Arms arms={look.arms} rank={shown} tradition={k} className="mx-auto h-16" />
            <span className="mt-1 block text-xs">{t.traditions[k]}</span>
          </button>
        ))}
      </div>
      {look.tradition === "europe" && t.ranks[shown][0] !== t.ranks[shown][1] && (
        <div className="mb-6 grid grid-cols-2 gap-2 sm:max-w-md">
          {(["m", "f"] as Form[]).map((f) => (
            <button key={f} type="button" aria-pressed={look.form === f} onClick={() => setLook((l) => ({ ...l, form: f }))} className={`${tile(look.form === f)} h-11 text-sm font-semibold`}>{rankName(t, shown, f)}</button>
          ))}
        </div>
      )}

      <h2 className="mb-3 mt-6 font-display text-lg font-bold">{t.field}</h2>
      <div className="mb-6 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {FIELDS.map((f, i) => (
          <button key={f} type="button" aria-label={`${t.field} ${i + 1}`} aria-pressed={look.arms.field === f} onClick={() => put({ field: f })} className={tile(look.arms.field === f)}>
            <Arms arms={{ ...look.arms, field: f }} tradition={look.tradition} className="mx-auto h-16" />
          </button>
        ))}
      </div>
      <h2 className="mb-3 font-display text-lg font-bold">{t.charge}</h2>
      <div className="mb-6 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {CHARGES.map((c, i) => (
          <button key={c} type="button" aria-label={`${t.charge} ${i + 1}`} aria-pressed={look.arms.charge === c} onClick={() => put({ charge: c })} className={tile(look.arms.charge === c)}>
            <Arms arms={{ ...look.arms, charge: c }} tradition={look.tradition} className="mx-auto h-16" />
          </button>
        ))}
      </div>
      <h2 className="mb-2 font-display text-lg font-bold">{t.colours}</h2>
      {(["a", "b", "c"] as const).map((k, i) => (k === "b" && look.arms.field === "plain" ? null : colours(k, i)))}

      <h2 className="mb-1 mt-8 font-display text-lg font-bold">{t.ladder}</h2>
      <p className="mb-3 text-sm text-muted-foreground">{t.matched}</p>
      {!data && !error && <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin text-muted-foreground" />}
      {error && <p className="text-sm text-destructive">{t.errors[error]} <button onClick={() => void load()} className="text-primary hover:underline">{t.retry}</button></p>}
      {data && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {data.steps.map(({ rank, price }, i) => {
            const own = ownTitle(look.tradition, rank);
            const need = cost(rank) - (me?.free ?? 0);
            const taken = rank === "duke" && !!me?.duchyTaken && mine !== "duke";
            return (
              <li key={rank} className={`rounded-2xl border bg-card p-3 ${rank === mine ? "border-amber-300" : "border-border"}`}>
                <div className="flex items-center gap-4">
                  <Arms arms={look.arms} rank={rank} tradition={look.tradition} className={`h-24 shrink-0 ${i < at ? "opacity-50" : ""}`} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-bold leading-tight"><bdi>{full(rank)}</bdi>{own?.script && <> <bdi className="text-base font-normal text-muted-foreground">{own.script}</bdi></>}</h3>
                    {own && <p className="text-sm text-muted-foreground">{rankName(t, rank, "m")}</p>}
                    {rank === "duke" && <p className="text-sm text-muted-foreground">{t.onePerDistrict}</p>}
                    <p className="mt-1 font-semibold text-amber-200">{i > at && mine ? t.toRise(cost(rank)) : t.tide(price)}</p>
                    {rank === mine && <p className="mt-1 text-sm font-semibold text-emerald-300">{t.yours}</p>}
                    {i < at && <p className="mt-1 text-sm text-muted-foreground">{t.passed}</p>}
                    {i > at && taken && <p className="mt-1 text-sm text-muted-foreground">{t.duchyTaken}</p>}
                    {i > at && !taken && me && need > 0 && <p className="mt-1 text-sm text-muted-foreground">{t.short(need)}</p>}
                  </div>
                </div>
                {i > at && !taken && me && need <= 0 && <button type="button" disabled={busy} onClick={() => setAsking(rank)} className="mt-3 h-11 w-full rounded-xl border border-amber-300/60 text-sm font-semibold text-amber-200 hover:bg-amber-300/10 disabled:opacity-60">{t.buy}</button>}
              </li>
            );
          })}
        </ul>
      )}
      {data && !session && <Link to="/login?next=/titles" className={`${cta} mt-4 w-full sm:w-auto`}>{t.signIn}</Link>}

      <h2 className="mb-3 mt-10 font-display text-lg font-bold">{t.roll}</h2>
      {data && data.nobles.length === 0 && <p className="text-sm text-muted-foreground">{t.empty}</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {data?.nobles.map((x, i) => (
          <li key={x.handle ?? `${x.name}${i}`} className={`flex items-center gap-4 rounded-2xl border bg-card p-3 ${x.mine ? "border-amber-300/60" : "border-border"}`}>
            <Arms arms={x.arms} rank={x.rank} tradition={x.tradition} className="h-20 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-amber-300">{titleOf(x.rank, x)}</p>
              <p className="truncate font-display text-lg font-bold">{x.name}</p>
              <p className="truncate text-sm text-muted-foreground">{[x.district, x.handle && `@${x.handle}`].filter(Boolean).join(" · ")}</p>
            </div>
          </li>
        ))}
      </ul>

      <AlertDialog open={!!asking} onOpenChange={(o) => !o && !busy && setAsking(null)}>
        <AlertDialogContent className="max-w-sm rounded-2xl">
          {asking && (
            <>
              <AlertDialogHeader>
                <Arms arms={look.arms} rank={asking} tradition={look.tradition} className="mx-auto h-32" />
                <AlertDialogTitle className="text-center">{t.ask(full(asking))}</AlertDialogTitle>
                <AlertDialogDescription className="text-center">{t.askText(cost(asking), (me?.free ?? 0) - cost(asking))}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={busy}>{t.cancel}</AlertDialogCancel>
                <AlertDialogAction disabled={busy} onClick={(e) => { e.preventDefault(); void act(() => buyTitle(session!, asking, cost(asking), look), t.welcome(full(asking)), true); }}>
                  {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}{t.buy} · {t.tide(cost(asking))}
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </Shell>
  );
};

export default Titles;
