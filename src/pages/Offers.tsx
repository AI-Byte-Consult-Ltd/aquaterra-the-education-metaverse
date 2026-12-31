import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, Check, Handshake, History, Inbox, Loader2, Send, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { Shell } from "@/game/state/ui";
import { stateLocale } from "@/game/state/strings";
import { Panel, btnMain, btnSoft } from "@/game/bank/ui";
import { plotPath } from "@/game/build/plotPath";
import AvatarPreview from "@/game/residents/AvatarPreview";
import { agencyStrings } from "@/game/agency/strings";
import { answerDeal, fetchDeals, sideOf, type Deal, type DealThing, type DealsView } from "@/game/people/api";
import ResidentCard, { KIND_ICON, usePeopleFail } from "@/game/people/ResidentCard";
import { peopleStrings } from "@/game/people/strings";

/** /offers: private offers between residents, to me and from me. */
const Offers = () => {
  const { language } = useLanguage();
  const t = peopleStrings(language);
  const ta = agencyStrings(language);
  const { session } = useAccount();
  const { refresh } = useEconomy();
  const fail = usePeopleFail();
  const [view, setView] = useState<DealsView | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [sure, setSure] = useState<number | null>(null);
  const [who, setWho] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    const r = await fetchDeals(session);
    if (r.ok) setView(r.data);
    else fail(r.error);
  }, [session, fail]);
  useEffect(() => void load(), [load]);

  const answer = async (d: Deal, a: "accept" | "decline" | "cancel") => {
    if (!session) return;
    setBusy(d.id);
    const r = await answerDeal(session, d.id, a);
    setBusy(null);
    setSure(null);
    if (!r.ok) {
      fail(r.error);
      return void load();
    }
    setView(r.data);
    toast.success(a === "accept" ? t.done : t.closed);
    void refresh();
  };

  const thing = (x: DealThing | null, tide: number) => (
    <div className="space-y-0.5">
      {x && (
        <p className="text-sm font-semibold">
          <span aria-hidden>{KIND_ICON[x.kind]} </span>
          {x.kind === "plot" ? <Link to={plotPath({ id: Number(x.ref), address: x.title })} className="hover:underline">{x.title}</Link> : x.title}
        </p>
      )}
      {tide > 0 && <p className="font-display text-base font-bold text-amber-200">{x ? "+ " : ""}{ta.tide(tide)}</p>}
    </div>
  );

  const row = (d: Deal) => {
    const s = sideOf(d);
    const wait = busy !== null;
    return (
      <li key={d.id} className={`space-y-3 rounded-xl border p-3 ${d.status === "open" && !d.mine ? "border-amber-300/60 bg-amber-300/5" : "border-border bg-background/40"}`}>
        <div className="flex items-center gap-2">
          <AvatarPreview avatar={{ style: d.with.style ?? "drop", hue: d.with.hue ?? 190 }} size={40} className="shrink-0" />
          <button type="button" disabled={!d.with.handle} onClick={() => setWho(d.with.handle)} className="min-w-0 flex-1 truncate text-start text-sm font-semibold hover:underline">
            {d.with.name} {d.with.handle && <span className="font-normal text-cyan-300/80">@{d.with.handle}</span>}
          </button>
          <span className="shrink-0 text-xs text-muted-foreground">
            {d.status === "open" ? t.until(new Date(d.expiresAt).toLocaleString(stateLocale(language), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) : t.status[d.status]}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-emerald-400/10 p-2.5"><p className="mb-1 flex items-center gap-1 text-xs text-emerald-300"><ArrowDownLeft className="h-3.5 w-3.5" />{t.get}</p>{thing(s.get, s.getTide)}</div>
          <div className="rounded-lg bg-rose-400/10 p-2.5"><p className="mb-1 flex items-center gap-1 text-xs text-rose-300"><ArrowUpRight className="h-3.5 w-3.5" />{t.give}</p>{thing(s.give, s.giveTide)}</div>
        </div>
        {(s.net > 0 || s.duty > 0) && <p className="text-xs text-muted-foreground">{[s.net > 0 ? t.youGet(s.net) : "", s.duty > 0 ? t.duty(s.duty) : ""].filter(Boolean).join(" · ")}</p>}
        {d.status === "open" && (d.mine ? (
          <button type="button" className={btnSoft} disabled={wait} onClick={() => void answer(d, "cancel")}>{busy === d.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Undo2 className="h-4 w-4" />}{t.withdraw}</button>
        ) : (
          <div className="flex gap-2">
            <button type="button" className={`${btnMain} h-11 flex-1`} disabled={wait} onClick={() => (sure === d.id ? void answer(d, "accept") : setSure(d.id))}>
              {busy === d.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}{sure === d.id ? t.sure : t.accept}
            </button>
            <button type="button" className={`${btnSoft} h-11`} disabled={wait} onClick={() => void answer(d, "decline")}><X className="h-4 w-4" />{t.decline}</button>
          </div>
        ))}
      </li>
    );
  };

  const open = (view?.deals ?? []).filter((d) => d.status === "open");
  const incoming = open.filter((d) => !d.mine);
  const outgoing = open.filter((d) => d.mine);
  const past = (view?.deals ?? []).filter((d) => d.status !== "open");
  const list = (items: Deal[]) => (items.length ? <ul className="grid gap-3 lg:grid-cols-2">{items.map(row)}</ul> : <p className="text-sm text-muted-foreground">{t.none}</p>);

  return (
    <Shell title={t.offers} icon={Handshake} back={{ to: "/world", label: ta.backToWorld }}>
      <p className="mb-5 max-w-2xl text-sm text-muted-foreground">{t.offersIntro}</p>
      {!session ? <p className="text-sm"><Link to="/login?next=/offers" className="text-primary underline">{ta.signIn}</Link></p>
        : !view ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          : (
            <div className="space-y-6">
              <Panel title={t.incoming} icon={Inbox}>{list(incoming)}</Panel>
              <Panel title={t.outgoing} icon={Send}>{list(outgoing)}</Panel>
              {past.length > 0 && <Panel title={t.past} icon={History}>{list(past)}</Panel>}
            </div>
          )}
      {who && session && <ResidentCard handle={who} session={session} onClose={() => { setWho(null); void load(); }} />}
    </Shell>
  );
};

export default Offers;
