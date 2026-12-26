import { useEffect, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import { askFarm } from "@/game/farm/post";

interface Card {
  name: string | null; handle: string; joined: string | null; lastLogin: string | null; lastSeen: string | null; activeDays: number; district: string | null;
  trips: number; balance: number; plots: number; buildings: number; chat: number; ideas: number; purchases: number;
  kinds: { kind: string; n: number; got: number; spent: number }[];
  last: { at: string; kind: string; memo: string | null; tide: number }[];
}

interface Row { name: string | null; handle: string; joined: string | null }

const n = (v: number) => v.toLocaleString("en");
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "–");

/** Staff only: find a resident by name or @handle, and see when they joined and what they do in the game (server/account/playercard.sql). */
export default function PlayerSearch({ session }: { session: string }) {
  const [text, setText] = useState("");
  const [card, setCard] = useState<Card | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [found, setFound] = useState<Row[] | null>(null);
  // the server can be slow or silent: say so instead of an empty list
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(0);
  const query = text.trim();
  useEffect(() => {
    setFound(null);
    setFailed(false);
    if (!query) return;
    let live = true;
    const ask = () => askFarm<{ found: Row[] }>({ action: "playercard", session, text: query });
    const id = window.setTimeout(async () => {
      let r = await ask();
      if (!r && live) r = await ask();
      if (!live) return;
      if (r) setFound(r.found);
      else setFailed(true);
    }, 300);
    return () => {
      live = false;
      window.clearTimeout(id);
    };
  }, [query, session, round]);

  const open = async (p: Row) => {
    setBusy(p.handle);
    setNote("");
    const r = await askFarm<{ card: Card }>({ action: "playercard", session, handle: p.handle });
    setBusy(null);
    if (r) setCard(r.card);
    else setNote("The card did not load. Try again.");
  };

  return (
    <section className="mb-6">
      <label className="relative block max-w-md">
        <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
        <input value={text} onChange={(e) => { setText(e.target.value); setCard(null); setNote(""); }} placeholder="Find a resident: name or @handle" aria-label="Find a resident"
          className="h-10 w-full rounded-lg border border-border bg-background ps-9 pe-3 text-sm" />
      </label>
      {query && !card && !found && !failed && (
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Searching…</p>
      )}
      {query && !card && failed && (
        <p className="mt-2 text-sm text-amber-200">
          The server did not answer. <button type="button" onClick={() => setRound((v) => v + 1)} className="min-h-11 text-primary hover:underline">Try again</button>
        </p>
      )}
      {query && found && !card && (
        <ul className="mt-2 max-w-md divide-y divide-border rounded-xl border border-border">
          {found.length === 0 && <li className="p-3 text-sm text-muted-foreground">Nobody found for “{query}”. Names are written as the resident typed them, often in Latin letters.</li>}
          {found.map((p) => (
            <li key={p.handle}>
              <button type="button" disabled={busy !== null} onClick={() => void open(p)} className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-start text-sm hover:bg-muted/40">
                <span className="min-w-0 truncate"><span className="font-semibold">{p.name || "–"}</span><span className="text-muted-foreground"> @{p.handle}</span></span>
                {busy === p.handle ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <span className="shrink-0 text-xs text-muted-foreground">joined {when(p.joined).split(",")[0]}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {note && <p className="mt-2 text-sm text-amber-200">{note}</p>}
      {card && (
        <div className="mt-3 rounded-2xl border border-border bg-card/60 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">{card.name || "–"} <span className="text-sm font-normal text-muted-foreground">@{card.handle}</span></h2>
              <p className="text-sm text-muted-foreground">Joined {when(card.joined)} · last seen {when(card.lastSeen ?? card.lastLogin)}</p>
            </div>
            <button type="button" aria-label="Close" onClick={() => setCard(null)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            {([["Active days of 30", card.activeDays], ["Tide", card.balance], ["Plots", card.plots], ["Buildings", card.buildings], ["Purchases", card.purchases],
              ["Trips", card.trips], ["Chat messages", card.chat], ["Ideas", card.ideas]] as [string, number][]).map(([k, v]) => (
              <div key={k} className="rounded-lg bg-muted/40 px-3 py-2"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-semibold">{n(v)}</dd></div>
            ))}
          </dl>
          {card.district && <p className="mt-2 text-sm text-muted-foreground">Now in {card.district}</p>}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="mb-1 text-sm font-semibold">What they did in 30 days</h3>
              {card.kinds.length === 0 && <p className="text-sm text-muted-foreground">Nothing with Tide.</p>}
              <ul className="space-y-1 text-sm">
                {card.kinds.map((k) => (
                  <li key={k.kind} className="flex justify-between gap-2"><span>{k.kind.replace(/_/g, " ")} × {k.n}</span>
                    <span className="shrink-0"><span className="text-emerald-300">{k.got ? `+${n(k.got)}` : ""}</span> <span className="text-rose-300">{k.spent ? `-${n(k.spent)}` : ""}</span></span></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-1 text-sm font-semibold">Last moves</h3>
              <ul className="max-h-80 space-y-1 overflow-y-auto text-sm">
                {card.last.map((m, i) => (
                  <li key={i} className="flex justify-between gap-2"><span className="min-w-0"><span className="block truncate">{m.memo || m.kind.replace(/_/g, " ")}</span><span className="text-xs text-muted-foreground">{when(m.at)}</span></span>
                    <span className={`shrink-0 ${m.tide < 0 ? "text-rose-300" : "text-emerald-300"}`}>{m.tide > 0 ? "+" : ""}{n(m.tide)}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
