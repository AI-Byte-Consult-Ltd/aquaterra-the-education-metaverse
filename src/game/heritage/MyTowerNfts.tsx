/*
 * "Your tower NFTs": finds every Radiant Residences apartment NFT the linked wallets hold, shows where
 * each one is in its tower, and swaps a whole selection in one go: open the swaps, send the NFTs to the
 * vault from the wallet (one approval per NFT in the wallet app), then check the transfers.
 */
import { useEffect, useMemo, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { confirmSwap, fetchTower, startSwap, type ApartmentRow, type HeritageError, type HeritageMe, type Swap, type TowerId } from "./api";
import { floorLabel, PlanThumb, TOWER_META_BY_ID } from "./ApartmentPreview";
import TowerSilhouette from "./TowerSilhouette";
import { lastScan, scanTowers, TOWER_CONTRACTS, type HeldApartment, type ScanResult } from "./towerScan";
import { sendManyToVault } from "./wallet";

const NAMES: Record<TowerId, string> = { "first-light": "First Light Tower", "second-light": "Second Light Tower" };
/** Each tower gets its own colour and facts, so the two never look alike. */
const LOOK: Record<TowerId, { box: string; title: string; pick: string; badge: string; facts: string }> = {
  "first-light": { box: "border-cyan-400/50 bg-cyan-500/5", title: "text-cyan-200", pick: "border-cyan-300 bg-cyan-400/10", badge: "bg-cyan-400/20 text-cyan-100", facts: "Tower 1 · 108 floors · 1,200 apartments · home of NICS AI" },
  "second-light": { box: "border-violet-400/50 bg-violet-500/5", title: "text-violet-200", pick: "border-violet-300 bg-violet-400/10", badge: "bg-violet-400/20 text-violet-100", facts: "Tower 2 · 791 floors · 2,002 apartments · the tall spire by the lake" },
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function MyTowerNfts({ me, session, reload, errorText, only }: { me: HeritageMe; session: string; reload: () => Promise<void>; errorText: (e: HeritageError) => string; /** the tower chosen above: show only its NFTs */ only?: TowerId }) {
  const wallets = useMemo(() => me.wallets.filter((w) => w.family === "evm").map((w) => w.address.toLowerCase()), [me.wallets]);
  const [scan, setScan] = useState<ScanResult | null>(() => lastScan(wallets));
  const [progress, setProgress] = useState<number | null>(null);
  const [rows, setRows] = useState<Partial<Record<TowerId, Map<number, ApartmentRow>>>>({});
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [step, setStep] = useState<string | null>(null);

  useEffect(() => setPicked(new Set()), [only]);
  useEffect(() => {
    for (const id of Object.keys(TOWER_CONTRACTS) as TowerId[])
      void fetchTower(id, session).then((r) => r.ok && setRows((x) => ({ ...x, [id]: new Map(r.data.apartments.map((a) => [a[0], a])) })));
  }, [session, me.swaps.length]);

  const colOf = (tower: TowerId) => me.collections.find((c) => c.contract.toLowerCase() === TOWER_CONTRACTS[tower].contract);
  const openSwap = (h: HeldApartment) => {
    const c = colOf(h.tower);
    return me.swaps.find((s) => s.status === "open" && s.collectionId === c?.id && s.tokenId === String(h.tokenId));
  };
  const state = (h: HeldApartment): "ready" | "open" | "swapped" => {
    const r = rows[h.tower]?.get(h.tokenId);
    if (r && r[7]) return "swapped";
    return openSwap(h) ? "open" : "ready";
  };
  const key = (h: HeldApartment) => `${h.tower}:${h.tokenId}`;
  const found = (scan?.items ?? []).filter((h) => !only || h.tower === only);
  const items = found.filter((h) => state(h) !== "swapped");
  const owned = me.apartments.filter((a) => !only || a.tower === only).sort((a, b) => a.tower.localeCompare(b.tower) || a.floor - b.floor);
  const ready = items.filter((h) => state(h) === "ready");
  const sel = items.filter((h) => picked.has(key(h)) && state(h) === "ready");
  const canPay = Math.floor(me.feeFree / Math.max(1, me.fee));

  const find = async () => {
    if (!wallets.length) return;
    setProgress(0);
    try {
      const r = await scanTowers(wallets, setProgress);
      setScan(r);
      setPicked(new Set());
      const n = r.items.filter((h) => !only || h.tower === only).length;
      toast.success(n ? `Found ${n} ${only ? NAMES[only] : "apartment"} NFTs in your wallets` : `No ${only ? NAMES[only] : "tower"} NFTs in your linked wallets`);
      if (r.unchecked) toast.warning(`${r.unchecked} numbers could not be checked: the Cronos network was busy. Search again to finish.`);
    } catch (e) {
      console.warn("tower scan", e);
      toast.error("The Cronos network did not answer. Try again in a minute.");
    } finally {
      setProgress(null);
    }
  };

  /** Opens, sends and checks every swap of the list, one after another. */
  const swapAll = async (list: HeldApartment[]) => {
    if (!me.vault) return;
    const opened: { h: HeldApartment; swap: Swap }[] = [];
    for (const [i, h] of list.entries()) {
      setStep(`Opening swap ${i + 1} of ${list.length}…`);
      const c = colOf(h.tower);
      if (!c) continue;
      const r = await startSwap(session, c.id, String(h.tokenId), "tide");
      if (r.ok && r.data.swap.status === "open") opened.push({ h, swap: r.data.swap });
      else if (!r.ok) {
        toast.error(`#${h.tokenId}: ${errorText(r.error)}`);
        if (r.error === "insufficient" || r.error === "too_many") break;
      }
    }
    let sent = 0;
    // One wallet at a time: all its NFTs in one go (one confirmation where the wallet can batch).
    const owners = [...new Set(opened.map((o) => o.h.owner))];
    for (const owner of owners) {
      const mine = opened.filter((o) => o.h.owner === owner);
      setStep(`Confirm ${mine.length} transfer${mine.length > 1 ? "s" : ""} in your wallet…`);
      const r = await sendManyToVault(owner, me.vault, mine.map((o) => ({ contract: TOWER_CONTRACTS[o.h.tower].contract, tokenId: o.h.tokenId })),
        (done, batched) => setStep(batched ? `Sent ${done} in one batch…` : `Sent ${done} of ${mine.length}… confirm the next in your wallet`));
      sent += r.sent;
      if (r.ok && r.batched) toast.success(`Your wallet sent ${r.sent} NFTs in one batch.`);
      if ("error" in r && r.error === "wrong_account") toast.error(`Switch your wallet to ${owner.slice(0, 6)}…${owner.slice(-4)} and press Swap again.`);
      else if (!r.ok) break;
    }
    let got = 0;
    if (sent > 0) {
      setStep("Waiting for the Cronos network…");
      // Transactions land one block after another: check, then check the rest again a little later.
      let left = opened;
      for (const wait of [20000, 30000, 45000]) {
        if (!left.length) break;
        setStep(`Waiting for the Cronos network… (${left.length} to check)`);
        await sleep(wait);
        const still: typeof opened = [];
        for (const [i, o] of left.entries()) {
          setStep(`Checking transfer ${i + 1} of ${left.length}…`);
          const r = await confirmSwap(session, o.swap.id);
          if (r.ok && r.data.swap.status === "done") got++;
          else still.push(o);
        }
        left = still;
      }
    }
    setStep(null);
    setPicked(new Set());
    toast.success(`${got} of ${list.length} apartments are yours in the game.${got < opened.length ? " The rest stay open below: press Check transfer later." : ""}`);
    await reload();
  };

  if (!wallets.length) return null;
  const byTower = (Object.keys(TOWER_CONTRACTS) as TowerId[]).map((id) => ({ id, list: items.filter((h) => h.tower === id).sort((a, b) => (rows[id]?.get(a.tokenId)?.[1] ?? 0) - (rows[id]?.get(b.tokenId)?.[1] ?? 0)) }));

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Finds every {only ? NAMES[only] : "First Light and Second Light"} apartment NFT in your linked wallets on Cronos and swaps them together. Each swap costs {me.fee} TIDE; your wallet asks once per NFT.
      </p>
      <button className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-cyan-300 text-sm font-semibold text-cyan-200 hover:bg-cyan-400/10 disabled:opacity-50" disabled={progress != null || !!step} onClick={() => void find()}>
        {progress != null ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
        {progress != null ? `Looking through the towers… ${Math.round(progress * 100)}%` : scan ? "Search my wallets again" : "Find my apartments"}
      </button>
      {(Object.keys(TOWER_CONTRACTS) as TowerId[]).filter((id) => !only || id === only).map((id) => {
        const g = byTower.find((x) => x.id === id)!;
        const mine = owned.filter((a) => a.tower === id);
        const L = LOOK[id];
        if (scan && !g.list.length && !mine.length) return null;
        return (
          <section key={id} className={`space-y-1.5 rounded-lg border p-2.5 ${L.box}`}>
            <div className="flex items-center gap-3">
              <TowerSilhouette tower={id} className="h-16 w-10 shrink-0 drop-shadow-[0_0_8px_rgba(255,255,255,0.25)]" />
              <div className="min-w-0 flex-1">
                <p className={`text-base font-bold tracking-wide ${L.title}`}>{NAMES[id]}</p>
                <p className="text-[11px] text-muted-foreground">{L.facts}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${L.badge}`}>{g.list.length} in your wallet</span>
                  <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">{mine.length} yours in the world</span>
                </div>
              </div>
            </div>
            {scan && g.list.length === 0 && <p className="text-xs text-muted-foreground">No NFTs of this tower in your linked wallets.</p>}
            {g.list.length > 0 && <p className="text-xs text-muted-foreground">Floors: {[...new Set(g.list.map((h) => rows[id]?.get(h.tokenId)?.[1]).filter((f): f is number => f != null))].sort((a, b) => a - b).map(floorLabel).join(", ")}</p>}
            {g.list.length > 0 && (
              <ul className="grid max-h-96 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                {g.list.map((h) => {
                  const r = rows[id]?.get(h.tokenId);
                  const st = state(h);
                  const on = picked.has(key(h)) && st === "ready";
                  return (
                    <li key={key(h)}>
                      <label className={`relative block cursor-pointer overflow-hidden rounded-lg border transition ${on ? L.pick + " ring-1 ring-white/30" : "border-border hover:border-white/30"}`}>
                        <PlanThumb folder={TOWER_META_BY_ID[id]} tokenId={String(h.tokenId)} className="aspect-square w-full" />
                        <input type="checkbox" className="absolute left-1.5 top-1.5 h-4 w-4" disabled={st !== "ready" || !!step} checked={on}
                          onChange={(e) => setPicked((p) => { const n = new Set(p); if (e.target.checked) n.add(key(h)); else n.delete(key(h)); return n; })} />
                        {st === "open" && <span className="absolute right-1.5 top-1.5 rounded bg-amber-400/90 px-1 text-[10px] font-semibold text-black">swap open</span>}
                        <div className="space-y-0.5 bg-background/80 px-1.5 py-1 text-[11px] leading-tight">
                          <div className="font-semibold">{r ? `Floor ${floorLabel(r[1])} · Unit ${r[2]}` : `#${h.tokenId}`}</div>
                          {r && <div className="truncate text-muted-foreground">{r[3]}{r[4] ? ` · ${r[4]} view` : ""}</div>}
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
            {mine.length > 0 && (
              <details className="rounded-md border border-border bg-background/40 px-2 py-1.5 text-xs">
                <summary className="cursor-pointer font-semibold text-emerald-300">Owned · Exchanged ({mine.length})</summary>
                <ul className="mt-2 grid max-h-80 grid-cols-3 gap-1.5 overflow-y-auto sm:grid-cols-4">
                  {mine.map((a) => (
                    <li key={a.tokenId} className="overflow-hidden rounded-md border border-emerald-400/30">
                      <PlanThumb folder={TOWER_META_BY_ID[id]} tokenId={String(a.tokenId)} className="aspect-square w-full" />
                      <div className="bg-background/80 px-1 py-0.5 text-[10px] leading-tight">
                        <div className="font-semibold">Floor {floorLabel(a.floor)} · {a.number}</div>
                        <div className="truncate text-muted-foreground">{a.type}{a.view ? ` · ${a.view}` : ""}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        );
      })}
      {ready.length > 0 && (
        <div className="space-y-2">
          <div className="flex gap-2 text-xs">
            <button className="underline" disabled={!!step} onClick={() => setPicked(new Set(ready.slice(0, Math.max(0, canPay)).map(key)))}>Select all ready{ready.length > canPay ? ` you can pay for (${canPay})` : ""}</button>
            <button className="underline" disabled={!!step} onClick={() => setPicked(new Set())}>Clear</button>
          </div>
          <button className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-cyan-500 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            disabled={!sel.length || !!step || !me.vault || sel.length * me.fee > me.feeFree} onClick={() => void swapAll(sel)}>
            {step ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {step ?? `Swap ${sel.length} selected · ${(sel.length * me.fee).toLocaleString("en")} TIDE`}
          </button>
          {sel.length * me.fee > me.feeFree && <p className="text-xs text-destructive">Not enough Tide for {sel.length} swaps: you can pay for {canPay}.</p>}
        </div>
      )}
      {scan && <p className="text-[11px] text-muted-foreground">Last search: {new Date(scan.at).toLocaleString()}</p>}
    </div>
  );
}
