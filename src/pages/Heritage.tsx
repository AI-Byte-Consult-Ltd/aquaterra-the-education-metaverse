import MyTowerNfts from "@/game/heritage/MyTowerNfts";
import { PlanetPreview } from "@/game/orbit/PlanetCard";
import MyCollections from "@/game/heritage/MyCollections";
import type { Holdings } from "@/game/heritage/holdings";
import { sendNftToVault } from "@/game/heritage/wallet";
import ApartmentPreview, { towerMetaFolder } from "@/game/heritage/ApartmentPreview";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Anchor, Building2, Check, Copy, Loader2, Repeat, Sparkles, Wallet as WalletIcon } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { Shell } from "@/game/state/ui";
import { Panel, btnMain, btnSoft, input } from "@/game/bank/ui";
import {
  ipfsImage,
  nextGateway,
  cancelSwap, confirmSwap, fetchHeritageMe, linkChallenge, linkWallet, startSwap, unlinkWallet,
  type HeritageError, type HeritageMe, type Swap,
} from "@/game/heritage/api";
import { connectWallet, hasWalletApp, metamaskLink, signText } from "@/game/heritage/wallet";
import { heritageStrings, shortAddr } from "@/game/heritage/strings";
import { RAINBOW_CONTRACT, TOTAL as RAINBOW_TOTAL, landName } from "@/game/rainbowland/grid";
import { PRISM_CONTRACT, PRISM_TOTAL, parcelName } from "@/game/rainbowland/prism";
import { Choice } from "@/components/Choice";

const statusColour: Record<Swap["status"], string> = {
  open: "text-amber-300", done: "text-emerald-300", rejected: "text-red-300", cancelled: "text-muted-foreground",
};

