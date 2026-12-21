/**
 * NFT Homes (/nft): the Crypto.com collection "The Metaverse Houses and Assets" in AquaTerra.
 * Link a Crypto.com NFT profile by a code in its bio; every copy held comes into the world.
 * Server: server/nft/nft.sql via n8n "[79 PUBLIC] AquaTerra NFT Homes".
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Coins, ExternalLink, Loader2, Play, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import {
  BUILDING_KINDS, NFT_KINDS, cdcUrl, collectNft, fetchNft, linkProfile, placeNft, refreshCopies, removeNft, setNftKind, unlinkProfile, verifyProfile,
  type Nft as N, type NftKind, type NftOwned, type NftResult,
} from "@/game/nft/api";
import { nftStrings } from "@/game/nft/strings";
import { Choice } from "@/components/Choice";

const short = (name: string) => name.replace(/^\s*into the metaverse:\s*/i, "");

export default function Nft() {
  const { language } = useLanguage();
  const t = nftStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<N | null>(null);
  const [tab, setTab] = useState<"mine" | "catalog">("mine");
  const [busy, setBusy] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<NftKind | "all">("all");
  const [video, setVideo] = useState<string | null>(null);

  const show = useCallback((r: NftResult, ok?: string) => {
    if (!r.ok) return r.error === "session" ? signOut() : toast.error(t.errors[r.error] ?? t.errors.network);
    const d = r.data;
    setData(d);
    if (d.collected) toast.success(t.toast.collected(d.collected), { icon: "💰" });
    else if (d.linked) toast.success(t.toast.linked(d.linked, d.me?.owned.length ?? 0), { icon: "✨" });
    else if (d.claimed !== undefined) toast.success(t.toast.claimed(d.claimed));
    else if (ok) toast.success(ok);
  }, [signOut, t]);

  useEffect(() => { void fetchNft(session).then((r) => show(r)); }, [session, show]);
  // a visitor who is not signed in (or has no copies yet) sees the collection first
  useEffect(() => { if (data && !data.me?.owned.length) setTab("catalog"); }, [data === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (key: string, run: () => Promise<NftResult>, ok?: string) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r, ok);
  };

  const me = data?.me ?? null;
  const plotName = useMemo(() => Object.fromEntries((me?.plots ?? []).map((p) => [p.id, p.address])), [me]);
  const catalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.assets ?? []).filter((a) => (kind === "all" || a.kind === kind) && (!q || a.name.toLowerCase().includes(q)));
  }, [data, query, kind]);
  const col = data?.collections[0];
  const btn = "inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-semibold disabled:opacity-50";

  const placeTargets = (o: NftOwned) => {
    const plots = me?.plots ?? [];
    if (BUILDING_KINDS.includes(o.kind)) return plots.filter((p) => !p.built && !p.nft);
    if (o.kind === "decor") return plots;
    return [];
  };

  return (
    <Shell title={t.title} icon={Sparkles} accent="text-amber-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-900/40 via-fuchsia-900/40 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[110px] opacity-10" aria-hidden>🏡</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-amber-50/90">{t.intro}</p>
        <p className="relative mt-2 text-xs text-amber-200/80">{t.copiesNote}</p>
        {data && <p className="relative mt-1 text-xs text-amber-200/80">{t.rules(data.rules.home, data.rules.business, data.rules.landmark, data.rules.uniqueMult, data.rules.capDays)}</p>}
        {me && me.pending > 0 && (
          <button disabled={!!busy} onClick={() => session && void act("collect", () => collectNft(session))} className={`${btn} relative mt-3 bg-emerald-400 text-black hover:bg-emerald-300`}>
            {busy === "collect" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Coins className="h-4 w-4" />}
            {t.collect} · {t.n(me.pending)} TIDE
          </button>
        )}
      </section>

      {/* linking the Crypto.com profile */}
      <section className="mb-5 space-y-2 rounded-xl border border-border p-4">
        {!session ? (
          <p className="text-sm text-muted-foreground">{t.link.signIn} <Link to="/world" className="underline">AquaTerra</Link></p>
        ) : me?.username ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">✅ {t.link.linked(me.username)}</span>
            <button disabled={!!busy} onClick={() => void act("refresh", () => refreshCopies(session))} className={`${btn} border border-border hover:border-primary`}>
              {busy === "refresh" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              {t.link.refresh}
            </button>
            <button
              disabled={!!busy}
              onClick={() => { if (window.confirm(t.link.unlinkSure)) void act("unlink", () => unlinkProfile(session), t.toast.unlinked); }}
              className="text-xs text-muted-foreground underline"
            >
              {t.link.unlink}
            </button>
            <p className="w-full text-xs text-muted-foreground">{t.link.refreshNote}</p>
          </div>
        ) : (
          <div className="space-y-2">
            <h2 className="font-semibold">{t.link.title}</h2>
            <label className="block text-xs text-muted-foreground">{t.link.step1}</label>
            <div className="flex gap-2">
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value.trim())}
                placeholder={t.link.placeholder}
                className="h-9 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-sm"
              />
              <button disabled={!!busy || !username} onClick={() => void act("code", () => linkProfile(session, username), t.toast.code)} className={`${btn} bg-amber-400 text-amber-950 hover:bg-amber-300`}>
                {busy === "code" ? <Loader2 className="h-4 w-4 animate-spin" /> : t.link.getCode}
              </button>
            </div>
            {me?.code && (
              <div className="space-y-2 rounded-lg border border-amber-400/50 bg-amber-400/10 p-3 text-sm">
                <p>{t.link.step2(me.code.code)}</p>
                <div className="select-all rounded bg-black/40 px-3 py-2 text-center font-mono text-lg tracking-widest text-amber-200">{me.code.code}</div>
                <p className="text-xs text-muted-foreground">{t.link.step3}</p>
                <div className="flex flex-wrap gap-2">
                  <button disabled={!!busy} onClick={() => void act("verify", () => verifyProfile(session))} className={`${btn} bg-emerald-400 text-black hover:bg-emerald-300`}>
                    {busy === "verify" ? <Loader2 className="h-4 w-4 animate-spin" /> : t.link.check}
                  </button>
                  <a href={`https://crypto.com/nft/profile/${encodeURIComponent(me.code.username)}`} target="_blank" rel="noreferrer" className={`${btn} border border-border hover:border-primary`}>
                    <ExternalLink className="h-4 w-4" />
                    {t.onCdc}
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <div className="mb-3 flex gap-1.5">
        {(["mine", "catalog"] as const).map((k) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${tab === k ? "bg-amber-400 text-amber-950" : "border border-border text-muted-foreground"}`}>
            {t.tabs[k]}{k === "mine" && me?.owned.length ? ` · ${me.owned.length}` : ""}
          </button>
        ))}
      </div>

      {tab === "mine" && (
        <section className="space-y-2">
          {!me?.owned.length && <p className="text-sm text-muted-foreground">{me?.username ? t.mineEmpty : t.link.title}.</p>}
          <div className="grid gap-2 sm:grid-cols-2">
            {(me?.owned ?? []).map((o) => {
              const targets = placeTargets(o);
              return (
                <div key={o.edition} className="flex gap-3 rounded-xl border border-border p-2.5">
                  <button onClick={() => o.video && setVideo(o.video)} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-black/30">
                    {o.cover && <img src={o.cover} alt="" className="h-full w-full object-cover" loading="lazy" />}
                    {o.video && <Play className="absolute bottom-1 right-1 h-5 w-5 rounded-full bg-black/60 p-1 text-white" />}
                  </button>
                  <div className="min-w-0 flex-1 space-y-1 text-sm">
                    <div className="font-semibold leading-snug">{short(o.name)}</div>
                    <div className="text-xs text-muted-foreground">{t.kindEmoji[o.kind]} {t.kinds[o.kind]} · {t.copyOf(o.index, o.copies)}{o.rate > 0 ? ` · ${t.perDay(o.rate)}` : ""}</div>
                    <div className="text-xs">
                      {o.plotId !== null ? `📍 ${t.onPlot(plotName[o.plotId] ?? `#${o.plotId}`)}` : o.kind === "vehicle" || o.kind === "boat" ? `🏠 ${t.atHome}` : o.kind === "keepsake" ? `🎁 ${t.whatItDoes.keepsake}` : `📦 ${t.inStore}`}
                    </div>
                    {session && o.plotId !== null && (
                      <button disabled={!!busy} onClick={() => void act("rm" + o.edition, () => removeNft(session, o.edition), t.toast.removed)} className="text-xs underline">
                        {busy === "rm" + o.edition ? <Loader2 className="inline h-3.5 w-3.5 animate-spin" /> : t.remove}
                      </button>
                    )}
                    {session && o.plotId === null && (BUILDING_KINDS.includes(o.kind) || o.kind === "decor") && (
                      targets.length ? (
                        <Choice
                          disabled={!!busy}
                          value=""
                          onChange={(e) => { const id = Number(e.target.value); if (id) void act("pl" + o.edition, () => placeNft(session, o.edition, id), t.toast.placed); }}
                          className="h-8 w-full rounded-md border border-amber-400/60 bg-background px-2 text-xs"
                        >
                          <option value="">{t.placeOn}</option>
                          {targets.map((p) => <option key={p.id} value={p.id} data-note={p.district}>{p.address}</option>)}
                        </Choice>
                      ) : (
                        <p className="text-xs text-muted-foreground">{t.noPlots}</p>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tab === "catalog" && (
        <section className="space-y-3">
          {col && <p className="text-xs text-muted-foreground">{t.catalogNote(col.items, col.copies)}</p>}
          <div className="flex flex-wrap gap-1.5">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} className="h-8 min-w-[160px] flex-1 rounded-md border border-border bg-background px-3 text-sm" />
            {(["all", ...NFT_KINDS] as const).map((k) => (
              <button key={k} onClick={() => setKind(k)} className={`rounded-full px-2.5 py-1 text-xs ${kind === k ? "bg-amber-400 text-amber-950" : "border border-border text-muted-foreground"}`}>
                {k === "all" ? t.all : `${t.kindEmoji[k]} ${t.kindsMany[k]}`}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {catalog.slice(0, 120).map((a) => (
              <div key={a.id} className="overflow-hidden rounded-xl border border-border">
                <button onClick={() => a.video && setVideo(a.video)} className="relative block aspect-square w-full bg-black/30">
                  {a.cover && <img src={a.cover} alt="" className="h-full w-full object-cover" loading="lazy" />}
                  {a.video && <Play className="absolute bottom-1.5 right-1.5 h-6 w-6 rounded-full bg-black/60 p-1 text-white" />}
                </button>
                <div className="space-y-0.5 p-2 text-xs">
                  <div className="line-clamp-2 font-semibold leading-tight">{short(a.name)}</div>
                  <div className="text-muted-foreground">{t.kindEmoji[a.kind]} {t.kinds[a.kind]}{a.rate > 0 ? ` · ${t.perDay(a.rate)}` : ""}</div>
                  <div className="text-muted-foreground">{t.copies(a.copies)}{a.inWorld ? ` · ${t.inWorld(a.inWorld)}` : ""}</div>
                  <a href={cdcUrl(a.id)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline"><ExternalLink className="h-3 w-3" />{t.onCdc}</a>
                  {data?.admin && session && (
                    <Choice
                      value={a.kind}
                      onChange={(e) => void act("k" + a.id, () => setNftKind(session, a.id, e.target.value as NftKind), t.toast.kind)}
                      title={t.founder}
                      className="mt-1 h-7 w-full rounded border border-border bg-background text-[11px]"
                    >
                      {NFT_KINDS.map((k) => <option key={k} value={k}>{t.kinds[k]}{k === a.guess ? " ·" : ""}</option>)}
                    </Choice>
                  )}
                </div>
              </div>
            ))}
          </div>
          {catalog.length > 120 && <p className="text-xs text-muted-foreground">+{catalog.length - 120} · {t.search}</p>}
        </section>
      )}

      {video && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setVideo(null)}>
          <video src={video} autoPlay loop muted playsInline controls className="max-h-[85vh] max-w-full rounded-xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </Shell>
  );
}
