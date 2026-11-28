/*
 * "Your NFTs": one card per Heritage collection the linked wallets actually hold, in the colours of
 * what it becomes in the world. Collections the wallets do not hold are not shown.
 */
import { useEffect, useMemo, useState } from "react";
import { Building2, Car, Gem, Globe2, Home, Loader2, Map as MapIcon, RefreshCw, Sparkles } from "lucide-react";
import type { Collection, HeritageMe, Kind } from "./api";
import { lastHoldings, scanHoldings, type Holdings } from "./holdings";

const LOOK: Record<Kind, { box: string; icon: typeof Gem; title: string; becomes: string }> = {
  land: { box: "from-emerald-500/25 via-emerald-500/5 border-emerald-400/50", icon: MapIcon, title: "text-emerald-200", becomes: "Comes home as land in the world" },
  house: { box: "from-amber-500/25 via-amber-500/5 border-amber-400/50", icon: Home, title: "text-amber-200", becomes: "Becomes a home on your land" },
  car: { box: "from-rose-500/25 via-rose-500/5 border-rose-400/50", icon: Car, title: "text-rose-200", becomes: "Becomes a vehicle in the city" },
  asset: { box: "from-sky-500/25 via-sky-500/5 border-sky-400/50", icon: Gem, title: "text-sky-200", becomes: "Swaps for land or Tide" },
  tower: { box: "from-cyan-500/25 via-cyan-500/5 border-cyan-400/50", icon: Building2, title: "text-cyan-200", becomes: "The same apartment in the tower, 1:1" },
  planet: { box: "from-indigo-500/30 via-indigo-500/5 border-indigo-400/50", icon: Globe2, title: "text-indigo-200", becomes: "A mining claim in Orbit" },
};
const SECOND = "0xb4b898ee60185facc247aadb8d061661590f167f";

export default function MyCollections({ me, onPick, onHeld }: { me: HeritageMe; onPick: (c: Collection) => void; onHeld?: (h: Holdings) => void }) {
  const wallets = useMemo(() => me.wallets.filter((w) => w.family === "evm").map((w) => w.address.toLowerCase()), [me.wallets]);
  const cols = useMemo(() => me.collections.filter((c) => c.chain !== "bitcoin"), [me.collections]);
  const [held, setHeld] = useState<Holdings | null>(() => lastHoldings(wallets)?.held ?? null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (held) onHeld?.(held); }, [held]); // eslint-disable-line react-hooks/exhaustive-deps

  const scan = async () => {
    if (!wallets.length) return;
    setBusy(true);
    try {
      setHeld(await scanHoldings(wallets, cols));
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    const last = lastHoldings(wallets);
    if (!last || Date.now() - last.at > 10 * 60_000) void scan();
    else setHeld(last.held);
  }, [wallets.join(","), cols.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!wallets.length) return null;
  const mine = cols.filter((c) => (held?.[c.id] ?? 0) > 0);
  const unknown = held ? cols.filter((c) => held[c.id] == null).length : 0;
  const chainName = (id: string) => me.chains.find((c) => c.id === id)?.name ?? id;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">Everything from the old worlds that your linked wallets hold. Pick a card to swap from it.</p>
        <button className="flex shrink-0 items-center gap-1 text-xs text-cyan-300 underline disabled:opacity-50" disabled={busy} onClick={() => void scan()}>
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}Refresh
        </button>
      </div>
      {!held && busy && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Looking into your wallets on every chain…</p>}
      {held && mine.length === 0 && <p className="text-sm text-muted-foreground">No NFTs from the Heritage collections in your linked wallets.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {mine.map((c) => {
          const second = c.contract.toLowerCase() === SECOND;
          const L = second ? { ...LOOK.tower, box: "from-violet-500/30 via-violet-500/5 border-violet-400/50", title: "text-violet-200" } : LOOK[c.kind];
          const Icon = L.icon;
          return (
            <button key={c.id} type="button" onClick={() => onPick(c)}
              className={`group relative overflow-hidden rounded-xl border bg-gradient-to-br to-transparent p-3 text-left transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/40 ${L.box}`}>
              <Icon className="pointer-events-none absolute -right-3 -top-3 h-20 w-20 opacity-10" />
              <div className="flex items-start gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/30"><Icon className={`h-5 w-5 ${L.title}`} /></span>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm font-bold ${L.title}`}>{c.name}</p>
                  <p className="text-[11px] text-muted-foreground">{chainName(c.chain)} · {L.becomes}</p>
                </div>
                <span className="rounded-full bg-black/40 px-2 py-0.5 text-sm font-bold text-white">{held![c.id]}</span>
              </div>
              <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-white/80 group-hover:text-white"><Sparkles className="h-3.5 w-3.5" />Swap into the world</p>
            </button>
          );
        })}
      </div>
      {unknown > 0 && <p className="text-[11px] text-muted-foreground">{unknown} collection{unknown > 1 ? "s" : ""} could not be checked right now. Refresh in a minute.</p>}
    </div>
  );
}
