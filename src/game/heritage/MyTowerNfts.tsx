/*
 * "Your tower NFTs": finds every Radiant Residences apartment NFT the linked wallets hold, shows where
 * each one is in its tower, and swaps a whole selection in one go: open the swaps, send the NFTs to the
 * vault from the wallet (one approval per NFT in the wallet app), then check the transfers.
 */
import { useEffect, useMemo, useState } from "react";
import { Building2, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { confirmSwap, fetchTower, startSwap, type ApartmentRow, type HeritageError, type HeritageMe, type Swap, type TowerId } from "./api";
import { floorLabel } from "./ApartmentPreview";
import { lastScan, scanTowers, TOWER_CONTRACTS, type HeldApartment, type ScanResult } from "./towerScan";
import { sendNftToVault } from "./wallet";

const NAMES: Record<TowerId, string> = { "first-light": "First Light Tower", "second-light": "Second Light Tower" };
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
    for (const [i, o] of opened.entries()) {
      setStep(`Approve transfer ${i + 1} of ${opened.length} in your wallet…`);
      const r = await sendNftToVault(o.h.owner, TOWER_CONTRACTS[o.h.tower].contract, me.vault, o.h.tokenId);
      if (r.ok) sent++;
      else if (r.error === "wrong_account") toast.error(`Switch your wallet to ${o.h.owner.slice(0, 6)}…${o.h.owner.slice(-4)} for #${o.h.tokenId}`);
      else break;
    }
    let got = 0;
    if (sent > 0) {
      setStep("Waiting for the Cronos network…");
      await sleep(20000);
      for (const [i, o] of opened.entries()) {
        setStep(`Checking transfer ${i + 1} of ${opened.length}…`);
        const r = await confirmSwap(session, o.swap.id);
        if (r.ok && r.data.swap.status === "done") got++;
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
      {scan && items.length === 0 && owned.length === 0 && <p className="text-sm text-muted-foreground">No {only ? NAMES[only] : "tower"} NFTs in your linked wallets.</p>}
      {byTower.filter((g) => g.list.length).map((g) => (
        <div key={g.id} className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-sm font-semibold"><Building2 className="h-4 w-4 text-primary" />{NAMES[g.id]} · {g.list.length}</p>
          <p className="text-xs text-muted-foreground">Floors: {[...new Set(g.list.map((h) => rows[g.id]?.get(h.tokenId)?.[1]).filter((f): f is number => f != null))].sort((a, b) => a - b).map(floorLabel).join(", ")}</p>
          <ul className="max-h-64 space-y-1 overflow-y-auto text-xs">
            {g.list.map((h) => {
              const r = rows[g.id]?.get(h.tokenId);
              const st = state(h);
              return (
                <li key={key(h)}>
                  <label className={`flex items-center gap-2 rounded-md border px-2 py-1.5 ${picked.has(key(h)) ? "border-cyan-300 bg-cyan-400/10" : "border-border"}`}>
                    <input type="checkbox" disabled={st !== "ready" || !!step} checked={picked.has(key(h)) && st === "ready"}
                      onChange={(e) => setPicked((p) => { const n = new Set(p); if (e.target.checked) n.add(key(h)); else n.delete(key(h)); return n; })} />
                    <span className="flex-1">
                      <span className="font-semibold">#{h.tokenId}</span>
                      {r && <> · Floor {floorLabel(r[1])} · Unit {r[2]} · {r[3]}{r[4] ? ` · ${r[4]} view` : ""}</>}
                    </span>
                    <span className={st === "swapped" ? "text-emerald-300" : st === "open" ? "text-amber-300" : "text-muted-foreground"}>
                      {st === "swapped" ? "in game" : st === "open" ? "swap open" : "ready"}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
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
      {owned.length > 0 && (
        <details className="rounded-md border border-border px-2 py-1.5 text-xs">
          <summary className="cursor-pointer font-semibold text-emerald-300">Owned · Exchanged ({owned.length})</summary>
          <ul className="mt-1.5 max-h-64 space-y-1 overflow-y-auto">
            {owned.map((a) => (
              <li key={`${a.tower}:${a.tokenId}`} className="flex gap-2 rounded-md border border-border px-2 py-1">
                <span className="flex-1"><span className="font-semibold">#{a.tokenId}</span>{only ? "" : ` · ${a.towerName}`} · Floor {floorLabel(a.floor)} · Unit {a.number} · {a.type}{a.view ? ` · ${a.view} view` : ""}</span>
                <span className="text-emerald-300">in game</span>
              </li>
            ))}
          </ul>
        </details>
      )}
      {scan && <p className="text-[11px] text-muted-foreground">Last search: {new Date(scan.at).toLocaleString()}</p>}
    </div>
  );
}