// Swaps whose NFT this browser sent to the vault: they finish by themselves while the page is open.
const SENT_KEY = "aquaterra-heritage-sent";
const sentIds = (): number[] => {
  try {
    const v = JSON.parse(localStorage.getItem(SENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "number") : [];
  } catch {
    return [];
  }
};
const markSent = (id: number) => {
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify([...new Set([...sentIds(), id])].slice(-50)));
  } catch {
    /* private mode: the page still waits while it is open */
  }
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** /heritage: link wallets, swap old AquaTerra NFTs for a Heritage plot or Tide. */
const Heritage = () => {
  const { language } = useLanguage();
  const t = heritageStrings(language);
  const { session, signOut } = useAccount();
  const { refresh } = useEconomy();
  const [me, setMe] = useState<HeritageMe | null>(null);
  const [error, setError] = useState<HeritageError | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [search] = useSearchParams();
  const [colId, setColId] = useState<number | null>(null);
  const [held, setHeld] = useState<Holdings | null>(null);
  // /heritage?token=5601 comes from a Rainbowland cell
  const [token, setToken] = useState(() => (search.get("token") ?? "").replace(/\D/g, "").slice(0, 78));
  const [choice, setChoice] = useState<"plot" | "tide">("plot");
  const [copied, setCopied] = useState(false);
  const [waiting, setWaiting] = useState<number[]>([]);
  const waitingRef = useRef<Set<number>>(new Set());

  const load = useCallback(async () => {
    if (!session) return;
    const r = await fetchHeritageMe(session);
    if (r.ok) {
      setMe(r.data);
      setError(null);
    } else if (r.error === "session") signOut();
    else setError(r.error);
  }, [session, signOut]);
  useEffect(() => {
    void load();
  }, [load]);

  const fail = (e: HeritageError) => (e === "session" ? signOut() : toast.error(t.errors[e]));

  const link = async () => {
    if (!session) return;
    setBusy("link");
    try {
      const a = await connectWallet();
      if (!a.ok) return fail(a.error);
      const c = await linkChallenge(session, a.value);
      if (!c.ok) return fail(c.error);
      const s = await signText(a.value, c.data.message);
      if (!s.ok) return fail(s.error);
      const r = await linkWallet(session, c.data.message, s.value);
      if (!r.ok) return fail(r.error);
      toast.success(t.linked);
      await load();
    } finally {
      setBusy(null);
    }
  };

  const run = async (key: string, call: () => Promise<{ ok: boolean; error?: HeritageError; data?: { swap: Swap } }>, done?: (s: Swap) => void) => {
    setBusy(key);
    const r = await call();
    setBusy(null);
    if (!r.ok) {
      fail(r.error ?? "network");
      void load();
      return;
    }
    if (r.data?.swap && done) done(r.data.swap);
    await load();
    void refresh();
  };

  /** One silent check of a swap: done, keep waiting, or stop (cancelled, rejected, another error). */
  const checkOnce = useCallback(async (id: number): Promise<"done" | "wait" | "stop"> => {
    if (!session) return "stop";
    const r = await confirmSwap(session, id);
    if (r.ok) return r.data.swap.status === "done" ? "done" : r.data.swap.status === "open" ? "wait" : "stop";
    return r.error === "not_received" || r.error === "chain" || r.error === "network" ? "wait" : "stop";
  }, [session]);

  /** After the wallet sent the NFT: ask the chain every few seconds until the vault holds it. */
  const waitForVault = useCallback(async (id: number) => {
    if (waitingRef.current.has(id)) return;
    waitingRef.current.add(id);
    setWaiting([...waitingRef.current]);
    try {
      for (let i = 0; i < 36; i++) {
        await sleep(i === 0 ? 4000 : 5000);
        const r = await checkOnce(id);
        if (r === "done") {
          toast.success(t.received);
          await load();
          void refresh();
          return;
        }
        if (r === "stop") {
          await load();
          return;
        }
      }
      toast(t.stillWaiting);
    } finally {
      waitingRef.current.delete(id);
      setWaiting([...waitingRef.current]);
    }
  }, [checkOnce, load, refresh, t]);

  /** The wallet sends the NFT to the vault, then the swap finishes by itself. */
  const sendAndFinish = async (s: Swap, vault: string) => {
    setBusy(`w${s.id}`);
    toast(t.approveInWallet);
    const r = await sendNftToVault(s.owner, s.contract, vault, s.tokenId);
    setBusy(null);
    if (!r.ok) {
      if (r.error === "wrong_account") toast.error(`Switch your wallet to ${shortAddr(s.owner ?? "")}`);
      else toast.error(t.sendRejected);
      return;
    }
    markSent(s.id);
    toast.success(t.waiting);
    await waitForVault(s.id);
  };

  // Open swaps this browser already sent (page reloaded, or the chain was slow): keep checking quietly.
  useEffect(() => {
    if (!me || !session) return;
    const sent = new Set(sentIds());
    const pending = me.swaps.filter((s) => s.status === "open" && sent.has(s.id) && !waitingRef.current.has(s.id)).slice(0, 5);
    if (pending.length === 0) return;
    let stop = false;
    const tick = async () => {
      let got = 0;
      for (const s of pending) {
        if (stop || waitingRef.current.has(s.id)) continue;
        if ((await checkOnce(s.id)) === "done") got++;
      }
      if (got > 0 && !stop) {
        toast.success(t.received);
        await load();
        void refresh();
      }
    };
    void tick();
    const timer = setInterval(() => void tick(), 30000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [me, session, checkOnce, load, refresh, t]);

  const cols = me?.collections ?? [];
  const rainbowCol = cols.find((c) => c.contract === RAINBOW_CONTRACT);
  const prismCol = cols.find((c) => c.contract === PRISM_CONTRACT);
  const linkedCol = search.get("token") ? (search.get("land") === "prism" ? prismCol : rainbowCol) : undefined;
  const col = cols.find((c) => c.id === colId) ?? linkedCol ?? cols[0] ?? null;
  const rainbow = col?.contract === RAINBOW_CONTRACT;
  const prism = col?.contract === PRISM_CONTRACT;
  const prismToken = prism && token !== "" && Number(token) >= 1 && Number(token) <= PRISM_TOTAL ? Number(token) : null;
  const rainbowToken = rainbow && token !== "" && Number(token) < RAINBOW_TOTAL ? Number(token) : null;
  const isTower = col?.kind === "tower";
  const isPlanet = col?.kind === "planet";
  const listed = col?.listed ? col.items ?? [] : null;
  const item = listed?.find((i) => i.tokenId === token.replace(/^0+(?=\d)/, "")) ?? null;
  const plotOk = !listed && !isTower && !isPlanet && !!col?.allowPlot && (me?.reserve ?? 0) > 0;
  const special = !!listed || isTower || isPlanet;
  const sellTide = (item?.tide || 0) > 0 ? item!.tide : col?.sellTide ?? col?.swapTide ?? 0;
  const pick = special || plotOk ? choice : "tide";
  const evmChains = new Set((me?.chains ?? []).filter((c) => c.family === "evm" && c.enabled).map((c) => c.id));
  const chainName = (id: string) => me?.chains.find((c) => c.id === id)?.name ?? id;

  return (
    <Shell title={t.title} icon={Anchor} accent="text-cyan-300">
      <p className="mb-5 max-w-2xl text-sm text-muted-foreground">{t.intro}</p>
      {!me && !error && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {error && <p className="text-sm text-destructive">{t.errors[error]}</p>}
      {me && (
        <div className="grid gap-5 md:grid-cols-2">
          <Panel title={t.wallets} icon={WalletIcon}>
            {me.wallets.length === 0 && <p className="text-sm text-muted-foreground">{t.noWallets}</p>}
            {me.wallets.map((w) => (
              <div key={w.address} className="flex items-center justify-between gap-2 text-sm">
                <span className="font-mono">{shortAddr(w.address)}</span>
                <button className={btnSoft} disabled={!!busy} onClick={() => run(`u${w.address}`, () => unlinkWallet(session!, w.address) as never)}>{t.unlink}</button>
              </div>
            ))}
            {hasWalletApp() ? (
              <button className={btnMain} disabled={!!busy} onClick={link}>
                {busy === "link" ? <Loader2 className="h-4 w-4 animate-spin" /> : <WalletIcon className="h-4 w-4" />}
                {busy === "link" ? t.linking : t.link}
              </button>
            ) : (
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>{t.noWalletApp}</p>
                <a className={btnSoft} href={metamaskLink()}>{t.openInMetamask}</a>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1 text-xs">
              {me.chains.map((c) => (
                <span key={c.id} className={`rounded-full border px-2 py-0.5 ${c.enabled ? "border-cyan-400/50 text-cyan-200" : "border-border text-muted-foreground"}`}>
                  {c.name}{c.enabled ? "" : ` · ${t.chainSoon}`}
                </span>
              ))}
            </div>
          </Panel>

          {me.wallets.some((w) => w.family === "evm") && (
            <Panel title="Your NFTs" icon={Sparkles} className="md:col-span-2">
              <MyCollections me={me} onHeld={setHeld} onPick={(c) => {
                setColId(c.id);
                setToken("");
                document.getElementById("new-swap")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }} />
            </Panel>
          )}
          <div id="new-swap" className="scroll-mt-20" />
          <Panel title={t.newSwap} icon={Repeat}>
            <dl className="grid grid-cols-2 gap-2 text-xs">
              {t.facts(me.fee, me.district, me.reserve, me.swapped).map((f) => (
                <div key={f.k} className="rounded-lg bg-muted/40 px-2 py-1.5">
                  <dt className="text-muted-foreground">{f.k}</dt>
                  <dd className="font-semibold">{f.v}</dd>
                </div>
              ))}
            </dl>
            {!me.open ? (
              <p className="text-sm text-muted-foreground">{t.closed}</p>
            ) : cols.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t.noCollections}</p>
            ) : (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!col) return;
                  void run("swap", () => startSwap(session!, col.id, token.trim(), pick === "tide" ? "sell" : "plot"), (s) => {
                    toast.success(s.status === "open" ? t.opened : t.status[s.status]);
                    setToken("");
                    // One button: the wallet sends the NFT right away and the swap finishes by itself.
                    if (s.status === "open" && s.chain === "cronos" && hasWalletApp() && me.vault) void sendAndFinish(s, me.vault);
                  });
                }}
              >
                <label className="block space-y-1 text-sm">
                  <span className="font-medium">{t.collection}</span>
                  <Choice className={input} value={col?.id ?? ""} onChange={(e) => setColId(Number(e.target.value))}>
                    {cols.map((c) => (
                      <option key={c.id} value={c.id} disabled={!evmChains.has(c.chain)}>
                        {c.name} · {t.kinds[c.kind]} · {chainName(c.chain)}{evmChains.has(c.chain) ? "" : ` (${t.chainSoon})`}
                      </option>
                    ))}
                  </Choice>
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="font-medium">{t.tokenId}</span>
                  <input className={input} inputMode="numeric" value={token} onChange={(e) => setToken(e.target.value.replace(/\D/g, "").slice(0, 78))} placeholder="1234" />
                  <span className="block text-xs text-muted-foreground">{t.tokenHint}</span>
                </label>
                {listed ? (
                  <div className="space-y-1.5 text-sm">
                    <p className="text-xs text-muted-foreground">{t.listedNote}</p>
                    <ul className="max-h-48 space-y-1 overflow-y-auto">
                      {listed.map((i) => (
                        <li key={i.tokenId}>
                          <button type="button" disabled={i.taken} onClick={() => setToken(i.tokenId)}
                            className={`w-full rounded-lg border px-2 py-1.5 text-left disabled:opacity-40 ${item?.tokenId === i.tokenId ? "border-cyan-300 bg-cyan-400/10" : "border-border"}`}>
                            <span className="font-medium">{i.title}</span>
                            <span className="block text-xs text-muted-foreground">{t.gives(i.gives, i.tide, i.tiles)}{i.place ? ` · ${i.place}` : ""}{i.taken ? ` · ${t.taken}` : ""}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    {token !== "" && !item && <p className="text-xs text-destructive">{t.notListed}</p>}
                  </div>
                ) : isPlanet ? (
                  <div className="space-y-2">
                    <p className="rounded-lg border border-indigo-300 bg-indigo-400/10 px-2 py-2 text-sm">{t.getPlanet} <Link to="/orbit" className="underline">Orbit</Link></p>
                    {token !== "" && <PlanetPreview tokenId={String(Number(token))} />}
                  </div>
                ) : isTower ? (
                  <div className="space-y-2">
                    <p className="rounded-lg border border-cyan-300 bg-cyan-400/10 px-2 py-2 text-sm">{t.getApartment(col!.name)}</p>
                    {token !== "" && towerMetaFolder(col!.contract) && <ApartmentPreview folder={towerMetaFolder(col!.contract)!} tokenId={String(Number(token))} />}
                  </div>
                ) : null}
                {special ? (
                  sellTide > 0 && (
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <button type="button" onClick={() => setChoice("plot")}
                        className={`rounded-lg border px-2 py-2 text-left ${pick === "plot" ? "border-cyan-300 bg-cyan-400/10" : "border-border"}`}>
                        {isTower ? t.keepApartment : isPlanet ? t.keepPlanet : t.keepItem}
                      </button>
                      <button type="button" onClick={() => setChoice("tide")}
                        className={`rounded-lg border px-2 py-2 text-left ${pick === "tide" ? "border-cyan-300 bg-cyan-400/10" : "border-border"}`}>
                        {t.getTide(sellTide)}
                      </button>
                    </div>
                  )
                ) : (
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <button type="button" disabled={!plotOk} onClick={() => setChoice("plot")}
                    className={`rounded-lg border px-2 py-2 text-left disabled:opacity-40 ${pick === "plot" ? "border-cyan-300 bg-cyan-400/10" : "border-border"}`}>
                    {rainbow ? (rainbowToken != null ? t.getRainbow(landName(rainbowToken)) : t.getRainbow("LAND (x, y)")) : prism ? t.getPrism(prismToken != null ? parcelName(prismToken) : "Parcel (x, y)") : t.getPlot(me.district)}
                  </button>
                  <button type="button" disabled={!col || sellTide <= 0} onClick={() => setChoice("tide")}
                    className={`rounded-lg border px-2 py-2 text-left disabled:opacity-40 ${pick === "tide" ? "border-cyan-300 bg-cyan-400/10" : "border-border"}`}>
                    {t.getTide(sellTide)}
                  </button>
                </div>
                )}
                <button className={`${btnMain} w-full`} disabled={!!busy || !token || me.wallets.length === 0 || (!!listed && !item)}>
                  {busy === "swap" && <Loader2 className="h-4 w-4 animate-spin" />}
                  {busy === "swap" ? t.checking : t.start(me.fee)}
                </button>
                <p className="text-xs text-muted-foreground">
                  {t.feeFree(me.feeFree)} {me.feeFree < me.fee && <Link to="/wallet" className="text-cyan-300 underline">{t.buyTide}</Link>}
                </p>
              </form>
            )}
            <p className="text-xs text-muted-foreground">{t.feeRule}</p>
          </Panel>

          {(me.companions?.length ?? 0) > 0 && (
            <Panel title={t.companions} icon={Sparkles} className="md:col-span-2">
              <p className="text-xs text-muted-foreground">{t.companionNote}</p>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {me.companions!.map((c) => (
                  <li key={c.token} className="overflow-hidden rounded-lg border border-border">
                    {ipfsImage(c.image) && <img src={ipfsImage(c.image)!} alt={c.name} loading="lazy" className="aspect-square w-full object-cover" onError={(e) => nextGateway(e.currentTarget, c.image)} />}
                    <div className="px-2 py-1.5 text-xs">
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-muted-foreground">{[c.pantheon, c.domain].filter(Boolean).join(" · ")}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          {me.wallets.some((w) => w.family === "evm") && me.collections.some((c) => c.kind === "tower") && (!held || me.apartments.length > 0 || me.collections.some((c) => c.kind === "tower" && (held[c.id] ?? 1) > 0)) && (
            <Panel title="Your tower apartments" icon={Building2} className="md:col-span-2">
              <MyTowerNfts me={me} session={session!} reload={load} errorText={(e) => t.errors[e] ?? e} />
            </Panel>
          )}
          {me.swaps.length > 0 && (
            <Panel title={t.mySwaps} icon={Anchor} className="md:col-span-2">
              {me.swaps.filter((s) => s.status === "open").length > 1 && (
                <button className={btnSoft} disabled={!!busy} onClick={async () => {
                  setBusy("call");
                  let got = 0;
                  const open = me.swaps.filter((s) => s.status === "open");
                  for (const s of open) {
                    const r = await confirmSwap(session!, s.id);
                    if (r.ok && r.data.swap.status === "done") got++;
                  }
                  setBusy(null);
                  toast.success(`${got} of ${open.length} transfers received`);
                  await load();
                  void refresh();
                }}>
                  {busy === "call" && <Loader2 className="h-4 w-4 animate-spin" />}Check all open transfers
                </button>
              )}
              <ul className="space-y-3">
                {me.swaps.map((s) => (
                  <li key={s.id} className="rounded-xl border border-border p-3 text-sm">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold">{s.collection} #{s.tokenId}</span>
                      <span className={statusColour[s.status]}>{t.status[s.status]}</span>
                    </div>
                    {s.status === "done" && <p className="mt-1 text-emerald-200">{s.choice === "planet" ? <Link to="/orbit" className="underline">{t.gotPlanet(s.tokenId)}</Link> : s.apartment ? t.gotApartment(s.apartment.towerName, s.apartment.number, s.apartment.floor) : s.plotAddress ? t.gotPlot(s.plotAddress) : t.gotTide(s.tide)}</p>}
                    {s.status === "open" && me.vault && (
                      <div className="mt-2 space-y-2">
                        <p className="text-xs text-muted-foreground">{t.sendTo}</p>
                        <div className="flex items-center gap-2">
                          <code className="min-w-0 flex-1 truncate rounded bg-muted px-2 py-1.5 text-xs">{me.vault}</code>
                          <button className={btnSoft} onClick={() => { void navigator.clipboard?.writeText(me.vault!); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                            {copied ? t.copied : t.copy}
                          </button>
                        </div>
                        {waiting.includes(s.id) ? (
                          <p className="flex items-center gap-2 text-xs text-amber-200"><Loader2 className="h-3.5 w-3.5 animate-spin" />{t.waiting}</p>
                        ) : (
                          <p className="text-xs text-muted-foreground">{t.sendHelp(chainName(s.chain))}</p>
                        )}
                        <div className="flex flex-wrap gap-2">
                          {hasWalletApp() && s.chain === "cronos" && (
                            <button className={btnSoft} disabled={!!busy || waiting.includes(s.id)} onClick={() => void sendAndFinish(s, me.vault!)}>
                              {busy === `w${s.id}` && <Loader2 className="h-4 w-4 animate-spin" />}Send from my wallet
                            </button>
                          )}
                          <button className={btnMain} disabled={!!busy} onClick={() => run(`c${s.id}`, () => confirmSwap(session!, s.id), (x) => x.status === "done" && toast.success(t.received))}>
                            {busy === `c${s.id}` && <Loader2 className="h-4 w-4 animate-spin" />}{t.confirm}
                          </button>
                          <button className={btnSoft} disabled={!!busy} onClick={() => run(`x${s.id}`, () => cancelSwap(session!, s.id), () => toast.success(t.cancelled))}>{t.cancel}</button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title={t.collections} icon={Anchor} className="md:col-span-2">
            <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              {t.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
            <p className="text-xs text-muted-foreground">{t.towerNote}</p>
          </Panel>
        </div>
      )}
    </Shell>
  );
};

export default Heritage;
