import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cog, Hammer, Loader2, Lock, Sparkles, Square, Warehouse } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { btnMain, btnSoft, inputBase } from "@/game/bank/ui";
import { farmStrings, goodName } from "@/game/farm/strings";
import { craft, fetchWorkshop, setLine, type CraftError, type CraftResult, type Recipe, type Workshop as WS } from "@/game/tech/craft";
import { techStrings } from "@/game/tech/strings";
import { eraTone } from "@/game/tech/eraTone";
import { Choice } from "@/components/Choice";


function RecipeCard({ r, good, w, busy, onCraft }: {
  r: Recipe; good: (k: string) => string; w: ReturnType<typeof techStrings>; busy: string | null; onCraft: (k: string, q: number) => void;
}) {
  const t = w.workshop;
  const [qty, setQty] = useState("1");
  const tone = eraTone(r.era);
  const eraName = w.eraName(r.era);
  return (
    <li className={`rounded-2xl border ${tone.ring} p-3`} style={{ background: `linear-gradient(135deg, ${tone.from}cc, ${tone.to})` }}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-widest text-white/60">{eraName}</p>
          <p className={`truncate text-lg font-bold ${r.known ? tone.text : "text-white/50"}`}>{r.known ? good(r.key) : "???"}</p>
        </div>
        <span className="shrink-0 text-xs text-white/70">{t.worth(r.price)}</span>
      </div>
      {!r.eraOpen ? (
        <p className="mt-2 flex items-center gap-1.5 text-sm text-white/70"><Lock className="h-4 w-4" />{t.eraNeeded(eraName)}</p>
      ) : r.known && r.inputs ? (
        <>
          <p className="mt-2 text-sm text-white/90">{Object.entries(r.inputs).map(([k, q]) => `${q} × ${good(k)}`).join(" + ")}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input aria-label={t.craft} inputMode="numeric" className={`${inputBase} w-20 bg-black/40 text-white`} value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))} />
            <button type="button" className={btnMain} disabled={busy !== null || !Number(qty) || r.max < Number(qty)} onClick={() => onCraft(r.key, Number(qty))}>
              {busy === "craft:" + r.key ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hammer className="h-4 w-4" />}{t.craft}
            </button>
            <button type="button" className="text-xs text-white/70 underline" disabled={r.max < 1} onClick={() => setQty(String(r.max))}>{t.canMake(r.max)}</button>
          </div>
        </>
      ) : (
        <p className="mt-2 text-sm text-white/70">{t.unknown(r.count, good(r.hint))}</p>
      )}
      <p className="mt-2 text-[11px] text-white/55">{t.makers(r.makers)}</p>
    </li>
  );
}

