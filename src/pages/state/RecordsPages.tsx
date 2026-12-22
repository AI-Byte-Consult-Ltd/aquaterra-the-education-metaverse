import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, Gavel, Loader2, MapPin, ScrollText, Search } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { announce, disburse, fetchCivic, fetchDistricts, fetchLaws, fetchLog, fetchState, markBuilt, type CivicStatus, type GovError, type LogEntry, type Param } from "@/game/state/api";
import { NextChapter, StatuteBook, useCodex } from "@/game/state/codex-ui";
import { ErrorLine, Loading, Shell, useLoad, useStateT } from "@/game/state/ui";

const back = (label: string) => ({ to: "/state", label });

/** Statute book, budget lines, approved works, numbers of the state; Directorate tools for those who hold the posts. */
export const LawsPage = () => {
  const { t, date, when } = useStateT();
  const c = useCodex();
  const { session, signOut } = useAccount();
  const laws = useLoad(fetchLaws, []);
  const state = useLoad(fetchState, []);
  const civic = useLoad<CivicStatus | null>(async () => (session ? fetchCivic(session) : { ok: true, data: null }), [session]);
  const canPay = civic.data?.acting.includes("treasury") || civic.data?.offices.some((o) => o.post === "treasury");
  const canBuild = civic.data?.acting.includes("works") || civic.data?.offices.some((o) => o.post === "works");
  const canNotice = civic.data?.acting.includes("civic") || civic.data?.acting.includes("president") || civic.data?.offices.some((o) => o.post === "civic" || o.post === "president");
  const [notice, setNotice] = useState("");
  const fail = (e: GovError) => (e === "session" ? signOut() : toast.error(t.errors[e]));

  return (
    <Shell title={c.chapters.laws.title} icon={Gavel} back={{ to: "/state/codex", label: c.title }}>
      {laws.error && <ErrorLine error={laws.error} retry={laws.reload} />}
      {!laws.data && !laws.error && <Loading />}
      {laws.data && (
        <div className="space-y-8">
          <StatuteBook laws={laws.data.laws} />

          <section id="budget">
            <h2 className="mb-2 font-display text-lg font-bold">{t.budgetLines}</h2>
            {laws.data.budget.length === 0 ? <p className="text-sm text-muted-foreground">{t.noBudget}</p> : (
              <ul className="space-y-2">
                {laws.data.budget.map((b) => (
                  <li key={b.id} className="space-y-2 rounded-lg border border-border p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <Link to={`/state/p/${b.proposal}`} className="font-semibold hover:text-primary">#{b.id} {b.purpose}</Link>
                      <span className="text-xs text-cyan-200">{t.allocated(b.allocated, b.spent)}</span>
                    </div>
                    {canPay && session && b.allocated > b.spent && <PayForm line={b.id} onDone={laws.reload} />}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="mb-2 font-display text-lg font-bold">{t.works}</h2>
            {laws.data.projects.length === 0 ? <p className="text-sm text-muted-foreground">{t.noWorks}</p> : (
              <ul className="space-y-2">
                {laws.data.projects.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-sm">
                    <div>
                      <Link to={`/state/p/${p.proposal}`} className="font-semibold hover:text-primary">{p.title}</Link>
                      <div className="text-xs text-muted-foreground">{t.kinds[p.kind]}{p.district ? ` · ${p.district}` : ""}{p.address ? ` · ${p.address}` : ""}{p.floors ? ` · ${p.floors} ${t.floorsLabel.toLowerCase()}` : ""}</div>
                    </div>
                    {p.status === "built" ? <span className="text-xs text-emerald-300">{t.built} · {date(p.builtAt)}</span> : canBuild && session ? (
                      <button onClick={async () => { const r = await markBuilt(session, p.id); if (r.ok) void laws.reload(); else fail(r.error); }} className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2 text-xs hover:border-primary">
                        <Check className="h-3.5 w-3.5" />{t.markBuilt}
                      </button>
                    ) : <span className="text-xs text-amber-200">{t.approved} · {date(p.approvedAt)}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {canNotice && session && (
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold">{t.notice}</h2>
              <textarea value={notice} onChange={(e) => setNotice(e.target.value)} maxLength={500} rows={3} placeholder={t.noticePlaceholder} className="w-full rounded-md border border-input bg-background p-2 text-sm" />
              <button onClick={async () => { const r = await announce(session, notice); if (r.ok) { setNotice(""); toast.success(t.publish); } else fail(r.error); }} className="h-9 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground">{t.publish}</button>
            </section>
          )}

          {state.data && <Numbers params={state.data.params} />}

          {laws.data.taxes.length > 0 && (
            <section>
              <h2 className="mb-2 font-display text-lg font-bold">{t.taxes}</h2>
              <ul className="text-sm">{laws.data.taxes.map((x, i) => <li key={i}>{when(x.at)} · {x.kind} · {x.collected.toLocaleString("en")} TIDE · {x.payers}</li>)}</ul>
            </section>
          )}
        </div>
      )}
      <NextChapter at="laws" />
    </Shell>
  );
};

/** Every number of the state, grouped by what it is about, with a search box. */
function Numbers({ params }: { params: Param[] }) {
  const { t } = useStateT();
  const c = useCodex();
  const [q, setQ] = useState("");
  const groups = useMemo(() => {
    const m = new Map<string, Param[]>();
    for (const p of params) {
      if (q && !p.label.toLowerCase().includes(q.trim().toLowerCase())) continue;
      const g = p.label.includes(": ") ? p.label.split(": ")[0] : t.commonwealthShort;
      m.set(g, [...(m.get(g) ?? []), p]);
    }
    return [...m].sort((a, b) => b[1].length - a[1].length);
  }, [params, q, t]);
  return (
    <section>
      <h2 className="mb-1 font-display text-lg font-bold">{t.numbers}</h2>
      <p className="mb-3 text-xs text-muted-foreground">{t.numbersNote}</p>
      <label className="mb-3 flex h-11 items-center gap-2 rounded-xl border border-input bg-background px-3">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.findNumber} className="w-full bg-transparent text-base outline-none sm:text-sm" />
      </label>
      <div className="overflow-hidden rounded-2xl border border-border">
        {groups.map(([g, list]) => (
          <details key={g} open={q ? true : undefined} className="group border-b border-border last:border-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-semibold [&::-webkit-details-marker]:hidden">
              {g}
              <span className="flex items-center gap-2 text-sm font-normal text-muted-foreground">{list.length}<ChevronDown className="h-4 w-4 transition group-open:rotate-180" /></span>
            </summary>
            <dl className="space-y-2.5 px-4 pb-4 text-sm">
              {list.map((p) => (
                <div key={p.key} className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted-foreground">{p.label.includes(": ") ? p.label.slice(p.label.indexOf(": ") + 2) : p.label}</dt>
                  <dd className="font-semibold tabular-nums">{p.value}</dd>
                </div>
              ))}
            </dl>
          </details>
        ))}
      </div>
    </section>
  );
}

function PayForm({ line, onDone }: { line: number; onDone: () => void }) {
  const { t } = useStateT();
  const { session, signOut } = useAccount();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!session) return;
        setBusy(true);
        const r = await disburse(session, line, to, Number(amount), memo);
        setBusy(false);
        if (r.ok) { toast.success(t.paid); setTo(""); setAmount(""); setMemo(""); onDone(); }
        else if (r.error === "session") signOut();
        else toast.error(t.errors[r.error]);
      }}
      className="flex flex-col gap-2 sm:flex-row"
    >
      <input value={to} onChange={(e) => setTo(e.target.value)} placeholder={t.payTo} className="h-9 flex-1 rounded-md border border-input bg-background px-2" />
      <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min={1} placeholder="TIDE" className="h-9 w-28 rounded-md border border-input bg-background px-2" />
      <input value={memo} onChange={(e) => setMemo(e.target.value)} placeholder={t.payMemo} className="h-9 flex-1 rounded-md border border-input bg-background px-2" />
      <button disabled={busy || !to || !amount} className="inline-flex h-9 items-center justify-center gap-1 rounded-md bg-cyan-400 px-3 font-semibold text-black disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}{t.pay}
      </button>
    </form>
  );
}

/** Every event of the state, newest first. */
export const JournalPage = () => {
  const { t, when } = useStateT();
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [more, setMore] = useState(true);
  const first = useLoad(async () => {
    const r = await fetchLog();
    if (r.ok) { setEntries(r.data.entries); setMore(r.data.entries.length === 100); }
    return r;
  }, []);
  const older = async () => {
    const r = await fetchLog(entries[entries.length - 1]?.id);
    if (r.ok) { setEntries((e) => [...e, ...r.data.entries]); setMore(r.data.entries.length === 100); }
  };
  return (
    <Shell title={t.journal} icon={ScrollText} back={back(t.backToState)} accent="text-primary">
      {first.error && <ErrorLine error={first.error} retry={first.reload} />}
      {!first.data && !first.error && <Loading />}
      <ul className="space-y-2 text-sm">
        {entries.map((e) => (
          <li key={e.id} className="flex gap-3 border-b border-border/50 pb-2">
            <span className="w-32 shrink-0 text-xs text-muted-foreground">{when(e.at)}</span>
            {e.proposal ? <Link to={`/state/p/${e.proposal}`} className="hover:text-primary">{e.text}</Link> : <span>{e.text}</span>}
          </li>
        ))}
      </ul>
      {more && entries.length > 0 && <button onClick={older} className="mt-4 text-sm text-primary hover:underline">{t.more}</button>}
    </Shell>
  );
};

/** All districts with their residents, Mayor and Assembly seat. */
export const DistrictsPage = () => {
  const { t } = useStateT();
  const d = useLoad(fetchDistricts, []);
  return (
    <Shell title={t.districtsList} icon={MapPin} back={back(t.backToState)} accent="text-primary">
      {d.error && <ErrorLine error={d.error} retry={d.reload} />}
      {!d.data && !d.error && <Loading />}
      {d.data && (
        <>
          <p className="mb-4 text-sm text-muted-foreground">{t.mayorAt(d.data.mayorAt)} · {t.seatAt(d.data.seatAt)}</p>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-muted/40 text-xs text-muted-foreground">
                <tr><th className="px-3 py-2">{t.districtLabel}</th><th className="px-3 py-2">{t.residents(2).replace(/^\d+ /, "")}</th><th className="px-3 py-2">{t.mayor}</th><th className="px-3 py-2">{t.deputy}</th></tr>
              </thead>
              <tbody>
                {d.data.districts.map((x) => {
                  const n = x.totalResidents ?? x.residents;
                  return (
                    <tr key={x.id} className="border-t border-border">
                      <td className="px-3 py-2"><div className="font-medium">{x.adminName && !x.governedBy ? `${x.adminName} (${x.name})` : x.name}</div><div className="text-xs text-muted-foreground">{x.land}{x.governedBy ? ` · ${t.governedBy(x.governedBy)}` : ""}</div></td>
                      <td className="px-3 py-2 tabular-nums">
                        {n}
                        {!x.governedBy && <div className="h-1 w-24 overflow-hidden rounded bg-muted"><div className="h-full bg-primary" style={{ width: `${Math.min(100, (100 * n) / d.data!.seatAt)}%` }} /></div>}
                      </td>
                      <td className="px-3 py-2">{x.mayor ?? <span className="text-muted-foreground">—</span>}</td>
                      <td className="px-3 py-2">{x.seat ? (x.seat.holder ?? <span className="text-amber-200">{t.vacant}</span>) : <span className="text-muted-foreground">—</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Shell>
  );
};