export default function Workshop() {
  const { language } = useLanguage();
  const w = techStrings(language);
  const t = w.workshop;
  const fs = farmStrings(language);
  const good = useCallback((k: string) => goodName(fs, k), [fs]);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<WS | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [plot, setPlot] = useState("");
  const [recipe, setRecipe] = useState("");

  const show = useCallback((r: CraftResult, done?: (d: WS) => string | null) => {
    if (!r.ok) {
      const e = (r as { error: CraftError }).error;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    setData(r.data);
    for (const [k, q] of Object.entries(r.data.auto ?? {})) toast.success(t.autoMade(q, good(k)));
    for (const k of r.data.discovered ?? []) toast.success(t.discovered(good(k)), { icon: "✨" });
    const msg = done?.(r.data);
    if (msg) toast.success(msg);
  }, [signOut, t, good]);

  useEffect(() => {
    void fetchWorkshop(session).then((r) => show(r));
  }, [session, show]);

  const act = async (key: string, run: () => Promise<CraftResult>, done?: (d: WS) => string | null) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r, done);
  };

  const known = data?.recipes.filter((r) => r.known && r.eraOpen) ?? [];
  const store = Object.entries(data?.store ?? {}).filter(([, v]) => v > 0);

  return (
    <Shell title={t.title} icon={Cog} back={{ to: "/world", label: w.backToWorld }} accent="text-amber-300">
      <main className="mx-auto max-w-4xl space-y-5 px-4 pb-safe pb-12">
        <p className="text-sm text-muted-foreground">{t.intro}</p>
        <p className="text-xs"><Link to="/tech" className="text-cyan-300 underline">{w.title}</Link> · <Link to="/industry" className="text-cyan-300 underline">Industry</Link> · <Link to="/farm" className="text-cyan-300 underline">Market</Link></p>
        {!session && <p className="text-sm"><Link to="/login" className="text-cyan-300 underline">{w.signIn}</Link></p>}
        {!data ? (
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
        ) : (
          <>
            <section>
              <h2 className="mb-2 flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-amber-300" />{t.recipes}</h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.recipes.map((r) => (
                  <RecipeCard key={r.key} r={r} good={good} w={w} busy={busy}
                    onCraft={(k, q) => void act("craft:" + k, () => craft(session!, k, q), (d) => (d.made ? t.crafted(d.made.qty, good(d.made.recipe)) : null))} />
                ))}
              </ul>
            </section>

            {session && data.lines && (
              <section className="rounded-2xl border border-border bg-background/40 p-4">
                <h2 className="flex items-center gap-2 font-semibold"><Cog className="h-4 w-4 animate-[spin_6s_linear_infinite] text-amber-300" />{t.lines}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t.linesIntro(data.rules.rate, data.rules.capHours, data.rules.fee, data.rules.max)}</p>
                <ul className="mt-3 space-y-2">
                  {data.lines.map((l) => (
                    <li key={l.plotId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/30 bg-amber-400/5 p-2.5 text-sm">
                      <span><b>{l.address}</b> · {good(l.recipe)} · {t.made(l.made)}</span>
                      <button type="button" className={btnSoft} disabled={busy !== null} onClick={() => void act("stop:" + l.plotId, () => setLine(session, l.plotId, ""))}>
                        <Square className="h-4 w-4" />{t.stop}
                      </button>
                    </li>
                  ))}
                </ul>
                {known.length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">{t.noKnown}</p>
                ) : (data.plots?.length ?? 0) > 0 && data.lines.length < data.rules.max ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Choice aria-label={t.plot} className={`${inputBase} min-w-0 flex-1`} value={plot} onChange={(e) => setPlot(e.target.value)}>
                      <option value="">{t.plot}</option>
                      {data.plots!.map((p) => <option key={p.plotId} value={p.plotId}>{p.address}</option>)}
                    </Choice>
                    <Choice aria-label={t.recipe} className={`${inputBase} min-w-0 flex-1`} value={recipe} onChange={(e) => setRecipe(e.target.value)}>
                      <option value="">{t.recipe}</option>
                      {known.map((r) => <option key={r.key} value={r.key} data-icon={fs.icons[r.key] ?? "📦"}>{fs.crops[r.key] ?? r.key}</option>)}
                    </Choice>
                    <button type="button" className={btnMain} disabled={busy !== null || !plot || !recipe} onClick={() => void act("line", () => setLine(session, Number(plot), recipe))}>
                      {busy === "line" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Cog className="h-4 w-4" />}{t.addLine}
                    </button>
                  </div>
                ) : null}
              </section>
            )}

            {session && store.length > 0 && (
              <section className="rounded-2xl border border-border bg-background/40 p-4">
                <h2 className="mb-2 flex items-center gap-2 font-semibold"><Warehouse className="h-4 w-4 text-emerald-300" />{t.storehouse}</h2>
                <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">{store.map(([k, v]) => <span key={k}>{good(k)} <b>{v.toLocaleString("en")}</b></span>)}</p>
              </section>
            )}
          </>
        )}
      </main>
    </Shell>
  );
}
